# 生成模型:分类与历史(Generatif Modeller  Taksonomi & Tarih)

> Resim, metin, video ve 3D modeller her biri beş büyük sınıfın birinde yer alabilir.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2（机器学习基础），阶段 3（深度学习核心），阶段 7 · 14（Transformer）
**Time:** ~45 分钟

## 问题(Problem)

生成模型 (Generative Model) sadece bir şey yap: bilinmeyen dağılımdan verilmek$p_{\text{data}}(x)$Çekilen eğitim örneği, çıkış aynı dağılımdaki yeni örneğinden geliyor.

Zorluklar$p_{\text{data}}$Çevreye milyonlarca boyut var. 512x512 RGB  görüntü yaklaşık 786k 维), örnekler çok zayıf bir ırmak şeklinde paylaşılan, ancak 10M 个例しかあり。 şiddet tahmin yoğunluğu umudu yok。 her tür üretim modeli kırılma içindedir: bir zorluğu biraz daha kolay bir zorluğa dönüştürmek。

Son 12 yılda beş çeşit yöntem kalmıştır. Her türlü yöntemin kırılmasını öğrenmek, bazı görevlerde neden başarılı olduklarını, diğer görevlerde neden başarısız olduklarını anlamak için kullanılır.

## 概念(Konsep)

![生成模型的五大类：按建模对象分类](../assets/taxonomy.svg)

**1. 显式密度，可精确计算（Explicit Density, Tractable）。**- Ben de .$\log p(x)$写成实际可计算的求和──自归模型(Autoregressive Model,如PixelCNN、WaveNet、GPT)分解 $p(x) = \prod_i p(x_i \mid x_{<i})$△归一化流(Normalize Flow,如RealNVP、Glow) 简单基分布的可逆变换构造 $p(x)$△优点:精确似然、清晰的训练损失──缺点:自归推理是串行的(长序列慢),流需要可逆架构(限制架构选择)

**2. 显式密度，近似计算（Explicit Density, Approximate）。**Çı$\log p(x)$构建证据下界(Evidence Lower Bound,ELBO)并优化它──变分自编码器(Variational Autoencoder,VAE;Kingma,2013) 采用带变分后验的编码器与解码器──扩散模型(Difusion Model,如DDPM;Ho,2020) 训练去噪器,隐式优化加权 ELBO──扩散是 2026年图像、视频和3D 的主流骨干──

**3. 隐式密度（Implicit Density）。**完全跳过密度;学习产生样本的生成器 $G(z)$Ve gerçekleri ayırt eden sahte bir yargılayıcı .$D(x)$▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽ ▽    ▽ ▽    ▽ ▽   ▽ ▽     ▽     ▽ ▽   ▽                                                                        

**4. 基于分数／连续时间（Score-based / Continuous-time）。**直接学习对数密度梯度 $\nabla_x \log p(x)$,即分数(Score) ・Song与Ermon(2019)证明分数匹配(Score Matching) will spread推广为随机微分方程(Stochastic Differential Equation,SDE) ・流匹配(Flow Matching;Lipman,2023) is 2024 to 2026 yılın热门方法:训练无需模拟、路径更直,采样比DDPM 快 4 至 10 倍。Stable Diffusion 3、Flux、AudioCraft 2 都使用流匹配──

**5. 离散编码上的词元自回归（Token-based Autoregressive）。**Vector Quantized VAE, VQ-VAE) veya残差量化器 yüksek düzeyde veriyi kısa bir boş sözcüklere sıkıştırmak için, yeniden kullanmak için Transformer 建模序列──Parti、MuseNet、AudioLM、VALL-E 和 Sora'nın parçaları 分词器都采用此法──这是第1类加上学习得到的分词器──Tokenizer)──

## 简史(Kısa bir tarih)

| 年份 | 模型 | 重要意义 |
|------|-------|-----------------|
| 2013 | VAE（Kingma） | 首个具有可用训练损失的深度生成模型。 |
| 2014 | GAN（Goodfellow） | 隐式密度，无需似然，却生成了惊人清晰的样本。 |
| 2015 | DRAW、PixelCNN | 序列式图像生成。 |
| 2017 | Glow、RealNVP | 可逆流；用深层模型计算精确似然。 |
| 2017 | Progressive GAN | 首次生成百万像素人脸。 |
| 2019 | StyleGAN / StyleGAN2 | 在人脸这一领域，照片级真实感仍难以超越。 |
| 2020 | DDPM（Ho） | 扩散走向实用。 |
| 2021 | CLIP、DALL-E 1、VQGAN | 文生图进入主流。 |
| 2022 | Imagen、Stable Diffusion 1、DALL-E 2 | 潜空间扩散加文本条件成为普及能力。 |
| 2022 | ControlNet、LoRA | 精细控制预训练扩散模型。 |
| 2023 | SDXL、Midjourney v5、流匹配（Flow Matching） | 扩大规模并改善训练动力学。 |
| 2024 | Sora、Stable Diffusion 3、Flux.1 | 视频扩散；流匹配胜出。 |
| 2025 | Veo 2、Kling 1.5、Runway Gen-3、Nano Banana | 生产级视频。 |
| 2026 | 一致性（Consistency）与整流流（Rectified Flow） | 从扩散骨干实现单步采样。 |

## 五问初(Binç sorunun seçimi)

Yeni bir model oluşturma çalışmalarını görünce önce aşağıdaki beş soruya cevap ver, yeniden okuyun.

1. **建模对象是什么？**像素、潜变量、离散词元、3D 高斯、网格,还是波形?
2. **密度是显式还是隐式？**Yazar mı yazmış?$\log p(x)$- Ne ?
3. **采样一次完成还是迭代完成？**代, daha yavaş düşünmeyi ifade eder; 代 genellikle karşı karşı antrenman veya boğulmayı ifade eder.
4. **条件是无条件、类别、文本、图像，还是姿态？**Bu, yapıların kaybını ve yapıların yıkımını belirler.
5. **评估采用弗雷歇起始距离（Fréchet Inception Distance，FID）、CLIP 分数、起始分数（Inception Score，IS）、人类偏好，还是任务准确率？**Her türde bilinen bir başarısızlık modeli vardır.

Bu aşamada her ders bu beş soruya yeniden cevap verecek.

```figure
autoencoder-bottleneck
```

## 动手实现(Build It)

Bu ders kodunun hafif bir görüntülenmesi: üç oyuncak yöntemi kullanmakla (nükleer yoğunluk, ayrıştırılmış düz düz çizim, yakın zamanda örnekleme biçimleri) bir ekran üzerinde baskı yapılabilecek bir konuyla ilgili açık ve gizli yoğunluk arasındaki farkı açıklığa kavuşturmak için örneklere uygun bir yüksek karıştırılmış dağılımdan.

运行  İşlem`code/main.py`❖ İki modelli yüksek karıştırılmış dağıtımdan 2000 numune çıkarıp basın:

```text
explicit density (histogram): p(x in [-0.5, 0.5]) ≈ 0.38
approximate density (KDE):     p(x in [-0.5, 0.5]) ≈ 0.41
implicit (nearest-sample gen): 20 new samples printed, no p(x)
```

Dikkat: Önceki iki yöntem bu noktanın ortaya çıkma olasılığının ne kadar yüksek olduğunu sormanıza izin verir.

## 实际应用(Use It)

2026 yılında, hangi görevler kullanılacak?

| 任务 | 最佳类别 | 原因 |
|------|-------------|-----|
| 窄领域照片级人脸 | StyleGAN 2/3 | 仍然最清晰，推理最快。 |
| 通用文生图 | 潜空间扩散（Latent Diffusion）与流匹配 | SD3、Flux.1、DALL-E 3。 |
| 快速文生图 | 整流流与蒸馏（Distillation） | SDXL-Turbo、SD3-Turbo、LCM。 |
| 文生视频 | 扩散 Transformer 与流匹配 | Sora、Veo 2、Kling。 |
| 语音与音乐 | 基于词元的自回归（AR；AudioLM、VALL-E、MusicGen）或流匹配（AudioCraft 2） | 离散词元可低成本扩展。 |
| 3D 场景 | 高斯泼溅（Gaussian Splatting）拟合与扩散先验 | 3D-GS 用于重建，扩散用于新视角。 |
| 密度估计（不采样） | 流（Flow） | 唯一具有精确 $\log p(x)$ 的类别。 |
| 仿真／物理 | 流匹配、分数 SDE | 直线路径、平滑向量场。 |

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-model-chooser.md`- Evet.

Bu becerilerle görevlerin tanımlanması, çıkışı: 1) kullanılması gereken model sınıfları, 2) üç açık program ve üç yönetim programının sıralama listesi, 3) olası başarısızlık modellerini, 4) hesaplama ve zaman bütçesini düşünmesi gerekir.

## 练习(Eğitimler)

1. **简单。**判断以下五款产品的模型类别与骨干:ChatGPT image、Midjourney v7、Sora、Runway Gen-3、ElevenLabs──证据应来自公开技术报告──
2. **中等。**Yarın hazırlıklı okuyucular için yazılan makale, yayılmaya oranla 100 kat daha hızlı olduğunu iddia ediyor.
3. **困难。**選一個关注的领域 (如蛋白质结构、CAD、分子、轨迹)  Bu alanın en gelişmiş olduğu için 選一個关注的領域 (如蛋白质结构、CAD、分子、轨迹)  Bu alanın üzerinde çalışan modeller, 5 soruya cevap verirken,并勾画更好的模型会改变什么──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 生成模型（Generative Model） | “生成新东西” | 学习 $p_{\text{data}}(x)$ 的采样器，也可能提供 $\log p(x)$。 |
| 显式密度（Explicit Density） | “可以计算它” | 模型提供闭式或可计算的 $\log p(x)$。 |
| 隐式密度（Implicit Density） | “GAN 风格” | 只有采样器，无法计算给定点的 $p(x)$。 |
| 证据下界（ELBO） | “证据下界” | $\log p(x)$ 的可计算下界；VAE 与扩散优化它。 |
| 分数（Score） | “对数密度的梯度” | $\nabla_x \log p(x)$；扩散和 SDE 模型学习这个场。 |
| 流形假设（Manifold Hypothesis） | “数据分布在曲面上” | 高维数据集中于低维流形，解释了降维为何有效。 |
| 自回归（Autoregressive） | “预测下一个部分” | 将联合分布分解为条件分布的乘积。 |
| 潜变量（Latent） | “压缩编码” | 解码器可据以重建输入的低维表示。 |

## 生产说明:五类模型,五种推理形态(İşlem notu: beş aile, beş sonucu şekli)

Her sınıf model farklı düşüncelerle karşı karşıya kalıyor.

- **自回归（第 1、5 类）。**串行解码主导延迟;键值缓存(KV-cache)、连续批处理(Continuous Batching)
- **VAE／扩散／流匹配（第 2、4 类）。**LLM anlamında bir çözüm yok.`num_steps × step_cost`, içinden `step_cost`Transformer veya U-Net'in tam potansiyel uzay çözünürlüğünde çalışması bir kez daha yayılmasının maliyetleri.
- **GAN（第 3 类）。**Bir kez önde doğru yayılmak, düzensizlik, KV-cache yok.

文摘要中比扩散更快,应解读成更少步数 × 相同步成本或相同步数 × 更低步数成本──其余都是营销说法──

## 延伸阅读(Daha Fazla Okumak)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661)- Evet.
- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文。
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2006.11239)DDPM 论文。
- [Song 等（2021）：通过 SDE 进行基于分数的生成建模（Score-Based Generative Modeling through SDEs）](https://arxiv.org/abs/2011.13456)SDE olarak yayılacak.
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)Bu da bir konu.
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):Stabil Diffusion 3。
