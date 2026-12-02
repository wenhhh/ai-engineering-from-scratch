# 流水线并行与气泡分析(Pipeline Parallel and Bubble Analysis)

> 张量并行跨级 拆分矩阵乘法,流水线并行跨级 拆分模型, mỗi级 一阶段──微批沿流水线流动,开始和结束的空时间就是气泡;将它最小化是核心技术──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để phân chia mô hình thứ tự thành N 个阶段,模拟跨 N 个级的前向流水线.
- Theo GPipe 调度 M 个微批次:先只做前向填充,再反向,并计算气泡比例。
- Với Megatron-LM、PipeDream 使用的交错 1F1B 调度比较气泡──
- Phân bố từng giai đoạn: từng giai đoạn tính toán cân bằng quan trọng hơn các số lượng khác nhau.

## 问题(Vấn đề)

700 tỷ tham số fp16  mô hình chỉ cần tham số 140 GB, không có tiêu dùng cấp GPU 能装下。 ZeRO-3 跨级 分片参数, nhưng mỗi lần tiến tới vẫn cần từng cấp tất cả tập hợp  toàn bộ, mỗi cấp thanh toán $\log(N)$跳──流水线并行(pipeline parallelism) thực hiện một đường khác:把模型切为N 阶段,每个放在一个阶段.

气泡 (Bubble) là dòng nước bắt đầu khi chờ đợi các lô nhỏ đầu tiên đến giai đoạn cuối cùng, cũng như kết thúc khi chờ đợi các lô nhỏ cuối cùng ngược chiều của không gian trống  thời gian. M 微批次、N 阶段, mỗi giai đoạn 气泡比例为 (N-1) / M+N-1) ・ M=8、N=4 时为 27%; M=64、N=4 时为 4.5%.

## 概念(The Concept)

```mermaid
flowchart LR
  R0[rank 0：阶段 0 / 层 0] --> R1[rank 1：阶段 1 / 层 1]
  R1 --> R2[rank 2：阶段 2 / 层 2]
  R2 --> R3[rank 3：阶段 3 / 损失]
  R3 -.反向.-> R2
  R2 -.反向.-> R1
  R1 -.反向.-> R0
```

### GPipe 调度(GPipe lịch trình)

Trước để tất cả M 微批次 前向填充流水线,再逆序反向排空. Mỗi khối nhỏ kích hoạt phải được giữ lại cho đến ngược chiều, do đó内存 theo M 线性增长.

### 1F1B 调度(1F1B lịch trình)

交错执行: một số lô nhỏ chuyển sang giai đoạn đầu, ngay lập tức bắt đầu chuyển sang giai đoạn cuối. Mỗi giai đoạn chuyển sang giai đoạn đầu, một lần ngược. Bôn vẫn là N-1, nhưng hoạt động trong lưu trữ bởi dòng chảy sâu hơn là giới hạn số lượng nhỏ.

### 为何逐阶段计算均衡 quan trọng ( Tại sao tính toán bằng nhau cho từng giai đoạn là quan trọng)

阶段 0 用 50 ms 阶段 1 用 100 ms 时, mỗi chu kỳ đều nhận 1 阶段 限制。其他阶段 每周期空 50 ms 等它释放。参数相等是错维度:Tranformator 计算由每层注意力和MLP 主导,嵌层参数多但计算少──应均衡阶段 FLOPs,而不是阶段权重──

### 微批次与批次 (Microbatch so với lô)

流水线运行 M 个大小各为 B 的微批次,有效批大小 M*B。流水线一步结束的梯度,就是合并 M*B 个样本的梯度。气泡比例依赖 M,优化器看 M*B。调 M 要权衡气泡(M 大则低) 与微批内存(GPipe 中 M 大使激活内存更高)。

```figure
cd-pipeline-bubble
```

## 动手实现(Construit It)

`code/main.py`实现:

- `PipelineStage`: có một giai đoạn tham số nhỏ `nn.Module`, Khơi bày`forward(activation)`
- `Pipeline(stages, num_microbatches)`: sử dụng模拟的逐阶段实际时间, 在模拟阶段上编排 GPipe。
- `bubble_fraction(num_stages, num_microbatches)`:闭式公式 (N-1) / M+N-1)。
- 4 giai đoạn trình bày, in theo từng khối lượng đường mòn và tỷ lệ xốp khí được đo

运行:

```bash
python3 code/main.py
```

输出: giai đoạn với các khối lượng nhỏ của các biểu đồ, cũng như tỷ lệ phần trăm của các khối lượng khí và tỷ lệ kết thúc của dự báo.

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

Có 3 phương thức làm cho dòng nước chảy và đi đủ ổn định, có thể giao hàng.

**激活检查点与流水线配合。**GPipe trong M 个微批次在路, kích hoạt内存 là một khối nhỏ của M 倍―― kích hoạt kiểm tra điểm ở ngược向时重算前向, để tính toán đổi内存; hai kết hợp làm cho dài chuỗi dòng chảy dòng chảy có thể điềnền――

**阶段均衡靠测量，不靠假设。**Các nhóm sản xuất phân tích trên các phần cứng mục tiêu thực tế từng tầng tính toán (FLOPs 和 thực tế thời gian), dựa trên phân vùng này.`--num-layers-per-stage` chấp nhận danh sách, cho phép chi phí từng cấp khác nhau trong từng giai đoạn

**收发调度必须避免死锁。**Các giai đoạn đều được phát trước sau khi nhận được trong giao tiếp chết khóa.

## 实际应用( Sử dụng nó)

生产模式:

- **Megatron-LM。**Phương pháp tham khảo quy mô lớn, sử dụng 1F1B, hỗ trợ 张量、流水线和数据并行组合──
- **DeepSpeed Pipeline。**Với ZeRO 集成; ZeRO-1 + 流水线 là tập hợp thường xuyên lớn nhất của mô hình mở.
- **PyTorch Pipe。**PyTorch 原生流水线包装器, dựa trên `torch.distributed.pipeline.sync.Pipe`

## 交付成果(Ship It)

第 80 课在分片检查点中存逐阶段参数分片――第 81 课端到端演示组合 DDP + ZeRO + 流水线(理念上如此;为了控制运行时间,流水线仍为模拟)

## 练习(Các bài tập)

1. 实现 1F1B, xác nhận tỷ lệ phun khí tương tự như GPipe, nhưng kích hoạt trong trong có giới hạn.
2. Trong mô hình sâu hơn, phân tích thực tế từng giai đoạn thời gian, tái cân bằng theo các phép đo thực tế.
3. 跨流水线微批次累积梯度, kiểm tra tương đương với giá cả toàn bộ批次前向收入梯度.
4. Kết hợp điểm kiểm tra hoạt động, đo lường bộ nhớ giảm và tính toán giá.
5. 结合流水线与DDP: Mỗi dòng dòng nước xếp hạng 在数据并行组中复制,并推演二维调度──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线（Pipeline） | “沿深度模型并行” | 每 rank 一阶段，激活逐阶段流动 |
| 气泡（Bubble） | “流水线空闲时间” | 开始与结束的 (N-1) 步中，部分阶段无工作 |
| 微批次（Microbatch） | “批次切片” | 一个前向/反向单位；M 增大使气泡缩小 |
| GPipe | “先填后排” | 全部 M 次前向后才反向；激活内存高 |
| 1F1B | “交错调度” | 每阶段一次前向一次反向；激活内存有界 |

## 延伸阅读(Vì tiếp tục đọc)

- [Huang 等：GPipe：巨型神经网络高效训练（Efficient Training of Giant Neural Networks）](https://arxiv.org/abs/1811.06965)
- [Narayanan 等：PipeDream：DNN 训练的通用流水线并行（Generalized Pipeline Parallelism for DNN Training）](https://arxiv.org/abs/1806.03377)
- [Megatron-LM 流水线并行（Pipeline parallel）文档](https://github.com/NVIDIA/Megatron-LM)
- 阶段 19 第 76 课:调度使用的发送/recv 原语
- 阶段 19 第 78 课: ZeRO với dòng nước đang giao tiếp và thường xuyên
