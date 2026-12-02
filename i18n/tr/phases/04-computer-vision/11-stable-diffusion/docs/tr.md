# Dayanıklı Diffusion:架构与微调(Dayanıklı Diffusion  Arsitektur & Fine-Tuning)

> DDPM, geçişle dikkat almak metin koşulları, hızlı belirlenme normal biçimsel bir çözümleme işlemleri ile, ve biçimsiz bir yönlendirme kontrolü ile.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- İmirli Yayın 流水线'ın beş parçası: VAE、文本编码器、U-Net、调度器、安全检查器, ve kendi gerçek rolleri
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Kullanım`diffusers`Resim oluşturma, resim oluşturma, resim düzeltme ve ControlNet 引导 generation
- Küçük kendiliğinden tanımlanmış bir veri kitlesinde LoRA 微调 Stabil Diffusion kullanın ve LoRA 适配器 yüklenme zamanı düşünün

## 问题(Problem)

DDPM 成本高── her eğitim adımının ters yönde yayılması gerekir. 3x512x512 = 786,432 个输入值的 U-Net, örneklemeler gerekir. Aynı U-Net'in 50 个多次前向传播── 2022 yılında yayınlanan Stabil Diffusion 1.5 质量水平'ye ulaşmak için, 像素空间扩散大约需要 256 GPU 月训练,消费 seviyesinde GPU'da her görüntü 1030 秒生成──

让开权重重文生图可用的技巧是**潜在扩散（Latent diffusion）**, Rombach等 tarafından yayınlanan CVPR 2022。先训练 VAE,将 3x512x512 图像映射为 4x64x64 潜在张量并还原,再在潜在空间扩散──计算量减少 `(3*512*512)/(4*64*64) = 48x`Aynı GPU'nun örneklemesi birkaç saniye içinde iki saniyeye düştü.

SDXL、SD3、FLUX、HunyuanDiT、Wan-Video gibi neredeyse tüm modern görüntü üretimi modelleri, yalnızca kendi kodlayıcılarında veya gürültü çıkartıcılarında değişen potansiyel yayılma modelleri, U-Net veya DiT'de ve metin koşullarında değişmektedir.

## 概念(Konsep)

### 流水线 (Hamır boru hattı)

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

- **变分自编码器（Variational Autoencoder，VAE）**: 结的自编码器──编码器将图像变为潜在表示,用于图生图与训练;解码器将潜在表示归原为图像──
- **文本编码器（Text encoder）**:SD 1.x/2.x Kullanımlı CLIP 文本编码器,SDXL Kullanımlı CLIP-L + CLIP-G,SD3/FLUX Kullanımlı T5-XXL,产生词元嵌入序列──
- **U-Net**:delaruz makinesi. Her çözünürlük seviyesinde, yerleştirilen anahtar dikkat seviyesinden söz edilir.
- **调度器（Scheduler）**Bu nedenle, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da yaygınlaşması için, bu durumun daha da önemli bir neden olarak görülmesi gerekmektedir.
- **安全检查器（Safety checker）**Seçilebilir: DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGS, DATASETTINGSETTINGS, DATASETTINGSETTINGS, DATASETTINGSETTINGS, DATASETTINGSETTINGSETTINGS, DATASETTINGSETTINGSETINGSETINGS, DATASETTINGSETINGSETINGSETINGSETINGSETINGS, DATASETINGSETINGSETINGSETINGSETINGSETINGSETINGSETINGS, DATASETINGSETINGSETINGSETINGSETINGSETINGSETINGS.

### 无分类器引导(Klasifikasyonsuz rehberlik,CFG)

Normal文本条件为每个提示词 `c`Öğrenim`epsilon_theta(x_t, t, c)`CFG aynı ağda çalışırken %10 oranında atılır.`c`, boş yerleşim için değiştirilmiş, bir modelin koşulsuz gürültü ile aynı anda tahmin edilmesini sağlar.

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`Bu yönlendirme gücünü,`w=0`Şartsız.`w=1`Normal şartlar için,`w>1` sacrificing diversity, let output more obey the suggestion words. SD 默认为 `w=7.5`- Evet.

CFG kullanımı, üretim kalitesine ulaşmak için kullanılır.

### 潜在空间几何(Latent uzay geometrisi)

VAE'nin dört kanal potansiyel göstergesi sadece sıkıştırılmış görüntü değil, bir ırk, onun hesaplama çalışmaları büyük ölçüde ırk editörleri, ırk ve ırk değerleri için gerçekleşir; yayılması U-Net de bu alan için bütçe inşa edilecek.

两个推论:

1. **图生图（Img2img）**Şekil kodlaması: potansiyel ifade, hissesi gürültüye katılmak, bir ses makinesi kullanmak, yeniden çözmek, dolayısıyla resim yapısını korumak, içeriği de bir değişiklikle değiştirmek.
2. **图像修补（Inpainting）**: Çizgi ile aynı, ancak ses çıkartıcıları sadece örtülü bölgeyi yeniliyor, örtülü bölgeyi kodlamayı sürdürüyor.

### U-Net 架构(U-Net mimarisi)

SD U-Net 10'cu ders TinyUNet'in genişletilmiş sürümü, üç içeriği artırıyor:

- Her bir boşluk çözünürlüğü var .**Transformer 模块**, kendi dikkatini ve metin içine yerleştirilmiş olan yönü üzerinde yoğunlaşan dikkatini içerir.
- **时间嵌入（Time embedding）**:对正弦编码使用多层感知机(MLP) ⋅
- 编码器 ve çözücü arasında 应分辨率**跳跃连接（Skip connections）**- Evet.

SD 1.5  toplam parametre yaklaşık 8.6 milyar, SDXL yaklaşık 26.6 milyar, FLUX yaklaşık 120 milyar.

### LoRA 微调(LoRA ince ayarlama)

Stabil Diffusion  tam olarak 20 GB veya daha fazla kaydedilmelidir, yenileşi 8.6 milyar 参数。低秩适配(Low-Rank Adaptation,LoRA) 结基础模型,将小型低秩分解矩阵注入注意力层。SD LoRA 适配器通常为1050 MB,在单张消费级 GPU 上练1060分,推理时作为直接插入的修改加载。

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

Neredeyse tüm topluluklar LoRA'dan ayrıldı, CIVITAI ve Hugging Face'dan milyonlarca kişiyi yönetti.

### 常见调度器(Sedeller göreceksiniz)

- **DDIM**: kesinlik, yaklaşık 50 adım, basit.
- **Euler 祖先采样（Euler ancestral）**:随机,3050 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**: kesinlik,2030 步,生产默认选择──
- **LCM / TCD / Turbo**Bu nedenle, bu tür bir değişim için, bir parça kalınlığı değiştirilmiştir.

- Evet .`diffusers`Çözümcü sadece bir satır gerektirir, bazen de örnek sorununu çözebilmek için yeniden eğitilmeye gerek yoktur.

```figure
cv3-latent-compression
```

## 动手实现(Build It)

本课端到端使用 `diffusers`, sıfırdan yeniden inşa etmek yerine, Dayanıklı Yayınlama. Yeni inşa edilmesi gereken VAE, metin kodlayıcı, U-Net ve düzenleyici her türlü özel dersler vardır.

### 第 1 步:文生图(Adım 1: Metin-resme)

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

`float16`Görünen kadar kayıp değil, görünen bir kalite kaybı yok.`num_inference_steps=25`, DDIM'e uygun `num_inference_steps=50`- Evet.

### 第 2 步:更换调度器(Adım 2: Programlayıcıyı değiştir)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, DDPM 训练,再用任意调度器采样

### 第 3 步:图生图(Adım 3: Resimden resme)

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

`strength`%1 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %%%%%%

### 第 4 步:图像修补(Adım 4: Çizgi)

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

### 第 5 步:加载 LoRA(Adım 5: LoRA yükleme)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`Bu tarz bir uygulama için kullanılır.`lora_scale`Kontrol Güç: 0.0 gösterir etkisiz, 1.0 gösterir tam etkisi.`fuse_lora`Hızını artırmak için bir uyumlu cihaz yüklenecek, ancak sonra bir uyumlu cihazı doğrudan değiştiremez.`pipe.unfuse_lora()`- Evet.

### 第 6 步:LoRA 訓練概要(Adım 6: LoRA eğitimi, eskiz)

Gerçek LoRA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `peft`Ya da`diffusers.training`Bu şekilde anlatılır:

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

只有 LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradient checkpointing)时,8 GB 显存即可容纳──

## 实际应用(Use It)

生产中实际需要作出的选择:

- **模型家族**SD 1.5  adapt adapted to open source community micro调,SDXL  adapted to higher security,SD3 / FLUX  adapted to best level and strict licens requirements,SDXL  adapted to higher security,SD3 / FLUX  adapted to best level and strict licens requirements,SDXL  adapted to higher security,SD3 / FLUX  adapted to the best level and strict licensing requirements,SDXL  adapted to higher security,SD3 / FLUX  adapted to the best level and strict licensing requirements,SDXL  adapted to the best level and strict licensing requirements,SDXL  adapted to the best level and strict licensing requirements,SDXL  adapted to the best level and strict licensing requirements,SDXL  adapted to the best level and strict licensing requirements,SDXL  adapted to the best standard and strict licensing requirements,SDXL  adapted to the best standard and strict licensing requirements,SDXL  adapted to the highest licensing requirements,
- **调度器**:2030 步用 DPM-Solver++ 2M Karras,延迟要求低于1秒用 LCM-LoRA──
- **精度**- Ne? - Ne?`float16`,A100 及更新硬件用 `bfloat16`, gösterdiğine göre`bitsandbytes`Kullanım`int8`- Evet.
- **条件控制**: Temiz metin kullanılabilir, daha güçlü kontrol üyeleri üzerinde ControlNet artırmak, kullanmak Canny 边缘、深度或姿态。

批量生成的社区工具是 `AUTO1111`- Ne ?`ComfyUI`; API kullanımı üretmek `diffusers` 加`accelerate`, veya TensorRT 编译的配合 `optimum-nvidia`- Evet.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-sd-pipeline-planner.md`Bu nedenle, bu programın en iyi yönünü belirlemek için, SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`: Kendini tanımlamak için bir veri kümesi oluşturmak için tam LoRA  eğitim konfigürasyonu, resim tanımlama 秩、批次大小和学习率の技能を含む──

## 练习(Eğitimler)

1. **（简单）**Kullan .`[1, 3, 5, 7.5, 10, 15]`Orta `guidance_scale`生成同一提示词,形象变化的描述. Hangi yönlendirmenin değerinden sahte görüntüler ortaya çıkmaya başladı?
2. **（中等）**取任意真实照片,在 `StableDiffusionImg2ImgPipeline`- Ben .`strength`Ayrılık için`[0.2, 0.4, 0.6, 0.8, 1.0]`◊ Hangi güçlüğe, biçimi değiştirirken yapı saklanabilir?
3. **（困难）**Aynı konuyu 10 20 张 görüntü eğitimi LoRA, örneğin 物、标志或角色, ile oluşturulur ve bu konuyu yeni sahne içerir. Rapor, daha fazla uygun giriş görüntü önleminde, konu olarak en iyi LoRA 秩和訓練步数を保持します.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752):Stayed Diffusion 论文, içerir;
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA ilk olarak doğal dil işleme için kullanıldı, neredeyse hiçbir değişiklik gerekmedi SD'ye taşındı
- [diffusers 文档](https://huggingface.co/docs/diffusers)Çeşitli SD / SDXL / SD3 / FLUX 流水线的参考
