# 无监督学习(Bağımsız Öğrenme)

> 没有标签,没有老师──算法自发发现结构──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（范数与距离、概率与分布），阶段 2 第 1–6 课
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- K  ortalama değerleri ≠ DBSCAN ≠高斯混合 modeli, onların toplama davranışlarını karşılaştır
- Kullanım: Ruling 分数和肘部法 聚类质量, 选择最佳 K
-  açıklama DBSCAN 何時優越 K 平均值,识别能處理非球形和异常值的算法
- Bir gruplama yöntemi kullanarak, normalden uzak noktaları işaretleyen bir anormal kontrol su akışı oluşturmak

## 问题(Problem)

Bu, giriş, doğru çıkışdır. Gerçekte, etiket maliyeti yüksek. Hastaneler milyonlarca hasta kaydı var, ancak her kaydı belirleyen insan yok. E-ticaret siteleri milyonlarca kullanıcı toplantısı var, ancak mesleki bir işaretleme müşteri grubu yoktur. Güvenlik ekiplerinin bir ağ günlükü var, ancak her bir anormal için işaretleme yapan kimse yoktur.

无监督学习不需要先知道寻找什么,就能发现模式――它将相似数据点分组,发现隐藏结构,并揭露异常――如果监督学习是通过附有答案的教材学习,那么无监督学习就是观察原始数据,直到模式显现――

                                                                                                                                                                                                                                                              

## 概念(Konsep)

### 聚类:将相似事物分组(Klustering: Gruplama: Eşşimeş Birlikte)

聚类(Clustering) her veri noktasını bir gruba, yani (cluster'a dağıtacak, böylece aynı grup noktası arasındaki farklı grup noktaları arasında daha fazla benzerlik olacaktır.

```mermaid
flowchart LR
    A[原始数据] --> B{选择方法}
    B --> C[K-Means]
    B --> D[DBSCAN]
    B --> E[层次聚类]
    B --> F[GMM]
    C --> G[扁平的球形簇]
    D --> H[任意形状，噪声检测]
    E --> I[嵌套簇构成的树]
    F --> J[软分配，椭圆形簇]
```

### K 均值: 主力方法(K-Değerleri: İş Atı)

K 均值 (K-Means) 将数据划分为恰好 K 个──每个有一个质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心 (K 均值) 质心) 质心 (K 均值) 质心 (K 均值) 质心) 质心 (K 质心) 质心 (K 质心) 质心) 质心 (K 质心) 质心) 质心 (K) 质心) 质心 (K) 质心 (K) 质心) 质心 (K) 质心 (K) 质心) 质心 (K) 质心 (K) 质心) 质心 (K) 质心) 质心 (K) 质心 (K) = 质心) 质心 (K) 质心 (K) = 质心 (K) = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =

Lloyd 算法:

1. 随机选择 K 个点作为初始质心
2. Her veri noktasını en yakın kalite merkezine dağıt
3.                                                                                                                                                                                                                                                               
4. Çıkışlar değişmezken.

目標函数,即惯性(Inertia), her noktayı, kendisine ait olan kalitenin mesafesinin kare toplamı ve △K 均值's will be minimized, but only can find local minimum value, different initiation may produce different results―

### 选择 K(K seçmek)

İki standart vardır:

**肘部法（Elbow Method）：**- Evet .$K = 1, 2, 3, \ldots, n$K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

**轮廓分数（Silhouette Score）：**Her noktaya göre, sahip olduğu ile benzerlik derecesi ile karşılaştırıldığında$a$) ve yakın zamanda diğerlerine benzerlik derecesi$b$)― 轮系数为 $(b - a) / \max(a, b)$, aralığı -1 ((分错) ile +1 ((聚类好) 〜对所有点取平均得到全局分数──

### DBSCAN: Density Based Clustering)

K 平均值假设为球形,并要求预先选择 K;;DBSCAN, bu iki假设yi yapmaz, fakat nadir bölge tarafından ayrılmış yoğun bölge tanımlaması için ──

İki parametre:
- **eps**: 邻域半径
- **min_samples**: yoğun bölge oluşturmak için gerekli en az nokta sayısı

Üç sınıf:
- **核心点（Core Point）**:eps                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- **边界点（Border Point）**Bir merkez noktasının eps'inde yer alır, ama kendisi merkez noktası değildir.
- **噪声点（Noise Point）**: hem merkezi değil de sınır noktası, yani anormal değer

DBSCAN, birbirinden uzaklıkta bulunan eps'ler ve içindeki çekirdek noktalar birbirine bağlanır.

优点:任意形的,自动确定数,识别异常值──缺点:难以处理密度各不相同──

### 层次聚类 (Hiyerarşik Gruplama)

构建由嵌套组成的树状图 (Dendrogram)

凝聚式 (Agglomerative), yani kendi altından yukarı:
1. İlk zamanlarda her nokta birer birer oluşturur.
2. 合并最近的两个
3. Tekrar tekrar, tek bir tane kalana kadar
4. Gerekli seviyede kesim yapısı çiziminde, elde K 个

间接近程度 şöyle ölçülebilir:
- **单链接（Single Linkage）**İki  arasında herhangi iki nokta arasındaki en küçük mesafe
- **全链接（Complete Linkage）**: herhangi iki nokta arasındaki en büyük mesafe
- **平均链接（Average Linkage）**: tüm noktaların mesafeye karşı ortalama değeri
- **Ward 方法（Ward's Method）**Seçim: toplam 内方差增量最小的合并

### 高斯混合模型 (Gaussian Mix Models,GMM)

K 均值给出硬分配 (Hard Assignment): Her nokta bir ──GMM 给出软分配 (Soft Assignment): Her nokta her  的概率 (概率) ──

GMM 假设数据由 K 个高斯分布混合生成,每个分布都有自己的平均值和协方差──期望最大化(期望最大化,EM) algoritması交替执行:

- **期望步（E-step）**: hesaplama: her nokta, her yüksek bölgede dağılımın olasılığına bağlıdır
- **最大化步（M-step）**: Verilerin en fazla değerini elde etmek için, her yükseklik dağılımının ortalama değerini, eşdeğer farkını ve karışık ağırlığı güncelleme

GMM 形形, K 平均值 gibi 球形,并能自然处理重叠──

### Her türlü yöntemde kullanılır.

| 方法 | 最适合 | 应避免的情况 |
|--------|----------|------------|
| K 均值（K-Means） | 大数据集、球形簇、已知 K | 形状不规则、存在异常值 |
| DBSCAN | 未知 K、任意形状、异常值检测 | 密度不一、维度很高 |
| 层次聚类（Hierarchical） | 小数据集、需要树状图、未知 K | 大数据集，内存为 $O(n^2)$ |
| GMM | 重叠簇、需要软分配 | 数据集极大、维度过多 |

### Use聚类 performing anomaly inspection (Anomaly Deteksiyonı)

聚类天然支持异常检测(Anomaly Detection):
- **K 均值**Tüm kalıntılardan uzak bir nokta .
- **DBSCAN**Define göre, gürültü noktası bir garip noktasıdır.
- **GMM**Tüm yüksek dağılımlarda düşük olasılıkla farklı noktalar vardır.

```figure
kmeans-step
```

## 动手实现(Build It)

### 第 1 步: K 均值 (K-Yöntem)

```python
import math
import random


def euclidean_distance(a, b):
    return math.sqrt(sum((ai - bi) ** 2 for ai, bi in zip(a, b)))


def kmeans(data, k, max_iterations=100, seed=42):
    random.seed(seed)
    n_features = len(data[0])

    centroids = random.sample(data, k)

    for iteration in range(max_iterations):
        clusters = [[] for _ in range(k)]
        assignments = []

        for point in data:
            distances = [euclidean_distance(point, c) for c in centroids]
            nearest = distances.index(min(distances))
            clusters[nearest].append(point)
            assignments.append(nearest)

        new_centroids = []
        for cluster in clusters:
            if len(cluster) == 0:
                new_centroids.append(random.choice(data))
                continue
            centroid = [
                sum(point[j] for point in cluster) / len(cluster)
                for j in range(n_features)
            ]
            new_centroids.append(centroid)

        if all(
            euclidean_distance(old, new) < 1e-6
            for old, new in zip(centroids, new_centroids)
        ):
            print(f"  Converged at iteration {iteration + 1}")
            break

        centroids = new_centroids

    return assignments, centroids
```

### 第 2 步: Koluğunun şekli ile 轮分数

```python
def compute_inertia(data, assignments, centroids):
    total = 0.0
    for point, cluster_id in zip(data, assignments):
        total += euclidean_distance(point, centroids[cluster_id]) ** 2
    return total


def silhouette_score(data, assignments):
    n = len(data)
    if n < 2:
        return 0.0

    clusters = {}
    for i, c in enumerate(assignments):
        clusters.setdefault(c, []).append(i)

    if len(clusters) < 2:
        return 0.0

    scores = []
    for i in range(n):
        own_cluster = assignments[i]
        own_members = [j for j in clusters[own_cluster] if j != i]

        if len(own_members) == 0:
            scores.append(0.0)
            continue

        a = sum(euclidean_distance(data[i], data[j]) for j in own_members) / len(own_members)

        b = float("inf")
        for cluster_id, members in clusters.items():
            if cluster_id == own_cluster:
                continue
            avg_dist = sum(euclidean_distance(data[i], data[j]) for j in members) / len(members)
            b = min(b, avg_dist)

        if max(a, b) == 0:
            scores.append(0.0)
        else:
            scores.append((b - a) / max(a, b))

    return sum(scores) / len(scores)


def find_best_k(data, max_k=10):
    print("Elbow method:")
    inertias = []
    for k in range(1, max_k + 1):
        assignments, centroids = kmeans(data, k)
        inertia = compute_inertia(data, assignments, centroids)
        inertias.append(inertia)
        print(f"  K={k}: inertia={inertia:.2f}")

    print("\nSilhouette scores:")
    for k in range(2, max_k + 1):
        assignments, centroids = kmeans(data, k)
        score = silhouette_score(data, assignments)
        print(f"  K={k}: silhouette={score:.4f}")

    return inertias
```

### 第 3 步: DBSCAN'ı sıfırdan gerçekleştirmek

```python
def dbscan(data, eps, min_samples):
    n = len(data)
    labels = [-1] * n
    cluster_id = 0

    def region_query(point_idx):
        neighbors = []
        for i in range(n):
            if euclidean_distance(data[point_idx], data[i]) <= eps:
                neighbors.append(i)
        return neighbors

    visited = [False] * n

    for i in range(n):
        if visited[i]:
            continue
        visited[i] = True

        neighbors = region_query(i)

        if len(neighbors) < min_samples:
            labels[i] = -1
            continue

        labels[i] = cluster_id
        seed_set = list(neighbors)
        seed_set.remove(i)

        j = 0
        while j < len(seed_set):
            q = seed_set[j]

            if not visited[q]:
                visited[q] = True
                q_neighbors = region_query(q)
                if len(q_neighbors) >= min_samples:
                    for nb in q_neighbors:
                        if nb not in seed_set:
                            seed_set.append(nb)

            if labels[q] == -1:
                labels[q] = cluster_id

            j += 1

        cluster_id += 1

    return labels
```

### 第 4 步:高斯混合模型与EM 算法 (Gaussian Mix Model: EM algoritması)

```python
def gmm(data, k, max_iterations=100, seed=42):
    random.seed(seed)
    n = len(data)
    d = len(data[0])

    indices = random.sample(range(n), k)
    means = [list(data[i]) for i in indices]
    variances = [1.0] * k
    weights = [1.0 / k] * k

    def gaussian_pdf(x, mean, variance):
        d = len(x)
        coeff = 1.0 / ((2 * math.pi * variance) ** (d / 2))
        exponent = -sum((xi - mi) ** 2 for xi, mi in zip(x, mean)) / (2 * variance)
        return coeff * math.exp(max(exponent, -500))

    for iteration in range(max_iterations):
        responsibilities = []
        for i in range(n):
            probs = []
            for j in range(k):
                probs.append(weights[j] * gaussian_pdf(data[i], means[j], variances[j]))
            total = sum(probs)
            if total == 0:
                total = 1e-300
            responsibilities.append([p / total for p in probs])

        old_means = [list(m) for m in means]

        for j in range(k):
            r_sum = sum(responsibilities[i][j] for i in range(n))
            if r_sum < 1e-10:
                continue

            weights[j] = r_sum / n

            for dim in range(d):
                means[j][dim] = sum(
                    responsibilities[i][j] * data[i][dim] for i in range(n)
                ) / r_sum

            variances[j] = sum(
                responsibilities[i][j]
                * sum((data[i][dim] - means[j][dim]) ** 2 for dim in range(d))
                for i in range(n)
            ) / (r_sum * d)
            variances[j] = max(variances[j], 1e-6)

        shift = sum(
            euclidean_distance(old_means[j], means[j]) for j in range(k)
        )
        if shift < 1e-6:
            print(f"  GMM converged at iteration {iteration + 1}")
            break

    assignments = []
    for i in range(n):
        assignments.append(responsibilities[i].index(max(responsibilities[i])))

    return assignments, means, weights, responsibilities
```

### 第 5 步:生成测试数据并运行全部算法(Test verilerini oluşturup her şeyi çalıştırın)

```python
def make_blobs(centers, n_per_cluster=50, spread=0.5, seed=42):
    random.seed(seed)
    data = []
    true_labels = []
    for label, (cx, cy) in enumerate(centers):
        for _ in range(n_per_cluster):
            x = cx + random.gauss(0, spread)
            y = cy + random.gauss(0, spread)
            data.append([x, y])
            true_labels.append(label)
    return data, true_labels


def make_moons(n_samples=200, noise=0.1, seed=42):
    random.seed(seed)
    data = []
    labels = []
    n_half = n_samples // 2
    for i in range(n_half):
        angle = math.pi * i / n_half
        x = math.cos(angle) + random.gauss(0, noise)
        y = math.sin(angle) + random.gauss(0, noise)
        data.append([x, y])
        labels.append(0)
    for i in range(n_half):
        angle = math.pi * i / n_half
        x = 1 - math.cos(angle) + random.gauss(0, noise)
        y = 1 - math.sin(angle) - 0.5 + random.gauss(0, noise)
        data.append([x, y])
        labels.append(1)
    return data, labels


if __name__ == "__main__":
    centers = [[2, 2], [8, 3], [5, 8]]
    data, true_labels = make_blobs(centers, n_per_cluster=50, spread=0.8)

    print("=== K-Means on 3 blobs ===")
    assignments, centroids = kmeans(data, k=3)
    print(f"  Centroids: {[[round(c, 2) for c in cent] for cent in centroids]}")
    sil = silhouette_score(data, assignments)
    print(f"  Silhouette score: {sil:.4f}")

    print("\n=== Elbow Method ===")
    find_best_k(data, max_k=6)

    print("\n=== DBSCAN on 3 blobs ===")
    db_labels = dbscan(data, eps=1.5, min_samples=5)
    n_clusters = len(set(db_labels) - {-1})
    n_noise = db_labels.count(-1)
    print(f"  Found {n_clusters} clusters, {n_noise} noise points")

    print("\n=== GMM on 3 blobs ===")
    gmm_assignments, gmm_means, gmm_weights, _ = gmm(data, k=3)
    print(f"  Means: {[[round(m, 2) for m in mean] for mean in gmm_means]}")
    print(f"  Weights: {[round(w, 3) for w in gmm_weights]}")
    gmm_sil = silhouette_score(data, gmm_assignments)
    print(f"  Silhouette score: {gmm_sil:.4f}")

    print("\n=== DBSCAN on moons (non-spherical clusters) ===")
    moon_data, moon_labels = make_moons(n_samples=200, noise=0.1)
    moon_db = dbscan(moon_data, eps=0.3, min_samples=5)
    n_moon_clusters = len(set(moon_db) - {-1})
    n_moon_noise = moon_db.count(-1)
    print(f"  Found {n_moon_clusters} clusters, {n_moon_noise} noise points")

    print("\n=== K-Means on moons (will fail to separate) ===")
    moon_km, moon_centroids = kmeans(moon_data, k=2)
    moon_sil = silhouette_score(moon_data, moon_km)
    print(f"  Silhouette score: {moon_sil:.4f}")
    print("  K-Means splits moons poorly because they are not spherical")

    print("\n=== Anomaly detection with DBSCAN ===")
    anomaly_data = list(data)
    anomaly_data.append([20.0, 20.0])
    anomaly_data.append([-5.0, -5.0])
    anomaly_data.append([15.0, 0.0])
    anomaly_labels = dbscan(anomaly_data, eps=1.5, min_samples=5)
    anomalies = [
        anomaly_data[i]
        for i in range(len(anomaly_labels))
        if anomaly_labels[i] == -1
    ]
    print(f"  Detected {len(anomalies)} anomalies")
    for a in anomalies[-3:]:
        print(f"    Point {[round(v, 2) for v in a]}")
```

## 实际应用(Use It)

Sikit-learn kullanın, aynı algoritma her bir bir birliği kullanın.

```python
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.metrics import silhouette_score as sklearn_silhouette

km = KMeans(n_clusters=3, random_state=42).fit(data)
db = DBSCAN(eps=1.5, min_samples=5).fit(data)
agg = AgglomerativeClustering(n_clusters=3).fit(data)
gmm_model = GaussianMixture(n_components=3, random_state=42).fit(data)
```

K  ortalama değerleri dağılım ve yeniden hesaplama arasında generasyon; DBSCAN yoğun bir tohum noktası genişleme ; GMM 交替执行期望和最大化──库版增加数值稳定性、更聪明的初始化;; K-Means++) 及 GPU 加速,但核心逻辑相同──

## 交付成果(Gemiş Yap)

Bu ders, sıfır yazılı ve çalıştırılabilir K   ortalama değerleri, DBSCAN ve GMM  gerçekleştirmekle oluşur.

## 练习(Eğitimler)

1. 实现 K-Means++初始化: artık tüm kaliteleri kendiliğinden seçmek yerine, ilk, son kaliteleri son derece iyi bir şekilde seçmek için, son derece iyi bir şekilde seçilmiştir.
2. Kod içinde birleşik dereceleri birleştirmek. K'ye göre birleştirmek.
3. Constructing simple abnormal inspection flowwaterline: On the same data run on DBSCAN and GMM, marking two methods are considered abnormal points, ie DBSCAN'daki gürültü noktası ve GMM'deki düşük olasılık noktası.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 聚类（Clustering） | “把相似事物分组” | 根据特定距离度量，将数据划分为组内相似度高于组间相似度的子集 |
| 质心（Centroid） | “簇的中心” | 分配到簇的所有点的均值，K 均值用它代表簇 |
| 惯性（Inertia） | “簇有多紧密” | 每个点到所属质心的距离平方和，越低越紧密 |
| 轮廓分数（Silhouette Score） | “簇分得有多开” | 对每个点计算 $(b - a) / \max(a, b)$，$a$ 为平均簇内距离，$b$ 为到最近其他簇的平均距离 |
| 核心点（Core Point） | “密集区域中的点” | DBSCAN 中 eps 距离内至少有 min_samples 个邻居的点 |
| EM 算法（EM Algorithm） | “软 K 均值” | 期望最大化：迭代计算归属概率（E-step），更新分布参数（M-step） |
| 树状图（Dendrogram） | “簇组成的树” | 展示层次聚类中簇合并顺序及合并距离的树形图 |
| 异常（Anomaly） | “离群点” | 不符合预期模式的数据点，被 DBSCAN 识别为噪声或被 GMM 判为低概率 |

## 延伸阅读(Daha Fazla Okumak)

- [Stanford CS229：无监督学习（Unsupervised Learning）](https://cs229.stanford.edu/notes2022fall/main_notes.pdf)Andrew Ng: 聚类与EM hakkında konuşma
- [scikit-learn 聚类指南（Clustering Guide）](https://scikit-learn.org/stable/modules/clustering.html): Görünümlü örneklerle birlikte, çeşitli toplama algoritmalarına pratik karşılaştırmalar yapmak
- [DBSCAN 原始论文（original paper，Ester 等，1996）](https://www.aaai.org/Papers/KDD/1996/KDD96-037.pdf): yoğunluk üzerine kurulmuş bir sınıflandırma yöntemi başlatma makalesi
