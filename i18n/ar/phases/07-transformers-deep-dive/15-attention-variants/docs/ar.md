# توجهات: 滑动窗口、稀疏与差分(تغيرات الاهتمام  نافذة زلقة، شفق، تفاضل)

> الاهتمام الكامل مثل حلقة واحدة، كل كلمة ترى كل كلمة، والنسبة للدفع لها.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## مشكلة (المشكلة)

الاهتمام الكامل للفصل طول الذاكرة$O(N^2)$, حساب التكلفة$O(N^2)$◊128K 上下文 ◊70B كل طبقة لديها 160 مليار مدخلات الاهتمام, مرة أخرى ضربها 80 طبقة.$O(N^2)$激活内存,却不改变算术成本,每个词元仍然关注其他所有词元──

ثلاثة فئات تغير الموجة الاهتمام نفسها:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**كل كلمة تتعلق فقط بالمجال المثبت، وليس كاملة.$O(N \cdot W)$، من بينهم$W$يستخدم في الجيم 2/3
2. **稀疏/分块注意力（Sparse / block attention）。**فقط أعطني الخيار`(i, j)`على打分, بقية الضغط零权重──用于Longformer、BigBird、OpenAI 稀疏变压器──
3. **差分注意力（Differential attention）。**استخدام مستقل Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词元的注意力汇聚点──微软的DIFF变压器──2024)──

هذه الطرق يمكن أن تتواجد معا. 2026 عامة النموذج المشترك استخدام: غالبية المستويات SWA-1024, كل خمسة مستويات هي الإنتباه الكامل للمنطقة، والقليل من الاختلافات في المجال التنظيف.

## مفهوم (المفهوم)

### 滑动窗口注意力(تفاهيم النافذة المنزلقة (SWA))

 موقع $i$استفسارات فقط$[i - W, i]$(因果 SWA) أو $[i - W/2, i + W/2]$(双向) ∼窗口外词元在分数矩阵中设为 $-\infty$.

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

عندما$N = 8192$.$W = 1024$时,分数矩阵期望有 1024 × 8192 个非零行,缩减8倍

**SWA 缩小 KV 缓存。**كل طبقة فقط تحتاج إلى الاحتفاظ الأخيرة$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**純 SWA Transformer 難以處理長距離检索──解決法是交错 SWA 与完整注意力层──Gemma 3 用 5:1 的 SWA:全局比例──Mistral 7B 使用因果 SWA 堆叠,信息经重叠窗口向前流动: 每层将有效感受野扩展$W$، عبر`L`层后可关注之前 `L × W`个词元──

### 稀疏/分块注意力(Sparse / كتلة الاهتمام)

预先选择 `N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元,再关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$计算同时捕捉局部与长距离关系──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, يُعتبر كل مكان ويتم الاعتبار به) مع كل مكان نادرة
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。** 学习`(Q, K)`أيّة مقاطع مهمة، في الطبقة النووية قفزت فوق مقاطع،兼容 FlashAttention

稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意 稀疏注意 稀疏注意 稀疏 稀疏模式 稀疏模式 稀疏 稀疏模式 稀疏 稀疏模式 稀疏 稀 稀 稀 稀 模式 稀 稀 稀 模式 稀 稀 模式 稀 稀 模式 稀 稀 模式 稀 稀 模式 稀 稀 模式 稀 稀 稀 模式 稀 稀 模式 稀 稀 结构 稀 稀 稀 结构 稀 稀 稀 稀 结构 稀 稀 稀 结构 稀 稀 稀 结构 稀 稀 结构 稀 稀 稀 稀 稀 结构 稀 稀 稀 结构 稀 稀 结构 稀 稀 稀 稀 稀 结构 稀 稀 结构 稀 稀 稀 结构 稀 稀 结构 稀 稀 稀 稀 稀 稀 结构 稀 稀   稀 稀 稀  稀 稀     分子 稀 稀 分子 分子 稀 稀 分子 分子 稀 分子 分子 稀 分子 分子 稀 稀

### 差分注意力 ((اهتمام التفاضلي (محول DIFF، 2024))

عادي الاهتمام لديه الاهتمام汇聚点 ((الاهتمام ينخفض) المشكلة:softmax 强制每行和为 1, لا أريد أن اهتم بشكل خاص بأي كلمة من المحتويات سوف يضع الوزن على الوزن على أول أو القليل من الكلمات السابقة، استغلال هذا ينبغي أن يتم توزيعه على قدرة المحتوى الحقيقي。

差分注意力 通过计算**两张**انتباهك لم يعد من الممكن حل ذلك

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

من بينهم$\lambda$هو مقدار يمكن تعلمه، عادة 0.50.8。A1 捕捉真内容权重,A2 捕捉汇聚点──相减消除汇聚点,将权重重新分配到相关词语──

تقرير مايكروسوفت 2024: انخفاض في التشويش 510٪، نفس التدريبات تحت المدة

### 变体比较(مقارنة متغيرة)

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

## 动手实现(بنيها)

参见 `code/main.py`أو Rust 移植版本`code/main.rs`‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson` تحقيق مقارنة الغطاء في الأدوات، وتعرض كاملة على تسلسل الأدوات، SWA، محلية مع التنقل، اختلاف الاهتمام.

### 第 1 步:完整因果掩码基线(خطوة 1: قناع السبب الكامل (الخط الأساسي))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第07 课基线,下三角,对角线上权重为零──

### 第2 步:滑动窗口因果掩码(خطوة 2: قناع سببية النافذة المزلقة)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

فقط عنصر واحد`window`.`window >= n`时恢复 كامل الاهتمام بالنتيجة`window = 1`时每词元只关注自己──

### 第3 步:局部与跨步稀疏掩码(خطوة 3: مقلية + خطوة قشرة القشرة)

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

`stride`تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات: تعبيرات:

### 第4 步:差分注意力(خطوة 4: الاهتمام المختلف)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

两次注意力计算,按可学习混合系数相减――代码比较单注意力与差分注意力汇聚点热力图,观察汇聚点消退――

### 第 5 步:KV 缓存大小(خطوة 5: حجم مخزن KV)

في$N = 131072$时印各变体每层缓存――SWA 与稀疏变体减少10100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用(استعمل ذلك)

2026 سنة الإنتاج:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

PyTorch 2.5+ من FlexAttention 接收掩码函数:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

يعدّل هذا المفهوم عن طريق تعريف Triton 内核──常见模式速度距 FlashAttention-3 لا يتجاوز 10٪، وظيفة掩码则是 Python 可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**على النحو التالي 16K من جميع الطبقات، أو الاختبار الجودة
- **SWA 与全局混合：**长上下文(>32K), التدريب والتقرير الحد من الاحتفاظ بالذات.
- **稀疏分块注意力：**تعريف النووي، نمط تعريف ذاتي، لاستخدام الاختبار، الصوت، وما إلى ذلك تحميل خاص.
- **差分注意力：**انتباه إلى نقاط التلوث التي تسبب حمل الضرر، على سبيل المثال

## 交付成果(شحن ذلك)

参见 `outputs/skill-attention-variant-picker.md` هذه المهارة بناء على المهداف على طولها، والاحتياجات والتربية/التفكير في المعلومات، لتحديد النموذج الجديد

## 练习(تمارين)

1. **简单。**运行 `code/main.py` التحقق`window=4`سيفعل SWA كل خط آخر 4 كلمات خارج كل شيء`window=n`مع الاهتمام الكامل لسبب كل جزء هو نفسه.
2. **中等。**في الدورة 07                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `window=1024`أثر SWA، في LittleShakespeare أعلى تدريب 1000 خطوة.
3. **困难。**في نموذج الممارسة المشتركة تحقق Gemma-3: 1 خليط خليط، أي 5 مستويات SWA ∙ 1 مستوى كاملة ∙ تحت نفس العيار، مع SWA خالص و خالص كاملة ∙ كيس لاين مقارنة الخسارة ∙ الذاكرة والإنتاج الجوهر ∙
4. **困难。**实现每头具有可学习 $\lambda$التدريب على مهمة الاختبار المركزي ([1] 条 目标信息、2,000 条干扰信息) ، قياس مقارنة مع معايير الاختبار المحدد على قاعدة التركيز

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150):滑动窗口与全局词元的典型论文──
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062):局部、全局、随机──
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509): موقع OpenAI مع نمط عبر التقدم
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118): 1: 1 SWA: 全局混合
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786): النافذة 1024 的 5:1 混合,现已成为教科书式默认方案──
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258):DIFF محول 论文。
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089): DeepSeek-V3.2 ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/): التطبيقات العملية يمكن تدوين نمط تخفيض API 参考
