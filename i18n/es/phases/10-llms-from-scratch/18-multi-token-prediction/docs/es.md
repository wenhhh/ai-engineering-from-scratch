# 多词元预测(Multi-Token Prediction,MTP)

> Desde GPT-2 hasta Llama 3, el Auto-Regreso en el modelo de lenguaje grande (Autoregressive Large Language Model, LLM) está en cada posición entrenando una sola pérdida: predicting next one word (Token) ⋅DeepSeek-V3 en cada posición aumenta una segunda pérdida, predicting again next one word (Predicting again) ⋅En el modelo 671B ⋅El aumento de los 14B ⋅parámetros en el modelo 671B ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient Flow ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient ⋅Gradient 

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 04（预训练迷你 GPT）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 陈述 MTP 训练目标,推导各预测 深度的联合损失(Joint Loss)
- 解释 Gloeckle等人的并行 MTP 头(2024) con DeepSeek-V3 顺序 MTP 模块的区别,以及顺序设计为何保持因果链──
- 计算预训中增加 MTP 模块的参数和内存开销──
- Desde el punto de implementación de un MTP 模块:共享嵌入) √ Shared Embedding) √各深度的变压器块、投影) √ Projection)及共享输出头(Shared Output Head) √

## 问题(El problema)

La predicción siguiente-token) es el objetivo de la formación estándar de LLM. Cada estado oculto (Estado oculto) sólo acepta una supervisión: la predicción se acompaña de los siguientes términos. Este mensaje es debilitado por la gente. La mayor parte de la información del conjunto se transfiere a través de varios términos, incluyendo la estructura, la coherencia, la realidad y el proceso de cálculo. El modelo debe acumulase en millones de palabras.

MTP planteó la pregunta es: si supervisar cada estado oculto simultáneamente predice múltiples futuros palabras, ¿cómo?Gloeckle 等人(Meta,2024) prueba que esto es válido. Ellos colocan en la red de base de la espalda varias cabezas de salida independientes, cada una de ellas predice diferentes ubicaciones.

DeepSeek-V3 (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)) (en) (en)) (en) (en))) (en) (en) (en)) (`h_i^(0)`预测  ¿ Qué es eso ?`t+1`, re-`h_i^(0)`Con`E(t+1)`嵌入结合成 nuevo estado oculto `h_i^(1)`, según este pronóstico`t+2`En el DeepSeek-V3 se ha crecido el peso de los módulos MTP de la base de los módulos MTP de la base de los módulos MTP de la base de los módulos MTP de la base de DeepSeek-V3.

Este curso se desarrolla desde cero construyendo un MTP 模块和 D profundidad de pérdida.

## 概念(El concepto)

### 顺序 MTP 的构建方法(La receta secuencial de MTP)

DeepSeek-V3 en el modelo principal aumentó `D`个 MTP 模块──主模型预测 `t_{i+1}` Cada uno de ellos`k`(entre ellos `k = 1..D`) en una determinada posición.`i`Ya está en el camino.`k`步,即词元 `t_{i+k+1}`¿Qué es eso?

模块                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `k`包含:

- 带有独立注意力                                                                                                                                                                                                                                                            `T_k`¿Qué es eso?
- 投影矩阵(Matriz de proyección)`M_k`, se combinará con el estado oculto de la profundidad superior y la inserción de la profundidad real de la palabra inferior.
- Enmigración compartida del mismo modelo principal `E`¿Qué es eso?
- Con el mismo modelo principal de distribución de la salida .`Out`¿Qué es eso?

                                                                                                                                                                                                                                                              `i`Los estados ocultos de cada profundidad son:

```math
\begin{aligned}
h_i^{(0)} &= \text{main model backbone at position } i \\
h_i^{(k)} &= T_k\Big( M_k \cdot \mathop{\mathrm{concat}}\big(\mathop{\mathrm{RMSNorm}}(h_i^{(k-1)}), \mathop{\mathrm{RMSNorm}}(E(t_{i+k}))\big) \Big) \quad \text{for } k \ge 1
\end{aligned}
```

Cada profundidad de la predicción es:

```math
\text{logits}_{i+k+1} = \mathop{\mathrm{Out}}(h_i^{(k)}) \quad \text{for } k = 1, \ldots, D
```

Diferente pérdida de profundidad es en relación con la verdad (la verdad)`t_{i+k+1}`Y ahora, ¿qué es eso?

```math
L_k = \mathop{\mathrm{CE}}(\text{logits}_{i+k+1}, t_{i+k+1})
```

跨深度的联合损失为:

```math
L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k
```

`lambda`Es un menor peso de peso. Profundidad de búsqueda-V3 en el entrenamiento del 10% de uso 0.3, después de usar 0.1 ∙ Total entrenamiento pérdida por`L_main + L_MTP`¿Qué es eso?

### ¿Por qué adoptar orden y no并行 ((¿Por qué secuencial, no paralelo)

Gloeckle inicialmente se unió a MTP con D                                                                                                                                                                                                                                                        `h_i^(0)`, del mismo estado oculto del hueso`t_{i+k}` así se puede entrenar normalmente, pero el pronóstico entre no se condiciona no se puede utilizar `head_1`                  `head_2`Porque ellos están y van y van.

Proyecto de diseño de DeepSeek-V3`h_i^(k-1)`Y verdad down un word元 `E(t_{i+k})` Construcción `h_i^(k)` Esto mantiene la cadena de resultados: profundidad `k`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `t_{i+k+1}`时,能看到 `t_{i+k}`El contenido de MTP es el mismo que el código de resolución de auto-registro en la estructura, por lo que el módulo de MTP puede ser directamente utilizado como generador de rastros de cálculo de código de auto-registro.

推理时,将 `h_i^(k-1)`Y el proyecto `t_{i+k}`输入模块                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `k`, lo conseguí`t_{i+k+1}`Esta es la generación de EAGLE 式草稿, sólo se va a entrenar un buen MTP 模块 como red de rascacielos.

### 参数核算 (contabilidad de parámetros)

对于隐藏维度为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `h`、词表大小为 `V`El modelo:

- El modelo principal: miles de millones de parámetros, más grandes por`V * h`De las exportaciones.
- Comunicado de salida: Reutilización principal del modelo, no aumenta los parámetros.
- Compartir la inserción: Replicar la inserción del modelo principal, no aumentar los parámetros.
- Cada MTP 模块:
  -  proyección `M_k`¿Qué es esto ?`(2h) * h = 2h^2`¿Qué es eso?
  - Transformer 块 `T_k`En el caso de los niños, el uso de la tecnología de la información es un problema.`4h^2`) + MLP( proporción de 8/3 de la SIGLU normalmente se`8h^2`), por ciento `12h^2`¿Qué es eso?

Cada módulo de extraparámetros`~14h^2`◊ Para DeepSeek-V3 `h = 7168`,D = 1 模块的理论参数为 `~14 * 7168^2 = ~720M` Profundidad de búsqueda-V3  informe es 14B, diferencia principal proviene de MTP 模块中的专家层也采用混合专家(Mixture of Experts,MoE) 

### 推测解码的收益(La recompensa de la descodificación especulativa)

Durante el entrenamiento previo, el MTP module ha hecho que el entrenamiento se ralentice aproximadamente en un 10%, ya que requiere más adelanto y pérdidas extra.

1. Más intenso de entrenamiento de señales. Cada estado oculto obtiene un objetivo de supervisión. Profundidad de búsqueda-V3 消融实验.

2. 推理时免费获得推测解码草稿网络──MTP 模块 ha sido entrenado para predicir los siguientes pocos términos, la tasa de aceptación posterior de la red de cambios de redacción es superior al 80%──En este nivel, N=3 o N=5 de la propuesta de resolución de código puede obtener 1,8 veces la potencia──10% del costo del tiempo de entrenamiento se puede obtener en la primera evaluación──

### Relación con el águila)

EAGLE en el modelo de proyecto de preparación de formación, el MTP se integrará el proyecto de preparación de preparación de formación.

| 维度 | EAGLE-3 | MTP (DeepSeek-V3) |
|-----------|---------|------------------|
| 训练时机 | 预训练之后 | 预训练期间 |
| 是否兼容现有权重 | 是 | 否（需要重新训练） |
| 草稿参数 | 1–2 层 Transformer | 1 个 Transformer 块 + 投影 |
| 接受率 | 0.88–0.92 | 深度 1 时超过 0.80 |
| 加速之外的收益 | 仅推测解码 | 更密集的训练信号 + 加速 |

```figure
multi-token-predict
```

## 动手实现(Construirlo)

`code/main.py`端到端构建单个MTP模块,包括共享嵌入,投影,变压器块和共享输出头. Luego, en una secuencia de síntesis corta, calcula las pérdidas de los intersectos de cada profundidad, y imprime el número de componentes.

### 步骤 1: compartido embebido tabla

El modelo principal y cada profundidad de todos los MTP 模块都使用同一个 `vocab_size x hidden`表──不是 la segunda副本, sino con el mismo张量(Tensor)

### 步骤 2: la combinación por profundidad)

```python
def combine(prev_hidden, next_token_embed, M_k):
    # concat along feature dim, then project down to hidden
    concat = rms_norm(prev_hidden) + rms_norm(next_token_embed)  # vector addition stand-in
    projected = matvec(M_k, concat)
    return projected
```

Verdadero DeepSeek-V3 pasará por dos pasos de la normalización de la normalización de la media de raíz, RMSNorm) de la velocidad`[2h]`, reutilizar`h x 2h`矩阵投影── para simplificar sólo el uso de la implementación de la base de datos, la versión de juguete adopta la dimensión de velocidad.

### 步骤 3: profundidad k 的 Transformer 块(Pase 3: el bloque de transformador en profundidad k)

Autoatención (Self-Attention) 加入 MLP──玩具版本使用单层线性注意力块和 SwiGLU MLP,无需 numpy,也能看清结构──

### 步骤 4: la cabeza de salida compartida)

复用主模型的输出投影,得到覆盖整个词表的未归化分数 (Logits) ⋅

### Paso 5: Cada pérdida de profundidad

计算 softmax (logits) 相对偏移 (se puede calcular que el movimiento es de un tamaño muy bajo)`k+1`处真实词元的交叉, reutilizar `lambda / D`缩放系数汇总各深度损失──

### 步骤 6: 参数核算 (en inglés: 参数核算)

Impresión de los elementos de la sección de compartición de los elementos de la sección de entrada y salida, así como de los elementos de la sección de los módulos.

## Usar el método

DeepSeek-V3 (en inglés) y DeepSeek-R1 系列 ya han integrado MTP──推理方面:

- Profundos Buscar de forma automática MTP 模块
- 截至 2026 年 4 月,vLLM 和 SGLang 提供 DeepSeek-V3 MTP 的集成路径──
- El programa de instrucción de SGLang de AMD ROCm proporciona una configuración específica de MTP 推测解码, en V3 检查点(Checkpoint)

¿Cuándo utilizar MTP en las nuevas tareas de entrenamiento previo:

- Usted controla el entrenamiento completo del flujo de agua (pipelina), espera obtener un entrenamiento más intenso.
- Usted está seguro de ofrecer un servicio de modelo a gran escala, espera obtener la capacidad de evaluar y resolver el código gratis.
- En la escala 1B, el impacto negativo de las ventas es mayor que el beneficio.

¿Cuándo no se utiliza:

- 微调已有的预训练密模型(Dense Model):MTP 模块 aún no ha entrenado。
- Esperar obtener un resultado positivo en la investigación de la MTP.

## 交付成果(Envío)

本课产 出  `outputs/skill-mtp-planner.md`                                                                                                                                                                                                                                                                                                                      `lambda`调度、内存开销, así como el método de conexión de la

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` mostrar las pérdidas de profundidad con el aumento de los señales sintéticas y la reducción de las tasas de movimiento.

2. 計算密 70B 模型(隐藏维度 8192、80 层) aumentó D=1 个 MTP 模块的参数开销, con DeepSeek-V3 报告的 14B比较;; explicación de los últimos por qué es más alto: MTP Transformer 块 heredó la misma estructura MoE, aumentó el número de componentes de cada módulo;;

3. En la versión de juguete implementar D=2: añadir un segundo MTP 模块, recibir $h^{(1)}$Y no se prevé`t_{i+3}` Prueba de pérdida y cálculo de parámetros con DeepSeek 论文公式 1921 一致──

4. La versión de juguete se cambia a la misma línea MTP: en el estado de oculta principal se añade D 个输出头, cada predicción de la misma posición de desplazamiento.

5. Para entrenar el MTP 模块用作 EAGLE 式草稿网络:推理时调用模块 k 提议 `t_{i+k+1}` En la secuencia de salida de los juegos, el índice de aceptación de los juegos es superior al 50%, ya se ha demostrado la experiencia de la red de MTP.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MTP 模块（MTP Module） | “额外损失块” | 小型 Transformer 块加投影，预测主模型前方 `k` 个位置的词元 |
| 预测深度（Prediction Depth） | “哪个偏移” | 整数 `k`；模块 `k` 从截至位置 `i` 的前缀预测 `t_{i+k+1}`（主模型为深度 0，预测 `t_{i+1}`） |
| 并行 MTP（Parallel MTP） | “Gloeckle 式” | D 个独立头读取同一骨干隐藏状态，没有条件依赖链 |
| 顺序 MTP（Sequential MTP） | “DeepSeek-V3 式” | 每个模块以上一深度隐藏状态及下一词元嵌入为条件，保持因果链 |
| 共享输出头（Shared Output Head） | “复用主输出头” | MTP 模块调用主模型的语言模型（Language Model，LM）头，不另建输出投影 |
| 共享嵌入（Shared Embedding） | “复用主嵌入表” | 各处使用同一词表嵌入表，不重复参数 |
| 投影矩阵 $M_k$（Projection Matrix） | “合并隐藏状态与下一词元” | `h x 2h` 线性层，将上一隐藏状态与目标词元嵌入合并为下一深度的输入 |
| 联合损失 $L_{\text{MTP}}$（Joint Loss） | “额外损失取平均” | 各深度交叉熵损失的算术平均，再乘 `lambda` |
| 深度 1 接受率（Acceptance Rate at Depth 1） | “MTP 草稿多常正确” | D=1 模块的最高分预测与主模型最高分预测一致的比例；DeepSeek-V3 超过 80% |
| Lambda 加权（Lambda Weighting） | “额外损失的重要性” | 各深度缩放系数；DeepSeek-V3 在训练开始时为 0.3，之后为 0.1 |

## 延伸阅读(Lea más)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)En el caso de los Estados Unidos, el número de pérdidas conjuntas se reduce a 1,8% en el período de referencia.
- [Gloeckle 等人：通过多词元预测构建更好、更快的大语言模型（arXiv:2404.19737）](https://arxiv.org/abs/2404.19737): Profundidad Buscar diseño de mejoras y mejoras de la MTP 基线。
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)El proyecto de ley de la Comisión de Asuntos Exteriores de la Unión Europea (CECE) se ha desarrollado en el marco de la aplicación de la ley de la Unión Europea (CECE).
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley.
- [Li 等人：EAGLE-3（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840)La Comisión Europea ha aprobado el proyecto de ley de la UE de la UE de la Unión Europea (UE) para el año 2025.
