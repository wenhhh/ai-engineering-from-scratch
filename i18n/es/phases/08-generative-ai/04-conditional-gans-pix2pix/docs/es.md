# 条件生成对抗网络与Pix2Pix(GANs condicionales y Pix2Pix)

> El primer gran avance de 2014 a 2017 fue controlar GAN. Produce: etiquetas adicionales, imágenes o frases. Pix2Pix logró una versión condicional de imágenes, en el área estrecha de imágenes a tareas de imágenes, hasta el momento todavía superando todos los modelos de imágenes de texto generales.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 06（U-Net），阶段 3 · 07（卷积神经网络）
**Time:** ~75 分钟

## 问题(El problema)

无条件 GAN 随机生成人脸,演示有用,生产无用――你想要的是:*草图转照片*、*地图转飞拍照片*、*白天场景转夜*、*灰度图上色*──$x$, requiere que la producción tenga algún significado en relación con la$y$ Cada uno $x$Hay muchas razones .$y$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                          

条件生成对抗网络(Condicional Red Generativa Adversarial, cGAN;Mirza 与 Osindero,2014) 将条件 $c$También me acompañan.$G$Y $D$La configuración de los sistemas de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de los consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de la consola de datos de los consola de datos de la consola de datos de los consola de datos de los consola de datos de la consola de datos de la consola de los consola de datos de los consola de datos de los consola de la consola de datos de los consola de los consola de la consola de datos de datos de los consola de datos de los consola de los Estados Unidos de América Latina es más avanzados de América del Norteamérica es más avanzada.

## 概念(El concepto)

![Pix2Pix：U-Net 生成器与 PatchGAN 判别器](../assets/pix2pix.svg)

**条件 G。** $G(x, z) \to y$En Pix2Pix,$z$Es el G                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

**条件 D。** $D(x, y) \to [0, 1]$△输入是(条件,输出) * este es el par*。$y$¿Cómo se puede$x$Un致, no sólo $y$Sí, sí, sí, sí.

**U-Net 生成器。**带跨越瓶的跳跃连接(Skip Connection) 编码器和解码器──对输入和输出共享低层结构(边缘、轮) 任务至关重要──没有跳跃连接,高频细节会消失──

**PatchGAN 判别器。**D no se produce un solo número falso, y se produce un solo número falso.$N \times N$网格, cada unidad juzgará aproximadamente 70×70 像素的感受野,最后取平均──这是马尔可夫随机场(Markov Random Field)假设:真实感是局部的──训练更快,参数更少,输出更清晰──

**损失。**

```math
\begin{aligned}
\text{loss}_G &= -\log D(x, G(x)) + \lambda \cdot \lVert y - G(x) \rVert_1 \\
\text{loss}_D &= -\log D(x, y) - \log(1 - D(x, G(x)))
\end{aligned}
```

El entrenamiento de estabilidad de L1 se impulsa hacia el objetivo conocido.$\lambda = 100$¿Qué es eso?

## CycleGAN: no está en el tiempo de datos

Pix2Pix 需要成对 $(x, y)$Número de datos:                                                                                                                                                                                                                                                             $G: X \to Y$Y $F: Y \to X$, entrenamiento$F(G(x)) \approx x$且 $G(F(y)) \approx y$ así no se necesita hacer por ejemplo, también se puede transformar el caballo en zebra  verano en invierno

En 2026 la función de control de imágenes a imágenes se utilizará principalmente en la difusión de control de redes (ControlNet, IP-Adapter) en lugar de CycleGAN, pero la idea de coherencia de ciclo sigue existiendo en casi todos los artículos de adaptación en el ámbito de la falta de paridad.

```figure
gx-patchgan
```

## 动手实现(Construirlo)

`code/main.py`En una dimensión de datos se realizan condiciones de microtipo GAN.$c$Es la tarea de generar una muestra de la distribución de condiciones de una determinada clase.

### 第 1 步:在 G 与 D 的输入中附加条件(Pase 1: añadir condición a las entradas G y D)

```python
def G(z, c, params):
    return mlp(concat([z, one_hot(c)]), params)

def D(x, c, params):
    return mlp(concat([x, one_hot(c)]), params)
```

独热编码(One-hot Encoding) 最简单──较大模型使用学习得到的嵌入式 (嵌入式) ‧逐特征线性调制 (特征线性调制) ‧ Feature-wise Linear Modulation (FiLM) ‧交叉注意力 (交叉注意力) ‧ Cross-attention (en inglés) ‧

### Paso 2: Conditional train (en tren condicional)

```python
for step in range(steps):
    x, c = sample_real_conditional()
    noise = sample_noise()
    update_D(x_real=x, x_fake=G(noise, c), c=c)
    update_G(noise, c)
```

Los componentes deben coincidir con la distribución real de las condiciones determinadas, no con la distribución marginal.

### Sección 3: Clasificación de salida (Step 3: verificación de salida por clase)

```python
for c in [0, 1]:
    samples = [G(noise, c) for noise in batch]
    mean_c = mean(samples)
    assert_near(mean_c, real_mean_for_class_c)
```

## 常见陷(Pitras)

- **忽略条件。**G 学会了边缘化, D 因条件信号太弱而从不惩罚──修复:更强地给 D 注入条件(在早期层,而不仅在末层),使用投影判别器(Proyección Discriminator;Miyato 与 Koyama,2018)。
- **L1 权重太低。**G 漂向任意看似真实、但不忠于输入的输出──Pix2Pix 类任务从 $\lambda \approx 100$¿Qué es esto?
- **L1 权重太高。**G 生成模糊输出, porque L1  todavía es $L_p$范数── entrenamiento estabilizado 后向下退火──
- **D 中的真实目标泄漏。**¿ Qué ?$(x, y)$拼接为 D 输入,而不只是 $y$◊否则 D 无法检查一致性──
- **类内模式崩溃（Mode Collapse）。**Cada clase puede ser destruida independientemente.

## 实际应用(Use It)

2026 año de imágenes a imágenes actual de la misión:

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

Las siguientes condiciones bajo Pix2Pix  siguen siendo adecuadas: a) Hay miles de componentes para ejemplos; b) tasks estrechos y repetidos; c) 需要快速推理──通用开放领域任务由扩散胜出──

## 交付成果(Envío)

保存 `outputs/skill-img2img-chooser.md` habilidades de recepción de tareas descripción  datos disponibles  capacidad de aprendizaje  capacidad de percepción de la similitud de los bloques de imágenes  aprendizaje de la similitud de imágenes  aprendizaje de la similitud de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches de imágenes  aprendizaje de parches  aprendizaje de imágenes  aprendizaje de parches  aprendizaje de imágenes  aprendizaje de parches  aprendizaje de imágenes  aprendizaje de parches  aprendizaje de imágenes  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje  aprendizaje   aprendizaje    aprendizaje                                                                                

## 练习(Ejercicios)

1. **简单。**修改                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, aumentar la tercera categoría, confirmar que cada clase de ruido se proyectará correctamente.
2. **中等。**En una configuración de un nivel, ¿se ha cambiado la claridad de la distribución de las condiciones?
3. **困难。**En una configuración de un nivel, se construye CycleGAN: dos distribuciones, dos generadores, pérdida de ciclo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 条件 GAN（Conditional GAN） | “带标签的 GAN” | G(z, c)、D(x, c)。两个网络都能看到条件。 |
| Pix2Pix | “图像到图像 GAN” | 使用 U-Net G、PatchGAN D 和 L1 损失的成对 cGAN。 |
| U-Net | “带跳跃连接的编码器与解码器” | 对称卷积网络，跳跃连接保留高频信息。 |
| PatchGAN | “局部真实感分类器” | D 输出逐图块分数，而非全局分数。 |
| CycleGAN | “无配对图像转换” | 两个 G 加循环一致性损失，无需成对数据。 |
| SPADE | “GauGAN” | 用语义图归一化中间激活，实现分割到图像生成。 |
| FiLM | “逐特征线性调制” | 条件产生逐特征仿射变换，低成本实现条件控制。 |

## 生产说明:Pix2Pix 作为延迟受限场景的基线(Nota de producción: Pix2Pix como una línea de base limitada por latencia)

Cuando se realiza un retraso en la distribución de datos y tareas estrechas, la producción de Pix2Pix se reduce a una escala de cantidad.

| 路径 | 步数 | 单张 L4 在 512² 下的典型延迟 |
|------|-------|----------------------------------------|
| Pix2Pix（U-Net 前向传播） | 1 | ~30 ms |
| SD-Inpaint 或 SD-Img2Img | 20 | ~1.2 s |
| SDXL-Turbo Img2Img | 1-4 | ~0.15-0.35 s |
| ControlNet + SDXL base | 20-30 | ~3-5 s |

Pix2Pix en estado de estado gana la misma cantidad de flows por pedido. La práctica moderna es que se entregue un modelo de Pix2Pix en forma de vapor para realizar una tarea más pequeña.

## 延伸阅读(Lea más)

- [Mirza 与 Osindero（2014）：条件生成对抗网络（Conditional Generative Adversarial Nets）](https://arxiv.org/abs/1411.1784):cGAN 论文。
- [Isola 等（2017）：使用条件对抗网络进行图像到图像转换（Image-to-Image Translation with Conditional Adversarial Networks）](https://arxiv.org/abs/1611.07004)¿Qué es esto?
- [Zhu 等（2017）：使用循环一致对抗网络进行无配对图像转换（Unpaired Image-to-Image Translation using Cycle-Consistent Adversarial Networks）](https://arxiv.org/abs/1703.10593)El ciclista.
- [Wang 等（2018）：使用条件 GAN 合成高分辨率图像（High-Resolution Image Synthesis with Conditional GANs）](https://arxiv.org/abs/1711.11585)¿Qué es esto?
- [Park 等（2019）：使用空间自适应归一化进行语义图像合成（Semantic Image Synthesis with Spatially-Adaptive Normalization）](https://arxiv.org/abs/1903.07291):SPADE/GauGAN。
- [Miyato 与 Koyama（2018）：带投影判别器的 cGAN（cGANs with Projection Discriminator）](https://arxiv.org/abs/1802.05637):投影 D。
