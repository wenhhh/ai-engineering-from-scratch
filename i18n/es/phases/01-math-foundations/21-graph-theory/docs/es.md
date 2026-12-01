# 机器学习图论(Teoría de los gráficos para el aprendizaje automático)

> 图是表示关系的数据结构. Si los datos existen en una relación, se necesita un gráfico.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Construir apoyo a la matriz de vecinos/expresivos de vecinos, y realizar BFS y DFS 
- 计算图拉普拉斯矩阵, utilizando su valor de características para detectar la conexión de la fracción y la concentración de los nodos
- La transmisión de mensajes GNN de una ronda se realiza para la integración de la matriz de multiplicidad de vecinos
-  aplicar la colección de datos, usando Fiedler 向量划分图

## 问题背景 (El problema)

社交网络、分子、知識库、引用网络、路线图,全都是图──传统机器学习 (Machine Learning,ML) considera los datos como una tabla plana, cada línea independiente de la otra, cada característica ocupa una línea── pero cuando la estructura de conexión en sí es importante, la tabla es insuficiente.

Por ejemplo, en redes sociales, usted piensa predecir qué productos comprarán los usuarios. Su propio historial de compra es importante, pero el historial de compra de los amigos puede ser más importante.

Revéase la molécula: ¿Quieres predecir si se unirá con las proteínas?

图神经网络 (GNN) es el campo de mayor crecimiento del aprendizaje profundo, que se basa en el descubrimiento de medicamentos, la recomendación social, la investigación fraudulenta y la teoría del esquema de conocimiento.

Necesitas cuatro cosas:
1. Usar el método de representación de la matriz, para realizar la matriz multiplicada
2. 探索图结构的遍历算法
3. La matriz de Lapras, es la matriz más importante del esquema
4. 消息传递, incluso GNN 运转的操作

## 核心概念 (El concepto)

### 图:节点与边(Grafas: nodos y bordes)

图(grafo)$G = (V, E)$Por encima de los puntos, los puntos, los vertices y los nodos)$V$Y边(Edges)$E$组成, cada条边连接两个节点──

**有向与无向。**En el gráfico no dirigido, en el lado$(u, v)$Muestra$u$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $v$, al mismo tiempo $v$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $u$△ en el mapa de la dirección, en el gráfico, en el lado$(u, v)$Muestra$u$En dirección$v$Pero la relación opuesta no es siempre establecida.

**加权与无权。**无权图 (Grafo sin peso) en el que hay o no dos estados.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### 邻接矩阵(La Matriz de Adyacencia)

邻接矩阵(Matriz de adyacencia)$A$Es el núcleo de la expresión.$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

无向图的 $A$Para decir:$A[i][j] = A[j][i]$❖加权图中,$A[i][j]$= 边 $(i, j)$El peso de la vida.

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

La matriz de vecindad es cada entrada de GNN.$A$La matriz de la operación de la figura se encuentra en la siguiente tabla:

### 度(Degrado)

节点的度(Degree) es el número de bordes conectados con el mismo.

度矩阵(Degrado Matriz)$D$Es un punto de partida.

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

对于三角形示例,$D = \mathop{\mathrm{diag}}(2, 2, 2)$, porque cada nodo está conectado a otros dos nodos.

度反映节点重要性──度高意味着枢纽节点(Hub Node)──度分布的网络揭示其结构: redes sociales siguen las reglas, una minoría de centros se encuentran con un gran número de nodos;随机图的度则呈泊松分布──

### BFS y DFS

Hay dos tipos básicos de algoritmos, ambos deben ser dominados.

**广度优先搜索（Breadth-First Search，BFS）：**Antes de explorar todos los vecinos, después de explorar los vecinos de los vecinos.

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

BFS encuentra el camino más corto en la gráfica de desautorizamiento. La distancia entre el punto de partida y el punto de partida es igual al número de capas que BFS encuentra por primera vez en el punto. Por lo tanto, BFS se utiliza para calcular el número de saltos en redes sociales.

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

DFS se puede utilizar:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### La gráfica laplaciana)

$L = D - A$这是谱图论                                                                                                                                                                                                                                                            

对于三角形:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

La matriz de rapra tiene importancia:

1. **$L$ 是半正定的（Positive Semidefinite）。**Todas las características son de valor$\ge 0$¿Qué es eso?

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值; contiene 3 互连分数图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**El valor fiedler 大 significa que está conectado, el valor menor significa que hay puntos débiles, es decir, botellas.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**La cantidad de nodos positivos se atribuye a un grupo, y los negativos a otro grupo.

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

### 谱性质(Propiedades espectral)

La estructura de la matriz de los vecinos y la de los rotadores no necesita ser explorada para revelar su carácter estructural.

**谱聚类**El proceso es el siguiente:
1. 计算拉普拉斯矩阵 $L$
2. 寻找  buscan$L$de la $k$个最小特征值对应的特征向量, saltó la primera,连通图中它是全1向量
3. Colocar estas características como nuevos puntos de referencia de cada nodo
4. En estos lugares se ejecuta$k$- significa 聚类

¿Por qué funciona?$L$La función de los nodos estrechos de conexión obtiene un valor de los nodos de la misma característica, los nodos separados por botellas obtienen un valor diferente, por lo que los nodos de la misma característica se separan naturalmente de los demás nodos.

**与随机游走的联系。**归一化拉普拉斯矩阵与图上的随机游走 (随机游走) 关于──随机游走的平稳分布与节点度成正比;混合时间──混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间  混合时间 混合时间 混合时间 混合时间 混合时间  混合时间 混合时间  混合时间 混合时间  混合时间  混合时间   混合时间 混合时间    混合时间    混合时间                                                                                                                                                                                                                                                                                         

### 消息传递(Mensaje de paso)

Es el núcleo de la red neuronal: cada nodo recoge noticias de sus vecinos, se reúne y actualiza su estado.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

En forma más simple, AGGREGATE = 均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

Es en esencia una matriz multiplicada.$H$Es la matriz de todos los elementos que componen,$A$Es el vecino.

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

Entre ellos $A_{\text{norm}}$Es la combinación de la matriz vecina, por línea de elementos y por uno.

Una ronda de mensajería hace que cada nodo vea a su vecino directo, dos rondas hace que vea al vecino del vecino,$K$Rondando a cada punto$K$跳邻域内信息──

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

### 概念与机器学习应用 (Conceptos y aplicaciones de ML)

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

## 动手实现(Construirlo)

### 第 1 步: desde el zero实现 Gráfico 类(Pase 1: Gráfico clase desde cero)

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

邻接表 邻接表 邻近的名单,`self.adj`) Alto rendimiento de almacenamiento vecinal.

### 第 2 步:BFS y DFS( Etapa 2: BFS y DFS)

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

BFS 使用双端队列 (deque),以$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每节一次,时间复杂度为 $O(V + E)$¿Qué es eso?

### Paso 3: Componentes conectados y valores propios laplacios)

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

`eigvalsh`Se utiliza para definir la matriz, la matriz de la rapra de la imagen inversible siempre se utiliza para definir.

### 第 4 步:谱聚类(Etapado 4: Clustering espectral)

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

$k=2$时,Fiedler hacia el símbolo de la cantidad se dividirá en dos$k>2$时,应在前 $k$个特征向量上运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $k$- significa, excluir todo lo normal de la

### 第 5 步:消息传递(Pase 5: Pasa de mensaje)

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

Esto es una ronda de transmisión de noticias de GNN. Cada nodo tiene una nueva característica que aumenta la media de la característica del vecino.

## 实际应用(Use It)

Utiliza redx y numpy, la misma operación puede hacerse:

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

redx                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### Análisis espectral de la sangre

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

El trabajo principal es realizado por el Fiedler hacia la cantidad de tiempo que se ha completado.

## 交付成果(Envío)

本课产 出:
- `outputs/skill-graph-analysis.md`: análisis de datos estructurales

## 关联知识(Conexiones)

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

GNN 值得特别说明──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) 图卷积使用添加自环的邻属矩阵 $\hat{A} = A + I$¿Qué es esto ?

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

Entre ellos $\hat{A} = A + I$, es decir, el vecino en el círculo de la columna;$\hat{D}$Sí $\hat{A}$La dimensión de la matriz. El círculo se asegura de que cada nodo en la agrupación contiene sus propias características.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$Se trata de una matriz de labrasización de la matriz de los vecinos.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$Tengo que entender la matriz de la rapra, ya entiendo por qué funciona la GCN.

## 练习(Ejercicios)

1. **从零实现 PageRank。**Desde el punto de partida, cada paso para todos los puntos de v de u 计算:score(v) = (1-d) /n + d * suma(score(u) /out_degree(u))。

2. **使用谱聚类发现社区。**创建包含两个明显分离的图, por ejemplo, dos sólo a través de una línea de bordes de conexión Clique) 运行谱聚类,验证能找到正确分分.

3. **实现 Dijkstra 算法，**求权图的最短路径──在图等等等上,与BFS 结果相比较──

4. **构建两层消息传递网络。**Utilizando diferentes tipos de carga, se aplican dos veces el mensaje de transmisión.

5. **分析真实世界的图。**Utilizaciones de la lista de los clubes de karate, 34 个节点、78 条边) ⋅ cálculo de la distribución、 拉普拉斯特征值和谱聚类,将谱聚类结果与已知真实划分比较──

### 提示(Intigo)

**练习 1。**Utiliza la fórmula dada en el ejercicio. Los nodos sin salida deben dividir su propio puntaje en todos los nodos, de lo contrario el total será inferior a 1.`pagerank(graph)`En comparación.

**练习 2。**Uso `add_edge`Construye dos grupos, usa una línea para unirlos y luego convoca.`spectral_clustering(graph, k=2)` Revisa si cada equipo se divide por el mismo etiquetado  Cuando continúas añadiendo a través de la frontera, imprime `laplacian()`El segundo rasgo de valor, con la conexión de los dos grupos, se incrementará gradualmente.

**练习 3。**Uso `heapq`维护优先队列, cada vez que se expanda la distancia conocida de los puntos mínimos.`bfs(graph, start)`Número de niveles de los puntos de encuentro

**练习 4。**Como unidad de rectángulo`features`, así cada uno de los puntos se marca un punto, y luego se aplica dos veces `message_passing`     $v$Los elementos no-zero en la línea de trabajo indican qué puntos han llegado.$v$◊ comparar este conjunto con un conjunto de puntos de búsqueda de prioridad de amplitud en una distancia no superior a 2.

**练习 5。** `networkx.karate_club_graph()` proporcionó una lista de bordes y las propiedades de los puntos `club`En el medio de la verdadera clase de etiquetas.`Graph`En el medio, comprobar si tiene 34 puntos y 78 puntos.`spectral_clustering`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `club`值比较,注意两个标签名称可以交换――

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- **Kipf 与 Welling（2017）**: uso de la red de diagramas para realizar semimorriculturas (Clasificación semisupervisada con redes convolutivas gráficas)
- **Spielman（2012）**La teoría del gráfico espectral (spectral graph theory) se basa en la teoría de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la distribución de la de la distribución de la distribución de la distribución de la distribución de la de la distribución de la de la de la distribución de la de la de la distribución de la distribución de la de la de la distribución de la de la de la distribución de la de la de la distribución de la de la de la distribución de la de la de la de la distribución de la de la de la de la de la de la distribución de la de la
- **Hamilton（2020）**图表示学习(Graph Representation Learning) ――覆盖 GNN 基础到应用的书籍──
- **Bronstein 等（2021）**El estudio de la Geometría Profunda: Grids, Grupos, Gráficos, Geodésica y Medidores)
- **Veličković 等（2018）**La información de la información se puede obtener en el sitio web de la empresa.
