# 链式法则与自动微分(Règle de la chaîne et différenciation automatique)

> Chaque personne qui peut apprendre à utiliser un réseau de neurones, est séparé de la règle de la chaîne.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- 构建最小自动求导(Autograd) engine, avec Value 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff)计算梯度
- Utilisation de la liste des types de calculs et de la distribution
-  utiliser uniquement un moteur de recherche automatique réalisé à partir de zéro, construire des capteurs multi-couches  Multi-Layer Perceptron, MLP)并训练它学习异或(XOR)
- Utilisation de la valeur limitée différence finite) effectuer un examen de la échelle de la différence

## Pour résoudre le problème

Vous allez chercher des directives de simples fonctions. Mais le réseau ne se compose pas d'une simple fonction, mais d'une centaine de fonctions: une réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de réaction de

                                                                                                                                                                                                                                                              

La loi de la chaîne fournit une base mathématique, la loi de la chaîne fournit un algorithme de calcul automatique, la combinaison des deux, peut être calculée à un degré précis de la complexité de la fonction, le temps de calcul est équivalent à une fois à l'avant.

PyTorch、TensorFlow 和 JAX sont basés sur ce principe.

## 核心概念 (Le concept)

### La règle de la chaîne

Je suis$y = f(g(x))$, $y$Pour le$x$Le nombre de personnes:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

 Le nombre de lignes directrices sera multiplié par le nombre de lignes directrices de chaque élément contribuant à sa propre direction local

Par exemple:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

Le nombre de couches complémentaires augmente, et la chaîne se prolonge aussi:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

Chaque couche du réseau neural est une partie de cette chaîne.

### 计算图(Graphe de calcul)

計算圖把链式法则可視化: chaque calcul correspond à un nœud.

**前向计算（Forward Pass）：计算数值**

```mermaid
graph TD
    x1["x1 = 2"] --> mul["* 乘法（Multiply）"]
    x2["x2 = 3"] --> mul
    mul -->|"a = 6"| add["+ 加法（Add）"]
    b["b = 1"] --> add
    add -->|"c = 7"| relu["relu"]
    relu -->|"y = 7"| y["输出 y"]
```

**反向传播（Backward Pass）：计算梯度**

```mermaid
graph TD
    dy["dy/dy = 1"] -->|"c>0，因此 relu'(c)=1"| dc["dy/dc = 1"]
    dc -->|"dc/da = 1"| da["dy/da = 1"]
    dc -->|"dc/db = 1"| db["dy/db = 1"]
    da -->|"da/dx1 = x2 = 3"| dx1["dy/dx1 = 3"]
    da -->|"da/dx2 = x1 = 2"| dx2["dy/dx2 = 2"]
```

En effet, les données de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de la échelle de l'échelle de l'échelle de l'échelle de la échelle de l'échelle de l'échelle de l'échelle de la échelle de l'échelle de l'échelle de chaque échelle de l'échelle de l'échelle de l'échelle de la échelle de l'échelle de la échelle de la échelle de la échelle de l'échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle de la échelle.

### Modus avant versus mode arrière)

Dans le calcul, il existe deux méthodes.

**前向模式（Forward Mode）**De l'entrée à l'entrée, le nombre sera dirigé vers l'avant pour la diffusion.$dx/dx = 1$Il est adapté à la situation de l'entrée et de l'entrée.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**De la sortie à la sortie, la transmission sera progressive.$dy/dy = 1$, reverses de l'ordre par les différents calculs. Il convient à la situation d'entrée en plus, sortie en moins.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

Le réseau de réaction ne peut être utilisé que pour calculer la densité de propagation.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### Utiliser pour réaliser une double numéros pour le mode avant)

借助对偶数 (dual numbers), le modèle avant-centre peut être réalisé très simplement.$a + b\epsilon$, parmi lesquels $\epsilon^2 = 0$Il y a une autre.

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

Pour les variables d'entrée, le nombre de directions est de 1, les informations de directions sont automatiquement diffusées par chaque calcul.

### 构建自动求导引擎(Motor Autograd)

Autonomie de l'appareil nécessite trois parties:

1. **数值封装（Value Wrapping）。**Enregistrer chaque nombre en objet, conserver la valeur numérique et sa échelle.
2. **计算图记录（Graph Recording）。**Chaque entrée de l'enregistrement des opérations, ainsi que la fonction de la gradience de la région du calcul.
3. **反向传播（Backward Pass）。**Pour le calcul, il est nécessaire de faire une mise en ordre, de refaire une mise en ordre, de mettre en place des règles de chaîne à chaque point.

PyTorch de `autograd`C'est ce que je fais.`torch.Tensor`类封装数值; définition `requires_grad=True`时记录运算;调用 `.backward()`Il y a une grande différence.

### Mécanisme interne de PyTorch

Quand tu écris ça, c'est comme ça:

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

PyTorch 内部会:

1. Pour`x`Créer un réglage`requires_grad=True``Tensor`节点
2. Chaque fois que vous faites ça`**`- Je suis là.`*`- Je suis là.`+`) ont créé de nouveaux nœuds, et enregistré des fonctions de calcul inverses
3. 调用 `y.backward()`, selon les calculs enregistrés , le modèle inversé se déclenche automatiquement
4. Chaque point de l'`grad_fn`计算局部梯度,并把梯度传给父节点
5. 通过加法将梯度累积到 `.grad`属性中, au lieu de couvrir la valeur ancienne

Ceci est un diagramme dynamique (definition par fonction): chaque fois que le système est en cours de calcul, il est possible de rebâtir le diagramme.

```figure
chain-rule
```

## 动手构建(Cachez-le)

### Section 1 步:Value 类

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Chaque .`Value`保存数值、梯度(初始为零)、反向计算函数, ainsi que la référence des sous-nœuds de cette valeur générée.

### Deuxième étape: calcul de suivi des échelons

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

    def relu(self):
        out = Value(max(0, self.data), (self,), 'relu')
        def _backward():
            self.grad += (1.0 if out.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out
```

Chaque opération crée un shut-off, est responsable du calcul de la localisation de la plateforme, et de la multiplication des volumes.`out.grad`)。 utilisation `+=`, afin de traiter les situations où plusieurs opérations ont participé à la même valeur.

### 第 3 步: Reverse Pass

```python
    def backward(self):
        topo = []
        visited = set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)

        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
```

拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 $dy/dy = 1$)。

### Section 4 - Autres opérations nécessaires au remplissage du moteur

基础 Value 类支持加法、乘法和 rel rel rel. 实际的自动求导引擎还需要更多运算.

```python
    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __rsub__(self, other):
        return other + (-self)

    def __pow__(self, n):
        out = Value(self.data ** n, (self,), f'**{n}')
        def _backward():
            self.grad += n * (self.data ** (n - 1)) * out.grad
        out._backward = _backward
        return out

    def __truediv__(self, other):
        return self * (other ** -1) if isinstance(other, Value) else self * (Value(other) ** -1)

    def exp(self):
        import math
        e = math.exp(self.data)
        out = Value(e, (self,), 'exp')
        def _backward():
            self.grad += e * out.grad
        out._backward = _backward
        return out

    def log(self):
        import math
        out = Value(math.log(self.data), (self,), 'log')
        def _backward():
            self.grad += (1.0 / self.data) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        import math
        t = math.tanh(self.data)
        out = Value(t, (self,), 'tanh')
        def _backward():
            self.grad += (1 - t ** 2) * out.grad
        out._backward = _backward
        return out
```

**各项运算的作用：**

| 运算 | 反向计算规则 | 用途 |
|-----------|--------------|---------|
| `__sub__` | 复用加法与取负运算 | 损失计算（pred - target） |
| `__pow__` | $n \cdot x^{n-1}$ | 多项式激活函数、均方误差（MSE，$\text{error}^2$） |
| `__truediv__` | 复用乘法与 pow(-1) | 归一化（Normalization）、学习率缩放 |
| `exp` | $\exp(x) \cdot \text{upstream}$ | Softmax、对数似然（Log-Likelihood） |
| `log` | $(1/x) \cdot \text{upstream}$ | 交叉熵损失、对数概率 |
| `tanh` | $(1 - \tanh^2) \cdot \text{upstream}$ | 经典激活函数（Activation Function） |

Le plus important est de réutiliser:`__sub__`et `__truediv__`Les règles de chaîne sont définies en utilisant les plus de lignes de la structure de la structure de la chaîne.

### 第5 步: de zéro construction à micro type de multi-couches de perception de machines

Il y a des classes de valeur complètes, il faut construire un réseau de données.

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(n_inputs)]
        self.b = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.w, x)), self.b)
        return act.tanh()

    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        return [n(x) for n in self.neurons]

    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, sizes):
        self.layers = [Layer(sizes[i], sizes[i+1]) for i in range(len(sizes)-1)]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x[0] if len(x) == 1 else x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
```

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)`Il y a une autre.`Layer`C'est un groupe de neurones,`MLP`Il y a plusieurs couches qui se rassemblent.`Value`, donc调用`loss.backward()`On va faire passer le gradient à chaque paramètre.

**在异或（XOR）数据上训练：**

```python
random.seed(42)
model = MLP([2, 4, 1])  # 2 inputs, 4 hidden neurons, 1 output

xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [-1, 1, 1, -1]  # XOR pattern (using -1/1 for tanh)

for step in range(100):
    preds = [model(x) for x in xs]
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys))

    for p in model.parameters():
        p.grad = 0.0
    loss.backward()

    lr = 0.05
    for p in model.parameters():
        p.data -= lr * p.grad

    if step % 20 == 0:
        print(f"step {step:3d}  loss = {loss.data:.4f}")

print("\nPredictions after training:")
for x, y in zip(xs, ys):
    print(f"  input={x}  target={y:2d}  pred={model(x).data:6.3f}")
```

C'est le micro-grade: il est utilisé pour réaliser un cycle complet de formation en réseau neuronal avec Python et des microtécens automatiques.

### 第 6 步:梯度检查 (vérification du degré)

Comment confirmer que les calculs automatiques sont corrects ?

```python
def gradient_check(build_expr, x_val, h=1e-7):
    x = Value(x_val)
    y = build_expr(x)
    y.backward()
    autodiff_grad = x.grad

    y_plus = build_expr(Value(x_val + h)).data
    y_minus = build_expr(Value(x_val - h)).data
    numerical_grad = (y_plus - y_minus) / (2 * h)

    diff = abs(autodiff_grad - numerical_grad)
    return autodiff_grad, numerical_grad, diff
```

Avec une expression complexe pour effectuer un test:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

Lors du calcul de la nouvelle génération, le contrôle de la échelle est indispensable. Lorsque la propagation inverse est erronée, le contrôle de la valeur numérique peut être détecté.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### Section 7 - Concrètement

```python
x1 = Value(2.0)
x2 = Value(3.0)
a = x1 * x2          # a = 6.0
b = a + Value(1.0)    # b = 7.0
y = b.relu()          # y = 7.0

y.backward()

print(f"y = {y.data}")          # 7.0
print(f"dy/dx1 = {x1.grad}")   # 3.0 (= x2)
print(f"dy/dx2 = {x2.grad}")   # 2.0 (= x1)
```

Il est possible de faire des tests.`y = relu(x1*x2 + 1)`❖ Parce que`x1*x2 + 1 = 7 > 0`, relu est ici égal à la fonction égal à H.
`dy/dx1 = x2 = 3`- Je suis désolé .`dy/dx2 = x1 = 2`Les résultats du moteur sont en accord avec les calculs manuels.

## 实际使用(Use It)

### Avec PyTorch 核对

```python
import torch

x1 = torch.tensor(2.0, requires_grad=True)
x2 = torch.tensor(3.0, requires_grad=True)
a = x1 * x2
b = a + 1.0
y = torch.relu(b)
y.backward()

print(f"PyTorch dy/dx1 = {x1.grad.item()}")  # 3.0
print(f"PyTorch dy/dx2 = {x2.grad.item()}")  # 2.0
```

梯度一致── votre moteur et PyTorch obtiennent le même résultat, parce qu'ils ont adopté la même méthode mathématique:

### Expression plus compliquée

```python
a = Value(2.0)
b = Value(-3.0)
c = Value(10.0)
f = (a * b + c).relu()  # relu(2*(-3) + 10) = relu(4) = 4

f.backward()
print(f"df/da = {a.grad}")  # -3.0 (= b)
print(f"df/db = {b.grad}")  #  2.0 (= a)
print(f"df/dc = {c.grad}")  #  1.0
```

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-autodiff.md`: pour la construction et le contrôle des compétences de systèmes de recherche automatique
- `code/autodiff.py`: moteur de guidage automatique minimum à étendre

La classe de valeur construite ici est la base du cycle de formation du réseau neuronal de la phase 3.

## 练习(Les exercices)

1. Pour une valeur ajoutée`__pow__`, le soutenir`x ** n` vérification $\frac{d}{dx}(x^3)$Dans le$x=2$时等于 `12.0`Il y a une autre.

2. 添加激活函数 `tanh` vérification $\tanh'(0) = 1$, ainsi que $\tanh'(2) = 0.0707$(valeur proche)

3. Pour un seul neuron construire calcul:`y = relu(w1*x1 + w2*x2 + b)`△ calculées à cinq degrés,并与 PyTorch 核对──

4. Utilisation de la méthode de réalisation de l'option par défaut.`Dual`类, test il donne le même nombre de directions que le moteur de mode inversé.

### 提示(Des conseils)

**练习 1。** `Value`Le milieu est défini.`__pow__`Il est en train de mourir.`_backward`Confirmer qu'il est appliqué à la transmission.$n x^{n-1}$ La mise en œuvre`x = Value(2.0)`- Je suis là.`y = x ** 3`- Je suis là.`y.backward()`- Je suis désolé .`x.grad`Il faut que ce soit 12.0

**练习 2。**Dans le`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$Avec tes propres limites.$\frac{\tanh(x + h) - \tanh(x - h)}{2h}$ effectuer un contrôle nucléaire, en$x = 0$et $x = 2$Il faut être d'accord.

**练习 3。**- Je veux le faire .`Value`Les objets de construction`w1*x1 + w2*x2 + b`, appliquer`relu`, réutiliser`backward`◊ Comparé à PyTorch par rapport à la première main`relu`Il y a une autre chose.`w1`Le degré est égal à`x1`Si le niveau est négatif, tous les 5 degrés sont égaux à 0.

**练习 4。**Dans chaque .`Dual`En effet, les valeurs de l'équation sont les valeurs de l'équation.$(a, a')(b, b') = (ab, a'b + ab')$ Le nombre de directions d'entrée est de 1, pour obtenir le résultat de comparaison de la même fonction avec le moteur de mode inversé `x.grad`Il y a une autre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 链式法则（Chain Rule） | “把导数乘起来” | 复合函数的导数等于各函数在相应位置的局部导数之积 |
| 计算图（Computational Graph） | “网络结构图” | 一张有向无环图，节点表示运算，边传递前向数值或反向梯度 |
| 前向模式（Forward Mode） | “把导数往前推” | 从输入向输出传播导数的自动微分方式，每个输入变量需要遍历一次 |
| 反向模式（Reverse Mode） | “反向传播” | 从输出向输入传播梯度的自动微分方式，每个输出变量需要遍历一次 |
| 自动求导（Autograd） | “自动算梯度” | 记录数值上的运算、构建计算图，并通过链式法则计算精确梯度的系统 |
| 对偶数（Dual Numbers） | “数值加上导数” | 形如 $a + b\epsilon$（$\epsilon^2 = 0$）的数，使算术运算能够携带导数信息 |
| 拓扑排序（Topological Sort） | “按依赖顺序排列” | 将图节点排序，使每个节点都位于它依赖的所有节点之后，这是正确传播梯度的前提 |
| 梯度累积（Gradient Accumulation） | “相加，不覆盖” | 一个值被多个运算使用时，它的梯度等于各条路径传来的梯度贡献之和 |
| 动态图（Dynamic Graph） | “运行时定义” | 每次前向计算重新构建的计算图，允许在模型内部使用 Python 控制流，PyTorch 就采用这种方式 |
| 梯度检查（Gradient Checking） | “用数值方法核验” | 将自动微分梯度与有限差分得到的数值梯度比较，验证正确性，是重要的调试手段 |
| 多层感知机（Multi-Layer Perceptron，MLP） | “有多个层的感知机” | 含一个或多个神经元隐藏层的网络；每个神经元先求加权和并加偏置，再应用激活函数 |
| 神经元（Neuron） | “加权求和，再激活” | 基本计算单元：$\text{output} = \text{activation}(w_1 x_1 + w_2 x_2 + \cdots + b)$，权重和偏置都是可学习参数 |

## 延伸阅读(Profondir la lecture)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): avec la visualisation expliquer la loi de la chaîne dans le réseau neuronal
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html)Le système de travail
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767): Comprehensive de l'éducation
