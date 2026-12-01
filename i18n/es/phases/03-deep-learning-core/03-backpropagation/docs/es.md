# Desde零 realizar la reversación de la propaganza (repropagación desde cero)

> La retropropagación es hacer posible el aprendizaje de un algoritmo.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 实现 basado en el valor de la búsqueda automática de la dirección de la máquina de cálculo, construir gráfico de cálculo y ordenar el orden de cálculo
- Uso de la ley de la cadena (Regula de la cadena)
- Solo con su propio motor de transmisión de la dirección desde cero, entrenar múltiples niveles de red para resolver los problemas de XOR y el círculo de la clase de la clase de la
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) problema, explica la梯度 por qué se reduce el índice de la escala

## 问题(El problema)

Su red sólo tiene una capa oculta, que contiene 768 entradas y 3072 salidas, es decir, 2.359.296 pesos.

El método simple es: tomar un peso, modificar un punto, volver a ejecutar una vez más hacia adelante, medir la pérdida de peso, subir o bajar, para obtener la escala de ese peso. Luego, repetir este proceso a cada peso en la red, repetirlo en miles de pasos de entrenamiento y millones de puntos de datos.

El método de transmisión de datos se aplica a la información de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

## 概念(El concepto)

### 将链式法则应用于网络 (la regla de la cadena, aplicada a las redes)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$, entonces$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, es decir, en la cadena se va a dirigir el número de veces.

En las redes neuronales, la cadena de transmisión es una serie de operaciones desde la entrada hasta la pérdida. Cada nivel de aplicación tiene un peso de carga, además de una función de desplazamiento y de activación. La función de pérdida se compara con la salida final y el objetivo.

### 计算图(Grafas computacionales)

Cada uno de los puntos del eje de transmisión es un eje de transmisión de la longitud del eje de transmisión de la longitud del eje de transmisión.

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

前向传播: Número de valores de izquierda a derecha$x$Y $w$ producirse $z_1 = w x$, además $b$¿ Qué ?$z_2$,Sigmoide  producir valor activado $a$, reutilice la función de pérdida$a$Con el objetivo$y$¿Qué es eso?

En la actualidad, el número de personas que han recibido una ayuda de la Comisión es de 1.$\partial L/\partial a$(perdida con el valor activo) comienza, multiplicado por $\partial a/\partial z_2$(Sigmoide 的导数), obtenido $\partial L/\partial z_2$△ Re分为 $\partial L/\partial b$(debido a$z_2 = z_1 + b$, es igual a .$\partial L/\partial z_2$) y $\partial L/\partial z_1$Entonces...$\partial L/\partial w = \partial L/\partial z_1 \cdot x$¿ Qué ?$\partial L/\partial x = \partial L/\partial z_1 \cdot w$¿Qué es eso?

Cuando se transmite en sentido contrario, cada nodo del cuadro sólo hace una cosa: recibe la escala de transmisión superior, multiplica su propia dirección local, transmite hacia abajo.

### 前向与反向 (hacia adelante vs hacia atrás)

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

Antes de la difusión, se conserva todo el valor medio: z、a 和 de cada nivel de entrada.

### 网络中的梯度流(Flujo gradiente a través de una red)

Para las redes de tres niveles, la escala se transmite a través de cada uno de ellos:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

Cada nivel de la ciudad multiplicará la escala con el número de direcciones de Sigmoide.$a(1 - a)$, el máximo valor es de 0,25$a = 0.5$时) ・ atravesando tres niveles, la escala es más multiplicada $0.25^3 = 0.0156$¡Por qué no lo haces!$0.25^{10} = 0.000001$¿Qué es eso?

### 梯度 desaparecer (Gradientes desaparecientes)

Éste es el problema de la desaparición de la escala. El sigmoide se comprime entre 0 y 1, su número de direcciones siempre es menor que 0.25.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

Esta es la razón por la cual la red de sigmoides de nivel profundo es casi imposible de entrenar. El método de solución es la ReLU y sus variantes, la cuarta clase se presentará.

### 推导双层网络的梯度(Deriving Gradients para una red de dos capas)

En el siguiente artículo se muestra la información de la información de la red.$x$, Hid Hidden Layer y Output Layer se usan Sigmoid, pérdida por error medio de la forma

Previo a la transmisión:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

La ley de la transmisión de la información:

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

Cada gradiente es el multiplicador de la dirección local obtenida de la pérdida en contra de la traza.

```figure
backprop-vanishing
```

## 动手实现(Construirlo)

### 步骤 1:Value 节点(Pase 1: El nodo de valor)

Cada número en el cálculo se convierte en un valor. El mismo conserva sus propios datos, gradientes y forma de creación, por lo que sabe cómo invertir el gradiente de cálculo.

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

Actualmente no hay ninguna escala (0,0), tampoco hay ninguna función de reversa (空操作)`_children` recordar qué Valores  generaron el valor actual, facilitando más adelante la ampliación de la orden de los diagramas 

### 步骤 2:带反向函数的操作(Pase 2: Operaciones con funciones retrocedientes)

Cada operación crea un nuevo valor, y define la manera en que el flujo de cambio se produce.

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

对于加法:$\partial(a+b)/\partial a = 1$¿ Qué ?$\partial(a+b)/\partial b = 1$, por lo tanto, las dos entradas son directamente recepción de la escala de salida.

对于乘法:$\partial(ab)/\partial a = b$¿ Qué ?$\partial(ab)/\partial b = a$ Cada entrada recibe otro valor de entrada multiplicado por la escala de salida 

`+=`Un valor puede ser utilizado por varios operadores, su gradiente es el total de todos los caminos que se transmiten a la gradiente.

### 步骤 3: Sigmoide y pérdida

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

Sigmoide de la dirección $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播 ya se ha calculado $\text{sigmoid}(x) = s$, directamente, sin necesidad de extra cálculo.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为 $(\text{predicted} - \text{target})^2$ Nosotros usamos el valor de +                                                                                                                                                                                                                                                           

### 步骤 4:反向传播(Pase 4: Pasado hacia atrás)

拓排序保证节点处理顺序正确: primero completa la gradiencia de la acumulación de los节点, luego a través de este punto continuar la difusión.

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

Desde el punto de partida de la pérdida de la velocidad = 1.0, porque$dL/dL = 1$), a lo largo de la secuencia posterior del cuadro en sentido contrario a través de la secuencia.`_backward`La escala se transmite a sus hijos.

### 步骤 5:Layer y red(Pase 5: Layer y red)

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

Neurones  recepción de entrada, cálculo de aumento de peso y con desplazamiento, reaplicación Sigmoid ∞ iniciación de peso en función de$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(Saturation) ――Layer es Neuron 列表,Red es Layer 列表──`parameters()`方法收集全部可学习的价值,供我们更新──

### 步骤 6: entrenamiento XOR(Pase 6: Entrenamiento en XOR)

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

 observar la pérdida de baja. Desde la predicción de la velocidad hasta la salida correcta de XOR, todo el proceso se impulsa por la escala de cálculo de la transmisión inversa.

### 步骤 7:圆内外分类(Pase 7: Clasificación del círculo)

En la segunda clase, tu manual ha ajustado el peso de las clases dentro y fuera, ahora deja que la red se aprenda.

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

Esto puede hacer que el tamaño de la muestra sea más rápido y evitar que se produzca una secuencia de sigmoides en la superficie de la pérdida completa.

无需手动调整,网络会自发发现圆形决策边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(Use It)

PyTorch utiliza varias líneas para completar todo el trabajo. El pensamiento central es el mismo:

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

`loss.backward()`En su lugar.`total_loss.backward()`¿ Qué ?`optimizer.step()`Para la escritura de la mano`p.data -= lr * p.grad`¿ Qué ?`optimizer.zero_grad()`En su lugar.`net.zero_grad()` El algoritmo es el mismo, alcanza la intensidad de la industria.  El procesamiento de la GPU de PyTorch  加速、混合精度 (Mixed Precision)  la escala de control (Gradient Checkpointing)  así como cientos de tipos de redes, pero la inversa propagada sigue siendo la misma en la aplicación en la gráfica de cálculo.

训练先执行前向传播,再执行反向传播,然后更新权重──推理(Inferencia) sólo ejecuta前向传播, sin gradiente, ni tampoco actualiza el权重── Esta diferencia es importante, ya que el entorno de producción ejecuta es推理──调用Claude o GPT, como API 时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词, para diagnosticar cualquier problema de la escala en la red nerviosa (extinguir, explotar, NaN)

## 练习(Ejercicios)

1. Por valor 类添加 `__sub__`¿ Cómo ?$(a - b = a + (-1 \cdot b))$, y luego lograr `__neg__`¿Cómo?$(a - b)^2$Es decir, la forma de expresar la escalabilidad, en comparación con el resultado de la realización, la verificación de la veracidad.

2. Por valor añadido`relu`方法(输出 $\max(0, x)$¿ Qué ?$x \gt 0$时导数为 1,否则为 0) ⋅ Usar el relu 替换隐藏层的Sigmoid, volver a entrenar XOR并比较收速度── debes ver entrenamiento más rápido, esto es para la cuarta clase ⋅预告──

3. Para el valor de la realización de un número completo`__pow__`方法── usarlo será `mse_loss`替换为规范的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `(predicted - target) ** 2`Expreso, la escala de verificación concuerda con la realización original.

4. En el ciclo de entrenamiento, añadir la escala de corte`backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4 层以上, usando Sigmoid), comparar con con con con un corte en tiempo de pérdida curva── esto es la primera línea de defensa contra la explosión de gradientes de la escala (Exploding Gradients).

5. Construir una visualización: después de entrenar XOR, imprimir la escala de cada parámetro en la red, encontrar la escala mínima de la escala.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Rumelhart、Hinton y Williams,通过反向传播误差学习表示(Aprendiendo representaciones por errores de propagación hacia atrás)(1986): hacer que el contrario se propague a la corriente y abra el entrenamiento de redes de múltiples niveles
- 3Blue1Brown,神经网络(Redes Neurales) 系列 (https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): Sobre la mejor visión de la transmisión en línea y la transmisión en línea
