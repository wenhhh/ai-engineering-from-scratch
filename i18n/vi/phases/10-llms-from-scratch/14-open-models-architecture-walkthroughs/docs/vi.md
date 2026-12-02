# 开放模型:架构详解(Open Models: Architecture Walkthroughs)

> Trong lớp 4, bạn đã xây dựng GPT-2 Small. Năm 2026 trước bờ vực mở rộng mô hình vẫn thuộc về cùng một gia đình, chỉ làm năm sáu điều thay đổi cụ thể: sử dụng RMSNorm thay thế LayerNorm,SwiGLU thay thế GELU,RoPE thay thế learningstyle vị trí mã hóa,GQA hoặc MLA thay thế toàn bộ MHA, và sử dụng quy mô lớn với chuyên gia hỗn hợp (Mixure-of-Experts,MoE) ⋅ Bạn đã nắm bắt phủ sóng toán học trong đó 95%. 本课并列阅读 L 3 ,DeepSeek-V3 ,Mixtral、Qwen 和 Gemma, chỉ ra các cấu trúc cụ thể ở đâu tạo ra sự khác biệt.

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 阅读 Llama 3、Mistral、Mixtral、Gemma 2、Qwen 2.5 和 DeepSeek-V3 của config.json,并解释每个字段
- 指出 các mô hình đối với GPT-2 Small của thay đổi cấu trúc cụ thể, và từ nguyên tắc đầu tiên
- Chỉ dựa trên cấu hình, tính toán số lượng tham số của mô hình mở tùy chọn  Kiểm tra giá trị 缓存 kích thước và kích hoạt 内存
- Theo sự chậm trễ, bộ nhớ và khả năng, để triển khai mục tiêu chọn mô hình mở thích hợp

## 问题(Vấn đề)

Trong bài học thứ 4, bạn sử dụng 350 dòng numpy để viết mô hình hình dạng GPT-2 Llama 3 405B nhưng có 200 trang báo cáo kỹ thuật, bạn trực tiếp nhận thấy hai thứ hoàn toàn khác nhau, thực sự không.

Bài học này là một sự khác biệt so sánh. Đối với mỗi gia đình mô hình mở chính, chúng tôi đã thực sự liệt kê so với GPT-2  đã thay đổi gì, tại sao thay đổi gì, giá trị của nó là gì.

Ưu điểm thực tế là: khi Meta  phát hành Llama 5 hoặc DeepSeek  phát hành V4, bạn không cần thiết phải xây dựng lại mô hình nhận thức.

## 概念(The Concept)

### 不变的核心(The Invariant Core)

所有自归开放模型都共享以下结构:

- 词元嵌入矩阵(Token Embedding Matrix,vocab_size x hidden_dim)
- N 个解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差。
- Cuối cùng kết hợp với đầu ra tuyến tính của dự án đến vocab_size, thường với quyền chia sẻ nhúng.
- 因果掩码 (因果掩码)                                                                                                                                                                                                                                                          

结构 là những thứ này, phần còn lại là những lựa chọn thiết kế có thể điều chỉnh.

### Thực sự thay đổi 六个设计选项 (The Six Knobs That Actually Move)

Mỗi mô hình mở đầu năm 2024-2026 đều chọn lại 6 thiết kế giống nhau:

1. **归一化（Normalization）。**LayerNorm -> RMSNorm。
2. **位置编码（Positional Encoding）。**Học tập tập tuyệt đối vị trí -> RoPE, cũng như YaRN、NTK 等变体──
3. **激活函数（Activation）。**GELU -> SwiGLU(或 GeGLU)。
4. **注意力头共享（Attention Head Sharing）。**MHA -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家。
6. **预归一化位置（Pre-norm Placement）。**保留预归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

Các nội dung khác, chẳng hạn như tỷ lệ học tập, tỷ lệ hỗn hợp dữ liệu, khối lượng lớn và độ dài trên văn bản, đều trong cấu trúc, chứ không phải trong cấu trúc.

### 选项 1:均方根归归一化(Knob 1: RMSNorm)

Layer归一化 (LayerNorm) theo sau giảm trung bình giá trị, trừ bằng tiêu chuẩn差,缩放并平移,均方根归一化 (Root Mean Square Normalization, RMSNorm) chỉ giữ缩放:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

Không giảm giá trị trung bình, không bị đặt, mỗi từ ít hơn một lần矩阵乘法──Zhang 和 Sennrich(2019) cho rằng nó có hiệu quả trong phiên bản dịch trong máy tính với LayerNorm 相当, nhưng nhanh hơn 10%──现代开放模型都使用它──

代价:无──收益:少量吞吐量提升,代码更简单──

### 选项 2:旋转位置嵌入(Knob 2: RoPE)

GPT-2 được đặt trong một vị trí tìm kiếm có 1024 vị trí.

旋转位置嵌入(Rotary Position Embedding,RoPE,Su等,2021) Trước khi tập trung điểm积, sẽ mỗi Q 和 K 向量按二维对旋转来注入位置信息──旋转角是位置的确定性函数,因此无需学习,也没有表用完整问题──借缩技巧(NTK 感知插值、YaRN), trong mô hình đào tạo trên 8k 上下文, có thể mở rộng đến 128k, chỉ mất ít xác thực lượng──

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

Llama、Mistral、Qwen、DeepSeek 和 Gemma 都使用 RoPE。Gemma 2 采用混合方式:多数层使用 RoPE,其他层使用局部滑动窗口注意力。

### 选项 3:Swish 门控线性单元(Knob 3: SwiGLU)

MLP của GPT-2`x -> gelu(xW1 + b1) -> (...)W2 + b2`✿Swish 门控线性单元(Swish Gated Linear Unit,SwiGLU,Shazeer,2020) sẽ được kích hoạt thay vì lấy lấy lấy

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

Với hai đường chiếu thay thế một chiếu, bởi Swish  kích hoạt để tiến hành kiểm soát. thực测 trong các đơn vị tham số của sự bối rối biểu hiện trên hơn mạnh mẽ.`ff_dim = 4 * hidden`,SwiGLU 就使用 `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`

### 选项 4: chú ý đầu chia sẻ (Knob 4: chú ý đầu chia sẻ)

GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**Mỗi đầu đều có những hình ảnh riêng của mình.

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头共享一个K 和一个V;;键值缓存缩小数_head 倍,典型模型可缩小12至32倍;;困难基准上的准确性略有下降;;

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**                                                                                                                                                                                                                                                              $G$组,组内共享一个K 和一个V──Llama 3 8B 使用 32 个Q 头和 8 个KV 头($G=8$), do đó, giá trị key cache giảm 4 lần so với MHA hoàn chỉnh.

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**Để chia sẻ các hàm tiềm năng thấp, K và V được nén lại, tái tạo lại. Nó vẫn giữ lại khả năng biểu hiện của các hàm trong khi còn nén lại các hàm hàm lượng lưu trữ.

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

Đối với mô hình có hơn 13B, GQA hoặc MLA thực sự đã trở thành một lựa chọn cần thiết.

### 选项 5:混合专家(Knob 5: Sự pha trộn của các chuyên gia)

MLP mật đối với mỗi từ kích hoạt tất cả các tham số. MLP MoE Mỗi khối chứa K 个专家, cũng như cho mỗi từ chọn top-k 专家 (thường là top-2) của các bộ dẫn đường.

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

吸引力在于: có thể có 64 chuyên gia khác nhau cho 7B, tổng số参数 rất lớn, nhưng mỗi từ chỉ chạy 2 trong số đó, do đó mỗi từ chỉ tính toán với 密 7B 模型相当。

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点: cùng lượng tính toán, nhiều hơn các tham số, dung lượng lớn hơn.

### 选项 6:保留预归一化(Knob 6: Pre-norm ở lại)

Trong mỗi tầng sau đó ứng dụng lớp归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

### 逐模型差异比较(Mô hình theo mô hình khác nhau)

Các khác biệt này hãy được cụ thể hóa.

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU 或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B 以上普遍使用 GQA, trừ khi được MLA thay thế.

### 阅读 config.json(Đọc một config.json)

Llama 3 8B  cấu hình:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

Mỗi đoạn đều có thể đáp ứng được những gì bạn đã thực hiện.
Các cấu hình mới đã thêm một số phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong các phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần trong phần sau:

- `head_dim`: khi nó không bằng `hidden_size / num_attention_heads`时显式设置──Gemma 2 9B 隐藏维度为3584、头号为16`head_dim`Vì vậy, hình ảnh của nó là 3584 x 4096, chứ không phải là hình ảnh.
- `tie_word_embeddings`Llama 3 8B không chia sẻ quyền trọng lượng, nếu chỉ tính toán một lần nhúng, sẽ bị mất 525M 个参数.
- `layer_types`Với`sliding_window`: những tầng quan tâm hoàn toàn lên văn bản dưới đây, những tầng quan tâm chỉ gần đây W 个词元。

- `hidden_size`: 嵌入维度──
- `intermediate_size`MLP 隐藏维度,为隐藏的3.5倍,来自SwiGLU 的计算──
- `num_hidden_layers`Đường độ sâu:
- `num_attention_heads`:Q 头数。
- `num_key_value_heads`:KV 头数(GQA)。
- `max_position_embeddings`: training上下文长度──
- `rope_theta`:RoPE 基频──Meta 为长上下文外推,将它从默认 10k 扩大到500k──
- `rms_norm_eps`: số giá trị ổn định tính số
- `vocab_size`:词元数量──

Chỉ bằng những đoạn này, bạn có thể tính toán tổng số参数, giá trị khóa dự trữ và giá trị đỉnh kích hoạt trong lưu trữ.`code/main.py`

### 激活内存预算(Budget bộ nhớ kích hoạt)

参数 vượt quá vài tỷ sau đó, giá trị hoạt động chủ đạo tập luyện内存。 sử dụng gradiente kiểm tra điểm (Gradient Checkpointing)

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

Llama 3 8B,批大小 1,序列长度 8192,BF16,32层,隐藏维度 4096: sử dụng điểm kiểm tra chỉ có giá trị kích hoạt khoảng 8 GB, không sử dụng là 40 GB. Đây là lý do FlashAttention và vòng hình chú ý (Ring Attention) quan trọng: chúng chuyển đổi tính toán chú ý, làm cho giá trị kích hoạt được trang bị xuống.

### 键值缓存预算(KV Cache ngân sách)

Ưu điểm tối đa:

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

Llama 3 8B,128k 上下文,BF16,head_dim = ẩn / num_heads = 128:
Mỗi chuỗi là`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`

8B 权重采用BF16为16GB──单 128k 序列的键值缓存就大于权重──这种内存压力推动了GQA、MLA 和键值缓存量化研究──

Các công thức giả định mỗi tầng sẽ lưu trữ toàn bộ chuỗi.

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

Spark-X2.5 4B Mỗi một toàn bộ tập trung tầng trên kết hợp với ba sơn cửa sổ tầng$W = 512$Trong số 36 tầng có 9 tầng toàn chú ý và 27 tầng trượt, mỗi chuỗi trong BF16 có khoảng 38,7 GB, nếu tất cả 36 tầng được lưu trữ hoàn toàn trên các tầng trượt, thì cần 154,6 GB, gần như tất cả các tiêu chí đều được phát hành từ tầng toàn chú ý, vì vậy trong mô hình dưới đây, tỷ lệ toàn chú ý và trượt là số lượng đầu tiên cần đọc.

### 各模型的优势场景 ((Khi mỗi mô hình thắng)

- **单张 80GB GPU，不用 MoE**: Llama 3 8B、Mistral 7B、Gemma 2 9B──部署容易,工具广泛──
- **单节点（8 张 80GB），大容量**Llama 3 70B、Qwen 2.5 72B──密开放模型中最高能力──
- **最强开放能力，接受 MoE 复杂度**:DeepSeek V3、Mixtral 8x22B。 đơn vị hoạt động浮点运算的能力最佳──
- **长上下文需求**:Llama 3(RoPE 缩放后 128k)
- **低延迟服务**:Gemma 2 9B ((滑动窗口减少长上下文计算)
- **小内存预算下的长上下文**:混合滑动窗口模型 (như Spark-X2.5 4B), chỉ có 1/4 tầng cần phải được hoàn thành trên các phần dưới.

```figure
rmsnorm-vs-layernorm
```

## 动手实现(Construit It)

本课代码是一个计算器. 给定任意 config.json,印各组件参数量,最大上下文的键值缓存,SwiGLU MLP,以及架构的简短判断.

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑 GQA 缩减, và配置指定时使用显式 `head_dim`(M) 、MLP(考虑 SwiGLU hoặc GeGLU 扩展) 、层归化以及未与嵌入共享权重时的语言建模头参数──随后按层计算声明上下文长度下面的键值缓存(使滑动窗口层以其窗口大小为上限),并打印汇总──

Đối với mô hình 密, tổng số参数 và số lượng参数 của công bố hoàn toàn phù hợp: Llama 3 8B = 8,030,261,248, Gemma 2 9B = 9,241,705,984, Spark-X2.5 4B = 4,112,079,360。Qwen 2.5 72B 相差 819,200, đây chính là bài tập 1。

实现见 `code/main.py`

## 实际应用( Sử dụng nó)

Sử dụng tự mang Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数远超密模型,活跃参数却往往更小──

Sau đó so sánh Gemma 2 9B với Spark-X2.5 4B。 Đối với hai người, kịch bản sẽ in các giá trị khóa thực sự cần thiết缓存, cũng như giả định mỗi tầng đều là để toàn bộ sự chú ý cần thiết khi giá trị khóa缓存。Gemma 2 trong 8k trên 下文下以 1:1 交换, do đó tiết kiệm hạn;Spark-X2.5 trong 1M trên 下文下采用 3:1 配比和 512 词元窗口, do đó có thể tiết kiệm 4 lần内存。

Sau đó nhập bất kỳ cấu hình của mô hình địa phương, đọc tổng thể, quyết định GPU của bạn có thể dung lượng nó hay không.

## 交付成果(Ship It)

本课产 出 `outputs/skill-open-model-picker.md` Đưa ra mục tiêu triển khai (GPU 类型,显存,上下文长度,延迟预算) với nhiệm vụ (图片,聊天,代码,推理过程,长上下文), nó sẽ đề xuất mô hình mở, quy mô quy mô của lớp 11, cũng như các đề xuất của lớp 12, và rõ ràng giải thích các cơ sở lựa chọn sáu cấu trúc.

## 练习(Các bài tập)

1. Từ HuggingFace  đọc Qwen 2.5 72B 配置, từ zero tính tổng số参数── với HF  báo cáo giá trị so sánh, tìm ra nguồn khác biệt giá trị, ví dụ như đầu chiều kích取整、KV chia sẻ系数等──

2. DeepSeek V3 sử dụng 256 chuyên gia top-8 路由──计算激活专家占总专家比例,并与 Mixtral 8x7B 的 8选2比较──从稀疏25%转向更密集的稀疏3%), đối với dung lượng vận hành mỗi lần浮点 có nghĩa là gì?

3. 计算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存──FP8 为 BF16 的一半──单个 8张H100节点(每张80GB,共 640GB,减权重内存) có thể并行服务多少序列?

4. Gemma 2 交换使用完整注意力与滑动窗口注意力层―― Nếu một nửa层 sử dụng 4096 词元滑动窗口而不是完整上下文, viết ra các giá trị key缓存公式――总上下文为 8k 时能节省多少内存?

5. Tìm một mô hình mở trước tiên gần đây được phát hành sau khi viết bài này, xác định nó đã chọn nào trong sáu thiết kế, liệu nó có đưa ra thứ bảy hay không. Khi xây dựng mới được phát hành, bài học sẽ trở nên lỗi thời; mục tiêu là cập nhật biểu mẫu, không cần phải xây dựng lại mô hình nhận thức của bạn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(Vì tiếp tục đọc)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 Llama 3 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 密 
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)MLA, không hỗ trợ mất cân bằng tải và 671B MoE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088): Classic MoE 开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864): RoPE 论文
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202):SwiGLU、GeGLU 等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245):GQA 论文
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118): hoàn chỉnh và chuyển động tập trung hỗn hợp, pre-trình nhất và post-trình nhất
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115)YaRN 上下文扩展及长上下文训练配方
