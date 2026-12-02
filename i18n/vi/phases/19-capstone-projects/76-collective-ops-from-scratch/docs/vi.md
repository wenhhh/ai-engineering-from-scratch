# Từ零实现集合通信操作 (Collective Ops Từ đầu)

> Các hoạt động truyền thông tập hợp của các tập hợp được phân phối là allreduce, broadcast,allgather và reduce_scatter.`multiprocessing.Queue`网格上实现一次,对照参考实现验证,路线其余部分就变成连接工作.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 分两轮实现环形全归约(Ring allreduce): Đầu tiên giảm-scatter, tái tổng hợp,并证明 mỗi cấp 每元素通信量为 2(N-1) /N 字节。
- 基于 `multiprocessing.Queue`Ưu điểm trên điểm gửi xây dựng phát sóng  tất cả  giảm_scatter
- Sử dụng cùng một đầu vào đối chiếu `torch.distributed`n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n
- 根据集群形态、延迟下限和带宽上限,论证选择环形还是树形――

## 问题(Vấn đề)

N 个级 上的朴素 allreduce 将张量向根发送 N 次,再广播回来 N 次.$O(N)$增长,根成为瓶,实际时间下限是最慢链路使用时乘 N。环形 allreduce 将其摊为 $2(N-1)$个大小 $T/N$                                                                                                                                                                                                                                                              $2T(N-1)/N$ Với N 增大趋近 $2T$且无论 cluster size lớn hơn sẽ không vượt qua nó. N nhỏ hơn và đường nối chậm cao hơn, hình cây đều giảm 胜出, vì độ sâu là $\log_2(N)$跳,而非 $2(N-1)$◊ Tập thể hình dạng với các bước chọn, GPU chậm nhất trên quyết định bước.

Trong suốt các quá trình tập luyện phân tán này, các cơ sở tập luyện được sử dụng dựa trên bốn ngôn ngữ nguyên thủy này. Phòng DDP của PyTorch sẽ thực hiện mỗi bộ phận một lần tất cả các hoạt động giảm và giảm cùng thang độ. ZeRO sẽ sử dụng các bộ phận giảm_scatter, sử dụng các bộ phận tối ưu hóa, sử dụng tất cả các hoạt động giảm_scatter. FSDP sẽ biến toàn bộ quá trình tiến về phía trước thành tất cả các hoạt động giảm_scatter.

## 概念(The Concept)

```mermaid
flowchart LR
  R0[rank 0] --> Q01[(队列 0 到 1)]
  Q01 --> R1[rank 1]
  R1 --> Q12[(队列 1 到 2)]
  Q12 --> R2[rank 2]
  R2 --> Q23[(队列 2 到 3)]
  Q23 --> R3[rank 3]
  R3 --> Q30[(队列 3 到 0)]
  Q30 --> R0
```

### 两轮环形全归约(Tấm nhẫn tất cả giảm xuống trong hai lần đi)

Để phân chia chỉ số thành N 个等块 của 0..N-1 , mỗi bậc 拥有与其级 相等块索引。 vòng thứ nhất giảm-scatter 运行 N-1 步骤。 trong các bước s,rank r hướng đến bậc (r + 1) mod N 发送块 (r - s) mod N, từ bậc (r - 1) mod N 接收块 (r - s - 1) mod N,并累加到本地副本。N-1 步后,rank 拥有块 r的完整和。 vòng thứ hai tất cả tập lại tái运行 N-1 步, làm cho khối hoàn thành dọc vòng quay, cho đến khi mỗi bậc đều có toàn bộ và r của khối.

| 原语 | 每 rank 字节数 | 步数 | 使用场景 |
|-----------|---------------|-------|-------------|
| 环形全归约（Ring allreduce） | 2T(N-1)/N | 2(N-1) | 大 T、高带宽同构集群 |
| 树形全归约（Tree allreduce） | T log2(N) | 2 log2(N) | 小 T 或高延迟链路 |
| 广播（Broadcast） | T | log2(N) 树 | 参数初始化、标量配置 |
| 全收集（Allgather） | T(N-1)/N | N-1 | 分片前向、ZeRO 取消分片 |
| 归约散发（Reduce_scatter） | T(N-1)/N | N-1 | ZeRO 梯度分片 |

### 队列网格作为 NCCL 替身(Màn lưới hàng rào như là một thay thế cho NCCL)

NCCL trong PCIe và NVLink 上运行, sử dụng phần cứng để gỡ bỏ về về.`multiprocessing.Queue`, có thể cung cấp cho nhà sản xuất đơn lẻ, người tiêu dùng đơn lẻ có điểm thứ tự đối với điểm giao dịch, do đó có Python được mở bán, nhưng mô hình giao tiếp với vòng NCCL giảm tất cả tương tự.

### 对照 gloo 验证(Verify chống lại gloo)

Mỗi ngôn ngữ nguyên thủy đều có đơn vị test: trong cùng một kích thước thế giới trên, sử dụng cùng một lượng đối chiếu để xem  hậu kết khởi nghiệp `torch.distributed`输出──环形 allreduce 与 gloo 差异超过 float32 epsilon,测试即失败──对照参考实现验证不可省略;否则原语会一直看似正确,直到真实训练第10,000步才暴露问题──

```figure
ci-ring-allreduce
```

## 动手实现(Construit It)

`code/main.py`实现:

- `Mesh`类:将 N 个 `multiprocessing.Queue`接成环,为每级 暴露 `send(dst, tensor)`和 `recv(src)`
- `ring_allreduce(mesh, rank, world_size, tensor)`:运行两轮算法──
- `broadcast(mesh, rank, world_size, tensor, src)`: 在对数深度树上广播──
- `allgather(mesh, rank, world_size, tensor)`: thực hiện N-1 次轮转――
- `reduce_scatter(mesh, rank, world_size, tensor)`:allreduce 的前半段──
- `_gloo_reference(op, world_size, tensor)`: dùng glow 上 的 `torch.distributed`处理同一输入,作逐字节相同比较──

运行:

```bash
python3 code/main.py
```

输出:逐原语验证表, đối với các dòng dòng 格与 gloo 输出, sau đó là chứng minh 2T(N-1) /N 缩放规律的逐级 字节计数──

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

三种模式使原语足够稳健,可供交付──

**allreduce 前对梯度分桶。**10 tỷ mô hình số liệu có hàng ngàn thang số lượng. Mỗi thang số lượng một lần giảm tất cả sẽ thanh toán N 次延迟下限.

**通信与计算重叠。**Chuyển đổi theo thứ tự ngược theo thứ tự từng tầng tính toán. Chuyển đổi cuối cùng của một tầng tính toán có thể bắt đầu giảm tất cả, đồng thời tiếp tục tính toán tầng dưới.

**按消息大小选环或树，不凭信仰。**NCCL 带拓检测器, khoảng 1 MB以上消息选环,以下选树──交叉点由带宽与延迟决定:1 MB以上,带宽项 2T(N-1) /N 主导,环胜;以下,log2(N) 跳数胜──硬编码一种拓会在不匹配的消息大小上损吞吞──

## 实际应用( Sử dụng nó)

生产模式:

- **PyTorch DDP。**Trở về truyền tải sau để phân桶 gradiente调调`dist.all_reduce`△桶大小可调;100Gbit 以太网下默认 25 MB 合理。
- **DeepSpeed ZeRO。**Sử dụng giảm_scatter 分片梯度, trong trước hướng trước sử dụng tất cả tập hợp 重建完整参数──本课原语正是 ZeRO 调用操作──
- **FSDP。**前向先用全集 还原层,计算后用减少_scatter 归约,再丢弃还原副本──原语相同,调度不同──

## 交付成果(Ship It)

Trong số các bài học này, các bài học được tập trung vào các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm học sinh, các nhóm, các nhóm học sinh, các nhóm, các nhóm học sinh, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, các nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, nhóm, và các nhóm, nhóm, và các nhóm, nhóm,

## 练习(Các bài tập)

1. 添加树形 allreduce 变体,按消息大小切换环与树,测量交叉点──
2. 添加 `recv_timeout_ms`, làm cho vị trí trì hoãn  báo cáo kết thúc thời gian sai, chứ không phải trục trặc vĩnh viễn.
3. Nói 4 ngôn ngữ gốc`multiprocessing.Queue`替换为 TCP 套接字,保留相同测试,使用真实网络──
4. 添加带宽观测子, sẽ được xếp hạng 字节计数记录到 JSONL。
5. Trong 4 thứ hạng trên đối với 1KB、1MB、16MB 张量比较环与树实时,以实验论证交叉点.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 全归约（Allreduce） | “跨 rank 求和” | 调用后每 rank 持有相同归约张量 |
| 环（Ring） | “快速拓扑” | N-1 个 T/N 大小的块沿环流动两遍 |
| 树（Tree） | “对数拓扑” | 沿二叉树归约，深度 log2(N) 跳 |
| 全收集（Allgather） | “拼接分片” | 每 rank 最终拥有其他所有 rank 的分片 |
| 归约散发（Reduce_scatter） | “拆分求和结果” | 每 rank 最终只拥有一个块的和 |
| 桶（Bucket） | “融合小张量” | 将 N 个小 allreduce 合成一个大操作 |

## 延伸阅读(Vì tiếp tục đọc)

- [PyTorch Distributed：NCCL 集合通信（NCCL collectives）](https://pytorch.org/docs/stable/distributed.html#collective-functions)
- [Horovod 环形全归约（Ring allreduce）论文](https://arxiv.org/abs/1802.05799)
- [NCCL 拓扑与算法选择（Topology and algorithm selection）](https://docs.nvidia.com/deeplearning/nccl/user-guide/docs/index.html)
- [Patarasuk 和 Yuan：带宽最优全归约算法（Bandwidth optimal allreduce algorithms）](https://www.cs.fsu.edu/~xyuan/paper/09jpdc.pdf)
- 阶段 10 第 05 课: Tập luyện phân tán
- 阶段 19 第 77 课: dựa trên những nguyên ngữ kết nối DDP
