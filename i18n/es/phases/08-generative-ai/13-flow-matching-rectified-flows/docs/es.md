# 流匹配与整流流(Correntamiento de flujo y flujos rectificados)

>  El modelo de propagación del ruido se desplaza por el camino de la música a los datos, por lo que se necesitan 20 a 50 pasos de selección.                                                                                                                                                                                                                                             

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 06（DDPM），阶段 1 · 微积分
**Time:** ~45 分钟

## 问题(El problema)

El proceso de reversación del DDPM es de$\mathcal{N}(0, I)$De acuerdo con el estudio de la teoría de la distribución de datos, el método de cálculo de la diferenciación de datos se reduce a 20 a 50 pasos de determinación.

Si puede hacer que el ruido del modelo hasta el camino de datos se convierta en *direct line*, desde $t=1$¿ Qué ?$t=0$de un solo Euler 步就可行──流匹配(Flow Matching) directamente así$x_1 \sim \mathcal{N}(0, I)$¿ Qué ?$x_0 \sim \text{data}$de la línea directa, entrenamiento de la línea de escala $v_\theta(x, t)$匹配时间导数,推理时积分──

整流流(Relictado Flujo;Liu,2022) Más adelante: a través de la corriente de carga (Reflow) 代拉直路径,让 ODE 逐步接近线性──

## 概念(El concepto)

![流匹配：噪声与数据间的直线插值](../assets/flow-matching.svg)

### Directamente (direct line flow)

 definición:

```math
x_t = t \cdot x_1 + (1 - t) \cdot x_0, \quad t \in [0, 1]
```

Entre ellos $x_0 \sim \text{data}$¿ Qué ?$x_1 \sim \mathcal{N}(0, I)$  El número de direcciones de tiempo de esta línea recta es constante:

```math
\frac{dx_t}{dt} = x_1 - x_0
```

定义神经向量场                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $v_\theta(x_t, t)$, entrenar la adaptación a la dirección:

```math
L = \mathbb{E}_{x_0, x_1, t} \left\lVert v_\theta(x_t, t) - (x_1 - x_0) \right\rVert^2
```

Eso es todo.**条件流匹配（Conditional Flow Matching，CFM）**损失(Lipman,2023)  entrenamiento no necesita simulación,  no desarrolla ODE  sólo toma $(x_0, x_1, t)$Y regresó.

### 采样(Muestreo)

推理时沿时间*反向*积分学习到的向量场:

```math
x_{t-\Delta t} = x_t - \Delta t \cdot v_\theta(x_t, t)
```

Desde$x_1 \sim \mathcal{N}(0, I)$开始, con Euler 步降到 $t=0$¿Qué es eso?

### 整流流(Liu,2022)(Flujo rectificado (Liu 2022))

La línea de aprendizaje es efectiva, pero el camino de aprendizaje no es directo, porque muchos$x_0$Se puede proyectar a la misma.$x_1$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , y , , , , , , , y , , , y , , , , , y , , , , , , y , , , , y , y , , , , y , , y , , , y , , , y , , , y , y , , y , , , y , y , y , , y , y , , y , y , y , , , y , y , , , y , , y , , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y

1. Usar el modelo de entrenamiento de tiempo$v_1$¿Qué es eso?
2. ¿ Qué ?$v_1$Desde$x_1$积分至落点 $x_0$, por ejemplo ,$(x_1, x_0)$¿Qué es eso?
3. En estos ejemplos de entrenamiento de pareja$v_2$配对现在经过ODE 匹配, entre ambos los valores de la línea directa de inserción es realmente más plano
4. ¿Qué es eso?

En la práctica, 2 veces el flujo de carga puede acercarse a la línea, realizando 2 a 4 pasos de la teoría.

### ¿Por qué 2024 años en el campo de imágenes vencer?

Tres razones:

1. **训练无需模拟**El entrenamiento no se desarrolla ODE, se realiza simplemente.
2. **损失几何更好**El Ratio de señal-ruido, SNR) coincide, mientras que el DDPM ε 损失在调度两端 SNR 差──
3. **推理更快**4: Hasta 8 pasos para alcanzar la calidad de SDXL-Turbo;

## 流匹配与 DDPM 的精确联系(Flow matching vs DDPM  la conexión exacta)

El flujo de la vía de alta condición es la *difusión* bajo la *ordenada de ruido específica.$x_t = \alpha(t) x_0 + \sigma(t) x_1$调度,流匹配就归原为 Stratonovich 重写的扩散,$v = \alpha' \cdot x_0 - \sigma' \cdot x_1$高斯路径下两者代数等价

El nuevo valor añadido que trae la compatibilidad es la pérdida de la claridad* de la velocidad ordinaria) ̊ más pura, así como la libertad de experimentar sin exceso de valor de inserción¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

```figure
normalizing-flow
```

## 动手实现(Construirlo)

`code/main.py`En el campo de la mezcla de dos modelos de alta densidad se logra una combinación de dos modos.$v_\theta(x, t)$Es un método de aprendizaje de la información de Euler, que se utiliza en el aprendizaje de Euler.

### Paso 1: pérdida de entrenamiento)

```python
def train_step(x0, net, rng, lr):
    x1 = rng.gauss(0, 1)
    t = rng.random()
    x_t = t * x1 + (1 - t) * x0
    target = x1 - x0
    pred = net_forward(x_t, t)
    loss = (pred - target) ** 2
    # backprop + update
```

### Paso 2: inferencia en varios pasos)

```python
def sample(net, num_steps):
    x = rng.gauss(0, 1)
    for i in range(num_steps):
        t = 1.0 - i / num_steps
        dt = 1.0 / num_steps
        x -= dt * net_forward(x, t)
    return x
```

### 第 3 步:比较步数(Pase 3: compara el recuento de los pasos)

预期四步采样器已匹配二十步质量, esto significa mucho para la demora.

## 常见陷(Pitras)

- **时间参数化。**流匹配                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $t \in [0, 1]$¿ Qué ?$t=0$Es el dato,$t=1$Es ruido.$t \in [0, T]$¿ Qué ?$t=0$Es el dato,$t=T$Es un ruido. La dirección es la misma. La medida es diferente.
- **调度选择。**整流流直线是典型流匹配调度, pero可用余弦或logit 正态(Logit-normal) t采样(SD3 如此), mejorar la dimensión 覆盖。
- **重流成本。**Para que el proceso de elaboración de los datos se desarrolle, cada muestra debe ser examinada por completo una vez.
- **无分类器引导（Classifier-Free Guidance，CFG）仍适用。**En línea $\epsilon$换成   cambió$v$¿Qué es esto ?$v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$¿Qué es eso?

## 实际应用(Use It)

| 用途 | 2026 年技术栈 |
|----------|-----------|
| 最佳质量文生图 | 流匹配：SD3、Flux.1-dev |
| 1 至 4 步文生图 | 蒸馏流匹配：Flux.1-schnell、SD3-Turbo、SDXL-Turbo |
| 实时推理 | 从流匹配基模型做一致性蒸馏（LCM、PCM） |
| 音频生成 | 流匹配：Stable Audio 2.5、AudioCraft 2 |
| 视频生成 | 流匹配与扩散混合（Sora、Veo、Stable Video） |
| 科学／物理（粒子轨迹、分子） | 流匹配与等变向量场 |

2025 a 2026 años de trabajo dice que la propagación es más rápida que la propagación, casi siempre se está adaptando a la disolución.

## 交付成果(Envío)

保存 `outputs/skill-fm-tuner.md` habilidades de recepción de modelos de distribución, transformación de flujo de adaptación de entrenamiento de configuración:调度选择、时间采样分布(均/logit 正态) 优化器、重流计划、目标步数、评估方案──

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, comparación de los pasos con los 20 pasos en relación con la distribución de datos reales
2. **中等。**Desde el promedio$t$¿Se ha mejorado la calidad del modelo?
3. **困难。**实现一次重流:积分第一个模型产生配对 $(x_0, x_1)$, en el segundo modelo de entrenamiento en par, comparación de un solo paso de la calidad de la muestra.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 流匹配（Flow Matching） | “直线扩散” | 训练 $v_\theta(x, t)$ 沿插值路径匹配 $x_1 - x_0$。 |
| 整流流（Rectified Flow） | “重流” | 拉直已学习流的迭代过程。 |
| 速度场（Velocity Field） | “v_θ” | 模型输出，即移动 $x_t$ 的方向。 |
| 直线插值（Straight-line Interpolant） | “路径” | $x_t = (1-t) \cdot x_0 + t \cdot x_1$；目标导数很简单。 |
| Euler 采样器（Euler Sampler） | “一阶 ODE 求解器” | 最简单积分器，路径直时效果好。 |
| logit 正态 t（Logit-normal t） | “SD3 采样” | 将 $t$ 采样集中到梯度最强的中间值。 |
| 一致性蒸馏（Consistency Distillation） | “单步采样器” | 训练学生将任意 $x_t$ 直接映射到 $x_0$。 |
| 速度 CFG（CFG with Velocity） | “v-CFG” | $v_{\text{cfg}} = (1+w) v_{\text{cond}} - w v_{\text{uncond}}$；同一技巧，新变量。 |

## 生产说明:Flux.1-schnell 展示流匹配的最高速度(Nota de producción: Flux.1-schnell es el flujo que coincide con su más rápido)

流匹配的生产胜利是Flux.1-schnell:将流匹配 DiT 蒸为1至4推理步骤,保留Flux-dev 级质量。Niels的在8GB 机器运行Flux笔记本是参考部署方案:T5 + CLIP 编码、量化MMDiT 去噪音(schnell 4 步,dev 50 步)、VAE 解码──成本如下:

| 变体 | 步数 | L4 上 1024² 延迟 | 总浮点运算量（相对值） |
|---------|-------|------------------------|------------------------|
| Flux.1-dev（原始） | 50 | ~15 s | 1.0× |
| Flux.1-schnell | 4 | ~1.2 s | 0.08×（快 12 倍） |
| SDXL-base | 30 | ~4 s | 0.25× |
| SDXL-Lightning 两步版 | 2 | ~0.3 s | 0.03× |

Reglas de producción:**流匹配基模型加蒸馏，是 2026 年快速文生图的默认方案。**Los principales fabricantes de este tipo de productos están en el mercado de la tecnología de la información.

## 延伸阅读(Lea más)

- [Liu、Gong、Liu（2022）：直且快的流：用整流流学习生成和传输数据（Flow Straight and Fast: Learning to Generate and Transfer Data with Rectified Flow）](https://arxiv.org/abs/2209.03003)Todo el mundo.
- [Lipman 等（2023）：用于生成建模的流匹配（Flow Matching for Generative Modeling）](https://arxiv.org/abs/2210.02747)¿Qué es lo que está pasando?
- [Esser 等（2024）：扩展整流流 Transformer 以合成高分辨率图像（Scaling Rectified Flow Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2403.03206):SD3, en gran escala, todo el flujo.
- [Albergo、Vanden-Eijnden（2023）：随机插值（Stochastic Interpolants）](https://arxiv.org/abs/2303.08797)• la cobertura de la estructura general de la distribución y la adaptación.
- [Song 等（2023）：一致性模型（Consistency Models）](https://arxiv.org/abs/2303.01469)El proceso de desarrollo de la tecnología de la información
- [Sauer 等（2023）：对抗扩散蒸馏（Adversarial Diffusion Distillation，SDXL-Turbo）](https://arxiv.org/abs/2311.17042): Turbo 变体。
- [Black Forest Labs（2024）：Flux.1 模型](https://blackforestlabs.ai/announcing-black-forest-labs/)Producción de productos y servicios
