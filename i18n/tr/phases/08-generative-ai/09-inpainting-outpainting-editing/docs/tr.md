# 局部重绘、扩图与图像编辑(Rekim, Rekim ve Resim Düzenleme)

> 文生图创建新内容,局部重绘修改既有内容──生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手──局部重绘是扩散发挥价值的地方──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题(Problem)

客户发来一张完美产品图,背景却有分散注意的标牌――你想抹掉标牌,其余像素完全不变――不能从零文生图,否则颜色、光照、产品角度都会改变――你只想重新生成*掩码区域*,并让它遵循周围上下文――

İşte bu şekilde yeniden çizim yapılıyor.

- **局部重绘（Inpainting）。**Yeniden oluşturulmuş gizli iç, dış görünümleri koruyor.
- **扩图（Outpainting）。**Çekilen resim dışı veya kapalı olarak, içeride kalır.
- **图像编辑（Image Editing）。**Yeniden tüm resim oluştur, ama orijinal resimlerin anlamı veya yapısı ile uyumlu kalın.

2026 yılları için her bölümde bir retekleme modeli:Flux.1-Fill,Stable Diffusion Inpaint,SDXL-Inpaint,DALL-E 3 Edit,

## 概念(Konsep)

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(Sane yaklaşım (ve neden yanlış)

带掩码运行标准文生图―― her örneklemede, 带噪潜变量的非掩码区域ı temiz görüntülerin doğru yayılmasına yönelik sonuçlar için değiştirmek.

### 专用局部重绘模型 (Düzgün boyalama modeli)

U-Net'in 4'ten 9'a geçiş yolu.

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

Ekstra yollar, VAE'de kodlanmış olan kaynak görüntü kopyasını ve tek yol örtüsünü oluşturur.

SD-Inpaint、SDXL-Inpaint、Flux-Fill 都采用这种9通道(或类似)输入──diffuser 提供`StableDiffusionInpaintPipeline`- Evet.`FluxFillPipeline`- Evet.

### SDEdit(Meng 等,2022):无需重训的编辑(SDEdit (Meng et al., 2022)  ücretsiz düzenleme)

Bir ortalama bir ses kaynağı için.`t`Sonra da yeni bir sözcükle karşıya kalır .`t`运行到0──无需重训──起始 `t`Bu konuda bir delil var.

- `t/T = 0.3`→                                                                                                                                                                                                                                                               
- `t/T = 0.6`→ 中度编辑,保留粗结构
- `t/T = 0.9`→ Neredeyse saf bir gürültü üretir, çok az kalır

### InstructPix2Pix(Brooks等,2023)(InstructPix2Pix (Brooks et al., 2023))

- Evet .`(input_image, instruction, output_image)`Üç grup üzerinde küçük düzenli yayılma modeli. Öneriler sırasında aynı zamanda görüntü ve metin talimatları ekleyerek 改成日落加一条龙) 条件に──有两个无分类器引导──Classifier-Free Guidance,CFG) 尺度:图像尺度、文本尺度──

### RePaint(Lugmayr 等,2022)(RePaint (Lugmayr et al., 2022))

保留标准无条件扩散模型──在每反向步骤重采样,偶尔跳回更大的噪音状态并重新生成,从而避免边界伪影──没有训练好的局部重绘模型在使用时──

```figure
inpaint-mask-reinject
```

## 动手实现(Build It)

`code/main.py`DDPM'yi beş boyutlu veriler üzerinde uyguladığımızda, her örnek iki den birinden beş 浮点 numarasından oluşur.

### 第 1 步:五维 DDPM 数据(Adım 1: 5-D DDPM verileri)

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### 第 2 步:在全部五维上训练去噪器(Adım 2: tüm 5 dims üzerinde tren denoiser)

標準 DDPM──网络对五维带噪声输入输出五维噪声预测──

### 第 3 步:推理时执行感知掩码的反向过程(Adım 3: sonuçta, mask-conscious reverse)

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

Bu basit bir yöntemdir, oyuncaklar için geçerlidir.

### 第 4 步:扩图(Adım 4: resim yapma)

扩图就是反转掩码的局部重绘:遮住新建的、原本不存在的画布,原图填满其余部分──训练目标完全相同──

## 常见陷(Şeytanlar)

- **接缝（Seams）。**朴素方法留下可见边界, çünkü 梯度信息不能跨越掩码──修复:掩码膨胀 8至16 像素,或使用专用局部重绘模型──
- **掩码泄漏（Mask Leakage）。**条件图像未遮蔽区域质量差或有噪音,会污染掩码内生成──先去噪或轻微模糊──
- **CFG 与掩码大小交互。**Yüksek CFG artı özenli bir şekilde oluşur ve düzeltmeler yapılır.
- **SDEdit 保真度断崖。**- Evet .`t/T = 0.5`- Ne ?`t/T = 0.6`Bu yüzden, bu bir şey değil.
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅新内容──用一只猫坐在椅子,而不是一只猫──

## 实际应用(Use It)

| 任务 | 流水线 |
|------|----------|
| 移除物体，小掩码 | SD-Inpaint 或 Flux-Fill，标准提示词 |
| 替换天空 | SD-Inpaint + “日落时的蓝天” |
| 扩展画布 | SDXL 扩图模式（8px 羽化）或 Flux-Fill 配扩图掩码 |
| 重新生成手／脸 | SD-Inpaint，提示词重新描述主体，另加 ControlNet-Openpose |
| 改变一个区域的风格 | 在掩码区以 `t/T=0.5` 运行 SDEdit |
| “改成日落” | InstructPix2Pix 或 Flux-Kontext |
| 替换背景 | SAM 掩码 → SD-Inpaint |
| 超高保真 | 最难情况用 Flux-Fill 或 GPT-Image（托管） |

SAM(Meta'nın Segment Anything,2023)加扩散局部重绘,是 2026年背景移除流水线──SAM 2(2024)可处理视频──

## 交付成果(Gemiş Yap)

保存 `outputs/skill-editing-pipeline.md` beceriler:                                                                                                                                                                                                                                                             

## 练习(Eğitimler)

1. **简单。**- Evet .`code/main.py`Ortalama kısıtlama oranı 0.2'den 0.8'e değişecek.
2. **中等。**实现 RePaint:每第10 个反向步骤跳回 5 步 ,再再去噪 ,再再再去噪 ,测量掩码边缘的边界残差是否减小 ,
3. **困难。**Üz Hugging Face Diffusers 在 20 个人脸重生任务上比较 SD 1.5 Inpaint + ControlNet-Openpose 和 Flux.1-Fill──分别为姿态遵循与身份保持打分──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 局部重绘（Inpainting） | “填洞” | 重新生成掩码内部，保留外部像素。 |
| 扩图（Outpainting） | “扩画布” | 重新生成画布外部，保留内部。 |
| 9 通道 U-Net（9-channel U-Net） | “专用局部重绘模型” | 输入为 `noisy \| encoded-source \| mask` 的 U-Net。 |
| SDEdit | “带噪声等级的图生图” | 加噪至时间 `t`，用新提示词去噪。 |
| InstructPix2Pix | “纯文本编辑” | 在（图像、指令、输出）三元组上微调扩散。 |
| RePaint | “无需重训” | 反向过程周期性加噪，以减少接缝。 |
| SAM | “Segment Anything” | 通过点击或框选生成掩码，配合局部重绘。 |
| Flux-Kontext | “带上下文编辑” | 接收参考图与编辑指令的 Flux 变体。 |

## 生产说明:编辑流水线对延迟敏感(Prodüksiyon Not: edit pipelines latency-sensitive)

Kullanıcı edit görüntü zamanı beklenmedik dönüş 5 saniyeden aşağıdır. L4 上 10242  30 步 SDXL-Inpaint 需要 3 至 4 秒,另有 SAM 掩码生成(約 200 ms) 和 VAE 编解码(合计约 500 ms) ◎生产角度看,它受首词元时间(Time to First Token,TTFT) 而非吞吐量限制:批大小 1、低并发,应最小化每阶段:

- **SAM-H 较慢。**10242 下 SAM-H 约200 ms,SAM-ViT-B 约40 ms,质量损失小──SAM 2(视频)
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见),通过 `latents=...`Doğrudan içeri girdi, bir kere atladı.
- **掩码膨胀也影响吞吐量。**Küçük gizleme, U-Net'in büyük bir kısmının nasılsa sabitlenmesi için, ön yönlü yayımlanmasının boşa gittiğini gösterir.`diffusers``StableDiffusionInpaintPipeline`始终运行完整U-Net; yalnızca 9 通道专用局部重绘变体利用掩码计算──
- **Flux-Kontext 是 2025 年的答案。**- Evet .`(source_image, instruction)`单次前向传播,无独立掩码,无 SDEdit 噪声扫描──H100 上约1.5秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(Daha Fazla Okumak)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865): 无需训练的局部重绘──
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)- Öldürülmüş.
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800):文本指令编辑──
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643)- Evet, bu çok güzel.
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714)Video SAM:
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626)Dikkat:
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 yıl araçları
