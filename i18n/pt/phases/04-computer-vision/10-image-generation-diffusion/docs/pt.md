# 图像生成:扩散模型(Geração de imagens  Modelos de difusão)

> 扩散模型学习去噪音──训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, Explicar expressão`q(x_t | x_0)`Por que não se pode fazer qualquer coisa?
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Construir U-Net com condições de tempo, pequeno o suficiente para treinar na CPU, para prever qualquer passo de tempo.
- Explicação da diferença entre o MDP e o MDD e a sua aplicação, n.o 23

## 问题(O problema)

GAN uma vez gerado: entrada de ruído, saída de imagem, apenas uma vez para frente para se espalhar. É rápido, mas difícil de treinar. Modelo de expansão: geração: de puro ruído, pequeno passo para ruído, imagem gradualmente surge. É lento, mas fácil de treinar.

Além de treinar a estabilidade, a estrutura de generação de expansão também possibilitou várias capacidades de geração de imagens modernas: condições de texto, correção de imagens, edição, ultra-resolução e estilo controlado.

Este curso construiu o modelo de probabilidade de expansão de ruído mínimo (DDPM): pré-direita para aumentar o ruído, reverso para desviar o ruído e o ciclo de treinamento.

## 概念(O conceito)

### 前向过程 (o processo avançado)

- Não .`x_0`, adicionar menor volume de ruído obter `x_1`- Mais um pouco .`x_2`❖ Continuar $T$步, até `x_T`Quase impossível distinguir-se do ruído puro e alto.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`É um grupo de pequenas diferenças de arquitetura, normalmente em$T=1000$O nível de rádio aumentou de 0,0001 para 0,02...

### 闭式跳转 (O salto fechado)

Mas matematicamente pode ser combinado: só é preciso um passo para poder directamente de`x_0`采样 `x_t`- Não.

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

Esta é a razão pela qual a prática de uso é muito popular.`t`, directamente de`x_0`采样 `x_t`, passo a passo, não é preciso de fazer o mesmo.

### O processo reverso)

O processo de aprendizagem é o processo de aprendizagem.`p(x_{t-1} | x_t)`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊`x_{t-1}`, e pré-$t$步加入的噪音  步加入的噪音  步加入的噪音 `epsilon`, repassando a fórmula matemática por ele sugerido .`x_{t-1}`- Não.

```mermaid
flowchart LR
    X0["x_0<br/>（干净图像）"] --> Q1["q(x_t|x_0)<br/>加噪"]
    Q1 --> XT["x_t<br/>（带噪）"]
    XT --> MODEL["model(x_t, t)"]
    MODEL --> EPS["预测的 epsilon"]
    EPS --> LOSS["与真实 epsilon<br/>计算 MSE"]

    XT -.->|采样| STEP["p(x_{t-1}|x_t)"]
    STEP -.-> XT1["x_{t-1}"]
    XT1 -.->|重复 1000 次| X0S["x_0（采样结果）"]

    style X0 fill:#dcfce7,stroke:#16a34a
    style MODEL fill:#fef3c7,stroke:#d97706
    style LOSS fill:#fecaca,stroke:#dc2626
    style X0S fill:#dbeafe,stroke:#2563eb
```

### 训练损失 (a perda de treinamento)

Cada treino:

1. 采样真实图像   imagens reais`x_0`- Não.
2. De$[1, T]$均采样时间步                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `t`- Não.
3. 采样噪音                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `epsilon ~ N(0, I)`- Não.
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`- Não.
5. Used net pré-test `epsilon_theta(x_t, t)`- Não.
6. O que é que é ?`|| epsilon - epsilon_theta(x_t, t) ||^2`- Não.

仅此而已── Neuro网络学会预测任意时间步的噪音,损失是均方误差──MSE),没有对抗博、崩或振荡──

### DDPM 采样器 (DDPM)

A partir de`x_T ~ N(0, I)`É um processo de desenvolvimento.

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

O que é importante é que, em geral, a distribuição contrária às condições não tem uma forma de fechamento conhecida, mas para este processo específico de alta direção há uma série de números complexos que parecem ser derivados da lei de Beyer.

### Porquê 1000 passos?

A regulação de ruído anterior permite que cada passo seja suficientemente pequeno para que o ruído adjunto seja suficientemente pequeno, tornando os passos reversais quase altos.$T=1000$配线性调度是DDPM 默认设置──

### DDIM:采样加速 20 倍 (DDIM: amostragem 20x mais rápida)

訓練相同,采样改变──去噪散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) definiu a determinação contra o processo, sem necessidade de pesquisa, que pode ser saltada através do tempo.

### 时间条件(Condicionamento de tempo)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音――Modern Expansion Models 通过正弦时间嵌入 `t`, Ideias e Transformer  localização de código igual, adicioná-lo a U-Net cada nível de características gráficos.

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 sem condições de tempo, a rede deve assumir o nível de ruído da imagem em si, embora possível, mas a eficiência de amostra é muito menor.

```figure
cv-diffusion-image
```

## 动手实现(Construir)

### 第 1 步: noise调度(Passo 1: programação de ruído)

```python
import torch

def linear_beta_schedule(T=1000, beta_start=1e-4, beta_end=2e-2):
    return torch.linspace(beta_start, beta_end, T)


def precompute_schedule(betas):
    alphas = 1.0 - betas
    alphas_cumprod = torch.cumprod(alphas, dim=0)
    return {
        "betas": betas,
        "alphas": alphas,
        "alphas_cumprod": alphas_cumprod,
        "sqrt_alphas_cumprod": torch.sqrt(alphas_cumprod),
        "sqrt_one_minus_alphas_cumprod": torch.sqrt(1.0 - alphas_cumprod),
        "sqrt_recip_alphas": torch.sqrt(1.0 / alphas),
    }

schedule = precompute_schedule(linear_beta_schedule(T=1000))
```

预计算一次, training与采样时按索引提取──

### 第 2 步:前向扩散(Passo 2: Difusão avançada, q_sample)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

Uma linha de expressão fechada.`t`É um lote de tempo, com cada imagem em lote de um em um.

### 第 3 步:带时间条件的微型 U-Net(Passo 3: Uma pequena U-Net condicionada por tempo)

```python
import torch.nn as nn
import torch.nn.functional as F
import math

def timestep_embedding(t, dim=64):
    half = dim // 2
    freqs = torch.exp(-math.log(10000) * torch.arange(half, device=t.device) / half)
    args = t[:, None].float() * freqs[None]
    emb = torch.cat([args.sin(), args.cos()], dim=-1)
    return emb


class TinyUNet(nn.Module):
    def __init__(self, img_channels=3, base=32, t_dim=64):
        super().__init__()
        self.t_mlp = nn.Sequential(
            nn.Linear(t_dim, base * 4),
            nn.SiLU(),
            nn.Linear(base * 4, base * 4),
        )
        self.t_dim = t_dim
        self.enc1 = nn.Conv2d(img_channels, base, 3, padding=1)
        self.enc2 = nn.Conv2d(base, base * 2, 4, stride=2, padding=1)
        self.mid = nn.Conv2d(base * 2, base * 2, 3, padding=1)
        self.dec1 = nn.ConvTranspose2d(base * 2, base, 4, stride=2, padding=1)
        self.dec2 = nn.Conv2d(base * 2, img_channels, 3, padding=1)
        self.time_proj = nn.Linear(base * 4, base * 2)

    def forward(self, x, t):
        t_emb = timestep_embedding(t, self.t_dim)
        t_emb = self.t_mlp(t_emb)
        t_proj = self.time_proj(t_emb)[:, :, None, None]

        h1 = F.silu(self.enc1(x))
        h2 = F.silu(self.enc2(h1)) + t_proj
        h3 = F.silu(self.mid(h2))
        d1 = F.silu(self.dec1(h3))
        d2 = torch.cat([d1, h1], dim=1)
        return self.dec2(d2)
```

双层U-Net, em embotel处注入时间条件―― processar imagens reais aumentando profundidade e largura―

### 第 4 步: training loop (fase 4: ciclo de treinamento)

```python
def train_step(model, x0, schedule, optimizer, device, T=1000):
    model.train()
    x0 = x0.to(device)
    bs = x0.size(0)
    t = torch.randint(0, T, (bs,), device=device)
    noise = torch.randn_like(x0)
    x_t = q_sample(x0, t, noise, schedule)
    pred = model(x_t, t)
    loss = F.mse_loss(pred, noise)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    return loss.item()
```

É o ciclo de treinamento completo: sem GAN, sem perda especial, só para um MSE.

### 第 5 步:DDPM 采样器(Passo 5: Amostra, DDPM)

```python
@torch.no_grad()
def sample(model, schedule, shape, T=1000, device="cpu"):
    model.eval()
    x = torch.randn(shape, device=device)
    betas = schedule["betas"].to(device)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"].to(device)
    sqrt_recip_alphas = schedule["sqrt_recip_alphas"].to(device)

    for t in reversed(range(T)):
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        coef = betas[t] / sqrt_one_minus_a[t]
        mean = sqrt_recip_alphas[t] * (x - coef * eps)
        if t > 0:
            x = mean + torch.sqrt(betas[t]) * torch.randn_like(x)
        else:
            x = mean
    return x
```

1000 次 前向传播生成一批样本──实际代码中应换为DDIM 50 步采样器──

### 第 6 步:DDIM 采样器,确定性且约快 20 倍(Step 6: Ddim sample, determinista, ~20x mais rápido)

```python
@torch.no_grad()
def sample_ddim(model, schedule, shape, steps=50, T=1000, device="cpu", eta=0.0):
    model.eval()
    x = torch.randn(shape, device=device)
    alphas_cumprod = schedule["alphas_cumprod"].to(device)

    ts = torch.linspace(T - 1, -1, steps + 1).round().long()
    for i in range(steps):
        t = ts[i]
        t_prev = ts[i + 1]
        t_batch = torch.full((shape[0],), t, dtype=torch.long, device=device)
        eps = model(x, t_batch)
        a_t = alphas_cumprod[t]
        a_prev = alphas_cumprod[t_prev] if t_prev >= 0 else torch.tensor(1.0, device=device)
        x0_pred = (x - torch.sqrt(1 - a_t) * eps) / torch.sqrt(a_t)
        sigma = eta * torch.sqrt((1 - a_prev) / (1 - a_t) * (1 - a_t / a_prev))
        dir_xt = torch.sqrt(1 - a_prev - sigma ** 2) * eps
        noise = sigma * torch.randn_like(x) if eta > 0 else 0
        x = torch.sqrt(a_prev) * x0_pred + dir_xt + noise
    return x
```

调度在 `t_prev = -1`É o fim, portanto, o último passo é usar.`a_prev = 1.0`, retornar ao seu volume de ruído`x0_pred`- Não.`eta=0`完全确定, the same noise input always produce the same output──当调度访问每时间步`steps=T`) ,`eta=1`恢复 DDPM。

## 实际应用(Use It)

Produção de produtos`diffusers`- Não .

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

O banco fornece um atual regulador (DDPM、DDIM、DPM-Solver、Euler、Heun) 、 pode configurar U-Net、文生图和图生图流水线, bem como um equipamento de baixa classificação (Low-Rank Adaptation, LoRA) para auxiliar na regulação.

A investigação de Katherine Crowson`k-diffusion` fornecer a referência mais fiel para a realização e a melhor seleção de variações

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-diffusion-sampler-picker.md`De acordo com o objetivo de qualidade, orçamento e condições, DDPM / DDIM / DPM-Solver / Euler
- `outputs/skill-noise-schedule-designer.md`A definição de T é dada com a degradação do objetivo, a produção de lineridade, o restringimento ou a regulação beta sigmoide, bem como a capacidade de diagnóstico de alterações no tempo.

## 练习(Exercícios)

1. **（简单）**Visualização anterior: Get一张图像, desenho `t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`, verificação `x_1000`Parece um barulho puro.
2. **（中等）**Em conjunto de dados sintéticos circulares, treinar a TinyUNet 20 个轮次,采样 16 个圆形――比较 DDPM ((1000 步) vs DDIM ((50 步): do mesmo ruído semente, é que se produz imagem semelhante?
3. **（困难）**实现余弦噪音调度(Nichol 与 Dhariwal,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ Usar o mesmo modelo de treinamento de regulação de cordas e cordas, provando que os cordos e cordas têm um melhor padrão.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向过程（Forward process） | “逐步加噪” | 在 $T$ 步内将图像破坏成高斯噪声的固定马尔可夫链 |
| 反向过程（Reverse process） | “逐步去噪” | 从噪声逐步回到图像的学习分布 |
| 噪声预测（Epsilon prediction） | “预测噪声” | 训练目标：`epsilon_theta(x_t, t)` 预测第 $t$ 步加入的噪声 |
| Beta 调度（Beta schedule） | “噪声量” | $T$ 个小方差组成的序列，定义每步加入多少噪声 |
| $\bar{\alpha}_t$ | “累计保留因子” | 到时间 $t$ 为止 $(1 - \beta_s)$ 的乘积，$t$ 越大，剩余信号越少 |
| DDPM 采样器（DDPM sampler） | “祖先采样、随机” | 从条件高斯分布采样每个 $x_{t-1}$，共 1000 步 |
| DDIM 采样器（DDIM sampler） | “确定、快速” | 将采样改写为确定性常微分方程（ODE），20–100 步即可获得相近质量 |
| 时间条件（Time conditioning） | “告诉模型哪个 t” | 将 $t$ 的正弦嵌入注入 U-Net，让它知道噪声水平 |

## 延伸阅读(Ler mais)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): fazer expandir disponível e FID 上击败 GAN 的论文
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672)O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502)A partir de agora, o processo de análise de dados deve ser realizado.
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择, é a melhor referência atual
