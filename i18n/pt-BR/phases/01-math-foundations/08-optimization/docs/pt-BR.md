# 优化(Optimização)

> Não é preciso procurar o ponto mais baixo do vale.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Desde zero realizando normal gradiente de descida (GD) 带动量的随机梯度下降 (Stochastic Gradient Descent,SGD) e Adam
- Comparar o sistema de optimização na função Rosenbrock, explicar Adam por que cada peso se adapta a ajustar a taxa de aprendizagem
- 区分凸与非凸损失曲面, explicação 点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热), melhorar a estabilidade do treinamento

## 问题(O problema)

Você tem uma função de perda, que diz-lhe que o modelo está errado há muito longe. Você tem uma gradiência, que diz-lhe em que direção vai aumentar a perda. Agora, você precisa de uma estratégia de descida.

O método mais direto é simples: mover-se ao longo da gradiência em direção oposta, com um número chamado de taxa de aprendizagem que se acelera, e depois repetir. É o que significa que a taxa de aprendizagem diminui, e é eficaz. Mas a taxa de aprendizagem é muito grande, atravessa diretamente o fundo do vale, rebote em ambos os lados.

Cada ferramenta de otimização no aprendizado de profundidade responde à mesma pergunta: como chegar mais rápido e confiável ao fundo do vale?

## 概念(O conceito)

### 优化的含义(O que significa otimização)

优化是寻找使函数最小化 (或最大化) 的输入值──在机器学习中, a função é perda,输入是模型权重──训练就是优化──

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### Normal gradiente de baixa (vanilha))

É o melhor e mais simples mecanismo de cálculo. O cálculo da perda em relação a cada gradiente de peso, movendo o peso em direção oposta a cada gradiente, e a taxa de aprendizagem se reduz.

```math
w = w - \text{lr} \cdot \text{gradient}
```

É o algoritmo todo, só uma linha.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### O nível de aprendizagem é o mais importante (o nível de aprendizagem é o mais importante).

O processo de aprendizagem (Learning Rate) é um processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o processo de aprendizagem (Learning Rate) que é o que é o processo de aprendizagem (Learning Rate) que é o que é o que é o processo de aprendizagem (Learning Rate) que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

没有公式能直接给出合适的学习率,需要通过实验寻找──常用起点是:Adam = 0,001,带动量的 SGD = 0,01──

### SGD、 lote e pequeno lote(SGD vs lote e mini lote)

Normal gradiente de baixa em cada atualização antes de calcular a gradiente de todo o conjunto de dados, chamado de gradiente de baixa de lote (BATCH GRADIENT DESCENT) ⋅ É estável, mas a velocidade é lenta ⋅

随机梯度下降(SGD) em um único modelo随机计算梯度, em seguida, imediatamente actualizar.

小批量梯度下降(Mini-batch Gradient Descent)折中处理:在一小批样本(32、64、128、256 个) 上计算梯度,再更新──这是实践中普遍使用的方法──

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

O som do treinamento de SGD e de pequenas quantidades não é deficiente.

### 动量:滚下山坡的球(Momento: a bola rodando para baixo)

Normalmente, a queda de gradientes só se observa na actual. Se a direção da gradiência for muito comum em um pequeno vale, a progressão será muito lenta.

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

Pode ser comparado a uma bola de rolamento: não encontra cada um dos seus pontos de cima e de baixo, mas sim acumula-se em direção constante, diminuindo a sua oscilação.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`(normalmente 0,9) controle reter muito histórico;; beta 越大,动量 越强;; rotas 越平滑, mas a resposta às mudanças de direção 越慢;;

### Adam: rate de aprendizagem adaptativa)

Diferentes pesos exigem diferentes taxas de aprendizagem. Pouco se consegue obter pesos de grande escala, e quando finalmente se encontra em grande escala, deve dar mais grandes passos.

Adam(auto-adaptadação, Estimação do Momento Adaptativo) para cada peso de rastreamento de duas quantidades:

1. Um segundo,$m$): gradiente de movimento (similar à taxa de movimento)
2. Segundo momento,$v$): gradiência quadrada de滑滑平均

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

O que é que se passa ?`sqrt(v_hat)` Grande escala para a adaptação a grandes números, pequena escala para a adaptação a pequenas números, cada peso obtém assim sua própria taxa de aprendizagem.

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8` Estes valores-preceptos são eficazes para a maioria dos problemas

### O programa de aprendizagem é de um tipo de aprendizagem.

固定学习率 (Fixed Learning Rate) é uma forma de desvio.

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸(convexa vs não-convexa)

Função convexa) não tem um local de extremo menor valor: cada local de extremo menor valor é o mínimo de todo o local.$f(x) = x^2$Essa segunda função é a função de contagem, o seu valor mínimo é o único.

A função de perda da rede neural não é de grande dimensão, contendo muitos pontos de menor dimensão e uma área plana.

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

Na prática, o limite de valor local da rede neuronal de alto nível é muito pouco composto por problemas. A perda de limite de valor local da maioria é próxima do mínimo total.

### 损失曲面可视化 (perda de visualização de paisagem)

损失是权重的函数――对于含有100.000权重模型,损失曲面 (Loss Landscape) 位于1,000,001 维空间中――我们在权重空间中随时选择两个方向,沿着这些两个方向绘画损失,得到二维曲面进行可视化――

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

A capacidade de generalização de valores extremos é inferior, a capacidade de generalização de valores planos é melhor. Esta é uma das razões pelas quais a SGD de carregamento de quantidade é sempre superior a Adam na taxa de precisão do teste final: seu ruído impede que otimizador fique no meio de valores extremos.

```figure
gradient-descent
```

## 动手实现(Construir)

### 第 1 步: definição de test função(Passo 1: Definir uma função de teste)

A função Rosenbrock é o clássico base de optimização. O seu valor mínimo está localizado em (1, 1), está em um vale estreito.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第 2 步:普通梯度下降(Passo 2: Descenso de gradiente de vainilha)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第 3 步:带动量的 SGD(Passo 3: SGD com impulso)

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### 第 4 步:Adão(Passo 4: Adão)

```python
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

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第 5 步:运行并比较(Passo 5: Correr e comparar)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:Adam 收最快──带动量的 SGD 路径更平滑──普通 GD 沿狭窄山谷缓慢前进──

## 实际应用(Use It)

 Praticamente, utilizam PyTorch ou JAX 优化器── são responsáveis por参数组、权重衰减 (Peso decadência) 梯度裁剪 (梯度剪) 梯度剪 (Gradient Clipping) 及图形处理器 (GPU) aceleração──

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- Desde Adam (Lr=0.001) começam, a maioria dos problemas não precisa de se adaptar para o trabalho.
-  necessitar de uma melhor taxa de determinação final e poder investir mais em custos de modificação, quando se transforme em SGD de volume de carga lr=0,01, momentum=0,9) 
- Transformador utiliza AdamW(带解权重衰减的Adam)
- o treino excede várias vezes, sempre usando a taxa de aprendizagem
-  treinar inestavelmente reduzir a taxa de aprendizagem, treinar lentamente aumentar a taxa de aprendizagem―

## 交付成果(Enviá-lo)

本课交付一个帮助选择合适优化器的提示词,见 `outputs/prompt-optimizer-guide.md`- Não.

O tipo de optimizador construído aqui será usado novamente na fase 3 do treinamento de rede neural zero.

## 练习(Exercícios)

1. **学习率扫描。**Diferir com a taxa de aprendizagem [0.0001, 0.0005, 0.001, 0.005, 0.01] em função de Rosenbrock 运行普通梯度下降──绘画或印各自在5000步后的最终损失,找出仍能收的最大学习率──

2. **动量比较。**Diferente com o valor de movimento [0,0, 0,5, 0,9, 0,99] Em Rosenbrock  função opera SGD ⋅ rastrear cada passo de perda ⋅ qual é o valor de movimento recebido mais rápido? qual vai superar o objetivo?

3. **逃离鞍点。**定义函数  função definida$f(x, y) = x^2 - y^2$(original ponto de encontro para 点) 〜 desde (0.01, 0.01) 开始, comparar GD 带动量的 SGD 和 Adam 的行为──哪个能逃离点?

4. **实现学习率衰减。**Para a redução do índice de declínio:`lr = lr_0 * 0.999^step` Comparar a situação de utilização e não utilização de declínio na função Rosenbrock

### 提示(Pensas)

**练习 1。** através de cada taxa de aprendizagem, para cada taxa de aprendizagem criar `GradientDescent(lr=...)`, e vai transmitir-lhe .`optimize`(配合 `rosenbrock`和 `rosenbrock_gradient`)― O desempenho das operações em circulação é de aumento ou transformação de perdas.`nan`; valor mínimo está localizado $(1, 1)$, perdida para 0:

**练习 2。**Para cada movimento de valor criado`SGDMomentum(momentum=m)`,并记录每一步的损失──使用 `find_convergence_step`Comparar a velocidade de receção, e observar se a perda ocorreu ou não para determinar a situação da corrida.

**练习 3。**- Escrever a escala.$(2x, -2y)$, de (0.01, 0.01)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $y$Otimizador vai fazer$\lvert y \rvert$- É muito grande.

**练习 4。**Em`GradientDescent`中保存 `lr_0`O número de contadores, e o`step`内计算 `lr = lr_0 * 0.999 ** step` Imprimir a taxa de aprendizagem dos passos 0 e 1000;`lr_0`Baixa para cerca .$0.37 \times \text{lr}_0$- Não.

## 关键术语(Condimentos-chave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(Ler mais)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- Introdução principal
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- Interacção visual da movimentação
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- Adam 原始论文,简短易读
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)- exibição de artigos de extrema e baixa valor
