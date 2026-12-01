# 信息论(نظرية المعلومات)

> 信息论 قياس درجة الظروف، وظيفة الخسارة على هذا الأساس

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- من صفر حساب (إنتروبيا) 交叉 (تقاطع الانتروبيا) و KL 散度 Kullback  ليبلر التباين، KL) ، شرح العلاقة بينها
- 推导为什么最小化交叉损失等于最大化对数相似之价
- 计算特征与目标之间的互信息(المعلومات المتبادلة) ، وفقا لهذا ترتيب أهمية الخصائص
- 将困惑度(perplexity) تفسير لغة نموذج اختيار عندما تواجه

## مشكلة (المشكلة)

تدريب كل فئة من النماذج`CrossEntropyLoss()`في دراسات النموذج اللغوي، سوف نرى مشاكل، في التغيرات المتفرقة من حدة المعدات، والتي تعتمد على التلفزيون الذاتي، والتي تعود على التلفزيون الذاتي، والتي تعتمد على البشر، والتي تعتمد على التعلم القوي على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون البشري، والتي تعتمد على التلفزيون.

وقد قدم نظرية المعلومات مناقشة لغة عدم اليقين والضغط والتنبؤ. تأسست كلوود شانون نظرية المعلومات في عام 1948 بهدف حل مشكلة الاتصال.

هذا الدروس من الصفر يُبني كل صيغة، ويحصل على فهم مصدرها ولماذا هي فعالة.

## مفهوم (المفهوم)

### 信息量:意外程度 (تفاجأة))

عندما يحدث شيء غير محتمل، أحمل المزيد من المعلومات.

概率为 $p$واقع,其信息量(المعلومات المحتوى)为:

```math
I(x) = -\log(p(x))
```

إيه 2 لأساسية النسب تحصل على بِيت (((بيت) ، الطبيعي النسب تحصل على نَيت ((Nat) ◊ مفهوم نفسه، الوحدة مختلفة.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

كمية المعلومات عن الأحداث الحتمية هي صفر لأنك تعرف أنها سوف تحدث

### : متوسط غير المتوقع

 هو توقع غير متوقع من جميع النتائج المحتملة

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

 يصل إلى القيمة القصوى للتغير الثاني: 1 比特──有偏硬币(99% 为正面)  很低:0.08 比特──你基本知道结果,因此每次抛几乎不提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 عدم اليقين الذي لا يمكن القضاء عليه في تقسيم التوزيع.

### 交叉: 你每日使用的损失函数(الإنتروبيا المتقاطعة (العمل الخسارة الذي تستخدمه كل يوم))

交叉衡量用分布 $Q$编码实际来自己布 $P$في الحوادث، هناك الكثير من الظواهر المتوقعة

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$هو حقاً موزعة$Q$هو نموذج التنبؤ.$Q$مع$P$完全一致,交叉就等于──任何不匹配都会使它增大──

في المرحلة الثانية$P$هو واحد الحار向量 ((وكتور واحد حار،真实类别概率为 1,其余为 0) ・・・ لذلك交叉简化为:

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

هذه هي الصيغة الكاملة لخسارة الفئة: زيادة احتمالات التنبؤ الصواب

### KL 散度: المسافة بين التوزيعات

KL 散度衡用 $Q$بدلاً $P$لقد زادت القدر غير المطلوب

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── تم تحديد التوزيع الحقيقي خلال التدريب، لذلك تقليل交叉等于 تقليل KL 散度──你在推动模型分布接近真分布──

ك.ل 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$ليس مقياس المسافة الحقيقي

### 互信息(معلومات متبادلة)

互信息衡量知道变量, بعد ذلك، يمكن الحصول على الكثير من المعلومات عن المتغير الآخر.

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

إذا$X$مع$Y$独立,互信息为零,知道一个变量不能提供另一个变量信息──如果两者完全相关,互信息等于任意一个变量──

في خيار الميزات، الميزات والهدف من المعلومات المتبادلة عالية، تشرح الميزات مفيدة؛ المعلومات المتبادلة منخفضة، تشرح أنها ضجيج.

### 条件(الاندروبي المشروط)

$H(Y \mid X)$衡量观察 $X$بعد$Y$هناك الكثير من عدم اليقين

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- إذا$X$تماماً قررت$Y$،$H(Y \mid X) = 0$‬ ‬ ‬ ‬ ‬ ‬$X$لقد تم إزالة ذلك$Y$                                                                                                                                                                                                                                                              $X$= 摄氏温度،$Y$= 华氏温度
- إذا$X$لا تقدم أي شيء عن$Y$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $H(Y \mid X) = H(Y)$‬ ‬ ‬ ‬ ‬ ‬$X$完全不会减少不确定性:$X$= نتيجة للعملة$Y$= غداً من الطقس

条件始终非负,且不超过 $H(Y)$:

```math
0 \le H(Y \mid X) \le H(Y)
```

في التعلم الآلي، ستستخدم الشجرة القرارية الظروف.$H(Y \mid X)$أصغر خصائص$X$, أي إزالة العلامات$Y$أشد خصائص غير مؤكدة

### 联合(الاندروبي المشترك)

$H(X,Y)$نعم$X$مع$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

عندما$X$مع$Y$إنما تم تأسيسها. إذا كانت تشارك المعلومات، فإن المجموعة تتراوح عن حد ذاتها.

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

العلاقة:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### 深入理解互信息(معلومات متبادلة (غوص عميق))

互信息 $I(X;Y)$بعد تغير واحد، انخفض عدم اليقين في المتغير الآخر كم

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

جنسية:
- دائماً ما يكون$I(X;Y) \ge 0$لم يُفقدك المعلومات
- عندما كان فقط$X$مع$Y$独立时$I(X;Y) = 0$.
- $I(X;Y) = I(Y;X)$                                                                                                                                                                                                                                                              
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**في التعلم الآلي، تحتاج إلى القدرة على تقديم خصائص المعلومات المستهدفة.

1. لكل خصائص$X_i$, حساب$I(X_i; Y)$، من بينهم$Y$هو هدف التغيرات
2. 按互信息(MI) 得分对特征排序──
3. 保留前 $k$个特征──

هذا ينطبق على العلاقة المترتبة بين الصفات والهدف: الخطية، غير الخطية، وحيدة أو غير واحدة. يمكن أن يلتقط العلاقات الخطية فقط. يمكن أن يلتقط المعلومات المتبادلة أي اعتماد إحصائي، ولكن في ظل بيانات محدودة، تتطلب تقديراتها كمية كافية من العينات والصندوق المنطقي.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(تسمين اللقب والانتروبية المتقاطعة)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(标签滑滑) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

عندما$\epsilon = 0.1$و هناك 4 فصائل:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

من وجهة نظر علم المعلومات، زيادة التسوية في التوزيع الهدف ──                                                                                                                                                                                                                                                    

فوائد القيام بذلك:
- 防止模型将 logits 推到极端值 ((在交叉下,要完全匹配独热目标,需要无限大的 logits)
- 起正则化作用: النموذج لا يمكن أن يصل إلى 100٪ من الثقة
- تحسين المهارات: توقع احتمالات أكثر يمكن أن يعكس عدم اليقين الحقيقي
-  حد من الفرق بين التدريب والقيام بالقياس

استخدام العلامات التجارية

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

ثانياً: التنبؤ بالانحراف المتوسط، والإصلاح المباشر للثقة.

### 交叉为何是标准分类损失 ((لماذا تعتبر التشابه عبر الصف الخسارة))

ثلاثى وجهات نظر، اختتام نفسها

**信息论视角。**交叉 قياس النموذج باستخدام التوزيع بدلاً من التوزيع الحقيقي ضيع الكثير من البييتات.

**最大似然视角。**对于真实类别为 $y_i$$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

آخر خط هو التداول  الخسارة  الحد الأدنى من التداول  = زيادة التدريب 

**梯度视角。**交叉对logits的梯度就是 (توقعات - صحيحة) ،简洁、稳定、计算快──因此它与软max 非常契合──

### 比特与奈特 ((بيتس بمقابل ناتس)

الفرق الوحيد هو أسفل العدد

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 نات = $1/\ln(2)$بيت = 1.4427 بيتس.

### 困惑度(الغموض)

المشكلة هي مؤشر التقاطع، يعبر عن أن النموذج غير مؤكد عند اختيار، وهو ما يعادل مواجهة عدد الخيارات المحتملة.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

تعادل المشكلة 50 لغة، في المتوسط، يجب أن يكون من 50 个可能 下一个词元中均选择──越低越好──

في مجال التدريبات المعلوماتية المكتسبة، يمكن أن يصل النموذج الحديث إلى عدد من المستخدمين.

```figure
entropy-kl
```

## 动手实现(بنيها)

### 第 1 步: معلومات 量与(خطوة 1: محتوى المعلومات والانتروبيا)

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

### 第2 步:交叉与 KL 散度(الخطوة 2: الانتروبيا المتقاطعة والانعكاسات KL)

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

### 第 3 步:将交叉用作分类损失(خطوة 3: التشابه المتقاطع كخسارة تصنيفية)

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

### 第 4 步:交叉等于负对数似然(خطوة 4: التقاطع الاندروبي يساوي احتمال التسجيل السلبي)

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

### 第5 步:互信息(خطوة 5: المعلومات المتبادلة)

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

## 实际应用(استعمل ذلك)

استخدام عدد النقاط لتحقيق نفس المفهوم، وهذا هو أيضا استخدام في الممارسة:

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

لقد تحققت من الصفر`torch.nn.CrossEntropyLoss()`內的計算── الآن تعرف لماذا انخفضت خسائر التدريب: باستخدام قياس عدد الناتج من المعلومات المضطربة، تقسيم التنبؤ للموديل يقترب من التوزيع الحقيقي──

## 练习(تمارين)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出逻辑 [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`函数验证── أي منطق سوف تحصل على صفر خسارة؟

3. 展示 KL 散度不对称──选择两分布 $P$和 $Q$, حساب$D_{KL}(P \Vert Q)$مع$D_{KL}(Q \Vert P)$، شرح لماذا تختلف

4. 构建函数,计算词元预测序列的困惑度──给定 (حقيقي_توقيع_مؤشر، متوقع_لوجات) 对的列表,返回序列的困惑度──

### 提示(معلومات)

**练习 1。**استخدام 26 个相等的概率调用 `entropy`, يجب أن تكون النتيجة$\log_2 26 \approx 4.70$بيط. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

**练习 2。**على المواصفات`softmax`، ثم أخذ المؤشر 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $-\ln$,并与 `cross_entropy_loss(1, logits)`مقارنة: يجب أن يكون كل منهما قريب من 3.06.

**练习 3。**استخدام شكلين مختلفين، على سبيل المثال$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$, حسب ترتيبات مختلفة`kl_divergence` هذه القيمتان لا بد أن تختلف، لأن كل اتجاه يستخدم توزيع مختلف على القيمة المضافة للعدد.

**练习 4。**لـ (حساب)`cross_entropy_loss(true_token_index, predicted_logits)`,طلب متوسط القيمة , إعادة إرسالها`perplexity`. . .$V$个词元上平均 logits 检查:困惑度必须等于 $V$.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- المقالة الأصلية، حتى الآن لا تزال تستحق القراءة
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  تفسيرات الظهور الملاحظ مع KL 
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- الإطار كيفية تحقيق وظيفة كنت刚刚构建
