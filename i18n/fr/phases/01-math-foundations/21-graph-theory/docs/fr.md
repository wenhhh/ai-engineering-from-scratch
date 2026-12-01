# 机器学习图论(Théorie des graphiques pour l'apprentissage automatique)

> 图是表示关系的数据结构. Si les données existent en relation, il faut des diagrammes.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- construire des diagrammes de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références de références
- 计算图拉普拉斯矩阵, utilisant sa caractéristique pour vérifier la valeur de la connexion à la fraction et à la concentration de nœuds
- La transmission de messages GNN à un seul cycle est réalisée en intégrant la multiplication de la matrice de voisinage
- 应用谱聚类, utiliser Fiedler 向量划分图

## 问题背景 (le problème)

Le réseau social, la molécule, la base de connaissances, le réseau de référence, le diagramme, tout est une image.

Dans le réseau social, par exemple, vous pouvez prévoir ce que les utilisateurs achèteront. L'historique de leurs propres achats est important, mais celui de leurs amis est peut-être plus important.

Réfléchissez à la molécule: vous voulez prédire si elle se liera avec les protéines.

Le réseau neural graphique (GNN) est le domaine de croissance le plus rapide de l'apprentissage en profondeur, le développement de la découverte de médicaments, de la recommandation sociale, du dépistage des fraudes et du dépistage des données.

Vous avez besoin de quatre choses:
1. Utiliser la méthode de représentation de la matrice, afin de procéder à la multiplication de la matrice
2. 探索图结构的遍历算法
3. La matrice de Raplas, la matrice la plus importante du spectre
4. 消息传递, même GNN 运转的操作

## 核心概念 (Le concept)

### 图:节点与边(Graphiques: Nodes et bords)

图(Graphique)$G = (V, E)$由顶点(节点,Vertices/Nodes)$V$Et les bornes$E$组成, chaque section est reliée à deux points.

**有向与无向。**Dans le graphe non-directionné,$(u, v)$Indiquer $u$ connexion $v$, en même temps $v$ connexion $u$△ dans une image (Directed Graph,Digraph)$(u, v)$Indiquer $u$À l' orientation$v$Mais la relation inversée n'est pas forcément établie.

**加权与无权。**无权图 (en anglais seulement) du graphique non pondéré (en anglais seulement) contient ou n'existe pas deux types d'états.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### La Matrice d'Ajacence

邻接矩阵(Matrice d'adjacence)$A$Il est le centre de la réflexion.$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的 $A$Pour la première fois:$A[i][j] = A[j][i]$❖ Dans le cadre de la mise en œuvre de la politique de sécurité,$A[i][j]$= 边 $(i, j)$Le poids de la vie.

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

La réaction de chaque GNN est de$A$Le calcul de la réaction à l'action de l'image

### - Le niveau de la formation

Le degré de l'entrée est le nombre de côtés liés à l'entrée.

度矩阵 (matrice de degré)$D$C'est à dire:

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

对于三角形示例,$D = \mathop{\mathrm{diag}}(2, 2, 2)$Parce que chaque nœud est relié à deux autres nœuds.

Le niveau de la distribution du réseau révèle sa structure: le réseau social suit les lois, un petit nombre de centres sont associés à une grande quantité de points; le niveau du tableau est réellement réparti.

### BFS et DFS

Il y a deux types de calculs de base, tous deux doivent être maîtrisés.

**广度优先搜索（Breadth-First Search，BFS）：**Il faut savoir que les gens sont des voisins.

```
从节点 0 开始 BFS：
  访问 0
  队列： [1, 2]        (0 的邻居)
  访问 1
  队列： [2, 3]        (加入 1 的邻居)
  访问 2
  队列： [3]           (2 的邻居已经访问)
  访问 3
  队列： []            (完成)
```

BFS trouve le chemin le plus court du diagramme sans autorité. La distance entre le point de départ et le point de départ est égale à la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence.

**深度优先搜索（Depth-First Search，DFS）：**尽可能深入,再回溯──使用后进先出(Last In, First Out,LIFO) 或递归──

```
从节点 0 开始 DFS：
  访问 0
  栈： [1, 2]        (0 的邻居)
  访问 2               (出栈)
  栈： [1, 3]         (加入 2 的邻居)
  访问 3               (出栈)
  栈： [1]
  访问 1               (出栈)
  栈： []             (完成)
```

DFS peut être utilisé:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### Le Graphe Laplacien)

$L = D - A$︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-

Pour le troisième:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

La réaction de la société est importante:

1. **$L$ 是半正定的（Positive Semidefinite）。**Toutes les caractéristiques$\ge 0$Il y a une autre.

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值; contenant 3 互连通分量的图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**La valeur de fiedler 大 signifie que la connexion est étroite, la valeur de fiedler 小则 signifie que la connexion est faible, c'est-à-dire que la valeur de fiedler ︎ est faible.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**Le segmentage est attribué à un groupe, le segmentage à un autre groupe.

```mermaid
graph TD
    subgraph "从图到矩阵"
        G["图 G"] --> A["邻接矩阵 A"]
        G --> D["度矩阵 D"]
        A --> L["拉普拉斯矩阵 L = D - A"]
        D --> L
    end
    subgraph "谱分析"
        L --> E["L 的特征值"]
        L --> V["L 的特征向量"]
        E --> C["连通分量（零特征值）"]
        E --> F["连通性（Fiedler 值）"]
        V --> S["谱聚类"]
    end
```

### 谱性质(Propriétés spectrales)

La valeur des caractéristiques des matrices voisines et des matrices rapprochées n'a pas besoin d'être dévoilée pour révéler la structure de la matrice.

**谱聚类**Le processus est le suivant:
1. 计算拉普拉斯矩阵 $L$
2. Je veux le trouver .$L$$k$个最小特征值对应的特征向量,跳过第一个,连通图中它是全1向量
3. Ces caractéristiques sont considérées comme les nouveaux points de référence de chaque point.
4. Dans ces places de travail$k$- signifie 聚类

Pourquoi ça marche ?$L$Les points de contact étroitement liés obtiennent une valeur de la charge étroitement liée, les points de distribution sont divisés par des valeurs différentes, de sorte que la charge étroitement liée se démarque naturellement.

**与随机游走的联系。**Le temps de mélange est déterminé par l'intervalle de la gamme de différences spectrales.

### 消息传递(Message passé)

C'est le fonctionnement central du réseau: chaque nœud recueille des informations du voisin, se rassemble et renouvelle son état.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

Pour les autres, le taux de change est le plus bas.

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

C'est en fait une forme de matrice.$H$est la matrice composée de tous les éléments,$A$est le voisinage:

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

Parmi eux $A_{\text{norm}}$est unité de la matrice voisine, pour chaque ligne d'éléments

Une tour de message fait voir à chaque point le voisin direct, deux tours le voisin du voisin,$K$Retour à chaque point de service$K$跳邻域内信息──

```mermaid
graph LR
    subgraph "第 0 轮"
        A0["节点 A： [1,0]"]
        B0["节点 B： [0,1]"]
        C0["节点 C： [1,1]"]
    end
    subgraph "第 1 轮（聚合邻居）"
        A1["节点 A： avg(B,C) = [0.5, 1.0]"]
        B1["节点 B： avg(A,C) = [1.0, 0.5]"]
        C1["节点 C： avg(A,B) = [0.5, 0.5]"]
    end
    A0 --> A1
    B0 --> A1
    C0 --> A1
    A0 --> B1
    C0 --> B1
    A0 --> C1
    B0 --> C1
```

### 概念与机器学习应用 (Concepts et applications du mécanisme de calcul)

| 概念 | 机器学习应用 |
|---------|---------------|
| 邻接矩阵 | GNN 输入表示 |
| 图拉普拉斯矩阵 | 谱聚类、社区发现 |
| BFS/DFS | 知识图谱遍历、路径查找 |
| 度分布 | 节点重要性、特征工程 |
| 消息传递 | GNN 层，如图卷积网络（GCN）、图注意力网络（GAT）、GraphSAGE |
| L 的特征值 | 社区发现、图划分 |
| 谱聚类 | 无监督节点分组 |
| PageRank | 节点重要性、网页搜索 |

```figure
graph-degree-distribution
```

## 动手实现(Cachez-le)

### 第 1 步: de zéro réaliser Graph 类(Étapes 1: Graph class à partir de zéro)

```python
class Graph:
    def __init__(self, n_nodes, directed=False):
        self.n = n_nodes
        self.directed = directed
        self.adj = {i: {} for i in range(n_nodes)}

    def add_edge(self, u, v, weight=1.0):
        self.adj[u][v] = weight
        if not self.directed:
            self.adj[v][u] = weight

    def neighbors(self, node):
        return list(self.adj[node].keys())

    def degree(self, node):
        return len(self.adj[node])

    def weighted_degree(self, node):
        return sum(self.adj[node].values())

    def adjacency_matrix(self):
        import numpy as np
        A = np.zeros((self.n, self.n))
        for u in range(self.n):
            for v, w in self.adj[u].items():
                A[u][v] = w
        return A

    def degree_matrix(self):
        import numpy as np
        D = np.zeros((self.n, self.n))
        for i in range(self.n):
            D[i][i] = self.weighted_degree(i)
        return D

    def laplacian(self):
        return self.degree_matrix() - self.adjacency_matrix()
```

邻接表 邻接表 邻近名单`self.adj`) High Efficiency Storage Neighbourhood. Neighbourhood Ratio Transformation utilisation numpy, parce que tous les calculs de données ont besoin de lui.

### 第2 步:BFS et DFS(Étapes 2: BFS et DFS)

```python
from collections import deque

def bfs(graph, start):
    visited = set()
    order = []
    distances = {}
    queue = deque([(start, 0)])
    visited.add(start)
    while queue:
        node, dist = queue.popleft()
        order.append(node)
        distances[node] = dist
        for neighbor in graph.neighbors(node):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, dist + 1))
    return order, distances


def dfs(graph, start):
    visited = set()
    order = []
    stack = [start]
    while stack:
        node = stack.pop()
        if node in visited:
            continue
        visited.add(node)
        order.append(node)
        for neighbor in reversed(graph.neighbors(node)):
            if neighbor not in visited:
                stack.append(neighbor)
    return order
```

BFS 使用双端队列 (deque),以$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每节一次,时间复杂度为 $O(V + E)$Il y a une autre.

### 第 3 步:连通分量与拉普拉斯特征值( Étape 3: Components connectés et valeurs propres laplaciennes)

```python
def connected_components(graph):
    visited = set()
    components = []
    for node in range(graph.n):
        if node not in visited:
            order, _ = bfs(graph, node)
            visited.update(order)
            components.append(order)
    return components


def laplacian_eigenvalues(graph):
    import numpy as np
    L = graph.laplacian()
    eigenvalues = np.linalg.eigvalsh(L)
    return eigenvalues
```

`eigvalsh`Utilisé pour la matrice de référence, la matrice de rapraise sans orientation est toujours la matrice de référence. Elle retourne en fonction de l'ordre de référence, la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur.

### 第 4 步:谱聚类(Étapes 4: Clusterage spectrale)

```python
def spectral_clustering(graph, k=2):
    import numpy as np
    L = graph.laplacian()
    eigenvalues, eigenvectors = np.linalg.eigh(L)
    features = eigenvectors[:, 1:k+1]

    labels = np.zeros(graph.n, dtype=int)
    for i in range(graph.n):
        if features[i, 0] >= 0:
            labels[i] = 0
        else:
            labels[i] = 1
    return labels
```

$k=2$Le nombre de symboles de la taille de la pièce sera divisé en deux.$k>2$时,应在前 $k$个特征向量上运行 $k$- signifie, exclure la normale de l'ensemble des caractéristiques de l'échelle.

### 第 5 步:消息传递(Étapes 5: Passage du message)

```python
def message_passing(graph, features, weight_matrix):
    import numpy as np
    A = graph.adjacency_matrix()
    row_sums = A.sum(axis=1, keepdims=True)
    row_sums[row_sums == 0] = 1
    A_norm = A / row_sums
    aggregated = A_norm @ features
    output = aggregated @ weight_matrix
    return output
```

C'est une série de transmissions de nouvelles GNN. Chaque nouvelle caractéristique de chaque nœud est augmentée par la moyenne des caractéristiques des voisins, la reprise de la charge de la matrice change.

## 实际应用(Utilisez-le)

Utilisez le réseau x et numpy, la même opération peut être effectuée:

```python
import networkx as nx
import numpy as np

G = nx.karate_club_graph()

A = nx.adjacency_matrix(G).toarray()
L = nx.laplacian_matrix(G).toarray()

eigenvalues = np.linalg.eigvalsh(L.astype(float))
print(f"Smallest eigenvalues: {eigenvalues[:5]}")
print(f"Connected components: {nx.number_connected_components(G)}")

communities = nx.community.greedy_modularity_communities(G)
print(f"Communities found: {len(communities)}")

pr = nx.pagerank(G)
top_nodes = sorted(pr.items(), key=lambda x: x[1], reverse=True)[:5]
print(f"Top 5 PageRank nodes: {top_nodes}")
```

Le réseau est optimisé pour traiter des images de taille, utilisées dans un environnement de production, en utilisant la version de réalisation à partir de zéro pour comprendre son fonctionnement.

### analyse de la gamme de spectre)

```python
import numpy as np

A = np.array([
    [0, 1, 1, 0, 0],
    [1, 0, 1, 0, 0],
    [1, 1, 0, 1, 0],
    [0, 0, 1, 0, 1],
    [0, 0, 0, 1, 0]
])

D = np.diag(A.sum(axis=1))
L = D - A

eigenvalues, eigenvectors = np.linalg.eigh(L)
print(f"Eigenvalues: {np.round(eigenvalues, 4)}")
print(f"Fiedler value: {eigenvalues[1]:.4f}")
print(f"Fiedler vector: {np.round(eigenvectors[:, 1], 4)}")

fiedler = eigenvectors[:, 1]
group_a = np.where(fiedler >= 0)[0]
group_b = np.where(fiedler < 0)[0]
print(f"Cluster A: {group_a}")
print(f"Cluster B: {group_b}")
```

Le travail principal est réalisé par le fiedler à la quantité.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-graph-analysis.md`: analyse des données structurelles

## 关联知识(Connections)

| 概念 | 出现场景 |
|---------|------------------|
| 邻接矩阵 | GCN、GAT、GraphSAGE 输入 |
| 拉普拉斯矩阵 | 谱聚类、ChebNet 滤波器 |
| BFS | 知识图谱遍历、最短路径查询 |
| 消息传递 | 每个 GNN 层、神经消息传递 |
| 谱间隙 | 图连通性、随机游走的混合时间 |
| 度分布 | 幂律网络、节点特征工程 |
| 连通分量 | 预处理、处理非连通图 |
| PageRank | 节点重要性排序、注意力初始化 |

GNN 值得特别说明──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) 图卷积使用添加自环的邻属矩阵 $\hat{A} = A + I$- Le numéro de la liste:

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

Parmi eux $\hat{A} = A + I$, c'est-à-dire le voisinage de la ligne de contact;$\hat{D}$Oui $\hat{A}$La dimension de la matrice. Le cercle s'assure que chaque point de la collecte contient ses propres caractéristiques.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$Il y a une réunion de la réunion des voisins.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$Je sais pourquoi le GCN est efficace.

## 练习(Les exercices)

1. **从零实现 PageRank。**Depuis le point de départ, chaque étape est réalisée pour tous les points de v de calcul: score (v) = (1-d) /n + d * somme (s) = (u) /out_degree (u))

2. **使用谱聚类发现社区。**La création contient deux diagrammes distinctes, par exemple deux qui ne passent que par une seule section de connexion.

3. **实现 Dijkstra 算法，** Le plus court chemin de la demande de plus de pouvoir  sur la même table, comparaison avec les résultats de la BFS 

4. **构建两层消息传递网络。**Utilisation de différentes références de poids.

5. **分析真实世界的图。**Utilisation du tableau du club de karaté, 34 个节点、78 条边) ⋅ calcul de la distribution、 拉普拉斯特征值和谱聚类,将谱聚类结果与已知真实划分比较──

### 提示(Des conseils)

**练习 1。**Utiliser la formule donnée dans l'exercice. Les nœuds qui ne sont pas exclus doivent donner leur propre score à tous les nœuds, sinon le score total sera inférieur à 1.`pagerank(graph)`Pour le contraste.

**练习 2。**Utilisation `add_edge`Construisez deux groupes, mettez-les ensemble, puis faites-les.`spectral_clustering(graph, k=2)`◊ Vérifiez si chaque équipe est divisée par le même label── lorsque vous continuez à ajouter à travers le bord, imprimez `laplacian()`La valeur de la deuxième caractéristique, à mesure que les deux groupes se connectent, augmente progressivement.

**练习 3。**Utilisation `heapq`维护优先队列, chaque fois étendu à la distance connue de la plus petite ligne de contact actuelle.`bfs(graph, start)`Le nombre de niveaux du centre de l'élément.

**练习 4。**Pour les unités de réaction`features`, ainsi chaque ligne est marquée par un nœud, puis appliquer deux fois `message_passing`                                                                                                                                                                                                                                                              $v$Les éléments non-zéro dans la ligne de référence indiquent quels sont les points atteints.$v$◊ Le groupe de points ne dépasse pas 2 points par rapport au groupe de points de recherche prioritaire.

**练习 5。** `networkx.karate_club_graph()` fourni des listes de bord ainsi que des attributs de points `club`Les étiquettes de réels.`Graph`En milieu, vérifiez si elle a 34 points et 78 points.`spectral_clustering`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `club`值比较, attention à deux étiquettes

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 图（Graph） | “节点与边” | 编码两两关系的数学结构 $G=(V,E)$ |
| 邻接矩阵（Adjacency Matrix） | “连接表” | $n \times n$ 矩阵，节点 $i$ 与 $j$ 相连时 $A[i][j] = 1$ |
| 度（Degree） | “节点连接有多广” | 与节点相接的边数 |
| 拉普拉斯矩阵（Laplacian） | “D 减 A” | $L = D - A$，其特征值揭示图结构 |
| Fiedler 值（Fiedler Value） | “代数连通度” | $L$ 的最小非零特征值，衡量图连接的紧密程度 |
| 广度优先搜索（BFS） | “逐层搜索” | 先访问所有邻居再深入的遍历，能找到最短路径 |
| 深度优先搜索（DFS） | “先深入” | 沿一条路径走到底再回溯的遍历 |
| 消息传递（Message Passing） | “节点与邻居交流” | 各节点聚合邻居信息，是 GNN 的核心 |
| 谱聚类（Spectral Clustering） | “按特征向量聚类” | 使用图拉普拉斯矩阵的特征向量划分图 |
| 连通分量（Connected Component） | “独立的一块” | 每个节点都可到达其他任意节点的极大子图 |

## 延伸阅读(Profondir la lecture)

- **Kipf 与 Welling（2017）**: utilisation du réseau de diagrammes pour effectuer une demi-surveillance de la classification avec des réseaux convolutifs graphiques)
- **Spielman（2012）**Le tableau de l'échantillon est le tableau de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échon de l'échantillon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'éch
- **Hamilton（2020）**Le programme de formation est basé sur la formation des chercheurs en sciences de l'information et de l'information.
- **Bronstein 等（2021）**Le projet de loi de l'Union européenne sur les systèmes de géométrie et de géodésique (CEG) a été adopté par le Conseil européen des régions de l'Europe centrale et orientale.
- **Veličković 等（2018）**Le réseau de l'attention (en anglais seulement) est un réseau de l'attention (en anglais seulement).
