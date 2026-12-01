# 机器学习图论(机器学习的图形理论)

> 图是表示关系的数据结构. 如果数据存在连接关系,就需要图论.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 构建支持邻属矩阵/邻属表表表示图类,并实现BFS与DFS 遍历
- 计算图拉普拉斯矩阵,使用其特征值检测连通分量并对节点聚合
- 将一轮 GNN 式消息传递实现归纳邻矩阵乘法
- 应用谱聚类,使用Fiedler向量划分图

## 问题背景问题

社交网络,分子,知识库,引用网络,路线图,全都是图――传统机器学习 (Machine Learning,ML) 将数据视为平面表格,每个行是相互独立的,每个特征占一列――但连接结构本身重要时,表格就不够用了――

通过社交网络,你想预测用户会购买什么产品.

再看分子:你想预测它是否会与蛋白质结合.原子很重要,但真正重要的是原子如何相互结合.

图神经网络 (图神经网络,GNN) 是深度学习中增长最快的领域,支药物发现,社交推,欺诈检测和知识图谱推理.

你需要四件事:
1. 用矩阵表示图的方法,以便进行矩阵乘法
2. 探索图结构的遍历算法
3. 拉普拉斯矩阵,即谱图论中最重要的矩阵
4. 消息传递,即使 GNN 运转的操作

## 核心概念 (概念)

### 图:节点与边 (图:节点与边)

图(图表)$G = (V, E)$通过顶点,节点,节/节点)$V$边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边边$E$组成,每条边连接两个节点.

**有向与无向。**在无向图中,边$(u, v)$表示$u$连接$v$同时$v$连接$u$△在有向图中,边$(u, v)$表示$u$指向$v$但反向关系不一定成立.

**加权与无权。**无权图 (无权图) 中的边只有存在或不存在两种状态.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### 邻接矩阵 (邻近矩阵)

邻接矩阵 (邻矩阵)$A$是核心表示.$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的$A$对称:$A[i][j] = A[j][i]$│加权图中,$A[i][j]$边边$(i, j)$权重的权重.

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

邻属矩阵是每个 GNN 的输入.$A$矩阵运算对应图的操作.

### 度(程度)

节点的度 (度) 是与相连的边数. 有向图还区分入度 (度) 和出度 (度) 度 (度) 指出的边.

度矩阵 (度矩阵)$D$是对角矩阵:

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

对于三角形示例,$D = \mathop{\mathrm{diag}}(2, 2, 2)$因为每个节点都连接到另外两个节点.

度反映节点的重要性.度高意味着枢纽节点.

### 欧盟与欧盟的合作关系

这两种基本的算法,都需要掌握.

**广度优先搜索（Breadth-First Search，BFS）：**首先探索所有邻居,再探索邻居的邻居.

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

 BFS 找到无权图中的最短路径. 从起点到任一节点的距离等于 BFS 首次发现该节点时的层次数. 因此, BFS 在社交网络中被用于跳跃距离计算.

**深度优先搜索（Depth-First Search，DFS）：**尽可能深入,再回归. 使用后进先出.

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

可用于:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### 图拉普拉斯矩阵 (图拉普拉斯矩阵)

$L = D - A$△这是谱图论 (Spectal Graph Theory) 中最重要的矩阵.

对于三角形:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

拉普拉斯矩阵具有重要性:

1. **$L$ 是半正定的（Positive Semidefinite）。**所有特征都值$\ge 0$,我知道.

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值;包含3个互连分量的图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**值大意味着图连接紧密,小值则意味着图存在弱处,即瓶.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**分量为正节点归为一组,为负归为另一组.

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

### 谱性质 (谱性质)

邻近矩阵和拉普拉斯矩阵的特征值不需要经过,以便揭示结构性质.

**谱聚类**过程如下:
1. 计算拉普拉斯矩阵$L$
2. 寻找$L$的$k$个最小特征值对应的特征向量,跳过第一个,连通图中它是全1向量
3. 将这些特征作为各节点的新标志
4. 在这些坐标上运行$k$- 聚类的意思

为什么有效?$L$连接紧密的节点获得相近的特征向量值,被瓶分开的节点获得不同的值,因此特征向量自然分离出各.

**与随机游走的联系。**归结拉普拉斯矩阵与图上的随机游走 (随机走) 关于──随机游走的平稳分布与节点度成正比;混合时间──混合时间──混合时间,即游走收有多快) 取决于谱间隙──光谱差距──

### 消息传递(消息传递)

这是神经网络的核心操作:每个节点从邻居收集信息,集成后更新自己的状态.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

最简单的形式中,AGGREGATE = 平均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

它本质上就是矩阵乘法.$H$是所有节点特征组成的矩阵,$A$是邻近矩阵:

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

其中$A_{\text{norm}}$是归结邻属矩阵,每行元素之和为1.

一轮传递让每个节点看到直接邻居,两轮让它看到邻居的邻居,$K$轮则给每个节点提供$K$跳邻域内的信息――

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

### 概念与机器学习应用 (概念和 ML应用)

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

## 动手实现(建立它)

### 第1步:从零实现图类 (从零实现图类)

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

邻接表 邻近名单`self.adj`由于所有谱运算都需要它.

### 第2步:BFS与DFS (第二步:BFS和DFS)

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

片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片,片$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每节点一次,时间复杂为 $O(V + E)$,我知道.

### 第3步:连通分量与拉普拉斯特征值(步骤3:连接的组件和拉普拉斯的本值)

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

`eigvalsh`用于对称矩阵,无向图的拉普拉斯矩阵始终对称.它按升级返回特征值,数数数零特征值即可得到连接分数.

### 第4步:谱聚类 (步骤4:光谱集群)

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

$k=2$时,Fiedler向量符号将图分成两.$k>2$时,应在前面$k$个特征向量上运行$k$,除了平凡的全1特征向量.

### 第5步:消息传递 (第5步:消息传递)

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

这就是一个轮 GNN 消息传递. 每个节点的新特征都会增加邻居特征的权力平均,再经过权力矩阵的变化.

## 实际应用 (使用它)

使用网络x 和 numpy,同样的操作可以一行完成:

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

通过优化网络,后端处理任意规模图片. 在生产环境中使用它,从零实现版本理解它的工作原理.

### 谱分析 (谱分析)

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

主要工作由Fiedler 向量完成.正分量归一,负分量归另一.无需代优化,只需要一次特征分解.

## 交付成果(发送它)

本课产出:
- `outputs/skill-graph-analysis.md`分析图结构数据的技能参考

## 关联知识(连接)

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

值得特别说明的 GNN 图卷积网络 (图卷积网络) 图卷积在图形卷积网络,GCN,Kipf与Welling,2017) 中使用添加自环的邻属矩阵$\hat{A} = A + I$其他:

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

其中$\hat{A} = A + I$邻近矩阵加环$\hat{D}$是 $\hat{A}$通过结,每个节点都具有其特征.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$由于该归结与 关系,而在此出现拉普拉斯矩阵.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$现在我已经明白了GCN为什么有效.

## 练习(练习)

1. **从零实现 PageRank。**从均分数开始,每一步对所有指向 v 的 u 计算:score(v) = (1-d) /n + d * sum(score(u) /out_degree(u))。使用d=0.85,运行至收,即变化 < 1e-6──在小型网页图上测试──

2. **使用谱聚类发现社区。**创建包含两个明显分离的图,例如两个通过一个边缘连接的团队,

3. **实现 Dijkstra 算法，**求权图的最短路径──在同一张权权重相等图上,与BFS结果相比──

4. **构建两层消息传递网络。**使用不同权重矩阵应用两次传递信息.

5. **分析真实世界的图。**使用空手道俱乐部图,将谱聚类结果与已知真实划分比较──

### 提示(提示)

**练习 1。**使用练习中给出的公式──没有边缘节点必须把自己的分数均分给所有节点,否则总分就会低于1──每次代后检查各节点分数之和是否为1,并将你的结果与`pagerank(graph)`对于比较.

**练习 2。**使用 `add_edge`构建两个团队,用一条边把它们连接在一起,然后调用`spectral_clustering(graph, k=2)`查看每个团队是否分为相同标签.`laplacian()`随着两个群体的连接变得紧密,这个值将逐渐增加.

**练习 3。**使用 `heapq`维护优先排列,每次都扩展目前已知距离最小节点.`bfs(graph, start)`中该节点所在层次数量

**练习 4。**以单位矩阵作为`features`它们每次都标记一个节点,然后应用两次.`message_passing`,现在节点$v$现在的零点中,$v$△将该集合与广度优先搜索中距离不超过2个节点集合的比较.

**练习 5。** `networkx.karate_club_graph()`提供边缘列表以及节点属性`club`中的真实类别标签.将这些边复制到`Graph`检查是否有34个节点和78条边缘.`spectral_clustering`得到标签与`club`值比较,注意两个标签名称可以互换.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- **Kipf 与 Welling（2017）**图卷积网络进行半监督分类(半监督分类与图形卷积网络) ・开启现代 GNN 的论文,展示谱图卷积如何简化为消息传递──
- **Spielman（2012）**谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 谱图论 图论 图论 图论 图论 图论 图论 图论 图论 图论 图论 图论 图论 图论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 论 
- **Hamilton（2020）**图表示学习(图形表示学习) ――覆盖 GNN 基础到应用的书籍──
- **Bronstein 等（2021）**几何深度学习:网格、群、图、测地线与规范(几何深度学习:网格,组,图形,地质学,测量) 提出统一框架的论文──
- **Veličković 等（2018）**图注意力网络(图注意力网络) ・用注意力机制扩展消息传递──
