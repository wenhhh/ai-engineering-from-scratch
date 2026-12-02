# 词元与位置嵌入(Token và Position Embeddings)

> ID là số nguyên, mô hình cần là khối lượng.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 和 31 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 构建词元嵌入(Token embedding)查找表,将词汇表 ID 映射为密向量(Dens vector)。
- 构建按位置索引的可学习位置嵌入 (tài đặt vị trí được học)
- 构建按位置索引、没有参数的固定正弦位置嵌入(Sinusoidal positional embedding) ⋅
- 将词元嵌入与位置嵌入合成为变压器块的单一输入――
- So sánh có thể học được các bản cài đặt với các bản cài đặt âm đạo

```figure
cc-embedding-lookup
```

## 总体框架(Tình khung)

模型接触词元 ID, bước đầu tiên trong từ ngữ嵌入矩阵中查找一行──矩阵的每行对应一个词汇表 ID,每列对应一个模型维度──查找回归的向量被模型后续部分视为该 ID的含义──反向传播(Backpropagation)更新前向传播(Forward pass) 已使用的行──随着训练进行,这些行程的几何结构学会通过方向编码相似性──

词元 ID 本身不携序信息――模型需要第二种信号,告诉它位置1 与位置17不同――常见的两种选择是可学习位置嵌入 (二张查找表,每个位置一行) 和固定正弦位置嵌入 (固定正弦位置嵌入) ◎不含参数的数学公式) ⋅ Sự lựa chọn này sẽ mang lại những kết quả khác nhau──可学习表本身是参数,受模型训练所使用的最大上下文长度限制──正弦表理论上不含学习参数,公式可以扩展到任意位置,但本课的`SinusoidalPositionalEmbedding`预先计算长度为 `max_context_length`         `forward`Trong quá trình giới hạn, các mô hình khác nhau xuất hiện; do đó, hai mô hình trong đây đều có giới hạn tối đa trên chiều dài văn bản dưới đây.

Bài viết này xây dựng hai vị trí này, và phân biệt nó với từ ngữ kết hợp, tạo thành một nhập nhập đơn của bài học tiếp theo tập trung

## 形状契约(Công ước hình dạng)

嵌入阶段输入 một loạt hình dạng`(B, T)`                                                                                                                                                                                                                                                              `(B, T, D)`        `D`là mô hình chiều kích. Mỗi khối chiều kích có cùng chiều dài trên cùng.`T`, mỗi vị trí có cùng một khối lượng chiều kích `D`

```mermaid
flowchart LR
    A["(B, T) 词元 ID"] --> B[词元嵌入查找]
    B --> C["(B, T, D) 词元向量"]
    A --> D[位置广播 0..T-1]
    D --> E[位置嵌入查找]
    E --> F["(B, T, D) 位置向量"]
    C --> G[逐元素求和]
    F --> G
    G --> H["(B, T, D) 注意力输入"]
```

组合操作是求和,而非拼接(Concatenation)`D`保持不变,并让模型在每个层次的特征决定由词元含义或位置占主导.

## 词元嵌入矩阵(The token embedding matrix)

词元嵌入是形状为 `(V, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `V`是词汇表大小──PyTorch 通过 `nn.Embedding(V, D)`提供它.  Khi bắt đầu, các yếu tố có thể tự phân phối cao hơn; đối với mô hình quy mô của Transformer, thường là giá trị trung bình là 0,`0.02`❖ So với thiết lập khởi động chính xác, đảm bảo các hoạt động đều phù hợp hơn.

Trước đây chỉ có một lần chỉ dẫn hoạt động.`(B, T)`của int64 ID 映射为 `(B, T, D)`Số điểm xuất hiện. Phản chiều truyền thông chỉ hướng về phía trước.

Có một chi tiết: từ元嵌入与模型末端的输出投影(Output projection) thường chia sẻ权重,即权重绑定(权重绑定) ⋅ Trong trường hợp này, mỗi lần ngược chiều truyền đều sẽ từ đầu vào đầu vào mỗi dòng của các bản嵌入.

## 可学习位置嵌入 (Phương pháp tích hợp vị trí được học)

Đọc vị trí được đặt là thứ hai.`nn.Embedding`, hình dạng`(max_context_length, D)`, ID vị trí`0, 1, 2, ..., T-1`Vì vậy, chúng tôi đã được yêu cầu để làm việc với các nhà truyền hình.

Điểm thiếu của biểu đồ học tập là: Nếu mô hình được đào tạo trong thời gian nhất chỉ đến vị trí `T-1`,就无法查询 vị trí`T`, vì dòng này không tồn tại. Việc sử dụng mô hình máy giải mã đơn giản của chương trình này sẽ làm cho phần lớn các dòng chữ dưới đây được cố định trong cấu trúc, và từ chối xử lý các dòng nhập dài hơn.

## 正弦位置嵌入 (Điều lồng vị trí hình âm)

正弦位置嵌入 là hàm từ vị trí đến khối lượng.`p`Với đặc điểm`i`产生如下结果:

```python
angle = p / (10000 ** (2 * (i // 2) / D))
emb[p, 2k]     = sin(angle)
emb[p, 2k + 1] = cos(angle)
```

Các hàm không có tham số. Mỗi vị trí có một khối lượng duy nhất.

Đồng thời chọn `sin`Với`cos`带来一个性质: vị trí `p + k`          `p`Đối với hàm tính của khối lượng. Nó làm cho sự chú ý dễ dàng hơn để học về sự chuyển hướng vị trí tương đối.

Bài học này được tính toán một lần toàn bộ biểu đồ dây chord trong quá trình xây dựng, được đọc theo chỉ số trong quá trình truyền tải trước.

## 组合方式 (Phương pháp)

输入管线按顺序完成三件事:读取词元 ID、查找词元向量、加上位置向量,然后返回求和结果──

```mermaid
sequenceDiagram
    participant Caller
    participant Layer
    participant TokEmb
    participant PosEmb
    Caller->>Layer: forward(形状为 (B, T) 的 ID)
    Layer->>TokEmb: ids -> (B, T, D)
    Layer->>PosEmb: 0..T-1 -> (T, D)
    Layer->>Layer: tok + pos（沿 B 广播）
    Layer->>Caller: (B, T, D)
```

求和步骤中的广播沿批次维度复制 `(T, D)`位置张量──执行 unsqueeze 后,位置张量形为 `(1, T, D)`, vì vậy PyTorch 会自动处理广播.

## đối với phân tích (Analyze Contrastive)

Bài học này được thực hiện trên cùng một đầu vào hai biến thể, và in hai kết quả chẩn đoán.

Thứ nhất là số lượng các yếu tố.`max_context_length * D`个参数,正弦变体则不增加参数──

Thứ hai là sự tương đồng của các ký tự giữa các vị trí lân cận (cô-sơ-nơ-rơ) ⋅ liên tục của hàm ký-sơ-rơ, do đó sự tương đồng của các biến thể của nó giảm dần và dễ dàng và có thể dự đoán ⋅ có thể học biến theo từng mẫu độc lập, khi bắt đầu, sự tương đồng gần như bất cứ lúc nào.

## 本课不涉及的内容(Điều bài học này không làm)

本课不构建旋转位置编码(RoPE) hoặc AliBi, chúng là lựa chọn phổ biến của các nhà biến cấp sản xuất hiện đại.`(B, T, D)`Các khối lượng áp dụng phụ thuộc vào sự thay đổi vị trí, nhưng tác dụng vào các bước chiếu tập trung, chứ không phải vào đầu vào.

本课不训练嵌入──训练需要损失,损失需要模型输出,而模型输出又需要注意和语言模型头 (LM)  (LM) )  (LM) )  (LM) )  (LM)  (LM)  (LM) )  (LM)  (LM)  (LM)  (LM)  (LM)  (LM) )  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)  (LM)

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义三个模块――`TokenEmbedding`包装 `nn.Embedding(V, D)`- Tôi không biết.`LearnedPositionalEmbedding`包装 `nn.Embedding(L, D)`- Tôi không biết.`SinusoidalPositionalEmbedding`预先计算表并以缓冲区(Buffer) hình thức cung cấp。`EmbeddingComposer`将词嵌与位置嵌连接起来―― trình bày của phần dưới của file 印形、参数数数和相邻位置相似性诊断――`code/tests/test_embeddings.py`Các bài kiểm tra trung tâm đã cố định hình dạng, hành vi truyền hình, số lượng các đối số và công thức dây chính.

运行演示, rồi sẽ mô hình dimension `D`Từ 64 改为 32,观察正弦波长频带如何变化──
