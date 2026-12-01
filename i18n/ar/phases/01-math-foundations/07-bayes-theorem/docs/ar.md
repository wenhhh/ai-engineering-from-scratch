# (نظرية (بايز)

> 概率 يصف توقعاتك ؛ بيلياس نظرية يصف كيف تتعلم من المعلومات الجديدة

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- تطبيقات التوصل إلى القرارات، من التجربة السابقة والتشابه والثباتات الحساب احتمالات التجربة اللاحقة
- من零构建朴素贝叶斯 (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة (بايس) النسخة) النسخة (بايسخة) النسخة (بايسخة) النسخة) النسخة (بايسخة) النسخة)
- مقارنة أكبر مثلين التقديرات (MLE) مع أكبر بعد تجربة التقديرات (MAP) ، شرح MAP  كيفية التعامل مع L2 正则化
- استخدام بيتا-بينومال)共先验实现序贯贝叶斯更新,用于A/B 测试

## مشكلة (المشكلة)

معدل الاصلاح في بعض الاختبارات الطبية هو 99٪.

يقول معظم الناس أن 99%... الجواب الحقيقي يعتمد على أن هذا المرض نادر جدا... إذا كان واحد فقط من كل 10،000 شخص مصاب، فإن احتمالية الإصابة بالمرض الإيجابي لا يصل إلى 1% فقط...

هذا ليس من خلال العقل، بل من خلال نظرية بيليس. كل نظام إصابة بالنفايات، نظام التشخيص الطبي، ونموذج تعلم الآلة غير المؤكد، يستخدم هذا النوع من التفكير: من اعتقاد واحد، مشاهدة الأدلة، ثم تحديث الاعتقاد.

عدم فهم هذا النقطة في بناء نظام التعلم الآلي، سيؤدي إلى سوء فهم النموذج الإصدار، وضع غير مناسبة قيمة، وتسليم التنبؤات المثقة المفرطة.

## مفهوم (المفهوم)

### من المحتملات المشتركة إلى القرارات البايزية

第 06 课已经介绍,条件概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

على أرض الواقع:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

تعبيرات ذات جزيئين متطابقين:$P(A \text{ and } B)$❖令它们相等,再整理:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

هذا هو نظرية بيليس: أربعة مقياس، واحد معادلة.

### أربعة أجزاء)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

شهادة$P(B)$يمكن استخدام عبارة المرجح الكاملة لتحقيق ذلك:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (مثال اختبار طبي)

تمكن من فحص 99٪ من المرضى، ومعدل الإيجابية المزيفة هو 1٪.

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

لا يصل إلى 1%  التجارب الأولى تُؤكد أنّه عندما يكون المرض نادرًا، حتى لو كان الاختبار دقيقًا، فإنّ النتائج الإيجابية تكون إيجابية مزيفة.

### 垃圾邮件过示例(مثال فلتر البريد الإلكتروني)

هل تلقيت رسالة تحمل كلمة "لوتري" ؟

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

كلمة واحدة على احتمالية الانتقال من 30% إلى 95.5% 

### 朴素贝叶斯: استقلالية假设

افتراض بيليس البسيط بعد أن تمتد كل الخصائص بشكل مستقل ، وبالتالي سيتم توسيع الطريقة إلى العديد من الخصائص:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立("新"与"纽约" 相关) ──但这种假设在实践中效果出色,因为分类器只需要类排序,而不必产生校准后的概率──

نظراً لأن جميع الفئات من分母 هي نفسها، يمكن تجاهل分母، فقط مقارنة الجزيئات:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类──

### أقصى تقدير (ماكسيوم احتمال التقدير)

كيفية الحصول على بيانات التدريب$P(\text{feature} \mid \text{class})$-العدد هو ممكن

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

هذا هو MLE: اختيار جعل بيانات الملاحظة أكثر قيمة المعايير المحتملة التي تظهر.

المشكلة هي: إذا كان كلمة ما لم تظهر أبداً في المواد الغير مرضية التدريب، فإن MLE سوف يعطي لها احتمالات صفر.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

أعط كل عدد إضافة 1، تأكد من عدم احتمالية 0.

في كل الممارسة المختلفة، لا يوجد كلمة في الممارسة.`predict`سوف أقتفز عليها لأنه لا يقدم أي دليل على كلا الفئتين

### (أقصى ما يُمكن أن يُحصل عليه بعد ذلك)

سؤال: أي عناصر يمكن تحسينها$P(\text{data} \mid \text{parameters})$- ماذا ؟

السؤال: أي عناصر يمكن تحسينها$P(\text{parameters} \mid \text{data})$- ماذا ؟

وفقاً لـ (باييس)

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

إذا كنت تعتقد أن العنصر يجب أن يكون أصغر، فاستخدم عقيدة العقوبة لتعبير عن تجربة سابقة ذات قيمة أكبر من العدد.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 ((بايسية مقابل المتكررة: الفرق العملي)

频率学派(Frequentist) 将参数视为固定的未知量──他们问: إذا كررت هذه التجربة عدة مرات، ماذا سيحدث؟

贝叶斯学派 ((بايسية) باستخدام النشر لإشارة العنصرات.

عندما يتم بناء نظام تعلم الآلة، فإن الفرق الفعلي بينهما هو:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

عندما تحتاج إلى تحديد عدم اليقينات (<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

### 贝叶斯思维为何对机器学习重要 ((لماذا تفكير بايزيان مهم ل ML)

هذا النوع من الاتصال ليس مجرد نوع:

**先验就是正则化。**ثقل الارتفاع الاولى على الرد L2 ثبات، ثبات الاولى على الرد L1 

**后验表示不确定性。**احتمالات التنبؤ الواحد لا يمكن أن تخبرك النموذج كم من الأخذ في الاعتبار.$P(\text{spam})$بين 0.8 إلى 0.95 

**贝叶斯更新就是在线学习。**تصبح التأملات اليوم التأملات الغد. عندما ترى البيانات الجديدة، ستزداد الإيمان الجديد، دون الحاجة إلى إعادة التدريب من الصفر.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (边缘似然) 边缘概率 (Marginal Probability) 及贝叶斯因子 (Bays Factor)                                                                                                                                                                                                                                       

```figure
bayes-update
```

## 动手实现(بنيها)

### 第 1 步: بيبياس تحديد وظيفة ((خطوة 1: وظيفة نظرية بايس)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第 2 步:朴素贝叶斯分类器(خطوة 2: تصنيف البايس البديل)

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

على احتمالية العدد منع الانخفاض. العديد من احتمالات صغيرة مقترحة، والنتيجة سوف تكون صغيرة إلى نقطة الانخفاض لا يمكن أن تعبر.

### 第3 步: استخدام البريد المزعج داتا تدريب(خطوة 3: تدريب على البيانات البريد الالكتروني)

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

### 第4 步:检查学得的概率(خطوة 4: فحص الاحتمالات المتعلقة)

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

## 实际应用(استعمل ذلك)

تعلّم المعلومات عن التعلم المُباشر الذي يمكن أن يتمّ إنتاجه:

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

الجهاز نفسه. الجهاز المعدل المحدد للمسؤولين عن الكلمات والبناء.

## 交付成果(شحن ذلك)

ويعرض فئة البيانات البديلة التي تم بناؤها في هذا المجال عملية كاملة:`code/bayes.py`中的代码只依赖Python 标准库,可端到端运行──TypeScript 移植版位于 `code/bayes.ts`، كما استخدم فقط Node 标准库

### 共先验(مُقبلات المُجْتَمِعَة)

عندما ينتمي الأولويات والخلفية إلى نفس النوع الموزع، فإن هذا الأولويات يسمى 共先验── مما يجعل تحديث الباييس على العدد بسيطًا: لا حاجة إلى قيمة عددية 积分، فإنه يمكن الحصول على اختتام الاختبار.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

هذا هو السبب في أنه مهم: لا يوجد تجربة سابقة، تحتاج إلى عينة مونت كارلو) أو التغيير في التوصيل)

贝塔分布 (Beta Distribution) هي الأكثر شيوعا في الممارسة التجارية.$\text{Beta}(a, b)$أظهار إيمانك في العوامل المحتملة، متوسط قيمة$a/(a+b)$.$a+b$越大,分布越集中(信心越强)

الوضع الخاص:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏好──
- $\text{Beta}(10, 10)$= القيمة القصوى تقع 0.5♦
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

لا حاجة إلى النقود، لا حاجة إلى الاختبار، فقط تحتاج إلى إضافة.

### 序贯贝叶斯更新(تحديث بايزي تسلسل)

يُفترض بييس أنّ التعلم الطبيعي يدعم التدريب.

مثال محدد: تقدير ما إذا كان واحد العملة عادلة.

**第 1 天：尚无数据。**
                       $\text{Beta}(1, 1)$بدأت، ليس لديك أي إفضلية
- متوسط التأهيل: 0.5
- قبل تجربة في [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- الدليل يظهر أن العملة الرقمية متجهة نحو الصواب

**第 3 天：又观察到 5 次正面、5 次反面。**
أن تكون ما حدث بالأمس هو ما حدث اليوم
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- سيتم تقييم البيانات الجديدة في التوازن الجديد إلى مكان أقرب إلى 0.5

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 ليس مهما.$\text{Beta}(1,1)$أخرج، مرة واحدة تستخدم كل 12 مرة على وجه الخصوص و 8 مرة على وجه الخصوص، سوف تحصل أيضا على نفس الشيء$\text{Beta}(13, 9)$ التطورات المتواصلة والتحديثات الجمهيرية على أسعار رياضية متساوية، ولكن التطورات المتواصلة لا تحتاج إلى تخزين البيانات الأصلية، ويمكن اتخاذ القرارات في كل خطوة.

هذا هو أساس إنتاج نظام التعلم الآلي على الانترنت.

### مع A/B 测试的联系(توصيل إلى اختبار A/B)

اختبار A/B هو شكل آخر من أشكال التأكيد على بيلياس.

场景:你在测试两种按颜色,版本 A(蓝色) و版本 B(绿色),想知道哪种可以获得更多点击──

بيبياس A/B 测试:

1. **先验。**إصداران من كل$\text{Beta}(1, 1)$لا يوجد أي تحديات
2. **数据。**الإصدار A:1000 مرة عرض فيها 50 مرات على كل مرة
3. **后验。**
   - أ: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$ متوسط القيمة = 0.051
   - ب: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$ متوسط القيمة = 0.066
4. **决策。**计算 $P(B > A)$، أي أن معدل تحويل الفعلي لـ B أعلى من احتمال A

解析计算 $P(B > A)$صعوبة جداً، لكن طريقة مونتكارلو تجعلها بسيطة

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

إذا$P(B > A) > 0.95$، على الإصدار على الإنترنت ب. إذا كان بين 0.05 و 0.95، فنتواصل جمع البيانات ب. إذا كان$P(B > A) < 0.05$, على الإصدار على الإنترنت A:

مقارنة مع التكرار A/B 测试
- الحصول على احتمال مباشر: B احتمال أفضل هو 97%
- لا يوجد أي اختلافات قيمة ولا يجب أن تكون هناك أي إمكانية لرفض الفرض الأصلي للوصول إلى التعبير
- يمكنكم مشاهدة النتائج في أي وقت دون زيادة معدلات الإيجابية المزيفة
- يمكن أن يدرج المعرفة السابقة (على سبيل المثال، يظهر الاختبار السابق معدل التحويل عادةً في 38%)

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(تمارين)

1. **多次检测。**تم إيجابية المرضى في اختبارات مستقلة واحدة، وبلغ معدل التأكد من اختبارين 99٪، ومرض من المرضين في واحد، وذلك بعد اختبارات أخرى.$P(\text{sick})$هل هذا هو المعدل؟ سوف يكون الاختبار الأول هو الاختبار الثاني

2. **平滑的影响。**كيف يتغير احتمالية الكلمات العالية عند تسهيل = 0، وعندما تظهر كلمة واحدة فقط في البريد العادي، ماذا يحدث؟

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) كخصائص.$P(\text{short} \mid \text{spam})$和 $P(\text{short} \mid \text{ham})$، و سوف تضمهم في النتائج التوقعات

4. **手算 MAP。**给定观测数据 ((10 مرات抛硬币中的7 مرات正面), استخدام $\text{Beta}(2,2)$قبل تجربة حساب احتمالات الصورة الصحيحة من خريطة  التقديرات،并 مع MLE  التقديرات$7/10$) مقارنة

### 提示(معلومات)

**练习 1。**调用 `bayes`1- الحصول على احتمالية الاختبار اللاحق بعد الاختبار الاول، واستخدام احتمالية الاختبار اللاحق مرة أخرى كإجراء الاختبار الاول.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`يجب أن تعطى نفس القيمة، تقارب 0.5

**练习 2。**لكل قيمة تخلق واحدة `NaiveBayes(smoothing=s)`، على نفس البيانات التدريب ، ومطبوعة الخاصة بهم`top_words` عندما يكون قيمة الموازاة 0 ∙، فإن احتمالية الكلمات التي لم تظهر أبداً في البريد المزخرف 0 ∙، لذلك لا يتم تحديد عددها ∙

**练习 3。**统计垃圾邮件和正常邮件中各有多少条短消息,分为各自类别的消息总数,并分为`predict`إضافة إلى هذا النسبة من العدد المقابل. تحقق من كل فئة تحت احتمالاتها وإذا كان 1.

**练习 4。**لـ$\text{Beta}(\alpha, \beta)$قبل تجربة، خريطة  تقديرات$\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$. . . .$h = 7$.$n = 10$، يجب أن يكون النتيجة بين MLE ٠.٧) والعدد الأول ٠.٥)

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- باستخدام الاختبار الطبي مثالات جعل تفسير مرئي
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- صلة بـ "باييس" و"موديل التعرف"
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- مع كود Python 免费贝叶斯统计书籍
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- تحقيق المنتجات ومناظر تطبيق مختلف التغيرات
