# 链式法则与自动微分(Rei da cadeia e Diferenciação Automática)

> Cada um que pode aprender na rede de neurônios, atrás de tudo está separado da lei da cadeia.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- 构建最小自动求导(Autograd) engine, usando Value 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff)计算梯度
- Utilize拓排序 (Topological Sort), realize计算图 (Computational Graph)
-  Utilize apenas um motor de busca automática implementado desde zero, construção de várias camadas de percepção (Multi-Layer Perceptron, MLP) 并训练它学习异或(XOR)
- Utilize um número de valores limitados diferença (Finite Differences) realizar um nível de verificação (Gradient Checking), verificar a autenticidade automática de uma pequena diferença (Fine Differences)

## Para resolver o problema (O problema)

Você já vai procurar uma função simples. Mas a rede neuronal não é uma função simples, mas sim uma combinação de centenas de funções: matrizes multiplicadas, adicionadas, aplicadas, ativadas, reproduzidas, multiplicadas, softmax, transferidas, perdidas, perdas de entropia.

 training network needs to seek loss to each weight gradient── face to millions of parameters, hand calculation impossible to complete; using numerical value method (concordando com o número de valores)

A lei da cadeia fornece base matemática, a lógica da cadeia fornece algoritmo de cálculo.

PyTorch、TensorFlow 和 JAX foram baseados nisso.

## 核心概念 (O conceito)

### 链式法则(Rei da cadeia)

- Não .$y = f(g(x))$, , ,$y$Para o$x$É um número de:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

 Ao longo da cadeia complexa será o número de direções multiplicado, cada um dos seus componentes contribuirá com o número de direções locais

Por exemplo:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

Quando o número de camadas compostas aumenta, a cadeia também se prolonga:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

Cada camada da rede neuronal é um dos componentes desta cadeia.

### 计算图(Grafo computacional)

計算圖把鎖式法则可視化: cada cálculo corresponde a um ponto.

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

Contrastentradia em cada ponto de aplicação de corrente de lei, transformar a gradiência de saída para volta para entrada.

### Modelo de direção e de direção (Forward Mode vs Reverse Mode)

Em cálculo, há duas formas de aplicar a lei da cadeia.

**前向模式（Forward Mode）**De entrada e saída, será direção número para a frente de propagação.$dx/dx = 1$, re-se- a- re através de cada operação.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**De saída para saída, vai gradiente para posterior disseminação.$dy/dy = 1$, reverso por cada operação. É adequado para a situação de entrada em maior quantidade.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

A rede de neurônios tem milhões de entradas, mas apenas uma saída, perdas, e uma única forma de contra-propagação é a de calcular todas as gradientes.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### Use para偶数实现前向模式 (Dual Numbers para Forward Mode)

借助对偶数 (Duple Numbers), o modelo de "predecessão" pode ser realizado de forma muito simples.$a + b\epsilon$, entre os $\epsilon^2 = 0$- Não.

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

Se o número de diâmetros de entrada for definido como 1, a informação de diâmetros será automaticamente transmitida por cada cálculo.

### 构建自动求导引擎(Autograd Engine)

O motor de auto-guia precisa de três partes:

1. **数值封装（Value Wrapping）。**O valor de cada número é conservado em um objeto e em sua escala.
2. **计算图记录（Graph Recording）。**Cada entrada de registro de operação, bem como a função de gradiente do cálculo local.
3. **反向传播（Backward Pass）。**Para calcular o gráfico, fazer uma expansão, re-expansão, re-expansão, em cada ponto aplicado a lei da cadeia.

PyTorch `autograd`Fazer isto é o que é preciso.`torch.Tensor`类封装数值; configuração `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度──

### Mecanismo interno do PyTorch

Quando escreves isto, PyTorch:

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

PyTorch 内部会:

1. Por`x`Criar uma configuração`requires_grad=True`de `Tensor`节点
2. Cada vez que o fizer.`**`- Não.`*`- Não.`+`) todos criaram novos nós, e registaram funções de cálculo
3. 调用 `y.backward()`, em conformidade com o registro de cálculo de desenho de desenho de retorno
4. Cada ponto.`grad_fn`計算局部梯度,并把梯度传给父节点
5. 通过加法将梯度累积到    através do aumento da`.grad`属性中, em vez de cobrir o valor antigo

Este é um gráfico dinâmico (Dynamic Graph), definido por execução (Define-by-Run): por isso, o modelo pode ser usado como um ciclo de controle.

```figure
chain-rule
```

## 动手构建(Construir)

### 第 1 步:Value 类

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

Cada um .`Value`保存数值、梯度(初始为零)、反向计算函数, bem como referência a subnótulos do valor gerado.

### Segundo passo: apoiar o seguimento do cálculo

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

Cada um de nós é responsável pelo seu número de viagens.`out.grad`)。 utilização `+=`, para tratar de situações de vários operações envolvidas no mesmo valor.

### 第 3 步:反向传播 (Passagem para trás)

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

拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排$dy/dy = 1$)。

### § 4o Passo: Requisitos de outros transportes do motor

基础 Value 类支持加法、乘法和 relú― 实际的自动求导引擎还需要更多运算― 下面这些运算足以支持构建神经网络:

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

Aqui o chave é repetir:`__sub__`和 `__truediv__`O sistema de cálculo é definido por uma definição de regras de cadeia, que se aplica a cada um dos níveis de adição, multiplicidade e combinação de números, portanto, não é necessário escrever outras regras, também pode obter a gradiência correta.

### 第 5 步: desde zero construção microtipos multilayer感知机 (MLP)

Tem um valor completo, pode construir uma rede de neurônios. Não precisa de PyTorch, nem precisa de NumPy.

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

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)`- Não.`Layer`É um grupo de neurónios,`MLP`E cada um tem um peso.`Value`, portanto,调用`loss.backward()`E então, a gradiência se espalha para cada parâmetro.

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

É o que é o microgrado: usando Python e micro-grades automáticas para realizar um ciclo de treinamento completo de redes neurais.

### 第 6 步:梯度检查 (Control do grau)

Como confirmar que a probabilidade automática é correta?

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

Usar um formulário complexo para fazer testes:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

Quando o novo cálculo é feito, o teste de gradiente é indispensável. Quando o teste de valores é feito com erros de transmissão, o teste de valores pode ser encontrado.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### Sexta-feira: Contrato de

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

O que é o " nuclear " ?`y = relu(x1*x2 + 1)`❖ Como `x1*x2 + 1 = 7 > 0`, relu está aqui igual a igual a igual função.
`dy/dx1 = x2 = 3`- Não .`dy/dx2 = x1 = 2`◊ resultados do motor coincidem com os números de mão¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 实际使用(Use It)

### Com PyTorch  nuclear对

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

梯度一致── seu motor e PyTorch  obtêm o mesmo resultado, porque adotaram o mesmo método matemático: através da lei da cadeia, realizar o modelo de inversão automática.

### Expressão mais complexa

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

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-autodiff.md`: para construir e modificar sistemas de busca automática habilidades
- `code/autodiff.py`: Minimum automático de direção do motor de extensão

Aqui construído, a classe de valor é a base do ciclo de treinamento da rede neuronal da fase 3.

## 练习(Exercícios)

1. Por valor 类添加 `__pow__`, fazer o seu apoio`x ** n`❖ O teste $\frac{d}{dx}(x^3)$Em$x=2$时等于 `12.0`- Não.

2. 添加激活函数 `tanh`❖ O teste $\tanh'(0) = 1$, bem como $\tanh'(2) = 0.0707$(Valoe aproximado)

3. Para um único neurônio construir cálculo gráfico:`y = relu(w1*x1 + w2*x2 + b)`△ calcular todas as cinco gradações,并与 PyTorch 核对──

4. Utilize para realizar o número de pares para o modelo de direção automática.`Dual`类, verifica que ele e o motor de modo reverso fornecem o mesmo número de direção.

### 提示(Pensas)

**练习 1。** `Value`Já definido.`__pow__`❖ Leia-o `_backward`Confirme que está aplicado à transmissão.$n x^{n-1}$ Operar`x = Value(2.0)`- Não.`y = x ** 3`- Não.`y.backward()`- Não .`x.grad`- Não, não.

**练习 2。**Em`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$- Com o teu próprio limite.$\frac{\tanh(x + h) - \tanh(x - h)}{2h}$ realizar um controlo nuclear,$x = 0$和 $x = 2$É preciso estar de acordo.

**练习 3。**- Não .`Value`Construção de objetos`w1*x1 + w2*x2 + b`, aplicação`relu`, re调用 `backward`◊ Com PyTorch em relação ao anterior`relu`- Não, não.`w1`O gradiente é igual a `x1`Se for negativo, então todas as cinco gradientes são igual a zero.

**练习 4。**Em cada um`Dual`Na reserva um valor numérico e um número de direção, multiplicando usando a lei de multiplicidade.$(a, a')(b, b') = (ab, a'b + ab')$ O número de direções de entrada é de 1, para obter resultados comparativos da mesma função com o motor de modo reverso.`x.grad`- Não.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): Usando a visualização explicar a lei da cadeia na rede neuronal
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html)O sistema de trabalho
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767):全面的学术综述
