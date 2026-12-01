# 优化器(Optimização)

> A escala baixa diz-te em que direção ir, mas não diz andar muito longe, muito rápido.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Usar Python para implementar SGD 带动量的 SGD 亚当 和亚当W 优化器
- 解释 Adam's偏差修正(Bias Correção) como compensar treinamento inicial 0 0
- Em uma mesma missão demonstrar AdamW por que é melhor do que com L2
- Para transformador, CNN, GAN e micro-module seleção de optimizadores com superparâmetros padrão

## 问题(O problema)

Você calcula a gradiência, sabe que o número 4,721 de peso deve ser reduzido a 0,003 para reduzir a perda. Mas o 0,003 é uma unidade de que se deve a 1o passo e o 1o passo mover a mesma distância?

Normal gradiente de descenso em cada passo para cada parâmetro aplicada a mesma taxa de aprendizagem:$w = w - \text{lr} \cdot \text{gradient}$ Isso traz três problemas, fazendo difícil o treinamento real das redes neurológicas

Primeiro é a oscilação. A perda de curva é muito pequena, como uma tigela plana, mais como um pequeno vale. A gradiência se dirige para o lado transversal do vale, e não para o lado transversal. A queda de gradiente é muito pequena, mas a sua evolução é muito pequena.

Em segundo lugar, todos os elementos usam o mesmo índice de aprendizagem não é razoável. Alguns têm grande necessidade de actualização.

O modelo parece estar em uma posição de baixa velocidade, mas não há nenhum mecanismo para impulsioná-lo através dela.

Adam resolveu todos os três problemas. Manterá duas médias móveis para cada parâmetro: média gradiente (tempo de movimento, movimentação de oscilação) e média do quadrado de gradiente (tempo de aprendizagem de adaptação, tratamento de diferentes dimensões).

## 概念(O conceito)

### 随机梯度下降(Stochastic Gradient Descent,SGD)

Otimizador mais simples: em pequena quantidade (Mini-Batch)

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 significa que o uso de dados de um conjunto de dados de um conjunto de dados de um conjunto de dados de um pequeno volume é estimado, e não de um conjunto de dados inteiro.

A taxa de aprendizagem é o único parâmetro de regulação. A taxa de aprendizagem é muito alta, fazendo com que a perda seja disseminada, o tempo de aprendizagem seja muito baixo. O valor ideal depende da estrutura, dados, volume e do estágio de aprendizagem atual.

### 动量(Momento)

A metáfora de pequeno roldo descendo a montanha, embora frequentemente usada, é muito precisa. Não se baseia apenas em um passo de escala, mas mantém uma velocidade acumulada de escala histórica.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

Beta (normalmente 0,9) control retain muito histórico.$\beta = 0.9$时,动量大致对应近 10 梯度的平均值$1 / (1 - 0.9) = 10$)。

É por isso que se pode resolver a oscilação: a gradiência de direção de um conjunto de gradientes, a gradiência de direção de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de um movimento de movimento de movimento de movimento.

 Valor real: em condições desfavoráveis, SGD único pode exigir 10.000 步; no mesmo problema,带动量 SGD($\beta = 0.9$(em inglês) geralmente são necessários apenas 3.000-5.000 passos.

### 均方根传播 (RMSProp)

O primeiro método de aprendizagem de auto-adaptação de cada elemento realmente eficaz, apresentado por Hinton em curso, nunca foi publicado oficialmente.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均──梯度持续较大的参数除以较大的数,有效学习率较小;梯度较小的参数除以较小的数,有效学习率较大──梯度持续较大的参数除以较大的数,有效学习率较大──

Isto resolveu o problema de que todos os parâmetros de uma taxa de aprendizagem.

Epsilon (normalmente para 1e-8) para evitar que os parâmetros não sejam atualizados quando exceto para zero.

### Adam:动量加 RMSProp ((Adam: Momentum + RMSProp)

Adam 结结结了两种思想, for each parameter维护两个指数移动平均:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**É a maioria das explicações ignoradas.$m_1 = (1 - \beta_1) \cdot \text{gradient}$- Não.$\beta_1 = 0.9$Só é que é.$0.1 \cdot \text{gradient}$, menor de 10 vezes, pois a média móvel ainda não foi pré-calda.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

Primeiro passo...$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100 步,$(1 - 0.9^{100})$≈ 1,0, modificação desaparece. ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 10 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 ≈ 1 

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

Adão 默认值:$\text{lr} = 0.001$- Não.$\beta_1 = 0.9$- Não.$\beta_2 = 0.999$- Não.$\epsilon = 10^{-8}$ Estes valores embutidos são aplicáveis a 80% dos problemas  Não funciona, primeiro se modifica, depois se modifica$\beta_2$, quase sem necessidade de modificação$\beta_1$Ou $\epsilon$- Não.

### AdamW: (A perda de peso é correto)

L2 Normalmente, a perda é acrescida.$\lambda w^2$ Em SGD ordinário, isto é equivalente a perda de peso (decaimento de peso), isto é, a diminuição de peso por passo.$\lambda w$Mas, em Adão, essa relação de igualdade não existe.

Loshchilov e Hutter têm uma visão: para a perda adicionada L2                                                                                                                                                                                                                                                     

AdamW em Adam 更新 直接对重量减法应用, resolver este problema:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项 (o que significa "reforma da carga")$\text{lr} \cdot \lambda w$) não é reduzido pelo factor de adaptação de Adão, cada elemento se reduz em proporção igual.

Isto parece ser um pequeno detalhe, na verdade não. Em quase todas as tarefas, AdamW urbanisou melhor que Adam + L2.

### 學习率:最重要的超参数(Taxa de aprendizagem: O Hiperparâmetro mais importante)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

Apenas ajuste um superparâmetro, em relação à taxa de aprendizagem, a taxa de aprendizagem muda 10x o impacto, maior do que qualquer decisão de construção que você tome.

- SGD:lr = 0,01 a 0,1
- Adam/AdamW:lr = 1e-4 até 3e-4
- 微调预训练模型:lr = 1e-5 até 5e-5
- Preço de aprendizagem: 1-10% de progressos no nível de aprendizagem

### 优化器对比 (Optimização Comparador)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### Diferentes melhorias de jogo (quando cada optimizador ganha)

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(Construir)

### 步骤 1:普通 SGD(Passo 1: SGD de vainilha)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(Passo 2: SGD com Momentum)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:Adão(Passo 3: Adão)

```python
import math

class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4:AdamW(Passo 4: AdamW)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### 步骤 5: treinamento contra o outro (Etap 5: Comparador de treinamento)

No conjunto de dados circular da 05a aula, usando quatro tipos de treinamento de sistemas de optimização, a rede de duas camadas é igual, comparando a situação de recepção.

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Use It)

PyTorch  optimizador de processamento de parametros                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、(schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用 scheduler.step(),是隐蔽错误的常见来源──

 Para a CNN, muitos praticantes ainda preferem o volume de movimento SGD ((lr=0,1、momentum=0,9、weight_decay=1e-4), acompanhado de escadas ou de restros de regulação。SGD 能找到更平坦的最小值,往往泛化更好。 Para o Transformer 和 LLM,AdamW 配合预热与余弦衰减是通用默认方案──没有测量依据,不要逆转共识走──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-optimizer-selector.md`: para arbitrária arquitetura escolher otimizador e a taxa de aprendizagem

## 练习(Exercícios)

1. 实现 Nesterov 动量,在前位置$w - \text{lr} \cdot \beta v$O nível de cálculo da posição actual não é o nível de cálculo da posição actual.

2.  Realizar a taxa de aprendizagem pré-calor: o número de passos de treinamento dos primeiros 10% passou de 0 线性升至 max_lr, o número de restantes cordos decresceu até 0 ⋅ em relação ao Adam com pré-calor e não com pré-calor, a medição alcançou 90%  准确率分别需要多少轮──

3. Em Adão  treino rastrear cada parâmetro de aprendizagem eficaz:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ desenhar a distribuição de taxas de aprendizagem válidas de 10 ̊50 ̊200 ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊  ̊ ̊                                                                                                                                                             

4. 实现按全局范数的梯度剪裁 (gradiente corte),最大梯度范数设为1.0──使用高学习率 (Adão de lr=0.01) 分别进行有剪裁和无剪剪的训练──使用10种随机种子,统计两种情况下分别有多少次发散 (散) 损失变为NaN)──

5. Em comparação com AdamW, o peso da propriedade será inicialmente de [-5, 5] para o valor normal, muito maior do que o normal.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Ler mais)

- Kingma 与 Ba,Adam:一种随机优化方法 (Adão: Um Método para a Optimização Estocástica)(2014):Adam 原始论文,包含收分析和偏差修正推导
- Loshchilov e Hutter,解权重衰减正则化(Descoupled Weight Decay Regularization)(2017): prova L2 正则化与权重衰减在亚当中不等价,并提出亚当W
- Smith, para treinar a rede de neurônios de taxa de aprendizagem circular (CCR) (2017): propôs a taxa de aprendizagem de âmbito de teste e de rede de ciclo,
- Ruder,梯度下降优化算法概述(Um resumo dos algoritmos de otimização de descida gradual)(2016): abrangem vários variações de mecanismos de otimização
