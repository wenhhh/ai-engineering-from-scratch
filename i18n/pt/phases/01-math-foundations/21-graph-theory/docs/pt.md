# 机器学习图论(Teoria de gráficos para aprendizado de máquina)

> 图是表示关系的数据结构. Se os dados existem relações conectadas, é necessário um quadro.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–03 课（线性代数、矩阵）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Construir apoiar quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros
- 计算图拉普拉斯矩阵, usando seu valor de característica de teste de ligação divisão e de concentração de pontos
- A transmissão de mensagens GNN de um ciclo será implementada em modo de reintegração da matriz vizinha multiplicada
-  aplicar a seleção de dados, usando Fiedler

## 问题背景 (O problema)

社交网络、分子、知識库、引用网络、路线图,全都是图──传统机器学习 (Machine Learning,ML) considera os dados como uma forma plana, cada linha independente de si mesma, cada característica ocupando uma linha── mas quando a estrutura de ligação em si é importante, a forma já não é suficiente──

Em redes sociais, por exemplo, você quer prever o que os usuários vão comprar. O histórico de compra dos usuários é importante, mas o histórico de compra dos amigos pode ser mais importante.

Reveja moléculas: Você quer prever se ela vai se unir com proteínas.

图神经网络 (GNN) é o campo de crescimento mais rápido do aprendizado profundo, que ajuda a descobrir drogas, recomendações sociais, exames fraudulentos e teorias de esquemas de conhecimento.

Precisas de quatro coisas:
1. Usar o método de representação de matrizes, para realizar a multiplicação de matrizes
2. Explorar o algoritmo de estrutura
3. 拉普拉斯矩阵, é a mais importante das matrizes do esquema
4. 消息传递, mesmo GNN 运转的操作

## 核心概念 (O conceito)

### 图:节点与边(Grafos: nós e bordes)

图(grafo)$G = (V, E)$由顶点(节点,Vertices/Nodes)$V$E o que é que eu faço?$E$组成, cada linha está ligada a dois pontos.

**有向与无向。**Em gráfico não direcionado$(u, v)$Indicar$u$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $v$, ao mesmo tempo $v$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $u$△ em direção a gráfico, gráfico)$(u, v)$Indicar$u$Indicador$v$Mas a relação contrária não é necessariamente estabelecida.

**加权与无权。**无权图 ({{compartilha de peso}}) em gráfico não ponderado) é um dos dois estados que existe ou não existe.

| 图类型 | 示例 |
|-----------|---------|
| 无向、无权 | Facebook 好友网络 |
| 有向、无权 | Twitter 关注网络 |
| 无向、加权 | 路线图，权重为距离 |
| 有向、加权 | 网页链接，权重为 PageRank 分数 |

### A Matriz de Adjacência

邻接矩阵(Matrix de Adjacencia)$A$É o núcleo do expressão.$n$个节点的图:

```math
A[i][j] = \begin{cases} 1 & \text{if there is an edge from node } i \text{ to node } j \\ 0 & \text{otherwise} \end{cases}
```

Não tem sentido.$A$Em nome de:$A[i][j] = A[j][i]$❖加权图中,$A[i][j]$= 边 $(i, j)$O peso do poder.

**示例：三角形。**

```
节点： 0, 1, 2
边： (0,1), (1,2), (0,2)

A = [[0, 1, 1],
     [1, 0, 1],
     [1, 1, 0]]
```

A matriz vizinha é cada entrada de GNN.$A$de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um quadrado de um

### 度(Degrado)

节点的度(Degree) é o número de bordes conectados com ele.

度矩阵(Degrado Matrix)$D$É contra o lado:

```math
\begin{aligned}
D[i][i] &= \text{degree of node } i \\
D[i][j] &= 0 \quad \text{for } i \ne j
\end{aligned}
```

对于三角形示例,$D = \mathop{\mathrm{diag}}(2, 2, 2)$Porque cada ponto está ligado a outros dois.

度反映节点重要性──度高意味着枢纽节点(Hub Node)──度分布网络的分布揭示其结构: rede social segue 律, uma pequena quantidade de núcleos em massa;随机图的度则呈泊松分布──

### BFS e DFS

É um dos dois tipos básicos de algoritmos, que todos precisam ser conhecidos.

**广度优先搜索（Breadth-First Search，BFS）：**Primeiro explorar todos os vizinhos, novo explorar vizinhos de vizinhos.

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

BFS encontra o caminho mais curto do gráfico sem direitos. A distância do ponto de partida para o ponto de partida é igual ao número de camadas que o BFS encontra pela primeira vez no ponto.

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

DFS pode ser utilizado:
- 寻找连通分量,从未访问节点开始运行 DFS
- 环检测,检查 DFS 树中的回边
- 拓排序,反转 DFS 完成顺序

| 算法 | 数据结构 | 可找到 | 使用场景 |
|-----------|---------------|-------|----------|
| BFS | 队列 | 最短路径 | 社交网络距离、知识图谱遍历 |
| DFS | 栈 | 分量、环 | 连通性、拓扑排序 |

### O gráfico laplaciano)

$L = D - A$这是谱图论                                                                                                                                                                                                                                                            

对于三角形:

```math
D = \begin{bmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 2 \end{bmatrix} \qquad A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix} \qquad L = \begin{bmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{bmatrix}
```

A rotina de rapra é de grande importância:

1. **$L$ 是半正定的（Positive Semidefinite）。**Todas as características$\ge 0$- Não.

2. **零特征值的数量等于连通分量数。**连通图恰好有一个零特征值; contém 3 互连通分数图有三个零特征值.

3. **最小非零特征值（Fiedler 值）衡量连通性。**O valor fiedler 大 significa que está ligado, o valor menor significa que há fraquezas, isto é, que há uma grande quantidade de substâncias.

4. **Fiedler 值对应的特征向量（Fiedler 向量）揭示最佳划分。**Por isso, a distribuição de dados é feita em grupos de dados.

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

### 谱性质(Propriedades Espectrais)

O valor das características da matriz vizinha e da matriz de rapra não precisa ser revelado para revelar a natureza estrutural.

**谱聚类**Os processos são os seguintes:
1. 计算拉普拉斯矩阵 $L$
2. 寻找 $L$de $k$个最小特征值对应的特征向量,跳过第一,连通图中它是全1向量
3. Colocar estas características como um novo ponto de referência para cada ponto
4. Em estas praças .$k$- significa 聚类

- Porquê?$L$Funções de um nó de ligação estreita obtêm valores de um nó de características mais próximos, sendo os nós separados por botelhas obtêm valores diferentes, de modo que os pontos de características se separam naturalmente.

**与随机游走的联系。**归一化拉普拉斯矩阵与图上的随机游走 (随机游走) 关于──随机游走的平稳分布与节点度成正比;混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间── 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间 混合时间  混合时间 混合时间  混合时间  混合时间  混合时间   混合时间   混合时间                                                                                                                                                                                                                                                                                        

### 消息传递(Messagem Passando)

É o núcleo da operação da rede: cada ponto recolhe informações dos vizinhos, depois de se reunir e atualizar o seu estado.

```math
h_v^{(k+1)} = \text{UPDATE}\left(h_v^{(k)}, \text{AGGREGATE}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

最简单的形式中,AGGREGATE = 平均值,UPDATE = 线性变换 + 激活:

```math
h_v^{(k+1)} = \sigma\left(W \cdot \text{mean}\left(\{h_u^{(k)} : u \in \text{neighbors}(v)\}\right)\right)
```

É, em essência, uma forma de quadrado.$H$É uma matriz composta por todos os elementos,$A$É vizinho.

```math
H^{(k+1)} = \sigma\left(A_{\text{norm}} H^{(k)} W\right)
```

Entre eles $A_{\text{norm}}$É um conjunto de matrizes vizinhas, por linha de elementos e por 1.

Uma rodada de mensagem faz com que cada ponto veja o vizinho direto, duas rodadas faz com que veja o vizinho do vizinho,$K$轮则给每个节点提供 $K$跳邻域内信息──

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

### 概念与机器学习应用 (Conceptos e Aplicações do ML)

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

## 动手实现(Construir)

### 第 1 步: desde zero implement Graph 类(Passo 1: Graph class do zero)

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

Lista de proximidade,`self.adj`O sistema de armazenamento de dados é um sistema de armazenamento de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

### 第 2 步:BFS e DFS(Passo 2: BFS e DFS)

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

BFS 使用双端队列 (deque),以$O(1)$完成 popleft;DFS 使用列表作为──两者都恰好访问每节一次,时间复杂度为 $O(V + E)$- Não.

### 第 3 步:连通分量与拉普拉斯特征值(Step 3: componentes conectados e valores próprios laplacianos)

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

`eigvalsh`Usado para definir o matriço, o matriço de rapraça sem direção é sempre definido.

### 第 4 步:谱聚类(Passo 4: Agrupamento Espectrático)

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

$k=2$O símbolo da quantidade de campo será dividido em dois.$k>2$时,应在前 $k$个特征向量上运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $k$- significa, excluindo o normal de todo 1

### 第 5 步:消息传递(Passo 5: Mensagem de passagem)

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

É uma rodada de transmissão de notícias GNN. As novas características de cada ponto são aumentadas em média, e a reversão da rotina de peso é alterada.

## 实际应用(Use It)

Utilize networkx 和 numpy, a mesma operação pode ser feita:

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

A redex                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

### Análise espétral de nómpia)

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

O trabalho principal é realizado pelo Fiedler para a quantidade de resultados.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-graph-analysis.md`: análise de dados estruturais

## 关联知识(Conexões)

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

GNN 值得特别说明──图卷积网络(Graph Convolutional Network,GCN,Kipf 与 Welling,2017) 图卷积使用添加自环的邻属矩阵 $\hat{A} = A + I$- Não .

```math
H^{(l+1)} = \sigma\left(\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2} H^{(l)} W^{(l)}\right)
```

Entre eles $\hat{A} = A + I$, ou seja, a vizinhança do círculo;$\hat{D}$Sim $\hat{A}$A dimensão da matriz. A circunferência garante que cada ponto na concentração contém suas características.$\hat{D}^{-1/2} \hat{A} \hat{D}^{-1/2}$É a reintegração da matriz vizinha.$L_{\text{sym}} = I - D^{-1/2} A D^{-1/2}$Compreendo a matriz de Laplace, já entendi por que o GCN é eficaz.

## 练习(Exercícios)

1. **从零实现 PageRank。**Desde o início, cada passo para todos os pontos v de u 計算:score(v) = (1-d) /n + d * soma(score(u) /out_degree(u))。

2. **使用谱聚类发现社区。**创建包含两个明显分离的图,例如两个通过一个边缘连接的团 () .

3. **实现 Dijkstra 算法，**                                                                                                                                                                                                                                                              

4. **构建两层消息传递网络。**Utilizando diferentes tipos de dados, cada um dos pontos recebe informações de dois domínios próximos.

5. **分析真实世界的图。**Utilize空手道俱乐部图,Karate Club Graph,34 个节点、78 条边) ・・・ cálculo distribuição、拉普拉斯特征值和谱聚类,将谱聚类结果与已知真实划分比较──

### 提示(Pensas)

**练习 1。**Use formulação dada no exercício. Não há nenhum ponto de saída que deve dividir seu próprio ponto de pontuação em média para todos os pontos, caso contrário o ponto de pontuação total será inferior a 1.`pagerank(graph)`Comparado.

**练习 2。**Utilização `add_edge`Construir dois grupos, juntá-los a um lado e depois convocá-los.`spectral_clustering(graph, k=2)` Verifique se cada grupo está dividido na mesma etiqueta.`laplacian()`O segundo traço do valor, com a ligação dos dois grupos, aumenta gradualmente.

**练习 3。**Utilização `heapq`维护优先队列,每次都扩展目前已知距离最小节点――将所有边权重设为 1,检查每个节点到起点的 Dijkstra 距离是否等`bfs(graph, start)`Número de camadas do ponto central.

**练习 4。**Como unidade de rectangular`features`, assim cada linha é marcada por um ponto, e depois aplicada duas vezes.`message_passing`       $v$Os elementos não-zero no seu circuito indicam quais pontos foram alcançados.$v$                                                                                                                                                                                                                                                              

**练习 5。** `networkx.karate_club_graph()` forneceu uma lista de bordes e atributos de pontos `club`Entre as principais categorias de tags:`Graph`Verifique se tem 34 pontos e 78 pontos.`spectral_clustering`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `club`Valor comparativo, note dois rótulos podem ser trocados.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- **Kipf 与 Welling（2017）**O mapa de dados da GNN é um dos principais dados da rede de dados da GNN.
- **Spielman（2012）**O que é um sistema de distribuição de dados?
- **Hamilton（2020）**O programa de aprendizagem de representação gráfica (GNN) é um programa de aprendizagem de representação gráfica (GNN) que inclui o programa de aprendizagem de representação gráfica (GNN).
- **Bronstein 等（2021）**O estudo foi desenvolvido em uma área de estudo de geografia e geografia.
- **Veličković 等（2018）**O sistema de atenção é um sistema de comunicação que permite a atenção e a atenção.
