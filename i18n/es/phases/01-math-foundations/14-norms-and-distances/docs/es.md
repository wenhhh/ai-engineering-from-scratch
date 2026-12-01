# 范数与距离 (normas y distancias)

> La función de distancia define el significado de la semejanza.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde cero la realización de L1、L2、余弦、马氏、杰卡德 y la función de distancia de edición
- Para determinar la máquina de aprendizaje (Machine Learning, ML) tarea seleccionar la distancia adecuada,并 explicar por qué otros programas no son adecuados
- Enlazar las líneas de L1 、L2 con las líneas de LASSO 、 normalización y su zona de geometría
-  demostración de cómo se producen diferentes datos de la misma cantidad de datos en diferentes dimensiones

## 问题(El problema)

Usted tiene dos vectores, puede ser un word embedded (Word Embedding) ∞ usuario imágenes, también puede ser un número de imágenes.

La respuesta depende completamente de la función de distancia que elijas. Dos puntos de datos en una medida pueden ser vecinos cercanos, en otra medida distantes.

No existe la mejor distancia de uso general. L2  se aplica a datos espaciales. 余弦相似度. Cosine Similarity. 在自然语言处理. NLP. 在自然语言处理. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰卡德. 杰克. 杰卡德. 杰克. 杰克. 杰卡德. 杰克. 杰克. 杰克. 杰克. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰. 杰.

Esta clase consiste en construir desde cero varias funciones de distancia principales, mostrar sus respectivas situaciones de aplicación y mostrar cómo los mismos datos producen diferentes proximidades completamente diferentes en función de la medida.

## 核心概念 (El concepto)

### 范数:衡量向量大小(Normas: medición de la magnitud del vector)

范数(Normal) medir la magnitud de un átomo 大小── cada función de distancia entre dos átomos puede ser escrita en su diferencia de范数:$d(a, b) = \lVert a - b \rVert$Por lo tanto, el entendimiento de la variedad es el entendimiento de la distancia.

### L1 范数与曼哈顿距离(L1 Norma (Mánhattan distancia))

L1 范数将所有分量的绝对值相加.

```math
\lVert x \rVert_1 = |x_1| + |x_2| + \cdots + |x_n|
```

Se llama distancia de Manhattan, ya que se mide en la red de la ciudad sólo a lo largo de un eje eje de la ruta, no puede ir en la línea de la esquina.

```text
点 A = (1, 1)
点 B = (4, 5)

L1 距离 = |4-1| + |5-1| = 3 + 4 = 7

在网格上，你向东走 3 个街区，再向北走 4 个街区。
```

¿Cuándo usar L1:
- 高维稀疏数据(文本特征、独热编码,Un codificación caliente)
- 需要对异常值具有鲁棒性时 (单个巨差不会主导结果) 需要对异常值具有鲁棒性时 (单个巨差不会主导结果) 需要对异常值具有鲁棒性时 (单个巨差不会主导结果) 需要对异常值具有鲁棒性时 (单个巨差不会主导结果)
- 特征选择问题 (la forma de hacer las cosas es más fácil)

Enlace con L1 (Lasso)$\lVert w \rVert_1$, pena peso de valor absoluto y y;. Esto llevará el peso pequeño a la derecha a cero, realizando la selección de características automáticas.

La función de pérdida se relaciona con el error absoluto medio (MAE) que es el valor medio de la distancia entre el valor predeterminado y el valor objetivo.

### L2 范数与欧氏距离(L2 Norma (distancia euclidiana))

L2 范数对应直线距离, es decir, la cuadrada de la raíz.

```math
\lVert x \rVert_2 = \sqrt{x_1^2 + x_2^2 + \cdots + x_n^2}
```

Es la distancia que hemos aprendido en la escuela de geometría.$n$维空间中的推广──

```text
点 A = (1, 1)
点 B = (4, 5)

L2 距离 = sqrt((4-1)^2 + (5-1)^2) = sqrt(9 + 16) = sqrt(25) = 5.0

沿直线斜穿网格。
```

¿Cuándo usar L2:
- 低维到中维的连续数据
- Características de la medida comparable
- 物理距离(空间数据、传感器读数)
- 像素级图像相似性 像素级图像相似性 像素级图像相似性 像素级图像相似性 像素级图像相似性 像素级图像相似性

Enlace con L2 (Ridge)$\lVert w \rVert_2^2$, castigará el peso de la propiedad a cero, no es igual a L1, no retrasará el peso a cero, sino que en proporción retrasará la propiedad a cero.

Relación con la función de pérdida: media de error (MSE) es el valor medio de L2 de distancia cuadrada.

```math
\begin{aligned}
\text{MAE (L1 loss):} \quad & |y - \hat{y}| && \text{Linear penalty. Robust to outliers.} \\
\text{MSE (L2 loss):} \quad & (y - \hat{y})^2 && \text{Quadratic penalty. Sensitive to outliers.}
\end{aligned}
```

### Lp 范数:通用范数族(Normas de Lp: la familia general)

L1 y L2 son ejemplos de Lp 范数:

```math
\lVert x \rVert_p = (|x_1|^p + |x_2|^p + \cdots + |x_n|^p)^{1/p}
```

No es igual .$p$值产生不同形状的单位球 (单位球) (con un punto de origen de distancia no superior a 1 de todos los puntos que forman el conjunto; abajo figura para su límite):

```text
p=1:    菱形              （顶点位于坐标轴上）
p=2:    圆/球             （通常的圆球）
p=3:    超椭圆            （圆角正方形）
p=inf:  正方形/超立方体   （平直边沿着坐标轴）
```

### L 无穷范数与切比雪夫距离(L-infinity Norm (distancia de Chebyshev))

Cuando$p$趋向无限时,Lp 范数收到最大分量绝对值──

```math
\lVert x \rVert_\infty = \max(|x_1|, |x_2|, \ldots, |x_n|)
```

La distancia entre dos puntos es determinada por una dimensión única de la mayor diferencia, y las demás dimensiones son ignoradas.

```math
\begin{aligned}
\text{Point } A &= (1, 1) \\
\text{Point } B &= (4, 5) \\[6pt]
L_\infty \text{ distance} &= \max(|4-1|, |5-1|) = \max(3, 4) = 4
\end{aligned}
```

¿Cuándo usar L 无穷范数:
- 关心 cualquier diferencia de la peor de las dimensiones
- 棋盘游戏(国际象棋的王按 L 无限距离移动:任意方向走一步的价格都是1)
- 制造公差 ((cada dimensión debe cumplir con la normativa)

### 余弦相似度与余弦距离 (Cosine Similarity y Cosine Distance)

余弦相似度 mide las esquinas entre dos vectores, ignorando su tamaño.

```math
\text{cos\_sim}(a, b) = \frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}
```

Su alcance es de -1 ((dirección相反) a +1 ((dirección igual) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ 

余弦距离(Cosine Distance) se transformará en distancia:cosine_distance = 1 - cosine_similaridad。 alcance de 0(dirección igual) a 2 ((dirección相反)。

```math
\begin{aligned}
& a = (1, 0) \qquad b = (1, 1) \\[6pt]
& \text{cos\_sim} = \frac{1 \cdot 1 + 0 \cdot 1}{1 \cdot \sqrt{2}} = \frac{1}{\sqrt{2}} = 0.707 \\
& \text{cos\_dist} = 1 - 0.707 = 0.293
\end{aligned}
```

Por qué la similitud de los otros cuerpos domina el tratamiento y la incorporación del lenguaje natural: en el texto, la longitud del archivo no debe afectar a la similitud.

¿Cuándo usar el y y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el y el
- 文本相似性(词频-逆文档频率(Term FrequencyInverse Document Frequency,TF-IDF)向量、词嵌入、句子嵌入)
- Cualquier tamaño es ruido, dirección es el área de la señal.
- 推系统( usuario preferencia
- 嵌入搜索(Sector Database casi siempre utiliza un yuro o punto)

### 点积相似度与余弦相似度对比 (Punto de semejanza del producto vs. semejanza del cosino)

两个向量的点积 (PRODUCT)为:

```math
\begin{aligned}
a \cdot b &= a_1 b_1 + a_2 b_2 + \cdots + a_n b_n \\
&= \lVert a \rVert \, \lVert b \rVert \cos(\text{angle})
\end{aligned}
```

La similaridad de los cuerpos es la de los dos vectores. Cuando los dos vectores se han unido, el punto es igual al de los cuerpos.

```math
\text{If } \lVert a \rVert = 1 \text{ and } \lVert b \rVert = 1: \quad a \cdot b = \cos(\text{angle between } a \text{ and } b)
```

两者何时不同: puntos积含大小信息──向量越大,点积分数越高── esto es importante en el sistema de búsqueda de proyectos que desean obtener un mayor rango, el tamaño del volumen se carga como una señal de calidad o importancia oculta──

```text
a = (3, 0)    b = (1, 0)    c = (0, 1)

dot(a, b) = 3     dot(a, c) = 0
cos(a, b) = 1.0   cos(a, c) = 0.0

两者对方向的判断一致，但点积还反映大小。
```

实践中:
- Sólo necesita dirección de similitud cuando se utiliza la similitud de yústros
- Punto de uso cuando se lleva información significativa
- 许多向量数据库 ((Pinecone、Weaviate、Qdrant) te permite elegir entre ambos
- Si la inserción se ha realizado L2 归一化, seleccionar cualquiera de todos los mismos

### 马氏距离(Mahalanobis Distancia)

欧氏距离 (Euclidean Distance) igual para todos los dimensiones. Pero si los rasgos tienen una correlación o una dimensión diferente, L2 producirá un resultado equivocado.

马氏距离考虑数据的协方差 (covariance) estructura

```math
d_M(x, y) = \sqrt{(x - y)^T S^{-1} (x - y)}
```

Entre ellos $S$Para el dato de la relación entre las diferentes matrices.

En la teoría, la distancia de Mace se relaciona con el dato y se vuelve a blanquear, calculado de nuevo en el espacio después de la transformación L2  distancia.$S$Es unidad de rectangular (la característica no es relacionada y la diferencia es de 1), la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia de la distancia).

```text
例如：身高与体重相关。
身高 6'2"、体重 180 磅的人并不异常。
身高 5'0"、体重 180 磅的人则异常。

欧氏距离可能认为两者离均值一样远。
马氏距离会正确地将第二个人识别为异常值，
因为它考虑了身高与体重的相关性。
```

¿Cuándo usar el coche distancia:
- 异常值检测(与平均值的马氏距离很大点就是异常值)
- Las características son diferentes y existen problemas de tipo de relación.
- Hay suficiente datos para estimar confiables cuadrangulares
- 制造业质量控制 (control de la calidad de la fabricación)

### 杰卡德相似度:用于集合(Jaccard Similarity (para conjuntos))

杰卡德相似度 (Jaccard Similarity) mide la sobreposición de dos conjuntos.

```math
J(A, B) = \frac{|A \cap B|}{|A \cup B|}
```

Su rango es de 0 ((no se superpone) a 1 ((conjunto es igual) ▽ √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

```text
A = {cat, dog, fish}
B = {cat, bird, fish, snake}

交集 = {cat, fish}         大小 = 2
并集 = {cat, dog, fish, bird, snake}  大小 = 5

杰卡德相似度 = 2/5 = 0.4
杰卡德距离 = 0.6
```

¿Cuándo utilizar la similaridad de la tarjeta:
- Comparación de etiquetas, categorías o colección de características
-  Basado en la aparición de palabras y no frecuencia medir la similitud de documentos
- 近重复检测(Uzminm哈希(MinHash)近似杰卡德相似度)
- Comparar datos de datos existentes/no existentes)
- 评估分割模型 (→ 交并比)                                                                                                                                                                                                                                                          

### 编辑距离与莱文斯坦距离(Edición de la distancia (Distancia Levenshtein))

编辑距离统计将一个字符串变成另一个字符串所需的最小单字符操作次数――操作包括插入,删除或替换――

```text
"kitten" -> "sitting"

kitten -> sitten  （替换 k -> s）
sitten -> sittin  （替换 e -> i）
sittin -> sitting （插入 g）

编辑距离 = 3
```

Utilizaciómotividades de programación (Dynamic Programming)$(i, j)$Sí, sí, sí.$i$个字符与字符串 B 的前$j$个字符之间的编辑距离──

```text
        ""  s  i  t  t  i  n  g
    ""   0  1  2  3  4  5  6  7
    k    1  1  2  3  4  5  6  7
    i    2  2  1  2  3  4  5  6
    t    3  3  2  1  2  3  4  5
    t    4  4  3  2  1  2  3  4
    e    5  5  4  3  2  2  3  4
    n    6  6  5  4  3  3  2  3
```

¿Cuándo usar la edición distancia:
- 拼写 inspección y rectificación
- 脱氧核糖核酸 (ADN) (en inglés)
- 字符串模糊匹配
- 杂乱文本数据去重

### KL 散度: no es distancia, pero se suele usar como distancia

KL 散度(Kullback-Leibler Divergencia,KL) mide una probabilidad de distribución con la diferencia de otra distribución.

```math
D_{KL}(P \,\|\, Q) = \sum_x p(x) \log\frac{p(x)}{q(x)}
```

关键性质:KL 散度**不对称**¿Qué es eso?

```math
D_{KL}(P \,\|\, Q) \ne D_{KL}(Q \,\|\, P)
```

Esto significa que no satisface los requisitos básicos de la distancia, ni satisface la desigualdad del triángulo.

Está en KL$(D_{KL}(P \Vert Q))$Es decir, el valor medio de búsqueda de la tasa de interés es de:$Q$尝试覆盖 $P$Todo el mundo está en el camino.
En el sentido KL$(D_{KL}(Q \Vert P))$Es un modo de buscar$Q$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $P$De un solo modelo.

¿Cuándo voy a KL?
- 变分自编码器(Variation Autoencoder,VAE):证据下界(Evidencia Bajo límite,ELBO) en el KL 项 项 潜力分布推向先验
- El conocimiento es el conocimiento de la información.
- 基于人类反的强化学习(Reforcement Learning from Human Feedback,RLHF):KL 惩罚使微调模型保持接近基础模型
- 策略梯度方法(Métodos graduados de política):约束策略更新

### 瓦瑟斯坦距离与推土机距离 ((Distancia de Wasserstein (Distancia del Mover de la Tierra))

¿Podemos entender así: una distribución es una pila de tierra, otra es un pozo, necesita mover cuánta tierra, y luego mover a qué distancia?

```math
W(P, Q) = \inf_{\gamma} \mathbb{E}[d(x, y)] \quad \text{(over all transport plans } \gamma\text{)}
```

Para una distribución de dimensiones, se simplifica a la función de distribución acumulada (CDF) de diferencia de valor absoluto:

```math
W_1(P, Q) = \int |\text{CDF}_P(x) - \text{CDF}_Q(x)| \, dx
```

瓦瑟斯坦 distancia por qué importante:
- Es una verdadera medida (¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡
- Incluso la distribución no se sobrepone también puede proporcionar gradiente (en este caso la gradiente KL se tiende a infinito)
- Esta naturaleza hace que se convierta en el núcleo de la generación de Wasserstein GAN, WGAN) que resuelve el problema de la generación de la generación de GAN.

```text
不重叠的分布：

P: [1, 0, 0, 0, 0]    Q: [0, 0, 0, 0, 1]

KL 散度：无穷大（零的对数）
瓦瑟斯坦距离：4（将所有质量移动 4 个箱位）

瓦瑟斯坦距离提供有意义的梯度，KL 则不能。
```

¿Cuándo usar Walter斯坦 distancia:
- GAN 训练(WGAN、WGAN-GP)
- Comparación de posibles diferencias
- Última transmisión de datos
- 图像检索(comparación de colores

### ¿Por qué las diferentes tareas necesitan diferentes distancias?

| 任务 | 最佳距离 | 原因 |
|------|--------------|-----|
| 文本相似性 | 余弦 | 大小是噪声，方向是含义 |
| 图像像素比较 | L2 | 空间关系重要，特征尺度可比 |
| 稀疏高维特征 | L1 | 鲁棒，不会放大少见的大差异 |
| 集合重叠（标签、类别） | 杰卡德 | 数据天然是集合，而不是向量 |
| 字符串匹配 | 编辑距离 | 操作符合人的编辑直觉 |
| 异常值检测 | 马氏距离 | 考虑特征相关性和尺度 |
| 比较分布 | KL 散度 | 衡量以 $Q$ 代替 $P$ 造成的信息损失 |
| GAN 训练 | 瓦瑟斯坦距离 | 即使分布不重叠也能提供梯度 |
| 嵌入（向量数据库） | 余弦或点积 | 嵌入经训练后用方向编码含义 |
| 推荐 | 点积 | 大小可以编码热度或置信度 |
| DNA 序列 | 加权编辑距离 | 替换代价随核苷酸对而变化 |
| 制造业质量控制（Quality Control，QC） | L 无穷距离 | 关心任意维度上的最坏偏差 |

### Conexión a Funciones perdidas)

La función de pérdida es la función de distancia entre el valor de pronóstico y el valor objetivo utilizada.

```text
损失函数             使用的距离             行为
MSE                  L2 的平方              重罚大误差
MAE                  L1                     平等惩罚所有误差
Huber 损失           大误差用 L1，           兼具两者优点：对异常值鲁棒，
                     小误差用 L2            零附近梯度平滑
交叉熵               KL 散度                衡量分布不匹配
合页损失             max(0, margin - d)     只惩罚低于间隔的情况
三元组损失           L2（通常）              拉近正样本，
                                            推远负样本
对比损失             L2                     拉近相似对，将不相似对
                                            推到间隔之外
```

### Conexión con la regularización)

La regularización (regularization) se aplica a la función de pérdida de peso.

```text
L1 正则化（Lasso）:   loss + lambda * ||w||_1
  -> 稀疏权重。某些权重变为恰好零。
  -> 自动特征选择。
  -> 解有尖角（零处不可微）。

L2 正则化（Ridge）:   loss + lambda * ||w||_2^2
  -> 小权重。所有权重向零收缩。
  -> 不进行特征选择（没有权重变为恰好零）。
  -> 解处处平滑。

弹性网络（Elastic Net）: loss + lambda_1 * ||w||_1 + lambda_2 * ||w||_2^2
  -> 结合 L1 的稀疏性与 L2 的稳定性。
  -> 相关特征组一起保留或丢弃。
```

¿Por qué L1  produce rarequidad y L2 no: imagina la región de confinamiento en el espacio de dimensiones de peso, L1 es 形, L2 es redondo.

### 最近邻搜索(Buscar vecino más cercano)

Cada función de distancia se corresponde a un problema de búsqueda de vecino más cercano: dado un punto de consulta determinado, encontrar un punto más cercano en el centro de datos.

 para el contenido $n$个                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $d$维点的数据集,精确近邻搜索每次查询的复杂性为$O(n \cdot d)$Para los grandes conjuntos de datos, es demasiado lento.

Aproximado vecino más cercano,ANN) algoritmo sacrificar menor cantidad de precisión, en cambio de una gran aceleración:

```text
算法              方法                          使用方
KD 树             轴对齐空间划分                scikit-learn（低维）
球树              嵌套超球面                    scikit-learn（中维）
局部敏感哈希 LSH  随机哈希投影                  近重复检测
HNSW              分层可导航                    FAISS、Qdrant、Weaviate
                  小世界图
倒排文件 IVF      倒排文件索引，                FAISS（十亿级）
                  基于聚类搜索
乘积量化          压缩向量，                    FAISS（内存受限）
                  在压缩空间中搜索
```

Se puede dirigir a un pequeño mundo (HNSW) es el algoritmo principal de la base de datos de velocidades modernas. Se construye un gráfico de múltiples niveles, cada nodo conectado a su vecino más cercano. Se puede buscar desde la parte superior de la base de datos.

```figure
norm-unit-balls
```

## 动手实现(Construirlo)

### 第 1 步:所有范数与距离函数(Etapia 1: Todas las funciones normales y de distancia)

完整实现见 `code/distances.py` Cada función sólo utiliza Python matemático de cálculo desde la construcción de zERO.`code/distances.ts`Es una versión portada de TypeScript que contiene la misma función y la misma demostración.

### Paso 2: Los mismos datos, distancias diferentes, vecinos diferentes)

`distances.py`Entre los puntos de demostración se puede encontrar un conjunto de datos, seleccionar puntos de consulta, mostrar cómo el vecino cercano cambia con la distancia de la magnitud.

### Paso 3: Inserir búsqueda de similitud)

代码包含一个模拟嵌入式相似性搜索,分别使用余弦相似度与L2 距离搜索与查询最相似的文档,展示排名可能不同──

## 实际应用(Use It)

Utilización real más común: buscar proyectos similares en la base de datos de velocidades.

```python
import numpy as np

def cosine_similarity_matrix(X):
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1, norms)
    X_normalized = X / norms
    return X_normalized @ X_normalized.T

embeddings = np.random.randn(1000, 768)

sim_matrix = cosine_similarity_matrix(embeddings)

query_idx = 0
similarities = sim_matrix[query_idx]
top_k = np.argsort(similarities)[::-1][1:6]
print(f"Top 5 most similar to item 0: {top_k}")
print(f"Similarities: {similarities[top_k]}")
```

Cuando tú调用 `model.encode(text)` Cuando se realiza una búsqueda posterior en la base de datos de velocidad, se realiza exactamente lo siguiente: el modelo de inserción proyecta el texto en un velocidad, el velocidad de la base de datos calcula la similitud de los restantes cuerpos entre el velocidad de búsqueda y el velocidad de almacenamiento, y el algoritmo ANN evita un control de todos los velocidades

## 练习(Ejercicios)

1. 计算 (1, 2, 3) y (4, 0, 6)   entre L1、L2 和 L 无限距离──验证对任意点对总有 $L_\infty \le L_2 \le L_1$ demostrar este orden por qué es necesario que se establezca

2. 构建两个余弦相似度高(> 0.9) pero L2 距离大(> 10) de la magnitud, desde un punto de vista geográfico explica la razón―, luego construir dos余弦相似度低(< 0.3) pero L2 距离小(< 0.5) de la magnitud―.

3. 实现 una función, aceptar el conjunto de datos y el punto de consulta, regresar a L1、L2、余弦和马氏距离下近邻── encontrar un conjunto de datos, para que los puntos más cercanos seleccionados sean diferentes de los otros cuatro métodos──

4. Utilizando CDF 方法手算 [0,5, 0,5, 0,0] 与 [0,0, 0, 0,5, 0.5] 之间的瓦瑟斯坦距离,再计算 [0,25, 0.25, 0.25, 0.25] 与 [0, 0, 0.5, 0.5] 之间的距离──哪个更大,为什么?

5. 实现 MinHash以近似杰卡德相似度──生成100 随机集合,计算所有集合对精确杰卡德相似度,并与使用50、100、200 哈希函数的 MinHash近似结果比较──绘制近似误差──

### 提示(Intigo)

**练习 1。**差向量为 (-3, 2, -3), por lo tanto, por favor, use `l1_norm`¿Qué es esto?`l2_norm`Y `linf_norm`計算该向量的三个范数──证明时,将最大的 $\lvert d_i \rvert$En comparación con el cuadrado y el cuadrado, el cuadrado y el cuadrado comparado con el valor absoluto y el cuadrado de la diferencia.

**练习 2。**La similitud de los otros cuerpos ignora la longitud, por lo que primero toma dos direcciones de un mismo tipo de velocidad, y luego se hace una de ellas mucho larga.`cosine_similarity`Y `l2_distance`验证 estas dos condiciones:

**练习 3。**Por separado .`l1_distance`¿Qué es esto?`l2_distance`¿Qué es esto?`cosine_distance`Y `mahalanobis_distance`调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `find_nearest_neighbor(query, dataset, distance_fn)`¿Qué es eso?`demo_different_neighbors` muestra un conjunto de datos que hace que estas medidas produzcan diferencias, por lo que primero lea, vuelva a modificar los datos hasta que las cuatro respuestas sean diferentes.

**练习 4。**Escribir cada acumulación de distribución, re-cumplir las dos acumulaciones de diferencia absoluta.`wasserstein_1d(p, q)`验证两次计算结果, luego, a través de la probabilidad, la masa necesita moverse a la distancia para explicar cuál es el valor más grande.

**练习 5。** Para cada función hash, el MinHash del conjunto  firma es el mínimo hash valor de sus elementos; dos conjuntos que obtienen el mismo mínimo valor de la función hash la proporción es la estimación de la similitud de sus carteles                                                                                                                                                                                                                                     `jaccard_similarity`Por lo tanto, el$k$个哈希函数, error de diferencia $1/\sqrt{k}$Bajo abajo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 范数（Norm） | “向量的大小” | 将向量映射为非负标量的函数，满足三角不等式、绝对齐次性，且仅零向量的范数为零 |
| L1 范数（L1 Norm） | “曼哈顿距离” | 分量绝对值之和，在优化中产生稀疏性，对异常值鲁棒 |
| L2 范数（L2 Norm） | “欧氏距离” | 分量平方和的平方根，即欧氏空间中的直线距离 |
| Lp 范数（Lp Norm） | “广义范数” | 分量绝对值的 $p$ 次幂之和再取 $p$ 次方根，L1 和 L2 是其特例 |
| L 无穷范数（L-infinity Norm） | “最大范数”或“切比雪夫距离（Chebyshev Distance）” | 最大的分量绝对值，是 $p$ 趋向无穷时 Lp 的极限 |
| 余弦相似度（Cosine Similarity） | “向量之间的夹角” | 用两个向量大小归一化的点积，范围为 -1 到 +1，忽略向量长度 |
| 余弦距离（Cosine Distance） | “1 减去余弦相似度” | 将余弦相似度转换为距离，范围为 0 到 2 |
| 点积（Dot Product） | “未归一化的余弦” | 逐分量乘积之和，等于余弦相似度乘以两个向量的大小 |
| 马氏距离（Mahalanobis Distance） | “考虑相关性的距离” | 在利用数据协方差矩阵白化（去相关并归一化）后的空间中计算的 L2 距离 |
| 杰卡德相似度（Jaccard Similarity） | “集合重叠” | 交集大小除以并集大小，用于集合而非向量 |
| 编辑距离（Edit Distance） | “莱文斯坦距离（Levenshtein Distance）” | 将一个字符串变成另一个所需的最少插入、删除和替换次数 |
| KL 散度（KL Divergence） | “分布之间的距离” | 不是真正的距离（不对称），衡量用 $Q$ 编码 $P$ 所需的额外比特数 |
| 瓦瑟斯坦距离（Wasserstein Distance） | “推土机距离（Earth Mover's Distance）” | 将质量从一个分布搬运到另一个分布所需的最小功，是真正的度量 |
| 近似最近邻（Approximate Nearest Neighbor，ANN） | “ANN 搜索” | 比精确搜索快得多地寻找近似最近点的算法（HNSW、LSH、IVF） |
| 分层可导航小世界（Hierarchical Navigable Small World，HNSW） | “向量数据库算法” | 用于快速近似最近邻搜索的多层图 |
| L1 正则化（L1 Regularization） | “Lasso” | 将权重的 L1 范数加到损失中，使权重趋于零（稀疏性） |
| L2 正则化（L2 Regularization） | “岭回归（Ridge）”或“权重衰减（Weight Decay）” | 将权重的 L2 范数平方加到损失中，使权重向零收缩，但不产生稀疏性 |
| 弹性网络（Elastic Net） | “L1 + L2” | 结合 L1 与 L2 正则化，对相关特征组的处理优于单独使用其中任何一种 |

## 延伸阅读(Lea más)

- [FAISS：高效相似性搜索库](https://github.com/facebookresearch/faiss):Meta de los 10 mil millones de años ANN 搜索库
- [瓦瑟斯坦生成对抗网络（Arjovsky 等，2017）](https://arxiv.org/abs/1701.07875):将推土机距离 introducción GAN de los artículos
- [局部敏感哈希（Locality-Sensitive Hashing，LSH；Indyk 与 Motwani，1998）](https://dl.acm.org/doi/10.1145/276698.276876):奠基性的 ANN 算法
- [高效估计词表示（Mikolov 等，2013）](https://arxiv.org/abs/1301.3781)La palabra 2Vec, y la similaridad de los otros cuerpos, se convirtieron en una opción predeterminada.
- [sklearn.neighbors 文档](https://scikit-learn.org/stable/modules/neighbors.html): guía práctica de los algoritmos de distancia y de proximidad
