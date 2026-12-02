# DualPipe 并行(DualPipe Parallelism)

> DeepSeek-V3 được đào tạo trên 2,048 khối H800  đồ họa xử lý (GPU) , hỗn hợp chuyên gia, Mix of Experts, MoE) phân tán ở các node khác nhau.

**Type:** Learn
**Languages:** Python (stdlib, schedule simulator), Rust
**Prerequisites:** 阶段 10 · 05（分布式训练、FSDP、DeepSpeed）、阶段 10 · 14（开放模型架构与 MoE）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra DualPipe 前向/反向工作块 (chunk) có bốn thành phần, cũng như vì sao sắp xếp xếp xếp chồng lên cửa sổ.
- Giải thích vấn đề về nước chảy lớn, phân biệt công nghiệp thực tế và tuyên truyền trong ngôn ngữ
- 手工追踪 8 个流水线并行(Pipeline Parallelism,PP) quá trình、16 个微批次(Micro-Batch) của DualPipe 调度, xác nhận正反向流填补彼此的空时隙──
- 陈述 DualPipeV(Sea AI Lab,2025): bỏ đi dupple parameter duplication, trong thời gian chưa được kích hoạt chuyên gia và đi vào một cái bóng nhỏ hơn để chi phí:

## 问题(Vấn đề)

Trong khoảng 2k khối H800 GPU trên đào tạo 671B MoE  mô hình, sẽ gặp ba chai chồng lên nhau:

1. **内存压力（Memory Pressure）。**Mỗi khối GPU 保存模型的一部分──在 8k序列、61层、128个头下,激活内存(Activation Memory) rất lớn──
2. **流水线气泡（Pipeline Bubbles）。**传统流水线并行(GPipe、1F1B) để GPU chờ vào giai đoạn này hoặc thời gian không gian trên thang. Trong 8 giai đoạn, ngay cả khi sử dụng 1F1B điều chỉnh, cũng có thể có khoảng 12% thời gian GPU tiêu thụ trên phun khí.
3. **跨节点全互连（Cross-Node All-to-All）。**带专家并行的MOE sẽ phân tán các chuyên gia ở các node. Mỗi lần tiến tới thành phố sẽ kích hoạt một lần kết nối toàn bộ, sẽ phát từ phân phát cho các chuyên gia, tái kích hoạt một lần giao tiếp để kết hợp kết quả.

Các vấn đề có một giải pháp riêng biệt: kiểm tra độ điểm (Gradient Checkpointing) giải quyết内存, Xơ Bubble (Zero Bubble) (Sea AI Lab, 2023) giải quyết dòng chảy, hạt nhân (Kernel) giải quyết toàn bộ kết nối.

报告结果:流水线气泡几乎消除,DeepSeek-V3 14.8T 词元训练中 GPU利用率超过95%──

## 概念(The Concept)

### 流水线并行回顾(Pipeline parallelism refresh)

将 N 层模型 phân bố đến P 个设备――设备 `i`保存层 `i * N/P .. (i+1) * N/P - 1` Các lô nhỏ từ thiết bị 0 về phía trước chảy đến P-1, tiếp tục từ P-1 về phía ngược chảy đến 0. Mỗi thiết bị chỉ nhận được đầu ra của thiết bị trước để bắt đầu hướng về phía trước, chỉ có thiết bị dưới chuyển đến thang lên để bắt đầu ngược chiều.

GPipe(Huang 等人,2019) một lần điều chỉnh một khối lượng nhỏ, lãng phí phần lớn thời gian của GPU ⋅1F1B(Narayanan 等人,2021) giao错执行 nhiều khối lượng nhỏ của trước và ngược chiều⋅Zero Bubble(Qi 等人,2023) sẽ ngược chiều chia thành nhập tầng tính toán(B) và权重梯度 tính toán(W),并调度 chúng điền vào气泡──经过零泡,水线已经接近紧密排排满.

DualPipe tiếp tục, trên cơ sở này tăng thêm hai ý tưởng:

### 思路 1:工作块分解(Idea 1: phân hủy từng mảnh)

Mỗi khối công việc trước được chia thành bốn phần:

- **注意力（Attention）。**Q/K/V 投影、注意力和输出投影──
- **全互连分发（All-to-All Dispatch）。**跨节点通信,将词元送往对应专家──
- **多层感知机（Multilayer Perceptron，MLP）。**MoE 专家计算。
- **全互连合并（All-to-All Combine）。**跨节点通信,将专家输出送回

Phản ngược các khối làm việc tăng các hoạt động này phiên bản thang độ riêng của mình. DualPipe sẽ phát triển toàn bộ kết nối phân chia với các khối làm việc tiếp theo, sẽ kết nối toàn bộ với các MLP của các khối làm việc tiếp theo.

### 思路 2:双向调度(Idea 2: lập trình hai chiều)

多数流水线调调从阶段 0 注入微批次,流向阶段 P-1──DualPipe 从两端同时注入──阶段 0 接收自发的前向微批次,阶段 P-1 也接收自发的前向微批次──两股流在中间相遇──

Vì vậy, thiết bị `i`必须同时 bảo quản dòng chảy dòng nước`i`Và tầng sau`P - 1 - i`Đây là ý nghĩa của DualPipe: mỗi thiết bị giữ lại hai bản sao của các lớp mô hình cần thiết, mỗi hướng một. Trong quy mô DeepSeek-V3, chi phí sao chép số lượng gấp đôi. Bởi vì các chuyên gia đã phân tán đầy đủ, các chuyên gia sẽ phân tán các phần phụ của hai lớp sao chép phi chuyên gia rất nhỏ, vì vậy có thể chịu được.

Điều quan trọng là, dòng chảy phía trước và ngược chiều của một hướng khác, đúng là ở một hướng điều chỉnh, vị trí của nấm bốc nguyên thủy được lấp lánh, do đó loại bỏ nấm bốc.

### 手工追踪调度(Một lịch trình theo dõi bằng tay)

考虑 P = 4 个进程 (rango) 、8 个微批次, chia thành 4 个正向和 4 个逆向──时间从左向右推进,各行为设备进程──

```
           时间（Time）→
进程 0:  F1 F2 F3 F4  F5R F6R F7R F8R  B1 B2 B3 B4  ...
进程 1:     F1 F2 F3  F4/F5R F6R F7R   B1 B2 ...
进程 2:        F1 F2  F3/F5R F4/F6R    B1 ...
进程 3:           F1  F2/F5R F3/F6R    ...
```

F4/F5R biểu thị: quá trình 1 trong khoảng thời gian tương tự, đồng thời thực hiện các khối nhỏ của 4  hướng trước (từ trái sang phải) và các khối nhỏ của 5  hướng trước (từ phải sang trái) .

交叉流在进程 2 较早重叠,在进程 0 和 P-1 最晚重叠.调度中稳定的阶段,每个进程都将 X 方向的前向与 Y 方向的反向重叠.计算持续繁忙,前向所需的全部互连分发隐藏在反向计算内,全互连合并隐藏在前向计算内,气泡被挤出.

### 气泡核算 (trình toán "những bong bóng")

标准 1F1B 流水线气泡, tức thời gian lãng phí mỗi quá trình:

```
bubble_1F1B = (P - 1) * forward_chunk_time
```

Sự cải tiến của Vung điện không giảm các bong bóng, nhưng并未归零. Trong giai đoạn ổn định, khi số lượng nhỏ được phân phối gấp đôi độ sâu của dòng chảy, bong bóng là 0.

宣传说是无气泡;技术含义是气泡不随微批次数增长;;Sea AI Lab 的后续分析(DualPipeV / Cut-in-half) chỉ ra rằng chỉ có các chuyên gia và hành trình không có chai时才 hoàn toàn không khí; có toàn bộ giao tiếp kết nối được EP 驱动,总会有调节折折中;;

### DualPipeV 改进(DualPipeV  tinh chế)

Sea AI Lab(2025) phát hiện, không được nạp EP 通信 目的时,两倍参数复制是一种浪费.

权衡如下:

| 特性 | DualPipe | DualPipeV | 1F1B | Zero Bubble |
|---------|---------|-----------|------|------------|
| 每设备参数副本数 | 2 | 1 | 1 | 1 |
| 气泡随微批次数的变化 | 恒定 | 小幅增长 | 增长 | 增长 |
| 计算与通信重叠 | 完全 | 部分 | 极少 | 部分 |
| 适用情形 | EP 密集的 MoE | 稠密模型或轻量 EP | 基线 | 任意流水线 |

### đối với 14.8T 词元训练的意义(Điều đó có nghĩa là cho một chạy 14.8T-token)

DeepSeek-V3 trên 2,048 khối H800 GPU 上预训练 14.8T 词元, tiêu thụ khoảng 2.8M GPU 小时. ⋅ sử dụng đơn giản 1F1B 时,1215% 会损失于流水线气泡, tức là 340420K GPU 小时,足够训练一个完整的70B 模型──DualPipe 收回其中大部分──没有内部日志很难直接量化贡献,但论文声称整个训练的平均 GPU利用率超过95%──

Đối với các tập luyện quy mô nhỏ hơn (< 1k) GPU, DualPipe quá phức tạp: các khối khí tương đối với tổng chi phí nhỏ hơn, tập luyện mô hình mật cũng hiếm khi gặp phải toàn bộ các kết nối. Đối với hàng ngàn khối GPU trên phía trước của tập luyện MoE, nó thực sự không thể thiếu.

### Trong khi đó, nó nằm trong đống)

- Với**完全分片数据并行（Fully Sharded Data Parallel，FSDP）**互补(阶段 10 · 05) ――FSDP 将模型参数分片到各进程,DualPipe 调度跨进程计算,两者可以组合──
- 兼容 **ZeRO-3**梯度分片──双副本复制的状态记录必须与 ZeRO的分片梯度协同──
- 需要针对集群拓调优的**自定义全互连内核（Custom All-to-All Kernels）**DeepSeek's open source内核是参考实现

```figure
expert-capacity
```

## 使用方法( Sử dụng nó)

`code/main.py`                                                                                                                                                                                                                                                              `(P, n_micro_batches, schedule)`, in 1F1B、Zero Bubble、DualPipe 和 DualPipeV từng giai đoạn ổn định sử dụng tỷ lệ.

Giá trị của máy tính có thể thay đổi số lượng P và các lô nhỏ, xem tỷ lệ xăng của 1F1B tăng trưởng như thế nào, trong khi DualPipe không.

Thực sự tập luyện tập tập trung:

- 选择能整除微批次的流水线并行深度──
- 确保专家并行网格(Mesh) hỗ trợ hai hướng toàn kết nối。DeepSeek 内核可作为参考。
- 首次使用预计要花一周调试调调本身, trạng thái记录细节繁──
- 按进程监控 GPU利用率, không chỉ nhìn vào汇总――DualPipe có lợi từ giảm thất bại trong quá trình.

## 交付成果(Ship It)

本课产 出 `outputs/skill-dualpipe-planner.md` Đưa ra các quy tắc tập hợp tập hợp tập hợp (GPU số lượng, diện tích, kết nối và hình dạng mô hình), nó sẽ đề xuất các chiến lược và hành động của dòng chảy, điều chỉnh thuật toán và tỷ lệ phun dự kiến dưới quy mô mục tiêu.

## 练习(Các bài tập)

1. Sử dụng `(P=8, micro_batches=16, schedule=dualpipe)`和 `(P=8, micro_batches=16, schedule=1f1b)`运行 `code/main.py` tính GPU sử dụng tỷ lệ khác nhau, được biểu hiện cho mỗi đào tạo triệu từ nhận lại của GPU 小时数──

2. 手工绘画 `(P=4, micro_batches=8, schedule=dualpipe)`Trong mỗi khoảng thời gian, đánh dấu các số lượng nhỏ và hướng, tìm ra lần đầu tiên không có khoảng thời gian của bong bóng.

3. 阅读 DeepSeek-V3 技术报告(arXiv:2412.19437) 的图 5── tìm ra cửa sổ chồng lên trong khối làm việc, giải thích toán điều chỉnh làm thế nào để ẩn nó──

4. phân biệt tính DualPipe trong 70B 密模型、P=8 流水线阶段, cũng như 671B MoE 模型、P=16 阶段 trong hai lần phân số khấu trúc.

5. Để phân tích, các công cụ này được sử dụng để phân tích các loại hình hình thức khác của các máy tính.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线气泡（Pipeline Bubble） | “各进程空闲时间” | 流水线阶段等待输入或梯度而浪费的 GPU 周期 |
| 一前向一反向（One Forward One Backward，1F1B） | “默认流水线调度” | 交错执行一次前向和一次反向，是 DualPipe 对比的基线 |
| Zero Bubble | “Sea AI Lab 2023” | 将反向拆为 B（输入梯度）和 W（权重梯度），几乎填满流水线 |
| DualPipe | “DeepSeek-V3 调度” | 双向流水线加计算通信重叠，气泡不随微批次数增长 |
| DualPipeV | “减半” | V 形改进，去掉两倍参数复制，代价是气泡稍大 |
| 工作块（Chunk） | “流水线工作单元” | 一个微批次经过一个流水线阶段的一次前向或反向 |
| 全互连分发（All-to-All Dispatch） | “把词元送给专家” | 将词元路由到指定 MoE 专家的跨节点通信 |
| 全互连合并（All-to-All Combine） | “取回专家输出” | MLP 后收集专家输出的跨节点通信 |
| 专家并行（Expert Parallelism，EP） | “专家分布在各 GPU” | 将 MoE 专家分片到各进程，让不同 GPU 保存不同专家 |
| 流水线并行（Pipeline Parallelism，PP） | “层分布在各 GPU” | 将模型层分片到各进程，是 DualPipe 调度的维度 |
| 气泡比例（Bubble Fraction） | “浪费的 GPU 时间” | (bubble_time / total_time)，DualPipe 将其推向零 |

## 延伸阅读(Vì tiếp tục đọc)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437），第 3.3.2 节和图 5](https://arxiv.org/abs/2412.19437):DualPipe  tài liệu tham khảo chính:
- [DeepSeek：DualPipe GitHub 仓库](https://github.com/deepseek-ai/DualPipe): Open Source Reference To Implement, Containing DualPipeV(Cut-in-half) Mode。
- [Qi 等人：零气泡流水线并行（arXiv:2401.10241，Sea AI Lab 2023）](https://arxiv.org/abs/2401.10241):前身 Zero Bubble。
- [Sea AI Lab：去掉 Dual 后，DualPipe 可以更好](https://sail.sea.com/blog/articles/63): thúc đẩy DeepSeek 关闭 EP 模式设计的 DualPipeV 分析──
- [Narayanan 等人：PipeDream / 1F1B（arXiv:1806.03377，2018–2021）](https://arxiv.org/abs/1806.03377): DualPipe đối với 1F1B 调度
- [Huang 等人：GPipe（arXiv:1811.06965，2018）](https://arxiv.org/abs/1811.06965): ban đầu dòng nước và các bài báo về vấn đề khí
