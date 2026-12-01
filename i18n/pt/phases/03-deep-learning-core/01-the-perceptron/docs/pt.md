# O Perceptron.

> 感知机 (Perceptron) é a unidade básica da rede neural (Neural Network) , que só tem poder, posições e decisões.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Usar Python desde zero implementar sensitividade, incluindo o peso de atualização regras e o estágio de ativação função (Step Activation Function)
- Explique por que uma única máquina de percepção só pode resolver problemas lineares separáveis, e exprime a situação de fracasso
- 组合或门(OR) 、与非门(NAND) 和与门(AND), construção de multi-layer sensitividade máquina(Multi-Layer Perceptron,MLP) para resolver o problema XOR 
- Utilize Sigmoid  ativar função e reverso propagando(Backpropagation) treinar rede de dois níveis, fazer sua auto-aprendizagem XOR

## 问题(O problema)

Você já entendeu o volume (Vector) e o ponto (Dot Product), também sabe que a matriz pode ser introduzida para ser substituída para ser substituída.

感知机回答了这个问题──它是一种最简单的学习机器:接收输入、乘以权重 (权重) 、加上偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇偏置 (偏置) ̇ ̇ 偏置 (偏置) ̇ ̇ 偏置 (偏置) ̇ ̇ 偏置 (偏置) ̇ 偏置 (偏置) 偏置 (偏置) 偏置) ̇ ̇ 偏置 (偏置) 偏置 (偏置) 偏置 (偏置) 偏置 (偏置) 偏置) 偏置 (偏置) 偏置 (偏置) 偏置 (偏置) 偏置 (偏置) 偏置 (偏置) 偏置) 偏置 ( 偏置) 偏置 ( ( 偏置) 偏置) 偏置 ( 偏置) 偏置 ( ( 偏置) 偏置) 偏置 ( ( 偏置) 偏置) 偏置 ( ( () 偏置) 偏置) 偏置 ( ( () 偏置) 偏置) 偏置 ( ( () 偏置) 偏置) 偏置) ( ( ( () 偏置) 偏置) 偏置 ( ( () 偏) 偏) 偏 ( ( () 偏) 偏) 偏 () () 偏 () () ()

Compreender o sentido, também já compreender o que é o código: ajustar o valor numérico até que o resultado seja em conformidade com a realidade.

## 概念(O conceito)

### Um neurônio, uma decisão.

感知机接收 $n$个输入,将每个输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 (Activação Função) ⋅

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接:如果加权和加上偏置 $\ge 0$,就输出 1;否则输出 0──

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

Este é um linheiro (Linear Classifier) (WEB O peso e a posição definem uma linha reta (WEB em maior dimensão é o superplano, o hiperplano).

### 决策边界 (O limite de decisão)

Para duas entradas, perceber a oportunidade de desenhar uma linha direta no espaço de dois dimensões:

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

O treinamento vai mover esta linha direta até que ela possa distinguir correctamente os tipos.

### 学习规则 (Regular da aprendizagem)

As regras de aprendizagem do 感知机 são simples:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

Se o pré-determinado for correto,$\text{error} = 0$, não fazer qualquer modificação. Se a previsão for 0 、 a real deve ser 1, o peso aumentará; se a previsão for 1 、 a real deve ser 0, o peso diminuirá.

### XOR 问题(O problema do XOR)

O que é que é que é?

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

E 和 OR é linearmente divisível: desenho de uma linha reta em que pode ser feita a saída para 0 de pontos e a saída para 1 de pontos.

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

Esta é uma limitação fundamental: uma única máquina sensorial só pode resolver problemas de inteligência. Minsky e Papert provaram isso em 1969, e, em quase uma década, a pesquisa de redes neurológicas quase ficou paralisada.

O método de solução é o de colocar a máquina sensorial em várias camadas.

```figure
perceptron-boundary
```

## 动手实现(Construir)

### 步骤 1: Perceptron 类(Passo 1: A classe Perceptron)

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

### 步骤 2: train逻辑门(Passo 2: Treinar em portões lógicos)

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

### 步骤 3: observar XOR 学习失败(Passo 3: observar XOR falhar)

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

Isso demonstra diretamente que uma única máquina de percepção não pode aprender XOR.

### 步骤 4: usar duas camadas de rede para resolver XOR(Passo 4: Resolver XOR com duas camadas)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$◊把三感知机组组合起来:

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

Os resultados das quatro situações são corretos. A máquina sensorial se acumula em várias camadas, e pode construir uma única máquina sensorial que não pode produzir uma fronteira de decisão.

### 步骤 5: training双层网络(Pase 5: Treinar uma rede de duas camadas)

步骤 4 O peso do sistema é definido manualmente. Isso é eficaz para XOR, mas no problema real você não pode saber o peso certo, portanto não pode ser movido.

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

Este com o passo 4 tem duas diferenças principais. Primeiro, o sigmoide substituiu a função de fase: é plano, portanto, há gradiente.`train`方法将错误从输出层反向传到隐藏层 (Layer Hidden), de acordo com cada peso para a contribuição do erro em proporção a ajustar o peso.

Esta é a terceira aula.`d_output`和 `hidden_deltas`                                                                                                                                                                                                                                                              

## 实际应用(Use It)

刚才从零实现的功能, através de uma única entrada, é possível obter:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

Só preciso de cinco passos.`Perceptron`O tipo de trabalho é o mesmo. A versão de Sklearn também fornece o recebimento de um teste, várias funções de perda, e o suporte de entrada de pouca e pequena quantidade, mas o ciclo central é o mesmo: procura de um aumento de peso e aplicações de um aumento de peso.

A verdadeira diferença ocorre agora na escala.

- 阶跃函数 foi substituído por Sigmoid、修正线性单元(Rectified Linear Unit,ReLU) ou outras funções activadas
- 通过反向传播自动学习权重 (por meio de um movimento de comunicação)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
-  básica princípio invariable: cada camada de cima de camada de saída entre criar novas características

Uma única máquina sensorial só pode desenhar uma linha reta.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-perceptron.md`Explicação: quando usar arquivos de habilidades de estrutura de nível único ou múltiplo

## 练习(Exercícios)

1.  treinar uma máquina sensorial para realizar com não-mãe NAND, é uma porta lógica geral, qualquer circuito lógico pode ser construído por NAND )  Verificar se seu peso e desvio constituem uma margem de decisão válida
2. Modificar Perceptron 类, registar cada treinamento 轮次(Epoca)$w_1 x_1 + w_2 x_2 + b = 0$O que é que é o movimento da linha reta?
3. Construir uma máquina sensorial com 3 entradas, apenas quando pelo menos 2 entradas são para 1 hora e apenas para 1 ((( é a maioria das funções de votação) ;;

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Frank Rosenblatt,感知机:大脑信息储存与组织的概率模型 (The Perceptron: A Probability Model for Information Storage and Organization in the Brain)(1958):开创这一研究方向的原始论文
- Minsky et Papert,感知机 (Perceptrons)(1969): prova de que uma única rede não pode resolver o problema do XOR, fazendo com que a pesquisa da percepção tenha parado quase uma década
- Michael Nielsen,神经网络与深度学习 (Redes Neurais e Aprendizagem Profunda) 第 1 章 (http://neuralnetworksanddeeplearning.com/): leitura online livre, em forma visual de forma extraordinária, para explicar como a máquina de percepção é formada por redes
