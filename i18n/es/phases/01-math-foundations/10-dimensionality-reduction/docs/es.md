# 降维(Reducción de dimensiones)

> Alta dimensión de datos contenida estructura, desde el punto de vista adecuado de observación se puede encontrar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el análisis de componentes principales de la realización de la cero: análisis de componentes principales, PCA: centralización de datos, cálculo de la diferencia de matrices, características, descomposición y proyección
- 使用解释方差比(Ratio de variación explicado) vs. elbow法(El método del codo) seleccionar la cantidad de componentes principales
- Comparar PCA, t-SNE y UMAP con el MNIST para realizar efectos de la visibilización en dos dimensiones, y explicar su peso
- 应用带径向基函数核(RBF) de la función básica radial PCA, separada de la PCA estándar 无法处理的非线性数据结构

## 问题(El problema)

En tu centro de datos, cada muestra tiene 784 características. Pueden ser valores de imagen digitales escritos a mano, niveles de expresión genética, o señales de comportamiento del usuario. No puedes visualizar las 784 dimensiones, no puedes dibujarlas, ni siquiera puedes imaginarlas en tu cerebro.

Pero estas 784 características son mucho más redundantes. La verdadera información se encuentra en una pequeña curva de la superficie. Describir un "7" escrito a mano, no necesita 784 valores independientes, sólo necesita varios: ángulo de pintura, longitud de la línea, inclinación, etc.

降维就是寻找这个更小的曲面──它把784维数据压缩到2、10或50维,同时保留重要结构──

## 概念(El concepto)

### La maldición de la dimensionalidad)

El espacio de alta dimensión se desvanece en la medida en que aumenta la dimensión, y surgen problemas en tres aspectos.

**距离失去意义。**En el espacio alto, la distancia entre cualquier dos puntos arbitrarios tiende a ser la misma. Si cada punto a otro punto está a una distancia diferente, la búsqueda más cercana se perderá.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角──En 100 dimensiones, casi todo el volumen se encuentra en un rincón lejos del centro── los puntos de datos se dispersan hasta los bordes, el modelo en la región interna no tiene suficiente datos──

**数据需求呈指数增长。**Para mantener la misma densidad de muestras, de 2 dimensiones a 20 dimensiones significa necesidad.$10^{18}$倍的数据――数据永远不够――降低维度能使数据密度回到可用水平――

### PCA: busca importantes direcciones

Se trata de un sistema de análisis de datos que se utiliza para determinar el mayor número de cambios en los datos.

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

¿Por qué utilizar características de descomposición? √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**Número de puntos de distribución en la dirección de la esquina, transversal de x y y
- **PCA 之后：**坐标系旋转, hacer PC1 a la mayor distancia de la dirección (extender dirección), PC2 a la menor distancia de la dirección (estrenz dirección)
- **降维：** Perder PC2  equivale a proyectar datos a PC1, sólo perder poca cantidad de información

### 解释方差比 (Ratio de variación explicado)

Cada componente principal tiene un componente principal que te dice que hay un gran componente.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

Cuando el índice de explicación acumulado alcanza 0,95, estos componentes principales capturan el 95% de la información.

### 选择主成分数量 (elección del número de componentes)

Tres estrategias:

1. **阈值。**Mantener suficiente ingrediente principal, explica el 90% de las diferencias.
2. **肘部法。** dibujar las diferencias de explicación de los componentes principales, buscar la posición de la precipitación de la baja
3. **下游性能。**Usando PCA hacer preprocesamiento,$k$Y medir la precisión del modelo.$k$¿Qué es eso?

### t-SNE: conservar vecindarios)

Se distribuye con el dominio vecino en el que se encuentra la conexión de los puntos de conexión.

直觉是: en el espacio primitivo, según la distribución de probabilidad de la distancia calculada en el punto de la relación. En el punto de proximidad, la probabilidad de la proximidad es alta, y en el punto de distancia, la probabilidad de la proximidad es baja. Luego, buscamos mantener la misma distribución de probabilidad en la estructura de dos dimensiones.

La clave de la T-SNE:
- Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: Figura: F Figura: Figura Figura: F Figura Figura: F F Figura Figura Figura F F Figura: F F F F Figura Figura F Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura Figura F
- 随机性── diferentes operaciones se producen diferentes estructuras──
- 困惑度(perplejidad)参数控制考虑多少邻居(典型范围:550)。
- La distancia entre el  y el  no tiene sentido, sólo tiene sentido en sí mismo.
- En el conjunto de datos de gran tamaño, la complejidad es más lenta y por defecto.$O(n^2)$¿Qué es eso?

### UMAP: más rápido y mejor conservando la estructura de la totalidad de la región

统一流形近似与投影 (Uniform Manifold Approximation and Projection, UMAP) es un método de trabajo similar al T-SNE, pero con dos ventajas:
- Más rápido: utiliza gráficos de proximidad, sin calcular la distancia.
- La estructura global es mejor. La posición relativa de los distintos productos es más significativa que la de los EE.UU.

UMAP en alto espacio construye más derechos de dibujo, Representación topológica borrosa), re-buscar lo posible para conservar la estructura baja de este dibujo.

关键参数:
- `n_neighbors`Con el uso de muchos vecinos definimos la estructura local (en términos de cuánto vecinos definen la estructura local)
- `min_dist`: el punto de salida central se agrupa con más densidad.

### 如何选择方法(Cuándo usar cuál)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

經驗法则: Preprocesamiento y compresión de datos con PCA, requiere de estructuras de dos dimensiones cuando se utiliza t-SNE o UMAP。

### 核主成分分析 (PCA del núcleo)

标准PCA 寻找线性子空间,旋转坐标系并丢弃坐标轴―― pero si el dato se encuentra en forma de flujo no lineal en este?

核PCA 核函数诱导的高维特征空间中应用PCA, no obviamente calcula la坐标 de ese espacio.

算法如下:
1. 计算核矩阵   cuentas de la energía nuclear$K$, entre ellos $K_{ij} = k(x_i, x_j)$
2. En el espacio característico
3. Descomposición de la matriz nuclear posterior a la centralización
4. Las características del sistema de control de la energía$1/\sqrt{\text{eigenvalue}}$缩放) es la proyección

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA 与标准 PCA 的选择:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

Clásico ejemplo es el de dos dimensiones del círculo central: dos círculos de puntos, un círculo se encuentra dentro del otro círculo.  PCA estándar Colocarlos proyectados en la misma línea, para la clasificación no es útil.  Usar el PCA nuclear de RBF                                                                                                                                                                                                                             

### 重建误差 (Erro de reconstrucción)

¿Cómo se reduce el efecto? ¿Cumpliendo 784 dimensiones a 50 dimensiones, ¿qué se perdió?

衡量重建差:
1. La proyección de datos$k$¿Qué es esto?$X_{\text{reduced}} = X W_k$
2. ¿Qué es esto ?$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (Medio de error cuadrado, MSE):$\text{mean}((X - \hat{X})^2)$

 Para el PCA, existe una relación simple entre el error de reconstrucción y el error de interpretación:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

Cada componente principal de la explicación es diferente:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

En el cuadro de la estructura de los componentes principales se encuentra el cuadro de los componentes principales de la estructura de los componentes principales de la estructura de los componentes principales de la estructura de la estructura de la estructura de la estructura.
- 曲线趋平处(收益递减)
- 累积方差越过值处(generalmente es de 0,90 o 0,95)
- Desarrollo de las tareas en la plataforma

El peso de la construcción no sólo puede ser utilizado para seleccionar$k$, también se puede utilizar para la prueba de anomalías: el modelo de reconstrucción de errores altos no es compatible con el valor de separación del espacio de los estudiantes. Esta es la base de la prueba de anomalías basadas en PCA en los sistemas de producción.

```figure
pca-axes
```

## 动手实现(Construirlo)

TypeScript 移植版 está en el sitio`code/dim_reduction.ts`◊MNIST 演示需要小学学习, por lo tanto sólo se ejecuta en Python ◊

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: desde el punto de vista de la PCA

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### Paso 2: Prueba de datos sintéticos)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第 3 步:二维 MNIST 数字(Pasado 3: Números de MNIST en 2D)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### Paso 4: Compare con el producto)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第 5 步:UMAP比较(Pase 5: Comparación de UMAP)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(Use It)

Usar PCA como el preprocesamiento de la clasificación:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

远未达到784维时, el rendimiento ya entra en el período de la plataforma.

## 交付成果(Envío)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- para la selección de habilidades técnicas adecuadas para determinadas tareas

## 练习(Ejercicios)

1. 修改 PCA 类,使其支持 `inverse_transform`△ Se dividen en 10、50 y 200 componentes principales para reconstruir el MNIST, imprimiendo sus propios errores de reconstrucción (en la media de los valores de los datos originales) 

2. En el mismo MNIST, en el mismo ensayo, se utiliza la confusión 5、30 y 100 运行 t-SNE― 描述输出如何变化―为什么困惑会影响紧度?

3. Toma una que contenga 50 características, de las cuales sólo 5 proporcionan información `sklearn.datasets.make_classification`La aplicación de PCA, la comprobación de la diferencia de curvatura de si se identifica correctamente los datos en la materia es de 5 dimensiones.

### 提示(Intigo)

**练习 1。**阅读   Cómo es`PCA`类中的 `inverse_transform`, y para cada número de componentes principales se adapta a un modelo por separado.`reconstruction_error`• con el aumento de la cantidad de componentes principales, el error debe disminuir.

**练习 2。**En el mismo juego sólo cambian.`perplexity`¿ Qué ?`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state` La menor confusión se centra en un pequeño grupo de vecinos, por lo que se espera que se forme un pequeño grupo de vecinos más cercanos; la mayor confusión se centra en un grupo de vecinos más cercanos, por lo que se espera que se forme un grupo más grande y más suave

**练习 3。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`La curva en 5 componentes principales alcanza casi 1.0.`n_redundant=0`El resto de 45 caracteres se convierten en ruidos independientes, la curva no volverá a tender a la calma.

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(Lea más)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(Shlens) - Desde la base comienza claro
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(Wattenberg etc) -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- [UMAP 文档](https://umap-learn.readthedocs.io/)- Orientación teórica y práctica proporcionada por los autores de UMAP
