# Difusión estable:架构与微调(Difusión estable  Arquitectura y ajuste fino)

> Estabilidad de la difusión en el potencial espacio de la formación previa de la AEV de DDPM, mediante la transferencia de la atención a la recepción de las condiciones textuales, con la rápida determinación de la frecuencia de la cuadro de búsqueda de resolver de la muestra, y el control de la dirección de la máquina de la clase.

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 10 课（扩散），阶段 7 第 02 课（自注意力）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Religiones de la difusión estable 流水线:VAE,文本编码器, U-Net,调度器,安全检查器, así como su función real
- Explicar la posible expansión, así como por qué en 4x64x64  potencial espacio y no 3x512x512  imágenes de entrenamiento, se puede reducir 48 veces calculado sin perder la calidad
- Uso `diffusers`Produce imágenes, ejecuta imágenes, reparación de imágenes y ControlNet Guide generar
- En pequeños conjuntos de datos de auto-definición con LoRA 微调 Estabilidad de difusión, y en la idea de tiempo cargar LoRA 适配器

## 问题(El problema)

直接在 512x512 RGB 图像上训练 DDPM 成本高──每训练步骤都需要反向传播经过看到3x512x512 = 786,432 输入值的U-Net,采样则需要同一个U-Net的50多次前向传播──达到2022年发布的稳定扩散1.5质量水平时,像素空间扩散大约需要256 GPU月训练,在消费级 GPU上每张图像生成1030秒──

让开权重重文图可用的技巧 es**潜在扩散（Latent diffusion）**, por Rombach etc publicado en CVPR 2022。Pre-training VAE,将 3x512x512 图像映射为 4x64x64 潜在张量并还原,再在潜在空间扩散──计算量减少 `(3*512*512)/(4*64*64) = 48x`, la misma GPU de la muestra de unos pocos segundos a dos segundos en cuestión.

Casi todos los modelos de generación de imágenes modernos, como SDXL、SD3、FLUX、HunyuanDiT、Wan-Video, son modelos de potencial expansión, sólo en los sistemas de codificación automática、para hacer ruido U-Net o DiT) y en las condiciones de texto .

## 概念(El concepto)

### 流水线(El oleoducto)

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

- **变分自编码器（Variational Autoencoder，VAE）**El codificador transformará la imagen en representación potencial, para la formación de la imagen; el descifrador transformará la imagen en representación potencial.
- **文本编码器（Text encoder）**SD 1.x/2.x Utilizando CLIP 文本编码器,SDXL Utilizando CLIP-L + CLIP-G,SD3/FLUX Utilizando T5-XXL, producir palabras en la secuencia de inserción".""
- **U-Net**En cada nivel de resolución hay un nivel de atención de intercambio de los niveles de intercambio de los niveles de intercambio de datos.
- **调度器（Scheduler）**El método de predicción de ruido puede ser utilizado para el cálculo de la cantidad de ruidos que se producen en el sistema de predicción.
- **安全检查器（Safety checker）**:可选的输出图像过器,检测不适合工作场合 (NSFW) o contenido ilegal (continue infracción de la ley).

### 无分类器引导(Guía libre de clasificadores,CFG)

Normal textbook condiciones para cada palabra de la letra`c`El aprendizaje`epsilon_theta(x_t, t, c)` CFG en el mismo entrenamiento en la red, con un 10% de probabilidad de perder`c`, sustituido por emplazamiento en el espacio, para que un modelo simultáneamente predica condiciones con ruido incondicional.

```math
\epsilon = \epsilon_{\text{uncond}} + w \cdot (\epsilon_{\text{cond}} - \epsilon_{\text{uncond}})
```

`w`Es una fuerza de dirección.`w=0`Sin condiciones,`w=1`Para condiciones normales,`w>1`¦sacrificio de la diversidad, ¦ hacer que la producción sea más obediente ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦ ¦                                                                                                                                                                                                                                                      `w=7.5`¿Qué es eso?

CFG utiliza el gráfico de producción para alcanzar la calidad de producción.

### 潜在空间几何(Geometría latente del espacio)

El potencial de cuatro canales de VAE no es simplemente una imagen comprimida, sino una forma, su cálculo operacional se produce en ella; la U-Net también se desarrollará todo el presupuesto para este espacio.

两个推论:

1. **图生图（Img2img）**El código de imágenes se puede usar para representar, incluir parte del ruido, ejecutar un dispositivo de ruido, volver a resolver.
2. **图像修补（Inpainting）**: igual que el dibujo, pero el dispositivo de ruido sólo actualiza la zona cubierta, la zona no cubierta mantiene el código posterior de los posibles indicios.

### U-Net 架构(La arquitectura de la U-Net)

SD U-Net es la décima edición de TinyUNet, añade tres contenidos:

- Cada espacio tiene una resolución .**Transformer 模块**, contiene la atención propia y la atención intersectorial hacia el texto embebido.
- **时间嵌入（Time embedding）**: para el código de la cuerda de la derecha utilizar multilayer感知机 (MLP)
-  codificador y decodificador entre la resolución de la respuesta**跳跃连接（Skip connections）**¿Qué es eso?

SD 1.5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

### LoRA 微调(LoRA ajuste fino)

Estabilidad de difusión  completa micro-ajuste requiere 20 GB y más de 5 GB de almacenamiento, actualización 8.6 millones de parametros 低秩适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 低级适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适配 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 适 

```
原始：    W_q : (d_in, d_out)   冻结
LoRA:     W_q + alpha * (A @ B)   其中 A : (d_in, r), B : (r, d_out)

r 通常为 4–32。
```

Casi todas las comunidades micro-moduladas por LoRA, CIVITAI y Face Hugging 托管着数百万人.

### 常见调度器(Agendarios verás)

- **DDIM**: determinación, unos 50 pasos, simple:
- **Euler 祖先采样（Euler ancestral）**Como siempre, 30 50 步,样本略具更多变化──
- **DPM-Solver++ 2M Karras**La definición de la definición de la definición de un método de evaluación es la siguiente:
- **LCM / TCD / Turbo**El modelo de conformidad con los cambios, sacrificando parte de la calidad en cambio de 14 步采样.

En el`diffusers`El cambio de módulo sólo requiere una línea, a veces no requiere entrenamiento para resolver el problema de muestreo.

```figure
cv3-latent-compression
```

## 动手实现(Construirlo)

本课端到端使用 `diffusers`, en lugar de reconstruir desde cero, la difusión estable, necesita reconstruir VAE, el codificador de textos, U-Net y el redutor, todo tiene un curso especial, aquí el objetivo es aprender a usar las API de producción.

### 第 1 步:文生图(Pase 1: Texto a imagen)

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

`float16`Se reducirá la vida en la mitad, sin pérdida de calidad visible.`num_inference_steps=25`, de acuerdo con DDIM `num_inference_steps=50`¿Qué es eso?

### Paso 2: Cambiar el cronograma)

```python
from diffusers import DPMSolverMultistepScheduler, EulerAncestralDiscreteScheduler

pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.scheduler = EulerAncestralDiscreteScheduler.from_config(pipe.scheduler.config)
```

调度器状态与 U-Net 权重解, puede utilizar DDPM 训练, volver a usar cualquier调度器采样──

### Paso 3: Imagen a imagen)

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

`strength`Indicar el número de ruidos que se han vuelto a producir.

### Paso 4: Imagen de la pintura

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

### 第 5 步:加载 LoRA(Pase 5: Carga de LoRA)

```python
pipe.load_lora_weights(
    "artificialguybr/studioghibli-redmond-1-5v-studio-ghibli-lora-for-liberteredmond-sd-1-5",
    weight_name="StudioGhibliRedmond-15V-LiberteRedmond-StdGBRedmAF-StudioGhibli.safetensors",
)
pipe.fuse_lora(lora_scale=0.8)

image = pipe(prompt="a village square, StdGBRedmAF, Studio Ghibli").images[0]
```

模型卡中的触发短语(`StdGBRedmAF, Studio Ghibli`) para activar este estilo.`lora_scale`Control: 0.0 muestra que no tiene efecto, 1.0 muestra que tiene efecto completo.`fuse_lora`Se puede cambiar el adaptador de forma directa, pero no puede cambiar el adaptador de forma directa.`pipe.unfuse_lora()`¿Qué es eso?

### Paso 6: Entrenamiento en LoRA, boceto)

Realmente LoRA está entrenando`peft`O `diffusers.training`, en general como sigue:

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

只有LoRA 矩阵接收梯度,基础 U-Net、VAE 和文本编码器结──批次为 1 并启用梯度检查点(Gradiente control pointing) 时,8 GB 显存即可容纳──

## 实际应用(Use It)

Productos en la actualidad necesitan ser elegidos:

- **模型家族**• SD 1.5  adaptado a la comunidad de micro-modules, SDXL  adaptado a la mayor seguridad, SD3 / FLUX  adaptado al mejor nivel y a los requisitos de licencia más estrictos.
- **调度器**:2030 步用 DPM-Solver++ 2M Karras, retraso requerido inferior a 1 秒 con LCM-LoRA。
- **精度**¡Qué tan bueno es esto!`float16`,A100 及 actualización de los equipos usados `bfloat16`, que se muestra en el tiempo`bitsandbytes`Uso `int8`¿Qué es eso?
- **条件控制**: texto puro disponible, más fuerte control en la base de flujo de agua para aumentar ControlNet, usando Canny 边缘、深度或姿态。

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `AUTO1111`- ¿ Qué ?`ComfyUI`Producción de API `diffusers`¡ Qué !`accelerate`, o en conjunto con TensorRT 编译的 `optimum-nvidia`¿Qué es eso?

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-sd-pipeline-planner.md`Según el presupuesto de la tarjeta de espera, el objetivo y el permiso de la compañía, elegir SD 1.5 / SDXL / SD3 / FLUX 及调度器和精度的提示词──
- `outputs/skill-lora-training-setup.md`Para la auto-definición del conjunto de datos redactar un completo LoRA  entrenamiento de configuración, que contiene la descripción de imágenes  秩 批次大小和学习率的技能──

## 练习(Ejercicios)

1. **（简单）**¿ Qué ?`[1, 3, 5, 7.5, 10, 15]`En el centro`guidance_scale`¿De dónde comienza a surgir una falsa imagen?
2. **（中等）**取任意真实照片, en `StableDiffusionImg2ImgPipeline`El jefe`strength`Por qué no ?`[0.2, 0.4, 0.6, 0.8, 1.0]`¿Qué intensidad puede mantener la estructura al cambiar el estilo? ¿Por qué 1.0 ignora completamente la entrada?
3. **（困难）**Utiliza 1020 张 imágenes de un mismo objeto para entrenar LoRA, por ejemplo, 物、标志或角色, y genera nuevas escenas de ese objeto.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [使用潜在扩散合成高分辨率图像（Rombach 等，2022）](https://arxiv.org/abs/2112.10752)Espectivas de difusión estable, que contienen diversas experiencias de difusión de diseño
- [无分类器扩散引导（Ho 与 Salimans，2022）](https://arxiv.org/abs/2207.12598):CFG 论文
- [LoRA：大语言模型低秩适配（Hu 等，2021）](https://arxiv.org/abs/2106.09685)LoRA fue utilizado originalmente para el tratamiento de lenguaje natural, casi sin necesidad de modificaciones.
- [diffusers 文档](https://huggingface.co/docs/diffusers): Varios referentes de SD / SDXL / SD3 / FLUX 流水线
