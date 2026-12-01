# 从零实现反向传播 (répartition de la propagation depuis le début)

> La propagation de retour est un algorithme qui permet d'apprendre sans elle, le réseau ne fait que coûter un générateur de nombres aléatoires.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 实现 basé sur la valeur de l'autogradation du moteur, construire calcul diagramme 計算圖 并通過拓排序 拓類別 計算梯度
- Utilisation de la loi de chaînes La règle de chaînes)
-  utiliser uniquement le moteur de propagation à l'inverse réalisé à partir de zéro, entraîner à résoudre les problèmes de réseau à plusieurs niveaux XOR et d'intérieur et de l'extérieur
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) problème, expliquer pourquoi le gradient se réduit

## 问题(Le problème)

Votre réseau n'a qu'une seule couche cachée, comprenant 768 entrées et 3072 sorties, soit 2.359.296 poids.

La méthode simple est de: prendre un poids, modifier un point, réutiliser une fois de plus vers le haut, mesurer la perte de poids en hausse ou en baisse, afin d'obtenir le degré de ce poids.

Le référentiel de la propagation résout ce problème: une fois de l'avant, une fois de l'avant, on évalue tous les degrés.

## 概念(Le concept)

### 将链式法则应用于网络 (la règle de la chaîne, appliquée aux réseaux)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$, $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, qui se déplace à travers la chaîne.

Dans le réseau neuronal, la chaîne de transmission est une série d'opérations allant de l'entrée à la perte. Chaque niveau d'application a un poids de charge, plus de décalage et passe par la fonction activée. La fonction de perte est comparée à la sortie finale et à l'objectif.

### 计算图(Graphiques de calcul)

Chaque étape est une opération (x) + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +

```mermaid
graph LR
    x["x"] --> mul["*"]
    w["w"] --> mul
    mul -- "z1 = w*x" --> add["+"]
    b["b"] --> add
    add -- "z2 = z1 + b" --> sig["sigmoid"]
    sig -- "a = sigmoid(z2)" --> loss["损失（Loss）"]
    y["目标（target）"] --> loss
```

Pré-répartition: valeur numérique de gauche à droite$x$et $w$ générer $z_1 = w x$- Je suis là .$b$Je l' ai reçu .$z_2$, Sigmoid  produire une valeur activée $a$, réutiliser la fonction de perte comparer $a$Avec objectif$y$Il y a une autre.

Réaction de la circulation:$\partial L/\partial a$(perte à taux de change de la valeur active) commence, multiplié par $\partial a/\partial z_2$(Sigmoid's guide number), obtenu $\partial L/\partial z_2$Il y a une autre raison.$\partial L/\partial b$(en raison de$z_2 = z_1 + b$, c' est comme $\partial L/\partial z_2$) et $\partial L/\partial z_1$Alors...$\partial L/\partial w = \partial L/\partial z_1 \cdot x$- Je suis désolé .$\partial L/\partial x = \partial L/\partial z_1 \cdot w$Il y a une autre.

Lors de la propagation inverse, chaque nœud du diagramme ne fait qu'une seule chose: reçoit la échelle de transmission supérieure, multiplie par son propre guide local, revenir vers le bas et transmettre.

### Avant et arrière)

```mermaid
graph TB
    subgraph Forward["前向传播（Forward Pass）"]
        direction LR
        f1["输入 x"] --> f2["z = Wx + b"]
        f2 --> f3["a = sigmoid(z)"]
        f3 --> f4["Loss = (a - y)^2"]
    end
    subgraph Backward["反向传播（Backward Pass）"]
        direction RL
        b4["dL/dL = 1"] --> b3["dL/da = 2(a-y)"]
        b3 --> b2["dL/dz = dL/da * a(1-a)"]
        b2 --> b1["dL/dW = dL/dz * x\ndL/db = dL/dz"]
    end
    Forward --> Backward
```

Il s'agit de la méthode de calcul et de la mesure de calcul de l'inventaire de l'inventaire de l'inventaire de l'inventaire de l'inventaire de l'inventaire de l'inventaire de l'inventaire.

### 网络中的梯度流(Flux de gradient à travers un réseau)

Pour les réseaux de 3 niveaux, la gradience se déplace selon chaque niveau:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

Chaque niveau sera multiplié par le nombre de lignes de Sigmoïde.$a(1 - a)$, la valeur maximale est de 0,25$a = 0.5$时) ◊ traversé trois niveaux, la plus grande multiplication $0.25^3 = 0.0156$Il y a eu des échecs.$0.25^{10} = 0.000001$Il y a une autre.

### 梯度消失 (Gradients disparus)

C'est le problème de la disparition des échelles. Le sigmoïde va produire des compressions entre 0 et 1, son nombre de conducteurs est toujours inférieur à 0,25.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

C'est la raison pour laquelle le réseau de sigmoïdes de profondeur est pratiquement impossible à entraîner. La solution est la RELU et ses variantes, le chapitre 4 sera présenté.

### 推导双层网络的梯度(Dériving Gradients pour un réseau à deux couches)

Donnez des conseils mathématiques spécifiques:$x$, les couches de cacher et de sortie utilisent également le Sigmoid, le perdant pour l'erreur moyenne, MSE)

Il est écrit:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

Réponse: le code de la propagation est le code de propagation:

```math
\begin{aligned}
\frac{\partial L}{\partial a_2} &= 2(a_2 - y) \\
\frac{\partial a_2}{\partial z_2} &= a_2 (1 - a_2) \\
\frac{\partial L}{\partial z_2} &= \frac{\partial L}{\partial a_2} \cdot \frac{\partial a_2}{\partial z_2} = 2(a_2 - y) \cdot a_2 (1 - a_2) \\[6pt]
\frac{\partial L}{\partial W_2} &= \frac{\partial L}{\partial z_2} \cdot a_1 \\
\frac{\partial L}{\partial b_2} &= \frac{\partial L}{\partial z_2} \\[6pt]
\frac{\partial L}{\partial a_1} &= \frac{\partial L}{\partial z_2} \cdot W_2 \\
\frac{\partial a_1}{\partial z_1} &= a_1 (1 - a_1) \\
\frac{\partial L}{\partial z_1} &= \frac{\partial L}{\partial a_1} \cdot \frac{\partial a_1}{\partial z_1} \\[6pt]
\frac{\partial L}{\partial W_1} &= \frac{\partial L}{\partial z_1} \cdot x \\
\frac{\partial L}{\partial b_1} &= \frac{\partial L}{\partial z_1}
\end{aligned}
```

Chaque échelle est le multiplication du nombre local de la perte vers le traçage.

```figure
backprop-vanishing
```

## 动手实现(Cachez-le)

### 步骤 1:Value 节点(Étapes 1: Le nœud de valeur)

Chaque nombre du calcul devient une valeur. Il conserve ses propres données, degrés et mode de création, donc sachant comment inverser le degré du calcul.

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._children = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Actuellement, il n'y a pas de gradient (0,0), pas de fonction inversée (空操作)`_children`记录 quelles valeurs  ont généré la valeur actuelle, pour faciliter la mise en place de l'ordre de la valeur ultérieure.

### 步骤 2: Avec une fonction inversée de l'opération

Chaque opération crée une nouvelle valeur, et définit la échelle de la façon dont elle se révèle.

```python
def __add__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data + other.data, (self, other), '+')

    def _backward():
        self.grad += out.grad
        other.grad += out.grad

    out._backward = _backward
    return out

def __mul__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data * other.data, (self, other), '*')

    def _backward():
        self.grad += other.data * out.grad
        other.grad += self.data * out.grad

    out._backward = _backward
    return out
```

Pour le plus:$\partial(a+b)/\partial a = 1$- Je suis désolé .$\partial(a+b)/\partial b = 1$, donc les deux entrées sont directement recevoir et sortir de la échelle.

Pour le transport:$\partial(ab)/\partial a = b$- Je suis désolé .$\partial(ab)/\partial b = a$ chaque entrée reçoit une autre valeur d'entrée multipliée par la échelle d'entrée

`+=`Pour ce qui est de la valeur, elle peut être utilisée par plusieurs opérations, sa gradience étant la somme de toutes les voies qui la transmettent.

### 步骤 3: Sigmoïde et perte

```python
import math

def sigmoid(self):
    x = self.data
    x = max(-500, min(500, x))
    s = 1.0 / (1.0 + math.exp(-x))
    out = Value(s, (self,), 'sigmoid')

    def _backward():
        self.grad += (s * (1 - s)) * out.grad

    out._backward = _backward
    return out
```

Sigmoid   $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播 déjà calculé $\text{sigmoid}(x) = s$, directement à nouveau, sans avoir besoin de plus de calcul.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为 $(\text{predicted} - \text{target})^2$ Nous utilisons la valeur de plus à moins pour indiquer la diminution

### 步骤 4: Revenir en arrière

拓排序保证节点处理顺序正确:先完整累积节点的梯度,再通过该节点继续传播──

```python
def backward(self):
    topo = []
    visited = set()

    def build_topo(v):
        if v not in visited:
            visited.add(v)
            for child in v._children:
                build_topo(child)
            topo.append(v)

    build_topo(self)
    self.grad = 1.0
    for v in reversed(topo):
        v._backward()
```

Depuis le départ, le gradient est de 1,0, parce que$dL/dL = 1$), le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant, le tableau suivant:`_backward`La température est transmise à ses enfants.

### 步骤 5:Layer et réseau

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        scale = (2.0 / n_inputs) ** 0.5
        self.weights = [Value(random.uniform(-scale, scale)) for _ in range(n_inputs)]
        self.bias = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.weights, x)), self.bias)
        return act.sigmoid()

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out

    def parameters(self):
        params = []
        for n in self.neurons:
            params.extend(n.parameters())
        return params


class Network:
    def __init__(self, sizes):
        self.layers = []
        for i in range(len(sizes) - 1):
            self.layers.append(Layer(sizes[i], sizes[i + 1]))

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
            if not isinstance(x, list):
                x = [x]
        return x[0] if len(x) == 1 else x

    def parameters(self):
        params = []
        for layer in self.layers:
            params.extend(layer.parameters())
        return params

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0.0
```

Neurone  recevoir, saisir, calculer, augmenter et déplacer, re-appliquer Sigmoid, initiation,$\sqrt{2/n_{\text{inputs}}}$缩放, afin de prévenir la saturation de la couche de sigmoïdes dans le réseau profond.`parameters()`方法收集全部可学习的价值,供我们更新──

### 步骤 6: entraînement XOR(Étapes 6: Traîne sur XOR)

```python
random.seed(42)
net = Network([2, 4, 1])

xor_data = [
    ([0.0, 0.0], 0.0),
    ([0.0, 1.0], 1.0),
    ([1.0, 0.0], 1.0),
    ([1.0, 1.0], 0.0),
]

learning_rate = 1.0

for epoch in range(1000):
    total_loss = Value(0.0)
    for inputs, target in xor_data:
        x = [Value(i) for i in inputs]
        pred = net(x)
        loss = mse_loss(pred, target)
        total_loss = total_loss + loss

    net.zero_grad()
    total_loss.backward()

    for p in net.parameters():
        p.data -= learning_rate * p.grad

    if epoch % 100 == 0:
        print(f"Epoch {epoch:4d} | Loss: {total_loss.data:.6f}")

print("\nXOR Results:")
for inputs, target in xor_data:
    x = [Value(i) for i in inputs]
    pred = net(x)
    print(f"  {inputs} -> {pred.data:.4f} (expected {target})")
```

观察损失下降―― de la prédiction de l'accident à la sortie XOR correcte, le processus entier est entièrement entraîné par la réaction de la propagation inversée du degré de calcul、 le long de la bonne direction.

### 步骤 7:圆内外分类(Étape 7: Classification du cercle)

Dans la deuxième classe, tu as réglé le poids de la classe à l'intérieur et à l'extérieur, maintenant, laisse le réseau apprendre.

```python
random.seed(7)

def generate_circle_data(n=100):
    data = []
    for _ in range(n):
        x1 = random.uniform(-1.5, 1.5)
        x2 = random.uniform(-1.5, 1.5)
        label = 1.0 if x1 * x1 + x2 * x2 < 1.0 else 0.0
        data.append(([x1, x2], label))
    return data

circle_data = generate_circle_data(80)

circle_net = Network([2, 8, 1])
learning_rate = 0.5

for epoch in range(2000):
    random.shuffle(circle_data)
    total_loss_val = 0.0
    for inputs, target in circle_data:
        x = [Value(i) for i in inputs]
        pred = circle_net(x)
        loss = mse_loss(pred, target)
        circle_net.zero_grad()
        loss.backward()
        for p in circle_net.parameters():
            p.data -= learning_rate * p.grad
        total_loss_val += loss.data

    if epoch % 200 == 0:
        correct = 0
        for inputs, target in circle_data:
            x = [Value(i) for i in inputs]
            pred = circle_net(x)
            predicted_class = 1.0 if pred.data > 0.5 else 0.0
            if predicted_class == target:
                correct += 1
        accuracy = correct / len(circle_data) * 100
        print(f"Epoch {epoch:4d} | Loss: {total_loss_val:.4f} | Accuracy: {accuracy:.1f}%")
```

L'utilisation en ligne augmente le degré de dégradation (SGD): chaque échantillon renouvelle le poids après, plutôt que de rassembler l'ensemble du lot.

无需手动调整,网络会自发发现圆形决策边界――这就是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(Utilisez-le)

PyTorch utilise plusieurs lignes pour accomplir tout le travail. Le même concept:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Sigmoid(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)
optimizer = torch.optim.SGD(model.parameters(), lr=1.0)
criterion = nn.MSELoss()

X = torch.tensor([[0,0],[0,1],[1,0],[1,1]], dtype=torch.float32)
y = torch.tensor([[0],[1],[1],[0]], dtype=torch.float32)

for epoch in range(1000):
    pred = model(X)
    loss = criterion(pred, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print("PyTorch XOR Results:")
with torch.no_grad():
    for i in range(4):
        pred = model(X[i])
        print(f"  {X[i].tolist()} -> {pred.item():.4f} (expected {y[i].item()})")
```

`loss.backward()`Pour vous.`total_loss.backward()`- Je suis désolé .`optimizer.step()`Pour les écrits à la main`p.data -= lr * p.grad`- Je suis désolé .`optimizer.zero_grad()`Pour vous.`net.zero_grad()` Le même algorithme, atteindre la même intensité industrielle.  Le PyTorch  traitement de GPU 加速、混合精度 (Mixed Precision)  le même degré de contrôle (Gradient Checkpointing) ainsi que des centaines de niveaux de réseau, mais la propagation inverse est toujours appliquée sur les mêmes calculs et les mêmes règles de chaîne.

训练先执行前向传播,再执行反向传播,然后更新权重──推理(Inference) seulement运行前向传播,没有梯度,也不更新权重── Cette différence est importante, car l'environnement de production exécute des推理──调用 Claude或 GPT, comme API 时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-gradient-debugger.md`:可复用提示词, utilisé pour diagnostiquer le problème de la gradience dans le réseau neurologique

## 练习(Les exercices)

1. Pour une valeur ajoutée`__sub__`- Comment ?$(a - b = a + (-1 \cdot b))$, puis réaliser `__neg__`Pour le faire.$(a - b)^2$Également simple expression de la taille de l'exécution, par rapport au résultat réalisé, la validation de la validité.

2. Pour une valeur ajoutée`relu`方法(输出 $\max(0, x)$- Je suis désolé .$x \gt 0$时导数为 1,否则为 0) ⋅ Avec le train 替换隐藏层的Sigmoid, reprendre l'entraînement XOR并比较收速度── Vous devriez voir l'entraînement更快, c'est pour la quatrième partie 课作预告──

3. Pour réaliser la valeur de l'intégralité`__pow__`Il va être utilisé.`mse_loss`替换为规范的 `(predicted - target) ** 2`Expression, degré de vérification et conformité avec l'accomplissement initial.

4. Dans le cycle d'entraînement, la taille de la taille est ajoutée.`backward()`后将所有梯度剪切到 [-1, 1]── entraînement de réseau plus profond 4 层以上, en utilisant le Sigmoid), comparer avec une courbe de perte de temps sans coupe── c'est la première ligne de défense de l'explosion des gradients de la gradience.

5. Construire une visualisation: entraînement XOR  après, imprimer la gradience de chaque paramètre dans le réseau, trouver la gradience minimale de la couche.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 反向传播（Backpropagation） | “网络在学习” | 沿计算图反向应用链式法则，为每个权重计算 $\partial L/\partial w$ 的算法 |
| 计算图（Computational Graph） | “网络结构” | 有向无环图，节点表示操作，边向前传递数值、向后传递梯度 |
| 链式法则（Chain Rule） | “把导数相乘” | 若 $y = f(g(x))$，则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$，这是反向传播的数学基础 |
| 梯度（Gradient） | “最陡上升方向” | 损失对参数的偏导数，指出怎样改变该参数才能减小损失 |
| 梯度消失（Vanishing Gradient） | “深层网络学不动” | 梯度经过使用 Sigmoid 等饱和激活函数的层时指数级缩小 |
| 前向传播（Forward Pass） | “运行网络” | 依次应用各层操作，从输入计算输出并保存中间值 |
| 反向计算（Backward Pass） | “计算梯度” | 逆向遍历计算图，用链式法则在每个节点累积梯度 |
| 学习率（Learning Rate） | “学得多快” | 控制权重更新步长的标量：$w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}$ |
| 拓扑排序（Topological Sort） | “正确顺序” | 对图节点排序，使每个节点都出现在它依赖的所有节点之后，确保传播前梯度已完整累积 |
| 自动求导（Autograd） | “自动微分” | 在前向计算时构建计算图并自动计算梯度的系统，即 PyTorch 引擎所做的事 |

## 延伸阅读(Profondir la lecture)

- Rumelhart、Hinton et Williams,通过反向传播误差学习表示(Apprendre des représentations par des erreurs de propagation de retour)(1986): faire de l'opposé propagation devenir la principale et ouvrir plusieurs niveaux de formation en réseau
- 3Blue1Brown,神经网络(Réseaux neuraux)https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): Le meilleur exposé sur la propagation contre-directrice et le flux de la ligne à la moyenne
