# 在无人值守运行前先启动看门狗

> 当 rollout 引擎崩溃时，Miles 训练任务本身不会退出，因此需要一个小脚本替你及时止损。

我们曾将一次运行单独留在后台跑了一个小时。回来查看时，GPU 处于空闲状态，而日志文件已经涨到了 147 MB。原来 rollout 引擎在启动阶段就已经崩溃，但训练任务仍在整整一小时里不断向它发送请求。

学完本节后，你能识别 rollout 引擎已失效的任务状态，并启动看门狗脚本（watchdog）在几分钟内自动停止异常任务。

**实测结果：**一次引擎崩溃的运行在 63 分钟内记录了 200,533 条 HTTP 503 错误且始终没有退出。看门狗在模拟同一错误的测试中仅用 183 秒就停止了容器。基于健康运行的回放表明连续检查 6 次太少，因此脚本默认等待连续 10 次。

## 引擎崩溃后的日志表现 {#s-add-a-watchdog-what-a-dead-engine-looks-like}

下面这次运行使用了当前 GPU 不支持的设置，导致 rollout 引擎在启动时退出。但训练器并未停止，而是持续向引擎发送了 63 分钟请求：

```listing
title: 引擎已崩溃但训练任务毫无察觉
source: capture/gpu/out-gb10/engine-died-503.log
lang: text
note: 前三行为引擎报错退出信息，后两行分别为训练器侧相隔 63 分钟的首条与末条错误。
---
[2026-10-17 21:03:03] Enable deterministic inference because of legacy rl_on_policy_target.
AssertionError: FlashAttention v3 Backend requires SM>=80 and SM<=90. Please use `--attention-backend flashinfer`.
[2026-10-17 21:03:24] Received sigquit from a child process. It usually means the child failed.
[2026-10-17 21:03:30.637 rollout_executor] http_utils.py:241 - Error: Server error '503 Service Unavailable' for url 'http://172.17.0.3:20035/generate'
[2026-10-17 22:06:46.137 rollout_executor] http_utils.py:241 - Error: Server error '503 Service Unavailable' for url 'http://172.17.0.3:20035/generate'
```

```listing
title: 该次运行写入的错误行数
source: capture/gpu/out-gb10/engine-died-count.txt
lang: text
note: 对该次完整日志执行一次 grep 统计的结果。
---
$ grep -c "503 Service Unavailable" true-on-policy-fa3.log
200533
```

任务一共写出了 200,533 行错误日志，却从未报告任务失败。

**路由器（Router）：**负责把每条 rollout 请求转发给引擎的轻量服务。[第 8.6 节](#s-which-router-to-use)会详细解释它。

**503 Service Unavailable：**当没有可用的 rollout 引擎能够处理请求时，路由器返回的 HTTP 状态码。

```figure
id: fig-1-2
kind: timeline
title: 引擎崩溃不会让任务自行停止
claim: 没有看门狗时，引擎崩溃让整个任务在 GPU 空闲的状态下白白运行了 63 分钟。
caption: 上方时间轴为我们的失败运行，下方时间轴为输出同类错误的容器上看门狗测试。
```

## 为什么看门狗要等待连续十次检查 {#s-add-a-watchdog-why-the-watchdog-waits-for-ten-checks}

在我们正常结束的 17 次运行中，日志里完全没有出现过 `503 Service Unavailable`。但[第 3.1 节](#s-train-math-on-gsm8k)的 16 回答运行却记录了 22,357 条 503。它们以最长约 60 秒的突发形式出现，单分钟最多达到 2,209 条；客户端重试了每次请求，最终任务跑完了全部步数。

而在失败的运行中，错误从未中断——在整整 63 分钟内，每一个完整分钟里都至少有 2,669 条 503 错误。

仅靠总数无法区分这两种情况，但结合时间窗口就可以。每隔 30 秒，看门狗统计最近 60 秒内的错误数；只有当计数连续达到设定次数都超过 100 时，脚本才会停止容器。

```listing
title: 在健康运行的真实时间序列上回放看门狗规则
source: capture/gpu/out-gb10/503-bursts.txt
lang: text
note: 使用 16 回答运行的真实错误时间戳，遍历 30 种检查起始偏移量；最后一列为持续输出错误的崩溃引擎结果。
---
$ python3 watchdog_replay.py out-gb10/e2-n16-503-per-second.txt
healthy run: 22357 errors from 2026-10-22 07:16:29, checks every 30 s over the last 60 s, limit 100
checks  healthy offsets stopped  most checks in a row  dead engine stopped after
     6  17 of 30                    6                     153 to 182 s
     8   0 of 30                    6                     213 to 242 s
    10   0 of 30                    6                     273 to 302 s
```

**我们实测**了该规则在那次健康运行真实错误时间戳上的表现。设为连续 6 次检查时，30 种起始偏移中有 17 种误杀了正常任务，因为两次错误突发之间仅隔 45 秒。但没有任何一种情况超过连续 6 次。设为连续 10 次后，健康运行一次也未被误杀，而真正的死机引擎仍会在约五分钟内被停止。

## 启动看门狗 {#s-add-a-watchdog-start-the-watchdog}

脚本每 30 秒读取容器最近 60 秒的日志，如果连续指定次数的检查都超过错误阈值，就停止容器。

如果 Docker 本身出错，脚本会明确报错：无法列出容器时以退出码 2 退出；单次读取日志失败不计入检查次数。若阈值或检查次数参数不合法（非整数或检查次数为 0），脚本同样以退出码 2 退出。

第三个参数是连续检查次数，默认值为 10，即我们回放实验中健康运行从未触及的次数：

```bash
#!/bin/sh
name=${1:-miles-plain}
limit=${2:-100}
checks=${3:-10}
for value in "$limit" "$checks"; do
  case $value in
    ''|*[!0-9]*|??????????*) echo "limit and checks must be whole numbers below one billion"; exit 2;;
  esac
done
if [ "$checks" -lt 1 ]; then
  echo "checks must be 1 or more"
  exit 2
fi
strikes=0
while :; do
  if ! running=$(docker ps -q --filter "name=^${name}$"); then
    echo "$(date -u +%FT%TZ) $name: docker ps failed, the watchdog cannot see the run and stops"
    exit 2
  fi
  [ -n "$running" ] || break
  if logs=$(docker logs --since 60s "$name" 2>&1); then
    errors=$(printf '%s\n' "$logs" | grep -c "503 Service Unavailable")
    if [ "$errors" -gt "$limit" ]; then
      strikes=$((strikes + 1))
    else
      strikes=0
    fi
  else
    echo "$(date -u +%FT%TZ) $name: docker logs failed, this check does not count"
  fi
  if [ "$strikes" -ge "$checks" ]; then
    echo "$(date -u +%FT%TZ) $name: more than $limit errors from the rollout engine in each of $checks checks, last $errors in 60 s, stopping the run"
    docker stop "$name"
    exit 1
  fi
  sleep 30
done
echo "$(date -u +%FT%TZ) $name: the run ended"
```

将上述脚本保存为 `~/miles-lab/watchdog.sh`，或者直接下载：

```bash
curl -fsSL -o ~/miles-lab/watchdog.sh https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/main/manuals/miles-101/capture/gpu/watchdog.sh
```

训练任务启动后，立即在第二个终端传入[第 1.1 节](#s-run-grpo-on-one-gpu)中的容器名运行脚本：

```bash
sh ~/miles-lab/watchdog.sh miles-plain 100 10
```

## 先测试看门狗 {#s-add-a-watchdog-test-the-watchdog-first}

先在两个故意输出错误的模拟容器上测试它，测试无需 GPU。第一个容器每秒输出十行错误且永不停止，模拟崩溃的引擎：

```listing
title: 看门狗停止了持续输出错误的容器
source: capture/gpu/out-gb10/watchdog-test.txt
lang: text
note: 容器每秒输出十行错误日志。
---
$ sh capture/gpu/watchdog.sh wd-dead 100
2026-10-22T15:41:09Z wd-dead: more than 100 errors from the rollout engine in each of 6 checks, last 578 in 60 s, stopping the run
wd-dead
$ echo $?
1
```

看门狗在启动 183 秒后停止了容器，并以退出码 1 退出。我们在把默认次数提高到 10 之前运行了这次测试，当时使用的是 6 次检查；设为 10 次后需要多等四轮检查，因此会在大约两分钟后停止容器。串行调度多个任务的脚本可以根据退出码 1 判断当前任务已中断并跳到下一个任务；而退出码 2 表示看门狗失去了对 Docker 的访问能力，任务已失去保护。

第二个容器每输出 60 秒错误就静默两分钟，如此重复三次，模拟繁忙引擎的突发报错。看门狗允许它一直运行到 541 秒自然结束，并以退出码 0 退出。不过该测试中两分钟的静默间隔长于真实任务里的 45 秒，因此也建议一并用上面的回放脚本做验证。

## 保护 GPU 温度 {#s-add-a-watchdog-guard-the-gpu-heat}

在连续数小时的负载下，我们的 GB10 多次达到 84 摄氏度。[前言](#s-front-how-we-tested-it)中介绍的热保护脚本在五天内共暂停了我们的运行 1,005 次。如果你在 GB10 或任何长时间高负载下容易过热的 GPU 上跑无人值守任务，请开启它；只跑几步的短任务则不需要。

下载我们实际使用的脚本，并在宿主机的第三个终端（不要在容器内）启动。命令中的 `rm` 用于清理上一次会话可能遗留的停止标记文件，因为脚本只要检测到该文件就会立刻退出；如果当前没有其他任务队列靠这个文件停止热保护，再执行清理。各条命令在前一条失败时立即中止，因此下载失败时不会误启动旧脚本：

```bash
curl -fsSL -o ~/miles-lab/heat-guard.sh https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/main/manuals/miles-101/capture/gpu/heat-guard.sh \
  && rm -f ~/miles-lab/queue2.done \
  && sh ~/miles-lab/heat-guard.sh
```

该脚本每 5 秒调用 `nvidia-smi` 读取一次 GPU 温度。当温度达到 84 摄氏度时，它会暂停第一个正在运行的 `radixark/miles:latest` 镜像容器；至少等待 45 秒、最多 120 秒后，且温度降至 74 摄氏度或以下时恢复容器运行。每次暂停和恢复都会写入 `~/miles-lab/runs/thermostat.log`。

按 Ctrl+C 即可停止脚本。退出前它会自动恢复被自己暂停的容器，不会把任务晾在暂停状态。根据我们的验证，在暂停期间按下 Ctrl+C 后，任务会在 5 秒内恢复。当检测到 `~/miles-lab/queue2.done` 文件存在时，脚本也会自动退出——我们的运行队列正是通过这种方式关闭它的。

对比不同运行的耗时时，请先查看暂停日志。凡是与热保护暂停重叠的步骤，耗时变长并非训练本身所致。[第 5.3 节](#s-repeat-a-run)会展示如何只统计未受暂停影响的纯净步骤时间。

看门狗只负责停止任务。要查明引擎为什么崩溃，请回溯第一条错误之前的引擎日志。[第 7.1 节](#s-troubleshoot-by-symptom)列出了我们遇到过的常见原因。

```takeaways
- 只要任务无人值守，就在第二个终端启动看门狗。
- 将看门狗设为连续 10 次检查，因为健康引擎的错误突发也可能只间隔 45 秒。
- 正式使用前先在模拟容器上测试看门狗。
- 在容易过热的 GPU 上运行热保护脚本，并保留其暂停日志。
- 回溯第一条 503 错误之前的引擎日志，定位真正故障原因。
```

Sources: capture/gpu/watchdog.sh; capture/gpu/heat-guard.sh; capture/gpu/out-gb10/thermostat.log; capture/gpu/watchdog_replay.py; capture/gpu/out-gb10/503-bursts.txt; capture/gpu/out-gb10/e2-n16-503-per-second.txt; capture/gpu/out-gb10/engine-died-503.log; capture/gpu/out-gb10/engine-died-count.txt; capture/gpu/out-gb10/watchdog-test.txt; capture/gpu/summary/miles-gb10-lab.json（已排除的运行）; Miles rollout 客户端（main 08752a12）。
