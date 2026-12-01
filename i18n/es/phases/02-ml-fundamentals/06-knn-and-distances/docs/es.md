# K-Casi vecinos y distancias)

> 存储全部数据,通过查看邻居来预测―― es el algoritmo más simple y realmente eficaz―

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 14 课范数与距离）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el cero, el K ̊ apoyo a la distancia de la votación de la KNN
- Comparar L1 ̊L2 ̊ y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y
- Explicar la magnitud del desastre, y mostrar por qué KNN se degrada en el espacio alto
- Construir para buscar cerca de KD  árbol de alta eficiencia, analizar cuándo es mejor que la búsqueda violenta

## 问题(El problema)

Tienes un conjunto de datos. Cuando llegue un nuevo punto de datos, necesitas su clasificación o valor de pronóstico. No tienes que aprender los parámetros de los datos como el regreso lineal o SVM, solo si encuentras el punto de entrenamiento K más cercano al nuevo punto, deja que voten.

Éste es el K de los vecinos más cercanos, KNN) ⋅ no hay fase de entrenamiento, no hay necesidad de aprender los parámetros, tampoco hay necesidad de minimizar la función de pérdida ⋅ usted almacena todo el conjunto de entrenamiento, en el tiempo de pronóstico calcular distancia ⋅

Suena sencillo y parece imposible de hacer, pero en muchos problemas, especialmente en el pequeño conjunto de datos, la competencia de KNN supera la intuición.

KNN también se encuentra en diferentes denominados en los diferentes rincones de la IA moderna.

## 概念(El concepto)

### KNN 如何工作(Cómo funciona la KNN)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

1.  calcular la distancia de cada punto de consulta a cada centro de datos
2. 按距离排序
3. 取最近的 K 个点
4. 分类时: para K 个邻居 realizar mayoría de votos
5. Regreso a tiempo: media de valor de K 个邻居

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

Es todo el algoritmo. No hay necesidad de adaptarse.

### 选择 K(Elegir K)

K es el único superparámetro, control de la diferencia y el peso de la diferencia:

| K | 行为 |
|---|----------|
| $K = 1$ | 决策边界跟随每个点。训练误差为零，方差高，会过拟合 |
| 小 K（3–5） | 对局部结构敏感，可以捕捉复杂边界 |
| 大 K | 边界更平滑，对噪声更稳健，可能欠拟合 |
| $K = N$ | 对每个点都预测多数类，偏差最大 |

 para $N$个点的数据集, siempre desde $K = \sqrt{N}$开始──二分类使用奇数 K,避免平票──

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

### 距离度量(Métricas de distancia)

La distancia de la función define lo que es 近── diferentes dimensiones se obtienen en diferentes vecinos, y se obtienen diferentes predicciones──

默认使用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          **L2 欧氏距离（Euclidean Distance）**, es decir, distancia directa.

```math
d(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Es sensible a las características de la medida.

**L1 曼哈顿距离（Manhattan Distance）**A diferencia de la diferencia absoluta, no se opone a la diferencia en el cuadrado, por lo que puede resistir más a la diferencia en el cuadrado que a la diferencia L2.

```math
d(a, b) = \sum_i \lvert a_i - b_i \rvert
```

**余弦距离（Cosine Distance）**La medida de la magnitud de la dimensión es fundamental para el texto y la inserción de datos.

```math
d(a, b) = 1 - \frac{a \cdot b}{\lVert a \rVert \, \lVert b \rVert}
```

**闵可夫斯基距离（Minkowski Distance）**Usando los números$p$La política de la Unión Europea se ha desarrollado de manera eficaz.

```math
\begin{aligned}
& d(a, b) = \left( \sum_i \lvert a_i - b_i \rvert^p \right)^{1/p} \\[6pt]
& p=1\text{: Manhattan} \\
& p=2\text{: Euclidean} \\
& p \to \infty\text{: Chebyshev (max absolute difference)}
\end{aligned}
```

选择哪种度量 depende de los datos:

| 数据类型 | 最佳度量 | 原因 |
|-----------|------------|-----|
| 数值特征，尺度相近 | L2（欧氏距离） | 默认选择，适用于空间数据 |
| 数值特征，存在异常值 | L1（曼哈顿距离） | 稳健，不放大大差值 |
| 文本嵌入 | 余弦距离 | 模长是噪声，方向表达含义 |
| 高维稀疏数据 | 余弦距离或 L1 | L2 受维度灾难影响 |
| 混合类型 | 自定义距离 | 按特征类型组合度量 |

### 加权 KNN(Peso KNN)

El estándar KNN otorga el mismo peso a todos los vecinos K, pero la distancia de 0.1 de los vecinos debe ser más importante que la distancia de 5.0 de los vecinos.

**距离加权 KNN（Distance-weighted KNN）** según el número de depósitos concedidos a cada vecino:

```math
\begin{aligned}
& \text{weight}_i = \frac{1}{\text{distance}_i + \epsilon} \\[6pt]
& \text{For classification: weighted vote} \\
& \text{For regression: weighted average} = \frac{\sum_i w_i y_i}{\sum_i w_i}
\end{aligned}
```

$\epsilon$Para evitar que los puntos de consulta y los puntos de entrenamiento se vuelvan a combinar completamente en tiempo de diferencia a cero.

Además, el KNN es más insensato a la elección de K, ya que de todos modos, la contribución de los vecinos distantes es muy pequeña.

### La maldición de la dimensionalidad)

KNN en el alto espacio de rendimiento de degradación. Esto no es un problema de la forma más obvia, sino un hecho matemático.

**问题 1：距离趋同。**Cuando la dimensión aumenta, la distancia máxima y la distancia mínima se acercan a 1. Todos los puntos de consulta son iguales.

```
在 d 维空间中，对于均匀随机点：

d=2:    max_dist / min_dist = 变化范围很大
d=100:  max_dist / min_dist ~ 1.01
d=1000: max_dist / min_dist ~ 1.001

所有距离几乎相同时，“最近”就失去了意义。
```

**问题 2：体积爆炸。**Para encontrar K de los vecinos en el rango de la proporción fija de datos, se debe ampliar el medio de búsqueda, abarcando una proporción mucho mayor del espacio de características.

**问题 3：角落占主导。**En d 维单位超立方体, la mayor parte del volumen se concentra cerca de la esquina, y no en el centro.

实际后果是: caracteristic number in about 2050 个以内时,KNN 效果好――超过这个范围,应先降维) ),如PCA、UMAP、t-SNE,再使用KNN;或采用能利用数据内在低维结构的树式搜索结构――

### KD 树:快速近邻搜索(KD-árboles: búsqueda rápida del vecino más cercano)

暴力 KNN  calcular la distancia de cada punto de entrenamiento, por cada consulta$O(n \cdot d)$, demasiado lento para el Big Data.

KD 树 (KD-tree) a lo largo de las características del eje de distribución, cada nivel a lo largo de una dimensión en el centro de la distribución.

```mermaid
graph TD
    R["在 x1 的 5.0 处划分"] -->|"x1 <= 5.0"| L["在 x2 的 3.0 处划分"]
    R -->|"x1 > 5.0"| RR["在 x2 的 7.0 处划分"]
    L -->|"x2 <= 3.0"| LL["叶节点：3 个点"]
    L -->|"x2 > 3.0"| LR["叶节点：4 个点"]
    RR -->|"x2 <= 7.0"| RL["叶节点：2 个点"]
    RR -->|"x2 > 7.0"| RRR["叶节点：5 个点"]
```

 busque los puntos de contacto más cercanos, recorre los árboles hasta los puntos de contacto que contienen los puntos de contacto, y luego vuelve, sólo en los puntos más cercanos puede comprobarlos.

低维时平均查询时间为 $O(\log n)$Pero en la altura$d > 20$) ,KD 树退化为 $O(n)$, porque cada vez son más pocas las ramas de la excesiva retroceso.

### 球树:更适合中等维度(Ball trees: mejor para las dimensiones moderadas)

球树 (Ball Tree) se dividirá el dato en un conjunto de superesferas, y no en una caja de eje en conjunto. Cada punto define una bola que contiene todos los puntos del árbol, es decir, el centro de la bola con un medio de diámetro.

En comparación con KD 树:
- En la media de la escala, el rendimiento es mejor.
- 能处理 no eje a la estructura
- Envuelvo más cerca, busca tiempo puede cortar más ramas

KD 树和球树都是精确算法──真正的大规模搜索 ((数百万点、数百维)则使用近似近邻 (近邻) 方法,如HNSW、IVF、乘积量化 (乘积量化) 产品量化 (产品量化) ⋅阶段 1 第 14 课介绍了这些方法──

### 惰性学习与急切学习 (aprendizaje lento vs aprendizaje ansioso)

KNN es un aprendizaje inerte (inert learn­er) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Learning) (Leer) (Leer) (Leer) (Leer) (), (Leer) (), (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)), (en) (en) (en) (en) (en) (en) (en

| 维度 | 惰性学习（KNN） | 急切学习（SVM、神经网络） |
|--------|------------|------------------------|
| 训练时间 | $O(1)$，只存储数据 | $O(n \cdot \text{epochs})$ |
| 预测时间 | 每次查询 $O(n \cdot d)$ | $O(d)$ 或 $O(\text{parameters})$ |
| 预测时内存 | 存储整个训练集 | 只存储模型参数 |
| 适应新数据 | 立即添加点 | 重新训练模型 |
| 决策边界 | 隐式，实时计算 | 显式，训练后固定 |

惰性学习适应以下情况:
- Datos de datos cambian frecuentemente, no se necesita re-training
- Sólo se necesita una pequeña cantidad de preguntas.
- Espero que el tiempo de entrenamiento sea de 0
- Número de datos suficiente pequeño, violencia búsqueda también muy rápido

### Utilizándose para regresar (KNN para regresión)

KNN regresó a la mayoría de los votos, sino a la media de los objetivos de K 个邻居.

```math
\begin{aligned}
& \text{prediction} = \frac{1}{K} \sum_{i \in K \text{ nearest neighbors}} y_i \\[6pt]
& \text{Or with distance weighting:} \\
& \text{prediction} = \frac{\sum_i w_i y_i}{\sum_i w_i} \quad \text{where } w_i = \frac{1}{\text{distance}_i + \epsilon}
\end{aligned}
```

KNN regreso a producir segmentos de predicción de números habituales, incrementos de potencia después de obtener segmentos de predicción de datos.

```figure
knn-smoothness
```

## 动手实现(Construirlo)

### Sección 1: Funciones de distancia

实现 L1、L2、余弦和可夫斯基距离, con la fase 1 第14 课直接接──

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

### Sección 2: KNN 分类器与归归器 (clasificador y regresivo de KNN)

Construir KNN completo, apoyar la configuración de K ̊ distancia de medida, así como la distancia de aumento de opción ̊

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

### Se utiliza para la búsqueda de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo de cuyo de cuyo de cu

Desde la construcción de KD 树, en cada dimensión de los centros de la estructura se recomienda el reparto.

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

incluye todos los métodos de ayuda y la realización completa de la demostración `code/knn.py`¿Qué es eso?`code/knn.ts`Es una versión portada de TypeScript que contiene la misma función y la misma demostración, disponible para uso.`npx tsx code/knn.ts`¿Qué pasa?

### Sector de la información (sector de la información)

La KNN necesita una reducción de las características, ya que la distancia a las características es sensible a la escala de las dimensiones.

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

Utiliza el método de aprendizaje:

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

Cuando el grupo de datos es suficientemente grande y la dimensión es suficientemente baja, aprende automáticamente a usar KD 树或球树──高维数据则回归暴力搜索──可以通过`algorithm`参数控制 es un comportamiento que se puede controlar.

Para búsquedas de gran tamaño en vecindarios (数百万向量), utilizar FAISS、Annoy o la base de datos de velocidades:

```python
import faiss

index = faiss.IndexFlatL2(dimension)
index.add(embeddings)
distances, indices = index.search(query_vectors, k=5)
```

## 练习(Ejercicios)

1. En tres clases de datos en dos dimensiones implementar KNN en tres clases.$K=1$¿Qué es esto?$K=5$¿Qué es esto?$K=15$Y $K=N$La evolución de la adaptación a la falta de adaptación se observa en la medida en que se adoptan las decisiones.

2. Se dividen en 2、5、10、50、100、500 dimensiones espaciales generando 1000 puntos al azar. Para cada dimensión se calcula la relación entre las dos distancias máximas y las dos distancias mínimas, se traza la curva de la relación de valor con la variación de la dimensión, se muestra la desastres de la dimensión.

3. En el uso de TF-IDF en la cantidad de texto en las categorías de preguntas comparar KNN de L1、L2 和余弦距离── ¿Cuál es la tasa de precisión más alta? ¿Por qué el texto en el alto de los cuerdos es mejor?

4.  Realizar KD 树, que contiene un conjunto de datos de 1k 、10k 、100k puntos en el espacio 2D 、10D 、50D , medir y comparar con el tiempo de búsqueda de búsqueda violenta.

5. Por lo tanto ,$y = \sin(x) + \text{noise}$构建加权 KNN 回归器──在 $K=3, 10, 30$En comparación con las cuotas no aumentadas, muestra cómo las cuotas aumentadas producen un pronóstico más suave, especialmente en las cuotas más grandes.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Cover 与 Hart：最近邻模式分类（Nearest Neighbor Pattern Classification，1967）](https://ieeexplore.ieee.org/document/1053964):KNN 基础论文, demostrando su tasa de error hasta el doble de la tasa de error óptima de Bayes
- [Friedman、Bentley、Finkel：在对数期望时间内寻找最佳匹配的算法（An Algorithm for Finding Best Matches in Logarithmic Expected Time，1977）](https://dl.acm.org/doi/10.1145/355744.355745):KD 树原始论文:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:D:
- [Beyer 等：“最近邻”何时有意义？（When Is "Nearest Neighbor" Meaningful?，1999）](https://link.springer.com/chapter/10.1007/3-540-49257-7_15): análisis formalizado de las catástrofes de la vecindad reciente
- [scikit-learn 最近邻文档（Nearest Neighbors documentation）](https://scikit-learn.org/stable/modules/neighbors.html):包含算法选择的实用指南
- [FAISS：高效相似度搜索库（A Library for Efficient Similarity Search）](https://github.com/facebookresearch/faiss)Meta utiliza la biblioteca de búsquedas de cerca de mil millones de personas.
