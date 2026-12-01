# 无监督学习(अनिरीक्षण रहित शिक्षा)

>  कोई टैग नहीं, कोई शिक्षक नहीं 

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（范数与距离、概率与分布），阶段 2 第 1–6 课
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से प्राप्त K  औसत मूल्य, DBSCAN और उच्च मिश्रित मॉडल, उनकी सामूहिक व्यवहार की तुलना करें
- प्रयोग रोट分数和肘部法聚类质量评估, सर्वोत्तम K का चयन करें
-  व्याख्या DBSCAN 何時優于 K 平均值, पहचान能处理非球形和异常值的算法
- एक संवर्धन विधि के साथ असामान्य परीक्षण प्रवाह लाइन का निर्माण करें, सामान्य मोड से विचलित बिंदुओं को चिह्नित करें

## 问题(प्रश्न)

 यह इनपुट है, यह सही आउटपुट है।  वास्तविकता में, टैगिंग लागत अधिक है।

无监督学习不需要先知道什么寻找,就能发现模式―― यह डेटा点分组,发现隐藏结构,并揭露异常―― जैसा कि डेटा点分组, प्रकट होता है, यदि निगरानी सीखने के माध्यम से है, तो बिना निगरानी सीखने के लिए मूल डेटा का निरीक्षण करना है, जब तक कि मॉडल प्रकट न हो जाए।

                                                                                                                                                                                                                                                              

## 概念(कन्सेप्ट)

### 聚类:将相似事物分组(कlustering: समूहबद्ध करना समान चीजें एक साथ)

聚类 (Cluster) प्रत्येक डेटा बिंदु को एक समूह में विभाजित करेगा, यानी (क्लास्टर), जिससे उसी समूह के बिंदुओं के बीच विभिन्न समूहों के बीच की तुलना में अधिक समानता होगी।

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

### K 均值:主力方法(K-Means: द वर्कहॉर्स)

K 均值(K-Means) 将数据划分为恰好 K 个──每个有一个质心(Centroid),即质量中心; प्रत्येक बिंदु निकटतम质心── के अंतर्गत आता है।

लॉयड 算法:

1. 随机选择 K 个点作为初始质心
2. प्रत्येक डेटा बिंदु को निकटतम गुणवत्ता केंद्र में वितरित करना
3.  प्रत्येक बिंदु के औसत मूल्य में विभाजित करें, पुनः गणना करें
4. 重复第 23 步, जब तक वितरण नहीं बदलता

目标函数,即惯性, (इंटरिया), प्रत्येक बिंदु को अपने गुण के अंतर से संबंधित वर्ग कुल और से मापता है।

### 选择 K(चयन करना K)

दो प्रकार के मानक तरीके हैंः

**肘部法（Elbow Method）：**$K = 1, 2, 3, \ldots, n$                                                                                                                                                                                                                                                              

**轮廓分数（Silhouette Score）：**प्रत्येक बिंदु के लिए, इसकी तुलना में उसके संबंधित के समानता की डिग्री$a$) तथा अन्य हालिया  के समानता की डिग्री$b$)―轮系数为 $(b - a) / \max(a, b)$, श्रेणी से -1 (分错) तक +1 (聚类好) 

### DBSCAN: आधारित घनत्व के聚类(DBSCAN: घनत्व आधारित क्लस्टरिंग)

K 平均值假设为球形,并要求预先选择 K;;DBSCAN इन दो परिकल्पनाओं को नहीं करता है, बल्कि दुर्लभ क्षेत्र से अलग घनिष्ठ क्षेत्र पहचान के लिए🏻

两个参数:
- **eps**क्षेत्रफल
- **min_samples**: घने क्षेत्र के गठन के लिए आवश्यक न्यूनतम अंक संख्या

तीन वर्गः
- **核心点（Core Point）**:eps  दूरी के भीतर कम से कम कुछ नमूने 个点
- **边界点（Border Point）**: किसी केंद्र बिंदु के भीतर स्थित है, लेकिन स्वयं केंद्र बिंदु नहीं है
- **噪声点（Noise Point）**: दोनों गैर-केंद्र बिंदु तथा गैर-सीमा बिंदु, अर्थात् असामान्य मूल्य

DBSCAN एक दूसरे से दूरी बनाएगा और भीतर के केंद्र बिंदुओं को एक ही 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 🏻 ♀️

优点: 发现任意形的,自动确定数,识别异常值──缺点:难以处理密度各不相同──

### 层次聚类 (पदानुक्रमिक समूह)

构建由嵌套组成的树状图 (वृक्षसूत्र)

凝聚式 (अग्लोमेरेटिव),即自底上:
1. आरंभ में प्रत्येक बिंदु एक है
2. 合并最近的两个
3. 重复, जब तक केवल एक ही शेष है
4. आवश्यक स्तर पर पेड़ काटना आकार चित्र, प्राप्त K 个

间接近程度 इस प्रकार माप सकते हैंः
- **单链接（Single Linkage）**: दो में किसी भी दो बिंदुओं के बीच न्यूनतम दूरी
- **全链接（Complete Linkage）**: arbitrary दो बिंदुओं के बीच अधिकतम दूरी
- **平均链接（Average Linkage）**: सभी बिंदुओं के लिए दूरी का औसत मूल्य
- **Ward 方法（Ward's Method）**: चयन करें ताकि कुल 内方差 वृद्धि का न्यूनतम योगफल हो

### 高斯混合模型 (गौसियन मिश्रण मॉडल,GMM)

K 均值给出硬分配 (Hard Assignment): प्रत्येक बिंदु एक ── Gm 给出软分配 (Soft Assignment): प्रत्येक बिंदु में प्रत्येक  के होने की संभावना है──

जीएमएम 假设数据由 K 个高斯分布混合生成, प्रत्येक वितरण का अपना औसत मूल्य और सहानुपातिक अंतर है।

- **期望步（E-step）**: प्रत्येक बिंदु का गणना प्रत्येक उच्च स्थान पर वितरण की संभावना से होती है
- **最大化步（M-step）**: विभिन्न उच्चतर वितरण के औसत मूल्य, समतुल्य अंतर और मिश्रित भार को अद्यतन करें, जिससे डेटा अधिक से अधिक हो सके।

जीएमएम 形形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形, 形

### अलग अलग तरीकों का उपयोग करने के लिए

| 方法 | 最适合 | 应避免的情况 |
|--------|----------|------------|
| K 均值（K-Means） | 大数据集、球形簇、已知 K | 形状不规则、存在异常值 |
| DBSCAN | 未知 K、任意形状、异常值检测 | 密度不一、维度很高 |
| 层次聚类（Hierarchical） | 小数据集、需要树状图、未知 K | 大数据集，内存为 $O(n^2)$ |
| GMM | 重叠簇、需要软分配 | 数据集极大、维度过多 |

### उपयोग करें聚类进行异常检测(Anomaly Detection with Clustering)

聚类天然支持异常检测(अनोमेली पता लगाने):
- **K 均值**सभी गुणों से दूर है
- **DBSCAN**: परिभाषा के अनुसार, शोर बिंदु है असामान्य बिंदु
- **GMM**सभी उच्च वितरण में संभावना कम है

```figure
kmeans-step
```

## 动手实现(यह निर्माण)

### 第 1 步: शून्य से प्राप्त करने के लिए K 均值(K-से-नकली से)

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

### 第2 步:肘部法与轮分数 (कोहनी विधि और प्रतिरूप स्कोर)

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

### 第 3 步: शून्य से DBSCAN को पूरा करना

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

### 第 4 步:高斯混合模型与EM 算法 (Gaussian Mix Model:EM एल्गोरिथ्म)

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

### 第 5 步:生成测试数据并运行全部算法(परीक्षण डेटा उत्पन्न करें और सब कुछ चलाएं)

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

## 实际应用(इसे उपयोग करें)

प्रयोग स्किट-लर्न, समान एल्गोरिदम प्रत्येक एक पंक्ति में प्रयोग किया जा सकता हैः

```python
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.metrics import silhouette_score as sklearn_silhouette

km = KMeans(n_clusters=3, random_state=42).fit(data)
db = DBSCAN(eps=1.5, min_samples=5).fit(data)
agg = AgglomerativeClustering(n_clusters=3).fit(data)
gmm_model = GaussianMixture(n_components=3, random_state=42).fit(data)
```

शून्य के कार्यान्वयन से आपको सटीक समझ में आता है कि क्या गणना में है। K  औसत मूल्य वितरण और पुनः गणना के बीच है। DBSCAN से गहन बीज बिंदु विस्तार से; GMM 交换执行期望和最大化――库 संस्करण संख्यात्मक स्थिरता में वृद्धि, अधिक बुद्धिमान प्रारंभिककरण ((K-Means++) और GPU त्वरण, लेकिन मूल तर्क समान है।

## 交付成果(जहाज यह)

इस वर्ग का उत्पादन शून्य से लिखित और चलाने योग्य K 平均值, DBSCAN तथा GMM 实现 से हुआ है।

## 练习(अनुশীলन)

1. 实现 K-Means++ प्रारंभिककरण: सभी गुणों को क्रमशः नहीं चुनना, बल्कि क्रमशः चुनना पहला, क्रमशः गुणों को क्रमशः चुनना, जो कि हाल ही में प्राप्त किए गए गुणों के अनुपात में दूरी के वर्ग अनुपात में है।
2. कोड में जमा होने वाली परतों की जमावड़ी जोड़ना।
3.  सरल असामान्य जांच प्रवाह लाइन का निर्माणः एक ही डेटा पर चल रहे DBSCAN और GMM, दो तरीकों को असामान्य बिंदुओं के रूप में चिह्नित किया गया, अर्थात् DBSCAN में शोर बिंदु और GMM में कम संभावना बिंदु।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Stanford CS229：无监督学习（Unsupervised Learning）](https://cs229.stanford.edu/notes2022fall/main_notes.pdf)एंड्रयू एनजी 聚类与EM के बारे में व्याख्यान
- [scikit-learn 聚类指南（Clustering Guide）](https://scikit-learn.org/stable/modules/clustering.html): दृश्यता के उदाहरणों के साथ, विभिन्न सामूहिक एल्गोरिदम की व्यावहारिक तुलना करना
- [DBSCAN 原始论文（original paper，Ester 等，1996）](https://www.aaai.org/Papers/KDD/1996/KDD96-037.pdf): घनत्व संवर्धन विधि पर आधारित शोध पत्र का परिचय
