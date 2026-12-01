# 注意力机制:关键突破

> 解码器不再缩摘要猜测,而是查看整个源序列.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题问题问题

第9课以实验失败案例结束:在玩具复制任务上训练的GRU编码器解码器,准确率从长度5时89%,下降到长度80时接近随机水平――原因是结构性,不是训练缺陷:编码器获得的每一点信息都必须装入一个固定的隐藏状态,解码器看不到其他内容――

巴哈达努、乔 和 孟基奥在2014年提出三行就能表达的修复:不要只给解码器最终编码器状态,而是保留每个编码器状态.`i`这个加权平均就是上下文,每个解码步骤都会改变.

核心思想仅此而已.变革器 扩大了它,自注意力 (自注意力) 将它应用于单个序列,多头注意力 (多头注意力) 并行运行它.但2014年版本已经打破瓶;理解它之后,转向变革器主要是工程变化,而不是概念跳跃.

## 概念:概念

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

在每个解码步骤中`t`其他:

1. 将前一解码器隐藏状态`s_{t-1}`用作**查询（Query）**,我知道.
2. 将其与每个编码器隐藏状态`h_1, ..., h_T`评分,每个编码器位置都得到一个标志量.
3. 对于分数做软最大,得到总和为 1 的注意力权重.`α_{t,1}, ..., α_{t,T}`,我知道.
4. 上下文向量 `c_t = Σ α_{t,i} * h_i`编码器状态的加权平均.
5. 解码器接收`c_t`和前一输出词元,生成下一个词元──

需要时,则给时时重量较高,其他位置较低;需要时不,则给时重量较高.

## 张量形状:人人都会踩的坑 (形状)

几乎每一次都会在这里出错,请慢慢阅读.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`,我知道.

- `s_{t-1}`形状是`(d_s,)`没有任何`h_i`形状是`(d_h,)`,我知道.
- `W_a`形状是`(d_attn, d_s)`没有任何`U_a`形状是`(d_attn, d_h)`,我知道.
- 两者之和的形状为`(d_attn,)`,我知道.
- `v_α`形状是`(d_attn,)`与`v_α`为了标量而缩小.**这就是 `v_α` 的作用。**它们是个很重要的,

**Luong 乘性评分（Multiplicative score）。**有三个变体:

- `dot`其他:`e_{t,i} = s_t^T * h_i`要求`d_s == d_h`编码器可以两向跳过它.
- `general`其他:`e_{t,i} = s_t^T * W * h_i`在其中`W`形状为`(d_s, d_h)`除了维度相等束.
- `concat`基本上就是Bahdanau 形式──前两种更便宜,因此很少使用──

**一个值得说明的 Bahdanau / Luong 陷阱。**百达纳乌 使用`s_{t-1}`,即生成当前词*之前*的解码器状态;Luong 使用 `s_t`混用会产生难以察觉的极难调试的错误梯度.

```figure
attention-heatmap
```

## 动手实现(建立它)

### 步骤1:加性Bahdanau 注意力(添加注意力)

```python
import numpy as np


def additive_attention(decoder_state, encoder_states, W_a, U_a, v_a):
    projected_dec = W_a @ decoder_state
    projected_enc = encoder_states @ U_a.T
    combined = np.tanh(projected_enc + projected_dec)
    scores = combined @ v_a
    weights = softmax(scores)
    context = weights @ encoder_states
    return context, weights


def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / e.sum()
```

对照表检查形状:`encoder_states`为`(T_enc, d_h)`没有任何`projected_enc`为`(T_enc, d_attn)`没有任何`projected_dec`为`(d_attn,)`参与广播.`combined`为`(T_enc, d_attn)`没有任何`scores`为`(T_enc,)`没有任何`weights`为`(T_enc,)`没有任何`context`为`(d_h,)`核对后即可交付

### 步骤2:长点积与通用形式 (点和一般)

```python
def dot_attention(decoder_state, encoder_states):
    scores = encoder_states @ decoder_state
    weights = softmax(scores)
    return weights @ encoder_states, weights


def general_attention(decoder_state, encoder_states, W):
    projected = W.T @ decoder_state
    scores = encoder_states @ projected
    weights = softmax(scores)
    return weights @ encoder_states, weights
```

每种三行代码. 这正是论文受欢迎的原因:大多数任务的准确率相同,代码却更少.

### 步骤 3:数值示例 (一个运行的数值示例)

给定三个编码器状态,大致对应猫,以及与第一个状态最相对的解码器状态,注意力分布将集中在位置0――如果解码器状态转向最后状态对齐,注意力便移到位置2,上下文向量随着变化――

```python
H = np.array([
    [1.0, 0.0, 0.2],
    [0.5, 0.5, 0.1],
    [0.1, 0.9, 0.3],
])

s_close_to_cat = np.array([0.9, 0.1, 0.2])
ctx, w = dot_attention(s_close_to_cat, H)
print("weights:", w.round(3))
```

```
weights: [0.464 0.305 0.231]
```

第一行胜出──再把解码器状态转移到第三个编码器状态,观察权重变化──就是这样,注意力是显然对齐(明确的对齐)──

### 步骤4:为什么它连接到变压器?

把上述表述转换为Q/K/V:

- **查询（Query）**解码器状态`s_{t-1}`
- **键（Key）**= 编码器状态,即评分时匹配的对象
- **值（Value）**= 编码器状态,即加权求和的对象

传统注意力中,键和值相同.自注意力将其分开:序列可对自己发出查询,K 和 V 使用不同的学习投影.多头注意力使用不同的投影并行执行.

随着学历的时间,学历的时间,学历的时间,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学历,学.

## 实际应用 (使用它)

火和光流直接提供注意力.

```python
import torch
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=128, num_heads=8, batch_first=True)
query = torch.randn(2, 5, 128)
key = torch.randn(2, 10, 128)
value = torch.randn(2, 10, 128)

output, weights = mha(query, key, value)
print(output.shape, weights.shape)
```

```
torch.Size([2, 5, 128]) torch.Size([2, 5, 10])
```

这就是变压器注意力层.查询批次有5个位置,键和值批次有10个位置,每个 128 维,使用8个头.`output`现在,我们正在寻找一个新的信息.`weights`是可视化的5x10对齐矩阵 (配矩阵)

### 传统注意力仍然是重要的场景 (当古典注意力仍然是重要的场景)

- 教学――单头、单层、基于RNN的版本能让每个概念直接可见――
- 变压器 放不下设备端序列任务.
- 阅读2014-2017年论文──不知道巴哈达努 约定就会读错──
- 机器翻译:MT) 的细粒度对齐分析.即使在变压器上,原始注意力权重也是可解释性的工具,阅读它们需要理解其含义.

### 将注意力权重当作解释的陷 (注意力重量作为解释陷)

权重看起来可以解释:它们在各个位置之和为一,可以绘图,高权重意味着看了这里──评审者很喜欢这种图片──

但其可解释性没有表面那么强. 简和华莱斯 (Jain and Wallace) 指出,在某些任务上,可以把注意力分布转换到任意其他分布,而不改变模型预测.

## 交付成果(发送它)

保存为`outputs/prompt-attention-shapes.md`其他:

```markdown
---
name: attention-shapes
description: 调试注意力（Attention）实现中的张量形状错误。
phase: 5
lesson: 10
---

给定有问题的注意力实现，找出形状不匹配，输出：

1. 哪个矩阵形状错误，给出张量名称。
2. 根据 (d_s, d_h, d_attn, T_enc, T_dec, batch_size) 推导它应有的形状。
3. 一行修复：转置、重塑或投影。
4. 捕捉回归的测试，通常断言 `output.shape == (batch, T_dec, d_h)`、`weights.shape == (batch, T_dec, T_enc)` 和 `weights.sum(dim=-1) close to 1`。

拒绝推荐依赖静默广播的修复。被广播掩盖的错误之后会以静默准确率下降出现，这是最糟糕的注意力缺陷。

若混淆 Bahdanau，要求解码器输入必须是 `s_{t-1}`（步骤前状态）；Luong 则是 `s_t`（步骤后状态）。点积注意力首次实现最常见的错误是查询与键维度不匹配，应指出它。
```

## 练习(练习)

1. **简单。**实现`softmax`掩码(掩码),使编码器填充词元的注意力权重为零,在变长序列批次上测试──
2. **中等。**为长期`general`形式加入多头注意力,将`d_h`拆为`n_heads`组,每头执行注意力后拼接.
3. **困难。**在第九课玩具复制任务上训练带巴哈达努注意力GRU编码器解码器,绘制准确率随序列长度变化的曲线,与无注意力基线相比──你应该看到随长度增加差距,证明注意力缓解瓶──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(进一步阅读)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)关于""的文章
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025)其他类型:
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)关于可解释性的限制.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html)鱼的鱼
