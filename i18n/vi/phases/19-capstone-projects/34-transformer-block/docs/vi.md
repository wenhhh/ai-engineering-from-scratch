# Từ零构建 Transformer块(Transformer Block từ đầu)

> 块 là các đơn vị cơ bản của tất cả các mô hình ngôn ngữ hiện đại (LLM): Lớp归归化、多头注意力、残差、多层感知机、残差。 前置层归归化(Pre-LN) biến thể không cần预热也能稳定训练,后置层归归化(Post-LN) biến thể là các giải pháp được sử dụng trong bài luận ban đầu.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 33 课（分词器、嵌入、注意力数学、批量数据加载器）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 用 LayerNorm、多头因果注意力(Multi-head causal attention)、残差连接)
- 按前置和后置两种配置放置 LayerNorm,并解释为什么其中一个无需预热 (Warmup) 也能稳定训练――
- Trong nhiều tâm trí bên trong thực hiện ẩn dấu kết quả, biến từ thành `i`无法看词元 `j > i`
- Trong 12 tầng chồng chất theo dõi dòng chảy gradient của hai biến thể, dựa trên phân tích kết quả thực tế, chứ không phải giải thích toàn diện.
- Trong next class组装 1.24 tỷ số GPT, sẽ được sử dụng như một đơn vị liên kết trực tiếp.

## 问题(Vấn đề)

Trình biến là một khối lặp lại. Một khối chỉ cần lặp lại một lần, lặp lại hai lần, mô hình giao dịch có thể được phát triển lần đầu tiên, hoặc sau đó luôn cần phải duy trì đào tạo bằng kỹ thuật dự kiến.

Xem rõ vấn đề sau, các bước sửa chữa đã rất rõ ràng.

## 概念(The Concept)

Mỗi khối biến thể chỉ là một hàm: nhận dạng`(batch, sequence, embedding)`张量, quay lại 张量 cùng hình dạng.

```mermaid
flowchart TB
  X[输入嵌入<br/>形状 B, T, D] --> N1[LayerNorm 1]
  N1 --> MHA[多头因果注意力]
  MHA --> R1[加上残差]
  X --> R1
  R1 --> N2[LayerNorm 2]
  N2 --> MLP[逐位置 MLP<br/>D 到 4D 到 D]
  MLP --> R2[加上残差]
  R1 --> R2
  R2 --> Y[输出，形状相同]
```

Đó là một biến thể tái hợp của lớp trước. LayerNorm nằm ở phần còn lại bên trong.

LayerNorm chuyển sang phần còn lại sau đó.

```mermaid
flowchart TB
  X[输入] --> MHA[多头因果注意力]
  MHA --> R1[加上残差]
  X --> R1
  R1 --> N1[LayerNorm 1]
  N1 --> MLP[逐位置 MLP]
  MLP --> R2[加上残差]
  N1 --> R2
  R2 --> N2[LayerNorm 2]
  N2 --> Y[输出]
```

形状相同,训练行为却不同.                                                                                                                                                                                                                                                          `3e-4`Khi, gradient thu hẹp nhanh chóng, cần phải có điều chỉnh trước.

### 因果多头注意力 (trọng tâm nhiều đầu nguyên nhân)

注意力子层 sẽ nhập dự án để hỏi, khóa, giá trị của 3 张量.`(B, T, D)`重塑为 `(B, H, T, D/H)`, trong số đó `H`                                                                                                                                                                                                                                                              `softmax(Q K^T / sqrt(d_k))`: n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n`V`                                                                                                                                                                                                                                                              `(B, T, D)`张量,再投影一次――掩码 là thành phần duy nhất làm cho mô hình có tính kết quả―― quên掩码,就会训练出一个作弊的模型――

### 多层感知机 (MLP)

位置 MLP đối với mỗi từ không phân biệt với một mạng lưới hai tầng. 隐藏宽度为嵌入宽度四倍, kích hoạt hàm là GELU, thứ hai线性层后接随机失活 (Dropout) ⋅ MLP trong từ không giao tiếp với nhau, tất cả các từ lẫn đều xảy ra trong chú ý.

### 残差连接的两个作用 (các kết nối còn lại làm hai điều)

Sự khác biệt kết nối làm cho đường độ có thể tăng lên chiều sâu, do đó làm cho số lượng độ xuyên qua 12 tầng vẫn giữ được thước phù hợp. Nó cũng cho phép mỗi khối học về việc nâng cấp tính chất hiện tại, thay vì thay thế toàn bộ.

```figure
cc-transformer-block
```

## 动手实现(Construit It)

`code/main.py`实现:

- `class LayerNorm`: chứa các tập hợp và chuyển động có thể học được, cũng như các tập hợp định vị, từng từ và từng ứng dụng.
- `class MultiHeadAttention`:包含 `num_heads``head_dim = d_model // num_heads`、融合 QKV 投影(Fused QKV projection) 、已注册因果掩码、注意力和残差随机失活──
- `class FeedForward`Có hai lớp: GELU 激活和随机失活.
- `class TransformerBlock`: qua `pre_ln`标志切换两种变体──
- 演示: sử dụng cùng một nhập cấu trúc 6 tầng tiền đặt vào một tập hợp và 6 tầng hậu đặt vào một tập hợp,打印 (a) 输出形状,(b) 一次反向传播后嵌处的梯度范数。

运行:

```bash
python3 code/main.py
```

输出 bao gồm hai kiểm tra hình dạng chồng lên, cũng như số lượng thang trên cùng một lớp học.

## 技术(Stack)

- `torch`提供张量数学、自动微分(Autograd) và `nn.Module`Cơ sở hạ tầng:
- Không sử dụng `transformers`, không sử dụng quyền tập luyện trước, từ hoạt động cơ bản để thực hiện khối này.

## 实际生产模式(Phương pháp sản xuất trong tự nhiên)

Ba mô hình sẽ chuyển các khối trong tài liệu giáo dục thành thực hiện có thể giao.

**融合 QKV 投影（Fused QKV projection）。**Ba tầng tự do cần ba tầng tự do.`3 * d_model`Một lớp đường dẫn chỉ cần một lần khởi động để hoàn thành công việc tương tự, tiếp theo cùng một trục phân chia đầu ra.

**注册因果掩码缓冲区（Registered causal mask buffer）。**掩码 chỉ phụ thuộc vào chiều dài tối đa trên văn bản dưới đây.`register_buffer`Một lần phân phối, mỗi lần chuyển tiếp truyền tải, cửa sổ hoạt động hiện tại, miễn phí phân phối từng lần.

**随机失活放两处，而非三处（Dropout in two places, not three）。**随机失活应放在注意 softmax 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 () 后 (后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后 (后) 后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后 (后) 后) 后 (后) 后) 后 (后 (后) 后 (后) 后 (后) 后) 后 ( 后 (后)                               

## 实际应用( Sử dụng nó)

- Các khối của bài học này không cần phải sửa đổi được kết nối với GPT 组装 của bài học thứ 35.
- Các biến thể đầu tư được sử dụng trong các chương trình giải mã của mình.
- Để thay đổi GELU thành SiLU, bạn sẽ có được hàm kích hoạt của LLaMA 系列; sẽ LayerNorm thay đổi thành đường thẳng của LLaMA 系列; sẽ có được LLaMA 系列的归化方式──骨架不变──

## 练习(Các bài tập)

1. Vì vậy, trong khối tất cả các tầng liên kết`bias=False`标志──现代开放权重 LLM 的线性层不带偏置──测量 12层、768 维模型能节省多少参数──
2. 用手写 RMSNorm 替换 `nn.LayerNorm`,验证输出形状不变──
3. 添加标志,以 `(B, T, T)`张量返回第一头的注意权重──绘画上三角, xác nhận softmax 后其值为零──
4. 构建健全性检查:将 `(2, 16, 384)`张量以 `H=6`输入两种变体,在权重初始化相同,随机失活设为零时,断言前向输出不同`not torch.allclose`(■)

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前置层归一化（Pre-LN） | “前置归一化（Pre norm）” | LayerNorm 位于残差分支内部、各子层之前；残差携带未归一化信号 |
| 后置层归一化（Post-LN） | “后置归一化（Post norm）” | LayerNorm 位于残差相加之后；2017 年论文采用、需要预热的方案 |
| 因果掩码（Causal mask） | “三角掩码（Triangle mask）” | 将注意力逻辑值（Logits）的上三角设为负无穷，使词元 i 无法读取 j 大于 i 时的词元 j |
| 融合 QKV（Fused QKV） | “组合投影（Combined projection）” | 一个宽度为 3D 的线性层替代三个宽度为 D 的线性层；一个内核、一次矩阵乘法 |
| 残差流（Residual stream） | “跳跃连接（Skip connection）” | 从上到下流经各块的未归一化张量，也是每个块添加更新的对象 |

## 延伸阅读(Vì tiếp tục đọc)

- 阶段 7 第02 课(从零实现自注意力): hiểu toán học tập trung của tầng đáy khối này.
- 阶段 7 第 05 课(完整变压器): hiểu được bản sao của các bộ phận lập trình
- 阶段 10 第 04 课(预训微型 GPT): hiểu được quy trình đào tạo của khối kết nối
- 阶段 19 第 35 课(本路线): sẽ có 12 khối như thế này được xếp thành GPT 模型──
