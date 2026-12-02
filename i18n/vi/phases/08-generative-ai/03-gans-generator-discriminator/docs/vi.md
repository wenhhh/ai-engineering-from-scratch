# 生成对抗网络:生成器与判别器(GANs  Generator vs. Discriminator)

> Goodfellow trong năm 2014 kỹ thuật là hoàn toàn nhảy qua mật độ. Hai mạng, một giả mạo, một nhận thức giả mạo; liên tục đối kháng, cho đến khi giả mạo không thể phân biệt. Nó dường như không hiệu quả, cũng thường thất bại.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Vấn đề)

变分自编码器 (Variational Autoencoder,VAE) 模糊, là vì các phân giải viên có một sai lầm trung bình của các phân giải viên.

Goodfellow's thoughts: Trình luyện phân loại $D(x)$区分真相图像与伪图像, tái tập tạo máy $G(z)$ lừa dối $D$$G$ng mất tín hiệu từ $D$Khi đó, tôi đã nhận ra những điều thật sự.$G$改进,信号也更新,追逐不断移动的目标―― Nếu hai mạng đều nhận,$G$Chỉ là chưa bao giờ viết ra`log p(x)`Trong trường hợp học tập phân phối dữ liệu.

Đây là đối kháng tập luyện (Minimx Game):

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

Năm 2026, tạo đối kháng mạng (Generative Adversarial Network, GAN) không còn là bộ tạo, phổ biến và phù hợp tiên tiến đã chiếm được 冠. Nhưng StyleGAN 2/3 vẫn là mô hình người rõ ràng nhất đã được giao; GAN 判辨器 được sử dụng như một bộ đào tạo phổ biến của * cảm giác mất) * Perceptual Loss) *; đối kháng đào tạo cũng hỗ trợ trên nhanh chóng đơn bước蒸(SDXL-Turbo、SD3-Turbo、LCM), để thực tế phổ biến để giao.

## 概念(The Concept)

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**   $z \sim \mathcal{N}(0, I)$映射为样本 $\hat{x}$△网络形似解码器 (全连接或转置卷积) ⋅

**判别器（Discriminator）$D(x)$。**将样本映射为标量概率 (或分数) ⋅真实 → 1, giả tạo → 0⋅

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$△真实=1、伪造=0 的二元交叉(Binary Cross-Entropy, BCE)
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$ Đó là Goodfellow 使用的*非和(Non-saturating) *形式;原始的 $\log(1 - D(G(z)))$Trong $D$n tự tin, làm cho độ cao biến mất.

**训练循环。** $D$更新一步,$G$更新一步,反复执行──

**为何有效。**Nếu$G$完美匹配 $p_{\text{data}}$- Tôi không biết.$D$Không thể tốt hơn so với dự đoán, chỉ có thể xuất ra ở đâu đó 0.5;$G$Không còn đạt được độ, đạt được cân bằng.

**为何失效。**模式崩(Mode Collapse;$G$找到 $D$无法识别一种模式后永远重复生成) 梯度消失($D$Học quá nhanh,$\log D$和) 、 training không ổn định( tỷ lệ học ̇批大小等 bất kỳ yếu tố nào) 

## 让 GAN 可用变体(Các biến thể làm cho GAN hoạt động)

| 年份 | 创新 | 解决办法 |
|------|------------|-----|
| 2015 | DCGAN | 卷积／反卷积、批归一化、LeakyReLU：首个稳定架构。 |
| 2017 | WGAN、WGAN-GP | 用 Wasserstein 距离与梯度惩罚替换 BCE，解决梯度消失。 |
| 2017 | 谱归一化（Spectral Normalization） | 对判别器施加 Lipschitz 界。2026 年判别器仍在使用。 |
| 2018 | Progressive GAN | 先训练低分辨率，再逐层增加。首次实现百万像素结果。 |
| 2019 | StyleGAN / StyleGAN2 | 映射网络与自适应实例归一化。固定领域照片级真实感的最先进方法。 |
| 2021 | StyleGAN3 | 无混叠、平移等变，2026 年仍是人脸金标准。 |
| 2022 | StyleGAN-XL | 有条件、感知类别、更大规模。 |
| 2024 | R3GAN | 用更强的正则化重塑方案；无需技巧即可处理 1024²。 |

```figure
gan-minimax
```

## 动手实现(Construit It)

`code/main.py`Trong một chiều hai cao kết hợp dữ liệu đào tạo GAN mô hình nhỏ. Các máy phát triển và phân định là một ẩn tầng đa tầng cảm nhận máy.

### 第 1 步:非和损失(Bước 1: mất mát không bão hòa)

Khi D cao độ tin sẽ G của giả thiết mô hình được định nghĩa là giả, nguyên thủy Goodfellow  mất mát $\log(1 - D(G(z)))$趋向 0──此时 G 的梯度基本为零,无法改进──非和形式 $-\log D(G(z))$Sự tăng trưởng của hành vi ngược lại:D  rất tự tin khi nó tăng lên nhanh chóng, vì G  cung cấp tín hiệu mạnh mẽ.

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### 第 2 步:生成器每更新步,判别器也更新一步(Bước 2: một bước phân biệt đối xử mỗi bước máy phát triển)

```python
for step in range(steps):
    # train D
    real_batch = sample_real(batch_size)
    fake_batch = [G(z) for z in sample_noise(batch_size)]
    update_D(real_batch, fake_batch)

    # train G
    fake_batch = [G(z) for z in sample_noise(batch_size)]  # fresh fakes
    update_G(fake_batch)
```

G 需要新生成的伪造样本,否则梯度已经过时了.

### 第 3 步:监测模式崩(Bước 3: xem cho chế độ sụp đổ)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

典型症状: một trong hai mô hình thực không còn được tạo ra nữa.

## 常见陷(Thân thủng)

- **判别器过强。**Tỷ lệ học tập của D giảm 2 đến 5 lần, hoặc gia nhập trường hợp/phần tiếng ồn.
- **生成器记住单个模式。**给 D 输入加噪音, sử dụng小批量判别层 (Minibatch Discrimination), hoặc改用 WGAN-GP。
- **批归一化泄漏统计量。**Thực đơn và giả mạo đơn vị đã trải qua cùng một đơn vị quy định:
- **钻起始分数的空子。**样本少时,弗雷歇起始距离(Fréchet Inception Distance,FID) với起始分数(Inception Score,IS) tiếng ồn rất lớn.
- **条件任务中的单次采样并不属实。**Bạn vẫn cần không phân loại máy hướng dẫn, CFG) quy mô, kỹ năng cắt và lấy lại, để có được các sản phẩm có sẵn.

## 实际应用( Sử dụng nó)

GAN 技术 năm 2026:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

GAN 清晰但领域狭──一旦领域扩展到照片、任意文本提示词、视频,就转向扩散──对抗技巧作为组件(感知损失、蒸)延续,而不是独立生成器──

## 交付成果(Ship It)

保存 `outputs/skill-gan-debugger.md` kỹ năng nhận thất bại GAN 运行情况(损失曲线、样本网格、数据集大小),输出按可能性排序的原因、单行修复措施和重跑方案──

## 练习(Các bài tập)

1. **简单。**用默认设置运行 `code/main.py`, tái thiết lập `D_LR = 5 * G_LR`Lãng trọng lượng của G có thể trở thành số thường xuyên?
2. **中等。**用 WGAN 损失替换 Goodfellow BCE:$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$, sẽ D 权重剪到`[-0.01, 0.01]`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
3. **困难。**Để mở rộng mô hình mẫu cho 2 chiều dữ liệu, các mô hình này được phân phối với 8 phân phối cao nhất.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成器（Generator） | “G” | 噪声到样本的网络，`G: z → x̂`。 |
| 判别器（Discriminator） | “D” | 区分真假的分类器 `D: x → [0, 1]`。 |
| 极小极大（Minimax） | “博弈” | 对联合目标执行 $\min_G \max_D$。 |
| 非饱和损失（Non-saturating Loss） | “修复方法” | G 使用 $-\log D(G(z))$，而非 $\log(1 - D(G(z)))$。 |
| 模式崩溃（Mode Collapse） | “G 只记住了一样东西” | 尽管数据多样，生成器只产生很少几种输出。 |
| WGAN | “Wasserstein” | 以推土机距离（Earth-Mover Distance）加梯度惩罚替换 BCE，梯度更平滑。 |
| 谱归一化（Spectral Norm） | “Lipschitz 技巧” | 限制 D 的权重范数以约束斜率，稳定训练。 |
| StyleGAN | “那个能用的” | 映射网络与自适应实例归一化（Adaptive Instance Normalization，AdaIN）；2026 年仍是顶尖人脸方案。 |

## 生产说明:单次推理是 GAN 的长期优势(Lưu ý sản xuất: suy luận một cú bắn là lợi thế lâu dài của GAN)

GAN không còn dẫn đầu về chất lượng mẫu được tạo ra trong lĩnh vực mở, nhưng chi phí lý luận vẫn dẫn đầu.

- **没有预填充和解码阶段。**Chỉ một lần thôi.$G(z)$前向传播──首词元时间(Time to First Token,TTFT)≈ 总延迟──
- **没有键值缓存（KV-cache）压力。**Tình trạng duy nhất là quyền trọng lượng.
- **连续批处理很简单。**Mỗi lần yêu cầu của các floating point vận chuyển số lần (FLOPs) là giống nhau và cố định, do đó để máy chủ đạt được mục tiêu chiếm đóng tỷ lệ lượng tĩnh thường tốt nhất, không cần phải vận hành trong điều chỉnh器.

Vì vậy, GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) là công nghệ chủ đạo năm 2026: giữ lại phân bố mô hình phân tán, sẽ làm cho dòng chảy phân tán từ 20 đến 50 bước bị nén lên 1 đến 4 lần trước để phân tán GAN 式.

## 延伸阅读(Vì tiếp tục đọc)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661):原始 GAN 论文。
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434):首个稳定架构──
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)Đúng rồi.
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957):谱归一化(SN)
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958):StyleGAN2。
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423):StyleGAN3。
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042):SDXL-Turbo:
