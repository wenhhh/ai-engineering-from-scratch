# 什么是机器学习 (Machine Learning nedir)

> 机器学习 (机器学习,ML) bilgisayarın, insan tarafından yapılmış yazma kuralları yerine, veriler içinde bulma biçimlerini bulmasına izin ver.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 1：数学基础（Math Foundations）
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- 解释监督学习、无监督学习与强化学习的区别,并判断给定问题适合哪种学习方式的学习
- Azami: 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0
- 区分分类与归归任务, her görev için uygun bir kayıp işlevi seçmek
- Bir iş sorununun makine öğrenmesine uygun olup olmadığını belirlemek, belirleme kuralları ile çözülmek için daha uygun mu?

## 问题(Problem)

Bir çöp posta filtresi inşa etmek istersin.  geleneksel uygulama oturup yüzlerce kural yazmaktır.  Eğer posta  ücretsiz para gönderme  içerirse, çöp posta olarak işaretlenir.  Eğer 感叹号 3'den fazla ise, çöp posta olarak da işaretlenir. Birkaç hafta süren bir yazma kuralları, çöp posta gönderen kişi sözcüklerini değiştirir.  Kurallar geçerli oldu, sadece daha fazla kural yazmak istiyorsun, bu yüzden döngü, sonsuz bir sona ermez.

Bu süreci makine öğrenimi tersine çevirir. Kural yazmayı bırakıp, binlerce etiketli posta ile bilgisayarı yaratmak için, kendi kendine kural bulmasına izin ver.

Yazım kurallarından  dönüşüm  veri içinden öğrenmeye , işte makineler öğrenmesinin merkezi                                                                                                                                                                                                                                                  

## 概念(Konsep)

### Data ve non-regular中学习 (Kötü Kurallar değil, Verilerden Öğrenmek)

傳統編程與機學習相反的方向解決問題──

```mermaid
flowchart LR
    subgraph Traditional["传统编程（Traditional Programming）"]
        direction LR
        R[规则] --> P1[程序]
        D1[数据] --> P1
        P1 --> O1[输出]
    end

    subgraph ML["机器学习（Machine Learning）"]
        direction LR
        D2[数据] --> P2[学习算法]
        O2[预期输出] --> P2
        P2 --> M[模型 / 规则]
    end
```

傳統編程:你编寫规则,程序将规则应用于数据,产生输出──

机器学习:你提供数据和预期输出, algoritma bulma kuralları

 model                                                                                                                                                                                                                                                             

### 机器学习的三种类型 (Makine Öğrenimi Üç Türü)

```mermaid
flowchart TD
    ML[机器学习] --> SL[监督学习]
    ML --> UL[无监督学习]
    ML --> RL[强化学习]

    SL --> C[分类]
    SL --> R[回归]

    UL --> CL[聚类]
    UL --> DR[降维]

    RL --> PO[策略优化]
    RL --> VL[价值学习]
```

**监督学习（Supervised Learning）**:You have input and output matching data, model learning from input to output mapping―
- Burada kedi veya köpek fotoğrafları için 10.000 张 işaret vardır, onları ayırt etmeyi öğrenir.
-  Burada ev özellikleri ve fiyatları vardır,学会预测价格──

**无监督学习（Unsupervised Learning）**Sadece giriş, etiket yok, model kendi kendine yapı bulur.
- Burada 10.000 kişilik bir müşteri alım kaydı bulunmaktadır.
- Burada 1.000 维'lik bir veri noktası vardır ve yapı saklanırken 2 维'ye düşer.

**强化学习（Reinforcement Learning，RL）**Akıllı vücut (Agent) çevre içinde hareket eder, ödüllendirir veya cezalandırır.
- Bu oyunu oynayın, +1 kazandınız, -1 kaybettiğinizde, kendi stratejinizi düşünün.
- Bu makineli kolunu kontrol et, nesneyi ele geçir.

Gerçekte, inşa ettiğiniz sistemlerin büyük bir kısmı kontrol öğrenimi kullanıyor. Kontrolsüz öğrenim, önceden işleme ve keşif için kullanılıyor.

### Üç büyükten öte)

Yukarıdaki üç tip sınır tanımlanır, ancak gerçekte makineler öğrenme her zaman birçok düşünceyi birleştirir.

**半监督学习（Semi-supervised Learning）**Küçük miktarda etiketsiz veri ve büyük miktarda etiketsiz veri kullanın. Örneğin, 100 tane etiketsiz tıbbi görüntü ve 100.000 tane etiketsiz görüntü olabilir.

- **标签传播（Label Propagation）：**図図の図を図に図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図を図に図に図を図に図を図に図を図に図を図に図を図に図を図に図に図を図に図を図に図に図を図に図を図に図に図を図に図を図に図に図を図に図を図に図に図を図に図を図に図を図に図を図に図を図に図を図に図に図を図に図を図に図に図を図に図を図に図を図に図を図に図を図を図に図を図に図に図を図に図を図を図を図のない 図に図に図に図を図を図に図を図を図に図を図に図を図を図に図に図に図を図を図に図に図に図を図を図に図に図に図を図を図に図に図に図に図を図を図に図に図を図に図に図に図を図に図に図を図を図に図に図に図を図に図に図に図を図に図に図に図に図に図を図を図に図に図を図に図を図に図に図に図に図に図を図に図に図に図を図に図に図に図に図に図に図を図に図を図に図に図を図に図に図を図を図に図に図に図に図に図に図を図に図に図に図に図に図に図を図を図を図に図に図に図を図に図に図を図に図に図に図に図に図に図に図に図に図に図に図に図に図を図に図に図に図に図を図に図に図に図に図に図に図を図に図に図に図
- **伪标签（Pseudo-labeling）：**Önceden etiketli veri eğitimi modeli kullanın, sonra da onu öngörürken etiketsiz veri etiketlerini kullanın, son olarak tüm verileri yeniden eğitin.
- **一致性正则化（Consistency Regularization）：**Model aynı giriş ve hafif rahatsız edici sürümlere aynı tahminleri vermektedir.

**自监督学习（Self-supervised Learning）**Verilerin kendiliğinden yapılandırma kontrol sinyalleri, tamamen yapay etiket gerekmez.

- **掩码语言建模（Masked Language Modeling，BERT）：**藏句中 15% 的词,训练模型预测缺失词──标签 来自 原文──
- **对比学习（Contrastive Learning，SimCLR）：**Bir görüntü için iki güçlendirilmiş sürüm oluşturur, eğitim modeli onları aynı görüntüden tanımlarken diğer görüntülerin güçlendirilmiş sürümlerinden ayırır.
- **下一词元预测（Next-token Prediction，GPT）：**根据前面所有词预测 下一个词──每篇文本文档都能成为训练样本──

Bunlar üç büyük türden bağımsız değil, ancak denetim ve denetimsiz düşünce stratejilerini birleştirerek yapılmıştır. Teknik açıdan bakıldığında, denetim öğrenimi denetim öğrenmesine aittir.

### 分类与归归 (Klasifikasyon vs. Geri dönüş)

Bu, öğrenme denetlemesinin iki büyük görevi.

| 维度 | 分类（Classification） | 回归（Regression） |
|--------|---------------|------------|
| 输出 | 离散类别 | 连续数值 |
| 示例 | “这封邮件是垃圾邮件吗？” | “这套房子的价格会是多少？” |
| 输出空间 | {猫, 狗, 鸟} | 任意实数 |
| 损失函数 | 交叉熵（Cross-entropy）、准确率（Accuracy） | 均方误差（Mean Squared Error，MSE）、平均绝对误差（Mean Absolute Error，MAE） |
| 决策 | 类别之间的边界 | 拟合数据的曲线 |

                                                                                                                                                                                                                                                              

Bazı sorunlar bir bakış açısından ortaya çıkabilir.

### 机器学习工作流(ML İş Akışı)

Hangi algoritma kullanıldıysa kullanılsın her bir makine öğrenme projesi aynı su akışını takip eder.

```mermaid
flowchart LR
    A[收集数据] --> B[清洗与探索]
    B --> C[特征工程]
    C --> D[划分数据]
    D --> E[训练模型]
    E --> F[评估]
    F -->|尚未达标| C
    F -->|达到要求| G[部署]
    G --> H[监控]
    H -->|性能下降| A
```

**收集数据（Collect Data）**: orijinal verileri toplamak. Daha fazla veri genellikle daha iyidir, ancak kalitesi miktardan daha önemlidir.

**清洗与探索（Clean & Explore）**Bu adım genellikle proje toplam zamanının %60~80%'ini oluşturur.

**特征工程（Feature Engineering）**::Düzgün verileri model kullanılabilir özelliklere dönüştürmek. Örneğin, güncelleşimi birkaç gün dönüştürmek, birleştirilmiş sayı sıraları, kod sınıfı değişimleri. İyi özellikler, bir algoritmadan daha önemlidir.

**划分数据（Split Data）**: verileri eğitim kümesi, test kümesi ve test kümesi olarak ayırır.

**训练模型（Train Model）**:将训练数据输入算法,算法调整内部参数,使损失函数 (Loss Function)最小化──

**评估（Evaluate）**Test veya test verileri üzerinde performans ölçmek. Eğer performans gerekliliklere ulaşmazsa, önüne dönüp farklı özellikleri, algoritmaları veya süper parametreleri denemek.

**部署（Deploy）**Modelleyi üretim ortamına sokmak, yeni verilere karşı öngörüler yaptırmak.

**监控（Monitor）**: Sürekli takip performansı, DATA DISTROYEŞE DEVALATION, yani Data漂移, Model performansı da düşer DATA DISTROYEŞE DEVALATION, model performansı da düşer DATA DISTROYEŞE DEVALATION, yani Data漂移, model performansı da düşer DATA DISTROYEŞE DEVALATION, model performansı da düşer DATA DISTROYEŞE DEVALATION, model performansı da düşer DATA DISTROYEŞE DEVALATION

### 训练集、验证集与测试集划分(Eğitim, Validasyon ve Test Bölümleri)

Bu, ilk öğrencilerin en kolay anlayabileceği bir hata, en önemli kavramdır.

```mermaid
flowchart LR
    subgraph Dataset["完整数据集（100%）"]
        direction LR
        TR["训练集（70%）"]
        VA["验证集（15%）"]
        TE["测试集（15%）"]
    end

    TR -->|训练模型| M[模型]
    M -->|调整超参数| VA
    VA -->|最终评估| TE
```

| 数据划分 | 用途 | 使用时机 | 常见比例 |
|-------|---------|-----------|-------------|
| 训练集（Training） | 模型从这些数据中学习 | 训练期间 | 60–80% |
| 验证集（Validation） | 调整超参数、比较模型 | 每次训练结束后 | 10–20% |
| 测试集（Test） | 最终的无偏性能估计 | 全部工作结束时，仅一次 | 10–20% |

Test kitlerinin zorlukla ayrılması gerekir, sadece son bir kez kontrol edilir. Eğer test performansını düzenleme modeline göre sürekli çalışırsanız, aslında test kitlerinde eğitim alırsanız, rapor edilen sayıların da anlamı kaybolur.

对于小数据集, k 折交叉验证(k-fold Cross-validation) kullanabilirsiniz:将数据分成 $k$İşe yararlan$k-1$份训练,剩下一个验证,轮换各部角色,最后对结果取平均――

### 过拟合与欠拟合(Üverfitting vs. Underfitting)

```mermaid
flowchart LR
    subgraph UF["欠拟合（Underfitting）"]
        U1["模型过于简单"]
        U2["高偏差"]
        U3["遗漏模式"]
    end

    subgraph GF["良好拟合（Good Fit）"]
        G1["复杂度合适"]
        G2["达到平衡"]
        G3["泛化良好"]
    end

    subgraph OF["过拟合（Overfitting）"]
        O1["模型过于复杂"]
        O2["高方差"]
        O3["记住噪声"]
    end

    UF -->|提高复杂度| GF
    GF -->|复杂度过高| OF
```

**欠拟合（Underfitting）**Modeller: Modeller çok basit, verilerdeki modeller, örneğin düz çizgi ile düzenlenmiş eğilimi ilişkiler, test hataları ve hataları ile algılanamıyor.

**过拟合（Overfitting）**Model çok karmaşık, eğitim verilerini hatırlıyor, bunların gürültüsünü de içerir. Örneğin, her bir eğitim noktasında bir eğri eğrilik eğriliği geçerken, yeni verilere uygulanabilmiyor.

**良好拟合（Good Fit）**Model gerçek bir şablonı ele alırken gürültüyi hatırlamıyor.

过拟合的迹象:
- 訓練准确率远高于验证准确率 訓練准确率 远高于验证准确率                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
- Model eğitim verilerinde iyi performans gösterdi, yeni verilerde kötü performans gösterdi
- 增加训练数据能提升性能 (model şimdiki öğrenmek yerine hatırlama)

解決過拟合的方法:
- Get more training data
- 降低模型复杂度 (öntemleri azaltmak, yapıları basitleştirmek)
- 正则化(Regularization): çok büyük bir güç ağırlığı eklemek cezası
- 随机失活(Dropout): eğitim zamanı随机将神经元输出置零
- erken durma:验证误差开始上升时停止训练

解決不合適的方法:
- Daha karmaşık bir model kullan
- 增加特征
- 减弱正则化
- 延长训练时间

### 偏差与方差的权衡 (Önyargı ve Çeşitlilik Aralıkları)

Bu, uygun ve uygunsuzlukların matematiği çerçevesini açıklamaktadır.

**偏差（Bias）**Modeldeki hatalar, yanlış varsayımların ortaya çıkardığı hataları oluşturur. Gerçek ilişkiler doğaya bağlı olmadığında, doğaya bağlı modeller yüksek bir önyargıya sahiptir.

**方差（Variance）**Modeller: Eğitim verilerine karşı küçük hareketlere duyarlılık nedeniyle meydana gelen hatalar. Yüksek oranlı farklılıklar farklı veri altyapılarında eğitimden sonra büyük farklar ortaya çıkarır.

| 模型复杂度 | 偏差 | 方差 | 结果 |
|-----------------|------|----------|--------|
| 过低（用线性模型拟合曲线数据） | 高 | 低 | 欠拟合 |
| 恰当 | 中 | 中 | 泛化良好 |
| 过高（用 20 次多项式拟合 10 个点） | 低 | 高 | 过拟合 |

总误差分解为:$\text{Total error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible noise}$

Çekilmez Ses (Irreducible Noise) ise, veriyi kendisinden elde eden bir rastlantıdan kaynaklanıyor.$\text{bias}^2 + \text{variance}$En küçük yer.

### 没有免费午餐定理(Bedava Öğle Teoremi Yok)

Tüm sorunlara karşı en iyi tek bir algoritma yoktur. Bir sorunun üzerinde iyi performans gösteren algoritmalar, diğer sorunun üzerinde kötü performans gösterebilir.

实际选择取决于:
- Ne kadar veriniz var ?
- Çok fazla özellik var.
- İlişki doğaldır mı yoksa doğaldır mı?
- Açıklama gerekliliği
- Kaç hesaplayabilirsin?

### 何时不应使用机器学习 (Machine Learning kullanmamak için ne zaman)

Makine öğrenimi çok güçlüdür, ama her zaman uygun bir araç değildir.

**以下情况不要使用机器学习：**

- **规则简单而明确。**Örneğin, vergi oranı hesaplama 排序算法 单位换算── eğer birkaç cümle 语句就能写清逻辑, giriş modeli sadece karmaşıklık artır, hiçbir fayda yoktur──
- **没有数据或数据极少。**Makine öğrenimi örneklerden öğrenmek gerekir. Sadece 10 veri noktası, anlamlı bir model oluşturmak için eğitim göremez.
- **出错代价灾难性，而且必须保证正确。**Örneğin ilaç doz hesaplama 核反应堆控制 密码学验证 机学学习模型具有概率性,偶发出错.
- **查找表或启发式规则就能解决。**Eğer basit değer veya tablo %99'u kapsamaktadırsa, ekleme sadece bakım maliyetini artıracak ve anlamlı bir gelişme getirmeyecek.
- **必须解释决策，但模型无法解释。**Kred Kred Kred, Sigorta, Suç Adaleti ve diğer denetim alanlarında, bazen her kararın tam olarak açıklanabilmesi gerekmektedir. Bazı modeller açıklanabilir, örneğin, 線性归归、小型决策樹; çoğu model bu açıklanabilirliği yoktur.
- **问题变化速度超过重新训练速度。**Eğer kurallar her gün değişirse, yeniden eğitimin bir hafta sürmesi gerekiyorsa, model her zaman geride kalır.

Aşağıdaki karar süreci şablonu kullanın:

```mermaid
flowchart TD
    A["有数据吗？"] -->|没有| B["先收集数据或使用规则"]
    A -->|有| C["能明确写出规则吗？"]
    C -->|"能，而且规则简单"| D["使用规则，不用机器学习"]
    C -->|"不能，或规则太复杂"| E["能接受出错的代价吗？"]
    E -->|"不能，必须保证正确"| F["使用确定性方法"]
    E -->|能| G["需要可解释性吗？"]
    G -->|"有严格要求"| H["只使用可解释模型"]
    G -->|"不需要，或只需部分解释"| I["使用机器学习"]
    I --> J["有足够的带标签数据吗？"]
    J -->|有| K["监督学习"]
    J -->|"只有部分标签"| L["半监督学习"]
    J -->|"没有标签"| M["无监督或自监督学习"]
```

```figure
f3-learning-boundary
```

## 动手实现(Build It)

`code/ml_intro.py`Son kaliteli sınıflandırma makinesi, en basit makineler öğrenme algoritmasıdır.

### 第 1 步: from零实现最近质心分类器(Adım 1: En Yakın Merkez sınıflandırıcısı)

Son kalitede sınıflar hesaplama eğitim verileri içinde her sınıfın merkezi (%)  Ortalama değer (%)  Tahmin sırasında, her yeni noktayı yakın sınıfından uzaklıkta bulunan merkeze dağıtacak 

```python
class NearestCentroid:
    def fit(self, X, y):
        self.classes = np.unique(y)
        self.centroids = np.array([
            X[y == c].mean(axis=0) for c in self.classes
        ])

    def predict(self, X):
        distances = np.array([
            np.sqrt(((X - c) ** 2).sum(axis=1))
            for c in self.centroids
        ])
        return self.classes[distances.argmin(axis=0)]
```

Bu, tüm algoritmanın bir parçasıdır.

### 第 2 步:在合成数据上训练(Adım 2: Sentetik Veriler Eğitim)

İki sınıf merkezi arasında çizgi belirleyen bir iki boyutlu sınıflandırma verisi oluşturduk.

```python
rng = np.random.RandomState(42)
X_class0 = rng.randn(100, 2) + np.array([1.0, 1.0])
X_class1 = rng.randn(100, 2) + np.array([-1.0, -1.0])
X = np.vstack([X_class0, X_class1])
y = np.array([0] * 100 + [1] * 100)
```

### 第 3 步:与基线比较(Adım 3: Bir Anahat ile karşılaştır)

Her bir makine öğrenme modeli basit bir temel çizgi ile karşılaştırılmalıdır.

```python
baseline_preds = rng.choice([0, 1], size=len(y_test))
baseline_acc = np.mean(baseline_preds == y_test)
```

Bu net veriler topluluğunda, kalite sınıflandırma makinesi doğruluk oranı yaklaşık %90 veya daha yüksek olmalı, ve her zamanki temel çizgi yaklaşık %50 olmalıdır.

### Neden bu çok önemli?

Bu, çok basit, süperparametre yoktur, 代 yoktur, ne de derecesi düşüyor, ancak makinelerin öğrenilmesinin temel biçimini ifade ediyor:

1. Eğitim verilerinden**学习**Bir çeşit ifade
2. Yeni verilere bu şekilde karşılık verildi.**预测**(son mesafe)
3. Temel ile karşılaştır**评估**(Hepse tahmin et)

Logiğe geri dönüp Transformer'e kadar, her türlü makineler öğrenme algoritması bu üç adımı takip eder.

### 第 4 步:质心分类器做不到什么(Adım 4: Centroid Classifier Yapamadığı)

Bu nedenle, bu tür bir sistemin, her sınıfın kendiliğinden bir veri grubunu oluşturması ve bir karar verme sınırını belirlemesi için geçerli olmayacağı varsayımları kullanılır.

- Bir sınıf çoklu bir dizi içerir. Örneğin, sayısal bir sınıf birkaç farklı yazma şekli olabilir.
- 决策边界非线性 (örneğin, bir sınıf diğer sınıfı çevreleyen)
- Özellik ölçüsü farkı büyüktür (gelişmiş en büyük özelliklerin yönlendirilir)

Bu sınırlar, diğer algoritmaların hareketlerini öğrenmek için geçerlidir. K yakın komşuları, K yakın komşuları, KNN) bir çok kişiyi işlemek, karar vermek, karar vermek, sınırları çözmek, sınırları azaltmak, özellikleri ölçeklendirmek, ölçek sorunlarını çözmek.

## 实际应用(Use It)

Süküler  sağladı `NearestCentroid`& synthetic data generator:

```python
from sklearn.neighbors import NearestCentroid
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=500, n_features=2, n_redundant=0,
    n_clusters_per_class=1, random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

clf = NearestCentroid()
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.3f}")
```

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-ml-problem-framer.md`Bu, bir problemin tanımlanması için bir çözüm oluşturur. Bu, bir problemin tanımlanması için bir çözüm oluşturur. Örneğin, bir öğrenme türünü tanımlamak, bir öğrenme hedefi tanımlamak, başvuru özelliklerini belirlemek, başarı göstergeleri seçmek, temel çizgi oluşturmak, veri sızmalarını veya sınıf dengesizliğini belirtmek gibi sorunları tanımlamak için bir çözüm oluşturur.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型（Model） | “那个 AI” | 一个带可学习参数的数学函数，将输入映射为输出 |
| 训练（Training） | “教 AI” | 运行优化算法调整模型参数，使预测匹配已知输出 |
| 特征（Feature） | “一个输入列” | 数据中可度量的属性，模型利用它进行预测 |
| 标签（Label） | “答案” | 训练样本的已知输出，用于计算误差信号 |
| 超参数（Hyperparameter） | “你要调整的设置” | 训练前设置、用于控制学习过程的参数，例如学习率、层数 |
| 损失函数（Loss Function） | “模型错得有多离谱” | 衡量预测输出与实际输出差距的函数，训练的目标是将其最小化 |
| 过拟合（Overfitting） | “它把考题背下来了” | 模型学到了训练数据特有的噪声，而不是一般模式，因此在新数据上失效 |
| 欠拟合（Underfitting） | “它什么也没学会” | 模型太简单，无法捕捉数据中的真实模式 |
| 泛化（Generalization） | “它在新数据上也能用” | 模型对未参与训练的数据作出准确预测的能力 |
| 交叉验证（Cross-validation） | “换几块数据测试” | 反复将数据划分为训练折与测试折并对结果取平均，获得更稳健的性能估计 |
| 正则化（Regularization） | “让权重小一些” | 在损失函数中添加惩罚项，抑制过于复杂的模型 |
| 数据漂移（Data Drift） | “世界变了” | 新输入数据的统计分布随时间变化，导致模型性能下降 |

## 练习(Eğitimler)

1. 任选一个数据集,例如Iris或Titanic,根据70/15/15 分为训练集、验证集和测试集──解释为什么不应调整超参数在测试集──
2. 列出三个现实问题──逐一判断它属于分类、归归还是聚类,以及应采用监督还是无监督学习──
3. Bir model eğitim verilerinde %99 doğruluk oranı elde ederken test verilerinde %60 oranı vardır.

## 延伸阅读(Daha Fazla Okumak)

- [统计学习导论（An Introduction to Statistical Learning）](https://www.statlearning.com/): ücretsiz öğretim malzemeleri, kombinasyon pratik örnekler
- [Google 机器学习速成课程（Machine Learning Crash Course）](https://developers.google.com/machine-learning/crash-course)Makine öğrenimi kavramını basit bir şekilde tanıtabilirsiniz.
- [Scikit-learn 用户指南（User Guide）](https://scikit-learn.org/stable/user_guide.html)Python'da makinelerle öğrenmeyi gerçekleştirmek için kullanılabilir referans
