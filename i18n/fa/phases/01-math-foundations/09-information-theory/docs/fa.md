# 信息论(نظریه اطلاعات)

> 信息论 اندازه گیری میزان تصادف، عملکرد خسارت بر این اساس

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- از صفر حساب (انترپی) 交叉 (اینترپی کراس) و KL 散度 Kullback  لیبر تفاوت، KL) ، رابطه بین آنها را توضیح دهید
- 推导为什么最小化交叉损失等于最大化对数似之
- 计算特征与目标之间的互信息(互信息) ، طبق ترتیب اهمیت این ویژگی
- 将困惑度(غمگین شدن) توضیح برای زبان مدل انتخاب زمانی در مقابل

## 问题(مشکل)

هر مدل رو که آموزش ميدي هر وقت مي توني استفاده کني`CrossEntropyLoss()`در مقالات زبان مدل می بینید که در تغییر در خودکودرگر، VAE (Variational Autoencoder) ،蒸 و مبتنی بر انسان反 (Reflection Learning from Human Feedback, RLHF) در میان می بینید که این مفاهیم از یکدیگر جدا نیستند بلکه به شکل های مختلف از یک فکر هستند.

信息论 ارائه می دهد بحث عدم قطعیت, فشرده سازی و پیش بینی زبان. کلاود شانون در سال 1948 با هدف حل مسائل ارتباطی، نظریه اطلاعات را تاسیس کرد.

این درس از صفر به هر فرمولی می پردازد و به شما می دهد که از کجا آمده و چرا موثر است.

## مفهوم

### 信息量:意外程度(محتوی اطلاعات (عجب))

وقتی اتفاقات غیرممکن رخ می دهد، اطلاعات بیشتری را همراهی کنید.

概率为$p$از:

```math
I(x) = -\log(p(x))
```

به عنوان 2 برای پایین تعداد حاصل می شود Bit ، طبیعی تعداد حاصل می شود نایت

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

اطلاعات واقعي ها صفر است چون تو مي دوني که اتفاق ميفته

### : متوسط意外程度 ((انترپیا (متوسط شگفتی))

 یک انتظارات بیمادی از همه نتایج احتمالی توزیع شده است.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

公平硬币的达到二元变量的最大值:1 比特──有偏硬币(99% 为正面)  بسیار پایین:0.08 比特──你基本知道结果,因此每次抛几乎没有提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 ناپذیر بودن ناپذیر در توزیع اندازه گیری.

### 交叉:你每日使用的损失函数(چراختن انتروپی (کاربرد خسارت شما هر روز استفاده می کنید))

交叉衡量用分布 $Q$编码实际来自己布 $P$در واقع، به طور متوسط اتفاقات زیادی اتفاق افتاده است.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$(در این بخش از "تعدادات"$Q$. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .$Q$با$P$完全一致,交叉就等于──任何不匹配都会使它增大──

در درجه اول$P$در این حالت، یک ویکتور گرم، واقعی کلاس های احتمال 1، 其余为 0 است.

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

این است فرمول کامل از دست دادن: حداکثر احتمال پیش بینی درست در کلاس.

### KL 散度: فاصله بین توزیع ها

KL 散度衡用 $Q$ جایگزین $P$时增加了多少意外程度──

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── 恒定 واقعی توزیع در طول تمرین، بنابراین حداقل کردن交叉等于最小化 KL 散度──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$✿ نه اندازه ی واقعی فاصله

### 互信息(معلومات متقابل)

互信息衡量知道一个变量之后,能获得多少关于另一个变量信息.

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

اگه$X$با$Y$独立,互信息为零,知道一个变量不能提供另一个变量的信息―― اگر دو چیز کاملاً مرتبط باشند، اطلاعات متقابل برابر با هر یک از تغییرات است.

در خصوصیت انتخاب، ویژگی ها و اهداف با یکدیگر اطلاعات بالا، نشان دادن ویژگی های مفید؛ اطلاعات پایین، نشان دادن آن ها صدای است.

### 条件(انتروپای مشروط)

$H(Y \mid X)$衡量观察 $X$بعد$Y$هنوز هم چند تا نامشخصیت باقی مانده

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- اگه$X$完全决定 $Y$،则$H(Y \mid X) = 0$✿ میدونم$X$تا از بین برسه$Y$                                                                                                                                                                                                                                                              $X$= درجه حرارت درجه حرارت$Y$= درجه حرارت و درجه حرارت
- اگه$X$هیچ چیزی در موردش نمیخوام$Y$$H(Y \mid X) = H(Y)$✿ میدونم$X$完全不会减少不确定性:$X$= 抛硬币的结果,$Y$= هوا فردا

条件始终非负,且不超过 $H(Y)$:

```math
0 \le H(Y \mid X) \le H(Y)
```

در یادگیری ماشین، درخت تصمیم گیری شرایط استفاده را می گیرد.$H(Y \mid X)$کمترین ویژگی ها$X$, یعنی حذف برچسب ها$Y$آخرین ویژگی های نامشخصی:

### 联合(انترپی مشترک)

$H(X,Y)$آره$X$با$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

وقتی$X$با$Y$独立时等号成立── اگر آنها اطلاعات را به اشتراک بگذارند، متحد就比各自之和少掉的恰好就是互信息──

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

### 深入理解互信息(معلومات متقابل (گوشی عمیق))

互信息 $I(X;Y)$量化知道 پس از یک متغیر، عدم قطعیت متغیر دیگر به میزان زیادی کاهش می یابد.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

جنس:
- همیشه هست$I(X;Y) \ge 0$مراقبيت نميکنه اطلاعاتت رو از دست بدي
- فقط همین الان$X$با$Y$استقلال$I(X;Y) = 0$
- $I(X;Y) = I(Y;X)$ دارای همتایی است که با KL متفاوت است
- $I(X;X) = H(X)$变量与自己共享全部信息

**用互信息做特征选择。**در یادگیری ماشین، شما نیاز دارید که بتوانید ویژگی های اطلاعات هدف را ارائه دهید. اطلاعات متقابل روش های ترتیب ویژگی های مبتنی بر نظریه را ارائه می دهد:

1. برای هر ویژگی$X_i$,计算 $I(X_i; Y)$، از جمله$Y$. هدف تغییر حجم
2. 按互信息(MI) امتیاز برای صفات排序
3. 保留前 $k$个特征――

این برای رابطه ای بین ویژگی ها و اهداف: خطی، غیر خطی، یکنواح یا غیر یکنواح است. عوامل مرتبط با این نوع فقط می توانند رابطه ای خطی را درک کنند. اطلاعات بین المللی می توانند وابستگی های آماری را درک کنند، اما در داده های محدود، تخمین های آن نیاز به مقدار کافی نمونه و جعبه های منطقی دارند.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(تصفيق برچسب و انترپاسی کراس)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(标签滑滑) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

وقتی$\epsilon = 0.1$و 4 دسته وجود داره:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

از منظر اطلاعات، تگ ها به طور مساوی توزیع هدف را افزایش می دهند.

این کار سودمند است:
- 防止模型将 logits 推到极端值 ((在交叉下,要完全匹配独热目标,需要无限大的 logits)
- 起正则化作用: مدل نمی تواند به 100٪ اعتماد برسد
- 改善校准: پیش بینی احتمال بیشتر می تواند نشان دهنده واقعی عدم قطعیت
-  کاهش تفاوت بین تمرین و رفتار توصیه

استفاده از برچسب:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

دوم: پیش بینی توزیع متمایز، به طور مستقیم به اعتماد به نفس اصلاح شود.

### 交叉为何是标准分类损失(چرا کراس انتروپی، از دست دادن طبقه بندی است)

三个视角,结论相同――

**信息论视角。**交叉 اندازه گیری با توزیع مدل به جای توزیع واقعی مقدار زیادی از بیت را تلف کرد.

**最大似然视角。**对于真实类别为 $y_i$$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

آخرین خط این است که: ترانسفورت 损失                                                                                                                                                                                                                                                         

**梯度视角。**交叉对逻辑的梯度就是 (پیش بینی - درست) ،简洁、稳定、计算快―― بنابراین آن را با نرم حداکثر 非常契合――

### 比特与奈特 ((بایتس vs ناتس)

تنها تفاوت در مقابل تعداد است.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$بایت = 1.4427 بایت。PyTorch 和 TensorFlow 默认使用自然对数(奈特)。

### 困惑度(حیران کننده)

困惑度 (困惑度) شاخصی از میانگویی است که نشان می دهد که مدل نمی تواند انتخاب را مشخص کند، معادل با تعداد گزینه های احتمالی است.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为50个语言模型,平均而言,相当于必须从50个可能的下一个词元中均选择──越低越好──

GPT-2 در زمینه ی کنسرت عمومی در حدود 30 مورد است.

```figure
entropy-kl
```

## 动手实现(بنیادش کنید)

### 第 1 步:信息量与( مرحله 1: محتوای اطلاعات و انترپی)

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

### 第2 步:交叉与 KL 散度( مرحله 2: انترپای متقابل و انحراف KL)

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

### 第3 步:将交叉用作分类损失( مرحله 3: عبور از آنترپی به عنوان یک از دست دادن طبقه بندی)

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

### 第4 步:交叉等于负对数似然( مرحله 4: عبور از همسان برابر احتمال منفی log)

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

### 第5 步:互信息( مرحله 5: اطلاعات متقابل)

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

## 实际应用(استفاده کنید)

استفاده از NumPy 实现 همان مفهوم، این نیز استفاده در عمل است:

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

تو از صفر انجامش دادي`torch.nn.CrossEntropyLoss()`内部计算── اکنون می دانید که چرا خسارت در تمرین کاهش یافته است: با اندازه گیری تعداد نایت اطلاعات تلف شده، توزیع پیش بینی مدل به توزیع واقعی نزدیک می شود──

## تمرینات

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 样本输出logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`函数验证── 什么逻辑会得到零损失?

3. 展示 KL 散度不对称──选择两个分布 $P$و$Q$,计算 $D_{KL}(P \Vert Q)$با$D_{KL}(Q \Vert P)$توضیح بده چرا فرق دارن

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(مسلحات)

**练习 1。**استفاده از 26 个相等的概率调用`entropy`، نتیجه باید برای$\log_2 26 \approx 4.70$比特──真字母频率均 نیست، بنابراین استفاده از آنها محاسبه شده باید کمتر باشد──

**练习 2。**به حساب`softmax`، و بعد از آن به احتمال زیاد$-\ln$,并与 `cross_entropy_loss(1, logits)`مقایسه: هر دو باید نزدیک به 3.06 باشد. تنها زمانی که منطق کلاس 1 از دو دسته دیگر بزرگتر باشد، خسارت به 0 نزدیک می شود.

**练习 3。**استفاده از دو شکل مختلف تقسیم کوچک، به عنوان مثال$P = [0.9, 0.1]$و$Q = [0.5, 0.5]$, بر اساس دو ترتیب جدا جدا استفاده کنید`kl_divergence` این دو ارزش حتما متفاوت هستند، زیرا هر جهت با توزیع های مختلف نسبت به مقدار نسبت به ارزش افزوده است

**练习 4。**برای هر یک از حساب ها`cross_entropy_loss(true_token_index, predicted_logits)`,طلب متوسط , دوباره ارسال`perplexity`✿ استفاده می کنم$V$个词元上平均 logits 检查:困惑度必须等于 $V$

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- اصل مقاله، تا امروز ارزش خواندن داره
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  توضیح قابل مشاهده از KL 散度
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- چارچوب چگونه به دست آوردن شما تازه ساخت عملکرد
