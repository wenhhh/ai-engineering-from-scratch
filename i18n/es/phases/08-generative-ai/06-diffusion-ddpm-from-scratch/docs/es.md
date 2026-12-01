# 扩散模型: desde零实现 DDPM(Modelos de difusión  DDPM desde cero)

> Ho, Jain, Abel, ha dado un esquema difícil de abandonar en todo el campo: con 1000 pequeños pasos para aumentar el ruido y destruir datos, entrenar un ruido de predicción de la red neuronal, volver a realizar un proceso de inversión en el tiempo de la teoría.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(El problema)

Necesitas$p_{\text{data}}(x)$La formación de los estudiantes de la universidad de la Universidad de San Francisco en la Universidad de San Francisco en San Francisco, California, se desarrolla en el campo de la educación y la educación.$\log p(x)$de la siguiente línea de la línea de producción.

Sohl-Dickstein etc. (2015) dio la respuesta teórica: definir gradualmente añadir al ruido de la cadena de Markov)$q(x_t \mid x_{t-1})$, reentrenamiento contra la cadena$p_\theta(x_{t-1} \mid x_t)$去噪──Ho、Jain、Abbeel(2020)说明损失可简化为一行:预测噪声,并理了数学推导──2020年它还只是新奇方法;2021年产生最先进样本;2022年成为稳定扩散;2026年则已成为底层基础──

## 概念(El concepto)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**¿ Qué ?$T$个小步添加高的噪音. Su expresión cerrada, es decir, la razón matemáticamente manejable, en los pasos acumulados sigue siendo de alta distribución:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

Entre ellos,$\beta_t$调度有                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$¿Qué quieres?$\beta_t$En el$T=1000$Paso medio desde 1e-4 线性升至0.02,$x_T$Es casi como si ...$\mathcal{N}(0, I)$¿Qué es eso?

**反向过程（Reverse Process）$p_\theta$。**Aprender a hacer más ruido en la red neuronal$\epsilon_\theta(x_t, t)$                                                                                                                                                                                                                                                              $x_t$, según el ruido:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

Entre ellos $\sigma_t$Por lo tanto ,$\sqrt{\beta_t}$O aprender de la diferencia. La expresión aunque difícil de ver, es sólo un número: según la experiencia posterior.$q(x_{t-1} \mid x_t, x_0)$¿ Qué es eso ?$x_{t-1}$, re-$x_0$∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙    ∙                                                                                                                                                                                                                                                                                                                                                                                                                 

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

Desde el medio de datos$x_0$, con su elección$t$, así .$\epsilon \sim \mathcal{N}(0, I)$, con un discurso cerrado , una vez calculado con ruido .$x_t$, luego regreso al ruido, una pérdida, no hay poca cantidad, no hay conocimiento, no hay habilidades para la parámetros.

**采样（Sampling）。**Desde$x_T \sim \mathcal{N}(0, I)$开始,按 $t = T$Hasta 1 代反向步, es decir, completar.

## ¿Por qué funciona?

Tres cosas directas:

1. **去噪容易，生成困难。**En el$t=T$Cuando los datos son ruidos, la red debe resolver un simple problema; en$t=0$时网络只需清理少量像素──中中 $t$El problema es difícil, pero todos los niveles de ruido de gran escala pasan por el mismo peso.

2. **变相的分数匹配（Score Matching）。**Vincent ((2011) prueba, predicción ruido igual al precio de estimación $\nabla_x \log q(x_t \mid x_0)$,即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) con él a lo largo de la escala de densidad, forma hacia la región de alta probabilidad de tener un buen camino.

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 Cada paso del tiempo tiene KL 项. Después de adoptar DDPM 参数化, estos项 se simplifican para llevar un determinado系数 de ruido predicción MSE; Ho de quitar系数, denominado 简单损失,质量反而*提高*。

```figure
diffusion-denoise
```

## 动手实现(Construirlo)

`code/main.py`                                                                                                                                                                                                                                                              $(x_t, t)$Y output predicción de ruido de microtipo de capas múltiples de percepción de máquina (MLP) ⋅ entrenamiento de la adopción de una línea de pérdida, de la adopción 代反向链

### Paso 1: el calendario de adelanto (forma cerrada))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### Paso 2: Una vez que se toma el ejemplo`x_t`(Pase 2: muestra x_t en una toma)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第 3 步:一次训练步骤(Pase 3: un paso de entrenamiento)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### Se trata de un proceso de análisis de datos y de análisis de datos.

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

Para 40 pasos de tiempo, 24 unidades de MLP, aproximadamente 200 sesiones de entrenamiento se pueden realizar en dos formas de distribución mixta.

## 时间条件(Condicionamiento del tiempo)

网络需要知道正在对什么时间步走噪音.

- **正弦嵌入（Sinusoidal Embedding）。**类似变压器 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊ 经 MLP 后广播进网络──
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**Cada bloque se incorporará a la proyección para el proceso de reducción / desviación (FiLM)

玩具代码使用正弦嵌入再拼接──生产 U-Net 使用 FiLM──

## 常见陷(Pitras)

- **调度影响很大。**线性   línea $\beta$Es el valor de la DDPM 默认, pero el tiempo de cambio de la NICOL y Dhariwal (2021) en el mismo cálculo FID mejor mejor.
- **时间步嵌入容易出问题。**Se iniciará$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入──
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**En la zona de trabajo (t 很小或很大)$\epsilon$Su nombre es el de la familia de los "Profesores".$v = \alpha \cdot \epsilon - \sigma \cdot x$) más estable;SDXL、SD3、Flux todos lo usan.
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$, y luego por$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$△见第 08 课──
- **1000 步太多。**Produce un modelo de difusión implícita (DDIM;20 a 50 pasos)  Solucionador de DPM (DPM)  10 a 20 pasos) o蒸 (1 a 4 pasos)  12 课──

## 实际应用(Use It)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching,第 13 课) es el competidor de 2024 a 2026 años, normalmente se piensa más rápido bajo el mismo calidad.

## 交付成果(Envío)

保存 `outputs/skill-diffusion-trainer.md` habilidades de recepción de datos y presupuesto de cálculo,  output:调度 (线性/余弦/sigmoid) 预测目标 (ε/v/x) 步数、引导尺度、采样器类别和评估方案──

## 练习(Ejercicios)

1. **简单。**¿ Qué ?`code/main.py`¿Cómo se reduce la producción de la estructura de la estructura? ¿Cuánto tiempo se reduce la producción de la estructura de la estructura?
2. **中等。**Desde ε 预测改成 v 预测, redireccionar hacia el regreso, comparar la calidad final.
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$Para ello, el entrenamiento tiene un 10% de probabilidad de abandonar las etiquetas,$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$◊ la medida $w = 0, 1, 3, 7$时条件模式命中率──

## 关键术语(Términos clave)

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

## 生产说明:扩散推理的核心是步数(Nota de producción: la inferencia de difusión es un problema de recuento de pasos)

DDPM 论文运行 T=1000 个反向步骤――生产没有人这样做―― 实际推理都从三类策略中选择,每类都可应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**DDIM(20 hasta 50 步) 、DPM-Solver++(10 hasta 20) 、UniPC(8 hasta 16)  Directamente sustituye el ciclo de inversión, ̇$\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**訓練学生用更少步数匹配教师:渐进蒸(Progresivos destilados;2 → 1)、一致性模型(Modelos de coherencia;任意步数 → 1 至 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 至 10 倍延迟,但需要重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、TensorRT-LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `xformers`/SDPA 注意力、bf16 权重──每步延迟约降低 2 倍,可与 (1)、(2) 叠加──

La discusión de la producción de servicios de distribución de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios`num_steps × step_cost + VAE_decode`, por lo que`batch_size × (num_steps × step_cost)^-1`△首词元时间(Time to First Token,TTFT) 很小(一步); equivalente a cada输出词元时间(Time per Output Token,TPOT) △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                  

## 延伸阅读(Lea más)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585)El tema es:
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)¿Qué es eso?
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502)¡DIM, menos pasos!
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672):余弦调度、可学习方差──
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233)Por ejemplo, el número de personas que se encuentran en el centro de la ciudad es de 1.
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)¿Qué es eso?
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364)Unidad de los símbolos, el esquema más claro.
