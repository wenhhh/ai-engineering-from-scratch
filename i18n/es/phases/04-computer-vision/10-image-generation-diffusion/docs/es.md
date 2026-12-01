# 图像生成:扩散模型(Generación de imágenes  Modelos de difusión)

> 扩散模型学习去噪音──训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, explicación de la expresión`q(x_t | x_0)`¿Por qué no se ha creado
- 实现 DDPM 风格训练目标, regresar a cada paso del ruido que se ha incorporado, y lograr regresar gradualmente de ruido puro a la imagen de la muestreo
- Construir un U-Net con condiciones de tiempo, lo suficientemente pequeño para entrenar en la CPU, puede predecir el ruido de cualquier paso de tiempo
-  Explicar la diferencia y la aplicación de la MDP y la MDD en el contexto de la situación, en el capítulo 23 se introducirá en profundidad la compatibilidad con la situación general

## 问题(El problema)

GAN una vez generación: entrada de ruido, salida de imagen, sólo se necesita una vez hacia adelante para la difusión. Es rápido, pero difícil de entrenar.

Además de entrenar la estabilidad, la estructura generacional de la difusión también hace posible la generación de imágenes modernas con diversas capacidades: condiciones de texto, reparación de imágenes, edición, superresolución y estilo controlable.

Este curso construye el modelo de probabilidad de propagación de ruido mínimo (DDPM): previo a aumento de ruido, reverso a ruido y ciclo de entrenamiento.

## 概念(El concepto)

### 前向过程 (El proceso hacia adelante)

取图像                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `x_0`, añadir un poco de ruido alto`x_1`, ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡`x_2`❖ Continuar $T$步, hasta `x_T`Casi imposible de distinguir con el ruido puro y alto.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`Es un grupo de pequeñas diferencias de la regla, normalmente en$T=1000$步内 de 0.0001 线性 aumentó a 0.02 . Cada paso se acortó un poco más, y se inyectó un nuevo ruido.

### 闭式跳转 (El salto de forma cerrada)

 gradualmente aumenta el ruido de la cadena de Markov, pero matemáticamente puede combinarse: sólo se necesita un paso para poder directamente desde `x_0`采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `x_t`¿Qué es eso?

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

Este método es la razón por la que se puede usar de forma práctica.`t`, directamente desde`x_0`采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `x_t`, paso a paso para completar el entrenamiento, sin necesidad de imitar toda la cadena de la marca.

### El proceso inverso)

El proceso de aprendizaje se encuentra en el proceso de aprendizaje.`p(x_{t-1} | x_t)`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊`x_{t-1}`, y el pre测$t$步加入的噪音  步加入的噪音 `epsilon`, a través de la fórmula matemática por el que se sugiere`x_{t-1}`¿Qué es eso?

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

### 训练损失 (la pérdida de entrenamiento)

Cada paso de entrenamiento:

1. 采样真实图像   ejemplos de imágenes`x_0`¿Qué es eso?
2. Desde$[1, T]$均采样时间步                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `t`¿Qué es eso?
3. 采样噪音                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `epsilon ~ N(0, I)`¿Qué es eso?
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`¿Qué es eso?
5. Used la red de predicción `epsilon_theta(x_t, t)`¿Qué es eso?
6. Lo más pequeño .`|| epsilon - epsilon_theta(x_t, t) ||^2`¿Qué es eso?

仅此而已── Neuro网络学会预测任意时间步的噪音,损失是均方误差 (MSE),没有对抗的波、崩或振荡──

### DDPM 采样器 (El muestreo, DDPM)

¿Cómo es que se hace?`x_T ~ N(0, I)`Fuera, paso a paso hacia adelante.

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

La clave es que en la distribución general de condiciones invertidas no existe una forma cerrada conocida, pero para este proceso de elevación de la velocidad específica hay un número complejo de la ley de Beyes.

### ¿Por qué 1000 pasos?

La regulación del ruido hacia el frente hace que el ruido que se incorpora a cada paso sea lo suficientemente pequeño, para que el paso hacia el frente sea demasiado alto.$T=1000$La distribución de la red es una configuración por defecto de DDPM.

### DDIM:采样加速 20 倍 (DDIM: muestreo 20 veces más rápido)

训练相同,采样改变──去噪散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) define la determinación en el proceso de reversación, sin necesidad de entrenamiento en el tiempo.

### 时间条件(Condicionamiento del tiempo)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音――Modern expansion model 通过正弦时间嵌入 `t`, idea con el Transformer  ubicación de código igual, añadirlo a U-Net en cada nivel de las características de la gráfica.

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 sin condiciones de tiempo, la red debe suponer el nivel de ruido de la imagen en sí misma, aunque se puede hacer, pero la eficiencia de muestreo es mucho menor.

```figure
cv-diffusion-image
```

## 动手实现(Construirlo)

### 第 1 步: ruido调度(Pase 1: horario de ruido)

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

预计算一次, entrenamiento y muestreo en función de la indicación 提取──

### Sección 2: Prevención de la difusión, muestra)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

Una línea cerrada de expresión.`t`Es un lote de tiempo, con cada uno de los cuadros en el lote.

### Paso 3: Una pequeña red U-Net con condiciones de tiempo)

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

双层U-Net, en botellas 处注入时间条件―― procesar imágenes reales aumentando profundidad y ancho―

### Paso 4: ciclo de entrenamiento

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

Es el ciclo de entrenamiento completo: sin GAN 博, sin pérdidas especiales, sólo se utiliza una vez MSE.

### Se trata de un proceso de evaluación de la calidad de los productos y de la calidad de los productos.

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

1000 veces para la difusión generar un lote de muestras.

### Sección 6: DIM 采样器,确定性且约快 20 倍(Pase 6: Muestreador de DIM, determinista, ~20 veces más rápido)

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

调度在 `t_prev = -1`处结束, por lo tanto último paso usar `a_prev = 1.0`, regresar al sujeto de trabajo`x0_pred`¿Qué es eso?`eta=0`完全确定, el mismo ruido input siempre produce el mismo output──当调度访问每时间步(`steps=T`) tiempo,`eta=1`Recuperar el DDPM。

## 实际应用(Use It)

Productos y servicios`diffusers`¿Qué es esto ?

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

La biblioteca ofrece un redirector de datos (DDPM, DDIM, DPM-Solver, Euler, Heun) que puede ser configurado en la red U-Net, así como un redirector de datos (Low-Rank Adaptation, LoRA) para la red de datos (U-Net, W-T) y la red de datos (W-T).

En el estudio, Katherine Crowson de `k-diffusion` proporcionar la referencia más fiel a la realización y el mejor tipo de variación.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-diffusion-sampler-picker.md`Según el objetivo de calidad, el presupuesto y las condiciones de la elección de DDPM / DDIM / DPM-Solver / Euler
- `outputs/skill-noise-schedule-designer.md`: T y la magnitud de la destrucción del objetivo, la generación de la linea­­­­­ración, de los yú­ridos o de la sigmoide beta ­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

## 练习(Ejercicios)

1. **（简单）**可视化前向过程:取一张图像, dibujo `t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`, la prueba`x_1000`Parece un ruido puro y alto.
2. **（中等）**En un conjunto de datos de forma sintética, entrenar TinyUNet 20 个轮次,采样 16 个圆形――比较 DDPM (DDPM) 1000 步) con DDIM (DDIM) 50 步): ¿Existe una imagen similar a la de la misma semilla de ruido?
3. **（困难）**实现余弦噪声调度(Nichol 与 Dhariwal,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ Usar el mismo modelo de entrenamiento de la línea y el resto de cuerpos, demostrando que los cuerpos de la línea y el resto de cuerpos obtienen un mejor modelo.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): hacer que la difusión sea posible y FID sobre derrotar GAN
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672): Yústrüdio y v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): hacer posible la toma de decisiones en tiempo real
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364)Un estudio de la variedad de diseños de diseño, es la mejor referencia actual
