# 选择张量并行、流水线并行还是数据并行

> 张量并行用于切分单卡放不下的模型，数据并行则用于复制单卡放得下的模型。

单张 GPU 不够用了。读完本节后，你可以依据一棵简短的决策树选定合适的并行拓扑方案。

## 回答三个问题 {#s-choose-tensor-pipeline-or-data-parallelism-answer-three-questions}

| 问题 | 如果是 | 如果否 |
|---|---|---|
| 模型能否装进单张 GPU，且留出所需的 KV 缓存空间？ | 使用数据并行：每张 GPU 放一份完整副本，`--data-parallel-size N`。总输出随副本数成比例增长。 | 需要跨 GPU 切分模型。下一个问题决定切分边界。 |
| 切分后的模型能否装进单台机器内？ | 将切分限制在单台机器内部。下一个问题决定具体布局。 | 跨机器叠加流水线并行，具体见下表后的列表说明。 |
| 同一台机器内的 GPU 之间是否有 NVLink，且 GPU 数量能否整除模型结构？ | 使用张量并行，`--tensor-parallel-size N`。 | 在单机内使用流水线并行，`--pipeline-parallel-size N`。 |

当模型需要跨越多台机器部署时：

- 将 `--pipeline-parallel-size` 设为机器数量，并将 `--tensor-parallel-size` 设为每台机器内的 GPU 数量。
- 张量并行度必须能够整除模型的注意力头（Attention head）数量。
- 如果每台机器上的 GPU 数量无法整除注意力头数，请设为 `--tensor-parallel-size 1`，并将流水线并行度设为总 GPU 数。

```figure
id: fig-6-1
kind: decision
title: 三个核心问题
claim: 三个问题即可确定并行布局；而在单机内部，GPU 间的互联方式与整除关系决定了选用张量并行还是流水线并行。
caption: 从顶部开始，沿回答路径向下判断。依据 vLLM v0.31.0 文档绘制。
```

## 了解每种布局的代价 {#s-choose-tensor-pipeline-or-data-parallelism-know-what-each-layout-costs}

| 布局 | 切分对象 | 通信开销 | 最适用场景 |
|---|---|---|---|
| 张量并行（Tensor） | 把每一层切分到多张 GPU 上 | 每经过一层都要通信一次，因此需要 NVLink 等高速互联 | 单卡放不下、但单机内能放下的模型 |
| 流水线并行（Pipeline） | 按层划分成不同阶段，放到不同 GPU 上 | 仅在每个阶段边界通信一次 | 单机放不下，或单机内 GPU 没有 NVLink |
| 数据并行（Data） | 不切分，每张 GPU 持有完整副本 | 副本之间无需通信 | 模型能放下，需要提升总输出吞吐量 |
| 专家并行（Expert） | 切分混合专家模型中的各个专家 | 仅在专家层前后通信 | 大型 MoE 模型，详见[MoE 并行页](#s-serve-moe-models-with-expert-parallelism) |

张量并行还会同时切分权重和 KV 缓存，因此每张 GPU 能腾出更多空间用于缓存。当模型权重几乎占满单张 GPU 时，两张 GPU 合计可容纳的 KV 缓存池往往是单卡的好几倍。

## 检查 GPU 之间的互联链路 {#s-choose-tensor-pipeline-or-data-parallelism-check-the-link-between-gpus}

张量并行在每一层计算后都会发送数据。对于仅通过 PCIe 相连的 GPU（例如同一台主机上的两张 L4），这些通信开销可能抵消切分带来的收益。vLLM 文档建议在这种机器上改用流水线并行，因为它只在阶段边界传输数据。此外，流水线并行也允许 GPU 数量不整除模型结构。在这种硬件上定型之前，请先对不同布局进行对比实测。

这部分未在我们的硬件上实测。我们尚未在双 L4 上运行过张量并行或数据并行的 vLLM 实例。

## 启动第二台机器 {#s-choose-tensor-pipeline-or-data-parallelism-start-a-second-machine}

vLLM 可以借助 Ray（跨多机部署的默认方案）或自带的多进程启动器跨机器运行单个服务实例。我们未实际运行这两种方案。以下步骤来自 vLLM 0.31.0 官方文档，以两台各配 8 张 GPU 的机器为例。

首先，验证各 GPU 之间可以正常通信。vLLM 排障指南提供了一段简短的测试脚本，用于执行 NCCL 和 Gloo 的 all-reduce 调用。在每台机器上将其保存为 `test.py`，然后在两台机器上同时运行，第一台机器设 `NODE_RANK=0`，第二台机器设 `NODE_RANK=1`：

```bash
NCCL_DEBUG=TRACE torchrun --nnodes 2 --nproc-per-node 8 \
  --rdzv_backend=static --rdzv_endpoint=<head-ip>:29400 \
  --node-rank $NODE_RANK test.py
```

当网络和驱动都正常时，每个进程会打印四行成功信息，第一行是 `PyTorch NCCL is successful!`。官方文档正文中写成了另一句提示，应以脚本实际打印的输出为准。

**使用 Ray。** vLLM 仓库内置了 `run_cluster.sh` 脚本，用于在每台机器上拉起 vLLM 容器镜像和 Ray 节点。请为每台机器指定各自在私有网络上的 `VLLM_HOST_IP`。在第一台机器上运行：

```bash
bash run_cluster.sh vllm/vllm-openai:v0.31.0 <head-ip> --head ~/.cache/huggingface -e VLLM_HOST_IP=<head-ip>
```

在第二台机器上运行：

```bash
bash run_cluster.sh vllm/vllm-openai:v0.31.0 <head-ip> --worker ~/.cache/huggingface -e VLLM_HOST_IP=<worker-ip>
```

请保持两个终端会话处于打开状态，关闭任意一个都会导致集群停止。随后，在任一容器内检查 Ray 是否已识别全部节点和 GPU：

```bash
ray status
```

只需在其中一台机器上启动服务，它会自动调度所有机器上的 GPU：

```bash
vllm serve Qwen/Qwen3-30B-A3B-Instruct-2507 \
  --tensor-parallel-size 8 --pipeline-parallel-size 2 \
  --distributed-executor-backend ray
```

**不使用 Ray。** 在两台机器上使用相同的模型和并行规模参数分别运行 `vllm serve`。第一台机器加上 `--nnodes 2 --node-rank 0 --master-addr <head-ip>`；第二台机器加上 `--nnodes 2 --node-rank 1 --master-addr <head-ip> --headless`，此时第二台只运行工作进程，不启动 API 服务器。

机器之间的通信流量未加密，且具备在另一侧执行代码的能力。务必将其隔离在不可信主机无法访问的私有网络中。

## 统计进程数量 {#s-choose-tensor-pipeline-or-data-parallelism-count-the-processes}

在数据并行下，vLLM 会为每份副本启动一个引擎核心（Engine core），外加一个保持各副本同步的协调器（Coordinator）。在张量并行下，则是在单个引擎核心下为每张 GPU 启动一个工作进程（Worker）。具体进程数量见[进程架构页](#s-why-vllm-runs-three-kinds-of-process)。

## 为超长提示词启用上下文并行 {#s-choose-tensor-pipeline-or-data-parallelism-use-context-parallelism-for-very-long-prompts}

对于长达数十万词元的提示词，vLLM 支持通过预填充与解码上下文并行（Context parallelism）将单条序列切分到多张 GPU 上。仅当单条超长请求成为瓶颈时才需要启用它，不要用来应对大量短请求场景。

```takeaways
- 模型单卡放得下就用数据并行，放不下就用张量并行。
- 需要跨机器时叠加流水线并行，并先跑通 NCCL 连通性测试。
- 在单机内若 GPU 缺少 NVLink，改用流水线并行。
- 在缺少高速互联的 GPU 上，实测对比张量并行与数据并行后再做决定。
```

Sources: vLLM v0.31.0 源码（vllm/config/parallel.py、vllm/engine/arg_utils.py、examples/ray_serving/run_cluster.sh）、vLLM v0.31.0 文档（docs/serving/parallelism_scaling.md、docs/usage/troubleshooting.md、docs/serving/distributed_troubleshooting.md、docs/serving/data_parallel_deployment.md、docs/serving/context_parallel_deployment.md）。
