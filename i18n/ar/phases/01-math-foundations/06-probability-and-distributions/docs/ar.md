# 概率与分布 (احتمالية وتوزيعات)

> احتمال هو لغة استخدمتها الذكاء الاصطناعي للإعلان عن عدم اليقين

**Type:** Learn
**Language:**بايثون
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- من التحقق من التوزيع التنفيذي ‬مجموعة التوزيع ‬مجموعة التوزيع ‬مجموعة التوزيع ‬منتصف التوزيع ‬منتصف التوزيع والتنفيذ الصائب ‬مهمة الجسدية من احتمالية (PMF) ‬مهمة كثافة من احتمالية ‬مهمة من كثافة من احتمالية، PDF)
- 计算期望值与方差,并用中心极限理(Central Limit Theorem,CLT) شرح كيفية توزيع القوة
- استخدام قيمة الثابتة النظامية (التخفيضات أكبر من المناسبات) تشكيل softmax و log-softmax  وظيفة
- من منطقية القيمة (المناسبات) حساب交叉损失 (الخسارة المتقاطعة للطاقة) ،并将其与负对数似然 (المناسبات)

## مشكلة (المشكلة)

 分类器输出 `[0.03, 0.91, 0.06]` نموذج لغوي من بين 50،000 كلمة المرشحة اختيار كلمة تليها  نموذج انتشار من خلال أخذ من بين التوزيع المتعلم لتوليد الصور  هذه هي احتمالات في اللعب 

كل توقع مصنوع من النموذج هو توزيع احتمالية. كل وظيفة الخسارة تقيس التوزيع التوقعي عن التوزيع الحقيقي. كل خطوة تدريبية تم في ضبط العناصر، جعل توزيع أكثر قربا من التوزيع الآخر.

## مفهوم (المفهوم)

### 事件、样本空间与概率 (حوادث، مساحات العينات، و احتمالات)

样本空间(معدل العينات)$S$هو مجموع جميع المحتملات الناتجة. الأحداث. الأحداث. هي مجموعة من النموذج.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

三条公理 يحدد النظام الإحتمالي بأكمله:
1. لأحداث$A$،$P(A) \ge 0$
2. $P(S) = 1$(أبداً ما يحدث نتيجة)
3. عندما$A$和 $B$لا يمكن أن يحدث في نفس الوقت$P(A \text{ or } B) = P(A) + P(B)$

كل ما تبقى من المعلومات (التي تُعتبر قائمة (التي تُعتبر قائمة)

### 条件概率与独立性 (احتمالية الشروط والاستقلال)

$P(A \mid B)$هو في$B$تحت الظروف التي حدثت$A$احتمال حدوث ذلك

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

إذا علمت أن حدث واحد حدث، ولم تتمكن من تقديم معلومات عن حدث آخر، فان الحوادثتان منفصلة عن بعضها البعض:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

عدة مرات تقديم عملات مستقلة عن بعضها البعض.

### 概率质量函数与概率密度函数(الاحتمالية وظائف الجماهير مقابل وظائف الاحتمالية الكثافة)

离散随机变量使用概率质量函数(PMF) ⋅ لكل نتيجة احتمالات محددة يمكن قراءتها مباشرة

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

هذا الاختلاف مهم في تعلم الآلة.

### 常见分布(توزيعات مشتركة)

**伯努利分布（Bernoulli）：**تجربة، نتائج اثنتين.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**تجربة واحدة$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**جميع النتائج ويمكنها استخدامها في البدء

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) و الاسبوع$\sigma^2$) الحدود

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**固定区间内罕见事件发生次数──用于事件发生率建模──

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 ((قيمة المتوقعة والمتغيرات)

期望值 (القدرة المتوقعة) = متوسط الاضافه لكل النتائج

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 ((غيرات) قياس البيانات حول متوسط القيمة من درجة الانتشار.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

في التعلم الآلي، فإن التوقعات تعبر عن خسارة وظيفة (((في التوزيع البيانات متوسط الخسارة)  الاختلاف يعكس استقرار النموذج  الاختلاف الدرجي يعني تدريب ضجيج كبير 

### 联合分布与边缘分布(التوزيعات المشتركة والحاشية)

联合分布(التوزيع المشترك)$P(X, Y)$مع ذلك، وصف اثنين من التغيرات المتغيرة.

联合 PMF示例($X$= 天气،$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (توزيع هامش) من خلال متغيرات أخرى

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

مجموع كل صف وكل صف هو توزيع الحافة.

### 正态分布为何无处不在 ((لماذا توزيع طبيعي يظهر في كل مكان))

متوسط القيمة المتوسطية للعديد من المتغيرات المستقلة ذات الصلة من نفس التوزيع، في المركزية ومقرها$\sqrt{n}$بعد التكثيف، طالما أن الاختلافات المتنوعة الأصلية محدودة، بغض النظر عن شكلها، ستتجه نحو التوزيع العادي.

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

هذا يفسر لماذا:
- قياس خطأ تقارب التوزيع الصحي ((مصدرا من العديد من المصادر الصغيرة والمتميزة)
- استخدام التوزيع الصارم للثقل في شبكة العصبية
- 随机梯度下降(Stochastic Gradient Descent,SGD) من ضجيج التدرجية تقارب مع التوزيع الصارم (((
- في حالة الاختلاف بين القيمة المتوسطة والربع، توزيع الوضع الصحيح هو أكبر توزيع

### على عدد概率 (احتمالات التسجيل)

الإحتمالات الأولية ستؤدي إلى مشكلة قيمة.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

على احتمالية العدد حل هذه المشكلة: ضرب إلى ضرب.

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

规则:
- $\log(a \cdot b) = \log(a) + \log(b)$
- على احتمالية العدد دائما$\le 0$(لأنه$0 < P \le 1$)
- عدد القيمة越负، احتمال حدوث ذلك
- 交叉损失就是 عدد السلبي من احتمالات الفئة الصحيحة

### 作为概率分布的软max(Softmax كوزع احتمال)

النظام النووي الناتج الناتج الأصلي (المناسبة)

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

softmax 技巧:حذف أقصى حد من المعلومات قبل طلب المؤشر، لمنع التسرب

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

سيقوم Log-softmax بتحديد softmax مع log 合并، للحصول على استقرار العدد.

### 采样(تعقب)

采样指从分布中抽取随机值──在机器学习中:
- 随机失活(Dropout) 随机选择 需要置零 神经元
- اعداد و شمار زيادة قوة بيانات زيادة بيانات)
- 语言模型从预测分布中采样下一个词元(Token)
-  انتشار النموذج 采样噪音,再逐步去噪音

من أي توزيع采样需要逆变换采样(تحويل العكس العكسية العينات)、رفض采样(رفض العينات) أو重参数化技巧(حيلة إعادة تغيير المعايير، تستخدم في إيه اي) 等技术。

```figure
gaussian-pdf
```

## 动手实现(بنيها)

### 第 1 步:概率基础(خطوة 1: أساسيات الاحتمال)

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

### 第2 步: من صفر تحقيق PMF 和 PDF(خطوة 2: PMF و PDF من الصفر)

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

### 第3 步: 期望值与方差 ((خطوة 3: القيمة المتوقعة والانقسام)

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

### 第4 步: من التوزيعات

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

### 第 5 步:Softmax vs对数概率 ((خطوة 5: Softmax و احتمالات السجل)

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

### 第 6 步:演示中心极限定理(الخطوة 6: عرض نظرية الحد المركزي)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第7 步:可视化(خطوة 7: التصور)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

التنفيذ الكامل وكل الملاحظات`code/probability.py`.

## 实际应用(استعمل ذلك)

باستخدام NumPy و SciPy، يمكن استخدام وظيفة أعلاه على طول الطريق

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

لقد قمت بتحقيق هذه الوظائف منذ الصفر. الآن تعرف ما هي المكتبات المستخدمة.

## 练习(تمارين)

1. 实现指数分布的逆变变采样──采样 10,000 个值,将直方图与真实 PDF比较以验证结果──

2. لإنشاء نظام توزيع مشترك للجزر الحدودية، ومراجعة ما إذا كان هذان الجانبين مستقلين.

3. 某 5 分类器输出记录 `[2.0, 0.5, -1.0, 3.0, 0.1]`, صحيح تصنيف مؤشر 3 ∙ حساب交叉损失,再使用 PyTorch 的 `nn.CrossEntropyLoss`验证答案:

4.  كتابة وظيفة، استلام قائمة احتمالات العدد، العودة إلى أكثر الترتيبات ممكنة  احتمالات العدد الإجمالي و احتمالات الأصل للمساوة  استخدام يحتوي على 50 كلمة ومعدل احتمالات كل كلمة 0.01 من العبارات 

### 提示(معلومات)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `u`ثم أعود$-\ln(1 - u) / \lambda$◊ تحقق ما إذا كان متوسط النموذج قريب $1/\lambda$وذلك على وجه الخصوص$\lambda e^{-\lambda x}$.

**练习 2。**إملأ شكل 6×6، حتى كل واحد يكون احتمالية وكل واحد واحد واحد و 1 ثم دعوة`joint_to_marginals`استخدام`check_independence`: فقط عندما تكون كل وحدة متساوية لعدد احتمالات الحدود ، تكون الاختلافات مستقلة عن بعضها البعض.

**练习 3。**للتطبيقات`softmax`، ثم أخذ المؤشر 3                                 $-\ln$يجب أن يكون النتيجة قريبة من 0.421, هذا صحيح`nn.CrossEntropyLoss`للنقاط نفسها و قيمة المستهدف المقدمة

**练习 4。**لنضيف احتمالات العدد، لا تضيف احتمالات الأصل إلى ضربات.$50 \ln(0.01) \approx -230.26$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $10^{-100}$.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- متوسط القيمة تتجه نحو إثبات الوضع الصحيح
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料,覆盖本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- لماذا هو مهم للاستقرار في القيمة والكيفية تحقيقه
