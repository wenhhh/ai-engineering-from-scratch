# 多头注意力(Multi-Head Attention)

> Một chú ý đầu tiên học một mối quan hệ, tám đầu học tám loại.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（从零实现自注意力）
**Time:** ~75 分钟

## 问题(Vấn đề)

单个自注意头计算一个注意矩阵――这个矩阵捕捉到一种关系, thường là một mối quan hệ có thể làm giảm tổn thất nhất dưới tín hiệu đào tạo hiện tại―― nếu trong dữ liệu chủ đề 一致,共指, dài khoảng cách 章关系与句法分块交织在一起,单个头将它们混成一个软max 分布,丢掉一半信号――

Giải pháp của bài luận Vaswani năm 2017 là:并行运行多个注意函数, mỗi hàm sử dụng Q、K、V 投影 độc lập,再拼接输出──每个头在维度为$d_{\text{model}} / n_{\text{heads}}$n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n

Nhiều đầu tư là định dạng mặc định của tất cả các Transformer năm 2026 ⋅ tranh luận chỉ nằm ở việc sử dụng* bao nhiêu đầu tư, cũng như các khóa và giá trị có chia sẻ dự án, ví dụ như分组查询注意力 (GQA) ⋅ nhiều câu hỏi chú ý (Multi-Query Attention,MQA) ⋅ nhiều đầu tiềm năng chú ý (Multi-head Latent Attention,MLA) ⋅

## 概念(The Concept)

![多头注意力的拆分、注意力计算与拼接](../assets/multi-head-attention.svg)

**拆分。**取形为 `(N, d_model)`của `X`,投影为形状均为 `(N, d_model)`của Q、K、V──重塑为`(N, n_heads, d_head)`, trong số đó $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$, tái chuyển đổi cho `(n_heads, N, d_head)`

**并行计算注意力。**Trong mỗi đầu trong hành trình thu hẹp tập trung tập trung.`(N, d_head)`Thế độ xử lý được đặt trong không gian khác nhau, không giao tiếp với nhau trong quá trình tính toán chú ý

**拼接并投影。**Để mọi đầu được lắp lại`(N, d_model)`,乘以形状为`(d_model, d_model)`      `W_o`   `W_o`混合──

**为什么有效。**Các bài nghiên cứu nghiên cứu năm 2019-2024 đã phát hiện ra các vai trò khác nhau: vị trí đầu, quan tâm đến đầu của một từ trước, đầu sao chép, đầu đặt tên thực thể, cũng như đầu của các bài học văn học trong bối cảnh.

**截至 2026 年的变体谱系：**

| 变体 | Q 头数 | K/V 头数 | 使用模型 |
|---------|---------|-----------|---------|
| 多头注意力（MHA） | N | N | GPT-2, BERT, T5 |
| 多查询注意力（MQA） | N | 1 | PaLM, Falcon |
| 分组查询注意力（GQA） | N | G（如 N/8） | Llama 2 70B, Llama 3+, Qwen 2+, Mistral |
| 多头潜在注意力（MLA） | N | 压缩为低秩 | DeepSeek-V2, V3 |

GQA là một giải pháp mặc định hiện đại, vì nó sẽ cung cấp key value cache (KV Cache) trong bộ nhớ$N/G$倍,质量几乎不变――MLA Hơn nữa, sẽ K/V 压缩 đến tiềm năng không gian, tính toán thời gian tái chiếu trở lại, để thay đổi khối lượng vận chuyển trên điểm để lấy nhiều hơn trong bộ nhớ tiết kiệm――

```figure
multihead-split
```

## 动手实现(Construit It)

### 第 1 步: Từ một đầu chú ý đã có tách ra khỏi nhiều đầu

取第 02 课的 `SelfAttention`, Trong khuôn mặt bên ngoài đóng gói một đối tác phân tách /拼接操作。NumPy 实现见 `code/main.py`; logic như sau:

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)  # (heads, n, d_head)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

Một lần tái tạo, một lần chuyển đổi, không có vòng xoay.`nn.MultiheadAttention`Trong đó, nó đã làm như vậy.

### 第 2 步:逐头运行缩放点积注意力(Bước 2: chạy quy mô điểm- sản phẩm chú ý mỗi đầu)

Mỗi đầu nhận được các mảnh Q、K、V của riêng mình.

```python
def mha_forward(X, W_q, W_k, W_v, W_o, n_heads):
    Q = X @ W_q
    K = X @ W_k
    V = X @ W_v
    Qh = split_heads(Q, n_heads)         # (heads, n, d_head)
    Kh = split_heads(K, n_heads)
    Vh = split_heads(V, n_heads)
    scores = Qh @ Kh.transpose(0, 2, 1) / np.sqrt(Qh.shape[-1])
    weights = softmax(scores, axis=-1)
    out = weights @ Vh                    # (heads, n, d_head)
    concat = combine_heads(out)
    return concat @ W_o, weights
```

Trên thực tế,`Qh @ Kh.transpose(...)`Một lần `bmm`GPU nhìn thấy là hình dạng`(heads, N, d_head) × (heads, d_head, N) -> (heads, N, N)`Số lượng đơn hàng không tăng thêm chi phí

### 第 3 步:分组查询注意力变体(Bước 3: Nhóm-Query Attention biến thể)

Chỉ thay đổi các trọng điểm và giá trị của dự án.`n_heads`组;K、V 分为 `n_kv_heads < n_heads`组,再重复以匹配:

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)       # (kv_heads, n, d_head)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)      # (n_heads, n, d_head)
```

推理时,这能节省内存, vì KV 缓存 chỉ lưu trữ `n_kv_heads`份,而非 `n_heads`份──Llama 3 70B 使用 64 个查询头和 8 个 KV头,缓存缩小8倍──

### 第 4 步:探测各头学到的内容(Bước 4: thăm dò những gì mỗi đầu học)

Để một câu ngắn chạy 4 đầu MHA, in mỗi đầu `(N, N)`Sự chú ý: Khi bắt đầu, các đầu khác nhau cũng sẽ chọn các cấu trúc khác nhau; phần này đến tự tin số, phần này đến từ các mô hình chuyển đổi không gian.

## 实际应用( Sử dụng nó)

PyTorch 中的一行版本:

```python
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=512, num_heads=8, batch_first=True)
```

PyTorch 2.5+ 中的 GQA:

```python
from torch.nn.functional import scaled_dot_product_attention

# scaled_dot_product_attention auto-dispatches Flash Attention on CUDA.
# For GQA, pass Q of shape (B, n_heads, N, d_head) and K,V of shape
# (B, n_kv_heads, N, d_head). PyTorch handles the repeat.
out = scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)
```

**用多少个头？**Quy tắc kinh nghiệm sản xuất mô hình năm 2026:

| 模型规模 | d_model | n_heads | d_head |
|------------|---------|---------|--------|
| 小型（~125M） | 768 | 12 | 64 |
| 基础型（~350M） | 1024 | 16 | 64 |
| 大型（~1B） | 2048 | 16 | 128 |
| 前沿型（~70B） | 8192 | 64 | 128 |

`d_head`几乎总是64或128, nó đo lường một đầu có thể nhìn thấy多少── thấp hơn 32, mỗi đầu bắt đầu bị thu nhỏ.$\sqrt{d_{\text{head}}}$                                                                                                                                                                                                                                                              

## 交付成果(Ship It)

参见 `outputs/skill-mha-configurator.md` Kỹ năng này dựa trên ngân sách tham số, chiều dài chuỗi và mục tiêu triển khai, cho Transformer mới  đề xuất số đầu, số đầu KV và chiến lược dự án.

## 练习(Các bài tập)

1. **简单。**取 `code/main.py`Trung  MHA, cố định `d_model=64`,将 `n_heads`Từ 1 thay đổi đến 16 ⋅ vẽ mô hình đơn tầng nhỏ trong nhiệm vụ sao chép tổng hợp ⋅ nhiều hơn sẽ cải thiện hiệu quả ⋅ vào giai đoạn nền tảng, hoặc mang lại thiệt hại?
2. **中等。**实现 MQA(所有查询头共享一个 KV 头) ・测量参数相对完整MHA 减少多少,并计算 N=2048 时推理 KV 缓存缩小多少。
3. **困难。**实现微型多头潜在注意力:将 K、V 压缩为为`r`Trong khi đó, sự khác biệt giữa chất lượng và sự bối rối của tập hợp chứng minh vẫn giữ ở 1 phần trong,`r`Làm thế nào để làm cho bộ nhớ nhớ thấp hơn 1/8 của MHA hoàn chỉnh?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 头（Head） | “单个注意力回路” | 维度为 $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$ 的一组 Q/K/V 投影，拥有独立注意力矩阵。 |
| d_head | “头维度” | 每头隐藏宽度；生产环境中几乎总是 64 或 128。 |
| 拆分/合并（Split / combine） | “重塑技巧” | 注意力前后的 `(N, d_model) ↔ (n_heads, N, d_head)` 重塑与转置。 |
| W_o | “输出投影” | 拼接各头后应用的 `(d_model, d_model)` 矩阵，各头在此混合。 |
| 多查询注意力（MQA） | “一个 KV 头” | 单个共享 K/V 投影，KV 缓存最小，但有一定质量损失。 |
| 分组查询注意力（GQA） | “Llama 2 以来的默认方案” | 使用 `n_kv_heads < n_heads`，通过重复来匹配 Q。 |
| 多头潜在注意力（MLA） | “DeepSeek 的技巧” | K、V 压缩为低秩潜变量，在计算注意力时解压。 |
| 归纳头（Induction head） | “上下文学习背后的回路” | 检测先前出现的内容并复制其后续内容的一对头。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.2.2](https://arxiv.org/abs/1706.03762):原始多头规范──
- [Shazeer（2019）：快速 Transformer 解码：一个写入头就够了（Fast Transformer Decoding: One Write-Head is All You Need）](https://arxiv.org/abs/1911.02150):MQA 论文。
- [Ainslie 等（2023）：GQA：从多头检查点训练广义多查询 Transformer 模型（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints）](https://arxiv.org/abs/2305.13245): training 后如何把MHA 转换为GQA──
- [DeepSeek-AI（2024）：DeepSeek-V2 技术报告（DeepSeek-V2 Technical Report）](https://arxiv.org/abs/2405.04434)MLA, cũng như bộ nhớ trong đó là gì tốt hơn MHA/GQA.
- [Olsson 等（2022）：上下文学习与归纳头（In-context Learning and Induction Heads）](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)Từ góc độ cơ chế để quan sát sự chú ý về thực tế đã làm gì.
