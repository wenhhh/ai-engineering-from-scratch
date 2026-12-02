# 贝叶斯定理 ((نظریه بایز)

> احتمال شرح انتظارات شما را توصیف می کند؛ نظریه بیلیز شرح می دهد که چگونه از اطلاعات جدید یاد می گیرید.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 应用 بیلیز نظریه، از پیش تجربه ≠ شباهت و شواهد محاسبه احتمال پس از آزمایش
- از零构建朴素贝叶斯 (Naive Bayes) متن分类器, استفاده از拉普拉斯平滑 (Laplace Smoothing) و برای محاسبه فضای
- مقایسه با بیشترین احتمال تخمین (MLE) با بیشترین آزمایش تخمین (MAP) ، توضیح نقشه چگونه به L2 رسیدگی می کند
- استفاده از بیتات (Beta-Binomial) 共先验实现序贯贝叶斯更新,用于A/B 测试

## 问题(مشکل)

% 99% دقت در آزمایشات پزشکی است٬ نتیجه شما مثبت است٬ احتمال ابتلا به بیماری واقعی شما چقدر است؟

اکثر مردم می گویند که ۹۹٪. پاسخ واقعی به این بیماری بستگی دارد. اگر از هر ۱۰ هزار نفر تنها یک نفر مبتلا باشد، احتمال ابتلا به بیماری مثبت تنها ۱٪ است.

این یک نظریه ی سریع نیست بلکه یک نظریه ی بیلیز است. هر یک از دستگاه های فابرای پزشکی و سیستم های تشخیصی پزشکی و همچنین مدل های یادگیری ماشین با عدم اطمینان اندازه گیری شده، از این نظریه استفاده می کنند: از یک اعتقاد شروع کنید، شواهد را مشاهده کنید، سپس باور جدید کنید.

درک این نکته در ساخت سیستم یادگیری ماشین منجر به سوء تفاهم در تولید مدل می شود  ارزش نامناسب تنظیم می شود و پیش بینی های بیش از حد خود اعتمادی را ارائه می دهد

## مفهوم

### از احتمال مشترک تا بیلیز (از احتمال مشترک تا بیلیز)

第06 课已介绍,条件概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

对称地:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

دو عبارت دارای مولکول مشابه هستند:$P(A \text{ and } B)$✿令它们相等,再整理:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

این است که نظریه بیلیز: چهار مقدار، یک معادل.

### چهار بخش (۴)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证项 $P(B)$起归一化作用── می توان با استفاده از فرمول احتمال کامل آن را آغاز کرد:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (نمون آزمایش پزشکی)

 بیماری که در هر ۱۰ هزار نفر تحت تاثیر قرار می گیرد ۱٫٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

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

نه تا ۱٪٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

### 垃垃垃邮件过示例(نمونه فیلتر اسپام)

شما یک ایمیل با کلمه ی "لوتری" دریافت کردید؟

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

یک کلمه احتمال استفاده از آن را از 30 درصد به 95 درصد افزایش می دهد.

### 朴素贝叶斯: استقلال假设 ((نایو بیز: فرض استقلال)

پس از فرضیه ی ساده بیلیز، تمام ویژگی ها مستقل هستند، بنابراین روش به چندین ویژگی گسترش می یابد:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立("新"与"纽约"相关) ──但这种假设在实践中效果显著好,因为分类器只需要对类排列,而不必产生校准后概率──

از آنجا که تمام کلاس ها分母 یکسان هستند، می توان分母 را نادیده گرفت، فقط مولکول ها را مقایسه کرد:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类──

### حداکثر شبیه سازی تخمین احتمال حداکثر تخمین احتمال،MLE)

چطور از آموزش داده ها بدست بیاریم$P(\text{feature} \mid \text{class})$. شمارش ها

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

این MLE است: انتخاب کنید که بیشترین احتمال بروز ارقام داده مشاهده شود. در عملکرد شبیه سازی بیشتر، برای محاسبه ی انتشار، آن را به فرکانس نسبی ساده می کند.

问题是: اگر یک کلمه هرگز در آموزش کثافات ارسال نشده باشد، MLE به آن احتمال صفر می دهد.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

به هر عدد اضافه 1، مطمئن شو احتمالش صفر است

در تمام خبر های آموزش، کلمات که در میان آنها ظاهر نشده اند، در میان کلمات وجود ندارد.`predict`از اون رد ميکني چون هيچ دليلي براي دو دسته نداره

### حداکثر پس از آزمایش تخمین (MAP)

MLE 问: کدامین از این عوامل می توانند حداکثر شوند؟$P(\text{data} \mid \text{parameters})$؟

سوال: کدام عناصر می توانند حداکثر شوند$P(\text{parameters} \mid \text{data})$؟

بر اساس نظریه بیلیز:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

MAP برای پارامتر خود را شامل پیش بینی می کند. اگر فکر می کنید که پارامتر باید کوچکتر باشد، با استفاده از مجازات برای پیش بینی از ارزش های متعدد بزرگتر، این باور را بیان کنید. این با L2 در یادگیری ماشین یکسان است.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 ((بایسی مقابل فرکانس: تفاوت عملی)

频率学派(Frequentist) 将参数视为固定的未知量――他们问: اگر این آزمایش را بارها تکرار کنید، چه اتفاقی می افتد؟

贝叶斯学派 (Bayesian) با استفاده از توزیع نشان دهنده参数. آنها پرسند:  بر اساس شرایط مشاهده شده، من به参数 چه باور دارم؟

در ساخت سیستم یادگیری ماشین، تفاوت های واقعی این دو عبارتند از:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

در اکثر محیط های تولید یادگیری ماشین با استفاده از فرکانس روش های آموزشی (SGD、 نقطه تخمین) ٬ وقتی شما نیاز به تنظیمات غیر یقینی ((قرارداری پزشکی、 سیستم های کلیدی امنیتی) ، یا کمبود داده ((نمونه های کمی یادگیری、 شروع سرد) ، روش بیلیز می تواند به نفع بیشتری داشته باشد٬

### 贝叶斯思维为何对机器学习重要 (چرا تفکر بائیسی برای ML مهم است)

این نوع ارتباط فقط مثل:

**先验就是正则化。** وزن بالا  نسبت به L2  ،  نسبت به L1                                                                                                                                                                                                                                                      

**后验表示不确定性。**احتمالات پیش بینی تنها نمی توانند به شما بگویند که مدل چقدر در مورد این تخمین اطلاعات دارد.$P(\text{spam})$در میان 0.8 تا 0.95 

**贝叶斯更新就是在线学习。**تجربه امروز به تجربه فردا تبدیل می شود. وقتی که مدل داده های جدید را می بیند، ایمان جدید را افزایش می دهد، و نیازی به تمرین مجدد از صفر ندارد.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (Marginal Probability) و 贝叶斯因子 (Bays Factor) با استفاده از 贝叶斯推理 در میان مدل ها برای انتخاب، در عین حال اجتناب از بیش از حد مناسب است.

```figure
bayes-update
```

## 动手实现(بنیادش کنید)

### 第 1 步:贝叶斯定理函数( مرحله 1: تابع نظریه بایز)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第2 步:朴素贝叶斯分类器( مرحله 2: طبقه بندی کننده بیای های ساده)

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

برای احتمالات عددی جلوگیری از افزایش پایین. بسیاری از احتمالات کوچک به طور مکرر، نتایج کوچک تا افزایش نمی تواند نشان داده شود. برای احتمالات عددی تلاش و ثبات در ارزش عددی، در ریاضیات برابر است.

### 第3 步:用垃圾邮件数据训练( مرحله 3: آموزش در مورد داده های اسپام)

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

### 第4 步:检查学得的概率( مرحله 4: بررسی احتمالات آموخته شده)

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

## 实际应用(استفاده کنید)

آموزش ساده و ساده ارائه می دهد که می تواند برای تولید:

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

算法 یکسان。CountVectorizer  مسئول分词和构建词表。MultinomialNB 内部处理平滑和对数概率。 شما از نسخه ی صفر编写 با 40 行 عملکرد مشابهی را به دست آورد٬٬

## 交付成果(باده اش)

در این بخش، کلاس های NaiveBayes به طور کامل فرآیند را نشان می دهد:分词、带拉普拉斯平滑 احتمال تخمین، و همچنین پیش بینی فضایی عددی.`code/bayes.py`中的代码 تنها به Python 标准库 بستگی دارد،可端到端运行――TypeScript 移植版位于 `code/bayes.ts`, به همین ترتیب فقط از Node 标准库 استفاده کنید.

### 共先验(پیرودگان کنجکاوی)

وقتی که پیشگویی و بعدگویی به یک تقسیم بندی تعلق دارند، این پیشگویی به عنوان 共先验 نامیده می شود.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

این چرا مهم است: هیچ مشترک پیش بینی وجود ندارد، شما نیاز به مونت کارلو نمونه گیری (Monte Carlo Sampling) یا تغییر分推断 (Variational Inference) برای نزدیک ترین آزمایش بعدی دارید، فقط نیاز به تجدید دو عدد دارید.

贝塔分布 (Beta Distribution) رایج ترین تجربه مشترک در این عمل است.$\text{Beta}(a, b)$نشان دادن اعتقاد شما در مورد احتمالات، متوسط ارزش$a/(a+b)$$a+b$越大,分布越集中(信心越强)

وضعیت خاص:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏见──
- $\text{Beta}(10, 10)$= 峰值 واقع شده 0.5٬٬
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

نه نیاز به جمع بندی، نه نیاز به نمونه، فقط نیاز به اضافه کردن

### 序贯贝叶斯更新(تسلسل بهایسی به روز رسانی)

بیلیز معتقد است که فرآیند پردازش طبیعی حمایت می کند. پس از این که امروز به پیشگویی فردا تبدیل شود. سیستم واقعی این است که یادگیری به طور فزاینده ای انجام شود و نیازی به پردازش مجدد تمام داده های تاریخی نیست.

مثال مشخص: تخمین اینکه آیا یک سکروین عادلانه است.

**第 1 天：尚无数据。**
از تجربیات اولیه$\text{Beta}(1, 1)$شروع کردم. تو هیچ تفاوتی نداری.
- پیش بینی متوسط:0.5
- پیش تجربه در [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- شواهد نشان می دهد که سکه به سمت راست است

**第 3 天：又观察到 5 次正面、5 次反面。**
امروز را به عنوان گذشته گذشته قرار دهید.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- داده های جدید این تعادل را به موقع به موقعیت نزدیک تر به 0.5 برسانند.

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 مهم نیست.$\text{Beta}(1,1)$ازش مياد، يک بار ميخوام 12 بار درست و 8 بار برعکس رو باز کنم، همش همينطوره$\text{Beta}(13, 9)$◊ ادامه ی بروزرسانی و تعداد تازه ها در قیمت ریاضی برابر است، اما ادامه ی تازه ها بدون نیاز به ذخیره سازی داده های اولیه، می تواند در هر مرحله تصمیم گیری کند.

این پایه ی یادگیری آنلاین است.

### با A/B 测试的联系(رابط با A/B Testing)

A/B 测试 یک شکل دیگر از اظهار نظر بیلیز است.

场景: شما در آزمون دو نوع فشار رنگ، نسخه A(蓝色) و نسخه B(绿色) ،想知道哪一种能获得更多点击──

贝叶斯 A/B 测试:

1. **先验。**دو نسخه از$\text{Beta}(1, 1)$شروع، هیچ پیش تجربه ای نیست.
2. **数据。** نسخه A:1000 بار نمایش در میان 50 بار کلیک کنید. نسخه B:1000 بار نمایش در میان 65 بار کلیک کنید.
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$△ متوسط ارزش = 0.051
   - ب: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△ متوسط ارزش = 0.066
4. **决策。**计算 $P(B > A)$، یعنی نرخ واقعی تبدیل B بالاتر از احتمال A است.

解析计算 $P(B > A)$خیلی سخته ولی روش مونتکارلو رو ساده تر می کنه

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

اگه$P(B > A) > 0.95$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$P(B > A) < 0.05$, , به عنوان نسخه A

نسبت به فرکانس A/B 测试优势:
- بایدارترین احتمال 97%
- هیچ تفاوت در ارزش وجود ندارد و نیازی نیست که از فرضیه های اصلی برای بیان انکار شود
- هر وقت می تونم نتیجه رو ببینم بدون افزایش نرخ منفی
- می توان دانش قبلی را وارد کرد، به عنوان مثال، آزمون های قبلی نشان می دهد که نرخ تبدیل معمولا در 38٪ است.

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## تمرینات

1. **多次检测。** یک بیمار در دو آزمایش مستقل مثبت بود  دو بار میزان تایید 99 درصد، و یک بار میزان بیماری در یک میلیون نفر بود $P(\text{sick})$چه مقدار؟ آزمایشات بعدی اولین آزمایش به عنوان آزمایشات اولیه دوم آزمایش خواهد شد.

2. **平滑的影响。**در دسته بندی های ردیف نامه ها با استفاده از 0.01、0.1、1.0 و 10.0، بالاترین احتمال کلمه چگونه تغییر می کند؟

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) به عنوان ویژگی.$P(\text{short} \mid \text{spam})$و$P(\text{short} \mid \text{ham})$، و آنها را به امتیازات پیش بینی شده در نظر گرفته شده است.

4. **手算 MAP。**给定观测数据 ((10 بار抛硬币中7 بار正面) ، استفاده $\text{Beta}(2,2)$پیش تجربه محاسبه احتمال واقعی نقشه  تخمین،并 با MLE  تخمین$7/10$) مقایسه

### 提示(مسلحات)

**练习 1。**调用 `bayes`احتمال آزمایشات پس از آزمایش اول را به عنوان اولین آزمایش دوباره استفاده می شود.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`باید مقدار مشابهی را به 0.5 بدهیم.

**练习 2。**برای هر ارزش فرق ایجاد یک `NaiveBayes(smoothing=s)`، در همان داده ها آموزش، و چاپ خود را`top_words`◊ وقتی ارزش ساده 0 باشد، احتمال کلمه ای که هرگز در پست های کثیف ظاهر نشده است 0 باشد، بنابراین برای تعداد آن تعریف نشده است.

**练习 3。**统计垃圾邮件 و نورمال邮件 در هر یک از آنها چند خبر کوتاه وجود دارد، به طور جداگانه به تعداد کلی پیام های دسته بندی شده و در`predict`در میان اضافه کردن این نسبت به تعداد بازه ها، بررسی کنید که آیا هر دو احتمال زیر یک است.

**练习 4。**برای$\text{Beta}(\alpha, \beta)$پیش از این، نقشه تخمین زده شده$\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$✿ ✿$h = 7$$n = 10$، نتیجه باید بین MLE ۰.۷ و تعداد قبلی ۰.۵ باشد.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- با استفاده از نمونه های آزمایش پزشکی توضیح قابل مشاهده
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- ارتباط با مدل بیلیز و با مدل تشخیص
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- 附Python 代码的免费贝叶斯统计书籍
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- تولید و تحقق و استفاده از انواع انواع
