# 扩散模型:从零实现 DDPM(Diffusion Models  DDPM desde o zero)

> Ho、Jain、Abbeel(2020) deu um esquema difícil de abandonar para todo o campo: usando 1000 pequenos passos para aumentar o ruído e danificar dados, treinar um ruído de previsão de rede neuronal, re-examinar o processo de reversão.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(O problema)

Você precisa de$p_{\text{data}}(x)$O que você realmente precisa de um treino deve ser: a) é um único perdão estável; b) é um grande problema.$\log p(x)$de baixo nível (), portanto pode ser obtido; c)

Sohl-Dickstein etc. (2015) deu a resposta teórica: definir gradualmente adicionar alto ruído de cadeia de Markov)$q(x_t \mid x_{t-1})$, re-training contra-caden$p_\theta(x_{t-1} \mid x_t)$去噪──Ho、Jain、Abbeel(2020)说明损失可简化为一行:预测噪声,并理了数学推导──2020年它还只是新奇方法;2021年产生最先进样本;2022年成为稳定扩散;2026年则已成为底层基础──

## 概念(O conceito)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**- Não .$T$个小步添加高的噪音. A sua expressão fechada, ou seja, a razão matematicamente processavel, continua em um elevado número de passos acumulados:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

Entre eles,$\beta_t$调度有 $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$- Não.$\beta_t$Em$T=1000$Passo de 1e-4 线性 升到0.02,$x_T$É quase como...$\mathcal{N}(0, I)$- Não.

**反向过程（Reverse Process）$p_\theta$。**Aprender a prever o aumento do ruído$\epsilon_\theta(x_t, t)$- Não, não.$x_t$, por baixo do ruído:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

Entre eles $\sigma_t$Por$\sqrt{\beta_t}$Ou aprender a diferença.$q(x_{t-1} \mid x_t, x_0)$- Não .$x_{t-1}$, re-$x_0$Em vez disso, o ruído é estimado.

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

De dados de análise$x_0$, como escolher$t$, assim$\epsilon \sim \mathcal{N}(0, I)$, para expressar um cálculo de ruído$x_t$Não há nada de bom, não há nada de mau.

**采样（Sampling）。**De$x_T \sim \mathcal{N}(0, I)$Começamos, por$t = T$Até 1 代反向步步,即完成──

## Por que funciona)

Três sentidos:

1. **去噪容易，生成困难。**Em$t=T$Quando os dados são ruídos, a rede deve resolver um problema simples.$t=0$时网络只需要清理少量像素──中中 $t$O problema é difícil, mas todas as grandes dimensões do nível de ruído passam pelo mesmo peso.

2. **变相的分数匹配（Score Matching）。**Vincent ((2011) prova, pré-test ruído é igual ao estimado $\nabla_x \log q(x_t \mid x_0)$,即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) com ele em direção a gradiente de densidade, formando uma região de alta probabilidade.

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 每次步步都有 KL 项. Após a admissão do DDPM 参数化, estes elementos são simplificados para trazer um determinado系数 de ruído para o MSE; Ho 掉系数, denominado 简单损失,质量反而*提高*──

```figure
diffusion-denoise
```

## 动手实现(Construir)

`code/main.py` realçar uma dimensão DDPM― dados é um duplo modelo de distribuição misturada― rede é receção $(x_t, t)$Não é necessário que o sistema de detecção de ruído seja utilizado para a detecção de ruído.

### 第 1 步:正向调度的闭式形式(Passo 1: o calendário avançado (forma fechada))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### Segundo passo: uma vez recebido`x_t`(Passo 2: amostra x_t em uma foto)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第 3 步:一次训练步骤(Passo 3: um passo de treinamento)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第 4 步:反向采样(Passo 4: amostragem inversa)

```python
def sample(model, alpha_bars, T, rng):
    x = rng.gauss(0, 1)
    for t in range(T - 1, -1, -1):
        eps_hat = model_forward(model, x, t)
        beta_t = 1 - alphas[t]
        x = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat) / math.sqrt(alphas[t])
        if t > 0:
            x += math.sqrt(beta_t) * rng.gauss(0, 1)
    return x
```

Para 40 etapas de tempo, 24 unidades de MLP, cerca de 200 turnos de treinamento de forma a obter uma distribuição de dois modos de aprendizagem.

## 时间条件(Condicionamento de tempo)

网络需要知道正在对什么时间步行走噪音.

- **正弦嵌入（Sinusoidal Embedding）。**类似Transformer 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊ através de MLP 后广播进网络──
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**Cada bloco será embuído em projeção para cada caminho de encolhimento / desvio.

玩具代码使用正弦嵌入再拼接──生产 U-Net 使用 FiLM──

## 常见陷(Pitfalls)

- **调度影响很大。**线性 $\beta$É o valor de DDPM 默认, mas 余弦调度(Nichol 与 Dhariwal,2021) em igual cálculo FID 更好──质量停滞时切换调度──
- **时间步嵌入容易出问题。**Vai começar$t$Como flows de números de entrada em um tamanho de brinquedo, imagens em não; sempre utilizando inserções apropriadas.
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**Em um local muito pequeno ou muito grande$\epsilon$Não é um problema.$v = \alpha \cdot \epsilon - \sigma \cdot x$) mais estabilizado; SDXL、SD3、Flux todos usam-no.
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$, e depois ,$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$△See第 08 课──
- **1000 步太多。**O modelo de difusão implícita, DDIM;20 a 50 步) 、DPM-Solver(10 a 20 步) ou蒸(1 a 4 步) ∼见第 12 课──

## 实际应用(Use It)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching,第 13 课) é um concorrente de 2024 a 2026 anos, normalmente mais rápido sob a mesma qualidade.

## 交付成果(Enviá-lo)

保存 `outputs/skill-diffusion-trainer.md` habilidades de recepção de dados e orçamento de cálculo, output:调度 (线性/余弦/sigmoid) 预测目标 (ε/v/x) 步数、引导尺度、采样器类别和评估方案──

## 练习(Exercícios)

1. **简单。**- Não .`code/main.py`de T de 40 改为 10──样本质量(输出可视化直方图) como descer?T 为多少时双模态结构崩?
2. **中等。**Desde ε 预测改成 v 预测, re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$Para isso, a probabilidade de perder o rótulo é de 10% durante a formação.$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              $w = 0, 1, 3, 7$时条件模式命中率──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 正向过程（Forward Process） | “加噪” | 破坏数据的固定马尔可夫链 $q(x_t \mid x_{t-1})$。 |
| 反向过程（Reverse Process） | “去噪” | 重建数据的学习链 $p_\theta(x_{t-1} \mid x_t)$。 |
| β 调度（β Schedule） | “噪声阶梯” | 每步方差，可以是线性、余弦或 sigmoid。 |
| α̅ | “Alpha bar” | 累积乘积 $\prod (1 - \beta)$；给出从 $x_0$ 得到 $x_t$ 的闭式形式。 |
| 简单损失（Simple Loss） | “噪声上的 MSE” | $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$；所有变分推导最终归于此。 |
| ε 预测（ε-prediction） | “预测噪声” | 输出所加噪声，标准 DDPM 做法。 |
| v 预测（V-prediction） | “预测速度” | 输出 $\alpha \cdot \epsilon - \sigma \cdot x$，跨 t 的条件性质更好。 |
| 去噪扩散概率模型（Denoising Diffusion Probabilistic Model，DDPM） | “那篇论文” | Ho 等，2020；线性 β、1000 步、U-Net。 |
| DDIM | “确定性采样器” | 非马尔可夫采样器，20 至 50 步，训练目标相同。 |
| 无分类器引导（Classifier-Free Guidance） | “CFG” | 混合条件和无条件噪声预测，强化条件控制。 |

## 生产说明:扩散推理的核心是步数(Nota de produção: a inferência de difusão é um problema de contagem de etapas)

O DDPM 论文运行 T=1000 个反向步骤―― produção não faz ninguém assim― 实际推理都从三类策略中选择,每个类都可应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**DDIM(20 至 50 步) 、DPM-Solver++(10 至 20) 、UniPC(8 至 16) $\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**訓練学生用更少步数匹配教师:渐进蒸(Progressiva Distillation;2 → 1)、一致性模型(Consistência Modelos;任意步数 → 1 至 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 至 10 倍延迟,但需要重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、TensorRT-LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `xformers`/SDPA 注意力、bf16 权重──每步延迟约降低 2 倍,可与 (1)、(2) 叠加──

O orçamento do serviço de produção de produtos de produção é o mesmo que o da literatura em grandes línguas (LLM).`num_steps × step_cost + VAE_decode`,吞吐量为 `batch_size × (num_steps × step_cost)^-1`△首词元时间(Time to First Token,TTFT) 很小(一步); equivalente a cada output词元时间(Time per Output Token,TPOT) △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                        

## 延伸阅读(Ler mais)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585)O que é que se passa?
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)- Não, não.
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502)DIM, menor número de passos.
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672)O que é que é que é o que é que é?
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233)O que é que é isso?
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)- Não, não.
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364)O que é mais claro?
