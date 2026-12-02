# 条件生成对抗网络与Pix2Pix(شروط GANs & Pix2Pix)

> اولین پیشرفت بزرگ در سال 2014 تا 2017، کنترل GAN بود.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## 问题(مشکل)

无条件 GAN 随机生成人脸,演示有用,生产无用. شما می خواهید:*草图转照片*、*地图转航拍照片*、*白天场景转夜*、*灰度图上色*──$x$, تقاضا برای صادرات دارای یک نوع معنایی برای رابطه$y$✿ هر کس$x$خیلی ها هم منطقی هستند$y$△ متوسط اشتباهات (Medium Square Error, MSE) آنها را به یک دسته模糊 قرار دهید؛

条件生成对抗网络(شروط شبکه متقابل تولید کننده,cGAN;Mirza 与 Osindero,2014) 将条件 $c$هم زمان همکار$G$و$D$از طریق این سیستم، این سیستم در سال 2026 نیز از مدل های طراحی شده در زمینه های کوچک تصویر به تصویر بهتر از مدل های طراحی شده در آموزش صفر است، زیرا از آن استفاده می شود تا به داده ها (Data Paired) آموزش داده شود.

## مفهوم

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$✿ در Pix2Pix،$z$در حال حاضر، هیچ گونه صدا وارد نشده است، زیرا صداهای آشکار را نادیده می گیرند.

**条件 D。** $D(x, y) \to [0, 1]$△输入是(条件,输出) *این对*。关键区别在此:D 必须判断 $y$آیا با$x$یک致، و فقط $y$بله یا نه واقعا

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器――对输入和输出共享低层结构(边缘、轮) 任务至关重要──没有跳跃连接,高频细节会消失──

**PatchGAN 判别器。**D 不输出单一真假分数,而输出 $N \times N$网格, هر واحد قضاوت در مورد 70×70 像素的感受野,最后取平均──这是马尔可夫随机场(مارکوف Random Field) فرض:真实感是局部的──训练更快,参数更少,输出更清晰──

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

L1 项稳定训练,将 G 推向已知目标──L1 产生清晰的边缘比 L2 ,因为 تقاضا در میان位数而非平均值──Pix2Pix 默认$\lambda = 100$

## CycleGAN:没有成对数据时(CycleGAN  وقتی که جفت ندارید)

Pix2Pix  نیاز به تکمیل $(x, y)$اعداد و شمار: ↓ CycleGAN(Zhu 等,2017) ↓ با اضافه کردن * چرخه ی همبستگی ↓ Cycle Consistency) ↓ خسارت取消 این تقاضا ↓ دو تولید کننده分别为 ↓$G: X \to Y$و$F: Y \to X$، آموزش دادن$F(G(x)) \approx x$و$G(F(y)) \approx y$                                                                                                                                                                                                                                                              

در سال 2026، بدون تعادل تصویر به تصویر ماموریت اصلی استفاده از گسترش (ControlNet、IP-Adapter) به جای CycleGAN، اما ایده ی یکپارچگی چرخه هنوز در تقریبا هر حوزه بدون تعادل در مقالات تطبیق وجود دارد.

```figure
gx-patchgan
```

## 动手实现(بنیادش کنید)

`code/main.py`در یک اندازه داده ها برای تحقق شرایط کوچک GAN.$c$                                                                                                                                                                                                                                                              

### 第 1 步:在 G 与 D 的输入中附加条件( مرحله 1: شرط را به هر دو ورودی G و D اضافه کنید)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) ساده ترین。较大模型使用学习得到的嵌入 (嵌入) 、逐特征线性调制 (调制) ◎Fitur-wise Linear Modulation (FiLM) ◎交叉注意力 (交叉注意力) ◎

### 第2 步: انجام شرایط آموزش

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

تولید کننده باید با توزیع واقعی در شرایط مشخص مطابقت داشته باشد نه توزیع حاشیه ای.

### 第3 步:逐类验证输出(پای 3: تأیید تولید در هر کلاس)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## 常见陷(مصیبات)

- **忽略条件。**G 学会了边缘化,D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),使用投影判别器(Projection Discriminator;Miyato 与 Koyama,2018)。
- **L1 权重太低。**G 漂向任意看似真实、但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$شروع کرد
- **L1 权重太高。**G 生成模糊输出, چون L1  هنوز هم $L_p$范数── آموزش استقرار پس از حرکت
- **D 中的真实目标泄漏。**.$(x, y)$拼接为 D 输入,而不只是$y$◊否则 D 无法检查一致性──
- **类内模式崩溃（Mode Collapse）。**هر کلاس می تواند به طور مستقل سقوط کند.

## 实际应用(استفاده کنید)

وضعیت فعلی ماموریت 2026:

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

در زیر شرایط Pix2Pix هنوز هم مناسب است: a) هزاران نفر از آنها برای نمونه وجود دارند؛ b) وظایف محدود و تکراری؛ c) نیاز به سریعتر در نظر گرفتن.

## 交付成果(باده اش)

保存 `outputs/skill-img2img-chooser.md` مهارت پذیرش وظایف توصیف、 قابلیت استفاده از داده ها ((مرتبط یا بدون ارتباط、N 个样本) 、 تاخیر و بودجه کیفیت، محصول: روش ((Pix2Pix、CycleGAN、ControlNet 变体、SDXL + IP-Adapter) ٬ آموزش داده های مورد نیاز٬ تخمین هزینه و ارزیابی برنامه یادگیری ((感知 تصویر像块相似性,LPIPS) 、弗雷歇起始距离(Fréchet Inception Distance,FID) 、任务专用指标) ٬

## تمرینات

1. **简单。**修改 `code/main.py`, افزایش درجه سوم , تایید کنید که G  همچنان به حالت درست برای هر درجه صدا نمایش داده می شود
2. **中等。**در یک سطح تنظیم L1 به عنوان احساساتی از دست دادن تغییر می کند؟
3. **困难。**در یک سطح تنظیمات ساخت CycleGAN: دو توزیع، دو تولید کننده، چرخه از دست دادن. اثبات آن نیاز به داده و همچنین می تواند یادگیری نقشه برداری بین دو.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(نوتی تولید:Pix2Pix به عنوان یک خط پایه محدود به تاخیر)

در زمان انجام داده ها و وظایف محدود است،Pix2Pix  تاخیر در تک فرضیه ها نسبت به گسترش در سطح کمیتها، معمولاً به این ترتیب تولید می شود:

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix در حالت جامد مقدار تخلیه بر روی موفقیت است.

## 延伸阅读( ادامه مطلب)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784):cGAN 论文。
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004):Pix2Pix
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593): CycleGAN
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585):Pix2PixHD
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291):SPADE/GauGAN
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 D:
