# 贝叶斯定理 (贝叶斯定理)

> 概率描述你的预期;贝叶斯定理描述你如何从新信息中学习.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 应用贝叶斯定理,从先验,似然和证据计算后验概率
- 从零构建朴素贝叶斯 (Naive Bayes)文本分类器,使用拉普拉斯平滑 (Laplace Smoothing) 和对数空间计算
- 比较最大似然估计 (最大概率估计,MLE) 与最大后验估计 (最大后验估计,MAP),解释MAP 如何应对 L2 正则化
- 使用贝塔二项(Beta-Binomial) 共先验实现序贯贝叶斯更新,用于A/B测试

## 问题问题问题

某项医学检查的准确率为99%. 你的结果是阳性. 你真正患病的概率是多少?

许多人会说99%――实际答案取决于这种疾病的罕见性――如果每1万人中有1人患病,阳性结果的应对病率仅为1%――其余99%的阳性结果都是来自健康人错误报道――

这不是脑筋急转,而是贝叶斯定理. 每个垃圾邮件过器,医学诊断系统以及量化不确定性的机器学习模型都使用这种推理:从一个信念中发出,观察证据,然后更新信念.

不理解这一点就构建机器学习系统,会导致误解模型输出,设置不恰当的值,并交付过度自信的预测.

## 概念:概念

### 从联合概率到贝叶斯定理 ((从联合概率到贝叶斯定理)

第06课已介绍,条件概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

对称地:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

两个表达式具有相同的分子:$P(A \text{ and } B)$令它们相等,再整理:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

这就是贝叶斯定理:四个量,一个等式.

### 四个组成部分 (四个部分)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证据项$P(B)$起归一化作用――可以用全概率公式将它展开:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (医学检测示例)

某种疾病影响每1万人中1人.检测准确率为99%.

```math
\begin{aligned}
P(\text{sick}) &= 0.0001 \quad \text{(prior: disease is rare)} \\
P(\text{positive} \mid \text{sick}) &= 0.99 \quad \text{(likelihood: test catches it)} \\
P(\text{positive} \mid \text{healthy}) &= 0.01 \quad \text{(false positive rate)} \\[6pt]
P(\text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) + P(\text{positive} \mid \text{healthy}) \cdot P(\text{healthy}) \\
&= 0.99 \cdot 0.0001 + 0.01 \cdot 0.9999 \\
&= 0.000099 + 0.009999 \\
&= 0.010098 \\[6pt]
P(\text{sick} \mid \text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) / P(\text{positive}) \\
&= 0.99 \cdot 0.0001 / 0.010098 \\
&= 0.0098 \\
&= 0.98\%
\end{aligned}
```

检查不到1%──前验占据主导. 当疾病罕见时,即使检查确实,阳性结果也多为假阳性──这就是医生要求检查复验的原因──

### 垃圾邮件过示例(垃圾邮件过器示例)

你收到一封包含"彩票"单词的邮件.

```math
\begin{aligned}
P(\text{spam}) &= 0.3 \quad \text{(30\% of email is spam)} \\
P(\text{"lottery"} \mid \text{spam}) &= 0.05 \quad \text{(5\% of spam emails contain "lottery")} \\
P(\text{"lottery"} \mid \text{not spam}) &= 0.001 \quad \text{(0.1\% of legitimate emails contain "lottery")} \\[6pt]
P(\text{"lottery"}) &= 0.05 \cdot 0.3 + 0.001 \cdot 0.7 \\
&= 0.015 + 0.0007 \\
&= 0.0157 \\[6pt]
P(\text{spam} \mid \text{"lottery"}) &= 0.05 \cdot 0.3 / 0.0157 \\
&= 0.955 \\
&= 95.5\%
\end{aligned}
```

一个词就将从30%推向95.5%的概率.

### 朴素贝叶斯:独立性假设

简单的贝叶斯假设给定类别后,所有特征条件独立,从而将方法扩展到多个特征:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

简单的假设是独立性假设.文本中词语的出现并不独立. "新"与"纽约"相关.

由于所有类分母都是相同的,可以忽略分母,只能比较分子:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择最高分类的选.

### 最大似然估计 (最大概率估计,MLE)

如何从训练数据中获取$P(\text{feature} \mid \text{class})$计数是可行的

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

这就是MLE:选择使观测数据最可能出现的参数值.

问题是:如果一个词从未出现在训练垃圾邮件中,MLE就会赋予它零概率.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

给每一个数量加1,确保没有概率为零.

在所有训练消息中都没有出现的词,都没有出现的词表中.`predict`没有任何证据证明这两类.

### 最后验估计 (最大后期,MAP)

问:哪些参数能最大化$P(\text{data} \mid \text{parameters})$现在,我们要去.

问:哪些参数能最大化$P(\text{parameters} \mid \text{data})$现在,我们要去.

根据贝叶斯的定理:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

对于参数本身的加入先验.如果你认为参数应该较小,就用惩罚来表达更大的数值的先验.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异

频率学派 (Frequentist) 将参数视为固定的未知量.

贝叶斯学派 (Bayesian) 用分布表示参数. 他们问:根据已观察到的情况,我对参数有什么信念?

构建机器学习系统时,两者实际的区别如下:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

大多数生产环境中的机器学习采用频率学派方法 (SGD、点估计) ⋅当你需要校准的不确定性 (医学决策、安全关键系统),或数据稀缺 (少样本学习、冷启动) 时,贝叶斯方法更能发挥优势.

### 贝叶斯思维为什么机器学习很重要

这种联系不仅仅是类型:

**先验就是正则化。**权重的高斯先验对应L2正规化,拉普拉斯先验对应L1――每当你加入正规化项目,你就在用贝叶斯的方式表达自己预期的参数值――

**后验表示不确定性。**单个预测概率不能告诉你模型对该估计有多大把握.$P(\text{spam})$在0.8到0.95之间.

**贝叶斯更新就是在线学习。**今天的后果成为明天的前果. 模型看到新数据时,会增加新的信念,而不需要从零重新训练.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (Marginal Probability) 和贝叶斯因子 (Bayees Factor) 都用贝叶斯推理在模型之间做选择,同时避免过拟合――

```figure
bayes-update
```

## 动手实现(建立它)

### 第1步:贝叶斯定理函数 (步骤1:贝叶斯定理函数)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第2步:朴素贝叶斯分类器(步骤2:天真贝叶斯分类器)

```python
import math
from collections import defaultdict

class NaiveBayes:
    def __init__(self, smoothing=1.0):
        self.smoothing = smoothing
        self.class_counts = defaultdict(int)
        self.word_counts = defaultdict(lambda: defaultdict(int))
        self.class_word_totals = defaultdict(int)
        self.vocab = set()

    def train(self, documents, labels):
        for doc, label in zip(documents, labels):
            self.class_counts[label] += 1
            words = doc.lower().split()
            for word in words:
                self.word_counts[label][word] += 1
                self.class_word_totals[label] += 1
                self.vocab.add(word)

    def predict(self, document):
        words = [word for word in document.lower().split() if word in self.vocab]
        total_docs = sum(self.class_counts.values())
        vocab_size = len(self.vocab)
        best_class = None
        best_score = float("-inf")
        for cls in self.class_counts:
            score = math.log(self.class_counts[cls] / total_docs)
            for word in words:
                count = self.word_counts[cls].get(word, 0)
                total = self.class_word_totals[cls]
                score += math.log((count + self.smoothing) / (total + self.smoothing * vocab_size))
            if score > best_score:
                best_score = score
                best_class = cls
        return best_class
```

对数概率防止下溢. 许多小概率相乘,结果会小到浮点数无法表示. 对数概率求和稳定在数值上,在数学上等价.

### 第3步:用垃圾邮件数据训练(第三步:训练垃圾邮件数据)

```python
train_docs = [
    "win free money now",
    "free lottery ticket winner",
    "claim your prize today free",
    "urgent offer free cash",
    "congratulations you won free",
    "meeting tomorrow at noon",
    "project update attached",
    "can we schedule a call",
    "quarterly report review",
    "lunch on thursday sounds good",
    "team standup notes attached",
    "please review the pull request",
]

train_labels = [
    "spam", "spam", "spam", "spam", "spam",
    "ham", "ham", "ham", "ham", "ham", "ham", "ham",
]

classifier = NaiveBayes()
classifier.train(train_docs, train_labels)

test_messages = [
    "free money waiting for you",
    "meeting rescheduled to friday",
    "you won a free prize",
    "please review the attached report",
]

for msg in test_messages:
    print(f"  '{msg}' -> {classifier.predict(msg)}")
```

### 第4步:检查学得的概率(步骤4:检查学到的概率)

```python
def show_top_words(classifier, cls, n=5):
    vocab_size = len(classifier.vocab)
    total = classifier.class_word_totals[cls]
    probs = {}
    for word in classifier.vocab:
        count = classifier.word_counts[cls].get(word, 0)
        probs[word] = (count + classifier.smoothing) / (total + classifier.smoothing * vocab_size)
    sorted_words = sorted(probs.items(), key=lambda x: x[1], reverse=True)
    for word, prob in sorted_words[:n]:
        print(f"    {word}: {prob:.4f}")

print("\nTop spam words:")
show_top_words(classifier, "spam")
print("\nTop ham words:")
show_top_words(classifier, "ham")
```

## 实际应用 (使用它)

简单的学习 提供可生产的简单的实现:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

vectorizer = CountVectorizer()
X_train = vectorizer.fit_transform(train_docs)
clf = MultinomialNB()
clf.fit(X_train, train_labels)

X_test = vectorizer.transform(test_messages)
predictions = clf.predict(X_test)
for msg, pred in zip(test_messages, predictions):
    print(f"  '{msg}' -> {pred}")
```

算法相同――计量向量表 负责分词和构建词表――多数NB 内部处理平滑和对数概率――从零编写的版本用40 行实现了相同的功能――

## 交付成果(发送它)

在这里构建的 NaiveBayes 类型展示了完整的流程:分词、带拉普拉斯平滑的概率估计,以及对数空间预测.`code/bayes.py`中的代码仅依赖Python 标准库,可端到端运行――TypeScript 移植版位于`code/bayes.ts`仅使用 Node 标准库.

### 共先验(结婚前)

当先验和后验属于同一分布族时,该先验被称为共先验――这使得贝叶斯更新在代数上非常简单:无需数值积分,就能得到闭式后验――

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

这为什么重要:没有共先验,你需要蒙特卡洛采样 (Monte Carlo Sampling) 或变分推断 (Variational Inference) 来近似后验.

贝塔分布 (Beta Distribution) 是实践中最常见的共先验.$\text{Beta}(a, b)$表示你对概率参数的信念,平均值为$a/(a+b)$,我知道.$a+b$越大,分布越集中(信心越强) 』

贝塔先验的特殊情况:
- $\text{Beta}(1, 1)$您对该参数没有偏见.
- $\text{Beta}(10, 10)$峰值位于0.5──你坚信参数接近0.5──
- $\text{Beta}(1, 10)$偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

不需要积分,不需要采样,只需要加法.

### 序贯贝叶斯更新(序列贝叶斯更新)

贝叶斯推断自然支持序贯处理――今天的后验成为明天的先验――真实系统就是这样进行增量学习,而不必重新处理所有历史数据――

具体例子:估计一枚硬币是否公平.

**第 1 天：尚无数据。**
从平均先验$\text{Beta}(1, 1)$开始――你没有偏好――
- 预测平均值:0.5
- 先验在 [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- 证据表明硬币偏向正面

**第 3 天：又观察到 5 次正面、5 次反面。**
将昨天的后果作为今天的前景.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- 正反平衡的新数据将被估计回归更接近0.5的位置.

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序并不重要.$\text{Beta}(1,1)$发出,一次性使用全部12次正面和8次反面更新,也会得到相同的$\text{Beta}(13, 9)$◎ 序列更新与批量更新在数学上等价,但序列更新不需要存储原始数据,就能在每一步做出决策.

普森采样 (Thompson Sampling) 增量推系统和流式异常检测器都使用这种模式.

### 与A/B测试的联系(连接到A/B测试)

测是贝叶斯推断的另一种表现形式.

场景:你在测试两种按颜色,版本A(蓝色) 和版本B(绿色),想知道哪种可以获得更多点击──

贝叶斯 A/B 测试:

1. **先验。**两种版本都从$\text{Beta}(1, 1)$开始,没有先验偏好.
2. **数据。**版本A:1000次展示中50次点击.版本B:1000次展示中65次点击.
3. **后验。**
   - 答: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$△平均值 = 0.051
   - $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△平均值 = 0.066
4. **决策。**计算$P(B > A)$实际转化率比A的概率高.

解析计算$P(B > A)$很难,但蒙特卡洛方法让它变得简单:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

如果$P(B > A) > 0.95$如果在0.05和0.95之间,就继续收集数据.$P(B > A) < 0.05$现在,我们已经开始了.

相对于频率学派A/B测试的优势:
- 得到直接概率陈述:B更好的概率为97%
- 没有价值的差异,也不必绕着无法拒绝原来的假设来表达
- 没有任何问题,没有任何问题.
- 首先可以纳入先验知识 (例如,先验测试显示转换率通常在38%).

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(练习)

1. **多次检测。**某个患者在两次独立检查中均呈阳性 (两次确诊率为99%,病率为万分之一) ⋅两次检查后的$P(\text{sick})$是多少?将第一次检测的后验作为第二次检测的前验.

2. **平滑的影响。**分别使用0.01、0.1、1.0 和 10.0 的平滑值运行垃圾邮件分类器.最高词概率如何变化?当平滑=0,并且某个词只出现在正常邮件中时,会发生什么?

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长)作为特征――从训练数据估计 $P(\text{short} \mid \text{spam})$和 $P(\text{short} \mid \text{ham})$它们将被纳入预测分数中.

4. **手算 MAP。**给定观测数据 ((10次抛硬币中的7次正面),使用 $\text{Beta}(2,2)$预测计算正面概率的地图估计,并与MLE估计$7/10$较量

### 提示(提示)

**练习 1。**调用`bayes`检测后的概率,再以后的概率作为先验的重调.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`必须提供相同的值,接近0.5

**练习 2。**为每一个值分别创建一个`NaiveBayes(smoothing=s)`根据相同的数据进行训练,并打印各自的`top_words`△当平滑值为0时,从未在垃圾邮件中出现的词概率为0,因此对数量未定义.

**练习 3。**统计垃圾邮件和正常邮件中,各有多少条短消息,分为各类信息总数,并分为`predict`检查每个类别下两个概率和是否为1

**练习 4。**对于$\text{Beta}(\alpha, \beta)$预测,地图 估计为$\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$代进$h = 7$,我知道.$n = 10$结果必须在 MLE 之间 (0.7) 和先验数 (0.5) 之间.

## 关键术语(关键条款)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 先验（Prior） | “我的初始猜测” | 观察证据之前的 $P(\text{hypothesis})$。在机器学习中对应正则化项。 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{evidence} \mid \text{hypothesis})$。在特定假设下，观测数据出现的可能性。 |
| 后验（Posterior） | “我更新后的信念” | $P(\text{hypothesis} \mid \text{evidence})$。先验乘以似然，再归一化。 |
| 证据（Evidence） | “归一化常数” | 所有假设下的 $P(\text{data})$。保证后验之和为 1。 |
| 朴素贝叶斯（Naive Bayes） | “那个简单的文本分类器” | 假设给定类别后特征独立的分类器。即使假设不成立，也能取得良好效果。 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加一个小计数，防止未见数据导致零概率。 |
| 最大似然估计（MLE） | “直接用频率” | 选择最大化 $P(\text{data} \mid \text{parameters})$ 的参数。没有先验，数据少时可能过拟合。 |
| 最大后验估计（MAP） | “带先验的 MLE” | 选择最大化 $P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})$ 的参数，等价于正则化 MLE。 |
| 对数概率（Log-probability） | “在对数空间中计算” | 用 $\log(P)$ 代替 $P$，避免许多小数相乘时浮点下溢。 |
| 假阳性（False Positive） | “误报” | 检测为阳性，但真实状态为阴性。它是基础概率谬误的成因。 |

## 延伸阅读(进一步阅读)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- 用医学检查示例做可视化解释
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- 朴素贝叶斯及其与判别模型的联系
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- 附Python代码的免费贝叶斯统计书籍
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- 生产实现及各个变体的适用场景
