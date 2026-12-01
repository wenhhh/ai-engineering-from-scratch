# 从零实现反向传播 (repropagação de volta a partir do zero)

> Controvertida propagada) é fazer o aprendizado se tornar possível. Não há, a rede neuronal é apenas um caro gerador de números randomizados.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 实现 baseado em valor de auto-requerir direção Autograd) motor, construção de cálculo图 Grafo computacional)并通过拓排序 Topological Sort)计算梯度
- Use chain式法则 (Regular da cadeia)
- Simplesmente usando o seu próprio motor de transmissão de zero, treinando redes de várias camadas para resolver problemas de XOR e de círculo interno e externo
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) problema, explicar梯度为什么会指数级缩小

## 问题(O problema)

Sua rede tem apenas uma camada oculta, contendo 768 entradas e 3072 saídas, ou seja, 2.359.296 pesos.

O método simples é: tirar um peso, diminuir um ponto, re-lançar uma vez para a frente, medir a perda de peso, subir ou diminuir, para obter a gradiência do peso.

O método de distribuição é aplicado sistematicamente ao cálculo. Este algoritmo permite que o aprendizado profundo se torne prático. Sem ele, ainda nos encontraremos em problemas de brinquedo.

## 概念(O conceito)

### 将链式法则应用于网络 (Regular da cadeia, aplicada às redes)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$, , ,$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, é o que significa que a linha de transmissão será

Em redes neuronais, a corrente de perda é uma série de operações que vão de entrada a perda. Em cada nível, a função de carga de aplicação, adicionada a uma função de desvio e ativada, é a função de perda, comparada com a saída final e o objetivo.

### 计算图(Graficos computacionais)

Cada um dos pontos é um número de passagem de cada lado, um gradiente de passagem de cada lado.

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

前向传播: Número de valores de esquerda para direita$x$和 $w$ produzir $z_1 = w x$- Não .$b$- Não .$z_2$, Sigmoide  produzir valor activ $a$, reutilizar função de perda comparar $a$Com o objectivo$y$- Não.

Contrastão: gradiente de direita para esquerda.$\partial L/\partial a$(perda com taxa de variação do valor ativo)$\partial a/\partial z_2$(Sigmoid 导数), obtém$\partial L/\partial z_2$△ 再分为 $\partial L/\partial b$(em virtude de$z_2 = z_1 + b$, é igual a .$\partial L/\partial z_2$) e $\partial L/\partial z_1$Então...$\partial L/\partial w = \partial L/\partial z_1 \cdot x$- Não .$\partial L/\partial x = \partial L/\partial z_1 \cdot w$- Não.

Quando se transmite contra-direção, cada ponto do quadro faz apenas uma coisa: recebe a escala de passagem acima, multiplica-se o seu próprio direção local, re-em direção para baixo transmite-se.

### 前向与反向 (para frente versus para trás)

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

Antes de divulgar, conserve todos os valores intermédios:z、a 和 de cada nível de entrada.

### 网络中的梯度流(Fluxo gradiente através de uma rede)

Para redes de três níveis, a gradiência é transmitida em cada nível:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

Cada nível terá uma escala multiplicada pelo número de direções de Sigmoide.$a(1 - a)$, o máximo de valor é de 0,25$a = 0.5$时) ・ atravessadas três camadas, a escala é mais multiplicada $0.25^3 = 0.0156$- Não, não.$0.25^{10} = 0.000001$- Não.

### 梯度消失 (Gradiais desaparecidos)

É o problema da diminuição da gradiência. O sigmoide vai produzir compressão entre 0 e 1, o seu número de direções sempre menor que 0,25; o sigmoide acumula uma camada suficiente, a gradiência vai diminuir para quase nada; o nível inicial recebe uma camada próxima a zero, quase impossível de aprender.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

É por isso que a rede de sigmoide de nível profundo é quase impossível de treinar. O método de solução é a ReLU e suas variações.

### 推导双层网络的梯度(Deriving Gradients para uma rede de 2 camadas)

Daí dá-se uma orientação matemática específica:$x$, Hid Hidden Layer e Output Layer são utilizados Sigmoid, perdas para erro de forma média (Mean Square Error, MSE)

O que é que se passa?

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

Contrário à divulgação:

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

Cada gradiente é o multiplicador do número local de perdas contra a direção de rastreamento.

```figure
backprop-vanishing
```

## 动手实现(Construir)

### 步骤 1:Value 节点(Passo 1: O Nodo de Valor)

Cada número de cálculo se torna um valor. Ele guarda seus próprios dados, gradientes e forma de criação, por isso sabe como inverter a gradiência de cálculo.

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

Atualmente não há nenhuma gradiência (0,0), nem nenhuma função de reversão (空操作)`_children`Registrar quais valores geraram o valor atual, facilitando a posterior realização de uma grande reorganização do quadro.

### 步骤 2:带反向函数的操作(Step 2: Operações com Funções Atrás)

Cada operação cria um novo valor, e define a gradiência de como o fluxo é contra-directo através dele.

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

对于加法:$\partial(a+b)/\partial a = 1$- Não .$\partial(a+b)/\partial b = 1$, portanto, as duas entradas são diretamente recebidas e as saídas são graduais.

对于乘法:$\partial(ab)/\partial a = b$- Não .$\partial(ab)/\partial b = a$ Cada entrada recebe outro valor de entrada multiplicado pela escala de saída

`+=`至关重要── um valor pode ser utilizado por várias operações, sua gradiência é a soma de todos os caminhos de passagem da gradiência──

### 步骤 3: Sigmoide e perda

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

Sigmoid 的导数为 $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$                                                                                                                                                                                                                                                              $\text{sigmoid}(x) = s$, recíproco, não necessária extra-calculação.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为 $(\text{predicted} - \text{target})^2$ Nós usamos o valor de +                                                                                                                                                                                                                                                           

### 步骤 4:反向传播(Passo 4: Passagem para trás)

拓排序保证节点处理顺序正确: primeiro completa gradiência do节点累积, depois através desse节点 continuar a se espalhar.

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

Desde o perdão começaram a ser 1,0, porque$dL/dL = 1$), ao longo da sequência posterior do quadro em direcção ao longo de cada ponto `_backward`Vai transmitir a sua graduação aos seus filhos.

### 步骤 5:Layer e Rede(Passo 5:Layer e Rede)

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

Neurônios  recepção, entrada, cálculo, aumento de peso e com posição, reaplicação Sigmoid.$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(Saturation) ――Layer is Neuron 列表, Network is Layer 列表──`parameters()`方法收集全部可学习的价值,供我们更新──

### 步骤 6: treinamento XOR(Passo 6: Treinamento em XOR)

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

Observar a perda de baixa. De previsão de tempo a saída de XOR correta, todo o processo é totalmente impulsionado pela gradiência de cálculo de propagação de inversão.

### 步骤 7:圆内外分类(Passo 7: Classificação do círculo)

No segundo curso, você ajudou manualmente o peso do círculo dentro e fora, agora deixe a rede aprender.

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

Aqui o uso online aumenta a sua taxa de descenso (SGD): cada amostra atualiza o peso, em vez de acumular toda a batida.

无需手动调整,网络会自发发现圆形决策边界――这就是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(Use It)

PyTorch usa várias linhas para completar todos os trabalhos. O conceito central é o mesmo: auto-requisitação, direção e construção de um gráfico de cálculo, e seguimento de um gráfico de cálculo.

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

`loss.backward()`Para o teu lado.`total_loss.backward()`- Não .`optimizer.step()`Para o que escrever`p.data -= lr * p.grad`- Não .`optimizer.zero_grad()`Para o teu lado.`net.zero_grad()` Algoritmos iguais, alcançar a intensidade industrial.  PyTorch  processamento de GPU 加速、混合精度 (Mixed Precision)  梯度检查点 (Gradient Checkpointing)  e cem tipos de níveis de rede, mas a reversação continua a ser aplicada no mesmo cálculo.

訓練先執行前向传播,再執行反向传播,然后更新权重──推理(Inferência) só executar前向传播, não há gradiente, nem também actualizar o权重── Esta diferença é importante, pois o ambiente de produção executa é o推理──调用 Claude ou GPT, como API 时, você está em execução do推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词, para diagnosticar qualquer problema de gradiência na rede neuronal ((( desaparecer、 explodir、NaN)

## 练习(Exercícios)

1. Por valor 类添加 `__sub__`方法 $(a - b = a + (-1 \cdot b))$, e depois realizá-lo .`__neg__`- É o que é?$(a - b)^2$É simples expressar a sua forma de calcular a gradiência, em comparação com o resultado realizado, a verificação de corretão.

2.  为 Valor Adicionado `relu`方法(输出 $\max(0, x)$- Não .$x \gt 0$时导数为 1,否则为 0) ⋅ Usar relú 替换隐藏层的Sigmoid, novamente treinar XOR 并比较收速度── Você deve ver treinamento mais rápido, isso é para a quarta 课作预告──

3. Para valorizar o número inteiro`__pow__`- É o que vou fazer.`mse_loss`替换为规范的 `(predicted - target) ** 2`Expressão, nível de verificação e conformidade com a realização original.

4. Em um ciclo de treinamento, adicione a gradiência de corte`backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4 层以上, usando Sigmoid), comparar com 无剪时的损失曲线── é a primeira linha de prevenção da explosão de gradientes de gradientes (Exploding Gradients)──

5. Construir uma visualização: depois de treinar XOR, imprimir a gradiência de cada parâmetro na rede, encontrar a menor camada de gradiência.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Rumelhart、Hinton v. Williams,通过反向传播误差学习表示(Ler representações por erros de propagação de volta)(1986): fazer o contra-direção se tornar o mainstream并开启多层网络训练的论文
- 3Blue1Brown,神经网络(Neural Networks)系列 (https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): Sobre a melhor visibilidade do fluxo de transmissão e da rede
