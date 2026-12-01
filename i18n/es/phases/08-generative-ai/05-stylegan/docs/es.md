# El estiloGAN

> El número de generadores$z$Con el tiempo, mezclarse en cada capa.$z$映射成中间变量                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $w$, re-a través de AdaIN en cada nivel de resolución * inyección * $w$ Sólo este cambio ha resuelto el potencial espacio, hacer que la fotografía de los caras de la gente real sea un problema resuelto durante siete años

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 03（GAN），阶段 4 · 08（归一化），阶段 3 · 07（卷积神经网络）
**Time:** ~45 分钟

## 问题(El problema)

DCGAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $z$映射为图像── problema es $z$Control todo: pose­ción, luz, identidad, contexto.$z$De algún eje se mueve, cuatro personas se cambian. No puedes exigir un modelo de la misma persona, diferente postura.

Karras etc(2019,NVIDIA) propone: no lo haga directamente $z$输入卷积层──用恒定的 `4×4×512`张量作为网络输入,学习一个八层多层感知机(Multilayer Perceptron,MLP),将 $z \in Z \to w \in W$△ a través de * autoadaptación ejemplos de regeneración  Adaptive Instance Normalization, AdaIN) * en cada resolución$w$: primero se vuelve a utilizar$w$La imagen de la imagen se reduce a la de la imagen de la imagen.

El resultado es:$W$El eje de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la de la imagen de la imagen de la imagen de la imagen de la de la de la imagen de la de la imagen de la de la.$w$, de alta resolución de la imagen de la B $w$, es posible intercambiar dos estilos de imágenes. Esto abrió la edición, el estilo de los ámbitos, así como la dirección de estudio de todo el estilo.

## 概念(El concepto)

![StyleGAN：映射网络、AdaIN 与逐层噪声](../assets/stylegan.svg)

**映射网络（Mapping Network）。** $f: Z \to W$, ocho niveles de MLP.$Z = \mathcal{N}(0, I)^{512}$¿Qué es eso?$W$No es obligatorio para la distribución de datos, sino que se aprende a adaptarse a la forma de los datos.

**合成网络（Synthesis Network）。**Desde el aprendizaje habitual`4×4×512`開始── cada uno de los bloques de resolución:`upsample → conv → AdaIN(w_i) → noise → conv → AdaIN(w_i) → noise`Resolución de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de

**AdaIN。**

```math
\mathop{\mathrm{AdaIN}}(x, y) = y_{\text{scale}} \cdot \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x)} + y_{\text{bias}}
```

Entre ellos $y_{\text{scale}}$Con$y_{\text{bias}}$Desde$w$El tipo de imagen es el tipo de imagen de la imagen de la imagen de la imagen de la imagen.

**逐层噪声（Per-layer Noise）。**Para cada característica se incluye el ruido de un solo canal, mediante el acrecentamiento de los factores de cada canal que se pueden aprender.

**截断技巧（Truncation Trick）。**推理时采样 $z$, calcular $w = \text{mapping}(z)$, re-cuenta $w' = \hat{w} + \psi \cdot (w - \hat{w})$, entre ellos $\hat{w}$Es una gran cantidad de muestras.$w$平均值──$\psi < 1$EstilGAN 演示都使用 $\psi \approx 0.7$¿Qué es eso?

## StyleGAN 1 hasta 2 hasta 3

| 版本 | 年份 | 创新 |
|---------|------|------------|
| StyleGAN | 2019 | 映射网络、AdaIN、噪声与渐进增长。 |
| StyleGAN2 | 2020 | 用权重解调（Weight Demodulation）替代 AdaIN（修复水滴伪影）；跳跃／残差架构；路径长度正则化。 |
| StyleGAN3 | 2021 | 无混叠卷积与等变卷积核，消除纹理粘在像素网格上的现象。 |
| StyleGAN-XL | 2022 | 类别条件、1024²、ImageNet。 |
| R3GAN | 2024 | 以更强正则化重塑方案；参数少 20 倍，在 FFHQ-1024 上缩小与扩散的差距。 |

En el año 2026, StyleGAN3 sigue siendo el siguiente escenario: a) alta tasa de fotos en un área estrecha; b) poca muestra de fotos en el área adaptada; c) editores basados en la reevolución; c) encuentran fotos reales en un nuevo conjunto de datos.$w$, reeditar$w$En el ámbito de la vida libre, no se debe escogerlo, se debe difundirlo.

```figure
gx-stylegan-mapping
```

## 动手实现(Construirlo)

`code/main.py`En un nivel de implementar juguete  estilo de la luz  GAN : mapear MLP  recibir se puede aprender  constante $w$导出的缩放/偏置进行调制的合成函数,以及逐层噪声──它展示仿射调制注入 $w$El efecto puede ser igual o superior a ese.$z$拼接到生成器输入──

### 第 1 步:映射网络(Pase 1: red de mapeo)

```python
def mapping(z, M):
    h = z
    for i in range(num_layers):
        h = leaky_relu(add(matmul(M[f"W{i}"], h), M[f"b{i}"]))
    return h
```

### Sección 2: Normalización de instancia adaptativa)

```python
def adain(x, w_scale, w_bias):
    mu = mean(x)
    sd = std(x)
    x_norm = [(xi - mu) / (sd + 1e-8) for xi in x]
    return [w_scale * xi + w_bias for xi in x_norm]
```

                                                                                                                                                                                                                                                              $w$Se obtiene una proyección.

### Paso 3: ruido por capa)

```python
def add_noise(x, sigma, rng):
    return [xi + sigma * rng.gauss(0, 1) for xi in x]
```

Cada paso de sigma se puede aprender.

## 常见陷(Pitras)

- **水滴伪影（Droplet Artifacts）。**La AdaIN de StyleGAN 1 se pondrá en valor medio, lo que provocará que aparezca un grupo de elementos en el gráfico.
- **纹理粘连（Texture Sticking）。**La estructura de StyleGAN 1、2 sigue a la imagen de un sitáculo y no a la de un objeto, se puede ver en el tiempo de inserción.
- **模式覆盖（Mode Coverage）。**截断 `ψ < 0.7`Se ve limpio, pero sólo de una zona de tamaño reducido; necesita una variedad de usos.`ψ = 1.0`¿Qué es eso?
- **反演有损。**Voy a hacer una foto real.$W$Normalmente se utiliza en optimización o en codificador (e4e、ReStyle、HyperStyle) ⋅

## 实际应用(Use It)

| 用途 | 方法 |
|----------|----------|
| 照片级真实人脸（动漫、产品、窄领域） | StyleGAN3 FFHQ／自定义微调 |
| 从照片编辑人脸 | e4e 反演 + StyleSpace／InterFaceGAN 方向 |
| 换脸／表情动作重演 | StyleGAN + 编码器 + 混合 |
| 虚拟形象流水线 | StyleGAN3 配合自适应判别器增强（Adaptive Discriminator Augmentation，ADA）做少数据微调 |
| 少量图像的领域适应 | 冻结映射网络，微调合成网络 |
| 多模态或文本条件生成 | 不用它，改用扩散 |

对于输出就是一张人脸照片的产品级演示,在相同质量门下,StyleGAN在推理成本(单次前向传播,4090上 <10ms) 和清晰度上胜过扩散──

## 交付成果(Envío)

保存 `outputs/skill-stylegan-inversion.md`                                                                                                                                                                                                                                                               $W$En el caso de los medios de comunicación, el contenido de la página web se puede utilizar en el sitio web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página de la página web de la página de la página de la página web de la web de la página de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de la web de de la web de la web de la web de la web de de de la web de la web de la web de la web de de de de la web de de de de la web de la web de la web de de de de de la web de de la web de la web de de la web de de la web de de la web de de de de de la web de la web de de de la web de la web de de de de la web de la web de de de

## 练习(Ejercicios)

1. **简单。**Por lo demás .`adain_on=True`Y `adain_on=False`运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Comparar la dispersión de la producción de variables fijas con la dispersión de variables perturbadoras.
2. **中等。**实现混合正则化(Mixing Regularization): para el entrenamiento de la cantidad de cálculos $w_a$¿Qué es esto?$w_b$, sintetizado la primera mitad de la parte us$w_a$, la última parte us$w_b$¿Ha aprendido a resolver el problema?
3. **困难。**取预训练 StyleGAN3 FFHQ 模型(ffhq-1024.pkl), en códigos de ejemplos en el entrenamiento de apoyo a la máquina de velocidad(Support Vector Machine,SVM), encontrar control微笑 $w$方向; report推动多远后身份开始漂移──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 映射网络（Mapping Network） | “那个 MLP” | $f: Z \to W$，八层，将潜空间几何与数据统计解耦。 |
| W 空间（W Space） | “风格空间” | 映射网络的输出，大致解耦。 |
| AdaIN | “自适应实例归一化” | 归一化特征图，再由 $w$ 投影进行缩放和平移。 |
| 截断技巧（Truncation Trick） | “Psi” | $w = \text{mean} + \psi \cdot (w - \text{mean})$，$\psi<1$ 以多样性换质量。 |
| 路径长度正则化（Path-length Regularization） | “PL 正则化” | 惩罚单位 $w$ 变化引起的过大图像变化，使 $W$ 更平滑。 |
| 权重解调（Weight Demodulation） | “StyleGAN2 的修复” | 归一化卷积权重而非激活，消除水滴伪影。 |
| 无混叠（Alias-free） | “StyleGAN3 的技巧” | 加窗 sinc 滤波器，消除纹理粘附像素网格。 |
| 反演（Inversion） | “为真实图像找到 w” | 优化或编码 $x \to w$，使 $G(w) \approx x$。 |

## 生产说明:为何 2026 年仍交付 StyleGAN(Nota de producción: por qué StyleGAN todavía se envíe en 2026)

StyleGAN3 en 4090 上生成一张 10242 FFHQ 人脸不到10 ms:`num_steps = 1`, sin VAE 解码, sin交叉注意计算―― desde el punto de vista de la producción, es la limitación de retraso del generador de imágenes― con resolución baja, 50 步 SDXL加 VAE 解码约需3秒,差为 **300 倍** Para los productos de un sector estrecho (servicios de imagen virtual, documentos de identidad, etc.), el coste total de propiedad, TCO) es superior a la producción.

两个运维影响:

- **无需调度器，也无需批处理器。** El logro de la tasa de ocupación objetivo de la mayoría de los grupos estáticos es fundamental para el desarrollo de los grandes modelos de lenguaje (LLM) y la difusión, pero aquí el número de flows de cada solicitud es el mismo, por lo que no hay beneficios.
- **截断 `ψ` 是安全调节参数。** `ψ < 0.7`Desde la distribución de la red de valores de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la región de la cuenca.`ψ`, usuarios superiores lo mejoraron.

## 延伸阅读(Lea más)

- [Karras 等（2019）：基于风格的 GAN 生成器架构（A Style-Based Generator Architecture for GANs）](https://arxiv.org/abs/1812.04948)¿Qué es esto?
- [Karras 等（2020）：分析与改进 StyleGAN 图像质量（Analyzing and Improving the Image Quality of StyleGAN）](https://arxiv.org/abs/1912.04958)El estilo es muy bueno.
- [Karras 等（2021）：无混叠生成对抗网络（Alias-Free Generative Adversarial Networks）](https://arxiv.org/abs/2106.12423)El estilo de la vida.
- [Tov 等（2021）：为 StyleGAN 图像操作设计编码器（Designing an Encoder for StyleGAN Image Manipulation）](https://arxiv.org/abs/2102.02766)¡No hay nada que hacer!
- [Sauer 等（2022）：StyleGAN-XL：将 StyleGAN 扩展到大型多样数据集（StyleGAN-XL: Scaling StyleGAN to Large Diverse Datasets）](https://arxiv.org/abs/2202.00273)El estilo de la vida
- [Huang 等（2024）：R3GAN：GAN 已死，GAN 万岁！（R3GAN: The GAN is dead; long live the GAN!）](https://arxiv.org/abs/2501.05441)Moderno: el mínimo GAN 方案。
