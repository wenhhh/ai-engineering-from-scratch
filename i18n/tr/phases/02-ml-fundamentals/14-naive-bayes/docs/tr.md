# 朴素贝叶斯 (Naive Bayes)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- Çizgilik (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) (s) () () (s) () (s) () () (s) (s) (en) (s) (s) (s) (en) (en) (s) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)) (en)) (en)))) (en)
- 解释简单独立性假设为什么在数学上不成立,但在实践中能产生正确的类排序
- Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme: Gösterme:
- Yüksek seviyede nadir veriler ile basit Bayes ile mantıklı geri dönüş (Logistic Regression) karşılaştırıldığında, bu farklılıkların açıklanmasını sağlayan farklılıkların ölçüleri

## 问题(Problem)

Metin sınıflandırma: Postaları çöp posta ve normal posta olarak ayırmak, müşteri yorumlarını olumlu ve olumsuz olarak ayırmak, iş teklerini farklı sınıflara dağıtmak gerekir.

Bu nedenle, bu konudaki çoğu sınıflandırmacı zorluklarla karşı karşıya kalıyor.

Basitçe işlenebilir. Matematik olarak yanlış bir varsayım yapar: belirli sınıflardan sonra, her özellik birbirinden bağımsızdır, ancak özellikle eğitimden daha küçük bir zaman içinde, yazılım sınıflarında daha zeki bir modelde kazanabilir.

Yanlış bir varsayımın iyi bir tahminle sonuçlanabileceğini anlamak, makine öğrenmesinin temel bir prensibini öğrenmenize yardımcı olacaktır: En iyi model en doğru model değil, veriye en iyi tarafsızlık ve tarafsızlık ile karşılaştırılan bir modeltir.

## 核心概念(Köncept)

### Bayes teoremi, hızlı inceleme)

贝叶斯定理将条件概率反转:

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

Biz ihtiyacımız var .`P(class | features)`, yani belirli bir dosyada sözcüklerin ardından, dosya bir sınıfın olasılığına aittir.
- `P(features | class)`Bu kelimelerin bu kategoriye ait olduğunu görebilirsiniz.
- `P(class)`:类别的先验概率(Perior), örneğin genel olarak çöp postalarında çok sık görülür.
- `P(features)`:证据(Evidence), tüm sınıflara eşit, bu nedenle karşılaştırma göz ardı edilebilir

`P(class | features)`En iyi sınıf kazanmak.

### 朴素独立性假设 (Sırıltılı bağımsızlık varsayımı)

精确计算 `P(features | class)`需要估计所有特征共同出现的联合概率──若词表含10,000个词,需要估计覆盖$2^{10{,}000}$Bu mümkün değil.

朴素假设是:给定类别后,每个特征都条件独立 (Böyünsel olarak Bağımsız)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

Artık bir çözülemez bir dağılım değerlendirmek yerine değerlendirmek.$n$个简单单特征分布, her biri sadece sayılmalıdır.

Bu varsayım açıkça doğru değildir. Bu varsayım herhangi bir dosyada, makine ile öğrenme ile bağımsız değildir. Ancak sınıflandırma doğru olasılık tahminine ihtiyaç duymaz, tersine doğru sıralamaya ihtiyaç duyar. Hangi sınıfın olasılık en yüksek olduğu.

### Neden hala geçerli?

Üç nedeni var:

1. **排序比校准更重要。**Klas sadece birinci sırada yer almak zorunda.$P(\text{spam}) = 0.99999$,分类器仍然会正确选择垃圾邮件──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

2. **高偏差、低方差。**独立性假设 (Büyük bir bağımsızlık varsayımı) bir güçlü öncüdür, modelin yapımına bağlanmayı, aşırı uyumlu olmayı önler.

3. **特征冗余会抵消。**相关特征提供冗余证据,分类器会重复计数,但对正确类别也会重复计数――如果机和学习总是出现,都为科技 (科技)类提供证据――朴素贝叶斯 (NB) 计算两次,但也为正确类计算两次――

Dördüncü pratik neden de vardır: basit Bayes çok hızlıdır. Eğitim sadece bir kez veri istatistik frekansından geçmek, tahmin sadece bir matraj çarpması, birkaç saniye içinde bir milyon makale üzerinde eğitim tamamlayabilir. Bu hız, yavaş model kullanırken daha hızlı, daha fazla özellik toplamaya çalışabilir, daha fazla deney yapabilir.

### 逐步推导数学过程(Matematika Adım Adım)

Bu yüzden, bu konuda bir örnek var. İkili sınıf var: İspak posta ve normal spam olmayan posta.

訓練データ:
- Çöp postaları 提及 free 80 次、money 60 次、meeting 10 times,共 150 个词
- Normal Mail 提及 free 5 次、money 10 次、meet 100 kez,共 115 个词
- %40'ı çöp posta, %60'ı normal posta.

                                                                                                                                                                                                                                                              $\alpha=1$):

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

Yeni posta içermektedir. 2 kez bedava. 1 kez para. 0 kez toplantı.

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

İpci postaların büyük bir avantajı var. İkili kez serbest ortaya çıkması, İpci postaların desteklendiğine dair güçlü bir kanıtıdır.$0 \cdot \log P$❖ Birçok basitçe ifade edilen kelimeler arasında, ortaya çıkmamış kelimeler hiçbir etkisi yoktur.

### 三种变体 (Üç Variant)

Basitçe üç biçim vardır, her biri`P(feature | class)`Yapım biçimi farklı.

#### Çoklu Naif Bayes)

Bu özellikler, en uygun olarak, karakterler için metin verilerine göre, bir sözcük frekansı veya TF-IDF değerini oluşturur.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`Bu değişim, metin sınıfının ana gücüdür.

#### 高斯朴素贝叶斯 (Gaussian Naive Bayes)

Her bir özellik, normal bir dağılım için oluşturulur, en uygun sürekli özellikler.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

Her sınıfın her özelliğinin ortalama değer ve farklılıkları vardır.

#### 伯努利朴素贝叶斯 (Bernoulli Naive Bayes)

Her bir özellik biçimini iki değerli, ortaya çıkma veya eksikliği ifade ederek, en uygun kısa metin veya iki değerli özellik biçimi olarak oluşturmak.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

Bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kelime ortaya çıkmamışsa, bir kanıt olarak görülecekti.

### Çeşitli değişkenlerin kullanımı için zaman

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### 拉普拉斯平滑(Laplace Düzeltme)

Eğer bir kelime test verilerinde ortaya çıkarsa, fakat bir tür eğitim verilerinde ortaya çıkmazsa, ne olur?

- Ne zaman?`P(word | class) = 0/N = 0`△乘积中一个零就会让 △`P(class | features) = 0`Diğer kanıtlar ne olursa olsun, tek bir görünmeyen kelime tüm tahminleri yok eder, bu sınıfı destekleyen çok sayıda kanıt bile olsa.

拉普拉斯平滑                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `alpha`, genellikle 1 .

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时,每个词至少有一个很小的概率──测试邮件中出现discombobulate(使困惑) artık çöpe gönderilen posta概率ı sıfırdan düşmesin──平滑具有贝叶斯解释:

Daha büyük alfa daha güçlü, daha düzenli, daha dağılımlı, daha küçük alfa daha fazla veri gösterir. Alfa, düzenlenme gerektiren süperparamantaldır.

alfa'nın etkisi:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef: Hedef:

Yüzlerce 1'den küçük olasılığı çarpmak, yüzeysel noktayı aşağı yukarı çıkaracaktır.

 çözüm, sayısal alan çalışmaları, 概率ı sayısal olarak değiştirir:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

Bu tahmin bir nokta haline geldi:

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

矩阵乘法'nın basit Bayes'in tahmininin bu kadar hızlı olmasının nedeni budur: tek katlı bir doğrusal modelle aynı işlemleri gerçekleştirir.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs. Logistik Geri Dönüş)

Bu iki metin de bir metin için kullanılır.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则: From Simple Base Start. Eğer veri yeterli ise, NB 性能 platform dönemiye girerse, yeniden kullanılır.

### 分类流水线(Klasifikasyon boru hattı)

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

 Pratikte, biz, çok küçük olasılıkları çarpıtmak yerine, çok küçük olasılıkları çarpıtmak için sayısız uzayda hesaplarız:

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(Build It)

`code/naive_bayes.py`中的代码从零实现多数NB 和高斯式NB──

### Çoklu (çoklu)

0'dan gerçekleştirme adımları:

1. **fit(X, y)**: her sınıf için istatistik özellikleri sıklığı, yapıştırma, sayı olasılığı hesaplama, sınıf önlemleri, yani sınıf sıklığı karşı sayı,.

2. **predict_log_proba(X)**: her örnek için, tüm sınıflar için hesaplama$\log P(\text{class})$Üstteki şeyler$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**: Return to en yüksek sayı olasılığı sınıfı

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

关键认识是: 拟合完成后,预测只是矩阵乘法加偏置――

### 高斯朴素贝叶斯 (GaussianNB)

Sürekli özellikler için, her sınıfın  her özellikin ortalama değerinin ve farkının tahmin edilmesi:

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

预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预测 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预 预

### 演示:文本分类(Demo: Metin sınıflandırması)

代码生成模拟两类文章的合成词袋数据:科技文章与体育文章──各类都有不同的词频分布,多数NB 使用词计数分类──

合成数据的构造如下:创建 200个词,即特征列──第 039个词在科技文章中高频、体育文章中低频;第 80119个词在体育文章中高频、科技文章中低频;第 4079个词在两类中均为中等频率──这样模拟真实情况:一些词是强类指示,另一些只是噪音──

### 演示:连续特征(Demo: Sürekli Özellikler)

Kodu oluşturmak Iris'e benzer veriler içerir, 3 kategoriyi içerir, 4 özellik ve yüksek ︎ GaussianNB her sınıfın ortalama değer ve eşit farkı sınıfı kullanır. Her sınıfın farklı merkezleri vardır.

代码还演示:
- **平滑比较：**farklı alfa trenings Multimomyal NB, düzleme gücünün doğru oranın etkisini göstermek için kullanılmıştır.
- **训练规模实验：**Eğitim verileri 20'den 1600'e kadar arttığında, NB'nin doğru oranı nasıl gelişebilir.
- **混淆矩阵（Confusion Matrix）：**△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                                 

### 预测速度(Önüm süresi)

朴素贝叶斯预测是矩阵乘法──对而言$n$个样本,$d$个特征和 $k$个类别:
- MultinomialNB:一次矩阵乘法 $(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- GaussianNB:$n \cdot k$PDF 計算, her seferinde$d$个特征 = $O(n \cdot d \cdot k)$

KNN KNN KNN KNN KNN KNN KNN KNN KNN KNN KNN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KN KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK

## 实际应用(Use It)

İki çeşit varyasyon kullanın.

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım  Kullanım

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

`naive_bayes.py`Orta kod aynı veriler üzerinde doğruluğunu doğrultmak için sıfırdan gerçekleştirilen ile karşılaştırılır.

### TF-IDF &quot;Pok素贝叶斯&quot;

Orijinal kelime sayımı her kelime her kez ortaya çıkmak için aynı ağırlık verir. Ancak is等常见词在每个类中都频繁出现,不携带信息──词频逆文档频率 (Term Frequency - Inverse Document Frequency,TF-IDF)

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF 負の値, bu nedenle MultinomialNB için uygundur. TF-IDF + MultinomialNB, genellikle 10.000'den az bir veri kümesi üzerinde yapılan eğitimlerde daha karmaşık modellerden biridir.

### Kısa metin için BernouliNB kullanılır)

推文、短信和聊天消息等短文文 için,BernoulliNB 可能优于多音式NB。短文本中的词数量很低,多音式NB 基于频率信息的信息因此噪音较大──BernoulliNB 仅关心是否出现,对短文本更可靠──

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

CountVectorizer'ın `binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行,但看到的是并非为其设计的计数数据──

### 校准朴素贝叶斯概率(Kalibrasyon NB Muhtemelenlikler)

NB'nin olasılığı kurumsal olarak daha farklıdır.$P(\text{spam}) = 0.95$时, gerçek olasılık sadece 0.7 olabilir. Eğer güvenilir olasılık tahminleri gerekirse, örneğin değer belirleme veya diğer model kombinasyonları ile, sklearn'ın Kalibrasyon sınıflandırıcısıCV'yi kullanabilirsiniz:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

Bu, NB'nin orijinal puanlarına uygun bir mantık geri dönüşü sağlayan bir verifiyle elde edilen olasılıkların gerçek sınıf frekansına daha yakın olmasıdır.

### 常见陷(Common Gotchas)

1. **负特征值。**MultinomialNB 要求特征非负. Eğer bazı ayarlarda TF-IDF veya standartlandırma özellikleri gibi negatif değerler varsa, GaussianNB veya平移特征使之正应改用.

2. **零方差特征。**GaussianNB farklılıkları ayırmak için. Eğer bir özellik bir sınıfta farklılıklarda sıfır, yani tüm değerler aynı ise, olasılık hesaplama başarısız olacaktır.

3. **类别不平衡。**Eğer %99'u normal bir posta ise, önce yap.$P(\text{not-spam}) = 0.99$会强到压倒似然证证──手动设置类别先验,或使用 sklearn 的类_prior 参数──

4. **特征缩放。**MultinomialNB  hesaplama tabanlı, küçülmeye gerek yok; GaussianNB                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-naive-bayes-chooser.md`Seçim: Seçim 变体 变体 决策技能
- `code/naive_bayes.py`: Zero'dan MultinomialNB'yi GaussianNB'ye karşı gerçekleştirmek,

### 朴素贝叶斯何时失效 (Bayes'in başarısız olduğu zaman)

bağımsızlık varsayımları yanlış sıralamalara yol açtığında, sadece yanlış olasılıklarda değil, NB'de başarısız olur.

1. **强特征交互。**Eğer sınıf iki özelliklerin birleştirilmesine bağlıysa, örneğin异或XOR modeli gibi herhangi bir tek özellikten değil, NB tamamen kaçar.

2. **高度相关且证据相反的特征。**Eğer A özellikleri  çöp postaları , B özellikleri  normal postaları , ancak A ile B  tamamen ilişkili, gerçekte her zaman aynıdır, NB ,                                                                                                                                                                                                                                         

3. **非常大的训练集。**Bilgi yeterli olduğunda, mantıksal geri dönüş ve diğer ayırt etme modelleri gerçek kararların sınırlarını öğrenebilir, NB'yi yener.

實踐中,這些失效模式在文本分类中很少见──文本特征多、单特征弱,獨立假设造成的差異往往相互抵消──文本分类中很少见──文本特征多、单特征弱,独立性假设造成的差異往往抵消── yalnızca az sayıda güçlü ilişkili özelliklerin 表格数据 için, öncelikli olarak mantıklı geri dönüş veya ağaç modeli olarak düşünülmelidir──

## 练习(Eğitimler)

1. **平滑实验。**Metin verilerinde alfa olarak 0.01 ̊0.1 ̊1.0 ̊10.0 ̊100 ̊                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

2. **特征独立性检验。**選一真文本資料集,挑選兩個明显相关的词,例如機械和學習──計算 計算 $P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$,与 $P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$Özgürlük varsayımının büyük bir hatası var mı?

3. **伯努利实现。**扩展代码,加入 BernoulliNB 类──将词袋转换为二元形式,表示出现或缺席,在文本数据上与多边数NB比较准确率──伯努利何时获胜?

4. **NB 与逻辑回归。**Metin verilerinde eğitim ikili, 100 eğitim örneğinden 10.000'e kadar yavaş yavaş artmıştır.

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练 MultinomialNB,精确率和召回率评估,而不仅仅是精确率――为什么?

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html): 三种变体及数学细节
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf)Birçoğu: Birçoğu ile Bernuli metin modelinin klasik karşılaştırması
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf): için metin 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf): kanıt NB  daha az veri altında  daha hızlı mantıksal geri dönüş
