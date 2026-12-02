# Öz编码器与变分自编码器(Autoencoders & Variational Autoencoders,VAE)

> Normal kendi kodlayıcı önce baskı yeniden yeniden inşa edilmek için. O anı, ama üretmez.$z = \mu + \sigma \cdot \epsilon$Bu ağır parametreleme tekniği, 2026 yılında kullanılacak tüm potansiyel alan genişleme ve akışla uyumlu görüntü modellerinin giriş uçlarında VAE'ye sahip olmasını sağlar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(Problem)

784 像素 MNIST rakamını 16 个编码 içerir olarak sıkıştırmak, sonra yeniden inşa etmek. Normal kendi kodlayıcı yeniden inşa ortalama hatalar.

Gerçekten istediğin şey: a) 编码空间是可采用的,干净平滑的分布,例如各向同性高斯分布$\mathcal{N}(0, I)$Bu, bir sistemin en iyi bir şekilde oluşturulabilmesi ve bir şekilde bir sistemin daha daha daha daha daha daha iyi bir şekilde oluşturulabilmesi için kullanılabilir.

Kingma'nın 2013 yılında önerdiği VAE'nin aşağıdaki yöntemle çözülmesi:$q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, KL 散度(KullbackLeibler Divergence,KL) ceza dağıtılacak$\mathcal{N}(0, I)$, tekrar$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器,采样 $z \sim \mathcal{N}(0, I)$Not: KL 惩罚迫使编码空间具有结构──

2026 yılında VAE  çok az bağımsız teslimat, çünkü saf görüntü kalitesi çoktan yayıldı, ancak hala tüm potansiyel uzay yayılma modeli ((SD 1/2/XL/3、Flux、AudioCraft) için ilk seçilen kodlayıcıdır.

## 概念(Konsep)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$- Evet .$\hat{x} = \text{decoder}(z)$, kaybı = $\lVert x - \hat{x} \rVert^2$❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖

**VAE 编码器。**输出 iki 量:$\mu(x)$ile$\log \sigma^2(x)$                                                                                                                                                                                                                                                              $q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$- Evet.

**重参数化技巧（Reparameterization Trick）。**- Evet .$q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, içinden $\epsilon \sim \mathcal{N}(0, I)$Şimdi.$z$Evet .$(\mu, \sigma)$Bu, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenlik fonksiyonunun, bir dizi değişkenliğin, bir dizi değişkenliğin, bir dizi değişkenliğin, bir dizi değişkenliğin, bir dizi değişkenliğin, bir dizi değişkenliğin, bir dizi değişkenliğinin, bir dizi değişkenliğinin, bir dizi değişkenliğinin, bir dizi değişkenliğinin, bir dizi değişkenliğinin, bir parçasıdır.`μ`和 $\sigma$- Evet.

**损失。**证据下界(Evidence Lower Bound,ELBO) iki madde içerir:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

Yeniden inşa edilecek$\hat{x}$推向 $x$- Evet.$q(z \mid x)$推向先验──二者相互制约──$\beta$Küçük$<1$) zaman daha net bir şekilde, ama kodlama alanı o kadar yüksek değil;$\beta$Büyük$>1$) zaman kodlama alanı daha düzenli, ama örneği daha belirgin──β-VAE(Higgins,2017) bu düzenleme parametri geniş insan için bilin,并开启了解表示研究──

**采样（Sampling）。**推理时抽取 $z \sim \mathcal{N}(0, I)$, 送入解码器前向传播── sadece bir kez ön向传播, 代采样如扩散──

```figure
vae-latent-grid
```

## 动手实现(Build It)

`code/main.py`Numpy veya meşale kullanmayarak, küçük bir VAE gerçekleştirmek için girişi 8 farklı yönlü bir yapıtaşlama olarak yapılır. Bu, bir çok katlı algılama makinesi olan bir kodlayıcı ve çözücüdür.

### 第 1 步:编码器前向传播(Adım 1: kodlayıcı ileri)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

Kullanım$\log \sigma^2$Hayır.$\sigma$, net çıkışı kısıtlanmadan yaptırmak için softplus kullanmak:$\sigma \approx 0$时梯度消失) ⋅

### 第 2 步:重参数化与解码(Adım 2: yeniden ölçümleme ve çözme)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界(Adım 3: ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

İki dağılım da yüksek dağılımdır, bu nedenle KL'nin kesin bir kapalı çözümü vardır.

### 第 4 步:生成(Adım 4: oluştur)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

İşte bu model üretmek, beş kod.

## 常见陷(Şeytanlar)

- **后验崩溃（Posterior Collapse）。**KL'nin aşırı şiddetli bir hareketi var .$q(z \mid x) \to \mathcal{N}(0, I)$, neden oluyor$z$Bir daha taşımak zorunda değilsin.$x$Bu yüzden de bu kadar çok şey var.$\beta=0$逐渐升至 1) 、自由比特(Free Bits), veya KL 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜 〜
- **样本模糊。**Yüksek çözücü, MSE yeniden inşa edilmesi anlamına gelir, L2 altında olan Bayes'in en iyi çözümü ortalama değerdir, bir grup mantıklı sayıların ortalama değeri ise bulanık sayılardır.
- **β 过早过大。**见后验崩〜从 $\beta \approx 0.01$開始逐步增加──
- **潜变量维度太小。**MNIST 16 维可用,ImageNet 2562 256 维可用,ImageNet 10242可用 2048 维──Stable Diffusion  VAE 512×512×3 压缩为 64×64×4(每边下采样 8 倍,空间面积缩小 64 倍;通道从 3 变为 4,因此总数值减少约48 倍)

## 实际应用(Use It)

2026 yılının VAE 技术:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

潜空间扩散模型就是编码器与解码器之间放入扩散模型的 VAE──VAE 负责粗粒度压缩,扩散负责繁重工作──视频(VAE + 视频扩散 DiT) 和音频(Encodec + MusicGen Transformer) aynı modeli takip ediyor──

## 交付成果(Gemiş Yap)

保存 `outputs/skill-vae-trainer.md`- Evet.

技能输入:数据集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ)  调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$ile$\mathcal{N}(0, I))$)。

## 练习(Eğitimler)

1. **简单。**- Ben de .`code/main.py`Orta $\beta$改为 `0.01`- Evet.`0.1`- Evet.`1.0`- Evet.`5.0`▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽$\beta$En iyi mi?
2. **中等。**Bu nedenle, bir veriyi bir diğer veriye göre değerlendirmek için bir veriyi bir diğer veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre değerlendirmek için bir veriye göre göre göre göre göre değerlendirmek için bir değerlendirmek için bir değerlendirmek için bir veriye göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre göre
3. **困难。**- Ben de .`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻找替换连续 $z$◊ MSE yeniden inşa edilmesi ile karşılaştırıldığında, rapor kullanıldı ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊    ◊       ◊                                                                                                                                                                                                                                 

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

## 生产说明:VAE 是扩散服务器最繁忙的路径(Production note: VAE bir difüzyon sunucusunda en sıcak yoludur)

Stable Diffusion/Flux/SD3 流水线'de, her seferinde VAE 调用 两次:编码一次 (编码一次) 图生图/局部重绘时),解码一次 (解码一次)  在 10242 下,解码通常是整条流水线最大激活内存峰值,因为它把`128×128×16`潜变量上采样回 `1024×1024×3` İki gerçek etki vardır:

- **切片或分块解码。** `diffusers`提供 `pipe.vae.enable_slicing()`ile`pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$Hayır.$O(H \cdot W)$內存──消费级 GPU 处理 10242 及更高分辨率时必不可──
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转变成 fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`,务必优先选fp16-fix 版本或使用bf16──

## 延伸阅读(Daha Fazla Okumak)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): en gelişmiş görüntü VAE。
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Stable Diffusion; VAE olarak kodlayıcı olarak
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
