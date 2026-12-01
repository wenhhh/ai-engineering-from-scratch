# 奇异值分解(Decomosición de valores singulares)

> La descomposición de valores extraños es una herramienta de ingeniería de los números lineales. Cada rectángulo puede hacer SVD, y todos los científicos de datos necesitan dominarlo.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 通過代(Iteration de potencia)实现奇异值分解(Singular Value Decomposition,SVD),解释 $U$¿Qué es esto?$\Sigma$Y $V^T$De la geometría
-  aplicación de corte SVD  imágenes de compresión, y medir la relación entre compresión y error de reconstrucción
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Se puede utilizar para el análisis de la lengua natural y el análisis de la lengua natural.

## 问题(El problema)

Usted tiene una 1000x2000 矩阵── puede ser el usuario电影评分、文档词项频率表, también puede ser el valor de la imagen de la imagen── usted necesita comprimir, deshacerse del ruido, encontrar la estructura oculta, o utilizarla para resolver el mínimo de dos veces sistema── rasgos de descomposición (Eigendecomposition) sólo es aplicable a la fila, y incluso a la fila, también debe tener un conjunto completo de características lineales sin relación con la masa de la estructura──

SVD  se aplica a la matriz arbitraria, forma arbitraria, cualquier orden, sin condiciones adicionales. Se dividirá la matriz en tres factores, revelando cómo la matriz actúa en la geometría en el espacio.

## 概念(El concepto)

### ¿Qué hace el SVD geométricamente?)

De cualquier forma, cada rectangular se ejecuta de forma siguiente tres operaciones: giro, aceleración, giro, SVD se descompone expresamente.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

给定任意矩阵 $A$,SVD lo dividirá en:
- $V^T$En el espacio de entrada$n$维) Volumen de giro
- $\Sigma$沿各轴缩放 (Rastajamiento o compresión)
- $U$El resultado se convertirá en espacio de salida.$m$维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

Así se entiende: si se entrega la matriz a la SVD, se le dice:$V^T$旋转, reutilización $\Sigma$拉伸成球, última vez $U$球奇异值就是球各轴的长度

### 完整分解(La descomposición completa)

对于形状为 $m \times n$de la matriz $A$¿Qué es esto ?

```math
\begin{aligned}
& A = U \cdot \Sigma \cdot V^T \\[6pt]
& \text{where:} \\
& \quad U \text{ is } m \times m, \text{ orthogonal } (U^T U = I) \\
& \quad \Sigma \text{ is } m \times n, \text{ diagonal (singular values on the diagonal)} \\
& \quad V \text{ is } n \times n, \text{ orthogonal } (V^T V = I) \\[6pt]
& \text{The singular values } \sigma_1 \ge \sigma_2 \ge \cdots \ge \sigma_r > 0 \\
& \text{where } r = \mathop{\mathrm{rank}}(A)
\end{aligned}
```

$U$Se llama el VECTOR SINGULAR izquierdo,$V$La línea se llama el VECTOR SINGULARRAL RIGHT,$\Sigma$Los elementos de la esquina se llaman valores singulares (Singular Value) ∼ valores singulares siempre negativos, normalmente en la siguiente secuencia ∼

### 左奇异向量、奇异值与右奇异向量 ((Véctores singulares izquierda, valores singulares, vectores singulares derecho)

Cada componente del SVD tiene un significado específico.

**右奇异向量（$V$ 的列）：**构成输入空间$\mathbb{R}^n$Los valores de las direcciones de entrada y salida de los datos de la matriz se pueden considerar como los valores de la matriz de la matriz de entrada y salida de la matriz de la matriz de salida.

**奇异值（$\Sigma$ 的对角线）：**它们 son factores de acrecentamiento. △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                             

**左奇异向量（$U$ 的列）：**构成输出空间$\mathbb{R}^m$La norma de equilibrio es la siguiente:

 Relaciones entre ellas:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

Esto te permite entender el efecto de cualquier matriz en cada uno de los tramos.

### 外积形式 (forma de producto externo)

SVD puede ser escrito en orden de 1 y de la matriz:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

Esta forma es la base de la aproximación de bajo rango. Cada uno de ellos aumenta una estructura: primero captura el modelo más importante, segundo captura el modelo más importante, en este tipo de sugerencias.

```math
\begin{aligned}
\text{Rank-1 approx:} \quad & A_1 = \sigma_1 u_1 v_1^T \\
& \text{(captures the dominant pattern)} \\[6pt]
\text{Rank-2 approx:} \quad & A_2 = \sigma_1 u_1 v_1^T + \sigma_2 u_2 v_2^T \\
& \text{(captures the two most important patterns)} \\[6pt]
\text{Rank-}k\text{ approx:} \quad & A_k = \text{sum of top } k \text{ terms} \\
& \text{(optimal by the Eckart-Young theorem)}
\end{aligned}
```

### Relación con la propia composición)

El SVD tiene un profundo vínculo con la característica de la descomposición.$A$De un valor y un valor extraños, directamente provenientes.$A^T A$Y $A A^T$El valor y la intensidad de las características.

```
A^T A = V * Sigma^T * U^T * U * Sigma * V^T
      = V * Sigma^T * Sigma * V^T
      = V * D * V^T

其中 D = Sigma^T * Sigma 是对角矩阵，对角元素为 sigma_i^2。

因此：
- 右奇异向量（V）是 A^T A 的特征向量
- 奇异值的平方（sigma_i^2）是 A^T A 的特征值

类似地：
A A^T = U * Sigma * V^T * V * Sigma^T * U^T
      = U * Sigma * Sigma^T * U^T

因此：
- 左奇异向量（U）是 A A^T 的特征向量
- A A^T 的特征值也是 sigma_i^2
```

Esta es una explicación de contacto.
1. Los valores extraños siempre son números no negativos. Son la raíz cuadrada del valor de la matriz de la característica de la matriz media.
2. Puede pasar.$A^T A$Las características de la descomposición de SVD, pero esto hace que las condiciones de número cuadrado, pérdida de valor numérico precisión.
3. Cuando$A$Para la definición de la posición media, la SVD y la característica son lo mismo.

### 截断 SVD:低秩近似(SVD truncado: aproximación de bajo rango)

Eckart-Young-Mirsky                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $k$个异值及应向量, es posible obtener $A$De lo mejor$\text{rank-}k$Aproximadamente se han establecido:

```math
\begin{aligned}
& A_k = U_k \cdot \Sigma_k \cdot V_k^T \\[6pt]
& \text{where:} \\
& \quad U_k \text{ is } m \times k \quad \text{(first } k \text{ columns of } U\text{)} \\
& \quad \Sigma_k \text{ is } k \times k \quad \text{(top-left } k \times k \text{ block of } \Sigma\text{)} \\
& \quad V_k \text{ is } n \times k \quad \text{(first } k \text{ columns of } V\text{)} \\[6pt]
& \text{Approximation error} = \sigma_{k+1} \quad \text{(in spectral norm)} \\
& \text{Approximation error} = \sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2} \quad \text{(in Frobenius norm)}
\end{aligned}
```

Esto no es sólo un poco equivocado, sino que puede ser el mejor resultado.$k$No hay otro.$\text{rank-}k$Es más cerca que el rectángulo.$A$¿Qué es eso?

| 分量 | 相对大小 | 秩 3 近似中保留？ |
|-----------|-------------------|------------------------|
| $\sigma_1$ | 最大 | 是 |
| $\sigma_2$ | 大 | 是 |
| $\sigma_3$ | 中等偏大 | 是 |
| $\sigma_4$ | 中等 | 否（误差） |
| $\sigma_5$ | 中等偏小 | 否（误差） |
| $\sigma_6$ | 小 | 否（误差） |
| $\sigma_7$ | 很小 | 否（误差） |
| $\sigma_8$ | 极小 | 否（误差） |

De acuerdo.$A_3$捕捉三个最大的奇异值──误差 = 剩余值($\sigma_4$¿ Qué ?$\sigma_8$)。

Si los valores de las cosas se debilitan, son más pequeños.$k$Se puede captar la mayor parte del contenido de la matriz. Si la decadencia se produce, la matriz no tiene una estructura baja.

### Utiliza SVD 压缩图像(Compresión de imagen con SVD)

灰度图像是像素强度矩阵──一张 800x600 图像包含480,000 数值──SVD 让你使用更少的数值接近它──

```
原始图像：800 x 600 = 480,000 个数值

秩为 k 的 SVD：
  U_k:      800 x k 个数值
  Sigma_k:  k 个数值
  V_k:      600 x k 个数值
  总计：    k * (800 + 600 + 1) = k * 1401 个数值

  k=10:   14,010 个数值（原始的 2.9%）
  k=50:   70,050 个数值（原始的 14.6%）
  k=100: 140,100 个数值（原始的 29.2%）

  k 越小，压缩效果越好，
  但视觉质量会下降。
```

关键在于: los extraños de las imágenes naturales suelen disminuir rápidamente. Las primeras extrañas capturan la estructura completa, la forma y el paso del tiempo, y las últimas capturan detalles y ruido.

### SVD utiliza en el sistema de recomendación)

Premio Netflix 让这种方法广为人知──你有一个用户电影评分矩阵, la mayoría de los artículos están ausentes──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

Pensar es: el nivel de la clasificación tiene una estructura baja. El gusto del usuario no es completamente independiente.

Para la matriz de evaluación de la composición posterior, se hará SVD, se desglosará en:
- $U$: potencial factor espacio
- $\Sigma$: la importancia de cada factor potencial
- $V^T$: potencial factor espacio

El usuario ha obtenido un índice de previo evaluación de películas, es decir, el índice de usuario de imágenes y imágenes de películas.

实践中会使用Simon Funk的增量SVD或交替最小二乘 (Alternating Minimum Squares,ALS)等能直接处理缺失数据的变体──但核心思想相同:通过SVD 分解潜在因子──

### En el caso de la PNL, el análisis semántico latente es el análisis semántico latente.

潜在语义分析(Latent Semantic Analysis,LSA), también llamada potencial语义索引(Latent Semantic Indexing,LSI),将 SVD 应用于词项文档矩阵。

```
             文档1  文档2  文档3  文档4
  "cat"      [  3      0      1      0  ]
  "dog"      [  2      0      0      1  ]
  "fish"     [  0      4      1      0  ]
  "pet"      [  1      1      1      1  ]
  "ocean"    [  0      3      0      0  ]

进行秩 k=2 的 SVD 后：

  每篇文档成为二维“概念空间”中的一个点。
  每个词项成为同一二维空间中的一个点。
  主题相似的文档聚在一起。
  含义相似的词项聚在一起。

  "cat" 与 "dog" 最终相邻（陆生宠物）。
  "fish" 与 "ocean" 最终相邻（水相关概念）。
  文档1 和文档3 若主题相似，就会聚在一起。
```

LSA es uno de los primeros métodos de éxito desde el texto original para capturar la similitud de palabras. Por lo tanto, es eficaz, ya que las palabras de la similitud suelen aparecer en documentos similares, por lo que se pueden considerar como la secuencia de este pensamiento.

### SVD para la reducción del ruido)

Con datos de señal de ruido concentrados en los valores más grandes, el ruido se distribuye en todos los valores extraños ∙

**纯净信号的奇异值：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 接近零 | 可忽略 |
| $\sigma_5$ | 接近零 | 可忽略 |

**含噪信号的奇异值（噪声影响所有分量）：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 小 | 噪声 |
| $\sigma_5$ | 小 | 噪声 |
| $\sigma_6$ | 小 | 噪声 |
| $\sigma_7$ | 小 | 噪声 |

```mermaid
graph TD
    A["所有奇异值"] --> B{"是否存在明显间隙？"}
    B -->|"间隙上方"| C["信号：保留这些（前 k 个）"]
    B -->|"间隙下方"| D["噪声：丢弃这些"]
    C --> E["用 A_k 重建，得到去噪版本"]
```

Este método se utiliza para el procesamiento de señales, medición científica y limpieza de datos. Si la matriz es perturbada por el ruido adicional, el corte de SVD es un método teórico de separación de señales y ruidos.

###                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

Moore-Penrose 伪逆 $A^+$La matriz de la búsqueda de inverso se expande a la matriz de la no-matriz y la matriz de la extraña.

```
如果 A = U * Sigma * V^T，则：

A+ = V * Sigma+ * U^T

其中 Sigma+ 通过以下步骤构造：
  1. 转置 Sigma（交换行列）
  2. 将每个非零对角元素 sigma_i 替换为 1/sigma_i
  3. 零保持为零

对于 A (m x n)：     A+ 为 (n x m)
对于 Sigma (m x n)： Sigma+ 为 (n x m)
```

伪逆可求解最小二乘 (Más cuadrados) 问题──如果$Ax = b$没有精确解(超定系统), entonces $x = A^+ b$¡Já el mínimo de dos veces!$\lVert Ax - b \rVert$)。

```
超定系统（方程数多于未知数）：

  [1  1]         [3]
  [2  1] x   =   [5]       不存在精确解。
  [3  1]         [6]

  x_ls = A+ b = V * Sigma+ * U^T * b

  得到使残差平方和最小的 x。
  结果与正规方程 (A^T A)^(-1) A^T b 相同，
  但数值上更稳定。
```

### Número de ventajas de estabilidad numérica

计算 $A^T A$Las características se desglosan en un cuadrado$A^T A$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_i^2$Esto hace que el número de condiciones (nombre de condiciones) cuadrado, aumentando el número de valores de error.

```
示例：
  A 的奇异值为 [1000, 1, 0.001]
  A 的条件数：1000 / 0.001 = 10^6

  A^T A 的特征值为 [10^6, 1, 10^{-6}]
  A^T A 的条件数：10^6 / 10^{-6} = 10^{12}

  直接计算 SVD：面对的条件数为 10^6
  通过 A^T A 计算：面对的条件数为 10^{12}
                    （额外损失 6 位精度）
```

现代 SVD 算法(Golub-Kahan 双对角化) directamente$A$, desde no construido$A^T A$◊ Por lo tanto, debe ser siempre una elección prioritaria`np.linalg.svd(A)`, en lugar de`np.linalg.eig(A.T @ A)`¿Qué es eso?

###                                                                                                                                                                                                                                                               

PCA es el SVD para el centrado de datos. Esto no es una comparación, sino que es el mismo cálculo.

```
给定已中心化（减去均值）的数据矩阵 X (n_samples x n_features)：

协方差矩阵：C = (1/(n-1)) * X^T X

PCA 寻找 C 的特征向量。但：

  X = U * Sigma * V^T    （X 的 SVD）

  X^T X = V * Sigma^2 * V^T

  C = (1/(n-1)) * V * Sigma^2 * V^T

因此主成分恰好就是右奇异向量 V。
每个主成分的解释方差为 sigma_i^2 / (n-1)。

sklearn 使用 SVD 实现 PCA，而不是特征分解。
这样更快，数值上也更稳定。
```

Esto significa que la 10a clase de reducción de conocimiento, la base son SVD.

```figure
svd-rank-reconstruction
```

## 动手实现(Construirlo)

### 第 1 步:用代从零实现 SVD(Pase 1: SVD desde cero utilizando la iteración de potencia)

Pensar es: en$A^T A$(o $A A^T$) para obtener el mayor valor extraño y su velocidad. Luego, de la matriz, elimina esa cantidad, y vuelve a buscar el siguiente valor extraño.

```python
import numpy as np

def power_iteration(M, num_iters=100):
    n = M.shape[1]
    v = np.random.randn(n)
    v = v / np.linalg.norm(v)

    for _ in range(num_iters):
        Mv = M @ v
        v = Mv / np.linalg.norm(Mv)

    eigenvalue = v @ M @ v
    return eigenvalue, v

def svd_from_scratch(A, k=None):
    m, n = A.shape
    if k is None:
        k = min(m, n)

    sigmas = []
    us = []
    vs = []

    A_residual = A.copy().astype(float)

    for _ in range(k):
        AtA = A_residual.T @ A_residual
        eigenvalue, v = power_iteration(AtA, num_iters=200)

        if eigenvalue < 1e-10:
            break

        sigma = np.sqrt(eigenvalue)
        u = A_residual @ v / sigma

        sigmas.append(sigma)
        us.append(u)
        vs.append(v)

        A_residual = A_residual - sigma * np.outer(u, v)

    U = np.column_stack(us) if us else np.empty((m, 0))
    S = np.array(sigmas)
    V = np.column_stack(vs) if vs else np.empty((n, 0))

    return U, S, V
```

### 第 2 步:测试并与 NumPy比较(Pase 2: Prueba y comparación con NumPy)

```python
np.random.seed(42)
A = np.random.randn(5, 4)

U_ours, S_ours, V_ours = svd_from_scratch(A)
U_np, S_np, Vt_np = np.linalg.svd(A, full_matrices=False)

print("Our singular values:", np.round(S_ours, 4))
print("NumPy singular values:", np.round(S_np, 4))

A_reconstructed = U_ours @ np.diag(S_ours) @ V_ours.T
print(f"Reconstruction error: {np.linalg.norm(A - A_reconstructed):.8f}")
```

### Paso 3: Demo de compresión de imagen)

```python
def compress_image_svd(image_matrix, k):
    U, S, Vt = np.linalg.svd(image_matrix, full_matrices=False)
    compressed = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]
    return compressed

image = np.random.seed(42)
rows, cols = 200, 300
image = np.random.randn(rows, cols)

for k in [1, 5, 10, 20, 50]:
    compressed = compress_image_svd(image, k)
    error = np.linalg.norm(image - compressed) / np.linalg.norm(image)
    original_size = rows * cols
    compressed_size = k * (rows + cols + 1)
    ratio = compressed_size / original_size
    print(f"k={k:>3d}  error={error:.4f}  storage={ratio:.1%}")
```

### 第 4 步:去噪音(Etap 4: Reducción del ruido)

```python
np.random.seed(42)
clean = np.outer(np.sin(np.linspace(0, 4*np.pi, 100)),
                 np.cos(np.linspace(0, 2*np.pi, 80)))
noise = 0.3 * np.random.randn(100, 80)
noisy = clean + noise

U, S, Vt = np.linalg.svd(noisy, full_matrices=False)
denoised = U[:, :5] @ np.diag(S[:5]) @ Vt[:5, :]

print(f"Noisy error:    {np.linalg.norm(noisy - clean):.4f}")
print(f"Denoised error: {np.linalg.norm(denoised - clean):.4f}")
print(f"Improvement:    {(1 - np.linalg.norm(denoised - clean) / np.linalg.norm(noisy - clean)):.1%}")
```

### 第 5 步:伪逆(Paseo 5: Pseudoinverso)

```python
A = np.array([[1, 1], [2, 1], [3, 1]], dtype=float)
b = np.array([3, 5, 6], dtype=float)

U, S, Vt = np.linalg.svd(A, full_matrices=False)
S_inv = np.diag(1.0 / S)
A_pinv = Vt.T @ S_inv @ U.T

x_svd = A_pinv @ b
x_lstsq = np.linalg.lstsq(A, b, rcond=None)[0]
x_pinv = np.linalg.pinv(A) @ b

print(f"SVD pseudoinverse solution:  {x_svd}")
print(f"np.linalg.lstsq solution:   {x_lstsq}")
print(f"np.linalg.pinv solution:    {x_pinv}")
```

## 实际应用(Use It)

完整可运行演示 se encuentra en `code/svd.py` Cumplirlo, ver cómo se aplica la SVD en la compresión de imágenes  Sistema de recomendación  análisis de potenciales significados y de deshúes 

```bash
python svd.py
```

`code/svd.jl`中的 Julia 版本使用 Julia 原生 `svd()`函数和 `LinearAlgebra`包演示相同概念──

```bash
julia svd.jl
```

## 交付成果(Envío)

本课交付:
- `outputs/skill-svd.md`-  ayudar a juzgar las habilidades de SVD en proyectos reales y cómo aplicarlas

## 练习(Ejercicios)

1. No se utiliza, desde el zero realizar el SVD completo.$A^T A$Hacerse rasgos, obtener.$V$Con un valor diferente, volver a calcular$U = A V \Sigma^{-1}$△与代版本及 NumPy比较数值精度──

2. Cargar imagen de verdadera grisitud (grasa) ⋅ por separado en la clasificación 1⁄5,10⁄2,25⁄5,50⁄100 ⋅ compresión ⋅ por cada clasificación calculada en comparación con el error relativo, encontrar la imagen en la visión para alcanzar una calidad aceptable en la clasificación ⋅

3. 构建一个微型推系统――创建一个部分条目已知的 10x8 用户电影评分矩阵,使用行平均值填补缺失条目――计算 SVD,重建排 3 近似――使用重建矩阵预测缺失评分,并验证预测是否合理――

4. 创建有3合成主题的100x50 文档词项矩阵, cada tema tiene 5 相关词项──加入噪声后应用 SVD,验证前3 奇异值远大于其余值──将文档投影到三维潜在空间,检查同一主题的文档是否聚在一起──

5. 生成一个纯净低排矩阵 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音 (排 3,大小 50x40),加入不同强度的高斯噪音)$\sigma$= 0,1, 0,5, 1,0, 2.0) ⋅ para cada nivel de ruido,$k$De 1 a 40, medir los errores de reconstrucción en relación a la matriz pura, encontrar el mejor corte en la matriz.$k$随着噪音级变化的曲线──

### 提示(Intigo)

**练习 1。**计算 $A^T A$, usar `np.linalg.eigh` Buscar su valor de características y su valor de características,并按降序排序──奇异值就是特征值的平方根;检查 $U \Sigma V^T$Sí, si puede reconstruirse.$A$,并与 `svd_from_scratch`Y `np.linalg.svd`Por el contrario, el problema es que el sistema de control de las emisiones de gases no es el mismo.

**练习 2。**Para cada uno de ellos .`truncated_svd`, usar `reconstruct`Cuenta con imágenes,并用 `compression_ratio(m, n, k)`計算存儲大小── Con el aumento de los números, los errores relativos deben disminuir, el primero ya no tiene un bloqueo evidente de los números.

**练习 3。**标记缺失单元格, utilizar el valor promedio de la línea, y luego utilizar `truncated_svd`Y `reconstruct`重建秩 3 近似── Seguir el resultado de la evaluación: estadística supera el rango de evaluación de la cantidad de predicciones,并印出已知单元格中最大变量──秩 3 近似不保证这两性质,因此, si se necesita una evaluación efectiva, se debe cortar el valor de la predicción hasta el rango legal──

**练习 4。**Para cada tema se distribuyen un grupo de 5 palabras, y se le asigna un alto número en el archivo de ese tema, luego se suma el pequeño ruido.

**练习 5。**Construir una matriz pura en 50x3 y 3x40 y multiplicar cada una.$\sigma$加入噪声──对每个 $k$,将秩 $k$Resultados de construcción en comparación con la matriz pura; bajo ruido en el mejor momento$k$应接近3,高噪时则应更小──

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 奇异值分解（SVD） | “分解任意矩阵” | 将 $A$ 分解为 $U \Sigma V^T$，其中 $U$、$V$ 正交，$\Sigma$ 为非负对角矩阵。适用于任意形状的矩阵。 |
| 奇异值（Singular Value） | “这个分量有多重要” | $\Sigma$ 的第 $i$ 个对角元素，衡量矩阵沿第 i 个主方向拉伸多少。始终非负，按降序排列。 |
| 左奇异向量（Left Singular Vector） | “输出方向” | $U$ 的一列，即第 $i$ 个右奇异向量按 $\sigma_i$ 缩放后映射到的输出方向。 |
| 右奇异向量（Right Singular Vector） | “输入方向” | $V$ 的一列，即矩阵按 $\sigma_i$ 缩放后映射到第 $i$ 个左奇异向量的输入方向。 |
| 截断 SVD（Truncated SVD） | “低秩近似” | 只保留前 $k$ 个奇异值及向量，产生可以证明的原矩阵最佳 $\text{rank-}k$ 近似（Eckart-Young 定理）。 |
| 秩（Rank） | “真实维度” | 非零奇异值的数量，表示矩阵实际使用多少个独立方向。 |
| 伪逆（Pseudoinverse） | “广义逆” | $V \Sigma^+ U^T$。将非零奇异值取倒数，零保持不变。求解非方阵或奇异矩阵的最小二乘问题。 |
| 条件数（Condition Number） | “对误差有多敏感” | $\sigma_{\max} / \sigma_{\min}$。条件数大意味着微小输入变化会导致大幅输出变化，SVD 直接揭示这一点。 |
| 潜在因子（Latent Factor） | “隐藏变量” | SVD 发现的低秩空间中的一个维度。在推荐中可能对应类型偏好，在 NLP 中可能对应主题。 |
| 弗罗贝尼乌斯范数（Frobenius Norm） | “矩阵整体大小” | 所有元素平方和的平方根，也等于奇异值平方和的平方根，用于衡量近似误差。 |
| Eckart-Young 定理（Eckart-Young Theorem） | “SVD 给出最佳压缩” | 对任意目标秩 $k$，截断 SVD 在所有可能的 $\text{rank-}k$ 矩阵中使近似误差最小。 |
| 幂迭代（Power Iteration） | “寻找最大特征向量” | 反复将随机向量乘以矩阵并归一化，收敛到最大特征值对应的特征向量，是许多 SVD 算法的基础。 |

## 延伸阅读(Lea más)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解 SVD  y su aplicación
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- ¿Cómo es la situación de la SVD?
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- American Mathematical Association proporcionado un fácil de entender
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)- Simon Funk  Sobre el SVD  Recomendamos algoritmos original
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- SVD inicialmente aplicado en la PNL
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- Comprender el algoritmo de SVD y su carácter numérico
