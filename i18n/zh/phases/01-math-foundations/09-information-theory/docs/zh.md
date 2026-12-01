# 信息论(信息理论)

> 信息论 根据此衡量意外程度,损失函数.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 从零计算 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 ()  () 交叉 () 交叉 () 交叉 () 交叉 () 交叉 () 交叉 () 交叉 () 交叉 () 交叉) 交叉 () 交叉 () 交叉) 交叉 () 交叉) 交叉 () 交叉) 交叉 () 交叉)
- 推导为什么最小化交叉 损失等于最大化对数似的价格
- 计算特征与目标之间的互信息 (互通信息),根据特征的重要性排列
- 将困惑度(困惑) 解释为语言模型选择时面对的有效词表大小

## 问题问题问题

你训练每一个类型的模型,都会调用.`CrossEntropyLoss()`在语言模型论文中会看到困惑度,在变分自编码器变化自编码器变化自编码器,VAE) 蒸和基于人类反的强化学习 强化学习 强化学习 强化学习从人类反,RLHF) 中会读到 KL 散度.

信息论提供了讨论不确定性,压缩和预测的语言. 克劳德·尚农于1948年创立了信息论,目的是解决通信问题. 事实表明,训练神经网络也是通信问题:模型试图通过学习重构权有噪音,传递正确标签.

这一课从零构建每个公式,让你了解它们的来源以及为什么有效.

## 概念:概念

### 信息量:意外程度 信息内容 (惊喜))

随着可能发生的事情, 携带更多信息.

概率为$p$的事件,其信息量 (信息内容) 为:

```math
I(x) = -\log(p(x))
```

基本对数得到比特,自然对数得到奈特,自然对数得到奈特.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

绝对事件的信息量是零的,因为你已经知道它们会发生.

### :平均意外程度

是分布所有可能结果的意外程度的期望.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

公平硬币的达到二元变量的最大值:1 比特──有偏硬币(99% 为正面) 的很低:0.08 比特──你基本知道结果,因此每次抛几乎没有提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

衡量分布中不可消除的不确定性――压缩不能突破下限――

### 交叉:你每天使用的损失函数(跨- (你每天使用的损失函数))

交叉衡量使用分布$Q$编码实际来自己布$P$事件发生时,平均有很多意外.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$是真实分布的标签),$Q$是模型的预测.$Q$与$P$完全一致,交叉就等于──任何不匹配都会使它增长──

在分类中,$P$是独热向量(一热向量,真实类别概率为 1,其余为 0) ⋅因此交叉简化为:

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

这就是分类交叉损失的完整公式:最大化正确类别的预测概率.

### 散度:分布之间的距离

散度衡量使用$Q$代替$P$时增加了多少意外程度.

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL散度──训练期间真实分布的恒定,因此最小化交叉等于最小化 KL散度──你在推动模型分布接近真实分布──

散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$,它不是真正的距离量.

### 互信息(互通信息)

互信息衡量知道一个变量后,能获得更多关于另一个变量的信息.

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

如果$X$与$Y$独立,互信息为零,知道一个变量不能提供另一个变量的信息.如果两者完全相连,互信息等于任意一个变量.

标志选择中,特征与目标的互通信息高,说明特征有用;互通信息低,则说明它是噪音.

### 条件(条件性透)

$H(Y \mid X)$衡量观察$X$后,$Y$其他很多不确定性.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- 如果$X$完全决定$Y$则$H(Y \mid X) = 0$知道$X$已经消除了.$Y$完全不确定性:$X$摄氏度$Y$华氏温度.
- 如果$X$没有任何关于的信息.$Y$的信息,则$H(Y \mid X) = H(Y)$知道$X$完全不会减少不确定性:$X$抛硬币的结果,$Y$天气.

条件始终非负,且不超过$H(Y)$其他:

```math
0 \le H(Y \mid X) \le H(Y)
```

在机器学习中,决策树会使用条件──每次分化时,算法选择使$H(Y \mid X)$最小的特征$X$消除标签$Y$最多不确定性特征

### 联合(联合透)

$H(X,Y)$是 $X$与$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

当 当$X$与$Y$独立时等号成立. 如果它们分享信息,联合就比各自的信息小.

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

关系如下:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### 深入理解互信息 (深入潜水)

互信息$I(X;Y)$量化知道一个变量之后,另一个变量的不确定性减少了多少.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

性质:
- 总是有$I(X;Y) \ge 0$观察不会让你失去信息.
- 当且且$X$与$Y$独立时,$I(X;Y) = 0$,我知道.
- $I(X;Y) = I(Y;X)$△它具有对称性,与 KL 散度不同.
- $I(X;X) = H(X)$△变量与自己共享全部信息.

**用互信息做特征选择。**在机器学习中,你需要能够提供目标信息的特征.互通信息提供了基于理论的特征排序方法:

1. 对于每一个特征$X_i$计算$I(X_i; Y)$在其中$Y$是目标变量.
2. 按互信息 (MI) 分分对特征排序
3. 保留前$k$个特征.

这适用于特征与目标之间的任意关系:线性"",非线性"",单调或非单调"",皮尔逊相关系数只能捕捉到线性关系"",互信息可以捕捉到任意统计依赖,但在有限的数据下,其估计需要足够的样本量和合理的分盒.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(标签滑滑和跨)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(标签滑滑) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

当 当$\epsilon = 0.1$且有4个类别:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025,0.025,0.925,0.025]

从信息论角度来看,标签平滑增加了目标分布的──硬单热目标的为0,没有不确定性──软目标的为正──

这样做的好处:
- 防止模型将 logits 推到极端值 ((在交叉下,要完全匹配独热目标,需要无限大的 logits)
- 起正则化作用:模型无法达到100%的信心
- 改善校准:预测概率更能反映真实不确定性
- 减少训练与推行为之间的差异

使用标签平滑后交叉损失变化为:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

第二, 偏离均分布预测,直接对信心进行正规化.

### 交叉为何是标准分类损失 (为什么跨界是分类损失)

三个视角,结论相同.

**信息论视角。**交叉 用模型分布来衡量实际分布时浪费了多少比特――最小化它,使模型成为现实最有效的编码器――

**最大似然视角。**对于真实类别为$y_i$的$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

最后一行就是交叉损失.最小化交叉 =最大化模型下训练数据的似然.

**梯度视角。**交叉对逻辑的梯度就是 (预测 - 确实),简洁、稳定、计算快――因此它与软max 非常合适――

### 比特与奈特(比特与纳茨)

唯一的区别是对数的底部.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

子$1/\ln(2)$位 = 1,4427位──PyTorch 和 TensorFlow 默认使用自然对数 (奈特) ⋅

### 困惑度(困惑)

困惑度是交叉的指数,表示模型无法确定选择时,相当于面对多少等可能的选择.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为50个语言模型,平均而言,相当于必须从50个可能的下一个词元中均选择──越低越好──

在训练数据充分覆盖的领域中,现代模型可以达到个位数.

```figure
entropy-kl
```

## 动手实现(建立它)

### 第1步:信息量与(第一步:信息内容和化)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第2步:交叉与 KL散度(第二步:跨和 KL分歧)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### 第3步:将交叉用作分类损失(第三步:交叉化作为分类损失)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### 第4步:交叉等于负对数似然 (步骤4:交叉等于负数概率)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第5步:互信息(第5步:互通信息)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用 (使用它)

用NumPy实现相同的概念,这也是实践中的用法:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

你从零开始实现了`torch.nn.CrossEntropyLoss()`内部计算――现在你知道训练中损失为什么下降了:以浪费信息的特数量测量,模型的预测分布正在接近真实的分布――

## 练习(练习)

1. 假设英语字母均分布 ((26个字母),计算其,再使用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出记录 [5.0, 2.0, 0.5]──手算交叉损失,再用你的`cross_entropy_loss`函数验证――什么逻辑会得到零损失?

3. 展示 KL 散度不对称――选择两个分布$P$和 $Q$计算$D_{KL}(P \Vert Q)$与$D_{KL}(Q \Vert P)$解释为什么它们不同.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(提示)

**练习 1。**使用26个相等的概率调用`entropy`结果必须为$\log_2 26 \approx 4.70$比特──真字母频率不均,因此使用它们计算的必须更低──

**练习 2。**对 logits 计算`softmax`然后取一个概率的索引.$-\ln$并与`cross_entropy_loss(1, logits)`较量;两者都必须接近3.06――只有当类1的逻辑远大于其他两个类时,损失才会接近0――

**练习 3。**使用两个不同的形状小分布,例如$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$按两种顺序分别调用`kl_divergence`,这两个值一定是不同的,因为每个方向都在对数值加权的不同分布.

**练习 4。**对于每对计算`cross_entropy_loss(true_token_index, predicted_logits)`求平均值,再传给`perplexity`用$V$个词元上的平均分数 检查:困惑度必须等于$V$,我知道.

## 关键术语(关键条款)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(进一步阅读)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- 原始论文,至今仍值得阅读
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)- 与 KL 散度的显现性解释
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- 框架如何实现你刚刚构建的功能
