# 注意力变体:滑动窗口、稀疏与差分(Cảnh sát Các biến thể  cửa sổ trượt, Sparse, khác biệt)

> 完全注意力像一个圆,每个词元看所有词元,内存为此付费;;三种变体改变圆形,收回一半成本;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(Vấn đề)

 toàn bộ sự chú ý đối với thời gian chuỗi là$O(N^2)$, tính toán chi phí$O(N^2)$❖128K 上下文的Llama 3 70B Mỗi tầng có 160 tỷ chú ý, lần nữa lên 80 tầng.$O(N^2)$激活内存, nhưng không thay đổi chi phí toán học, mỗi từ vẫn quan tâm đến tất cả các từ khác.

Ba loại biến thể thay đổi mô hình tập trung sự chú ý:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**Mỗi từ chỉ tập trung vào vùng lân cận cố định, chứ không phải toàn bộ.$O(N \cdot W)$, trong số đó $W$                                                                                                                                                                                                                                                              
2. **稀疏/分块注意力（Sparse / block attention）。**Chỉ cho một lựa chọn`(i, j)`Đối với打分, còn lại强制零权重──用于 Longformer、BigBird、OpenAI 稀疏变压器──
3. **差分注意力（Differential attention）。**Sử dụng Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词元的注意力汇聚点──Microsoft's DIFF Transformer2024)──

Những phương pháp này có thể tồn tại chung. Năm 2026 mô hình tiền tuyến thường sử dụng hỗn hợp: đa tầng SWA-1024, mỗi tầng 5 là toàn bộ tập trung, một số ít khác biệt trong phân đoạn giải quyết các bài kiểm tra.

## 概念(The Concept)

### 滑动窗口注意力(Để chú ý cửa sổ trượt (SWA))

位置 $i$                                                                                                                                                                                                                                                              $[i - W, i]$(因果 SWA) hoặc $[i - W/2, i + W/2]$(双向) ◊ cửa sổ ngoài từ元在分数矩阵中设为 $-\infty$

```
完整因果：             滑动窗口（W=4）：
位置 0-7               位置 0-7，W=4
    0 1 2 3 4 5 6 7        0 1 2 3 4 5 6 7
0 | x                0 |  x
1 | x x              1 |  x x
2 | x x x            2 |  x x x
3 | x x x x          3 |  x x x x
4 | x x x x x        4 |    x x x x
5 | x x x x x x      5 |      x x x x
6 | x x x x x x x    6 |        x x x x
7 | x x x x x x x x  7 |          x x x x
```

Khi đó$N = 8192$$W = 1024$时,分数矩阵期望有 1024 × 8192 个非零行, giảm 8 倍.

**SWA 缩小 KV 缓存。**Mỗi tầng chỉ cần giữ cuối cùng$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**纯SWA Transformer 难以处理长距检索――解决办法是交错SWA与完整注意力层――Gemma 3 用 5:1 的SWA:全局比例――Mistral 7B 使用因果SWA 堆叠,信息经重叠窗口向前流动:每个层将有效感受野扩展$W$, qua `L`层后可关注之前 `L × W`个词元──

### 稀疏/分块注意力(Sparse / Block Attention)

预先选择 `N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元,再关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$计算同时 nắm bắt địa điểm và quan hệ khoảng cách dài.
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, quan tâm đến tất cả các vị trí và được quan tâm đến tất cả các vị trí) với các kết nối hiếm có.
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。**Học tập`(Q, K)`Những khối quan trọng, trong tầng hạt nhân nhảy qua các khối,兼容 FlashAttention.

稀疏注意力关键在内核工程――数学简单, chỉ cần che dấu các phân số矩阵; lợi ích từ không đưa零元素 tải vào SRAM――FlashAttention-3 và 2026 năm FlexAttention API để tự xác định các mô hình稀疏 trở thành năng lực đầu tiên của PyTorch――

### 差分注意力(Đối cảnh khác biệt (DIFF Transformer, 2024))

Thông thường chú ý có chú ý tập trung điểm(Cảnh sát giảm) vấn đề:softmax 强制每行和为1, không muốn đặc biệt chú ý đến bất kỳ từ nào trong nội dung sẽ đưa trọng lượng xuống vào từ đầu tiên hoặc vài từ trước, chiếm lấy và phân bổ cho dung lượng nội dung thực sự。

差分注意力通过计算**两张**chú ý:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

Trong số đó $\lambda$là có thể học được, thường là 0.50.8。A1  nắm bắt trọng lượng nội dung thực,A2  nắm bắt điểm tập trung。相减消除汇聚点,将权重重新分配给相关词──

Microsoft 2024 báo cáo:困惑度降低 510%, cùng huấn luyện độ dài dưới hiệu quả trên 下文长 1.52 倍,大海捞针检索更准确──

### 变体比较(Variant Comparison)

| 变体 | 计算量 | KV 缓存 | 相较完整注意力的质量 | 生产用途 |
|---------|---------|----------|-----------------|----------------|
| 完整注意力 | $O(N^2)$ | 每层 $O(N)$ | 基线 | 各模型默认层 |
| SWA（窗口 1024） | $O(N \cdot W)$ | 每层 $O(W)$ | 困惑度 -0.1，配合全局层效果好 | Gemma 2/3, Phi-3-Long |
| 局部与跨步稀疏 | $O(N \cdot \sqrt{N})$ | 混合 | 类似 SWA | OpenAI 稀疏 Transformer、Longformer |
| BigBird（局部、全局、随机） | 近似 $O(N)$ | 混合 | 2× 上下文时匹敌完整注意力 | 早期长上下文 BERT |
| 原生稀疏（DeepSeek-V3.2） | $O(N \cdot \text{active fraction})$ | $O(N)$ | 困惑度差距在 0.05 以内 | DeepSeek-V3.2，2025 |
| 差分 | $O(2 \cdot N^2)$ | $O(2N)$ | 困惑度 -5% 至 -10% | DIFF Transformer、2026 年早期模型 |

```figure
gqa-kv-sharing
```

## 动手实现(Construit It)

参见 `code/main.py`Hoặc Rust 移植 phiên bản `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`❖ thực hiện các kết quả ẩn điểm so sánh, trình bày toàn bộ ̇SWA ̇ địa phương và跨步、差分注意力

### 第 1 步:完整因果掩码基线(Bước 1: mặt nạ nguyên nhân đầy đủ (tầm gốc))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第07 课基线,下三角,对角线上权重为零──

### 第 2 步:滑动窗口因果掩码(Bước 2: mặt nạ nhân quả cửa sổ trượt)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

Chỉ có một tham số thôi.`window``window >= n`时恢复 toàn bộ sự chú ý đến kết quả;`window = 1`时每词元只关注自己──

### 第 3 步:局部与跨步稀疏掩码(Bước 3: địa phương + bước mặt nạ thép)

```python
def strided_mask(n, window, stride):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0
    return M
```

Thường cửa sổ, tăng lên phía trước cho đến khi các chuỗi bắt đầu mỗi phần.`stride`Từ: Từ: Từ: Từ: Từ: Từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ: từ:

### 第 4 步:差分注意力(Bước 4: sự chú ý khác biệt)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

两次注意力计算,按可学习混合系数相减――代码比较单注意与差分注意的汇聚点热力图,观察汇聚点消退――

### 第 5 步:KV 缓存大小(Bước 5: KV cache kích thước)

Trong $N = 131072$时印各变体每层缓存――SWA与稀疏变体减少10100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用( Sử dụng nó)

2026 năm sản xuất mô hình:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

Phụng tính của PyTorch 2.5+ của FlexAttention 接收掩码函数:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

Nó được dịch thành tự định nghĩa Triton 内核──常见模式速度距离 FlashAttention-3 không vượt quá 10%, hàm ẩn số则是 Python 可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**Trên đây là một trong những yếu tố quan trọng nhất trong các ngành công nghiệp.
- **SWA 与全局混合：**长上下文(>32K), đào tạo và khuyến cáo được hạn chế trong bộ nhớ.
- **稀疏分块注意力：**tự định nghĩa内核、 tự định nghĩa模式, dùng để kiểm tra、音频等专门负载──
- **差分注意力：**chú ý tập trung điểm ô nhiễm gây thiệt hại tải, ví dụ:长上下文 RAG、大海捞针

## 交付成果(Ship It)

参见 `outputs/skill-attention-variant-picker.md`◊ Kỹ năng này dựa trên mục tiêu trên: ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                              

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`❖ 验证`window=4`SWA sẽ đặt tất cả bên ngoài 4 từ cuối cùng mỗi dòng; xác nhận`window=n`Với sự chú ý đến nguyên nhân hoàn chỉnh.
2. **中等。**Thực hiện trên cơ sở thực hành tổng thể của Chương 07`window=1024`SWA, trong mini-shakespeare trên đào tạo 1.000 bước.
3. **困难。**Trong mô hình thực hành tổng hợp, đạt được Gemma-3 như 5:1 层混合, tức là 5 SWA ∞ 1 层 toàn cảnh.
4. **困难。**实现每头具有可学习 $\lambda$Trong bài tập về nhiệm vụ tìm kiếm tổng hợp, 1 条 mục tiêu  2.000 条 nhiễu thông tin), đo lường tỷ lệ tìm kiếm chính xác so với các yếu tố của một cơ sở tìm kiếm.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 滑动窗口注意力（SWA） | “局部注意力” | 每查询关注最近 $W$ 个词元，KV 缓存缩为 $O(W)$。 |
| 有效感受野（Effective receptive field） | “模型能回看多远” | 窗口 $W$、$L$ 层的 SWA 堆叠最多覆盖 $L \times W$ 个词元。 |
| Longformer / BigBird | “局部、全局、随机” | 带少量始终参与注意力的全局词元的稀疏模式，是早期长上下文方案。 |
| 原生稀疏注意力（Native Sparse Attention） | “DeepSeek 的内核技巧” | 学习块级稀疏性，在内核层跳过零块并保持质量。 |
| 差分注意力（Differential attention） | “两张图，一张用来相减” | DIFF Transformer 从第一张图减去可学习 $\lambda$ 乘第二张图，消除注意力汇聚点。 |
| 注意力汇聚点（Attention sink） | “权重流到词元 0” | Softmax 归一化强制行和为 1，无信息查询将权重倒向位置 0。 |
| FlexAttention | “用 Python 写掩码” | PyTorch 2.5+ API，将任意掩码函数编译为 FlashAttention 式内核。 |
| 层类型混合（Layer type mix） | “SWA 与全局 5:1” | 堆叠中交错稀疏与完整注意力，以更低内存保持质量。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150):滑动窗口与全局词元的典型论文──
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062):局部、全局、随机──
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)OpenAI có một hệ thống mở rộng.
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)1:1 SWA: toàn局混合──
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786): cửa sổ 1024 của 5:1 混合, đã trở thành chương trình giảng dạy
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258):DIFF Transformer 论文。
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089):DeepSeek-V3.2 的可学习稀疏注意力──
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/): thực tế ứng dụng có thể điều chỉnh các mô hình ẩn API 参考
