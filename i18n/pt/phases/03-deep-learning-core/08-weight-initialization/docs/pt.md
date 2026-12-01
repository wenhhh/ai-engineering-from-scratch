# 权重初始化与训练稳定性 (Peso Inicialização e Estabilidade do Treino)

> Iniciação errada, treinamento não pode começar. Iniciação correta, 50 níveis também podem ser como 3 níveis.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions），第 03.07 课（正则化，Regularization）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 实现零初始化、随机初始化、Xavier/Glorot 和 Kaiming/He iniciamento estratégias, medir o seu impacto sobre a amplitude de valor ativo de rede de 50 níveis
- 推导 Xavier 初始化为何使用 Var(w) = 2/(fan_in + fan_out),Kaiming 为何使用 Var(w) = 2/fan_in
- 演示零初始化对称性问题, explicar por que apenas existem medidas arbitrárias ainda não são suficientes
- 将初始化策略与激活函数 正确配对:Sigmoid/tanh 用Xavier,ReLU/GELU 用Kaiming

## 问题(O problema)

Para começar, cada neurônio calcula a mesma função, recebe a mesma gradiência, realiza a mesma atualização.

Inicialização excessiva, valor ativo em exploração na rede. Até o 10o nível, valor numérico alcança 1e15; até o 20o nível, sobreposição é infinita.

De uma distribuição normal padrão, com início, três níveis de rede, até 50 níveis, o sinal vai cair para zero ou explodir para infinito, dependendo da medida de menor ou menor dimensão.

权重初始化 (权重初始化) é a decisão mais pouco avaliada do aprendizado profundo. Arquitetura tem artigos, optimizadores têm blogs, inicialização é apenas um erro. Mas uma vez que ele sai, tudo o resto não faz sentido, a rede já está morta antes de começar o treinamento.

## 概念(O conceito)

### 对称性问题 (Problema da simetria)

A estrutura de cada neurônio da mesma camada é a mesma: entrada multiplicada pelo peso, adição de posições, aplicação da função de ativação. Se o valor inicial do todo o poder for o mesmo, cada neurônio produz o mesmo, contra-direita, recebe o mesmo gradiente, e também altera o mesmo valor num novo passo.

Você está preso. A rede tem centenas de parâmetros, mas todos se movem em simultâneo. Isto é chamado de "simetria", e a inicialização do momento é um método direto para quebrar. Cada neurônio sai de uma posição diferente do espaço-pesado, por isso, aprende diferentes características.

Mas o número de vezes que se pode fazer é o que determina se o treinamento é possível.

### 方差的跨层传播(Propagação de variância através de camadas)

考虑一个有风扇_in 个输入的单层:

```math
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n
```

Se cada um tem o seu peso$w_i$取自方差为 $\mathrm{Var}(w)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$O que é que é?$\mathrm{Var}(x)$,则输出差为:

```math
\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)
```

- Não .$\mathrm{Var}(w) = 1$且 $\text{fan}_{\text{in}} = 512$, diferença de saída para diferença de entrada 512x── atravessando 10 níveis:$512^{10} = 1.2 \times 10^{27}$O sinal já explodiu.

- Não .$\mathrm{Var}(w) = 0.001$, a diferença de saída por camada se reduz para a original .$0.001 \cdot 512 = 0.512$                                                                                                                                                                                                                                                              $0.512^{10} = 0.00013$O sinal desapareceu.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\mathrm{Var}(w)$,使 $\mathrm{Var}(z) = \mathrm{Var}(x)$, Deixe a amplitude do sinal através das camadas manter-se constante.

### Xavier/Glorot Iniciación

Glorot 和 Bengio(2010)  激活推导了解法──要在前向和反向传播中都保持方差恒定:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}
```

实践中,权重采样自:

```math
w \sim \text{Uniform}(-\text{limit}, \text{limit}) \quad \text{where } \text{limit} = \sqrt{\frac{6}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}
```

Ou:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}\right)
```

Isso é eficaz, porque o valor de ativação do real inicialização está próximo a zero, enquanto o sigmoide e o tanh estão aqui em proximidade.

### Kaiming / Ele Ini始化 (Kaiming / Ele Inicialização)

ReLU vai abandonar metade da saída, todos os valores negativos são transformados em zero.

Ele 等人(2015)调整了公式:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}
```

权重采样自:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}}}}\right)
```

O número 2  compensa o efeito da ReLU, que vai ter metade da atividade e zero. Sem ele, o sinal por camada se reduz para cerca de 0,5x.$0.5^{50} = 8.8 \times 10^{-16}$❖ Kaiming Ini Iniisation pode prevenir esta situação.

### Transformador Ini始化(Transformador Inicialização)

GPT-2 introduziu outro modelo.

```math
x = x + \text{sublayer}(x)
```

Cada vez que a mudança aumenta, a diferença aumenta.$N$个残差层使方差按 $N$A taxa de aumento dos GPT-2 será multiplicada pelo peso do nível de diferença.$1/\sqrt{2N}$, entre os $N$Por um número de camadas, para manter a amplitude de sinal acumulado estável.

Llama 3(405B 参数,126 层) usando um esquema similar. Não há tal redução, residual flux.

```mermaid
flowchart TD
    subgraph "零初始化（Zero Init）"
        Z1["第 1 层<br/>所有权重 = 0"] --> Z2["第 2 层<br/>所有神经元相同"]
        Z2 --> Z3["第 3 层<br/>仍然相同"]
        Z3 --> ZR["结果：无论宽度如何<br/>只有 1 个有效神经元"]
    end

    subgraph "Xavier 初始化（Xavier Init）"
        X1["第 1 层<br/>Var = 2/(fan_in+fan_out)"] --> X2["第 2 层<br/>信号稳定"]
        X2 --> X3["第 50 层<br/>信号稳定"]
        X3 --> XR["结果：Sigmoid/tanh<br/>可以训练"]
    end

    subgraph "Kaiming 初始化（Kaiming Init）"
        K1["第 1 层<br/>Var = 2/fan_in"] --> K2["第 2 层<br/>信号稳定"]
        K2 --> K3["第 50 层<br/>信号稳定"]
        K3 --> KR["结果：ReLU/GELU<br/>可以训练"]
    end
```

### 50 层网络中的激活值幅度(Activation Magnitude através de 50 camadas)

```mermaid
graph LR
    subgraph "平均激活值幅度"
        direction LR
        L1["第 1 层"] --> L10["第 10 层"] --> L25["第 25 层"] --> L50["第 50 层"]
    end

    subgraph "结果"
        R1["随机 N(0,1)：到第 5 层爆炸"]
        R2["随机 N(0,0.01)：到第 10 层消失"]
        R3["Xavier + Sigmoid：第 50 层约为 1.0"]
        R4["Kaiming + ReLU：第 50 层约为 1.0"]
    end
```

### 选择正确的初始化 (Escolher o Início Correto)

```mermaid
flowchart TD
    Start["使用什么激活函数？"] --> Act{"激活类型？"}

    Act -->|"S 形函数（Sigmoid）/ 双曲正切（Tanh）"| Xavier["Xavier/Glorot<br/>Var = 2/(fan_in + fan_out)"]
    Act -->|"修正线性单元（ReLU）/ 泄漏 ReLU"| Kaiming["Kaiming/He<br/>Var = 2/fan_in"]
    Act -->|"高斯误差线性单元（GELU）/ Swish"| Kaiming2["Kaiming/He<br/>（与 ReLU 相同）"]
    Act -->|"Transformer 残差"| GPT["乘以 1/sqrt(2N)<br/>N = 层数"]

    Xavier --> Check["验证：所有层的激活值幅度<br/>始终保持在<br/>0.5 到 2.0 之间"]
    Kaiming --> Check
    Kaiming2 --> Check
    GPT --> Check
```

```figure
weight-init-variance
```

## 动手实现(Construir)

### 步骤 1: inicialização estratégias

Quatro métodos de inicialização de matrizes de peso. Cada tipo de retorno de uma matrizes de matrizes, ou seja, matrizes de 2 dimensões de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matrizes de matri

```python
import math
import random


def zero_init(fan_in, fan_out):
    return [[0.0 for _ in range(fan_in)] for _ in range(fan_out)]


def random_init(fan_in, fan_out, scale=1.0):
    return [[random.gauss(0, scale) for _ in range(fan_in)] for _ in range(fan_out)]


def xavier_init(fan_in, fan_out):
    std = math.sqrt(2.0 / (fan_in + fan_out))
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]


def kaiming_init(fan_in, fan_out):
    std = math.sqrt(2.0 / fan_in)
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]
```

### 步骤 2: ativar funções

需要Sigmoid、tanh 和 ReLU,来测试每种初始化与对应激活函数的组合──

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def tanh_act(x):
    return math.tanh(x)


def relu(x):
    return max(0.0, x)
```

### 步骤 3:前向通过50层(Step 3: Passar para frente através de 50 camadas)

Transmitir dados à rede de nível profundo, medir a amplitude média de atividade de cada nível.

```python
def forward_deep(init_fn, activation_fn, n_layers=50, width=64, n_samples=100):
    random.seed(42)
    layer_magnitudes = []

    inputs = [[random.gauss(0, 1) for _ in range(width)] for _ in range(n_samples)]

    for layer_idx in range(n_layers):
        weights = init_fn(width, width)
        biases = [0.0] * width

        new_inputs = []
        for sample in inputs:
            output = []
            for neuron_idx in range(width):
                z = sum(weights[neuron_idx][j] * sample[j] for j in range(width)) + biases[neuron_idx]
                output.append(activation_fn(z))
            new_inputs.append(output)
        inputs = new_inputs

        magnitudes = []
        for sample in inputs:
            magnitudes.append(sum(abs(v) for v in sample) / width)
        mean_mag = sum(magnitudes) / len(magnitudes)
        layer_magnitudes.append(mean_mag)

    return layer_magnitudes
```

### 步骤 4:实验(Passo 4: A Experimentação)

运行全部组合:零初始化、随机 N(0,1)、随机 N(0,0.01)、Xavier 配Sigmoid、Xavier 配 tanh、Kaiming 配 ReLU──打印关键层的幅度──

```python
def run_experiment():
    configs = [
        ("Zero init + Sigmoid", lambda fi, fo: zero_init(fi, fo), sigmoid),
        ("Random N(0,1) + ReLU", lambda fi, fo: random_init(fi, fo, 1.0), relu),
        ("Random N(0,0.01) + ReLU", lambda fi, fo: random_init(fi, fo, 0.01), relu),
        ("Xavier + Sigmoid", xavier_init, sigmoid),
        ("Xavier + Tanh", xavier_init, tanh_act),
        ("Kaiming + ReLU", kaiming_init, relu),
    ]

    print(f"{'Strategy':<30} {'L1':>10} {'L5':>10} {'L10':>10} {'L25':>10} {'L50':>10}")
    print("-" * 80)

    for name, init_fn, act_fn in configs:
        mags = forward_deep(init_fn, act_fn)
        row = f"{name:<30}"
        for idx in [0, 4, 9, 24, 49]:
            val = mags[idx]
            if val > 1e6:
                row += f" {'EXPLODED':>10}"
            elif val < 1e-6:
                row += f" {'VANISHED':>10}"
            else:
                row += f" {val:>10.4f}"
        print(row)
```

### 步骤 5:对称性演示(Passo 5: Demonstração de simetria)

Mostre como o zero inicialização produz neurônios completamente iguais.

```python
def symmetry_demo():
    random.seed(42)
    weights = zero_init(2, 4)
    biases = [0.0] * 4

    inputs = [0.5, -0.3]
    outputs = []
    for neuron_idx in range(4):
        z = sum(weights[neuron_idx][j] * inputs[j] for j in range(2)) + biases[neuron_idx]
        outputs.append(sigmoid(z))

    print("\nSymmetry Demo (4 neurons, zero init):")
    for i, out in enumerate(outputs):
        print(f"  Neuron {i}: output = {out:.6f}")
    all_same = all(abs(outputs[i] - outputs[0]) < 1e-10 for i in range(len(outputs)))
    print(f"  All identical: {all_same}")
    print(f"  Effective parameters: 1 (not {len(weights) * len(weights[0])})")
```

### 步骤 6: relatório de amplitude de cada nível (Step 6: Relatório de Magnitude de camada em camada)

Impressão de imagens de imagens, exibição de um valor ativado de 50 níveis de tempo.

```python
def magnitude_report(name, magnitudes):
    print(f"\n{name}:")
    for i, mag in enumerate(magnitudes):
        if i % 5 == 0 or i == len(magnitudes) - 1:
            if mag > 1e6:
                bar = "X" * 50 + " EXPLODED"
            elif mag < 1e-6:
                bar = "." + " VANISHED"
            else:
                bar_len = min(50, max(1, int(mag * 10)))
                bar = "#" * bar_len
            print(f"  Layer {i+1:3d}: {bar} ({mag:.6f})")
```

## 实际应用(Use It)

PyTorch 提供以下内置函数:

```python
import torch
import torch.nn as nn

layer = nn.Linear(512, 256)

nn.init.xavier_uniform_(layer.weight)
nn.init.xavier_normal_(layer.weight)

nn.init.kaiming_uniform_(layer.weight, nonlinearity='relu')
nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')

nn.init.zeros_(layer.bias)
```

调用 `nn.Linear(512, 256)`时,PyTorch 默认使用Kaiming 均初始化──因此多数简单网络能直接工作,PyTorch 已替你做出正确选择──但构建自定义架构或深度超过20层时,你需要理解具体过程,并可能覆盖默认值──

Para o Transformer, o HuggingFace, o modelo é normalmente`_init_weights`方法中处理初始化── GPT-2 realização será o residual projecção multiplicada $1/\sqrt{N}$Se você for construir um transformador a partir de zero, você precisa adicionar esse passo.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-init-strategy.md`: diagnóstico de problemas de inicialização e recomendação de estratégias correctas

## 练习(Exercícios)

1. 添加 LeCun 初始化($\mathrm{Var} = 1/\text{fan}_{\text{in}}$,为SELU 激活设计) ――Use LeCun 初始化 + tanh 运行 50 层实验,与Xavier + tanh比较──

2.  Realização do GPT-2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $1/\sqrt{2N}$, reintegrar o residual.

3.  criar  inicialização de função de inspeção de saúde, receber rede de cada nível de dimensão e tipo de ativação,  recomendação de inicialização correta, e emitir alerta quando surgirem problemas em inicialização em curso

4. - Não .$\text{fan} _{\text{in}} = 16$和 $\text{fan} _{\text{in}} = 1024$运行实验──Xavier 和 Kaiming 会适应 fan_in,随机初始化不会──展示层变大后,有效与失效之间的差异如何扩大──

5. 实现正交初始化(Orthogonal Initialization): gerar随机矩阵, calcular奇异值分解(SVD), usar正交矩阵 U。 em 50 níveis ReLU 网络上与Kaiming比较。

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 权重初始化（Weight Initialization） | “随机设置起始权重” | 选择初始权重值的策略，决定网络能否训练 |
| 对称性破缺（Symmetry Breaking） | “让神经元不同” | 通过随机初始化确保神经元学习不同特征，而非计算相同函数 |
| 扇入（Fan-in） | “神经元的输入数量” | 传入连接数，决定输入方差如何在加权和中累积 |
| 扇出（Fan-out） | “神经元的输出数量” | 传出连接数，与反向传播中保持梯度方差有关 |
| Xavier/Glorot 初始化（Xavier/Glorot Init） | “Sigmoid 的初始化” | $\mathrm{Var}(w) = 2/(\text{fan} _{\text{in}} + \text{fan} _{\text{out}})$，旨在使方差经过 Sigmoid 和 tanh 后保持不变 |
| Kaiming/He 初始化（Kaiming/He Init） | “ReLU 的初始化” | $\mathrm{Var}(w) = 2/\text{fan}_{\text{in}}$，考虑 ReLU 将一半激活置零的影响 |
| 方差传播（Variance Propagation） | “信号逐层如何增大或缩小” | 根据权重尺度分析激活方差如何逐层变化的数学方法 |
| 残差缩放（Residual Scaling） | “GPT-2 的初始化技巧” | 将残差连接权重乘以 $1/\sqrt{2N}$，防止方差经过 $N$ 个 Transformer 层时增长 |
| 死亡网络（Dead Network） | “完全训练不动” | 初始化不当导致全部梯度为零或全部激活饱和的网络 |
| 激活爆炸（Exploding Activations） | “数值趋向无穷大” | 权重方差过高，使激活值幅度逐层指数级增长 |

## 延伸阅读(Ler mais)

- Glorot 与 Bengio,理解深度前神经网络的训练困难(Compreender a dificuldade de treinar redes neurais de feedforward profunda)(2010):Xavier 初始化原始论文,包含方差分析
- Ele 等,深入研究整流器(Mergulhando profundamente em Rectifiers)(2015):为 ReLU 网络提出 Kaiming 初始化
- Radford 等,语言模型是无监督多任务学习者(Language Models are Unsupervised Multitask Learners) (2019):包含残差缩放初始化的 GPT-2 论文
- Mishkin 与 Matas,你只需要一个好的初始化 (你只需要一个好的初始化) (2016):
