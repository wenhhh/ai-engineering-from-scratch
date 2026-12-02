# Bản lập trình tự lập trình và biến đổi bản lập trình tự lập trình (Autoencoders & Variational Autoencoders, VAE)

> Thông thường tự lập trình đầu tiên nén lại tái tạo. Nó nhớ, nhưng không tạo ra.$z = \mu + \sigma \cdot \epsilon$Kỹ thuật phân tích nặng này, cho phép bạn có VAE trên đầu vào vào năm 2026 với tất cả các mô hình hình ảnh có khả năng mở rộng và phù hợp.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(Vấn đề)

Để nén 784 像素 MNIST số lượng để chứa 16 个编码, sau đó tái tạo.

Bạn thực sự muốn: a) 编码空间 là có thể lấy được 干净平滑的分布, ví dụ:$\mathcal{N}(0, I)$;((b) 解码 bất kỳ mẫu nào có thể tạo ra số hợp lý;(c) 编码器 và 编码器 vẫn có khả năng nén tốt.

Kingma trong năm 2013 đề xuất VAE bằng cách giải quyết nó theo cách sau: train编码器输出*分布* $q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, dùng KL 散度 ((KullbackLeibler Divergence,KL) trừng phạt sẽ được phân phối ra phía trước $\mathcal{N}(0, I)$, từ lần nữa$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器, 采样$z \sim \mathcal{N}(0, I)$Không giải mã. KL  trừng phạt buộc phải có cấu trúc.

Năm 2026 VAE  rất ít giao dịch độc lập, vì chất lượng hình ảnh thuần túy đã được mở rộng vượt quá, nhưng nó vẫn là mô hình mở rộng không gian tiềm năng của SD 1/2/XL/3、Flux、AudioCraft (SD 1/2/XL/3、Flux、AudioCraft) ⋅ học hiểu VAE,就学懂你使用的每条图像流水线中看不见的第一层──

## 概念(The Concept)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$- Tôi không biết.$\hat{x} = \text{decoder}(z)$, mất mát = $\lVert x - \hat{x} \rVert^2$◊ 编码空间 không có cấu trúc.

**VAE 编码器。**输出 2 量:$\mu(x)$Với$\log \sigma^2(x)$ Chúng được định nghĩa$q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$

**重参数化技巧（Reparameterization Trick）。**Từ $q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, trong số đó $\epsilon \sim \mathcal{N}(0, I)$  $z$ $(\mu, \sigma)$Các hàm xác định cộng với tiếng ồn không tham số, độ có thể chảy qua`μ`和 $\sigma$

**损失。**证据下界(Dữ liệu Lower Bound, ELBO) bao gồm hai điều:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

重建项将 $\hat{x}$推向 $x$, KL sẽ$q(z \mid x)$推向先验──两者相互制约──$\beta$小($<1$(x) mô hình rõ ràng hơn, nhưng không gian mã không quá cao;$\beta$大($>1$(Higgins,2017) để điều chỉnh các tham số này được biết rộng rãi,并开启了解表示研究。

**采样（Sampling）。**推理时抽取 $z \sim \mathcal{N}(0, I)$, gửi vào giải mã trước hướng truyền.

```figure
vae-latent-grid
```

## 动手实现(Construit It)

`code/main.py`Không cần numpy hoặc ngọn đuốc, thực hiện một VAE nhỏ. Nhập vào là từ 8维双分量高斯混合分布抽取的八维合成数据.

### 第 1 步:编码器前向传播(Bước 1: mã hóa về phía trước)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

Sử dụng $\log \sigma^2$Không$\sigma$, để làm cho mạng xuất không bị ràng buộc$\sigma \approx 0$时梯度 biến mất) ⋅

### 第 2 步:重参数化与解码(Bước 2: tái định nghĩa và giải mã)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界(Bước 3: ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

Hai phân bố là phân bố cao, do đó KL có một giải pháp đóng cửa chính xác. Không cần số lượng积分. Năm 2026 vẫn có người giao dịch với Monte Carlo.

### 第 4 步:生成(Step 4: tạo ra)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

Đó là tạo mô hình, 5行代码.

## 常见陷(Thân thủng)

- **后验崩溃（Posterior Collapse）。**KL 项 quá mạnh mẽ thúc đẩy$q(z \mid x) \to \mathcal{N}(0, I)$, dẫn đến$z$Không mang lại nữa$x$◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎$\beta=0$渐渐升至 1) 、自由比特(Free Bits), hoặc đối với không hoạt động kích thước nhảy qua KL。
- **样本模糊。**高斯解码器似然意味着 MSE重建, nó là giá trị trung bình của các Bayes ở L2 dưới, trong khi một nhóm số hợp lý là giá trị trung bình của số模糊.
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$ bắt đầu tăng dần.
- **潜变量维度太小。**MNIST có thể sử dụng 16 维,ImageNet 2562 có thể sử dụng 256 维,ImageNet 10242 có thể sử dụng 2048 维── VAE của Stable Diffusion sẽ được nén 512×512×3 thành 64×64×4 ((( mỗi bên dưới采样 8 lần, không gian diện tích nén 64 lần; đường từ 3 变为 4, do đó tổng số lượng giảm khoảng 48 lần)。

## 实际应用( Sử dụng nó)

VAE 技术 năm 2026:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

Mô hình mở rộng không gian tiềm ẩn là mô hình mở rộng giữa các máy lập trình và máy giải mã.

## 交付成果(Ship It)

保存 `outputs/skill-vae-trainer.md`

技能输入: dữ liệu集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入)。输出:架构选择(普通/β/VQ/RVQ)、β 调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$Với$\mathcal{N}(0, I))$(■)

## 练习(Các bài tập)

1. **简单。**sẽ`code/main.py`Trung $\beta$改为 `0.01``0.1``1.0``5.0`记录最终重建 MSE 和 KL对你的合成数据,哪个?$\beta$Là người tốt nhất?
2. **中等。**将高斯解码器似然然换为伯努利似然(Bernoulli Có thể,交叉损失) 
3. **困难。**sẽ`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻换连续 $z$◊ So sánh tái xây dựng MSE, báo cáo đã sử dụng nhiều mã số

## 关键术语(Key Terms)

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

## 生产说明:VAE 是扩散服务器最繁忙的路径(Lưu ý sản xuất: VAE là con đường nóng nhất trong một máy chủ phân phối)

Trong Stable Diffusion/Flux/SD3 流水线, mỗi lần yêu cầu调用 VAE 两次:编码一次(图生图/局部重绘时),解码一次.`128×128×16`潜变量上采样回 `1024×1024×3`Có hai tác động thực tế:

- **切片或分块解码。** `diffusers`提供 `pipe.vae.enable_slicing()`Với`pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$Không$O(H \cdot W)$內存──消费级 GPU  xử lý 10242 及更高分辨率时必不可──
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转换成 fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`,务必优先 chọn fp16-fix 版本或使用 bf16。

## 延伸阅读(Vì tiếp tục đọc)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): hình ảnh tiên tiến nhất VAE。
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Stable Diffusion;以 VAE 为编码器──
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
