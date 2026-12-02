# 生成对抗网络:生成器与判别器(GANs  Generator vs. Discriminator)

> 2014'te iyi arkadaşım, teknikler tamamen yoğunluktan atladı. İki ağ, bir sahte, bir sahte; gerçek sahteyi ayırt edemeyecek kadar sürekli karşı karşıya kaldı.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(Problem)

变分自编码器 (Variational Autoencoder,VAE) 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊, 模糊,

İyi arkadaşın düşünce tarzı:$D(x)$Gerçek görüntü ile sahte görüntü arasındaki farkı yeniden eğitmek için bir jeneratör.$G(z)$ aldatmaca $D$- Evet.$G$Kayıp sinyalleri geliyor.$D$Gerçekliğin hükmünü yapma.$G$改进,信号也更新,追逐不断移动的目标──如果两个网络都收,$G$Asla yazmamıştım.`log p(x)`Bu durumun bir parçası olarak, bilgi dağıtımını öğrenmek.

İşte bu karşı karşı antrenman. Matematikte çok küçük bir oyun.

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

2026 yıl, generatif karşıtlık ağı (GAN) artık en gelişmiş jeneratör, yayılma ve akım uyumluluğu değil 冠夺走了──但 StyleGAN 2/3 仍然交付的最清晰的人脸模型;GAN 判别器被用作扩散训练的*感知损失的(Perceptual Loss) *;对抗训练也支着快速单步蒸(SDXL-Turbo、SD3-Turbo、LCM),使实时扩散到交付──

## 概念(Konsep)

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $z \sim \mathcal{N}(0, I)$映射为样本 $\hat{x}$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △

**判别器（Discriminator）$D(x)$。**Ölçü: %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$△真实=1、伪造=0 的二元交叉(Binar Çarşı Entropi, BCE) △
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$这是好友 使用的*非和(非和(不和) *形式;原始的 $\log(1 - D(G(z)))$- Evet .$D$Çok güvenliyken, bu seviyeyi ortadan kaldırmak için.

**训练循环。** $D$Yeni bir adım,$G$Yeni bir adım, tekrar bir adım.

**为何有效。**Eğer$G$完美匹配 $p_{\text{data}}$- Evet .$D$Bu tahminlerden daha iyi olamaz. Sadece 0.5 çıkışa ulaşmak.$G$Daha fazla seviye elde etmemek, dengeyi elde etmemek.

**为何失效。**Modes çöküşü$G$找到 $D$无法识别一种模式后永远重复生成) 梯度消失 (Büyük bir şekilde kaybolmak)$D$Çok hızlı öğrendi.$\log D$和) 、 training unstable (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t)  (t) )  (t)  (t)  (t) )

## 让 GAN 可用变体(GAN'ları çalıştıran değişimler)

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

## 动手实现(Build It)

`code/main.py`Bir boyutlu ikili yükseklik karıştırılmış veriler üzerinde eğitim mikrotip GAN. üreticiler ve ayırt edici cihazlar tek gizli katmanlı çok katmanlı algılama makineleridir.

### 第 1 步:非和损失(Adım 1: Doymayan kayb)

D'nin sahte bir örneği olduğu zaman , ilk iyi arkadaşım kaybediyor .$\log(1 - D(G(z)))$趋向 0──此时 G'ın 梯度基本为零, cannot improve──非和形式 $-\log D(G(z))$D                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### 第 2 步:生成器每更新一步,判别器也更新一步(Adım 2: jeneratör adımı başına bir ayrımcı adım)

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

Yeni üretilen sahte örnekler gerekecek, yoksa oranın zamanı geçmiştir.

### 第 3 步:监测模式崩(Adım 3: mod çöküşünü izle)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

Tipik belirti: İki gerçek modelden biri artık üretilmiyor.

## 常见陷(Şeytanlar)

- **判别器过强。**D'nin öğrenme oranı 2 ila 5 kat azalır veya örnek/sınıf gürültüsüne katılır.
- **生成器记住单个模式。**给 D 输入加噪声,使用小批量判别层 (Minibatch Diskrimination),或改用 WGAN-GP──
- **批归一化泄漏统计量。**Gerçek ve sahte bataklar aynı batakların birleştirilmesi ile geçmiştir.
- **钻起始分数的空子。**样本少时,弗雷歇起始距离(Fréchet Inception Distance,FID) vs起始分数(Inception Score,IS)
- **条件任务中的单次采样并不属实。**Classifier-Free Guidance,CFG) ölçüm, kesim ve yeniden ölçüm için hala bir sınıflandırma makinesi gerekmektedir.

## 实际应用(Use It)

2026 yılının GAN 技术:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

GAN 清晰但领域狭── once the field expands to photos、任意文本提示词、视频,就转向扩散──对抗技巧作为组件(感知损失、蒸)延续,而非独立生成器──

## 交付成果(Gemiş Yap)

保存 `outputs/skill-gan-debugger.md`◊ beceriler başarısız GAN 运行情况(损失曲线、样本网格、数据集大小),输出按可能性排序的原因、单行修复措施和重跑方案──

## 练习(Eğitimler)

1. **简单。**Uzd默认设置运行 `code/main.py`, yeniden ayar `D_LR = 5 * G_LR`Ağırlık kaybı hızla normal bir sayı haline gelir mi?
2. **中等。**WGAN 损失替换Goodfellow BCE:$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$- Evet.$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$, D 权重裁剪到 `[-0.01, 0.01]`◊ eğitim daha sabit mi?
3. **困难。**Bir boyutlu örnek iki boyutlu veriye genişletilmesi için, 1k,5k,10k adımlı üretim makinesi 8 modelden birçoğunu kapsamaktadır.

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

## 生产说明:单次推理是 GAN 的长期优势(İstimate Not: tek çekim sonucu GAN'ın kalıcı avantajıdır)

Açık alanda üretilen örneklerin kalitesi konusunda GAN artık önde değil, ancak tahmin maliyeti hala önde.

- **没有预填充和解码阶段。**Sadece bir kere.$G(z)$Önümüze yayılmak için zaman.
- **没有键值缓存（KV-cache）压力。**Tek durum, kayda sınırlama değil, bir miktar aktivasyon içindeki kayda sınırlama.
- **连续批处理很简单。**Her seferinde floating point operations (FLOPs) aynı ve sabit, bu nedenle sunucuların hedef kullanım oranına ulaşmasını sağlayan sabit topuğun sayısı genellikle en iyidir, hiçbir işlem gerekmez.

Bu nedenle, GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) 2026 yılının en yaygın teknolojisidir: genişletilmiş bir modelin dağılmasını korumak, 20 ila 50 adımlık genişletilmiş su akımının 1 ila 4 kez GAN 式前向传播に圧縮される.

## 延伸阅读(Daha Fazla Okumak)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661):原始 GAN 论文。
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434)İlk düzenli yapı:
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)- Evet.
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957)Bu yüzden de bu kadar çok şey var.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)- Şayla.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)- Şayla.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042)SDXL-Turbo.
