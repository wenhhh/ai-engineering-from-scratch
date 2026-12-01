# 优化器(Optimisateurs)

> La descente indique dans quelle direction aller, mais ne montre pas le décalage.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Utilisation de Python à partir de zéro pour réaliser SGD 带动量的 SGD 亚当 和亚当W 优化器
- 解释 Adam's偏差修正(Bias Correction) comment compenser entraînement début 0 initiale
- Dans la même mission, démontrer AdamW pourquoi il est mieux que avec L2
- Pour le transformateur,CNN,GAN et micro modifier choisir l'optimisateur adapté à l'optimisation par défaut

## 问题(Le problème)

Vous avez calculé le gradient, vous savez que le niveau de poids doit être réduit à 0,003 pour réduire les pertes. Mais 0,003 est-il une unité de poids réduit?

Le taux d'apprentissage normal est le même pour chaque étape de chaque paramètre:$w = w - \text{lr} \cdot \text{gradient}$ Cela pose trois problèmes, rendant difficile l'entraînement réel du réseau neuronal

La dégradation est très rare, comme une plage de plat, plus comme une vallée étroite. La dégradation se fait dans la direction de la vallée, et non dans la direction de la vallée.

Deuxièmement, tous les paramètres utilisent le même taux d'apprentissage illégalement. Certains sont encore en phase de défaillance précoce, d'autres ont besoin de petits changements.

Troisième est le point de la selle (en anglais: saddle point) ◦ Dans la surface de la courbe de la perte de hauteur, il y a une grande échelle qui approche de zéro dans la zone plate.

Adam a résolu les trois problèmes. Il maintient deux moyennes mobiles pour chaque paramètre: moyenne gradiente (motion, traitement de la vibration) et moyenne de gradient (équivalent à la moyenne de la gradience) en combinant les quelques étapes de correction des déviations, il peut résoudre 80% des problèmes avec des superparamètres par défaut.

## 概念(Le concept)

### 随机梯度下降(La descente du gradient stochastique,SGD)

Le plus simple des optimisateurs.

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 signifie utiliser des données de la taille de chaque élément de la population (en petits volumes) pour évaluer la température, et non l'ensemble de la population.

Le taux d'apprentissage est le seul paramètre de régulation. Le taux de formation trop élevé entraîne une perte de temps, le taux de formation trop bas. La valeur optimale dépend de la structure, des données, de la taille du lot et du stade de formation actuel.

### - Je suis en train de vous dire.

La métaphore du petit ball roll down mountain slope, bien que souvent utilisée, est très exacte.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

Beta (habituellement 0,9) contrôle le nombre de conservation historique.$\beta = 0.9$时,动量大致对应 la dernière moyenne de 10 degrés$1 / (1 - 0.9) = 10$)。

C'est pourquoi on peut résoudre les oscillations: accumulation de la gradience de direction, accumulation de la gradience de direction, accélération de la gradience de direction.

 Value réelle: sur le plan des pertes en mauvais état, SGD unique peut nécessiter 10 000 étapes; dans le même problème,带动量 SGD($\beta = 0.9$) ne nécessite généralement que 3 000 à 5 000 pas.

### 均方根传播 (RMSProp)

La première méthode de l'apprentissage de l'auto-adaptation par paramètre vraiment efficace, proposée par Hinton dans le cours Coursera, n'a jamais été publiée officiellement.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪 gradiente de moyenne de déplacement par carré ◦ la gradience continue plus de paramètres à l'exclusion de plus de nombres, le taux d'apprentissage efficace est plus petit; les paramètres de gradiente plus petits à l'exclusion de plus de nombres, le taux d'apprentissage efficace est plus grand ◦

Cela a résolu le problème du taux d'apprentissage de tous les paramètres.

Epsilon (habituellement pour 1e-8) empêche les paramètres de ne pas être renouvelés lorsque le débit est de zéro.

### Adam:动量加 RMSProp ((Adam: Momentum + RMSProp)

Adam a combiné deux types de pensées, pour chaque paramètre, deux indices de moyenne mobile:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**Il est souvent question de la plupart des explications négligées.$m_1 = (1 - \beta_1) \cdot \text{gradient}$Il y a une autre.$\beta_1 = 0.9$Il n'y a que ça.$0.1 \cdot \text{gradient}$, ,0x, parce que la moyenne mobile n'a pas encore été prévue.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

La première étape$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100步,$(1 - 0.9^{100})$La différence de correction est importante à l'origine à environ 10 étapes, à environ 50 étapes après.

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

Adam 默认值:$\text{lr} = 0.001$- Je suis là.$\beta_1 = 0.9$- Je suis là.$\beta_2 = 0.999$- Je suis là.$\epsilon = 10^{-8}$ Ces valeurs par défaut s'appliquent à 80% des problèmes  ne fonctionne pas, d'abord, ensuite.$\beta_2$, presque pas besoin de modifier$\beta_1$Ou $\epsilon$Il y a une autre.

### AdamW: correctement fait

L2 L' équilibre vers la perte$\lambda w^2$ Dans le DGS ordinaire, ce prix équivaut à une diminution du poids (Peace de poids), c'est-à-dire à chaque étape de la diminution du poids.$\lambda w$Mais chez Adam, cette relation de prix n'est pas fondée.

Loshchilov et Hutter ont compris que, après avoir ajouté L2 à la perte, le taux d'apprentissage de l'adaptation à l'Adam s'accroît également. Les paramètres de la différence de la différence de la différence de la différence de la différence de la différence obtiennent moins de la différence, les paramètres de la différence de la différence obtiennent plus.

AdamW a résolu ce problème directement après la mise à jour d'Adam:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) n'est pas réduit par les facteurs d'adaptation d'Adam, chaque paramètre se réduit en proportion.

Ceci semble être un petit détail, en fait non. Dans presque toutes les tâches, AdamW est plus efficace que Adam + L2. Il est utilisé dans les PyTorch pour former les transformateurs, les modèles de diffusion et les systèmes d'optimisation par défaut de la plupart des architectures modernes.

### Le taux d'apprentissage: le plus important hyperparamètre)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

Il suffit de modifier un surparamètre, de modifier le taux d'apprentissage, de modifier le taux d'apprentissage 10 fois plus que toute décision architecturale que vous prenez.

- SGD:lr = 0,01 à 0,1
- Adam/AdamW:lr = 1e-4 à 3e-4
- 微调预训练模型:lr = 1e-5 à 5e-5
- Rate d'apprentissage préchauffée: 1 à 10% des progrès réalisés

### 优化器对比(Compariation optimisateur)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### C'est le cas de chaque optimisateur.

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(Cachez-le)

### 步骤 1: ordinary SGD(Étapes 1: SGD de vanille)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2: Avec le momentum de la SGD

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:Adam(Étapes 3: Adam)

```python
import math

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

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4: AdamW(Étapes 4: AdamW)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### 步骤 5: entraînement contre le niveau de comparaison

Dans le rondeur de données de la 5e classe, utilisez quatre systèmes d'optimisation pour former le même réseau à deux niveaux, comparer les situations de réception.

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Utilisez-le)

PyTorch  Optimisation des paramètres de traitement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

Le modèle fixe est: zéro_grade, avance, perte, retour à la suite, clip, étape, calendrier, etc.

Pour CNN, de nombreux praticiens préfèrent encore la portée de SGD (lr=0,1、momentum=0,9、weight_decay=1e-4), associé à la régularisation des échelles ou des cordes.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-optimizer-selector.md`: Pour le choix de l'architecture adaptée à l'optimisation et le taux d'apprentissage

## 练习(Les exercices)

1. 实现 Nesterov 动量, dans la position précédente$w - \text{lr} \cdot \beta v$) et non la température de calcul de la position actuelle.

2. 实现学习率预热调度: le nombre de séances d'entraînement des 10% précédents passe de 0 线性升至 max_lr, les séances de recul de cords diminuent à 0 ⋅ par rapport à Adam avec préchauffement et non avec préchauffement, la mesure atteint 90% 准确率分别需要多少轮

3. Tracer le taux d'apprentissage efficace de chaque paramètre dans l'entraînement Adam:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ Le tableau 10 ̊50 ̊200 étapes de répartition du taux d'apprentissage efficace ◊ Tous les paramètres sont-ils mis à jour à la même vitesse ?

4. 实现 selon l'ensemble des échelons de taille  Gradient Clipping), le maximum de la échelle de taille est de 1,0── utiliser un taux d'apprentissage élevé  Adam's lr=0,01)  Faire des séances de taille et de taille séparément  Utiliser 10   随机种子, dans les deux cas statistiques                                                                                                                                                                                                                   

5. Dans le réseau de grande puissance comparé Adam et AdamW── sera la propriété de la puissance initiale à [-5, 5] dans la valeur de l'ensemble, loin de la portée normale── définir le poids_décaissement=0,1, entraînement 200 rounds── dessiner deux types d'optimisation pendant l'entraînement L2 范数, AdamW 应更快缩减权重──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Profondir la lecture)

- Kingma 与 Ba,Adam:一种随机优化方法 (Adam: Une méthode pour l'optimisation stochastique)(2014):Adam 原始论文,包含收分析和偏差修正推导
- Loshchilov et Hutter,解权重衰减正则化(Découpled Weight Decay Regularization)(2017): preuve L2 正则化与权重衰减在亚当中不等价,并提出亚当W
- Smith, pour le cycle de l'apprentissage de la formation de réseaux neuraux (Rate cyclique d'apprentissage pour les réseaux neuraux de formation)(2017): proposer un cycle de l'apprentissage à la fois test et cycle de la régulation, sans avoir besoin de régler le taux de l'apprentissage fixe
- Ruder, 梯度下降优化算法概述(Un aperçu des algorithmes d'optimisation de la descente graduelle) (2016): couvre diverses variantes d'optimisation, comprend une explication claire à la comparaison et une explication directe
