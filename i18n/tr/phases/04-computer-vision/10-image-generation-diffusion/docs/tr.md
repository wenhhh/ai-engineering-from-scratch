# 图像生成:扩散模型(İsmal Nöbet  Yayınlama Modeller)

> 扩散模型学习去噪──训练它从带噪图中删除少量噪音,再反向重复一千次,就得到图像生成器──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, açıklama açıklama`q(x_t | x_0)`Neden istedikleri için yapıldı ?
- DDPM 风格训练目标, her adımla katılan gürültüye geri dönmek, ve saf gürültüden görüntüye adım adım geri dönmek
- Zaman şartıyla U-Net oluşturun. CPU'da çalışmak için yeterince küçük.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

## 问题(Problem)

GAN bir kez üretimi: giriş gürültüsü, çıkış görüntü, sadece bir kez ileri doğru yayılması gerekir. Bu hızla, ama zor eğitimlidir. Yayınlanma modeli Genereasyon: saf gürültüden başlayarak, küçük adımlarla gürültüye, görüntüler yavaşça ortaya çıkar.

Stabillik eğitimi dışında, yayılma çağlar yapısı da modern görüntü üretimi çeşitli yeteneklerini mümkün kıldı: metin koşulları, görüntü düzeltmeleri, düzenleme, aşırı çözünürlük ve kontrol edilebilir biçimler.

Bu ders en az gürültü çıkartma yayılma olasılığı modeli oluşturmak için: Önceki yönde gürültü çıkartma, geri yönde gürültü çıkartma ve eğitim döngüsü.

## 概念(Konsep)

### 前向过程 (İlerleme süreci)

取图像 `x_0`, az miktarda yüksek ses alıyorum .`x_1`Bir kere daha al .`x_2`❖ Sürekli$T$步, until `x_T`- Tam yüksek sesle neredeyse hiç fark edilemiyor.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`Bu, genellikle küçük bir değişikliğin bir grupudur.$T=1000$步内 0.0001 线性 增加到 0.02── her adım küçük bir sinyal kısaltmak, yeni bir gürültü aşılamak

### 闭式跳转 (Kapatılmış atlama)

                                                                                                                                                                                                                                                              `x_0`采样 `x_t`- Evet.

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

Bu yöntemin yaygın olarak kullanılmasının nedeni de bu yöntemdir.`t`Doğrudan .`x_0`采样 `x_t`, bir adım tamamlamak için, tüm bir Markov zinciri simgelemek gerekmez.

### 反向过程 (Başka yönlü süreç)

Ön yönü sabit, sinir ağı öğrenmek ters yönüdür.`p(x_{t-1} | x_t)`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊`x_{t-1}`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t$步加入的噪音  步加入的噪音  步加入的噪音 `epsilon`, yeniden matematik formulesinin tarafından yönlendirilir .`x_{t-1}`- Evet.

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

### 训练损失 (öğrenme kaybı)

Her antrenman aşaması:

1. 采样真实图像 `x_0`- Evet.
2. - Evet .$[1, T]$均采样时间步 `t`- Evet.
3. 采样噪音 `epsilon ~ N(0, I)`- Evet.
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`- Evet.
5. Web tahminleri kullan`epsilon_theta(x_t, t)`- Evet.
6. En küçük şey .`|| epsilon - epsilon_theta(x_t, t) ||^2`- Evet.

仅此而已──神经网络学会预测任意时间步的噪音,损失是均方误差──MSE,没有对抗博、崩或振荡──

### DDPM 采样器 (DDPM)

Hayatım, hayatım`x_T ~ N(0, I)`Çıkış, adım adım ileriye doğru ilerleme.

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

Önemli olan şu ki: Genel durumlarda ters yönlü koşulların dağılımı bilinen bir kapalı biçimde bulunmaz, ancak belirli bir yüksek yönlü süreç için karmaşık bir dizi vardır.

### Neden 1000 adım?

Ön tarafa ses düzenlemesi, her adımın katıldığı gürültüyi yeterince az hale getirir.$T=1000$配线性调度是 DDPM 默认设置──

### DDIM:采样加速 20倍 (DDIM: 20 kat daha hızlı örnekleme)

訓練相同,采样改变──去噪散隐式模型(Denizing Diffusion Implicit Model,DDIM;Song等,2020) kesinlik ve ters yön sürecini tanımladı, zaman aşamasında atlamak için ağırlıklı eğitim gerekmez──DDIM'in 50 adımlı tarzı DDPM'nin 1000 adımlı kalitesine yakındır── üretim sistemleri DDIM veya daha hızlı değişkenleri kullanır, örneğin DPM-Solver、Euler 祖先采样──

### 时间条件(Saat koşullaması)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步走噪音――现代扩散模型通过正弦时间嵌入注入 `t`, düşünce ve Transformer'ın konum kodlaması aynı, U-Net'e eklenir.

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

 zaman koşulları olmadan, ağ, görüntüden ses seviyesini tahmin etmelidir, ancak örnek verimliliği çok daha düşüktür.

```figure
cv-diffusion-image
```

## 动手实现(Build It)

### 第 1 步:噪声调度(Adım 1: Ses programı)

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

预计算一次,训练与采样时按索引提取──

### 第 2 步:前向扩散(Adım 2: Önceki yayılma, örnek)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

Bir açıklama.`t`Bu, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir zaman aşamasında, bir kez daha.

### 第 3 步:带时间条件的微型 U-Net(Adım 3: Küçük bir zaman koşullu U-Net)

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

双层 U-Net, 瓶处注入时间条件―― gerçek görüntü işleme sırasında derinliği ve genişliğini artırmak―

### 第 4 步: eğitim döngüsü (Düşünme döngüsü)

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

İşte tam bir eğitim döngüsü. GAN yok, özel bir kayıp yok, sadece bir kez MSE kullanmak.

### 第 5 步:DDPM 采样器(Adım 5: Örnekçi, DDPM)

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

1000 defa önde yayılmaya yönelik bir örnek üretmek.

### 第 6 步:DDIM 采样器,确定性且约快 20 倍(Adım 6: DDIM örneklemesi, belirleyici, ~20x daha hızlı)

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

调度在 `t_prev = -1`Son adım, son adım.`a_prev = 1.0`, geri dönme , kalmamış gürültü temizliği`x0_pred`- Evet.`eta=0`完全确定, the same noise input always produce the same output──当调度访问每时间步`steps=T`) zaman,`eta=1`DDPM'yi yeniden başlatmak.

## 实际应用(Use It)

生产工作使用 `diffusers`- ...

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

Bu kitle mevcut düzenleyici (DDPM、DDIM、DPM-Solver、Euler、Heun) 、 U-Net、文生图和图生图流水线,以及低排适配 (Low-Rank Adaptation, LoRA)

Araştırma sırasında,Katherine Crowson'ın `k-diffusion`提供最忠实的参考实现和最好的采样变体──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-diffusion-sampler-picker.md`Bu nedenle, bu konuda bir daha fazla bilgi almak için lütfen lütfen lütfen lütfen www.dpm.com adresine başvurun.
- `outputs/skill-noise-schedule-designer.md`: belirlenmiş T ile hedef yıkım derecesi, doğurma 線性、余弦 veya sigmoid beta 调度, ve zamanla değişen ses oranı teşhis grafikleri becerileri

## 练习(Eğitimler)

1. **（简单）**Görüşme ön yönü: Çizim yapın`t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`,验证 `x_1000`- Tam yüksek ses gibi görünüyor.
2. **（中等）**Synthetic Round Database üzerinde eğitim MiniUNet 20 个轮次,采样 16 个圆形――DDPM ((1000 步) vs DDIM ((50 步) karşılaştır: Aynı gürültü tohumundan kaynaklanan benzer bir görüntü oluşur mu?
3. **（困难）**实现余弦噪音调度(Nichol 与 Dhariwal,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`◊ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): yayılmasını mümkün kılmak ve FID'e GAN'ı yenmek için
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672):余弦调度与 v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502)Bu, gerçekte bir karar alma makinesi haline getirir.
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364)Birlikte:统一审视各种扩散设计选择,是当前最佳参考
