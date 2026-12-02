# 降维(Bölümsellik azaltımı)

> Yüksek veri  içeren yapı, uygun bakış açısından görebilir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- Zölü gerçekleştirmek için ana bileşen analizi (PCA): merkezileştirilmiş veriler, hesaplama, farklılık, özellikler ve proje
- kullanımı açıklanmış varyasyon oranı) vs elbise yöntem) seçme
- PCA ̊t-SNE ve UMAP ile MNIST sayfaları karşılaştırarak, iki boyutlu görülebilirlik etkisini gösterir ve onların ağırlığını açıklar.
- 应用带径向基函数核(Radial Base Function,RBF) nın nükleer PCA, standart PCA 无法处理的非线性数据结构

## 问题(Problem)

Verilerinizdeki her örnekte 784 özellik vardır. Bunlar el yazılı bir rakamın resim değeri, genler ifade seviyesi veya kullanıcı davranış sinyalleri olabilir. 784 boyutları göremezsiniz, çizemezsiniz, hatta beyninizde hayal bile edemezsiniz.

Ancak bu 784                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

降维就是寻找这个更小的曲面――它把784维数据压缩到2、10或50维,同时保留重要结构――

## 概念(Konsep)

### 维度灾难 (Dimensionality laneti)

Yüksek boyutlu alanlar, boyut artışıyla birlikte sorunlar ortaya çıkar.

**距离失去意义。**Yüksek boşluklarda, herhangi iki boşluk arasındaki mesafe aynıdır. Eğer her nokta diğer noktalardan farklıysa, yakın komşu aramalar başarısız olur.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角──100 维中, neredeyse tüm 体积都位于远离中心的角落──数据点散布到边缘,模型在内部区域内无法获得足够的数据──

**数据需求呈指数增长。**Aynı örnek yoğunluğunu korumak için, 2 ̊ genişleme ile 20 ̊ genişleme gereksinimleri anlamına gelir.$10^{18}$倍的数据――数据永远不够―― 减度可使数据密度返回可用水平――

### PCA:寻找重要方向(PCA: önemli yönleri bul)

主成分分析 (PCA) DATA VARATIONS最大的轴――它旋转坐标系,使第一根轴捕获最多方差,第二根轴捕获次多方差,以此类推──

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

Neden özellikleri parçalayarak kullanılır?                                                                                                                                                                                                                                                           

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**Görevi noktaların bölünmesi, x ∈ y ∈ y ∈ y
- **PCA 之后：**坐标系旋转, PC1 齐最大方差方向 (最大方差方向) 伸展方向 (最大方差方向)  PC2 齐最小方差方向 (最小方差方向) 狭方向 (狭方向) 
- **降维：**PC2 ' i atmak , verileri PC1 ' e atmakla aynıdır . Sadece az miktarda bilgi kaybedilir .

### 解释方差比 (Böylece açıklanan varyansa oranı)

Her ana bileşen (Büyük bileşen) toplam farklılıkların bir kısmını ele alırken, farklılıkların size bu bölümde daha fazla olduğunu anlatır.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

Toplam açıklama farkı 0,95'e ulaştığında, bu ana bileşenlerin 95%'i bilgiyi ele aldığını gösterir.

### 选择主成分数量 (Bütün bileşenlerin sayısını seçmek)

Üç tür kuralı:

1. **阈值。**Bu kadar çok önemli bileşen kalsın.
2. **肘部法。**図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書
3. **下游性能。**PCA ile önceden işleme, tarama yapın.$k$Ve model doğruluk oranını ölçmek için en iyi yer, platform dönemine doğru giriş oranıdır.$k$- Evet.

### t-SNE:保留邻域(t-SNE: mahalleleri korumak)

t 分布随机邻域嵌入 (t-Distributed Stochastic Neighbor Embedding,t-SNE) özel olarak görülebilir tasarım için tasarlanmıştır.

直觉是: 原始空間中,距離計算点对对上的概率分布──近点概率高,遠点概率低──然后寻找保持相同概率分布的二维布局──原始在784维中相邻的点中,在二维中仍然相邻的点中, 在二维中仍然相邻的点中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在二维中仍然相邻的位置中, 在原始空间中, 在原始空间中, 在原始空间中, 在原始空间中, 在原始空间中, 在原始空间中, 在原始的位置上, 在近点上, 在近点上, 在近点上, 在近点上, 在近点上, 在近点上, 在近在近的位置上, 在近在近的位置上, 在近在近在近的位置上, 在近在近在近的位置上, 在近在近在近在近的位置上, 在近在近在近在近的位置上, 在近在近在近在近的位置上下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下下

t-SNE'nin anahtar özellikleri:
- Bu, PCA'yı çözemeyeceği karmaşık bir şekilde çözmeye çalışmaktadır.
- 随机性──不同运行会产生不同布局──
- 困惑度(Büyük karmaşıklık) parametre kontrolü düşünmek kaç komşuşu( tipik aralığı:550)。
- 输出中与 arasındaki mesafe anlamsızdır, sadece kendisi anlamlıdır
- Büyük veri kümesi üzerinde daha yavaş, belirsiz karmaşıklık$O(n^2)$- Evet.

### UMAP:更快且更好地保留全局结构(UMAP: daha hızlı, daha iyi küresel yapı)

统一流形近似与投影 (Uniform Manifold Approximation and Projection,UMAP) çalışma tarzı t-SNE'ye benzer, ancak iki avantajı vardır:
- Daha hızlı, yakın yakınlık çizgisini kullanır, uzaklıktan hesaplamıyor.
- Genel yapısı daha iyi. Dışarı çıkışlar arasında farklı konumlar genellikle t-SNE'den daha anlamlıdır.

UMAP, yüksek boyutlu bir uzay yapımında güçlendirilmiş bir tablo oluşturur.

关键参数:
- `n_neighbors`: Use how many neighbors define local structure( similar困惑度)。 değer daha büyük, tüm yerel yapı daha fazla──
- `min_dist`Çıkış noktaları çok yoğunlaşır.

### 如何选择方法(Ne zaman hangi kullanmak için)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

経験法: t-SNE veya UMAP kullanılarak iki boyutlu yapı görülebilirliği gerektiren PCA kullanımı ile pre-processing ve data compression

### 核主成分分析 (Kernel PCA)

標準 PCA 尋找线性子空間,旋轉坐标系并丟棄坐标轴──但是如果数据位于非线性流形上呢?二维中的圆不能直接分离,標準 PCA 无法提供帮助──

核PCA, nükleer fonksiyon tarafından yönlendirilmiş yüksek özellikler alanında uygulanır.

算法如下:
1. 计算核矩阵 $K$, içinden $K_{ij} = k(x_i, x_j)$
2. Özellikleri uzayda merkezi çekirdek matron
3. Merkezleşmeden sonra nükleer matronun ayrıştırılması
4. Önceki birkaç özellik$1/\sqrt{\text{eigenvalue}}$缩放)就是投影

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA vs standart PCA'nın seçimi:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

Klasik örnek iki boyutlu bir yörüngedir: iki yuvarlak nokta, bir yuvarlak diğer yuvarlakın içinde yer alır. Standart PCA, bunları aynı çizgiye doğru yörüngeleştirir, bölüme gereksiz olur. RBF nükleer PCA'yı kullanarak, iç yuvarlak ve dış yuvarlak farklı bölgelere yerleştirir, böylece onları doğrusal olarak ayırt edilir.

### 重建误差(Yedekleme Hatası)

784'i 50'e kadar sıkıştır, ne kaybediyorsun?

衡量重建差:
1. Verileri görüntüleyeceğim .$k$维:$X_{\text{reduced}} = X W_k$
2. Şımarık:$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (MSE)$\text{mean}((X - \hat{X})^2)$

PCA için, yeniden inşaat hataları ve açıklama farklılıkları arasında basit bir ilişki vardır:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

Her ana bileşenin açıklaması:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

Bu nedenle, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir dizi metin, bir metin, bir dizi metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir metin, bir
- 曲线趋平处(收益递减)
- 累积方差越过值处(genellikle 0.90 veya 0.95)
- Aşağı游 görev performansı platform period içinde

Şekilleme hataları sadece seçmek için kullanılabilir.$k$, ayrıca anormal denetleme için de kullanılabilir: Yeniden inşaat hatalarının yüksek olduğu örnekler, öğrenilmiş küçük alanın ayrım değerine uymayan bir örnektir. Bu üretim sistemlerinde PCA'ya dayalı anormal denetleme temelini oluşturur.

```figure
pca-axes
```

## 动手实现(Build It)

TypeScript 移植版 bulunmaktadır`code/dim_reduction.ts`❖MNIST 演示 needs little-learn, therefore only in Python 演示

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: PCA'yı gerçekleştirmek için sıfırdan başlayın

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### 第 2 步:在合成数据上测试 (Sünetik veriler üzerinde test)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第 3 步:二维 MNIST 数字(Adım 3: MNIST rakamları 2D)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### 第 4 步:与 sklearn比较(Adım 4: sklearn ile karşılaştırın)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第 5 步:UMAP比较(Adım 5: UMAP karşılaştırması)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(Use It)

PCA'yı bir önceki işlem olarak kullan:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

远未达到784维时,性能就进入平台期――该平台期就是适合使用配置点――

## 交付成果(Gemiş Yap)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- Görevler için uygun ve teknik becerileri seçmek

## 练习(Eğitimler)

1. 修改 PCA 类,使其支持 `inverse_transform`△ 10、50 和 200 个主要成分的分别重建MNIST 数字,印印各自重建差的平均方)

2. Aynı MNIST bölümünde, t-SNE'yi 5、30 ve 100 运行 困惑度 ile ayırarak, nasıl değişeceğini anlatın.

3. 50 özellik içeren bir tane alın, bunlardan sadece 5 tanesi bilgi vererek kullanılır.`sklearn.datasets.make_classification`Çekşek açıklama eğilimi doğru olarak tanımlanıp tanımlanmadığını kontrol etmek için PCA uygulaması 5 维的.

### 提示(İşaretler)

**练习 1。**Okuyucu`PCA`类中 `inverse_transform`, ve her ana bileşen sayısının bir model için ayrı olarak uygun olması.`reconstruction_error`; Ana bileşen sayısı arttıkça hata oranı azalmalıdır.

**练习 2。**Aynı bölümde sadece değişim.`perplexity`- Evet .`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state`                                                                                                                                                                                                                                                              

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`Ve yazdırılmış bir toplam açıklama yönü farkı. Reduktif özellikler, bilgi özelliklerinin birincil bir kombinasyonudur. Bu nedenle, 5 ana bileşende eğrilik neredeyse 1.0'a ulaşmaktadır.`n_redundant=0`: Geri kalan 45 özellik bağımsız bir gürültü olarak değişir, eğri daha düz olmayacaktır.

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(Daha Fazla Okumak)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(Shlens) - Temelden başlayın açıklanarak PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(Wattenberg ve diğerleri) - T-SNE 陷 与参数选择的交互指南
- [UMAP 文档](https://umap-learn.readthedocs.io/)- UMAP yazarlarının verdiği teorik ve pratik rehberlik
