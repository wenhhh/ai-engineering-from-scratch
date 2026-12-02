# 图像生成:生成对抗网络(Tình ảnh Generation  GANs)

> GAN là hai mạng thần kinh của một quy tắc cố định. Một mô hình, một đánh giá, hai người cùng tiến bộ, cho đến khi hình ảnh có thể lừa dối người đánh giá.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích giữa máy tạo và máy phân định, và lý do tại sao cân bằng đối với$p_{\text{model}} = p_{\text{data}}$
- Sử dụng không đến 60 行 PyTorch  thực hiện DCGAN, tạo cấu trúc liên tục 32x32  tổng hợp hình ảnh
- Sử dụng 3 tiêu chuẩn kỹ thuật ổn định GAN  tập luyện: không và mất, phân tích và hai thời gian
- 阅读训练曲线,区分正常收、模式崩、振荡与判辨器 hoàn toàn thắng

## 问题(Vấn đề)

Các phân loại mạng sẽ hiển thị hình ảnh như một nhãn, tạo ra quy tắc ngược lại: mẫu trông giống như từ các hình ảnh mới phân phối giống nhau. Không có kết quả phân phối chính xác, chỉ có phân phối muốn bắt chước.

Các hàm lỗ tiêu chuẩn, ví dụ như MSE 和交叉, không thể đo lường liệu mẫu này có đến từ phân bố thực ⋅.

生成对抗网络(Generative Adversarial Networks,GANs;Goodfellow等,2014) đã thiết lập khuôn khổ này. Đến năm 2018, StyleGAN đã có thể tạo ra với hình ảnh khó phân biệt 1024x1024 khuôn mặt người. Sau đó mô hình phổ biến dẫn đầu về chất lượng và khả năng kiểm soát, nhưng cho phép phổ biến các kỹ thuật có sẵn, chẳng hạn như chọn lọc hợp nhất, không gian tiềm năng và mất tính năng, sớm nhất được hiểu trên GAN.

## 概念(The Concept)

### 两个网络(Hai mạng)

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

**生成器（Generator）**G 接收噪声向量 `z`Không xuất ảnh.**判别器（Discriminator）**D  nhận hình ảnh, xuất single sample, biểu hiện hình ảnh vì thực sự xác suất.

### 博(Lễ chơi)

G 希望 D 判断错误, D 希望自己正确──形式化表示:

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

Từ phải sang trái đọc:D tối đa hóa đối với hình ảnh thực`log D(real)`(văn hình giả)`log (1 - D(fake))`(G tối thiểu hóa D đối với sự chính xác của hình ảnh giả, hy vọng)`D(G(z))`越高越好。

Người bạn tốt  chứng minh, vấn đề này rất nhỏ rất lớn có một toàn diện cân bằng:`p_G = p_data`,D ở tất cả các vị trí xuất 0.5, tạo phân bố với phân bố thực Jensen-Shannon 散度为零.

### Không和损失 (không bão hòa)

Các hình thức trên trên không ổn định trên số lượng `D(G(z))`Đồ gần như không, vì vậy `log(1 - D(G(z)))`Đối với G của gradient sẽ biến mất. Phương pháp sửa chữa là ngược lại mất của G.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

现在,当 `D(G(z))`Gần 0 giờ, G của mất mát rất lớn, độ vẫn có thông tin.

### DCGAN 架构规则(DCCGAN quy tắc kiến trúc)

Radford、Metz、Chintala(2015) sẽ多年失败实验归纳为五条稳定 GAN 训练的规则:

1. Hai mạng đều sử dụng với bước tiến tích lũy thay thế.
2. Các thiết bị sản xuất và phân định đều sử dụng phân loại hàng, nhưng G 输出层 và D 输入层 không có.
3. Hơn nữa, trong cấu trúc sâu, chuyển toàn bộ các tầng kết nối.
4. G trừ输出层外全部使用 ReLU;输出层用 tanh,使输出位于 [-1, 1]。
5. D 所有层使用 LeakyReLU(negative_slope=0.2)。

现代 dựa trên khối lượng của GAN, như StyleGAN、BigGAN、GigaGAN, vẫn dựa trên các quy tắc này để bắt đầu, từng thay thế thành phần.

### 失败模式及其特征(Phương thức thất bại và chữ ký của chúng)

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
- **判别器获胜（Discriminator wins）**D 过快变得太强, G 的梯度消失──修复:缩小 D、降低 D 学习率,或对真标使用标签平滑──
- **振荡（Oscillation）**: hai mạng quay thắng, nhưng luôn luôn không gần cân bằng.

### 评估(Học xét)

GAN không có mục tiêu thực sự, làm thế nào để biết nó có hiệu quả hay không?

- **样本检查（Sample inspection）**Mỗi vòng kết thúc, bạn sẽ xem 64 mẫu, đó là điều cần phải làm.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**: thực tế và tạo mẫu tập hợp của Inception-v3 đặc điểm phân bố khoảng cách, càng thấp càng tốt, là tiêu chuẩn cộng đồng.
- **Inception 分数（Inception Score）**: 旧、 脆弱 hơn, ưu tiên sử dụng FID。
- **生成模型精确率/召回率（Precision/Recall for generative models）**: phân biệt đo lượng với phạm vi bao phủ, chỉ xem FID 信息更多.

Trong một thí nghiệm dữ liệu tổng hợp nhỏ, kiểm tra mẫu là đủ.

```figure
cv-gan-image
```

## 动手实现(Construit It)

### 第 1 步:生成器(Bước 1: Generator)

                                                                                                                                                                                                                                                              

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

4 vòng quay, sử dụng riêng`kernel_size=4, stride=2, padding=1`, make space size恰好翻倍──tanh sẽ输出激活限制在 [-1, 1]──

### 第 2 步:判别器(Bước 2: Phân biệt đối xử)

Lớp ảnh của máy sinh sản:LeakyReLU、带步幅卷积, cuối cùng输出标量逻辑值──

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

Lần cuối cùng`4x4`Đặc điểm`1x1`❖ Mỗi张图像输出一个标量, chỉ trong tính toán mất mát khi áp dụng sigmoid。

### 第3 步: training 步骤(Bước 3: Bước đào tạo)

Mỗi lần thay đổi mới: trước mới D, lần nữa mới G, lần nữa mới G.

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

D 步骤中的`G(z).detach()`至关重要:更新 D 时不希望梯度流入 G. Hãy quên rằng đây là lỗi của người mới cổ điển.

### 第 4 步: Complete training loop on synthetic shapes (Phát 4: Chuyển tập hoàn chỉnh trên hình dạng tổng hợp)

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

### 第 5 步:采样(Bước 5: lấy mẫu)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式―― đối với DCGAN  rất quan trọng, vì hiện nay sử dụng số liệu thống kê vận hành tập thể, chứ không phải số liệu thống kê tập thể hiện tại――

### 第 6 步:谱归一化(Bước 6: Tiêu chuẩn hóa quang phổ)

Có thể thay thế trực tiếp các phương pháp của BN, đảm bảo mạng đáp ứng 1-Lipschitz  điều kiện, giải quyết đa số D  thắng quá hoàn toàn  của thất bại.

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

用 `build_sn_discriminator()`替换 `Discriminator`Sau đó, thường không còn cần TTUR.

## 实际应用( Sử dụng nó)

严的生成任务应使用预训权重,或改用扩散模型── hai quy tắc:

- `torch_fidelity`为生成器计算 FID / IS, không cần tự viết đánh giá代码.
- `pytorch-gan-zoo`(旧版) 与 `StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

Năm 2026, GAN vẫn là sản xuất hình ảnh thực tế thời gian (từ: 10 ms) 风格迁移, cũng như lựa chọn tốt nhất của chính xác kiểm soát hình ảnh chuyển đổi hình ảnh (Pix2Pix、CycleGAN) 

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-gan-training-triage.md`: đọc bài tập 曲线 mô tả, chọn mô hình sụp đổ, D 胜或振荡等失败模式,并给出单项修复建议的提示词──
- `outputs/skill-dcgan-scaffold.md`Theo:`z_dim`、 mục tiêu `image_size`和 `num_channels` biên tập DCGAN  dự án cơ cấu, bao gồm các kỹ năng tập trung vòng lặp và lưu trữ mẫu.

## 练习(Các bài tập)

1. **（简单）**Trong tập hợp dữ liệu hình tròn tổng hợp được đào tạo trên DCGAN, mỗi vòng kết thúc lưu trữ chứa 16 mẫu hình tròn. Từ phiên nào bắt đầu, hình tròn được tạo ra rõ ràng có hình tròn?
2. **（中等）**Để thay thế phân loại phân loại cho phân loại phân loại, hãy so sánh hai phiên bản.
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D, trong G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道―― 在第七课的合成圆形与正方形数据集上训练,通过指定标签采样,证明类别条件有效――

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

## 延伸阅读(Vì tiếp tục đọc)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661): Opening thám hiểm trong lĩnh vực này
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): làm cho GAN có thể đào tạo các quy tắc cấu trúc
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): Những kỹ thuật tập luyện ổn định đơn giản hữu ích nhất
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423): GAN cấp cao nhất, đọc như những kỹ thuật trong thập kỷ qua
