# Tại sao chọn Transformer:RNN 的问题( Tại sao Transformers  Các vấn đề với RNN)

> RNN 逐个处理词元(Token),Transformer 同时处理所有词元──This one architecture选择改变了 2017年后深度学习(Deep Learning,DL)的所有扩展曲线──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 · 09（序列到序列），阶段 5 · 10（注意力机制）
**Time:** ~45 分钟

## 问题(Vấn đề)

Trước năm 2017, các mô hình ngôn ngữ, dịch thuật và chuỗi tiếng nói tiên tiến nhất trên thế giới là mạng thần kinh chu kỳ (RNN) Long-Short-Term Memory (LSTM) và các đơn vị chu kỳ (Gated Recurrent Unit, GRU)连续五年称地位相当于ImageNet's翻译基准测试――它们是当时唯一可用的工具――

Chúng có ba điểm yếu gây chết người.`t+1`需要词元 `t`Các chuỗi từ có độ dài 1.024 có nghĩa là phải hoàn thành GPU có thể vận hành 1.000.000 lần mỗi chu kỳ trên 1.024 bước liên tục. Bộ cứng được thiết kế để cùng dòng, thực tế mất thời gian để tập luyện nhưng tăng trưởng theo chiều dài tuyến tính của chuỗi.

梯度消失 (→ Từ biến mất) có nghĩa là 50 từ trước đó đã trải qua 50 lần thay đổi không tuyến tính.

Tình trạng ẩn của độ rộng cố định có nghĩa là, trước khi máy giải mã nhìn thấy bất kỳ nội dung nào, máy lập trình phải nén toàn bộ chuỗi nguồn thành một khối lượng. Không có vấn đề chuỗi nguồn là 5 hoặc 500 từ, hình dạng của chai cũng giống nhau.

Bài luận năm 2017  chú ý là tất cả những gì bạn cần (Cơ quan là tất cả những gì bạn cần) đề xuất một chương trình thúc đẩy: hoàn toàn loại bỏ vòng lặp 🏼 để mỗi vị trí và đi tập trung vào tất cả các vị trí khác 🏻 sử dụng một tập trận lớn乘法, thay vì 1,024 lần chuỗi vận hành 🏻

Đến năm 2026, chương trình này đã chủ đạo các loại mô hình: ngôn ngữ: GPT-5、Claude 4、Llama 4)、视觉(ViT、DINOv2、SAM 3)、音频(Whisper)、生物学(AlphaFold 3)、机器人(RT-2)。

## 概念(The Concept)

![RNN 串行计算与 Transformer 并行注意力对比](../assets/rnn-vs-transformer.svg)

**循环构成瓶颈。**RNN 计算$h_t = f(h_{t-1}, x_t)$Mỗi bước phụ thuộc vào bước trước, không thể ở trong$h_4$前计算 $h_5$                                                                                                                                                                                                                                                              

**注意力相当于广播。**自注意力(Sự chú ý) đồng thời为每一对 $(i, j)$计算 `output_i = sum_j(a_ij * v_j)`◊ toàn bộ N×N cúi lực矩阵 thông qua một khối lượng cúi lực được lấp đầy.

**加速并非固定倍数。**区别在于$O(N)$Với$O(1)$Trong thực tế, cùng một phần cứng N=512 时,Transformer Mỗi vòng tập luyện nhanh 510 lần; khoảng cách theo chiều dài của chuỗi tăng lên, cho đến khi chạm vào lực tập trung $O(N^2)$Nội dung tường (Bài sau Flash Attention) giải quyết vấn đề này, xem phần 12 (đọc)

**Transformer 的代价。**注意力内存按 $O(N^2)$扩展──2K 上下文没有问题;128K 上下文则需要滑窗旋转位置嵌入(Rotary Position Embedding,RoPE) 外推、Flash Attention 分块或线性注意力变体──循环结构的时间和内存均为$O(N)$;Transformer 权衡时间与内存,再通过并行收回时间成本──

**归纳偏置的变化。**RNN giả định định vị trí và gần đây thông tin quan trọng hơn. Transformer không làm giả định này, mỗi đối tượng vị trí đều có thể tham gia vào sự chú ý. Vì vậy Transformer  cần nhiều dữ liệu hơn để đào tạo tốt, nhưng dữ liệu đầy đủ sau đó có thể mở rộng hơn.

```figure
rnn-vs-parallel
```

## 动手实现(Construit It)

Đây không phải là một mạng lưới thần kinh, mà là một khối lượng có giá trị giống như một khối lượng lõi, để bạn cảm nhận được sự khác biệt trên máy tính xách tay.

### 第 1 步:测量串行深度(Bước 1: đo độ sâu hàng loạt)

参见 `code/main.py`Chúng ta xây dựng hai hàm: một sẽ được mã hóa cho chuỗi gia tăng, giống như RNN; một khác sẽ được mã hóa cho dòng kết nối, giống như chú ý, phổ biến.

```python
def rnn_style(xs):
    h = 0.0
    for x in xs:
        h = 0.9 * h + x   # can't parallelize: h depends on previous h
    return h

def attention_style(xs):
    return sum(xs) / len(xs)  # every x is independent
```

Chúng tôi đo lường chuỗi của tối đa 100.000 nguyên tố cả hai mất thời gian.$O(N)$, sử dụng đơn条 CPU 流水线── ngay cả trong Python hoàn toàn, độ dài ≥ 1,000 时注意式归约也更快, vì Python `sum()`Sử dụng C 实现, 代时没有每步的解释器开销.

### 第 2 步:计算理论操作数(Bước 2: đếm các hoạt động lý thuyết)

2 thuật toán đều thực hiện N 次加法。区别是*依赖深度*: Next step bắt đầu前必须串行执行多少次操作。RNN深度 = N。 chú ý sử dụng treeform归约时深度 = log(N), sử dụng并行扫描时为1。 quyết định GPU 时间是深度,而不是操作数。

### 第 3 步:实测长序列扩展情况(Step 3: quy mô thực nghiệm trên chuỗi dài)

Chúng tôi in lịch trình, trực quan trình bày $O(N)$差距── trên sổ tay Mac năm 2026, chưa đầy 1.000 yếu tố trong chuỗi nhanh đến khó đo lường; 100.000 yếu tố trong bộ trình bày một quét tuyến tính rõ ràng── sẽ mở rộng đến 16.384 từ của Transformer, và so với 12 lớp LSTM tương đương, để hiểu được tại sao thời gian thực tập mất vào năm 2016 trở thành trở ngại──

## 实际应用( Sử dụng nó)

2026 年仍适合选择 RNN 的情形:

| 情形 | 选择 |
|-----------|------|
| 流式推理，每次一个词元，恒定内存 | RNN 或状态空间模型（State-Space Model，SSM），如 Mamba、RWKV |
| 极长序列（>1M 个词元），注意力内存爆炸 | 线性注意力、Mamba 2、Hyena |
| 没有矩阵乘法加速器的边缘设备 | 深度可分离 RNN 的每瓦浮点运算性能仍占优 |
| 其他情形（训练、批量推理、最大 128K 上下文） | Transformer |

Mamba 等 trạng thái mô hình không gian (SSM) bản chất là RNN cấu trúc hóa, có hai ưu điểm:$O(N)$扫描内存, cũng như thông qua các lựa chọn 扫描 thực hiện các cùng hành trình đào tạo. Chúng đạt đến chất lượng của Transformer 90%, đồng thời có một sự mở rộng tốt hơn.

## 交付成果(Ship It)

参见 `outputs/skill-architecture-picker.md` Kỹ năng này dựa trên độ dài, dung lượng và ngân sách tập luyện, cho các cấu trúc lựa chọn vấn đề mới.

## 练习(Các bài tập)

1. **简单。**取 `code/main.py`Trung `rnn_style`, thay thế kích thước ẩn trạng thái với chiều dài 64 của ẩn trạng thái chiều dài, tái đo, chuỗi phát hành với ẩn trạng thái chiều kích tăng lên bao nhiêu?
2. **中等。**Sử dụng Python 实现并行前和(Hillis-Steele 扫描) ⋅验证长度为1024 时它与串行扫描得到相同数值结果,并计算深度──
3. **困难。**将注意力式归约移植到 GPU 上的 PyTorch──把序列长度从64扫描到65,536,测量两者耗时,绘图并解释曲线形状──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 循环（Recurrence） | “RNN 是串行的” | 步骤 `t` 依赖步骤 `t-1` 的计算，迫使时间轴上的执行串行化。 |
| 串行深度（Serial depth） | “计算图有多深” | 相互依赖操作的最长链；即使硬件无限，它也约束实际耗时。 |
| 注意力（Attention） | “让词元相互观察” | 加权和 $\sum_j a_{ij} v_j$，其中 $a_{ij}$ 来自位置 $i$ 与 $j$ 的相似度分数。 |
| 上下文窗口（Context window） | “模型能看到多少” | 注意力层可接收的输入位置数；二次内存成本随此值扩展。 |
| 归纳偏置（Inductive bias） | “架构内置的假设” | 对数据形态的先验；卷积神经网络（Convolutional Neural Network，CNN）假设平移不变性，RNN 假设近期信息更重要。 |
| 状态空间模型（State-space model） | “有代数支撑的 RNN” | 通过结构化状态空间矩阵参数化循环，以支持并行训练。 |
| 二次瓶颈（Quadratic bottleneck） | “上下文为何昂贵” | 注意力内存相对于序列长度为 $O(N^2)$；Flash Attention 隐藏的是常数，而非扩展规律。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762):让循环退出主流自然语言处理 (Natural Language Processing,NLP) của bài luận.
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural MT by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Đánh giá: chú ý lên, lúc đó thêm vào RNN trên.
- [Hochreiter、Schmidhuber（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):原始 LSTM 论文,留作参考。
- [Gu、Dao（2023）：Mamba：选择性状态空间的线性时间序列建模（Mamba: Linear-Time Sequence Modeling with Selective State Spaces）](https://arxiv.org/abs/2312.00752): vòng mô hình đối với Transformer's现代回应──
