# 激活函数(Funciones de activación)

> 无非线性,100层网络也只是一个复杂包装的矩阵乘法──激活函数是让神经网络能够使用曲线思考的门──

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el zero de la implementación de Sigmoid, tanh, ReLU, Leaky ReLU, GELU, Suish, Softmax y su número de conductores
- 测采采用不同激活函数的 10 层以上网络中的激活值幅度,诊断梯度消失 (extinction gradient) problema
- 检测 ReLU 网络中的死亡神经元(Dead Neuron), explica GELU por qué puede evitar este fallo
- Para determinar la estructura (transformer, CNN, RNN, output layer) seleccionar correctamente la función de activación

## 问题(El problema)

堆叠两个线性变换:$y = W_2(W_1 x + b_1) + b_2$❖ Desarrollate$y = W_2 W_1 x + W_2 b_1 + b_2$, es decir .$y = Ax + c$, sigue siendo un cambio de línea. No importa cuántas capas lineares se acumulen, los resultados se reducen a una sola matriz multiplicada.

Esto no es sólo un hobby teórico. Significa que la red de línea profunda realmente no puede aprender XOR, no puede clasificar los conjuntos de datos de la espiral, no puede reconocer la cara de la persona, no hay función activa, la profundidad es sólo una suposición.

La función activación rompe la relación lineal. La función activación puede cambiar de nivel de salida a nivel de la red, permitiendo que la red pueda moverse hacia el límite de la decisión, acercarse a cualquier función, realmente aprender. Pero la función activación puede hacer desaparecer la escala hasta el zero. La función activación en la red profunda puede decidir directamente si la red puede aprender.

## 概念(El concepto)

### ¿Por qué necesita no lineal?

矩阵乘法具有可组合性──向量先乘矩阵 $A$¡ ¡ ¡ Cuidado con la vida!$B$, igual precio a la vez$AB$ Esto significa una pila de diez capas lineales, matemáticamente equivalentes a una capa lineales con una matriz grande Todos estos parámetros y profundidad son blancos  Necesita alguna operación para romper esta cadena, la función activa es responsable de ello

证明如下──线性层计算 $f(x) = Wx + b$❖ La composición de dos niveles:

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

¿Qué es esto?

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

Solo hay una capa entre las dos capas$g()$¿Qué es esto ?

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

Ahora no puedo seguir adelante.$W_2 g(W_1 x + b_1) + b_2$Por lo tanto, puede expresar una función no lineal, cada vez que se incrementa una capa de función activa, se aumenta la capacidad de expresión.

### S 形函数(Sigmoid)

Función activación más temprana de la red nerviosa.

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微, será cualquier número real mapeado para un valor similar a la probabilidad──

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

El número de conductores en$x = 0$时达到最大值 0.25──反向传播中梯度会逐层相乘──十层Sigmoid significa que la escala sigue siendo diez veces multiplicada por un máximo de 0.25:

```math
0.25^{10} = 0.000000953674
```

结果不到原始信号的百万分之一――这是梯度消失的问题――早期层梯度变得太小,权重几乎不再更新――网络看似在学习,后层的损失在下降,但最初几层已经结了――深层Sigmoid 网络根本训练不动――

Otro problema es el sigmoide 输出始终为正(0到 1), lo que significa que la escala de los diferentes pesos siempre es igual, lo que lleva a la escala a bajar cuando se sale de la trayectoria de forma.

### 双曲正切(Tanh)

以零为中心的 Sigmoid 版本──

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, por lo que se eliminó el problema de la trajectoria 形──

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

El máximo de conductores en $x = 0$时为1.0,是Sigmoid的四倍――但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零――十层仍将压缩梯度,只是程度较轻――

### ReLU: El avance)

修正线性单元(Rectified Linear Unit,ReLU) ・・・Nair 和 Hinton 于 2010年将将它推广到深度学习中(函数本身可追溯到福岛 1969年的工作),它改变了一切──

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$△ 导数 muy simple:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

 Para la entrada correcta, no ocurrirá la desaparición de la escala.                                                                                                                                                                                                                                                     

Pero existe un modelo de fallo: neuronas de muerte. Si la entrada de carga de un neurón es siempre negativa (proveniendo de un empeoramiento de peso más negativo o inadecuado), la salida es siempre cero, el gradiente siempre cero, y nunca se actualizará.

### 泄漏修正线性单元(ReLU filtrado)

 solucionando el neural de la muerte el método más simple

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

Entre ellos $\alpha$Es un pequeño número constante, generalmente 0.01── un semiaxio negativo con una pequeña inclinación y no cero, por lo que los nervios de la muerte todavía pueden obtener la gradiente de señal y recuperarse──

### GELU:现代默认选择 (GELU: El defecto moderno)

高斯误差线性单元(Gaussian Error Linear Unit, GELU), presentado por Hendrycks 和 Gimpel en 2016, es la función de activación de la mayoría de los transformadores modernos.

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

Entre ellos $\Phi(x)$Es la función de distribución acumulada de la distribución normal de la norma normal.

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU 处平滑,允许小负值(ReLU 则将负值硬截断为零),还有概率解释: por cada entrada en alta distribución bajo la probabilidad de que se haga justo por su aumento de su peso。 Este tipo de control de la puerta es superior a ReLU en la estructura de Transformer, ya que la gradiente fluye mejor, y evita completamente el problema de los nervios de muerte。

### Suizo / Sigmoide 线性单元(Suizo / SiLU)

Ramachandran  et al. en 2017 a través de la búsqueda automática encontró su función de activación automática controlada.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

El expreso oficial de Swish es:$x \cdot \text{sigmoid}(x)$ Google  Buscar automáticamente activar la función espacio y encontrarlo, es decir, hacer que la red neuronal diseñe los componentes de la red neuronal 

Como GELU, se planea, no se modifica, y permite un pequeño valor negativo. Diferencias muy pequeñas: GELU utiliza Sigmoid 门控, GELU utiliza高斯 CDF, en la práctica, ambos funcionan casi igual.

### Softmax:输出激活(Softmax: La activación de la salida)

Softmax no se utiliza en la capa oculta. Se convertirá en la distribución de probabilidad.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

Cada salida está entre 0 y 1, todas las salidas son 1, por lo que es la función de activación final estándar más grande logit obtiene la probabilidad más alta, pero a diferencia de argmax, softmax, y conserva información de confianza relativa.

### 形形对比 (comparación de formas)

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

### 梯度流对比 (Conparar el flujo de gradientes)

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

### 何時选择哪种激活 (Cuál activación cuándo)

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

## 动手实现(Construirlo)

### 步骤 1: implementar todas las funciones activadas y su导数(Pase 1: Implementar todas las funciones de activación con derivados)

Cada función recibe un número de puntos y regresa a un número de puntos. La función de dirección correspondiente recibe la misma entrada, regresa la escala.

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

### Paso 2: Visualizar dónde mueren los gradientes)

Entre -5 y 5 se obtendrán 100 puntos de gradiente de cálculo. Imprimirán gráficos directos, mostrando la gradiente de cada función activa en qué posiciones se acercan a cero.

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

### 步骤 3: 梯度消失实验(Pase 3: Experimento de desaparición gradiente)

Se utiliza el sigmoide y el ReLU, para hacer que la señal se mueva hacia adelante a través de la N 层, la medida de la variación de la magnitud del valor activado.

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

### Paso 4: Detector de neuronas muertas

Crear ReLU 网络, entrar y entrar, estadística de cuántos neuronas nunca se activaron.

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

### 步骤 5: entrenamiento en comparación,Sigmoid、ReLU con GELU(Pase 5: Comparación de entrenamiento -- Sigmoid vs ReLU vs GELU)

Utiliza tres diferentes funciones de activación, entrenando en el conjunto de datos de forma redonda la misma red de dos niveles.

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

PyTorch para todos los activados ofrece dos formas de función y de módulo:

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

RNN y LSTM estado oculto con tanh,门控用Sigmoid; pero hoy en día desde el modelo de construcción de cero, usted probablemente no volverá a usar RNN.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-activation-selector.md`:可复用提示词, ayudar a usted a elegir adecuadamente la función de activación para cualquier arquitectura

## 练习(Ejercicios)

1. 实现参数化 ReLU(Parametric ReLU,PReLU), hacer que la carga media de la inclinación $\alpha$成为可学习参数──在圆形数据集上训练,并与固定斜率的泄漏 ReLU比较──

2. ¿La escala desaparecer experimentar de 10 niveles a 50 niveles? ¿Descubrir Sigmoide, tanh, ReLU, GELU en cada nivel de amplitud? ¿En qué nivel de cada función de activación se encuentra la señal de cerca de cero?

3. 实现指数线性单元(Unidad lineal exponencial,ELU):$x \gt 0$时    tiempo$\text{elu}(x) = x$¿ Qué ?$x \le 0$时为 $\alpha (e^x - 1)$ En la misma red compararlo con la proporción de neuronas mortales de la RELU

4. Traditividad de salud monitor que se ejecuta durante la construcción de entrenamiento: calcula la longitud media de la gradación de cada nivel por ronda

5.  Modificar el entrenamiento en comparación con la experiencia, usando el conjunto de datos XOR de la clase 01   sustituir el conjunto de datos de forma redonda ◊ ¿Cuál es la activación en XOR en la que se recibe más rápido? ¿Por qué es diferente al resultado del conjunto de datos de forma redonda?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Nair 与 Hinton, 修正线性单元改进受限玻尔兹曼机(Rectified Linear Units Improve Restricted Boltzmann Machines) (2010): introducción de ReLU、让深层网络能够训练的论文
- Hendrycks y Gimpel,高斯误差线性单元(Gaucian Error Linear Units (GELU))(2016): propuesto más tarde para convertirse en Transformer 默认选择的激活函数
- Ramachandran 等,搜索激活函数(Buscar funciones de activación)(2017): a través de búsqueda automática descubre Swish, mostrar que el diseño de función activa se puede automatizar
- Glorot 与 Bengio,理解深度前神经网络的训练困难(Entender la dificultad de entrenar redes neuronales de entrada profunda)(2010):诊断梯度消失/爆炸并提出Xavier 初始化的论文
- Bienvenido, Benguio, Courville, 深度学习 (¿Cómo aprender en profundidad?) 第 6.3 章 (https://www.deeplearningbook.org/): Examen de la rigurosa descripción de las unidades ocultas y de las funciones activas
