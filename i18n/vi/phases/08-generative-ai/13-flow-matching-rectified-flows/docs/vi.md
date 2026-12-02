# 流匹配与整流流(Tương thích dòng chảy & Tương thích dòng chảy)

> Mô hình phổ biến từ đường đi theo tiếng ồn đến dữ liệu, do đó cần 20 đến 50 bước lấy mẫu.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题(Vấn đề)

Quá trình ngược của DDPM là từ$\mathcal{N}(0, I)$Trở lại 1000 bước phân bố dữ liệu theo thời gian. Ddim sẽ được nén thành 20 đến 50 bước xác định. Bạn nghĩ ít hơn, tốt nhất là một bước.

Nếu có thể làm cho tiếng ồn của mô hình đến đường dữ liệu trở thành * đường thẳng*, từ $t=1$Đến$t=0$của đơn lẻ Euler 步就可行──流匹配(Flow Matching) trực tiếp như thế cấu trúc:定义从 $x_1 \sim \mathcal{N}(0, I)$Đến$x_0 \sim \text{data}$                                                                                                                                                                                                                                                              $v_\theta(x, t)$匹配时间导数,推理时积分──

整流流(Triều chỉnh dòng chảy;Liu,2022) 更多:通过重流(Reflow) 代拉直路径,让 ODE 逐步接近线性──两次重流后,两步采样器即可匹配 50 步 DDPM质量──

## 概念(The Concept)

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### 直线流(Triệu thẳng)

定义:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

Trong số đó $x_0 \sim \text{data}$- Tôi không biết.$x_1 \sim \mathcal{N}(0, I)$                                                                                                                                                                                                                                                              

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定义神经向量场 $v_\theta(x_t, t)$, tập hợp nó phù hợp với số liệu:

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

Đó là điều đó.**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023)  training无需模拟,从不展开 ODE──只采样 $(x_0, x_1, t)$Và quay lại.

### 采样(Phác mẫu)

推理时沿时间*反向*积分学习到的向量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

Từ $x_1 \sim \mathcal{N}(0, I)$开始,用 Euler 步降到 $t=0$

### 整流流(Liu,2022)(Triệu lượng được sửa đổi (Liu 2022))

Đường trực chảy hiệu quả, nhưng cách học được thực sự không phải là thẳng, vì rất nhiều.$x_0$Có thể chiếu đến cùng một $x_1$,路径会曲──整流流的重流步骤:

1. Sử dụng theo thời gian để tập luyện$v_1$
2. sẽ$v_1$Từ $x_1$积分至落点 $x_0$, mẫu N đối với$(x_1, x_0)$
3. Trong những bài tập trên các ví dụ$v_2$                                                                                                                                                                                                                                                              
4. Đổi lại

Trong thực tế, 2 lần tải có thể tiếp cận với đường dẫn, thực hiện 2 đến 4 bước suy luận.

### Tại sao 2024 năm trong lĩnh vực hình ảnh thắng ra?

Ba lý do:

1. **训练无需模拟**: training không mở ODE, thực hiện đơn giản
2. **损失几何更好**: đường thẳng của tín hiệu tiếng ồn比(Signal-to-Noise Ratio,SNR) phù hợp, trong khi DDPM ε 损失在调度两端SNR 差──
3. **推理更快**4: 8 bước đạt chất lượng SDXL-Turbo;加一致性蒸可完成.

## 流匹配与 DDPM 的精确联系(Tình kết dòng chảy so với DDPM  kết nối chính xác)

Các đường dẫn cao ốc điều kiện là * ưa thích âm thanh cụ thể dưới độ ưa thích âm thanh cụ thể.$x_t = \alpha(t) x_0 + \sigma(t) x_1$调度,流匹配就还原为 Stratonovich 重写的扩散,$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$高斯路径下两者代数等价

Giá trị gia tăng mới của sự phù hợp là sự mất mát của mục tiêu * độ rõ ràng *(tốc độ bình thường) 、 hơn sạch, cũng như tự do của thử nghiệm không cao hơn.

```figure
normalizing-flow
```

## 动手实现(Construit It)

`code/main.py`Trong hai mô hình cao ốc hỗn hợp để đạt được một chiều phù hợp.$v_\theta(x, t)$là sử dụng các mô hình cảm nhận đa tầng của đào tạo trực tuyến ︎ MLP (︎) ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

### 第 1 步: training损失 (Phase 1: mất tập)

```python
def train_step(x0, net, rng, lr):
    x1 = rng.gauss(0, 1)
    t = rng.random()
    x_t = t * x1 + (1 - t) * x0
    target = x1 - x0
    pred = net_forward(x_t, t)
    loss = (pred - target) ** 2
    # backprop + update
```

### 第 2 步:多步推理(Bước 2: kết luận đa bước)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第 3 步:比较步数(Bước 3: so sánh số bước)

预期四步采样器已匹配二十步质量, điều này đối với sự chậm trễ có ý nghĩa lớn.

## 常见陷(Thân thủng)

- **时间参数化。**流匹配 $t \in [0, 1]$- Tôi không biết.$t=0$Đó là dữ liệu,$t=1$                                                                                                                                                                                                                                                              $t \in [0, T]$- Tôi không biết.$t=0$Đó là dữ liệu,$t=T$                                                                                                                                                                                                                                                              
- **调度选择。**整流流直线是典型流匹配调度,但可用余弦或logit 正态(Logit-normal) t采样(SD3 如此), cải thiện quy mô覆盖。
- **重流成本。**Tạo ra dòng chảy nặng phụ thuộc vào tập dữ liệu, mỗi mẫu cần được xem xét hoàn toàn một lần.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**Trong tập hợp trực tuyến$\epsilon$换成 $v$- Có thể là:$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$

## 实际应用( Sử dụng nó)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

2025 đến 2026 năm bài báo nói rằng  hơn phổ biến nhanh hơn, gần như luôn luôn là dòng phù hợp với sự phát triển.

## 交付成果(Ship It)

保存 `outputs/skill-fm-tuner.md` kỹ năng nhận phổ biến mô hình quy mô, chuyển thành dòng phù hợp đào tạo định vị:调度选择、时间采样分布(均/logit 正态) 、优化器、重流计划、目标步数、评估方案。

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, so sánh một bước với hai mươi bước so với phân bố dữ liệu thực sự sai lầm trung bình (MSE)
2. **中等。**Từ trung bình$t$采样改为logit 正态(采样集中于 t 中部) ――¿Mẫu chất lượng có được cải thiện không?
3. **困难。**实现一次重流:积分第一个模型产生配对 $(x_0, x_1)$, trong tập luyện trên phối hợp mô hình thứ hai, so sánh chất lượng mô hình đơn bước.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 流匹配（Flow Matching） | “直线扩散” | 训练 $v_\theta(x, t)$ 沿插值路径匹配 $x_1 - x_0$。 |
| 整流流（Rectified Flow） | “重流” | 拉直已学习流的迭代过程。 |
| 速度场（Velocity Field） | “v_θ” | 模型输出，即移动 $x_t$ 的方向。 |
| 直线插值（Straight-line Interpolant） | “路径” | $x_t = (1-t) \cdot x_0 + t \cdot x_1$；目标导数很简单。 |
| Euler 采样器（Euler Sampler） | “一阶 ODE 求解器” | 最简单积分器，路径直时效果好。 |
| logit 正态 t（Logit-normal t） | “SD3 采样” | 将 $t$ 采样集中到梯度最强的中间值。 |
| 一致性蒸馏（Consistency Distillation） | “单步采样器” | 训练学生将任意 $x_t$ 直接映射到 $x_0$。 |
| 速度 CFG（CFG with Velocity） | “v-CFG” | $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$；同一技巧，新变量。 |

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(Lưu ý sản xuất: Flux.1-schnell là dòng chảy phù hợp với tốc độ nhanh nhất của nó)

流匹配的生产胜利是Flux.1-schnell:将流匹配DiT 蒸为1至4 推理步骤,保留Flux-dev 级质量。Niels的在8GB 机器运行Flux笔记本是参考部署方案:T5 + CLIP 编码、量化MMDiT 去噪音(schnell 4 步,dev 50 步)、VAE 解码──成本如下:

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

Quy tắc sinh sản:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**Các nhà sản xuất đều giao dịch:SD3-Turbo(SD3 + 流 + 蒸) ✓Flux-schnell(Flux-dev + 整流流拉直) ✓CogView-4-Flash──纯扩散基模型仅存旧检查点──

## 延伸阅读(Vì tiếp tục đọc)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003):整流流──:
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)Đúng là đúng.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3, quy mô lớn toàn bộ dòng chảy:
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797): bao gồm dòng phù hợp với việc mở rộng khung chung.
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469):扩散/流的单步蒸──
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042): Turbo 变体──
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/): sản xuất dòng匹配
