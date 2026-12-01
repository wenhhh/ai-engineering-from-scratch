# Numéro de stabilité

> Le nombre de points est un extrait de détails de base qui apparaissent dans l'entraînement.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01-04 课
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Utiliser des techniques de réduction de la valeur maximale, pour réaliser la valeur de la valeur stable de la douce max 和 contre le nombre et l'indice (Log-Sum-Exp)
- 识别浮点运算中的上溢(Overflow)、下溢(Underflow) 和灾难性消减(Cancellation catastrophique)
- Utilisation de la valeur de l'échelle de calcul
- Expliquer les techniques de formation pour prévenir la dégradation des températures

## 问题(Le problème)

Le modèle s'est entraîné pendant trois heures, la perte est devenue soudaine.`inf`, jusqu'à la 9 002 étape, tous les degrés sont terminés.`nan`, l'entraînement a complètement échoué.

 Autre situation: le modèle a terminé l'entraînement, mais le taux de précision est inférieur à 2% de ce que prétend le thème.  Vous avez vérifié tout: architecture, superparamètres, données sont toutes conformes.  Le problème réside dans le thème de l'utilisation du float32, alors que vous utilisez float16, mais il n'y a pas de réduction correcte.

Pour le reste, la valeur de la transaction est de plus de 100 fois plus que la valeur de la transaction.`inf`Pourquoi ?`exp(100)`超越 float32的表示范围,softmax 上溢了──每个机器学习(机器学习,ML) 框架都使用一个两行代码的技巧处理这个问题,而你此前不知道它的存在──

La stabilité numérique n'est pas une préoccupation théorique, elle décide si une formation est réussie ou échoue silencieusement.

## 核心概念 (Le concept)

### IEEE 754: Computer how to store实数 (Comment les ordinateurs stockent les nombres réels)

计算机 suivant la norme IEEE 754, le nombre de données est stocké pour un point de valeur.

```text
Float32 布局（共 32 位）：
[1 位符号] [8 位指数] [23 位尾数]

Value = (-1)^sign * 2^(exponent - 127) * 1.mantissa
```

尾数决定精度 (numéro de chiffres valides), indice déterminant la portée des chiffres (numéro peut avoir plus ou plus de petit)

```text
格式       位数   指数位    尾数位    十进制有效位数   范围（近似）
float64    64     11        52        ~15-16          +/- 1.8e308
float32    32     8         23        ~7-8            +/- 3.4e38
float16    16     5         10        ~3-4            +/- 65,504
bfloat16   16     8         7         ~2-3            +/- 3.4e38
```

Le float32 a une précision de 7 bits dans le système. Cela signifie qu'il peut distinguer entre 1.0000001 et 1.0000002, mais il ne peut pas distinguer entre 1.00000001 et 1.00000002[6].

float16 a une précision d'environ 3 bits, le maximum de puissance est de 65,504 . Pour les machines qui apprennent à dépasser souvent cette valeur de la valeur logique, de la gradience et de l'activation, cette limite est inquiétante.

bfloat16 est un programme proposé par Google pour répondre aux questions de float16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

### Pourquoi 0,1 + 0,2 ! = 0,3 ? Pourquoi 0,1 + 0,2 ! = 0,3)

La valeur 0.1  ne peut pas être précisée avec un nombre de points de débit de 2 − 2, c'est un petit nombre en cycle:

```text
0.1 的二进制形式 = 0.0001100110011001100110011...（无限循环）
```

Float32 a été coupé à 23 places, la valeur de stockage est d'environ 0,100000001490116 .

```text
在 Python 中：
>>> 0.1 + 0.2
0.30000000000000004

>>> 0.1 + 0.2 == 0.3
False
```

Ceci est important pour l'apprentissage automatique, car:

1.  similaire `if loss < threshold`Les pertes de la comparaison peuvent donner des résultats erronés
2. 累加大量小数值 (000) 步梯度更新) 会偏离真实总和 (à partir du point de vue de la réalité)
3. Si vous utilisez `==`Comparer les échecs des tests de réussite et de réplique

修复方法: ne pas utiliser `==`Comparé à l'utilisation`abs(a - b) < epsilon`Ou `math.isclose()`Il y a une autre.

### 灾难性消减 (annulation catastrophique)

Lorsque le nombre de points de décalage de deux points presque égaux diminue, les nombres efficaces se neutralisent mutuellement, le reste du bruit de décalage devient le nombre de points de décalage de la résultat.

```text
a = 1.0000001    （在 float32 中存储为 1.00000011920929）
b = 1.0000000    （在 float32 中存储为 1.00000000000000）

真实差值：        0.0000001
计算结果：        0.00000011920929

相对误差：19.2%
```

Une réduction de la technique a produit une erreur relative de 19% dans l'apprentissage automatique, les opérations suivantes sont confrontées à ce problème:

- - Je veux le faire .$\mathbb{E}[x^2] - \mathbb{E}[x]^2$ calculer la différence de moyenne de grande taille des données,$\mathbb{E}[x]$- C' est très grand .
- Réduction de la probabilité de deux nombres presque égaux
- Utilisation de l'epsilon  calcul limité

修复方法: Modifier la formule, éviter deux nombres très grands et presque égaux en diminuant les nombres.

### (Supérieur et inférieur)

≈ résultats de plus en plus grands et moins grands, et de plus en plus petits, c'est-à-dire que le nombre de nombres positifs plus petit et plus proche de zéro, se produisent en plus bas.

```text
Float32 边界：
  最大值：  3.4028235e+38
  最小正数（正规数）：1.175e-38
  最小正数（非正规数）：1.401e-45
  上溢：任何 > 3.4e38 的数变成 inf
  下溢：任何 < 1.4e-45 的数变成 0.0
```

`exp()`La fonction est la principale source d'accès au machine learning:

```text
exp(88.7)  = 3.40e+38   （勉强在 float32 范围内）
exp(89.0)  = inf         （上溢）
exp(-87.3) = 1.18e-38   （仅略高于下溢边界）
exp(-104)  = 0.0         （下溢为零）
```

`log()`函数则在另一个方向触及边界:

```text
log(0.0)   = -inf
log(-1.0)  = nan
log(1e-45) = -103.3      （正常）
log(1e-46) = -inf        （输入下溢为 0，然后 log(0) = -inf）
```

Dans l'apprentissage automatique,`exp()`Il est présent dans le calcul de la température de la température de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle.`log()`Il y a aussi des différences entre les deux types de calculs.`log(exp(x))`Il y a peut-être une erreur.

### Pour les techniques numériques et indicielles (la "trique de log-sum-exp")

直接计算 `log(sum(exp(x_i)))`Il existe une valeur de risque.`x_i`Il est très grand.`exp(x_i)`Je vais le faire.`x_i`C'est un petit nombre négatif, chacun.`exp(x_i)`La ville est en train de s'effondrer.`log(0)`Oui `-inf`Il y a une autre.

技巧是: prendre index avant de diminuer la valeur maximale.

```math
\log\left(\sum_i \exp(x_i)\right) = \max(x) + \log\left(\sum_i \exp(x_i - \max(x))\right)
```

Résumé:`max(x)`后, la valeur de la fonction de l'indice la plus élevée est `exp(0) = 1`, impossible de surplus. Au moins un élément de la demande et de la demande est de 1, donc le total est au moins de 1, et`log(1) = 0`Je ne peux pas le faire.`-inf`Il y a une autre.

 preuve:

```math
\begin{aligned}
& \log\left(\sum_i \exp(x_i)\right) \\
&= \log\left(\sum_i \exp(x_i - c + c)\right) && \text{(add and subtract } c\text{)} \\
&= \log\left(\sum_i \exp(x_i - c) \cdot \exp(c)\right) && (\exp(a+b) = \exp(a) \cdot \exp(b)) \\
&= \log\left(\exp(c) \cdot \sum_i \exp(x_i - c)\right) && \text{(factor out } \exp(c)\text{)} \\
&= c + \log\left(\sum_i \exp(x_i - c)\right) && (\log(a \cdot b) = \log(a) + \log(b))
\end{aligned}
```

设 `c = max(x)`, est éliminé.

Cette technique est partout dans l'apprentissage automatique:
- Softmax 归一化
- 交叉损失计算
- Probabilité de l'équation et du nombre de nombres dans le modèle de séquence
- 高斯混合(Mixure de Gaussins)
- 变分推断(Inference variationnelle)

### Pourquoi Softmax  besoin de réduire la valeur maximale  Pourquoi Softmax a besoin du truc de soustraction max)

Softmax va transformer la valeur logique en probabilité:

```math
\mathop{\mathrm{softmax}}(x_i) = \frac{\exp(x_i)}{\sum_j \exp(x_j)}
```

Il est possible de trouver des solutions à la solution de la question.

```text
exp(100) = 2.69e43
exp(101) = 7.31e43
exp(102) = 1.99e44
sum      = 2.99e44

2.69e43 > 3.4e38，即 float32 的最大值，因此每一项都会上溢。
exp(88.7) 已经达到 float32 的极限。
在 float32 中，exp(100) = inf。
```

Utilisez cette technique, réduire le maximum x = 102:

```text
exp(100 - 102) = exp(-2) = 0.135
exp(101 - 102) = exp(-1) = 0.368
exp(102 - 102) = exp(0)  = 1.000
sum = 1.503

softmax = [0.090, 0.245, 0.665]
```

La probabilité est la même, mais le calcul devient sûr.

### NaN 与 Inf:检测和预防(NaN et Inf: détection et prévention)

`nan`(Non-numéro, pas un nombre)`inf`(无穷大,Infinity) 会在计算中不断传播――梯度更新中一个 `nan`Je vais faire le changement de pouvoir`nan`Chaque sortie est différente.`nan`L'entraînement ne fait qu'un pas et il ne fonctionne pas.

`inf`Le mode de production:
- Pour un grand nombre de références`exp()`
- À partir de zéro:`1.0 / 0.0`
- 累加中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `float32`En haut

`nan`Le mode de production:
- `0.0 / 0.0`
- `inf - inf`
- `inf * 0`
- Pour le nombre négatif`sqrt()`
- Pour le nombre négatif`log()`
- Tout ce qui est concerné`nan`Le calcul

检测:

```python
import math

math.isnan(x)       # x 为 nan 时返回 True
math.isinf(x)       # x 为 +inf 或 -inf 时返回 True
math.isfinite(x)    # x 既不是 nan 也不是 inf 时返回 True
```

 stratégies de prévention:

1.  limite `exp()`La portée de l'entrée:`exp(clamp(x, -80, 80))`
2. Dans le groupe d'épouse:`x / (y + 1e-8)`
3. Dans le`log()`Je suis en train de faire une émission.`log(x + 1e-8)`
4. Utilisation de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en
5. Utilisez le gradient de coupe pour éviter une explosion de poids.
6. 调试时在每次前向传播后检查 `nan`- Je suis là.`inf`

### Numéro de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de

Le taux de résolution de la propagation de l'information peut être déficient.

Le nombre de personnes concernées

```math
\frac{df}{dx} \approx \frac{f(x + h) - f(x - h)}{2h}
```

Il y a une différence de niveau.$O(h^2)$, loin de seulement .$O(h)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(f(x+h) - f(x)) / h$Il y a une autre.

选择 $h$Lorsque la conférence provoque une approximation, la conférence permet de réduire les conséquences.`h = 1e-5`À la`1e-7`Il y a une autre.

检查方法: différence relative entre la gradience de résolution et la gradience de valeur numérique.

```math
\text{relative\_error} = \frac{\lvert \text{grad}_{\text{analytical}} - \text{grad}_{\text{numerical}} \rvert}{\max(\lvert \text{grad}_{\text{analytical}} \rvert, \lvert \text{grad}_{\text{numerical}} \rvert, 10^{-8})}
```

经验规则:
- relative_error < 1e-7: idéal, gradience correcte
- relative_error < 1e-5: acceptable,大概正确
- relative_error > 1e-3: existence problém
- relative_error > 1: gradience complètement error

 réaliser une nouvelle fonction de couche ou de perte, toujours vérifier la échelle.`torch.autograd.gradcheck()`Il y a une autre.

### 混合精度训练(Trainage de précision mixte)

现代图形处理器 (GPU) avec des tenseurs de matériel spécialisés, calculer float16 矩阵乘法比 float32 快 2-8 倍──混合精度训练利用了这一点:

```text
1. 维护 float32 权重主副本
2. 使用 float16 前向传播（速度快）
3. 使用 float32 计算损失（防止上溢）
4. 使用 float16 反向传播（速度快）
5. 将梯度缩放至 float32
6. 更新 float32 主权重
```

Le problème de la formation de la float16 est que le niveau est généralement très petit.

La méthode de réparation est la réduction de la perte:

```text
1. 将损失乘以较大的缩放因子（如 1024）
2. 反向传播计算 (loss * 1024) 的梯度
3. 所有梯度增大为 1024 倍（推到 float16 下溢边界之上）
4. 更新权重前，将梯度除以 1024
5. 最终效果：更新相同，但不再下溢
```

动态损失缩放 (Dynamic Loss Scaling) Automatisation de la réduction des facteurs.`inf`, on réduit à moitié; si continu $N$Il n'y a pas de dépassement, il y a du dépassement.

### bfloat16 vs float16: Pourquoi bfloat16 gagne pour l'entraînement)

```text
float16:   [1 位符号] [5 位指数]  [10 位尾数]
bfloat16:  [1 位符号] [8 位指数]  [7 位尾数]
```

float16 精度更高(尾数 10 位,而不是 7 位), mais la portée est limitée(la valeur maximale ~65,504)。bfloat16 精度更低, la portée est comparable à celle de float32 相同(la valeur maximale ~3.4e38)。

Pour l'entraînement en réseau:

- La valeur activée et la valeur logique sont souvent supérieures à 65 504 ∙ float16 会上溢, bfloat16 则能处理。
- float16 需要损失缩放,bfloat16 ne nécessite généralement pas, car sa portée couvre la taille de la valeur de la taille.
- bfloat16 est une simple section de float32: la partie inférieure du nombre de points de transition est simple, et la partie inférieure du nombre de points est inégalée.

推理(Inference) dans la valeur de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élément de l'élé

### - Je suis en train de faire une petite coupe.

Le taux de croissance des niveaux de temps est très fréquent dans les réseaux neuraux récurrents et transformateurs.

两种剪裁方式:

**按值裁剪（Clip by Value）：**L'indépendance limite la portée de chaque élément de la dimension.

```text
grad = clamp(grad, -max_val, max_val)
```

Cette méthode est simple, mais peut changer la direction du gradient de l'émetteur.

**按范数裁剪（Clip by Norm）：**缩放整个梯度向量, de sorte que sa fréquence ne dépasse pas 值.

```text
if ||grad|| > max_norm:
    grad = grad * (max_norm / ||grad||)
```

Ça va garder une certaine orientation.`torch.nn.utils.clip_grad_norm_()`C'est ce que je fais, c'est aussi le standard.

典型值:Transformateur 使用 `max_norm=1.0`,强化学习(Leurner à nouveau,RL) usage `max_norm=0.5`, plus simple de l'utilisation du réseau `max_norm=5.0`Il y a une autre.

La taille de la température n'est pas un supplément temporaire, mais un mécanisme de sécurité. Sans elle, une série d'étapes inhabituelles pourrait produire une température suffisamment grande pour détruire les résultats de plusieurs semaines de formation.

### 作为数值稳定器的归一化层(Normalization Layer comme stabilisateurs numériques)

La normalisation de la masse (BATCH) est généralement présentée comme un moyen de normalisation de la formation.

 En cas de non-régulier, la valeur active peut augmenter ou diminuer après plusieurs niveaux:

```text
第 1 层：数值范围 [0, 1]
第 5 层：数值范围 [0, 100]
第 10 层：数值范围 [0, 10,000]
第 50 层：数值范围 [0, inf]
```

 Réunification à chaque couche de recentralement et d'accroissement de la valeur activée:

```math
\mathop{\mathrm{LayerNorm}}(x) = \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x) + \epsilon} \cdot \gamma + \beta
```

`epsilon`(habituellement pour 1e-5) empêcher toutes les valeurs actives de se produire simultanément à partir de zéro.`gamma`et `beta`让网络恢复它需要的任意尺度──

Cela permet de maintenir la valeur numérique de l'ensemble du réseau dans une zone de sécurité, tout en empêchant l'explosion de la température de propagation avant et contre.

### 常见机器学习数值缺陷(Common ML Numérique Bugs)

**缺陷：几个训练轮次后，损失变成 NaN。**
原因: la valeur logique devient trop grande, la softmax est trop élevée; ou le taux d'apprentissage est trop élevé, le pouvoir de se développer.
修复: utiliser stabilisé softmax (réduction de la valeur maximale), réduire le taux d'apprentissage, ajouter la taille de la taille).

**缺陷：损失停留在 log(num_classes)。**
原因: modèle sort approximativement de la probabilité moyenne.
修复: vérifier si l'étiquette de données est correcte, vérifier la fonction de perte de données, vérifier la régularité de la réaction.

**缺陷：验证准确率比预期低 1-3%。**
原因: Mixed precision non accompagnée de la vraie perte réduite.
修复: activation de l'opération de réduction de la perte de mouvement, ou de changement à l'opération de mouvement de mouvement16。

**缺陷：某些层的梯度范数为 0.0。**
原因: RéLU 神经元失活 ((所有输入都为负), ou flotter16 下溢。
修复: utiliser LeakyReLU ou GELU, utiliser gradience réduite, inspection权重初始化

**缺陷：模型在一个 GPU 上正常，在另一个上得到不同结果。**
原因: la séquence de l'élément de commande est incertaine.
修复: accepter小差异(1e-6), ou mettre en place `torch.use_deterministic_algorithms(True)`Il n'accepte pas la perte de vitesse.

**缺陷：损失计算中的 `exp()` 返回 `inf`。**
原因:未经减减最大值处理,就将原始逻辑值传给 `exp()`Il y a une autre.
修复: utilisation interne réalisée des techniques de contre-numéros et d'indices `torch.nn.functional.log_softmax()`Il y a une autre.

**缺陷：从 float32 切换到 float16 后训练发散。**
原因:float16 无法表示低于 6e-8 的梯度幅值,或高于 65,504 的激活值──
修复: utiliser avec le défaut de réduction de l'auto-mixte d'épreuve de précision mixte automatique, AMP), ou modifier l'utilisation de bfloat16。

```figure
logsumexp-stability
```

## 动手实现(Cachez-le)

### 第 1 步:演示浮点精度限制(Étape 1: démontrer les limites de précision du point flottant)

```python
print("=== Floating Point Precision ===")
print(f"0.1 + 0.2 = {0.1 + 0.2}")
print(f"0.1 + 0.2 == 0.3? {0.1 + 0.2 == 0.3}")
print(f"Difference: {(0.1 + 0.2) - 0.3:.2e}")
```

### 第 2 步: réaliser la simplicité avec un softmax stable

```python
import math

def softmax_naive(logits):
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def softmax_stable(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

safe_logits = [2.0, 1.0, 0.1]
print(f"Naive:  {softmax_naive(safe_logits)}")
print(f"Stable: {softmax_stable(safe_logits)}")

dangerous_logits = [100.0, 101.0, 102.0]
print(f"Stable: {softmax_stable(dangerous_logits)}")
# softmax_naive(dangerous_logits) 会返回 [nan, nan, nan]
```

### 第 3 步: réaliser un nombre et un indice stables

```python
def logsumexp_naive(values):
    return math.log(sum(math.exp(v) for v in values))

def logsumexp_stable(values):
    c = max(values)
    return c + math.log(sum(math.exp(v - c) for v in values))

safe = [1.0, 2.0, 3.0]
print(f"Naive:  {logsumexp_naive(safe):.6f}")
print(f"Stable: {logsumexp_stable(safe):.6f}")

large = [500.0, 501.0, 502.0]
print(f"Stable: {logsumexp_stable(large):.6f}")
# logsumexp_naive(large) 返回 inf
```

### 第 4 步: réaliser un交叉 stable (Étapes 4: mettre en œuvre une entropie croisée stable)

```python
def cross_entropy_naive(true_class, logits):
    probs = softmax_naive(logits)
    return -math.log(probs[true_class])

def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp
    return -log_prob

logits = [2.0, 5.0, 1.0]
true_class = 1
print(f"Naive:  {cross_entropy_naive(true_class, logits):.6f}")
print(f"Stable: {cross_entropy_stable(true_class, logits):.6f}")
```

### 第 5 étape: vérification de la qualité de l'échelle

```python
def numerical_gradient(f, x, h=1e-5):
    grad = []
    for i in range(len(x)):
        x_plus = x[:]
        x_minus = x[:]
        x_plus[i] += h
        x_minus[i] -= h
        grad.append((f(x_plus) - f(x_minus)) / (2 * h))
    return grad

def check_gradient(analytical, numerical, tolerance=1e-5):
    for i, (a, n) in enumerate(zip(analytical, numerical)):
        denom = max(abs(a), abs(n), 1e-8)
        rel_error = abs(a - n) / denom
        status = "OK" if rel_error < tolerance else "FAIL"
        print(f"  param {i}: analytical={a:.8f} numerical={n:.8f} "
              f"rel_error={rel_error:.2e} [{status}]")

def f(params):
    x, y = params
    return x**2 + 3*x*y + y**3

def f_grad(params):
    x, y = params
    return [2*x + 3*y, 3*x + 3*y**2]

point = [2.0, 1.0]
analytical = f_grad(point)
numerical = numerical_gradient(f, point)
check_gradient(analytical, numerical)
```

## 实际应用(Utilisez-le)

### 混合精度模拟 (simulation de précision mixte)

```python
import struct

def float32_to_float16_round(x):
    packed = struct.pack('f', x)
    f32 = struct.unpack('f', packed)[0]
    packed16 = struct.pack('e', f32)
    return struct.unpack('e', packed16)[0]

def simulate_bfloat16(x):
    packed = struct.pack('f', x)
    as_int = int.from_bytes(packed, 'little')
    truncated = as_int & 0xFFFF0000
    repacked = truncated.to_bytes(4, 'little')
    return struct.unpack('f', repacked)[0]
```

### - Je suis en train de faire une petite coupe.

```python
def clip_by_norm(gradients, max_norm):
    total_norm = math.sqrt(sum(g**2 for g in gradients))
    if total_norm > max_norm:
        scale = max_norm / total_norm
        return [g * scale for g in gradients]
    return gradients

grads = [10.0, 20.0, 30.0]
clipped = clip_by_norm(grads, max_norm=5.0)
print(f"Original norm: {math.sqrt(sum(g**2 for g in grads)):.2f}")
print(f"Clipped norm:  {math.sqrt(sum(g**2 for g in clipped)):.2f}")
print(f"Direction preserved: {[c/clipped[0] for c in clipped]} == {[g/grads[0] for g in grads]}")
```

### La détection de NaN/Inf

```python
def check_tensor(name, values):
    has_nan = any(math.isnan(v) for v in values)
    has_inf = any(math.isinf(v) for v in values)
    if has_nan or has_inf:
        print(f"WARNING {name}: nan={has_nan} inf={has_inf}")
        return False
    return True

check_tensor("good", [1.0, 2.0, 3.0])
check_tensor("bad",  [1.0, float('nan'), 3.0])
check_tensor("ugly", [1.0, float('inf'), 3.0])
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/numerical.py`文件 `code/numerical.ts`est une version portée de typeScript de la même fonction et de l'expression.

## 交付成果(Envoyez-le)

Le programme de formation
- `code/numerical.py`: contient une stabilisation de la douceur maxime, des contre-numéros et des indices, des intersections, des échelles de contrôle et des simulations de précision mixte
- `outputs/prompt-numerical-debugger.md`: pour le diagnostic des questions de NaN/Inf et de valeur

Ces stables réalisations seront à nouveau utilisées à la phase 3 de la construction du cycle de formation à la phase 4 de la réalisation du mécanisme d'attention à la fois.

## 练习(Les exercices)

1. **灾难性消减。**Utilisez float32 和朴素公式 $\mathbb{E}[x^2] - \mathbb{E}[x]^2$計算 [1000000.0, 1000001.0, 1000002.0] 的方差,再用 Welford 在线算法计算──将误差与真实方差(0.6667) 对比──

2. **寻找精度边界。**Trouver la valeur minimale correcte float32 dans Python `x`,使 `1.0 + x == 1.0`C'est la machine qui fait le test.`numpy.finfo(numpy.float32).eps`Une seule.

3. **对数和指数的边界情况。**Utilisation de l'épreuve`logsumexp_stable`函数: (a) 所有值相等; (b) 一个值远大于其余值; (c) 所有值都是很小的负数; (d) 1000) △验证它能在简单版本失败的情况下给出正确结果.

4. **检查神经网络层的梯度。** réaliser une ligne de couche `y = Wx + b` et son résolution contre direction ⋅ à une 3x2 权重矩阵, usage `numerical_gradient`验证正确性──

5. **损失缩放实验。**模拟 float16 训练: créer une échelle de mesure de [1e-9, 1e-3], se transformer en float16, la mesure se transforme en proportion de zéro── puis appliquer le perte de valeur réduite(乘以 1024), se transformer en float16, se réduire à nouveau, se réévaluer à nouveau en proportion de zéro−value──

### 提示(Des conseils)

**练习 1。**Dans le même temps,`np.float32`转换 ces trois valeurs, puis调用 `variance_naive`et `welford_variance`◊ float32 中接近 $10^{12}$La distance de valeur est supérieure à 1, donc les résultats prévus seront plus éloignés de 0,6667, tandis que les résultats Welford seront très proches.

**练习 2。**De `x = np.float32(1.0)`開始, dans la satisfaction `np.float32(1.0) + x != np.float32(1.0)`时不断减半──始终保持所有数值为 float32,然后将最后一个仍然能改变总和的值与 `numpy.finfo(numpy.float32).eps`(即 $2^{-23}$Il est également possible de faire des observations.

**练习 3。**Pour chaque résultat.$n$个相等的值 $c$, pour le résultat$c + \ln n$Pour une situation de grande valeur, le résultat approche cette valeur. Pour une valeur proche de -1000, le résultat approche.$-1000 + \ln n$, et `logsumexp_naive`Je reviendrai .`-inf`, parce que chaque indice est inférieur à 0.

**练习 4。**Pour les pertes$L$$y = Wx + b$, le poids$W$La température est la température de l'étage supérieur et la température de l'étage supérieur.$x$Les pertes de l'équipement sont en cours de développement.$W$ 调用 `numerical_gradient`Il a donné les deux résultats.`check_gradient`Il y a une autre.

**练习 5。**Utilisation `10 ** np.random.uniform(-9, -3, n)`Dans les mesures de taille, l'échantillonnage est effectué.`np.float16`转换──Float16 无法保留低于约 $6 \times 10^{-8}$La valeur de l'expérience est donc de 0, alors que la valeur de l'expérience est de 0,0 après 1024.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| IEEE 754 | “浮点标准” | 定义二进制浮点格式、舍入规则和特殊值（inf、nan）的国际标准。所有现代中央处理器（Central Processing Unit，CPU）与 GPU 都实现了它。 |
| 机器精度（Machine Epsilon） | “精度极限” | 给定浮点格式中，使 $1.0 + e \ne 1.0$ 成立的最小值 $e$。对 float32 约为 1.19e-7。 |
| 灾难性消减（Catastrophic Cancellation） | “减法导致精度损失” | 两个几乎相等的浮点数相减时，有效数字抵消，舍入噪声主导结果。 |
| 上溢（Overflow） | “数字太大” | 结果超出最大可表示值，变成 inf。exp(89) 会使 float32 上溢。 |
| 下溢（Underflow） | “数字太小” | 结果比最小可表示正数更接近零，变成 0.0。exp(-104) 会使 float32 下溢。 |
| 对数和指数技巧（Log-Sum-Exp Trick） | “先减去最大值” | 计算 $\log(\sum \exp(x))$ 时提出 $\exp(\max(x))$，防止上溢和下溢。用于 softmax、交叉熵与对数概率运算。 |
| 稳定 softmax（Stable Softmax） | “不会爆炸的 softmax” | 取指数前减去 $\max(\text{logits})$。结果在数值上相同，且不可能上溢。 |
| 梯度检查（Gradient Checking） | “验证反向传播” | 对比反向传播得到的解析梯度与有限差分得到的数值梯度，发现实现缺陷。 |
| 混合精度（Mixed Precision） | “Float16 前向，float32 反向” | 对速度关键运算使用低精度浮点数，对数值敏感运算使用高精度浮点数。典型加速比为 2-3 倍。 |
| 损失缩放（Loss Scaling） | “防止梯度下溢” | 反向传播前将损失乘以大常数，使梯度落在 float16 可表示范围内；更新权重前再除以同一常数。 |
| bfloat16 | “Brain 浮点格式（Brain Floating Point）” | Google 的 16 位格式，包含 8 位指数（与 float32 范围相同）和 7 位尾数（精度低于 float16）。训练时优先使用。 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 缩放梯度向量，使其范数不超过阈值，防止梯度爆炸破坏权重。 |
| 非数（Not a Number，NaN） | “不是一个数” | 未定义运算（0/0、inf-inf、sqrt(-1)）产生的特殊浮点值，会传播到所有后续算术运算中。 |
| 无穷大（Infinity，Inf） | “无穷大” | 上溢或除零产生的特殊浮点值，组合运算可能产生 NaN（inf - inf、inf * 0）。 |
| 数值梯度（Numerical Gradient） | “暴力求导” | 计算 $f(x+h)$ 与 $f(x-h)$，将差值除以 $2h$ 来近似导数。速度慢，但用于验证可靠。 |

## 延伸阅读(Profondir la lecture)

- [每个计算机科学家都应了解的浮点运算知识（Goldberg，1991）](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)Le contenu est complet mais complet.
- [混合精度训练（Micikevicius 等，2018）](https://arxiv.org/abs/1710.03740)NVIDIA  proposé float16  formation de la perte de capacité
- [AMP：自动混合精度（PyTorch 文档）](https://pytorch.org/docs/stable/amp.html):PyTorch 混合精度实用指南
- [bfloat16 格式（Google Cloud TPU 文档）](https://cloud.google.com/tpu/docs/bfloat16)Google Pourquoi Pourquoi TPU  Choisir ce format
- [Kahan 求和（维基百科）](https://en.wikipedia.org/wiki/Kahan_summation_algorithm): réduire les points de recherche et de réduction des écarts
