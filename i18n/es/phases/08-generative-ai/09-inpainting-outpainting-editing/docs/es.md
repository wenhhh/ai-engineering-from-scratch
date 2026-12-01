# 局部重绘、扩图与图像编辑(Inpinting, Outpainting & Image Editing)

> 文生图创造新内容,局部重绘修复既有内容──在生产中,70%可计费图像工作是编辑:换背景、去标志、扩画布、重生一只手──局部重绘是扩散发挥价值的地方──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 8 · 08（ControlNet 与 LoRA）
**Time:** ~75 分钟

## 问题(El problema)

客户发来一张完美产品图,背景却有分散注意的招牌――你想抹掉招牌,剩余像素完全不变――不能从零文生图,否则颜色、光照、产品角度都会变化――你只想重新生成*掩码区域*,并让它遵循周围上下文――

Éste es el resultado de la investigación.

- **局部重绘（Inpainting）。**Re-generar la imagen interna, mantener la imagen externa.
- **扩图（Outpainting）。**重新生成掩码外部 (o fuera del cuadro), conservar el interior (o interior).
- **图像编辑（Image Editing）。**Re-generar toda la imagen, pero mantener con la lenguaje o estructura original del dibujo.

2026 年 每条扩散流水线都提供局部重绘模式:Flux.1-Fill、Stable Diffusion Inpaint、SDXL-Inpaint、DALL-E 3 Edit── siguen el mismo principio──

## 概念(El concepto)

![局部重绘：感知掩码的去噪，通过重新注入保留上下文](../assets/inpainting.svg)

### 朴素方法及其问题(El enfoque ingenuo (y por qué es incorrecto))

带掩码运行标准文生图. 带掩码运行标准文生图. 带掩码区域的不掩码区域的变量, se sustituye por resultados de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen.

### 专用局部重绘模型 (El modelo de pintura adecuado)

 Entrenamiento                                                                                                                                                                                                                                                             

```text
input = concat([ noisy_latent (4ch), encoded_image (4ch), mask (1ch) ], dim=channel)
```

 Extraway es una copia de la imagen de origen de la VAE  codificada posteriormente con un solo paso de escondite.  Entrenamiento en el que el modelo cubre la zona de la imagen, haciendo que el modelo sólo haga ruido en la zona de escondite;  no cubre la zona como un segmento de limpieza.  Proposición de que el modelo pueda ver el contenido de la zona de escondite, generando complementos coordinados.

SD-Inpaint、SDXL-Inpaint、Flux-Fill 都采用这种9通道(或类似)输入──diffusers 提供`StableDiffusionInpaintPipeline`¿Qué es esto?`FluxFillPipeline`¿Qué es eso?

### SDEdit(Meng 等,2022):无需重训的编辑(SDEdit (Meng et al., 2022)  edición gratuita)

Para la fuente de aumento de ruido a algún medio.`t`, y luego usar el nuevo consejo de palabras se volverá hacia atrás desde `t`运行到0──无需重训──起始 `t`En la verdad y la libertad de creación

- `t/T = 0.3`→                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- `t/T = 0.6`→ Medio editado, conservado
- `t/T = 0.9`→ Desde casi puro ruido generado, muy pocos conservados

### InstructPix2Pix(Brooks etc,2023)(InstructPix2Pix (Brooks et al., 2023))

En el`(input_image, instruction, output_image)`Tres grupos de la pequeña red de distribución de modelos. Proporcionar tiempo simultáneamente con la entrada de imágenes y instrucciones de texto.

### RePaint(Lugmayr等,2022)(RePaint (Lugmayr et al., 2022))

Mantener un modelo de expansión incondicional. En cada paso contrario, el modelo de recolección de imágenes se vuelve a generar de vez en cuando, y se vuelve a generar un estado más ruidoso, evitando así la falsa imagen de la frontera.

```figure
inpaint-mask-reinject
```

## 动手实现(Construirlo)

`code/main.py`En los cinco dimensiones de datos, se realiza un rediseño de la zona de juego en un nivel. En los cinco dimensiones de datos mezclados, se entrenan DDPM, cada muestra está compuesta por 5 puntos de subida de uno de los dos.

### 第 1 步:五维 DDPM 数据(Pase 1: 5-D datos de DDPM)

```python
def sample_data(rng):
    cluster = rng.choice([0, 1])
    center = [-1.0] * 5 if cluster == 0 else [1.0] * 5
    return [c + rng.gauss(0, 0.2) for c in center], cluster
```

### Paso 2: denoiser de tren en todos los 5 dims)

标准 DDPM──网络对五维带噪音输入输出五维噪音预测──

### Paso 3: en la inferencia, máscara consciente inverso)

```python
def inpaint_step(x_t, mask, clean_image, alpha_bars, t, rng):
    # replace unmasked dims with a freshly noised version of the clean source
    a_bar = alpha_bars[t]
    for i in range(len(x_t)):
        if not mask[i]:
            x_t[i] = math.sqrt(a_bar) * clean_image[i] + math.sqrt(1 - a_bar) * rng.gauss(0, 1)
    # ...then run the normal reverse step on x_t
```

Es un método simple, eficaz para los juguetes.

### 第 4 步: expand图(Pase 4: pintado)

扩图就是反转掩码的局部重绘:遮住新建的、原本不存在的画布,使用原图填补其余部分──训练目标完全相同──

## 常见陷(Pitras)

- **接缝（Seams）。**朴素方法留下可见边界,因为 la información de la gradiencia no puede cruzar el ocultamiento。修复: ocultamiento de la inflación 8 a 16 像素, o utilizar un modelo de rediseño en la localidad especial。
- **掩码泄漏（Mask Leakage）。**条件图像未遮蔽区域质量差或有噪音,会污染掩码内生成──先去噪音或轻微模糊──
- **CFG 与掩码大小交互。**Alto CFG aumentó el bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo bajo
- **SDEdit 保真度断崖。**Desde`t/T = 0.5`¿ Qué ?`t/T = 0.6`Es posible perder la identidad del sujeto.
- **提示词不匹配。**提示词应描述*整张*图像,而不仅仅是新内容──用一只猫坐在椅子,而不是一只猫──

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

SAM(Meta de Segmento Cualquier cosa,2023)加扩散局部重绘,是 2026年背景移除流水线──SAM 2(2024)可处理视频──

## 交付成果(Envío)

保存 `outputs/skill-editing-pipeline.md` habilidades de recepción de imágenes originales, descripciones editoriales, opciones de dibujo, etc.

## 练习(Ejercicios)

1. **简单。**En el`code/main.py`¿Cuál es la proporción de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la masa de la
2. **中等。**实现 RePaint: cada 10 个反向步骤跳回 5 步 (más ruido),再再去噪──测掩码边缘的边界残差是否减小──
3. **困难。**Usando difusores de cara abrazada en 20 个人的脸重生任务上比较 SD 1.5 Inpaint + ControlNet-Openpose 和 Flux.1-Fill──分别为姿态遵循与身份保持打分──

## 关键术语(Términos clave)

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

## 生产说明:编辑流水线对延迟敏感(Nota de producción: las líneas de edición son sensibles a la latencia)

Usuario editar imágenes cuando espera regresar a menos de 5 segundos. En 10242 pasos SDXL-Inpaint 需 3至4 segundos,另有 SAM 掩码生成(约200 ms) y VAE 编解码(合计约500 ms) 

- **SAM-H 较慢。**10242 下 SAM-H 约200 ms, SAM-ViT-B 约40 ms,质量损失小──SAM 2(视频) aumentar el tiempo维开销,单图编辑不要使用它──
- **尽可能跳过编码。** `pipe.image_processor.preprocess(img)`编码为潜变量──若保持上次生成的潜变量(代编辑界面很常见), 通过 `latents=...`直接传进, saltó una vez VAE 编码──
- **掩码膨胀也影响吞吐量。**El pequeño encubierto significa que la mayor parte de la transmisión de la red se desperdicia, ya que las imágenes no encubiertas se fijan de cualquier manera.`diffusers`de la `StableDiffusionInpaintPipeline`始终运行完整 U-Net; sólo 9 通道专用局部重绘变体利用掩码计算──
- **Flux-Kontext 是 2025 年的答案。**¿ Qué ?`(source_image, instruction)`单次前向传播,无独立掩码,无 SDEdit 噪声扫描──H100 上约1.5秒交付一次编辑──架构启示:合并阶段──

## 延伸阅读(Lea más)

- [Lugmayr 等（2022）：RePaint：使用去噪扩散概率模型进行局部重绘（RePaint: Inpainting using Denoising Diffusion Probabilistic Models）](https://arxiv.org/abs/2201.09865)No hay necesidad de entrenamiento.
- [Meng 等（2022）：SDEdit：使用随机微分方程引导图像合成与编辑（SDEdit: Guided Image Synthesis and Editing with Stochastic Differential Equations）](https://arxiv.org/abs/2108.01073)¿Qué es eso?
- [Brooks、Holynski、Efros（2023）：InstructPix2Pix](https://arxiv.org/abs/2211.09800):文本指令编辑──
- [Kirillov 等（2023）：分割一切（Segment Anything）](https://arxiv.org/abs/2304.02643)- ¿Qué quieres decir?
- [Ravi 等（2024）：SAM 2：分割图像与视频中的一切（SAM 2: Segment Anything in Images and Videos）](https://arxiv.org/abs/2408.00714): VIDEO SAM。
- [Hertz 等（2022）：通过交叉注意力控制实现提示词到提示词图像编辑（Prompt-to-Prompt Image Editing with Cross-Attention Control）](https://arxiv.org/abs/2208.01626): atención nivel de edición
- [Black Forest Labs（2024）：Flux.1-Fill 与 Flux.1-Kontext](https://blackforestlabs.ai/flux-1-tools/):2024 años de herramientas.
