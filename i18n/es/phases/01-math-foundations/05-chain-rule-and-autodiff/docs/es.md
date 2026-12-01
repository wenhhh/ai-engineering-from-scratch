# 链式法则与自动微分(Regla de la cadena y diferenciación automática)

> Cada uno puede aprender en la red neuronal, detrás de todo está la ley de la cadena.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建最小自动求导(Autograd) motor, con Value 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff)计算梯度
- Uso de la clasificación de la topología, logro de la calculación gráfico de la computación
- Con solo utilizar un motor de búsqueda automática desde el zero, construir una máquina de percepción de múltiples capas (Multi-Layer Perceptron, MLP) 并训练它学习异或(XOR)
- Usar el número de valores limitados diferencias finitas) realizar la verificación de la escala (Gradient Checking), verificar la autenticidad automática de las diferencias

## Para resolver el problema

Ya buscarás la dirección de una función simple. Pero la red neuronal no es una función simple, sino una combinación de cientos de funciones: rectangular multiplicando, adicionando, aplicando la función activa, reincorporando la rectangular multiplicando, suavizando, intercambiando, perdiendo.

                                                                                                                                                                                                                                                              

La ley de cadena proporciona bases matemáticas, la diferenciación automática proporciona algoritmos de cálculo.

PyTorch、TensorFlow y JAX se basan en esto.

## 核心概念 (El concepto)

### 链式法则 (Regla de la cadena)

Si$y = f(g(x))$, entonces$y$¿ Qué ?$x$El número de conductores:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

 En la cadena compleja se multiplicará el número de direcciones, cada unidad contribuirá a su propia dirección local

Por ejemplo:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

Cuando el número de niveles de composición aumenta, la cadena también se extiende:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

Cada capa de la red neuronal, es un elemento de esta cadena.

### 计算图(Grafo computacional)

計算圖把鎖式法则可視化: cada cálculo corresponde a un nodo.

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

En el caso de la transmisión de cada punto, la escala de transmisión de salida a entrada se aplica en cada punto.

### Modos de avanzada y retroceso)

En el cálculo, se aplica la ley de la cadena, hay dos formas:

**前向模式（Forward Mode）**Desde la entrada y salida, se dirigirá el número hacia la entrada y se propagará.$dx/dx = 1$, a través de cada operación, se adapta a la situación de entrada y salida.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**Desde la salida hacia la salida, se transmitirá la escala hacia la posteridad.$dy/dy = 1$, reversa por cada operación.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

La red nerviosa tiene millones de entradas, pero sólo una salida, pero sólo una pérdida. El modelo de contra-dirección sólo necesita una vez contra-dirección para calcular todos los niveles.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### Usar para hacer realidad el número de números de doble número para el modo de avanzada)

借助对偶数 (Duple Numbers), el modelo de cara anterior se puede realizar de forma muy simple.$a + b\epsilon$, entre ellos $\epsilon^2 = 0$¿Qué es eso?

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

Si se establece que el número de datos de los cambios de entrada es 1, el número de datos se transmite automáticamente a través de cada cálculo.

### 构建自动求导引擎(Motor de Autograd)

El motor de auto-conducción necesita tres partes:

1. **数值封装（Value Wrapping）。**En el caso de los objetos, cada número se envuelve en un objeto, conservando el valor de la cantidad y su gradiente.
2. **计算图记录（Graph Recording）。**Cada entrada de registro de operaciones, así como la función de la escala de la ubicación de cálculo.
3. **反向传播（Backward Pass）。**Para el cálculo se realiza una ampliación de la orden, una reincidencia de la orden en cada punto de la aplicación de la ley de la cadena.

PyTorch de `autograd`Lo que hace es justo esto.`torch.Tensor`类封装数值; configuración `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度──

### Mecanismo interno de PyTorch

Cuando escribiste esto en PyTorch:

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

PyTorch 内部会:

1. Por lo tanto ,`x`Crear una configuración`requires_grad=True`de la `Tensor`节点
2. Cada vez que lo haces`**`¿Qué es esto?`*`¿Qué es esto?`+`) todos crean nuevos nodos, y registran la función de cálculo inverso
3. 调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `y.backward()`, en el registro de cálculo de la imagen de la reacción de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la dirección de la
4. Cada uno de los puntos.`grad_fn`计算局部梯度,并把梯度传给父节点
5. 通过加法将梯度累积到                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `.grad`属性中, en lugar de cubrir el valor antiguo

Este es un gráfico dinámico, definido por ejecución: por lo tanto, el modelo PyTorch puede utilizarse en condiciones de control.

```figure
chain-rule
```

## 动手构建(Construirlo)

### Sección 1 步:Value 类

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

Cada uno .`Value`保存数值、梯度(初始为零)、反向计算函数, así como la referencia de los subnótulos de la función que se genera en este valor.

### Paso 2: Calculación de la actividad de seguimiento de la actividad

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

Cada uno de ellos tiene que hacer un cierre, responsable de calcular la escala de la escala, y la escala de escala.`out.grad`)。 uso `+=`, para tratar las situaciones de múltiples operaciones con el mismo valor.

### Sección 3: Paso de regreso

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

拓排序确保 cada nodo de gradiente calculado completo, sólo continuar transmitiendo a sus hijos en un punto.$dy/dy = 1$)。

### Paso 4: Reemplazo de otros motores necesarios

基础 Value 类支持加法、乘法和 relu── El motor de búsqueda automática real también necesita más operaciones── Estas operaciones siguientes son suficientes para apoyar la construcción de redes neuronales:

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

El clave es repetir:`__sub__`Y `__truediv__`La ley de cadena se aplica a la base de la combinación de números y números de números, por lo que no hay necesidad de escribir otra regla, también se puede obtener la verdadera gradación.

### Sección 5 步: desde el zero construir microtipos de múltiples capas de la máquina de percepción (MLP)

Tiene un valor completo, puede construir una red de datos. No necesita PyTorch, no necesita NumPy, sólo necesita Valor y la ley de cadena.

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

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)`¿Qué es eso?`Layer`Es un grupo de neuronas,`MLP`Se juntarán varias capas. Cada peso es uno.`Value`, por lo tanto,调用`loss.backward()`Se puede transmitir la gradiencia a cada parámetro.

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

Esto es lo que se hace en el marco de aprendizaje de profundidad comercial, pero es mucho más grande.

### Sección 6: Control de grado

¿Cómo se puede confirmar que la diferenciación automática se realiza correctamente?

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

Con una expresión compleja para realizar un test:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

Cuando se realiza un nuevo cálculo, la revisión de la escala es indispensable. Cuando se produce un error de transmisión, se puede encontrar una revisión de valores.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### Septimo paso: Con el resultado del cálculo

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

El número de personas que se encuentran en el centro de la ciudad`y = relu(x1*x2 + 1)`❖ Debido a`x1*x2 + 1 = 7 > 0`, relu está en este lugar igual a la función igual a恒.
`dy/dx1 = x2 = 3`¿ Qué ?`dy/dx2 = x1 = 2`◊ resultados del motor con el cálculo de mano ◊

## 实际使用(Use It)

### Con PyTorch 核对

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

梯度一致──Tu motor y PyTorch obtienen el mismo resultado, es porque adoptan el mismo método matemático: a través de la ley de cadenas se realiza el modelo inversor automáticamente.

### Más complejo expresión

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

## 交付成果(Envío)

本课产 出:
- `outputs/skill-autodiff.md`: para construir y modificar habilidades de sistemas de búsqueda automática
- `code/autodiff.py`: motor de dirección automática mínimo que puede continuar ampliándose

El valor de la clase construida en este es la base del ciclo de entrenamiento de la red neuronal de la etapa 3.

## 练习(Ejercicios)

1. Por valor 类添加 `__pow__`, hacer su apoyo `x ** n` Prueba$\frac{d}{dx}(x^3)$En el$x=2$时等于 `12.0`¿Qué es eso?

2. 添加激活函数                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `tanh` Prueba$\tanh'(0) = 1$, así como$\tanh'(2) = 0.0707$(valor aproximado)

3. Para un solo neurón construye el gráfico de cálculo:`y = relu(w1*x1 + w2*x2 + b)`△ calculartodos los cinco gradientes,并与 PyTorch 核对──

4. Utiliza el número de parentes realizando el modelo de adelanto automático.`Dual`类, verifica que el motor de modo inverso da la misma dirección.

### 提示(Intigo)

**练习 1。** `Value`Ya se ha definido.`__pow__`❖ Leerlo`_backward`, confirme que se aplica a la transmisión de la escala .$n x^{n-1}$ ¿Qué es lo que está pasando?`x = Value(2.0)`¿Qué es esto?`y = x ** 3`¿Qué es esto?`y.backward()`¿ Qué ?`x.grad`必須為 12.0──

**练习 2。**En el`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$◊ Con tus propios límites $\frac{\tanh(x + h) - \tanh(x - h)}{2h}$ llevar a cabo el control nuclear, en $x = 0$Y $x = 2$处必须一致── es necesario que se haga un acuerdo.

**练习 3。**¿ Qué ?`Value`Construcción de objetos`w1*x1 + w2*x2 + b`, aplicación `relu`, re调用 `backward`◊ Con PyTorch en comparación con el anterior`relu`de entrada por el correcto,`w1`La escala es igual a `x1`Si es negativo, entonces todos los cinco gradientes son 0−.

**练习 4。**En cada uno`Dual`En el centro de almacenamiento un valor numérico y un número de dirección, multiplicando el uso de la ley de multiplicidad $(a, a')(b, b') = (ab, a'b + ab')$ El número de direcciones de entrada se establece en 1, para obtener resultados comparativos de la misma función con el motor de modo inverso `x.grad`¿Qué es eso?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): con la explicación visual de la ley de la cadena en la red neuronal
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html)El sistema de trabajo real
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767): completo de la academia
