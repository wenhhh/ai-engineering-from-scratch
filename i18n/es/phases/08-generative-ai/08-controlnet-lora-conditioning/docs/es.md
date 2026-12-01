# ControlNet、LoRA y condiciones control(ControlNet, LoRA y acondicionamiento)

> ControlNet 让你克隆预训扩散模型,使用深度图,姿态骨架,涂或边缘图引导它──LoRA 让你只训练一千万参数,就能微调200亿参数的模型── ambas juntas convertirán la Estable Diffusion de los juguetes en una línea de flujo de imágenes entregada por cada institución en 2026──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 10（从零实现大语言模型，提供 LoRA 基础）
**Time:** ~75 分钟

## 问题(El problema)

Praira roja mujeres en la calle ocupada Perro tales sugerencias, no dicen el modelo perro está en *dónde*、 mujer es lo que* postura*、 calle es lo que* a través*── texto sólo puede determinar la descripción de la imagen de la información necesaria aproximadamente 10%── el resto es información visual, difícil de describir con lenguaje eficaz──

Para cada tipo de señal (gestuación, profundidad, capacidad, división) desde el modelo de nuevas condiciones de entrenamiento a cero, el precio es demasiado alto.

También quieres enseñar el nuevo concepto del modelo (tu rostro, producto, estilo), no te preocupes por el modelo entero, quieres aumentar el tamaño de los modelos (en lo que se refiere a los modelos), esto es, la adaptación de bajo rango (LoRA), insertar en el sistema de adaptación de bajo rango (Low-Rank Adaptation, LoRA).

ControlNet + LoRA + 文本,就是2026年实践者工具箱──多数生产图像流水线将在SDXL/SD3/Flux基模型上叠加 2至5 个LoRA、1至3 个ControlNet 和一个IP-Adapter──

## 概念(El concepto)

![ControlNet 克隆编码器；LoRA 添加低秩增量](../assets/controlnet-lora.svg)

### ControlNet(Zhang等,2023)(ControlNet (Zhang et al., 2023))

取预训练 SD,*克隆* U-Net de la red de redactores,结原网络──训练克隆网络接收额外条件输入(边缘、深度、姿态)──通过*零卷积(Zero Convolution)*跳跃连接,将克隆网络接回原网络的解码器半部(初始化为零的1×1卷积,开始无操作,再学习增量)──

```text
SD U-Net decoder:   ... ← orig_enc_features + zero_conv(controlnet_enc(condition))
```

零卷积初始化 significa ControlNet desde el principio de la acción, entrenamiento previo ni destruir el modelo original.

Los modelos de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de control de la red de control de control de control de control de la red de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de

```text
features += weight_a * control_a(depth) + weight_b * control_b(pose)
```

### LoRA(Hu 等,2021)(LoRA (Hu et al., 2021))

Para cualquier nivel de línea en el modelo$W \in \mathbb{R}^{d \times d}$, 结 $W$并加入低排增量:

```math
W' = W + \Delta W, \quad \Delta W = B A, \quad A \in \mathbb{R}^{r \times d}, \quad B \in \mathbb{R}^{d \times r}
```

Entre ellos $r \ll d$ Atención usualmente con rangos de 4 a 16, gravedad de la pequeña regla de rangos de 64 a 128 $2 \cdot d \cdot r$, en lugar de$d^2$✿SDXL ✿$d=640$¿Qué es esto?$r=16$, cada adaptador tiene 20k 参数 y no 410k, menos 20 veces.

推理时可以缩小LORA:$W' = W + \alpha \cdot B A$¿Qué es eso?$\alpha = 0.5\text{-}1.5$很常见──多个LoRA pueden superponerse, pero hay que tener en cuenta que se interactúan de forma no lineal──

### Adaptador IP (Ye等,2023)

Un pequeño adaptador de condiciones para extraer imágenes de texto también recibe imágenes de texto. Utiliza un código de imágenes de CLIP para generar imágenes de texto.

## 组合矩阵 (matriz de composibilidad)

| 工具 | 控制内容 | 大小 | 使用时机 |
|------|------------------|------|-------------|
| ControlNet | 空间结构（姿态、深度、边缘） | 70-360MB | 精确布局、构图 |
| LoRA | 风格、主体、概念 | 20-200MB | 个性化、风格 |
| IP-Adapter | 参考图像中的风格或主体 | 20MB | 文本无法描述外观 |
| 文本反演（Textual Inversion） | 将单个概念表示为新词元 | 10KB | 旧方案，大多已被 LoRA 替代 |
| DreamBooth | 针对主体全量微调 | 2-5GB | 强身份保持、高计算预算 |
| T2I-Adapter | 更轻的 ControlNet 替代方案 | 70MB | 边缘设备、推理预算受限 |

ControlNet 约等于空间控制, LoRA 约等于语义控制── ambas cosas se usan juntos──

```figure
v4-controlnet-zero
```

## 动手实现(Construirlo)

`code/main.py`En un nivel de la forma de dos mecanismos:

1. **LoRA。**结预训线性层                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      $W$ Entrenamiento bajo orden$BA$,使 $W + BA$匹配 objetivos 线性层──展示 $r = 1$足以完美学习秩为 1 的修正──

2. **轻量 ControlNet。**Un modelo base   predictor, además de leer señales extra                                                                                                                                                                                                                                                       

### Paso 1: Matemáticas de LoRA)

```python
def lora(W, A, B, x, alpha=1.0):
    # W is frozen; A, B are the trainable low-rank factors.
    return [W[i][j] * x[j] for i, j in ...] + alpha * (B @ (A @ x))
```

### Paso 2: red lateral de inicio cero

```python
side_out = control_net(x, condition)
gated = gate * side_out  # gate initialized to 0
h = base(x) + gated
```

El primer paso de la producción es el mismo que el modelo base.`gate`, no se producirá desastres.

## 常见陷(Pitras)

- **LoRA 缩放过大。** $\alpha = 2$O $\alpha = 3$Es habitual que la práctica de aumentar el efecto, pero puede producir una excesiva formalización o una pérdida de la producción.$\alpha \le 1.5$¿Qué es eso?
- **ControlNet 权重冲突。**姿態 ControlNet 和深度 ControlNet usan un peso de 1.0, normalmente se controlan en exceso.
- **LoRA 用错基模型。**SDXL LoRA en SD 1.5 上因注意力维度不匹配而静默无效──Diffusers 0.30+ 会警告──
- **文本反演漂移。**En un punto de control entrenamiento de palabras cambiadas a otro punto de control se desplazan gravemente.
- **LoRA 权重合并与存储。**Puede aumentar el peso del modelo de loura  en base a acelerar la tasación  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución  en el tiempo de ejecución $\alpha$De capacidad... mantener dos versiones...

## 实际应用(Use It)

| 目标 | 2026 年流水线 |
|------|---------------|
| 复现品牌美术风格 | 约 30 张精选图像上训练秩 32 的 LoRA |
| 将我的脸放入生成图像 | DreamBooth 或 LoRA + IP-Adapter-FaceID |
| 指定姿态与提示词 | ControlNet-Openpose + SDXL + 文本 |
| 感知深度的构图 | ControlNet-Depth + SD3 |
| 参考图与提示词 | IP-Adapter + 文本 |
| 精确布局 | ControlNet-Scribble 或 ControlNet-Canny |
| 替换背景 | ControlNet-Seg + 局部重绘（Inpainting，第 09 课） |
| 快速单步风格 | SDXL-Turbo 上的 LCM-LoRA |

## 交付成果(Envío)

保存 `outputs/skill-sd-toolkit-composer.md` tareas de recepción de habilidades (en inglés), de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción, de producción y de producción.

## 练习(Ejercicios)

1. **简单。**En el`code/main.py`El jefe de la policía`r`¿De 1 a 4? ¿Cuál puede exactamente coincidir con el aumento de los objetivos de 2?
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. **困难。**Usar difusores 叠加 SDXL-base + Canny-ControlNet(权重 0.8) + 风格 LoRA($\alpha$0.8) + IP-Adaptador(权重 0.6)。改变组合权重,测量弗雷歇起始距离(FID)与提示词遵循的权衡──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ControlNet | “空间控制” | 克隆编码器与零卷积跳跃连接，读取条件图像。 |
| 零卷积（Zero Convolution） | “从恒等开始” | 初始化为零的 1×1 卷积；ControlNet 起初无操作。 |
| LoRA | “低秩适配器” | $W + BA$，$r \ll d$；比全量微调少 100 倍参数。 |
| 秩 r（rank r） | “调节参数” | LoRA 压缩程度，通常 4 至 16，重度个性化为 64 以上。 |
| $\alpha$ | “LoRA 强度” | 运行时缩放 LoRA 增量。 |
| IP-Adapter | “参考图像” | 通过 CLIP 图像词元实现的小型图像条件适配器。 |
| DreamBooth | “完整主体微调” | 用主体约 30 张图像训练整个模型。 |
| 文本反演（Textual Inversion） | “新词元” | 只学习新词嵌入；旧方法，大多已被替代。 |

## 生产说明:LoRA 切换、ControlNet 通路与多租户服务(Nota de producción: Swaps LoRA, carriles ControlNet, servicio para varios inquilinos)

El software como servicio,SaaS) ofrecerá en el mismo punto de control cientos de LoRA y otros 10 ControlNet.

- **热切换 LoRA，不合并。**¿ Qué ?$W' = W + \alpha \cdot B \cdot A$Con el modelo de base, se puede hacer un rápido cálculo de aproximadamente 3% a 5%, pero se fija.$\alpha$Y基模型──将 LoRA 作为排列 r 增量热驻留显存; difusores 提供 `pipe.load_lora_weights()`¿ Qué es eso ?`pipe.set_adapters([...], adapter_weights=[...])`, cada solicitud activar.`2 · d · r · num_layers`个权重,MB 级, consumió tiempo no hasta un segundo.
- **ControlNet 是第二条注意力通路。**克隆编码器和基模型并行运行──两个权重分为 1.0的控制网, significa que cada paso aumenta dos veces hacia adelante, no una vez se combina y se transmite──批量大小余量按平方下降──每活活控制网 预算约1.5倍单步成本──
- **LoRA 也量化。**基模型量化后(见第07 课,8GB 上的流),LoRA 增量也能良好量化为8位或4位──量化低秩适配(Quantized LoRA,QLoRA)式加载允许在4位 流基模型上叠加5至10 LoRA,而不爆内存──

Flux Ejemplo:Niels de Flux-on-8GB  notas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `weight_name="pytorch_lora_weights.safetensors"`叠加风格 LoRA(`pipe.load_lora_weights("user/style-lora")`) todavía puede operar. Este es el programa de entrega de la mayoría de las organizaciones SaaS en 2026.

## 延伸阅读(Lea más)

- [Zhang、Rao、Agrawala（2023）：为文生图扩散模型添加条件控制（Adding Conditional Control to Text-to-Image Diffusion Models）](https://arxiv.org/abs/2302.05543)ControlNet:
- [Hu 等（2021）：LoRA：大语言模型的低秩适配（LoRA: Low-Rank Adaptation of Large Language Models）](https://arxiv.org/abs/2106.09685)LoRA, inicialmente utilizado para el LLM, posteriormente trasladado hasta la difusión.
- [Ye 等（2023）：IP-Adapter：兼容文本的图像提示适配器（IP-Adapter: Text Compatible Image Prompt Adapter）](https://arxiv.org/abs/2308.06721): Adaptador IP-
- [Mou 等（2023）：T2I-Adapter：学习适配器以发掘更多可控能力（T2I-Adapter: Learning Adapters to Dig Out More Controllable Ability）](https://arxiv.org/abs/2302.08453)Por ejemplo, el sistema de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de la red de control de control de control de la red de control de control de control de la red de control de control de control de control de la red de control de control de control de control de control de la red de control de control de control de control de control de control de control de la red de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de control de de control de control de de de de de de control de control de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de
- [Ruiz 等（2023）：DreamBooth：微调文生图扩散模型实现主体驱动生成（DreamBooth: Fine Tuning Text-to-Image Diffusion Models for Subject-Driven Generation）](https://arxiv.org/abs/2208.12242)El "DreamBooth" es el "DreamBooth".
- [HuggingFace Diffusers：ControlNet／LoRA／IP-Adapter 文档](https://huggingface.co/docs/diffusers/training/controlnet): Referencias:
