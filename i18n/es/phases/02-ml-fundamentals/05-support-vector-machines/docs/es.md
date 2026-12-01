# 支持向量机(Machines de apoyo de vectores)

> Entre las dos categorías encontrar la calle más ancha.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Utilizando la pérdida de la página, en forma original se realiza la escala baja, desde cero lograr el apoyo lineal de la máquina de la escala
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- Comparar el núcleo de la línea, multi-núcleo y RBF, explicar cómo evitar la manifiesta alta dimensión de la maquetación
- evaluación de la ponderación entre la amplitud de la distancia y la clase de errores controlados por los C 参数

## 问题(El problema)

¿Tienes dos tipos de puntos de datos, necesitas dibujar una línea recta (o superplano, hiperplano) para separarlos?

选择间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间隔 (margen) 间隔) 间隔 (margen) 间隔 (margen) 间) 间隔 (margen) 间隔 (margen) 间) 间隔 (margen) 间) 间隔 (margen) 间 (margen) 间) 间 (margen) 间 (margen) 间) 间 (margen) 间 (margen) 间) 间 (margen) 间 (pre) 间) 间 (pre) 间 (pre) 间) 间 (pre) 间 (pre) 间 (pre) 间) 间 (pre) 间 (pre) 间 (pre) 间 (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre) (pre)

Este intuitivo ha dado lugar a la máquina de velocidad de apoyo (Support Vector Machine, SVM), uno de los algoritmos más elegantes en el aprendizaje de máquinas en forma matemática. Antes de la aparición del aprendizaje profundo, el SVM fue el método de clasificación principal.

SVM y la etapa 1  direct相连:其优化是凸的 (?? ),间隔通过范数 (?? ),间隔 (?? ), 量 (?? ),核技巧 (?? ), Kernel Trick (?? ), utilizando puntos de积处理非线性边界,无需实际在高维空间中计算;;

## 概念(El concepto)

### La clasificación de margen máxima)

给定线性可分数据, etiquetado $y_i \in \lbrace -1, +1 \rbrace$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$◊ Esperamos encontrar las superplanas de las categorías$w^T x + b = 0$¿Qué es eso?

Por qué ?$x_i$Hasta la distancia de superplano:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

Para los puntos de la clase correcta, ¿hay?$y_i (w^T x_i + b) > 0$ La intermediación es igual a dos veces la distancia entre el punto más cercano a cualquier lado.

```mermaid
graph LR
    subgraph Margin["间隔（Margin）"]
        direction TB
        A["w^T x + b = +1"] ~~~ B["w^T x + b = 0"] ~~~ C["w^T x + b = -1"]
    end
    D["+ 类数据点"] --> A
    E["- 类数据点"] --> C
    B --- F["决策边界"]
```

优化问题为:

```math
\begin{aligned}
\text{maximize} \quad & \frac{2}{\lVert w \rVert} \quad \text{(the margin width)} \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

等价地, minimización $\lVert w \rVert^2$Más fácil de optimizar:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

Es un programa cuadrático convejo con un único punto de datos en el intervalo.$y_i (w^T x_i + b) = 1$Los puntos de apoyo son los vectores de apoyo. Sólo ellos deciden decidir los límites.

### 支持向量:关键的少数(Véctores de apoyo: los pocos críticos)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

La mayoría de los puntos de entrenamiento no son importantes, sólo el apoyo de los grupos de entrenamiento es importante.

支持向量数也给出泛化差的界面──相对于数据集大小,支持向量越少,泛化越好──

### 软间隔:用 C 参数处理噪声(Margen suave: manejo de ruido con el parámetro C)

Algunos puntos pueden estar en el lado del límite de error, o en el interior de un intervalo de tiempo.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i \xi_i \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 - \xi_i \\
& \xi_i \ge 0 \quad \text{for all } i
\end{aligned}
```

松变量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\xi_i$衡量点 $i$违反间隔约束的程度──$C$ controlar este peso:

| $C$ 值 | 行为 |
|---------|----------|
| 大 $C$ | 重罚违约。间隔窄，误分类少。过拟合 |
| 小 $C$ | 允许更多违约。间隔宽，误分类多。欠拟合 |

$C$Con la fuerza de normalización en contraposición.$C$= 弱正则化──小 $C$= 强正则化──

### 合页损失:SVM 的损失函数(perdida de cuello: la función de pérdida de SVM)

软间隔 SVM puede ser modificado para optimizar sin restricciones:

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

Entre ellos $\max(0, 1 - y_i f(x_i))$Cuando el punto se encuentra dentro de un espacio o está fuera de un espacio, se incrementa de forma lineal.

```
单个点的合页损失：

loss
  |
  | \
  |  \
  |   \
  |    \
  |     \_______________
  |
  +-----|-----|-------->  y * f(x)
       0     1

y*f(x) >= 1 时损失为零（分类正确，位于间隔之外）。
y*f(x) < 1 时施加线性惩罚。
```

Contrasción de la información sobre la información y la información sobre la información y la información sobre la información y la información.

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解 (Sparse Solution), sólo el apoyo a la cantidad de contribuciones es de 0−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−

### Us gradiente descendente entrenamiento de SVM lineal

Se puede realizar un descenso de la escala (gradiente descendente), entrenamiento de la línea SVM, no se necesita resolver el problema (quadrático programa, QP):

```math
\begin{aligned}
& L(w, b) = \frac{\lambda}{2} \lVert w \rVert^2 + \frac{1}{n} \sum_i \max(0, 1 - y_i (w^T x_i + b)) \\[6pt]
& \text{Gradient with respect to } w\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial w} = \lambda w - y_i x_i \\[6pt]
& \text{Gradient with respect to } b\text{:} \\
& \quad \text{If } y_i (w^T x_i + b) \ge 1\text{:} \quad \frac{\partial L}{\partial b} = 0 \\
& \quad \text{If } y_i (w^T x_i + b) < 1\text{:} \quad \frac{\partial L}{\partial b} = -y_i
\end{aligned}
```

Esto se llama forma original (primaria) ⋅ por ciclo de complejidad ⋅$O(n \cdot d)$, entre ellos $n$Es el número de ejemplos,$d$Es un método muy rápido para los grandes, raros y grandes datos.

### 对偶形式与核技巧 (la doble formulación y el truco del núcleo)

La situación de la situación en la región de la región de la región de la República Popular del Congo (RDC) se ha visto afectada por la crisis económica en la región de la República Popular del Congo (RDC).

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

Para los problemas de par sólo se trata de puntos entre los puntos de datos.$x_i \cdot x_j$△ es un elemento clave:把每个点积替换为核函数 (Función del núcleo)$K(x_i, x_j)$,SVM se puede aprender a los límites no lineales, sin necesidad de cambios de cálculo.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) se proyecta hasta el espacio infinito.

```mermaid
graph LR
    subgraph "Input Space (not separable)" ["输入空间（不可分）"]
        A["二维数据点<br>圆形边界"]
    end
    subgraph "Feature Space (separable)" ["特征空间（可分）"]
        B["更高维的数据点<br>线性边界"]
    end
    A -->|"核技巧<br>K(x,z) = phi(x).phi(z)"| B
```

 Tecnología nuclear no necesita entrar en el espacio de alto nivel, sólo puede calcular los puntos en este espacio.$D$维输入上 $d$El segundo es el núcleo, con características de espacio.$O(D^d)$维,而计算 $K(x, z)$Sólo necesito$O(D)$时间.

### Usado para regresar SVM (SVM para regresión, SVR)

支持向量回归(Support Vector Regression,SVR) alrededor de datos se adapte a una amplitud$\epsilon$Los puntos de la tubería son cero, los puntos externos son punidos por la línea.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,拟合越平滑;管道越窄,支持向量越多,拟合越紧──

### ¿Por qué se está aprendiendo profundamente y por qué todavía gana?

Desde finales de 1990 hasta principios de 2010, la SVM fue más grande en el aprendizaje profundo por las siguientes razones:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

La SVM sigue teniendo ventajas en las siguientes situaciones:
- Pequeños datos, de cientos a varios miles de muestras
- Datos de alto nivel, como el texto de las características del TF-IDF
- 需要数学保证,如间隔界(Líneas de margen)
- Debemos reducir el tiempo de entrenamiento.
- 间隔结构清楚的二分类
- 异常检测(Detección de anomalías), utiliza单类 SVM(Una clase de SVM)

```figure
svm-margin
```

## 动手实现(Construirlo)

### Se trata de un proceso de conversión de la estructura de la estructura de la estructura.

Primero: calcular la pérdida de un lote de páginas y su gradiente.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### Paso 2: a través de la escala baja para lograr la SVM lineal (Linear SVM via gradient descent)

La formación de los componentes de la formación no es necesaria.

```python
class LinearSVM:
    def __init__(self, lr=0.001, lambda_param=0.01, n_epochs=1000):
        self.lr = lr
        self.lambda_param = lambda_param
        self.n_epochs = n_epochs
        self.w = None
        self.b = 0.0

    def fit(self, X, y):
        n_features = len(X[0])
        self.w = [0.0] * n_features
        self.b = 0.0

        for epoch in range(self.n_epochs):
            for i in range(len(X)):
                margin = y[i] * (dot(self.w, X[i]) + self.b)
                if margin >= 1:
                    self.w = [wj - self.lr * self.lambda_param * wj
                              for wj in self.w]
                else:
                    self.w = [wj - self.lr * (self.lambda_param * wj - y[i] * X[i][j])
                              for j, wj in enumerate(self.w)]
                    self.b -= self.lr * (-y[i])

    def predict(self, X):
        return [1 if dot(self.w, x) + self.b >= 0 else -1 for x in X]
```

### 第 3 步: funciones del núcleo

实现线性核、多项式核和 RBF 核──

```python
def linear_kernel(x, z):
    return dot(x, z)

def polynomial_kernel(x, z, degree=3, c=1.0):
    return (dot(x, z) + c) ** degree

def rbf_kernel(x, z, gamma=0.5):
    diff = [xi - zi for xi, zi in zip(x, z)]
    return math.exp(-gamma * dot(diff, diff))
```

### Sección 4 步:间隔与支持向量识别 (identificación de márgenes y vectores de apoyo)

                                                                                                                                                                                                                                                              

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

incluye toda la demostración `code/svm.py`¿Qué es eso?

## 实际应用(Use It)

Utiliza el método de aprendizaje:

```python
from sklearn.svm import SVC, LinearSVC, SVR
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", SVC(kernel="rbf", C=1.0, gamma="scale")),
])
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.4f}")
print(f"Support vectors: {clf['svm'].n_support_}")
```

importante: entrenar SVM                                                                                                                                                                                                                                                           $\lVert w \rVert$, sin reducir las características se torcerán la estructura geográfica.

对于大数据集,使用 `LinearSVC`(original forma, por turno $O(n \cdot d)$, acerca de$n$Por la naturaleza), en lugar de`SVC`(en forma ocasional,$O(n^2)$¿ Qué ?$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(Ejercicios)

1. Se trata de un grupo de datos de forma a que el usuario pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de forma a que pueda obtener información sobre el sistema de datos de datos de forma a que pueda obtener información sobre el sistema de datos de datos de forma a que pueda obtener información sobre el sistema de datos de datos de datos de forma a que pueda obtener información sobre el sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

2. En el conjunto de datos de ruido$C$Desde 0,001 调 hasta 1000 ∙$C$值绘制决策边界,观察宽间隔 (缺拟合) hacia estrecho间隔 (过拟合) de la transformación.

3.  Creación de un conjunto de datos de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de

4. En el mismo conjunto de datos, en comparación con la pérdida de páginas y la pérdida lógica, el entrenamiento de SVM y el regreso lógico, muchos de los modelos estadísticos contribuyen a la frontera de la decisión, es decir, la comparación de los toros de apoyo y los puntos de propiedad.

5.  Implementar la RSI, adoptar epsilon 不敏感损失 (L) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                                              $y = \sin(x) + \text{noise}$, alrededor de la proyección de la epsilon 管道,并突出标记支持向量,即管道外的点──

## 关键术语(Términos clave)

| 术语 | 实际含义 |
|------|----------------------|
| 支持向量（Support Vectors） | 距决策边界最近的训练点，只有它们决定超平面 |
| 间隔（Margin） | 决策边界与最近支持向量之间的距离，SVM 将其最大化 |
| 合页损失（Hinge Loss） | $\max(0, 1 - y f(x))$。分类正确且在间隔外时为零，否则线性惩罚 |
| C 参数（C Parameter） | 权衡间隔宽度与分类错误。大 $C$ = 窄间隔，小 $C$ = 宽间隔 |
| 软间隔（Soft Margin） | 通过松弛变量允许违反间隔约束的 SVM 形式，用于不可分数据 |
| 核技巧（Kernel Trick） | 无须显式映射到高维特征空间，即可计算该空间中的点积 |
| 线性核（Linear Kernel） | $K(x, z) = x \cdot z$。等价于标准点积，用于线性可分数据 |
| RBF 核（RBF Kernel） | $K(x, z) = \exp(-\gamma \Vert x-z \Vert^2)$。映射到无限维，学习任意平滑边界 |
| 多项式核（Polynomial Kernel） | $K(x, z) = (x \cdot z + c)^d$。映射到由多项式组合构成的特征空间 |
| 对偶形式（Dual Formulation） | 将 SVM 问题改写为仅依赖数据点间点积的形式，使核方法成为可能 |
| 支持向量回归（Support Vector Regression，SVR） | 围绕数据拟合 epsilon 管道，内部点的损失为零 |
| 松弛变量（Slack Variables） | $\xi_i$：衡量某点违反间隔约束的程度。分类正确且位于间隔外时为零 |
| 最大间隔（Maximum Margin） | 选择使到每个类别最近点的距离最大的超平面的原则 |

## 延伸阅读(Lea más)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1):SVM y los libros básicos de la estadística
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): hacer que el entrenamiento de SVM pueda ser utilizado en la práctica
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html):contenido realizar detalles de la guía práctica
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/)La mayoría de los SVM  implementar detrás de C ++ 库
