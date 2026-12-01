# 无监督学习(Aprendizagem sem supervisão)

> Não há etiquetas, não há professores.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（范数与距离、概率与分布），阶段 2 第 1–6 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de zero, a realização de K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    
- Utilizando o número de rotas e o método de encosto para avaliar a qualidade do grupo, escolher o melhor K
-  Explicar DBSCAN 何時優越 K 平均值, identificando-se capaz de processar não-esfera和异常值的算法
- Usar métodos de aglutinação para construir uma linha de fluxo de água anormal, marcando pontos de desvio do modo normal

## 问题(O problema)

Há um número de milhões de registros de pacientes, mas não há ninguém para cada registro, que marca a categoria de doenças; um site de comércio eletrônico tem milhões de sessões de usuários, mas não tem grupos de clientes de marcação artificial; uma equipe de segurança tem um diário de rede, mas não há ninguém para cada anormal.

无监督学习不需要先知道寻找什么,就能发现模式――它将相似数据点分组,发现隐藏结构,并揭露异常――如果监督学习是通过附有答案的教材学习,那么无监督学习就是观察原始数据,直到模式显现――

O problema é que não há etiquetas que possam medir diretamente a estrutura de um algoritmo de avaliação.

## 概念(O conceito)

### 聚类:将相似事物分组(Clustering: Agrupando Coisas Semelhantes Juntas)

聚类(Clustering) distribuirá cada ponto de dados em um grupo, ou seja, (Cluster), para que os mesmos pontos sejam mais semelhantes entre os diferentes grupos.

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

### K 均值:主力方法(K-Means: O Cavalo de Trabalho)

K 均值 (K-Means) 将数据划分为恰好 K 个──每个有一个质心 (Centroide),即质量中心; cada ponto pertence ao último质心──

Lloyd 算法:

1. 随机选择 K 个点作为初始质心
2. Distribuir cada ponto de dados para o centro de qualidade mais recente
3.                                                                                                                                                                                                                                                               
4. 重复第 23 步, até que a distribuição não mude

目標函数,即惯性(Inertia), mede cada ponto até a distância de seu próprio tamanho total e quadrado. K 均值将其最小化,但只能找到局部最小值,不同初始化可能产生不同结果──

### 选择 K(Escolher K)

Há dois métodos:

**肘部法（Elbow Method）：**Para o$K = 1, 2, 3, \ldots, n$Seus resultados são bem claros, os resultados são bem claros.

**轮廓分数（Silhouette Score）：**Para cada ponto, a comparação com o que pertence$a$) e a sua similaridade com outras$b$)― rot系数为 $(b - a) / \max(a, b)$, o alcance de -1 ((分错) a +1 ((聚类好) ⋅ para todos os pontos de média obtido por toda a área

### DBSCAN: baseada na densidade de聚类(DBSCAN: Clustering Baseado na densidade)

K 平均值假设为球形,并要求预先选择 K。DBSCAN não faz estas duas hipóteses, mas será separado por zonas raras separadas por zonas densas de identificação──

两个参数:
- **eps**: Quadro de área
- **min_samples**: Número mínimo de pontos necessários para formar uma área densamente

Três categorias:
- **核心点（Core Point）**:eps  distância                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
- **边界点（Border Point）**Está localizado num ponto central, mas não é o ponto central.
- **噪声点（Noise Point）**: tanto não-cêntrico como não-limite, isto é, valor anormal

DBSCAN irá ligar os pontos centrais em eps e dentro de cada um deles para o mesmo.

优点:发现任意形的,自动确定数,识别异常值──缺点:难以处理密度各不相同──

### 层次聚类 (Clustering hierárquico)

Construção de um arco-íris (Dendrogram)

凝聚式 (Agglomerativo), isto é, de baixo para cima:
1. Inicialmente cada ponto é um
2. 合并最近的两个
3. 重复, até que só resta um
4. Em nível necessário, corte de árvore, obter K 个

间接近程度 pode ser medido assim:
- **单链接（Single Linkage）**: a distância mínima entre dois pontos arbitrários
- **全链接（Complete Linkage）**: a maior distância entre qualquer dois pontos
- **平均链接（Average Linkage）**: todos os pontos para o valor médio da distância
- **Ward 方法（Ward's Method）**: seleccionar fazer o total 内方差增量最小的合并

### 高斯混合模型 (GCM)

K 均值给出硬分配 (Hard Assignment): cada ponto é de fato um ──GMM 给出软分配 (Soft Assignment): cada ponto tem uma probabilidade de ser um ────────────────────────────────────────────────────────────────────────────────────────────────────

GMM 假设数据由 K 个高斯分布混合生成, cada distribuição tem seu próprio valor médio e diferença de conexão.

- **期望步（E-step）**Calculação: cada ponto pertence à probabilidade de distribuição de cada altitude
- **最大化步（M-step）**A nova versão da série de dados é a seguinte:

GMM 能建模圆形, não como K 平均值只处理球形,并能自然处理重叠──

### Diferentes métodos de utilização

| 方法 | 最适合 | 应避免的情况 |
|--------|----------|------------|
| K 均值（K-Means） | 大数据集、球形簇、已知 K | 形状不规则、存在异常值 |
| DBSCAN | 未知 K、任意形状、异常值检测 | 密度不一、维度很高 |
| 层次聚类（Hierarchical） | 小数据集、需要树状图、未知 K | 大数据集，内存为 $O(n^2)$ |
| GMM | 重叠簇、需要软分配 | 数据集极大、维度过多 |

### Use聚类 realizar análises anormais (Detecção de anomalias com aglomeração)

聚类天然支持异常检测(Detecção de anomalia):
- **K 均值**O ponto de distância de todo o centro é o ponto de excepção .
- **DBSCAN**Por definição, o ruído é um ponto extraordinário.
- **GMM**A probabilidade de todos os altos e baixos pontos de distribuição é extraordinária.

```figure
kmeans-step
```

## 动手实现(Construir)

### 第 1 步: desde zero realizar K 均值(K-Medios do zero)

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

### 第 2 步: Elbow法与轮分数 (metodo do cotovelo e pontuação da silueta)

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

### 第 3 步: desde zero implementar DBSCAN(DBSCAN do zero)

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

### 第 4 步:高斯混合模型与 EM 算法 (Módelo de mistura gaussiana: algoritmo EM)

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

### 第 5 步:生成测试数据并运行全部算法(Generar dados de teste e executar tudo)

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

Utilize scikit-learn, assim como algoritmos de cada linha.

```python
from sklearn.cluster import KMeans, DBSCAN, AgglomerativeClustering
from sklearn.mixture import GaussianMixture
from sklearn.metrics import silhouette_score as sklearn_silhouette

km = KMeans(n_clusters=3, random_state=42).fit(data)
db = DBSCAN(eps=1.5, min_samples=5).fit(data)
agg = AgglomerativeClustering(n_clusters=3).fit(data)
gmm_model = GaussianMixture(n_components=3, random_state=42).fit(data)
```

A versão de implementar o zero permite que você entenda bem o que é o cálculo. K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

## 交付成果(Enviá-lo)

Este curso é produzido a partir de zero redação e operação K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

## 练习(Exercícios)

1. 实现 K-Means++ 初始化: não escolher todas as qualidades, mas escolher a primeira, posterior qualidades segundo a sua probabilidade de escolha de proporção de distância quadrada de uma forma que já tinha qualidades até o momento.
2. Em código adicionado em conjuntos de níveis de aglutinação.
3. Construir um simples fluxo de teste anormal: em um mesmo dados, DBSCAN e GMM, marcam dois métodos considerados anormais, ou seja, o ponto de ruído no DBSCAN e o ponto de baixa probabilidade no GMM.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Stanford CS229：无监督学习（Unsupervised Learning）](https://cs229.stanford.edu/notes2022fall/main_notes.pdf)Andrew Ng  Sobre a concentração e a EM
- [scikit-learn 聚类指南（Clustering Guide）](https://scikit-learn.org/stable/modules/clustering.html)• combinar exemplos visíveis, comparar práticamente vários algoritmos de aglutinação
- [DBSCAN 原始论文（original paper，Ester 等，1996）](https://www.aaai.org/Papers/KDD/1996/KDD96-037.pdf)Introdução: artigo sobre métodos de concentração baseados na densidade
