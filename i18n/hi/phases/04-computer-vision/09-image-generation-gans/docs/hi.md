# 图像生成:生成对抗网络(इमेज जनरेशन  GANs)

> एक चित्र, एक समीक्षक, दो अन्य लोग एक साथ आगे बढ़ते हैं, जब तक कि छवि समीक्षक को धोखा न दे।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  व्याख्या जनरेटर और निर्णयकर्ता के बीच बहुत बड़ा अंतर, तथा क्यों संतुलन$p_{\text{model}} = p_{\text{data}}$
- उपयोग नहीं 60 行 PyTorch  DCGAN को लागू, संरचना连贯 के 32x32 合成图像 उत्पन्न
- उपयोग तीन मानक तकनीकें स्थिर GAN प्रशिक्षणः गैर और हानि, पुनरावृत्ति और दोहरे समय माप अद्यतन नियम
- 阅读训练曲线,区分正常收、模式崩、振荡与判定器 पूर्ण विजय

## 问题(प्रश्न)

वर्गीकरण नेटवर्क छवि को टैग के रूप में मैपिंग करेगा, उत्पन्न करने के लिए विपरीतः नमूना समान वितरण के नए चित्रों से दिखाई देगा।

标准损失函数, जैसे MSE 和交叉, नापसंद यह नमूना वास्तविक वितरण से आया है या नहीं ── न्यूनतमकरण प्रति छवि त्रुटि प्राप्त होती है模糊 औसत छवि, बजाय यथार्थवादी नमूना──突破在学习损失:训练第二网络分辨真假, इसके उपयोग से निर्णय बढ़ावा जनरेटर──

जीएनआर, गुडफेलो आदि, 2014 ने इस ढांचे को स्थापित किया। 2018 तक, स्टाइलजीएन 1024x1024 लोगों के चेहरे को चित्रों के साथ अलग करने में मुश्किल बना सकता है। बाद में विस्तार मॉडल गुणवत्ता और नियंत्रण में अग्रणी है, लेकिन विभिन्न तकनीकों को व्यापक रूप से उपयोग करने की अनुमति देता है, जैसे कि एकीकरण चयन, संभावित स्थान और विशेषता हानि, सबसे पहले जीएन पर समझा जाता है।

## 概念(कन्सेप्ट)

### 两个网络(दोनों नेटवर्क)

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

**生成器（Generator）**G 接收噪音向量 `z`नहीं छवि आउटपुट किया गया**判别器（Discriminator）**D फ़ोटो प्राप्त करें, एकल मात्रा का आउटपुट करें, छवि को वास्तविक संभावना के लिए इंगित करें

### खेल)

G 希望 D 判断错误, D 希望自己正确──形式化表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

सही से बाईं ओर से पढ़ने के लिए:D वास्तविक छवि के लिए अधिकतमकरण`log D(real)`) और झूठी छवि(`log (1 - D(fake))`) के निर्णय की सटीकता।`D(G(z))`越高越好──

अच्छा साथी  सबूत, इस बहुत छोटी बहुत बड़ी समस्या एक समग्र संतुलन हैः`p_G = p_data`,D सभी स्थानों पर 0.5 आउटपुट उत्पन्न वितरण और वास्तविक वितरण के जेन्सेन-शैनन प्रसारण शून्य है।

### गैर和损失 (गैर-स saturating हानि)

उपरोक्त रूप संख्यात्मक मूल्य पर अस्थिर है।`D(G(z))`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `log(1 - D(G(z)))`G की तरंग गायब हो जाएगी--- सुधार विधि है उलट-परिवर्तन G का नुकसान---

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

现在,当 `D(G(z))`接近零时,G का नुकसान बहुत बड़ा है,梯度 अभी भी जानकारी है。 आधुनिक GAN भी इस प्रकार के प्रशिक्षण का उपयोग करते हैं。

### डीसीजीएएन 架构规则(डीसीजीएएन वास्तुकला नियम)

Radford、Metz、Chintala(2015) will多年失败实验归纳为五条稳定 GAN 训练的规则:

1.  दो नेटवर्क                                                                                                                                                                                                                                                             
2. उत्पादन यंत्र और निर्णय यंत्र सभी वस्तुगत एकीकरण का उपयोग करते हैं, लेकिन G  आउटपुट लेयर और D  इनपुट लेयर को छोड़कर।
3. अधिक गहराई से संरचना में स्थानांतरण
4. G 除输出层外全部使用 ReLU;输出层用tanh,使输出位于 [-1, 1]。
5. D 所有层使用 LeakyReLU(नकारात्मक_झलके=0.2)。

आधुनिक में, जैसे कि StyleGAN, BigGAN, GigGAN, इन नियमों के आधार पर, प्रत्येक घटक को प्रतिस्थापित किया जाता है।

### 失败模式及其特征(अपयश मोड और उनके हस्ताक्षर)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**:G 找到一张能骗过D的图像,后只生成它──修复:加入小批次判别、谱归结或标签条件──
- **判别器获胜（Discriminator wins）**过快变得太强,G 的梯度消失──修复:缩小 D、降低 D 学习率,或对真实标签使用标签平滑──
- **振荡（Oscillation）**दो समय के स्तर पर अद्यतन नियम, टीटीयूआर), जिससे डी सीखने की गति जी के 24 गुना हो, या वास्स्टीन 损失 को बदला जाए।

### 评估(मूल्यांकन)

GAN 没有真实目标, कैसे पता करें कि यह प्रभावी है?

- **样本检查（Sample inspection）**प्रत्येक दौर के अंत में 64 नमूनों को सीधे देखें, यह करना होगा।
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**: वास्तविकता और उत्पन्न नमूना संग्रह की शुरुआत-v3 विशेषताएं वितरण के बीच की दूरी,越低越好,是社区标准──
- **Inception 分数（Inception Score）**:更旧、更脆弱, प्राथमिकता FID 
- **生成模型精确率/召回率（Precision/Recall for generative models）**: गुणवत्ता और कवरेज को मापने के लिए अलग, केवल एफआईडी से अधिक जानकारी देखें।

छोटे प्रकार के संश्लेषित डेटा प्रयोगों में, जांच नमूना पर्याप्त है।

```figure
cv-gan-image
```

## 动手实现(यह निर्माण)

### 第 1 步:生成器(चरण 1: जनरेटर)

                                                                                                                                                                                                                                                              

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

चार रूपांतरण खंड, प्रत्येक उपयोग`kernel_size=4, stride=2, padding=1`, make space size恰好翻倍──tanh 将输出激活限制在 [-1, 1]──

### 第 2 步:判别器(चरण 2: भेदभावकर्ता)

生成器的镜像:LeakyReLU、带步幅卷积,最后输出标量逻辑值──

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

अंतिम एक卷 `4x4`विशेषताओं को संक्षिप्त करने के लिए`1x1` प्रति张图像输出一个标量, केवल गणना हानि के समय लागू सिग्मोइड

### 第3 步: प्रशिक्षण 步骤(चरण 3: प्रशिक्षण चरण)

प्रत्येक बैट में परिवर्तनः पहले अद्यतन D एक बार, फिर अद्यतन G एक बार.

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

D 步骤中的 `G(z).detach()`至关重要: अद्यतन D 时不希望梯度流入 G ⋅ भूल जाओ यह क्लासिक नव手错误 ⋅ है

### 第 4 步:合成图形上完整训练循环(चरण 4: सिंथेटिक आकारों पर पूर्ण प्रशिक्षण लूप)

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

`Adam(lr=2e-4, betas=(0.5, 0.999))`                                                                                                                                                                                                                                                              

### 第 5 步:采样(चरण 5: नमूनाकरण)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式――DCGAN 非常重要, क्योंकि इस समय उपयोग किया जाता है批归化运行统计量, बजाय वर्तमान批次统计量――

### 第 6 步:谱归一化(चरण 6: स्पेक्ट्रल मानकीकरण)

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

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

उपयोग `build_sn_discriminator()`替换 `Discriminator`后,往往不再需要TTUR──谱归归化是最容易应用的单项鲁棒性改进──

## 实际应用(इसे उपयोग करें)

的生成任务应使用预训权重,或改用扩散模型── दो मानदंड库:

- `torch_fidelity`ऩयोजक गणना FID / IS, कोई स्व-लेख मूल्यांकन कोड नहीं है।
- `pytorch-gan-zoo`(旧版)`StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

2026 साल, GAN 仍然是实时图像生成(延迟 <10 ms) 风格迁移,以及精确控制的图像到图像转换(Pix2Pix、CycleGAN) का सर्वोत्तम विकल्प──扩散模型在照片真感和文本条件生成上占优──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-gan-training-triage.md`: पढ़िए प्रशिक्षण वक्र रेखा विवरण, चयन मोड क्रैश ̊D 胜或振荡 आदि असफल मोड,并给出单项修复建议的提示词──
- `outputs/skill-dcgan-scaffold.md``z_dim`、 लक्ष्य `image_size`和 `num_channels`लेखना  परियोजना ढांचा, जिसमें प्रशिक्षण चक्र और नमूना संग्रहणक कौशल शामिल हैं

## 练习(अनुশীলन)

1. **（简单）**संश्लेषित गोल डेटाबेस पर प्रशिक्षण में उपरोक्त DCGAN, प्रत्येक दौर के अंत में 16 नमूने वाले जाल के साथ संग्रहीत किया जाता है। किस दौर से शुरू होता है, उत्पन्न गोल स्पष्ट रूप से गोल गोल है?
2. **（中等）**दो संस्करणों की तुलना करें। कौन सा अधिक तेजी से प्राप्त होता है? कौन सा तीन क्रमबद्ध बीजों में से नीचे का अंतर कम होता है?
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道――第七课时 合成圆形与正方形数据集上训练,通过指定标签采样,证明类别条件有效――

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661)इस क्षेत्र में प्रकाशित लेख
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): GAN को प्रशिक्षित करने के लिए संरचनात्मक नियम
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): सबसे उपयोगी एकल स्थिरता प्रशिक्षण तकनीक
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423): बेस्ट लेवल जीएएन, पिछले दशक की विभिन्न तकनीकों का चयन संग्रह
