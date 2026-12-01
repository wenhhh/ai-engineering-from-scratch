# 损失函数 (perte de fonction)

> 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络做出预测, but the real value is not acknowledged. 网络 error is the total value of the error.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- À partir de 0 réalisation moyen de la différence (MSE) 、二元交叉、类别交叉和对比损失 (InfoNCE) et de sa gradience
- 演示对一切预测 0.5的失效模式, expliquer pourquoi MSE ne convient pas aux catégories
- Pour le traitement des problèmes de santé, il est nécessaire de prendre des mesures de prévention pour éviter les préjugés.
- Pour revenir, les classes de 2 et peut-être les classes de 3 et les tâches de formation de 3 et 4

## 问题(Le problème)

Dans le modèle de l'ESM minimisé dans le segment des problèmes, la confiance suffira à prévoir 0,5 pour toutes les entrées.

损失函数 est le seul objet de l'optimisation réelle du modèle. 损失函数 n'est pas un taux d'exactitude, ni un F1 fraction, ni aucun indicateur que vous rapportez au gestionnaire. 损失函数的梯度,调整权重让这个数小. 损失函数没有表达你关心的东西,模型就会寻找数学上最低成本的满足方式,而那几乎永远不是你想要的.

举个具体例──你有一个二元分类任务,两类各占50%──使用MSE 后,模型对每个输入都预测0.5,平均MSE为0.25,这是不实际学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测到0或1,因为 -log(0.5) =0.693是非常差的损失,而 -log(0.99) =0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习,还钻标的空子──

Dans l'apprentissage auto-surveillé, vous n'avez même pas de marque. Vous avez complètement défini le signal d'apprentissage:

## 概念(Le concept)

### 均方误差 (erreur moyenne carré, MSE)

Retour à la tâche par défaut.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

Le prix d'une erreur de 2 est 4x de 1 erreur de 10 erreurs de 100x. Ainsi, le MSE est sensible à la valeur de l'écart, une fois extrême erreur de prédiction est susceptible de conduire à une perte.

Utilisation de la valeur réelle: modèle prédiction de prix, la plupart des maisons sont en erreur.$10,000，但一栋豪宅误差为 $200 000  MSE va prioriser la réparation de cette maison, ce qui pourrait entraîner des dommages à 99 autres maisons.

Le MSE pour la gradience de la valeur de prédiction est:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

Le degré et l'erreur sont des relations de ligne. Le degré est plus grand, le degré est plus grand.

### 交叉损失(Perreur de croisée entropie)

Utilisation de la fonction de perte de classe, basée sur la théorie de l'information, pour mesurer la différence entre la distribution de probabilité prévue et la réelle distribution.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

Parmi eux $y$Pour réellement l'identifier$p$Pour prévoir la probabilité...

$-\log(p)$Pourquoi ? Effectif: 1 预测$p = 0.99$时, perte pour $-\log(0.99) = 0.01$; pré测 $p = 0.01$时, perte pour $-\log(0.01) = 4.6$ Cette différence de 460x est la raison de sa validité: il punit sévèrement les erreurs de prédiction de la confiance, et il ne punit pratiquement pas les prédictions correctes de la confiance.

La même règle est exprimée:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

- Je suis là .$y = 1$且 $p$接近零时,梯度为 $-1/p$Le modèle reçoit des signaux extrêmement forts pour corriger l'erreur.$p$La taille est très petite, parce que c'est vrai, pas besoin de correction.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

Utilisé pour l'objectif d'adopter le code unique (One-Hot Encoding) de la plupart des tâches.

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

 seulement réel  contributions perdus, parce que $y_i$Si vous avez 10 classes, la probabilité de 0.1 est de 0,0$-\log(0.1) = 2.3$Le taux de risque est de 0,9%, la perte est de 0,9%.$-\log(0.9) = 0.105$◊ Le modèle d'apprentissage se concentrera sur la vraie réponse.

### Pourquoi les échanges monétaires ne sont pas classés ?

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测 approximativement 0 ou 1 时, la gradience du MSE sera compensée par le Sigmoïde 和而变平──交叉梯度能补偿:$-\log$抵消 Sigmoid's flat zone, en fournissant une forte gradience en position la plus nécessaire.

### 标签平滑(Légalisation de l'étiquette)

标准独热标签表示100% 属于类3,其他类别都是 0%──这是一个很强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$Il y a 10 catégories, dont l'objectif est [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], le modèle est basé sur 0.91 et non sur 1.0 en tant que objectif.

Il est donc efficace, car si le modèle veut passer par Softmax  précises sorties 1.0, il faut faire avancer Logit  vers l'infini.$\alpha = 0.1$时), afin de maintenir la Logit dans une portée raisonnable.

### Pour les pertes (Perreurs de contrepartie)

No label, no category, only made to input, plus une question: sont-ils similaires ou différents?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像, créer deux augmentations de vue (剪剪,旋转,颜色动) ⋅ elles sont constituées de 正样本对(正对) , elles doivent avoir des emplacements similaires.

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

Parmi eux $\text{sim}()$Pour une comparaison de cousin,$z_i$et $z_j$Pour le vrai, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif, pour le négatif.$\tau$(température, température) contrôle la distribution avec beaucoup de pointe.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\tau = 0.07$(SimCLR 默认值) ◊ L'effet de perte ressemble à celui de la similitude de l'exécution Softmax, la probabilité que le vrai échantillon soit plus élevé que celui de la similitude dans les 256 options ◊

**三元组损失（Triplet Loss）：**

接收三个输入: 点(Anchor) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(Marge, généralement de 0.2-1.0) Forcez des échantillons négatifs à une distance de la différence de taille minimale à une valeur numérique déterminée。 Les échantillons négatifs sont déjà assez éloignés, les pertes sont à zéro, il n'y a pas de gradient, ni de mise à jour。

### 焦点损失(Périt de concentration)

Utilisation de données inéquilibrées. Standard交叉 Égalité de traitement de tous les types de vrais échantillons, perte de concentration réduit le poids des échantillons simples:

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

Parmi eux $p_t$Pour une vraie catégorie de prédiction de probabilité,$\gamma$- Il est très important de le faire.$\gamma = 0$C'est le seul moyen de communication.$\gamma = 2$(définition)

- 简单样本$p_t = 0.9$): poids $= (0.1)^2 = 0.01$Il est en fait négligé.
- 困难样本$p_t = 0.1$): poids $= (0.9)^2 = 0.81$- Restez à l'écoute des signaux.

Lin et d'autres ont proposé des tests de détection de l'objectif, dont 99% des zones candidates sont des exemples de contexte (environ 99% sont des exemples négatifs).

### 损失函数决策树(Loss Function Tree)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面(Poule du paysage)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(Cachez-le)

### 步骤 1:MSE 及其梯度(Étapes 1: MSE et son gradient)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2: 二元交叉(Étapes 2: Entropie croisée binaire)

log(0) 确实是个问题―― si le modèle prévoit un échantillon réel qui correspond à 0,$\log(0) = -\infty$                                                                                                                                                                                                                                                              

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### 步骤 3:结合 Softmax 的类别交叉(Étapes 3: Entropie croisée catégorique avec Softmax)

Softmax va transformer le Logit original en probabilité, puis nous comparer à l'objectif unique de calcul.

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

Le degré de Softmax + de la probabilité de prédiction est simplifié:

### 步骤 4: Étiquette de lissage

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### 步骤 5:对比损失,简化版 InfoNCE(Étapes 5: Perte de contraste (InfoNCE simplifié))

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### 步骤 6: MSE en classe et交叉对比

Répondre à la question suivante:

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


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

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

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Utilisez-le)

PyTorch  fournir toutes les fonctions standard de perte, et intégrer la valeur de stabilité de traitement:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

Utilisation `F.cross_entropy`, au lieu de `F.nll_loss`C'est ainsi que le logiciel de calcul de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la

Pour comparer les apprentissages, la plupart des équipes utilisent la mise en œuvre ou la mise en œuvre de la définition de soi.`lightly`- Je suis là.`pytorch-metric-learning`L'équation de la structure de l'échantillon est la même: calculer la similitude, construire le modèle positif, refaire la propagation inverse.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-loss-function-selector.md`: choisir une fonction de perte de valeur
- `outputs/prompt-loss-debugger.md`: perdition de la ligne de conduite

## 练习(Les exercices)

1. 实现 Huber 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测$y = \sin(x)$Les résultats de l'enquête ont été obtenus en raison de la réaction de la Commission.

2. Pour les classes de formation à deux niveaux, le cycle de formation à deux niveaux ajoute des pertes de concentration.$\gamma = 2$) de la minorité des réactions (Rappel)

3. 实现带带半困难负样本挖掘(半难负样本挖掘) de trois tranches de perte de données.

4. 运行 MSE et交叉对比, et suivre chaque niveau de gradience dans l'entraînement

5. 实现 KL 散度(KL Divergence) Perte,验证真实分布为独热分布时, minimisation $\mathrm{KL}(\text{true} \Vert \text{predicted})$Avec le交叉产生相同梯度──然后尝试软目标(如知识蒸,Knowledge Distillation),真实分布来自教师模型的软max 输出──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(Profondir la lecture)

- Lin 等,密集目标检测的焦点损失(Focal Loss for Dense Object Detection)(2017): proposé焦点损失,处理目标检测(RetinaNet)
- Chen 等,视觉表示对比学习的简单框架 (un cadre simple pour l'apprentissage contrasté des représentations visuelles)
- Szegedy 等, relancer Inception 架构(Répenser l'architecture de l'Inception)(2016): proposé un étiquette de cette technique de normalisation, qui est aujourd'hui devenue la norme de la plupart des grands modèles
- Hinton 等,蒸神经网络中的知识(Destillement du savoir dans un réseau neural)(2015): utiliser soft objectif et KL 散度 pour effectuer le savoir蒸, est la base du modèle comprimé
