# Multlayer network与前向传播 (Multi-Layer Networks e Pass para a frente)

> Um neurônio desenha uma linha reta.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde zero construção contém camada e rede de tipo rede de várias camadas, executar completo de pré-direção para divulgação
-  rastrear a rede de cada nível de matrizes dimensões, identificação de forma incompatível problema
- 解释堆叠非线性激活如何使网络学会曲的决策边界 (Limite de decisão)
- Utilize manual调整 Sigmoid 权重的 2-2-1 架构解决 XOR 问题

## 问题(O problema)

Os neurônios podem desenhar apenas uma linha, apenas isso: desenhar uma linha direta em dados. Os problemas reais na IA, incluindo a identificação de imagens, o entendimento de linguagem e o baixo, precisam de curvas.

Em 1969, Minsky 和 Papert provaram essa limitação de mortalidade: uma única rede de camadas não pode aprender XOR── não é difícil de aprender, mas é matematicamente impossível── XOR real valor valor vai [0,1] 和 [1,0] 归类一类,将 [0,0] 和 [1,1] 归类另类,没有一条直线能将它们分开──

Isso fez com que o financiamento da pesquisa de redes neuronais fosse interrompido por mais de dez anos. A solução era óbvia: não apenas usar uma camada, mas colocar os neurônios em várias camadas.

Esta composição é uma rede de várias camadas, que é a base de todos os modelos de aprendizagem profunda do ambiente de produção de hoje.

## 概念(O conceito)

### 网络层:输入、隐藏、输出(Layer: Input, Hidden, Output)

Multicapa de rede contém três classes:

**输入层（Input Layer）**A definição é que não é um nível real.

**隐藏层（Hidden Layers）**O resultado é transmitido para a função de ativação (Activation Function) . É chamado 隐藏, porque estes valores não aparecem diretamente nos dados do treinamento.

**输出层（Output Layer）**A partir daí, o grupo de neurônios de Sigmoide pode ser dividido em dois grupos:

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

Esta é uma 2-3-1 网络: duas entradas, três neurônios ocultos, um output. Cada ligação tem peso, cada neurônio (exceto) tem um desvio.

Cada camada produz um veículo numérico, chamado estado oculto (Hidden State) ⋅ para o texto, o estado oculto aumenta a dimensão, codifica um termo para 768 dígitos para capturar a significação; para a imagem, reduz a dimensão, comprime milhões de imagens para ser processadas ⋅ para expressão ⋅ para o resultado do aprendizado é agora oculto ⋅ para o texto.

### 神经元与激活 (Neurônios e Ativações)

Cada neurônio faz três coisas:

1. Cada entrada será multiplicada pelo peso de carga
2. Para todas as multiplicidades e posições
3. 将结果传入 ativar função

Atualmente, o Sigmoid 激活函数 é usado para:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

O sigmoide irá comprimir o número arbitrário para (0, 1) 区间── maior entrada positiva faz a saída quase 1, maior entrada negativa faz a saída quase 0, 0 mapeado para 0,5── esta linha de curva plana torna possível o aprendizado: diferente do percebimento de uma máquina de hard-slip, o sigmoide está em um gradiente (Gradiente)──

### 前向传播:数据如何流动(Forward Pass: Como os fluxos de dados)

Antes de se transmitir, o dados serão inseridos em cada nível da rede até o momento em que o resultado for transmitido.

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

Cada nível realiza três operações:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

A saída de um nível torna-se a entrada de um nível inferior, e é o processo de divulgação de todo o processo de avanço.

### 矩阵维度(Matrix Dimensões)

追踪维度是深度学习中最重要的调试技能──以下是 2-3-1 网络的维度:

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

规则是: 第 $k$O peso do nível$W$Não há nenhuma forma de ser um neurônio.

### 通用逼近定理 ((Teorema da aproximação universal)

Em 1989, George Cybenko provou uma conclusão importante: possui uma única camada oculta e uma rede neuronal suficiente de neurônios, que pode aproximar-se de qualquer função continuada com precisão necessária.

Isso não significa que uma única camada oculta seja sempre a melhor, apenas indica que a estrutura tem essa capacidade em teoria. Na prática, uma rede mais profunda (ou mais) pode aprender a mesma função, mas é muito menor que uma rede mais larga.

Em intuito, cada neurônio da camada oculta aprende uma camada ou característica.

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

### - Computabilidade

A rede de sistemas pode ser composta:堆叠、串联, também pode ser并行运行──Whisper 使用编码器(Encoder) 网络处理音频,再用独立的解码器(Decoder) 网络生成文本──现代大语言模型──LLM) 仅使用解码器,BERT 仅使用编码器,T5 同时使用编码器和编码器──架构选择决定了模型能做什么──

```figure
mlp-forward
```

## 动手实现(Construir)

Utilize pure Python, não use numpy.

### 步骤 1: Sigmoid 激活(Step 1: Ativação Sigmoid)

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

O valor de um número limitado a [-500, 500] pode impedir a sobreposição.`math.exp(500)`Muito grande, mas limitado.`math.exp(1000)`É um grande amor.

### 步骤 2:Layer 类(Passo 2: Classe de camadas)

                                                                                                                                                                                                                                                              $y = Wx + b$                                                                                                                                                                                                                                                              

Uma camada de conservação de uma massa de peso e de um desvio de vector, seu método de avanço de receção de vector de entrada, retorno de saída de ativar posteriormente.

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

权重矩阵的形状为 (n_neurons, n_input) ・・・ cada linha é um neurônio em relação ao total input de peso──forward 方法遍历神经,计算加权和与偏置,应用 sigmoid,然后收集结果──

### 步骤 3: Rede 类(Passo 3: Classe de rede)

网络就是层的列表──前向传播将它们链上:第 $k$层的输出传入第 $k+1$- Não.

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

É assim que toda a transmissão, só são necessárias quatro linhas de lógica.

### 步骤 4: Usar a mão para resolver XOR(Passo 4: XOR com Pesos Ação à Mão)

No primeiro curso, nós compomos OR、NAND 和 AND 感知机解决 XOR── agora com Layer 和 Network 类 类 完成 the same thing──2-2-1 架构包含两个输入、两个隐藏神经和一个输出──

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

较大的权重 (20, -20) 使 Sigmoid 表现如阶跃函数──第一隐藏神经元近似 OR,第二近似 NAND,输出神经元对两者执行 AND,从而得到XOR──

### 步骤 5:圆内外分类(Passo 5: Classificação do círculo)

Mais difícil: julgar dois pontos em dimensão localizados no centro do ponto de origem, com um diâmetro de 0,5 em círculo ou fora do círculo.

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

Usando o poder de calcular, o poder de classificação da rede não é bom, mas o poder de divulgação é ainda muito grande.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

随机权重的准确率很差,往往还不如一律猜多数类──经过训练 (第 03 课), também contém 8 esquemas de nervos ocultos que desenham uma curva, dividindo o círculo interno e o círculo exterior.

## 实际应用(Use It)

PyTorch usou quatro linhas para completar todas as funções:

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

`nn.Linear(2, 8)`Sobre a sua camada: (8, 2)`nn.Sigmoid()`Para cada elemento aplicado a sua função Sigmoid.`nn.Sequential`Para responder à sua rede, em ordem de ligação.

A diferença é na velocidade e na escala. O PyTorch pode funcionar na GPU, processar em massa milhões de amostras e calcular automaticamente a gradiência necessária para a transmissão de dados.

## 交付成果(Enviá-lo)

本课产出一个设计网络架构的可复用提示词(Prompt):

- `outputs/prompt-network-architect.md`

Para problemas específicos, é possível usar o número de níveis, o número de neurônios de cada nível e a função de ativação.

## 练习(Exercícios)

1. Construir uma 2-4-2-1 网络(de dois níveis ocultos), usando o poder de arbitrar sobre XOR dados executar e divulgar.

2. Para fazer um círculo de divisão interna e externa, a dimensão do nível oculto varia de 8 para 2, para 32, para cada vez, usando o poder de carga de cada vez.

3. 类实现 `count_parameters`方法,返回可训练权重和偏置的总数――在 784-256-128-10 网络(经典 MNIST 架构) 上测试,它有多少参数?

4. 实现 3-4-4-2 网络的前向传播──输入 RGB 颜色值(归结到0-1), observar duas saídas── é uma simples estrutura de dois tipos de cores.

5. Us漏阶跃(Leaky Step) Função substituir Sigmoid:z < 0 时返回 0.01 * z,否则返回 1.0。 Us步骤 4

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Michael Nielsen,神经网络与深度学习 (Redes Neurais e Aprendizagem Profunda) 第 1-2 章 (http://neuralnetworksanddeeplearning.com/): a melhor descrição de uma estrutura de comunicação e de rede, com uma visualização interativa
- Cybenko,Sigmoid 函数叠加的逼近 (Aproximação por Superposições de uma Função Sigmoidal)(1989):
- 3Blue1Brown,NéreoNetwork é realmente o quê?https://www.youtube.com/watch?v=aircAruvnKk): Com 20 minutos de visibilização, a rede de capa, peso e avanço de comunicação, ajuda a construir um modelo de mente correto
- Bom companheiro, Benguio, Courville, 深度学习, 第 6 章https://www.deeplearningbook.org/): Referência padrão de várias redes, disponível gratuitamente em linha
