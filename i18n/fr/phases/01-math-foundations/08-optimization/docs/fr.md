# 优化(optimisation)

> La formation du réseau neural, c'est à chercher le point le plus bas de la vallée.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- De la 0 réaliser la normale gradiente descendante (GD) 带动量的随机梯度下降 (Stochastic Gradient Descent,SGD) et Adam
- Comparer l'optimisation dans la fonction Rosenbrock  réception situation, expliquer Adam pourquoi chaque pouvoir auto-adaptation ajustement taux d'apprentissage
- 区分凸与非凸损曲面, expliquer 点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热), améliorer la stabilité de l'entraînement

## 问题(Le problème)

Vous avez une fonction de perte, elle vous dit combien le modèle est mal. Vous avez une tendance, elle vous dit dans quelle direction la perte augmentera.

La méthode la plus directe est simple: déplacer le long de la échelle en direction inverse, avec un nombre de degrés de croissance, puis répéter. C'est le degré de croissance, et il est efficace. Mais le taux de croissance est trop grand, va directement au fond de la vallée, et se rebondit sur les deux côtés.

Chaque optimisateur de l'apprentissage en profondeur répond à la même question: comment arriver plus rapidement et plus fiablement au fond du trou ?

## 概念(Le concept)

### 优化的含义(Que signifie l'optimisation)

优化是寻找使函数最小化 (或最大化) 的输入值――在机器学习中,函数是损失,输入是模型权重――训练就是优化――

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### Normalement, la baisse de la fréquence est de la taille moyenne.

C'est l'optimisateur le plus simple. Il compute la perte de poids par rapport à chaque échelle de poids, le poids se déplace dans le sens inverse de chaque échelle, et le taux d'apprentissage se réduit à un rythme de croissance.

```math
w = w - \text{lr} \cdot \text{gradient}
```

C'est tout l'algorithme, une seule ligne.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### Le taux d'apprentissage: le plus important hyperparamètre)

Rate d'apprentissage) contrôler le processus, décider de tous les aspects du processus.

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

Il n'y a pas de formule qui puisse donner directement un taux d'apprentissage adapté, il faut le chercher par expérience.

### SGD、 lot et petit lot(SGD contre lot contre mini lot)

Normalement, la température descend en fonction de la quantité de données calculée à chaque mise à jour, appelée la température descendante du lot.

随机梯度下降(SGD) est calculé sur un seul échantillon de l'échantillon, puis immédiatement mis à jour.

│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

Le bruit de l'entraînement de SGD et de la formation de petite quantité n'est pas une défaillance.

### 动量:滚下山坡的球(Momentum: la balle qui roule en descente)

Si la tendance des échelons revient à s'élever dans la vallée étroite, les avances vont être très lentes.

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

On peut le comparer à une boule qui roule en descendant de la montagne: elle ne se retrouve pas à chaque élévation, elle s'arrête et redémarre, mais accumule en même temps sa vitesse de mouvement.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`(habituellement à 0,9) contrôle conserve beaucoup de temps.

### Adam: taux d'apprentissage adaptatif)

Les différents poids nécessitent des taux d'apprentissage différents. Rarement on obtient des poids de grande échelle, il faut faire des pas plus grands quand on les rencontre finalement.

Adam (estimation de l'adaptation) pour chaque poids de suivi de deux quantités:

1. Un premier moment,$m$): gradience de la moyenne de mouvement
2. Deuxième instant,$v$): moyenne de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

Le problème est que vous avez été éliminé.`sqrt(v_hat)` Grande échelle de résistance à la déformation en grand nombre, petite échelle de résistance à la déformation en petit nombre, et ainsi chaque poids obtient son propre taux d'apprentissage de l'adaptation.

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8`• Ces valeurs de référence sont efficaces pour la plupart des problèmes

### Capacité de formation (en anglais seulement)

Le taux d'apprentissage fixe est un décalage.

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸(convexe contre non convexe)

凸函数(Convex Function) n'a pas de limite de valeur: chaque limite de valeur est la limite de valeur totale. Pour les valeurs minimales de la fonction de la convexe, le taux d'apprentissage est assez faible, le degré de baisse est atteint.$f(x) = x^2$Cette seconde fonction est une fonction de coupe, dont la valeur minimale est unique.

La fonction de perte du réseau ne se présente pas comme une fonction de perte de valeur, elle contient de nombreux points et zones de perte de valeur.

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

En pratique, la perte de la valeur maximale locale du réseau neural de haute taille est un problème très rare. La perte de la valeur maximale locale de la plupart des sites est proche de la valeur minimale totale.

### 损失曲面可视化 (perte de la visualisation du paysage)

La perte de poids est une fonction de propriété. Pour un modèle de 100 millions de poids, la perte de poids est située dans un espace de 1 000 001 dimensions.

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

La capacité de généralisation de la valeur extrême est plus faible que la capacité de généralisation de la valeur extrême est meilleure. C'est aussi l'une des raisons pour lesquelles la SGD de la capacité de généralisation est toujours supérieure à celle d'Adam au taux de précision des tests finaux: son bruit empêche l'optimisateur de rester au milieu de la valeur extrême.

```figure
gradient-descent
```

## 动手实现(Cachez-le)

### 第 1 步: définir une fonction de test

La fonction Rosenbrock est la base de l'optimisation classique. Sa valeur minimale se trouve (1, 1), située dans une vallée étroite.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第 2 步: ordin ordin ordin梯度下降(Étapes 2: descente du gradient de la vanille)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第 3 步:带动量 SGD(Étapes 3: SGD avec dynamique)

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### Il est le premier homme à avoir été tué.

```python
class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第 5 步:运行并比较(Étapes 5: Exécuter et comparer)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:Adam 收最快──带动量 SGD 路径更平滑──普通 GD 沿狭山谷缓慢前进──

## 实际应用(Utilisez-le)

En pratique, ils sont responsables de la taille de la machine, de la décharge de poids, de la taille du graphiste et du processeur de graphisme.

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- Depuis Adam, la plupart des problèmes ne sont pas réglés.
- Il faut un taux de précision optimal et pouvoir investir davantage dans le coût de modification, en passant à la SGD de la capacité de production (LR = 0,01, momentum = 0,9):
- Transformer utilise AdamW(带解权重衰减的Adam)
-  entraînement plus de plusieurs fois, toujours utilisant la modification du taux d'apprentissage
-  entraînement instable réduit le taux d'apprentissage, entraînement lent améliore le taux d'apprentissage―

## 交付成果(Envoyez-le)

Le cours de l'écriture de la langue de l'écriture`outputs/prompt-optimizer-guide.md`Il y a une autre.

Les classes d'optimisateurs construites ici seront à nouveau utilisées à la phase 3 du train de zéro du réseau neuronal.

## 练习(Les exercices)

1. **学习率扫描。**Les classes suivantes sont classées en fonction de la fonction Rosenbrock:

2. **动量比较。**Résumé: Le débit de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la

3. **逃离鞍点。**定义函数  définir une fonction$f(x, y) = x^2 - y^2$(original point pour 点) 〜 de (0,01, 0.01) 开始, comparer le GD normal 带动量的 SGD 和 Adam's behavior──哪个能逃离点?

4. **实现学习率衰减。**Pour la réduction des taux de déclin:`lr = lr_0 * 0.999^step` Comparer les conditions de réception des fonctions Rosenbrock avec celles de déclin de l'utilisation.

### 提示(Des conseils)

**练习 1。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `GradientDescent(lr=...)`, et le transmettra à`optimize`(配合 `rosenbrock`et `rosenbrock_gradient`)― Les pertes de la distribution se sont accrues ou sont devenues`nan`; la valeur minimale se situe $(1, 1)$, la perte est de 0.

**练习 2。**Pour chaque valeur de création`SGDMomentum(momentum=m)`, et enregistrer les pertes de chaque étape.`find_convergence_step`Comparer la vitesse de réception, et observer si des pertes ont été enregistrées sur la surface et la surface pour juger de la situation de l'écoulement.

**练习 3。**- Je suis en train de faire une petite histoire.$(2x, -2y)$, à partir de (0.01, 0.01)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    $y$: capable de fuir des points de l'optimisation va faire$\lvert y \rvert$Il est devenu très grand.

**练习 4。**Dans le`GradientDescent`中保存 `lr_0`Et le compteur de chiffres, et il`step`Nombre de personnes`lr = lr_0 * 0.999 ** step`◊ le taux d'apprentissage des 0 et 1000 étapes; il doit être basé sur`lr_0`Descendre à environ$0.37 \times \text{lr}_0$Il y a une autre.

## 关键术语(Conditions clés)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(Profondir la lecture)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- Toutes les caractéristiques
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- la visibilité des interactions dans le domaine de la mobilité
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- Adam, le premier livre, une simple lecture
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)-   présenter des travaux de pointe et de grande valeur
