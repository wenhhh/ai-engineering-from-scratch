# 图像生成:扩散模型(تصاویر تولید  مدل های انتشار)

> 扩散模型学习去噪音――训练它从带噪图片中删除少量噪音,再反向重复一千次,就得到图像生成器――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- 推导前向增加噪声过程 `x_0 -> x_1 -> ... -> x_T`، توضیح دادن`q(x_t | x_0)`چرا برای هر چیزی که میخواهم
- 实现 هدف آموزش DDPM 风格, بازگشت به هر مرحله اضافه شده از صدا, و تحقق از صدا خالص به صورت صورت صورت گیری
-  ساخت U-Net با شرایط زمان، به اندازه کافی کوچک برای تمرین در CPU، می تواند هر زمان سرعت صدا
- توضیح تفاوت و کاربرد DDPM و DDIM در مورد شرایط، فصل 23 به طور عمیق به جریان تطابق با جریان کامل اشاره خواهد کرد

## 问题(مشکل)

GAN یک بار تولید: وارد کردن صدا، بیرون آوردن تصویر، فقط یک بار پیش به جلو گسترش می یابد. آن سرعت سریع است، اما سخت آموزش می دهد. مدل گسترش: از شروع صدا خالص، کوچک به صدا، تصویر به تدریج ظاهر می شود.

علاوه بر آموزش ثبات، ساختار نسل های گسترش یافته همچنین توانایی های مختلف تولید تصاویر مدرن را ممکن می کند: شرایط متن، اصلاح تصاویر، ویرایش، بالا رزلوشن و سبک قابل کنترل. چرخه نمونه سازی هر مرحله را می تواند به یک مجموعه جدید تزریق کند. این نقطه مداخله توضیح می دهد که چرا انتشار پایدار، تصویر، DALL-E 3، Midjourney و مدل های تصویر قابل کنترل مختلف که شما استفاده خواهید کرد، بر اساس گسترش هستند.

درسی زیر ساخت مدل احتمال انتشار انتشار کمترین خروجی (Defusion Probability Model,DDPM): پیش رو به افزایش خروجی، برعکس خروجی و چرخه تمرین. درسی بعدی خروجی ثابت آن را با تغییر خود کدگر (Variational Autoencoder,VAE) ، درسی کدگر و بدون طبقه هدایت به سیستم تولید.

## مفهوم

### 前向过程 (عملیات پیش رو)

取图像 `x_0`، اضافه کردن مقدار کمی از صدا`x_1`، يه کم ديگه هم بيار`x_2`ادامه داره$T$步، تا`x_T`تقریباً با صداهای خالص بلند نمی توان تشخیص داد.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`یک گروه از تنظیمات کوچک تر از تفاوت های مختلف، معمولا در$T=1000$步内 از 0.0001 线性 افزایش به 0.02  هر مرحله کمی کوتاه تر سیگنال،并注入 نوی نویز

### 闭式跳转 (چاپ بند شکل)

در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر است.`x_0`采样 `x_t`

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

این روش درست دلیل گسترش استفاده واقعی است.`t`، مستقیماً از`x_0`采样 `x_t`، مرحله ای تمام کردن آموزش، بدون نیاز به شبیه سازی تمام

### 反向过程 (عملیات معکوس)

پیش رو به فرآیند ثابت، یادگیری در شبکه های عصبی به فرآیند برعکس است.`p(x_{t-1} | x_t)`◊ گسترش مدل                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `x_{t-1}`و پیش بینی دوم$t$步加入的噪音 `epsilon`، دوباره از طریق فرمول ریاضی توسط آن ارائه شده است`x_{t-1}`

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

### 训练损失 (تدريب از دست رفته)

هر مرحله تمرین:

1. 采样真实图像 `x_0`
2. از$[1, T]$均采样时间步 `t`
3. 采样噪音 `epsilon ~ N(0, I)`
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`
5. استفاده از شبکه پیش بینی`epsilon_theta(x_t, t)`
6. حداقل`|| epsilon - epsilon_theta(x_t, t) ||^2`

仅此而已──神经网络学会预测任意时间步的噪声,损失是平均差距MSE),没有对抗博、崩或振荡──

### DDPM 采样器 ((برنده نمونه، DDPM)

از زمان تولد`x_T ~ N(0, I)`出发,逐步反向前进

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

کلید این است که: در شرایط عمومی توزیع برعکس شرایط شکل بسته ای شناخته شده ندارد، اما برای این فرآیند خاص ارتفاع پیش رو وجود دارد.

### چرا 1000 قدم ((چرا 1000 قدم))

تنظیمات پیش روایی برای ایجاد صدا در هر مرحله به اندازه کافی کم است، که باعث می شود که مراحل برعکس نزدیک به بالا باشد.$T=1000$配线性调度是 DDPM 默认设置──

### DDIM:采样加速 20倍 ((DDIM: نمونه گیری 20 برابر سریعتر)

训练相同,采样改变──去噪散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) تعریف کرد که تعیین کننده به طور متناقض، بدون نیاز به آموزش و سرعت می تواند از زمان به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به سرعت به دست می رسید.

### 时间条件(مدت تنظیم)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音.`t`, فکر و ترانسفارمر  موقعیت کد مشابهی , اضافه کردن آن به U-Net در هر سطح از ویژگی های نقشه

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 بدون شرایط زمانی، شبکه باید از تصویر خود حدس بزنید سطح سر و صدا، اگرچه ممکن است، اما بهره وری نمونه بسیار پایین است.

```figure
cv-diffusion-image
```

## 动手实现(بنیادش کنید)

### 第 1 步: noise调度 (در مرحله اول: برنامه شور)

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

预计算一次, آموزش و نمونه برداری

### 第 2 步:前向扩散( مرحله 2: انتشار جلو، نمونه)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

یک خط بسته به صورت ظاهر`t`در این مرحله، هر یک از تصاویر در این دسته با یک عکس در مقابل دیگری قرار دارد.

### 第3 步:带时间条件的微型 U-Net( مرحله 3: یک U-Net کوچک با شرایط زمانی)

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

双层 U-Net,在瓶处注入时间条件――处理真实图像时增加深度和宽度――

### 第4 步: چرخه آموزش ( مرحله 4: چرخه آموزش)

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

اینم چرخه کامل آموزش: هیچ گان و ضرر خاص نیست فقط یک بار استفاده از MSE

### 第5 步:DDPM 采样器( مرحله 5: نمونه برداری، DDPM)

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

### 第 6 步:DDIM 采样器,确定性且约快 20 倍( مرحله 6: نمونه گیری DDIM, تعیین کننده, ~ 20 برابر سریعتر)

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

调度在 `t_prev = -1`处结束, بنابراین آخرین مرحله استفاده `a_prev = 1.0`, برگردد بدون باقی مانده صدا`x0_pred``eta=0`کاملاً مطمئن، همان صدا واردات همیشه تولید همان output¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬`steps=T`)`eta=1`恢复 DDPM。

## 实际应用(استفاده کنید)

生产工作使用 `diffusers`:

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

این کتابخانه ارائه می دهد تنظیم کننده های موجود (((DDPM、DDIM、DPM-Solver、Euler、Heun) 、 قابل تنظیم U-Net、文生图和图生图流水线,以及低排适配(Low-Rank Adaptation,LoRA) ابزار کمک کوچکی调

در مطالعه، کاترين کراوسن`k-diffusion` ارائه معتبر ترین مرجع برای تحقق و بهترین نمونه­ های مختلف

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-diffusion-sampler-picker.md`در این زمینه، در این زمینه، در نظر گرفته می شود که:
- `outputs/skill-noise-schedule-designer.md`: تعیین T با میزان تخریب هدف، تولید خطی 弦 یا تنظیم بتا سیگمائید، و همچنین مهارت تشخیصی از طریق تغییر زمان

## تمرینات

1. **（简单）**قابل مشاهده پیش رو: 取一张图像,绘画 `t in [0, 100, 250, 500, 750, 1000]`时的`x_t`,验证`x_1000`به نظر مياد صداي خالص بلند باشه
2. **（中等）**در مجموعه داده های گرد گرد مصنوعی آموزش TinyUNet 20 个轮次,采样 16 个圆形――比较 DDPM ((1000 步) با DDIM ((50 步): از همان دانه های صدا، آیا تصاویر مشابهی ایجاد می شود؟
3. **（困难）**实现余弦噪音调度(نیچول 与 دریاول,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ با استفاده از ∞ و ∞ تنظیمات تمرین مشابه، ثابت کند که ∞ و ∞ در زمان کمتر از حد زیادی بهتر است.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): Make Spread Available و FID 上 شکست GAN
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672):余弦调度与 v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): برای اینکه در واقع تصمیم گیری ممکن شود
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择,是当前最佳参考
