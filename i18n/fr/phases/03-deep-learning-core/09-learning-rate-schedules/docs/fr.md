# Le taux d'apprentissage est le taux de réchauffement.

> Le seul paramètre le plus important est le taux d'apprentissage. Ce n'est pas une structure, ce n'est pas un ensemble de données, ce n'est pas une fonction active.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers），第 03.08 课（权重初始化，Weight Initialization）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la réalisation de zéro恒定、阶段衰减、余弦退火、预热加余弦以及单周期(1 cycle)
- 演示学习率选择的三种失效模式:发散 (over high) 停滞 (over low) ainsi que de la réaction (over high)
- Expliquer pourquoi il faut préchauffer (warmup) et comment préchauffer pour établir une formation précoce
- Comparer les cinq modes de réception sur la même tâche, choisir le programme approprié pour un budget de formation donné

## 问题(Le problème)

Le taux d'apprentissage est de 0,1, le taux de formation est de 0,1, le taux de formation est de 0,3, le taux de perte de formation est de 0,0001, le taux de progression est de 0,000, le taux de progression est de 0,00, le taux de progression est de 0,01, le taux de progression est de 0,01, le taux de perte de formation est de 0,01, le taux de perte de formation est de 0,01, le taux de perte de formation est de 0,01, le taux de perte de formation est de 0,01, le taux de perte de formation est de 0,01, le taux de perte de perte de formation est de 0,01, le taux de perte de perte est de 0,01, le taux de perte de perte est de 0,01, le taux de perte est de 0,01, le taux de perte est de 0,03, le taux de perte est de 0,03, le taux de perte est de 0,03, le taux de perte est de 0,03, le taux de perte est de 0,03, le taux de perte de perte est de 0,03, le taux de perte de perte est de 0,03, le taux de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de perte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte de parte est.

Le taux d'apprentissage optimal n'est pas un nombre constant, mais il change avec l'entraînement.

过去三年发表的每个主要模型都使用学习率调度──Llama 3 使用峰值 lr=3e-4、2000步预热,再余弦衰减至3e-5──GPT-3 使用 lr=6e-4,在前3.75亿词元上预热──

Vous devez comprendre la modulation, car la valeur par défaut ne correspond pas nécessairement à votre problème.

## 概念(Le concept)

### 恒定学习率(Taux d'apprentissage constant)

Le plus simple est de choisir un nombre, chaque étape est utilisée.

```math
\text{lr}(t) = \text{lr}_0
```

Il est très rare de trouver un meilleur résultat: soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la période de formation, soit sur la durée de formation, soit sur la durée de formation, soit sur la durée de la durée de l'une durée de l'une heure, soit la durée de l'une ou la durée de l'une ou la durée de l'une ou la durée de l'année à l'année à venir, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit la suivante, soit, soit la suivante, soit, soit la suivante, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit, soit,

### 阶梯衰减 (étape déclin)

La méthode traditionnelle de ResNet 时代, en moyenne, réduit le taux d'apprentissage en rotation fixe, généralement de 10 fois.

```math
\text{lr}(t) = \text{lr}_0 \cdot \gamma^{\lfloor \text{epoch} / \text{step\_size} \rfloor}
```

$\gamma = 0.1$La taille de la ligne de résistance est de 30 à 30 roues.

 le problème est le meilleur temps de déclin en fonction du ensemble de données et de l'architecture un autre problème est le besoin de réorganiser le temps de déclin un changement soudain, le taux d'apprentissage peut entraîner des pertes de pointe

### - Je suis un peu dégoûté.

沿余弦曲线 de la plus grande apprentissage rate de l'appliqué déclin à la valeur minimale:

```math
\text{lr}(t) = \text{lr}_{\min} + 0.5 \cdot (\text{lr}_{\max} - \text{lr}_{\min}) \cdot \left(1 + \cos\left(\frac{\pi t}{T}\right)\right)
```

Parmi eux $t$Pour le nombre de passages,$T$Pour le nombre total.

$t=0$时,余弦项为 1, donc $\text{lr} = \text{lr} _{\max}$Le dépôt de la commission$t=T$时,余弦项为 -1, donc $\text{lr} = \text{lr} _{\min}$: Début de la déclination, milieu de la accélération, fin de la déclination, reprise de la décélération:

C'est le principe de la plupart des tâches de formation moderne.$\text{lr} _{\max}$et $\text{lr} _{\min}$En dehors, aucun superparamètre n'a besoin de régulation.

### Pourquoi commencer petit ?

Adam et d'autres modèles d'optimisation de l'adaptation sont des estimations de la moyenne et de la différence de la mobilité.

预热解决了这一点. 预热解决了这一点. 预热解决了这一点. 预热解决了这一点.$N$步线性升至 $\text{lr}_{\max}$ lorsque le taux d'apprentissage est atteint, la statistique d'Adam est stable

```math
\text{lr}(t) = \text{lr}_{\max} \cdot \frac{t}{\text{warmup\_steps}} \quad \text{for } t < \text{warmup\_steps}
```

Le nombre de préchauffements est de 1 à 5% du nombre total de séances de formation.

### 线性预热加余弦衰减(Réchauffement linéaire + déclin cosyin)

现代默认方案:先线性升高,再余弦衰减:

```
if t < warmup_steps:
    lr(t) = lr_max * (t / warmup_steps)
else:
    progress = (t - warmup_steps) / (total_steps - warmup_steps)
    lr(t) = lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))
```

Llama、GPT、PaLM 和多数现代 Transformer 都使用它──预热防止早期不稳定,余弦衰减使模型落在良好的最小值──

### 单周期策略(1 cycle Politique)

Leslie Smith a découvert en 2018 que la première moitié de l'entraînement allait faire passer le taux d'apprentissage de bas à haut, la seconde moitié de la période de reprise à bas.

理論是: taux d'apprentissage élevé vers l'optimisation des voies de l'intégration du bruit, risquées à la régularisation (régularisation) 作用──升高阶段让模型探索更多损失曲面,找到更好的盆地 (bassin) ;;降低阶段则在找到的最佳盆地精细优化──

```
阶段 1（0 到 T/2）：学习率从 lr_max/25 升至 lr_max
阶段 2（T/2 到 T）：学习率从 lr_max 降至 lr_max/10000
```

固定计算预算下,1 cycle 往往比余弦退火训练更快──代价是必须提前知道总步数──

### 调度形状(Formes de l'annexe)

```mermaid
graph LR
    subgraph "恒定（Constant）"
        C1["lr"] --- C2["lr"] --- C3["lr"]
    end

    subgraph "阶梯衰减（Step Decay）"
        S1["0.1"] --- S2["0.1"] --- S3["0.01"] --- S4["0.001"]
    end

    subgraph "余弦退火（Cosine Annealing）"
        CS1["lr_max"] --> CS2["缓慢"] --> CS3["陡峭"] --> CS4["lr_min"]
    end

    subgraph "预热加余弦（Warmup + Cosine）"
        WC1["0"] --> WC2["lr_max"] --> WC3["余弦"] --> WC4["lr_min"]
    end
```

### 决策流程图(Caffeur de débit de décision)

```mermaid
flowchart TD
    Start["选择学习率调度"] --> Know{"知道训练<br/>总步数吗？"}

    Know -->|"是"| Budget{"计算预算？"}
    Know -->|"否"| Constant["使用恒定学习率<br/>配合手动衰减"]

    Budget -->|"大（数天/数周）"| WarmCos["预热加余弦衰减<br/>（Llama/GPT 默认）"]
    Budget -->|"小（数小时）"| OneCycle["单周期策略（1cycle）<br/>（收敛最快）"]
    Budget -->|"中等"| Cosine["余弦退火<br/>（稳妥默认）"]

    WarmCos --> Warmup["预热 = 步数的 1-5%"]
    OneCycle --> FindLR["通过学习率范围测试找 lr_max"]
    Cosine --> MinLR["设置 lr_min = lr_max / 10"]
```

### 已发表模型的实际数值(Nombres réels de modèles publiés)

```mermaid
graph TD
    subgraph "已发表的学习率配置"
        L3["Llama 3 (405B)<br/>峰值：3e-4<br/>预热：2000 步<br/>调度：余弦衰减至 3e-5"]
        G3["GPT-3 (175B)<br/>峰值：6e-4<br/>预热：375M 词元<br/>调度：余弦衰减至 0"]
        R50["ResNet-50<br/>峰值：0.1<br/>无预热<br/>调度：第 30、60、90 轮阶梯衰减 x0.1"]
        B["BERT (340M)<br/>峰值：1e-4<br/>预热：10K 步<br/>调度：线性衰减"]
    end
```

```figure
lr-schedule
```

## 动手实现(Cachez-le)

### 步骤 1:调度函数(Étapes 1: Les fonctions de l'horaire)

Chaque fonction reçoit le nombre de pas précédents, retour au taux d'apprentissage de ce pas.

```python
import math


def constant_schedule(step, lr=0.01, **kwargs):
    return lr


def step_decay_schedule(step, lr=0.1, step_size=100, gamma=0.1, **kwargs):
    return lr * (gamma ** (step // step_size))


def cosine_schedule(step, lr=0.01, total_steps=1000, lr_min=1e-5, **kwargs):
    if step >= total_steps:
        return lr_min
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * step / total_steps))


def warmup_cosine_schedule(step, lr=0.01, total_steps=1000, warmup_steps=100, lr_min=1e-5, **kwargs):
    if total_steps <= warmup_steps:
        return lr * (step / max(warmup_steps, 1))
    if step < warmup_steps:
        return lr * step / warmup_steps
    progress = (step - warmup_steps) / (total_steps - warmup_steps)
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * progress))


def one_cycle_schedule(step, lr=0.01, total_steps=1000, **kwargs):
    mid = max(total_steps // 2, 1)
    if step < mid:
        return (lr / 25) + (lr - lr / 25) * step / mid
    else:
        progress = (step - mid) / max(total_steps - mid, 1)
        return lr * (1 - progress) + (lr / 10000) * progress
```

### 步骤 2: voir l'ensemble des horaires

打印文本图, montrer comment les différentes réglages changent avec la formation.

```python
def visualize_schedule(name, schedule_fn, total_steps=500, **kwargs):
    steps = list(range(0, total_steps, total_steps // 20))
    if total_steps - 1 not in steps:
        steps.append(total_steps - 1)

    lrs = [schedule_fn(s, total_steps=total_steps, **kwargs) for s in steps]
    max_lr = max(lrs) if max(lrs) > 0 else 1.0

    print(f"\n{name}:")
    for s, lr_val in zip(steps, lrs):
        bar_len = int(lr_val / max_lr * 40)
        bar = "#" * bar_len
        print(f"  Step {s:4d}: lr={lr_val:.6f} {bar}")
```

### 步骤 3: train网络(Étapes 3: Réseau de formation)

Utilisation du même réseau simple à deux couches et ensemble de données en forme de rouleau que les cours précédents, mais maintenant modification de la régulation.

```python
import random


def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def relu(x):
    return max(0.0, x)


def relu_deriv(x):
    return 1.0 if x > 0 else 0.0


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


def train_with_schedule(schedule_fn, schedule_name, data, epochs=300, base_lr=0.05, **kwargs):
    random.seed(0)
    hidden_size = 8
    total_steps = epochs * len(data)

    std = math.sqrt(2.0 / 2)
    w1 = [[random.gauss(0, std) for _ in range(2)] for _ in range(hidden_size)]
    b1 = [0.0] * hidden_size
    w2 = [random.gauss(0, std) for _ in range(hidden_size)]
    b2 = 0.0

    step = 0
    epoch_losses = []

    for epoch in range(epochs):
        total_loss = 0
        correct = 0

        for x, target in data:
            lr = schedule_fn(step, lr=base_lr, total_steps=total_steps, **kwargs)

            z1 = []
            h = []
            for i in range(hidden_size):
                z = w1[i][0] * x[0] + w1[i][1] * x[1] + b1[i]
                z1.append(z)
                h.append(relu(z))

            z2 = sum(w2[i] * h[i] for i in range(hidden_size)) + b2
            out = sigmoid(z2)

            error = out - target
            d_out = error * out * (1 - out)

            for i in range(hidden_size):
                d_h = d_out * w2[i] * relu_deriv(z1[i])
                w2[i] -= lr * d_out * h[i]
                for j in range(2):
                    w1[i][j] -= lr * d_h * x[j]
                b1[i] -= lr * d_h
            b2 -= lr * d_out

            total_loss += (out - target) ** 2
            if (out >= 0.5) == (target >= 0.5):
                correct += 1
            step += 1

        avg_loss = total_loss / len(data)
        accuracy = correct / len(data) * 100
        epoch_losses.append(avg_loss)

    return epoch_losses
```

### 步骤 4: Comparez tous les horaires)

Utiliser le même réseau pour chaque formation de régulation, comparer les pertes et les comportements de réception.

```python
def compare_schedules(data):
    configs = [
        ("Constant", constant_schedule, {}),
        ("Step Decay", step_decay_schedule, {"step_size": 15000, "gamma": 0.1}),
        ("Cosine", cosine_schedule, {"lr_min": 1e-5}),
        ("Warmup+Cosine", warmup_cosine_schedule, {"warmup_steps": 3000, "lr_min": 1e-5}),
        ("1cycle", one_cycle_schedule, {}),
    ]

    print(f"\n{'Schedule':<20} {'Start Loss':>12} {'Mid Loss':>12} {'End Loss':>12} {'Best Loss':>12}")
    print("-" * 70)

    for name, schedule_fn, extra_kwargs in configs:
        losses = train_with_schedule(schedule_fn, name, data, epochs=300, base_lr=0.05, **extra_kwargs)
        mid_idx = len(losses) // 2
        best = min(losses)
        print(f"{name:<20} {losses[0]:>12.6f} {losses[mid_idx]:>12.6f} {losses[-1]:>12.6f} {best:>12.6f}")
```

### 步骤 5: taux d'apprentissage trop élevé ou trop bas

演示三种情况:过高(发散)、过低(缓慢爬行) ainsi que恰当──

```python
def lr_sensitivity(data):
    learning_rates = [1.0, 0.1, 0.01, 0.001, 0.0001]

    print("\nLR Sensitivity (constant schedule, 100 epochs):")
    print(f"  {'LR':>10} {'Start Loss':>12} {'End Loss':>12} {'Status':>15}")
    print("  " + "-" * 52)

    for lr in learning_rates:
        losses = train_with_schedule(constant_schedule, f"lr={lr}", data, epochs=100, base_lr=lr)
        start = losses[0]
        end = losses[-1]

        if end > start or math.isnan(end) or end > 1.0:
            status = "DIVERGED"
        elif end > start * 0.9:
            status = "BARELY MOVED"
        elif end < 0.15:
            status = "CONVERGED"
        else:
            status = "LEARNING"

        end_str = f"{end:.6f}" if not math.isnan(end) else "NaN"
        print(f"  {lr:>10.4f} {start:>12.6f} {end_str:>12} {status:>15}")
```

## 实际应用(Utilisez-le)

PyTorch est en train de`torch.optim.lr_scheduler`Le groupe de travail:

```python
import torch
import torch.optim as optim
from torch.optim.lr_scheduler import CosineAnnealingLR, OneCycleLR, StepLR

model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1))
optimizer = optim.Adam(model.parameters(), lr=3e-4)

scheduler = CosineAnnealingLR(optimizer, T_max=1000, eta_min=1e-5)

for step in range(1000):
    loss = train_step(model, optimizer)
    scheduler.step()
```

预热加余弦 peut être utilisé lambda 调度器, ou HuggingFace 的 `get_cosine_schedule_with_warmup`- Le numéro de la liste:

```python
from transformers import get_cosine_schedule_with_warmup

scheduler = get_cosine_schedule_with_warmup(
    optimizer,
    num_warmup_steps=2000,
    num_training_steps=100000,
)
```

En utilisant la fonction HuggingFace, il est utilisé pour les mouvements de 3 à 5% du nombre total de mouvements.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-lr-schedule-advisor.md`: selon le train de configuration recommandé adapté taux d'apprentissage de la régulation et de l'excès de paramètres

## 练习(Les exercices)

1. 实现指数衰减 (décalage exponentiel):$\text{lr}(t) = \text{lr}_0 \cdot \gamma^t$, parmi lesquels $\gamma = 0.999$                                                                                                                                                                                                                                                              

2. 实现学习率范围测试(LR Range Test, Leslie Smith): entraîner des centaines de étapes, tout en augmentant le taux d'apprentissage de 1e-7 à 1e-7e.

3. Utilisez l'entraînement préchauffé à chaleur accrue, séparément, pour trouver le temps de formation le plus stable.

4. 实现带热重启的余弦退火(SGDR): chaque année$T$步将学习率 Retour à la mise en place $\text{lr}_{\max}$, recommence à décliner.

5. Construire un régulateur, contrôler la formation de la perte, passer automatiquement de la préchauffure à la balance pendant la perte stable, et réduire la charge pendant une longue période.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “模型学得多快” | 乘以梯度以确定参数更新大小的标量 |
| 调度（Schedule） | “随时间改变学习率” | 将训练步数映射到学习率、旨在优化收敛的函数 |
| 预热（Warmup） | “从小学习率开始” | 前 $N$ 步将学习率从接近零线性升至目标值，以稳定优化器统计 |
| 余弦退火（Cosine Annealing） | “平滑衰减学习率” | 训练期间沿余弦曲线将学习率从 $\text{lr} _{\max}$ 降至 $\text{lr} _{\min}$ |
| 阶梯衰减（Step Decay） | “在里程碑降低学习率” | 每隔固定轮次将学习率乘以一个因子，通常为 0.1 |
| 单周期策略（1cycle Policy） | “先升后降” | Leslie Smith 提出的学习率单周期升降方法，用于更快收敛 |
| 学习率范围测试（LR Range Test） | “找出最佳学习率” | 短暂训练并不断提高学习率，找出损失开始发散的值 |
| 带热重启的余弦调度（Cosine with Warm Restarts） | “重置再重复” | 定期将学习率重置为 $\text{lr} _{\max}$，然后再次衰减（SGDR） |
| 最小学习率（Eta Min） | “学习率下限” | 调度衰减到的最小学习率 |
| 峰值学习率（Peak Learning Rate） | “最大学习率” | 训练期间达到的最高学习率，通常在预热结束时达到 |

## 延伸阅读(Profondir la lecture)

- Loshchilov et Hutter, SGDR:带热重启的随机梯度下降(SGDR: Descente graduelle stochastique avec redémarrage chaud) (2017): proposé余弦退火和热重启
- Smith,超级收: utiliser le taux d'apprentissage universitaire 快速训练神经网络(Super-Convergence: formation très rapide des réseaux neuraux en utilisant des taux d'apprentissage élevés)(2018):
- Touvron et autres,Llama 2: open basis model avec micro调聊天模型(Llama 2: Open Foundation and Fine-Tuned Chat Models)(2023):记录大规模训练使用的预热加余弦调度
- Goyal 等,精确大批量 SGD:一小时训练 ImageNet(Précis, Grand minibatch SGD: Training ImageNet in 1 Hour)(2017):
