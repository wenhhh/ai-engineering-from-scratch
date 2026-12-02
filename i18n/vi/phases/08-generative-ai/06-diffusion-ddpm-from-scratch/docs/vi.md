# 扩散模型:从零实现 DDPM(Diffusion Models  DDPM từ đầu)

> Ho、Jain、Abbeel ((2020) đã đưa ra một giải pháp khó bỏ qua trong toàn bộ lĩnh vực: sử dụng hàng ngàn bước nhỏ để tăng âm thanh phá hủy dữ liệu, đào tạo một mạng lưới âm thanh dự đoán, tái tạo trong quá trình chuyển đổi ngược.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Vấn đề)

Anh cần$p_{\text{data}}(x)$Trong khi đó, các nhà nghiên cứu đã nghiên cứu các phương pháp học tập và các phương pháp học tập khác nhau để tìm hiểu về các phương pháp học tập.$\log p(x)$Các mô hình có thể được nhận ra như vậy; c) sinh ra đạt đến mức độ tiên tiến nhất.

Sohl-Dickstein 等(2015) đã đưa ra câu trả lời lý thuyết: định nghĩa từng bước thêm tiếng ồn của chuỗi Markov)$q(x_t \mid x_{t-1})$, tái tập ngược dây $p_\theta(x_{t-1} \mid x_t)$去噪──Ho、Jain、Abbeel(2020)说明损失可简化为一行:预测噪声,并理了数学推导──2020年它还只是新奇方法;2021年产生最先进样本;2022年成为稳定的扩散;2026年则已成为底层基础──

## 概念(The Concept)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**分 $T$个小步添加高的噪音. Sự biểu hiện đóng kín của nó, đó là nguyên nhân về toán học có thể xử lý, vẫn là phân bố cao:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

Trong số đó, đối với$\beta_t$调度 có $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$✿让 $\beta_t$Trong $T=1000$步中 từ 1e-4 线性 tăng lên 0.02,$x_T$Như vậy.$\mathcal{N}(0, I)$

**反向过程（Reverse Process）$p_\theta$。**Học tập dự đoán  tăng tiếng ồn$\epsilon_\theta(x_t, t)$ Định định $x_t$,按下式去噪音:

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

Trong số đó $\sigma_t$Vì vậy$\sqrt{\beta_t}$Hoặc học được cách khác biệt.$q(x_{t-1} \mid x_t, x_0)$解出 $x_{t-1}$,再将 $x_0$Thay vì đó là ước tính được thu được từ tiếng ồn.

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

Từ dữ liệu trong khi lấy$x_0$, tự chọn$t$, như vậy$\epsilon \sim \mathcal{N}(0, I)$, dùng cách đóng cửa để biểu diễn một lần tính toán với tiếng ồn$x_t$, rồi quay lại tiếng ồn. Một mất mát, không có chút bất lực, không có bất lực, không có kỹ năng phân tích nặng.

**采样（Sampling）。**Từ $x_T \sim \mathcal{N}(0, I)$开始,按 $t = T$Đến 1 代反向步骤,即完成.

## 为何有效 (Tại sao nó hoạt động)

3 trực giác:

1. **去噪容易，生成困难。**Trong $t=T$Khi dữ liệu là tiếng ồn, mạng phải giải quyết là một vấn đề đơn giản; trong$t=0$时网络只需清理少量像素──中间 $t$Vấn đề khó khăn, nhưng tất cả các mức độ lớn của mức độ tiếng ồn đều trải qua cùng trọng lượng.

2. **变相的分数匹配（Score Matching）。**Vincent ((2011) chứng minh, dự đoán tiếng ồn bằng giá ước tính $\nabla_x \log q(x_t \mid x_0)$,即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) sử dụng nó dọc theo độ mật độ, hình thành hướng tới khu vực có tỷ lệ cao có hướng dẫn随机游走。

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 每个时间步骤都有 KL 项. Sau khi sử dụng DDPM 参数化, các项 này được đơn giản hóa thành MSE 预测噪音 của một số 系 nhất định; Ho bỏ số 系, được gọi là 简单损失,质量反而*提高*。

```figure
diffusion-denoise
```

## 动手实现(Construit It)

`code/main.py`Thực hiện một chiều DDPM.$(x_t, t)$Và xuất hiện dự đoán tiếng ồn của các loại cảm nhận đa tầng nhỏ (MLP) ◊

### 第 1 步:正向调度的闭式形式(Bước 1: lịch trình tiến (chữ liệu đóng))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### Bước 2: Một lần lấy được`x_t`(Bước 2: mẫu x_t trong một lần chụp)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第 3 步:一次训练步骤(Bước 3: một bước đào tạo)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第 4 步:反向采样(Bước 4: lấy mẫu ngược)

```python
def sample(model, alpha_bars, T, rng):
    x = rng.gauss(0, 1)
    for t in range(T - 1, -1, -1):
        eps_hat = model_forward(model, x, t)
        beta_t = 1 - alphas[t]
        x = (x - beta_t / math.sqrt(1 - alpha_bars[t]) * eps_hat) / math.sqrt(alphas[t])
        if t > 0:
            x += math.sqrt(beta_t) * rng.gauss(0, 1)
    return x
```

Đối với 40 bước thời gian, 24 đơn vị MLP có một chiều, khoảng 200 vòng tập luyện được phân phối hỗn hợp hai mô hình.

## 时间条件(Công lý thời gian)

网络 cần biết đang làm gì với thời gian bước đi tiếng ồn.

- **正弦嵌入（Sinusoidal Embedding）。**类似Tranformator 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊经 MLP 后广播进网络──
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**Mỗi khối sẽ được đặt vào dự án để chuyển hướng/đá sát (đá sát)

玩具代码使用正弦嵌入再拼接──制作 U-Net 使用 FiLM──

## 常见陷(Thân thủng)

- **调度影响很大。**线性 $\beta$Đó là giá trị mặc định của DDPM, nhưng số lượng chuyển đổi đã bị trì hoãn trong thời gian chuyển đổi.
- **时间步嵌入容易出问题。**Sẽ bắt đầu$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入──
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**Trong vùng (trong vùng)$\epsilon$                                                                                                                                                                                                                                                              $v = \alpha \cdot \epsilon - \sigma \cdot x$(SDXL, SD3 và Flux đều sử dụng nó).
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$, rồi theo$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$△见第08 课──
- **1000 步太多。**生产使用去噪散隐式模型 (Denizing Diffusion Implicit Model,DDIM;20 至 50 步) 、DPM-Solver (DDPM-Solver) 、10 至 20 步) 、蒸 (DDD) ⋅ 1 至 4 步) ⋅见第 12 课──

## 实际应用( Sử dụng nó)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching,第 13 课) là những người cạnh tranh từ năm 2024 đến 2026 năm, thường được đưa ra dưới cùng chất lượng.

## 交付成果(Ship It)

保存 `outputs/skill-diffusion-trainer.md` kỹ năng nhận dữ liệu tập hợp và ngân sách tính toán,输出:调度(线性/余弦/sigmoid) 预测目标(ε/v/x) 步数、引导尺度、采样器类别和评估方案──

## 练习(Các bài tập)

1. **简单。**sẽ`code/main.py`T từ 40 改 thành 10 ⋅样本质量(输出可视化直方图) làm thế nào giảm?T 为多少时双模态结构崩?
2. **中等。**Từ ε 预测改成 v 预测, tái định hướng ngược向步骤,比较最终样本质量──
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$Để điều kiện, khi tập luyện với 10%  tỷ lệ bỏ nhãn, dùng mẫu$\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$   $w = 0, 1, 3, 7$时条件模式命中率──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 正向过程（Forward Process） | “加噪” | 破坏数据的固定马尔可夫链 $q(x_t \mid x_{t-1})$。 |
| 反向过程（Reverse Process） | “去噪” | 重建数据的学习链 $p_\theta(x_{t-1} \mid x_t)$。 |
| β 调度（β Schedule） | “噪声阶梯” | 每步方差，可以是线性、余弦或 sigmoid。 |
| α̅ | “Alpha bar” | 累积乘积 $\prod (1 - \beta)$；给出从 $x_0$ 得到 $x_t$ 的闭式形式。 |
| 简单损失（Simple Loss） | “噪声上的 MSE” | $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$；所有变分推导最终归于此。 |
| ε 预测（ε-prediction） | “预测噪声” | 输出所加噪声，标准 DDPM 做法。 |
| v 预测（V-prediction） | “预测速度” | 输出 $\alpha \cdot \epsilon - \sigma \cdot x$，跨 t 的条件性质更好。 |
| 去噪扩散概率模型（Denoising Diffusion Probabilistic Model，DDPM） | “那篇论文” | Ho 等，2020；线性 β、1000 步、U-Net。 |
| DDIM | “确定性采样器” | 非马尔可夫采样器，20 至 50 步，训练目标相同。 |
| 无分类器引导（Classifier-Free Guidance） | “CFG” | 混合条件和无条件噪声预测，强化条件控制。 |

## 生产说明:扩散推理的核心是步数(Lưu ý sản xuất: suy luận phân bố là một vấn đề đếm từng bước)

DDPM 论文运行 T=1000 个反向步骤――生产没有人这样做―― thực tế suy luận 都从三类策略中选择,每个类都可应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**DDIM(20 đến 50 步) 、DPM-Solver++(10 đến 20) 、UniPC(8 đến 16)  trực tiếp thay thế ngược chiều vòng,不动训练好 $\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**训练学生用更少步数匹配教师:渐进蒸(Progressive Distillation;2 → 1)、一致性模型(Công nhất mô hình;任意步数 → 1 đến 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 đến 10 倍延迟,但需要重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、TensorRT-LLM  扩散后端`xformers`/SDPA 注意力、bf16 权重──每步延迟约降低 2倍,可与 (1)、(2) 叠加──

Cuộc thảo luận về ngân sách của sản xuất dịch vụ mở rộng cũng giống như cuộc thảo luận trong văn học`num_steps × step_cost + VAE_decode`, 吞吐量为`batch_size × (num_steps × step_cost)^-1`△首词元时间(Time to First Token,TTFT) rất nhỏ (một bước); tương đương với mỗi输出词元时间(Time per Output Token,TPOT) của lượng là thời gian đáp ứng đầy đủ, vì hình ảnh người dùng nhìn thấy được tạo ra là một lần xuất hiện tất cả.

## 延伸阅读(Vì tiếp tục đọc)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585):超前的扩散论文──
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)DDPM:
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502)Đúng là, ít hơn.
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672):余弦调度、可学习方差──
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233):分类器引导。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)CFLG:
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364):统一符号,方案最清晰的.
