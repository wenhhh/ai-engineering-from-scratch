# 多头自注意力 ((Multi-Head Self-Attention)

> Một lần chiếu trực tuyến, ba lần nhìn, một đoạn đường, một đoạn ẩn dụ.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 至 32 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Sử dụng một lớp tính để thực hiện lượng truy vấn/key/value (query/key/value)
- Sử dụng đúng sự phân tích và xử lý kiểu dữ liệu, tính toán tập trung điểm tích chú ý
- 应用因果掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩码 (tạm dịch: 原因掩码)  原因掩掩码)  原因掩掩掩掩掩 (tạm dịch: 原因掩掩掩掩掩)  防止某位置关注未来位置
- 检查固定输入的头脑注意力权重,分析每个头脑关注什么──
- Trong nhiệm vụ chơi game tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập

```figure
cap-multihead-attention
```

## 总体框架(Tình khung)

chú ý) để biểu hiện một từ có thể lấy thông tin từ các từ khác trong cùng chuỗi. tự chú ý) nghĩa là hỏi, khóa và giá trị đều xuất phát từ cùng một đầu vào.

Mẫu thực hiện hiệu quả cao là sử dụng một từ.`D`投影到 `3 * D`của các lớp tính, sẽ kết quả cắt thành ba hình ảnh, tái tạo thành H 个大小平均为 `D // H`Các đầu: √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

Bài học này xây dựng khối này, và gia nhập các kết quả ẩn chứa, để làm cho cùng một code có thể được sử dụng như một mô hình ngôn ngữ chỉ giải mã máy tính (một mô hình ngôn ngữ chỉ giải mã máy tính).

## 形状契约(Công ước hình dạng)

输入为 `(B, T, D)`, xuất khẩu`(B, T, D)` 掩码为`(T, T)`hoặc có thể truyền đến hình dạng này.`(B, H, T, d_head)`, trong số đó `d_head = D // H`约束是 `D % H == 0`

```mermaid
flowchart LR
    A["(B, T, D) 输入"] --> B[线性层 D -> 3D]
    B --> C["拆分为 Q、K、V"]
    C --> D["重塑为 (B, H, T, d_head)"]
    D --> E["scores = Q @ K.T / sqrt(d_head)"]
    E --> F[应用因果掩码]
    F --> G[沿键维度执行 softmax]
    G --> H["context = weights @ V"]
    H --> I["重塑为 (B, T, D)"]
    I --> J[输出线性层 D -> D]
    J --> K["(B, T, D) 输出"]
```

两个线性层 (QKV 投影和输出投影) là các tham số duy nhất trong khối.

## QKV 拆分(QKV chia rẽ)

朴素实现有三个独立线性层,分别对应 Q、K、V──高效实现只使用一个输出 `3 * D`个特征层,再分分结果――二者在数学上等价,因为分别与三`(D, D)`权重矩阵相乘,恰好等于一个与它们堆积而成的`(3D, D)`权重矩阵相乘──

Phiên bản hiệu quả cao hơn, vì bộ tăng tốc chỉ khởi động một lần矩乘, thay vì ba lần. Nó cũng dễ dàng hơn để khởi động, vì ba phần矩阵 nằm trong cùng một số lượng, có thể cùng khởi động.

## 多头形重塑 (Tình hình đầu được tái tạo)

拆分后, hình dạng của Q、K、V trung bình`(B, T, D)`Để biến chúng thành vấn đề tập trung, trước tiên tái tạo cho`(B, T, H, d_head)`, tái chuyển đổi cho `(B, H, T, d_head)` Hiện tại, kích thước của các khối lượng gần nhau, vì vậy PyTorch sẽ tập trung vào các khối lượng khác nhau.`B * H`Một ví dụ độc lập về hoạt động hàng loạt.

D_head 维度 giữ ở cuối cùng,使分数矩阵乘法 `Q @ K.transpose(-2, -1)`Ưu điểm của nó, được hình thành`(B, H, T, T)`                                                                                                                                                                                                                                                              

## 缩放(Scaling)

分数在软max 之前除以 `sqrt(d_head)`Nếu không được tháo dỡ, điểm积会随`d_head`增大,将软max 推进一个元素占占据几乎全部概率质量、其他元素极小的状态──此时梯度很小,学习停滞──除以`sqrt(d_head)`可使不同头大小下分数方差大致恒定──

## 因果掩码 (Mặt nạ nguyên nhân)

仅解码器语言模型预测下一词元时, chỉ có thể dựa vào thông tin quá khứ để thực hiện điều này.`(T, T)`Mỗi yếu tố trên đường góc được thay thế thành âm không giới hạn.

```mermaid
sequenceDiagram
    participant Q
    participant K
    participant Scores
    participant Mask
    participant Softmax
    participant V
    Q->>Scores: Q @ K.T (B, H, T, T)
    Scores->>Scores: 除以 sqrt(d_head)
    Mask->>Scores: 将上三角设为 -inf
    Scores->>Softmax: 逐行沿键维度执行 softmax
    Softmax->>V: weights @ V -> (B, H, T, d_head)
```

Khi xây dựng sẽ được ẩn chứa đăng ký cho khu vực缓冲 (Buffer), làm cho nó nằm trên cùng một thiết bị với mô hình, và không thuộc về gradient.`(T, T)`Khu vực:

## 输出投影(Tình chiếu sản xuất)

得到逐头上下文向量 `(B, H, T, d_head)`后,先转置回 `(B, T, H, d_head)`, tái tạo`(B, T, D)`, ứng dụng cuối cùng`(D, D)`线性投影――输出投影让模型混合各头的信息――没有它,H个头只能通过后层重组,给这个块施加了人为限制――

## 注意力权重检查(Tăng cường kiểm tra trọng lượng)

本课在前向传播中提供 `return_weights=True`标志──启用后,该块除输出外,返回形状为 `(B, H, T, T)`                                                                                                                                                                                                                                                              

Trong mô hình sau khi tập, các đầu khác nhau sẽ học theo các mô hình khác nhau: có những chú ý gần gũi với một từ trước, có những chú ý trong một chuỗi mở đầu, có những chú ý gần như trung bình phân phối chú ý.

## 训练演示 (Để diễn tập)

`main.py`底部演示将注意力块连接到微型语言模型头 (LM đầu),在重复任务上训练整体――输入的每行都是一个随机ID在上下文长度内重复――目标是输入移位一个人的结果,所以模型必须学会下一词元与前一词元相同――损失为交叉(cross-entropy)――在 H=4、D=32、T=12词汇表大小为64 时,在 CPU上训练三轮,损失从随机水平约(`log(64) ~ 4.16`) giảm xuống còn thấp hơn`1.0`

Mục đích của bài thuyết trình không phải là đào tạo mô hình thực tế, mà là xác định mức độ có thể trải qua từng phần của khối, và mỗi đầu có thể học được nội dung trên các câu hỏi rõ ràng trong câu trả lời.

## 本课不涉及的内容(Điều bài học này không làm)

本课不添加前块 (Food-forward block) ―― thực tế mô hình của Transformer 层在注意力后接一个两层多层感知机 (MLP),两部分各有残差连接 (Lưu lượng kết nối) 和层归归归化 (Layer归归归化) ―― 下一课加入这些组件──

本课不实现旋转位置编码 (转位置编码)  (rotary positional encoding)  (rotary positional encoding)  (alibibi)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r)  (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r) (r

本课不实现推理的键值缓存(KV cache) ・ 在前向传播之间缓存键和值, là phương pháp tối ưu hóa của加快自归解码(Autoregressive decoding) ;; nó sẽ thay đổi hình thức của K 和 V 张量的契约, nhưng không thay đổi Q;; đây thuộc về nội dung của khóa học推理。

## 如何阅读代码(Làm thế nào để đọc mã)

`main.py`定义 `MultiHeadSelfAttention` Các lớp này bao gồm hai tầng tuyến tính và một khu vực缓冲 ẩn được đăng ký.`code/tests/test_attention.py`Các thử nghiệm trung tâm đã cố định hình dạng, kết quả, chất lượng mềm, nhiều phân chia chất lượng và dòng chảy.

运行演示,然后将 `n_heads`Từ 4 增至 8  保持`d_model=32`, vì vậy `d_head=4`), quan sát sự thay đổi của nhiệt lực图.
