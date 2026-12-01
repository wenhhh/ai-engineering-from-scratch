# स्वयं编码器与变分自编码器(ऑटोकोडर और वैरिएशनल ऑटोकोडर,VAE)

> सामान्य स्व-संपादक पहले संपीड़ित पुनः पुनर्निर्माण करे। यह याद करता है, लेकिन उत्पन्न नहीं करता है। एक तकनीक जोड़ें, अनिवार्य संपादक लगभग उच्च वितरण, प्राप्त करने में सक्षम है।$z = \mu + \sigma \cdot \epsilon$यह एक भारी पैरामीटर तकनीक है, जिससे आप 2026 में उपयोग करने वाले सभी संभावित स्थान विस्तार और प्रवाह के अनुरूप छवि मॉडल इनपुट एंडेड पर VAE के साथ हैं।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(प्रश्न)

784 像素 के MNIST संख्या को 16 个数编码 में संकुचित करना, फिर पुनर्निर्माण करना। आम स्व-संकदक के पुनर्निर्माण के औसत त्रुटि (Mean Square Error, MSE) बहुत अच्छा होगा, लेकिन कोडिंग अंतरिक्ष को 凸乱 करना।

आप वास्तव में क्या चाहते हैंः (क) 编码空间是可采用的,干净平滑的分布, जैसे कि विभिन्न समलैंगिक उच्चतर वितरण $\mathcal{N}(0, I)$;((ब) किसी भी नमूना को हल करने से उचित संख्या उत्पन्न हो सकती है;(c) 编码器 और编码器 में अभी भी अच्छी संपीड़न क्षमता है──三目标,一套架构,一个损失──

किंगमा ने 2013 में प्रस्तावित VAE को निम्नलिखित तरीके से हल कियाः प्रशिक्षण编码器输出*分布*$q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, KL 散度(Kullback लेबलर विभेदन, KL) दंडित किया जाएगा$\mathcal{N}(0, I)$, फिर से$q(z \mid x)$采样 $z$后解码──推理时丢弃编码器,采样 $z \sim \mathcal{N}(0, I)$नहीं हल किया गया है।

2026 में VAE  बहुत कम स्वतंत्र वितरण, क्योंकि शुद्ध छवि गुणवत्ता का विस्तार अधिक से अधिक हो गया है, लेकिन यह अभी भी सभी संभावित अंतरिक्ष विस्तार मॉडल (SD 1/2/XL/3、Flux、AudioCraft) के लिए पहली पसंद एडिटर है।

## 概念(कन्सेप्ट)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$,$\hat{x} = \text{decoder}(z)$, हानि = $\lVert x - \hat{x} \rVert^2$编码空间没有结构──

**VAE 编码器。**输出两个向量:$\mu(x)$$\log \sigma^2(x)$ इन्हें परिभाषित करें $q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$

**重参数化技巧（Reparameterization Trick）。**से $q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, उनमें से $\epsilon \sim \mathcal{N}(0, I)$  $z$$(\mu, \sigma)$                                                                                                                                                                                                                                                              `μ`和 $\sigma$

**损失。**证据下界(प्रमाण निचली सीमा,ELBO) में दो तत्व शामिल हैंः

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

 重建项将 $\hat{x}$推向 $x$, KL जनरल$q(z \mid x)$推向先验──两者相互制约──$\beta$小($<1$) समय के नमूने अधिक स्पष्ट हैं, लेकिन कोड स्पेस इतना उच्च नहीं है;$\beta$大($>1$) समय कोड अंतरिक्ष अधिक नियमन, लेकिन नमूना अधिक模糊──β-VAE(Higgins,2017)

**采样（Sampling）。**推理时抽取 $z \sim \mathcal{N}(0, I)$,प्रसारण के लिए एक बार, बिना किसी विस्तार के लिए एक बार,

```figure
vae-latent-grid
```

## 动手实现(यह निर्माण)

`code/main.py`न नम्पी या टॉर्च का उपयोग करके, एक माइक्रोटाइप VAE को प्राप्त किया जाता है। इनपुट आठ आयामों से प्राप्त आठ आयामों के संश्लेषण के लिए है।

### 第 1 步:编码器前向传播(चरण 1: आगे एन्कोडर)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

उपयोग $\log \sigma^2$और $\sigma$, नेटवर्क आउटपुट को अनियंत्रित करने के लिए सॉफ्ट प्लस का उपयोग करना हैः$\sigma \approx 0$时梯度消失) 

### 第 2 步:重参数化与解码(चरण 2: पुनःपरिमाण और डिकोड)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### 第 3 步:证据下界(चरण 3: ELBO)

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

 दो वितरण उच्च वितरण हैं, इसलिए KL के पास सटीक समापन समाधान है।                                                                                                                                                                                                                                                      

### 第 4 步:生成(चरण 4: उत्पन्न)

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

यह एक मॉडल का उत्पादन है,

## 常见陷(झपड़ा)

- **后验崩溃（Posterior Collapse）。**सीएएल को बहुत जोर से बढ़ावा दिया गया है।$q(z \mid x) \to \mathcal{N}(0, I)$, कारण$z$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x$                                                                                                                                                                                                                                                              $\beta=0$逐渐升至 1)、自由比特(Free Bits), या अपरक्रिय आयाम से KL 
- **样本模糊。**उच्चतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतरतर
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$开始逐步增加──
- **潜变量维度太小。**MNIST 16 维,ImageNet 2562 256 维,ImageNet 10242 2048 维. . . स्थिर विसारण के VAE को 512×512×3  संपीड़न के रूप में 64×64×4  (प्रत्येक किनारे नीचे आकार 8 गुना, अंतरिक्ष की मात्रा 64 गुना छोटा है; मार्ग से 3 变为 4, इसलिए कुल संख्या मूल्य कम लगभग 48 गुना) 

## 实际应用(इसे उपयोग करें)

2026 के लिए VAE 技术:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

潜空间扩散模型就是编码器和解码器之间放入扩散模型的 VAE──VAE 负责粗粒度压缩,扩散负责繁重工作──视频(VAE + 视频扩散 DiT) 和音频(Encodec + MusicGen Transformer) भी उसी मोड का पालन करते हैं──

## 交付成果(जहाज यह)

保存 `outputs/skill-vae-trainer.md`

技能输入: डेटा集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ) 调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$$\mathcal{N}(0, I))$)。

## 练习(अनुশীলन)

1. **简单。**`code/main.py`मध्य $\beta$改为 `0.01``0.1``1.0``5.0`记录最终重建 MSE 和 KL──对你的合成数据,哪个?$\beta$क्या यह सबसे अच्छा है?
2. **中等。**                                                                                                                                                                                                                                                              
3. **困难。**`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻找替换连续 $z$ तुलना करें एमएसई पुनर्निर्माण, रिपोर्ट में इस्तेमाल किया गया 

## 关键术语(की शर्तें)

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

## 生产说明:VAE 是扩散服务器最繁忙的路径(उत्पादन नोट: VAE एक प्रसारण सर्वर में सबसे गर्म पथ है)

Stable Diffusion/Flux/SD3 流水线 में, प्रत्येक अनुरोध को VAE 两次调用:编码一次 (编码一次) 图生图/局部重绘时),解码一次 (解码一次) `128×128×16`潜变量上采样回 `1024×1024×3` दो वास्तविक प्रभाव हैंः

- **切片或分块解码。** `diffusers`提供 `pipe.vae.enable_slicing()``pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$और $O(H \cdot W)$內存──消费级 GPU 处理 10242 及更高分辨率时必不可──
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE 以 fp32 发布,在 10242 及以上转变成 fp16 会*静默产生 NaN*。SDXL 提供`madebyollin/sdxl-vae-fp16-fix`, 务必优先选fp16-fix 版本或使用bf16──

## 延伸阅读( आगे पढ़ना)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文──
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): सबसे उन्नत छवि VAE。
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752): स्थिर विसारण; ए VAE 为编码器
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
