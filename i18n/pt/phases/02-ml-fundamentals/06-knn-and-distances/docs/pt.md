# K-vizinhos e distâncias mais próximas)

> 存储全部数据,通过查看邻居来预测―― é o algoritmo mais simples e realmente eficaz――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A partir de zero realizabilidade de configuração K ̊ apoio à distância de aumento do poder de voto KNN
- Comparar L1、L2、 restos de cordas com a distância de base de coefficientes, para escolher a medida adequada para um determinado tipo de dados
- Explicar a dimensão do desastre, e demonstrar o KNN por que está em alta dimensão no espaço
- Construir para pesquisas de proximidade de alto desempenho, análise de quando é melhor que pesquisas violentas

## 问题(O problema)

Você tem um conjunto de dados. Quando um novo ponto de dados chega, precisa de seu valor de classificação ou previsão. Você não precisa de um parâmetro de aprendizado do dados como o regresso linear ou o SVM, basta encontrar o K de treinamento mais próximo do novo ponto, deixe-os votar.

É o que K é o vizinho mais próximo. Não há fase de treinamento, não há necessidade de aprender, nem há necessidade de minimizar a função de perda.

Parece simples e parece impossível, mas em muitos problemas, especialmente em pequenos conjuntos de dados, a competitividade do KNN é superior à intuição.

KNN também é conhecido por diferentes nomes em todos os cantos da IA moderna.

## 概念(O conceito)

### KNN 如何工作(Como funciona a KNN)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

1.  calcular a distância de cada ponto de consulta para o centro de dados
2. 按距离排序
3. 取最近的 K 个点
4. 分类时: para K 个邻居 realizar maioria das votações
5. Regresso: média ou aumento de valor em relação a K 个邻居的平均取或加权平均

```mermaid
graph TD
    Q["查询点 ?"] --> D["计算到所有<br>训练点的距离"]
    D --> S["按距离排序"]
    S --> K["选择最近的 K 个"]
    K --> C{"分类<br>还是回归？"}
    C -->|分类| V["多数投票"]
    C -->|回归| A["取平均值"]
    V --> P["预测"]
    A --> P
```

É o algoritmo inteiro. Não é preciso adaptar-se.

### 选择 K(Escolher K)

K é o único superparâmetro, controle de diferença e diferença de peso (Bias-Variance Trade-off):

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

Para o$N$个点的数据集, de sempre $K = \sqrt{N}$开始──二分类 奇数 K, evitar平票──

```mermaid
graph LR
    subgraph "K=1 (overfitting)" ["K=1（过拟合）"]
        A["锯齿状边界<br>跟随每个点"]
    end
    subgraph "K=15 (good)" ["K=15（良好）"]
        B["平滑边界<br>捕捉真实模式"]
    end
    subgraph "K=N (underfitting)" ["K=N（欠拟合）"]
        C["平坦边界<br>预测多数类"]
    end
    A -->|"增大 K"| B -->|"增大 K"| C
```

### 距离度量(metricas de distância)

A distância define a função que é o tipo de distância.

默认使用 **L2 欧氏距离（Euclidean Distance）**, é a distância direta.

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

É sensível à medida de características.

**L1 曼哈顿距离（Manhattan Distance）**Para o diferencial absoluto, não é o diferencial quadrado, portanto, é mais resistente ao valor anormal do que o L2.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**角, ignorar o modelo, é essencial para o texto e para o inserimento de dados.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**Usar o número$p$"O que é que é o que é?

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度取决于数据:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(Peso KNN)

O KNN padrão atribui o mesmo peso a todos os vizinhos K, mas a distância de vizinhos 0,1 deve ser mais importante do que a distância de vizinhos 5,0 

**距离加权 KNN（Distance-weighted KNN）** por distância de número de depósitos para cada vizinho:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$Para evitar a completa reintegração dos pontos de consulta e de treinamento,

A KNN é mais insensível à escolha de K, pois, de qualquer forma, a contribuição do vizinho distante é muito pequena.

### A maldição da dimensão.

KNN em alta dimensão espaço desempenho degradação. Não é uma preocupação, mas sim um fato matemático.

**问题 1：距离趋同。**Quando a dimensão aumenta, a distância máxima e a distância mínima se aproximam de 1. Todos os pontos de consulta são iguais.

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**Para encontrar K de vizinhos no âmbito de uma proporção fixa de dados, é necessário ampliar o meio de busca, cobrindo uma proporção muito maior do espaço característico.

**问题 3：角落占主导。**Em d 维单位超立体, a maior parte do volume é concentrada perto do canto, e não no centro.

O resultado real é: o número de características em torno de 2050 个以内时,KNN 效果良好――超过这个范围,应先降维) ), como PCA、UMAP、t-SNE, reutilizar KNN; ou adoptar que possa utilizar dados dentro de estrutura de baixo nível de estrutura de árvore.

### KD 树:快速近邻搜索(KD-árvores: busca rápida do vizinho mais próximo)

暴力 KNN  calcular a distância de cada ponto de treinamento, por consulta$O(n \cdot d)$, muito lento para grandes conjuntos de dados.

KD 树 (KD-tree) along traits of the axis of the distribution space, cada nível along a dimension in the middle of the distribution.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

 procurar o vizinho mais próximo, atravessar o árvore até os pontos de consulta, e depois voltar, apenas em áreas próximas pode conter mais perto quando os verificar

低维时平均查询时间为 $O(\log n)$Mas está em alta altura.$d > 20$) ,KD 树退化为 $O(n)$A redução da taxa de desemprego é um dos principais factores que contribuem para a redução da taxa de desemprego.

### 球树:更适合中等维度(Ball trees: melhor para dimensões moderadas)

球树 (Ball Tree) vai dividir os dados em um conjunto de super-esferas, e não em um conjunto de caixas. Cada um dos pontos define um conjunto de esferas que contém todos os pontos da sua árvore.

Comparado com KD 树:
- Em média, a performance é melhor.
- 能处理 não-axial à estrutura
- Envolve-o mais, procura-o mais

KD 树和球树都是精确算法──真正的大规模搜索 ((数百万点、数百维)则使用近似近邻 (近邻) 方法,如HNSW、IVF、乘积量化 (乘积量化) 产品量化 (产品量化) ⋅阶段 1 第 14 课介绍了这些方法──

### 惰性学习与急切学习 (aprendizagem preguiçosa vs. aprendizagem ansiosa)

KNN é um aprendizagem inerte (inércia) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Leer) (Leer) (), (Leer) (), (Leer) (), (), (), (), (), (), (), (), (), (), (), (), (), (), (), (), (), ()) (), (), ()) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

惰性学习适应以下情况:
- Número de dados frequentemente alterados, não é necessário re-trainar
- Só preciso de prever.
- Espero que o tempo de treinamento seja zero
- Número de dados é pequeno, violento e rápido.

### Utilizado para regressão)

O KNN não faz a maioria dos votos, mas a média dos valores-alvo dos vizinhos K 个.

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

O KNN regressou a produzir um segmento de previsão de números regulares, aumentando o poder de previsão de números regulares. Não pode ser extrapolado para fora do alcance dos dados de treinamento.

```figure
knn-smoothness
```

## 动手实现(Construir)

### 第 1 步: funções de distância

Realizar a distância L1、L2、余弦和可夫斯基, com a fase 1 第 14 课直接接──

```python
import math

def l2_distance(a, b):
    return math.sqrt(sum((ai - bi) ** 2 for ai, bi in zip(a, b)))

def l1_distance(a, b):
    return sum(abs(ai - bi) for ai, bi in zip(a, b))

def cosine_distance(a, b):
    dot_val = sum(ai * bi for ai, bi in zip(a, b))
    norm_a = math.sqrt(sum(ai ** 2 for ai in a))
    norm_b = math.sqrt(sum(bi ** 2 for bi in b))
    if norm_a == 0 or norm_b == 0:
        return 1.0
    return 1.0 - dot_val / (norm_a * norm_b)

def minkowski_distance(a, b, p=2):
    if p == float('inf'):
        return max(abs(ai - bi) for ai, bi in zip(a, b))
    return sum(abs(ai - bi) ** p for ai, bi in zip(a, b)) ** (1 / p)
```

### 第 2 步:KNN 分类器与归归器(KNN classificador e regressor)

Construir KNN completo, apoiar a configuração de K ̊ medida de distância, bem como a eleção de aumento de distância 

```python
class KNN:
    def __init__(self, k=5, distance_fn=l2_distance, weighted=False,
                 task="classification"):
        self.k = k
        self.distance_fn = distance_fn
        self.weighted = weighted
        self.task = task
        self.X_train = None
        self.y_train = None

    def fit(self, X, y):
        self.X_train = X
        self.y_train = y

    def predict(self, X):
        return [self._predict_one(x) for x in X]
```

### 第 3 步:用于高效搜索的 KD 树(KD-tree para pesquisa eficiente)

Desde o zero de construção KD 树, em cada dimensão, os núcleos de centro são redigidos em divisão.

```python
class KDTree:
    def __init__(self, X, indices=None, depth=0):
        # Recursively partition the data
        self.axis = depth % len(X[0])
        # Split on median of the current axis
        ...

    def query(self, point, k=1):
        # Traverse to leaf, then backtrack
        ...
```

incluindo todos os métodos de apoio e a execução completa da demonstração `code/knn.py`- Não.`code/knn.ts`É uma versão portada de TypeScript que contém a mesma função e apresentação, disponível para uso.`npx tsx code/knn.ts`- Não.

### 第 4 步: 特征缩放 (Escalagem de características)

A KNN precisa de características reduzidas, pois a distância para as características é sensível à escala de quantidade.

```python
def standardize(X):
    n = len(X)
    d = len(X[0])
    means = [sum(X[i][j] for i in range(n)) / n for j in range(d)]
    stds = [
        max(1e-10, (sum((X[i][j] - means[j]) ** 2 for i in range(n)) / n) ** 0.5)
        for j in range(d)
    ]
    return [[((X[i][j] - means[j]) / stds[j]) for j in range(d)] for i in range(n)], means, stds
```

## 实际应用(Use It)

Utilize scikit-learn:

```python
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("knn", KNeighborsClassifier(n_neighbors=5, metric="euclidean")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
```

Quando o conjunto de dados é grande e dimensional é baixo, aprenda a usar o KD 树或球树──高维数据则回归暴力搜索──可以通过`algorithm`参数控制 esse comportamento.

Para pesquisas de grande escala de vizinhanças (数百万向量), use FAISS、Annoy 或向量数据库:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 练习(Exercícios)

1. Em três categorias de dados em duas dimensões, implementar KNN$K=1$- Não.$K=5$- Não.$K=15$和 $K=N$A evolução da situação de um país é muito mais importante do que a evolução da situação de um país.

2. Diferenciar em 2、5、10、50、100、500 dimensões de espaço gerar 1000 pontos aleatórios. Para cada dimensão calcular a relação entre as duas maiores distâncias e as duas menores, desenhar a curva de variação de valor com a dimensão, demonstrar a dimensão desastrosa.

3. Em relação ao número de letras de distância de corda superior de KNN, qual é a maior taxa de precisão?

4.  Realizar o arco KD, que contém 1k ̊ 10k ̊ 100k ̊ pontos em espaço 2D ̊ 10D ̊ 50D ̊, medir e comparar com o tempo de pesquisa de pesquisa violenta.

5. Por$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在 $K=3, 10, 30$Comparar o poder com o não-acrescentado, demonstrar como o poder acrescentado produz uma previsão mais suave, especialmente em tempos mais grandes.

## 关键术语(Condimentos-chave)

| 术语 | 实际含义 |
|------|----------------------|
| K 近邻（K-nearest Neighbors） | 找到距离查询最近的 K 个训练点来预测的非参数算法 |
| 惰性学习（Lazy Learning） | 训练时不计算，所有工作在预测时完成。KNN 是典型例子 |
| 急切学习（Eager Learning） | 训练时大量计算，构建紧凑模型。大多数机器学习算法属于此类 |
| 维度灾难（Curse of Dimensionality） | 高维中距离趋同，邻域扩大到覆盖大部分空间，使 KNN 失效 |
| KD 树（KD-tree） | 沿特征轴递归划分空间的二叉树，低维查询为 $O(\log n)$ |
| 球树（Ball Tree） | 嵌套超球体构成的树，在中等维度（最高约 50 维）中优于 KD 树 |
| 加权 KNN（Weighted KNN） | 按距离倒数赋予邻居权重，越近的邻居对预测影响越大 |
| 特征缩放（Feature Scaling） | 将特征归一到可比较的范围，KNN 等基于距离的方法需要这一步 |
| 多数投票（Majority Vote） | 统计 K 个邻居中哪个类别最常见，以此分类 |
| 暴力搜索（Brute Force Search） | 计算到每个训练点的距离，每次查询 $O(n \cdot d)$。精确，但 $n$ 大时很慢 |
| 近似最近邻（Approximate Nearest Neighbor） | 比精确搜索快得多地寻找近似最近点的算法，如 HNSW、LSH、IVF |
| 沃罗诺伊图（Voronoi Diagram） | 一种空间划分，每个区域包含距离某个训练点比其他训练点更近的所有点。$K=1$ 的 KNN 产生这种边界 |

## 延伸阅读(Ler mais)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964)O artigo base do CNN, que prova a sua taxa de erro até ao dobro da taxa de erro ideal de Bayes
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745):KD 树原始论文
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15): Análise formal das catástrofes de proximidade
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html):包含算法选择的实用指南
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)Meta: Utilizando a biblioteca de pesquisas de bilhões de dólares.
