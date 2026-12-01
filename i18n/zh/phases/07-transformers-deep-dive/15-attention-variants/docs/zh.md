# 注意力变体:滑动窗口、稀疏与差分(注意力变体 滑窗,稀疏,差异)

> 完整的注意力像一个圆,每个词元看到所有的词元,内存为此付费;;三种变体改变圆形,收回一半的成本;;

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题问题问题

完全注意序列长度的内存成本为$O(N^2)$计算成本为$O(N^2)$◎128K 上下文的Llama 3 70B 每层有160亿注意力条目,再乘以80层──闪光注意力第12课) 隐藏$O(N^2)$激活内存,却不改变算术成本,每个词元仍然关注其他所有词元.

三类变体改变注意力矩阵本身的拓:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**每个词元只关注固定邻域,而不是完整前──内存与计算降为$O(N \cdot W)$在其中$W$是窗口──用于玛 2/3、米斯特拉尔 7B 前几层、Phi-3-Long──
2. **稀疏/分块注意力（Sparse / block attention）。**只有给定`(i, j)`对于打分,余余强制零权重――用于长者、大鸟、开AI 稀疏变压器――
3. **差分注意力（Differential attention）。**用独立 Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词的注意力汇聚点──微软的DIFF变压器,2024)──

这些方法可以共存──2026年前沿模型常混合使用:多数层SWA-1024,每五层是全局完整注意力,少数差分分头清理检索──Gemma3的SWA与全局层 5:1比如是当前教科书式默认方案──

## 概念:概念

### 滑动窗口注意力(滑窗注意力 (SWA))

位置$i$查询只关注$[i - W, i]$没有任何其他方法.$[i - W/2, i + W/2]$窗户外词元在分数矩阵中设为$-\infty$,我知道.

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

当 当$N = 8192$,我知道.$W = 1024$时,分数矩阵期望有1024 × 8192个非零行,缩小8倍.

**SWA 缩小 KV 缓存。**每层只需要保留最后.$W$个词元的 K、V──对于类型 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小128倍──

**质量代价。**纯SWA变压器 难以处理长距离检索――解决方案是交错SWA与完整注意力层――Gemma 3 用 5:1 的SWA:全局比例――Mistral 7B 使用因果SWA 堆叠,信息经重叠窗向前流动:每层将有效感受野扩张$W$经过`L`层后可关注之前 `L × W`个词元――

### 稀疏/分块注意力(Sparse / 区块注意力)

预先选择`N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后$W$个词元,再关注更早的部分每隔`stride`个的词元,以$O(N \cdot \sqrt{N})$计算同时捕捉局部与长距离关系――
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`随机稀疏连接――实测相同质量下下文可达2倍――
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。**学习 `(Q, K)`它们是非常重要的,在内核层跳过零块,兼容 FlashAttention.

稀疏注意力关键在内核工程――数学简单,只需遮蔽分数矩阵;收益来自从不把零元素加载到SRAM――FlashAttention-3与2026年FlexAttention API使自定义稀疏模式成为PyTorch的第一能力――

### 差分注意力 (DIFF变压器, 2024))

问题:软max 强制每行和为 1,不想特别关注任何内容的词元将重量倒向第一或前几词元,抢占本应分配给真实内容容量――

差分注意力通过计算**两张**注意力图并相减解决它:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

其中$\lambda$是可学习标量,通常是0.50.8──A1 捕捉真实内容权重,A2 捕捉汇聚点──相减消除汇聚点,将权重重新分配给相关词──

微软2024年报告:困惑度降低510%,同样的训练长度下有效上下文长1.52倍,大海捞针检索更准确.

### 变体比较(变量比较)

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

## 动手实现(建立它)

参见`code/main.py`或其化移植版本`code/main.rs`◎运行 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson`实现因果掩码比较器,在玩具序列上并排展示完整性,SWA,局部性与跨步,差分注意力.

### 第1步:完整因果掩码基线(第一步:完整因果面具 (基线))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第七课基线,下三角,对角线上权重为零.

### 第2步:滑动窗口因果掩码(第二步:滑窗因果面具)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

只有一个参数`window`,我知道.`window >= n`时恢复完整的因果注意力;`window = 1`时每词元只关注自己.

### 第3步:局部与跨步稀疏掩码(步骤3:局部+步骤稀疏面具)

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

密局部窗口,加上向前直到序列起点每隔`stride`随着层次数量增加,感受野以对数步数量增长.

### 第4步:差分注意力 (步骤4:差分注意力)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

两次注意力计算,按可学习混合系数相减――代码比较单重注意力与差分注意力的汇聚点热力图,观察汇聚点消退――

### 第5步:KV 缓存大小(步骤5:KV缓存大小)

在$N = 131072$时印各变体每层缓存――SWA与稀疏变体减少10~100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用 (使用它)

2026年生产模式:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

接收掩码函数:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

它编译为自定义Triton内核──常见模式速度距离FlashAttention-3不超过10%,掩码函数则是Python可调用对象──

**各方案的选择时机：**

- **纯完整注意力：**上下文约16K 以内的所有层次,或检索质量至关重要时.
- **SWA 与全局混合：**长上下文(>32K),训练与推理受内存限制──2026年32K以上默认方案──
- **稀疏分块注意力：**自定义内核、自定义模式,用于检索、音频等专门负载──
- **差分注意力：**注意力汇聚点污染造成损害负载,例如长上下文 RAG、大海捞针

## 交付成果(发送它)

参见`outputs/skill-attention-variant-picker.md`△根据目标下文长度,检查需求及训练/推理计算概况,为新模型选择注意力拓──

## 练习(练习)

1. **简单。**运行`code/main.py`验证`window=4`通过SWA将每行最后4个词元外置全部零;验证`window=n`完全因果的注意力与个别的注意力相同.
2. **中等。**在第07课综合实践基础上实现`window=1024`由于SWA,在小小的Shakespeare上训练1000步.
3. **困难。**在综合实践模型中实现 Gemma-3式 5:1 层混合,即 5 层 SWA、1 层全局──在相同参数下,与纯 SWA 和纯全局基线相比损失、内存与生成质量──
4. **困难。**实现每一个具有可学习的$\lambda$测量与单个注意力基线的检查准确率相比.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150)滑动窗口与全局词元的典型论文
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062)局部,全局,随机.
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)开放AI的局部与跨步模式
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)整局混合.
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786)现在已经成为教科书式默认方案.
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258)变器 论文
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089)探V3.2 的可学习稀疏注意力
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/)实际应用中可调用掩码模式的API参考
