# 机器学习图论(Thi lý đồ họa cho học máy)

> 图是表示关系的数据结构. Nếu dữ liệu có mối quan hệ liên kết, thì cần图论.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建支持邻近矩阵/邻近表表示的图类,并实现 BFS与DFS 遍历
- 计算图拉普拉斯矩阵, sử dụng tính chất của nó để kiểm tra giá trị kết nối phân tích và đối với tập hợp các nút
- Việc chuyển tải thông điệp GNN một vòng được thực hiện để kết hợp các mô hình cộng đồng
- 应用谱聚类, sử dụng Fiedler 向量划分图

## 问题背景 (vấn đề)

社交网络、分子、知识库、引用网络、路线图,全都是图──传统机器学习 (Machine Learning,ML) xem dữ liệu như một biểu đồ bằng phẳng, mỗi dòng độc lập với nhau, mỗi đặc điểm chiếm một hàng.

Ví dụ như mạng xã hội, bạn muốn dự đoán người dùng sẽ mua sản phẩm gì.

Xem lại phân tử: Bạn muốn dự đoán liệu nó có kết hợp với protein hay không.

图神经网络 (GNN) là lĩnh vực phát triển nhanh nhất trong học tập sâu, hỗ trợ phát hiện thuốc, khuyến cáo xã hội, kiểm tra lừa đảo và khuyến cáo bản đồ kiến thức.

Anh cần 4 thứ:
1. Sử dụng phương pháp biểu hiện mô hình, để thực hiện mô hình nhân
2. 探索图结构的遍历算法
3. 拉普拉斯矩阵,即谱图论中最重要的矩阵
4. 消息传递, ngay cả khi GNN 运转的操作

## 核心概念 (Phái niệm)

### 图:节点与边(Graphs: Nốt và Biên)

图(Graph)$G = (V, E)$由顶点(节点,Vertices/Nodes)$V$和边(Rồi)$E$组成, mỗi条边连接两个节点――

**有向与无向。**Trong không hướng图 (Undirected Graph)$(u, v)$ 表示$u$ liên kết $v$, đồng thời$v$ liên kết $u$△在有向图 (Directed Graph,Digraph) 中,边 $(u, v)$ 表示$u$指向 $v$Nhưng mối quan hệ ngược lại không nhất thiết là tồn tại.

**加权与无权。**无权图 (không có trọng lượng) trong biểu đồ có hoặc không có hai trạng thái.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### 邻接矩阵(The Matrix của sự gần gũi)

邻接矩阵(Matrix gần gũi)$A$Đó là một biểu hiện chính.$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的 $A$Đối với:$A[i][j] = A[j][i]$❖加权图中,$A[i][j]$= 边 $(i, j)$Đánh nặng của...

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

邻矩阵是每个 GNN 的输入──对 $A$Các mô hình được tính toán để đối phó với mô hình.

### 度(Thiết độ)

节点的度(Degree) là số边与之相连的边数──有向图还区分入度(In-degree,进入的边) 和出度(Out-degree,指出的边)。

度矩阵 ((Degree Matrix)$D$Đúng là đối diện:

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

Đối với ví dụ:$D = \mathop{\mathrm{diag}}(2, 2, 2)$, vì mỗi node đều kết nối với hai node khác.

度反映节点重要性.度高 nghĩa là trung tâm. 度分布.

### BFS với DFS(BFS và DFS)

Đây là hai hình thức cơ bản của thuật toán, cả hai đều cần phải nắm bắt.

**广度优先搜索（Breadth-First Search，BFS）：**Trước tiên khám phá tất cả hàng xóm, tái khám phá hàng xóm của hàng xóm.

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

BFS tìm thấy đường ngắn nhất trong biểu đồ không quyền. Từ điểm khởi điểm đến một nút, tương đương với BFS lần đầu tiên phát hiện ra số lớp nằm tại các nút.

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

DFS có thể được sử dụng:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### 图拉普拉斯矩阵 (The Graph Laplacian)

$L = D - A$Đây là một trong những mô hình quan trọng nhất trong lý thuyết đồ thị quang phổ.

Đối với hình:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

Lòng 拉普拉斯 có tính chất quan trọng:

1. **$L$ 是半正定的（Positive Semidefinite）。**Tất cả các tính năng$\ge 0$

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值; chứa 3 互连分量的图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**Fiedler 值大 nghĩa là hình kết nối chặt chẽ, 值小则 nghĩa là hình có điểm yếu, tức là chai.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**分量为正节归归为一组,为负归为另一组.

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

### 谱性质(Sự đặc tính quang phổ)

Các mô hình của mô hình lân cận và mô hình lân cận không cần phải trải qua để tiết lộ tính chất cấu trúc.

**谱聚类**Các quy trình như sau:
1. 计算拉普拉斯矩阵 $L$
2. 寻找 $L$của $k$个最小特征值 đối với 个特征向量, nhảy qua thứ nhất,连通图中它是全1向量
3. Đặt các đặc điểm này như là điểm mới của mỗi nút
4. Trong những điểm này vận hành $k$- nghĩa là 聚类

Tại sao lại hiệu quả?$L$Các hàm của các mô hình mã hóa mô hình đặc điểm                                                                                                                                                                                                                                                         

**与随机游走的联系。**归结拉普拉斯矩阵与图上的随机游走 (随机走) 关于──随机游走的平稳分布与节点度成正比;混合时间──混合时间── Mixing Time,即游走收有多快) 取决于谱间隙── Spektra Gap

### 消息传递(Tác giả thông báo)

Đây là hoạt động cốt lõi của mạng lưới thần kinh: mỗi node thu thập thông tin từ hàng xóm, tập hợp và cập nhật trạng thái của nó.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

Trong hình thức đơn giản nhất, AGGREGATE = 平均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

Nó thực chất là một mô hình.$H$là tất cả các mô hình của các mô hình,$A$là hàng xóm:

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

Trong số đó $A_{\text{norm}}$là một kết hợp các mô hình hàng xóm, mỗi dòng các nguyên tố của nó và là 1

Một vòng truyền thông để mỗi node nhìn thấy hàng xóm trực tiếp, hai vòng để nó nhìn thấy hàng xóm của hàng xóm,$K$Đường quy cho mỗi điểm cung cấp$K$跳邻域内的信息──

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

### 概念与机器学习应用 (Concept và ứng dụng ML)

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

## 动手实现(Construit It)

### 第 1 步: từ零实现 Graph 类(Step 1: lớp Graph từ đầu)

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

邻接表(Dân danh sách,`self.adj`(高效存储邻居──邻近矩阵转换使用 numpy,因为 tất cả các tính toán vận hành đều cần nó──)

### 第 2 步:BFS với DFS(Bước 2: BFS và DFS)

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

BFS 使用双端队列(Deque),以$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每个节点一次,时间复杂度为 $O(V + E)$

### 第 3 步:连通分量与拉普拉斯特征值(Bước 3: Các thành phần kết nối và giá trị riêng của Laplacian)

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

`eigvalsh`Sử dụng đối tượng矩阵, không hình vẽ của Láplas矩阵 luôn đối tượng. Nó theo trật tự trả lại giá trị đặc tính, số một số 0 giá trị đặc tính tức là có thể được kết nối số phân số.

### 第 4 步:谱聚类(Step 4: Nhóm phân tử quang phổ)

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

$k=2$Khi,Fiedler hướng số lượng mã sẽ được chia thành hai.$k>2$时,应在前 $k$个特征向量上运行 $k$- nghĩa là, loại trừ bình thường của toàn 1 đặc điểm

### 第 5 步:消息传递(Bước 5: Thông điệp)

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

Đây là một vòng truyền thông thông tin GNN. Các tính năng mới của mỗi nút được tăng cường để tăng cường sức mạnh của các tính năng của hàng xóm.

## 实际应用( Sử dụng nó)

Sử dụng mạng x và numpy, cùng một hoạt động có thể được thực hiện:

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

mạngx 通过优化C 后端处理任意规模图片―― sử dụng nó trong môi trường sản xuất, sử dụng từ phiên bản thực hiện từ zero để hiểu làm việc của nó――

### Numpy 谱分析(numpy phân tích quang phổ)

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

Các công việc chính được thực hiện bởi Fiedler hướng tới khối lượng.

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-graph-analysis.md`: phân tích cấu trúc dữ liệu tài năng

## 关联知识(Công nối)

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

GNN 值得特别说明──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) trong các bản đồ sử dụng thêm các bản xoay của các mô hình lân cận $\hat{A} = A + I$- Có thể là:

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

Trong số đó $\hat{A} = A + I$, tức là hàng xóm;$\hat{D}$ $\hat{A}$Đường độ của mô hình. tự đảm bảo mỗi mô hình trong tập hợp có đặc điểm của mình.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$Đây là một hệ thống cộng đồng.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$Có quan trọng, hiểu được hệ thống điện tử, hiểu được GCN là gì.

## 练习(Các bài tập)

1. **从零实现 PageRank。**Từ trung bình 分数 bắt đầu, mỗi bước đối với tất cả các hướng v của u 计算:score(v) = (1-d) /n + d * tổng số(score(u) /out_degree(u))。 sử dụng d=0.85,运行至收,即变化 < 1e-6。在小型网页图上测试。

2. **使用谱聚类发现社区。**Tạo bao gồm hai hình vẽ rõ ràng phân chia, ví dụ hai chỉ qua một nhóm kết nối bên cạnh.

3. **实现 Dijkstra 算法，**求权图的最短路径── trên cùng một bức ảnh về quyền sở hữu, so sánh với BFS 结果──

4. **构建两层消息传递网络。**Sử dụng các mô hình truyền tải thông tin khác nhau. Sau hai vòng trình bày, mỗi nút đều có được 2 thông tin từ khu vực lân cận.

5. **分析真实世界的图。**Sử dụng空手道俱乐部图(Karate Club Graph,34 个节点、78 条边)。

### 提示(Công cớ)

**练习 1。**Sử dụng các công thức trong bài tập. Các nút không có mặt bên phải phân chia điểm riêng của mình trung bình cho tất cả các nút, nếu không tổng điểm sẽ thấp hơn 1.`pagerank(graph)`Đối với...

**练习 2。**Sử dụng `add_edge`Xây dựng hai nhóm, dùng một bên để kết nối chúng, rồi gọi.`spectral_clustering(graph, k=2)`◊ kiểm tra mỗi nhóm có phân chia đến cùng một nhãn ◊ Khi bạn liên tục thêm qua 边时, in `laplacian()`Giá trị đặc điểm thứ hai, khi hai nhóm kết nối chặt chẽ, giá trị này sẽ dần tăng lên.

**练习 3。**Sử dụng `heapq`维护优先队列, mỗi lần mở rộng khoảng cách hiện tại được biết đến từ các nút nhỏ nhất.`bfs(graph, start)`Trung 节点 nằm ở số tầng.

**练习 4。**以单位矩阵作为 `features`, để mỗi hàng được đánh dấu một nút, và áp dụng hai lần `message_passing`     $v$Các mục không có gì trong đường dây hiện tại cho thấy các nút đã đạt được .$v$ sẽ được tập hợp này với sự phân biệt giữa các tập hợp không quá 2 điểm trong tìm kiếm ưu tiên rộng.

**练习 5。** `networkx.karate_club_graph()` cung cấp danh sách bên cạnh và thuộc tính của các điểm `club`Trung ếch thực tế ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch ếch`Graph`Trung, kiểm tra xem có 34 điểm và 78 điểm bên cạnh không.`spectral_clustering` nhận được nhãn với `club`值比较, chú ý hai nhãn hiệu có thể được trao đổi.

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

## 延伸阅读(Vì tiếp tục đọc)

- **Kipf 与 Welling（2017）**: sử dụng mạng lưới vẽ卷积进行半监督分类(Tân loại bán giám sát với các mạng lưới hình ảnh chuyển biến)。开启现代 GNN 的论文,展示谱图卷积如何简化为消息传递。
- **Spielman（2012）**:谱图论(Spectral Graph Theory) 讲义──拉普拉斯矩阵、谱间隙和图划分的权威入门──
- **Hamilton（2020）**:图表示学习(Graph Representation Learning)。覆盖 GNN 基础到应用的书籍。
- **Bronstein 等（2021）**:几何深度学习:网格、群、图、测地线与规范(Geometric Deep Learning: Grids, Groups, Graphs, Geodesics, and Gauges)                                                                                                                                                                                                                                        
- **Veličković 等（2018）**图注意力网络(Graph Attention Networks)。用注意力机械扩展消息传递。
