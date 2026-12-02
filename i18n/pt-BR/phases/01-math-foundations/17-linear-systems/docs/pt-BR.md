# 线性方程组(Sistemas lineares)

> - Não .$Ax = b$É um dos mais antigos problemas da matemática, que ainda está em funcionamento na rede neural.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Utilize带部分选主元的高斯消元法(Gaussian Eliminação)$Ax = b$
- Utilize LU、QR 和 Cholesky 分解对矩阵进行因式分解,并解释各自的适用场景
- 推导最小二乘法 (Minimum Quadrados)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程)  正规方程 (正规方程)  正规方程 (正规方程)  正规方程和正方程 (正规回归和回归和回归)  正规回归和回归 (正规回归)  回归和回归和回归 回归 联系起来
- Utilizando condições (condição) Número de doença (condição)

## 问题背景 (O problema)

Cada treinamento de um modelo de regresso linear, está em um conjunto de quadros lineares de busca e solução.`y = Wx + b`, tudo é em um lado do cálculo do equácio linear.

- Não .$Ax = b$Não há onde ir.$A$É uma matriz de componentes de números conhecidos,$b$É conhecido o volume de saída constituída,$x$É a espera de um volume de volumes desconhecidos.$A$É uma data-matrix,$b$É o objetivo.$x$É o peso do volume. Todo o modelo pode ser concluído em:$x$,使 $Ax$尽可能接近 $b$- Não.

Esta aula irá abordar os principais métodos para resolver esta equação a partir de zero. Você vai entender por que alguns métodos são rápidos, outros são estáveis, por que alguns métodos só podem tratar um conjunto de equações de equações, outros podem tratar um conjunto de equações de equações de equações, e por que o número de equações determina se o resultado é significativo.

## 核心概念 (O conceito)

### Ax = b 的几何意义(O que Ax = b significa geométricamente)

线性方程组有对应的几何解释──每个方程定义一个超平面 (超平面)  (Hyperplane),解就是所有超平面相交的点或点集──) 线性方程组有对应的几何解释──

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

Podem surgir três situações:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

Usando o que significa, o único que significa$A$可逆;无解 significa "quadro de incompetência";无穷多解 significa "quadro de incompetência".$A$存在零空间 (零空间) ◊Most machine learning (Machine Learning,ML) problem belongs  没有精确解的情况,因为方程数 (数据点数) ◊多于未知数 (参数数数数) ◊这时就需要最小二乘法──

### 列视角与行视角(Foto de coluna vs foto de linha)

Pode ser entendido de dois ângulos.$Ax = b$- Não.

**行视角（Row Picture）。** $A$Cada linha define uma equação, cada equação se refere a uma super-planeja, o que é a posição em que elas se encontram em comum.

**列视角（Column Picture）。** $A$Cada linha é um átomo.$A$Como é que as diferentes linhas são combinadas?$b$- Não .

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

Se eu não fosse, eu não ia ser o meu pai.$b$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $A$(Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relationspace) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations) (Relations)) (Relations) (Relations) (Relations) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R)) (R) (R) (R) (R)) (R) (R) (R) (R))) (R) (R)) (R)) (R) (R)) (R) (R) (R) (R))) (R) (R) (R) (R) (R) (R))) (R) (R) (R)$b$O ponto mais recente é o mínimo de duas vezes.

### 高斯消元法 (eliminação gaussiana)

- Não é o que se passa?$Ax = b$转换为上三角方程组 $Ux = c$, re-por-o-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re

算法如下:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

exemplo:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

Há necessidade de$O(n^3)$Próximo cálculo:$1000 \times 1000$O quadrado de um quadrado, cerca de um bilhão de vezes de movimento.$A$Procura resolver vários esquemas, há uma maneira melhor

### 部分选主元的重要性(Pivorção parcial: por que é importante)

Quando não se escolhe o principal, o Gross Consumo pode falhar ou produzir resultados sem sentido.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

Em operações de pontos de derivação de precisão limitada, a versão do principal não selecionado pode perder um número válido.

### LU 分解(LU decomposição)

- Não .$A$- Não, não.$L$和上三角矩阵 $U$- Não .$A = LU$- Não.$L$Número multiplicado no processo de depósito de valores mobiliários$U$则是消元后的结果──

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

Porque é que se desmorona, e não apenas se consome?$L$和 $U$后, para qualquer novo $b$- Não .$Ax = b$Só preciso.$O(n^2)$- Não .

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$A despesa só precisa ser paga uma vez na desintegração, depois de cada pedido ser resolvido.$O(n^2)$Se for preciso, o mesmo.$A$Diferentes.$b$求解 1000 个方程组,LU 可将总工作量降低1000/3 倍──

采用部分选主元时, get $PA = LU$, entre os $P$É record行交换的置换矩阵 (Matriz de Permutação)

### QR 分解(QR decomposição)

QR 分解将 $A$分解为正交矩阵 (Matriz ortogonal)$Q$和上三角矩阵 $R$- Não .$A = QR$- Não.

Está bem.$Q^T Q = I$, as suas diferentes linhas são padrões de massa.$Q$- Não é o que se passa?

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

Questionar a solução do problema mínimo de duplicação Questionar a quantidade de QR em valores superiores a LU mais estabilizado.$Q$- Não .

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

Cada passo vai-se embora, tudo antes.$q$Para a dimensão da direcção, só deixe-se a nova direcção.

### Cholesky 分解(Cholesky decomposição)

- Não .$A$"Em nome de$A = A^T$) e (正定)  quando todos os valores de características são (正) , pode-se descompô-lo em $A = L L^T$, entre os $L$É a primeira vez que o meu pai me disse que eu era um homem.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

A velocidade de Cholesky é duas vezes a de LU, apenas precisa de metade do espaço de armazenamento. É apenas adequado para a chamada matrizes de linha reta, mas esse tipo de matrizes surgem frequentemente:

- 协方差矩阵是对称半正定矩阵,正则化后为正定矩阵.
- A matriz nuclear no processo de elevação é a matriz de elevação.
- 凸函数在最小值处的海森矩阵 (Hessian) é o nome de矩阵.
- $A^T A$始终对称半正定──

No processo de elevação, primeiro usamos Cholesky para resolver a matriz nuclear.$K$, Requerir solução$K \alpha = y$, obtém um valor médio previsto. Cholesky também pode dar um número de linhas de correlação necessárias:$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$- Não.

### 最小二乘:Ax = b 没有精确解时(Minimum quadrados: quando Ax = b não tem solução exata)

Se $A$Por$m \times n$且 $m > n$(Quadros de quadros são mais que números desconhecidos), este quadros é super determinado, não há uma solução precisa.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

O mínimo de satisfação da norma:

```math
A^T A x = A^T b
```

推导:展开 $\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$- Não.$x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$- Não.

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性回归 (equações normais = regressão linear)

 Relação entre os dois é precisa                                                                                                                                                                                                                                                           $X$Cada linha de um padrão, cada linha de um traço.$y$Cada elemento é um modelo.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

É o que é o regresso de forma fechada.`sklearn.linear_model.LinearRegression.fit()`O resultado da calculação é o resultado da descomposição de valores singulares (SVD).

给矩阵加上正则项 $\lambda I$, , já tenho a regressão de Ridge:

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

A regularização melhorou a condicionalidade da matriz, tornando a procura inversa mais fácil de alcançar uma maior precisão, enquanto a contração do peso para zero para evitar a sobre-adaptação.$\lambda > 0$时,矩阵 $X^T X + \lambda I$始终对称正定, portanto, podemos usar Cholesky 求解──

### Não é o que eu quero.

伪逆 $A^+$Para qualquer matriz, a matriz é proporcional à matriz de um determinado número de matrizes.$A$- Não .

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

Para cada valor diferente, re-se coloca o resultado, obtemos.$\Sigma^+$若 $A = U \Sigma V^T$, , ,$A^+ = V \Sigma^+ U^T$- Não.

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解── para diferentes equáboros:
- 唯一解:$A^+ b$- Dá-me a solução.
- Não .$A^+ b$Dá-me o mínimo de duas vezes.
- Não há problema .$A^+ b$- Dá-me .$\lVert x \rVert$A última solução.

NumPy `np.linalg.lstsq`和 `np.linalg.pinv`Em todo o interior, usamos SVD.

### 条件数(número de condição)

Condições quantificadas para medir a sensibilidade às pequenas variações de entrada$A$Os requisitos são:

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

Entre eles $\sigma_{\max}$和 $\sigma_{\min}$O maior e o menor valor estranho são separados.

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$Pode ser confiável, o resultado é certo.
- $\kappa \approx 10^k$O que é que é o problema ?$k$- É um bom momento.
- $\kappa \approx 10^{16}$(Para float64):解無意义,矩阵实际上已近似奇异──

Em aprendizado de máquina, os traços quase comuns geram doença.$\lambda I$)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_{\max} / \sigma_{\min}$ melhorar $(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$- Não.

### 代方法:共梯度法 (métodos iterativos: gradiente conjugado)

代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代法 代 代法 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代 代                                                             

共梯度法(Conjugate Gradient,CG) para busca de solução $A$Para a definição de tempo$Ax = b$Em termos de cálculo, ele passou por isso.$n$Depois, o que é que se passa?$A$Os valores de características se agrupam, geralmente recebendo mais rápido.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

As aplicações da CG incluem:
- Massel 优化 (Método de Newton-CG)
-                                                                                                                                                                                                                                                               
- Nuclear matrizes muito grandes, não podem ser desintegrados
- 其他代求解器的预条件处理(Precondicionamento)

 velocidade depende da quantidade de condições  melhor condição                                                                                                                                                                                                                                                        

### 总览:何时选择哪种方法 (O quadro completo: qual método quando)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### Compartilhar informações com o computador

Cada método desta aula está presente no aprendizado de máquina do ambiente de produção:

**线性回归（Linear Regression）。**闭式解通过求解正规方程 $X^T X w = X^T y$- Não, não. - Não, não.$n$较小时)、QR(关注数值稳定性时) 或 SVD(矩阵可能排亏时)

**岭回归。**Para o$X^T X$- Não .$\lambda I$◊ O processo de reformulação$(X^T X + \lambda I) w = X^T y$Sempre posso passar por Cholesky, porque agora.$\lambda > 0$时,$X^T X + \lambda I$Não é verdade.

**高斯过程。**计算预测                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $K \alpha = y$, entre os $K$Por um lado, a prática é a de$K$- Faça o Cholesky. - Faça o Cholesky.$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$- Não.

**神经网络初始化。**O sistema de inicialização é utilizado para criar uma matriz de peso de cada padrão de sistema de inicialização, evitando a contração de sinais na rede de nível profundo.

**预条件处理。**Otimizador de grande escala utiliza não totalmente Cholesky ou não totalmente LU como pré-condicionador do requisitador de gradiente.

**特征工程（Feature Engineering）。** $X^T X$O número de condições pode refletir a condição de que os caracteres sejam comuns.$\kappa$Muito bem, temos de eliminar os traços ou adicionar a normalização.

```figure
linear-system-conditioning
```

## 动手实现(Construir)

### 第 1 步:带部分选主元的高斯消元法(Passo 1: Eliminação gaussiana com pivoto parcial)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### 第 2 步: LU 分解(Passo 2: decomposição da LU)

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### 第 3 步:Cholesky 分解(Passo 3: Cholesky decomposição)

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### 第 4 步: através da normalidade de forma a obter o mínimo de 2乘解 (estépio 4: quadrados mínimos através de equações normais)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第 5 步: condição

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用(Use It)

Para combinar estes componentes, fazer regressão linear e regressão em dados reais:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(Enviá-lo)

本课产出:
- `code/linear_systems.py`, contendo desde zero a realização de alta-consumo-facto ∞ LU 分解、Cholesky 分解、最小二乘法和归归
- `code/linear_systems.ts`, a mesma versão do tipo de texto do mesmo tipo de texto.
- Exercícios de operação, verificação de equilíbrio e redução de peso

## 练习(Exercícios)

1. Utilize os métodos de cálculo que você realiza, os sistemas de cálculo e os sistemas de cálculo.`np.linalg.solve`,Pesquisa de solução`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]`                                                                                                                                                                                                                                                              

2. 生成一个50x5 的随机矩阵 X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`)、SVD( através `np.linalg.svd`) e `np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$O número de condições, e explicar como isso afeta a sua confiança em diferentes métodos.

3. 让两列几乎相同, construção de matrizes quase estranhas, por exemplo, 2 列 = 1 列 + 1e-10 * noise──计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) 时求解 $Ax = b$ Comparar solução com residuo, explicar por que a normalização é válida

4. 针对 um 100x100 de random em relação a um normal de matrizes realçar algoritmo de gradiência.  Estatística receita de capacidade de diferença 1e-8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $n$Próximo:

5. Em uma escala de 10 ̊50 ̊200 ̊500 em relação à matrizes de tensão, medir o que você realizou Cholesky  solutação  LU  solutação `np.linalg.solve`O tempo gasto em desenhos, verificando que a velocidade de Cholesky é de aproximadamente 2 vezes a LU.

### 提示(Pensas)

**练习 1。**调用 `gaussian_elimination(A, b)`, e depois调用`lu_decompose(A)`和 `lu_solve(P, L, U, b)`, re调用 `np.linalg.solve(A, b)`。 Uso `np.allclose(A @ x, b)`检查每个结果,并用 `np.allclose`Comparar três respostas:

**练习 2。**Utilização `least_squares_normal`求解正规方程,并使用三个 NumPy 函数完成其余方法──四个结果都应接近 `w_true` Comparar `condition_number(X.T @ X)`Com`condition_number(X)`O primeiro é o quadrado do segundo, portanto a maior precisão da perda do equácio normal.

**练习 3。**预期条件数会超过 $10^{9}$△分別使用 `np.linalg.solve`和 `ridge_regression(A, b, 0.01)`Buscar soluções, depois comparar as suas soluções.`np.linalg.norm(x)`Com o número de quedas, a diferença entre os dois pode ser pequena, mas as soluções de desordem geralmente aparecem em grandes quantidades.

**练习 4。**Utilização `B @ B.T + n * np.eye(n)`Construir um "corretor" para que cada característica seja "corretor".`conjugate_gradient`副本循环中加入计计器, verificando se o número final de diferença é inferior a 1e-8 且计数至多为100──

**练习 5。**Para três tipos de solventes, o mesmo uso`B @ B.T + n * np.eye(n)`矩阵,并用 `time.perf_counter`计时每次求解,取多次运算的最佳结果――Cholesky, que requer aproximadamente metade do volume de operações de cálculo, portanto, a maior proporção é cada vez mais evidente――

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(Ler mais)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)(Gilbert Strang): Lectura de funções de função e de função de função
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)(Trefethen & Bau): compreensão de valores numéricos estabilidade, condição e falha do algoritmo
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)(Golub & Van Loan): abrangendo todos os tipos de matrizes de algoritmos
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices):直观展示求解 $Ax = b$De que significa
