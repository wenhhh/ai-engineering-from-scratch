---
id: miles-rl
title: 使用 Miles 进行强化学习后训练
code: PM
subtitle: 在单张 GPU 上运行 GRPO、监控训练过程、终止失效引擎并排查常见故障。
hue: 205
sources: manuals/miles-101
source_hash: b3fd372636af8146
---

## 单卡运行架构
type: architecture
from: manuals/miles-101/front.md, manuals/miles-101/capture/gpu/miles_grpo.py, manuals/miles-101/capture/gpu/watchdog.sh, manuals/miles-101/capture/gpu/heat-guard.sh

```arch
node | host | 1,1 | 宿主机 | docker run | client
node | box | 2,1 | 容器 | radixark/miles | process
node | eng | 3,1 | 采样引擎 | SGLang, mem 0.4 | gpu
node | trn | 4,1 | 训练器 | 单卡 FSDP | gpu
node | guard | 1,2 | 温控保护 | 84 C 暂停 | process
node | wd | 2,2 | 看门狗 | 10 次检查 | queue
node | launch | 3,2 | 启动器 | execute_train | process
node | log | 4,2 | 运行日志 | step 行 | store
edge | host | box | 启动
edge | box | eng | 采样
edge | eng | trn | 样本
edge | trn | log | 日志
edge | wd | box | 停止
edge | guard | host | 暂停
edge | launch | eng | 拉起
```

## 单步 GRPO 流程
type: flow
from: manuals/miles-101/capture/gpu/miles_grpo.py, manuals/miles-101/capture/gpu/watchdog.sh

1. **采样**: 引擎为 32 条提示词各生成 8 个回答。
2. **奖励**: `--rm-type math` 为每个回答打分。
3. **训练**: 基于 256 条样本执行一次参数更新。
4. **监控**: 看门狗每 30 秒统计一次 503 错误数。

## 首次运行的四条命令
type: annotated-code
lang: bash
from: manuals/miles-101/front.md

```bash
docker pull radixark/miles:latest                 # 标签会移动，请记录镜像摘要
mkdir -p ~/miles-lab/runs ~/.cache/huggingface    # 创建实验目录与模型缓存
docker run --rm --name miles-plain --gpus all     # 挂载 GPU 启动容器
grep -o "'rollout/raw_reward': [0-9.]*" runs/plain.log   # 提取每步的原始奖励
```

## 运行与检查训练步
type: task-table
from: manuals/miles-101/front.md, manuals/miles-101/capture/gpu/miles_grpo.py

| 任务 | 代码 |
|---|---|
| 拉取容器镜像 | `docker pull radixark/miles:latest` |
| 创建实验目录 | `mkdir -p ~/miles-lab/runs ~/.cache/huggingface` |
| 启动训练运行 | `docker run --rm --name miles-plain --gpus all` |
| 读取奖励曲线 | `grep -o "'rollout/raw_reward': [0-9.]*" runs/plain.log` |
| 设置训练总步数 | `-e MILES_NUM_ROLLOUT=<steps>` |
| 指定运行名称 | `-e MILES_RUN=<name>` |
| 固定随机种子 | `-e MILES_SEED=<seed>` |
| 追加 Miles 参数 | `-e MILES_EXTRA_ARGS="<flags>"` |

## 停止与保护命令
type: command-table
from: manuals/miles-101/capture/gpu/watchdog.sh, manuals/miles-101/capture/gpu/heat-guard.sh

| 命令 | 作用 |
|---|---|
| `docker stop "$name"` | 达到错误计数阈值后，看门狗停止运行中的容器。 |
| `docker pause "$c"` | GPU 温度达到 84 C 时，温控守护进程暂停容器。 |

## 关键默认配置
type: defaults
from: manuals/miles-101/capture/gpu/miles_grpo.py, manuals/miles-101/capture/gpu/watchdog.sh

| 设置 | 默认值 | 说明 |
|---|---|---|
| `MILES_NUM_ROLLOUT` | 12 | 单次运行的步数 |
| `MILES_MODEL` | Qwen3-0.6B | 启动器自动下载的模型 |
| `--rollout-batch-size` | 32 | 每步采样的提示词数 |
| `--n-samples-per-prompt` | 8 | 每条提示词生成的回答数 |
| `--sglang-mem-fraction-static` | 0.4 | 采样引擎占用的 GPU 显存比例 |
| `--update-weight-buffer-size` | 536870912 | 权重更新缓冲区字节数 |
| 看门狗报错上限 | 100 | 60 秒内计为一次记过的错误行数 |
| 看门狗连续检查次数 | 10 | 连续记过多少次后停止容器 |

## 脚本中的控制信号
type: concepts
from: manuals/miles-101/capture/gpu/heat-guard.sh, manuals/miles-101/capture/gpu/watchdog.sh

- **温控保护**: GPU 温度达到 84 C 时自动暂停容器。
- **恢复规则**: 温度降至 74 C 及以下且满 45 秒后恢复，最多暂停 120 秒。
- **记过判定**: 单次检查统计到超过 100 行 `503 Service Unavailable`。
- **错误统计**: 统计容器最近 60 秒日志中出现的 503 行数。
- **完成标志文件**: 当 `queue2.done` 存在时，温控守护进程自动退出。

## 常见故障排查
type: troubleshooting
from: manuals/miles-101/capture/gpu/watchdog.sh, manuals/miles-101/capture/gpu/heat-guard.sh, manuals/miles-101/capture/gpu/miles_grpo.py

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 看门狗以退出码 2 结束 | `docker ps` 失败，无法看到运行容器 | 启动 Docker 后重启看门狗 |
| 看门狗打印 docker logs failed | 本次检查未能读取日志 | 该次检查不计入记过，确认容器名称 |
| 运行持续刷出 503 错误 | 采样引擎已崩溃但训练器仍在发请求 | 看门狗会在 10 次记过后停掉容器，查看首个 503 之前的引擎日志 |
| 温控保护从未触发暂停 | 容器使用的不是 `radixark/miles:latest` | 使用 `radixark/miles:latest` 镜像启动 |
| 温控保护启动后立刻退出 | 上次会话遗留了完成标志文件 | 若无队列占用，删除 `queue2.done` |
| 容器一直处于暂停状态 | 守护进程在暂停期间被终止 | 守护进程退出时会自动恢复容器，请重新启动它 |
| 温控保护未恢复运行 | GPU 温度持续高于 74 C | 最多 120 秒后会自动恢复，检查 GPU 散热 |
| 启动时报错显存不足 | 引擎静态显存占比过高 | 调低 `--sglang-mem-fraction-static` |

## 常见问题
type: qa
from: manuals/miles-101/capture/gpu/watchdog.sh, manuals/miles-101/capture/gpu/heat-guard.sh

- **为什么错误阈值设为 100？** 这是 60 秒窗口的默认阈值，超过即计为一次记过。
- **为什么要连续检查 10 次？** 连续 10 次记过才会停止运行中的容器。
- **为什么要等 30 秒？** 看门狗每次轮询之间固定间隔 30 秒。
- **为什么温控保护恢复前要等待？** 需降温至 74 C 且等待 45 秒才恢复，最长不超过 120 秒。

## 实用提示
type: tips
from: manuals/miles-101/capture/gpu/miles_grpo.py, manuals/miles-101/capture/gpu/watchdog.sh, manuals/miles-101/capture/gpu/heat-guard.sh

- 为每次运行分配唯一的 `MILES_RUN` 名称。
- 保持 32 条提示词乘以 8 个回答等于 256 的全局批大小。
- 复现实验时设置固定的 `MILES_SEED`。
- 启动看门狗时传入与训练运行相同的容器名称。
- 若无其他队列使用，启动温控保护前先删除 `queue2.done`。
