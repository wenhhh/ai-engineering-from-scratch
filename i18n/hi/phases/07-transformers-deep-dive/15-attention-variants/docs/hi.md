# ध्यान शक्ति परिवर्तन:滑动窗口、稀疏与差分(ध्यान वैरिएंट्स  स्लाइडिंग विंडो, स्पर, डिफरेंशियल)

>  पूर्ण ध्यान एक चक्र की तरह है, प्रत्येक शब्द सभी शब्दों को देखता है,内存 इसके लिए भुगतान करता है;; तीन प्रकार के परिवर्तन चक्र के आकार को बदलते हैं, आधे लागत प्राप्त करते हैं;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(प्रश्न)

 पूर्ण ध्यान क्रम लंबाई के प्रति स्मृति लागत के लिए $O(N^2)$, गणना लागत के लिए$O(N^2)$❖128K 上下文的Llama 3 70B प्रत्येक स्तर में 160 अरब ध्यान की मात्रा है, फिर से 80 स्तरों में गुणा करना$O(N^2)$激活内存,却不改变算术成本,每词元仍关注其他所有词元──

ध्यान मेट्रिक के स्वयं के क्षेत्र को बदलने वाले तीन प्रकार के भिन्नताः

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**प्रत्येक शब्द केवल स्थिर पड़ोसी क्षेत्र पर केंद्रित है, न कि पूर्ण पूर्व──内存与计算降为$O(N \cdot W)$, उनमें से $W$यह खिड़की है। यह जेम्मा 2/3 के लिए प्रयोग किया जाता है।
2. **稀疏/分块注意力（Sparse / block attention）。**केवल एक निश्चित रूप से चुनें`(i, j)`打分, शेष强制零权重──用于长former、BigBird、OpenAI 稀疏变压器──
3. **差分注意力（Differential attention）。**उपयोग स्वतंत्र Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词元的注意力汇聚点──Microsoft का DIFF ट्रांसफार्मर2024)──

ये विधियां साझा हो सकती हैं──2026 साल के अग्रिम मोडल का सामान्य मिश्रित उपयोगः बहुमत स्तर SWA-1024, प्रत्येक पांच स्तर है समग्र पूर्ण ध्यान, अल्प अंतर分分头清理检索──Gemma 3 के SWA और समग्र स्तर 5:1 उदाहरण है वर्तमान पाठ्यक्रम में अनुमोदित योजना──

## 概念(कन्सेप्ट)

### 滑动窗口注意力(स्लाइडिंग विंडो ध्यान (SWA))

位置 $i$$[i - W, i]$(因果 SWA) या $[i - W/2, i + W/2]$(双向) ◊窗口外词元在分数矩阵中设为 $-\infty$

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

$N = 8192$$W = 1024$时,分数矩阵期望有1024 × 8192 个非零行, घटाना 8 倍

**SWA 缩小 KV 缓存。**हर स्तर को केवल अंतिम में रखना होगा$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**纯SWA ट्रांसफार्मर 难以处理长距离检索――解决办法是交错SWA与完整注意力层――Gemma 3 用 5:1 的SWA:全局比例――Mistral 7B 使用因果SWA 堆叠,信息经重叠窗向前流动: प्रत्येक层将有效感受野扩展$W$, के माध्यम से `L`层后可关注之前 `L × W`个词元──

### 稀疏/分块注意力(Sparse / ब्लॉक ध्यान)

预先选择 `N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元,再关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$计算同时捕捉局部与长距离关系──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, सभी स्थानों पर ध्यान दें और सभी स्थानों पर ध्यान दें) के साथ दुर्लभ संपर्कों को ध्यान में रखते हुए, वास्तविकता एक ही गुणवत्ता के तहत 2 गुना तक नीचे की सामग्री को ध्यान में रखती है।
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。** 学习`(Q, K)`के कौन से ब्लॉक महत्वपूर्ण, मेंन्यूक्लियर लेयर में शून्य ब्लॉक से अधिक,兼容 FlashAttention

稀疏注意力 की कुंजी在内核工程──数学简单, केवल अनुपात矩阵 को छिपाने की आवश्यकता है; लाभ से आता है कि शून्य तत्वों को SRAM में लोड किया जाता है──FlashAttention-3 और 2026 के FlexAttention API के साथ स्वयं परिभाषित दुर्लभ मोड PyTorch की प्रथम क्षमता बन जाता है──

### 差分注意力(विभेदक ध्यान (डीआईएफएफ ट्रांसफार्मर, 2024))

सामान्य ध्यान है ध्यान汇聚点(ध्यान घटता है) समस्याःsoftmax 强制每行和为1, नहीं चाहता विशेष रूप से ध्यान देने के लिए किसी भी सामग्री के शब्दों को वजन को पहले या पहले कुछ शब्दों पर फेंक देंगे, वास्तविक सामग्री की क्षमता को आवंटित करने के लिए इस पर कब्जा करना चाहिए।

差分注意力通过计算**两张**ध्यान देने योग्य समाधान

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

उनमें से $\lambda$️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

माइक्रोसॉफ्ट 2024 साल रिपोर्ट: उलझन 510% कम, समान प्रशिक्षण लंबाई के तहत प्रभावी उपरोक्त 1.52 गुना,

### 变体比较(वारीएंट तुलना)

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

## 动手实现(यह निर्माण)

参见 `code/main.py`या इसके Rust 移植 संस्करण `code/main.rs`运行 रुस्ट 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

### 第 1 步:完整因果掩码基线(चरण 1: पूर्ण कारणात्मक मुखौटा (बेसलाइन))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第 07 课基线,下三角,对角线上权重为零──

### 第2 步:滑动窗口因果掩码(चरण 2: स्लाइडिंग विंडो कासियल मास्क)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

 केवल एक घटक `window``window >= n`时恢复完整因果注意力;`window = 1`时每词元只关注自己──

### 第3 步:局部与跨步稀疏掩码(चरण 3: स्थानीय + कदमदार छिद्रित मुखौटा)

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

密局部窗口,加上向前直到序列起点每隔 `stride`शब्द के साथ-साथ भाव भी बढ़ता जाता है।

### 第 4 步:差分注意力(चरण 4: अंतर ध्यान)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

两次注意力计算,按可学习混合系数相减――代码比较单注意力与差分注意力的汇聚点热力图,观察汇聚点消退――

### 第 5 步:KV 缓存大小(चरण 5: KV कैश आकार)

$N = 131072$时印各变体每层缓存――SWA与稀疏变体减少10100倍,差分则翻倍――自付内存成本的清晰化――

## 实际应用(इसे उपयोग करें)

2026 साल उत्पादन मोड:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

PyTorch 2.5+ का FlexAttention 接收掩码 फ़ंक्शन:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

यह स्वतः परिभाषित Triton 内核 हेतु编译为Triton 内核──常见模式速度距离FlashAttention-3 10%,掩码函数则是Python可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**ऊपर नीचे 16K से ऊपर के सभी स्तरों, या जांच गुणवत्ता महत्वपूर्ण है
- **SWA 与全局混合：**长上下文(>32K), प्रशिक्षण एवं अनुशंसाएँ
- **稀疏分块注意力：**स्वनिर्धारित内核、 स्वनिर्धारित मोड, प्रयोग में लिए जांचा、音频 आदि विशेष लोड
- **差分注意力：**ध्यान दें कि प्रदूषण से नुकसान का भार होता है, जैसे कि RAG,

## 交付成果(जहाज यह)

参见 `outputs/skill-attention-variant-picker.md` इस कौशल को लक्ष्य पर निर्भर करता है निम्न लेख लंबाई, जांच मांग एवं प्रशिक्षण/अनुशंसा गणना विवरण, नए मॉडल के लिए ध्यान चयन करने के लिए

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`验证 `window=4`SWA प्रत्येक पंक्ति में अंतिम 4 शब्दों के बाहर सभी को शून्य में रख देगा; सत्यापन`window=n`पूर्ण परिणाम पर ध्यान देने के साथ एक ही विशेषता है।
2. **中等。**                                                                                                                                                                                                                                                              `window=1024`के कारण SWA, में छोटे शेक्सपियर ऊपर प्रशिक्षण 1,000 कदम. तुलना में पूर्ण ध्यान, सत्यापन हानि घटाने कितना? शिखर मूल्य में स्मृति कम कितना?
3. **困难。**समग्र अभ्यास मॉडल में जीएमए-3 के 5:1 स्तर मिश्रण को प्राप्त करना, यानी 5 स्तर SWA ∙ 1 स्तर की समग्रता ∙ समान पैरामीटर के तहत, शुद्ध SWA और शुद्ध समग्र आधार के साथ तुलनात्मक हानि ∙ स्मृति और उत्पादन गुणवत्ता ∙
4. **困难。**实现每头具有可学习 $\lambda$                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150):滑动窗口与全局词元的典型论文──
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062):局部、全局、随机──
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)OpenAI का स्थान और पारगमन
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)1:1 SWA:全局混合──
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786): विंडो 1024 के 5:1 混合, अब एक अनुपालन मानक कार्यक्रम बन गया है
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258):डीआईएफएफ ट्रांसफार्मर 论文。
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089):DeepSeek-V3.2 का सुगम ज्ञान दुर्लभ ध्यान
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/): वास्तविक अनुप्रयोग में ढाँचा मोड के एपीआई को अनुकूलित किया जा सकता है
