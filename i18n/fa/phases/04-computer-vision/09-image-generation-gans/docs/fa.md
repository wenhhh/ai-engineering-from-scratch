# 图像生成:生成对抗网络(تصاویر نسل  GANs)

> GAN دو شبکه عصبی است که بر اساس قوانین ثابت، یک نقشه، یک قضاوت، دو نفر به طور مشترک پیشرفت می کنند تا اینکه تصویر بتواند قضاوت کننده را فریب دهد.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- توضیح بین تولید کننده و تشخیص دهنده و چرا تعادل در برابر$p_{\text{model}} = p_{\text{data}}$
- استفاده از نه تا 60 行 PyTorch 实现 DCGAN، تولید ساختار连贯 32x32 合成图像
- استفاده از سه نوع تکنیک استاندارد برای ثبات GAN  آموزش: غیر و از دست دادن٬ نسبیت و دو اندازه گیری زمان
- 阅读训练曲线,区分正常收、模式崩、振荡与判判器完全获胜

## 问题(مشکل)

شبکه های آموزشی تصویری را به عنوان برچسب نقشه برداری می کنند، تولید می کنند، برعکس: نمونه به نظر می رسد از تصویر جدید توزیع شده یکسان است.

标准损失函数، به عنوان مثال MSE 和交叉، نمی تواند اندازه گیری کند که آیا این نمونه از توزیع واقعی است.                                                                                                                                                                                                                                                

生成对抗网络(Generative Adversarial Networks,GANs;Goodfellow و غیره،2014) این چارچوب را تاسیس کرد. تا سال 2018،StyleGAN 已能生成与照片难以区分的1024×1024 人脸. بعد از آن، مدل گسترش در کیفیت و قابل کنترل پیشرو است، اما اجازه گسترش را به تکنیک های مختلف قابل استفاده، مانند انتخاب یکپارچه سازی، فضای بالقوه و از دست دادن ویژگی، اولین مورد در GAN درک می شود.

## مفهوم

### 两个网络(دو شبکه)

```mermaid
flowchart LR
    Z["z ~ N(0, I)<br/>噪声"] --> G["生成器<br/>转置卷积"]
    G --> FAKE["生成图像"]
    REAL["真实图像"] --> D["判别器<br/>卷积分类器"]
    FAKE --> D
    D --> OUT["P(real)"]

    style G fill:#dbeafe,stroke:#2563eb
    style D fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

**生成器（Generator）**G 接收噪声向量 `z`و تصویر ها را خارج کرد**判别器（Discriminator）**D  دریافت تصویر، صادر کردن مقدار واحد، نشان دادن تصویر برای احتمال واقعی

### 博(بازی)

G 希望 D 判断错, D 希望自己正确――形式化表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

از راست به چپ:D حداکثر سازی به تصویر واقعی`log D(real)`) و عکس های ساختگی`log (1 - D(fake))`) از قضاوت دقیق. G حداقل سازی D از تصویر های غلط، امید`D(G(z))`越高越好。

رفيق خوب ثابت کنين که اين مشکل بزرگ يه تعادل کامل داره`p_G = p_data`,D در تمام موقعیت ها خروجی 0.5 تولید توزیع با توزیع واقعی Jensen-Shannon 散度 برای صفر است.

### غیر和损失 (غیر پرکننده)

شکل بالا در ارقام نمایی نامطمئن است.`D(G(z))`تا نزدیک به صفر، پس`log(1 - D(G(z)))`برای G درجه ای از بین می رود.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

حالا، حالا`D(G(z))`接近零时,G 的损失很大,梯度仍然有信息──现代GAN 都使用这种变体训练──

### قوانین معماری DCGAN

Radford、Metz、Chintala(2015)将多年失败实验归纳为五条稳定 GAN 训练的规则:

1. دو شبکه با استفاده از حجم حجم جایگزین است.
2. تولید کننده ها و دستگاه های تشخیصی از دسته بندی استفاده می کنند، اما G 输出层 و D 输入层 را از بین می برند.
3. بیشتر در ساختار عمیق انتقال تمام لایه های متصل شده است.
4. G除输出层外全部使用 ReLU;输出层用 tanh,使输出位于 [-1, 1]。
5. D 所有层使用 LeakyReLU(negative_slope=0.2)

现代 مبتنی بر卷积 GAN, مانند StyleGAN、BigGAN、GigaGAN, هنوز هم با این قوانین برای شروع، به طور جداگانه جایگزین اجزای.

### 失败模式 و ویژگی های آن (مودهای شکست و امضای آن ها)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**: G 找到一张能骗过 D 的图像,后只生成它──修复:加入小批次判别、谱归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归
- **判别器获胜（Discriminator wins）**:D 过快变得太强,G 的梯度消失──修复:缩小D、降低D 学习率,或对真标签使用标签平滑──
- **振荡（Oscillation）**دو دوره ی شبکه ای به پیروزی رسیده، اما همیشه نزدیک به تعادل نیست.

### 评估(مقدره)

هدف واقعی نداره، چطور میدونیم که این کار درست است یا نه؟

- **样本检查（Sample inspection）**هر دور به پایان می رسد و 64 نمونه را به طور مستقیم می بینید.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**: واقعی و تولید نمونه集Inception-v3 ویژگی های فاصله بین توزیع،越低越好،是社区标准──
- **Inception 分数（Inception Score）**:更旧、更脆弱, اولویت استفاده از FID¬
- **生成模型精确率/召回率（Precision/Recall for generative models）**:分别衡量质量与覆盖范围,比看FID 信息更多──

در آزمایشات کوچک، نمونه های بررسی کافی هستند.

```figure
cv-gan-image
```

## 动手实现(بنیادش کنید)

### 第 1 步:生成器( مرحله 1: ژنراتور)

                                                                                                                                                                                                                                                              

```python
import torch
import torch.nn as nn

class Generator(nn.Module):
    def __init__(self, z_dim=64, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.ConvTranspose2d(z_dim, feat * 4, kernel_size=4, stride=1, padding=0, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 4, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 2, feat, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat, img_channels, kernel_size=4, stride=2, padding=1, bias=False),
            nn.Tanh(),
        )

    def forward(self, z):
        return self.net(z.view(z.size(0), -1, 1, 1))
```

چهار تغييرات، استفاده ي خود`kernel_size=4, stride=2, padding=1`, make space size恰好翻倍――tanh 将输出激活限制在 [-1, 1]――

### 第2 步:判别器( مرحله 2: تبعیضگر)

عکس دستگاه تولید:LeakyReLU 带步幅卷积,最后输出标量逻辑值

```python
class Discriminator(nn.Module):
    def __init__(self, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(img_channels, feat, kernel_size=4, stride=2, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 2, feat * 4, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 4, 1, kernel_size=4, stride=1, padding=0),
        )

    def forward(self, x):
        return self.net(x).view(-1)
```

آخرین کتاب`4x4`ویژگی های کوتاه`1x1`◊ هر张图像输出一个标量,仅在计算损失时应用 sigmoid――

### 第3 步: آموزش 步骤( مرحله 3: مرحله آموزش)

هر دسته ای از تعویضات: اول تعویضات D یک بار, دوباره تعویضات G یک بار...

```python
import torch.nn.functional as F

def train_step(G, D, real, z, opt_g, opt_d, device):
    real = real.to(device)
    bs = real.size(0)

    # D step
    opt_d.zero_grad()
    d_real = D(real)
    d_fake = D(G(z).detach())
    loss_d = (F.binary_cross_entropy_with_logits(d_real, torch.ones_like(d_real))
              + F.binary_cross_entropy_with_logits(d_fake, torch.zeros_like(d_fake)))
    loss_d.backward()
    opt_d.step()

    # G step
    opt_g.zero_grad()
    d_fake = D(G(z))
    loss_g = F.binary_cross_entropy_with_logits(d_fake, torch.ones_like(d_fake))
    loss_g.backward()
    opt_g.step()

    return loss_d.item(), loss_g.item()
```

در مرحله دوم`G(z).detach()`至关重要:更新 D 时不希望梯度流入 G ⋅ فراموش کنید این نکته اشتباه کلاسیک جدید است

### 第4 步: کامل تمرین روی ترکیب شکل (پای 4: کامل تمرین روی شکل های مصنوعی)

```python
from torch.utils.data import DataLoader, TensorDataset
import numpy as np

def synthetic_images(num=2000, size=32, seed=0):
    rng = np.random.default_rng(seed)
    imgs = np.zeros((num, 3, size, size), dtype=np.float32) - 1.0
    for i in range(num):
        r = rng.uniform(6, 12)
        cx, cy = rng.uniform(r, size - r, size=2)
        yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
        mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
        color = rng.uniform(-0.5, 1.0, size=3)
        for c in range(3):
            imgs[i, c][mask] = color[c]
    return torch.from_numpy(imgs)

device = "cuda" if torch.cuda.is_available() else "cpu"
data = synthetic_images()
loader = DataLoader(TensorDataset(data), batch_size=64, shuffle=True)

G = Generator(z_dim=64, img_channels=3, feat=32).to(device)
D = Discriminator(img_channels=3, feat=32).to(device)
opt_g = torch.optim.Adam(G.parameters(), lr=2e-4, betas=(0.5, 0.999))
opt_d = torch.optim.Adam(D.parameters(), lr=2e-4, betas=(0.5, 0.999))

for epoch in range(10):
    for (batch,) in loader:
        z = torch.randn(batch.size(0), 64, device=device)
        ld, lg = train_step(G, D, batch, z, opt_g, opt_d, device)
    print(f"epoch {epoch}  D {ld:.3f}  G {lg:.3f}")
```

`Adam(lr=2e-4, betas=(0.5, 0.999))`△ DCGAN 默认设置──低beta1 防止动量项让对抗博中的更新方向保持过久──

### 第5 步:采样( مرحله 5: نمونه گیری)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式―― برای DCGAN مهم است، زیرا در حال حاضر استفاده از آمار عملیات دسته بندی شده است، نه آمار دسته بندی های فعلی――

### 第6 步:谱归一化( مرحله 6: عادی سازی طیف)

قابل تغییر مستقیم در میان BN                                                                                                                                                                                                                                                            

```python
from torch.nn.utils import spectral_norm

def build_sn_discriminator(img_channels=3, feat=64):
    return nn.Sequential(
        spectral_norm(nn.Conv2d(img_channels, feat, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat, feat * 2, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 2, feat * 4, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 4, 1, 4, 1, 0)),
    )
```

استفاده کن`build_sn_discriminator()`替换 `Discriminator`بعد، دیگر نیازی به ترسیم نیست.

## 实际应用(استفاده کنید)

的生成任务应使用预训权重,或改用扩散模型──两个标准库:

- `torch_fidelity`برای تولید کننده محاسبه FID / IS، نیازی به نوشتن خود ارزیابی کد.
- `pytorch-gan-zoo`(旧版) با`StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

در سال 2026، GAN  هنوز هم تولید تصاویر در زمان واقعی است.

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-gan-training-triage.md`: خواندن آموزش و تمرین: شرح، انتخاب مدل سقوط 、D 胜胜振荡 و غیره مدل شکست، و ارائه توصیه های یک واحد اصلاح
- `outputs/skill-dcgan-scaffold.md`: بر اساس`z_dim`、 هدف`image_size`و`num_channels`编写 DCGAN 项目骨架,包含训练循环和样本保存器的技能──

## تمرینات

1. **（简单）**در مجموعه داده های گرد گرد مصنوعی که در DCGAN ذکر شده است، در پایان هر دور ذخیره شده است شامل 16 نمونه از شبکه است. از کدام دور شروع می شود، شکل گرد تولید شده به وضوح دارای یک گرد گرد است؟
2. **（中等）**به جای دسته بندی دسته بندی برای دسته بندی، دو نسخه را مقایسه کنید. کدام یک سریع تر دریافت می کند؟ کدام یک در زیر سه گونه متفاوت تر است؟
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 生成器（Generator，G） | “绘图网络” | 将噪声映射为图像，训练目标是骗过判别器 |
| 判别器（Discriminator，D） | “评判者” | 二分类器，训练目标是区分真实与生成图像 |
| 极小极大（Minimax） | “博弈” | 对对抗损失关于 G 取最小、关于 D 取最大，均衡为 $p_G = p_{\text{data}}$ |
| 非饱和损失（Non-saturating loss） | “数值合理的版本” | G 损失为 $-\log(D(G(z)))$，而非 $\log(1 - D(G(z)))$，避免训练早期梯度消失 |
| 模式崩溃（Mode collapse） | “生成器只造一种东西” | G 仅产生数据分布的一小部分，使用谱归一化、小批次判别或更大批次修复 |
| 双时间尺度更新规则（TTUR） | “两种学习率” | D 学得比 G 快，通常为 2–4 倍，从而稳定训练 |
| 谱归一化（Spectral norm） | “1-Lipschitz 层” | 为每层 Lipschitz 常数设上界的权重归一化，防止 D 变得任意陡峭 |
| 弗雷歇 Inception 距离（FID） | “Fréchet Inception 距离” | 真实与生成样本集的 Inception-v3 特征分布距离，是标准评估指标 |

## 延伸阅读( ادامه مطلب)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661): مقاله های افتتاحیه در این زمینه
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): اجازه دهید GAN را آموزش دهید
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): مفید ترین تکنیک های تمرین یک قطعه
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423)بهترین سطح GAN، مانند چند سال گذشته
