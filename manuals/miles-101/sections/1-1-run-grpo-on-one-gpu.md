# 使用 radixark/miles 镜像在单块 GPU 上运行 GRPO

> 仅需一个容器、一个小模型和一份启动脚本，大约十分钟即可在单块 GPU 上完成并记录一步 GRPO 训练。

我们从一个空目录出发，最终会在日志文件中看到完整运行结束的第一步 GRPO。本节使用的模型是 Qwen3-0.6B，数据集是 GSM8K，因此整个任务可以放进单块 GPU，每一步只需几分钟。

学完本节后，你就能在单块 GPU 上启动 GRPO 训练，并从日志中找出证明第一步已完成的输出行。

**实测结果：**在一块 GB10 上运行 12 步 Qwen3-0.6B 时，第一步耗时 233 秒，单步中位耗时 167 秒。

```figure
id: fig-1-1
kind: flow
title: 单块 GPU 上的一步 GRPO
claim: 每一步都在单块 GPU 上按顺序执行 rollout、评分、对数概率计算、训练和权重更新。
caption: 48 步运行的中位数（在添加热保护之前测得，因此未发生温控暂停）。硬件为单块 GB10，模型为 Qwen3-0.6B。图中数字沿箭头顺序排列。
```

## 检查前置条件 {#s-run-grpo-on-one-gpu-check-what-you-need}

你需要一块 NVIDIA GPU、Docker 以及 NVIDIA Container Toolkit。首先运行以下检查：

```bash
docker run --rm --gpus all radixark/miles:latest nvidia-smi --query-gpu=name,memory.total --format=csv
```

此时你应该能看到自己的 GPU 型号名称。如果 Docker 提示无法选择设备驱动，请安装 NVIDIA Container Toolkit 并重启 Docker。

```listing
title: 我们机器上的 GPU 检查结果
source: capture/gpu/out-gb10/gpu-check.txt
lang: text
note: GB10 在 CPU 与 GPU 之间共享同一内存池，因此不会单独报告显存大小。
---
name, memory.total [MiB]
NVIDIA GB10, [N/A]
```

我们使用的 GPU 是配备 128 GB 共享内存的 DGX Spark GB10，未在显存更小的显卡上测试。[第 2.1 节](#s-pick-a-model-size)会介绍模型尺寸与内存占用。

## 拉取镜像并记录镜像标识 {#s-run-grpo-on-one-gpu-pull-the-image-and-record-what-you-pulled}

`latest` 标签会随版本更新而变化。运行前请记录镜像摘要（digest）和 Miles 提交哈希，以便日后对比不同运行的结果。

```bash
docker pull radixark/miles:latest
docker image inspect --format "{{index .RepoDigests 0}} {{.Architecture}}" radixark/miles:latest
docker run --rm --entrypoint git radixark/miles:latest -C /root/miles log -1 --format="%h %cs %s"
docker run --rm --entrypoint /opt/sglang/bin/python3 radixark/miles:latest -c "import sglang;print(sglang.__version__)"
```

```listing
title: 我们运行的镜像信息
source: capture/gpu/out-gb10/image-identity.txt
lang: text
note: 镜像摘要、CPU 架构、Miles 提交哈希以及镜像内嵌的 SGLang 版本。
---
radixark/miles@sha256:c64fa344e3a86715f03c0a1b6a422c474e0035355591a2f6da87bf52a74c52da arm64
08752a1283 2026-10-15 fix(ci): keep host networks out of the builder disk cleanup (#4130)
0.5.22.dev46+g7b6993a
```

该镜像同时支持 `arm64` 与 `amd64` 架构，并内置了作为 rollout 引擎的 SGLang 构建版本。请直接使用镜像内的这一版本，不要向镜像中另行安装其他 SGLang。

## 创建实验目录 {#s-run-grpo-on-one-gpu-make-a-lab-folder}

容器会从挂载到 `/root/lab` 的单个目录中读取启动脚本、模型和数据集。创建该目录并将本手册的启动脚本下载进去：

```bash
mkdir -p ~/miles-lab/runs ~/.cache/huggingface
curl -fsSL -o ~/miles-lab/miles_grpo.py https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/main/manuals/miles-101/capture/gpu/miles_grpo.py
```

如果你已经克隆了本仓库，可以直接在仓库根目录运行 `cp manuals/miles-101/capture/gpu/miles_grpo.py ~/miles-lab/`。第二个目录是运行时挂载的模型缓存目录。如果它事先不存在，Docker 会以 root 权限自动创建它，导致之后在宿主机上下载模型失败。

首次运行时，启动脚本会自动将 `Qwen/Qwen3-0.6B` 和 `zhuzilin/gsm8k` 数据集下载到挂载目录中，然后构造 Miles 启动命令并运行。

## 查看启动脚本使用的参数 {#s-run-grpo-on-one-gpu-read-the-settings-the-launcher-uses}

启动脚本会向 Miles 传入 36 个标志，其中大多数保持默认值。以下参数决定了运行的核心行为：

| 标志 | 值 | 作用说明 |
|---|---|---|
| `--colocate` | 开启 | 训练器（trainer）与 rollout 引擎共享同一块 GPU 并轮流执行 |
| `--train-backend` | `fsdp` | 训练器使用 PyTorch FSDP。Miles 默认的 Megatron 后端需要先做检查点格式转换 |
| `--rollout-batch-size` | 32 | 每步采样的提示词数量 |
| `--n-samples-per-prompt` | 8 | 每个提示词生成的回答数量，构成一个分组（group） |
| `--global-batch-size` | 256 | 每次优化器更新的样本数，即 32 乘以 8 |
| `--rollout-max-response-len` | 1024 | 单条回答的最大长度（单位：token） |
| `--rm-type` | `math` | 最终答案正确则奖励为 1，否则为 0 |
| `--sglang-mem-fraction-static` | 0.4 | rollout 引擎为模型权重和 KV 缓存预留的 GPU 内存比例 |

**分组（Group）：**单步中一个提示词所生成的全部回答。GRPO 会把每条回答与所在分组的平均奖励进行比较并评分。

rollout 批次大小统计的是提示词数量，而全局批次大小（global batch size）统计的是样本数量。当每步有 32 个提示词、每个提示词生成 8 条回答时，一次 rollout 共产生 256 个样本，因此每步恰好执行一次优化器更新。

## 向运行添加额外标志 {#s-run-grpo-on-one-gpu-add-flags-to-a-run}

启动脚本通过环境变量读取配置。在 `docker run` 命令中使用 `-e` 设置这些变量：

| 变量名 | 默认值 | 作用说明 |
|---|---|---|
| `MILES_NUM_ROLLOUT` | 12 | 训练步数 |
| `MILES_RUN` | `plain` | 运行名称，同时决定 `runs/` 下步级事件目录的名称 |
| `MILES_SEED` | 未设置 | 训练器与 rollout 的随机种子 |
| `MILES_MODEL` | `Qwen3-0.6B` | 启动脚本下载的 Qwen 模型名称 |
| `MILES_EXTRA_ARGS` | 空 | 追加在启动脚本 36 个默认标志之后的额外 Miles 标志 |

本手册中的每个配方都通过 `MILES_EXTRA_ARGS` 添加标志。例如，下面这行设置了[第 4.4 节](#s-lower-the-logprob-gap)中的 top-p 和 top-k 参数：

```bash
-e MILES_EXTRA_ARGS="--rollout-top-p 0.95 --rollout-top-k 64"
```

当某个标志同时出现在启动脚本和 `MILES_EXTRA_ARGS` 中时，Miles 会保留最后出现的值，因此 `MILES_EXTRA_ARGS` 中的配置会生效。我们把引擎内存比例设为 0.25 的几组运行就是这样配置的。但有一个例外：启用 `MILES_TRUE_ON_POLICY=1` 时，启动脚本会把 true on-policy 相关标志加在 `MILES_EXTRA_ARGS` 之后，从而覆盖后者。在这种模式下，请改用 `MILES_SGLANG_ATTENTION` 和 `MILES_FSDP_ATTENTION` 设置注意力后端。

## 启动运行 {#s-run-grpo-on-one-gpu-start-the-run}

挂载 GPU、实验目录和模型缓存目录并启动容器：

```bash
cd ~/miles-lab
docker run --rm --name miles-plain --gpus all --ipc=host --shm-size 32g --ulimit memlock=-1 \
  -v "$HOME/miles-lab:/root/lab" -v "$HOME/.cache/huggingface:/root/.cache/huggingface" \
  -e MILES_NUM_ROLLOUT=12 -e MILES_RUN=plain \
  radixark/miles:latest python /root/lab/miles_grpo.py > runs/plain.log 2>&1
```

在 GB10 上，我们的 12 步运行从第一行日志到最后一行共耗时 35 分钟。如果你打算让任务无人值守运行，请先在第二个终端启动[第 1.2 节](#s-add-a-watchdog)中的看门狗脚本（watchdog）。

若需提前结束运行，请在另一个终端停止容器：

```bash
docker stop miles-plain
```

请为每次运行指定独立的容器名、`MILES_RUN` 和日志文件，避免两次运行写入同一份日志。

## 查看启动日志 {#s-run-grpo-on-one-gpu-read-the-startup-lines}

在另一个终端用 `tail -f runs/plain.log` 查看日志。程序会依次启动 Ray、rollout 引擎和训练器。看到下面几行，说明各个组件均已成功拉起：

```listing
title: 同卡部署运行的启动日志
source: capture/gpu/out-gb10/plain-first-step.log
lang: text
note: 摘自我们 12 步运行的三行日志，较长行中间部分已省略。
---
[2026-10-17 15:53:16.726 launcher] common.py:290 - EXEC: export PYTHONUNBUFFERED=1 && ray start --head --node-ip-address 127.0.0.1 --num-gpus 1 …
(CommandActor pid=2546) [2026-10-17 15:54:38] Load weight end. elapsed=5.85 s, type=Qwen3ForCausalLM, avail mem=94.82 GB, mem usage=1.40 GB.
(CommandActor pid=2546) [2026-10-17 15:54:40] KV Cache is allocated. dtype: torch.bfloat16, #tokens: 345645, K size: 18.46 GB, V size: 18.46 GB
```

引擎加载了 1.40 GB 权重，并为 KV 缓存预留了可容纳 345,645 个 token 的空间。单步最多需要 256 条长度不超过 1,024 token 的回答加上对应的提示词。

如果五分钟内没有出现 `KV Cache is allocated` 这一行，说明 rollout 引擎未能正常启动。请向上查找日志中的 `Error` 或 `AssertionError`，并参考[第 7.1 节](#s-troubleshoot-by-symptom)进行排查。

## 找到第一个已完成的步骤 {#s-run-grpo-on-one-gpu-find-the-first-finished-step}

当训练器输出一条 `step 0` 日志和一条 `perf 0` 日志时，说明这一步已经完成。可以用下面的命令统计已完成步数：

```bash
grep -c " - step [0-9]*: {" runs/plain.log
```

返回的计数就是已完成的步数。我们的第一步输出了以下日志：

```listing
title: 第一步从 rollout 到各阶段计时的日志
source: capture/gpu/out-gb10/plain-first-step.log
lang: text
note: 每行仅保留本节用到的字段。
---
(FSDPTrainRayActor pid=2551) [2026-10-17 15:56:48.271 actor_cell00000_rank00000] log_utils.py:125 - rollout 0: {'rollout/response_lengths': 739.92578125, … 'rollout/raw_reward': 0.62890625, …
(FSDPTrainRayActor pid=2551) [2026-10-17 15:58:15.687 actor_cell00000_rank00000] log_utils.py:554 - step 0: { … 'train/train_rollout_logprob_abs_diff': 0.015336457639932632, …
(FSDPTrainRayActor pid=2551) [2026-10-17 15:58:15.688 actor_cell00000_rank00000] perf.py:56 - perf 0: {'perf/sleep_time': 2.1116080284118652, … 'perf/update_weights_time': 0.6647534370422363, … 'perf/step_time': 233.29494333267212, …
```

在这组 12 步运行中，第一步耗时 233 秒，单步中位耗时 167 秒。在典型的一步中，rollout 耗时 57 秒，训练阶段耗时 105 秒（其中 25 秒用于计算对数概率），而从训练器向引擎更新权重耗时 0.65 秒。

本页的两张图表来自同一配置的 48 步运行。该次运行单步中位耗时 152.6 秒，rollout 中位耗时 47.5 秒。因为后期步骤生成的回答更短，所以中位耗时更低。

[第 1.3 节](#s-read-your-first-ten-steps)会讲解如何在前十步中解读这些指标。
```figure
id: fig-1-1b
kind: chart
title: 单步时间消耗分布
claim: 训练与 rollout 几乎占满了整步时间，阶段切换仅耗时约 2 秒。
caption: 在添加热保护之前的 48 步运行中，各阶段的中位耗时（秒）。对数概率前向与梯度更新共同构成训练阶段。
```


```takeaways
- 每次运行前都记录镜像摘要与 Miles 提交哈希。
- rollout 批次大小按提示词数量设置，全局批次大小按样本数量设置。
- 看到 KV 缓存分配成功的日志行后，再确认引擎已启动。
- 通过日志中的 step 行统计已完成的步数。
```

Sources: capture/gpu/miles_grpo.py; capture/gpu/out-gb10/gpu-check.txt; capture/gpu/out-gb10/image-identity.txt; capture/gpu/out-gb10/plain-first-step.log; capture/gpu/summary/miles-gb10-lab.json (runs.plain); Miles 参数定义（main 08752a12）。
