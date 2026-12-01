# 图像生成:生成对抗网络(توليد الصور  GANs)

> الجان هو على قواعد ثابتة شبكتين عصبية من اللعبة.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- تفسير المنتج والمتحدد، وكذلك لماذا التوازن على التكافؤ$p_{\text{model}} = p_{\text{data}}$
- تستخدم ما يصل إلى 60 行 PyTorch  تنفيذ DCGAN، إنتاج هيكل连贯 32x32 合成图像
- استخدام ثلاث تقنيات قياسية استقرار GAN  تدريب: عدم و خسرة 谱归化和双时间尺度更新规则
- 阅读训练曲线,区分正常收、模式崩、振荡和判斷器完全获胜

## مشكلة (المشكلة)

تُخطي شبكة التقسيم الصور على أنها علامة، وتُنتج على عكس ذلك: تبدو النموذج من نفس التوزيع الصور الجديدة.

標準損失函数, مثل MSE 和交叉,不能衡量 هل هذا النموذج يأتي من التوزيع الحقيقي──最小化逐像素错误得到是模糊平均图像,而不是逼真样本──突破在学习损失:训练第二网络分辨真假,用它判断推动生成器──

生成对抗网络(Generative Adversarial Networks,GANs;Goodfellow وغيرها،2014) وضعت هذا الإطار. حتى عام 2018، تمكن StyleGAN من إنتاج و الصور من الصعب التمييز بين 1024 × 1024 وجهة شخصية.

## مفهوم (المفهوم)

### شبكة (شبكات)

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

**生成器（Generator）**G 接收噪声向量 `z`لم يخرج الصورة**判别器（Discriminator）**D قبل الصورة، أخرج حجم واحد، تعبر عن الصورة على احتمال حقيقي

### اللعبة)

G 希望 D 判断错, D 希望自己正确──形式化表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

من اليمين إلى اليسار:D تحسين الصورة الحقيقية`log D(real)`) و صور وهمية`log (1 - D(fake))`) من الحكم دقة. G أدنى تحليل D من دقة الصور المزيفة، آمل`D(G(z))`越高越好。

حسناً، هذا المشكلة الصغيرة جداً لديها توازن كامل`p_G = p_data`,D في جميع المواقع الناتج 0.5 ، وتوليد التوزيع والتوزيع الحقيقي من Jensen-Shannon 散度 إلى صفر.

### غير和损失 (خسارة غير مشبعة)

النموذج أعلاه غير مستقرة على القيمة العددية.`D(G(z))`لقد اقتربنا من صفر`log(1 - D(G(z)))`على G من التدريج سوف تختفي.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

الآن، كن`D(G(z))`接近零时,G 的损失很大,梯度仍有信息──现代GAN都使用这个变体训练──

### قواعد DCGAN 架构规则(قواعد معمارة DCGAN)

رادفورد ميتز تشينتالا ((2015)) سوف多年失败实验归纳为五条稳定 GAN 训练的规则:

1. شبكتين تستخدمين معطيات التجميع المتبديلة
2. تستخدم جميع الجهازات المكونة والمتحددة التوطين، ولكن G  输出层和 D 输入层除外.
3. 更深架构中移除全连接层──
4. G 除输出层外全部使用 ReLU;输出层用 tanh,使输出位于 [-1, 1]。
5. D 所有层使用 LeakyReLU(سلبي_ميل = 0.2)。

现代基于卷积的GAN,如StyleGAN、BigGAN、GigaGAN,仍以这些规则为起点,逐个替换组件──

### 失败模式及其特征 ((أوضاع الفشل وتوقيعاتها)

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
- **振荡（Oscillation）**: اثنين من شبكات التسلل على النحو الراهن، ولكن لا يقترب من التوازن.

### 评估(التقييم)

لا يوجد هدف حقيقي، كيف تعرف إن كان فعالاً؟

- **样本检查（Sample inspection）**كل دورة في نهاية المرحلة، انظر مباشرة إلى 64 عينة، هذا ما يجب القيام به.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**: الحقيقة وخلق النموذج مجموعة البداية-v3 خصائص التوزيع بين،越低越好، هو معيار المجتمع.
- **Inception 分数（Inception Score）**:更旧、更脆弱، استخدام الـ FID فى المقام الأول
- **生成模型精确率/召回率（Precision/Recall for generative models）**:分别衡量质量与覆盖范围,比看FID 信息更多──

في تجربة صغيرة من المعلومات المكوّنة، نموذج التفتيش يكفي.

```figure
cv-gan-image
```

## 动手实现(بنيها)

### 第 1 步:生成器(خطوة 1: مولد)

صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناعة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة صناة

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

أربعة أدوات، استخدامها`kernel_size=4, stride=2, padding=1`, جعل حجم الفضاء يُضاعفُ بشكلٍ جيدٍ.

### 第2 步:判别器(خطوة 2: المتميز)

صورة لجهاز التجميع:LeakyReLU 带步幅卷积,最后输出标量逻辑值──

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

آخر واحد卷 `4x4`خصائص التميز`1x1` لكل صورة تنتاج حجم، فقط في حساب الخسارة عند تطبيق sigmoid‬

### 第3 步: تدريب 步骤(خطوة 3: خطوة التدريب)

كلّ مجموعة تُبْدَلُ: أولاً تُبْدَلُ D، مرةً أخرى تُبْدَلُ G، مرةً أخرى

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

في الخطوة`G(z).detach()`至关重要:更新 D 时不希望梯度流入 G ⋅ نسيان هذا هو خطأ كلاسيكي 新手

### 第 4 步: دورة التدريب الكاملة على الصور المكونة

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

`Adam(lr=2e-4, betas=(0.5, 0.999))`هو DCGAN 默认设置──较低beta1 防止动量项让对抗博中的更新方向保持过久──

### 第5 步:采样(خطوة 5: أخذ العينات)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式──对DCGAN 很重要,因为此时使用批归化运行统计量,而不是当前批次统计量──

### 第 6 步:谱归一化(خطوة 6: التطبيع الطيفي)

يمكن استبدال المقياسات مباشرة بين النظام الأساسي، ضمان أن الشبكة تلبي 1-Lipschitz 条件, حل غالبية D 赢得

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

استخدام`build_sn_discriminator()`بدل `Discriminator`بعد ذلك، لم يعد هناك حاجة إلى التغييرات.

## 实际应用(استعمل ذلك)

的生成任务应使用预训权重,或改用扩散模型──两个标准库:

- `torch_fidelity`للإنتاج حساب FID / IS، لا حاجة إلى كتابة نفسها لتقييم كودها.
- `pytorch-gan-zoo`(旧版) مع `StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

2026 سنة، GAN 仍然是实时图像生成(延迟 <10 ms) 风格迁移,以及精确控制图像到图像转换(Pix2Pix、CycleGAN) أفضل خيار.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-gan-training-triage.md`: قراءة التدريبات التأليفية وصف، اختيار النمط الإسقاط، والفوز أو التزاوج وغيرها من النمط الفاشلة، ومعرفة النصيحة لتقديم نصيحة واحدة.
- `outputs/skill-dcgan-scaffold.md`: حسب `z_dim`الهدف`image_size`和 `num_channels` كتابة DCGAN  بنية المشروع، وتتضمن مهارات دورة التدريب ومحفظة العينات

## 练习(تمارين)

1. **（简单）**في مجموعة بيانات دائرية مركبة على التدريب على DCGAN المذكورة أعلاه، يتم حفظ كل دورة في نهاية كل دورة تحتوي على 16 نموذج من الشبكة. من أي دورة تبدأ، والتي تم إنتاجها دائرة واضحة لديها دائرة دائرية؟
2. **（中等）**ستقوم مجموعة المحددات بتحديد المجموعة وتحديد المجموعة، وتقارن نسختين.
3. **（困难）**实现条件DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661): افتتاح مقالات في هذا المجال
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): جعل GAN يمكن تدريب قواعد البناء
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): أكثر الممارسات المفيدة للتدريب على الاستقرار
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423)أفضل مستوى GAN، قراءة تبدو مثل عشرة سنوات الماضية
