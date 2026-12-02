# 扩散模型:从零实现 DDPM(Difusion Models  DDPM from Scratch)

> Ho、Jain、Abbeel ((2020) tüm alanı terk etmek zor bir çözüm verdi: 1000 küçük adımlarla gürültü bozukluğu verileri ile, bir sinir ağı tahmin gürültüsü eğitimi, yeniden bir düşünce sırasında geri dönüş süreci.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Problem)

İhtiyacın var .$p_{\text{data}}(x)$Bu nedenle, bu programın temelinde, bir dizi yenilikçi ve yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizi yenilikçi eğitim programı oluşturmak için, bir dizilikçi bir program oluşturmak için, bir dizilikçi bir programı oluşturmak için, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizilim, bir dizi, bir dizilim, bir dizilim, bir dizilim, bir dizi, bir dizilim, bir dizi, bir dizilim, bir dizi, bir dizilim, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir dizi, bir, bir, bir$\log p(x)$Bu nedenle de benzer şekilde elde edilebilir.

Sohl-Dickstein et. (2015) teorik bir cevap verdi: Markov zinciri tanımlamak için adım adım yüksek sesli bir Markov zinciri eklemek)$q(x_t \mid x_{t-1})$, re-training反向链 $p_\theta(x_{t-1} \mid x_t)$去噪──Ho、Jain、Abbeel(2020)说明损失可简化为一行:预测噪声,并理了数学推导──2020年它还只是新奇方法;2021年产生最先进样本;2022年成为稳定的扩散;2026年则已成为底层基础──

## 概念(Konsep)

![DDPM：正向加噪，反向去噪](../assets/ddpm.svg)

**正向过程（Forward Process）$q$。**分 $T$个小步添加高的噪音──其闭式表达,也就是数学上可处理的原因,累积步骤中仍然高的分布:

```math
q(x_t \mid x_0) = \mathcal{N}\left( \sqrt{\bar{\alpha}_t} \cdot x_0, (1 - \bar{\alpha}_t) \cdot I \right)
```

Bu da bir şey.$\beta_t$调度有 $\bar\alpha_t = \prod_{s=1}^{t} (1 - \beta_s)$❖ 让 $\beta_t$- Evet .$T=1000$1e-4'ten 0.02'e yükseltildi.$x_T$Yaklaşık olarak.$\mathcal{N}(0, I)$- Evet.

**反向过程（Reverse Process）$p_\theta$。**Öğrenme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $\epsilon_\theta(x_t, t)$- Kesinlikle.$x_t$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

```math
x_{t-1} = \frac{1}{\sqrt{\alpha_t}} \cdot \left( x_t - \frac{\beta_t}{\sqrt{1 - \bar{\alpha}_t}} \cdot \epsilon_\theta(x_t, t) \right) + \sigma_t \cdot z
```

İçlerinden $\sigma_t$Çı$\sqrt{\beta_t}$Ya da öğrenmek için farklılıklar.$q(x_{t-1} \mid x_t, x_0)$Çıkış .$x_{t-1}$,再将 $x_0$                                                                                                                                                                                                                                                              

**训练损失。**

```math
L_{\text{simple}} = \mathbb{E}_{x_0, t, \epsilon} \left[ \left\lVert \epsilon - \epsilon_\theta\left( \sqrt{\bar{\alpha}_t} \cdot x_0 + \sqrt{1 - \bar{\alpha}_t} \cdot \epsilon, t \right) \right\rVert^2 \right]
```

Verilerden alıntı$x_0$, her zaman seçilir$t$- Evet .$\epsilon \sim \mathcal{N}(0, I)$Bir kez gürültüyle hesaplama yaparak açıklama yap .$x_t$Bir kayıp, bir sorun, bir sorun, bir sorun, bir sorun yok.

**采样（Sampling）。**- Evet .$x_T \sim \mathcal{N}(0, I)$Başlayın, basın$t = T$1 代反向步骤,即完成──

## Neden işe yarıyor?

Üçüncü görüş:

1. **去噪容易，生成困难。**- Evet .$t=T$DATA sadece gürültü, ağ basit bir sorun çözmek için; $t=0$时网络只需要清理少量像素──中间 $t$Sorunlar daha zor, ama tüm gürültü seviyelerinin büyük bir seviyesinde aynı ağırlık vardır.

2. **变相的分数匹配（Score Matching）。**Vincent ((2011) kanıt, tahmin sesleri tahmin değerine $\nabla_x \log q(x_t \mid x_0)$,即*分数(Score) *。反向随机微分方程(Stochastic Differential Equation,SDE) tarafından yoğunluk derecesi üzerinde yürütülür, yüksek olasılıkla bölgeye doğru yönlendirilir.

3. **证据下界（Evidence Lower Bound，ELBO）简化为均方误差（Mean Squared Error，MSE）。**完整变分下界 her zaman aşamasında KL 项 vardır. DDPM 参数化 uygulandıktan sonra, bu 项lerin basitleştirilmesi belirli bir 系ye sahip gürültü öngörü MSE; Ho 掉系ye, 简单损失,质量反而*提高* olarak adlandırılır.

```figure
diffusion-denoise
```

## 动手实现(Build It)

`code/main.py`实现一维 DDPM──数据是双模态混合分布──网络是接收 $(x_t, t)$Ve çıkış öngörülmüş gürültü biçimindeki çok katlı algılama makinesi (MLP) ◊

### 第 1 步:正向调度的闭式形式(Adım 1: ileriye doğru program (kapalı form))

```python
betas = [1e-4 + (0.02 - 1e-4) * t / (T - 1) for t in range(T)]
alphas = [1 - b for b in betas]
alpha_bars = []
cum = 1.0
for a in alphas:
    cum *= a
    alpha_bars.append(cum)
```

### İkinci adım: Bir kez alın.`x_t`(Adım 2: bir çekimde x_t örneği)

```python
def forward_sample(x0, t, alpha_bars, rng):
    a_bar = alpha_bars[t]
    eps = rng.gauss(0, 1)
    x_t = math.sqrt(a_bar) * x0 + math.sqrt(1 - a_bar) * eps
    return x_t, eps
```

### 第 3 步:一次训练步骤(Adım 3: bir eğitim adımı)

```python
def train_step(x0, model, alpha_bars, rng):
    t = rng.randrange(T)
    x_t, eps = forward_sample(x0, t, alpha_bars, rng)
    eps_hat = model_forward(model, x_t, t)
    loss = (eps - eps_hat) ** 2
    return loss, gradient_step(model, ...)
```

### 第4 步:反向采样(Adım 4: ters örnekleme)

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

40 zaman aşamasında 24 adet MLP'nin bir boyutlu sorunu, yaklaşık 200 adet eğitim döngüsü için iki biçimli karışık dağılım vardır.

## 时间条件(Saat koşullaması)

网络需要知道正在对什么时间步行走噪音的.

- **正弦嵌入（Sinusoidal Embedding）。**类似变压器 位置编码──$\text{embed}(t) = [\sin(t/\omega_0), \cos(t/\omega_0), \sin(t/\omega_1), \ldots]$◊ MLP 后广播进网络──
- **FiLM／组归一化条件控制（Group-norm Conditioning）。**Her blok, bir projeye yerleştirilir.

玩具代码正弦嵌入再拼接──制作 U-Net 使用 FiLM──

## 常见陷(Şeytanlar)

- **调度影响很大。**线性 $\beta$DDPM 默认值,但余弦调度(Nichol 与 Dhariwal,2021)
- **时间步嵌入容易出问题。**Başlangıç$t$作为浮点数输入在一维玩具中可行,图像中不行;始终使用恰当嵌入──
- **v 预测与 ε 预测（V-prediction vs ε-prediction）。**Çevre bölgesi içinde (çok küçük veya çok büyük)$\epsilon$                                                                                                                                                                                                                                                              $v = \alpha \cdot \epsilon - \sigma \cdot x$) daha sabit;SDXL、SD3、Flux hepsi kullanıyor.
- **无分类器引导（Classifier-Free Guidance，CFG）。**推理时计算条件与无条件 $\epsilon$Sonra da$\epsilon_{\text{cfg}} = (1 + w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$混合,$w \approx 3\text{-}7$△见第08 课──
- **1000 步太多。**生产使用去噪散隐式模型 (Difusion Implicit Model,DDIM;20 至 50 步) 、DPM-Solver (DPM-Solver) 、10 至 20 步) 、蒸 (蒸) 、1 至 4 步) 、见第 12 课──

## 实际应用(Use It)

| 用途 | 2026 年典型技术栈 |
|------|-----------------------|
| 图像像素空间扩散（小型、玩具） | DDPM + U-Net |
| 图像潜空间扩散 | VAE 编码器 + U-Net 或扩散 Transformer（Diffusion Transformer，DiT；第 07 课） |
| 视频潜空间扩散 | 时空 DiT（Sora、Veo、WAN） |
| 音频潜空间扩散 | Encodec + 扩散 Transformer |
| 科学（分子、蛋白质、物理） | 等变扩散（Equivariant Diffusion；EDM、RFdiffusion、AlphaFold3） |

扩散是通用生成骨干──流匹配(Flow Matching,第 13 课) is 2024-2026 yıllarındaki yarışçılar, aynı kalitede genellikle daha hızlı olarak düşünülür.

## 交付成果(Gemiş Yap)

保存 `outputs/skill-diffusion-trainer.md` beceriler alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi ve bilgi alım, bilgi alım, bilgi ve bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım ve bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi alım, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, bilgi, egitim, bilgi, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, egitim, eg

## 练习(Eğitimler)

1. **简单。**- Ben de .`code/main.py`T 40'dan 10'a değişir.
2. **中等。**预测改成 v 预测, yeniden yönlendirme, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测, 预测 预测, 预测, 预测, 预测 预测 预测 预测 预测 预测 预测 预测
3. **困难。**加入 CFG──以类别标签 $c \in \lbrace 0, 1 \rbrace$Şartlı olarak, eğitim sırasında %10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $\epsilon = (1+w) \cdot \epsilon_{\text{cond}} - w \cdot \epsilon_{\text{uncond}}$                                                                                                                                                                                                                                                              $w = 0, 1, 3, 7$时条件模式命中率──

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

## 生产说明:扩散推理的核心是步数(İşlem notu: difüzyon çıkarımı bir adım sayım sorunu)

DDPM 论文运行 T=1000 个反向步骤――生产没有人这样做――实际推理都从三类策略中选,每个类都可应对生产问题延迟来自哪里:

1. **更快采样器，同一模型。**DDIM(20 ~ 50 步) 、DPM-Solver++(10 ~ 20) 、UniPC(8 ~ 16)  Direct substitute反向循环,不动训练好 $\epsilon_\theta$权重──延迟降低 20 至 50 倍──
2. **蒸馏（Distillation）。**訓練学生用更少步数匹配教师:渐进蒸(Progressive Distillation;2 → 1)、一致性模型(Konsistenlik Modelleri;任意步数 → 1 至 4)、LCM、SDXL-Turbo、SD3-Turbo──再降低 5 至 10 倍延迟,但需重新训练──
3. **缓存与编译。** `torch.compile(unet, mode="reduce-overhead")`、TensorRT-LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `xformers`/SDPA dikkat力、bf16 权重──每步延迟约降低 2倍,可与 (1)、(2) 叠加──

Ürün genişleme servisinin bütçe tartışması ile literatürde büyük dil modelleri (LLM) tartışması aynı:延迟为`num_steps × step_cost + VAE_decode`, 吞吐量为`batch_size × (num_steps × step_cost)^-1`△首词元时间 (TTFT) 很小(一步);相当于每输出词元时间 (Total Time Per Output Token, TPOT) △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △

## 延伸阅读(Daha Fazla Okumak)

- [Sohl-Dickstein 等（2015）：利用非平衡热力学进行深度无监督学习（Deep Unsupervised Learning using Nonequilibrium Thermodynamics）](https://arxiv.org/abs/1503.03585):超前的扩散文──
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)DDPM.
- [Song、Meng、Ermon（2021）：去噪扩散隐式模型（Denoising Diffusion Implicit Models）](https://arxiv.org/abs/2010.02502)Daha az bir adım var.
- [Nichol 与 Dhariwal（2021）：改进 DDPM（Improved DDPM）](https://arxiv.org/abs/2102.09672)Üssün düzeni, farklılıkları öğrenmek.
- [Dhariwal 与 Nichol（2021）：扩散模型在图像合成上击败 GAN（Diffusion Models Beat GANs on Image Synthesis）](https://arxiv.org/abs/2105.05233):分类器引导。
- [Ho 与 Salimans（2022）：无分类器扩散引导（Classifier-Free Diffusion Guidance）](https://arxiv.org/abs/2207.12598)- Evet.
- [Karras 等（2022）：阐明基于扩散的生成模型设计空间（Elucidating the Design Space of Diffusion-Based Generative Models，EDM）](https://arxiv.org/abs/2206.00364)En net bir çözüm.
