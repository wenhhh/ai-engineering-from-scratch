# Uso LoRA con QLoRA 微调(Fine-Tuning con LoRA y QLoRA)

> Para realizar una micro-modo de tamaño completo en un modelo 7B, se requiere 56 GB de almacenamiento. La mayoría de las empresas tampoco tienen tanto almacenamiento. LoRA sólo se capacita con menos del 1% de los parámetros, para poder modificar el mismo modelo en 6 GB de almacenamiento. Esto no es un compromiso: en la mayoría de las tareas, su calidad y la micro-modo total son equivalentes. Todo el micro-modo de origen abierto depende de esta técnica.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 10 Desde la cero realización de los ciclos de SFT/DPO.

## 学习目标 (Objetivos de aprendizaje)

- Para el modelo de preparación, la concentración de la concentración se inyecta en la matriz de los sistemas de adaptación de los niveles de concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la concentración de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento
- 计算 LoRA 相比全量微调节省的参数:维度为 $d_{\text{model}}$¿Por qué?$r$时, entrenamiento $2 \cdot r \cdot d$个参数, en lugar de $d^2$¿Qué es eso?
- Utiliza QLoRA(4 位量化基座 + LoRA 适配器) micro调模型, para que pueda ser instalado en el consumo de la GPU 显存──
- Para implementar el modelo de base, se debe utilizar el LRA 权重合并回基座模型, y comparar la velocidad de la evaluación con el tiempo de la aplicación de los adaptadores.

## 问题(El problema)

Tienes un modelo de base Llama 3 8B, espera que sea un problema de solución, pero existe un problema de costo.

La cantidad de cambios en el modelo es de 8B, de 8B, de 880 millones de parámetros, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 8B, de 11 de 11 de 11 de 11 de, de 11 de, de 11 de, de, de 11 de, de, de 11 de 11 de, de, de, de 11 de, de, de, de, de,

Un A100 de 80 GB sólo se ha instalado en el cloud server donde, dos A100 por hora de cargo$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40― para hacer un buen trabajo de 10 veces, no se ha puesto nada en marcha, se han gastado 400$―

扩展到Llama 3 70B 后,数字更惊人: sólo el peso es de 140GB── necesitas un grupo, cada experimento cuesta más de $100──

También hay problemas más profundos. El poder de propiedad de modificar el modelo; si se utiliza el cliente de soporte de datos, la capacidad general del modelo puede disminuir. Esto se llama catastrófico olvido: el modelo se vuelve bueno en tu tarea, pero se vuelve diferente en otras tareas.

Necesitas un método de entrenamiento con menos parámetros, menos memoria y no destruirá el modelo de métodos conocidos.

## 概念(El concepto)

### LoRA: bajo ranking adaptation)

Edward Hu de Microsoft y sus colegas publicaron en junio de 2021 LoRA。 del artículo洞见是: el peso en el pequeño modo se actualiza con un menor número de matrices internas。 no es necesario actualizar los 1670 millones de parámetros de la matriz de peso en 4096x4096; la información válida en el nuevo modo puede ser capturada por la matriz de 16 o 32 matrices。

Matemáticas: el nivel de cálculo de la base de datos.

```math
y = Wx
```

Entre ellos $W$Sí $d_{\text{out}} \times d_{\text{in}}$矩阵── para 4096x4096 proyección de atención, total de 16.777.216 个参数──

LoRA 结 $W$,并加入一个低秩分解:

```math
y = Wx + BAx
```

Entre ellos $B$de forma$(d_{\text{out}} \times r)$¿ Qué ?$A$Por lo tanto ,$(r \times d_{\text{in}})$▽ 秩$r$远小于 $d$, normalmente toma 8 ̊16 o 32 ̊

 para $r=16$de 4096x4096 niveles:
- El número de elementos: 4996 x 4096 = 16.777.216.
- LoRA 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- 缩减后的比例:131,072 / 16,777,216 = 0,78%

Sólo entrenando un parámetro del 0,78%, se puede obtener un grado de calidad del 95-100%.

```mermaid
graph LR
    X["输入 x"] --> W["冻结的 W (d x d)"]
    X --> A["A (r x d)"]
    A --> B["B (d x r)"]
    W --> Plus["+（合并）"]
    B --> Plus
    Plus --> Y["输出 y"]

    style W fill:#1a1a2e,stroke:#e94560,color:#fff
    style A fill:#0f3460,stroke:#16213e,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
```

Una utilización de alta distribución inicial, B inicial es de cero. Por lo tanto, la contribución inicial de LoRA es de cero, el modelo comienza a entrenar desde el comportamiento original, gradualmente a aprender a adaptarse.

### 缩放因子:Alfa(El Factor de Escalación: Alfa)

LoRA  introducir en la reducción de factores $\alpha$, control bajo rangamiento actualización sobre el grado de impacto de la salida:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

Cuando$\alpha = r$时, reducido a multiplicado por 1x.$\alpha = 2r$(con frecuencia, el valor de la memoria) cuando se reduce el multiplicador a 2x. Este superparámetro es independiente de la tasa de aprendizaje básica, controlando la tasa de aprendizaje de los caminos de LoRA.

实践建议:
- $\alpha = 2 \cdot \text{rank}$Es la primera vez que se ha hecho un estudio de la comunidad.$\alpha = \text{rank}$)。
- $\alpha = \text{rank}$提供 1x 缩放, conservado pero estable.
- Más alto $\alpha$Significa que cada paso es más grande, puede acelerar la recepción, también puede causar inestabilidad.

### En qué niveles se aplica la LORA?

El transformador tiene muchas capas lineales, no necesariamente todas añadidas LoRA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

El mejor equilibrio de la mayoría de las tareas es q_proj + v_proj. Se dirige a la consulta y proyección de valor en la atención propia, controlando el modelo de atención y extraer información.

### 秩的选择(Sección de rango)

秩                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

Hu 等人 indicó, a simple tarea,$r=4$已能捕获大部分适配──实践中最常选 $r=8$Y $r=16$                                                                                                                                                                                                                                                              $r=64$ Poco mejoró la calidad, y comenzó a perder el beneficio de la memoria de LoRA 

### QLoRA:4 位量化 + LoRA(4-bit Cuantización + LoRA)

Tim Dettmers de la Universidad de Washington y sus colegas publicaron en mayo de 2023 QLoRA。 su pensamiento es la de dimensionar el modelo de base de la conclusión a 4 puntos de precisión, reinstalar el adaptador LoRA de fp16.

Esto cambió significativamente la demanda de memoria:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

La QLoRA tiene tres contribuciones técnicas:

**NF4（正态浮点 4 位，Normal Float 4-bit）**El poder de la red neuronal se debe a la distribución normal. En la norma de la red neuronal se coloca 16 grados de cuantificación en los puntos de distribución normales, desde el punto de vista de la información, en relación con la distribución normal de datos.

**双重量化（Double quantization）**El volumen de la carga de un modelo de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga

**分页优化器（Paged optimizers）**El sistema de optimización de páginas puede superar la GPU 显存. Se utiliza NVIDIA 统一内存, en el tiempo de almacenamiento de la CPU RAM, se necesita volver a cambiar el estado de la página.

### 质量问题 (la cuestión de la calidad)

¿Reducir los parámetros o la cantidad de bases afectará a la calidad?

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$El RAS en la mayoría de los niveles de base varía entre el 1% y el 1% en la totalidad.$r=16$El QLoRA vuelve a perder hasta un centenar de puntos.$r=64$El nivel de la RDA de la RDA es de un nivel de reducción de la cantidad de reservas de la RDA de la RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA de RDA

###  costes reales

En 50.000 muestras de la pequeña Llama 3 8B ((3 个轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级 GPU 上的QLoRA 成本比一顿午餐还低―― Esto explica por qué la comunidad de micro调权开放在 2023 estalló, también explica por qué el siguiente marco de entrenamiento para cada uno de ellos ofrece QLoRA en 2026 ⋅

### 2026 años PEFT 技术(La pila de PEFT de 2026)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则:研究或一次性实验 → PEFT──可重复的生产流水线 → 启用 Unsloth 内核的 Axolotl──临时原型 → LLaMA-Factory──

### 合并适配器(Adaptadores de fusión)

                                                                                                                                                                                                                                                              

1. **保持分离**Para diferentes tareas, el modelo de base puede ser utilizado para proporcionar varios cambios.

2. **永久合并**:计算 $W' = W + (\alpha/r) \cdot BA$, ¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

服务多个任务(客服适配器、代码适配器、翻译适配器) cuando mantenerse separado; deploy un único modelo especializado cuando se cumpla.

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav等,2023): cortar el valor de los pequeños parámetros, resolver los conflictos, volver a juntarse, reducir la interferencia entre los adaptadores.
- **DARE**(Yu 等,2023): 合并前随机丢弃部分适配器参数,并重新缩放其余参数──组合能力的效果出人意料地好──
- **任务算术（Task arithmetic）**En el caso de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los modelos de los cuento de los cuento de los cuento de los cuento de los cuento de los cuento.

### 何时不应微调 (cuando no se hace el tono)

La pequeña modificación es la tercera opción, y no la primera opción.

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链──这不花钱,几分钟就能完成──如果提示词已经满足了80%的需求,你很可能不需要微调──

**第二：检索增强生成（RAG）。**Si el modelo necesita conocer sus datos específicos, el proceso de investigación es más fácil de mantener.

**第三：微调（fine-tuning）。**Cuando necesitas un modelo que adopte un tipo de sugerencia que no se puede lograr; cuando necesitas un modelo estructurado coherente; cuando necesitas un modelo grande que se desvanezca para un modelo pequeño; cuando tienes que esperar y no puedes soportar un poco de sugerencia adicional.

```mermaid
graph TD
    Start["需要改善模型行为？"] --> PE["尝试提示词工程"]
    PE -->|"有效"| Done["交付"]
    PE -->|"还不够"| RAG["需要外部知识？"]
    RAG -->|"是"| RAGBuild["构建 RAG 流水线"]
    RAG -->|"否，需要改变风格/格式"| FT["使用 LoRA/QLoRA 微调"]
    RAGBuild -->|"有效"| Done
    RAGBuild -->|"还需要改变风格"| FT
    FT --> Done

    style Start fill:#1a1a2e,stroke:#e94560,color:#fff
    style Done fill:#0f3460,stroke:#16213e,color:#fff
```

```figure
lora-params
```

## 动手构建(Construirlo)

Usamos PyTorch puro desde el zero para lograr LoRA, no depende de la reserva adicional, tampoco hay magia.

### 第 1 步:La capa de la LORA

```python
import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.rank = rank
        self.alpha = alpha
        self.scaling = alpha / rank

        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))

    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling
```

Una inicialización de la función de tiempo después de la reducción, B inicialización para cero.

### Sección 2 步:LoRA 包装的线性层(LoRA-Wrapped Linear Layer)

```python
class LinearWithLoRA(nn.Module):
    def __init__(self, linear, rank=8, alpha=16):
        super().__init__()
        self.linear = linear
        self.lora = LoRALayer(
            linear.in_features, linear.out_features, rank, alpha
        )

        for param in self.linear.parameters():
            param.requires_grad = False

    def forward(self, x):
        return self.linear(x) + self.lora(x)
```

Se ha creado una nueva estructura de la estructura de la estructura de la estructura.

### 第 3 步:向模型注入 LoRA (Injectar LoRA en un modelo)

```python
def inject_lora(model, target_modules, rank=8, alpha=16):
    for param in model.parameters():
        param.requires_grad = False

    lora_layers = {}
    for name, module in model.named_modules():
        if isinstance(module, nn.Linear):
            if any(t in name for t in target_modules):
                parent_name = ".".join(name.split(".")[:-1])
                child_name = name.split(".")[-1]
                parent = dict(model.named_modules())[parent_name]
                lora_linear = LinearWithLoRA(module, rank, alpha)
                setattr(parent, child_name, lora_linear)
                lora_layers[name] = lora_linear
    return lora_layers
```

Antes de terminar, recorre el árbol del modelo, encuentra la línea de la meta que corresponde, sustituye la versión de envasado de LoRA. En todo el modelo sólo se puede entrenar la matriz A de LoRA.

### 第 4 步:统计参数 (parámetros de conteo)

```python
def count_parameters(model):
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    frozen = total - trainable
    return {
        "total": total,
        "trainable": trainable,
        "frozen": frozen,
        "trainable_pct": 100 * trainable / total if total > 0 else 0
    }
```

### 第 5 步:合并回权重(Merge Peso de vuelta)

```python
def merge_lora_weights(model):
    for name, module in model.named_modules():
        if isinstance(module, LinearWithLoRA):
            with torch.no_grad():
                merged = (
                    module.lora.A @ module.lora.B
                ) * module.lora.scaling
                module.linear.weight.data += merged.T
            parent_name = ".".join(name.split(".")[:-1])
            child_name = name.split(".")[-1]
            if parent_name:
                parent = dict(model.named_modules())[parent_name]
            else:
                parent = model
            setattr(parent, child_name, module.linear)
```

合并后 LoRA 层消失,适配已融入权重,模型大小与原来相同,没有推理开销──

### Sección 6: 模拟 QLoRA 量化(Cantización de QLoRA simulada)

```python
def quantize_to_nf4(tensor, block_size=64):
    blocks = tensor.reshape(-1, block_size)
    scales = blocks.abs().max(dim=1, keepdim=True).values / 7.0
    scales = torch.clamp(scales, min=1e-8)
    quantized = torch.round(blocks / scales).clamp(-8, 7).to(torch.int8)
    return quantized, scales

def dequantize_from_nf4(quantized, scales, original_shape):
    dequantized = quantized.float() * scales
    return dequantized.reshape(original_shape)
```

Esto se realizará mediante la maquetación de 64 bits por grupo a 16 niveles de separación para que se emita la cuantificación de 4 bits.

### Sección 7 步: entrenamiento ciclo

```python
def train_lora(model, data, epochs=5, lr=1e-3, batch_size=4):
    optimizer = torch.optim.AdamW(
        [p for p in model.parameters() if p.requires_grad], lr=lr
    )
    criterion = nn.MSELoss()

    losses = []
    for epoch in range(epochs):
        epoch_loss = 0.0
        n_batches = 0
        indices = torch.randperm(len(data["inputs"]))

        for i in range(0, len(indices), batch_size):
            batch_idx = indices[i:i + batch_size]
            x = data["inputs"][batch_idx]
            y = data["targets"][batch_idx]

            output = model(x)
            loss = criterion(output, y)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            n_batches += 1

        avg_loss = epoch_loss / n_batches
        losses.append(avg_loss)

    return losses
```

### ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No! ¡No!

```python
def demo():
    torch.manual_seed(42)
    d_model = 256
    n_classes = 10

    model = nn.Sequential(
        nn.Linear(d_model, 512),
        nn.ReLU(),
        nn.Linear(512, 512),
        nn.ReLU(),
        nn.Linear(512, n_classes),
    )

    n_samples = 500
    x = torch.randn(n_samples, d_model)
    y = torch.randint(0, n_classes, (n_samples,))
    y_onehot = torch.zeros(n_samples, n_classes).scatter_(1, y.unsqueeze(1), 1.0)

    data = {"inputs": x, "targets": y_onehot}

    params_before = count_parameters(model)

    lora_layers = inject_lora(
        model, target_modules=["0", "2"], rank=8, alpha=16
    )

    params_after = count_parameters(model)

    losses = train_lora(model, data, epochs=20, lr=1e-3)

    merge_lora_weights(model)
    params_merged = count_parameters(model)

    return {
        "params_before": params_before,
        "params_after": params_after,
        "params_merged": params_merged,
        "losses": losses,
    }
```

演示 Crear un pequeño modelo, inyectar en dos niveles LoRA, entrenar después de colocar el peso en el conjunto y volver a ir. Durante el entrenamiento LoRA, los parámetros de entrenamiento pueden bajar de todo a aproximadamente el 1%, combinar después de recuperar la estructura original.

## 实际使用(Use It)

借助 Hugging Face 生态, en aplicación en el modelo real LoRA 约需 20 行代码:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model, TaskType

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"],
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

Para QLoRA, añadir bits y bytes 量化:

```python
from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)

model = get_peft_model(model, lora_config)
```

Así es. El modelo de base ahora utiliza 4 bits de almacenamiento, LoRA  Adaptador para entrenamiento fp16, todo puede ser instalado en 6 GB de almacenamiento.

Uso de Entrenador Facial de Acogida

```python
from transformers import TrainingArguments, Trainer
from datasets import load_dataset

dataset = load_dataset("tatsu-lab/alpaca", split="train[:5000]")

training_args = TrainingArguments(
    output_dir="./lora-llama",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    optim="paged_adamw_8bit",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()

model.save_pretrained("./lora-adapter")
```

保存的适配器大小为10-100MB,基座模型不变── puedes compartir el adaptador en Hugging Face Hub, no necesitas volver a distribuir el modelo completo──

## 交付产物(Envío)

本课产 出:
- `outputs/prompt-lora-advisor.md`: ayudarle para la determinación de tareas específicas LoRA 秩、目标模块及超参数的提示词──
- `outputs/skill-fine-tuning-guide.md`En el estudio de la ciencia de la inteligencia, el estudio de la inteligencia y la inteligencia se centra en la comprensión de las capacidades de la inteligencia.

## 练习(Ejercicios)

1. **秩消融研究（Rank ablation study）。**Se puede calcular el resultado de la operación de la función de la función de distribución de los resultados de la función de distribución de los resultados de la función de distribución de los resultados de la función de distribución de los resultados de la función de distribución de la función de distribución de los resultados de la función de distribución de la función de distribución de los resultados de la función de distribución de la función de distribución de los resultados de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de distribución de la función de distribución de la función de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de distribución de la función de distribución de la función de distribución de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la función de distribución de la distribución de la distribución de la distribución de la cuota de distribución de la cuota de distribución de distribución de la cuota de distribución de distribución de la cuota de distribución de distribución de la cuenta de r = r = 8 a 8 a 8 a 8 a 16 y de r = 8 a 16 y a la cuenta de r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r = r =

2. **目标模块比较（Target module comparison）。**Modificar la inject_lora, separadamente sólo para la capa "0""",solo para la capa 2""",solo para la capa "4" y las tres fases de cada variante de entrenamiento 20 rutas, comparar la velocidad de recepción y la pérdida final.

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在 quantize_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重建权重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**En diferentes grupos de datos (caso y índice de números) se entrenan dos LoRA 适配器并保存── sólo se carga una vez el modelo de base, luego se cambia el adaptador, y se verifica que los dos producen diferentes salidas de la misma entrada── el sistema de producción es así que se proporciona varios modelos de micro-ajustes en un mismo base──

5. **合并与未合并推理（Merge vs. unmerged inference）。**Para las mismas 100 entradas, compara LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5内) ・・・ re-testing ambos de la velocidad de la hipótesis:合并后应略快, porque sólo se necesita una matriz multiplicada, y no dos veces。

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 低秩适配（LoRA） | “高效微调” | 冻结基座权重，训练两个小矩阵 A、B，其乘积近似完整权重更新 |
| 量化 LoRA（QLoRA） | “在笔记本上微调” | 以 4 位 NF4 加载基座，在其上以 fp16 训练 LoRA 适配器，使 7B 微调可在 6GB 显存内完成 |
| 秩（Rank，r） | “模型能学多少” | A、B 矩阵的内维度；控制表达能力与参数量的权衡 |
| Alpha | “LoRA 学习率” | 应用于 LoRA 输出的缩放因子；$\alpha/r$ 缩放适配对最终输出的贡献 |
| 正态浮点 4 位（NF4） | “4 位量化” | 量化级别位于正态分布分位点的 4 位数据类型，对神经网络权重最优 |
| 适配器（Adapter） | “训练得到的小部分” | 独立保存为文件（10-100MB）的 LoRA A、B 矩阵，可加载到基座模型的任意副本上 |
| 目标模块（Target modules） | “在哪些层使用 LoRA” | 注入 LoRA 适配器的特定线性层（q_proj、v_proj 等） |
| 合并（Merging） | “融入进去” | 计算 $W + (\alpha/r) \cdot BA$ 并替换原始权重，消除推理时适配器开销 |
| 分页优化器（Paged optimizers） | “训练别 OOM” | GPU 显存耗尽时，将优化器状态（Adam 动量、方差）卸载到 CPU |
| 灾难性遗忘（Catastrophic forgetting） | “微调破坏了其他一切” | 更新全部权重导致模型失去先前学会的能力 |

## 延伸阅读(Lea más)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Adaptación de bajo rango de modelos de lenguaje grande)(2021): planteó un original artículo sobre el método de desglosamiento de niveles bajos, en GPT-3 175B 上以低至4 的秩测试──
- Dettmers 等,QLoRA: 量化语言模型的高效微调(QLoRA: Eficiente Finetuning de los modelos de lenguaje cuantizado)(2023): introducción NF4、双重量化、分页优化器, hacer que un solo张 48GB de GPU pueda微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- Yadav 等,TIES-Merger: resolver modelos 合并中的干扰(TIES-Merger: Resolving Interference When Merging Models)(2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290)El modelo de remuneración es el siguiente:
- [TRL 文档](https://huggingface.co/docs/trl/)¿Qué es esto ?`SFTTrainer`¿Qué es esto?`DPOTrainer`¿Qué es esto?`KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/)La capacidad de producción de energía de la energía nuclear se reduce a la mitad.
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/):YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
