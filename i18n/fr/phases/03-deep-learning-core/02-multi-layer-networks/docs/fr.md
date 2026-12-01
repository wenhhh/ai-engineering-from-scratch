# Multlayer réseau avec pré-répartition

> Un neurone dessine une ligne droite. Il les pose en un ensemble, et peut dessiner n'importe quelle forme.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la construction à partir de zéro contenant des couches et des réseaux de type réseau à plusieurs couches, exécuter pleinement de pré-direction de propagation
-  Traceur de réseau de chaque couche de la dimension de la matrice, problème de reconnaissance de forme non correspondante
- 解释堆叠非线性激活如何使网络学会曲的决策边界(Limitation de décision)
- Utilisation manuelle de réglage Sigmoid 权重的 2-2-1 架构解决 XOR 问题

## 问题(Le problème)

Un seul neurone ne peut dessiner que des lignes, il suffit de le faire: dans les données, dessiner une ligne droite. Les problèmes réels de l'IA, y compris la reconnaissance d'images, la compréhension des langues et le jeu de cartes, ont besoin de courbes.

En 1969, Minsky et Papert ont prouvé cette limite de mortalité: le réseau de niveau unique ne peut pas apprendre XOR, mais il est mathématiquement impossible.

Cela a fait interrompre le financement de la recherche sur les réseaux neuronaux pendant plus de 10 ans. Après tout, la solution est évidente: il ne faut plus utiliser une seule couche, mais plutôt mettre les neurones en plusieurs couches.

Ce type de complage est un réseau multi-couches, il est la base de tous les modèles d'apprentissage profond de l'environnement de production actuel.

## 概念(Le concept)

### 网络层:输入、隐藏、输出(Layer: entrée, cachée, sortie)

Le réseau multi-niveaux comprend trois niveaux:

**输入层（Input Layer）**Réglement, il ne contient pas de véritable couche. Il conserve les données originales, deux caractéristiques correspondent à deux nœuds d'entrée, ici ne sont pas calculées.

**隐藏层（Hidden Layers）**: lieu de calcul réel. Chaque neurone reçoit la totalité des sorties, le poids et la position de l'appareil, puis le résultat est introduit dans la fonction activation.

**输出层（Output Layer）**Deuxièmement, il est possible de faire une analyse de la situation de chaque classe.

```mermaid
graph LR
    subgraph Input["输入层（Input Layer）"]
        x1["x1"]
        x2["x2"]
    end
    subgraph Hidden["隐藏层（Hidden Layer，3 个神经元）"]
        h1["h1"]
        h2["h2"]
        h3["h3"]
    end
    subgraph Output["输出层（Output Layer）"]
        y["y"]
    end
    x1 --> h1
    x1 --> h2
    x1 --> h3
    x2 --> h1
    x2 --> h2
    x2 --> h3
    h1 --> y
    h2 --> y
    h3 --> y
```

Ceci est un réseau 2-3-1: deux entrées, trois neurones cachés, un émetteur. Chaque connexion a un poids, chaque neurone (à l'exception des entrées et des points) a un partage.

Chaque couche produit un vecteur numérique, appelé état caché (Hidden State). Pour le texte, l'état caché augmente sa dimension, et un mot est codé à 768 chiffres pour saisir la signification; pour l'image, il diminue sa dimension, et des millions de images sont compressées pour être traitées.

### 神经元与激活(Neurons et activations)

Chaque neurone fait trois choses:

1. Chaque entrée sera multipliée par le poids de la charge
2. Pour tous les multiples et les multiples
3. Pour obtenir le résultat de l'activation

Actuellement en utilisant Sigmoid  activation de la fonction:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

Le sigmoïde réduit le nombre arbitral à (0, 1) 区间── une plus grande entrée positive fait sortir tendance à 1, une plus grande entrée négative fait sortir tendance à 0, et le 0 est projeté à 0,5── cette ligne de courbe plane permet d'apprendre: différente du hard-stage jump de la sensation, le sigmoïde est en phase avec un gradient (gradient)──

### 前向传播:数据如何流动(Forward Pass: Comment les flux de données)

Avant de diffuser, l'entrée de données est effectuée à travers le réseau, jusqu'à la sortie.

```mermaid
graph TD
    X["输入：[x1, x2]"] --> WH["乘以权重矩阵 W1 (2x3)"]
    WH --> BH["加上偏置向量 b1 (3,)"]
    BH --> AH["对每个元素应用 Sigmoid"]
    AH --> H["隐藏层输出：[h1, h2, h3]"]
    H --> WO["乘以权重矩阵 W2 (3x1)"]
    WO --> BO["加上偏置向量 b2 (1,)"]
    BO --> AO["应用 Sigmoid"]
    AO --> Y["输出：y"]
```

Chaque niveau est effectué par trois opérations:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

Une sortie de couche devient une sortie de couche inférieure, c'est tout le processus de propagation de la première.

### 矩阵维度(Dimensions de la matrice)

追踪维度是深度学习中最重要的调试技能──以下是2-3-1 网络维度:

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

La règle est:$k$La couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche de la couche$W$Leur forme est (neurones_in_layer_k, neurones_in_layer_k_minus_1) ∼行对应前层,列对应上一层──形状对不上,就说明存在错误──

### 通用逼近定理(Théorème de l'approximation universelle)

En 1989, George Cybenko a prouvé une conclusion importante: il possède un réseau de neurones à couches cachées et à neurones suffisamment nombreux, qui peuvent approcher à toute fonction continue avec une précision requise.

Cela ne signifie pas que la seule couche cachée est toujours la meilleure, mais indique simplement que l'architecture a cette capacité théoriquement. En pratique, le réseau plus profond (environ un nombre de couches plus élevées, moins de neurones par niveau) a besoin de la même fonction.

En termes de point de vue, chaque neurone de la couche cachée apprend une forme de stress ou de caractéristiques.

```mermaid
graph LR
    subgraph FewNeurons["4 个隐藏神经元"]
        A["粗略逼近"]
    end
    subgraph MoreNeurons["16 个隐藏神经元"]
        B["较精确逼近"]
    end
    subgraph ManyNeurons["64 个隐藏神经元"]
        C["接近完美拟合"]
    end
    FewNeurons --> MoreNeurons --> ManyNeurons
```

### La composition de la matière

Le réseau de rédaction de données est un réseau de rédaction de données. Il est également utilisé pour la rédaction de données.

```figure
mlp-forward
```

## 动手实现(Cachez-le)

Utilisez Python pur, pas de numpy.

### 步骤 1: Activation du sigmoïde

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

La valeur de la valeur limite sera de [-500, 500] pour éviter la surcharge.`math.exp(500)`Très grand mais limité,`math.exp(1000)`Il est infiniment grand.

### 步骤 2: Couche 类(Étapes 2: Couche de classe)

Le calcul le plus important de l'apprentissage de profondeur est le calcul de la fréquence multiplication de la matrice.$y = Wx + b$                                                                                                                                                                                                                                                              

Une couche de conservation d'une matrice de poids et d'une direction, sa méthode de transfert de la méthode de réception de la direction d'entrée, de retour à la sortie de l'activation de la dernière.

```python
class Layer:
    def __init__(self, n_inputs, n_neurons, weights=None, biases=None):
        if weights is not None:
            self.weights = weights
        else:
            import random
            self.weights = [
                [random.uniform(-1, 1) for _ in range(n_inputs)]
                for _ in range(n_neurons)
            ]
        if biases is not None:
            self.biases = biases
        else:
            self.biases = [0.0] * n_neurons

    def forward(self, inputs):
        self.last_input = inputs
        self.last_output = []
        for neuron_idx in range(len(self.weights)):
            z = sum(
                w * x for w, x in zip(self.weights[neuron_idx], inputs)
            )
            z += self.biases[neuron_idx]
            self.last_output.append(sigmoid(z))
        return self.last_output
```

权重矩阵的形状为 (n_neurons, n_inputs) ⋅ chaque ligne est un neuron à l'égard de l'ensemble de l'entrée du pouvoir. ⋅ Forward 方法遍历神经,计算加权和与偏置, appliquer Sigmoid, puis collecter les résultats.

### 步骤 3: Réseau 类(Étapes 3: Classe réseau)

网络就是层列表――前向传播将它们链上:第 $k$L' émission de la ligne$k+1$La couche

```python
class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, inputs):
        current = inputs
        for layer in self.layers:
            current = layer.forward(current)
        return current
```

C'est tout le processus de propagation, il suffit de quatre lignes de logique.

### 步骤 4: XOR avec poids réglé à la main)

Dans la première classe, nous avons résolu le problème de la structure de la structure de l'OR, de la NAND et de la sensation.

```python
hidden = Layer(
    n_inputs=2,
    n_neurons=2,
    weights=[[20.0, 20.0], [-20.0, -20.0]],
    biases=[-10.0, 30.0],
)

output = Layer(
    n_inputs=2,
    n_neurons=1,
    weights=[[20.0, 20.0]],
    biases=[-30.0],
)

xor_net = Network([hidden, output])

xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

for inputs, expected in xor_data:
    result = xor_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    print(f"  {inputs} -> {result[0]:.6f} (rounded: {predicted}, expected: {expected})")
```

Le premier est un NAND proche de l'OR, le second est un NAND proche de l'OR, le second est un NAND proche de l'OR, le second est un NAND proche de l'OR.

### 步骤 5:圆内外分类(Étape 5: Classification du cercle)

Le problème plus difficile: juger les deux dimensions du point de départ est au centre du point de départ, dans le demi-circle de 0,5 de l'envers ou à l'extérieur du cercle.

```python
import random
import math

random.seed(42)

data = []
for _ in range(200):
    x = random.uniform(-1, 1)
    y = random.uniform(-1, 1)
    label = 1 if (x * x + y * y) < 0.25 else 0
    data.append(([x, y], label))

circle_net = Network([
    Layer(n_inputs=2, n_neurons=8),
    Layer(n_inputs=8, n_neurons=1),
])
```

Le problème est que le pouvoir de transmission est un simple calcul.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

Le taux de précision du poids est très faible, il est souvent aussi faible que celui du type de trainage (quartier 3).

## 实际应用(Utilisez-le)

PyTorch utilise quatre lignes pour effectuer toutes les fonctions:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 8),
    nn.Sigmoid(),
    nn.Linear(8, 1),
    nn.Sigmoid(),
)

x = torch.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
output = model(x)
print(output)
```

`nn.Linear(2, 8)`Pour la couche de votre couche:`nn.Sigmoid()`Pour chaque élément appliqué à votre fonction Sigmoid.`nn.Sequential`Pour répondre à votre réseau, en ordre de file.

La différence est en termes de vitesse et de taille. PyTorch peut fonctionner sur GPU, traiter en masse des millions d'échantillons et calculer automatiquement la température requise pour la propagation inverse.

## 交付成果(Envoyez-le)

Le cours est basé sur un projet de réseau architecture.

- `outputs/prompt-network-architect.md`

Pour des problèmes spécifiques, il est possible de déterminer le nombre de niveaux, le nombre de neurones de chaque niveau et la fonction d'activation.

## 练习(Les exercices)

1. construire un réseau 2-4-2-1 网络(two hidden layers), en utilisant le pouvoir de chargement au niveau de XOR pour exécuter des données avant de les diffuser, en imprimant le moyen de la couche cachée, en observant comment les couches changent à chaque niveau.

2. La taille des couches cachées du cercle interne à l'extérieur de la classe de répartition varie de 8 à 2, à 32, à chaque fois avec un pouvoir de charge de fonctionnement avant de propagation.

3. Pour la mise en œuvre du réseau`count_parameters`Le nombre total de poids et de déviations à effectuer dans le test de l'équipe de formation de MNIST (en français: méthode, retour à entraînement)

4. 实现 3-4-4-2 网络的前向传播──输入 RGB 颜色值(归结到0-1), observer les deux sorties──

5. Utilisation de la même main pour régler le poids de la transmission avant de l'exécution de XOR.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向传播（Forward Pass） | “运行模型” | 将输入传过每层，乘以权重、加上偏置、激活，最终产生输出 |
| 隐藏层（Hidden Layer） | “中间部分” | 输入与输出之间的任一层，其数值不能在数据中直接观察到 |
| 多层网络（Multi-Layer Network） | “深度神经网络” | 按顺序堆叠的神经元层，每层的输出作为下一层的输入 |
| 激活函数（Activation Function） | “非线性” | 在线性变换之后应用的函数，使决策边界能够弯曲 |
| S 形函数（Sigmoid） | “S 曲线” | $\sigma(z) = 1/(1+e^{-z})$，将任意实数压缩至 (0,1)，处处平滑可微 |
| 权重矩阵（Weight Matrix） | “参数” | 形状为 (current_layer_neurons, previous_layer_neurons) 的矩阵 $W$，包含可学习的连接强度 |
| 偏置向量（Bias Vector） | “偏移量” | 矩阵乘法之后加上的向量，让所有输入为零时神经元也能激活 |
| 通用逼近（Universal Approximation） | “神经网络什么都能学” | 神经元足够多的单隐藏层可以逼近任意连续函数，但“足够多”可能意味着数十亿个 |
| 线性变换（Linear Transformation） | “矩阵相乘那一步” | $z = W x + b$，激活前将输入映射到新空间的计算 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 输入空间中网络输出越过分类阈值的曲面 |

## 延伸阅读(Profondir la lecture)

- Michael Nielsen, 神经网络与深度学习 (Réseaux neuraux et apprentissage profond) 第 1-2 章 (http://neuralnetworksanddeeplearning.com/): explication gratuite des structures de communication et de réseau les plus claires, avec une visibilité interactive
- Cybenko,Sigmoïde 函数叠加的逼近 (Approximation par les superpositions d'une fonction sigmoïdale)(1989):
- 3Blue1Brown,Néon réseau réellement quoi ?https://www.youtube.com/watch?v=aircAruvnKk): en 20 minutes, vous pouvez visualiser le niveau de réseau, le poids et la propagation de l'esprit, pour aider à établir un modèle mental correct
- Bon compagnon, Benguio, Courville, apprends profondémenthttps://www.deeplearningbook.org/): Informations de référence standard de réseaux à plusieurs niveaux, disponible en ligne
