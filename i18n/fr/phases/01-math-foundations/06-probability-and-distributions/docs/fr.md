# 概率与分布 (probabilité et répartition)

> 概率 est la langue utilisée par l'IA pour exprimer l'incertitude.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- De la réalisation de la distribution de la probabilité à la masse de la distribution de la probabilité, la fonction de densité de la probabilité, la fonction de densité de la probabilité, le P.M.F.)
- 计算期望值与方差,并用中心极限理(Central Limit Theorem,CLT) expliquer pourquoi la distribution de l'échelle est si fréquente
- Utilisation de la valeur de stabilité techniques de calcul (en utilisant les techniques de calcul)
- De la logique de la valeur de logs calculées à travers la perte de l'entropie,并将其与负对数似然

## 问题(Le problème)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `[0.03, 0.91, 0.06]`◊ le modèle linguistique choisit le suivant parmi les 50 000 mots candidats ◊ le modèle de diffusion par le biais de la distribution de l'apprentissage pour générer des images ◊ sont des probabilités en jeu ◊

Chaque prédiction faite par le modèle est une distribution de probabilité. Chaque fonction de perte est à une distance de mesure de la distribution prévue par rapport à la réelle distribution. Chaque étape de l'entraînement est en train de régler les paramètres, de faire une distribution plus proche d'une autre distribution.

## 概念(Le concept)

### 事件、样本空间与概率 (événements, espaces d'échantillonnage et probabilité)

样本空间(Espace d'échantillon)$S$est le sous-ensemble de tous les résultats possibles.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

Le système général de l'échelle des données est défini par le système général de l'échelle des données.
1. Pour tout événement$A$- Je suis désolé .$P(A) \ge 0$
2. $P(S) = 1$(Il y a toujours un résultat)
3. - Je suis là .$A$et $B$Il ne peut pas se produire simultanément.$P(A \text{ or } B) = P(A) + P(B)$

Le reste du contenu de la théorie de Bayes, des attentes et des répartitions, est tiré de ces trois règles.

### 条件概率与独立性 (probabilité et indépendance conditionnelles)

$P(A \mid B)$Il est en train de$B$ déjà arrivées $A$La probabilité de ce qui se passe.

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

Si vous savez si un événement s'est produit, et que vous ne pouvez pas fournir des informations sur un autre événement, alors ces deux événements sont indépendants l'un de l'autre:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

Il y a beaucoup de fois où on jette des pièces de monnaie indépendamment l'une de l'autre.

### 概率质量函数与概率密度函数(Functions de masse de probabilité par rapport aux fonctions de densité de probabilité)

离散随机变量使用概率质量函数 (PMF) ⋅ chaque résultat a une probabilité spécifique qui peut être directement lue ⋅

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ densité d'un seul point n'est pas de probabilité ⋅ pour une certaine zone, pour obtenir une probabilité ⋅

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

Cette différence est importante dans l'apprentissage automatique.

### 常见分布(distributions communes)

**伯努利分布（Bernoulli）：**Une expérience, deux résultats.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**Une expérience,$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**Tous les résultats sont possibles.

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) et la différence$\sigma^2$) Paramétrage

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**Résultats de l'événement dans une zone fixe

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差(Value et variance attendues)

期望值 (Value attendu) est la moyenne de la valeur ajoutée de chaque résultat.

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (variance) mesure les données autour de la valeur moyenne du degré de dispersion.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

Dans l'apprentissage automatique, la valeur attendue est exprimée en fonction de perte de données (en moyenne, la perte de données est de la part du distributeur).

### 联合分布与边缘分布 (distributions communes et marginales)

联合分布(distribution commune)$P(X, Y)$Dans le même temps, décrivez deux variables.

联合 PMF示例$X$= le temps,$Y$= Oui/ou non:

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

Distribution marginale) par rapport à une autre variable de recherche et de suppression:

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

Le total de chaque ligne et de chaque rangée est la distribution périphérique.

### Pourquoi la distribution normale apparaît partout)

La valeur moyenne des variables indépendantes de la même distribution, en centrées et en fonction$\sqrt{n}$ Après la réduction, tant que la différence de coude de la distribution originale est limitée, quelle que soit sa forme, la distribution tendra à s'approcher de la distribution normale Pour le total de la centralisation et la réduction, cette conclusion est également valable

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

Ça m'explique pourquoi:
- message de différence approximative selon la distribution normale (de nombreuses sources mineures et indépendantes)
- Département de puissance du réseau nerveux
- 随机梯度下降(Stochastic Gradient Descent,SGD) du bruit de la gradience est proche de la distribution normale(
- Lorsqu'une valeur moyenne et une différence de couleur sont données, la distribution normale est la plus grande.

### Pour la probabilité de nombre

La probabilité initiale entraînera des problèmes numériques.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

Pour le nombre de probabilités, le problème est résolu:

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

Règles:
- $\log(a \cdot b) = \log(a) + \log(b)$
- Pour le nombre de probabilités$\le 0$(vous êtes en train de faire une erreur)$0 < P \le 1$)
- Numéro de valeur négative, probabilité de se produire plus petit
- Le taux de perte est le nombre négatif de la probabilité de la vraie catégorie

### 作为概率分布的软max(Softmax comme répartition de probabilité)

Le logiciel de calcul de la probabilité de la répartition de la probabilité de la répartition de la probabilité de la répartition de la probabilité de la répartition de la probabilité de la répartition de la répartition de la probabilité de la répartition de la répartition de la probabilité de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de la répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition de répartition.

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

Softmax 技巧: supprimer le maximum de logit avant de demander un indice, afin d'éviter les débordements.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

Log-softmax va utiliser le softmax avec log 合并, pour obtenir la stabilité numérique. PyTorch 内部 l'utiliser pour calculer la perte.

### 采样(échantillonnage)

采样指从分布中抽取随机值── 在机器学习中:
- 随机失活(Dropout) 随机选择 随机选择 随机失活 随机失活 随机选择 随机选择 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失活 随机失败
- Les données augmentées augmentent
- 语言模型从预测分布中采样下一个词元(Token)
-  élargir le modèle de bruit, revenir progressivement au bruit

De la distribution arbitraire de l'échantillon à la réparation de l'échantillon à la transformation inverse de l'échantillon)

```figure
gaussian-pdf
```

## 动手实现(Cachez-le)

### 第 1 步:概率基础(Étapes 1: Les bases de la probabilité)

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

### 第 2 步: de zéro réalisation de PMF 和 PDF(Étapes 2: PMF et PDF à partir de zéro)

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

### 第3 步:期望值与方差(Étape 3: Value attendue et variance)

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

### 第 4 步: de la distribution dans la prise de données (étape 4: Prise d'échantillons à partir de distributions)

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

### 第 5 étape: Softmax et probabilité du nombre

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

### 第 6 步:演示中心极限定理(Étape 6: démonstration du théorème des limites centrales)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第7 步:可视化(Étapes 7: Visualisation)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/probability.py`Il y a une autre.

## 实际应用(Utilisez-le)

Utilisez NumPy et SciPy, les fonctionnalités ci-dessus peuvent être effectuées en utilisant une ligne de référencement:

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

Vous avez déjà réalisé ces fonctions depuis le zéro. Maintenant, vous savez ce que ces bases de données sont utilisées pour faire.

## 练习(Les exercices)

1. 实现 l'échantillon de réaction de la distribution de l'indice ⋅ échantillon de 10 000 ⋅ valeurs, sera le diagramme direct avec le vrai PDF comparer à des résultats de vérification ⋅

2. Pour les deux parties ayant des particules, la structure de la distribution commune est calculée et la distribution des particules est vérifiée.

3. Un groupe de 5 sortes de logs`[2.0, 0.5, -1.0, 3.0, 0.1]`, correct classe indexation pour 3 ⋅ calcul de la perte, réutiliser PyTorch `nn.CrossEntropyLoss`验证答案──

4.  rédaction de fonctions, réception de listes de probabilités de nombres, retour à la séquence la plus probable  probabilité totale de nombres ainsi que probabilité initiale de prix égal  utilisation contenant 50 mots et chaque mot a une probabilité moyenne de 0,01 de phrases 

### 提示(Des conseils)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `u`, puis retourner $-\ln(1 - u) / \lambda$◊ vérifier si la valeur moyenne de l'échantillon est proche $1/\lambda$, ainsi que si les différents types de boîtes sont conformes$\lambda e^{-\lambda x}$Il y a une autre.

**练习 2。**Remplissez un tableau de 6x6 pour que chaque élément soit probabiliste et tous les éléments sont 1, puis utilisez-le.`joint_to_marginals` utilisation `check_independence`: seulement lorsque chaque élément est égal à son nombre de probabilités de deux côtés, les deux sont indépendants l'un de l'autre.

**练习 3。**Pour les logits  application `softmax`, puis enregistrez 3 sur la probabilité .$-\ln$Le résultat doit être proche de 0,421, c'est exact.`nn.CrossEntropyLoss`Pour les mêmes logits et les valeurs données par les objectifs.

**练习 4。**Pour les 50 mots de probabilité de 0,01 , le résultat doit être$50 \ln(0.01) \approx -230.26$,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $10^{-100}$Il y a une autre.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- la preuve de la visibilité de la valeur moyenne qui tend à être correcte
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料, couverture du cours et plus de contenu
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- Pourquoi la stabilité numérique est-elle importante et comment la réaliser
