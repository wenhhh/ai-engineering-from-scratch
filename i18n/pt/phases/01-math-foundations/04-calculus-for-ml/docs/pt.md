# 面向机器学习的微积分(Calculo para aprendizado de máquina)

> 导数指出下坡方向,神经网络便能根据此学习.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 计算常见机器学习函数的数值导数(Derivada numérica)$x^2$、Sigmoide 和交叉
- Desde zero realizando gradiente de descida), minimizar uma dimensão
- 推导线性归归模型的梯度, através do manual atualizar o modelo de treinamento de peso
- 解释海森矩阵(matriz hessiana) 、泰勒级数近似(Taylor série aproximação) e sua relação com o método de optimização

## 问题(O problema)

Uma rede neuronal pode ter milhões de pesos, cada pesos é como um giro de regulação. Você precisa julgar em que direção cada giro deve virar para que o modelo tenha menos erro.

 Sem mínimos, treinamento da rede neuronal  só pode tentar mudar e esperar bons resultados

## 核心概念 (O conceito)

### 什么是导数(O que é um derivado?)

导数(Derivada) Messa taxa de variação― para função $y = f(x)$,导数 $f'(x)$- Não .$x$- Não.$y$- Vai mudar?

Do ponto de vista geológico, o número de direção é a inclinação da curva em algum ponto da linha (a linha tangente).

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时, inclinar 率为 4...$x$Mova-te para a direita.$y$Aproximadamente aumentar 4 vezes o volume de mudanças.$x=0$时斜率 0, 时位于 o fundo da curva de forma de bolha.

 формально определение:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

Em código, não calcula diretamente o limite, mas usa muito pequeno.$h$, é o número de valores.

### 偏导数: cada vez só alterar uma variação

Funções reais geralmente têm várias entradas, perdas da rede neuronal dependem de milhares de pesos.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

Cada número de direção responde: só mudar este peso, como a perda vai mudar?

### 梯度: todos os偏导数组成的向量 (a gradiente: vetor de todas as derivadas parciais)

梯度(Gradiente) vai todos os parâmetros direcionados ser composto por um$f(x, y, z)$,梯度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升最快的方向──要最小化函数,就朝相反方向走──

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

A função forma um bowl-shaped curva, igual a linha é um conjunto de círculos, o valor mínimo está em (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

É o que se vê na imagem de um gradiente de descenso:

### 与优化的联系 (a conexão com a otimização)

训练神经网络就是一个优化 (otimizar) 问题──损失函数 (perder função)$L(w_1, w_2, \ldots, w_n)$O objetivo é minimizá-lo.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

Taxa de aprendizagem (taxa de aprendizagem) control progresso longo.

**损失地形（Loss landscape）的一维切片：**

Com o peso$w$ alteração, perda de função $L(w)$Formam-se curvas de cima e de baixo.

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

梯度下降沿斜率下坡,可能停在局部最小值. Todavia, em muitos milhões de pesos de construção de alto espaço, isso geralmente não é o principal problema do trabalho real.

### Número de valores e números de análise

Há duas formas de calcular os números.

解析求导:手动应用微积分规则──例如 $f(x) = x^2$O número de condução é$f'(x) = 2x$, Resultado preciso, calcular rápido.

Número de valores de busca: Utilize definição de número de aproximação.$h$, calcular $f(x+h)$和 $f(x-h)$, requerir diferença de valor.

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

O número de valores-chave é mais lento, mas é aplicável a qualquer função; o número de dados-chave é mais rápido, mas precisa de uma fórmula.

### 手算简单函数的导数(Derivados à mão para funções simples)

A seguir, o número de leituras ocorre repetidamente no aprendizado de máquina:

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

Para o$f(x) = x^2$- Não .

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

Para o$f(w) = wx + b$,令 $x=3$- Não.$b=1$- Não .

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### 链式法则 (A regra da cadeia)

函数复合时,链式法则 (Regular da cadeia)

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

A rede de 神经 é uma série de funções:输入 -> 线性层 -> 激活函数 -> 线性层 -> 激活函数 -> 损失──反向传播(Backpropagation) é a lei de aplicação de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

### 海森矩阵 (A Matriz Hessiana)

A gradiência diz-te a inclinância, a linha do oceano diz-te a inclinância.

海森矩阵由二阶偏导数组成──对函数 $f(x_1, x_2, \ldots, x_n)$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于二元函数 $f(x, y)$- Não .

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$, é uma função de forma.

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

Em relação à função de forma de bolha$f(x, y) = x^2 + y^2$- Não .

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

牛顿法 (Newton's method) Utiliza o oceano em sua matriz de seleção de gradientes de baixa para melhor.

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

O Newton recebeu mais rápido, porque a linha do oceano se encolheu para a escala: os passos da direção são menores, os passos da direção plana são maiores.

代价在于: para con-$N$个参数 Neural Network, H seasão矩阵大小为 $N \times N$ Um modelo de 100 milhões de parâmetros requer uma matriz que contenha 1 bilhão de elementos, por isso é necessário usar métodos aproximados 

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

Na prática, Adam é um mecanismo de otimização padrão de aprendizado profundo.

### 泰勒级数近似(Aproximação da série Taylor)

Função de fluxo arbitrário pode ser localmente usado em vários tipos de aproximação:

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

Quanto mais pontos, quase sempre melhor, mas só se aplica a pontos.$x$- Não.

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**Utilização $f(x + h) \approx f(x) + f'(x) h$时, em fazer linear aproximação.$h = -\text{lr} \cdot f'(x)$- Não.

- **二阶泰勒近似对应牛顿法。**Utilização $f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$, pode obter um segundo modelo... minimizar esse modelo obter.$h = -f'(x)/f''(x)$, é o passo de Newton.

- **损失函数设计。**均方差 (MSE) 和交叉 (Cross-entropy)                                                                                                                                                                                                                                                      

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

O principal conhecimento é: todas as optimizações baseadas em gradientes, na prática, estão em função de perda aproximada local, voltando para o valor mínimo aproximado.

### 机器学习中的积分(Integrados em ML)

导数给出变化率,积分(Integral) 则计算累积量,也就是曲线下面积──

机器学习中很少手算积分,但相关概念随处可见:

**概率（Probability）。**Para a densidade de probabilidade$p(x)$O que é que se passa?

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率 densidade curva em $a$Com$b$间面积, é a probabilidade de variação de queda na área.

**期望值（Expected value）。**按概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

A perda de expectativas na distribuição de dados é um积分―― o treino é minimizado pela sua experiência aproximada―.

**KL 散度（KL divergence）。**∆ Medir as diferenças de duas distribuições:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

Usó para transformar-se em um sistema de codificação (VAE) 、 conhecimento (Knowledge Distillation) ̇

**归一化常数（Normalization constants）。**贝叶斯推断中:

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
A divisão é a divisão de todos os valores dos parâmetros possíveis. É difícil de encontrar uma solução direta, por isso é usado métodos similares como a MCMC e a inferência variável.

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (Rei da cadeia multivariável em um gráfico de computação)

O princípio da cadeia não se aplica apenas a funções de quantidade de dados ligadas.

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

Contrastão de direita para esquerda:

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

Cada arco deve ser multiplicado por um diâmetro local (Derivado Local) . A gradiência de qualquer parâmetro é a multiplicação de todos os diâmetros locais no caminho do parâmetro, desde a perda até a passagem.

O núcleo completo da propagada é: along calculation diagram (grafo de computação) de saída a entrada, sistematicamente aplicada a corrente de regras.

### A matriz jacobiana.

函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数 函数

Para o$f: \mathbb{R}^n \to \mathbb{R}^m$- Não, não.$J$de forma$m \times n$- Não .

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

Você não precisa calcular a matriz de rede neural, Python irá processá-la. Mas saber a sua existência, ajuda a entender a forma na transmissão inversa.$\mathbb{R}^n$映射到 $\mathbb{R}^m$- Não, não.$m \times n$, gradiente através da transmissão para o retorno da matriz.

### Por que isso é importante para a rede neural?

Cada peso da rede neuronal é dado por uma escala, indicando como ajustar o peso para reduzir a perda.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

Cada pesada atualização:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

Antes de divulgar o cálculo de previsão e perda, depois de divulgar o cálculo de perda de cada peso em cada gradiente, depois de deixar o poder voltar para baixo em um pequeno passo.

```figure
derivative-tangent
```

## 动手实现(Construir)

### 步骤 1: desde zero realizar números de valor

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

Número de valores e de resolução de um número de pontos em diferentes posições.

### 步骤 2:偏导数与梯度 (Derivados e gradientes parciais)

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### 步骤 3: Usada gradiente abaixo procura f ((x) = x^2 de menor valor ((gradiente descida)

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

De$x=5$Começa, cada passo vai ser mais próximo do valor mínimo.$x=0$- Não.

### 步骤 4:二维函数的梯度下降(descência gradiente em uma função 2D)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### 步骤 5:对比数值导数与解析导数 (Comparação de derivados numéricos e analíticos)

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6: Usando o método de cálculo de valores (Hessian numerically computing)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

O conjunto de funções de forma de oceano tem um valor de características 2 e -2, símbolo diferente, confirme que o ponto é de 2 e 2, que o valor de características da função de forma de bolha é de 2, que é correto, confirme que o ponto é de valor mínimo.

### 步骤 7: aplicação real Taylor近似(A aproximação de Taylor em ação)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$ perto,$\sin(x) \approx x$É uma forma de se aproximar.$h$- É muito bom.$h$O que explica por que a redução de gradientes é adequada a uma taxa de aprendizagem menor: cada passo é supostamente linear, quase que preciso.

### 步骤 8:将这些知识用于神经网络 (Por que isso importa para uma rede neural)

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

Cada ciclo de treinamento baseado em gradientes segue este processo: previsão, perda de cálculo, gradiente de cálculo, atualização de peso.

## 实际应用(Use It)

Usar NumPy  realizar a mesma operação, código mais simples, velocidade também mais rápida:

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

Já conseguiste um descendo de gradiente desde o zero. O PyTorch calcula automaticamente o gradiente, mas o ciclo de atualização é o mesmo.

## 练习(Exercícios)

1. 通过两次调用 `numerical_derivative` realização `numerical_second_derivative(f, x)`, verificação $x^3$Em$x=2$O número de dois estágios é de 12
2. Us gradiente abaixo buscar$f(x, y) = (x - 3)^2 + (y + 1)^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(0, 0)$開始,結果应收到 $(3, -1)$- Não.
3. Por gradiente descendo ciclo adição de volume: mantenha uma velocidade de gradiente acumulado histórico.$f(x) = x^4 - 3x^2$, em comparação com a velocidade de recepção de tempo sem movimento.

### 提示(Pensas)

**练习 1。**Definir um regresso`numerical_derivative(f, x)`de função auxiliar, e então novamente transmitir a função auxiliar`numerical_derivative` Se houver ruído, duas vezes são usadas grandes medidas, como:`h=1e-4`); em $x=2$O valor da posição deve ser próximo de 12

**练习 2。**- Escrever a escala.$(2(x - 3), 2(y + 1))$Ou usar `numerical_gradient`,并从 $(0, 0)$Começou a ser usado`gradient_descent_nd` Imprimir uma vez a cada 10 passos a posição do ponto;$(3, -1)$Movimento e perda devem diminuir para quase zero.

**练习 3。**维护一个速度变量 `v`, por`v = momentum * v - lr * grad`更新, então vai `v`- Não .`x`上── Estatística cada método faz a gradiência aproximar-se de 0 dos passos necessários; o valor mínimo está localizado $x = \pm\sqrt{1.5} \approx \pm 1.225$- Não.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(Ler mais)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus)Estabelecer: Direção, Número e Direção de Chain
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/)A escala como é que se passa através das redes neurológicas
