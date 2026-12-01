# Le Perceptron)

> 感知机 (Perceptron) est l'unité fondamentale du réseau neuronal (NN) ⋅ décomposer pour voir, dont seulement le pouvoir, la position et la décision.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Utilisez Python à partir de zéro réaliser des sensations, y compris le pouvoir de mettre à jour des règles et la fonction de phase jump activation (Fonction d'activation de phase)
- Expliquer pourquoi un seul sensation ne peut résoudre que des problèmes de séparation linéaire, et démontrer des défaillances de l'apprentissage ou de l'exception
- 组合或门(OR) 、与非门(NAND) 和与门(AND), construire des capteurs multi-couches de perception de la machine de perception multi-couches (MLP) pour résoudre le problème XOR 
- Utilisation de Sigmoid  activation de la fonction et de la propagation de la propagation de retour) entraînement de réseau à deux niveaux, rendant son XOR automatique

## 问题(Le problème)

Vous avez déjà compris le volume (vecteur) et le point (point) produit (produit), vous savez aussi que la matrice peut être transformée en transformation. Mais comment l'appareil doit-il utiliser ce type de transformation ?

La machine à comprendre répond à cette question. C'est une machine à apprendre la plus simple: recevoir les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations, les informations et les informations.

Comprendre le sens, aussi bien comprendre ce qu'est le code: modifier la valeur numérique jusqu'à ce que la sortie soit conforme à la situation réelle.

## 概念(Le concept)

### Un neurone, une décision.

感知机接收 $n$个输入, va chaque输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 () 

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接:如果加权和加上偏置 $\ge 0$,就输出 1; sinon, alors,输出 0

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

Ceci est un classifiateur linéaire. Le poids et la position sont définis en une ligne droite.

### 决策边界 (la limite de décision)

Pour deux entrées, percevoir une opportunité dans l'espace 2dimension de dessiner une ligne droite:

```
  x2
  ┤
  │  类别 1         /
  │    (0)          /
  │                /
  │               / w1·x1 + w2·x2 + b = 0
  │              /
  │             /     类别 2
  │            /        (1)
  ┼───────────/──────────── x1
```

L'entraînement se déplace sur cette ligne droite jusqu'à ce qu'elle puisse correctement distinguer les catégories.

### 学习规则 (la règle de l'apprentissage)

Les règles d'apprentissage du sens sont très simples:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

Si la prédiction est correcte,$\text{error} = 0$, 没有作任何修改──如果预测为 0、实际应应为 1,权重增加;如果预测为 1、实际应为 0,权重减小──学习率(Learning Rate) contrôler la largeur de chaque ajustement──

### XOR 问题(Le problème XOR)

La connaissance est là, elle est là.

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

ET 和 OR est ligne de ligne: dessin d'une ligne droite on peut mettre la sortie en 0 de points et la sortie en 1 de points. XOR 则不行──

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

C'est une limite fondamentale: une seule machine sensorielle ne peut résoudre que des problèmes de connectivité.

La solution est de mettre la machine à sensation en plusieurs couches. La machine à sensation à plusieurs couches peut assembler deux décisions de ligne en une seule et même décision non ligne, résolvant ainsi le problème XOR.

```figure
perceptron-boundary
```

## 动手实现(Cachez-le)

### 步骤 1: Perceptron 类(Étapes 1: La classe Perceptron)

```python
class Perceptron:
    def __init__(self, n_inputs, learning_rate=0.1):
        self.weights = [0.0] * n_inputs
        self.bias = 0.0
        self.lr = learning_rate

    def predict(self, inputs):
        total = sum(w * x for w, x in zip(self.weights, inputs))
        total += self.bias
        return 1 if total >= 0 else 0

    def train(self, training_data, epochs=100):
        for epoch in range(epochs):
            errors = 0
            for inputs, target in training_data:
                prediction = self.predict(inputs)
                error = target - prediction
                if error != 0:
                    errors += 1
                    for i in range(len(self.weights)):
                        self.weights[i] += self.lr * error * inputs[i]
                    self.bias += self.lr * error
            if errors == 0:
                print(f"Converged at epoch {epoch + 1}")
                return
        print(f"Did not converge after {epochs} epochs")
```

### 步骤 2: entraînement en logique

```python
and_data = [
    ([0, 0], 0),
    ([0, 1], 0),
    ([1, 0], 0),
    ([1, 1], 1),
]

or_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 1),
]

not_data = [
    ([0], 1),
    ([1], 0),
]

print("=== AND Gate ===")
p_and = Perceptron(2)
p_and.train(and_data)
for inputs, _ in and_data:
    print(f"  {inputs} -> {p_and.predict(inputs)}")

print("\n=== OR Gate ===")
p_or = Perceptron(2)
p_or.train(or_data)
for inputs, _ in or_data:
    print(f"  {inputs} -> {p_or.predict(inputs)}")

print("\n=== NOT Gate ===")
p_not = Perceptron(1)
p_not.train(not_data)
for inputs, _ in not_data:
    print(f"  {inputs} -> {p_not.predict(inputs)}")
```

### 步骤 3: Observer XOR 学习失败(Étapes 3: Observer XOR échouer)

```python
xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

print("\n=== XOR Gate (single perceptron) ===")
p_xor = Perceptron(2)
p_xor.train(xor_data, epochs=1000)
for inputs, expected in xor_data:
    result = p_xor.predict(inputs)
    status = "OK" if result == expected else "WRONG"
    print(f"  {inputs} -> {result} (expected {expected}) {status}")
```

Il ne recevra jamais (Converge) . Ceci montre directement que la seule machine sensationnelle ne peut pas apprendre XOR.

### 步骤 4: utiliser les deux niveaux réseau pour résoudre XOR(Étapes 4: Résoudre XOR avec deux couches)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$◊ mettre en place trois sensations:

```mermaid
graph LR
    x1["x1"] --> OR["或门（OR）神经元"]
    x1 --> NAND["与非门（NAND）神经元"]
    x2["x2"] --> OR
    x2 --> NAND
    OR --> AND["与门（AND）神经元"]
    NAND --> AND
    AND --> out["输出"]
```

```python
def xor_network(x1, x2):
    or_neuron = Perceptron(2)
    or_neuron.weights = [1.0, 1.0]
    or_neuron.bias = -0.5

    nand_neuron = Perceptron(2)
    nand_neuron.weights = [-1.0, -1.0]
    nand_neuron.bias = 1.5

    and_neuron = Perceptron(2)
    and_neuron.weights = [1.0, 1.0]
    and_neuron.bias = -1.5

    hidden1 = or_neuron.predict([x1, x2])
    hidden2 = nand_neuron.predict([x1, x2])
    output = and_neuron.predict([hidden1, hidden2])
    return output


print("\n=== XOR Gate (multi-layer network) ===")
for inputs, expected in xor_data:
    result = xor_network(inputs[0], inputs[1])
    print(f"  {inputs} -> {result} (expected {expected})")
```

Les résultats des quatre situations sont corrects. La machine à sentir est constituée de plusieurs couches, ce qui permet de créer une seule machine à sentir qui ne peut pas produire de limites de décision.

### 步骤 5: entraîner un réseau à deux couches

Le poids dans le pas 4 est manuellement établi. Ceci est efficace pour XOR, mais dans la réalité, vous ne pouvez pas savoir à l'avance le poids exact, donc vous ne pouvez pas le déplacer. La solution est de remplacer la fonction de phase de la fonction Sigmoid par la fonction de phase de saut, en propagant automatiquement le poids.

```python
class TwoLayerNetwork:
    def __init__(self, learning_rate=0.5):
        import random
        random.seed(0)
        self.w_hidden = [[random.uniform(-1, 1), random.uniform(-1, 1)] for _ in range(2)]
        self.b_hidden = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.w_output = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.b_output = random.uniform(-1, 1)
        self.lr = learning_rate

    def sigmoid(self, x):
        import math
        x = max(-500, min(500, x))
        return 1.0 / (1.0 + math.exp(-x))

    def forward(self, inputs):
        self.inputs = inputs
        self.hidden_outputs = []
        for i in range(2):
            z = sum(w * x for w, x in zip(self.w_hidden[i], inputs)) + self.b_hidden[i]
            self.hidden_outputs.append(self.sigmoid(z))
        z_out = sum(w * h for w, h in zip(self.w_output, self.hidden_outputs)) + self.b_output
        self.output = self.sigmoid(z_out)
        return self.output

    def train(self, training_data, epochs=10000):
        for epoch in range(epochs):
            total_error = 0
            for inputs, target in training_data:
                output = self.forward(inputs)
                error = target - output
                total_error += error ** 2

                d_output = error * output * (1 - output)

                saved_w_output = self.w_output[:]
                hidden_deltas = []
                for i in range(2):
                    h = self.hidden_outputs[i]
                    hd = d_output * saved_w_output[i] * h * (1 - h)
                    hidden_deltas.append(hd)

                for i in range(2):
                    self.w_output[i] += self.lr * d_output * self.hidden_outputs[i]
                self.b_output += self.lr * d_output

                for i in range(2):
                    for j in range(len(inputs)):
                        self.w_hidden[i][j] += self.lr * hidden_deltas[i] * inputs[j]
                    self.b_hidden[i] += self.lr * hidden_deltas[i]
```

```python
net = TwoLayerNetwork(learning_rate=2.0)
net.train(xor_data, epochs=10000)
for inputs, expected in xor_data:
    result = net.forward(inputs)
    predicted = 1 if result >= 0.5 else 0
    print(f"  {inputs} -> {result:.4f} (rounded: {predicted}, expected {expected})")
```

Ceci et l'étape 4 ont deux différences clés. Premièrement, le sigmoïde a remplacé la fonction de l'étape: il est plane, donc il existe un gradient.`train`方法将错误从输出层反向传到隐藏层 (Leurs méthodes vont modifier le pouvoir de diffusion de la source à la source) selon le poids de chaque contribution à l'erreur.

C'est pour la troisième classe que j'ai préparé le plan.`d_output`et `hidden_deltas`Le principe mathématique qui se trouve derrière est de mettre en place la règle de la chaîne (Règle de la chaîne) et d'appliquer cette règle à la conception du calcul en ligne.

## 实际应用(Utilisez-le)

刚才从零实现的功能, par une seule importation, on peut obtenir:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

Il faut seulement 5 pages.`Perceptron`类做的是同事──sklearn 版本 also provides收检查、多种损失函数(Loss Function) et rare疏输入支持, mais le cycle central est le même: demande de pouvoir et、 appliquer la phase jump function、 sortie de temps de changement de pouvoir.

Les véritables différences se manifestent à l'échelle actuelle.

- 阶跃函数 est remplacé par Sigmoid、修正线性单元(Rectified Linear Unit,ReLU) ou autre simple activation de fonction
- 通过反向传播自动学习权重 (par le biais de l'action de l'État dans le domaine de l'enseignement)
- Le nombre de niveaux de réseau augmente: 3 niveaux,10 niveaux100 niveaux au-dessus
-  fondamentaux: chaque couche de sortie de la couche supérieure crée de nouvelles caractéristiques

Un seul sensateur peut dessiner une ligne droite.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-perceptron.md`Expliquer quand utiliser des documents de compétences d'architecture à niveau unique ou multi-niveau

## 练习(Les exercices)

1. 訓練 un sensationnel pour réaliser avec non-portes  NAND, c'est une porte logique générale, tout électrique logique peut être construit par NAND                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
2. 修改 Perceptron 类,记录每个训练轮次(Epoque) de la décision de bord$w_1 x_1 + w_2 x_2 + b = 0$︎ ︎ ︎ ︎ ︎ ︎ ︎
3. Construire un système de perception avec 3 entrées, seulement lorsque 2 d'entre elles sont entrées pour 1 heure et ont produit 1 (((), la plupart des fonctions de vote)

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 感知机（Perceptron） | “一个仿真神经元” | 线性分类器：计算输入与权重的点积，加上偏置，再通过阶跃函数 |
| 权重（Weight） | “输入有多重要” | 缩放每个输入对决策贡献的乘数 |
| 偏置（Bias） | “阈值” | 移动决策边界的常数，使感知机即使在输入全为零时也能激活 |
| 激活函数（Activation Function） | “把数值压缩一下的东西” | 应用于加权和之后的函数：感知机使用阶跃函数，现代网络使用 Sigmoid/ReLU |
| 线性可分（Linearly Separable） | “可以画一条线把它们分开” | 一个超平面就能将各类别完全分开的数据集性质 |
| XOR 问题（XOR Problem） | “感知机做不到的事” | 证明单层网络无法学会线性不可分的函数 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 将输入空间划分为两个类别的超平面 $w \cdot x + b = 0$ |
| 多层感知机（Multi-Layer Perceptron，MLP） | “真正的神经网络” | 分层堆叠的感知机，每一层的输出作为下一层的输入 |

## 延伸阅读(Profondir la lecture)

- Frank Rosenblatt,感知机:大脑信息储存与组织的概率模型: Le Perceptron: un modèle probabiliste de stockage et d'organisation de l'information dans le cerveau)
- Minsky et Papert,感知机 (Perceptrons)(1969): prouver que le réseau de niveau unique ne peut pas résoudre le problème XOR, faisant que la recherche sur le sensationnel s'est arrêtée pendant près d'une décennie
- Michael Nielsen, 神经网络与深度学习 (Réseaux neuraux et apprentissage profond) 第 1 章 (http://neuralnetworksanddeeplearning.com/): lecture en ligne gratuite, en expliquant comment les machines de perception constituent le réseau
