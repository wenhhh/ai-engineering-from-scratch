# Từ零实现数据并行 DDP(Data Parallel DDP Từ đầu)

> DistributedDataParallel is allreduce 之上的子── gói mô hình, từ cấp 0 广播初始参数, làm cho từng cấp 起点一致, cho mỗi参数 lắp đặt ngược向子 để thực hiện đối với thang allreduce,剩下就是梯度下降── toàn bộ mô hình chỉ có 200 行──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 连接具有 `DistributedDataParallel`形式的包装器,广播初始参数 và ngược向传播后全归约梯度──
- 用 `torch.multiprocessing.spawn`启动 N 个 CPU cấp độ, sử dụng gloo 后端和基于文件的会议──
- Để tập luyện cùng mô hình và chuỗi dữ liệu, hiển thị giá cả các tham số từng bước, chứng minh độ phù hợp.
- 论证分桶 (梯度融合) 和重叠 (反向时通信) làm thế nào sẽ có thể vận hành DDP 变为生产 DDP。

## 问题(Vấn đề)

Có 10 tỷ tham số và 12 GB mô hình hoạt động không thể đặt vào một khối GPU tiêu dùng cấp dưới. Ngay cả khi được bỏ ra, đào tạo cũng cần một số tuần.

Không có thang tự,N 个副本 đến bước 2 được phân chia. Nó không còn là một mô hình sử dụng nhiều hơn dữ liệu đào tạo, mà là sự chia sẻ trọng lượng ban đầu của mô hình độc lập. Nó làm việc kém hơn. Mỗi tham số một lần tất cả giảm, không chồng lên, không phân桶), mạng trở thành một chai, GPU không và truyền tải.

## 概念(The Concept)

```mermaid
sequenceDiagram
  participant R0 as rank 0
  participant R1 as rank 1
  participant R2 as rank 2
  participant R3 as rank 3
  R0->>R1: 广播参数
  R0->>R2: 广播参数
  R0->>R3: 广播参数
  Note over R0,R3: 在各自分片上前向 + 反向
  R0->>R1: 全归约梯度桶
  R1->>R2: 全归约梯度桶
  R2->>R3: 全归约梯度桶
  R3->>R0: 全归约梯度桶
  Note over R0,R3: 基于相同梯度执行 optimizer.step
```

### DDP 所需三种操作 (DDP cần 3 hoạt động)

| 阶段 | 集合通信 | 原因 |
|-------|-----------|-----|
| 初始化 | 从 rank 0 广播 | 各 rank 从相同参数开始 |
| 反向后 | 全归约各梯度 | 优化器基于平均梯度更新 |
| 某些时候 | 广播缓冲区 | 批归一化运行统计保持同步 |

### 为何用平均值而非和 ( Tại sao có trung bình và không có tổng)

Allreduce-SUM Không trừ bằng world_size 得到平均梯度──平均值不随 world_size 变化:单级 调好的学习率可用于四级,因为每步梯度量级不变──Allreduce-SUM 不除,就迫使每次改变集群大小都重新调学习率──DDP 包装 SUM 并做除法,本课也如此──

### 为何梯度分桶 (( Tại sao các gradient vỏ)

Transformer có hàng ngàn parameter 张量── mỗi 张量一次 allreduce 会支付 hàng ngàn lần gloo 延迟下限──DDP sẽ gradiente合为约25 MB 桶, mỗi桶 một lần allreduce──传输总字节数不变,但延迟在桶内摊销──本课微型模型将全部 gradiente放入一个桶;可迁移的是这个结构──

### 为何固定种子 (( Tại sao đinh hạt giống)

Các cấp độ phải sử dụng`torch.manual_seed(seed + rank)`打乱数据, dùng `torch.manual_seed(seed)`Các phân tích khởi nghiệp chỉ sử dụng chia sẻ hạt giống gây rối dữ liệu sẽ cho phép từng cấp độ xem cùng một loạt thứ tự, trái ngược với các dữ liệu cùng đi; đối với các phân tích, việc phát sóng bắt đầu từ cấp độ 0 khi xây dựng là chìa khóa để giữ cho mỗi bản sao phù hợp, nó sẽ bao gồm mỗi cấp độ từ giá trị khởi nghiệp.

```figure
ci-ddp-grad-sync
```

## 动手实现(Construit It)

`code/main.py`实现:

- `MiniMLP`: 3 tầng MLP, nhỏ đến vài giây, lớn đến đủ để thể hiện logic kết nối.
- `DistributedDataParallel(model, world_size)`: xây dựng时广播参数, quay lại đóng gói,其 `sync_grads`sẽ tích lũy tất cả giảm 求和梯度除以世界_size.
- `worker(rank, world_size, ...)`: Complete training cycle, chứa toàn bộ `torch.distributed`Đổi lại, tiến lên, ngược lại, cùng tiến lên, mới.
- `_reference_single_process_loop(...)`: trên một thứ tự trên cùng một thứ tự dữ liệu tập luyện mô hình tương tự, được sử dụng để thử nghiệm giá từng bước từng chữ số.

运行:

```bash
python3 code/main.py
```

输出: biểu đồ tập luyện từng bước, đối với các quá trình đơn với 4 cấp độ DDP của mất mát và các tham số thử nghiệm và―― hai đường dẫn của mất mát cong cong cong trong浮点 epsilon 内一致, chứng minh thang độ đồng bộ chính xác――

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

三种模式使 DDP 足够稳健,可供交付──

**找出未使用参数。**Một số đường lối trước có điều kiện nhảy qua các tham số, nhưng DDP 桶就绪子 vẫn chờ đợi chúng, tất cả giảm vì chết khóa.`find_unused_parameters=True`Hãy xem xem DDP có được mức độ nào. Giá cả là mỗi bước qua biểu đồ tính toán, vì vậy, trước phải đóng cửa.

**静态图优化。**Mỗi bước tiến lên một thời điểm ổn định,`static_graph=True`允许 DDP 预计算桶调度──规模大时很重要: mỗi bước省几毫秒,累积 10000 步便可观──

**梯度累积需谨慎。**累积 K 个微批次不逐步,可带来10倍吞吐收益;;DDP 提供上下文管理器 `no_sync()`, tạm dừng ngược lại sau tất cả giảm đi.  quên nó là làm trắng K sau tất cả giảm đi, thấm xuống xuống đáy bộ.

## 实际应用( Sử dụng nó)

生产模式:

- **PyTorch DDP。**标准实现――`torch.nn.parallel.DistributedDataParallel(model)`连接分桶、重叠和 no_sync 上下文。
- **HuggingFace Accelerate。**增加处理 `torchrun`环境变量和模型包装的启动器, tầng dưới vẫn là DDP──
- **Megatron-LM 数据并行。**Đối với bộ DDP mô hình lớn và cùng hành động với khối lượng; phần cùng hành động dữ liệu vẫn là ngược chiều sau tất cả giảm.

## 交付成果(Ship It)

Chương 78 课 ZeRO 分片用减少_scatter 替换 từng参数 allreduce,使 mỗi cấp chỉ tồn tại riêng phân mảnh của trạng thái tối ưu hóa.

## 练习(Các bài tập)

1. Tăng được quy định các thùng độ lớn, giảm tốc độ của các số liệu so với các mô hình sâu hơn.
2. sẽ`no_sync()`实现为上下文管理器,验证 K 个微批次累积与单进程基线一致.
3. 增加 `find_unused_parameters`模式,让前向有时跳过一个 MLP层;不设标志时运行应死锁──
4. 将 gloo 替换为只用 `torch.distributed.barrier()`Đồng thời, cơ hội dựa trên tất cả giảm thiểu sự khác biệt với dựa trên rào cản đồng bộ.
5. Trong số số 1 ̊16 ̊256 ̊2, tỷ lệ đo thang cùng với tỷ lệ đo lường, và giải thích quy tắc quy mô nhỏ hơn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分布式数据并行（DDP） | “数据并行” | 每步广播参数、全归约梯度的包装器 |
| 桶（Bucket） | “融合梯度” | 将 N 个小 allreduce 合为一个大操作 |
| 重叠（Overlap） | “隐藏通信” | 后续层仍在反向计算时发起 allreduce |
| no_sync | “累积” | 为梯度累积跳过反向后的 allreduce |
| find_unused | “有分支的前向” | 归约前检测无梯度参数 |

## 延伸阅读(Vì tiếp tục đọc)

- [PyTorch DistributedDataParallel 文档](https://pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html)
- [PyTorch DDP 内部机制（Internals）教程](https://pytorch.org/tutorials/intermediate/ddp_tutorial.html)
- [Li 等：PyTorch Distributed：加速数据并行训练的经验（Experiences on Accelerating Data Parallel Training）](https://arxiv.org/abs/2006.15704)
- 阶段 19 第 76 课:DDP 所依赖的集合通信
- 阶段 19 第 78 课: ZeRO 分片用减少_scatter 替换逐参数 tất cả giảm
