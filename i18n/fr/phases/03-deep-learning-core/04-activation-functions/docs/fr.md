# 激活函数(Fonctions d'activation)

> 无非线性,100 niveaux de réseau est aussi une simple multiplication de la fréquence d'emballage complexe.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- De la réalisation de Sigmoid, Tanh, ReLU, Leaky ReLU, GELU, Suish, Softmax et son nombre de conducteurs
- 测采采用不同激活函数的10层以上网络中的激活值幅度,诊断梯度消失 () 问题
- 检测 ReLU 网络中的死亡神经元(Dead Neuron), explique pourquoi GELU peut éviter ce défaut
- Pour donner une structure ((Transformer、CNN、RNN、输出层) choisir correctement la fonction activation

## 问题(Le problème)

Les deux lignes sont transformées:$y = W_2(W_1 x + b_1) + b_2$Je l'ai fait.$y = W_2 W_1 x + W_2 b_1 + b_2$Je suis là .$y = Ax + c$, est toujours un changement de ligne. Quelle que soit la quantité de couches de ligne qui se compose, le résultat se décompose en une seule matrice de multiplication.

Ceci n'est pas seulement un intérêt théorique. Cela signifie que le réseau linéaire profond ne peut vraiment pas apprendre XOR, ne peut pas classer les données en hélice, ne peut pas reconnaître les visages humains, il n'y a pas de fonction active, la profondeur est une hypothèse.

La fonction activation permet de changer les sorties de chaque niveau, de façon à ce que le réseau puisse se détourner de la décision, de se rapprocher de toute fonction, de vraiment apprendre. Mais la fonction activation sélectionnelle permet de faire disparaître la gradience jusqu'à zéro.

## 概念(Le concept)

### Pourquoi faut-il être non-linéaire ?

La réaction de la réaction est de faire des efforts pour améliorer la réaction de la réaction de la réaction.$A$Récapitulatif$B$, égal au prix de la multiplication$AB$ Cela signifie un ensemble de dix couches linéaires, mathématiquement égal à une couche linéaire avec une grande matrice Tous ces paramètres et profondeurs sont blancs

证明如下──线性层计算 $f(x) = Wx + b$❖ Les deux couches sont complétées:

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

Je suis en train de vous dire:

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

Il n'y a qu'une seule couche entre les deux.$g()$- Le numéro de la liste:

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

Je ne peux pas le faire.$W_2 g(W_1 x + b_1) + b_2$Il est possible de simplifier le langage en un seul changement de fonction.

### S 形函数(sigmoïde)

Fonction activatrice la plus ancienne du réseau de nerfs.

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微, sera arbitrary real number mapped for similar probability of value──

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

Le nombre de conducteurs$x = 0$时达到最大值 0.25──反向传播中梯度会逐层相乘──十层Sigmoid signifie que la gradience continuera à être multipliée par dix fois maximalment par 0,25:

```math
0.25^{10} = 0.000000953674
```

Le résultat n'est pas le million de signaux originaux. C'est le problème de la disparition des échelons. Les échelons précoces deviennent trop petits, le poids ne se renouvelle presque plus. Les pertes des échelons postérieurs diminuent, mais les échelons initiaux sont déjà terminés.

Un autre problème est le sigmoïde 输出始终为正(0到 1), ce qui signifie que les échelles de chaque poids sont toujours égales, entraînant une baisse de la échelle lorsque la trajecture est sortie 形轨迹.

### Je suis en train de faire une petite fête.

版本 Sigmoid en zéro

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, ce qui élimine le problème de la trajette en forme.

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

Le nombre maximal de conducteurs$x = 0$Le problème de disparition de la gradience demeure cependant: la valeur de l'entrée positive est plus grande que la valeur absolue, le nombre de directions est plus proche de zéro.

### Le défi de la rédaction

修正线性单元(Rectified Linear Unit,ReLU)。Nair 和 Hinton 于 2010年将它推广到深度学习中(函数本身可追溯到福岛 1969年的工作),它改变了一切──

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$◊ L'importance est très simple:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

Pour les données de référencement, la fréquence disparaît pas. La fréquence est de 1, directement vers l'arrière.

Mais il existe un mode d'échec: les neurones de mort. Si l'augmentation de charge d'un neurone est toujours négative (en raison de la déformation du poids de l'un ou de l'autre neurone), la sortie est toujours à zéro, le degré est toujours à zéro, et ne sera jamais renouvelé.

### 泄漏修正线性单元(Rélu fuiteux)

La méthode la plus simple pour résoudre le problème de la mort.

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

Parmi eux $\alpha$C'est un petit nombre ordinaire, généralement de 0,01⋅m. L'axe négatif a une petite inclination et non zéro, de sorte que le neurone de la mort peut encore obtenir une signalation de gradient et récupérer.

### GELU:现代默认选择 (GELU: Le défaut moderne)

高斯误差线性单元(Gaussian Error Linear Unit, GELU), proposé par Hendrycks 和 Gimpel en 2016, est la fonction activée par défaut de BERT、GPT 和大多数现代 Transformer。

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

Parmi eux $\Phi(x)$C'est une fonction de distribution cumulée de la distribution normale.

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU est en position de plane, permet une petite valeur négative, la RELU est en position de limite de valeur négative, et il y a une explication de probabilité: selon chaque entrée en haute distribution, la probabilité de la mise en place est augmentée.

### Suisse / Sigmoide 线性单元(Suisse / SiLU)

Ramachandran et autres ont trouvé en 2017 une fonction d'activation contrôlée par la recherche automatique.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

L' émission officielle de Swish est:$x \cdot \text{sigmoid}(x)$ Google 通过自动搜索激活函数空间发现它,也就是让神经网络设计神经网络的组件──

Comme GELU, il est simple, il ne modifie pas, il permet de petites valeurs négatives.

### Softmax:输出激活(Softmax: L'activation de sortie)

Softmax n'est pas utilisé pour les couches cachées.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

Chaque sortie est entre 0 et 1, toutes les sorties sont à 1, donc c'est probablement la classe de la fonction d'activation finale standard. La plus grande logique obtient la plus grande probabilité, mais différente de l'argmax, Softmax est minuscule, et conserve des informations relativement fiables.

### 形形对比 (comparaison des formes)

```mermaid
graph LR
    subgraph "激活函数（Activation Functions）"
        S["Sigmoid<br/>范围：(0,1)<br/>两端饱和"]
        T["Tanh<br/>范围：(-1,1)<br/>以零为中心"]
        R["ReLU<br/>范围：[0,inf)<br/>神经元死亡"]
        G["GELU<br/>范围：~(-0.17,inf)<br/>平滑门控"]
    end
    S -->|"梯度消失"| Problem["深层网络<br/>无法训练"]
    T -->|"程度较轻但<br/>仍会消失"| Problem
    R -->|"x > 0 时<br/>梯度 = 1"| Solution["深层网络<br/>训练快速"]
    G -->|"处处平滑的<br/>梯度"| Solution
```

### 梯度流对比 (comparison des débits de débit)

```mermaid
graph TD
    Input["输入信号"] --> L1["第 1 层"]
    L1 --> L5["第 5 层"]
    L5 --> L10["第 10 层"]
    L10 --> Output["输出"]

    subgraph "第 1 层的梯度"
        SigGrad["Sigmoid: ~0.000001"]
        TanhGrad["Tanh: ~0.001"]
        ReluGrad["ReLU: ~1.0"]
        GeluGrad["GELU: ~0.8"]
    end
```

### 何時选择哪种激活(Quelle activation quand)

```mermaid
flowchart TD
    Start["你在构建什么？"] --> Hidden{"隐藏层<br/>还是输出层？"}

    Hidden -->|"隐藏层"| Arch{"架构？"}
    Hidden -->|"输出层"| Task{"任务类型？"}

    Arch -->|"Transformer / 自然语言处理（NLP）"| GELU["使用 GELU"]
    Arch -->|"卷积神经网络（CNN）/ 视觉"| ReLU["使用 ReLU 或 Swish"]
    Arch -->|"循环神经网络（RNN）/ 长短期记忆（LSTM）"| Tanh["使用 Tanh"]
    Arch -->|"简单多层感知机（MLP）"| ReLU2["使用 ReLU"]

    Task -->|"二元分类"| Sigmoid["使用 Sigmoid"]
    Task -->|"多分类"| Softmax["使用 Softmax"]
    Task -->|"回归"| Linear["使用线性输出（无激活）"]
```

```figure
softmax-temperature
```

## 动手实现(Cachez-le)

### 步骤 1: réaliser toutes les fonctions activées et leurs导数(Étapes 1: Implémenter toutes les fonctions d'activation avec des dérivés)

Chaque fonction reçoit un nombre de points et retourne à un nombre de points.

```python
import math

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def sigmoid_derivative(x):
    s = sigmoid(x)
    return s * (1 - s)

def tanh_act(x):
    return math.tanh(x)

def tanh_derivative(x):
    t = math.tanh(x)
    return 1 - t * t

def relu(x):
    return max(0.0, x)

def relu_derivative(x):
    return 1.0 if x > 0 else 0.0

def leaky_relu(x, alpha=0.01):
    return x if x > 0 else alpha * x

def leaky_relu_derivative(x, alpha=0.01):
    return 1.0 if x > 0 else alpha

def gelu(x):
    return 0.5 * x * (1 + math.tanh(math.sqrt(2 / math.pi) * (x + 0.044715 * x ** 3)))

def gelu_derivative(x):
    phi = 0.5 * (1 + math.erf(x / math.sqrt(2)))
    pdf = math.exp(-0.5 * x * x) / math.sqrt(2 * math.pi)
    return phi + x * pdf

def swish(x):
    return x * sigmoid(x)

def swish_derivative(x):
    s = sigmoid(x)
    return s + x * s * (1 - s)

def softmax(xs):
    max_x = max(xs)
    exps = [math.exp(x - max_x) for x in xs]
    total = sum(exps)
    return [e / total for e in exps]
```

### 步骤 2: la position de disparition du gradient

Entre -5 et 5   均取 100 点计算梯度──打印文本直方图, afficher la gradience de chaque activation de la fonction dans quelles positions approchent de zéro──

```python
def gradient_scan(name, derivative_fn, start=-5, end=5, n=100):
    step = (end - start) / n
    near_zero = 0
    healthy = 0
    for i in range(n):
        x = start + i * step
        g = derivative_fn(x)
        if abs(g) < 0.01:
            near_zero += 1
        else:
            healthy += 1
    pct_dead = near_zero / n * 100
    print(f"{name:15s}: {healthy:3d} healthy, {near_zero:3d} near-zero ({pct_dead:.0f}% dead zone)")

gradient_scan("Sigmoid", sigmoid_derivative)
gradient_scan("Tanh", tanh_derivative)
gradient_scan("ReLU", relu_derivative)
gradient_scan("Leaky ReLU", leaky_relu_derivative)
gradient_scan("GELU", gelu_derivative)
gradient_scan("Swish", swish_derivative)
```

### 步骤 3: 梯度消失实验(Étapes 3: Expérimentation de disparition du gradient)

À l'aide de la sigmoïde et de la rélu, faire passer le signal avant vers le N 层, mesurer la variation de la taille de la valeur activée.

```python
import random

def vanishing_gradient_experiment(activation_fn, name, n_layers=10, n_inputs=5):
    random.seed(42)
    values = [random.gauss(0, 1) for _ in range(n_inputs)]

    print(f"\n{name} through {n_layers} layers:")
    for layer in range(n_layers):
        weights = [random.gauss(0, 1) for _ in range(n_inputs)]
        z = sum(w * v for w, v in zip(weights, values))
        activated = activation_fn(z)
        magnitude = abs(activated)
        bar = "#" * int(magnitude * 20)
        print(f"  Layer {layer+1:2d}: magnitude = {magnitude:.6f} {bar}")
        values = [activated] * n_inputs

vanishing_gradient_experiment(sigmoid, "Sigmoid")
vanishing_gradient_experiment(relu, "ReLU")
vanishing_gradient_experiment(gelu, "GELU")
```

### 步骤 4: Détecteur de neurones morts

Créer un réseau de références, faire des données, faire des statistiques, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des données, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, faire des recherches, etc.

```python
def dead_neuron_detector(n_inputs=5, hidden_size=20, n_samples=1000):
    random.seed(0)
    weights = [[random.gauss(0, 1) for _ in range(n_inputs)] for _ in range(hidden_size)]
    biases = [random.gauss(0, 1) for _ in range(hidden_size)]

    fire_counts = [0] * hidden_size

    for _ in range(n_samples):
        inputs = [random.gauss(0, 1) for _ in range(n_inputs)]
        for neuron_idx in range(hidden_size):
            z = sum(w * x for w, x in zip(weights[neuron_idx], inputs)) + biases[neuron_idx]
            if relu(z) > 0:
                fire_counts[neuron_idx] += 1

    dead = sum(1 for c in fire_counts if c == 0)
    rarely_fire = sum(1 for c in fire_counts if 0 < c < n_samples * 0.05)
    healthy = hidden_size - dead - rarely_fire

    print(f"\nDead Neuron Report ({hidden_size} neurons, {n_samples} samples):")
    print(f"  Dead (never fired):     {dead}")
    print(f"  Barely alive (<5%):     {rarely_fire}")
    print(f"  Healthy:                {healthy}")
    print(f"  Dead neuron rate:       {dead/hidden_size*100:.1f}%")

    for i, c in enumerate(fire_counts):
        status = "DEAD" if c == 0 else "WEAK" if c < n_samples * 0.05 else "OK"
        bar = "#" * (c * 40 // n_samples)
        print(f"  Neuron {i:2d}: {c:4d}/{n_samples} fires [{status:4s}] {bar}")

dead_neuron_detector()
```

### étape 5: entraînement par rapport à Sigmoïde, Rélu et GelU

Utilisez trois fonctions d'activation différentes, entraînant le même réseau à deux niveaux sur un ensemble de données en forme de rouleau.

```python
def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class ActivationNetwork:
    def __init__(self, activation_fn, activation_deriv, hidden_size=8, lr=0.1):
        random.seed(0)
        self.act = activation_fn
        self.act_d = activation_deriv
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
            self.h.append(self.act(z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        error = self.out - target
        d_out = error * self.out * (1 - self.out)

        for i in range(self.hidden_size):
            d_h = d_out * self.w2[i] * self.act_d(self.z1[i])
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += (pred - y) ** 2
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append(avg_loss)
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses


data = make_circle_data()

configs = [
    ("Sigmoid", sigmoid, sigmoid_derivative),
    ("ReLU", relu, relu_derivative),
    ("GELU", gelu, gelu_derivative),
]

results = {}
for name, act_fn, act_d_fn in configs:
    print(f"\n=== Training with {name} ===")
    net = ActivationNetwork(act_fn, act_d_fn, hidden_size=8, lr=0.1)
    losses = net.train(data, epochs=200)
    results[name] = losses

print("\n=== Final Loss Comparison ===")
for name, losses in results.items():
    print(f"  {name:10s}: start={losses[0]:.4f} -> end={losses[-1]:.4f} (improvement: {(1 - losses[-1]/losses[0])*100:.1f}%)")
```

## 实际应用(Utilisez-le)

PyTorch pour activer toutes les fonctionnalités et les modules de deux formes:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

x = torch.randn(4, 10)

relu_out = F.relu(x)
gelu_out = F.gelu(x)
sigmoid_out = torch.sigmoid(x)
swish_out = F.silu(x)

logits = torch.randn(4, 5)
probs = F.softmax(logits, dim=1)

model = nn.Sequential(
    nn.Linear(10, 64),
    nn.GELU(),
    nn.Linear(64, 32),
    nn.GELU(),
    nn.Linear(32, 5),
)
```

Transformateur 隐藏层用 GELU,CNN 隐藏层用 ReLU,分类输出层用 Softmax,归归输出层不用激活函数(线性),概率输出层用 Sigmoid──就这些──从这些默认选择开始,有证据时才修改──

L'état caché de RNN et LSTM est utilisé par tanh, porte contrôlé par Sigmoid; mais aujourd'hui, à partir du modèle de construction zéro, vous ne recommencerez probablement pas à utiliser RNN.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-activation-selector.md`: répétitif, vous aider à choisir une fonction d'activation adaptée à votre architecture

## 练习(Les exercices)

1. 实现参数化 ReLU(Paramétrique ReLU,PReLU), faire négatif demi-axe inclination $\alpha$成为可学习参数── entraînement sur un ensemble de données en forme ronde,并与固定斜率的Leaky ReLU比较──

2. La tentative de disparition de la échelle passe de 10 niveaux à 50 niveaux.

3. 实现指数线性单元(Unité linéaire exponentielle, ELU):$x \gt 0$时 $\text{elu}(x) = x$- Je suis désolé .$x \le 0$时为 $\alpha (e^x - 1)$ Comparer sur le même réseau avec la proportion de neurones morts de la RELU

4. Tradition Health Monitoring Operating During Construction Training: calculer la longueur moyenne de la ladition de chaque niveau par tour.

5.  Modifier l'entraînement par rapport à l'expérience, en utilisant le XOR dataset de la classe 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 激活函数（Activation Function） | “非线性部分” | 应用于每个神经元输出的函数，打破线性关系，使网络能够学习非线性映射 |
| 梯度消失（Vanishing Gradient） | “深层网络里的梯度消失了” | 激活函数导数小于 1 时，梯度逐层指数级缩小，导致早期层无法训练 |
| 梯度爆炸（Exploding Gradient） | “梯度炸了” | 有效乘数超过 1 时，梯度逐层指数级增长，导致训练不稳定 |
| 死亡神经元（Dead Neuron） | “停止学习的神经元” | 输入永久为负的 ReLU 神经元，输出与梯度均为零 |
| S 形函数（Sigmoid） | “把值压到 0-1” | 逻辑函数 $1/(1+e^{-x})$，具有历史意义，但会导致深层网络梯度消失 |
| 修正线性单元（ReLU） | “把负数截为零” | $\max(0, x)$，通过保留梯度幅度让深度学习变得实用的激活函数 |
| 高斯误差线性单元（GELU） | “Transformer 的激活函数” | 按输入为正的概率对其加权的平滑激活函数 |
| 自门控激活 / Sigmoid 线性单元（Swish/SiLU） | “自门控 ReLU” | $x \cdot \text{sigmoid}(x)$，通过自动搜索发现，用于 EfficientNet |
| 归一化指数函数（Softmax） | “把分数变成概率” | 将 Logit 向量归一化为概率分布，每个值在 (0,1) 内且总和为 1 |
| 泄漏修正线性单元（Leaky ReLU） | “不会死亡的 ReLU” | $\max(\alpha x, x)$，$\alpha$ 是小值（0.01），通过允许小的负向梯度防止神经元死亡 |
| 饱和（Saturation） | “Sigmoid 平坦的部分” | 激活函数导数接近零的区域，会阻断梯度流 |
| 未归一化分数（Logit） | “Softmax 前的原始分数” | 应用 Softmax 或 Sigmoid 之前，最后一层的未归一化输出 |

## 延伸阅读(Profondir la lecture)

- Nair et Hinton, 修正线性单元改进受限玻尔兹曼机(Réctifié Unités linéaires Améliorer les machines Boltzmann restreintes) (2010): introduction de ReLU、让深层网络能够训练的论文
- Hendrycks et Gimpel,高斯误差线性单元(Gaussian Error Linear Units (GELU))(2016): proposé plus tard devenir Transformer 默认选择的激活函数
- Ramachandran 等,搜索激活函数(Réservation des fonctions d'activation)(2017): par la recherche automatique, découvrez Swish, montrer que la fonction active peut être automatisée
- Glorot et Bengio, comprendre profondément  Neural Network 訓練困难  Comprendre la difficulté de former des réseaux neuraux en flux profond    2010): diagnostiquer la disparition/exploser并提出 Xavier 初始化的论文
- Bon compagnon, Benguio, Courville, apprends profondémenthttps://www.deeplearningbook.org/): une description rigoureuse des unités cachées et des fonctions actives
