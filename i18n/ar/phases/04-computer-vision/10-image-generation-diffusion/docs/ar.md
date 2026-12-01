# 图像生成:扩散模型(توليد الصور  نماذج الانتشار)

> 扩散模型学习去噪音──训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, تفسير الإعلان`q(x_t | x_0)`لماذا على أيّة
- 实现 DDPM 风格训练目标, 回归每步加入的噪音,并实现从纯噪声逐步回归图像的采样器
- بناء U-Net مع الظروف الوقت، صغير بما فيه الكفاية لتدريب على CPU، يمكن أن تتوقع أي وقت من الضوضاء
- شرح التفريق والتطبيق بين نظام التنمية الديمقراطية والإدارة الديمقراطية، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة، والمناسبة.

## مشكلة (المشكلة)

إنتاج GAN مرة واحدة: إدخال الضجيج، إصدار الصور، تحتاج مرة واحدة فقط إلى الانتشار. إنها بسرعة، ولكن صعوبة التدريب.

وبالإضافة إلى تدريب الاستقرار، فإن هيكل التنشر من الأجيال قد جعل من الممكن أيضاً أن تكون هناك العديد من القدرات على إنتاج الصور الحديثة: الظروف النصية، إصلاح الصور، التحرير، التوصل إلى القرارات العالية والطريقة القابلة للسيطرة.

هذا الدراسة تشكيل النموذج الحد الأدنى للانفجار الضوضاء وتوسيع احتمالية النفط: (DDPM): (المركز الأول للضوضاء والتردد للضوضاء والتدريب).

## مفهوم (المفهوم)

### 前向过程 ((عملية المضي قدما)

取图像 `x_0`, اضيف ضجيج ضجيج`x_1`، إضافة واحدة أخرى الحصول على`x_2` مستمرة$T$步، حتى `x_T`لا يمكن التمييز بين الصوت الصوتي الصوتي

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`هو مجموعة من التوازنات الصغيرة، عادة في$T=1000$步内  0.0001 线性 زيادة إلى 0.02  كل خطوة تقلص قليلا من الإشارة،并注入新噪声

### قفزة في شكل مغلق

تدريجياً يُشكّل صوتاً ماركوف) ، لكن من الممكن أن يُجمعها رياضياً:`x_0`采样 `x_t`.

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

هذا المعدل هو السبب في انتشار استخدامها الحقيقي.`t`, مباشرة من`x_0`采样 `x_t`, خطوة لإكمال التدريب , لا حاجة إلى تقليد كامل

### 反向过程 (عملية العكس)

قبل الجهد الثابت، تعلم النظام هو الجهد المقابل.`p(x_{t-1} | x_t)` انتشار النموذج غير مباشرة`x_{t-1}`, و التوقعات$t$步加入的噪音 `epsilon`، من خلال المثابير الرياضية من قبل ذلك`x_{t-1}`.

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

### 训练损失 (خسارة التدريب)

كل خطوة تدريبية:

1. 采样真实图像 `x_0`.
2. من$[1, T]$均采样时间步 `t`.
3. 采样噪音 `epsilon ~ N(0, I)`.
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`.
5. 用网络预测 `epsilon_theta(x_t, t)`.
6. أحدث`|| epsilon - epsilon_theta(x_t, t) ||^2`.

                                                                                                                                                                                                                                                              

### DDPM 采样器 ((المُعينة، DDPM)

生成时, من`x_T ~ N(0, I)`خرجت، تدريجياً

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

المفتاح هو: في الحالات العامة، لا توزيع المواقف المعاكسة لها شكل مغلق معروف، ولكن هناك بعض العدد المعقدة من قوانين بيلز.

### لماذا 1000 خطوة ((لماذا 1000 خطوة))

تكوين الضجيج المباشر يجعل ضجيج كل خطوة متضمنة صغير بما فيه الكفاية، مما يجعل الخطوات المباشرة المباشرة تقترب من ارتفاعها.$T=1000$配线性调度是 DDPM 默认设置──

### الـ DDIM:采样加速 20 倍 ((DDIM: 20x أسرع أخذ العينات)

訓練相同,采样改变──去噪散散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) حددت عملية تحديد ضد الاتجاه، بدون حاجة إلى تدريب ثقيل即可跳过时间步────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

### 时间条件(تعيين الوقت)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音――现代扩散模型通过正弦时间嵌入注入 `t`, فكره مع محول  موقع تشريع نفسها , و إضافة إلى U-Net في كل مستوى من صفات الرسم

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 بدون شروط زمنية، يجب أن تكون الشبكة من الصورة نفسها تخمين مستوى الضوضاء، على الرغم من أنها ممكنة، ولكن كفاءة العينة أقل بكثير‬

```figure
cv-diffusion-image
```

## 动手实现(بنيها)

### 第 1 步: noise调度(خطوة 1: جدول الضوضاء)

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

预计算一次, تدريب مع الاختبار 根据索引提取──

### 第 2 步:前向扩散(خطوة 2: انتشار إلى الأمام، ق_نموذج)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

إظهار مغلق`t`هو مجموعة من التطورات، مع كل صورة في المجموعة.

### 第3 步:带时间条件的微型 U-Net(خطوة 3: U-Net صغير مع تكييف الوقت)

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

双层 U-Net,在瓶处注入时间条件──处理真实图像时增加深度和宽度──

### 第4 步: تدريب دورة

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

هذا هو دورة التدريب الكاملة: لا يوجد إضافة، لا يوجد خسارة خاصة، فقط استخدام مرة واحدة في المعدات

### 第5 步:DDPM 采样器(خطوة 5: عينة، DDPM)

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

### 第 6 步:DDIM 采样器,确定性且快 20 倍(خطوة 6: عينة DDIM, تحديد, ~20x أسرع)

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

调度在 `t_prev = -1`إنه انتهى، لذا آخر خطوة استخدام`a_prev = 1.0`, عودوا إلى الصوت`x0_pred`.`eta=0`بالتأكيد، نفس الضجيج الإدخال دائماً تُنتج نفس الإخراج.`steps=T`)`eta=1`استعادة الـ "دي بي ام"

## 实际应用(استعمل ذلك)

生产工作 استخدام `diffusers`:

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

المكتبة توفر المعدات الحالية ((DDM、DDIM、DPM-Solver、Euler、Heun) 、可配置 U-Net、文生图和图生图流水线,以及低排适配(Low-Rank Adaptation,LoRA)

دراسة, كاترين كراوسون `k-diffusion`提供最忠实的参考实现和最好的采样变体──

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-diffusion-sampler-picker.md`: حسب الجودة الغاية、延迟预算与条件类型选择 دبي ام / دبي ام / دبي ام - سولفر / ايولر
- `outputs/skill-noise-schedule-designer.md`: تُعطى T مع درجة التدمير المستهدف، وتوليد الخطية 余弦 أو sigmoid beta 调度، فضلاً عن مهارات التشخيص للتغيرات في الوقت الحالي

## 练习(تمارين)

1. **（简单）**可视化前向过程:取一张图像, رسم `t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`, تجربة`x_1000`يبدو مثل صوت عالٍ
2. **（中等）**في مجموعة بيانات مركبة تجريبية 20 دورة، 16 دورة. تقارن DDPM ((1000 خطوة) مع DDIM ((50 خطوة): هل من نفس النباتات الصوتية، هل تنتج صورة مماثلة؟
3. **（困难）**实现余弦噪调度(نيكل 与 دريوال,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ باستخدام التدريب على التنظيم على الخط و السنود الأخرى نفس النموذج، يثبت أن عدد السنود الأخرى أقل من المعدل

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): جعل التوسع ممكن و فيد على هزيمة GAN
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672):余弦调度与 v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): جعل التفكير في الوقت الحقيقي أصبح ممكنة
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择,是当前最佳参考
