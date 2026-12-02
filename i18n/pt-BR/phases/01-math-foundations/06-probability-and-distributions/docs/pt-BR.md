# 概率与分布 (probabilidade e distribuição)

> 概率 é a IA expressar incerteza em linguagem usada.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- A partir do zero de realização da distribuição de quantidade, da distribuição de classes, da distribuição de densidade, da distribuição média e da distribuição normal, da probabilidade da massa da função, da probabilidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da densidade da função, da probabilidade da função de densidade da função, da probabilidade da densidade da função, da probabilidade da função de densidade da função, da probabilidade da probabilidade da função de densidade da função, da probabilidade da probabilidade da
- 計算期望值與方差,并用中心极限理 (Central Limit Theorem, CLT) explicar por que a distribuição é tão comum
- Utilize numeric value stabilization techniques( subtrair o máximo logit) Construação softmax 和 log-softmax  função
- Desde o logístico valor (logits) calcular交叉损失 (cross-entropy loss),并将其与负对数似然 (Negative Log-probabilidade)

## 问题(O problema)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `[0.03, 0.91, 0.06]`◊ linguagem modelo de 50 000 个候选词中选择下一个词――扩散模型通过学得分布中采样来生成图像――这些都是概率在发挥作用――

Cada previsão feita pelo modelo é uma distribuição de probabilidade. Cada função de perda está a uma distância muito distante de medir a distribuição de probabilidade e a distribuição real.

## 概念(O conceito)

### Eventos, Espaços de Amostra e Probabilidade)

样本空间(Espaço de amostra)$S$É um conjunto de todos os resultados possíveis. Eventos (evento) é um subconjunto do espaço.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

O sistema geral de probabilidade é definido por três artigos:
1. Para qualquer evento$A$- Não .$P(A) \ge 0$
2. $P(S) = 1$(Sempre há algum resultado acontecer)
3. - Não .$A$和 $B$Não pode acontecer ao mesmo tempo.$P(A \text{ or } B) = P(A) + P(B)$

O resto do conteúdo (Beijes teorí­as, expectativas, distribuições) é baseado nessas três regras.

### 条件概率与独立性 (probabilidade condicional e independência)

$P(A \mid B)$É em$B$ já acontecendo $A$Probabilidade de ocorrência:

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

Se saber se um evento aconteceu, não pode fornecer informações sobre outro evento, então os dois eventos são independentes um do outro:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

Não deixe de jogar em casa.

### 概率质量函数与概率密度函数(Funções de massa de probabilidade vs funções de densidade de probabilidade)

离散随机变量使用概率质量函数 (PMF) ⋅ cada resultado tem uma probabilidade específica que pode ser lido diretamente ⋅

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ densidade de um único ponto não é probabilidade ⋅

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

Esta diferença é importante no aprendizado de máquina.

### 常见分布(Distribuições comuns)

**伯努利分布（Bernoulli）：**Uma experiência, dois resultados.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**Uma experiência,$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**Todos os resultados são possíveis.

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) e o que é diferente$\sigma^2$) Parâmetros:

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**固定区间内罕见事件发生次数── para uso 事件发生率

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 (Válculo esperado e variação)

期望值 (VALU esperado) = média de aumento de cada resultado.

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (Variância) Medir dados em torno do grau de separação do valor médio.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

Em aprendizado de máquina, o valor esperado é representado como uma função de perda (ou perda média na distribuição de dados).

### 联合分布与边缘分布 (distribuições conjuntas e marginais)

联合分布(Distribuição conjunta)$P(X, Y)$Descreva duas variações de tempo.

联合 PMF示例($X$= 天气,$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (distribuição marginal) através de uma variação de procura e de sua eliminação:

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

A soma de cada linha e cada linha é a distribuição marginal.

### Não há nenhuma distribuição normal em todas as partes.

Centro-o-limitado: Vários valores médios de variáveis independentes da mesma distribuição, em centralização e em$\sqrt{n}$ Após a concessão, desde que a diferença de quadrado da distribuição original seja limitada, independentemente da forma que se desenvolva, a concessão se aproxima da distribuição normal

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

Isso explica porquê:
- ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆
- Inicialização de peso de redes neuronais usando distribuição normal
- 随机梯度下降(Stochastic Gradient Descent,SGD) de um nível de ruído quase se submetem a uma distribuição normal (((
- Em uma determinada média e diferença de quadros, a distribuição normal é a distribuição máxima.

### 对数概率 (Log Probabilidades)

A probabilidade inicial traz um problema numérico.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

Para a probabilidade numérica resolveu este problema: multiplicar se torna incrementar.

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

规则:
- $\log(a \cdot b) = \log(a) + \log(b)$
- Para a probabilidade de$\le 0$(Porque $0 < P \le 1$)
- Número de valores negativos, probabilidade de ocorrência
- 交叉损失是正确类别概率的负对数

### 作为概率分布的软max(Softmax como uma Distribuição de Probabilidade)

O sistema de dados de dados da rede de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

Softmax 技巧: reduzir o máximo de logite antes de obter o índice, para evitar a sobreposição.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

Log-softmax irá combinar softmax com log 合并, para obter estabilidade numérica.

### 采样(Muitas de amostras)

采样指从分布中抽取随机值──在机器学习中:
- 随机失活(Dropout) 随机选择 随机选择 随机失活 (随机失活) 随机选择 随机选择 随机失活 (随机失活) 随机选择 随机选择 随机失活)
- Número de dados aumentados
- 语言模型从预测分布中采样下一个词元(Token)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

De qualquer distribuição, a partir de um modelo de transformação inversa, a amostragem de amostragem é utilizada para a transformação inversa, a amostragem de amostragem é utilizada para a transformação de amostragem.

```figure
gaussian-pdf
```

## 动手实现(Construir)

### 第 1 步:概率基础(Passo 1: Basics de probabilidade)

```python
import math
import random

def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def combinations(n, k):
    return factorial(n) // (factorial(k) * factorial(n - k))

def conditional_probability(p_a_and_b, p_b):
    return p_a_and_b / p_b

p_king_given_face = conditional_probability(4/52, 12/52)
print(f"P(King | Face card) = {p_king_given_face:.4f}")
```

### 第 2 步: desde zero implementar PMF 和 PDF(Passo 2: PMF e PDF a partir do zero)

```python
def bernoulli_pmf(k, p):
    return p if k == 1 else (1 - p)

def categorical_pmf(k, probs):
    return probs[k]

def poisson_pmf(k, lam):
    return (lam ** k) * math.exp(-lam) / factorial(k)

def uniform_pdf(x, a, b):
    if a <= x <= b:
        return 1.0 / (b - a)
    return 0.0

def normal_pdf(x, mu, sigma):
    coeff = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exponent = -0.5 * ((x - mu) / sigma) ** 2
    return coeff * math.exp(exponent)
```

### 第 3 步:期望值与方差 (fase 3: Valor esperado e variação)

```python
def expected_value(values, probabilities):
    return sum(v * p for v, p in zip(values, probabilities))

def variance(values, probabilities):
    mu = expected_value(values, probabilities)
    return sum(p * (v - mu) ** 2 for v, p in zip(values, probabilities))

die_values = [1, 2, 3, 4, 5, 6]
die_probs = [1/6] * 6
mu = expected_value(die_values, die_probs)
var = variance(die_values, die_probs)
print(f"Die: E[X] = {mu:.4f}, Var(X) = {var:.4f}, SD = {var**0.5:.4f}")
```

### 第 4 步:从分布中采样(Étapes 4: Amostração de distribuições)

```python
def sample_bernoulli(p, n=1):
    return [1 if random.random() < p else 0 for _ in range(n)]

def sample_categorical(probs, n=1):
    cumulative = []
    total = 0
    for p in probs:
        total += p
        cumulative.append(total)
    samples = []
    for _ in range(n):
        r = random.random()
        for i, c in enumerate(cumulative):
            if r <= c:
                samples.append(i)
                break
    return samples

def sample_normal_box_muller(mu, sigma, n=1):
    samples = []
    for _ in range(n):
        u1 = random.random()
        u2 = random.random()
        z = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
        samples.append(mu + sigma * z)
    return samples
```

### 第 5 步:Softmax vs对数概率 (Pase 5: Softmax e probabilidades de registro)

```python
def softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    exps = [math.exp(z) for z in shifted]
    total = sum(exps)
    return [e / total for e in exps]

def log_softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = max_logit + math.log(sum(math.exp(z) for z in shifted))
    return [z - log_sum_exp for z in logits]

def cross_entropy_loss(logits, target_index):
    log_probs = log_softmax(logits)
    return -log_probs[target_index]
```

### 第 6 步:演示中心极限定理(Passo 6: Demonstração do Teorema do Limite Central)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第 7 步:可视化(Passo 7: Visualização)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/probability.py`- Não.

## 实际应用(Use It)

Utilizando NumPy e SciPy, as funções acima podem ser realizadas usando uma linha de manipulação:

```python
import numpy as np
from scipy import stats

normal = stats.norm(loc=0, scale=1)
samples = normal.rvs(size=10000)
print(f"Mean: {np.mean(samples):.4f}, Std: {np.std(samples):.4f}")
print(f"P(X < 1.96) = {normal.cdf(1.96):.4f}")

logits = np.array([2.0, 1.0, 0.1])
from scipy.special import softmax, log_softmax
probs = softmax(logits)
log_probs = log_softmax(logits)
print(f"Softmax: {probs}")
print(f"Log-softmax: {log_probs}")
```

Já realizou essas funções desde o zero. Agora sabe o que estas bibliotecas estão a fazer.

## 练习(Exercícios)

1. 实现 índice distribuição de inversão de variação 采样;; 采样 10,000 个值,将直方图与真实 PDF比较以验证结果;;

2. Para duas partes terão uma distribuição conjunta de distribuição, e verificar se estas duas partes são independentes.

3. 某 5 分类器输出 logits `[2.0, 0.5, -1.0, 3.0, 0.1]`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`nn.CrossEntropyLoss`验证答案──

4.  redação de funções, receção de uma lista de probabilidade de números, retorno de mais possíveis sequências  probabilidade total de números e probabilidade original de igual preço  uso contendo 50 palavras e cada palavra  probabilidade média de 0,01 de sentença 

### 提示(Pensas)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `u`, e depois voltar .$-\ln(1 - u) / \lambda$◊ Verificar se o valor médio da amostra está próximo $1/\lambda$, bem como se os quadros de cada caixa estão em conformidade.$\lambda e^{-\lambda x}$- Não.

**练习 2。**Preencha um formulário de 6x6, para que cada um seja provável e todos os elementos sejam 1, e depois convoque.`joint_to_marginals`。 Uso `check_independence`Quando cada elemento é igual ao seu volume de probabilidade de duas margens, os dois são independentes.

**练习 3。**Para logits  aplicação `softmax`, e depois tirar o índice de 3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $-\ln$O resultado tem de ser próximo de 0,421, isto é o que eu quero.`nn.CrossEntropyLoss`Para os mesmos logitos 和 o valor dado pelo objetivo.

**练习 4。**Para a probabilidade numérica, não se multiplica a probabilidade original. Para 50 probabilidades de 0,01 palavras, o sumo deve ser$50 \ln(0.01) \approx -230.26$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $10^{-100}$- Não.

## 关键术语(Condimentos-chave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 样本空间（Sample Space） | “所有可能性” | 一次试验所有可能结果组成的集合 $S$ |
| 概率质量函数（PMF） | “概率函数” | 给出每个离散结果确切概率的函数，所有概率之和为 1 |
| 概率密度函数（PDF） | “概率曲线” | 连续变量的密度函数，对区间积分才得到概率 |
| 条件概率（Conditional Probability） | “已知某事的概率” | $P(A \mid B) = P(A \text{ and } B) / P(B)$。贝叶斯思维和贝叶斯定理的基础 |
| 独立性（Independence） | “互不影响” | $P(A \text{ and } B) = P(A) \cdot P(B)$。知道一个事件并不能提供另一个事件的信息 |
| 期望值（Expected Value） | “平均值” | 所有结果按概率加权的和。损失函数就是一种期望值 |
| 方差（Variance） | “分散程度” | 与均值偏差的平方的期望。方差大意味着估计噪声大、不稳定 |
| 正态分布（Normal Distribution） | “钟形曲线” | $f(x) = (1/\sqrt{2\pi\sigma^2}) \cdot \exp(-(x-\mu)^2/(2\sigma^2))$。由于 CLT 而随处可见 |
| 中心极限定理（Central Limit Theorem） | “平均值趋于正态” | 许多独立样本在中心化并缩放后的均值，对任意具有有限方差的源分布都趋近于正态分布 |
| 联合分布（Joint Distribution） | “把两个变量放在一起” | $P(X, Y)$ 描述 $X$ 和 $Y$ 各结果组合的概率 |
| 边缘分布（Marginal Distribution） | “对另一个变量求和消去” | $P(X) = \sum_y P(X, Y)$。从联合分布恢复单个变量的分布 |
| 对数概率（Log Probability） | “概率的对数” | $\log P(x)$。将乘积转为求和，防止长序列中的数值下溢 |
| Softmax | “把得分转为概率” | $\text{softmax}(z_i) = \exp(z_i) / \sum_j \exp(z_j)$。把实数 logits 映射为有效概率分布 |
| 交叉熵（Cross-entropy） | “损失函数” | $-\sum p_{\text{true}} \cdot \log(p_{\text{predicted}})$。衡量两个分布的差异，越小越好 |
| 逻辑值（Logits） | “模型的原始输出” | softmax 之前未归一化的得分，名称来自逻辑斯谛函数 |
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是模型生成输出的方式 |

## 延伸阅读(Ler mais)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- a demonstração da visibilidade do valor médio em que se encontra a situação correta
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料,覆盖本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- Por que é importante estabilidade numérica e como é possível a sua realização
