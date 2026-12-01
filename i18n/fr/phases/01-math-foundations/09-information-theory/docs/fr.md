# 信息论(théorie de l'information)

> 信息论 mesure le degré d'incident, la fonction de perte sur cette base.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- De la zéro calcul (environ 200°C) à la base de la moyenne de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l
- Pourquoi minimiser les pertes par rapport au prix maximisé par rapport au nombre de similitudes
- 计算特征与目标之间的互信息(Mutual Information), selon le classement de l'importance des caractéristiques
- 将困惑度(perplexité) expliquer pour le langage modèle sélection

## 问题(Le problème)

Tu t'entraînes à chaque classe de modèles`CrossEntropyLoss()`, dans les travaux de modèle linguistique, on verra困惑度, dans les changements de codeurs auto-encodés, VAE) 蒸和基于人类反的强化学习(Renforcement Learning from Human Feedback,RLHF)

Le thèse de l'information a permis de discuter de l'incertitude, de la compression et de la prédiction. Claude Shannon a fondé le thèse de l'information en 1948 dans le but de résoudre les problèmes de communication.

Ce cours vous permet de comprendre l'origine de chaque formule et pourquoi elle est efficace.

## 概念(Le concept)

### 信息量:意外程度(Contenu de l'information (surprise))

Lorsque quelque chose d'improbable se produit, apportez plus d'informations.

概率为 $p$Le contenu de l'information est:

```math
I(x) = -\log(p(x))
```

Le nombre de points est le même, les unités sont différentes.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

La quantité d'informations sur les événements est nulle, car vous savez déjà qu'ils se produisent.

### : moyenne surprise (environ une surprise)

 est une attentes d'incidence de toutes les conséquences possibles de la distribution.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

La valeur maximale de la variable de 2 devises est de 1 bits. Il y a des pièces de monnaie préférées (99% pour la face droite) et la valeur maximale est de 0,08 bits.

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 L'incertitude inévitable dans la distribution de mesure.

### 交叉: 你每日使用的损失函数(Cross-Entropy (La fonction de perte que vous utilisez chaque jour))

交叉衡量用分布 $Q$编码实际来自己布 $P$En moyenne, il y a beaucoup d'incidents.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$est réellement distribué,$Q$Il est le modèle de prédiction.$Q$Avec $P$Tout ce qui ne correspond pas à la même chose le rend plus grand.

Dans le groupe,$P$Il s'agit d'un vecteur unique, dont la probabilité est de 1, le reste est de 0.

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

C'est la formule complète de la perte: maximiser la probabilité de prévision de la vraie catégorie.

### KL 散度: Distance entre les distributions

KL 散度衡量使用 $Q$ remplacement $P$Il y a eu une augmentation de la quantité d'incidents.

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── 恒定的真实分布在训练期间,因此最小化交叉等于最小化 KL 散度── 你在推动模型分布接近真实分布──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$Ce n'est pas une vraie mesure de distance.

### 互信息(Information mutuelle)

互信息衡量知道一个变量之后,能获得多少关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

Si $X$Avec $Y$独立,互信息为零, savoir une variable ne peut pas fournir l'information d'une autre variable. Si les deux sont complètement liés, l'information mutuelle est égale à une variable quelconque.

Dans le cas de la sélection des caractéristiques, les caractéristiques et les objectifs sont haut de gamme, les caractéristiques sont utiles; les caractéristiques sont basses, les caractéristiques sont bruyantes.

### 条件(Entropie conditionnelle)

$H(Y \mid X)$衡量观察 $X$后,$Y$Il reste encore beaucoup d'incertitude.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- Si $X$完全决定  Je suis désolé$Y$, $H(Y \mid X) = 0$Vous savez.$X$On a éliminé.$Y$La totalité de l'incertitude:$X$= 摄氏温度,$Y$= 华氏温度.
- Si $X$Je ne vous en donne rien.$Y$Les informations$H(Y \mid X) = H(Y)$Vous savez.$X$完全不会减少不确定性── par exemple:$X$= résultats de la mise en circulation de la monnaie,$Y$= Le temps de demain...

条件始终非负,且不超过 $H(Y)$- Le numéro de la liste:

```math
0 \le H(Y \mid X) \le H(Y)
```

Dans l'apprentissage automatique, les conditions d'utilisation sont utilisées.$H(Y \mid X)$Les plus petits symptômes$X$, c'est-à-dire éliminer les étiquettes$Y$Les caractéristiques les plus incertaines:

### 联合(Entropie commune)

$H(X,Y)$Oui $X$Avec $Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

- Je suis là .$X$Avec $Y$独立时等号成立──如果它们共享信息,联合就小于各自之和──少掉的恰好就是互信息──

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

Les relations sont les suivantes:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### Une étude de la nature et de la nature de la nature de la plante

互信息 $I(X;Y)$∆ la quantité de savoir après une variable, l'incertitude de l'autre variable a diminué de beaucoup.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

Sexualité:
- Il y a toujours$I(X;Y) \ge 0$L'observation ne vous fera pas perdre de l'information.
- Il n' y a que ça.$X$Avec $Y$独立时,$I(X;Y) = 0$Il y a une autre.
- $I(X;Y) = I(Y;X)$Il a une homogénéité différente de celle de la KL.
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**Dans l'apprentissage automatique, vous devez être capable de fournir des caractéristiques de l'information cible.

1. Pour chaque caractéristique$X_i$, calcul $I(X_i; Y)$, parmi lesquels $Y$C'est le but de la transformation.
2. 按互信息(MI) score pour la séquence des caractéristiques
3. Il est en train de mourir.$k$Une caractéristique.

Il s'applique à la relation arbitraire entre les caractéristiques et les objectifs: linéaire, non linéaire, unique ou non linéaire. Les coefficients associés à la peau peuvent seulement capturer la relation linéaire.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(Légalisation des étiquettes et entropies croisées)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(Label Smoothing)

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

- Je suis là .$\epsilon = 0.1$Il y a 4 catégories:
- 硬目标: [0, 0, 1, 0]
- 软目标: [0,025, 0,025, 0,925, 0,025]

Du point de vue de l'information, le placement des étiquettes augmente la répartition des objectifs ∙∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙                                                                                                                                                                                    

Les avantages de faire ceci:
- 防止模型将 logits 推到极端值 (à l'intérieur du système, il faut être parfaitement en phase avec le seul objectif, il faut des logits infinis)
- 起正则化作用: le modèle ne peut atteindre 100% de confiance
- amélioration de la formation: prédiction de l'incertitude
- Réduire les différences entre les pratiques de formation et de formation

Utilisation de l'étiquette

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

Deuxième: la prédiction de la distribution des pénalités, directement à la normalisation de la confiance.

### Pourquoi la perte de classification est la perte de la croisée des entropes ?

3 points de vue, la même conclusion

**信息论视角。**交叉 Mesurer la distribution avec des modèles au lieu de la réelle distribution a gaspillé beaucoup de bits.

**最大似然视角。**Pour la vraie classe$y_i$$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

La dernière ligne est le passage à travers le processus de formation.

**梯度视角。**交叉对逻辑的梯度就是 (prédit - vrai),简洁、稳定、计算快──, c'est pourquoi il est très en accord avec softmax.

### 比特与奈特(Bits vs Nats)

La seule différence est le fond du nombre.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$Les données de la série sont les données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de données de la série de données de données de la série de données de données de la série de données de données de la série de données de données de la série de données de données de la série de données de données de la série de données de données de la série de données de la série de données de données de la série de données de données de la série de données de la série de données de données de la série de données de la série de données de données de la série de données de la série de données de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de données de la série de la série de données de la série de données de la série de la série de données de la série de la série de données de la série de données de la série de données de la série de la série de données de la série de la série de données de la série de la série de la série de données de la série de la série de données de la série de la série de la série de données de la série de la série de la série de la série de données de la série de la série de données de la série de données de la série de la série de la série de la série de données de la série de la série de la série de la série de la série de la série de la série de la série de données de la série de la série de la série de.

### 困惑度(Perplexité)

La confusion est un indicateur de la confusion, indiquant que le modèle ne peut pas déterminer le choix, équivalent à face à face à combien d'autres options possibles.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

En moyenne, la confusion est de 50 mots, ce qui correspond à la nécessité de choisir le moyen de 50 mots possibles.

Le GPT-2 est un modèle moderne qui peut atteindre un nombre de personnes dans un domaine où les données de formation sont complètement couvertes.

```figure
entropy-kl
```

## 动手实现(Cachez-le)

### 第 1 步: informations量与(Étapes 1: Contenu et entropie de l'information)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第 2 步:交叉与 KL 散度(Étapes 2: Entropie croisée et divergence KL)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### 第 3 步:将交叉用作分类损失(Étapes 3: L'entropie croisée comme perte de classification)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### 第 4 步:交叉等于负对数似然(Étapes 4: La croisée entropie est égale à la probabilité négative de log)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第 5 步:互信息(Étapes 5: Informations mutuelles)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用(Utilisez-le)

Utilisation de la même conception, c'est aussi l'usage dans la pratique:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

Tu as réalisé ça depuis le zéro.`torch.nn.CrossEntropyLoss()`內的計算── 現在你知道為什麼 training loss has decreased: En mesurant le nombre de nœuds de la dépense d'information, la distribution prédictive du modèle approche la réelle distribution──

## 练习(Les exercices)

1. 假设英语字母均分布(26 个字母),计算其, reutiliser le taux de fréquence de l'écriture réelle.

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`Quelle logique va être perdue ?

3. 展示 KL 散度不对称──选择两个分布 $P$et $Q$, calcul $D_{KL}(P \Vert Q)$Avec $D_{KL}(Q \Vert P)$Expliquez pourquoi ils sont différents.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(Des conseils)

**练习 1。**Utilisation de 26 个相等的概率调用 `entropy`, les résultats doivent être$\log_2 26 \approx 4.70$Le taux de fréquence des lettres réelles n'est pas uniforme, donc leur utilisation doit être plus faible.

**练习 2。**Pour les logits  calcul `softmax`, puis enregistrez 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $-\ln$,并与 `cross_entropy_loss(1, logits)`Comparer; les deux doivent être proches de 3.06 ⋅ seulement lorsque la logite de la catégorie 1 est plus grande que les deux autres catégories, les pertes ne se rapprochent pas de 0 ⋅

**练习 3。**Utilisez deux formes différentes de petite distribution, par exemple $P = [0.9, 0.1]$et $Q = [0.5, 0.5]$, selon deux sortes d'ordre`kl_divergence` Ces deux valeurs sont inévitablement différentes, car chaque direction est différente en termes de distribution par rapport à la valeur de l'addition.

**练习 4。**Pour chaque par rapport à calcul`cross_entropy_loss(true_token_index, predicted_logits)`, demande une valeur moyenne, re-transmise `perplexity`Il est utilisé.$V$个词元上的平均 logits 检查:困惑度必须等于 $V$Il y a une autre.

## 关键术语(Conditions clés)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(Profondir la lecture)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- Originaire, à ce jour encore à lire
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  Expliquer la différence de couleur visible avec la KL
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- cadre comment réaliser les fonctions que vous venez de construire
