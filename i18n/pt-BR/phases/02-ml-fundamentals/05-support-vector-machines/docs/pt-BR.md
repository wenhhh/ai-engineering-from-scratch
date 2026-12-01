# 支持向量机(Machines de Vector de Suporte)

> Entre as duas categorias, encontrar a rua mais larga.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1（第 08 课优化、第 14 课范数与距离、第 18 课凸优化）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Utilizando a perda de página, em forma original, a descer de gradiente, a partir do zero realizar o apoio linear do volume
- 解释最大间隔原则,并从训练好的模型中识别支持向量
- Comparar núcleo de linha, núcleo multi-ponte com núcleo RBF, explicar como técnicas nucleares evitarem um visível alto nível de mapeamento
-  avaliar o balanço entre a largura de intervalo e a classificação de erros controlados pelos C 参数

## 问题(O problema)

Você tem dois tipos de pontos de dados, precisa desenhar uma linha reta (ou superplano, hiperplano) para separá-los.

选择间隔 (margem) maior da linha.间隔 é a distância entre a fronteira de decisão e os pontos de dados mais próximos de ambos os lados.

Esta intuição deu origem ao suporte a um vector de máquina (SVM), um dos algoritmos mais elegantes da forma de matemática de aprendizagem de máquina.

SVM e estágio 1  direct相连: seu optimização é de凸的 (第 18 课),间隔通过范数 (间隔通过范数) (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) 量 (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (Norm) (N) (N) (N) (N) (N) (N) (N

## 概念(O conceito)

### O máximo de margem classificador)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $y_i \in \lbrace -1, +1 \rbrace$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$◊ Nós queremos encontrar uma superplano de classes separadas $w^T x + b = 0$- Não.

É um bom momento .$x_i$Até a distância superplano é:

```math
\text{distance} = \frac{\lvert w^T x_i + b \rvert}{\lVert w \rVert}
```

Para o ponto certo, há.$y_i (w^T x_i + b) > 0$ A largura de intermédio é igual a duas vezes a distância do ponto mais próximo de qualquer lado.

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

É o que é o preço?$\lVert w \rVert^2$Mais fácil de optimizar:

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 \\
\text{subject to} \quad & y_i (w^T x_i + b) \ge 1 \quad \text{for all } i
\end{aligned}
```

É o Programa Quadrático Convexo, com única solução integral.$y_i (w^T x_i + b) = 1$Os pontos de suporte são os vetores de suporte. Só eles decidem a decisão sobre a fronteira.

### 支持向量:关键的少数(Vetores de apoio: os poucos críticos)

```mermaid
graph TD
    subgraph Classification["分类（Classification）"]
        SV1["支持向量（+ 类）<br>y(w'x+b) = 1"] --- DB["决策边界<br>w'x+b = 0"]
        DB --- SV2["支持向量（- 类）<br>y(w'x+b) = 1"]
    end
    O1["其他 + 类点<br>（不影响边界）"] -.-> SV1
    O2["其他 - 类点<br>（不影响边界）"] -.-> SV2
```

A maioria dos pontos de treinamento não é importante, apenas o suporte é importante.

支持向量数也给出泛化差的界面── em relação ao conjunto de dados de tamanho,支持向量越少,泛化越好──

### 软间隔:用 C 参数处理噪声(Margem suave: manipulação de ruído com o parâmetro C)

Alguns pontos podem estar localizados no lado errado da fronteira, ou em um espaço dentro de um espaço.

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

$C$Com a intensidade de normalização em contra-comparatividade.$C$= 弱正则化──小 $C$= 强正则化──

### 合页损失:SVM 的损失函数(Hinge loss: a função de perda do SVM)

软间隔 SVM pode ser modificado para não-constrangimento

```math
\text{minimize} \quad \frac{1}{2} \lVert w \rVert^2 + C \sum_i \max(0, 1 - y_i (w^T x_i + b))
```

Entre eles $\max(0, 1 - y_i f(x_i))$É quando o ponto está dentro ou fora do espaço, ele é zero; quando o ponto está dentro ou fora do espaço, ele é um crescimento linear.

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

Comparar com:

```math
\begin{aligned}
\text{Hinge:} \quad & \max(0, 1 - y f(x)) && \text{Hard cutoff at margin} \\
\text{Logistic:} \quad & \log(1 + \exp(-y f(x))) && \text{Smooth, never exactly zero}
\end{aligned}
```

合页损失产生稀疏解(Sparse Solution), apenas contribuição de apoio em quantidade não-zero;;

### Us gradiente do curso de treinamento de SVM (trainagem de um SVM linear com descida de gradiente)

O programa quadrático, QP:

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

Esta é chamada de forma original (primária) ⋅ por ciclo de complexidade$O(n \cdot d)$, entre os $n$É um número de modelos,$d$É um método muito rápido para grandes, raros e grandes dados.

### À偶形式与核技巧 (a dupla formulação e o truque do núcleo)

O problema da SVM 拉格朗日对偶 (Lagrangian Dual,见阶段 1 第 18 课 KKT 条件) é:

```math
\begin{aligned}
\text{maximize} \quad & \sum_i \alpha_i - \frac{1}{2} \sum_{i,j} \alpha_i \alpha_j y_i y_j (x_i \cdot x_j) \\
\text{subject to} \quad & 0 \le \alpha_i \le C \\
& \sum_i \alpha_i y_i = 0
\end{aligned}
```

Para os problemas de par, apenas se trata de pontos entre pontos de dados.$x_i \cdot x_j$△ é o que é importante:把每个点积替换为核函数 (Fúnção do núcleo)$K(x_i, x_j)$,SVM é capaz de aprender as fronteiras não lineares, sem necessidade de mudanças de cálculo.

```math
\begin{aligned}
\text{Linear kernel:} \quad & K(x, z) = x \cdot z \\
\text{Polynomial kernel:} \quad & K(x, z) = (x \cdot z + c)^d \\
\text{RBF (Gaussian):} \quad & K(x, z) = \exp(-\gamma \lVert x - z \rVert^2)
\end{aligned}
```

径向基函数核 (RBF) irá mapear dados até o infinito espaço.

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

O tecnculo nuclear não precisa entrar em um espaço elevado, é capaz de calcular os pontos no espaço.$D$维输入上 $d$O núcleo é um núcleo de vários elementos, com características de espaço.$O(D^d)$维,而计算 $K(x, z)$Só preciso.$O(D)$- É o tempo.

### Usado para regresso SVM ((SVM para regressão,SVR)

支持向量回归(Support Vector Regression,SVR) em torno de dados$\epsilon$O ponto de perda no interior do tubo é zero, o ponto externo é punido por um punho linear.

```math
\begin{aligned}
\text{minimize} \quad & \frac{1}{2} \lVert w \rVert^2 + C \sum_i (\xi_i + \xi_i^*) \\
\text{subject to} \quad & y_i - (w^T x_i + b) \le \epsilon + \xi_i \\
& (w^T x_i + b) - y_i \le \epsilon + \xi_i^* \\
& \xi_i, \xi_i^* \ge 0
\end{aligned}
```

$\epsilon$参数控制管道宽度──管道越宽,支持向量越少,拟合越平滑;管道越窄,支持向量越多,拟合越紧──

### O SVM 为何被深度学习超越,以及何时仍占优 (por que os SVM perderam para o aprendizado profundo e quando ainda ganham)

De finais de 1990 até início de 2010, a SVM dominou o aprendizado em profundidade por:

| 因素 | SVM | 深度学习（Deep Learning） |
|--------|------|---------------|
| 特征工程 | 需要 | 学习特征 |
| 可扩展性 | 核方法为 $O(n^2)$ 到 $O(n^3)$ | SGD 每轮为 $O(n)$ |
| 图像/文本/音频 | 需要手工特征 | 从原始数据学习 |
| 大数据集（>100k） | 慢 | 扩展性好 |
| GPU 加速 | 收益有限 | 大幅提速 |

A SVM continua a desempenhar vantagens nas seguintes situações:
- Pequenas coleções de dados, de algumas centenas a milhares de amostras
- Alto nível de dados raros, como o texto de características do TF-IDF
- 需要数学保证,如间隔界(Margin Bounds)
- 必須尽可能短縮訓練時間, 線性 SVM 快速
- 间隔结构清楚的二分类
- 异常检测(Detecção de anomalia), utiliza单类 SVM(Uma classe SVM)

```figure
svm-margin
```

## 动手实现(Construir)

### 第 1 步:合页损失与梯度 (perda de penhasco e gradiente)

Primeiro: calcular a perda de um lote de páginas e sua gradiência.

```python
def hinge_loss(X, y, w, b):
    n = len(X)
    total_loss = 0.0
    for i in range(n):
        margin = y[i] * (dot(w, X[i]) + b)
        total_loss += max(0.0, 1.0 - margin)
    return total_loss / n
```

### 第 2 步: através da gradiência descendente para realizar a SVM linear

O máximo de redução de perda de composto para treinamento, não é necessário QP 求解器──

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

### 第 3 步: funções nucleares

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

### 第 4 步:间隔与支持向量识别 (identificação de margens e vetores de apoio)

                                                                                                                                                                                                                                                              

```python
def find_support_vectors(X, y, w, b, tol=1e-3):
    support_vectors = []
    for i in range(len(X)):
        margin = y[i] * (dot(w, X[i]) + b)
        if abs(margin - 1.0) < tol:
            support_vectors.append(i)
    return support_vectors
```

incluindo toda a demonstração `code/svm.py`- Não.

## 实际应用(Use It)

Utilize scikit-learn:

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

importante: treinar SVM                                                                                                                                                                                                                                                           $\lVert w \rVert$, caracteres não reduzidos distorcem a estrutura geométrica.

对于大数据集,使用 `LinearSVC`(original forma, cada rodada $O(n \cdot d)$, Sobre$n$Por isso, não é necessário que o`SVC`(de forma ocasional,$O(n^2)$Até$O(n^3){}$):

```python
from sklearn.svm import LinearSVC

clf = Pipeline([
    ("scaler", StandardScaler()),
    ("svm", LinearSVC(C=1.0, max_iter=10000)),
])
```

## 练习(Exercícios)

1. O seu LinearSVM não é capaz de identificar o seu suporte de torque, o suporte de verificação é o seu ponto mais próximo da fronteira de decisão.

2. Em conteúdo de dados$C$Do 0,001 调 até 1000 ∙$C$值绘制决策边界,观察宽间隔 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变 (α) 转变) 转变 (α) 转变 (α) 转变) 转变 (α) 转变 (α) 转变) 转变 (α) 转变) 转变 (α) 转变) 转变 (α) 转变 (α) 转变) 转变 (α) 转变) 转变 (α) 转变) 转变 (α) 转变) 

3.  criar uma classe de fronteira para um conjunto de dados redondo e não linear, demonstrando o fracasso do SVM linear.

4. Em comparação com a perda de página e a perda lógica no mesmo conjunto de dados, o treinamento de SVM e regresso lógico, muitos dos modelos estatísticos contribuem para a fronteira de decisão, ou seja, o apoio à relação entre os veículos e os pontos de propriedade.

5.  Implementar o RSE, adotar epsilon 不敏感损失 (Loss) $y = \sin(x) + \text{noise}$, em torno de um pre-projecto de epsilon 管道,并突出标记支持向量,即管道外的点──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Vapnik：统计学习理论的本质（The Nature of Statistical Learning Theory，1995）](https://link.springer.com/book/10.1007/978-1-4757-3264-1)O SVM e os estudos de base
- [Cortes 与 Vapnik：支持向量网络（Support-vector networks，1995）](https://link.springer.com/article/10.1007/BF00994018):SVM 的原始论文
- [Platt：序列最小优化（Sequential Minimal Optimization，1998）](https://www.microsoft.com/en-us/research/publication/sequential-minimal-optimization-a-fast-algorithm-for-training-support-vector-machines/): fazer o treinamento de SVM utiliza-se em prática do algoritmo de SMO
- [scikit-learn SVM 文档（documentation）](https://scikit-learn.org/stable/modules/svm.html): contendo direção prática para realizar detalhes
- [LIBSVM：支持向量机库（A Library for Support Vector Machines）](https://www.csie.ntu.edu.tw/~cjlin/libsvm/)A maioria dos SVM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
