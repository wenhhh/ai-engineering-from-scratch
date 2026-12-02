# 概率与分布 (احتمال و توزیع)

> احتمالات زبان استفاده شده توسط هوش مصنوعی است.

**Type:** Learn
**Language:**پیتون
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- از صفر تحقق توزیع بی نظیر٬ طبقه بندی توزیع٬ توزیع بی نظیر٬ توزیع متوسط و توزیع حالت درست عملکرد احتمال و کیفیت ((PMF) و عملکرد چگالی احتمال ((PDF))
- 计算期望值与方差,并用中心极限理(Central Limit Theorem,CLT) توضیح دادن
- استفاده از عدد ارزش ثبات تکنیک های ((کم کردن بیشترین منطق) ساخت نرم حداکثر و لاگ نرم حداکثر  تابع
- از منطق ارزش (logits) محاسبه交叉损失 (Cross-entropy Loss) ،并将其与负对数似然 (Negative Log-probability) 联系起来

## 问题(مشکل)

 分类器输出 `[0.03, 0.91, 0.06]`◊ مدل زبان از بین ۵۰ هزار کلمه انتخاب کنید. ◊ مدل گسترش از طریق نمونه های توزیع آموخته شده برای تولید تصاویر.

هر پیش بینی که مدل انجام می دهد توزیع احتمال است. هر عملکرد از دست دادن در اندازه گیری فاصله بین توزیع پیش بینی و توزیع واقعی است. هر مرحله از تمرین در تنظیم دگرگوها است. اجازه دهید یک توزیع به یک توزیع نزدیکتر شود.

## مفهوم

### 事件、样本空间与概率 (حوادث، فضاهای نمونه و احتمال)

样本空间(مناظر فضای)$S$این مجموعه تمام نتایج ممکن است. رویداد (Event) یک زیر مجموعه از فضای نمونه است. احتمال نمایش رویداد به عنوان مقدار بین 0 تا 1 است.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

三条公理 تعریف کل سیستم概率:
1. برای هر اتفاق$A$،$P(A) \ge 0$
2. $P(S) = 1$(همیشه نتیجه ای داره)
3. وقتی$A$و$B$نمیتونه همزمان اتفاق بیفتد$P(A \text{ or } B) = P(A) + P(B)$

تمام مطالب باقی مانده از این سه قانون است.

### 条件概率与独立性 (احتمالات مشروط و استقلال)

$P(A \mid B)$در حال حاضر$B$به شرایطی که اتفاق افتاده$A$احتمال وقوع

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

اگر میدونید که یک اتفاق افتاده یا نه، نمیتونید اطلاعات مربوط به اتفاق دیگری را ارائه دهید، پس این دو اتفاق مستقل از هم هستند:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

چند بار به هم می ریزند.

### 概率质量函数与概率密度函数(احتمالی Mass Functions vs.

离散随机变量使用概率质量函数 (PMF) ⋅ هر نتیجه دارای یک احتمال مشخص است که می تواند مستقیماً خوانده شود.

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅    ⋅ ⋅                                                                                                                                                                                                         

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

این تفاوت در یادگیری ماشین بسیار مهم است.

### 常见分布(توزيعات مشترک)

**伯努利分布（Bernoulli）：**یک آزمایش، دو نتیجه.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**یک آزمایش$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**تمام نتایج و موارد ممکن است برای استفاده از هر زمان شروع شود

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) و تفاوت$\sigma^2$) پارامتر شدن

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

### 期望值与方差 ((قیمت و تغییرات انتظار می رود)

期望值 (期望值) 期望值 (期望值) 期望值 (期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值) 期望值 (期望值) 期望值 (期望值) 期望值) 期

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (Variance) اندازه گیری داده ها در اطراف میزان انتشار متوسط ارزش

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

در یادگیری ماشین، انتظارات به عنوان عملکرد از دست دادن (در توزیع داده ها) ◊ متوسط از دست دادن (در توزیع داده ها) ◊ تفاوت نشان دهنده ثبات مدل است.

### 联合分布与边缘分布 (توزيعات مشترک و هامش)

联合分布(توزيع مشترک)$P(X, Y)$هم زمان شرح دو تغییراتی

联合 PMF示例$X$= هوا$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (در حال حاضر در حال حاضر در حال بررسی است)

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

مجموع هر خط و هر صف در جدول بالا تقسیم کنونی است.

### 正态分布为何无处不在 (چرا توزیع عادی همه جا ظاهر می شود)

متوسط محدودیتی: مقدار متوسط تغییرات مستقل از بسیاری از توزیع های یکسان، در مرکز بندی و بر اساس$\sqrt{n}$ پس از انقباض، تا زمانی که تفاوت مربع توزیع اصلی محدود باشد، هر چه شکل باشد، به تقارب توزیع عادی نزدیک می شود برای کل مجموعات بعد از انقباض، این نتیجه گیری نیز درست است

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

این توضیح میده چرا:
-  اندازه گیری اشتباهات تقریبا مطابق با توزیع حالت درست است ((از بسیاری از منابع کوچک و مستقل)
- شروع کردن قدرت شبکه عصبی با استفاده از توزیع حالت
- 随机梯度下降(Stochastic Gradient Descent,SGD)                                                                                                                                                                                                                                                    
- در زمان اختلاف میانگین و معین، توزیع حالت درست بیشترین توزیع است.

### 对数概率 (احتمالات ثبت)

احتمال اولیه به یک مقدار زیادی منجر می شود.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

برای احتمال اعداد این مشکل حل شد: ضرب به ضرب

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

قوانین:
- $\log(a \cdot b) = \log(a) + \log(b)$
- به احتمال زیاد$\le 0$(چون $0 < P \le 1$)
- تعداد ارزش منفی، احتمال وقوع کمتر
- 交叉损失= منفی نسبت به احتمال درست

### 作为概率分布的软max(Softmax به عنوان توزیع احتمال)

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

نرمترین 技巧:تا از دست دادن بیشترین مقدار قبل از درخواست شاخص، تا از افزایش جلوگیری شود.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

Log-softmax می تواند نرمترین با log 合并، برای بدست آوردن ثبات ارقام.

### 采样(نمونه برداری)

采样指从分布中抽取随机值──在机器学习中:
- 随机失活(Dropout)随机选择 随机选择 随机失活
- اعداد افزون شده است
- 语言模型从预测分布中采样下一个词元(Token)
-  گسترش مدل استفاده از صدا، دوباره به تدریج به صدا

از هر گونه توزیع صورت نیاز به برعکس تغییر صورت صورت است ((معمولی تبدیل برعکس) 、 رد صورت است (معمولی رد صورت است) ٬ یا تکنیک های وزن سنجی (معمولی با "مجموعه های مختلف") ٬

```figure
gaussian-pdf
```

## 动手实现(بنیادش کنید)

### 第 1 步:概率基础 (پای گام 1: اصول احتمال)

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

### 第2 步: از صفر实现 PMF 和 PDF( مرحله 2: PMF و PDF از ابتدا)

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

### 第3 步:期望值与方差 (پای 3: ارزش انتظار و تفاوت)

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

### 第4 步: از توزیع中采样( مرحله 4: نمونه گیری از توزیع)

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

### 第 5 步: نرمترین و نسبت به احتماليات عدد ( مرحله 5: نرمترین و احتمالات ثبت)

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

### 第 6 步:演示中心极限定理( مرحله 6: نشان دادن نظریه محدودیت مرکزی)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第7 步:可视化( مرحله 7: تصویربرداری)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

 کامل تحقق و تمام قابل مشاهده شدن`code/probability.py`

## 实际应用(استفاده کنید)

با استفاده از NumPy و SciPy، قابلیت های بالا می تواند با یک خط调用完成 شود:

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

تو از ابتدا اين وظايف رو انجام دادي. حالا ميدوني که اين اطلاعات براي انجام دادن چيکار ميکنن.

## تمرینات

1. 实现 تغییر برعکس توزیع شاخص 采样 采样 10,000 个值,将直方图与真实PDF比较以验证结果

2. برای دو قسمت تقسیم بندی مشترک تشکیل شده است.

3. يه پنج تا از اون ها رو از اينجا خارج کن`[2.0, 0.5, -1.0, 3.0, 0.1]`,正确类别索引为3――计算交叉损失,再使用 PyTorch 的 `nn.CrossEntropyLoss`验证答案:

4.  نوشتن تابع، دریافت لیست احتمال تعداد، بازگشت به محتمل ترین ترتیب ٬ احتمال مجموع تعداد و احتمال اولیه قیمت ٬ استفاده از حاوی 50 کلمه و احتمال هر کلمه به طور متوسط 0.01 کلمه است.

### 提示(مسلحات)

**练习 1。**از میانگین توزیع در استخراج`u`، و بعد برگردم$-\ln(1 - u) / \lambda$◊ بررسی اینکه آیا متوسط نمونه نزدیک است$1/\lambda$و اینکه آیا هر دو جعبه با این قانون مطابقت دارند$\lambda e^{-\lambda x}$

**练习 2。** یک شکل 6x6 را پر کنید، تا هر واحد احتمال داشته باشد و تمام واحد ها 1 باشند و سپس استفاده کنید `joint_to_marginals`استفاده`check_independence`فقط وقتی هر واحد برابر با دو قسمت احتمالات آن باشد، دو تا از یکدیگر مستقل هستند.

**练习 3。**برای logits  کاربرد`softmax`، بعد از اين ، 3 تا احتمالي را در نظر بگیرید$-\ln$ نتیجه باید نزدیک به 0.421 باشه، این درست است`nn.CrossEntropyLoss`برای همان منطق و ارزش داده شده هدف

**练习 4。**برای 50 احتمال 0.01 کلمه، مجموع و باید برای$50 \ln(0.01) \approx -230.26$,原始概率为$10^{-100}$

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- متوسط ارزش به دلیل چه چیزی به حالت خوب می رسد
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料, پوشش این درس و مطالب بیشتر
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- چرا ثبات ارقام مهم است و چگونه به آن دست می یابد
