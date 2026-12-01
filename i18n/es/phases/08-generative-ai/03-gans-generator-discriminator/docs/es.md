# 生成对抗网络: generadores y jueces

> Goodfellow en 2014 las habilidades de este año son saltar por completo sobre la densidad. Dos redes, una falsedad, una falsedad; continua la oposición, hasta que la falsedad no puede distinguirse. Parece que no debe funcionar, también a menudo falla. Pero cuando se logra, en el campo estrecho, su modelo sigue siendo el más claro de la literatura.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 08（优化器），阶段 8 · 02（VAE）
**Time:** ~75 分钟

## 问题(El problema)

变分自编码器 (Variational Autoencoder, VAE) es un modelo de error, debido a la media de error de la media de la máquina de codificación (Median Square Error, MSE) pérdida de la media de valor de la imagen es la mejor de la base, mientras que muchos números razonables tienen un valor promedio de la figura.

El buen amigo de la mente: entrenamiento de la clase$D(x)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $G(z)$ engaño $D$¿Qué es eso?$G$La pérdida de señales proviene de$D$Cuando se trata de un juicio sobre la realidad.$G$改进,信号也更新,追逐不断移动的目标──如果两个网络都收,$G$Es que nunca lo escribí.`log p(x)`En el caso de aprender a distribuir datos.

Esto es lo que se dice en la matemática.

```math
\min_G \max_D \; \mathbb{E}_{\text{real}}[\log D(x)] + \mathbb{E}_{\text{fake}}[\log(1 - D(G(z)))]
```

En 2026 años, generar la generación de redes (GAN) ya no es el generador más avanzado, la difusión y la compatibilidad de corrientes se han apoderado de la corona. Pero StyleGAN 2/3 sigue siendo el modelo de persona más claro que se haya entregado.

## 概念(El concepto)

![GAN 训练：生成器与判别器的极小极大博弈](../assets/gan.svg)

**生成器（Generator）$G(z)$。**Se puede ver el ruido.$z \sim \mathcal{N}(0, I)$映射为样本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $\hat{x}$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △    △ △ △ △ △                                                                         

**判别器（Discriminator）$D(x)$。**将样本映射为标量概率 (或分数) ⋅ verdad → 1, falsificación → 0⋅

**损失。**两种交替更新:

- **训练 $D$：** $\text{loss}_D = -[ \log D(x) + \log(1 - D(G(z))) ]$△真实=1、伪造=0 的二元交叉(Binary Cross-Entropy, BCE) △
- **训练 $G$：** $\text{loss}_G = -\log D(G(z))$这是好友 使用的*非和(Non-saturating) *形式;原始的 $\log(1 - D(G(z)))$En el$D$Es muy seguro, hace desaparecer la escalada.

**训练循环。** $D$更新一步,$G$更新一步,反复执行──

**为何有效。**Si$G$完美匹配 $p_{\text{data}}$¿ Qué ?$D$Es imposible que mejor que la conjetura, sólo puede salir en 0.5;$G$No se puede obtener más gradiente, alcanzar el equilibrio.

**为何失效。**模式崩(Modo de colapso;$G$找到 $D$∞ Un tipo de patrón que no se puede reconocer ∞$D$Aprendiste muy rápido,$\log D$和) 、 entrenamiento no está estable                                                                                                                                                                                                                                                          

## 让 GAN 可用变体(Variantes que hicieron que GAN funcionaran)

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

## 动手实现(Construirlo)

`code/main.py`En un nivel doble de datos mixtos entrenar en GAN de tipo micro. Generadores y jueces son una sola oculta capas de percepción de múltiples niveles.

### Se trata de un proceso de reducción de los costes de producción de los productos de la industria.

Cuando D, de alta confianza, se hace un falso juicio sobre G, el buen amigo original pierde.$\log(1 - D(G(z)))$趋向 0──此时 G 的梯度基本为零,无法改进──非和形式 $-\log D(G(z))$La actitud de la gente se ha vuelto más fuerte y se ha vuelto más fuerte.

```python
def g_loss(d_fake):
    # maximize log D(G(z))  <=>  minimize -log D(G(z))
    return -sum(math.log(max(p, 1e-8)) for p in d_fake) / len(d_fake)
```

### Paso 2: un generador de datos por paso)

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

Se necesita un nuevo modelo de falsificación, o la escala ya está pasada de tiempo.

### 第 3 步:监测模式崩(Pase 3: vigila para el colapso del modo)

```python
if step % 200 == 0:
    samples = [G(z) for z in sample_noise(500)]
    mode_a = sum(1 for s in samples if s < 0)
    mode_b = 500 - mode_a
    if min(mode_a, mode_b) < 50:
        print("  [!] mode collapse: one mode is starved")
```

典型症状: uno de los dos modelos reales ya no se genera más.

## 常见陷(Pitras)

- **判别器过强。**La tasa de aprendizaje de D se reduce de 2 a 5 veces, o se suma a los casos/niveles de ruido.
- **生成器记住单个模式。**给 D 输入加噪声,使用小批量判别层 (Minibatch Discrimination),或改用 WGAN-GP。
- **批归一化泄漏统计量。**Real batería y falsificación de la misma batería de regeneración de la normalización de la serie, Bn) niveles de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la clasificación de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la
- **钻起始分数的空子。**样本少时,弗雷歇起始距离 (Fréchet Inception Distance, FID) con el número de puntos de partida (Inception Score, IS)
- **条件任务中的单次采样并不属实。**Usted todavía necesita una guía de la clase de la medida de la técnica de corte y de la pesquisa, para obtener una salida disponible.

## 实际应用(Use It)

GAN 技术 de 2026 años:

| 场景 | 选择 |
|-----------|------|
| 固定姿态的照片级真实人脸 | StyleGAN3（最清晰、最小） |
| 动漫／风格化人脸 | StyleGAN-XL 或 Stable Diffusion LoRA |
| 图像到图像转换 | Pix2Pix／CycleGAN（阶段 8 · 04）或 ControlNet（阶段 8 · 08） |
| 快速单步文生图 | 扩散的对抗蒸馏（SDXL-Turbo、SD3-Turbo） |
| 扩散训练器内部的感知损失 | 对图像裁剪块使用小型 GAN 判别器 |
| 多模态、开放式任务 | 不用 GAN，改用扩散或流匹配 |

GAN 清晰但领域狭──一旦领域扩展到照片、任意文本提示词、视频,就转向扩散──对抗技巧作为组件(感知损失、蒸)延续,而不是独立生成器──

## 交付成果(Envío)

保存 `outputs/skill-gan-debugger.md` habilidades de recepción de GAN  funcionamiento de GAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

## 练习(Ejercicios)

1. **简单。**Usado por error`code/main.py`, re-establecimiento `D_LR = 5 * G_LR`¿Las pérdidas de peso de G se vuelven constantes?
2. **中等。**Usando WGAN 损失 sustituir a Goodfellow BCE:$\text{loss}_D = \mathbb{E}[D(\text{fake})] - \mathbb{E}[D(\text{real})]$¿Qué es esto?$\text{loss}_G = -\mathbb{E}[D(\text{fake})]$, D 权重剪到 `[-0.01, 0.01]`¿Es el entrenamiento más estable?
3. **困难。**Para ampliar el ejemplar de una dimensión a datos de dos dimensiones, los ejemplos de una dimensión se extienden a 8 niveles de distribución de datos.

## 关键术语(Términos clave)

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

## 生产说明:单次推理是 GAN 的长期优势(Nota de producción: la inferencia de un solo disparo es la ventaja duradera de GAN)

GAN ya no es líder en la calidad de las muestras generadas en el ámbito abierto, pero el costo de la investigación sigue siendo líder.

- **没有预填充和解码阶段。**Sólo una vez.$G(z)$Antes de la difusión, el tiempo de la primera señal, el tiempo de la primera señal, el tiempo de la primera señal.
- **没有键值缓存（KV-cache）压力。**El único estado es el peso de la carga.
- **连续批处理很简单。**Cada vez que se solicita un número de floating point operations (FLOPs) es igual y fijo, por lo que el servidor puede alcanzar el objetivo de ocupación de los lotes de espera.

Por lo tanto, el GAN 蒸(SDXL-Turbo、SD3-Turbo、ADD、LCM) es la principal tecnología de 2026: mantener la distribución del modelo de base de propagación, que se comprimirá de 20 a 50 pasos de la distribución de la línea de flujo de agua para 1 a 4 veces la propagación de GAN 式前向传播──对抗损失仍作为训练时调节手段,将慢生成器变快──

## 延伸阅读(Lea más)

- [Goodfellow 等（2014）：生成对抗网络（Generative Adversarial Nets）](https://arxiv.org/abs/1406.2661):原始 GAN 论文。
- [Radford 等（2015）：用 DCGAN 进行无监督表示学习（Unsupervised Representation Learning with DCGAN）](https://arxiv.org/abs/1511.06434)Es el primer establecimiento.
- [Arjovsky、Chintala、Bottou（2017）：Wasserstein GAN](https://arxiv.org/abs/1701.07875)¿Qué es eso?
- [Miyato 等（2018）：GAN 的谱归一化（Spectral Normalization for GANs）](https://arxiv.org/abs/1802.05957)Es un buen ejemplo.
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)El estilo es muy bueno.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)El estilo de la vida.
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation）](https://arxiv.org/abs/2311.17042)Es un buen ejemplo.
