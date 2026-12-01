# स्थिर विसारण:架构与微调(स्थिर विसारण  वास्तुकला और ठीक-ठीक)

> स्थिर विसारण में पूर्व प्रशिक्षण VAE के संभावित अंतरिक्ष संचालन DDPM, के माध्यम से交叉 ध्यान प्राप्त करने के लिए पाठ की स्थिति, तेजी से निर्धारण के साथ सामान्य लघुकरण खोजकर्ता के लिए नमूना, और बिना वर्गों द्वारा निर्देशित नियंत्रण।

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- स्थिर विसारण 流水线 के पांच घटक:VAE、文本编码器、U-Net、调度器、安全检查器, तथा उनके वास्तविक कार्य
-  संभावित विस्तार की व्याख्या, तथा क्यों 4x64x64  संभावित अंतरिक्ष में 3x512x512  छवि पर प्रशिक्षण, बिना गुणवत्ता के 48 गुना कम किया जा सकता है
- उपयोग `diffusers`चित्र निर्माण, चित्र निर्माण, चित्र निर्माण, चित्र सुधार और नियंत्रण नेटवर्क निर्देशित उत्पन्न
- छोटे स्व-परिभाषित डेटाबेस पर LoRA 微调 स्थिर विसारण का उपयोग करें, और LoRA 适配器 को लोड करने के लिए एक विचार करें

## 问题(प्रश्न)

直接在 512x512 RGB 图像上训练 DDPM 成本高── प्रत्येक प्रशिक्षण चरण को विपरीत दिशा में प्रसारित होकर देखने के लिए 3x512x512 = 786,432 输入 मूल्य का यू-नेट, नमूना के लिए आवश्यक है एक ही यू-नेट के 50 से अधिक बार पूर्व दिशा में प्रसारित── 2022 में जारी किए गए स्थिर विसार 1.5 गुणवत्ता स्तर तक पहुंचने के लिए,像素空间扩散大约需要 256 GPU मासिक प्रशिक्षण, खपत स्तर पर GPU पर प्रति छवि 1030 सेकंड उत्पन्न करना

让开权重重文 图可用的技巧是**潜在扩散（Latent diffusion）**, द्वारा Rombach等 प्रकाशित CVPR 2022 में।`(3*512*512)/(4*64*64) = 48x`, एक ही GPU ऊपर नमूना कुछ सेकंड से दो सेकंड के भीतर नीचे.

लगभग सभी आधुनिक छवि उत्पादन मॉडल, जैसे SDXL、SD3、FLUX、HunyuanDiT、Wan-Video, संभावित रूप से प्रसारित मॉडल हैं, केवल स्वयं कोडिंग मशीनों में परिवर्तन करते हैं, या तो यू-नेट या डीटी) और पाठ की स्थिति पर।

## 概念(कन्सेप्ट)

### 流水线(पाइपलाइन)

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

- **变分自编码器（Variational Autoencoder，VAE）**结的自编码器──编码器将图像变为潜在表示,用于图生图与训练;解码器将潜在表示归为图像──
- **文本编码器（Text encoder）**:SD 1.x/2.x प्रयोग CLIP 文本编码器,SDXL प्रयोग CLIP-L + CLIP-G,SD3/FLUX प्रयोग T5-XXL,产生词元嵌入序列──
- **U-Net**:去噪器── प्रत्येक संकल्प स्तर में सम्मिलित के पारस्परिक ध्यान स्तर से सम्मिलित होने वाली संभावित अभिव्यक्ति से संबंधित है──
- **调度器（Scheduler）**:采样算法,如DDIM、Euler、DPM-Solver++──选择 sigma,将预测噪声重新混入潜在表示──
- **安全检查器（Safety checker）**:可选的输出图像过器,检测不适合工作场合(NSFW) या अवैध सामग्री──

### 无分类器引导(वर्गीकरण मुक्त मार्गदर्शन,CFG)

सामान्य ग्रंथ शर्तें प्रत्येक संकेत शब्द के लिए`c` 学习`epsilon_theta(x_t, t, c)`सीएफजी में प्रशिक्षण एक ही नेटवर्क में, 10%  संभावना छोड़ दिया `c`, एक मॉडल को एक ही समय में बिना शर्त शोर के साथ पूर्वानुमानित करने के लिए, अंतरिक्ष में एम्बेड करने के लिए।

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`है मार्गदर्शन बल,`w=0`बिना शर्त,`w=1`सामान्य परिस्थितियों में,`w>1` sacrificing diversity, let output more obey the suggestion. `w=7.5`

CFG उपयोग में आया है उत्पादन गुणवत्ता प्राप्त करना।

### 潜在空间几何(लैटिन अंतरिक्ष ज्यामिति)

VAE के चार-हस्ते संभावित प्रतिनिधित्व केवल संपीड़ित छवि नहीं है, बल्कि एक प्रवाह है, इसका गणितीय परिचालन इसका परिणाम है; विस्तार यू-नेट भी इस अंतरिक्ष के लिए पूरी तरह से बनाया जाएगा।

两个推论:

1. **图生图（Img2img）**: छवि संहिता के लिए संभावित प्रतिनिधित्व, जोड़ भाग शोर, परिचालन करने के लिए शोर, पुनः解码── संहिता लगभग उल्टा, इसलिए छवि संरचना को बनाए रखने, सामग्री त तात्पर्य शब्द परिवर्तन──
2. **图像修补（Inpainting）**: चित्र के साथ समान, लेकिन ध्वनि निकालने वाला केवल छिपे हुए क्षेत्र को अपडेट करता है, छिपे हुए क्षेत्र को कोडित रखने के बाद संभावित संकेत देता है।

### यू-नेट 架构(यू-नेट वास्तुकला)

SD U-Net है 10 课 TinyUNet 的放大版,增加三项内容:

- प्रत्येक अंतरिक्ष संकल्प है**Transformer 模块**, स्वयं ध्यान और पाठ में सम्मिलित होने वाले पारस्परिक ध्यान को शामिल करता है।
- **时间嵌入（Time embedding）**: 正弦编码使用多层感知机(MLP) 
- 编码器 और解码器 के बीच**跳跃连接（Skip connections）**

SD 1.5  कुल घटक लगभग 8.6 अरब, SDXL लगभग 26 अरब, FLUX लगभग 120 अरब।

### लोरा 微调(लोरा ठीक से समायोजित)

स्थिर विसारण  पूर्ण लघु समायोजन की आवश्यकता 20 GB से अधिक स्पष्ट भंडारण, अद्यतन 8.6 बिलियन参数。低秩适配(Low-Rank Adaptation,LoRA) 结基础模型,将小型低秩分解矩阵注入注意力层。SD LoRA 适配器通常为1050 MB,在单张消费级 GPU 上练1060分钟,推理时作为直接插入的修改加载──

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

लगभग सभी समुदायों में लाखों लोगों का स्वागत किया जाता है।

### 常见调度器(अनुसूची आप देखेंगे)

- **DDIM**: निश्चितता, लगभग 50 步,简单――
- **Euler 祖先采样（Euler ancestral）**:随机,3050 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**: निश्चितता, 2030 步,生产默认选择──
- **LCM / TCD / Turbo**: एकोणत्व मॉडल के साथ विरंजन, भाग के गुण को प्रतिस्थापित करने के लिए 14 步采样

`diffusers`मध्य परिवर्तनीय समायोजक को केवल एक पंक्ति की आवश्यकता होती है, कभी-कभी नमुना समस्या को हल करने के लिए कोई प्रशिक्षण की आवश्यकता नहीं होती है।

```figure
cv3-latent-compression
```

## 动手实现(यह निर्माण)

本课端到端使用 `diffusers`, शून्य से पुनर्निर्माण स्थिर प्रसारण से पुनर्निर्माण की आवश्यकता है VAE, पाठ संपादक, यू-नेट और调度器 में प्रत्येक में विशेष कक्षाएं हैं, यहाँ लक्ष्य है उत्पादन एपीआई का उपयोग करने में कुशलता से।

### 第 1 步:文生图(चरण 1: पाठ-चित्र)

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

`float16`डिप्टी-सोलवर++ के लिए कोई दृश्यमान गुणवत्ता हानि नहीं है।`num_inference_steps=25`, डीडीआईएम के अनुरूप `num_inference_steps=50`

### 第 2 步:更换调度器(चरण 2: शेड्यूलर स्विच)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, DDPM 训练, फिर से任意调度器采样──

### 第 3 步:图生图(चरण 3: छवि से छवि)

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

`strength`दिखाएँ कि कितने शोर हुए,0.0 नहीं बदलते,1.0 पूरी तरह से पुनः उत्पन्न हुए।

### 第 4 步:图像修补(चरण 4: पेंटिंग)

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

### 第 5 步:加载 लोरा(चरण 5: लोरा लोडिंग)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) इस प्रकार के उपयोग के लिए।`lora_scale`控制强度:0.0 表示无效,1.0 表示完整效果──`fuse_lora`एक अन्य एडिटर को लोड करने से पहले, पहले इसे स्विच करने से पहले, गति में सुधार के लिए एक एडिटर को स्विच करने का अधिकार प्राप्त होगा।`pipe.unfuse_lora()`

### 第 6 步:LoRA 训练概要(चरण 6: LoRA प्रशिक्षण, स्केच)

सच्ची लोरा  प्रशिक्षण स्थित `peft`या `diffusers.training`, इस प्रकार है:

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

## 实际应用(इसे उपयोग करें)

उत्पादन में वास्तविक आवश्यकताओं का चयनः

- **模型家族**:SD 1.5 适合开源社区微调,SDXL 适合更高保真度,SD3 / FLUX 适合最佳水平及严格许可要求──
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, देरी आवश्यकता 1 से कम से सेकंड के साथ LCM-LoRA
- **精度**४०८०/४०९० उपयोग`float16`,A100 及更新硬件用 `bfloat16`, स्पष्ट रूप से संक्षिप्त समय के माध्यम से`bitsandbytes`उपयोग `int8`
- **条件控制**: शुद्ध पाठ उपलब्ध, अधिक मजबूत नियंत्रण के लिए आधार प्रवाह लाइन पर नियंत्रणनेट बढ़ाएं, कैन 边缘、 गहराई या姿态 का उपयोग करें

批量生成的社区工具是 `AUTO1111`/`ComfyUI`; उत्पादन एपीआई उपयोग `diffusers`加 `accelerate`, या TensorRT के साथ संयोजन 编译的 `optimum-nvidia`

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-sd-pipeline-planner.md`: देरी बजट、保真目标和许可约束 के अनुसार, SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`: स्व-परिभाषित डेटासेट के लिए पूर्ण लोरा प्रशिक्षण विन्यास, जिसमें छवि विवरण, क्रमबद्ध, मात्रा और सीखने की दर के कौशल शामिल हैं।

## 练习(अनुশীলन)

1. **（简单）**उपयोग `[1, 3, 5, 7.5, 10, 15]`मध्य `guidance_scale`生成同一提示词,形象变化描述―― किस दिशा मूल्य से झूठी छाया उत्पन्न होने लगी?
2. **（中等）**取任意真实照片, में `StableDiffusionImg2ImgPipeline`中将 `strength`分别设为 `[0.2, 0.4, 0.6, 0.8, 1.0]`◊ किस प्रकार का बल संरचना को बदलने में सक्षम है?
3. **（困难）**एक ही विषय के 1020 张 चित्र प्रशिक्षण LoRA, जैसे 物、标志或角色, और उस विषय के नए परिदृश्यों को उत्पन्न करते हैं।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752): स्थिर विसारण 论文, जिसमें विभिन्न विष्फोटन प्रयोगों का समर्थन है
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)लोरा मूल रूप से प्राकृतिक भाषा प्रसंस्करण के लिए प्रयोग किया जाता था, लगभग बिना किसी संशोधन के SD में स्थानांतरित हो गया था
- [diffusers 文档](https://huggingface.co/docs/diffusers): विभिन्न एसडी / एसडीएक्सएल / एसडी3 / फ्लोक्स 流水线的参考
