# Từ零实现自注意力(Tự chú ý từ đầu)

> 注意力(Atention) 就像一张查找表,每个词语都在问谁对我重要?,并学习答案──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 第 10 课（序列到序列）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Chỉ sử dụng NumPy từ zero thực hiện缩放点积自注意力(Scaled Dot-Product Self-Attention), bao gồm truy vấn, khóa, giá trị chiếu và softmax 加权求和
- 构建多头注意力(Multi-Head Attention) Layer, phân chia chú ý头、并行计算注意力并拼接结果
- 追踪注意力矩阵 如何捕捉词元关系,解释为何除以 $\sqrt{d_k}$能避免 softmax 和
- 应用因果掩码(Causal Masking),将双向注意力转变为自归归(解码器式)注意力

## 问题(Vấn đề)

循环神经网络 (RNN) từng từ xử lý chuỗi. Đến 50 từ, thông tin của 1 từ đã bị nén 50 lần.

Bài luận chú ý của Bahdanau năm 2014 đề xuất giải pháp: để giải mã quay lại vị trí của mỗi bộ lập trình, và quyết định những vị trí nào đối với các bước hiện tại là quan trọng. Nhưng sự chú ý vẫn còn được thêm vào RNN. Năm 2017  chú ý là tất cả những gì bạn cần.

Để tập trung vào từng vị trí trong chuỗi, mỗi vị trí trong một bước cùng đi đều tập trung vào tất cả các vị trí khác.

## 概念(The Concept)

### 数据库查找类比(The Database Lookup Analogy)

Trình dung chú ý thành thư viện dữ liệu tìm kiếm:

```text
传统数据库：
  查询："capital of France"  -->  精确匹配  -->  "Paris"

注意力：
  查询："capital of France"  -->  与所有键的相似度  -->  所有值的加权混合
```

Mỗi từ tạo ra ba chiều:
- **查询（Query，Q）**Tôi đang tìm gì?
- **键（Key，K）**Tôi có gì trong đó?
- **值（Value，V）**Khi được chọn, tôi cung cấp thông tin gì?

查询与所有键点积产生注意分数. 分数高表示这个键匹配我的查询. 这些分数给值分配权重,输出是值的加权和──

### Q、K、V 计算(Q, K, V tính toán)

Mỗi từ được đặt vào đều được thực hiện bởi ba học tập được quyền lực của mô hình:

```text
输入嵌入（n 个词元的序列，每个词元为 d 维）：

  X = [x1, x2, x3, ..., xn]       形状： (n, d)

三个权重矩阵：

  Wq  形状： (d, dk)
  Wk  形状： (d, dk)
  Wv  形状： (d, dv)

投影：

  Q = X @ Wq    形状： (n, dk)      每个词元的查询
  K = X @ Wk    形状： (n, dk)      每个词元的键
  V = X @ Wv    形状： (n, dv)      每个词元的值
```

单个词元的示意如下:

```text
             Wq
  x_i ------[*]------> q_i    "我在找什么？"
       |
       |     Wk
       +----[*]------> k_i    "我包含什么？"
       |
       |     Wv
       +----[*]------> v_i    "我提供什么？"
```

### 注意力矩阵 (The Attention Matrix)

得到所有词元的Q、K、V 后, chú ý分数 thành lập một矩阵:

```text
Scores = Q @ K^T    形状： (n, n)

              k1    k2    k3    k4    k5
        +-----+-----+-----+-----+-----+
   q1   | 2.1 | 0.3 | 0.1 | 0.8 | 0.2 |   <- q1 对各个键的关注程度
        +-----+-----+-----+-----+-----+
   q2   | 0.4 | 1.9 | 0.7 | 0.1 | 0.3 |
        +-----+-----+-----+-----+-----+
   q3   | 0.2 | 0.6 | 2.3 | 0.5 | 0.1 |
        +-----+-----+-----+-----+-----+
   q4   | 0.9 | 0.1 | 0.4 | 1.7 | 0.6 |
        +-----+-----+-----+-----+-----+
   q5   | 0.1 | 0.3 | 0.2 | 0.5 | 2.0 |
        +-----+-----+-----+-----+-----+

每一行：一个词元对整个序列的注意力
```

观察查询 từng行扫描所有键: mỗi行给所有词元打分,softmax 将分数转为权重,上下文向量则是值的加权混合──

```figure
attention-matrix
```

### Tại sao phải giảm?

Điểm cộng với chiều kích$d_k$增长──若 $d_k = 64$, điểm tích có thể đạt đến vài chục, đưa Softmax  đẩy vào vùng biến mất thang.$\sqrt{d_k}$

```math
\text{Scaled scores} = \frac{Q K^T}{\sqrt{d_k}}
```

Điều này giúp giá trị số duy trì ở mức độ mềm tối đa có thể tạo ra mức độ hiệu quả.

### Softmax 将分数转为权重(Softmax chuyển điểm thành trọng lượng)

Softmax sẽ chuyển số điểm ban đầu thành phân bố tỷ lệ có thể xảy ra mỗi đường:

```text
q1 的原始分数：   [2.1, 0.3, 0.1, 0.8, 0.2]
                            |
                         softmax
                            |
注意力权重：   [0.52, 0.09, 0.07, 0.14, 0.08]   （总和约为 1.0）
```

Bây giờ mỗi từ đều có một nhóm quyền trọng, cho thấy nên dành nhiều sự chú ý cho mỗi từ khác.

### 值的加权和(Tổng giá trị cân nhắc)

Kết quả cuối cùng của mỗi từ là cộng quyền của tất cả các giá trị:

```text
output_i = sum( attention_weight[i][j] * v_j  for all j )

对于词元 1：
  output_1 = 0.52 * v1 + 0.09 * v2 + 0.07 * v3 + 0.14 * v4 + 0.08 * v5
```

### 完整流程(Tổng đường ống)

```mermaid
flowchart LR
  X["X（输入）"] --> Q["Q = X · Wq"]
  X --> K["K = X · Wk"]
  X --> V["V = X · Wv"]
  Q --> S["Q · Kᵀ / √dk"]
  K --> S
  S --> SM["softmax"]
  SM --> WS["加权和"]
  V --> WS
  WS --> O["输出"]
```

用一行公式表示:

```math
\text{Attention}(Q, K, V) = \mathop{\mathrm{softmax}}\left( \frac{Q K^T}{\sqrt{d_k}} \right) V
```

```figure
softmax-attention-scaling
```

## 动手实现(Construit It)

```figure
iso-machine {"machine":"self-attention"}
```

### 第 1 步: Từ零实现 Softmax(Bước 1: Softmax từ đầu)

Softmax sẽ chuyển thành tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ số tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ tỷ số tỷ số tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ số tỷ số tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ tỷ

```python
import numpy as np

def softmax(x):
    shifted = x - np.max(x, axis=-1, keepdims=True)
    exp_x = np.exp(shifted)
    return exp_x / np.sum(exp_x, axis=-1, keepdims=True)

logits = np.array([2.0, 1.0, 0.1])
print(f"logits:  {logits}")
print(f"softmax: {softmax(logits)}")
print(f"sum:     {softmax(logits).sum():.4f}")
```

### 第 2 步:缩放点积注意力(Bước 2: Kiểm tra điểm-sản phẩm)

核心函数接收 Q、K、V 矩阵, quay lại chú ý输出和权重矩阵──

```python
def scaled_dot_product_attention(Q, K, V):
    dk = Q.shape[-1]
    scores = Q @ K.T / np.sqrt(dk)
    weights = softmax(scores)
    output = weights @ V
    return output, weights
```

### 第 3 步:带学习投影的自注意力类(Bước 3: Kiểu tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập

Xây dựng mô-đun tự tập trung hoàn chỉnh, sử dụng giống như Xavier's mở rộng khởi tạo Wq、Wk、Wv 权重矩阵。

```python
class SelfAttention:
    def __init__(self, d_model, dk, dv, seed=42):
        rng = np.random.default_rng(seed)
        scale = np.sqrt(2.0 / (d_model + dk))
        self.Wq = rng.normal(0, scale, (d_model, dk))
        self.Wk = rng.normal(0, scale, (d_model, dk))
        scale_v = np.sqrt(2.0 / (d_model + dv))
        self.Wv = rng.normal(0, scale_v, (d_model, dv))
        self.dk = dk

    def forward(self, X):
        Q = X @ self.Wq
        K = X @ self.Wk
        V = X @ self.Wv
        output, weights = scaled_dot_product_attention(Q, K, V)
        return output, weights
```

### 第4 步:在句子上运行(Bước 4: Đưa nó vào một câu)

Để một câu tạo hình ảnh, hãy chú ý

```python
sentence = ["The", "cat", "sat", "on", "the", "mat"]
n_tokens = len(sentence)
d_model = 8
dk = 4
dv = 4

rng = np.random.default_rng(42)
X = rng.normal(0, 1, (n_tokens, d_model))

attn = SelfAttention(d_model, dk, dv, seed=42)
output, weights = attn.forward(X)

print("Attention weights (each row: where that token looks):\n")
print(f"{'':>6}", end="")
for token in sentence:
    print(f"{token:>6}", end="")
print()

for i, token in enumerate(sentence):
    print(f"{token:>6}", end="")
    for j in range(n_tokens):
        w = weights[i][j]
        print(f"{w:6.3f}", end="")
    print()
```

### 第 5 步: sử dụng ASCII 热力图可视化注意力(Bước 5: Hình ảnh sự chú ý với heatmap ASCII)

将注意力权重映射为字符,快速查看分布──

```python
def ascii_heatmap(weights, tokens, chars=" ░▒▓█"):
    n = len(tokens)
    print(f"\n{'':>6}", end="")
    for t in tokens:
        print(f"{t:>6}", end="")
    print()

    for i in range(n):
        print(f"{tokens[i]:>6}", end="")
        for j in range(n):
            level = int(weights[i][j] * (len(chars) - 1) / weights.max())
            level = min(level, len(chars) - 1)
            print(f"{'  ' + chars[level] + '   '}", end="")
        print()

ascii_heatmap(weights, sentence)
```

## 实际应用( Sử dụng nó)

PyTorch của `nn.MultiheadAttention` hoàn thành các chức năng xây dựng của chúng tôi, cũng tăng nhiều đầu phân chia và phát triển dự án:

```python
import torch
import torch.nn as nn

d_model = 8
n_heads = 2
seq_len = 6

mha = nn.MultiheadAttention(embed_dim=d_model, num_heads=n_heads, batch_first=True)

X_torch = torch.randn(1, seq_len, d_model)

output, attn_weights = mha(X_torch, X_torch, X_torch)

print(f"Input shape:            {X_torch.shape}")
print(f"Output shape:           {output.shape}")
print(f"Attention weight shape: {attn_weights.shape}")
print(f"\nAttn weights (averaged over heads):")
print(attn_weights[0].detach().numpy().round(3))
```

Sự khác biệt quan trọng nằm ở: nhiều hàm tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung$d_k = d_{\text{model}} / n_{\text{heads}}$Các mô hình này cũng tập trung vào các loại mối quan hệ khác nhau.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-attention-explainer.md`: Thông qua cơ sở dữ liệu tìm kiếm类比 giải thích chú ý lời khuyên

## 练习(Các bài tập)

1. 修改 `scaled_dot_product_attention`, nhận được các mã hóa được chọn, trong softmax trước sẽ được xác định vị trí được đặt cho âm vô hạn ((thì là cách thức làm việc của mã hóa / giải mã hóa ẩn)
2. Từ zero để thực hiện nhiều tâm trí: sẽ Q、K、V 拆为`n_heads`块,分别计算注意力,拼接后通过最终权重矩阵 Wo 投影
3. Đưa hai câu khác nhau cùng chiều dài vào cùng một SelfAttention  Ví dụ, so sánh mô hình chú ý.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 查询（Query，Q） | “问题向量” | 输入的学习投影，表示该词元正在寻找什么信息 |
| 键（Key，K） | “标签向量” | 表示该词元包含什么信息的学习投影，用于与查询匹配 |
| 值（Value，V） | “内容向量” | 携带实际信息的学习投影，依据注意力分数聚合 |
| 缩放点积注意力（Scaled dot-product attention） | “注意力公式” | $\mathop{\mathrm{softmax}}(QK^T / \sqrt{d_k}) V$；缩放防止高维下 softmax 饱和 |
| 自注意力（Self-attention） | “词元观察自己和其他词元” | Q、K、V 来自同一序列的注意力，让每个位置关注其他所有位置 |
| 注意力权重（Attention weights） | “关注程度” | 对缩放点积应用 softmax 得到的位置概率分布 |
| 多头注意力（Multi-head attention） | “并行注意力” | 以不同投影运行多个注意力函数，再拼接结果，形成更丰富的表示 |

## 延伸阅读(Vì tiếp tục đọc)

- [注意力就是你所需要的一切（Attention Is All You Need，Vaswani 等，2017）](https://arxiv.org/abs/1706.03762):原始 Transformer 论文
- [图解 Transformer（The Illustrated Transformer，Jay Alammar）](https://jalammar.github.io/illustrated-transformer/): toàn bộ cấu trúc của优秀可视化讲解
- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/):附有解释的逐行 PyTorch 实现
