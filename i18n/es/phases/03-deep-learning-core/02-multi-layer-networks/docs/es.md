# Multlayer network与前向传播 (Multi-Layer Networks y Pases de Vía)

> Un neurón pinta una línea recta.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la construcción de contenidos de capa y red de tipo red de múltiples niveles, ejecutar completo de anterior a la transmisión
-  rastreo de la red de cada nivel de la matriz dimensiones, identificación de forma no coincide problema
- 解释堆叠非线性激活如何使网络学会曲的决策边界(Limitación de la decisión)
- Uso manual de ajuste Sigmoide 权重的 2-2-1 架构解决 XOR 问题

## 问题(El problema)

Un solo neurón sólo puede dibujar una línea, solo así: en el medio de datos dibujar una línea recta. Los problemas reales de la IA, incluyendo el reconocimiento de imágenes, el entendimiento de lenguaje y el juego de los cimientos, necesitan curvas.

En 1969, Minsky y Papert demostraron esta limitación de la mortalidad: la red de un solo nivel no puede aprender XOR, pero en matemáticas es imposible.

Esto hizo que la financiación de la investigación de la red neuronal se interrumpiera durante más de diez años. A la vista de los hechos, el método de solución era evidente: dejar de usar una sola capa, sino que los nervios se acumulan en varias capas.

Esta composición es una red de múltiples capas, que es la base de todos los modelos de aprendizaje profundo del entorno de producción de hoy.

## 概念(El concepto)

### 网络层:输入、隐藏、输出(Layers: Entrada, oculta, salida)

La red multilayer contiene tres clases:

**输入层（Input Layer）**Se trata de un sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de

**隐藏层（Hidden Layers）**En el caso de los sistemas nerviosos, el valor de la función de activación se llama oculta porque estos valores no aparecen directamente en los datos de entrenamiento.

**输出层（Output Layer）**Dos clases de neuronas con un sigmoide, probablemente cada clase debe responder a un neurón.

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

Este es un 2-3-1 网络: dos entradas, tres neuronas ocultas, una salida. Cada conexión tiene un peso, cada neurona (excepto los puntos de entrada) tiene una posición de desvío.

Cada nivel produce un vector numérico, llamado estado oculto (Hidden State) ⋅ para el texto, el estado oculto aumenta la dimensión, codifica un word en 768 números para captar el significado; para la imagen, reduce la dimensión, comprime millones de imágenes en forma de procesamiento ⋅ para el resultado del aprendizaje se muestra en estado oculto ⋅

### 神经元与激活 (Neurones y activaciones)

Cada neural hace tres cosas:

1. Cada entrada se multiplicará por el peso de la carga
2. Para todas las multiplicidades y posiciones
3. 将结果传入 activación de la función

Actualmente utiliza Sigmoid 激活函数:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

Sigmoide se comprimirá a (0, 1) 区间── mayor entrada positiva hace que la salida se acerque a 1, mayor entrada negativa hace que la salida se acerque a 0, 0 y se proyecta a 0,5─ esta línea de curva plana hace posible el aprendizaje: diferente al duro de la máquina de percepción, sigmoide 处处处有梯度(Gradient)。

### 前向传播: datos cómo流动(Forward Pass: Cómo fluyen los datos)

Antes de la difusión se introducirá datos de una manera a otra en la red, hasta que se produzca la difusión.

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

Cada nivel realiza tres operaciones:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

La salida de una capa se convierte en la entrada de una capa inferior, esto es todo el proceso de transmisión hacia adelante.

### 矩阵维度(Dimensiones de la matriz)

追踪维度 es la habilidad de entrenamiento más importante en el aprendizaje profundo.

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

规则是: 第 $k$La estructura de la estructura$W$de forma (neuronas en la capa, neuronas en la capa menos la uno)

### 通用逼近定理 ((Teorema de la aproximación universal)

En 1989, George Cybenko demostró una conclusión importante: posee una sola capa oculta y una red neuronal suficiente de neuronas, que puede acercarse a cualquier función continua con cualquier precisión necesaria.

Esto no significa que la estructura en teoría tiene esta capacidad, sino que en la práctica, las redes más profundas (más niveles, más niveles, menos neuronas) necesitan la misma función para aprender la cantidad de componentes, mucho menos que las redes más amplias y más bajas.

En la perspectiva, cada neurón oculto de la capa oculta aprende una 凸起或特征── colocará suficientes 凸起在适当位置,就能接近任意平滑曲线── cada neurón más,凸起越多,接近效果越好──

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

###                                                                                                                                                                                                                                                               

La red de ciencias se puede combinar:堆叠、串联, también se puede并行运行──Whisper 使用编码器(Encoder) 网络处理音频,再用独立的解码器(Decoder) 网络生成文本──现代大语言模型──LLM) 仅使用解码器,BERT 仅使用编码器,T5 同时使用编码器和码器──架构选择决定了模型能做什么──

```figure
mlp-forward
```

## 动手实现(Construirlo)

Utiliza Python puro, no necesita numpy. Cada una de las matrices de operaciones se compone desde cero.

### 步骤 1: Sigmoide 激活(Pase 1: Activar Sigmoide)

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

Se limitará el valor de la cantidad a [-500, 500] para evitar la revuelta.`math.exp(500)` Muy grande pero limitado,`math.exp(1000)`Es un gran éxito.

### 步骤 2:Clase de capa 类(Pase 2: Classe de capa)

El cálculo más importante en todo el aprendizaje profundo es la matriz multiplicada. Cada uno de los niveles es el eje de la matriz multiplicada.$y = Wx + b$ Sólo esta ecuación ocupa el 90% del cálculo de la red neuronal

Una capa conserva una matriz de peso y una de desviación, su método de avanzada  recepción de entrada y salida                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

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

权重矩阵的形状为 (n_neurones, n_inputs) ⋅ cada línea es un neuro para responder a todas las entradas de peso ⋅ hacia adelante 方法遍历神经,计算加权和与偏置,应用 sigmoid,然后收集结果──

### 步骤 3: Red 类(Pase 3: Clasificación de red)

网络就是层的列表──前向传播将它们链上:第 $k$层的输出传入第 $k+1$La capa.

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

Esto es todo el proceso de transmisión, sólo se necesitan cuatro líneas de lógica.

### 步骤 4: Usar la mano para resolver XOR(Pase 4: XOR con Pesos A Mano)

En la primera clase, la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la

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

较大的权重 (20, -20) 使Sigmoid表现如阶跃函数──第一隐藏神经元近似 OR,第二近似 NAND,输出神经元对两者执行 AND,从而得到XOR──

### 步骤 5:圆内外分类(Pase 5: Clasificación del círculo)

Más difícil: juzgar dos puntos en la dimensión del punto de partida en el centro, dentro o fuera de un círculo de 0,5 de diámetro.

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

El uso de la red en el tiempo de la distribución de la información no es bueno, pero la distribución de la información se puede seguir funcionando.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

随机权重的准确率很差,往往还不如一律猜多数类──经过训练 (第3 课), esto también contiene 8 estructuras de nervios ocultos que dibujarán una curva límite, entre el círculo interior y el círculo exterior.

## 实际应用(Use It)

PyTorch utiliza cuatro líneas para completar todas las funciones:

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

`nn.Linear(2, 8)`Sobre la capa de la estructura de la estructura de la estructura:`nn.Sigmoid()`Para cada elemento que se aplica a su función Sigmoid.`nn.Sequential`Para adaptarse a tu red, en orden de las cadenas.

La diferencia depende de la velocidad y la escala. PyTorch puede funcionar en GPU, procesar en masa millones de muestras y calcular automáticamente la gradiencia necesaria para la transmisión inversa. Pero la lógica de transmisión inversa es exactamente la misma que la que acaba de implementar desde cero.

## 交付成果(Envío)

Este curso se desarrolla en un diseño de red de arquitectura de la red de diseño de la red de arquitectura de la red de diseño de la red de arquitectura de la red de diseño de la red de arquitectura de la red de arquitectura de la red de diseño de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de la red de arquitectura de arquitectura de la red de arquitectura de la red de arquitectura de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de la ciudad de México.

- `outputs/prompt-network-architect.md`

 Para problemas específicos, se puede utilizar el número de niveles  número de neuronas de cada nivel y la función de activación.

## 练习(Ejercicios)

1. construir una 2-4-2-1 网络(dos capas ocultas), utilizando el poder de arbitrar sobre XOR datos ejecutar y transmitir.

2. ¿La cantidad de neuronas ocultas cambiará el rango de salida o distribución? ¿Por qué?

3. Por la realización de la red`count_parameters`方法,返回可训练权重和偏置的总数―― en el 784-256-128-10 网络 (clásico MNIST) 架构 (en inglés) en el test, ¿cuántos parámetros tiene?

4. 实现 3-4-4-2 网络的前向传播──输入 RGB 颜色值(归结到0-1), observar dos salidas── es una simple dos clases de colores de la estructura de los tipos de arquitetura──

5. Us泄漏阶跃(Leaky Step) función sustituye Sigmoid:z < 0 时返回 0.01 * z,否则返回 1.0。 Us步骤 4 Similar hand调权重对 XOR 执行前向传播。 ¿También funciona? ¿Por qué más tiende a la ligera Sigmoid y no a la dura corte?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- Michael Nielsen,神经网络与深度学习 (Red Neural y Aprendizaje Profundo) 第 1-2 章 (http://neuralnetworksanddeeplearning.com/): La explicación gratuita más clara de la estructura de la red y de la comunicación hacia adelante, con una visibilización interactiva
- Cybenko,Sigmoid 函数叠加的逼近 (en inglés) (1989):
- 3Blue1Brown, ¿qué es realmente una red neuronal?https://www.youtube.com/watch?v=aircAruvnKk): con 20 minutos de visibilización de la red de capa, peso y transmisión hacia adelante, ayudar a establecer un modelo de la mente correcto
- Bienvenido, Benguio, Courville, 深度学习, 第 6 章 (https://www.deeplearningbook.org/): Referencia estándar de múltiples niveles de redes, disponible en línea
