# 异常检测(Anomaly Deteksiyon)

> Normal olarak tanımlamak kolay, normal olarak tanımlamak normal bir şey değildir.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- Z-Score) 、四分位距 (IQR) 和孤立森林 (Aizolation Forest)
- 区分点异常、上下文异常和集体异常, her sınıf için uygun denetim yöntemleri seçin
- 解释为什么将异常检测界定为建模正常数据而不是对异常分类的定义
- Gözetimsiz anormal denetim ve gözetim sınıfları ile karşılaştırıldığında, yeni tür anormal kapsamlılık ve doğruluk oranı arasındaki tartışma

## 问题(Problem)

Bir kredi kartı öğleden sonra 2 dakika New York'ta kullanıldı, 2 dakika 05 dakika tekrar Tokyo'da kullanıldı; fabrika sensörlerinin normal aralığı 80 120 ̊, ama 150 ̊'e kadar okundu; sunucu günde ortalama saniyede 200 talep gönderdi, ama birden saniyede 50.000 ̊'e ulaştı.

Bunlar sıradışı şeyler. Onları bulmak önemlidir: dolandırıcılık milyarlarca dolarlık kayba neden olur, cihazlar bozulur, internet saldırıları veri kaybına neden olur.

Çaban şu ki, çok az kişi etiketli eşsiz örneklere sahiptir. Sahtelik sadece ticaretlerin %0,1'ünü oluşturuyor. Cihazlar bir yılda birkaç kez felaket geçirir.

异常检测将问题反过来:不学习什么是异常,而是学习什么是正常. 异常检测将问题反过来:不学习什么是异常,而是学习什么是正常.

## 核心概念(Köncept)

### 异常类型(Anomali türleri)

异常不都相同:

- **点异常（Point Anomalies）。**Üstelik, tek bir veri noktası normal değildir. Örneğin, sıcaklık 500 derece, veya sıradan bir zamanda sadece 50 $ harcanır.
- **上下文异常（Contextual Anomalies）。**Özellikle aşağıdaki yazda olağandışı olmayan veri noktaları; örneğin, yazda 90 derece normal, kışda da olağandışı; değer aynı, yukarıda aşağıdaki yazda farklıdır.
- **集体异常（Collective Anomalies）。**Tümüel sıradan bir veri dizisi olarak, her nokta normal görülebilir. 5 kez kayıt başarısız normal, 50 kez şiddetli bir saldırı olmuştur.

Çoğu yöntem, sıralamaları anlamaya ihtiyaç duyar.

```mermaid
flowchart TD
    A[异常类型] --> B[点异常]
    A --> C[上下文异常]
    A --> D[集体异常]

    B --> B1["单个异常值<br/>温度：500°F"]
    C --> C1["在上下文中异常<br/>1 月出现 90°F"]
    D --> D1["异常序列<br/>50 次登录失败"]

    style B fill:#fdd,stroke:#333
    style C fill:#ffd,stroke:#333
    style D fill:#fdf,stroke:#333
```

### 无监督问题界定 (Bağımsız Çerçeve)

Standart sınıfı, iki sınıf etikete sahiptir, anormal test genellikle üç durumdan biriyle karşı karşıya kalır:

1. **完全无监督（Fully Unsupervised）。**完全没有标签──在所有数据上适合检测器,寄希望于异常足够少,不至于污染正常模型──
2. **半监督（Semi-Supervised）。**Normal verilerin sadece birini içeren temiz bir veri kümesi vardır. Bu, diğer verilerin değerlendirmesine uygun olarak, koşullar izin verdiğinde en güçlü ayarlardır.
3. **弱监督（Weakly Supervised）。**Etiketlerin az miktarda değerlendirilmesi, eğitim değil değerlendirilmesi için kullanılır.

Önemli bir fark vardır: anormal test ve sınıflandırma temel olarak farklıdır.

### 监督与无监督的权衡(Başarılı vs. Başarısız: İşlem)

Eğer gerçekten etiketlenmiş bir anormal varsa, eğitime, yani denetim sınıfına, ya da sadece değerlendirme, yani denetimsiz kontrol için kullanılabilir mi?

**监督方式，将其视为分类：**
- Daha önce gördüğünüz kesin eşsiz türleri yakalayın
- Bilinen anormal türlere göre daha yüksek doğruluk oranı vardır.
- Yeni bir anormallik tamamen kayboldu.
- Yeni sıra dışı türler ortaya çıktığında yeniden eğitilme ihtiyacı var.
-  yeterince alışılmadık örnek gerek, ama genellikle çok az örnek

**无监督方式，建模正常并标记偏离：**
- ırkın dışı durumları, yeni tür anormallikleri de dahil olmak üzere, yakalamak
- Etiket eşsizdir
- 误报率更高,因为不寻常不一定有害
- Değişikliklere karşı

實踐中,最好的系统结合两者:无监督检测广泛覆盖,监督模型处理已知高优先级异常类型,不确定情况交给人工复核──

### Z 分数方法(Z-Score Yöntem)

En basit yöntem: her özellikin ortalama değerini ve standart farkı hesaplamak, ortalama değerden daha fazla ayrıntı elde eder.$k$个标准差的点标记为异常――

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

Standart değer 3.0: %99.7'lik normal veriler 3 standart fark içinde.

**优点：**简单、快速、可解释, örneğin 该值偏离正常水平 4.5 标准差──

**缺点：**假设数据服从正态分布──训练数据中的离群点对敏感,因为离群点会移动平均值并增加标准差,使自身更难被检测──在多峰分布上失效──

**适用情况：**Veri yakın saat biçimindeki tek özellikleri izleme, örneğin sunucu yanıt zamanı, üretim farkı, temel lini sabit sensör sayısı

**失效情况：**Çoğu veri, örneğin, iki farklı çalışma yeri; dikleme verisi, örneğin 1000 $ nadir ama sıra dışı işlem miktarı; eğitim kümesi, bir gruptan bir noktaya ait verileri içerir.

### 四分位距方法(IQR Yöntem)

Bil Z 分数更鲁棒, 分位距離 (分位距離) 而非均值和标准差──

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

默认系数 1.5

**优点：**%B, bölge noktaları için son değerden etkilenmez; dik dağılım için uygundur, normallik varsayılmıyor.

**缺点：**Sadece tek değişken için uygulanabilir, her özellik için bağımsız bir uygulama. Sadece ortak özellikleri düşünerek sıradan noktaları bulunamaz: her özellik üzerinde bir nokta farklı olarak normal, ancak ortak uzayda sıradan olabilir.

**实践说明：**IQR'nin 1.5 oranı, kontrol kutusunun çizgisine göre potansiyel bir ayrım noktasıdır. 3.0'un değiştirilmesi, denetleyicileri daha iyi koruyacak, daha az işaretleyecek, daha az yanlış rapor edecektir.

### 孤立森林 (Yoksulluk ormanı)

关键认识是:异常稀少且不同──随时分类数据时,异常更容易被分离,需要更少随时分类就能与其他数据分开──

```mermaid
flowchart TD
    A[所有数据点] --> B{随机特征 + 随机分裂}
    B --> C[左分区]
    B --> D[右分区]
    C --> E{随机特征 + 随机分裂}
    E --> F[正常点：位于树深处]
    E --> G[需要更多分裂……]
    D --> H["异常点：很快被隔离（路径短）"]

    style H fill:#fdd,stroke:#333
    style F fill:#dfd,stroke:#333
```

**工作方式：**
1. 构建多棵随机树,组成孤立森林
2. Her nokta kendiliğinden bir özellik seçer, bu özellik için en düşük ve en büyük değerler arasında kendiliğinden bir değer ayırır.
3. Her nokta kendi yaprak noktalarında ayrılığa kadar ayrılığa devam eder.
4. 异常在所有树上平均路径长度更短

**为何有效：**Normal nokta yoğun bölgede bulunur, komşularından ayrılabilmek için birçok kez sıradan bölünme gerektirir; anormal nokta nadir bölgede bulunur, bir iki kez sıradan bölünme yeterli olarak ayrılır.

异常分 All Tree's Average Path Length, Repeatedly Bipek Arama Ağacının İhtiyaçlı Yol Uzunluğu Birleştirildi:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

İçlerinden `c(n)`Evet .$n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**Bu nedenle, örneğin büyüklüğü sıradan bir tiptir.

**缺点：**                                                                                                                                                                                                                                                              

**关键超参数：**
- `n_estimators`Ağaç sayısı: genellikle 100 ağaç yeterli. Daha fazla ağaç daha sabit bir puan getirir, ancak hesaplama daha yavaş.
- `max_samples`Her ağaçtan örnek sayısı: ♂️256 ♂️ daha küçük değer alınabilir, ancak farklılık artır ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♂️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️ ♀️
- `contamination`:预期异常比例── yalnızca değer belirlemek için kullanılır, notun kendisi üzerinde bir etkisi yoktur──

### 局部离群因子 (Local Outlier Factor, LOF)

LOF, bir noktayı çevresindeki yerel yoğunluğu, komşularının çevresindeki yoğunluğu ile karşılaştırır.

**工作方式：**
1. Her birimizi aramak için.$k$个最近邻居
2. 計算局部可达密度 (Local Reachability Density), yani komşu bölgede çok yoğunluk vardır.
3. Her noktanın yoğunluğunu komşu yoğunluğunu karşılaştır
4. Eğer bir noktanın yoğunluğu komşusundan çok daha düşükse, bu bir grup noktasıdır.

**LOF 得分：**
- 接近 1.0: 密度与邻近相近,正常
- 1.0'dan büyük: Komşusundan düşük yoğunluk, olağanüstü olabilir.
- 远大于1.0,例如2.0以上:密度显著较低,很可能异常

 Yerel  çok önemli  设数据集有两个:含1000 点的密度和含50 点的稀疏──稀疏边缘点从全局看不异常,它有50邻居;但若紧邻点比它更密,它在局部就在异常──LOF

**优点：**检测局部异常, yani komşu alanlarda异常、 hatta tüm bölge farklı yoğunluklarda ── için uygundur.

**缺点：**Büyük veri kümesi üzerinde yavaş, basit bir şekilde gerçekleştirilmek için.$O(n^2)$-$k$Seçim hassasiyeti; çok yüksek seviyede zaman etkisi kötü, büyüklükte felaketler mesafe hesaplamalarını etkileyecektir.

### 方法比较(Tapılaştırma)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (Önemlendirme Çabası)

异常检测器比分类器更难评估:

- **极端类别不平衡。**                                                                                                                                                                                                                                                              
- **AUROC 会误导。**严重不平衡时, model gerçek değer altında eksik bir çok anormal, AUROC da iyi görünümlü olabilir.
- **更好的指标：**Önceki 项精确率(Precision@k,前 $k$个标记项中多少是真异常) 精确率召回率曲线下面积 (AUPRC) ),以及固定假阳性率下召回率──

```mermaid
flowchart LR
    A[原始数据] --> B[只用正常数据训练]
    B --> C[对所有测试数据评分]
    C --> D[按异常得分排序]
    D --> E[评估排名前 K 的标记项]
    E --> F[前 K 项精确率 / AUPRC]

    style A fill:#f9f,stroke:#333
    style F fill:#9f9,stroke:#333
```

### 异常检测流水线(Anomaly Deteksiyon Boru hattı)

实践中采用以下流程:

1. **收集基线数据。**İdeal olarak, seçimde çok az zaman vardır.
2. **特征工程。**İlk özellikler, rolling statistics, time characteristics, ratio gibi.
3. **训练检测器。**Basit verilere uygun, model öğrenmek için normal bir şekilde çalışın.
4. **对新数据评分。**Her yeni gözlemde bir sıra dışı puan var.
5. **选择阈值。**确定分截断点──这是业务决策:值越高,误报越少,漏掉异常越多──
6. **告警与调查。**İşaretleme noktasını yapay bir kontrol veya otomatik bir cevap ile teslim edecektir.
7. **收集反馈。**Kayıt işaretlemesi gerçek veya yanlış raporlanmıştır, bu verileri değerlendirmek için test cihazı kullanın ve değerleri düzenlemeye devam edin.

流水线永远不会一劳永逸──数据分布会改变,新异常类型会出现,值需要调整──把异常检测作为持续运行的系统,而不是一次性模型──

```figure
f3-anomaly-fence
```

## 动手实现(Build It)

`code/anomaly_detection.py`Orta kod Z ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇

### Z 分数检测器(Z-Score Detektor)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

                                                                                                                                                                                                                                                              

### 四分位距检测器 (IQR Detektor)

```python
def iqr_detect(X, factor=1.5):
    q1 = np.percentile(X, 25, axis=0)
    q3 = np.percentile(X, 75, axis=0)
    iqr = q3 - q1
    iqr[iqr == 0] = 1.0
    lower = q1 - factor * iqr
    upper = q3 + factor * iqr
    outside = (X < lower) | (X > upper)
    return outside.any(axis=1)
```

### Azınlıktan uzaklaşmak için bir orman

Çizimden ayrılmış ağaçlar inşa etmekle birlikte, farklı alanlar oluşturmak için:

```python
def _c_factor(n):
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (np.log(n - 1) + 0.5772156649) - 2.0 * (n - 1.0) / n


class IsolationTree:
    def __init__(self, max_depth):
        self.max_depth = max_depth

    def fit(self, X, depth=0):
        n, p = X.shape
        if depth >= self.max_depth or n <= 1:
            self.is_leaf = True
            self.size = n
            return self
        self.is_leaf = False
        self.feature = np.random.randint(p)
        x_min = X[:, self.feature].min()
        x_max = X[:, self.feature].max()
        if x_min == x_max:
            self.is_leaf = True
            self.size = n
            return self
        self.threshold = np.random.uniform(x_min, x_max)
        left_mask = X[:, self.feature] < self.threshold
        self.left = IsolationTree(self.max_depth).fit(X[left_mask], depth + 1)
        self.right = IsolationTree(self.max_depth).fit(X[~left_mask], depth + 1)
        return self

    def path_length(self, x, depth=0):
        if self.is_leaf:
            return depth + _c_factor(self.size)
        if x[self.feature] < self.threshold:
            return self.left.path_length(x, depth + 1)
        return self.right.path_length(x, depth + 1)
```

隔离一点的路径长度决定异常分,路径越短越异常──

`IsolationForest`类封装多棵树:

```python
class IsolationForest:
    def __init__(self, n_estimators=100, max_samples=256, seed=42):
        self.n_estimators = n_estimators
        self.max_samples = max_samples
        self.seed = seed
        self.trees = []
        self.n_train = 0

    def fit(self, X):
        self.n_train = X.shape[0]
        rng = np.random.RandomState(self.seed)
        self.trees = []
        sample_size = min(self.max_samples, X.shape[0])
        max_depth = int(np.ceil(np.log2(sample_size)))
        for _ in range(self.n_estimators):
            idx = rng.choice(X.shape[0], size=sample_size, replace=False)
            tree = IsolationTree(max_depth=max_depth)
            tree.fit(X[idx])
            self.trees.append(tree)
        return self

    def anomaly_score(self, X):
        avg_path = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                avg_path[i] += tree.path_length(X[i])
        avg_path /= self.n_estimators
        c = _c_factor(min(self.max_samples, self.n_train))
        return 2.0 ** (-avg_path / c) if c > 0 else np.zeros(X.shape[0])
```

归一化因子 `c(n)`(代码中 `_c_factor`) içerir.$n$个元素的二叉搜索树中失败搜索的期望路径长度等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等`2 * H(n-1) - 2*(n-1)/n`, içinden `H`Evet, bu sayıların sayısı ise, aynı şekilde, kodların da standart yaklaşım kullanımıdır.`H(i) ≈ ln(i) + 0.5772`(Olaşka) ◊ Birleştirme farklı boyutlu veri kümelerinin puanları karşılaştırılabilirliği sağlamak.

### 演示场景(Demo senaryolar)

代码生成多个测试场景:

1. **带离群点的单簇。**İki boyutlu, uzak merkezde alışılmadık bir şekilde uygulanır.
2. **多峰数据。**Üç farklı büyüklük ve yoğunluk vardır.
3. **高维数据。**50 özellik vardır, ancak anormal sadece 5 özellik üzerinde farklıdır.

Her gösteride, tüm yöntemleri karşılaştırmak için doğrulama oranı, çağrı oranı, F1 ve Precision@k kullanılmıştır.

## 实际应用(Use It)

Kullanımlı bir uygulama, yerine bir uygulama:

```python
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)
predictions = iso.predict(X_test)

lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
lof.fit(X_train)
predictions = lof.predict(X_test)
```

Dikkat edin.`contamination`设置预期异常比例──设置正确很重要: çok düşük olur, çok yüksek olur yanlış raporlar oluşur──

`anomaly_detection.py`Orta kod aynı veriler üzerinde sıfırdan gerçekleştirilen ile karşılaştırılır.

### Sıkıntılı bir şekilde temizlenmek için temizlik yapın.

Sklern 中的 `contamination`Bir sonraki sıralama değerinin, alt puanın değişmemesi için iki değerli bir değer olarak değiştirilmesi kararlaştırıldı.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

 ikisi de aynı farklı puanlar elde ediyor, ama `iso_5`标记前 5%,`iso_10`标记前 10%──如果不知道真实异常率,通常都是如此,将污染设为"auto",直接使用原始得分──根据假阳性与假阴性成本权衡,自行设定值──

### 单类支持向量机 (Birin Sınıflı SVM)

Bu, bilinmesi gereken diğer bir denetimsiz anormal denetleme cihazıdır.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`参数近似 ifade eder异常比例──单类 SVM 中小数据集上效果好,但无法扩展到很大数据,因为核矩阵呈平方增长──

### 自编码器方法预览(Autoencoder yaklaşımı, Önceki görüntü)

Otomatik kodlayıcılar, normal veri eğitimi ile, test sırasında normal yapılandırma hatalarının daha yüksek olduğu için, sadece normal yapılandırma biçimlerini yeniden oluşturur.

Üçüncü aşama derin öğrenme toplantısı, bu konuyu ele alır.

### 集成异常检测(Yarıtım Anomaly Deteksiyon)

11. Sınıfın birleştirme yönteminin sınıflandırmayı iyileştirdiği gibi, bir çok anormal denetçiyi birleştirmek de denetlemeyi iyileştirir.

1. Z gibi bir sürü denetçi kullanıyor.
2. Her test cihazının puanı [0, 1]
3. Toplantı ortalaması
4. 标记平均分超过值的点

Farklı yöntemlerin farklı başarısızlık biçimi vardır, bu nedenle yanlış bildirimleri azaltabilir.

Daha karmaşık bir entegrasyon, her denetleyicinin tahminlerine göre güvenilirlik artırılır.

### 生产环境注意事项 (İşlemeden önce yapılması gerekenler)

1. **阈值漂移（Threshold Drift）。**Veriler dağılımı değiştikten sonra, sabit değerler geçmiştir.
2. **告警疲劳（Alert Fatigue）。**误报太多,操作人员就不再关注──先用较高值,减少报警并提高可靠性,建立信任后再降低──
3. **集成方案。**Ürünler arasında birden fazla denetleme cihazı bulunur.
4. **特征工程。**İlk özellikler yeterince azdır, roll rolling statistics, oranlar, son olay zamanının ve alanın özelliklerine katılmalıdır.
5. **反馈循环（Feedback Loop）。**Operatör, işareti araştırması, işaretlemeyi onayladıktan veya çıkarıldıktan sonra, sonuçları sistemlere karşı bir şekilde ödeyecektir.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-anomaly-detector.md`Seçim: Seçim için uygun test cihazı
- `code/anomaly_detection.py`Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z'yi, Z, Z'yi, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z, Z,

### 选择值(Bir Eğlence Seçimi)

异常分连续,需要值做二元决策──这是业务决策,而不是技术决策──

考虑两种场景:
- **欺诈检测。**漏掉欺诈的代价高,包括拒付和客户信任损失;误报只需分析员花5分调查;;应降低值,捕获更多欺诈,接受更多误报;;
- **设备维护。**误报引发不必停机,成本 50.000 美元;漏掉故障 anlamına gelir 500.000 美元维修──应设置值平衡两种成本──

İki durumda, en iyi değer, yanlış olumlu ve yanlış negatif maliyet oranına bağlıdır. Farklı değerlerin altındaki doğrulık oranını ve geri dönüş oranını, üstü maliyet işlevi, düşük maliyetin seçimini çizer.

### 扩展到生产(Skalanslama ile Üretim)

Doğal ortamda gerçek zamanlı anormal denetim:

1. **批量训练、在线评分。**定期, örneğin günlük veya haftalık olarak, yakın dönem normal veri eğitim modeli ile; her yeni gözlemde anında değerlendirme yapılır.
2. **特征计算必须一致。**Eğer 30 gün boyunca çalışmak için 30 gün boyunca çalışmak gerekiyorsa, 30 gün boyunca çalışmak için 30 gün boyunca çalışmak gerekir.
3. **监控得分分布。**Eğer ortalama puan artıyorsa, veriler değişebilir, hatta model geçiyorsa.
4. **可解释性（Explainability）。**标记异常时说明原因──Z 分数:特征 X 高于正常水平 4.2 个标准差──孤立森林:此点平均经过3.1次分裂就被隔离,正常点需要8.5次──

## 练习(Eğitimler)

1. **阈值调优。**0.5 olarak, 1.0 ile 5.0 arasında Z bölü ölçerini çalıştırın, her değerin doğruluk oranını ve geri dönüş oranını çizin.

2. **多变量异常。**İki boyutlu verileri oluşturmak, her bir özelliği tek başına normal görüyor, ancak konumu, örneğin, konunun üzerinde olan noktalardan uzakta olan bir konumu oluşturur.

3. **从零实现 LOF。**K yakın yakın yerine getirmek için yerel grup ayrım faktörleri, aynı verilerde ve sklearn'ın LocalOutlierFactor ile karşılaştırın.$k=10$和 $k=50$- Evet .$k$Seçim sonuçları nasıl etkiler?

4. **流式异常检测。**Z bölü kontrol cihazını değiştirmek, yeni nokta ulaştığında, Welford online algoritması ile aynı verilerde Z bölü oranı ile karşılaştırmak için uygulanabilir hale getirmek.

5. **真实评估。**选择有已知异常的数据集,例如 Kaggle 信用卡欺诈数据──使用精度@100、精度@500 和 AUPRC 评估四种方法──哪种最好?为什么?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 异常（Anomaly） | “离群点、不寻常点” | 显著偏离正常数据预期模式的数据点 |
| 点异常（Point Anomaly） | “单个奇怪的值” | 无论上下文如何都不寻常的单个观测 |
| 上下文异常（Contextual Anomaly） | “正常值，错误上下文” | 在时间、地点等给定上下文中不寻常，但在其他上下文可能正常的观测 |
| 孤立森林（Isolation Forest） | “随机分裂找离群点” | 通过比正常点更少的分裂隔离异常的随机树集成 |
| 局部离群因子（Local Outlier Factor） | “与邻居比较密度” | 标记局部密度远低于邻居密度的点的方法 |
| Z 分数（Z-Score） | “离均值多少个标准差” | $(x - \text{mean}) / \text{std}$，以标准差为单位衡量点偏离中心的距离 |
| 四分位距（IQR） | “四分位间距” | $Q3 - Q1$，衡量中间 50% 数据的离散程度，用于鲁棒离群检测 |
| 污染比例（Contamination） | “预期异常比例” | 告诉检测器应将多少比例数据标为异常的超参数 |
| 前 k 项精确率（Precision@k） | “前 k 个标记中多少是真的” | 仅对最可疑的 $k$ 个点计算精确率，适用于不平衡异常检测 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 汇总所有阈值下精确率与召回率表现的指标，对不平衡数据优于 AUROC |

## 延伸阅读(Daha Fazla Okumak)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf): isolação forest原始论文
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388)Aşk:
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html)Tüm değişik inceleme cihazlarını öğrenin
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882):异常检测方法的全面综述
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173)Gerçek veri kümesi üzerinde 10 yöntemle gerçek kanıt karşılaştırma
