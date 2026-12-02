# 范数与距离 (Normalar ve mesafeler)

> 距离函数 define 相似的含义──选错它,下游一切都会出问题──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- L1、L2、余弦、马氏、杰卡德 ve edit mesafe işlevi, sıfırdan gerçekleştirilmektedir.
- Makine Öğrenimi, ML) görevi uygun mesafe ölçüsünü seçmek, ve diğer programların neden uygun olmadığını açıklamak
- L1 、 L2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
-  gösterir aynı veri kümesi farklı ölçülerde farklı yakın komşuların nasıl oluştuğunu

## 问题(Problem)

İki ımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımımım

Cevap tamamen seçtiğiniz mesafe işlevi üzerine bağlıdır. Bir ölçümde iki veri noktası birbirine yakın komşu olabilir, diğer ölçümde ise çok uzak bir mesafe vardır. K-Nearest Neighbor, KNN) sınıflandırma makinesi, önerme motoru, torun veri tabanı, toplama algoritması, kayıp işlevi, hepsi bu seçeneğe bağlıdır.

 L2   space data için uygundur; 余弦相似度 (Kosine benzerliği)  Natural Language Processing (NLP)   NATURAL LANGUAGE PROCESSING (Natural Language Processing)  JACCARD)  处理集合 (JACCARD)  edit distance (editar)  edit distance (editar)  处理字符串 (editar) 马氏 distance (Mahalanobis Distance)  考虑相关性 (değerlenmek için uygundur); 瓦瑟斯坦 distance (Wasserstein Distance) 搬运概率质量 (değerlenmek için uygundurmak için uygundur)    含义的不同假设──

Bu ders, sıfırdan farklı ana mesafe fonksiyonlarını oluşturur, onların kendi uygulanabilirlik durumlarını gösterir ve aynı verilerin ölçüm farklılıkları nedeniyle tamamen farklı yakın komşuları nasıl oluşturduğunu gösterir.

## 核心概念(Köncept)

### 范数:衡量向量大小(Normalar: vektör büyüklüğünü ölçmek)

范数(Normal) ölçüm yöntemi 大小── iki yöntemi arasındaki her mesafe işlevi farklılık yöntemi olarak yazılabilir:$d(a, b) = \lVert a - b \rVert$ Bu nedenle, anlamı anlamı anlamı anlamıdır.

### L1 范数与曼哈顿距离(L1 Norm (Manhattan uzaklığı))

L1 范数 tüm bölüklerin mutlak değerine katılır.

```math
\lVert x \rVert_1 = |x_1| + |x_2| + \cdots + |x_n|
```

Manhattan Uzaklığı olarak adlandırılır, çünkü ölçülürken sadece şehir ağında, bir çizgi üzerinde yürürken, bir köşede yürüyemez.

```text
点 A = (1, 1)
点 B = (4, 5)

L1 距离 = |4-1| + |5-1| = 3 + 4 = 7

在网格上，你向东走 3 个街区，再向北走 4 个街区。
```

何時使用 L1:
- 高维稀疏数据(文本特征、独热编码,One-Hot Encoding)
- 需要对异常值具有鲁棒性时 (单个巨大的差不主导结果)
- Özellikle seçme sorunu (L1 正则化促进稀疏性)

L1 正则化 (Lasso) 联系: 在损失函数中加入 $\lVert w \rVert_1$, ceza ağırlığı mutlak değerinin ve ıııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı

Kayıp işlevi ile bağlantı: ortalama mutlak hata (MAE) = tahmin değeri ile hedef değeri arasındaki L1  mesafesi arasındaki ortalama değer.

### L2 范数与欧氏距離(L2 Norm (Euklid uzaklığı))

L2 范数对应直线距离,即分量平方和的平方根──

```math
\lVert x \rVert_2 = \sqrt{x_1^2 + x_2^2 + \cdots + x_n^2}
```

Bu, bir matematik dersinden uzaklık.$n$维空间中的推广──

```text
点 A = (1, 1)
点 B = (4, 5)

L2 距离 = sqrt((4-1)^2 + (5-1)^2) = sqrt(9 + 16) = sqrt(25) = 5.0

沿直线斜穿网格。
```

何時使用 L2:
- 低维到中维的连续数据
- Özellik ölçüsü karşılaştırılabilir
- 物理距離(空间数据、传感器读数)
- 像素级图像相似性

L2 = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =$\lVert w \rVert_2^2$L1 ile farklı olarak, ağırlığı sıfıra atmaz, aksine oranla mülkiyetini sıfıra geri çevirecektir. L2  ceza, yuvarlak bir kısım bölgesi oluşturuyor, konsey asında hiçbir üst nokta yoktur.

Kayıp işlevi ile bağlantı: ortalama hatalar (MSE) L2 平方 mesafeden ortalama değerlerdir.

```math
\begin{aligned}
\text{MAE (L1 loss):} \quad & |y - \hat{y}| && \text{Linear penalty. Robust to outliers.} \\
\text{MSE (L2 loss):} \quad & (y - \hat{y})^2 && \text{Quadratic penalty. Sensitive to outliers.}
\end{aligned}
```

### Lp 范数:通用范数族(Lp Normaları: genel aile)

L1 ve L2 Lp 范数'in özellikleri:

```math
\lVert x \rVert_p = (|x_1|^p + |x_2|^p + \cdots + |x_n|^p)^{1/p}
```

Farklı .$p$值产生不同形的单位球 (Bölün birimi) (Bölün birimi;

```text
p=1:    菱形              （顶点位于坐标轴上）
p=2:    圆/球             （通常的圆球）
p=3:    超椭圆            （圆角正方形）
p=inf:  正方形/超立方体   （平直边沿着坐标轴）
```

### L 无穷范数与切比雪夫距离(L-infinity Norm (Chebyshev mesafe))

- Evet .$p$趋向无限时,Lp 范数收到最大分量绝对值──

```math
\lVert x \rVert_\infty = \max(|x_1|, |x_2|, \ldots, |x_n|)
```

İki nokta arasındaki mesafe en büyük farkın tek boyutları tarafından belirlenir, diğer boyutlar göz ardı edilir.

```math
\begin{aligned}
\text{Point } A &= (1, 1) \\
\text{Point } B &= (4, 5) \\[6pt]
L_\infty \text{ distance} &= \max(|4-1|, |5-1|) = \max(3, 4) = 4
\end{aligned}
```

何時使用 L 无穷范数:
- 关心任意单个维度上最坏偏差时
- 棋盘游戏(国际象棋的王按 L 无限距离移动:任意方向走一步的价格都是1)
- 制造公差 ((( her boyut da şartlara uymalı)

### 余弦相似度与余弦距离 (Kosine benzerliği ve Kosine mesafe)

余弦相似度 iki 矢量 arasındaki 角yi ölçer, büyüklüğünü göz ardı eder.

```math
\text{cos\_sim}(a, b) = \frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}
```

Onun aralığı -1 ((direction相反) ile +1 ((direction identic) ∼垂直向量的余弦相似度为 0。

余弦距離 (Cosine Distance) will be transformed into distance:cosine_distance = 1 - cosine_similarity── Range from 0(方向相同) to 2(方向相反)。

```math
\begin{aligned}
& a = (1, 0) \qquad b = (1, 1) \\[6pt]
& \text{cos\_sim} = \frac{1 \cdot 1 + 0 \cdot 1}{1 \cdot \sqrt{2}} = \frac{1}{\sqrt{2}} = 0.707 \\
& \text{cos\_dist} = 1 - 0.707 = 0.293
\end{aligned}
```

Neden öykü benzerliği doğal dil işleme ve yerleştirmede baskın bir konumdadır: metin için, dosya uzunluğu benzerliği etkisi vermemesi gerekir.

何時使用余弦相似度:
- 文本相似性(词频-逆文档频率(Term FrequencyInverse Document Frequency,TF-IDF)向量、词嵌入、句子嵌入)
- Herhangi bir büyüklükteki ses ses, yönü sinyal alanıdır.
- 推系统(user偏好向量)
- 嵌入搜索 (Bölüm veritabanı neredeyse her zaman 余弦 veya nokta积 kullanılır)

### 点积相似度与余弦相似度对比 (Dot Product Similarity vs Cosine Similarity)

两个向量的点积 (Dot)

```math
\begin{aligned}
a \cdot b &= a_1 b_1 + a_2 b_2 + \cdots + a_n b_n \\
&= \lVert a \rVert \, \lVert b \rVert \cos(\text{angle})
\end{aligned}
```

余弦 benzerliği, iki vektörün büyüklüğü ile birleştirilmesidir.

```math
\text{If } \lVert a \rVert = 1 \text{ and } \lVert b \rVert = 1: \quad a \cdot b = \cos(\text{angle between } a \text{ and } b)
```

两者何时不同:点积包含大小信息──向量越大,点积分数越高── bu, 热门项目排名更高的检查系统中很重要, 热门项目排名更高的检查系统中很重要, 量大小充当了隐形质量或重要性信号──

```text
a = (3, 0)    b = (1, 0)    c = (0, 1)

dot(a, b) = 3     dot(a, c) = 0
cos(a, b) = 1.0   cos(a, c) = 0.0

两者对方向的判断一致，但点积还反映大小。
```

实践中:
- Sadece yön benzerliği kullanırken öyü弦 benzerliği kullanır.
- Büyük küçük anlamlı bilgi taşıma sırasında kullanma noktası
- 许多向量数据库 ((Pinecone、Weaviate、Qdrant) iki arasında seçim yapmanızı sağlar.
- Eğer yerleşim L2 归一化 yapılmışsa, seçen her türlü aynı.

### 马氏距离(Mahalanobis Distance)

欧氏距離 (Euclidean Distance) tüm boyutlara eşit olarak bakılır.

马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马氏 马 马 马 马氏 马氏 马氏 马 马 马 马 马 马氏 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 氏 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马  马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 马 

```math
d_M(x, y) = \sqrt{(x - y)^T S^{-1} (x - y)}
```

İçlerinden $S$Veriler için bir eşleşme.

Doğrudan da, Mars'ın mesafesinin önce veri ile ilişkili olması ve birleştirilmesi, yani beyazlatma, yeniden değişim sonrası alanın L2  mesafesini hesaplamak için kullanılır.$S$Bu, birimlik birimlik olarak belirlenir.

```text
例如：身高与体重相关。
身高 6'2"、体重 180 磅的人并不异常。
身高 5'0"、体重 180 磅的人则异常。

欧氏距离可能认为两者离均值一样远。
马氏距离会正确地将第二个人识别为异常值，
因为它考虑了身高与体重的相关性。
```

Hangi zaman kullanılır ?
- 异常值检测(与平均值的马氏距离很大点就是异常值)
- Özellik ölçüsü farklı ve ilişkili bir sınıf sorunu vardır.
- Yeterince veri var güvenilir bir hesaplama eşlik etkisi
- 制造业质量控制 (do变量过程监测)

### 杰卡德相似度:用于集合(Jaccard Benzerliği (seti için))

杰卡德相似度 (Jaccard Benzerliği) iki topluluğun üst üstelik derecesini ölçmek.

```math
J(A, B) = \frac{|A \cap B|}{|A \cup B|}
```

Onun aralığı 0( hiçbir ağırlık) ile 1( toplam aynı)。

```text
A = {cat, dog, fish}
B = {cat, bird, fish, snake}

交集 = {cat, fish}         大小 = 2
并集 = {cat, dog, fish, bird, snake}  大小 = 5

杰卡德相似度 = 2/5 = 0.4
杰卡德距离 = 0.6
```

Nasıl kullanılır?
- Etiket, sınıf veya özellik koleksiyonu ile karşılaştırın
- 基于词是否出现而非频率 基于词是否出现而非频率 基于词是否出现而非频率 基于词是否出现而非频率 基于词是否出现而非频率 基于词是否出现而非频率 基于词是否出现而非频率 基于词的相似性
- Yakın dönemi inceleme (minim Hash)
- Bireysel değer = %2
- 评估分割模型 (→ → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → → →

### 编辑距离与莱文斯坦距离(Sahirleme Uzaklığı (Levenshtein Uzaklığı))

Edit distance statistics will one string into another string. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing distance will turn one string into another. Editing time will turn the least number of single character operations. Editing time will turn the least number of single character operations. Editing time will turn the least number of single character operations. Editing time will turn the least number of one string into another. Editing time will include insertion, deletion or substitution.

```text
"kitten" -> "sitting"

kitten -> sitten  （替换 k -> s）
sitten -> sittin  （替换 e -> i）
sittin -> sitting （插入 g）

编辑距离 = 3
```

kullanın.$(i, j)$Evet A'nın önüne$i$个字符与字符串 B 的前 $j$个字符之间的编辑距离──

```text
        ""  s  i  t  t  i  n  g
    ""   0  1  2  3  4  5  6  7
    k    1  1  2  3  4  5  6  7
    i    2  2  1  2  3  4  5  6
    t    3  3  2  1  2  3  4  5
    t    4  4  3  2  1  2  3  4
    e    5  5  4  3  2  2  3  4
    n    6  6  5  4  3  3  2  3
```

何時使用 編集 距離:
- 拼写 kontrol ve düzeltme
- 脱氧核糖核酸 (DNA)
- 字符串模糊匹配
- 杂乱文本数据去重

### KL 散度: değil mesafe, ama genellikle olarak olarak 離 (KL Divergence ( mesafe değil, ama bir olarak kullanılır))

KL 散度(Kullback-Leibler Değişimi,KL) bir olasılık dağılımını diğer dağılımların farklılıklarıyla ölçmek.

```math
D_{KL}(P \,\|\, Q) = \sum_x p(x) \log\frac{p(x)}{q(x)}
```

关键性质:KL 散度**不对称**- Evet.

```math
D_{KL}(P \,\|\, Q) \ne D_{KL}(Q \,\|\, P)
```

Bu, mesafe miktarının temel gerekçelerini karşılamıyor, eşitsizliğe de karşılamıyor demektir.

KL ' e doğru .$(D_{KL}(P \Vert Q))$                                                                                                                                                                                                                                                              $Q$尝试覆盖 $P$Tüm modeller.
KL'ye doğru$(D_{KL}(Q \Vert P))$Bu da bir şey.$Q$聚焦于$P$Tek bir biçim.

Ne zaman KL'de görüşeceğim ?
- 变分自编码器(Variational Autoencoder,VAE):证据下界(Evidence Lower Bound,ELBO) içindeki KL 项 潜在分布推向先验
- Bilgi Distillation: Öğrenci denemek için öğretmenlerin dağılımını
- 基于人类反的强化学习(Reflection Learning from Human Feedback,RLHF):KL 惩罚使微调模型保持接近基础模型
- 策略梯度方法(Politika Gradient Metodları):约束策略更新

### 瓦瑟斯坦距離与推土机距離 ((Wasserstein Distance (Dünya Hareketçisi Uzaklığı))

瓦瑟斯坦 mesafe ölçüsü bir olasılık dağılımını diğer bir dağılımına dönüştürmek için gerekli en az 功¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

```math
W(P, Q) = \inf_{\gamma} \mathbb{E}[d(x, y)] \quad \text{(over all transport plans } \gamma\text{)}
```

Bir boyut dağılım için, kumülatör dağılım işlevi (CDF) arasındaki mutlak değerlerin bir kısmı olarak basitleştirilmiştir:

```math
W_1(P, Q) = \int |\text{CDF}_P(x) - \text{CDF}_Q(x)| \, dx
```

瓦瑟斯坦 uzaklık neden önemlidir:
- Bu gerçek bir ölçüm (sadece bir ölçek değil)
- Hatta dağılım da yüklenmez.
- Bu özellik, Wasserstein GAN, WGAN) 'ın merkezi haline geldiğini, orijinal üretilen ağlara karşı eğitimde sabit olmayan sorunları çözdüğünü gösterir.

```text
不重叠的分布：

P: [1, 0, 0, 0, 0]    Q: [0, 0, 0, 0, 1]

KL 散度：无穷大（零的对数）
瓦瑟斯坦距离：4（将所有质量移动 4 个箱位）

瓦瑟斯坦距离提供有意义的梯度，KL 则不能。
```

何時使用瓦瑟斯坦 uzaklık:
- GAN 训练(WGAN、WGAN-GP)
- Bireyen olası dağılım
- 最优传输(Optimal Taşımacılık) sorunları
- 图像检索(比较颜色直方图)

### Neden farklı görevler farklı mesafelere ihtiyaç duyar?

| 任务 | 最佳距离 | 原因 |
|------|--------------|-----|
| 文本相似性 | 余弦 | 大小是噪声，方向是含义 |
| 图像像素比较 | L2 | 空间关系重要，特征尺度可比 |
| 稀疏高维特征 | L1 | 鲁棒，不会放大少见的大差异 |
| 集合重叠（标签、类别） | 杰卡德 | 数据天然是集合，而不是向量 |
| 字符串匹配 | 编辑距离 | 操作符合人的编辑直觉 |
| 异常值检测 | 马氏距离 | 考虑特征相关性和尺度 |
| 比较分布 | KL 散度 | 衡量以 $Q$ 代替 $P$ 造成的信息损失 |
| GAN 训练 | 瓦瑟斯坦距离 | 即使分布不重叠也能提供梯度 |
| 嵌入（向量数据库） | 余弦或点积 | 嵌入经训练后用方向编码含义 |
| 推荐 | 点积 | 大小可以编码热度或置信度 |
| DNA 序列 | 加权编辑距离 | 替换代价随核苷酸对而变化 |
| 制造业质量控制（Quality Control，QC） | L 无穷距离 | 关心任意维度上的最坏偏差 |

### Hasarlı fonksiyonlarla bağlantı

Kayıp işlevi, tahmin değeri ile hedef değeri arasındaki mesafe işlevi olarak kullanılır.

```text
损失函数             使用的距离             行为
MSE                  L2 的平方              重罚大误差
MAE                  L1                     平等惩罚所有误差
Huber 损失           大误差用 L1，           兼具两者优点：对异常值鲁棒，
                     小误差用 L2            零附近梯度平滑
交叉熵               KL 散度                衡量分布不匹配
合页损失             max(0, margin - d)     只惩罚低于间隔的情况
三元组损失           L2（通常）              拉近正样本，
                                            推远负样本
对比损失             L2                     拉近相似对，将不相似对
                                            推到间隔之外
```

### Düzenlenme ile bağlantı

Normalleşme) kaybı işlevi içinde ağırlıklara katılma.

```text
L1 正则化（Lasso）:   loss + lambda * ||w||_1
  -> 稀疏权重。某些权重变为恰好零。
  -> 自动特征选择。
  -> 解有尖角（零处不可微）。

L2 正则化（Ridge）:   loss + lambda * ||w||_2^2
  -> 小权重。所有权重向零收缩。
  -> 不进行特征选择（没有权重变为恰好零）。
  -> 解处处平滑。

弹性网络（Elastic Net）: loss + lambda_1 * ||w||_1 + lambda_2 * ||w||_2^2
  -> 结合 L1 的稀疏性与 L2 的稳定性。
  -> 相关特征组一起保留或丢弃。
```

L1  oluşur nadirlik ve L2  olmaz: Düşünün iki dilim ağırlıklı uzaydaki kısıtlama bölgesi, L1  şekillidir, L2 圆── kaybı işlevi等高線 (圆) 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形顶点相切, 形形形形, 形形形形, 形形形形, 形形形形, 形形形, 形形形形, 形形形, 形形形, 形形形, 形形形, 形形形, 形形形, 形形, 形形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 

### 最近邻搜索(En yakın komşu arayış)

Her bir mesafe işlevi, yakın bir komşu arama sorusuna cevap verir: verili bir soru noktası, bulma veriler merkezinin yakın noktasını bulun.

İçeriği için$n$个     个$d$维点的数据集,精确近邻搜索每次查询的复杂性为$O(n \cdot d)$Büyük veri kümeleri için çok yavaş.

Yakın Yakın Komşular,ANN) algoritması, az miktarda doğruluk oranını feda ederek, büyük hızla değişir:

```text
算法              方法                          使用方
KD 树             轴对齐空间划分                scikit-learn（低维）
球树              嵌套超球面                    scikit-learn（中维）
局部敏感哈希 LSH  随机哈希投影                  近重复检测
HNSW              分层可导航                    FAISS、Qdrant、Weaviate
                  小世界图
倒排文件 IVF      倒排文件索引，                FAISS（十亿级）
                  基于聚类搜索
乘积量化          压缩向量，                    FAISS（内存受限）
                  在压缩空间中搜索
```

分层可导航小世界 (HNSW) modern kütle verileri veritabanında ana akım algoritmasıdır.

```figure
norm-unit-balls
```

## 动手实现(Build It)

### 第 1 步:所有范数与距离函数(Adım 1: Tüm norm ve mesafe fonksiyonları)

完整实现见 `code/distances.py`◊ Her bir fonksiyon sadece Python'un temelini kullanır.`code/distances.ts`Aynı işlevi ve gösterisini içeren TypeScript 移植 versiyonu.

### 第2 步: Aynı veriler, farklı mesafeler, farklı komşular

`distances.py`Orta gösterim oluşturma veriler, seçilmiş sorgu noktaları, yakın komşuların mesafe ölçüsünün değişmesi ile nasıl olduğunu göstermek L1 Aşağı Aşağı Aşağı Yakınınlık noktaları, L2 veya余弦下可能并非近──

### 第 3 步:嵌入相似性搜索(Adım 3: Benzerlik arayışını yerleştirmek)

代码包含一个模拟嵌入式相似性搜索,分别使用余弦相似度与L2 距离搜索与查询最相似的文档,展示排名可能不同──

## 实际应用(Use It)

En yaygın pratik kullanım: Vektör veritabanında benzer projeler aramak.

```python
import numpy as np

def cosine_similarity_matrix(X):
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1, norms)
    X_normalized = X / norms
    return X_normalized @ X_normalized.T

embeddings = np.random.randn(1000, 768)

sim_matrix = cosine_similarity_matrix(embeddings)

query_idx = 0
similarities = sim_matrix[query_idx]
top_k = np.argsort(similarities)[::-1][1:6]
print(f"Top 5 most similar to item 0: {top_k}")
print(f"Similarities: {similarities[top_k]}")
```

- Ne ? - Ne ?`model.encode(text)`后搜索向量数据库时,底层发生正是这些操作:嵌入型模型将文本映射为向量,向量数据库计算查询向量与各存储向量之间的余弦相似性 (或点积),同时使用ANN 算法避免一检查所有向量──

## 练习(Eğitimler)

1. 計算 (1, 2, 3) ve (4, 0, 6)  arasındaki L1、L2 和 L 无限距离──验证对任意点对总有 $L_\infty \le L_2 \le L_1$Bu sırayı neden yaratılması gerektiğini kanıtlamak.

2.                                                                                                                                                                                                                                                               

3. Bir işlevi gerçekleştirmek, bir veri kümesi ve sorgu noktasını kabul etmek, L1、L2、余弦和马氏 mesafesinin altındaki yakın komşuları geri göndermek, bir veri kümesi bulmak, seçilen dört yöntemin en yakın noktalarını birbirinden farklılaştırmak.

4. CDF 方法手計算 [0.5, 0.5, 0, 0] ile [0, 0, 0.5, 0.5] arasındaki vahşeştean mesafesini,再计算 [0.25, 0.25, 0.25, 0.25] ile [0, 0, 0.5, 0.5]  arasındaki mesafe¬¬ hangi daha büyük, neden?

5. 实现 MinHash 以近似杰卡德相似度──生成 100 随机集合,计算所有集合对精确杰卡德相似度,并与使用 50、100、200 个哈希函数的 MinHash 近似结果比较──绘制近似误差──

### 提示(İşaretler)

**练习 1。**差向量为 (-3, 2, -3), bu yüzden lütfen kullanın `l1_norm`- Evet.`l2_norm`和 `linf_norm`計算该向量的三个范数──证明时,将最大的 $\lvert d_i \rvert$Karakteristik olarak, karakter olarak, karakter olarak ve mutlak değer olarak karakter olarak göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre

**练习 2。**余弦相似度 uzunluğu göz ardı eder, bu nedenle önce iki yönde neredeyse aynı yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönlü yönü kullanır.`cosine_similarity`和 `l2_distance`Bu iki şartı doğrulayın.

**练习 3。**Ayrılıklı `l1_distance`- Evet.`l2_distance`- Evet.`cosine_distance`和 `mahalanobis_distance`调用 `find_nearest_neighbor(query, dataset, distance_fn)`- Evet.`demo_different_neighbors`Bu ölçümlerin farklılıklarını yaratan bir veri kümesi gösterir. Önce okuyun, dört cevap farklı olana kadar tekrar değiştirin.

**练习 4。** her dağılımın toplamı yazın, iki toplamın mutlak farkı ekleyin.`wasserstein_1d(p, q)`验证两手算结果, sonra hangi değer daha büyük olduğunu açıklamak için olasılık kalitesi tarafından hareket etmesi gereken bir mesafeyi kullanın.

**练习 5。** Her hash işlevi için, toplamın MinHash  adı elementlerindeki en düşük hash değeri; iki toplam aynı en düşük değer elde eden hash işlevi oranı, onların Jekard benzerliği tahminidir.`jaccard_similarity`karşılaştırma$k$个哈希函数, 误差应大致按 $1/\sqrt{k}$Aşağıya düştü.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 范数（Norm） | “向量的大小” | 将向量映射为非负标量的函数，满足三角不等式、绝对齐次性，且仅零向量的范数为零 |
| L1 范数（L1 Norm） | “曼哈顿距离” | 分量绝对值之和，在优化中产生稀疏性，对异常值鲁棒 |
| L2 范数（L2 Norm） | “欧氏距离” | 分量平方和的平方根，即欧氏空间中的直线距离 |
| Lp 范数（Lp Norm） | “广义范数” | 分量绝对值的 $p$ 次幂之和再取 $p$ 次方根，L1 和 L2 是其特例 |
| L 无穷范数（L-infinity Norm） | “最大范数”或“切比雪夫距离（Chebyshev Distance）” | 最大的分量绝对值，是 $p$ 趋向无穷时 Lp 的极限 |
| 余弦相似度（Cosine Similarity） | “向量之间的夹角” | 用两个向量大小归一化的点积，范围为 -1 到 +1，忽略向量长度 |
| 余弦距离（Cosine Distance） | “1 减去余弦相似度” | 将余弦相似度转换为距离，范围为 0 到 2 |
| 点积（Dot Product） | “未归一化的余弦” | 逐分量乘积之和，等于余弦相似度乘以两个向量的大小 |
| 马氏距离（Mahalanobis Distance） | “考虑相关性的距离” | 在利用数据协方差矩阵白化（去相关并归一化）后的空间中计算的 L2 距离 |
| 杰卡德相似度（Jaccard Similarity） | “集合重叠” | 交集大小除以并集大小，用于集合而非向量 |
| 编辑距离（Edit Distance） | “莱文斯坦距离（Levenshtein Distance）” | 将一个字符串变成另一个所需的最少插入、删除和替换次数 |
| KL 散度（KL Divergence） | “分布之间的距离” | 不是真正的距离（不对称），衡量用 $Q$ 编码 $P$ 所需的额外比特数 |
| 瓦瑟斯坦距离（Wasserstein Distance） | “推土机距离（Earth Mover's Distance）” | 将质量从一个分布搬运到另一个分布所需的最小功，是真正的度量 |
| 近似最近邻（Approximate Nearest Neighbor，ANN） | “ANN 搜索” | 比精确搜索快得多地寻找近似最近点的算法（HNSW、LSH、IVF） |
| 分层可导航小世界（Hierarchical Navigable Small World，HNSW） | “向量数据库算法” | 用于快速近似最近邻搜索的多层图 |
| L1 正则化（L1 Regularization） | “Lasso” | 将权重的 L1 范数加到损失中，使权重趋于零（稀疏性） |
| L2 正则化（L2 Regularization） | “岭回归（Ridge）”或“权重衰减（Weight Decay）” | 将权重的 L2 范数平方加到损失中，使权重向零收缩，但不产生稀疏性 |
| 弹性网络（Elastic Net） | “L1 + L2” | 结合 L1 与 L2 正则化，对相关特征组的处理优于单独使用其中任何一种 |

## 延伸阅读(Daha Fazla Okumak)

- [FAISS：高效相似性搜索库](https://github.com/facebookresearch/faiss)Metanın 10 milyarlık ANN arama kitlesine
- [瓦瑟斯坦生成对抗网络（Arjovsky 等，2017）](https://arxiv.org/abs/1701.07875):将推土机距离 引入 GAN 的论文
- [局部敏感哈希（Locality-Sensitive Hashing，LSH；Indyk 与 Motwani，1998）](https://dl.acm.org/doi/10.1145/276698.276876):奠基性的 ANN 算法
- [高效估计词表示（Mikolov 等，2013）](https://arxiv.org/abs/1301.3781)Word2Vec,余弦相似度 bu yüzden yerleşik bir öntanımlı seçim haline geldi
- [sklearn.neighbors 文档](https://scikit-learn.org/stable/modules/neighbors.html):skit-learn Orta mesafe ölçüsü ve yakın komşu algoritması pratik rehberliği
