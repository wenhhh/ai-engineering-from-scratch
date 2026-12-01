# 概率与分布 (概率与分布)

> 概率是人工智能表达不确定性所使用的语言.

**Type:** Learn
**Language:**字符串
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 从零实现的概率质量函数,类别分布,泊松分布,均分布和正态分布,
- 计算期望值与方差,并使用中心极限理 (Central Limit Theorem,CLT) 解释高斯分布为什么如此常见
- 使用数值稳定性技巧(减去最大的逻辑) 构建软max 和日志软max 函数
- 从逻辑值 (logits) 计算交叉损失 (cross-entropy loss),并将其与负对数似然 (log-likelihood) 联系起来

## 问题问题问题

分类器输出`[0.03, 0.91, 0.06]`△语言模型从5万个候选词中选择下一个词.

模型的每一个预测都是概率分布. 每一个损失函数都在衡量预测分布与真实分布之间的距离. 每一步的训练都在调整参数,让一个分布更接近另一个分布. 不懂概率,你就无法读懂机器学习.

## 概念:概念

### 事件、样本空间与概率 (事件,样本空间和概率)

样本空间(样本空间)$S$是所有可能结果的集合──事件(事件) 是样本空间的子集──概率把事件映射为0到1之间的数值──

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

三条公理定义了整个概率体系:
1. 任何事件$A$没有任何$P(A) \ge 0$
2. $P(S) = 1$(总是有结果发生)
3. 当 当$A$和 $B$不能同时发生时,$P(A \text{ or } B) = P(A) + P(B)$

其他所有内容都由这三条规则推导而来.

### 条件概率与独立性 (条件概率和独立性)

$P(A \mid B)$是在$B$已经发生的情况$A$发生的概率.

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

如果知道一个事件是否发生,不能提供有关另一个事件的信息,

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

多次抛币彼此独立――不放回地抽牌则不是――

### 概率质量函数与概率密度函数(概率质量函数与概率密度函数)

离散随机变量使用概率质量函数 (PMF) ⋅每个结果都有一个可以直接读取的具体概率.

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅单点处的密度不是概率――对某个区间内的密度积分,才能得到概率――

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

这一区别在机器学习中很重要. 分类输出是PMF (分类输出是PMF) 变分自编码器 (分类编码器) 变化自编码器 (分类编码器) 变化自编码器 (分类编码器) 变化自编码器 (分类编码器) 变化自编码器 (分类编码器) 变化自编码器 (分类编码器) 变化自编码器 (分类编码器,分类输出是PMF) 变量 (分类输出是PMF) 变量 (分类编码器) 变量是变量.

### 常见分布(共同分布)

**伯努利分布（Bernoulli）：**一次试验,两种结果.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**一次试验,$k$种结果.用于多类建模.

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**所有结果等可能.

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由平均值$\mu$) 和方差$\sigma^2$参数化

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**固定区间内罕见事件发生次数――用于事件发生率建模――

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 (期望值和变化)

期望值 (期望值) 是各结果的加权平均.

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (差) 变量 (差) 测量数据围绕平均值的分离程度.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

在机器学习中,预期值表现为损失函数 (在数据分布中平均损失) △差反映模型的稳定性.

### 联合分布与边缘分布 (联合分布与边缘分布)

联合分布 (联合分布)$P(X, Y)$同时描述两个随机变量.

联合 PMF示例$X$气候,$Y$: 

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (边缘分布) 通过对另一个变量求和将其消消:

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

上表每行和每列的总和是边缘分布.

### 正态分布为何无处不在 (为什么正常分布显示到处)

中心极限理:许多来自同一分布的独立随机变量的平均值,在中心化并按$\sqrt{n}$缩放后,只要原分布的方差有限,无论其形状如何,都会接近正态分布.

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

这解释了为什么:
- 测量差差差差近似从正态分布中得到了许多微小且独立的来源)
- 神经网络权重初始化使用正态分布
- 随机梯度下降(Stochastic Gradient Descent,SGD) 的梯度噪音近似服从正态分布(许多样本梯度之和)
- 在给定平均值和方差时,正态分布是最大的分布

### 对数概率 (记概率)

许多小概率相乘以快速溢出为零.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

乘法变成加法

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

规则:
- $\log(a \cdot b) = \log(a) + \log(b)$
- 总是对数概率$\le 0$由于$0 < P \le 1$)
- 数值越负,发生的可能性越小
- 交叉损失是正确类别概率的负对数

### 作为概率分布的软max(软max作为概率分布)

神经网络输出原始分分数 (logits) ⋅软max将它们转换为有效概率分布――

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

技巧:求指数之前减去最大的逻辑,以防止溢出.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

据说,在"软"中,它是"软"的.

### 采样(采样)

采样指从分布中抽取随机值. 在机器学习中:
- 随机失活 (随机选择) 随机选择要置零神经元
- 数据增强 数据增强 采样随机变化
- 语言模型从预测分布中采样下一个词元(Token)
- 扩散模型采样噪音,再逐步去噪音

从任意分布采样需要逆变换采样 (反转变采样) 、拒绝采样 (拒绝采样) ◎重参数化技巧 (重参数化技巧) ◎重参数化技巧 (用于VAE) 等技术──

```figure
gaussian-pdf
```

## 动手实现(建立它)

### 第1步:概率基础 (第1步:概率基础)

```python
import math
import random

def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def combinations(n, k):
    return factorial(n) // (factorial(k) * factorial(n - k))

def conditional_probability(p_a_and_b, p_b):
    return p_a_and_b / p_b

p_king_given_face = conditional_probability(4/52, 12/52)
print(f"P(King | Face card) = {p_king_given_face:.4f}")
```

### 第2步:从零实现PMF和PDF(步骤2:从零开始实现PMF和PDF)

```python
def bernoulli_pmf(k, p):
    return p if k == 1 else (1 - p)

def categorical_pmf(k, probs):
    return probs[k]

def poisson_pmf(k, lam):
    return (lam ** k) * math.exp(-lam) / factorial(k)

def uniform_pdf(x, a, b):
    if a <= x <= b:
        return 1.0 / (b - a)
    return 0.0

def normal_pdf(x, mu, sigma):
    coeff = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exponent = -0.5 * ((x - mu) / sigma) ** 2
    return coeff * math.exp(exponent)
```

### 第3步:期望值与方差

```python
def expected_value(values, probabilities):
    return sum(v * p for v, p in zip(values, probabilities))

def variance(values, probabilities):
    mu = expected_value(values, probabilities)
    return sum(p * (v - mu) ** 2 for v, p in zip(values, probabilities))

die_values = [1, 2, 3, 4, 5, 6]
die_probs = [1/6] * 6
mu = expected_value(die_values, die_probs)
var = variance(die_values, die_probs)
print(f"Die: E[X] = {mu:.4f}, Var(X) = {var:.4f}, SD = {var**0.5:.4f}")
```

### 第4步:从分布中采样 (步骤4:从分布中采样)

```python
def sample_bernoulli(p, n=1):
    return [1 if random.random() < p else 0 for _ in range(n)]

def sample_categorical(probs, n=1):
    cumulative = []
    total = 0
    for p in probs:
        total += p
        cumulative.append(total)
    samples = []
    for _ in range(n):
        r = random.random()
        for i, c in enumerate(cumulative):
            if r <= c:
                samples.append(i)
                break
    return samples

def sample_normal_box_muller(mu, sigma, n=1):
    samples = []
    for _ in range(n):
        u1 = random.random()
        u2 = random.random()
        z = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
        samples.append(mu + sigma * z)
    return samples
```

### 第5步:软max与对数概率 (第5步:软max和日志概率)

```python
def softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    exps = [math.exp(z) for z in shifted]
    total = sum(exps)
    return [e / total for e in exps]

def log_softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = max_logit + math.log(sum(math.exp(z) for z in shifted))
    return [z - log_sum_exp for z in logits]

def cross_entropy_loss(logits, target_index):
    log_probs = log_softmax(logits)
    return -log_probs[target_index]
```

### 第6步:演示中心极限定理(第6步:中央极限定理演示)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第7步:可视化(第7步:视觉化)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

完整实现及所有可见化见`code/probability.py`,我知道.

## 实际应用 (使用它)

使用NumPy和SciPy,上面的功能可以使用一行调用完成:

```python
import numpy as np
from scipy import stats

normal = stats.norm(loc=0, scale=1)
samples = normal.rvs(size=10000)
print(f"Mean: {np.mean(samples):.4f}, Std: {np.std(samples):.4f}")
print(f"P(X < 1.96) = {normal.cdf(1.96):.4f}")

logits = np.array([2.0, 1.0, 0.1])
from scipy.special import softmax, log_softmax
probs = softmax(logits)
log_probs = log_softmax(logits)
print(f"Softmax: {probs}")
print(f"Log-softmax: {log_probs}")
```

你已经从零开始实现了这些功能.

## 练习(练习)

1. 实现指数分布的逆变变采样――采样10,000 个值,将直方图与真实PDF比较以验证结果――

2. 为两个有偏的构建联合分布表――计算边缘分布,并检查这两个子是否独立――

3. 某个五分类输出记录`[2.0, 0.5, -1.0, 3.0, 0.1]`计算交叉损失,再使用 PyTorch 的`nn.CrossEntropyLoss`验证答案――

4. 编写函数,接收对数概率列表,返回最可能的序列,总对数概率以及等价的原始概率.

### 提示(提示)

**练习 1。**从平均分布中抽取`u`然后回来.$-\ln(1 - u) / \lambda$△检查样本平均值是否接近$1/\lambda$及各方图是否符合$\lambda e^{-\lambda x}$,我知道.

**练习 2。**填写一个6x6的表格,使每个单元都是概率和所有单元和为1,然后调用`joint_to_marginals`△使用`check_independence`只有当每个单元都等于其两个边缘概率的积分时,两个子才是相互独立的.

**练习 3。**对物流的应用`softmax`然后取出三分概率的索引.$-\ln$结果必须接近0.421,这正是`nn.CrossEntropyLoss`对相同的逻辑和目标给出的值.

**练习 4。**对于50个概率为0.01的词,总和必须为$50 \ln(0.01) \approx -230.26$总体概率为$10^{-100}$,我知道.

## 关键术语(关键条款)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 样本空间（Sample Space） | “所有可能性” | 一次试验所有可能结果组成的集合 $S$ |
| 概率质量函数（PMF） | “概率函数” | 给出每个离散结果确切概率的函数，所有概率之和为 1 |
| 概率密度函数（PDF） | “概率曲线” | 连续变量的密度函数，对区间积分才得到概率 |
| 条件概率（Conditional Probability） | “已知某事的概率” | $P(A \mid B) = P(A \text{ and } B) / P(B)$。贝叶斯思维和贝叶斯定理的基础 |
| 独立性（Independence） | “互不影响” | $P(A \text{ and } B) = P(A) \cdot P(B)$。知道一个事件并不能提供另一个事件的信息 |
| 期望值（Expected Value） | “平均值” | 所有结果按概率加权的和。损失函数就是一种期望值 |
| 方差（Variance） | “分散程度” | 与均值偏差的平方的期望。方差大意味着估计噪声大、不稳定 |
| 正态分布（Normal Distribution） | “钟形曲线” | $f(x) = (1/\sqrt{2\pi\sigma^2}) \cdot \exp(-(x-\mu)^2/(2\sigma^2))$。由于 CLT 而随处可见 |
| 中心极限定理（Central Limit Theorem） | “平均值趋于正态” | 许多独立样本在中心化并缩放后的均值，对任意具有有限方差的源分布都趋近于正态分布 |
| 联合分布（Joint Distribution） | “把两个变量放在一起” | $P(X, Y)$ 描述 $X$ 和 $Y$ 各结果组合的概率 |
| 边缘分布（Marginal Distribution） | “对另一个变量求和消去” | $P(X) = \sum_y P(X, Y)$。从联合分布恢复单个变量的分布 |
| 对数概率（Log Probability） | “概率的对数” | $\log P(x)$。将乘积转为求和，防止长序列中的数值下溢 |
| Softmax | “把得分转为概率” | $\text{softmax}(z_i) = \exp(z_i) / \sum_j \exp(z_j)$。把实数 logits 映射为有效概率分布 |
| 交叉熵（Cross-entropy） | “损失函数” | $-\sum p_{\text{true}} \cdot \log(p_{\text{predicted}})$。衡量两个分布的差异，越小越好 |
| 逻辑值（Logits） | “模型的原始输出” | softmax 之前未归一化的得分，名称来自逻辑斯谛函数 |
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是模型生成输出的方式 |

## 延伸阅读(进一步阅读)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- 平均值为什么趋向正确的可视化证明
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料,覆盖本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- 数值稳定性为什么重要,以及如何实现
