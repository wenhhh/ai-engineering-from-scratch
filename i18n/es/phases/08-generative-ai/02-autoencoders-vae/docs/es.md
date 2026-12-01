# Autodecodificadores y Autodecodificadores Variativos (VAE)

> Normalmente, el auto-codificador primero se comprime re-construye. Se recuerda, pero no se genera.$z = \mu + \sigma \cdot \epsilon$Esta técnica de parámetriz de peso, te permite que en 2026 todos los modelos de imagen de expansión y flujo de espacio utilizadas estén en el extremo de entrada con VAE.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 3 · 02（反向传播），阶段 3 · 07（卷积神经网络），阶段 8 · 01（分类）
**Time:** ~75 分钟

## 问题(El problema)

El MNIST de 784 像素 se comprime en 16 números de código, luego se vuelve a construir. Normalmente, el sistema de código de rediseño de un sistema de rediseño de rediseño de un sistema de rediseño de rediseño de 784 像素的 MNIST 数字缩缩成包含16个编码,然后重建.

Lo que realmente quieres es: a) Codificar el espacio es una distribución fácil, por ejemplo, una distribución de alto y bajo.$\mathcal{N}(0, I)$• b) Descifrar cualquier tipo de código que pueda generar números razonables; c) El codificador y el codificador siguen teniendo una buena capacidad de compresión.

Kingma propuso en 2013 VAE a través de la siguiente manera de resolverlo: entrenamiento codificador de salida * distribución * $q(z \mid x) = \mathcal{N}(\mu(x), \sigma(x)^2)$, con KL 散度(KullbackLeibler Divergencia,KL) castigo se distribuirá hacia el futuro $\mathcal{N}(0, I)$, de nuevo$q(z \mid x)$采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $z$后解码──推理时丢弃编码器, 采样 $z \sim \mathcal{N}(0, I)$No se puede resolver el problema.

2026 años VAE  muy pocas entregas independientes, ya que la calidad de imagen pura ha sido extendida más allá, pero todavía es el primer codificador de todos los modelos de expansión espacial (SD 1/2/XL/3、Flux、AudioCraft) ⋅ aprender a entender VAE, ya aprender a entender cada imagen que utiliza en la línea de flujo de agua.

## 概念(El concepto)

![自编码器与 VAE：重参数化技巧](../assets/vae.svg)

**自编码器（Autoencoder）。** $z = \text{encoder}(x)$¿ Qué ?$\hat{x} = \text{decoder}(z)$, pérdida = $\lVert x - \hat{x} \rVert^2$◊ 编码空间 no tiene estructura―

**VAE 编码器。**输出 dos emportos:$\mu(x)$Con$\log \sigma^2(x)$ Definirlas$q(z \mid x) = \mathcal{N}(\mu, \mathop{\mathrm{diag}}(\sigma^2))$¿Qué es eso?

**重参数化技巧（Reparameterization Trick）。**Desde$q(z \mid x)$样样不可微──将样本改写为 $z = \mu + \sigma \cdot \epsilon$, entre ellos $\epsilon \sim \mathcal{N}(0, I)$Ahora mismo.$z$Sí $(\mu, \sigma)$La función de determinación más el ruido no paramétrico, la escala puede fluir`μ`Y $\sigma$¿Qué es eso?

**损失。**证据下界(Evidencia Bajo límite, ELBO) contiene dos elementos:

```math
\begin{aligned}
\text{loss} &= \text{reconstruction} + \beta \cdot \mathrm{KL}[q(z \mid x) \,\Vert\, \mathcal{N}(0, I)] \\
&= \lVert x - \hat{x} \rVert^2 + \beta \cdot \sum_i \frac{\sigma_i^2 + \mu_i^2 - \log \sigma_i^2 - 1}{2}
\end{aligned}
```

Cuentas de proyectos$\hat{x}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x$, el general KL$q(z \mid x)$推向先验──两者相互制约──$\beta$¡No!$<1$) el modelo es más claro, pero el espacio de código no es tan alto;$\beta$¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡$>1$) 时编码空间更规整, pero样本更模糊──β-VAE(Higgins,2017) 让这个调节参数广为人知,并开启了解表示研究──

**采样（Sampling）。**推理时抽取                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $z \sim \mathcal{N}(0, I)$,envío en el descifrador previo a la difusión, sólo se necesita una vez por delante, no se necesita como la difusión, así como la toma de ejemplos.

```figure
vae-latent-grid
```

## 动手实现(Construirlo)

`code/main.py`No se necesita numpy o antorcha, para lograr un VAE de tipo pequeño. La entrada es extraída de ocho dimensiones de la distribución de la mezcla. Los codificadores y los descifradores son un solo y escondido capas de percepción de múltiples capas.

### 第 1 步:编码器前向传播(Pase 1: codificador hacia adelante)

```python
def encode(x, enc):
    h = tanh(add(matmul(enc["W1"], x), enc["b1"]))
    mu = add(matmul(enc["W_mu"], h), enc["b_mu"])
    log_sigma2 = add(matmul(enc["W_sig"], h), enc["b_sig"])
    return mu, log_sigma2
```

Uso $\log \sigma^2$Y no$\sigma$, hacer que la salida de la red no esté restringida:$\sigma \approx 0$时梯度 desaparecer)

### Paso 2: reparametrizar y decodificar)

```python
def reparameterize(mu, log_sigma2, rng):
    eps = [rng.gauss(0, 1) for _ in mu]
    sigma = [math.exp(0.5 * lv) for lv in log_sigma2]
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]

def decode(z, dec):
    h = tanh(add(matmul(dec["W1"], z), dec["b1"]))
    return add(matmul(dec["W_out"], h), dec["b_out"])
```

### Se trata de un proyecto de ley de la Unión Europea.

```python
def elbo(x, x_hat, mu, log_sigma2, beta=1.0):
    recon = sum((a - b) ** 2 for a, b in zip(x, x_hat))
    kl = 0.5 * sum(math.exp(lv) + m * m - lv - 1 for m, lv in zip(mu, log_sigma2))
    return recon + beta * kl, recon, kl
```

两个 distribución son altos distribuidos, por lo que KL tiene una solución cerrada precisa.

### 第 4 步: generar

```python
def sample(dec, z_dim, rng):
    z = [rng.gauss(0, 1) for _ in range(z_dim)]
    return decode(z, dec)
```

Esto es generar un modelo, cinco líneas de código.

## 常见陷(Pitras)

- **后验崩溃（Posterior Collapse）。**KL 项                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $q(z \mid x) \to \mathcal{N}(0, I)$, que conduce$z$No lo llevaré.$x$Y ahora, ¿qué es eso?$\beta=0$逐渐升至 1)、自由比特(Free Bits), o por la dimensión no activa saltar KL。
- **样本模糊。**El elevado descifrador parece significar MSE reconstruir, que en L2 abajo de la base de datos es el valor promedio, mientras que un conjunto de números razonables es el valor promedio es el número borroso.
- **β 过早过大。**见后验崩──从 $\beta \approx 0.01$開始逐步增加──
- **潜变量维度太小。**MNIST utiliza 16 dimensiones,ImageNet 2562 utiliza 256 dimensiones,ImageNet 10242 utiliza 2048 dimensiones. VAE de difusión estable se comprimirá 512×512×3 a 64×64×4 ((cada lado bajo la muestra 8 veces, espacio se acumulará 64 veces; el camino de 3 a 4, por lo que el valor total se reducirá aproximadamente 48 veces)

## 实际应用(Use It)

VAE 技术:

| 场景 | 选择 |
|-----------|------|
| 扩散的图像潜变量编码器 | Stable Diffusion VAE（`sd-vae-ft-ema`）或 Flux VAE |
| 音频潜变量编码器 | Encodec（Meta）、SoundStream 或 DAC（Descript） |
| 视频潜变量 | Sora 的时空图块、Latte VAE、WAN VAE |
| 解耦表示学习（Disentangled Representation Learning） | β-VAE、FactorVAE、TCVAE |
| 离散潜变量（供 Transformer 建模） | VQ-VAE、残差向量量化（Residual Vector Quantization，RVQ；ResidualVQ） |
| 用于生成的连续潜变量 | 普通 VAE，然后在该潜空间中用条件流／扩散模型 |

El modelo de expansión espacial es el modelo de expansión entre los codificadores y los descifradores.

## 交付成果(Envío)

保存 `outputs/skill-vae-trainer.md`¿Qué es eso?

技能输入: datos集概况、目标潜变量维度、下游用途(重建、采样或潜空间扩散输入) 输出:架构选择(普通/β/VQ/RVQ)  调度、潜变量维度、解码器似然(高斯或分类),以及评估计划(重建 MSE、逐维 KL,以及弗雷歇距离(Fréchet Distance,比较 $q(z \mid x)$Con$\mathcal{N}(0, I))$)。

## 练习(Ejercicios)

1. **简单。**¿ Qué ?`code/main.py`En el centro$\beta$改为     cambió por`0.01`¿Qué es esto?`0.1`¿Qué es esto?`1.0`¿Qué es esto?`5.0` Recordar la reconstrucción final de MSE y KL.$\beta$¿Es el mejor de los dos?
2. **中等。**Se puede ver en la siguiente tabla:
3. **困难。**¿ Qué ?`code/main.py`扩展成微型 VQ-VAE:用 K=32 条目的码本近邻寻换连续 $z$◊ Comparado con la reconstrucción de la EMS, el informe utilizó muchos codes de la misma.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 自编码器（Autoencoder） | 编码与解码网络 | $x \to z \to \hat{x}$，学习 MSE。不是生成式模型。 |
| 变分自编码器（VAE） | 带采样器的自编码器 | 编码器输出分布，KL 惩罚塑造编码空间。 |
| 证据下界（ELBO） | 证据下界 | $\log p(x) \ge \text{recon} - \mathrm{KL}[q(z \mid x) \Vert p(z)]$；当 $q = p(z \mid x)$ 时下界紧致。 |
| 重参数化（Reparameterization） | $z = \mu + \sigma \cdot \epsilon$ | 将随机节点改写为确定性函数加纯噪声，使反向传播可穿过采样。 |
| 先验（Prior） | $p(z)$ | 潜变量的目标分布，通常为 $\mathcal{N}(0, I)$。 |
| 后验崩溃（Posterior Collapse） | “KL 项占了上风” | 编码器忽略 $x$，输出先验；解码器只能凭空构造。 |
| β-VAE | 可调 KL 权重 | $\text{loss} = \text{recon} + \beta \cdot \mathrm{KL}$。$\beta$ 越大，越解耦，但越模糊。 |
| VQ-VAE | 离散潜变量 | 用最近的码本向量替换连续 $z$，从而支持 Transformer 建模。 |

## 生产说明:VAE 是扩散服务器最繁忙的路径(Nota de producción: el VAE es el camino más caliente en un servidor de difusión)

En la línea de flujo de flujo de flujo estable, cada solicitud se realiza dos veces: codificar una vez, descifrar una vez, descifrar una vez, en 10242 abajo, el descifrar es el máximo valor de activación de la línea de flujo de flujo de agua, ya que se reduce a`128×128×16`潜变量上采样回 `1024×1024×3` Hay dos efectos reales:

- **切片或分块解码。** `diffusers`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `pipe.vae.enable_slicing()`Con`pipe.vae.enable_tiling()`分块以少量接伪影换取 $O(\text{tile}^2)$Y no$O(H \cdot W)$消费级GPU 处理 10242 及更高分辨率时必不可少──
- **解码器用 bf16，最后缩放的数值计算用 fp32。**SD 1.x VAE desde fp32                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     `madebyollin/sdxl-vae-fp16-fix`,务必优先选fp16-fix 版本或使用bf16──

## 延伸阅读(Lea más)

- [Kingma 与 Welling（2013）：自编码变分贝叶斯（Auto-Encoding Variational Bayes）](https://arxiv.org/abs/1312.6114):VAE 论文──
- [Higgins 等（2017）：β-VAE：在受约束变分框架中学习基础视觉概念（β-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework）](https://openreview.net/forum?id=Sy2fzU9gl):解 β-VAE。
- [van den Oord 等（2017）：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE。
- [Vahdat 与 Kautz（2021）：NVAE：深层分层变分自编码器（NVAE: A Deep Hierarchical Variational Autoencoder）](https://arxiv.org/abs/2007.03898): las imágenes más avanzadas de VAE。
- [Rombach 等（2022）：使用潜空间扩散模型合成高分辨率图像（High-Resolution Image Synthesis with Latent Diffusion Models）](https://arxiv.org/abs/2112.10752):Difusión estable; en VAE como codificador
- [Défossez 等（2022）：高保真神经音频压缩（High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):Encodec,音频 VAE 标准。
