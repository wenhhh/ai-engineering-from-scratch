# 凸优化(Optimização convexa)

> O problema da contagem é um só fundo, mas as redes neuronais têm milhões.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Utilize definição、二阶导数及海森矩阵判定根据检验函数是否为凸函数
- Realizar a lei de Newton, e comparar sua segunda taxa de receção com a taxa de descenso
- Utilize Laglang日乘子 求解约束优化问题,并解释 KKT 条件
- Explicar por que a perda de rede neural não é significativa e por que a SGD ainda pode encontrar uma melhor solução

## 问题背景 (O problema)

No capítulo 8, a primeira parte da aula apresenta a redução da gradiência (Gradent Descent) 动量 (Momentum) e Adam. Estes optimizadores podem se mover em qualquer curva, mas não são garantidos.

Mas muitos problemas do Machine Learning (ML) são de ponta, como por exemplo, linear regresso, logical regresso, support向量机, Support Vector Machine, SVM, minimal absolute contração e seleção de algoritmos, LASSO, e regresso. Para esses problemas, existem ferramentas mais fortes: com métodos de otimização matemáticos garantidos.

Compreender que a camada tem três aspectos. Primeiro, ele diz-lhe o problema como é fácil, segundo ele, ele fornece ferramentas mais rápidas para o problema da camada.

## 核心概念 (O conceito)

### 凸集(convex conjuntos)

Se juntar$S$No meio de qualquer dois pontos entre os dois, o intervalo também está completamente localizado.$S$- Não, não.$S$Por que não?

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

форма化检验: para $S$中任意点 $x, y$和 arbitrária $t \in [0, 1]$,点 $tx + (1-t)y$Também pertence$S$- Não.

凸集 exemplo:
- Linea, plano, toda a linha.$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- 半空间(Memóvel de espaço):$\lbrace x : a^T x \le b \rbrace$
- 任意多凸集的交交交

Não-conclusão exemplo:
- 甜甜圈形 (o círculo de aço)
- 两个不相交交的并集
- Qualquer conjunto de armadilhas ou buracos

### 凸函数(Funções convexas)

若函数 $f$Definição do domínio é um conjunto de pontos, e para definição do domínio qualquer dois pontos.$x, y$和 arbitrária $t \in [0, 1]$, satisfazer:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义: qualquer linha de dois pontos entre as funções está situada acima da imagem, ou em conjunto com a imagem.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$(抛物线)
- $f(x) = \lvert x \rvert$(valor absoluto)
- $f(x) = e^x$(Funtura de índice)
- $f(x) = \max(0, x)$(modificação de unidades lineares, ReLU, embora seja dividido por um segmento linear)
- $f(x) = -\log(x)$- Não .$x > 0$(负对数)
- 任意线性函数 $f(x) = a^T x + b$(既凸又)

### 凸性检验 (teste de convexidade)

Abaixo damos três tipos de exames práticos, desde os mais simples até os mais rigorosos:

**检验 1：二阶导数检验（一维）。**Se para tudo$x$- Não .$f''(x) \ge 0$, , ,$f$Porquê?

- $f(x) = x^2$- Não .$f''(x) = 2 \ge 0$- Não.
- $f(x) = x^3$- Não .$f''(x) = 6x$, em $x < 0$时为负,非凸──
- $f(x) = e^x$- Não .$f''(x) = e^x > 0$- Não.

**检验 2：海森矩阵检验（多变量）。**Se para tudo$x$,海森矩阵(Matriz Hessiana)$H(x)$É meio certo.$f$Por exemplo, a linha de direção é a linha de direção de direção.

**检验 3：定义检验。**直接检查不等式 $f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$                                                                                                                                                                                                                                                              

### 凸性为何重要 (por que a convexidade é importante)

凸优化的核心定理:

**对于凸函数，每个局部最小值都是全局最小值。**

Isso significa que a redução de gradiente não ficará empenhada em um valor mínimo local ruim. É possível que cada valor mínimo alcançado tenha o mesmo valor de perda. Para a função de curvatura de menor valor existente, a redução de gradiente de um passo adequado garante a obtenção do valor máximo.

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

Por isso, eu tenho:
- Não precisa de reiniciar
- Não precisa de uma modulação de taxa de aprendizagem complexa
- Pode provar receptividade, velocidade depende da natureza da função
- 解是唯一, excluindo a zona plana

### 机器学习中的凸与非凸(Convex vs não-convex em ML)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

Utilizando o modelo linear de perda de camada é de camada. Uma vez que se inscreve a camada oculta de atividade não linear, a camada é destruída.

### 海森矩阵 (A Matriz Hessiana)

Função$f: \mathbb{R}^n \to \mathbb{R}$É um grande problema.$H$É composto por dois grupos de orientação.$n \times n$- Não.

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

Para o$f(x, y) = x^2 + 3xy + y^2$- Não .

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

O que é o "prefeito" do Rio de Janeiro?
- Características de valor total para correcto: função em cada direção são para cima, para cima, para cima
- Características: valor total negativo: em cada direção todo para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo, para baixo ou para baixo.
- 符号混合:点(Saddle Point), certas direções para cima, outras direções para baixo
- Características: Valor em zero:

Para satisfazer a constrangência, a linha do mar deve estar em um estado semi-regular.$\ge 0$), não apenas em algum ponto de criação.

### 牛顿法(Método de Newton)

梯度下降使用一阶信息,即梯度; Newton法 (Newton's Method) utiliza segunda etapa informação,即海森矩阵── é em ponto presente, se encontra em segundo aproximação, saltando diretamente para o ponto mínimo da função secundária──

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

O Newton usa a rotatividade de aprendizagem de um conjunto de rotas de tensão, de acordo com a curvatura local, ajustando automaticamente o seu tempo e direção.

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- Em segundo recebimento próximo ao mínimo, cada passo de erro é transformado em quadrado.
- Não precisa de um ritmo de aprendizagem
- A medida não muda, qualquer que seja o problema de parametrização são adequados

缺点:
- 計算海森矩阵需要 $O(n^2)$Inserção, procura contra custo$O(n^3)$
- Para possuir um milhão de poderes de rede neuronal, isso significa$10^{12}$个元素与                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $10^{18}$Próximo
- Não é prático para o aprendizado de profundidade

### 约束优化(Optimização limitada)

Não há restrições.$x$Minimizar$f(x)$- Não.
约束优化: Minimizar no pressuposto de satisfazer o seu$f(x)$- Não.

 Problemas reais têm limitações.  Você quer minimizar custos, mas orçamento limitado;  Você quer minimizar erros, mas a complexidade do modelo tem limites.

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (multiplicadores de largura)

拉格朗日乘子法 (Lagrange Multiplicators) vai ter problemas de restrição transformado em problemas de restrição não.

问题: em $g(x) = 0$O que é que é isso?$f(x)$- Não.

解法: Introdução à nova variação,即拉格朗日乘子 $\lambda$,Problema de soltura:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

Em um lugar,$L$É um nível de 0:

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉: em um valor mínimo de um conjunto,$f$A escala deve estar ligada à$g$Se não for, podemos mover-nos ao longo do limite, reduzindo ainda mais.$f$- Não.

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

exemplo: em$x + y = 1$É um problema.$f(x,y) = x^2 + y^2$- Não.

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

Direct Line$x + y = 1$A distância do ponto de origem é o ponto mais próximo.$(0.5, 0.5)$- Não.

### KKT 条件(Condições KKT)

卡鲁什库恩塔克条件(Karush-Kuhn-Tucker Conditions,KKT) vai se prolongar em dias de viagem

问题: em $g_i(x) \le 0$- Não.$i = 1, \ldots, m$O que é que é isso?$f(x)$- Não.

KKT 条件(最优性的必要条件):

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(Complementary Slackness): 要么约束处于激活状态($g_i = 0$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$\lambda = 0$- Não.

KKT 条件是SVM's核心──支持向量就是约束被激活$\lambda > 0$O que é o problema?$\lambda = 0$, não afetam as fronteiras de decisão.

### 将正则化视为约束优化 (Regularizar como otimização limitada)

L1 e L2 não são pequenas técnicas arbitrárias, elas são uma forma de mudança de forma de problema de otimização de restrições.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

约束 $\lVert w \rVert^2 \le t$定義一球,二维为圆,三维为球体──解位于损失等高线第一次接触该球的位置──

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

约束 $\lVert w \rVert_1 \le t$定義一形,即二维中旋后的正方形── definição de uma forma, isto é, forma de um quadrado em segundo plano.

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

Isso explica por que L1  produz um modelo raro, ou seja, seleção de características, enquanto L2 apenas reduz o peso.

### (Dualidade)

Cada problema de limite de otimização (primário) tem um problema de resposta (dual) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de pontos) (quantidade de ponto) (quantidade de ponto) (quantidade de ponto) (quantidade de ponto) (quantidade de ponto) (quantidade de ponto)).

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

Importância para o sexo:
- Para problemas ocasionais, às vezes, é mais fácil de resolver do que o original.
- SVM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- Para o problema de par, dar o limite inferior do valor ideal original, ajuda a verificar a qualidade da solução.

具体到 SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### A profundidade de aprendizagem porquê em condições não-convexitas ainda é válida

A função de perda de uma rede nervosa é altamente não-confusa. De acordo com vários padrões de medição clássicos, otimizá-las e deve-se falhar.

**大多数局部最小值已经足够好。**Em alto espaço, os pontos de limite (ascendentes) são a maioria pontos, e não o mínimo local. O menor número de pontos de limite é o mínimo local, e sua perda é geralmente próxima ao mínimo local.

**真正的障碍是鞍点，而不是局部最小值。**Em que está?$n$Em funções de 个参数, 点 simultaneamente tem curvatura positiva e curvatura negativa.$n$个特征值全部为正 (%) 局部最小值) 概率大约是 $2^{-n}$Quase todos os pontos clínicos são pontos, o ruído do SGD ajuda a escapar deles.

**过参数化使地形更平滑。**参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,损曲面更平滑,连通性更好. 参数多于训练样本网络,更宽网络具有更少的不良局部最小值.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**O aumento de ruído pode impedir a optimização de permanecer no mínimo de ponta. O mínimo de ponta é fácil de adaptar, o mínimo de ponta ajuda a generalizar.

### 实践中的二阶方法 (Métodos de segunda ordem na prática)

A prática de Newton não é adequada para modelos grandes, mas vários métodos similares podem tornar a informação de segunda fase disponível.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**Usado recentemente $m$Segundo gradiente diferença aproximada do inverso da linha do mar.$O(n^2)$降为 $O(mn)$ Adaptado para um tamanho de parametros não superior a cerca de 10.000, usado para o aprendizado em máquinas clássicas, como logística regressiva, condições com o campo de acaso condicional, CRF), em vez de aprendizado em profundidade.

**自然梯度（Natural Gradient）：**Utilize Feischer Information Matrix, opção de cálculo de números de probabilidades (Fisher Information Matrix, opção de cálculo de probabilidades) para substituir o padrão de cálculo de probabilidade, em função da distribuição geométrica.

**无海森矩阵优化（Hessian-free Optimization）：**Utilize                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $Hx = g$,始终不显式构造 $H$                                                                                                                                                                                                                                                              $O(n)$タイム内計算──

**对角近似（Diagonal Approximations）：**A segunda fase de Adão é a aproximação de um ângulo de uma linha de direção ao oceano. Ada Hessian  adiante através de Hutchinson  estimador usando elementos reais de direção ao oceano.

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(Construir)

### 第 1 步:凸性检查器(Passo 1: verificador de convexidade)

编写函数,通过采样点并检查凸性定义,对凸性进行经验检查──

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### 第 2 步:二维牛顿法(Passo 2: Método de Newton para 2D)

Utilizando a matriz de Newton, a velocidade de recepção é reduzida em relação à velocidade de declínio.

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### 第 3 步:拉格朗日乘子求解器(Passo 3: Solvente do multiplicador de lagranha)

Para a redução da taxa de utilização da função de largura, procura solução do problema de otimização do conjunto.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### 第 4 步: Comparar o primeiro e o segundo métodos (Etapho 4: Comparar o primeiro e o segundo)

Em função secundária, a taxa de descenso e a lei de Newton, a taxa de receção de dados, são

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

A lei de Newton será recebida em 1 passo, pois é precisa para a segunda função. A redução da gradiência requer centenas de passos, pois o valor das características da matriz de Haisen diferem 5 vezes, formando um estreito vale.

## 实际应用(Use It)

选择机器学习模型和求解器时, pode ser aplicada diretamente à análise gráfica.

对于凸问题(逻辑回归、SVM、LASSO):
- Utilize especializado de busca, como liblinear, CVXPY, adoptação método = 'L-BFGS-B' de scipy.optimize.minimize
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 2o Caso de método prático e rápido

对于非凸问题 (→ " não-conhecido "):
- Use a primeira fase método, como SGD、Adam
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Utilizando a parâmetrosidade, ruído e a regulação da taxa de aprendizagem como forma de normalização
- Não perca tempo procurando o mínimo local, o mínimo local é o suficiente.

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

Para o SVM, para a forma ocasional, você pode usar técnicas nucleares:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(Exercícios)

1. **凸性示例集。**Utilize checkchercher test:$f(x) = x^4$- Não.$f(x) = \sin(x)$- Não.$f(x,y) = x^2 + y^2$- Não.$f(x,y) = xy$- Não.$f(x) = \max(x, 0)$ Explique cada resultado porquê razoável

2. **牛顿法与梯度下降竞速。**Desde o início$(10, 10)$- Não, não.$f(x,y) = 50x^2 + y^2$Como é que o aumento da taxa de descenso ocorre quando a taxa de descenso aumenta?

3. **拉格朗日乘子的几何意义。**Em$x + 2y = 4$O que é que é isso?$f(x,y) = (x-3)^2 + (y-3)^2$ Inspecção de informações$f$                                                                                                                                                                                                                                                              $g$A escala é igual, para verificar os resultados.

4. **正则化约束。**实现 L1 约束优化:在 $\lvert x \rvert + \lvert y \rvert \le 1$Baixa-o ao mínimo .$(x-3)^2 + (y-2)^2$ demonstrar a solução de um sitã igual a zero, isto é, a rareza que traz um conjunto.

5. **海森矩阵特征值分析。**计算 Rosenbrock 函数在 (1,1) 和 (-1,1) 处的海森矩阵,并计算两处的特征值――特征值揭示了最小值附近和远离最小值时曲率的区别?

### 提示(Pensas)

**练习 1。**Em funcionamento`check_convexity`Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo Previo$f''(x)$O símbolo, de forma tridimensional, é o valor das características da matriz do oceano.$f(x,y) = xy$, o valor de características da matriz de Haisen é de 1 e -1, portanto, o examinador deve relatar que não é uma função de contagem.

**练习 2。**Utilização $f$O nível e a linha do mar`optimize_gd`和 `newtons_method` Newton's law para a função secundária apenas precisa de um passo para a solução.$50x^2$ existência, a taxa de aprendizagem deve ser menor que $2/100$, portanto $y$方向移动缓慢──改用 $100x^2$Repetido novamente:

**练习 3。**取 $g(x,y) = x + 2y - 4$调用 `lagrange_solve`在解处检查 $x + 2y = 4$,并检查 $\nabla f = (2(x-3), 2(y-3))$Sim ou não ?$\nabla g = (1, 2)$De multiplicidade.

**练习 4。**无约束最小值 (3, 2) 位于形外, portanto, a resposta está sobre suas fronteiras.$\lvert x \rvert + \lvert y \rvert \le 1$◊ Verificar se os resultados estão em conformidade com o seu significado.`demo_regularization_geometry`Comparado.

**练习 5。**Em cada ponto de rodagem`rosenbrock_hessian`, e transmitirá os resultados .`hessian_eigenvalues_2d` Em (1, 1) dois valores de características são muito grandes e correctos, indicando que o vale é estreito numa direcção e plano numa outra.

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(Ler mais)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/)O texto é publicado em inglês.
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838)O que é o "conjunto" entre a teoria da "conjunto" e a prática do "aprendizagem profunda"
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)Explicação: Não-campa de Neuro-Network
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5)O estudo foi realizado em uma área de investigação e investigação.
