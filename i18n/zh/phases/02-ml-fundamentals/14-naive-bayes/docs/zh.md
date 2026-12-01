# 朴素贝叶斯 (简介: 朴素贝叶斯)

> 简单的假设是错误的,但方法仍然有效.

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 从零实现带拉普拉斯平滑 (从零实现带拉普拉斯平滑) 的多项式简单贝叶斯 (从零实现带拉普拉斯平滑) 的多项式简单贝叶斯 (从零实现带拉普拉斯平滑) 的多项式简单贝叶斯 (从多项式简单贝叶斯),用于文本分类
- 解释简单的独立假设为什么在数学上不成立,但可以在实践中产生正确的类排序
- 比较多项式 (多项式) 伯努利 (伯努利) 和高斯 (高斯) 高斯 (Gaussian) 朴素贝叶斯变体,为给定特征类型选择适合变体
- 在高维稀疏数据上比较简单的贝叶斯与逻辑归归 (Logistic Regression),解释其中的偏差方差权衡

## 问题问题问题

你需要将邮件分为垃圾邮件和正常邮件,将客户评论分为正面和负面,将支持单单分为不同类别.

大多数分类器在这里会遇到困难. 逻辑归归还需要足够的样本才能可靠估计数千个权重.

简单的贝叶斯可以处理. 它做出了一个数学错误的假设:给定的类别后,各个特征彼此独立,但仍然可以在文本分类中胜过更聪明的模型,特别是在训练集比小时. 它只需要通过数据一次即可完成训练,可以扩展到数百万个特征,还能输出概率估计,尽管独立假设经常使概率校准较差.

了解错误假设为什么能带来好预测,将让你学习机器学习的一个基本原则:最佳模型不是最正确的模型,而是对你的数据有最佳偏差差权衡的模型.

## 核心概念 (概念)

### 贝叶斯定理速览 ((贝叶斯定理,快速评论)

贝叶斯定理将条件概率反转:

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

我们需要`P(class | features)`文档属于某类概率.
- `P(features | class)`在该类文档中看到这些词的似然 (可能)
- `P(class)`类别的先验概率 (前),例如总体上垃圾邮件有多常见
- `P(features)`证据) 证据) 对所有类别都是相同的,因此可以忽略比较

`P(class | features)`最好的类别是胜利.

### 朴素独立性假设 (简单独立假设)

精确计算`P(features | class)`需要估计所有共同出现的特征的联合概率.$2^{10{,}000}$种可能组合的分布,这是不可能的.

朴素假设是:给定类别后,每个特征都条件独立 (有条件独立)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

你不再估计一个不可处理的联合分布,而是估计.$n$个简单的单特征分布,每个只需要计数.

这种假设显然不对. 在任何文档中,机器和学习都不是独立的.但分类器不需要正确的概率估计,而是需要正确的排序:哪个类的概率最高.

### 为什么仍然有效?

有三个原因:

1. **排序比校准更重要。**类只需要排名第一的类别正确. 即便真实概率为0.7.$P(\text{spam}) = 0.99999$我们不需要正确的概率,只需要正确的胜利者.

2. **高偏差、低方差。**独立性假设是一个强大的先验,对模型施加强化约束,防止过拟合.

3. **特征冗余会抵消。**相关特征提供冗余证据,分类器会重复计数,但对正确类别也会重复计数. 如果机器和学习总是出现,两者都为技术 (科技)类提供证据.

预测只是矩阵乘法,几秒钟就能完成在百万篇文档上训练. 这样的速度让你比慢模型时代更快,能尝试更多的特征集,运行更多的实验.

### 逐步推导数学过程 (数学的步骤)

假设有两个类别:垃圾邮件垃圾邮件和正常邮件不垃圾邮件.

训练数据:
- 垃圾邮件提及免费80次,钱60次,会议10次,共150个词
- 正常邮件提及免费5次、钱10次、会议100次,共 115个词
- 垃圾邮件的40%是正常邮件,60%是垃圾邮件.

采用拉普拉斯平滑$\alpha=1$):

```math
\begin{aligned}
P(\text{free} \mid \text{spam}) &= (80 + 1) / (150 + 3) = 81/153 = 0.529 \\
P(\text{money} \mid \text{spam}) &= (60 + 1) / (150 + 3) = 61/153 = 0.399 \\
P(\text{meeting} \mid \text{spam}) &= (10 + 1) / (150 + 3) = 11/153 = 0.072 \\[6pt]
P(\text{free} \mid \text{not-spam}) &= (5 + 1) / (115 + 3) = 6/118 = 0.051 \\
P(\text{money} \mid \text{not-spam}) &= (10 + 1) / (115 + 3) = 11/118 = 0.093 \\
P(\text{meeting} \mid \text{not-spam}) &= (100 + 1) / (115 + 3) = 101/118 = 0.856
\end{aligned}
```

新邮件包含免费2次钱1次会议0次

```math
\begin{aligned}
\log P(\text{spam} \mid \text{email}) &= \log(0.4) + 2 \log(0.529) + 1 \log(0.399) + 0 \log(0.072) \\
&= -0.916 + 2(-0.637) + (-0.919) + 0 \\
&= -3.109 \\[6pt]
\log P(\text{not-spam} \mid \text{email}) &= \log(0.6) + 2 \log(0.051) + 1 \log(0.093) + 0 \log(0.856) \\
&= -0.511 + 2(-2.976) + (-2.375) + 0 \\
&= -8.838
\end{aligned}
```

垃圾邮件出现了两次,这是支持垃圾邮件的强烈证据.$0 \cdot \log P$在多项式朴素贝叶斯中,未出现的词没有影响;显然建模词语缺席是伯努利朴素贝叶斯.

### 三种变体 (三种变体)

简单的贝叶斯有三个形式,各自对`P(feature | class)`建筑方式不同.

#### 多项式朴素贝叶斯 (多项式天真贝叶斯)

计算每个特征的模特,最适合于词频或TF-IDF值的特征文本数据.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`拉普拉斯平滑参数,下文会解释.

#### 高斯朴素贝叶斯 (Gaussian Naive Bayes)

为了正确分布,最适合连续特征.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

每个类别的特征都有其平均值和方差.

#### 伯努利朴素贝叶斯 (伯努利天真贝叶斯)

设置每个特征为二元值,表示出现或缺席,最适合短文本或二元特征向量.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

不像多项变体,伯努利变体明确考虑一个词未出现的带来的惩罚. 如果free通常出现在垃圾邮件中,但没有出现在这封邮件中,伯努利模型将其视为反对垃圾邮件的证据.

### 各变体的适用时机 (每种变体使用时间)

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### 拉普拉斯平滑 (平滑)

如果一个词在测试数据中出现,但从来没有出现在某种类别的训练数据中,

没有平滑时,`P(word | class) = 0/N = 0`乘积中一个零就会让`P(class | features) = 0`无论其他证据有多强. 一个未见字都会破坏整个预测,即使有大量证据支持这一类.

拉普拉斯平滑每个特征计数增加一个小计数`alpha`通常为1:

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时,每一个词至少有一个很小的概率――测试邮件中出现分化 () 让困惑)不再让垃圾邮件概率归零――平滑具有贝叶斯解释:它等于给词分布施加均在单一的直径前验 () 

更大的阿尔法表示更强平滑,分布更均;更小的阿尔法表示模型更信任数据──阿尔法是需要调节的超参数──

影响:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### 对数空间计算 (Log-Space计算)

乘以100个小于1的概率相乘,会造成浮点下溢 (浮点下溢) 浮点乘以零.

解决方案是对数空间工作,将概率相乘以对数相加:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

这样预测就变成了点积:

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

矩阵乘法正是简单的贝叶斯预测如此快速的原因:它与单层线性模型执行相同的操作.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs 物流回归)

两者都是用于文本的线性分类器,区别在于构建对象.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则:从简单的贝叶斯开始. 如果数据足够且NB 性能进入平台期,就用逻辑回归.

### 分类流水线(分类管道)

```mermaid
flowchart LR
    A[原始文本] --> B[分词]
    B --> C[构建词表]
    C --> D[统计词频]
    D --> E[应用平滑]
    E --> F[计算对数概率]
    F --> G[预测：给定词语后取类别概率最大值]

    style A fill:#f9f,stroke:#333
    style G fill:#9f9,stroke:#333
```

实际上,我们在数空间计算中避免浮点下溢.

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(建立它)

`code/naive_bayes.py`中的代码从零实现多数NB 和高斯式NB。

### 多项式朴素贝叶斯 (多项式BNB)

从零实现的步骤:

1. **fit(X, y)**对于每个类统计的特征频率,加入拉普拉斯平滑,计算对数概率,保存类先验,即类频率的对数.

2. **predict_log_proba(X)**对于每样本,为所有类别计算$\log P(\text{class})$增加各种$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**返回数概率最高的类别

```python
class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        classes = np.unique(y)
        n_classes = len(classes)
        n_features = X.shape[1]

        self.classes_ = classes
        self.class_log_prior_ = np.zeros(n_classes)
        self.feature_log_prob_ = np.zeros((n_classes, n_features))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.class_log_prior_[i] = np.log(X_c.shape[0] / X.shape[0])
            counts = X_c.sum(axis=0) + self.alpha
            self.feature_log_prob_[i] = np.log(counts / counts.sum())

        return self
```

关键认识是:拟合完成后,预测只是矩阵乘法加偏置.

### 高斯朴素贝叶斯 (GaussianNB)

对于连续特征,估计每个类别的平均值和每个特征的方差:

```python
class GaussianNB:
    def __init__(self):
        pass

    def fit(self, X, y):
        classes = np.unique(y)
        self.classes_ = classes
        self.means_ = np.zeros((len(classes), X.shape[1]))
        self.vars_ = np.zeros((len(classes), X.shape[1]))
        self.priors_ = np.zeros(len(classes))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.means_[i] = X_c.mean(axis=0)
            self.vars_[i] = X_c.var(axis=0) + 1e-9
            self.priors_[i] = X_c.shape[0] / X.shape[0]

        return self
```

预测使用各特征的高斯概率密度函数 (Gaussian PDF),再跨特征相乘,在对数空间中则相加.

### 演示:文本分类(演示:文本分类)

代码生成模拟两类文章的合成词袋数据:科技文章与体育文章──每类都有不同的词频分布,多数NB 使用词计数分类──

合成数据的构造如下:创建200个词,即特征列列.第039个词在科技文章中高频、体育文章中低频;第80119个词在体育文章中高频、科技文章中低频;第4079个词在两类中均为中等频率.

### 演示:连续特征(演示:连续特征)

代码生成类似于Iris的数据,包含3类,4个特征和高斯.GaussianNB使用每类的平均值和方差分类.每个类具有不同的中心.

代码还演示:
- **平滑比较：**使用不同阿尔法训练多项NB,显示平滑强度对准确率的影响.
- **训练规模实验：**训练数据从20个增加到1600个样本时,NB准确率如何提高.
- **混淆矩阵（Confusion Matrix）：**通过各类精确率,召回率和F1分别显示NB在哪里犯错.

### 预测速度(预测速度)

简单的预测是矩阵乘法.$n$个样本,$d$个特征和$k$个类别:
- 复数NB:一次矩阵乘法 $(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- 盖斯:$n \cdot k$下一篇: 编辑:$d$个特征 = $O(n \cdot d \cdot k)$

两者对每一个维度都是线性复杂性. 相比之下,KNN需要计算到所有训练点的距离,使用RBF核的SVM需要对所有支持向量计算核函数.NB 在预测时快速计算几个数量级.

## 实际应用 (使用它)

通过使用Skularn,两种变体可以在一行创建:

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

使用商店学习 进行文本分类:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("vectorizer", CountVectorizer()),
    ("classifier", MultinomialNB(alpha=1.0)),
])

text_clf.fit(train_texts, train_labels)
accuracy = text_clf.score(test_texts, test_labels)
```

`naive_bayes.py`中代码在相同数据上与零实现进行比较,以验证其正确性.

### 们的故事,

原始词计给每一个词的每次出现赋予相同权重.但is等常见词在每个类别中都频繁出现,不携带信息.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF 值非负,因此适用于多项NB──TF-IDF +多项NB 是文本分类最强基线之一,在训练样本少于10,000的数据集上常常击败更复杂的模型──

### 用于短文本的伯努利朴素贝叶斯 (BernoulliNB为短文本)

对于推文、短信和聊天消息等短文本,BernoulliNB可能优于多音符NB.短文本中的词数量很低,多音符NB依赖于频率信息,因此噪音较大.

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

计量量仪的`binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行,但看到的是并非为其设计的计数数据──

### 校准朴素贝叶斯概率(准NB概率)

标记的概率校准较差.$P(\text{spam}) = 0.95$如果需要可靠的概率估计,例如设置值或与其他模型组合,可以使用Skularn的校准分类CV:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

通过交叉验证,它在NB的原始分数上拟合逻辑回归,得到的概率更接近真实类别频率.

### 常见陷(常见的古塔斯)

1. **负特征值。**多数字符NB 要求特征非负.如果存在负值,例如在某些设置下TF-IDF或标准化特征,应改用高斯NB,或平移特征使其为正.

2. **零方差特征。**斯的NB 必须除出差距.如果某种特征在某种类中差距为零,即所有值相同,概率计算就会失效.

3. **类别不平衡。**如果99%的邮件都是正常的邮件,先验$P(\text{not-spam}) = 0.99$会强到压倒似然证据――可以手动设置类别先验,或使用 sklearn 的类_先验参数――

4. **特征缩放。**多数号NB 基于计数,不需要缩小;高斯人NB 估计逐特征统计量,也不需要缩小.

## 交付成果(发送它)

本课产出:
- `outputs/skill-naive-bayes-chooser.md`选择合适 NB 变体的决策技能
- `code/naive_bayes.py`实现多项NB与高斯NB的零,并与 sklearn比较

### 朴素贝叶斯何时失效 (当天真的贝叶斯失败)

当独立假设导致排列错误时,NB就会失效.

1. **强特征交互。**如果类别取决于两个特征的组合,而不是任何单一特征,例如异或XOR模式,NB就会完全错过了.

2. **高度相关且证据相反的特征。**如果特征A表示垃圾邮件,特征B表示正常邮件,但A与B完全相关,现实中总是一致,NB就会在没有冲突的地方看到冲突证据.

3. **非常大的训练集。**只有数据足够,逻辑归归等判断模型可以学习到真实的决策边界,胜过NB.

实际上,这些失效模式在文本分类中很少见.文本特征多,单个特征弱,独立假设造成的差异往往相互抵消.

## 练习(练习)

1. **平滑实验。**在文本数据中使用alpha为0.01、0.1、1.0、10.0 和 100.0 训练多项NB──绘制准确率随着alpha 变化的曲线,性能在哪里达到峰值?为什么很大的alpha 有害?

2. **特征独立性检验。**选择一个真实文本数据集,挑选两个明显相关的词,例如机器和学习──计算$P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$与$P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$独立假设有多大错误?是否影响分类准确率?

3. **伯努利实现。**扩展代码,加入伯诺利NB类.将词袋转换为二元形式,表示出现或缺席,在文本数据上与多式NB比较准确率.

4. **NB 与逻辑回归。**在文本数据上训练两者,从100个训练样本逐步增加到10,000.

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练多项NB,使用精确率和召回率评估,而不仅仅是准确率――为什么?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 朴素贝叶斯（Naive Bayes） | “简单概率分类器” | 在给定类别后特征条件独立的假设下，应用贝叶斯定理的分类器 |
| 条件独立（Conditional Independence） | “特征互不影响” | $P(A, B \mid C) = P(A \mid C) \cdot P(B \mid C)$：已知 $C$ 后，知道 $B$ 不会提供关于 $A$ 的新信息 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加小计数，防止零概率主导预测 |
| 先验（Prior） | “看到数据前的信念” | $P(\text{class})$：观测任何特征之前各类别的概率 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{features} \mid \text{class})$：已知类别时观测到这些特征的概率 |
| 后验（Posterior） | “看到数据后的信念” | $P(\text{class} \mid \text{features})$：观测特征后更新的类别概率 |
| 生成模型（Generative Model） | “建模数据如何生成” | 学习 $P(X \mid Y)$ 和 $P(Y)$，再用贝叶斯定理得到 $P(Y \mid X)$ 的模型 |
| 判别模型（Discriminative Model） | “建模决策边界” | 直接学习 $P(Y \mid X)$，不建模 $X$ 如何生成的模型 |
| 对数概率（Log Probability） | “避免下溢” | 使用 $\log P$ 而非 $P$，防止许多小数乘积在浮点表示中变为零 |

## 延伸阅读(进一步阅读)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html)类型:三种变体及数学细节
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf)许多项式与伯努利文本模型的经典比较
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf)针对文本的NB 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf)证明:NB 在较少的数据下,比逻辑回归收更快
