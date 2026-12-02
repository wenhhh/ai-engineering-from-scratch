# 机器学习图论(Mashin Öğrenimi için Graf Teorisi)

> 图是表示关系的数据结构── eğer veriler bağlantılı bir ilişki içermektedirse, 图论 gerekir──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 构建支持邻属矩阵/邻属表表示的图类,并实现 BFS与 DFS 遍历
- 计算图拉普拉斯矩阵, özelliği değerini kullanarak kontrol et 连通分量并对节点聚合
- Bir döngü GNN mesaj aktarımı, komşu metrekür çarpma biçimini yeniden birleştirmek için gerçekleştirilmelidir.
- 应用谱聚类, Fiedler 向量划分图

## 问题背景 (Problem)

社交网络、分子、知識库、引用网络、路线图,全都是图──传统机器学习 (Machine Learning,ML) DATA'yı bir düz tablo olarak görüyor, her satır birbirinden bağımsız, her özellik bir satır oluşturur.

Örneğin sosyal ağlarda, kullanıcıların hangi ürünleri satın alacağını tahmin etmek gerekir. Kullanıcıların kendi satın alma tarihini önemli, ancak arkadaşlarının satın alma tarihini daha önemli olabilir.

Yeniden bir kez daha moleküllere bak: Proteinlerle birleştiğini tahmin etmek istersin. Atomlar önemli, ama aslında önemli olan atomların birbirlerine nasıl bağlandığını.

Grafik Sinir Ağı (GNN) derin öğrenim, ilaç keşfi, sosyal öneriler, aldatmaca test ve bilgi çizelgesi önerileri arasında en hızlı büyüyen alanıdır.

Sana dört şey lazım:
1. Metodonu kullanarak, metodonu çarpma işlemini yapabilmek için
2. 探索图结构的遍历算法
3. Raplas'ın en önemli matçları
4. 消息传递, GNN 运转的操作 bile

## 核心概念(Köncept)

### 图:节点与边(Graflar: düğümler ve kenarlar)

图(Graf)$G = (V, E)$由顶点(节点,Vertices/Knodular)$V$和边(Kemerler)$E$组成,每条边连接两个节点──

**有向与无向。**Yönsüz Grafik)$(u, v)$Göster$u$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $v$Aynı zamanda$v$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $u$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ $(u, v)$Göster$u$Yönlendirme$v$Ama ters yönde ilişki kesinlikle oluşmaz.

**加权与无权。**无权图 (Bedenli Graf) içindeki kenar sadece iki durum vardır veya yoktur.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### 邻接矩阵(Gelişkenlik Matrisi)

邻接矩阵(Kelişim Matrisi)$A$Yöntem gösterme:$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的 $A$"Devamlı"$A[i][j] = A[j][i]$❖加权图中,$A[i][j]$= 边 $(i, j)$- Evet.

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

隣接矩阵是每个 GNN 的输入──对 $A$Çizgiyi karşılamak için bir matron çalışması.

### 度(Degre)

节点的度(Degree) 与之相连的边数──有向图还区分入度(In-degree,进入的边) 和出度(Out-degree,指出的边) 

度矩阵(Degre Matrix)$D$Evet, doğru yönde.

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

三角形 örneği için,$D = \mathop{\mathrm{diag}}(2, 2, 2)$Çünkü her nokta diğer iki noktaya bağlanır.

度反映节点重要性──度高意味着枢纽节点(Hub Node)──网络的度分布揭示其结构: 网络遵循律,少数枢纽配上大量叶节点;随机图的度则呈泊松分布──

### BFS ile DFS(BFS ve DFS)

Bu iki temel algoritma, her ikisi de bilgiye ihtiyaç duyar.

**广度优先搜索（Breadth-First Search，BFS）：**Önce tüm komşuları, tekrar komşuların komşularını keşfetmek.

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

BFS, bir nokta arasındaki mesafeyi bulur. Bu nedenle BFS, sosyal ağlarda atlama mesafesinin hesaplanması için kullanılır.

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

DFS kullanılabilir:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### 图拉普拉斯矩阵 (Graph Laplacian)

$L = D - A$Bu, Spektral Graph Teorisi'nin en önemli matçları arasındadır.

Üç bölge için:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

Raplas'ın önemli bir özelliği:

1. **$L$ 是半正定的（Positive Semidefinite）。**Tüm özellikler değerlidir.$\ge 0$- Evet.

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值;包含3 互连通分量的图有三个零特征值──

3. **最小非零特征值（Fiedler 值）衡量连通性。**Fiedler 值大 图 连接紧密, 值小则 图存在弱处,即瓶── anlamına gelir.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**分量为正的节点归归为一组,为负的归归为另一组――这是谱聚类 (Spectral Clustering)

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

### 谱性质(Spektral Özellikler)

Komşu matron ve Lapras matronunun özellik değerleri yapısal özellikleri ortaya çıkarmak için geçilmemektedir.

**谱聚类**Bu süreç aşağıdaki gibi:
1. 计算拉普拉斯矩阵 $L$
2. Aramak$L$$k$个最小特征值对应的特征向量,跳过第一个,连通图中它是全1向量
3. Bu özellikleri her noktadan yeni bir simge olarak kullanın.
4. Bu otellerde yürüyüş yapın.$k$-Bölümler

Neden işe yarıyor?$L$Özellikleri vektör kodlama grafikindeki en düz işlevi. Bağlı sıkı düğümler birbirine yakın özellikleri vektör değerini elde ederken, kaplı kesilmiş düğümler farklı değerler elde eder. Bu nedenle özellikler vektör doğal olarak birbirinden ayrılır.

**与随机游走的联系。**归一化拉普拉斯矩阵与图上的随机游走 (随机游走) 关于──随机游走的平稳分布与节点度成正比;混合时间──混合时间──混合时间── mixing time,即游走收有多快) 取决于谱间隙── 随机游走 (random walk) 关于──随机游走的平稳分布与节点度成正比;混合时间── mixing time,即游走收有多快) 取决于谱间隙── 随机游走的谱间隙── 随机游走的平稳分布与节点度成正比;混合时间── mixing time,即游走收有多快 (即游走收有多快) 取决于谱间隙── 随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机游走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随机走的随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随随

### 消息传递(Message Passing)

Bu, sinir ağının çekirdeği işlevi: Her noktayı komşulardan haber toplar, toplanır ve kendi durumunu yeniler.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

最简单的形式中,AGGREGATE = 平均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

Bu aslında bir çarpma metni.$H$Tüm nokta özellikleri oluşturan bir matron,$A$Yakın bir bölge:

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

İçlerinden $A_{\text{norm}}$Bu, komşu matronun birleştirilmesi, her elementin birliğine göre 1 olarak oluşur.

Bir haber haberci, her noktayı doğrudan komşuya, iki haberci komşuya,$K$Her noktaya bir düzen ver.$K$跳邻域内信息──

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

### 概念与机器学习应用 (İşlemeler ve ML uygulamaları)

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

## 动手实现(Build It)

### 第 1 步:从零实现 Graph 类(Adım 1: Grub sınıfı sıfırdan)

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

邻接表(Kelişme Listesi,`self.adj`) Yüksek verimlilik depolama komşu.

### 第2 步:BFS ile DFS(Adım 2: BFS ve DFS)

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

BFS 使用双端队列 (BFS 使用双端队列)$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每节一次,时间复杂度为 $O(V + E)$- Evet.

### 第 3 步:连通分量与拉普拉斯特征值(Adım 3: Bağlı bileşenler ve Laplak öz değerleri)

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

`eigvalsh`Ardından, bir dizi sıfır değeri ile bağlantılı olarak değerleri tekrar tekrar değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerleri ile birlikte değerlendiriyor.

### 第 4 步:谱聚类(Adım 4: Spektral gruplama)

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

$k=2$Bu da bir çok şey.$k>2$时,应在前 $k$个特征向量上运行 $k$-Böylece, sıradanın tüm özelliklerini ortadan kaldırmak.

### 第 5 步:消息传递(Adım 5: Mesaj geçişi)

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

Bu, bir GNN haber aktarımını bir döngüsüdür. Her bir düğümün yeni özelliği komşu özelliğinin artışına, yeniden geçiş ağırlığı düzeninin değişmesine neden olur.

## 实际应用(Use It)

Şebekeden ve numpy'den faydalanmak için aynı işlemleri yapmalısınız.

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

Networkx  Optimization  后端  后端  后端  后端  后端  后端  后端  后端  后端  后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后端 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后 后

### Numpy 谱分析(numpy spektral analiz)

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

Fiedler tarafından yapılan çalışmaların başlıca kısmı ise, ︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-︎-

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-graph-analysis.md`: yapısal verileri analiz etme becerileri referansı

## 关联知识(İlişkiler)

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

GNN 特別说明価値がある──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) içindeki 图卷积 添加自环的邻属矩阵 $\hat{A} = A + I$- ...

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

İçlerinden $\hat{A} = A + I$, yani komşu bir dilekçe;$\hat{D}$Evet .$\hat{A}$Bu, birleştirme mesajı ile birlikte gerçekleşmektedir.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$Bu da birleştirilme ve birleştirilme nedeniyle, burada bir raplas metronu ortaya çıkar.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$GCN'nin neden işe yarayacağını anlıyorum.

## 练习(Eğitimler)

1. **从零实现 PageRank。**Ortalama 分数開始,每一步对所有指向 v 的 u 计算:score(v) = (1-d) /n + d * sum(score(u) /out_degree(u))。使用d=0.85,运行至收,即变化 < 1e-6──在小型网页图上测试──

2. **使用谱聚类发现社区。**创建包含两个明显分离的图,例如两个通过一个边连接的团 (例如两个通过一个边连接的团)                                                                                                                                                                                                                                                

3. **实现 Dijkstra 算法，**求权图的最短路径──在同一张所有权重相等图上,与BFS 结果相比──

4. **构建两层消息传递网络。**İki kez mesaj aktarma uygulaması kullanılarak iki kez gösterilen iki dönümden sonra, her bir nokta iki kez komşu alanı bilgisi elde eder.

5. **分析真实世界的图。**kullanmak için kullanmak için kullanın.

### 提示(İşaretler)

**练习 1。**Uses Exercise'de verilen formüller. Dışarı çıkmayan noktaların kendi puanlarını tüm noktalara ortalama olarak ayırmaları gerekir, aksi takdirde toplam puan 1'den daha düşük olacaktır.`pagerank(graph)`- Karşılaştırmak için.

**练习 2。**Kullanım`add_edge`İki grup oluştur, bir kenara bağla ve sonra onları kullan.`spectral_clustering(graph, k=2)`◊ Her grubun aynı etiketlere ayrılıp ayrılmadığını kontrol et.`laplacian()`İki grupın birbirine bağlanmasıyla birlikte, bu değer giderek artır.

**练习 3。**Kullanım`heapq`维护优先队列,每次都扩展目前已知距离最小节点――所有边权重设为1,检查每节点到起点的Djkstra 距离是否等`bfs(graph, start)`Orta noktaların sayısı:

**练习 4。**Birlik olarak.`features`Böylece her bir dizin bir nokta işaret eder ve iki kez uygulanır.`message_passing`Bu zamanın bir parçası.$v$Sıralamada bulunan sıfır olmayan elementler hangi noktalara ulaştığını gösterir.$v$◊ Bu toplamı, genişlik önceliği aramalarında 2'den fazla olmayan nokta toplamı karşılaştırması olacaktır.

**练习 5。** `networkx.karate_club_graph()`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `club`İçinde gerçek sınıf etiketleri.`Graph`Bu arada 34 nokta ve 78 nokta var mı diye kontrol edelim.`spectral_clustering` 得到的标签与 `club`值比较, dikkat edin iki etiket adı birbirine değişebilir.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- **Kipf 与 Welling（2017）**: kullanmak 图卷积网络进行半监督分类(Graph Convolutional Networks ile Yarım Denetimli Sınıflandırma)
- **Spielman（2012）**Spektral Graph Teorisi) 讲义──拉普拉斯矩阵、谱间隙和图划分的权威入门──
- **Hamilton（2020）**:图表示学习(Graph Representation Learning)。覆盖 GNN 基础到应用的书籍。
- **Bronstein 等（2021）**Geometrik Derin Öğrenme: Gridler, Gruplar, Graflar, Jeodetik ve Ölçüler) 
- **Veličković 等（2018）**Bu nedenle, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkatli bir şekilde dikkat çekmek için bir araç oluşturmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için, dikkat çekmek için bir araç kullanmak için.
