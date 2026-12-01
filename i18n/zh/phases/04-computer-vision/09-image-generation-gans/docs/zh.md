# 图像生成:生成对抗网络(图像生成 GAN)

> 根据固定规则,GAN是两个神经网络. 一个图,一个评判,二者共同进步,直到图像能够欺骗评判者.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 解释生成器和判定器之间的极小极大博以及为什么对应的平衡$p_{\text{model}} = p_{\text{data}}$
- 用不到60 行 PyTorch 实现DCGAN,生成连贯的32x32 合成图像
- 使用三种标准技巧稳定GAN 训练:非和损失、谱归化和双时间尺度更新规则
- 阅读训练曲线,区分正常收、模式崩、振荡和判定器完全获胜

## 问题问题问题

分类教学网络将图像映射为标签,生成则反过来:样本看起来来自相同分布的新图像──没有可供进行单项比较的正确输出,只有想要模仿的分布──

标准损失函数,例如MSE 和交叉,无法衡量这个样本是否来自真实分布──最小化成像素错误得到的是模糊平均图像,而不是逼真样本──突破在学习损失中:训练第二个网络分辨真假,使用它判断推动生成器──

生成对抗网络,GAN;Goodfellow等,2014) 建立了这个框架.到2018年,StyleGAN 已经能够生成与照片难以区分的1024x1024人脸.

## 概念:概念

### 两个网络 (两个网络)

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

**生成器（Generator）**接收噪音向量`z`没有输出图像.**判别器（Discriminator）**接收图像,输出单个标量,表示图像为真实概率.

### 博(游戏)

希望自己正确的表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

从右到左读:D最大化对真实图像`log D(real)`假图像`log (1 - D(fake))`对于假图像的准确性,希望`D(G(z))`越高越好――

亲爱的朋友证明,这个极小极大问题有一个全局平衡:`p_G = p_data`在所有位置输出0.5,生成分布与真实分布的詹森-农散度为零.

### 非和损失 (非和损失)

上面的形式在数值上不稳定.`D(G(z))`几乎是零,所以`log(1 - D(G(z)))`对G的梯度会消失――修复方法是反转G的损失――

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

现在,当`D(G(z))`接近零时,G的损失很大,梯度仍然有信息.

### DCGAN 架构规则 (DCGAN架构规则)

雷德福德·梅茨·辛塔拉 (Radford、Metz、Chintala(2015) 将多年失败实验归纳为五条稳定GAN训练规则:

1. 两个网络都用带步幅卷积替代池化.
2. 生成器和判定器都使用批量归类,但G输出层和D输入层除外.
3. 更深层的架构中移除全连接层.
4. 除输出层外全部使用 ReLU;输出层用 tanh,使输出位于 [-1, 1]。
5. 的度是的度.

现代基于卷积的GAN,如StyleGAN、BigGAN、GigaGAN,仍然以这些规则为起点,逐个替换组件.

### 失败模式及其特征 (失败模式及其签名)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**查找一个能骗过D的图像,后只生成它.
- **判别器获胜（Discriminator wins）**修复:缩小 D、降低 D 学习率,或对真实标签使用标签平滑──
- **振荡（Oscillation）**两个网络轮流获胜,却始终不接近平衡.

### 评估

没有真正的目标,怎么知道它是否有效?

- **样本检查（Sample inspection）**每轮结束时,直接查看64个样本,这是必须做的.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**实质与生成样本集的开始-v3 特性分布之间的距离,越低越好,是社区标准.
- **Inception 分数（Inception Score）**更多的使用 FID.
- **生成模型精确率/召回率（Precision/Recall for generative models）**其他:分别衡量质量与覆盖范围,比看FID 信息更多

在小型合成数据实验中,检查样本就足够了.

```figure
cv-gan-image
```

## 动手实现(建立它)

### 第1步:生成器(第一步:生成器)

小型深度卷积生成对抗网络 (深度卷积GAN,DCGAN) 生成器,接收64维噪声,产生32x32图像──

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

四个转置卷,各自使用`kernel_size=4, stride=2, padding=1`空间尺寸恰好翻倍.

### 第2步:判别器 (第二步:歧视者)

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

最后一个卷积将`4x4`缩写特征`1x1`△每张图像输出一个标量,仅在计算损失时应用标量.

### 第3步:训练步骤(步骤3:训练步骤)

每批次交换更新:先更新D 一次,再更新G 一次.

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

步骤中的`G(z).detach()`至关重要:更新 D 时不希望梯度流入 G 忘记这是经典的新手错误

### 第4步:合成图形上的完整训练循环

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

`Adam(lr=2e-4, betas=(0.5, 0.999))`是DCGAN默认设置. 低beta1 防止动量项让对抗博中的更新方向保持过久.

### 第5步:采样 (第5步:采样)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终转换为评估模式. 对DCGAN非常重要,因为目前使用批量统计,而不是当前批次统计.

### 第6步:谱归归一化 (第6步:光谱规范化)

可直接替换判斷器中 BN 的方法,保证网络满足1-Lipschitz 条件,解决大多数D 赢得太彻底的失败.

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

用`build_sn_discriminator()`替换`Discriminator`后往不再需要TTUR.谱归结是最容易应用的单项鲁棒性改进.

## 实际应用 (使用它)

严的生成任务应使用预训权重,或改用扩散模型.

- `torch_fidelity`为生成器计算FID/IS,无需自写评估代码.
- `pytorch-gan-zoo`其他地方`StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现.

2026年,GAN 仍是实时图像生成的最佳选择.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-gan-training-triage.md`阅读训练曲线描述,选择模式崩、D 获胜或振荡等失败模式,并给出单项修复建议的提示词――
- `outputs/skill-dcgan-scaffold.md`根据`z_dim`、目标`image_size`和 `num_channels`编写DCGAN 项目骨架,包含训练循环和样本保存器的技能.

## 练习(练习)

1. **（简单）**在合成圆形数据集上训练上述DCGAN,每轮结束时保存包含16个样本的网格.从哪个轮开始,生成的圆形显然具有圆形轮?
2. **（中等）**将判定器批量归结换为谱归结,并行比较两种版本――哪个收获更快?哪个在三个随机种子下面差较低?
3. **（困难）**实现条件DCGAN:将类标签同时输入G 和 D,在G中将独热标签与噪音拼接,在D中拼接类别嵌入通道.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661)开创这一领域的论文
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434)让GAN可以训练的架构规则
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957)训练技巧:最有用的单项稳定训练技巧
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423)读起来像过去十年的各种技巧精选集
