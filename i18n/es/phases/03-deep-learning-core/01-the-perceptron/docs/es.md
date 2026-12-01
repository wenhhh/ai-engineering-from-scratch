# 感知机(El Perceptron)

> 感知机 (Perceptron) es la unidad básica de la red neuronal (Neural Network) ∙ 拆开来看, de la cual sólo hay un peso, una posición y una decisión.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Usar Python desde el zero realizar percepción máquina, incluyendo el derecho de actualización de reglas y la función de activación de etapas
- 解释为什么单个感知机只能解决线性可分 (Linearly Separable) problema,并演示学习异或 (Exclusive OR,XOR) fallo de la situación
- 组合或门(OR) 、与非门(NAND) 和与门(AND), construir múltiples capas de percepción de máquina(Multi-Layer Perceptron,MLP) para resolver el problema de XOR 
- Utiliza Sigmoid  activación de la función y la reversación de la propaganza (repropagación) entrenar red de dos niveles, hacer que su autociencia XOR

## 问题(El problema)

Usted ya sabe el tamaño de vector y punto de producción, también sabe que la matriz puede cambiar de entrada a salida. Pero ¿cómo se puede utilizar el cambio?

La máquina de percepción responde a esta pregunta. Es una de las máquinas de aprendizaje más simples: recibe entrada, multiplica peso, multiplicación de peso, multiplicación de prejuicios, luego toma una decisión, se vuelve a ajustar.

Comprender la máquina de percepción, también ya comprendió lo que es exactamente el código: ajustar el valor numérico hasta que la salida coincida con la situación real.

## 概念(El concepto)

### Una neurona, una decisión.

感知机接收 $n$个输入,将每输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 () 

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) del tratamiento es muy directo: si加权和加上偏置 $\ge 0$,就输出 1;否则输出 0──

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

Este es un sistema de clasificación lineal (Linear Classifier) (WEB que define una línea directa (en más alta dimensión es el superplano, el hiperplano), y se divide en dos regiones (en más alta dimensión es el superplano, el hiperplano).

### 决策边界 (La frontera de la decisión)

Para dos entradas, percibir la oportunidad de dibujar una línea directa en el espacio de dos dimensiones:

```
  x2
  ┤
  │  类别 1         /
  │    (0)          /
  │                /
  │               / w1·x1 + w2·x2 + b = 0
  │              /
  │             /     类别 2
  │            /        (1)
  ┼───────────/──────────── x1
```

En un lado de la línea directa todos los puntos de salida son 0, en el otro lado todos los puntos de salida son 1.

### 学习规则 (la regla del aprendizaje)

Las reglas de aprendizaje de la máquina de percepción son muy simples:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

Si el pronóstico es correcto,$\text{error} = 0$, no hace ninguna modificación. Si la predicción es 0 ̊, el peso aumenta; si la predicción es 1 ̊, el peso disminuye.

### XOR 问题(El problema de la XOR)

La percepción de que hay límites aquí.

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

Y 和 OR es linearmente cóz: dibujar una línea recta en forma de salida a 0 puntos y una salida a 1 puntos de salida.

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

Esto es una limitación fundamental: una sola máquina sensorial sólo puede resolver problemas de conectividad. Minsky y Papert lo demostraron en 1969, y en la década siguiente, la investigación de redes neuronales casi se quedó estancada.

 solución es la de la máquina sensorial se acumula en múltiples niveles                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               

```figure
perceptron-boundary
```

## 动手实现(Construirlo)

### 步骤 1: Perceptron 类(Pase 1: La clase Perceptron)

```python
class Perceptron:
    def __init__(self, n_inputs, learning_rate=0.1):
        self.weights = [0.0] * n_inputs
        self.bias = 0.0
        self.lr = learning_rate

    def predict(self, inputs):
        total = sum(w * x for w, x in zip(self.weights, inputs))
        total += self.bias
        return 1 if total >= 0 else 0

    def train(self, training_data, epochs=100):
        for epoch in range(epochs):
            errors = 0
            for inputs, target in training_data:
                prediction = self.predict(inputs)
                error = target - prediction
                if error != 0:
                    errors += 1
                    for i in range(len(self.weights)):
                        self.weights[i] += self.lr * error * inputs[i]
                    self.bias += self.lr * error
            if errors == 0:
                print(f"Converged at epoch {epoch + 1}")
                return
        print(f"Did not converge after {epochs} epochs")
```

### 步骤 2: entrenamiento en puertas lógicas

```python
and_data = [
    ([0, 0], 0),
    ([0, 1], 0),
    ([1, 0], 0),
    ([1, 1], 1),
]

or_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 1),
]

not_data = [
    ([0], 1),
    ([1], 0),
]

print("=== AND Gate ===")
p_and = Perceptron(2)
p_and.train(and_data)
for inputs, _ in and_data:
    print(f"  {inputs} -> {p_and.predict(inputs)}")

print("\n=== OR Gate ===")
p_or = Perceptron(2)
p_or.train(or_data)
for inputs, _ in or_data:
    print(f"  {inputs} -> {p_or.predict(inputs)}")

print("\n=== NOT Gate ===")
p_not = Perceptron(1)
p_not.train(not_data)
for inputs, _ in not_data:
    print(f"  {inputs} -> {p_not.predict(inputs)}")
```

### 步骤 3: observar XOR 学习失败(Pase 3: Ver XOR fallar)

```python
xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

print("\n=== XOR Gate (single perceptron) ===")
p_xor = Perceptron(2)
p_xor.train(xor_data, epochs=1000)
for inputs, expected in xor_data:
    result = p_xor.predict(inputs)
    status = "OK" if result == expected else "WRONG"
    print(f"  {inputs} -> {result} (expected {expected}) {status}")
```

Esto muestra directamente que una sola máquina de percepción no puede aprender XOR.

### 步骤 4: con dos capas de red resolver XOR(Pase 4: Resolver XOR con dos capas)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$◊把三个感知机组组合起来:

```mermaid
graph LR
    x1["x1"] --> OR["或门（OR）神经元"]
    x1 --> NAND["与非门（NAND）神经元"]
    x2["x2"] --> OR
    x2 --> NAND
    OR --> AND["与门（AND）神经元"]
    NAND --> AND
    AND --> out["输出"]
```

```python
def xor_network(x1, x2):
    or_neuron = Perceptron(2)
    or_neuron.weights = [1.0, 1.0]
    or_neuron.bias = -0.5

    nand_neuron = Perceptron(2)
    nand_neuron.weights = [-1.0, -1.0]
    nand_neuron.bias = 1.5

    and_neuron = Perceptron(2)
    and_neuron.weights = [1.0, 1.0]
    and_neuron.bias = -1.5

    hidden1 = or_neuron.predict([x1, x2])
    hidden2 = nand_neuron.predict([x1, x2])
    output = and_neuron.predict([hidden1, hidden2])
    return output


print("\n=== XOR Gate (multi-layer network) ===")
for inputs, expected in xor_data:
    result = xor_network(inputs[0], inputs[1])
    print(f"  {inputs} -> {result} (expected {expected})")
```

Los resultados de las cuatro situaciones son correctos. La máquina sensorial se acumula en múltiples capas, con el fin de construir una sola máquina sensorial que no pueda producir límites de decisión.

### 步骤 5: entrenar red de dos capas

步骤 4 El peso en el paso 4 es de forma manual. Esto es efectivo para XOR, pero en el caso real, no se puede saber de antemano el peso correcto, por lo que no se puede mover.

```python
class TwoLayerNetwork:
    def __init__(self, learning_rate=0.5):
        import random
        random.seed(0)
        self.w_hidden = [[random.uniform(-1, 1), random.uniform(-1, 1)] for _ in range(2)]
        self.b_hidden = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.w_output = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.b_output = random.uniform(-1, 1)
        self.lr = learning_rate

    def sigmoid(self, x):
        import math
        x = max(-500, min(500, x))
        return 1.0 / (1.0 + math.exp(-x))

    def forward(self, inputs):
        self.inputs = inputs
        self.hidden_outputs = []
        for i in range(2):
            z = sum(w * x for w, x in zip(self.w_hidden[i], inputs)) + self.b_hidden[i]
            self.hidden_outputs.append(self.sigmoid(z))
        z_out = sum(w * h for w, h in zip(self.w_output, self.hidden_outputs)) + self.b_output
        self.output = self.sigmoid(z_out)
        return self.output

    def train(self, training_data, epochs=10000):
        for epoch in range(epochs):
            total_error = 0
            for inputs, target in training_data:
                output = self.forward(inputs)
                error = target - output
                total_error += error ** 2

                d_output = error * output * (1 - output)

                saved_w_output = self.w_output[:]
                hidden_deltas = []
                for i in range(2):
                    h = self.hidden_outputs[i]
                    hd = d_output * saved_w_output[i] * h * (1 - h)
                    hidden_deltas.append(hd)

                for i in range(2):
                    self.w_output[i] += self.lr * d_output * self.hidden_outputs[i]
                self.b_output += self.lr * d_output

                for i in range(2):
                    for j in range(len(inputs)):
                        self.w_hidden[i][j] += self.lr * hidden_deltas[i] * inputs[j]
                    self.b_hidden[i] += self.lr * hidden_deltas[i]
```

```python
net = TwoLayerNetwork(learning_rate=2.0)
net.train(xor_data, epochs=10000)
for inputs, expected in xor_data:
    result = net.forward(inputs)
    predicted = 1 if result >= 0.5 else 0
    print(f"  {inputs} -> {result:.4f} (rounded: {predicted}, expected {expected})")
```

Esto se compara con el paso 4 Hay dos diferencias clave. Primero, el sigmoide sustituye la función de la etapa: es plana, por lo que existe un gradiente.`train`方法将错误从输出层反向传到隐藏层 (Layer oculto), según cada peso contribuye al error en proporción a ajustar el peso.

Esto es para la tercera clase.`d_output`Y `hidden_deltas`El principio de matemáticas detrás de esto es la ley de cadenas (la regla de cadenas) aplicada a la red de cálculo.

## 实际应用(Use It)

刚才从零实现的功能, mediante una sola entrada se puede obtener:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

Sólo necesito cinco líneas.`Perceptron`类做的是同事──sklearn 版本也提供收检查、多种损失函数(Loss Function) y稀疏输入支持, pero el ciclo central es el mismo:

La verdadera diferencia se observa en la escala actual. La red de medio ambiente de producción tendrá los siguientes cambios:

- 阶跃 función se sustituye por Sigmoid、修正线性单元(Rectified Linear Unit, ReLU) o otra función de activación plana
- 通过反向传播自动学习权重 (por el contrario, se puede aprender por sí mismo)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Base Principle: Crea nuevas características en cada uno de los niveles de salida de la capa superior

单个感知机只能画直线――把它们堆叠起来,就能画出任意形――

## 交付成果(Envío)

本课产 出:
- `outputs/skill-perceptron.md`Explicación de cuándo utilizar un documento de habilidades de una estructura de una sola o varias capas

## 练习(Ejercicios)

1.  Entrenamiento de una máquina sensorial para lograr con no-cámara  NAND, es una puerta lógica general, cualquier circuito lógico puede ser construido por NAND )  Verificar si su peso y su desviación constituyen un límite de decisión válido
2. 修改 Perceptron 类,记录每个训练轮次(Epoca) de la decisión límite($w_1 x_1 + w_2 x_2 + b = 0$(■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■
3. Construir una máquina sensorial con tres entradas, sólo que cuando al menos dos de ellas entran para 1 hora, salgan 1 (((por mayoría de la función de voto) ;; ¿Es este problema lineal? ¿Por qué?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 感知机（Perceptron） | “一个仿真神经元” | 线性分类器：计算输入与权重的点积，加上偏置，再通过阶跃函数 |
| 权重（Weight） | “输入有多重要” | 缩放每个输入对决策贡献的乘数 |
| 偏置（Bias） | “阈值” | 移动决策边界的常数，使感知机即使在输入全为零时也能激活 |
| 激活函数（Activation Function） | “把数值压缩一下的东西” | 应用于加权和之后的函数：感知机使用阶跃函数，现代网络使用 Sigmoid/ReLU |
| 线性可分（Linearly Separable） | “可以画一条线把它们分开” | 一个超平面就能将各类别完全分开的数据集性质 |
| XOR 问题（XOR Problem） | “感知机做不到的事” | 证明单层网络无法学会线性不可分的函数 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 将输入空间划分为两个类别的超平面 $w \cdot x + b = 0$ |
| 多层感知机（Multi-Layer Perceptron，MLP） | “真正的神经网络” | 分层堆叠的感知机，每一层的输出作为下一层的输入 |

## 延伸阅读(Lea más)

- Frank Rosenblatt,感知机:大脑信息储存与组织的概率模型 (El Perceptron: Un modelo probabilístico para el almacenamiento y organización de la información en el cerebro)(1958):开创这一研究方向的原始论文
- Minsky y Papert,感知机 (Perceptrons)(1969): prueba de que la red de nivel único no puede resolver el problema de XOR, hace que el estudio de la percepción se detenga durante casi una década
- Michael Nielsen,神经网络与深度学习 (Red Neural y Aprendizaje Profundo) 第 1 章 (http://neuralnetworksanddeeplearning.com/): lectura en línea gratis, en forma visual de gran calidad para explicar cómo se compone la red
