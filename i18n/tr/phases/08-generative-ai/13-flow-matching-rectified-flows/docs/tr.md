# 流匹配与整流流(Akış Düzeltme ve Düzeltme Akışları)

> 扩散模型从噪音沿曲路径走到数据,因此需要20至50 采样步骤――流匹配(Lipman等,2023) 与整流流(Liu等,2022) 训练直线路径──路径更直意味着步数更少、推理更快──Stable Diffusion 3、Flux.1、AudioCraft 2 都在 2024年转向流匹配──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题(Problem)

DDPM'nin ters yönü ise$\mathcal{N}(0, I)$DİM, 20 ila 50 belirleyici adımlara kadar sıkıştırılır.

Eğer modelin gürültüsünü veri yoluna doğru doğru yönlendirirsek,$t=1$- Ne ?$t=0$Bu, bir tek Euler'ın adımlarını doğrulamak için kullanılır.$x_1 \sim \mathcal{N}(0, I)$- Ne ?$x_0 \sim \text{data}$Bu, bir trenin en önemli kısmı.$v_\theta(x, t)$匹配时间导数,推理时积分──

整流流(Tüzeltilmiş Akış; Liu,2022) daha da ileri: 重流 (重流) 代拉直路径,让 ODE 逐步接近线性──两次重流后,两步采样器即可匹配 50 步 DDPM 质量──

## 概念(Konsep)

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### 直线流(Düz çizgi akışı)

定义:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

İçlerinden $x_0 \sim \text{data}$- Evet .$x_1 \sim \mathcal{N}(0, I)$ Bu düz çizginin boyunca zaman yönü bir adetdir:

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定義神经向量场 $v_\theta(x_t, t)$, onu uyarlamak için:

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

İşte bu.**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023)  training无需模拟,从不展开 ODE──只采样 $(x_0, x_1, t)$Ve geri döndü.

### 采样(Özleme)

推理时沿时间*反向*积分学习到的向量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

- Evet .$x_1 \sim \mathcal{N}(0, I)$開始,用 Euler 步降到 $t=0$- Evet.

### 整流流(Liu,2022)(Düzeltilmiş akış (Liu 2022))

Doğrudan çalışıyorum, ama öğrenme yolu aslında doğru değil, çünkü çok fazla.$x_0$Aynı kişiye görüntülenir.$x_1$, route会曲──整流的重流步骤:

1. UZ随机配对训练流模型 $v_1$- Evet.
2. - Ben de .$v_1$- Evet .$x_1$积分至落点 $x_0$, Tıpkı N için$(x_1, x_0)$- Evet.
3. Bu örneklerle birlikte eğitim yapın.$v_2$                                                                                                                                                                                                                                                              
4. Tekrarlıyorum.

實踐中,2重流可接近线性,实现2至4步推理──SDXL-Turbo、SD3-Turbo、LCM 都是從流匹配蒸而來的模型──

### Neden 2024 yılında resim alanında kazanmak için bu neden 2024 yılında kazanmak için

Üç neden:

1. **训练无需模拟**Bu, bir eğitim programı.
2. **损失几何更好**DDPM ε 损失在调度两端 SNR 差──
3. **推理更快**4'den 8'e kadar SDXL-Turbo kalitesine ulaşmak;

## 流匹配与 DDPM 的精确联系(Açış eşleşmesi vs DDPM  tam bağlantı)

Yüksek şartlı yolların ırk uyumluluğu, belirli bir ses düzeninin altında yayılma şeklinde oluşur.$x_t = \alpha(t) x_0 + \sigma(t) x_1$调度,流匹配就归原为 Stratonovich 重写的扩散,$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$高斯路径下两者代数等价

流匹配 getirilen yeni artış değeri hedef* netliğin* normal hızın) 、 daha net bir kayıp ve deneyin yüksek değeri olmayan eklemenin özgürlüğüdür.

```figure
normalizing-flow
```

## 动手实现(Build It)

`code/main.py`İki modoldaki yüksek karıştırma üzerinde bir akış uyumluluğu gerçekleştirmek.$v_\theta(x, t)$Bu, bir dizi farklı yönlü algılama makinesi ile yapılan bir ince inceleme yapımıdır.

### 第 1 步: training loss (Treining loss)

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

### 第 2 步:多步推理(Adım 2: Çok adımlı sonuç)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第 3 步:比较步数(Adım 3: Adım sayısını karşılaştır)

预期四步采样器已匹配二十步质量, bu gecikme için önemli bir anlam taşıyor.

## 常见陷(Şeytanlar)

- **时间参数化。**流匹用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $t \in [0, 1]$- Evet .$t=0$Evet, veriler.$t=1$Evet, sesli.$t \in [0, T]$- Evet .$t=0$Evet, veriler.$t=T$Bu sesli bir konu.
- **调度选择。**整流流直线是典型流匹配调度,但可用余弦或logit 正态(Logit-normal) t采样(SD3 如此),改善尺度覆盖──
- **重流成本。**Doğuştan ağırlıklı bir veri kümesi ile birlikte, her örnek bir kez tam olarak düşünülmelidir.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\epsilon$换成 $v$- ...$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$- Evet.

## 实际应用(Use It)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

2025-2026 yılları, yayılmaktan daha hızlı, neredeyse her zaman akışla uyumlu bir şekilde giderek artıyor.

## 交付成果(Gemiş Yap)

保存 `outputs/skill-fm-tuner.md` beceriler almayı genişletme biçiminde model kuralları, dönüşüm akışları uyumlandırma eğitim düzenlemesi:调度选择、时间采样分布(均/logit 正态) 、优化器、重流计划、目标步数、评估方案──

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, gerçek verilerin dağıtımına göre bir adım ile 20 adım karşılaştırıldığında ortalama hatalar (MSE)
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t$采样改为logit 正态(采样集中于 t 中部) ――Model质量是否提高?
3. **困难。**实现一次重流:积分第一个模型产生配对 $(x_0, x_1)$, in couplage on training second model, compare single step sample quality──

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

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(İstimate Not: Flux.1-schnell en hızlı akış eşleşme)

流匹配的生产胜利是Flux.1-schnell:将流匹配 DiT 蒸为 1至4推理步骤,保留Flux-dev 级质量。Niels's在8GB 机器运行中流笔记本是参考部署方案:T5 + CLIP 编码、量化MMDiT 去噪(schnell 4 步,dev 50 步)、VAE 解码──成本如下:

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

Doğum kuralları:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**Çeşitli büyük fabrikalar bu komployu teslim ediyor:SD3-Turbo(SD3 + 流 + 蒸)、Flux-schnell(Flux-dev + 整流流拉直)、CogView-4-Flash──纯扩散基模型只存于旧检查点──

## 延伸阅读(Daha Fazla Okumak)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003)- Evet.
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)- Evet.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3, büyük boyutlu tüm akım:
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797)• kapsamlılık ve genişleme için genel çerçeve
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469):扩散/流的单步蒸──
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042)Turbo 变体──
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/): üretim 流匹配。
