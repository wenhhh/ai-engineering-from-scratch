# 图像生成:生成对抗网络(İzleme Yükümleri  GANlar)

> GAN, sabit kurallara göre, iki sinir ağıdır. Bir resim, bir yargıç, bir resim yargıçı kandırana kadar diğerleri birlikte ilerler.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

-                                                                                                                                                                                                                                                               $p_{\text{model}} = p_{\text{data}}$
- 60 行 PyTorch  DCGAN gerçekleştirmek için kullanılır, yapı连贯 32x32 合成 görüntü oluşturur
- Üç standart teknik kullanın  GAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- 阅读训练曲线,区分正常收、模式崩、振荡与判辨器完全获胜

## 问题(Problem)

Klasik öğretim ağı, görüntüyi etiket olarak haritalar ve bunun tersine, örnekler aynı dağılımın yeni görüntülerinden görünmektedir.

標準損失関数, örneğin MSE 和交叉, bu örneğin gerçek dağılımdan olup olmadığını ölçemez.                                                                                                                                                                                                                                                 

Üretim: Generiatif Rastgele Ağlar, GANlar; Goodfellow vb., 2014 bu çerçeveyi kurdu. 2018 yılına kadar, StyleGAN ışığa ulaşarak 1024x1024 insan yüzünü ayırt etmek zor oldu. Daha sonra yayılma modeli kalite ve kontrol edilebilirlik konusunda öncü oldu, ancak birleştirme seçimi gibi yayılmak için kullanılabilir çeşitli teknikler, potansiyel alan ve özellik kaybı gibi, ilk olarak GAN'da anlaşıldı.

## 概念(Konsep)

### 两个网络(İki ağ)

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

**生成器（Generator）**G 接收噪声向量 `z`Görüntü çıkartmadı.**判别器（Discriminator）**D  görüntüleri al, tek bir işareti çıkar, görüntüleri gerçek olasılıkla gösterir.

### 博(Oyun)

G 希望 D 判断错, D 希望自己正确──形式化表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

D gerçek görüntü için en büyük değişiklik`log D(real)`) ve sahte görüntüler`log (1 - D(fake))`D) Yalancı görüntülerin doğruluğuna, umut`D(G(z))`越高越好。

İyi arkadaş  kanıt, bu çok küçük büyük sorun bir bütün düzeyde denge:`p_G = p_data`D. Tüm konumlarda 0.5 çıkış, gerçek dağılımla üretilen dağılım ve Jensen-Shannon ızgarası sıfırdır.

### Fif和损失 (doymayan kayıplar)

Yukarıdaki biçim sayısal değerlerde dengesiz.`D(G(z))`Tııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııııı`log(1 - D(G(z)))`G'nin derecesi yok olacaktır.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

Şimdi, şimdi.`D(G(z))`接近零时,G'in kaybı çok büyük, 梯度 hâlâ var.

### DCGAN 架构规则(DCGAN mimarlık kuralları)

Radford、Metz、Chintala(2015) will多年失败实验归纳为五条稳定 GAN 训练的规则:

1. 两个网络都用带步幅卷积替代池化──
2. 生成器 ve判別器 hepsi birleştirme kullanır, ancak G 输出层 ve D 输入层 hariç değildir.
3. Daha derin bir yapı içinde tüm bağlantı katmanları kaldırıldı.
4. G dışı çıkış katman dışı tüm ReLU kullanmak; dışı çıkış katman tanh, make output located [-1, 1]。
5. D 所有层使用 LeakyReLU(negative_slope=0.2)。

Modern, StyleGAN、BigGAN、GigaGAN gibi devrelere dayalı GAN, bu kurallara göre bileşenleri birbiriyle değiştirir.

### 失败模式及其特征(Başarısızlık modları ve imzaları)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**D'nin görüntüsünü bul, sonra sadece oluştur.
- **判别器获胜（Discriminator wins）**D 过快变得太强, G 的梯度消失──修复:缩小 D、降低 D 学习率,或对真标的标签使用标签平滑──
- **振荡（Oscillation）**İki zamanlı güncelleme kuralı, TTRUR), D öğrenme hızını G'nin 24 katına çıkarır veya Wasserstein 損失ı kullanır.

### 评估(Beyalanma)

Gerçek bir hedef yok, nasıl bilebilirsin ki, işe yarıyor mu?

- **样本检查（Sample inspection）**Her tur sonunda 64 numuneyi doğrudan izle, bunu yapmalıyız.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**Gerçek ve Yaratılış örnekleme kümesi'nin başlangıç-v3 özellik dağılımları arasındaki mesafe, daha düşük daha iyi, ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 
- **Inception 分数（Inception Score）**Daha eski, daha zayıf, öncelikle FID kullanın.
- **生成模型精确率/召回率（Precision/Recall for generative models）**:: 分别衡量质量与覆盖范围,比看FID 信息更多──

Küçük bir yapay veri deneyinde, kontrol örneği yeterlidir.

```figure
cv-gan-image
```

## 动手实现(Build It)

### 第 1 步:生成器(Adım 1: Generator)

Küçük tip derinlik devrimci ağ (Deep Convolutional GAN,DCGAN) üreticisi, 64 维 gürültü alıyor, 32x32 图像を生成しています.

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

Dört dönüşüm bölümü, kendiliğinden kullanılır.`kernel_size=4, stride=2, padding=1`, make space size恰好翻倍──tanh 将输出激活限制在 [-1, 1]──

### 第 2 步:判别器(Adım 2: Ayrımcı)

Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çıkanışlı Çı Çıkanışlı Çı Çıkanışlı Çı Çı Çıkanışlı Çı Çı Çıkanışlı Çı Çı Çı Çı Çıkanışlı Çı Çı Çıç Çı Çıç Çıç Çıç Çıç Çıç Çıç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç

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

Son bir bölüm`4x4`Özellikleri`1x1`❖ Her resim bir değer çıkarır, sadece hesaplama kayıplarında uygulanır.

### 第3 步: training steps(Adım 3: Eğitim Adımı)

Her bir grup değişim yenilemektedir: Önce yenilemektedir D, tekrar yenilemektedir G, bir kez.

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

D 步骤中的 `G(z).detach()`至关重要:更新 D 时不希望梯度流入 G. Unutmayın bu klasik yeni kullanıcı hatasıdır.

### 第 4 步: sintetik şekiller üzerinde tam eğitim döngüsü (Düşen 4: Sintez şekiller üzerinde tam eğitim döngüsü)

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

`Adam(lr=2e-4, betas=(0.5, 0.999))`Bu, DCGAN'ın önlenmesi ve daha düşük beta1 oranının önlenmesi için kullanılır.

### 第5 步:采样(Adım 5: Örnekleme)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式── DCGAN için çok önemlidir, çünkü bu zaman mevcut birim statistikleri değil, toplu birleştirme çalışma statistikleri kullanılır──

### 第 6 步:谱归一化 (Step 6: Spektral normalisasyon)

Birbirine karşı bir çözüm bulmaya çalışmak için, bir çözüm bulmaya çalışın.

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

Kullan .`build_sn_discriminator()`替换 `Discriminator`后,往往不再需要TTUR;;谱归归归归化是最容易应用的单项鲁棒性改进;;

## 实际应用(Use It)

严的生成任务应使用预训权重,或改用扩散模型──两个标准库:

- `torch_fidelity`Çözücü hesaplamak için FID / IS, kendiliğinden yazmak için değerlendirme kodları olmaması gerekir.
- `pytorch-gan-zoo`(旧版) `StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

2026 yılında, GAN  hâlâ gerçek zamanlı görüntü üretimi 延迟 <10 ms) 风格迁移,以及精确控制的图像到图像转换 (Pix2Pix、CycleGAN) 的最佳选择──扩散模型在照片真感和文本条件生成上占优──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-gan-training-triage.md`Bu nedenle, bu konuda bir tek öneride bulunmak için, bir tek öneride bulunmak gerekir.
- `outputs/skill-dcgan-scaffold.md`: `z_dim`、 hedef `image_size`和 `num_channels` DCGAN  proje yapı, eğitim döngüsü ve örnek korumacılık becerilerini içerir.

## 练习(Eğitimler)

1. **（简单）**Bu nedenle, bu işlemin sonucunda, her bir döngünün sonunda 16 numune içeren bir ağ oluşturulur.
2. **（中等）**Birleştirme için birleştirilen ayırt edici kitle, birleştirilen, birleştirilen iki versiyon karşılaştırın. Hangisi daha hızlı? Hangisi üç eşzamanlı tohumun altındaki fark daha düşük?
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道――第七课的合成圆形与正方形数据集上训练,通过指定标签采样,证明类别条件有效――

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661)Bu alanın açılış makaleleri
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434)GAN'ı eğitmek için:
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957)En faydalı tek bir sabitlik antrenmanı teknikleri
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423)En iyi seviye GAN, son on yıl boyunca çeşitli teknikler için seçilmiş bir kitap.
