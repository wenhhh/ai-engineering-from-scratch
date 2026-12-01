# 如何使用本手册

> 本手册先带你在单张 GPU 上跑通一次 GRPO 训练，再展示如何规划容量、核验正确性以及排查故障。

## 前 30 分钟需要运行的命令 {#s-front-what-you-run-in-the-first-30-minutes}

以下五条命令即可在单张 GPU 上启动一次强化学习训练，它们与[第 1.1 节](#s-run-grpo-on-one-gpu)中逐条讲解的命令完全相同。一个小模型将学习小学数学题，日志中会显示其奖励逐步上升。第四条命令会持续占用终端直至运行结束；在此期间，请在第二个终端启动[第 1.2 节](#s-add-a-watchdog)中的守护脚本，因为 rollout 引擎崩溃后训练任务并不会自行停止。

```bash
docker pull radixark/miles:latest
mkdir -p ~/miles-lab/runs ~/.cache/huggingface && curl -fsSL -o ~/miles-lab/miles_grpo.py https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/main/manuals/miles-101/capture/gpu/miles_grpo.py
cd ~/miles-lab
docker run --rm --name miles-plain --gpus all --ipc=host --shm-size 32g --ulimit memlock=-1 -v "$HOME/miles-lab:/root/lab" -v "$HOME/.cache/huggingface:/root/.cache/huggingface" -e MILES_NUM_ROLLOUT=12 -e MILES_RUN=plain radixark/miles:latest python /root/lab/miles_grpo.py > runs/plain.log 2>&1
grep -o "'rollout/raw_reward': [0-9.]*" runs/plain.log
```

## 读完本手册后你能做什么 {#s-front-what-you-can-do-after-this-manual}

你已经能够部署模型服务，也清楚什么是奖励。现在你希望用强化学习训练模型，并在租用算力集群之前弄清哪些配置参数真正起决定作用。

读完本手册后，你将能够：

- 在单张 GPU 上运行 GRPO 并读懂前十步的关键日志。
- 在 rollout 引擎进程死亡后及时中止空转的训练任务。
- 挑选出能在一张 GPU 上同时容纳训练与 rollout 的模型规模。
- 检验训练运行是否真正正确，而不仅仅是跑完流程。
- 根据首发症状定位失败训练任务的根因。

## 我们的核心发现 {#s-front-what-we-found}

本手册中的所有实测结论均来自单机运行，因此每页都会说明结果的适用边界。以下五项实测结论将直接影响你的实践决策：

- 引擎死亡后训练任务仍会继续空转而不会自动失败。在我们的机器上，它在 63 分钟内连续记录了 200,533 条错误日志。每次运行务必配合守护脚本启动（见[第 1.2 节](#s-add-a-watchdog)）。
- 在单台 128 GB 内存机器上，1.7B 模型可适配 256 token 的短步长训练，而 4B 模型则装不下（见[第 2.1 节](#s-pick-a-model-size)）。
- 训练器与引擎之间的权重更新耗时不到单步总时间的百分之一。应优先调优训练与 rollout 阶段（见[第 2.4 节](#s-size-the-weight-update)）。
- 确定性推理会让引擎的输出复现自身，但并不能缩小训练器与引擎之间的对数概率（logprob）差距（见[第 4.5 节](#s-use-deterministic-inference)）。
- 因过热暂停的机器会引入非有效计算的墙钟耗时。对比不同运行应基于相同的步数编号，并剔除被暂停打断的步骤（见[第 5.3 节](#s-repeat-a-run)）。

## 我们如何进行测试 {#s-front-how-we-tested-it}

全部命令均在一台 NVIDIA DGX Spark 上运行，搭载一颗 GB10 芯片与 128 GB 由 CPU 和 GPU 共享的统一内存。模型选用 Qwen3-0.6B，数据集为 GSM8K。参考手册中的实验记录列出了镜像摘要、软件版本、随机种子与完整数据表。

由于 GB10 在连续数小时满载下温度会升高，我们使用一个小脚本对其进行了温控守护。由此衍生出三个概念，本手册中的许多耗时指标都依赖于这些定义：

**温控守护（Heat guard）：**当 GPU 温度达到 84 °C 时暂停 Miles 容器、待 GPU 冷却后恢复运行的脚本。[第 1.2 节](#s-add-a-watchdog-guard-the-gpu-heat)展示了具体运行方式。

**暂停（Pause）：**温控守护冻结容器运行的时间段。暂停会使其所处阶段的墙钟时间相应拉长。

**干净步（Clean step）：**计时窗口内未与任何暂停重叠的训练步。我们仅报告干净步的耗时，或取自添加温控守护前运行的耗时。[实验记录](#s-ref-lab-notes)给出了精确判定规则。

Miles 原生面向多 GPU 上的大型混合专家（MoE）模型训练，单张 GPU 无法涵盖其全部特性。每一页都会明确区分哪些结论来自实测、哪些结论仅源于源码分析。

关于 Miles 单步流程的总览可参阅 [Inside Miles 指南](https://rohitghumare.com/guides/inside-miles)，同卡共置循环则详述于 [SGLang 101 第 7.2 节](https://aiengineeringfromscratch.com/manual-sglang-101.html#s-sglang-as-an-rl-rollout-engine)，本手册不再重复。

## 各部分的编排方式 {#s-front-how-the-parts-are-ordered}

```parts
```

Sources: 本节参考 manual.json; capture/gpu/heat-guard.sh; capture/gpu/out-gb10/image-identity.txt; capture/gpu/out-gb10/engine-died-count.txt; capture/gpu/out-gb10/ray-oom-4b-lowmem.log; capture/gpu/miles_grpo.py; capture/gpu/summary/miles-gb10-lab.json.
