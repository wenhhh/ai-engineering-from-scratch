# ZeRO 优化器状态分片(ZeRO Optimizer State Sharding)

> Adam cho mỗi số liệu tồn tại hai phần đánh giá, trung bình là float32──70 tỷ mô hình số liệu mang theo 56 GB  trạng thái tối ưu hóa. ZeRO  giai đoạn 1 sẽ phân chia nó thành N  xếp hạng, mỗi thứ hạng  sở hữu 1/N của trình ưu hóa.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将优化器状态(一阶矩、二阶矩、fp32 主副本) 分到 N 个级别,各拥有 1/N。
- Sử dụng giảm_scatter  chỉ giao từng cấp độ  tự phân mảnh của gradience và, sử dụng lại tất cả cùng 广播更新参数分片。
- 计算阶段 1、2、3 相对普通 DDP 的内存节省表──
- 根据模型大小和带宽预算论证阶段 1、2、3 的选择──

## 问题(Vấn đề)

Thông thường DDP  sao chép mọi thứ: mỗi cấp đều có các tham số hoàn chỉnh, thang độ và trạng thái tối ưu hóa fp16  mô hình có nghĩa là mỗi cấp 14 GB  tham số 14 GB  thang độ 56 GB  trạng thái tối ưu hóa (( hai float32 của Adam 矩); tập luyện tinh tế hỗn hợp cũng cần được dựa trên cơ sở này thêm 28 GB của float32 权重主副本。 trạng thái tối ưu hóa lớn nhất, cũng dễ dàng nhất phân chia, vì chỉ khi cập nhật, trước ngược ngược không truy cập.

ZeRO 阶段 1 分片优化器状态, từng cấp bậc 持有1/N của Adam 矩──反向后,不再全归归约完整梯度并本地更新,而是减少_scatter,让各级只收到自身分片的梯度和──这个级别 更新主参数的自身分片,再聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚聚

## 概念(The Concept)

```mermaid
flowchart TD
  A[完整模型上前向 + 反向] --> B[各 rank 梯度完成]
  B --> C[reduce_scatter 梯度]
  C --> D[rank r 持有梯度和分片 r]
  D --> E[用本地优化器状态对分片 r 执行 Adam 更新]
  E --> F[更新后的参数分片 r]
  F --> G[allgather 参数分片]
  G --> H[下一次前向再次看到完整模型]
```

### ZeRO 阶段(Phase của ZeRO)

| 阶段 | 分片对象 | 每 rank 内存 | 每步通信 |
|-------|----------------|------------------|---------------|
| DDP | 无 | params + grads + optim | 1x allreduce |
| ZeRO-1 | 优化器状态 | params + grads + optim/N | 1x reduce_scatter + 1x allgather |
| ZeRO-2 | 优化器 + 梯度 | params + grads/N + optim/N | 1x reduce_scatter + 1x allgather |
| ZeRO-3 | 优化器 + 梯度 + 参数 | params/N + grads/N + optim/N | 每层 1x allgather + 每层 1x reduce_scatter |

优化器状态主导预算, do đó giai đoạn 1 收益最便宜──阶段 2 需要梯度分片累积逻辑,但带宽相同──阶段 3(FSDP) mỗi lần trước và ngược向都支付逐层通信,换取参数分片的内存下降──本课完整实现阶段 1──

### 内存数学与实际数值 (The memory math, số thực)

P 参数模型 sử dụng Adam 混合精度训练时:

| 项 | 普通方案 | ZeRO-1 | 原因 |
|------|---------|--------|-----|
| fp16 参数 | 2P bytes | 2P bytes | 前向需要 |
| fp16 梯度 | 2P bytes | 2P bytes | 反向需要 |
| fp32 主副本 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| fp32 一阶矩 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| fp32 二阶矩 | 4P bytes | 4P/N bytes | 仅优化器使用 |
| 总计 | 16P bytes | 4P + 12P/N bytes |   |

N=8 时,普通 16P,ZeRO-1 5.5P, giảm 65%──N=64 时,普通 16P,ZeRO-1 4.19P, giảm 74%──

### reduce_scatter 为何优于先 allreduce 再分片(Tại sao reduce_scatter beats allreduce-then-shard)

Allreduce 给每位 完整梯度和──如果只需要分片 r,归约梯度的 (N-1) /N 在等级 r上就浪费了──Reduce_scatter 恰好交交付各级 拥有的分片; mỗi级 字节数与 allreduce 相同(因为 allreduce 是 reduce_scatter + allgather),只是后半段替换为稍后的参数分片全部聚集──净通信与 DDP 相同,内存则被分摊──

```figure
cd-zero-shard
```

## 动手实现(Construit It)

`code/main.py`实现:

- `flatten_params(module)`和 `unflatten_into(module, flat)`:将模型参数打包成连续张量,再还原──平坦布局使分片成简单切片──
- `ZeroOptimizer(model, world_size, rank, lr)`Có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp bậc: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp độ: có cấp: có cấp: có cấp: có cấp: có cấp: có cấp: có cấp::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
- `step()`: đối với trình độ bình thường vận hành giảm_scatter, đối với cấp độ này 分片应用 Adam,再聚 更新参数。
- 演示训练三层 MLP 20 步,并与普通 DDP基线并排印逐步内存预算──

运行:

```bash
python3 code/main.py
```

输出: Lỗ khử từng bước với bảng ghi nhớ, hiển thị ZeRO-1 Mỗi cấp chỉ có 1/N của trạng thái tối ưu hóa, trong khi DDP có một bản sao hoàn chỉnh.

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

三种模式使 ZeRO 足够稳健,可供交付──

**分片检查点很重要。**ZeRO-1  trạng thái tối ưu hóa phân tán ở từng cấp, điểm kiểm tra phải ghi lại quyền sở hữu.

**混合精度是重点。**ZeRO là công nghệ tinh vi hỗn hợp, được phân chia là fp32 主副本── không sử dụng tinh vi hỗn hợp để vận hành ZeRO, sẽ thanh toán fp32 主副本内存税, nhưng không đối phó với fp16 前向收益──生产总部 ZeRO 与 autocast 或 bf16 权重结合──

**阶段 1 近乎免费获益。**带宽通信与DDP相似,节省内存随着N 线性增长,唯一成本是优化器分片簿记――生产默认阶段 1,除非梯度或参数分片内存也成问题――阶段 2 在不增加额外带宽的前提下分片梯度;只有阶段 3才会分片参数本身,并以阶层通信换取那部分内存省――

## 实际应用( Sử dụng nó)

生产模式:

- **DeepSpeed ZeRO。**Để thực hiện.`deepspeed_config.json`选择阶段 1/2/3 与分区大小──
- **PyTorch FSDP。**PyTorch nguyên sinh đối phó với các giải pháp.`ShardingStrategy.SHARD_GRAD_OP`Đối với ZeRO-2,`FULL_SHARD`Đối phó với ZeRO-3:
- **HuggingFace Accelerate。**Trong một cấu hình chung, gói DeepSpeed và FSDP.

## 交付成果(Ship It)

第 79 课流水线并行是正交分片轴: không nằm trong cùng một mô hình间分片优化器状态, mà nằm trên cấp độ 分配层――第 81 课在端到端演示中组合 DDP + ZeRO――

## 练习(Các bài tập)

1. 扩展到 ZeRO-2:反向后将非自分片部分清零, để mỗi cấp chỉ tồn tại riêng của mình梯度分片。
2. 增加内存分析器, 打印级 0 实际 fp32 字节用量与公式预测的对比──
3. 测量普通 DDP với ZeRO-1 Mỗi bước thời gian thực, phân chia trước hướng、 ngược hướng和通信。
4. 实现 ZeRO-1 梯度裁剪: đối với số lượng nét địa phương vuông tất cả giảm,跨所有分片计算 L2 范数。
5. Sử dụng tất cả giảm chứ không phải giảm_scatter 实现朴素 ZeRO, đo lường khoảng thời gian giao thông, sử dụng số lượng luận chứng giảm_scatter 选择。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ZeRO-1 | “优化器分片” | 每 rank 持有 fp32 主副本 + Adam 矩的 1/N |
| ZeRO-2 | “梯度也分片” | reduce_scatter 后各 rank 还丢弃非自身分片梯度 |
| ZeRO-3 | “参数分片” | 每 rank 持有 fp16 参数的 1/N，前向每层 allgather |
| 主副本（Master copy） | “fp32 权重” | 优化器更新的高精度参数副本 |
| 归约散发（Reduce_scatter） | “拆分求和结果” | 仅交付各 rank 自身分片的梯度和 |

## 延伸阅读(Vì tiếp tục đọc)

- [Rajbhandari 等：ZeRO：面向万亿参数模型训练的内存优化（Memory Optimizations Toward Training Trillion Parameter Models）](https://arxiv.org/abs/1910.02054)
- [DeepSpeed ZeRO 文档](https://www.deepspeed.ai/tutorials/zero/)
- [PyTorch FSDP 文档](https://pytorch.org/docs/stable/fsdp.html)
- 阶段 19 第 76 课:本课依赖的减少_散散和所有聚
- 阶段 19 第 80 课: ZeRO 状态必需的分片检查点
