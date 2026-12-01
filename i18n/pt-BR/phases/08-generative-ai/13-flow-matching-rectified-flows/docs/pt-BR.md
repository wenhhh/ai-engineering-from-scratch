# 流匹配与整流流(Flow Matching & Rectified Flow)

> O modelo de expansão do ruído em direção ao caminho da música vai para o dados, por isso é necessário 20 a 50 个采样步骤――流匹配(Lipman等,2023) com o total流流(Liu等,2022) treinamento de 直线路径──路径更直意味着步数更少、推理更快──Stable Diffusion 3、Flux.1、AudioCraft 2 都在 2024年转向流匹配──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题(O problema)

O processo de reversão do DDPM é de$\mathcal{N}(0, I)$De acordo com o estudo, a diferença entre o teor de um e outro é que o teor de um equação diferencial ordinário (ODE) é um equação de uma forma diferente.

Se puder fazer o ruído do modelo para o caminho de dados se tornar *direita*, de $t=1$Até$t=0$de um único Euler 步就可行──流匹配 (Flow Matching)$x_1 \sim \mathcal{N}(0, I)$Até$x_0 \sim \text{data}$O que é o "training" ?$v_\theta(x, t)$匹配时间导数,推理时积分──

整流流(Retified Flow;Liu,2022) 更多: 通过重流(Reflow) 代拉直路径,让 ODE 逐步接近线性──两次重流后,两步采样器即可匹配 50 步 DDPM质量──

## 概念(O conceito)

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### Direct line flow (fluxo em linha reta)

 definição:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

Entre eles $x_0 \sim \text{data}$- Não .$x_1 \sim \mathcal{N}(0, I)$  O número de direções de tempo a longo desta linha é constante:

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定義神经向量场 $v_\theta(x_t, t)$, treinamento para a correspondência:

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

É isso.**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023) ・ training无需模拟,从不展开 ODE──只采样 $(x_0, x_1, t)$Não voltei.

### 采样(Muitas de amostras)

推理时沿时间*反向*积分学习到的量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

De$x_1 \sim \mathcal{N}(0, I)$Começa, com Euler.$t=0$- Não.

### 整流流(Liu,2022)(Fluxo corrigido (Liu 2022))

Directamente, mas o caminho de aprendizagem não é mesmo direto, porque há muitos.$x_0$Pode ser visualizado com o mesmo.$x_1$, route会曲──整流流的重流步骤:

1. Use o seu modelo de treinamento.$v_1$- Não.
2. - Não .$v_1$De$x_1$积分至落点 $x_0$, por exemplo , N para$(x_1, x_0)$- Não.
3. Em estas combinações de exemplos de treinamento$v_2$配对现在经过ODE 匹配, entre ambos os valores de inserção direta são realmente mais planos
4. - Não, não.

Na prática, 2 vezes o fluxo de carga pode ser aproximado de linha, realizando 2 a 4 passos de raciocínio.

### Por que 2024 anos em campo de imagens vencer

Três razões:

1. **训练无需模拟**O ODE não está disponível, é simples.
2. **损失几何更好**A taxa de sinal-ruído (SNR) é igual, enquanto a DDPM ε 损失在调度两端 SNR 差──
3. **推理更快**4 a 8 passos para alcançar a qualidade SDXL-Turbo;

## 流匹配与 DDPM 的精确联系(Flow matching vs DDPM  a conexão exata)

A corrida de corrida do alto padrão de condições é a *diplitude* sob uma determinada regulação de ruído.$x_t = \alpha(t) x_0 + \sigma(t) x_1$O que é que é que é?$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$高斯路径下两者代数等价

O novo valor acrescentado que a correspondência traz é a perda de uma "capacidade de cálculo" e a liberdade de experimentar o valor de um "desemprego" não elevado.

```figure
normalizing-flow
```

## 动手实现(Construir)

`code/main.py`Em dois modelos de alta mistura, alcançar uma dimensão de correspondência.$v_\theta(x, t)$É usado para treinar diretamente o objetivo de um pequeno e multi-campo de perceção de máquina.

### 第 1 步: training loss (perda de treinamento)

```python
def train_step(x0, net, rng, lr):
    x1 = rng.gauss(0, 1)
    t = rng.random()
    x_t = t * x1 + (1 - t) * x0
    target = x1 - x0
    pred = net_forward(x_t, t)
    loss = (pred - target) ** 2
    # backprop + update
```

### 第 2 步:多步推理(Passo 2: inferência em vários passos)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第 3 步:比较步数(Passo 3: comparar os contagens de passos)

预期四步采样器已匹配二十步质量, isto significa muito para o atraso.

## 常见陷(Pitfalls)

- **时间参数化。**流匹配 $t \in [0, 1]$- Não .$t=0$É dados,$t=1$É ruído.$t \in [0, T]$- Não .$t=0$É dados,$t=T$É um ruído. As mesmas direções.
- **调度选择。**整流流直线是典型流匹配调度,但可用余弦或logit 正态(Logit-normal) t采样(SD3 如此),改善尺度覆盖──
- **重流成本。**O processo de produção de pesos em conjunto com os conjuntos de dados, cada amostra precisa ser analisada por completo uma vez.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**É um grupo de pessoas que se envolvem em um processo de$\epsilon$- Não .$v$- Não .$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$- Não.

## 实际应用(Use It)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

2025 a 2026 anos de estudo diz que a expansão é mais rápida do que a expansão, quase sempre é a mesma.

## 交付成果(Enviá-lo)

保存 `outputs/skill-fm-tuner.md` capacidade de recepção de modelos de desenvolvimento, transformação de fluxos de equipamento de treinamento de configuração:调度选择、时间采样分布(均/logit 正态) 、优化器、重流计划、目标步数、评估方案──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, comparação de um passo com um passo de 20 em relação à distribuição de dados reais
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t$采样改为逻辑 正态(采样集中于 t 中部) ―― O modelo está melhorando?
3. **困难。**实现一次重流:积分第一个模型产生配对 $(x_0, x_1)$, em conjunto, em formação, segundo modelo, comparar a qualidade de um único passo.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 流匹配（Flow Matching） | “直线扩散” | 训练 $v_\theta(x, t)$ 沿插值路径匹配 $x_1 - x_0$。 |
| 整流流（Rectified Flow） | “重流” | 拉直已学习流的迭代过程。 |
| 速度场（Velocity Field） | “v_θ” | 模型输出，即移动 $x_t$ 的方向。 |
| 直线插值（Straight-line Interpolant） | “路径” | $x_t = (1-t) \cdot x_0 + t \cdot x_1$；目标导数很简单。 |
| Euler 采样器（Euler Sampler） | “一阶 ODE 求解器” | 最简单积分器，路径直时效果好。 |
| logit 正态 t（Logit-normal t） | “SD3 采样” | 将 $t$ 采样集中到梯度最强的中间值。 |
| 一致性蒸馏（Consistency Distillation） | “单步采样器” | 训练学生将任意 $x_t$ 直接映射到 $x_0$。 |
| 速度 CFG（CFG with Velocity） | “v-CFG” | $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$；同一技巧，新变量。 |

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(Nota de produção: Flux.1-schnell é o fluxo que corresponde mais rápido)

流匹配的生产胜利是Flux.1-schnell:将流匹配 DiT 蒸为1至4推理步骤,保留Flux-dev 级质量。Niels 的在8GB 机器运行Flux笔记本是参考部署方案:T5 + CLIP 编码、量化MMDiT 去噪音(schnell 4 步,dev 50 步)、VAE 解码──成本如下:

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

Regras de produção:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**Os principais fabricantes de produtos são: SD3-Turbo, SD3 + 流 + 蒸, Flux-schnell, Flux-dev, Flux-dev, Flow-dev, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow, Flow-Run, Flow-Run, Flow-Run, Flow-Run, Flow, Flow, Flow-Run, Flow, Flow-Run, Flow, F

## 延伸阅读(Ler mais)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003)- Não, não.
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)- Não, não.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206)SD3, grande quantidade de fluxo.
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797)• abrangendo o quadro geral de adaptação e difusão.
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469)O processo de desenvolvimento é um processo de desenvolvimento.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042)Turbo 变体──
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/)A produção é adequada.
