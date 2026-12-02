# Bayes teoremi

> 概率, beklentilerinizi anlatır; Bayes teorisi, yeni bilgilerden nasıl öğrendiğinizi anlatır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

-  Bayleş teorisi, ön deney ≠ görünüş ve kanıt hesaplama sonrası deney olasılığı
- Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çıktı, Çı, Çıktı, Çı, Çı, Çı, Çıktı.
- MAP'ı açıklamak için en büyük olasılık tahminini (MLE) ile en büyük son deney tahminini (MAP) açıklamak için en büyük olasılık tahminini (MAP)
- kullanın: WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB

## 问题(Problem)

Bir tıbbi testi için doğru oran %99'dur. Sonuçlarınız olumlu.

Çoğu insan 99% diyecektir. Gerçek cevap bu hastalığın nadir olmasına bağlıdır. Eğer her 10.000 kişiden sadece 1 kişi hastalanırsa, olumlu sonuçların tedavisi için hasta olma olasılığı sadece %1'dir.

Bu bir beyin dönüşümü değil, Bayes'in teorisi. Her bir çöp posta filtresi, tıbbi teşhis sistemi ve ölçümsel belirsizlik makinesi öğrenme modeli, bu tür bir teorisi kullanır: Bir inançtan çıkmak, kanıtları gözlemlemek, sonra inançları yenilemek.

Bu konuyu anlamamak, bir makine öğrenme sistemi oluşturmakla ilgili yanlış bir anlayışın ortaya çıkmasına yol açar, yanlış değerler belirler ve aşırı güvenli tahminler verir.

## 概念(Konsep)

### Birleştirilmiş olasılıktan Bayes'e kadar.

第 06 课已介绍,条件概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

Görevi:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

İki ifade aynı molekülün içindedir:$P(A \text{ and } B)$❖ onları yeniden düzenlemek:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

İşte Bayes'in sonucu: dört boyut, bir eşitlik.

### Dört bölüm)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证项 $P(B)$起归一化作用──全概率公式ı ile başlatabilir:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (Tıbbi test örneği)

某病每10,000人中影响 1人──检测准确率为99%(能检出99%患者,假阳性率为1%)──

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

%1'e kadar değil. İlk deneylerin çoğunluğu. Hastalık nadir olduğunda, test doğru olsa bile, olumlu sonuçlar da sahte olumlu olarak görülür.

### 垃垃圾邮件过示例(Spam filtre örneği)

"Lotteri" kelimesini içeren bir e-posta aldın mı?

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

Bir kelime oranı %30'dan %95.5'e doğru yükseltilmiştir.

### 朴素贝叶斯:独立性假设 (Bayan'ın bağımsızlık varsayımını)

Basitçe Beyaz'ın, tüm özelliklerin bağımsız olduğunu ve bu nedenle yöntemin çeşitli özelliklere yayıldığını varsaydı:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现不独立──"Yeni"与"York" 相关)──但是这种假设在实践中效果显著好,因为分类器只需要对类排序,而不必产生校准后的概率──

Tüm sınıfların分母 aynı olduğu için, sadece molekülleri karşılaştırarak,分母'i göz ardı edebilirsiniz:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类──

### Maksimum似然估计 (MLE)

 nasıl eğitim verilerini elde edebilirsiniz $P(\text{feature} \mid \text{class})$- Sayıları.

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

İşte MLE: Seçim gözlem verisini en olası ortaya çıkan parametreler değerini oluşturur.

问题是:如果某词从未出现在训练垃圾邮件中,MLE就会赋予它零概率――一个未见词就会使整个乘积归零――拉普拉斯平滑可以解决这个问题:

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

√1'ye her sayı ekle, √0'ye oranı 0' olsun.

Tüm eğitim haberleri içinde hiç ortaya çıkmamış kelimeler, kelimeler arasında bulunmuyor.`predict`Bunu atlayacağım çünkü iki sınıf için hiçbir kanıt vermiyor.

### Maksimum a posteriori,MAP)

MLE 问: hangi parametreler en üst düzeyde kullanılabilir ?$P(\text{data} \mid \text{parameters})$- Ne ?

MAP 问: hangi parametreler en üst düzeyde kullanılabilir ?$P(\text{parameters} \mid \text{data})$- Ne ?

Bayes'in teorisine göre:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

MAP, parametre kendisini önlemlere katmaktadır. Eğer parametre daha küçük olması gerektiğini düşünüyorsanız, daha büyük sayısal değerlerin önlemlerini ifade etme inancını kullanın.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 (Bayesian vs. frequentist: pratik fark)

频率学派(Frequentist) parametreyi sabit bilinmeyen bir miktar olarak görür.

Bayesçe) dağılım gösterimleri için parametre kullanırlar.

构建机器学习系统时, ikisinin gerçek farkları aşağıdakiler:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

Çoğu üretim ortamında makineler öğrenme sıklıklı okul yöntemlerini kullanır.

### 贝叶斯思维为何对机器学习重要 (Bayez düşüncesi neden ML için önemlidir)

Bu tür bağlantılar sadece bir şey değil:

**先验就是正则化。**权重的高斯先验对应 L2 正则化,拉普拉斯先验对应 L1── her zaman 正则化项ime katıldığında, kendi beklediği parametreleri Beyaz'ın bir şekilde ifade etmelisin.

**后验表示不确定性。**Tek tahmin olasılığı, modelin tahmin hakkında ne kadar fazla bilgi sahibi olduğunu söyleyemez.$P(\text{spam})$0.8 ile 0.95 arasında.

**贝叶斯更新就是在线学习。**Bugünün sonucunda olan deneyimler yarının önucusudur. Yeni verileri gördüğünde, yeni inançlar artır, sıfırdan yeniden eğitilmeye gerek kalmaz.

**模型比较也是贝叶斯式的。**Bayes Bilgi Kuralları (BIC) 边缘似然 (Marginal Probability) 及 Bayes因子 (Bayes Factor) 均用贝叶斯推理在模型之间做选择,同时避免过拟合──

```figure
bayes-update
```

## 动手实现(Build It)

### 第 1 步:贝叶斯定理函数(Adım 1: Bayes teoremi işlevi)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第 2 步:朴素贝叶斯分类器(Adım 2: Naive Bayes sınıflandırıcısı)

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

Sayı olasılığı önlemek için aşağı sıfırlanmak. Birçok küçük olasılığın çarpması, sonuç küçük veya yükselme noktaları sayısını ifade edemez.

### 第 3 步:垃圾邮件数据训练(Adım 3: Spam verileri eğitmek)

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

### 第4 步:检查学得的概率(Adım 4: Öğrenilen olasılıkları incelemek)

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

## 实际应用(Use It)

Sikit-learn  üretime yararlı basit bir uygulama sunar:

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

算法相同──CountVectorizer 负责分词和构建词表──MultinomialNB 内部处理平滑和对数概率──你从零编写的版本用40 行实现了同样的功能──

## 交付成果(Gemiş Yap)

Bu yapılandırılmış NaiveBayes sınıfı, tüm süreci göstermiştir:分词、带拉普拉斯平滑的概率估算,以及对数空间预测──`code/bayes.py`İçinde kod sadece Python standart kitlesine bağlıdır, biten bitene kadar çalıştırılabilir.`code/bayes.ts`, aynı zamanda sadece Node 標準庫を kullanmak

### 共先验(Konkügat Öncüleri)

İlk ve son deney aynı dağılımcı bir gruba ait olduğunda, bu ilk deney 共先验── olarak adlandırılır. Bu da, 代数 üzerinde yeni bir gelişme yapmasını sağlıyor.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

Bu neden önemlidir: herhangi bir ortak ön deney yoktur, sadece iki sayı yenilemek gerekir.

Beta dağıtım) uygulamada en yaygın ortaklık önlemidir.$\text{Beta}(a, b)$Probabilite parametrelerine inancınızı göstermek, ortalama değer olarak $a/(a+b)$- Evet.$a+b$越大,分布越集中(信心越强)

贝塔先验的特殊情况:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏见──
- $\text{Beta}(10, 10)$= 峰 değeri 0.5 ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                                  
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

Ne de bir tane, ne de bir tane, sadece bir tane daha.

### 序贯贝叶斯更新(Sequential Bayesian Updating)

Bayes, doğal destekleme sürecini sürdürmeyi­ne öne sürdü. Bugünün sonucunun yarınun sonucuna dönüşmesi. Gerçek sistem, tüm tarihi verileri yeniden işleme gereksiniminden ötürü büyütme öğrenmesidir.

具体例: bir kârın adil olup olmadığını tahmin etmek

**第 1 天：尚无数据。**
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\text{Beta}(1, 1)$Başlayın. Sen hiç tercih etmiyorsun.
- Ön deneme ortalama değer:0.5
- Önceki deneyimler [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- Dolayısıyla , para birimi doğru yönde hareket ediyor .

**第 3 天：又观察到 5 次正面、5 次反面。**
Dünki sonu bugünki sonucu olarak değerlendirelim.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- Yeni veri , 0.5'e yakın bir yere geri dönecek .

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 önemli değil.$\text{Beta}(1,1)$Bir kez, 12 defa tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar tekrar$\text{Beta}(13, 9)$◊ her aşamada kararlar verebilmesi için, her aşamada orijinal verileri depolamak gerekmez.

Bu, üretim makineler öğrenme sisteminin temelini oluşturur.

### A/B 测试的联系(A/B Testing bağlantısı)

A/B test, Bayes'in önerisinin başka bir göstergesidir.

场景:你在测试两种按颜色,版本 A(蓝色) 和版本 B(绿色),想知道哪一种能获得更多点击──

贝叶斯 A/B 测试:

1. **先验。**İki versiyon var .$\text{Beta}(1, 1)$Başlayın, hiç önde gelen yok.
2. **数据。**版本 A:1000 defa gösterimden 50 kez klik...
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$△ ortalama değer = 0.051
   - B: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△ Ortalama değer = 0.066
4. **决策。**计算 $P(B > A)$, yani B'nin gerçek dönüşüm oranı A'nın olasılığından daha yüksek.

解析计算 $P(B > A)$Çok zor ama Monte Carlo'nun yöntemini basitleştir:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

Eğer $P(B > A) > 0.95$,B. if between 0.05 and 0.95  arasında ise, verileri toplamaya devam edelim.$P(B > A) < 0.05$, Online sürüm A:

Ocak okulda yapılan A/B testlerin avantajları:
-  get direct 概率 陈述: B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B B BB BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB
- 没有 p 值的差义,也不必绕绕着无法拒绝原假设来表达
- Her zaman sonuçları kontrol edebilirsiniz, yanlış oranı arttırmadan.
- İlk deneylerde de dönüşüm oranı genellikle %3'den %8'e kadar olduğunu göstermektedir.

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(Eğitimler)

1. **多次检测。**某 hasta iki bağımsız testte ortalama olumlu gösterdi.$P(\text{sick})$İlk testin sonucunda ikinci testin önucusu olarak görülecek.

2. **平滑的影响。**Bölüm 0.01 ̊ 0.1 ̊ 1.0 ̊ 10.0 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊                                                                                                                       

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) 作为特征──从训练数据估计 $P(\text{short} \mid \text{spam})$和 $P(\text{short} \mid \text{ham})$, ve onları tahmin puanlarına dahil edecektir.

4. **手算 MAP。**给定观测数据(10 kez抛硬币中7 kez正面),使用 $\text{Beta}(2,2)$Önceki deney hesaplama  MAP  tahminleri  MLE  tahminleri                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $7/10$) karşılaştırmak

### 提示(İşaretler)

**练习 1。**调用 `bayes`Birinci kez elde edilen ilk deneme sonrası test olasılığı, tekrar bu sonraki test olasılığı olarak tekrar kullanılır.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`Aynı değer, yaklaşık 0.5'e yakın vermeli.

**练习 2。**Her değer için bir tane oluştur .`NaiveBayes(smoothing=s)`Aynı veri üzerinde eğitim, ve kendi başlarına basmak`top_words`◊ 0'da sıradan bir değere sahipken, hiç çöp postalarında ortaya çıkmamış kelimelerin olasılığı 0'dur, bu nedenle sayısına karşı tanımlanmamıştır.

**练习 3。**统计垃圾邮件和正常邮件中各有多少条短消息,分别分为各类信息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为各类短消息总数,并分为`predict`Ortalama oranı oranı oranı ile birlikte. Her sınıfın altındaki iki olasılığın 1 olup olmadığını kontrol et.

**练习 4。**- Evet .$\text{Beta}(\alpha, \beta)$Önceki deney,MAP  tahminleri$\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$- Evet.$h = 7$- Evet.$n = 10$Sonuçlar MLE  0.7) ile öncesindeki  0.5) arasında olmalıdır.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- Tıp testi örnekleri kullanmak için görülebilir açıklama
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- 朴素贝叶斯 ve onun ayırt etme modeline ilişkisi
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- Python kodları ile birlikte ücretsiz Bayes istatistik kitapları
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- Üretim ve değişkenlerin uygulanabilirlik sahnesini gerçekleştirmek
