---
id: distributed-training
title: DDP、FSDP、ZeRO 与流水线并行
code: DF
subtitle: 选择并行策略、估算显存、连接集合通信并排查挂起问题。CPU 上采用 PyTorch gloo。
hue: 280
sources: phases/10-llms-from-scratch/05-scaling-distributed, phases/10-llms-from-scratch/19-dualpipe-parallelism, phases/19-capstone-projects/48-distributed-fsdp-ddp, phases/19-capstone-projects/76-collective-ops-from-scratch, phases/19-capstone-projects/77-data-parallel-ddp, phases/19-capstone-projects/78-zero-parameter-sharding, phases/19-capstone-projects/79-pipeline-parallel
source_hash: a601a24bdbc9c6e0
---

## 四种策略横向对比
type: comparison
span: 2
from: phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md, phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md

| 维度 | DDP | FSDP 或 ZeRO-3 | 流水线并行 | 张量并行 |
|---|---|---|---|---|
| 切分对象 | 批次数据 | 参数、梯度、优化器 | 按层切分模型 | 每个权重矩阵 |
| 单卡显存 | 完整副本，无减少 | 每份状态的 1/N | 一组网络层 | 每层的分片 |
| 通信流量 | 梯度 all-reduce | 逐层 all-gather 与 reduce-scatter | 层边界的激活值 | 每次矩阵乘后 all-reduce |
| 互联要求 | 与计算重叠 | 高于普通数据并行 | 跨节点低带宽 | 节点内 NVLink |
| 主要开销 | 显存占用 | 每次前向都要聚合 | 流水线气泡 | 每层之后的延迟 |

## 适用场景
type: concepts
from: phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md, phases/19-capstone-projects/78-zero-parameter-sharding/docs/en.md, phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md, phases/10-llms-from-scratch/19-dualpipe-parallelism/docs/en.md

- **DDP**: 模型放得进单卡，但数据集放不下。
- **FSDP**: 模型也无法装入单张加速卡。
- **ZeRO-1**: 默认选项。通信带宽与 DDP 相同，显存随 N 线性下降。
- **ZeRO-2 或 ZeRO-3**: 参数分片显存也成为瓶颈时选用。
- **张量并行**: 节点内使用，依赖高速 GPU 互联。
- **流水线并行**: 跨节点扩展，带宽需求较低。
- **DualPipe**: 千卡以上规模、专家并行（EP）繁重的 MoE 模型。
- **DualPipeV**: 稠密模型或轻量 EP 模型，仅保留一份参数副本。

## ZeRO 各阶段对比
type: comparison
span: 2
from: phases/19-capstone-projects/78-zero-parameter-sharding/docs/en.md, phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md

| 维度 | DDP | ZeRO-1 | ZeRO-2 | ZeRO-3 |
|---|---|---|---|---|
| 分片内容 | 无 | 优化器状态 | 优化器 + 梯度 | 优化器 + 梯度 + 参数 |
| 单 rank 显存 | 参数 + 梯度 + 优化器 | 参数 + 梯度 + 优化器/N | 参数 + 梯度/N + 优化器/N | 参数/N + 梯度/N + 优化器/N |
| 单步通信 | 1 次 allreduce | 1 次 reduce_scatter + 1 次 allgather | 1 次 reduce_scatter + 1 次 allgather | 逐层 allgather 与 reduce_scatter |
| 显存节省 | 无 | 约降至 1/4 | 约降至 1/8 | 约降至 1/N |
| PyTorch FSDP 名称 | 未列出 | 未列出 | `ShardingStrategy.SHARD_GRAD_OP` | `FULL_SHARD` |

## 显存数字速查
type: concepts
from: phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md, phases/19-capstone-projects/78-zero-parameter-sharding/docs/en.md

- **Adam 状态**: FP32 的 m 与 v。70B x 4 字节 x 2 = 560GB。
- **普通混合精度**: 每个 rank 需 16P 字节。
- **ZeRO-1**: 4P + 12P/N 字节。N=8 时为 5.5P，减少 65%。
- **70B 模型 8 卡 FSDP**: 每卡 105 GB，仍超过 80GB 显存。
- **7B 混合精度**: 112 GB 降至 84 GB，优化器仍保持 FP32。
- **有效批大小**: per_gpu_batch_size x N。

## 流水线调度对比
type: comparison
from: phases/10-llms-from-scratch/19-dualpipe-parallelism/docs/en.md, phases/10-llms-from-scratch/19-dualpipe-parallelism/code/main.py

| 维度 | 1F1B | Zero Bubble | DualPipe | DualPipeV |
|---|---|---|---|---|
| 参数副本数 | 1 | 1 | 2 | 1 |
| 气泡随微批变化 | 增长 | 增长 | 恒定 | 小幅增长 |
| 计算通信重叠 | 极少 | 部分 | 完全 | 部分 |
| 模拟器函数 | `bubble_1f1b` | `bubble_zero_bubble` | `bubble_dualpipe` | `bubble_dualpipev` |

## 集合通信操作
type: comparison
from: phases/19-capstone-projects/76-collective-ops-from-scratch/docs/en.md

| 维度 | Ring allreduce | Tree allreduce | Allgather | Reduce_scatter |
|---|---|---|---|---|
| 单 rank 通信量 | 2T(N-1)/N | T log2(N) | T(N-1)/N | T(N-1)/N |
| 通信步数 | 2(N-1) | 2 log2(N) | N-1 | N-1 |
| 适用场景 | 大消息 T | 小消息 T、高延迟 | ZeRO 参数聚合 | ZeRO 梯度分片 |
| 消息大小 | 约 1 MB 以上 | 约 1 MB 以下 | 任意 | 任意 |

## 队列网格上的 Ring Allreduce
type: architecture
from: phases/19-capstone-projects/76-collective-ops-from-scratch/docs/en.md, phases/19-capstone-projects/76-collective-ops-from-scratch/code/main.py

```arch
node | r0 | 1,1 | rank 0 | 持有分片 0 | process
node | r1 | 2,1 | rank 1 | 持有分片 1 | process
node | r2 | 2,2 | rank 2 | 持有分片 2 | process
node | r3 | 1,2 | rank 3 | 持有分片 3 | process
edge | r0 | r1 | 队列 0->1
edge | r1 | r2 | 队列 1->2
edge | r2 | r3 | 队列 2->3
edge | r3 | r0 | 队列 3->0
```

## DDP 工作进程循环
type: annotated-code
lang: python
from: phases/19-capstone-projects/77-data-parallel-ddp/code/main.py

```python
dist.init_process_group(
    backend="gloo",
    init_method=f"file://{init_file}",  # 文件集合点
    rank=rank,
    world_size=world_size,
)
torch.manual_seed(SEED)  # 各 rank 保持相同初始化
ddp = DistributedDataParallel(model, world_size=world_size)  # 广播参数
for step in range(steps):
    offset = step * world_size * batch + rank * batch  # 当前进程的数据切片
    optim.zero_grad(set_to_none=True)
    loss.backward()
    ddp.sync_grads()  # all_reduce SUM，再除以 world_size
    optim.step()
```

## 集合通信调用
type: task-table
span: 2
from: phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md, phases/19-capstone-projects/77-data-parallel-ddp/code/main.py, phases/19-capstone-projects/78-zero-parameter-sharding/code/main.py, phases/19-capstone-projects/79-pipeline-parallel/code/main.py, phases/19-capstone-projects/77-data-parallel-ddp/docs/en.md

| 任务 | 代码 |
|---|---|
| 设置集合点端口 | `os.environ["MASTER_PORT"] = str(port)` |
| 启动 CPU 进程组 | `dist.init_process_group(backend="gloo", rank=rank, world_size=world_size)` |
| 同步所有 rank 的初始参数 | `dist.broadcast(p.data, src=0)` |
| 梯度求和 | `dist.all_reduce(p.grad.data, op=dist.ReduceOp.SUM)` |
| 梯度求均值 | `p.grad.data.div_(world_size)` |
| ZeRO-1 梯度归约分片 | `dist.reduce_scatter(local_grad, chunks, op=dist.ReduceOp.SUM)` |
| ZeRO-1 聚合参数分片 | `dist.all_gather(gathered, self.master_shard)` |
| 计算 GPipe 气泡率 | `bubble_fraction(num_stages, num_microbatches)` |

## 运行课程示例
type: command-table
from: phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md, phases/19-capstone-projects/48-distributed-fsdp-ddp/code/main.py, phases/19-capstone-projects/76-collective-ops-from-scratch/docs/en.md, phases/19-capstone-projects/77-data-parallel-ddp/docs/en.md, phases/19-capstone-projects/78-zero-parameter-sharding/docs/en.md, phases/19-capstone-projects/79-pipeline-parallel/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 第 48 课：2 个 gloo rank，写入 `outputs/ddp-demo.json` |
| `--world-size 4` | 第 48 课：4 个 rank，参数偏差小于 1e-3 |
| `--no-write` | 第 48 课：跳过写入 JSON 文件 |
| `python3 code/main.py` | 第 76 课：队列网格对比 gloo 与字节计数 |
| `python3 code/main.py` | 第 77 课：单进程对比 4 rank DDP |
| `python3 code/main.py` | 第 78 课：损失与 ZeRO-1 显存对比表 |
| `python3 code/main.py` | 第 79 课：甘特图与流水线气泡百分比 |

## 代码默认值
type: defaults
from: phases/19-capstone-projects/48-distributed-fsdp-ddp/code/main.py, phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md, phases/19-capstone-projects/76-collective-ops-from-scratch/code/main.py, phases/19-capstone-projects/76-collective-ops-from-scratch/docs/en.md, phases/19-capstone-projects/79-pipeline-parallel/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--world-size` | 2 | 第 48 课进程数 |
| `--backend` | `gloo` | GPU 上改用 `nccl` |
| `--num-steps` | 6 | 第 48 课训练步数 |
| `--batch-size` | 8 | 每个 rank 的批大小 |
| `RECV_TIMEOUT_S` | 30.0 | 队列网格接收超时时间 |
| DDP 分桶大小 | 25 MB | 每个桶执行一次 allreduce |
| `NUM_STAGES` | 4 | 第 79 课流水线阶段数 |
| `NUM_MICROBATCHES` | 8 | 第 79 课微批数量 |

## 故障排查
type: troubleshooting
from: phases/19-capstone-projects/48-distributed-fsdp-ddp/docs/en.md, phases/19-capstone-projects/77-data-parallel-ddp/docs/en.md, phases/19-capstone-projects/79-pipeline-parallel/docs/en.md, phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 各 rank 从第一步即发散 | 每个 rank 各自随机初始化 | 构造时执行 `dist.broadcast(tensor, src=0)` |
| 所有 rank 看到相同批次 | 数据洗牌共用同一种子 | 洗牌时使用 `torch.manual_seed(seed + rank)` |
| Allreduce 发生死锁 | 被跳过的参数没有梯度 | 设置 `find_unused_parameters=True` |
| 梯度累积训练变慢 | 每个微批都触发 allreduce | 将微批包裹在 `no_sync()` 中 |
| N 变化后学习率失效 | 仅求和未除以进程数 | 梯度总和除以 `world_size` |
| 流水线通信挂起 | 所有阶段先发送再接收 | 偶数 rank 先发后收，奇数 rank 先收后发 |
| 某一阶段拖慢整轮周期 | 按参数量均分阶段 | 按各阶段 FLOPs 均衡切分 |
| 8 卡 80GB 跑 70B FSDP 溢出 | 每卡需要 105 GB | 扩至 16 卡或启用激活重计算 |

## 问答
type: qa
from: phases/19-capstone-projects/77-data-parallel-ddp/docs/en.md, phases/10-llms-from-scratch/05-scaling-distributed/docs/en.md, phases/19-capstone-projects/79-pipeline-parallel/docs/en.md, phases/19-capstone-projects/78-zero-parameter-sharding/docs/en.md, phases/10-llms-from-scratch/19-dualpipe-parallelism/docs/en.md

- **为什么求均值而不直接求和？** 单卡调好的学习率可直接沿用到四卡。
- **混合精度能让显存减半吗？** 不能，大约节省 25%。
- **M=8, N=4 时 GPipe 气泡多大？** 27%。当 M=64, N=4 时降至 4.5%。
- **GPipe 还是 1F1B？** 二者气泡比例相同，1F1B 可限制激活显存上限。
- **为什么 ZeRO 使用 reduce_scatter？** 每个 rank 只需拿回属于自己分片的求和结果。
- **ZeRO-3 和 FSDP 是一样的吗？** 是的，二者底层机制相同。
- **不足千卡有必要用 DualPipe 吗？** 大材小用，此时气泡占总开销的比例很小。
