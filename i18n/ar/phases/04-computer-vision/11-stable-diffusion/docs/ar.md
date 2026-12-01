# التوزيع المستقر:架构与微调(التوزيع المستقر  الهندسة المعمارية والتنسيق الدقيق)

> التوزيع المستقر في التدريب الزمني في التدريب الزمني، والتي تتم من خلال التقاط الاهتمام والحصول على المادة، والتحكم في التقاط المعلومات من خلال الجهاز.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- التركيب على 5 أجزاء من خط التوزيع المستقر: VAE、文本编码器、U-Net、调度器、安全检查器,以及各自的实际作用
- تفسير التوسع المحتمل، وكذلك لماذا في 4x64x64  المحتملة الفضاء وليس 3x512x512  التدريب على الصورة، يمكن تقليل 48 مرة الحساب دون فقدان الجودة
- استخدام `diffusers`تصميم الصور، تنفيذ الصور، تصميم الصور و ControlNet  توجيه إنتاج
- في مجموعة بيانات ذاتية التعرف على الصغر باستخدام LoRA 微调 انتشار مستقيم ، ووضع في التفكير تحميل LoRA 适配器

## مشكلة (المشكلة)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每步训练都需要反向传播经过看3x512x512 = 786,432 输入值的U-Net,采样则需要同一个U-Net 的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256GPU月训练,在消费级GPU上每张图像生成1030秒──

让开权重重文生图可用的技巧是**潜在扩散（Latent diffusion）**, بواسطة Rombach等 نشرت في CVPR 2022.`(3*512*512)/(4*64*64) = 48x`نفس المُعالج المُعدّل يُمْكِنُ أَنْ يَنْزِلَ من بَعْضَ عشرة ثوانٍ إلى اثنين ثوانٍ

几乎所有现代图像生成模型,如SDXL、SD3、FLUX、HunyuanDiT、Wan-Video,都是潜在扩散模型, فقط في محركات التدوين 去噪器(U-Net أو DiT) والتحول على الظروف النصية.

## مفهوم (المفهوم)

### (الخط)

```mermaid
flowchart LR
    TXT["文本提示词"] --> TE["文本编码器<br/>（CLIP-L 或 T5）"]
    TE --> CT["文本<br/>嵌入"]

    NOISE["噪声<br/>4x64x64"] --> UNET["UNet<br/>（通过交叉注意力<br/>关注文本的<br/>去噪器）"]
    CT --> UNET

    UNET --> SCHED["调度器<br/>（DPM-Solver++、<br/>Euler）"]
    SCHED --> LATENT["干净潜在表示<br/>4x64x64"]
    LATENT --> VAE["VAE 解码器"]
    VAE --> IMG["512x512<br/>RGB 图像"]

    style TE fill:#dbeafe,stroke:#2563eb
    style UNET fill:#fef3c7,stroke:#d97706
    style SCHED fill:#fecaca,stroke:#dc2626
    style IMG fill:#dcfce7,stroke:#16a34a
```

- **变分自编码器（Variational Autoencoder，VAE）**:结的自编码器──编码器将图像变为潜在表示,用于图生图与训练;解码器将潜在表示归原为图像──
- **文本编码器（Text encoder）**:SD 1.x/2.x باستخدام CLIP 文本编码器,SDXL باستخدام CLIP-L + CLIP-G,SD3/FLUX باستخدام T5-XXL,产生词元嵌入序列──
- **U-Net**:去噪器── في كل مستوى من مستويات الصلة هناك من احتمالية أن تعبر عن أمرك في داخل الصفحة التركيزات المتقاطعة‬
- **调度器（Scheduler）**:采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪声重新混入潜在表示──
- **安全检查器（Safety checker）**:可选的输出图像过器,检测不适合工作场合(NSFW) أو مواد مخالفة للقانون.

### 无分类器引导(إرشادات خالية من التصنيف،CFG)

عادي النص الظروف للكل نصيحة كلمة`c` 学习`epsilon_theta(x_t, t, c)` CFG في التدريب نفس الشبكة، بـ 10% احتمالية التخلي عن `c`, بدلاً من ذلك ، فهي تسمح لنموذج بالتوقعات مع الضجيج غير المشروط:

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`هو إرشاد قوة،`w=0`بدون مشروط`w=1`فى ظروف عادي`w>1`ضحية التنوع، دع الناتج أكثر طاعة`w=7.5`.

CFG 使文生图达到生产质量──没有它,提示词对输出的影响弱;有它,提示词主导输出──

### 潜在空间几何(الجيومétrie الفضائية المتخفية)

لا يعد المخططات الأربعة في VAE تعبيراً غير مجرد صورة مضغوطة ، بل هي شكل ، وتحدياتها تعمل على تحديد النتائج ، وتشكل النتائج المختلفة.

两个推论:

1. **图生图（Img2img）**: تصميم الصورة لتعريف محتمل، شامل جزء من الضجيج،运行去噪器،再解码── تصميم تقارب可逆، لذلك الحفاظ على هيكل الصورة، المحتوى则按提示词改变──
2. **图像修补（Inpainting）**: نفس الصورة، ولكن لا يزال جهاز الضجيج يجدد منطقة الغطاء، لا يظل منطقة الغطاء تحتفظ بالرقم بعد الإشارة المحتملة.

### U-Net 架构(عملية U-Net)

SD U-Net هو 10 课 课  TinyUNet 的放大版,增加三项内容:

- كلّ مكان لديه قرار**Transformer 模块**، يتضمن الاهتمام الذاتي والانحراف التركيز على المقالة المضمنة
- **时间嵌入（Time embedding）**: على الصدد编码 استخدام متعددة المستويات
- بين المعدل والفسر**跳跃连接（Skip connections）**.

SD 1.5  الإجمالي الإجمالي حوالي 8.6 مليار دولار، SDXL حوالي 26 مليار دولار، FLUX حوالي 120 مليار دولار.

### (إضافة إلى "إضافة"

التوزيع المستقر  التوزيع الكامل  التوزيع الكامل يتطلب 20 GB أو أكثر من الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحفاظ على الحما على الحفاظ على الحفاظ على الحالة على الحالة على الحالة على الحالة على الحالة على الحالة على الحالة على الحالة على الحالة

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

تقريباً كل المجتمع يُعَدُّ على أنّه يُعَدُّ على ملايين الأشخاص الذين يُعَدُّونَ على "مُتَمَزِّقين"

### 常见调度器(تجددات سوف ترى)

- **DDIM**:确定性, حوالي 50 步,简单――
- **Euler 祖先采样（Euler ancestral）**:随机,3050 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**:确定性,2030 步,生产默认选择──
- **LCM / TCD / Turbo**: نموذج التوافق مع التغيرات، تضحية الجزء الجيد مقابل 14 步采样

في`diffusers`محرك التحويلية يتطلب فقط خط واحد، في بعض الأحيان لا حاجة إلى تدريب ثقيل لتحقيق حل مشكلة النموذج.

```figure
cv3-latent-compression
```

## 动手实现(بنيها)

本课端到端使用 `diffusers`بدلا من إعادة بناء التوزيع المستقر، تحتاج إلى إعادة بناء VAE، ويكتوب إدوترات، U-Net و调度器 كل لديها دروس متخصصة، هنا الهدف هو المهارة في استخدام الإنتاج API.

### 第 1 步:文生图(خطوة 1: النص إلى الصورة)

```python
import torch
from diffusers import StableDiffusionPipeline

pipe = StableDiffusionPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

image = pipe(
    prompt="a dog riding a skateboard in tokyo, studio ghibli style",
    guidance_scale=7.5,
    num_inference_steps=25,
    generator=torch.Generator("cuda").manual_seed(42),
).images[0]
image.save("dog.png")
```

`float16`سوف يظهر الوفاء في النصف، لا يوجد فقدان نوعية مرئية.`num_inference_steps=25`, مطابقة DDIM `num_inference_steps=50`.

### 第2 步:更换调度器(خطوة 2: تغيير المجدول)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, يمكن استخدام DDPM 训练,再使用任意调度器采样──

### 第3 步:图生图(خطوة 3: صورة إلى صورة)

```python
from diffusers import StableDiffusionImg2ImgPipeline
from PIL import Image

img2img = StableDiffusionImg2ImgPipeline.from_pretrained(
    "runwayml/stable-diffusion-v1-5",
    torch_dtype=torch.float16,
).to("cuda")

init_image = Image.open("dog.png").convert("RGB").resize((512, 512))
out = img2img(
    prompt="a dog riding a skateboard, oil painting",
    image=init_image,
    strength=0.6,
    guidance_scale=7.5,
).images[0]
```

`strength`عن طريق إشارة إلى عدد الضوضاء،0.0 不变,1.0 完全重新生成──风格迁移标准范围为0.50.7──

### 第4 步:图像修补(خطوة 4: التلوين)

```python
from diffusers import StableDiffusionInpaintPipeline

inpaint = StableDiffusionInpaintPipeline.from_pretrained(
    "runwayml/stable-diffusion-inpainting",
    torch_dtype=torch.float16,
).to("cuda")

image = Image.open("dog.png").convert("RGB").resize((512, 512))
mask = Image.open("dog_mask.png").convert("L").resize((512, 512))

out = inpaint(
    prompt="a cat",
    image=image,
    mask_image=mask,
    guidance_scale=7.5,
).images[0]
```

掩码白色像素是需要重新生成的区域,黑色像素保留──

### 第 5 步:加载 لورا

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) لتنفيذ هذا النمط`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`سوف يتم تحويل المعدات إلى الوزن لزيادة السرعة ، ولكن بعد ذلك لا يمكن تحويل المعدات مباشرة.`pipe.unfuse_lora()`.

### 第 6 步:LoRA 训练概要(خطوة 6: تدريب LoRA، رسم)

حقيقة لورا تدريب تقع`peft`أو`diffusers.training`, بالتالي:

```python
# Pseudocode
for step, batch in enumerate(dataloader):
    images, prompts = batch
    latents = vae.encode(images).latent_dist.sample() * 0.18215

    t = torch.randint(0, num_train_timesteps, (batch_size,))
    noise = torch.randn_like(latents)
    noisy_latents = scheduler.add_noise(latents, noise, t)

    text_emb = text_encoder(tokenizer(prompts))

    pred_noise = unet(noisy_latents, t, text_emb)  # LoRA weights injected here

    loss = F.mse_loss(pred_noise, noise)
    loss.backward()
    optimizer.step()
```

只有 LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradient checkpointing) 时,8GB 显存即可容纳──

## 实际应用(استعمل ذلك)

生产中实际需要作出的选择:

- **模型家族**:SD 1.5 适合开源社区微调,SDXL 适合更高保真度,SD3 / FLUX 适合最佳水平及严格许可要求──
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, تأخير المتطلب أقل من 1 ثانية باستخدام LCM-LoRA。
- **精度**-أجل، لا بأس`float16`,A100 及更新硬件用 `bfloat16`, ظهرت`bitsandbytes`استخدام `int8`.
- **条件控制**: النص المستخدمة، والتحكم أقوى في زيادة ControlNet على خطوط التدفق الأساسي، باستخدام Canny 边缘、深度或姿态。

أدوات مجتمعية لإنتاج الكتلة هي`AUTO1111`- لا ، لا`ComfyUI`؛ إنتاج API استخدام `diffusers`加 `accelerate`, أو مع التنسورRT 编译的 `optimum-nvidia`.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-sd-pipeline-planner.md`: وفقا للتأخير الميزانية、保真目标和许可约束، اختيار SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`: لتحديد مجموعة بيانات إعداد كاملة LoRA  تدريب التكوين، يتضمن تصريح الصورة 秩、批次大小和学习率的技能──

## 练习(تمارين)

1. **（简单）**استخدام`[1, 3, 5, 7.5, 10, 15]`وسط`guidance_scale`生成同一提示词,描述图像变化──从什么引导值开始出现伪影?
2. **（中等）**取任意真实照片,在 `StableDiffusionImg2ImgPipeline`中将 `strength`分别设为 `[0.2, 0.4, 0.6, 0.8, 1.0]`◊ ما هي القوة التي يمكن أن تحتفظ في تغيير النمط؟ لماذا 1.0  تماما تجاهل الإدخال؟
3. **（困难）**استخدام 1020 张 صورة من نفس الموضوع تدريب LoRA، مثل 物、标志 أو دور، وتوليد تشمل المشهد الجديد للموضوع.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 潜在扩散（Latent diffusion） | “在潜在表示中扩散” | 在 VAE 潜在空间 4x64x64 而非像素空间 3x512x512 运行完整 DDPM，节省 48 倍计算 |
| VAE 缩放因子（VAE scale factor） | “0.18215” | 将 VAE 原始潜在表示缩放到近似单位方差的常数，每条 SD 流水线都硬编码它 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 混合条件与无条件噪声预测，是影响最大的单项推理调节参数 |
| 调度器（Scheduler） | “采样器” | 将噪声与模型预测变为去噪潜在轨迹的算法 |
| 低秩适配（LoRA） | “低秩适配器” | 在不改基础权重的前提下微调注意力层的小型低秩分解矩阵 |
| 交叉注意力（Cross-attention） | “文本图像注意力” | 从潜在词元到文本词元的注意力，在 U-Net 每层级注入提示词信息 |
| ControlNet | “结构条件” | 单独训练的适配器，通过额外输入如 Canny、深度、姿态、分割引导 SD |
| DPM-Solver++ | “默认调度器” | 二阶确定性常微分方程求解器，2026 年低步数 20–30 步下质量最佳 |

## 延伸阅读(تعالي القراءة)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752): مقال انتشار مستقر، يتضمن مختلف التجارب التمويلية التي تم تصميمها
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685): لورا في البداية تستخدم في معالجة اللغة الطبيعية، تقريبا لا حاجة إلى تعديل في الانتقال إلى SD
- [diffusers 文档](https://huggingface.co/docs/diffusers): مختلفة SD / SDXL / SD3 / FLUX 流水线的参考
