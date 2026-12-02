# 条件生成对抗网络与Pix2Pix(Şartlı GAN & Pix2Pix)

> 2014-2017 yıllarındaki ilk büyük başarı, GAN'ı kontrol etmek oldu. GAN'ın başlatdığı ilk başlatıcı ise, Pix2Pix'in, tüm genel metin grafik modelleri üzerinde başarılı bir şekilde başarılı bir şekilde başarılı bir şekilde gerçekleştirdiği bir görüntü koşulları sürümüdür.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## 问题(Problem)

无条件 GAN 随机生成人脸,演示有用,生产无用――你想要的是:*草图转照片*、*地图转航拍照片*、*白天场景转夜晚*、*灰度图上色*──这些任务都给定输入图像$x$, bir tür anlamlı bir ilişki ile çıkış gerektirir.$y$Herkes.$x$Çok mantıklı bir şey var.$y$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                     

条件生成对抗网络(Şartlı Doğrulu Düşmanlık Şebekesi,cGAN;Mirza 与 Osindero,2014) 条件 $c$Aynı zamanda katılıyorum.$G$和 $D$Pix2Pix, Isola, etc., 2017'de gerçekleşecek: şartlar tam olarak içeri girdi görüntü, jeneratör U-Net, ayırt edici cihazlar, * çizim* tabanlı bir sınıflandırma cihazı, PatchGAN, kaybı L1 eklenmesine karşıdır. 2026 yılında bile, bu program, sıfır alanlarda görüntüden görüntü görevlerine yönelik olarak, yazılımsal görüntü modelinden daha iyi bir programdır, çünkü * veriye* göre * eşleşmiş veriler* * eğitimi kullanır, aslında gerekli sinyallere sahiptir.

## 概念(Konsep)

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$Pix2Pix'te,$z$G 内部随机失活 (Dropout) da hiçbir giriş gürültüsü yok, çünkü isola 发现显式噪音会被忽略──

**条件 D。** $D(x, y) \to [0, 1]$△输入是(条件,输出) * bu karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı$y$Evet veya değil$x$Bir致, sadece değil.$y$Evet, gerçekten.

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器──输出输入和输出共享低层结构──边缘、轮) 任务至关重要──没有跳跃连接,高频细节会消失──

**PatchGAN 判别器。**D  不输出单一真假分数,而输出 $N \times N$网格, her birim hakkında 70×70 像素的感受野,最后取平均──这是马尔可夫随机场(Markov Random Field)

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

L1 项稳定训练,将 G 推向已知目标──L1  L2 产生更清晰的边缘,因为要求是中位数而非均值──Pix2Pix 默认$\lambda = 100$- Evet.

## CycleGAN: hiçbir zaman bir çift yokken

Pix2Pix 需要成对 $(x, y)$数据──CycleGAN(Zhu 等,2017) 通过加入*循环一致性(Cycle Consistency) *损失取消这个要求──两个生成器分别为 $G: X \to Y$和 $F: Y \to X$, trenle $F(G(x)) \approx x$Ve$G(F(y)) \approx y$︎ bu şekilde örnekler için yapılması gerekmez, ︎ atı ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

2026 yılında, çember uyum düşüncesi CycleGAN yerine, kontrolnet ̇ IP-Adapter'in esas olarak yayılmasını kullanan görüntüden görüntü görevlerine kadar var, ancak neredeyse her çembersiz alanın adaptasyon makalesinde mevcuttur.

```figure
gx-patchgan
```

## 动手实现(Build It)

`code/main.py`Bir boyutta veri üzerinde gerçekleştirilen mikro tip koşullar GAN 条件$c$Bu, belirli sınıfların koşullarındaki dağılımdan bir örnek oluşturmak için yapılır.

### 第 1 步:在 G 与 D 的输入中附加条件(Adım 1: G ve D girişlerine koşul ekle)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) 最简单──较大模型使用学习得到的嵌入(Embedding) 逐特征线性调制(Feature-wise Linear Modulation,FiLM) 或交叉注意力(Cross-attention) ・・・

### 第 2 步: şartlı tren yapın

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

Çizim makinesi, kenar dağılım yerine, gerçek dağılımın belirlenmiş koşullara uyumlu olması gerekir.

### 第 3 步:逐类验证输出(Adım 3: sınıf başına çıkışı doğrulayın)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## 常见陷(Şeytanlar)

- **忽略条件。**G 学会了边缘化,D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),投影判别器 (投影判别器) 
- **L1 权重太低。**G 漂向任意看似真实、但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$Başlayın.
- **L1 权重太高。**G 生成模糊输出, çünkü L1 仍然是$L_p$范数──訓練稳定后向下退火──
- **D 中的真实目标泄漏。**- Ben de .$(x, y)$拼接为 D 输入,而不只是 $y$◊否则 D 无法检查一致性──
- **类内模式崩溃（Mode Collapse）。**Her sınıf bağımsız çöküşe uğrayabilir.

## 实际应用(Use It)

2026 yıl resimden görüntü görevine olan durum:

| 任务 | 最佳方法 |
|------|---------------|
| 草图 → 照片，同领域、成对数据 | Pix2Pix／Pix2PixHD（仍然快且清晰） |
| 草图 → 照片，无配对 | 配合 Scribble 条件模型的 ControlNet |
| 语义分割 → 照片 | SPADE／GauGAN2 或 SD + ControlNet-Seg |
| 风格迁移（Style Transfer） | 扩散搭配 IP-Adapter 或 LoRA；GAN 方法属于旧方案 |
| 深度 → 照片 | Stable Diffusion 上的 ControlNet-Depth |
| 超分辨率（Super-resolution） | Real-ESRGAN（GAN）、ESRGAN-Plus 或 SD-Upscale（扩散） |
| 上色 | ColTran、基于扩散的上色器或 Pix2Pix-color |
| 白天 → 夜晚、季节、天气 | CycleGAN 或基于 ControlNet 的方案 |

Aşağıdaki koşullar altında Pix2Pix  hala uygun araç: a) Örneklere binlerce ekip vardır; b) Görev kısadır ve tekrarlanır; c) hızlı bir şekilde düşünülmesi gerekir.

## 交付成果(Gemiş Yap)

保存 `outputs/skill-img2img-chooser.md` beceriler alınma görev tanımlama  veri kullanılabilirliği  yapılmış veya yapılmamış  N 个样本)  geçicilik ve kalite bütçesi, çıkış: yöntem  Pix2Pix  CycleGAN  ControlNet 变体  SDXL + IP-Adapter)  eğitim veri gereksinimleri  tahmin maliyeti ve değerlendirme programı  öğrenme görüntü bileşen benzerliği  Öğrenilmiş algılama görüntü patç benzerliği, LPIPS  Frech Start Distance  Fréchet Inception Distance, FID  görev özel kullanımı göstergesi) 

## 练习(Eğitimler)

1. **简单。**修改 `code/main.py`, üçüncü sınıfı artırmak. G  ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆ ̆  ̆ ̆ ̆   ̆ ̆   ̆      ̆                                                                       
2. **中等。**Bir boyut ayarında L1'yi algılama kaybı olarak değiştirmek için kullanılır.
3. **困难。**Bir boyut kurulumunda yapılandırmak CycleGAN: iki dağılım, iki jeneratör, döngü kaybı.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(Prodüksiyon notu: Pix2Pix as a latency bound baseline)

Bilgi ve görev kısıtlı olduğunda, Pix2Pix tek bir tahminin gecikmesi, bir sayı seviyesinden daha düşük bir oran oranla yayılmaya karşı genellikle aşağıdaki gibi üretilir:

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix, sabit bir grupluk toplama kapasitesinde başarıyla başarmıştır.

## 延伸阅读(Daha Fazla Okumak)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784):cGAN 论文。
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004)- Evet.
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593)- CycleGAN.
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585)- Evet.
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291):SPADE/GauGAN。
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 D:
