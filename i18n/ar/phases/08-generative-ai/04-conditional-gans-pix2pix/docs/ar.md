# 条件生成对抗网络与Pix2Pix(GANs مشروط & Pix2Pix)

> كان أول انفجار كبير في عام 2014 إلى 2017 هو التحكم في GAN 生成什么: إضافة علامات 图像或句子.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## مشكلة (المشكلة)

无条件 GAN 随机生成人脸,演示有用,生产无用. 你想要的是:*草图转照片*、*地图转航拍照片*、*白天场景转夜晚*、*灰度图上色*──这些任务都给定输入图像.$x$، تطلب الناتج مع نوع من المعنى للاتصال$y$كل شخص$x$هناك الكثير من الأسباب المنطقيّة$y$ متوسط الفجوة خطأ (MSE) ضغطهم إلى مجموعة模糊؛ مقابل الخسارة لن، لأن  تبدو حقيقية  تطلب وضوحا ً

条件生成对抗网络 ((شروطية شبكة خصومية مولدة، cGAN؛Mirza 与 Osindero,2014) 将条件 $c$مع الوقت المشاركة$G$和 $D$في عام 2017، تم تحديد النظام: الظروف هي النقل الكامل للصورة، ومدّر هو U-Net، ومدّر هو * مقارنة على الطّبّات* من المجموعات المختلفة.

## مفهوم (المفهوم)

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$في Pix2Pix،$z$هو غ غ  内部随机失活(Dropout) ، لا يوجد ضجيج إدخال، لأن إيزولا 发现显式噪音会被忽视──

**条件 D。** $D(x, y) \to [0, 1]$输入是(条件,输出) * هذا هو*♦ 关键区别在此:D 必须判断 $y$نعم أو لا$x$واحد، وليس فقط $y$نعم يا حقيقة

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器──对输入输出共享低层结构(边缘、轮) 任务至关重要──没有跳跃连接,高频细节会消失──

**PatchGAN 判别器。**D 不输出单一真假分数,而输出 $N \times N$网格, كل وحدة تحكم حوالي 70 × 70 像素的感受野,最后取平均──这是马尔可夫随机场(ماركوف Random Field) افتراض:

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

L1 项稳定训练,将G 推向已知目标──L1 产生更清晰的边缘比L2 ,因为 طلب هو متوسط 位数而不是平均值──Pix2Pix 默认$\lambda = 100$.

## (CycleGAN:没有成对数据时(CycleGAN  عندما لا يكون لديك أزواج)

Pix2Pix 需要成对 $(x, y)$数据──CycleGAN(Zhu 等,2017) 通过加入*循环一致性(Cycle Consistency) *损失取消这一要求──两个生成器分别为 $G: X \to Y$和 $F: Y \to X$, تدريب$F(G(x)) \approx x$و$G(F(y)) \approx y$                                                                                                                                                                                                                                                              

في عام 2026، لا يزال هناك فكرة تناغم الدورة في جميع مقالات التكيف في مجال الصور تقريبا.

```figure
gx-patchgan
```

## 动手实现(بنيها)

`code/main.py`في 1 درجة البيانات لتحقيق الحدود النمطية GAN.$c$المهمة هي أن تنتج نموذجًا من توزيع شروط من فئة معينة.

### 第 1 步:在 G 与 D 的输入中附加条件(الخطوة 1: إضافة شرط لكل من مدخلات G و D)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) 最简单──较大模型使用学习得到的嵌入(嵌入) 逐特征线性调制(特征-wise Linear Modulation,FiLM) أو交叉注意力(Cross-attention)。

### 第2 步: إجراء تدريب مشروط

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

يجب أن يتناسب الجهاز المنتج مع التوزيع الحقيقي في ظل ظروف محددة وليس التوزيع الحدودي.

### 第 3 步:逐类验证输出(خطوة 3: التحقق من الناتج لكل فئة)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## عادةً ما تكون في حيل

- **忽略条件。**G 学会了边缘化,D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),使用投影判别器(Projection Discriminator;Miyato 与 Koyama,2018)。
- **L1 权重太低。**G 漂向任意看似真实、但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$بدأت
- **L1 权重太高。**G 生成模糊输出, لأن L1 仍然是 $L_p$范数──训练稳定后向下退火──
- **D 中的真实目标泄漏。**ستعمل$(x, y)$拼接为 D 输入,而不只是 $y$ لا يمكن التحقق من التوافق
- **类内模式崩溃（Mode Collapse）。**كل فئة يمكن أن تتحطم بشكل مستقل.

## 实际应用(استعمل ذلك)

2026 سنة الصورة إلى الصورة المهام الحالي:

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

تحت الحالات التالية: (((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

## 交付成果(شحن ذلك)

保存 `outputs/skill-img2img-chooser.md` مهارات استلام المهام وصف  إمكانية استخدام البيانات  التواصل أو عدم تواصل  نموذج  التأخير مع ميزانية الجودة، المخرج: طريقة  Pix2Pix  CycleGAN ControlNet 变体  SDXL + IP-Adapter)  تدريب متطلبات البيانات  التفكير في التكلفة وتقييم المخطط  تعلم التشابه في الصورة  التشابه في الصورة المفهومية  LPIPS  فراقة الابتداء عن المسافة  فراقة البداية، FID  مؤشر مهمة خاصة) 

## 练习(تمارين)

1. **简单。**修改 `code/main.py`، زيادة المجموعة الثالثة. تأكيد أن كل فئة من الضوضاء ستتمّ تصويرها بشكل صحيح.
2. **中等。**في الوضع الأول، هل تغيرت الوضوح في توزيع الظروف؟
3. **困难。**في إعداد واحد، تشكيل CycleGAN: توزيعين، مولدين، ضياع الدورة.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(لاحظة الإنتاج: Pix2Pix كمحطة أساسية مقيدة بالخمول)

عند التأثير على البيانات والمهام الضيقة، فإن تأخير التفكير في Pix2Pix يزيد عن الانتشار إلى مستوى واحد من التركيزات.

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix في حالة ثابتة تتحمل حجم الانخفاض على النطاقات الناتجة عن النفط.

## 延伸阅读(تعالي القراءة)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784):cGAN 论文。
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004):بيكس2بيكس
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593): سيكلجان
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585):بيكس2بيكسHD
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291):SPADE/GauGAN
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 د
