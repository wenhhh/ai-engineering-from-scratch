# 预训迷你 GPT:124M 参数(Phục bộ tập Mini GPT (124M Parameters))

> GPT-2 Small có 1.24 tỷ tham số, bao gồm 12 tầng Transformer, 12 đầu tập trung và 768 kích thước nhúng vào. Bạn có thể sử dụng nó trong vài giờ trên GPU đơn vị từ không để đào tạo nó. Hầu hết mọi người không làm điều đó, mà sử dụng điểm kiểm tra trước khi đào tạo. Nhưng nếu không có đào tạo cá nhân, bạn sẽ không thực sự hiểu được những gì xảy ra bên trong mô hình phụ thuộc vào mình.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện toàn bộ GPT-2 架构, bao gồm 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- 使用下一词元预测(Next-token dự đoán) 和交叉损失(Cross-entropy loss), trong文本语料上训练 GPT 模型
- 实现带温度采样 (Tâm lý lấy mẫu)及 top-k/top-p 过的自归 (Tự quay trở lại)
- 监控训练损失曲线,验证模型是否学会连贯的语言模式

## 问题(Vấn đề)

Bạn biết Transformer là gì, xem qua hình ảnh của nó, có thể đưa ra sự chú ý là tất cả những gì bạn cần, cũng có thể vẽ trên bảng trắng một khung hình có nhiều sự chú ý.

Những điều này không thể cho thấy bạn hiểu được những gì đã xảy ra khi tạo ra mô hình văn bản.

GPT-2 Small có 124,438,272 tham số. Mỗi tham số đều thông qua vòng tròn luyện xác định: trước hướng传播、计算损失、反向传播、更新权重. 12 khối Transformer, mỗi khối 12 个注意力头,768 维嵌入空间,50,257 个词元的词表―― mỗi mô hình tạo ra một từ, tất cả 1.24 tỷ tham số đều tham gia vào một chuỗi chuỗi chuỗi, sẽ chuyển đổi các từ ID 序列 thành phân bố xác suất của một từ.

Nếu chưa bao giờ được xây dựng bằng tay, bạn đang đối mặt với đó là hộp đen. Bạn có thể điều chỉnh API, có thể điều chỉnh nhỏ, nhưng một khi mô hình xuất hiện ảo giác (đảm giác ảo giác)  lặp lại bản thân hoặc từ chối tuân theo chỉ thị, bạn đã không giải thích mô hình nhận thức của nó.

Bài học này từ zero xây dựng GPT-2 Small, không cần PyTorch, mà sử dụng numpy.

## 概念(The Concept)

### GPT 架构(Khảo trình kiến trúc GPT)

GPT là mô hình ngôn ngữ tự trục xuất. tự trục xuất có nghĩa là mỗi lần tạo ra một từ,并以此前所有词元为条件.

Từ từ từ ID đến từ từ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số:

1. 输入词元 ID,形状为 (batch_size, seq_len)
2. 查找词元嵌入(Token embedding), mỗi ID 映射为 768 维向量,形状为 (batch_size, seq_len, 768)。
3. 查找位置嵌入 (Phương vị được nhúng), mỗi vị trí (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. 将词元嵌入与位置嵌入相加.
5. Đã 12 bộ biến thể.
6. 执行最终层归一化 (nói hóa lớp)
7. 线性投影至词表大小,形状为 (chất lượng, số lượng, số lượng từ)
8. Sử dụng Softmax  nhận được概率

Đó là toàn bộ mô hình. Không có vòng lặp, không có vòng tròn, chỉ có sự nhúng vào, tập trung, tập hợp các lớp và mạng lưới, được xếp lại 12 lần.

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### Transformer 块(The Transformer Block)

12 个块都遵循相同模式,采用前置归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

1. Lớp归一化 (LayerNorm)
2. 多头自注意力 ((Multi-Head Self-Attention)
3. REST差连接(RESTIVE CONNECT),把输入加回来
4. Lớp归一化 (LayerNorm)
5. 前网络(Feed-Forward Network,FFN),即多层感知机(Multilayer Perceptron,MLP)
6. Còn lại kết nối, đưa vào thêm và quay lại

Còn lại khác nhau liên kết rất quan trọng. Không có nó, ngược chiều truyền tải (backpropagation) của thang đến 1 khối sẽ biến mất; nếu có nó, thang có thể qua  nhảy  đường từ mất tích trực tiếp chảy vào bất kỳ tầng nào. Vì vậy có thể tích tụ 12、32 thậm chí 96 khối,传闻 GPT-4 sử dụng 120 个.

### 注意力: cơ chế cốt lõi

自注意力(Self-Attention) để mỗi từ元查看之前所有词元,并决定关注每个词元多少──

Đối với mỗi vị trí từ đầu vào tính toán ba khối lượng:
- **查询（Query，Q）**Tôi đang tìm kiếm cái gì?
- **键（Key，K）**Tôi có gì trong đó?
- **值（Value，V）**Tôi mang theo thông tin gì?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

Vì vậy, bạn có thể quan tâm đến các điểm khác nhau trong các bài tập.

**多头注意力（Multi-head attention）**Để phân chia 768 维空间 thành 12 đầu, mỗi đầu 64 维── mỗi đầu học theo một mô hình chú ý khác nhau: một đầu có thể theo dõi chủ nghĩa đồng nghĩa như quan hệ pháp lý, một đầu khác theo dõi đồng nghĩa từ như sự tương tự của ngữ nghĩa, còn có một track tương ứng từ như vị trí gần gũi tính──12 đầu ra cùng nhau, tái chiếu trở lại 768 维──

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

Ngoài ra$\sqrt{d_k}$,即 $\sqrt{64} = 8$, là quy mô nhỏ hơn. Không có nó, các điểm tích tụ của các khối lượng lớn sẽ tăng lên, đưa Softmax  đẩy về độ gần như không.

### 键值缓存:推理为何更快(KV Cache: Tại sao định nghĩa là nhanh)

训练时一次处理整个序列,推理(Inference) 时每次生成一个词元――若不优化,生成第 $N$个词元 cần phải tính lại $N-1$个词元的注意, mỗi từ tạo ra sự phức tạp của 词元为$O(N^2)$,长度 $N$                                                                                                                                                                                                                                                              $O(N^3)$

键值缓存(Key-Value Cache,KV Cache) giải quyết vấn đề này.$N+1$个词元时, chỉ cần tính toán Q của từ mới,并 tìm thấy tất cả từ trước đó dự trữ của K、V──K、V 计算的每词元成本从 $O(N)$降至 $O(1)$                                                                                                                                                                                                                                                              $O(N)$, vì vẫn cần phải quan tâm đến tất cả các vị trí trước đây, nhưng tránh lặp lại các mô hình nhập vào.

GPT-2 có 12 tầng、12 个头,KV 缓存每词元保存 2 (K + V) x 12 tầng x 12 đầu x 64 dims = 18,432 个值。1024 词元序列 sử dụng 32 位浮点数(32-bit Floating Point,FP32)时占约75MB。 có 128 tầng Llama 3 405B,单序列 KV 缓存可超过10GB。 đây là lý do tại sao các giả định được hạn chế trong bộ nhớ trên.

### 预填充与解码:推理的两个阶段(Préfill vs Decode: Two Stages of Inference)

Để mô hình ngôn ngữ lớn gửi lời khuyên

**预填充（Prefill）**Và hành trình xử lý toàn bộ từ ngữ. Tất cả từ ngữ đã được biết, vì vậy mô hình có thể đồng thời tính toán tất cả các vị trí.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. 此阶段受内存限制,瓶是从 GPU 内存读取模型权重和KV缓存,而不是矩阵运算本身. GPU 计算核心大多空,等内存读取. 对于GPT-2,而言,无论矩阵乘法需要多少浮点运算次数(浮点运算,FLOPs), mỗi giải mã bước mất thời gian đều khác nhau, vì các yếu tố hạn chế là内存带宽.

Sự khác biệt này rất quan trọng đối với hệ thống sản xuất. Phân tích tích tích lũy trước với GPU tăng lên, FLOPS tăng lên, dự trữ tăng lên; giải mã dung lượng tăng lên, dự trữ tăng lên, giải mã tăng lên.

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环(The Training Loop)

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

Một bước tập luyện bao gồm:

1. **前向传播（Forward pass）**: Hãy để các lô đi qua tất cả 12 lô, nhận được giá trị logic của mỗi vị trí (được đặt trong các lô), tức là phần mềm tối đa trước của số.
2. **计算损失**: tính toán giá trị logic và mục tiêu từ từ giữa, mục tiêu là nhập vào người sau chuyển người.
3. **反向传播（Backward pass）**Thông qua ngược chiều truyền tính toán toàn bộ 124M 参数的梯度──
4. **优化器步骤（Optimizer step）**:更新权重──GPT-2 使用 Adam,并结合学习率预热(Tăng nhiệt tốc độ học tập) 和余弦衰减(Cosine decay)。

GPT-2 trong 2.000 bước trước từ 0 预热到峰值学习率, sau đó theo đường cong cong dây còn lại giảm đi.

### GPT-2 Small 的数字(GPT-2 Small: Các con số)

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, tức là giá trị logic, được gọi là quyền chia sẻ trọng lượng, có thể giảm 38M, cũng có thể nâng cao hiệu suất, vì nó buộc mô hình nhập và ra sử dụng cùng không gian biểu hiện.

## 动手实现(Construit It)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(Step 1: Nhập Layer)

词元嵌入将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置位置的信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

Sự khác biệt tiêu chuẩn khởi nghiệp 0.02 xuất phát từ GPT-2 论文── quá lớn, quá lớn, quá cao, quá cao, quá nhỏ, tất cả các đầu vào đều có một kết quả khởi nghiệp như vậy, tín hiệu cấp độ sớm không còn cần thiết──

### 步骤 2:带因果掩码的自注意力(步骤 2: Sự chú ý với mặt nạ nguyên nhân)

Trước khi thực hiện một cái nhìn duy nhất, hãy tập trung vào vị trí của mình và vào vị trí trước đó.

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减最大值,否则 exp(large_number) 会溢出为无穷――$c$, có $\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$

### 步骤 3:多头注意力(Step 3: Multi-Head Attention)

Để phân chia 768 维输入 thành 12 头, mỗi đầu 64 维──各头独立计算注意力,再拼拼结果,投影回 768 维──

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:((batch, seq_len, 768) 张量变成 (batch, seq_len, 12, 64),再变成 (batch, 12, seq_len, 64)──这样 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力──计算后反向操作:(batch, 12, seq_len, 64) 变成 (batch, seq_len, 12, 64),最后变成 (batch, seq_len, 768)──

### 步骤 4:Tăng 块

完整变压器块包含:层归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

Trước đây, mạng đã mở rộng 768 维输入 lên 3.072 维, tức là 4 lần,施加非线性,再投影回 768 维.

### 步骤 5:完整 GPT 模型(Step 5: Mô hình GPT đầy đủ)

堆叠 12 个 Transformer 块, trước mặt gia nhập vào lớp, sau mặt gia nhập vào đầu ra và đầu ra.

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

chú ý quyền重绑定:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵――这不仅节省参数,还意味着模型在理解词元,即嵌入,和预测词元,即输出,当使用同一个向量空间――

### 步骤 6: training loop (Phát 6: Loop đào tạo)

Thực sự đào tạo 124M 参数 cần GPU và PyTorch。 trong vòng đào tạo này sử dụng đơn thuần numpy 小模型演示机制── để làm cho phép tính toán có thể, sử dụng 4 tầng、4个头、128 维的微型模型──

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

损失初始值接近 ln(vocab_size) ―― đối với 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的 "th"、句号后的空格,损失便会下降──

生产中应使用Adam 优化器,结合梯度累积(Gradient accumulation) 、学习率预热和梯度剪切(Gradient clipping) ⋅前向传播、损失、反向传播、更新的循环相同,只是优化器更完善──

### 步骤 7:文本生成(Step 7: Tạo văn bản)

Trong khi đó, có thể chọn các phương pháp khác nhau để chọn các phương pháp khác nhau.

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度(Temperatur) kiểm soát随机性。 1.0 使用原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(贪心解码),始终选择概率最高的词元。

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2为 1024──一旦超出,就必须丢弃最早的词元──这是大家说的上下文窗口──文本窗口 (Context Window)──

```figure
sampling-decoder
```

## 实际应用( Sử dụng nó)

### 完整训练与生成演示(Tổng đào tạo và trình diễn thế hệ)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

Nó sẽ từ bài tập văn bản học đến một số mô hình lớp chữ cái, nhưng không thể giống như có 40GB dữ liệu đào tạo và cấu trúc nguyên tố 124M hoàn chỉnh GPT-2 đó là phổ biến hóa. Điểm nhấn không phải là chất lượng sản xuất, mà có thể theo dõi từng bước:嵌入 tìm kiếm, chú ý tính toán, trước thay đổi, logic chiếu,softmax, giá trị.

## 交付成果(Ship It)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`, This tip word can analyze any GPT 风格模型的架构选择――输入模型卡 (tài hình mô hình) (hoặc báo cáo kỹ thuật, nó sẽ giải quyết phân phối các yếu tố、 chú ý thiết kế và thu nhỏ các quyết định――

## 练习(Các bài tập)

1. Để biến mô hình từ 12 tầng  12 đầu thành 24 tầng  16 đầu, thống kê,... độ sâu gấp đôi với độ rộng, tức là độ nhúng, gấp đôi có gì khác biệt?

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, thay thế trước  mạng trong ReLU──分别训练 500 步,比较最终损失──

3. Trong hàm tạo gia nhập KV 缓存。 lần đầu tiên trước hướng truyền tải sau lưu trữ từng tầng K、V 张量, hậu续词元复用──分别在有缓存、无缓存时生成200 词元,比实际耗时,测量加速比──

4. 实现 top-k 采样, chỉ tính đến tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随数变化的曲线──识别三个阶段:初速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M đến 1.5B 参数系列 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  đề xuất tập trung điểm积 chú ý và nhiều đầu chú ý nguyên thủy Transformer 论文
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  làm thế nào để sử dụng 16K 张 GPU sẽ mở rộng cấu trúc GPT lên 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- sẽ dự kiến điền, giải mã và KV 缓存 phân tích các bài báo định hình hóa
