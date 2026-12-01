# 激活函数(Ativação Funções)

> 没有非线性, a rede de 100 layers é apenas uma combinação de matrizes de embalagens complexas. A função de activação é para que a rede de neurônios possa pensar com curvas.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Desde zero realizar Sigmoid、tanh、ReLU、Leaky ReLU、GELU、Swish、Softmax  e seus
- ∆o-métricas de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de
- 检测 ReLU 网络中的死亡神经元(Dead Neuron), explicar GELU por que pode evitar este modelo de falha
- Para determinar a estrutura ((Transformer、CNN、RNN、输出层) escolher a função de activação correta

## 问题(O problema)

堆叠两个线性变换:$y = W_2(W_1 x + b_1) + b_2$- O que é que eu faço?$y = W_2 W_1 x + W_2 b_1 + b_2$- Não , não .$y = Ax + c$, ainda é uma mudança linear. Não importa quantas camadas lineares são acumuladas, os resultados serão degradados para uma única matriz multiplicada.

Isto não é apenas um hobby teórico. Significa que a rede linear de nível profundo realmente não pode aprender XOR, não pode classificar os conjuntos de dados de espiral, não pode reconhecer a face de alguém, não há função ativa, a profundidade é apenas uma ilusão.

A função de ativação faz com que a gradiência desapareça até zero (sigmoide) na rede profunda (explosão até infinito) ou que os neurônios morram permanentemente (realização) com maior desvio negativo (realização) (seleção de funções de ativação)

## 概念(O conceito)

### Por que é necessário não-linearidade)

矩阵乘法具有可组合性──向量先乘矩阵 $A$Re-realizar$B$, igual ao preço de multiplicação$AB$ Isto significa que se acumula dez camadas lineares, matematicamente equivalentes a uma camada linear com uma grande matriz Todos esses parâmetros e profundidade são bem-vindos  Necessita de alguma operação para quebrar esta cadeia, a função de ativação é responsável por isso

证明如下──线性层计算 $f(x) = Wx + b$❖ Empilhadas em duas camadas:

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

- Não .

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

Ainda há apenas uma camada. Entre as duas camadas, entra a atividade não linear.$g()$- Não .

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

Agora não consigo juntar-me.$W_2 g(W_1 x + b_1) + b_2$Não pode ser simplificado para uma única transformação linear. A rede pode, portanto, representar uma função não linear, cada vez que um nível de função activa é aumentado, aumenta a capacidade de expressão.

### S 形函数(Sigmoid)

Função de ativação mais antiga da rede nervosa:

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微, será qualquer número real mapeado para um valor similar à probabilidade.

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

O número de condução$x = 0$时达到最大值 0.25──反向传播中梯度会逐层相乘──十层 Sigmoid significa que a escala continuação10 vezes multiplicada pelo máximo de 0.25:

```math
0.25^{10} = 0.000000953674
```

O resultado não chega a um milhão de sinais originais. É o problema da diminuição da escala. A escala inicial é muito pequena, o peso quase não se renova.

Outro problema é o sigmoide 输出始终为正(0到 1), o que significa que a gradiência de cada peso é sempre igual ao número, levando à queda da gradiência quando se desce.

### 双曲正切(Tanh)

以零为中心的Sigmoid 版本──

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, eliminando assim o problema da trajectória

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

O máximo de condução$x = 0$时为1.0,是Sigmoid的四倍――但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零――十层仍将压缩梯度,只是程度较轻――

### ReLU:突破(ReLU: O avanço)

修正线性单元(Rectified Linear Unit,ReLU) ・・・Nair 和 Hinton 于 2010年将它推广到深度学习中(函数本身可追溯到福岛 1969年的工作),它改变了一切──

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$导数非常简单:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

Para a entrada correta, não ocorre a diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição da diminuição.

Mas existe um modelo de falha: neurônios da morte. Se a entrada de carga de um neurônio é sempre negativa (se a entrada de carga de um neurônio é sempre negativa), a saída é sempre zero, o gradiente sempre é zero, nem nunca será renovado.

### 泄漏修正线性单元(Leaky ReLU)

O método mais simples para resolver o problema da morte.

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

Entre eles $\alpha$É um pequeno número constante, normalmente 0,01──a semia-axe negativa tem uma pequena inclinação e não zero, por isso os nervos da morte ainda podem obter gradiente de sinal e recuperar──.

### GELU:现代默认选择 (GELU: O padrão moderno)

高斯误差线性单元(Gaussian Error Linear Unit, GELU), apresentado por Hendrycks 和 Gimpel em 2016, é a função de activação padrão de BERT、GPT 和大多数现代 Transformer──

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

Entre eles $\Phi(x)$É uma função de distribuição acumulada de estándares normais (CDF)

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU 处平滑,允许小负值(ReLU 则将负值硬截断为零),还有概率解释:按每个输入在高斯分布下为正的可能性为其加权──这种平滑门控制(Gating) é superior a ReLU na estrutura do Transformer, pois a gradiência é melhor, e evita completamente o problema do neurônio da morte──

### Suíço / Sigmoide 线性单元(Suíço / SiLU)

Ramachandran  et al. em 2017 através de auto-search descoberto de auto-controlado ativar função.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

O seu discurso oficial é:$x \cdot \text{sigmoid}(x)$ Google  através de pesquisa automática ativar função espaço descobri-lo, isto é, fazer a rede de design de componentes da rede de neurônios

Assim como o GELU, ele é simples e não simples, e permite um pequeno valor negativo. Diferença muito pequena: o GELU usa o Sigmoid 门控, o GELU usa o CDF elevado.

### Softmax:输出激活(Softmax: Ativação de saída)

Softmax não é usado para camadas ocultas.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

Cada saída é entre 0 e 1, todas as saídas são 1, portanto, é um tipo de função de ativação final padrão. O maior logit obtém a maior probabilidade, mas diferentemente de argmax, Softmax é muito pequeno, e retém informações relativamente confiáveis.

### 形形对比 (Comparação de formas)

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

### 梯度流对比 (Conparar fluxo gradiente)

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

### 何時选择哪种激活 (Qual a ativação quando)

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

## 动手实现(Construir)

### 步骤 1: implementar todas as funções activadas e seus derivados (Step 1: Implementar todas as funções de ativação com derivados)

Cada função recebe um floating point e retorna a um floating point.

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

### 步骤 2:可视化梯度消失的位置(Passo 2: Visualizar onde os gradientes morrem)

Entre -5 a 5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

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

### 步骤 3: 梯度消失实验(Passo 3: Expérimento Gradiente Desaparecido)

Use o sigmoide e o ReLU, deixe o sinal avançar através da N                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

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

### 步骤 4: Neuro detector de morte

Crear ReLU 网络, 传入随机输入,统计有多少神经元从未活跃──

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

### 步骤 5: treinamento em relação ao Sigmoide, ReLU e GELU (Step 5: Comparador de treinamento - Sigmoide vs ReLU vs GELU)

Usando três diferentes funções de ativação, treinando na mesma rede de duas camadas em conjunto de dados circulares, os círculos são divididos em 1 e os círculos são divididos em 0), comparando a velocidade de recepção e a velocidade de recepção.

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

## 实际应用(Use It)

PyTorch para todas as atividades fornece duas formas de função e de módulo:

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

Transformador 隐藏层用 GELU,CNN 隐藏层用 ReLU,分类输出层用 Softmax,归归输出层不用激活函数(线性),概率输出层用 Sigmoid──就这些──从这些默认选择开始,有证据时才修改──

RNN 和 LSTM estado oculto usando tanh,门控用Sigmoid; mas hoje em dia, desde o modelo de construção zero, você provavelmente não vai mais usar RNN。ReLU 网络中有神经死亡,就切换到GELU。

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-activation-selector.md`:可复用提示词, ajudar você a escolher função de ativação adequada para qualquer arquitetura

## 练习(Exercícios)

1. 实现参数化 ReLU(Parametric ReLU,PReLU),让负半轴斜率 $\alpha$成为可学习参数──在圆形数据集上训练,并与固定斜率的Leaky ReLU比较──

2. A experiência de diminuição de gradiente de 10 níveis é transformada em 50 níveis.

3. 实现指数线性单元(Unidade linear exponencial, ELU):$x \gt 0$时  $\text{elu}(x) = x$- Não .$x \le 0$时为 $\alpha (e^x - 1)$ Em comparação com a proporção de neurônios mortais da ReLU na mesma rede

4. 梯度健康监测器: 梯度健康监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度监测器: 梯度的平均梯度的平均梯度的平均水平低于每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每轮每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每次每

5.  Modificar o treinamento em comparação com a experiência, usando o conjunto de dados XOR da primeira classe substituindo o conjunto de dados circulares.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Nair 与 Hinton,修正线性单元改进受限玻尔兹曼机(Rectified Linear Units Improve Restricted Boltzmann Machines)(2010): introdução à ReLU、让深层网络能够训练的论文
- Hendrycks e Gimpel,高斯误差线性单元(Gaussian Error Linear Units (GELUs))(2016): proposta mais tarde tornar-se Transformer 默认选择的激活函数
- Ramachandran 等,搜索激活函数(Buscar funções de ativação)(2017): através de busca automática descobrir Swish, mostrar função activada design pode ser automatizada
- Glorot 与 Bengio,理解深度前神经网络的训练困难(Compreender a dificuldade de treinar redes neurais profundas de feedforward)(2010): diagnóstico梯度消失/explosion并提出 Xavier 初始化的论文
- Bom companheiro, Benguio, Courville, 深度学习, 第 6.3 章 (https://www.deeplearningbook.org/): Exemplos rigorosos das funções de unidade oculta e activação
