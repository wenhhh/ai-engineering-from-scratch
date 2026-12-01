# 机器学习图论(نظرية الرسم البياني للتعلم الآلي)

> 图是表示关系的数据结构── إذا كانت هناك علاقة متصلة بالبيانات، فستحتاج إلى图论──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 构建支持邻近矩阵/邻近表表示的图类,并实现BFS与DFS 遍历
- 计算图拉普拉斯矩阵, باستخدام قيمة خصائصها لتحقيق الحجم والحجم والتركيب على النقطة
- لتحقيق إرسال رسائل GNN لتحقيق التوحيد مع المواطنين المجاورين
- 应用谱聚类, استخدام Fiedler 向量划分图

## 问题背景 (المشكلة)

社交网络、分子、知识库、引用网络、路线图,全都是图──传统机器学习(Machine Learning,ML) تعتبر البيانات على أنها شكل مسطح ، كل خط مستقل عن بعضه البعض ، كل خصائص تشكل صفة واحدة.

على سبيل المثال على شبكة التواصل الاجتماعي، كنت تريد التنبؤ بما ستشتري المستخدمون به. تاريخ شراء المستخدم الخاص مهم، ولكن تاريخ شراء أصدقائهم قد يكون أكثر أهمية.

انظر مرة أخرى إلى الجزيئ: كنت تريد أن تتوقع ما إذا كان سوف يجمع مع البروتينات. الذرات مهمة، ولكن المهم حقا هو كيفية تكوين الذرات من بعضها البعض.

شبكة العصبية الرسمية (GNN) هي المجال الذي يزداد بسرعة في التعلم العميق، والذي يدعم اكتشاف الأدوية والتوصيات الاجتماعية، والتحقق من الاحتيال وتوصيات المعلومات.

تحتاجين إلى أربعة أشياء:
1. باستخدام طريقة تعبير المُطابق، لتنفيذ المُطابق المُعدّل
2. 探索图结构的遍历算法
3. الموجة الراوبراس، أي الموجة الأكثر أهمية في النتائج
4. 消息传递، حتى عملية GNN 运转

## 核心概念 (المفهوم)

### 图:节点与边(غرافات: العقد والحواف)

图(رسم البيان)$G = (V, E)$بواسطة أعلى النقاط$V$和边(حواف)$E$تشكل، كل خط متصل بقطعتين

**有向与无向。**في بلا إشارة (غير موجهة)$(u, v)$ عرض$u$صلة $v$، في الوقت نفسه$v$صلة $u$في صورة مسارية، في صورة مسارية، في صورة مسارية$(u, v)$ عرض$u$إندرو$v$لكن العلاقة المعاكسة ليست بالضرورة

**加权与无权。**无权图 (غير الموزن الرسم البياني) في الحدود فقط وجود أو عدم وجود الحالات.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### المُتَقَرَّبَة المُقَرَّبَة

المصفوفة المجاورة$A$نعم , تعبيرات جوهرية$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的 $A$على:$A[i][j] = A[j][i]$ إضافة الاختصاصات$A[i][j]$= 边 $(i, j)$-من أجل الوزن

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

المجموعة المجاورة هي كل إدخال من GNN.$A$من المقياسات التي تعمل على التعامل مع الصورة

### 度(درجة)

节点的度(درجة) هي عدد الحدود المتصلة بها.

度矩阵 ((درجة المصفوفة)$D$هو على محور:

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

على سبيل المثال$D = \mathop{\mathrm{diag}}(2, 2, 2)$لأن كل نقطة متصلة بعينها

度反映节点重要性──度高 يعني 枢纽节点(Hub Node)── 度分布网络揭示其结构: 网络 社交网络 遵循 律, 少数枢纽配上大量叶节点;随机图的度则呈泊松分布──

### (BFS و DFS)

هذه هي الجهازات الأساسية الثنائية التي تحتاج إلى فهمها

**广度优先搜索（Breadth-First Search，BFS）：**أولاً، بحث جميع الجيران، وإعادة، بحث جيران الجيران.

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

BFS يجد أقصر طريق في الرسم البياني. مسافة من النقطة إلى النقطة الأولى، تساوي BFS عدد الصفوف التي يقع فيها النقطة لأول مرة.

**深度优先搜索（Depth-First Search，DFS）：**尽可能深入,再回溯──使用后进先出(آخر دخول, أول خروج,LIFO) 或递归──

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

DFS يمكن استخدامها:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### (تُرا普拉斯矩阵)

$L = D - A$ هي النظرية المميزة للجرافات الطيفية

对于三角形:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

الموجة ذات أهمية:

1. **$L$ 是半正定的（Positive Semidefinite）。**جميع الخصائص$\ge 0$.

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值; يتضمن 3 互连分量的图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**قيمة الفيدلر 大 يعني أن هناك اتصال وثيق، والقيمة الصغيرة يعني أن هناك نقاط ضعف، أي الزجاج ──

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**تُعدّ النقاط الصالحة إلى مجموعة، والنقطة السلبية إلى مجموعة أخرى.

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

### 谱性质(الخصائص الطيفية)

لا حاجة إلى التعبير عن الخصائص المكونة للقطاع المجاور والقطاع الراحل.

**谱聚类**:
1. 计算拉普拉斯矩阵 $L$
2. 寻找 $L$$k$个最小特征值对应的特征向量,跳过第一,连通图中它是全1向量
3. وضع هذه الخصائص كمركز جديد لكل نقطة
4. في هذه المراكز$k$-الوسائل 聚类

لماذا فعال؟$L$في الصورة المذكورة، يتم تحديد قيمة الخصائص المفتوحة للقطاع المرتبط بالقرب من القطاع المفتوح، حيث يتم تحديد قيمة الخصائص المفتوحة للقطاع المفتوحة، وبالتالي يتم فصل الخصائص الطبيعية للقطاع المفتوحة عن كل قطاع.

**与随机游走的联系。**归结拉普拉斯矩阵与图上的随机游走(random Walk) حول。随机游走的平稳分布与节点度成正比;混合时间(Mixing Time,即游走收有多快) يعتمد على فجوة النطاقات(الفجوة الطيفية)。

### 消息传递(رسالة تمرير)

هذا هو العملية الأساسية للشبكة العصبية: كل نقطة من الجيران جمع المعلومات، بعد التجمع تحديث حالة نفسها.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

في الصيغة الأسهل، المجمعة = 平均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

إنها في الأساس هي الموجة المعدلة$H$هو كل عناصر المكونة من المصفوفة،$A$هو المُقرب:

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

من بينهم$A_{\text{norm}}$هو التأثير على المصفوفات المجاورة، لكل صف من العناصر ويكون 1

دورة إرسال رسائل تجعل كل نقطة ترى الجار مباشرة، ودوران تجعلها ترى الجار الجار،$K$轮则给每个节点提供 $K$跳邻域内信息──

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

### 概念与机器学习应用 (مفاهيم وتطبيقات ML)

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

## 动手实现(بنيها)

### 第 1 步: من صفر实现 الرسم البياني 类(خطوة 1: صف الرسم البياني من الصفر)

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

邻接表 邻接表 邻近`self.adj`(高效存储邻居──邻近矩阵转换使用numpy,因为所有谱运算都需要它──

### 第2 步:BFS و DFS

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

BFS 使用双端队列(Deque) ،$O(1)$完成 popleft;DFS استخدام قائمة ك──都恰好 زيارة كل نقطة مرة واحدة، تعقيداً للوقت $O(V + E)$.

### 第 3 步:连通分量与拉普拉斯特征值(الخطوة 3: المكونات المتصلة والقيم الخاصة باللابلاسي)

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

`eigvalsh`تستخدم لتصفية المصفوفة، لا يمثل المصفوفة لا يزال يمثل.

### 第 4 步:谱聚类(خطوة 4: التجميع الطيفي)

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

$k=2$عندما، فيدلر إلى الكمية رمز سوف تقطيع إلى اثنين$k>2$时,应在前 $k$个特征向量上运行 $k$-معناه، إزالة العادة

### 第 5 步:消息传递(خطوة 5: تمرير الرسالة)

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

هذا هو دور من إرسال رسائل GNN. كل عقد جديد يزداد معدل الوزن من خصائص الجار، ويتغير الموجة الوزن من جديد.

## 实际应用(استعمل ذلك)

استخدام شبكةx و numpy، نفس العملية يمكن أن ينجح:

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

شبكة إلكترونية من خلال تحسين C 后端 معالجة أي حجم من الرسومات. استخدامها في بيئة الإنتاج، مع فهم النسخة من الصفر التنفيذية.

### تحليل الطيف الطيف الطيف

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

العمل الرئيسي من قبل Fiedler إلى حجم الانتهاء.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/skill-graph-analysis.md`: تحليل البيانات البنية المهارات

## 关联知识(الارتباطات)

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

GNN 值得特别说明──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) 图卷积使用添加自环的邻属矩阵 $\hat{A} = A + I$:

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

من بينهم$\hat{A} = A + I$, أي المواطن المجاور$\hat{D}$نعم$\hat{A}$من الدرجة المحددة. الحلقة تُضمن أن كل نقطة تتضمن خصائصها عند التجميع.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$يُظهر هنا المُطابق اللابراس، لأنّه يجب أن يُطابق مع$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$هناك حاجة إلى فهم الموجة، فهمت لماذا يعمل GCN

## 练习(تمارين)

1. **从零实现 PageRank。**من متوسط 分数开始,每一步对所有指向 v 的 u 计算:score(v) = (1-d) / n + d * sum(score(u) /out_degree(u))。使用d=0.85,运行至收,即变化 < 1e-6──在小型网页图上测试──

2. **使用谱聚类发现社区。**إنشاء يحتوي على رسومين منفصلين واضحين، على سبيل المثال اثنين فقط من خلال مجموعة متصلة على الحافة.

3. **实现 Dijkstra 算法，**求增权图的最短路径──在同一张所有权重相等图上,与BFS 结果比较──

4. **构建两层消息传递网络。**استخدام مختلف الوزن المُتَطبّق على رسائل إرسال. بعد عرضين، كلّ نقطة تحصل على معلومات من المجال المجاور.

5. **分析真实世界的图。**استخدام空手道俱乐部图(كراتيه كلب الرسم البياني,34 个节点、78 条边) ・・・ حسابات التوزيع、拉普拉斯特征值和谱聚类,将谱聚类结果与已知真实划分比较──

### 提示(معلومات)

**练习 1。**استخدام الصيغة المقدمة في التمرينات. العقدة التي لا تخرج يجب أن تقسم نقاطها بشكل متوسط إلى جميع العقود، وإلا فإن العقدة الإجمالية ستكون أقل من 1.`pagerank(graph)`مقابل ذلك

**练习 2。**استخدام `add_edge`بناء مجموعتين، مع خطة واحدة، وضعها معا، ثم دعوة`spectral_clustering(graph, k=2)` تحقق كل فريق ما إذا كان ينقسم إلى نفس العلامة‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬`laplacian()`الثاني من هذه الخصائص، مع صلة المجموعتين، فإن هذه القيمة ستزداد تدريجيا.

**练习 3。**استخدام `heapq`维护优先队列,每次都扩展目前已知距离最小节点──将所有边权重设为 1,检查每个节点到起点的 Dijkstra 距离是否等于 `bfs(graph, start)`في الحدود العليا

**练习 4。**كحد من المجموعات`features`، لذا كل صف يُعَلِّمُ نقطة، ثم تَطبيق مرتين `message_passing`    $v$العناصر غير الصفرية في المخططات المتاحة تعبر عن أي نقاط قد وصلت$v$ ستعمل هذه المجموعة مقابل مجموعات النقاط التي لا تتجاوز مسافة 2 في البحث الأولوي على الوسعة

**练习 5。** `networkx.karate_club_graph()`قدم قائمة الحدود وخصائص النقطة `club`وسطاً حقيقية`Graph`في المرحلة الثانية، تحقق من وجود 34 نقطة و 78 نقطة`spectral_clustering`得到标签与 `club`值比较,注意两个标签名称可以交换.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- **Kipf 与 Welling（2017）**: استخدام شبكة التأشيرات للتنظيم (تصنيف شبه المشرف مع شبكات التأشيرات الرسمية)。
- **Spielman（2012）**: 谱图论                                                                                                                                                                                                                                                            
- **Hamilton（2020）**:图表示学习(Graph Representation Learning) ――覆盖 GNN 基础到应用的书籍──
- **Bronstein 等（2021）**:几何深度学习:网格、群、图、测地线与规范(التعلم العميق الجغريفي: الشبكات والجماعات والرسوم البيانية والجيوديسية والمقياسات)
- **Veličković 等（2018）**:图注意力网络(Graph Attention Networks)。用注意力机器扩展消息传递。
