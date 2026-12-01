# Jamba:SSM y Transformer 混合架构(Hybrid SSM-Transformer)

> 状态空间模型,SSM) con Transformer 追求的侧重点不同──Transformer 以二次复杂的注意换取质量;SSM 递推推(Recurrence) realizar linear tiempo de razonamiento y恒定内存, pero el质量落后──AI21 的 Jamba(2024 年 3 月) 和 Jamba 1.5 月) 将将两者放入同一模型:每7层 Mamba 配 1 层 Transformer,隔块应用混合专家(Mixture of Experts,MoE),256k 上文窗口装入单块 80GB GPU Mamba课-3MICLR 2026) 通过状态空间和多输出多输出Multi-Input Multi-Output,MIMO 影像SSM  没有完整阅读两类方案解释这两类结构,这两类结构的构建,这两类结构的投资,持续持续持续持续持续持续持续持续持续持续持续持续持续持续持续持续的SSM,MIMO 

**Type:** Learn
**Languages:** Python (stdlib, layer-mix calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型架构）、阶段 10 · 17（原生稀疏注意力）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar tres componentes básicos del bloque Jamba: Transformer 层、Mamba 层和 MoE, así como 1:7、separate layer utilizando el esquema de intercambio de MoE―
- Desde la descripción de alto nivel de la forma de transmisión del MSS, así como por qué puede lograrse el método de memoria permanente.
- 计算 Jamba 在 256k 上下文下键值缓存(Key-Value Cache,KV Cache) ocupa, con pura Transformer 比较──
- Explicar tres innovaciones de Mamba-3: índice de separación de forma exponencial-trapezoidal) 复数状态更新 (Complex-Valued State Update) ∼MIMO, así como sus respectivos problemas de solución──

## 问题(El problema)

Complejidad de la atención con la longitud de la secuencia de segundo crecimiento, el modelo espacial de estado es lineal. Esta diferencia se acumula en gran medida: 256k palabras en el transformer cada cabeza de la matriz de atención tiene 65B elementos; el estado de transmisión de SSM es de gran tamaño fijo, no tiene relación con la longitud de la secuencia.

纯SSM 模型(Mamba、Mamba-2) en la confusión de pequeña escala (confusión) con el Transformer 相当, pero en estado de seguimiento (configuración de seguimiento) 状态跟踪 (configuración de seguimiento) 任务上落后,某些上下文内检索 (configuración de seguimiento) 类别也会失败──直观上,SSM va a presionar la historia en estado fijo, histórico cambia, tiempo pierde información; atención精确记住所有内容,却付出第二次成本──

直接的解决方案是两者兼用:精确回忆重要位置使用变压器层,其他位置使用SSM层,再调节比例。Jamba 首次以生产级规模发布此混合方案:总参数 52B、激活参数 12B、256k 上下文、单块 80GB GPU。Jamba 1.5家族将扩展到总参数 398B、激活参数 94B、Mamba−3(ICLR 2026) es la mejor base actual de SSM, que puede ser utilizada como base para reconstruir el modelo mixto。

Este es el primer libro de la serie de libros de ciencia ficción de la historia de la ciencia ficción.

## 概念(El concepto)

### Una página de comprensión de SSM (Una SSM en una página)

 estado espacial modelo a través de fijo `h`处理序列   procesamiento`x_1, ..., x_N`¿Qué es esto ?

```math
\begin{aligned}
h_t &= A h_{t-1} + B x_t \\
y_t &= C h_t
\end{aligned}
```

Cada paso, estado a través de la línea de la dinámica`A`演化,接收输入 `B x_t`, de salida`C h_t`¿Qué es eso?`A, B, C`Puede aprender.`y_t`Sólo necesito`h_{t-1}`Y `x_t`, no necesita más temprano `x`◊内存恒定, cada palabra se basa en la complejidad$O(1)$¿Qué es eso?

建模质量 es el elemento clave`A`La estructura es la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la estructura, la de la de la estructura, la de la de la estructura, la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de`A, B, C`换为数据依赖参数,这就是选择性(Selective) 的来源──Mamba-2(2024) Más simplificación de la estructura,Mamba-3(2026)

关键性质:对于解码器大语言模型(Large Language Model,LLM),SSM 层可以直接替代注意力层,用每层固定大小状态替代不断增长的KV 缓存──

### Jamba 块(El bloque de Jamba)

Jamba 块 según dos niveles de ordenamiento:

- `l`: atención y Mamba:`l = 8`, es decir, cada 7 niveles Mamba 配 1 nivel Transformer, cada grupo 7 Mamba + 1 Atención = 8 niveles。
- `e`: MoE 频率──Jamba 使用 `e = 2`, es una aplicación de la MOE

块内层序列:

```
M  M  M  M  M  M  M  A    （7 层 Mamba + 1 层注意力（Attention））
|  M  |  M  |  M  |  M    （| 表示该位置应用 MoE）
```

Cada bloco de Jamba contiene 8 niveles. Se acumulan 4 bloques.

### Por ejemplo, por qué la proporción 1: 7)

AI21  realizó un experimento de absorción (Ablación): ¿Qué atención con Mamba, por ejemplo, puede obtener al mismo tiempo la mejor unidad de parámetros confusión y capacidad de memoria en el texto siguiente en la evaluación de la duración?

- Nota: La calidad mejora, pero la memoria y la velocidad cambian.
- Nota: El registro de datos de la empresa está bien, pero el registro de datos de la empresa está mal.
- Lo mejor es 1: 7 o 1: 8

直观理解:La capa de transformador es responsable de la exacta memoria y el estado de seguimiento, la capa de manipulación es de bajo costo.

### 位置编码(Codificación de posición)

Mamba 层通过递推自身感知位置──最初基于 Mamba's混合模型,其注意层不使用旋转位置嵌入,因为 SSM 层已提供位置信息──Jamba 1.5 根据长上下文实测评估,事后改进为在注意层加入 RoPE,以增强更长上下文的泛化──

### 内存预算 (el presupuesto de memoria)

对于 Jamba-1 的形状(32 层:28 Mamba + 4 注意力,隐藏维度 4096,32 个注意力头):

- KV 缓存(仅注意力层):256k、BF16 下为 `2 * 4 * 32 * 128 * 256k * 2 = 16 GB`, sólo 4 niveles de atención contribuyen a la caché. Jamba publicado utiliza 8 niveles de KV  de GQA, por lo que se reducirá a 4 GB, es decir, el número en el artículo Jamba.
- SSM  estado: cada palabra元前为 `28 * hidden * state_size`, pero cada estado de la capa está grande, no se ajusta a la secuencia de longitud de aumento.`28 * 4096 * 16 * 2 = 3.7 MB`¿Qué es eso?

En comparación con el mismo tamaño oculto ≈ 32 niveles ≈ 32 cabezas completas ≈ Multireccional ≈ MHA) de la Transformer pura: 256k ≈ BF16 ≈`2 * 32 * 32 * 128 * 256k * 2 = 128 GB`△KV 缓存缩小 8 倍──即使对比大多数2024年模型采用分组查询注意力(Gruped-Query Attention,GQA)(8) 基线(`2 * 32 * 8 * 128 * 256k * 2 = 32 GB`), con 32 KV 头的 1:7 混合模型(16 GB) todavía se ha reducido 2 veces.

Esto es lo que dice AI21  un solo bloque de 80 GB de GPU  soporte 256k 上下文── completa MHA 纯变压器的 KV 缓存装不下; incluso GQA 基线也没有空间留给权重和激活, mientras que Jamba 可以──

### Mamba-3:2026 años de puro SSM 基线(Mamba-3: el punto de partida del SSM puro en 2026)

Mamba-3(ICLR 2026,arXiv:2603.15569) para puramente SSM  introducir tres proyectos innovadores:

1. **指数梯形离散化（Exponential-Trapezoidal Discretization）。**Usando la capacidad de expresar un mayor impulso de la Mamba-2 para la descentralización de la UE (Euler-Method Discretization) ⋅ operaciones similares a los volúmenes se aplican a la entrada de estado en el impulso central, no a la entrada de`x_t`Hacer un trabajo externo.

2. **复数状态更新（Complex-Valued State Update）。**Mamba-3 reinsertó la nueva matriz de estado de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de la matriz de

3. **多输入多输出投影（Multi-Input Multi-Output，MIMO）。**Utilice la proyección de valores de rectángulo para sustituir las características de la proyección de valores de rango.

En 1.5B, el índice de precisión de Mamba-3 es de 0.6 puntos porcentuales más alto que el deltanet de Gated; MIMO variación reaparece de 1.2 puntos, el total aumenta de 1.8 puntos.

Mamba-3 no se ha utilizado en la producción masiva de modelos mixtos, pero es claramente el candidato de la siguiente generación de modelos Jamba 类 SSM 部分.

### 何时选择混合模型 (cuándo alcanzar un híbrido)

混合模型在以下情况占优:

- 上下文足够长(64k 以上), hacer que el KV de puro Transformer 缓存 se vuelva carga。
- 任务同时涉及短程结构 (adaptado a la SSM) y长程回忆 (necesita un transformador)
- Espero que la memoria de KV de un solo GPU esté disponible bajo el presupuesto, mientras que la memoria de KV de un puro transformador está en su propio estado.

混合模型在以下情况不占优:

- 上下文短(小于16k),SSM 开销没有价值,纯变压器即可──
- 任务需要注意所有位置之间的,例如深度推理和跨文档交叉引用, en el mixto modelo la atención de nivel rara vez produce un efecto negativo.
- 扩展至万亿参数前沿模型──目前纯变压器 + MLA + MoE(DeepSeek-V3 式) 在能力竞争中领先──

### 竞争格局(El panorama competitivo)

| 模型 | 家族 | 规模 | 独特主张 |
|-------|--------|------|-------------|
| Mamba-2 | 纯 SSM | 3B | 线性时间、恒定内存 |
| Jamba | 混合 | 52B/12B | 80GB 上支持 256k |
| Jamba 1.5 Large | 混合 | 398B/94B | 企业级长上下文 |
| Mamba-3 | 纯 SSM | 1.5B（论文） | 恢复状态跟踪 |
| DeepSeek-V3 | 纯 Transformer + MoE | 671B/37B | 前沿能力 |

2026 格局: Pure Transformer MoE 主导前沿能力,混合模型则占占占据 256k以上以上下文的细分领域──Mamba-3 状态跟踪进步可能让下一代混合比例进一步降低,即更多SSM、更少注意──

```figure
swiglu-ffn
```

## Usar el método

`code/main.py`Es un calculador de memoria de estructura mixta.

- 目标上下文的 KV 缓存──
- SSM  estado内存。
- Muchos tipos de modelos en la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de la lista de archivos de archivos de la lista de archivos de archivos de la lista de archivos de archivos de la lista de archivos de archivos de archivos de archivos de la lista de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de archivos de

计算器支持:

- 纯变压器 基线,KV 缓存随 N 增长──
- Jamba 式 1:7 混合──
- Puramente SSM, totalmente sin KV 缓存。

 El valor de la forma publicada proviene directamente de Jamba-1 y Jamba-1.5 论文,假想变体则通过外推得到──

Los objetivos de la organización:

- La producción de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de
- 256k 上下文下,Jamba's内存优势体现为并发请求吞吐量──同样显存(Video RAM,VRAM)
- Mamba-3  Independent modelo aún no se ha utilizado en la producción, actualmente es un estudio de 1,5B    escala preview.

## 交付成果(Envío)

本课产 出  `outputs/skill-hybrid-picker.md` La distribución de la duración de las tareas, el conjunto de tareas, el presupuesto de la memoria, se hace en la medida en que se evalúa entre el modelo mixto de Transformer y el SSM.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, calcular 32 niveles puro Transformer ([[Him藏维度 4096、32头]]) y el mismo formato Jamba-1 混合模型在 256k 上下文的 KV 缓存――验证 AI21 论文声称的约8倍内存缩减――

2. 修改计算器,模拟 1:3 混合(4 Mamba: 1 Atención) y 1:15 混合(14 Mamba: 1 Atención) ―― dibujar KV 缓存随比例变化的曲线──what proportion below KV 缓存等于SSM 状态内存?

3. 阅读 Jamba 论文(arXiv:2403.19887) 第 3 节──解释为何 Mamba-2 更快,AI21 却采用 Mamba-1──提示:混合架构消融部分记录原因──

4. 计算 Jamba 1.5 Large(总参数 398B、激活参数 94B)隔层使用MoE 的参数开销──与DeepSeek-V3(37B/671B) 的激活比例比较,解释为什么Jamba 架构使激活比例更高──

5. 阅读 Mamba-3 论文(arXiv:2603.15569) 第 3 节──用三句话解释复数状态更新为何等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态空间模型（State Space Model，SSM） | “固定状态递推” | 使用可学习递推 `h_t = A h_{t-1} + B x_t` 的层，每词元内存恒定 |
| 选择性 SSM（Selective SSM） | “Mamba 的技巧” | 数据依赖的 A、B、C 参数，以线性时间提供类似门控的选择性 |
| 注意力与 Mamba 比例（Attention-to-Mamba Ratio） | “多少注意力层” | Jamba 中 `l = 8` 表示每 7 层 Mamba 配 1 层注意力 |
| Jamba 块（Jamba Block） | “8 层组” | 1 层注意力 + 7 层 Mamba，交替位置应用 MoE |
| SSM 状态（SSM State） | “隐藏缓冲区” | 每层固定大小状态，在 Mamba 层替代 KV 缓存 |
| 256k 上下文（256k Context） | “Jamba 的代表性数字” | Jamba-1 可在单块 80GB GPU 容纳的序列长度，纯 Transformer 在此规模做不到 |
| Mamba-3 | “2026 年纯 SSM” | 当前最佳纯 SSM 架构，采用复数状态与 MIMO，可作为重建混合模型的基线 |
| 多输入多输出（Multi-Input Multi-Output，MIMO） | “多输入多输出” | Mamba-3 用矩阵值投影替代逐特征标量投影的创新 |
| 指数梯形离散化（Exponential-Trapezoidal Discretization） | “Mamba-3 递推” | 更有表达力的递推，涵盖 Mamba-2 欧拉法离散化 |
| 混合架构（Hybrid Architecture） | “混合注意力与 SSM” | 交错排列 Transformer 和 SSM 层的模型，Jamba 是生产范例 |

## 延伸阅读(Lea más)

- [Lieber 等人：Jamba，一种混合 Transformer-Mamba 语言模型（arXiv:2403.19887）](https://arxiv.org/abs/2403.19887)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la
- [AI21：Jamba 1.5，大规模混合 Transformer-Mamba（arXiv:2408.12570）](https://arxiv.org/abs/2408.12570): expansion后的家族, 公开 398B/94B 和 12B/52B 版本──
- [Gu、Dao：Mamba，以选择性状态空间实现线性时间序列建模（arXiv:2312.00752）](https://arxiv.org/abs/2312.00752)Jamba La basada en la selección SSM
- [Dao、Gu：Mamba-2（arXiv:2405.21060）](https://arxiv.org/abs/2405.21060): simplificación estructurada de los estados espaciales posteriormente.
- [Lahoti 等人：Mamba-3（arXiv:2603.15569，ICLR 2026）](https://arxiv.org/abs/2603.15569)El estado de la MIMO y el año 2026 puro SSM
- [Gu 等人：用结构化状态空间高效建模长序列（arXiv:2111.00396）](https://arxiv.org/abs/2111.00396)El proyecto de investigación de la Universidad de San Francisco (UCSF) se desarrolla en el ámbito de la investigación y la investigación.
