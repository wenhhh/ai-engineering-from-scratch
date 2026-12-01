# Evidence: cheatsheets/distributed-training.md

缩写: P10 = phases/10-llms-from-scratch, P19 = phases/19-capstone-projects. L05 = P10/05-scaling-distributed, L19 = P10/19-dualpipe-parallelism, L48 = P19/48-distributed-fsdp-ddp, L76 = P19/76-collective-ops-from-scratch, L77 = P19/77-data-parallel-ddp, L78 = P19/78-zero-parameter-sharding, L79 = P19/79-pipeline-parallel. d = docs/en.md, c = code/main.py.

## 四种策略横向对比 (comparison)
- 切分对象: 批次 L05/d:50, 参数梯度优化器 L05/d:106, 网络层 L05/d:96, 权重矩阵 L05/d:84,86
- 单卡显存: 完整副本不减少 L05/d:54. 1/N L05/d:106. 每卡若干层 L05/d:96. 每层分片 L05/d:215
- 通信流量: all-reduce L05/d:279. all-gather 与 reduce-scatter L05/d:108,144. 层边界激活 L05/d:98. 每次矩阵乘后 all-reduce L05/d:90
- 互联要求: 与计算重叠 L05/d:52. 高于普通 DP L05/d:121. 跨节点 L05/d:98. NVLink L05/d:90
- 主要开销: 显存 L05/d:54. 每次前向聚合 L48/d:71. 气泡 L05/d:100. 延迟 L05/d:90

## 适用场景 (concepts)
- DDP 适用条件: L48/d:19
- FSDP 适用条件: L48/d:19
- ZeRO-1 默认选用，同带宽下线性节省显存: L78/d:95
- 参数分片显存受限时选 ZeRO-2 或 ZeRO-3: L78/d:95
- 节点内高速互联使用张量并行: L05/d:90, 207
- 跨节点低带宽使用流水线并行: L05/d:98, 208
- 千卡级 EP 密集型 MoE 用 DualPipe: L19/d:97, 103
- 稠密或轻 EP 模型用单副本 DualPipeV: L19/d:94, 97

## ZeRO 各阶段对比 (comparison)
- 分片内容行，从无到全分片: L78/d:40-43
- 单 rank 显存行: L78/d:40-43
- 单步通信行: L78/d:40-43
- 显存节省行 ~4x、~8x、~Nx: L05/d:173-175
- PyTorch FSDP 名称行，SHARD_GRAD_OP 对应 ZeRO-2，FULL_SHARD 对应 ZeRO-3: L78/d:102

## 显存数字速查 (concepts)
- Adam 70B x 4 字节 x 2 = 560GB: L05/d:44
- 普通混合精度 16P 字节: L78/d:58
- 4P + 12P/N，N=8 为 5.5P 减少 65%: L78/d:58, 60
- FSDP 70B 8 卡需 105 GB，超出 80GB: L05/d:117, 119
- 7B 112 GB 降至 84 GB，优化器保留 FP32: L05/d:197-198, 200
- per_gpu_batch_size x N: L05/d:56

## 流水线调度对比 (comparison)
- 参数副本数行: L19/d:94
- 气泡随微批变化行: L19/d:95
- 计算通信重叠行: L19/d:96
- 模拟器函数 bubble_1f1b、bubble_zero_bubble、bubble_dualpipe、bubble_dualpipev: L19/c:27, 38, 48, 57

## 集合通信操作 (comparison)
- 单 rank 通信量行: L76/d:43-47
- 通信步数行: L76/d:43-47
- 适用场景行: L76/d:43-47
- 消息大小行，~1 MB 以上用 ring，以下用 tree: L76/d:88

## 队列网格上的 Ring Allreduce (architecture, 4 nodes, 4 edges)
- rank 0 与队列 0 到 1: L76/d:27
- rank 1 与队列 1 到 2: L76/d:28-29
- rank 2 与队列 2 到 3: L76/d:30-31
- rank 3 与队列 3 到 0: L76/d:32-34
- 每个 rank 持有与自身编号对应的分片: L76/d:39
- ring 实现代码: L76/c:87-117

## DDP 工作进程循环 (annotated-code)
- init_process_group 使用 gloo、文件 rendezvous、rank 与 world_size: L77/c:102-107
- torch.manual_seed(SEED): L77/c:108
- DistributedDataParallel 广播参数: L77/c:110, 67-74
- offset 对应自身数据切片: L77/c:117
- zero_grad、backward、sync_grads 与 step: L77/c:120, 123-125
- sync_grads 执行 all_reduce SUM 后 div_: L77/c:80-81

## 集合通信调用 (task-table, 8)
- MASTER_PORT: L48/d:89
- init_process_group gloo: L48/d:90
- dist.broadcast(p.data, src=0): L77/c:74
- dist.all_reduce SUM: L77/c:80
- p.grad.data.div_(world_size): L48/d:107
- dist.reduce_scatter: L78/c:146
- dist.all_gather: L78/c:157
- bubble_fraction: L79/c:37

## 运行课程示例 (command-table, 7)
- 第 48 课运行两 rank 并写 ddp-demo.json: L48/d:123, 126
- --world-size 4 与 1e-3 参数偏差: L48/d:142
- --no-write: L48/c:384
- 第 76 课输出: L76/d:75, 78
- 第 77 课输出: L77/d:78, 81
- 第 78 课输出: L78/d:82, 85
- 第 79 课输出: L79/d:67, 70

## 代码默认值 (defaults, 8)
- --world-size 2: L48/c:379
- --backend gloo: L48/c:380
- --num-steps 6: L48/c:381
- --batch-size 8: L48/c:382
- GPU 上使用 nccl: L48/d:23
- RECV_TIMEOUT_S = 30.0: L76/c:29
- DDP 默认分桶 25 MB: L76/d:94
- NUM_STAGES = 4: L79/c:27
- NUM_MICROBATCHES = 8: L79/c:28

## 故障排查 (troubleshooting, 8)
- 未广播导致各 rank 发散: L48/d:97
- 共用洗牌种子，需用 seed + rank: L77/d:60
- 死锁问题设 find_unused_parameters=True: L77/d:87
- 梯度累积使用 no_sync: L77/d:91
- SUM 未除进程数会破坏学习率: L77/d:52
- 流水线收发死锁，偶先发奇先收: L79/d:80
- 按阶段均衡 FLOPs: L79/d:45
- 105 GB 需 16 卡或激活重计算: L05/d:119

## 问答 (qa, 7)
- 求均值而非直接求和: L77/d:52
- 混合精度省约 25%: L05/d:453
- M=8 N=4 时 27%，M=64 时 4.5%: L79/d:21
- 1F1B 气泡相同且限制激活显存: L79/d:41, 110
- reduce_scatter 仅取回自身分片: L78/d:64
- ZeRO-3 等同于 FSDP: L05/d:177
- 不足千卡不必用 DualPipe: L19/d:103
