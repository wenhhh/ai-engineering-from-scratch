# خود编码器与变分自编码器(خودکودران و خودکودران مختلف،VAE)

> معمولا خودکوده کننده اول فشرده و دوباره ساخته می شود. یادش می آید، اما تولید نمی شود.$z = \mu + \sigma \cdot \epsilon$این تکنیک سنجش سنگینی، اجازه می دهد تا در سال 2026 تمام فضای بالقوه استفاده شده و مدل های تصویر متناسب با جریان در ورودی با VAE باشد.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(مشکل)

برای ساخت 784 像素 MNIST اعداد را به 16 عدد کدگذاری کند، سپس دوباره بسازید. معمولاً خود کدگذاری را با اشتباهات بازسازی می کنید.

شما واقعا می خواهید: (a) فضای کوده را به شکل قابل قبول، صاف و صاف تقسیم کنید، مثلا به طور مختلف به طور متمایز.$\mathcal{N}(0, I)$؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛ ؛

کنگما در سال 2013 پیشنهاد کرد که VAE را با روش زیر حل کند: آموزش کدگر$q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$، با استفاده از KL 散度 ((Kullback  لیبر انحراف،KL) مجازات خواهد شد که به سمت پیش رو پخش $\mathcal{N}(0, I)$، دوباره از$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器,采样 $z \sim \mathcal{N}(0, I)$نه解码──KL 惩罚迫使编码空间具有结构──

در سال 2026 VAE  بسیار کمی از آنها آزاد تحویل داده شده است، زیرا کیفیت تصویر خالص بیش از حد گسترش یافته است، اما هنوز هم در تمام مدل های گسترش فضای بالقوه است.

## مفهوم

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$،$\hat{x} = \text{decoder}(z)$، خسارت = $\lVert x - \hat{x} \rVert^2$◊编码空间 بدون ساختار

**VAE 编码器。**输出 دو向量:$\mu(x)$با$\log \sigma^2(x)$ آنها تعریف شده اند$q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$

**重参数化技巧（Reparameterization Trick）。**از$q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$، از جمله$\epsilon \sim \mathcal{N}(0, I)$حالا$z$آره$(\mu, \sigma)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `μ`و$\sigma$

**损失。**证据下界(دليل های پایین تر،ELBO) شامل دو مورد است:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

重建项将 $\hat{x}$推向 $x$، کل سرپرست$q(z \mid x)$推向先验──两者相互制约──$\beta$小($<1$) زمان نماد واضح تر است، اما فضای کد آنقدر بلند نیست؛$\beta$大($>1$) زمان编码空间更规整,但样本更模糊──β-VAE(Higgins,2017)

**采样（Sampling）。**推理时抽取 $z \sim \mathcal{N}(0, I)$, ارسال در دستگاه پیش به گسترش ٬٬ فقط یک بار پیش به گسترش ٬ بدون نیاز به مانند گسترش ٬

```figure
vae-latent-grid
```

## 动手实现(بنیادش کنید)

`code/main.py`بدون استفاده از numpy یا مشعل، یک VAE کوچک را تحقق بخشید. واردات از 8维双分量高斯混合分布 استخراج شده از 8维合成数据 است.编码器 و解码器 تنها یک لایه خفیه متعدد سطح حس می کنند.

### 第 1 步:编码器前向传播( مرحله 1: کدگر جلو)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

استفاده کنید$\log \sigma^2$و نه$\sigma$, برای استفاده از نرم افزاری در راه حل های زیر$\sigma \approx 0$时梯度消失)

### 第2 步:重参数化与解码( مرحله 2: دوباره اندازه گیری و رمزگذاری)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界( مرحله 3: ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

دو توزیع هم به طور بالا توزیع شده است، بنابراین KL دارای یک راه حل دقیق بسته شده است.

### 第4 步:生成( مرحله 4: تولید)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

اینجوری میشه مدل تولید کرد

## 常见陷(مصیبات)

- **后验崩溃（Posterior Collapse）。**KL خیلی زورمندانه ترغیب می کنه$q(z \mid x) \to \mathcal{N}(0, I)$، منجر شد$z$دوباره حملش نکن$x$                                                                                                                                                                                                                                                              $\beta=0$渐渐升至 1)、自由比特(Free Bits) ، یا对非活维度跳过 KL──
- **样本模糊。**高斯解码器 به معنای MSE 重建 است، این در L2 پایین بیلیتز بهترین解解是平均值، در حالی که یک گروه از اعداد منطقی متوسط یک عدد模糊 است.
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$شروع به افزایش
- **潜变量维度太小。**MNIST قابل استفاده 16 维,ImageNet 2562 قابل استفاده 256 维,ImageNet 10242 قابل استفاده 2048 维.

## 实际应用(استفاده کنید)

سال 2026 VAE 技术:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

مدل گسترش فضای خوری در میان کدگر و کدگر و کدگر و VAE٬VAE  مسئول فشرده سازی و گسترش مسئول کار سنگین٬视频٬VAE + 视频扩散 DiT) و音频٬Encodec + MusicGen Transformer) نیز از همان مدل پیروی می کند٬

## 交付成果(باده اش)

保存 `outputs/skill-vae-trainer.md`

技能输入:数据集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ)、β 调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$با$\mathcal{N}(0, I))$)

## تمرینات

1. **简单。**.`code/main.py`در وسط$\beta$改为 `0.01``0.1``1.0``5.0`✿ ثبت نهایی بازسازی MSE و KL✿ برای اطلاعات ترکیب شما، کدام ✿$\beta$بهترین ها؟
2. **中等。**به عنوان مثال، در نسخه دوقیمت داده های ترکیب شده، مقایسه با کیفیت نمونه.
3. **困难。**.`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻找替换连续 $z$◊ مقایسه بازسازی MSE، گزارش استفاده شده

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 自编码器（Autoencoder） | 编码与解码网络 | $x \to z \to \hat{x}$，学习 MSE。不是生成式模型。 |
| 变分自编码器（VAE） | 带采样器的自编码器 | 编码器输出分布，KL 惩罚塑造编码空间。 |
| 证据下界（ELBO） | 证据下界 | $\log p(x) \ge \text{recon} - \mathrm{KL}[q(z \mid x) \Vert p(z)]$；当 $q = p(z \mid x)$ 时下界紧致。 |
| 重参数化（Reparameterization） | $z = \mu + \sigma \cdot \epsilon$ | 将随机节点改写为确定性函数加纯噪声，使反向传播可穿过采样。 |
| 先验（Prior） | $p(z)$ | 潜变量的目标分布，通常为 $\mathcal{N}(0, I)$。 |
| 后验崩溃（Posterior Collapse） | “KL 项占了上风” | 编码器忽略 $x$，输出先验；解码器只能凭空构造。 |
| β-VAE | 可调 KL 权重 | $\text{loss} = \text{recon} + \beta \cdot \mathrm{KL}$。$\beta$ 越大，越解耦，但越模糊。 |
| VQ-VAE | 离散潜变量 | 用最近的码本向量替换连续 $z$，从而支持 Transformer 建模。 |

## 生产说明:VAE 是扩散服务器最繁忙的路径(نوتی تولید: VAE گرمترین مسیر در یک سرور انتشار است)

در جریان آب ثابت / فلوکس / SD3 ، هر بار درخواست را به VAE调用 کنید دو بار: کدگذاری یک بار (تصویر) ، کدگذاری یک بار (در 10242 پایین) ، کدگذاری معمولاً بیشترین حداکثر فعال سازی در جریان آب است ، زیرا آن را می کند`128×128×16`潜变量上采样回 `1024×1024×3` دارای دو تاثیر واقعی است:

- **切片或分块解码。** `diffusers` ارائه `pipe.vae.enable_slicing()`با`pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$و نه$O(H \cdot W)$內存──消费级 GPU 处理 10242 及更高分辨率时必不可──
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转换为 fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`,务必优先 انتخاب fp16-fix 版本 یا استفاده از bf16。

## 延伸阅读( ادامه مطلب)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): پیشرفته ترین تصاویر VAE
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752): انتشار پایدار; به عنوان کدیگاتور VAE
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
