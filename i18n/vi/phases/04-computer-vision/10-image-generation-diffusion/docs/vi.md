# 图像生成:扩散模型(Tình ảnh Tạo  Mô hình phân tán)

> 扩散模型学习去噪音――训练它 loại bỏ ít tiếng ồn trong hình ảnh带噪音, quay ngược lại lặp lại 1000 lần, bạn có được máy tạo hình ảnh――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net），阶段 1 第 06 课（概率），阶段 3 第 06 课（优化器）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 推导前向加噪过程 `x_0 -> x_1 -> ... -> x_T`, giải thích kết luận`q(x_t | x_0)`Tại sao cho bất cứ t 成立
- 实现 DDPM 风格训练目标, quay trở lại từng bước vào tiếng ồn, và đạt được từ thanh ồn tinh khiết từng bước quay trở lại hình ảnh của máy lấy
- Xây dựng U-Net với điều kiện thời gian, đủ nhỏ để tập luyện trên CPU, có thể dự đoán bất kỳ bước thời gian nào của tiếng ồn
- Giải thích DDPM và DDIM 采用区别和适用场景,第23 课将深入介绍流匹配与整流

## 问题(Vấn đề)

GAN một lần tạo: nhập âm thanh, xuất hình ảnh, chỉ cần một lần trước để truyền tải. Nó nhanh chóng, nhưng khó đào tạo. Mô hình phổ biến.

Ngoài việc đào tạo ổn định, cấu trúc phổ biến của thế hệ cũng cho phép các khả năng tạo hình ảnh hiện đại trở nên có thể: văn bản điều kiện, sửa chữa hình ảnh, chỉnh sửa, siêu phân giải và phong cách có thể kiểm soát.

本课构建最小废噪扩散概率模型 (DDPM): 前向加噪、反向废噪和训练循环―― 下课 稳定散播将它与变分自编码器 (Variational Autoencoder,VAE) 、文本编码器和无分类器引导连接到生产系统――

## 概念(The Concept)

### 前向过程 (Phương trình tiến về phía trước)

取图像 `x_0`, gia nhập ít tiếng ồn cao`x_1`, thêm một chút nữa .`x_2`❖ liên tục $T$步, đến `x_T` gần như không thể phân biệt với âm thanh cao âm.

```math
q(x_t \mid x_{t-1}) = \mathcal{N}\left(x_t; \sqrt{1 - \beta_t} \, x_{t-1}, \; \beta_t I\right)
```

`beta_t`là một nhóm các điều chỉnh nhỏ hơn, thường là$T=1000$步内 từ 0.0001 线性 tăng lên 0.02── mỗi bước nhỏ rút ngắn tín hiệu,并注入新的噪音──

### 闭式跳转 (Là nhảy theo hình thức đóng)

n từng bước tạo ra chuỗi Markov, nhưng về toán học có thể kết hợp: chỉ cần một bước để có thể trực tiếp từ `x_0`采样 `x_t`

```math
\begin{aligned}
&\text{Define } \alpha_t = 1 - \beta_t \\
&\text{Define } \bar{\alpha}_t = \prod_{s=1}^{t} \alpha_s \\[6pt]
&\text{Then: } q(x_t \mid x_0) = \mathcal{N}\left(x_t; \sqrt{\bar{\alpha}_t} \, x_0, \; (1 - \bar{\alpha}_t) I\right) \\[6pt]
&\text{Equivalently: } x_t = \sqrt{\bar{\alpha}_t} \, x_0 + \sqrt{1 - \bar{\alpha}_t} \, \epsilon \quad \text{where } \epsilon \sim \mathcal{N}(0, I)
\end{aligned}
```

Cách này chính là lý do sử dụng thực tế có thể lan rộng.`t`, trực tiếp từ`x_0`采样 `x_t`, bước hoàn thành huấn luyện, không cần phải mô phỏng toàn bộ chuỗi Markov.

### 反向过程 (phương pháp ngược lại)

Trước hướng quá trình cố định, học tập trong mạng lưới thần kinh là ngược hướng quá trình.`p(x_{t-1} | x_t)`◊扩散模型不直接预测 `x_{t-1}`, và dự đoán thứ$t$步加入的噪音 `epsilon`, qua các công thức toán học bởi nó được đưa ra .`x_{t-1}`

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

### 训练损失 (trung mất tập luyện)

Mỗi bước tập luyện:

1. 采样真实图像   hình ảnh thực tế`x_0`
2. Từ $[1, T]$均采样时间步 `t`
3. 采样噪音 `epsilon ~ N(0, I)`
4. 计算 `x_t = sqrt(alpha_bar_t) * x_0 + sqrt(1 - alpha_bar_t) * epsilon`
5. 用网络预测 `epsilon_theta(x_t, t)`
6. Tối thiểu`|| epsilon - epsilon_theta(x_t, t) ||^2`

仅此而已──神经网络学会预测任意时间步的噪音,损失是平均差差MSE), không có đối kháng với ,崩或振荡──

### DDPM 采样器 (DDPM)

生成时, từ `x_T ~ N(0, I)`出发, từng bước ngược tiến tiến

```
for t = T, T-1, ..., 1:
    eps = model(x_t, t)
    x_{t-1} = (1 / sqrt(alpha_t)) * (x_t - (beta_t / sqrt(1 - alpha_bar_t)) * eps) + sqrt(beta_t) * z
    where z ~ N(0, I) if t > 1, else 0
return x_0
```

Điều quan trọng là: trong trường hợp chung, phân bố ngược chiều không có hình thức đóng kín được biết đến, nhưng đối với quá trình tiến về chiều cao cụ thể này có một số hình thức phức tạp xuất phát từ luật Bayes.

### Tại sao là 1000 bước (( Tại sao là 1000 bước))

Chuẩn độ tiếng ồn hướng trước để mỗi bước được gia nhập có đủ tiếng ồn, khiến các bước ngược lại gần như cao.$T=1000$配线性调度是 DDPM 默认设置──

### DDIM:采样加速 20倍 (DDIM: lấy mẫu nhanh hơn 20 lần)

训练相同,采样改变──去噪散隐式模型(Denoising Diffusion Implicit Model,DDIM;Song等,2020) xác định sự xác định ngược chiều quá trình, không cần đào tạo nặng即可跳过时间步──DDIM's 50 步采样接近 DDPM's 1000 步质量──生产系统都使用DDIM或更快的变体,例如DPM-Solver、Euler 祖先采样──

### 时间条件(Công lý thời gian)

网络 `epsilon_theta(x_t, t)`需要知道正在为什么时间步去噪音. 现代扩散模型通过正弦时间嵌入注入`t`, Thought and Transformer  Location Code giống nhau, sẽ được thêm vào U-Net trong các mô hình đặc điểm cấp độ.

```
t_embedding = sinusoidal(t)
feature_map += MLP(t_embedding)
```

Không có điều kiện thời gian, mạng phải từ hình ảnh tự đoán mức độ tiếng ồn, mặc dù có thể, nhưng hiệu quả mẫu thấp hơn rất nhiều.

```figure
cv-diffusion-image
```

## 动手实现(Construit It)

### 第 1 步: noise调度(Step 1: lịch trình tiếng ồn)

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

### 第 2 步:前向扩散(Bước 2: Phân phối về phía trước, mẫu)

```python
def q_sample(x0, t, noise, schedule):
    sqrt_a = schedule["sqrt_alphas_cumprod"][t].view(-1, 1, 1, 1)
    sqrt_one_minus_a = schedule["sqrt_one_minus_alphas_cumprod"][t].view(-1, 1, 1, 1)
    return sqrt_a * x0 + sqrt_one_minus_a * noise
```

Một đường biểu diễn kết thúc.`t`Đó là một loạt các bước thời gian, với mỗi bức ảnh trong các loạt các đối ứng.

### 第 3 步:带时间条件的微型 U-Net(Bước 3: Một U-Net nhỏ bé có điều kiện thời gian)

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

双层 U-Net, trong 瓶处注入时间条件―― xử lý hình ảnh thực sự tăng độ sâu và chiều rộng――

### 第 4 步: training loop (Phase 4: vòng tròn đào tạo)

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

Đây là vòng tròn tập luyện hoàn chỉnh: không có GAN 博, không có mất tích chuyên dụng, chỉ được sử dụng một lần MSE.

### 第 5 步:DDPM 采样器(Bước 5: Sampler, DDPM)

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

### 第 6 步:DDIM 采样器,确定性且约快 20 倍(Bước 6: Dimension DDIM, xác định, ~20x nhanh hơn)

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

调度 trong `t_prev = -1`处结束, vì vậy bước cuối cùng sử dụng `a_prev = 1.0`, quay lại không còn tiếng ồn 干净`x0_pred``eta=0`完全确定, cùng tiếng ồn输入始终产生相同输出──当调度访问每时间步(`steps=T`(c)`eta=1`Khôi phục DDPM:

## 实际应用( Sử dụng nó)

生产工作使用 `diffusers`- Có thể là:

```python
from diffusers import DDPMScheduler, UNet2DModel

unet = UNet2DModel(sample_size=32, in_channels=3, out_channels=3, layers_per_block=2)
scheduler = DDPMScheduler(num_train_timesteps=1000)
```

Ký ử cung cấp hiện tại điều chỉnh máy tính (DDPM、DDIM、DPM-Solver、Euler、Heun) 、 có thể configure U-Net、文生图和图生图流水线, cũng như các ứng dụng thấp xếp hạng (Low-Rank Adaptation, LoRA)

Nghiên cứu,Katherine Crowson của `k-diffusion`提供最忠实参考实现和最好的采样变体──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-diffusion-sampler-picker.md`Theo chất lượng mục tiêu, ngân sách và điều kiện:
- `outputs/skill-noise-schedule-designer.md`: Định nghĩa T với mức độ phá hủy mục tiêu, tạo ra tính tuyến tính, dây đằng sau hoặc điều chỉnh beta sigmoid, cũng như kỹ năng xác định tiếng ồn so với thời gian thay đổi chẩn đoán.

## 练习(Các bài tập)

1. **（简单）**可视化前向过程: lấy một张图像, vẽ`t in [0, 100, 250, 500, 750, 1000]`时的 `x_t`,验证 `x_1000`Có vẻ như là tiếng ồn cao.
2. **（中等）**Trong tập hợp dữ liệu hình tròn tổng hợp, đào tạo TinyUNet 20 lần, lấy 16 hình tròn.
3. **（困难）**实现余弦噪音调度(Nichol 与 Dhariwal,2021):`alpha_bar_t = cos^2((t/T + s) / (1 + s) * pi / 2)`❖ Sử dụng các mô hình chuẩn và đường dây, chứng minh số lượng đường dây còn lại được tốt hơn.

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

## 延伸阅读(Vì tiếp tục đọc)

- [去噪扩散概率模型（Ho 等，2020）](https://arxiv.org/abs/2006.11239): làm cho việc mở rộng có thể sử dụng và FID lên đánh bại GAN
- [改进 DDPM（Nichol 与 Dhariwal，2021）](https://arxiv.org/abs/2102.09672):余弦调度与 v 参数化
- [DDIM（Song、Meng、Ermon，2020）](https://arxiv.org/abs/2010.02502): thực hiện thời gian suy luận trở thành khả năng xác định
- [阐明扩散模型的设计空间（Karras 等，2022）](https://arxiv.org/abs/2206.00364):统一审视各种扩散设计选择, là điểm tham khảo tốt nhất hiện tại
