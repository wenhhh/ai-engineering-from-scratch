# Profundidad de búsqueda-V3 架构详解(Profundidad de búsqueda-V3 Arquitectura Paseo)

> 阶段 10 第 14 课介绍了每个开放模型都会调整的六项架构设计──DeepSeek-V3(12月, 2024年,总参数 671B、激活参数 37B) ajustó los seis elementos, y añadió cuatro:多头潜在注意力(Multi-Head Latent Attention,MLA)、无助损负载平衡(Auxiliary-Loss-Free Load Balancing)、多词元预测(Multi-Token Prediction,MTP) 以及 DualPipe 训练──本课上下阅读DeepSeek-V3 架构,从公开推广导向各种参数量──学完毕后,你能解释为何选择671B/37B 比如,以及在前沿 MLA组合的模组中,MLA 专家使用了独的优点.

**Type:** Learn
**Languages:** Python (stdlib, parameter calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型详解）、阶段 10 · 17（NSA）、阶段 10 · 18（MTP）、阶段 10 · 19（DualPipe）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde arriba y abajo leer Configuración de DeepSeek-V3, con GPT-2 de seis estructuras de ajuste y cuatro nuevos diseños de DeepSeek especial para explicar cada uno de los segmentos.
- 推导总参数(671B) 、激活参数(37B)及各组成部分的贡献──
- 计算 MLA 在 128k 上下文下键值缓存(Key-Value Cache,KV Cache) ocupa, con el mismo tamaño de los parámetros activados、 adoptación de la división de la consulta atención(Grouped-Query Attention,GQA) de los modelos confidenciales comparación。
- 陈述四项DeepSeek特有创新 (MLA, MTP,无辅助损失路由, DualPipe), señalando qué parte de su estructura o entrenamiento se dirige a ellos mismos.

## 问题(El problema)

DeepSeek-V3 es la primera estructura con un gran diferencia de materialidad en el modelo abierto. Llama 3 405B es la primera en modificar seis diseños de GPT-2, DeepSeek-V3 también ha modificado estos seis, además de cuatro.

Aprender a aprender a aprender es: Profundos Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos de Proyectos

## 概念(El concepto)

### 再看不变的核心(El núcleo invariante, de nuevo)

DeepSeek-V3 仍是自归归的(Autoregressive) modelo, todavía堆叠解码器块(Decoder Blocks) ・・・ cada bloque todavía contiene atención,多层感知机(Multilayer Perceptron,MLP) 和两次均方根归归一化(Root Mean Square Normalization,RMSNorm),MLP 仍使用SwiGLU,仍采用旋转位置嵌入(Rotary Position Embedding,RoPE)、前置归一化(Pre-Normal) 和权重绑定嵌入(Weight-Tied Embeddings) ・・・这些基础与Llama、Mistral 相同──

### 变化:以 MLA 替代 GQA(El giro: MLA en lugar de GQA)

阶段 10 · 14 已说明,GQA 让多组 Q 头共享 K 和 V,从而缩小 KV 缓存――MLA 更进一步:将 K 和 V 压缩为共享低排潜在表示(Low-Rank Latent Representation),维度由`kv_lora_rank`指定,再按头即时解压;; KV 缓存只保存潜在表示, cada uno de los niveles de palabras es generalmente 512 浮点数, en lugar de 8 x 128 = 1024 个.

En 128k 上下文下,DeepSeek-V3 usando MLA: cada nivel de cada palabra un compartido potencial indicación `c^{KV}`,K y V se producen por medio de proyecciones; estas proyecciones pueden ser absorbidas en la secuencia de cuadros posteriores:

```
kv_cache = num_layers * kv_lora_rank * max_seq_len * bytes_per_element
         = 61 * 512 * 131072 * 2
         = 7.6 GB
```

假设采用 GQA 基线(Llama 3 70B 的形状,8 个 KV 头、头维度 128),其成本为:

```
kv_cache = 2 * 61 * 8 * 128 * 131072 * 2
         = 30.5 GB
```

En 128k 上下文下, MLA 缓存大小是Llama-3-70B 式 GQA的四分之一──

代价是 MLA 每次注意力计算、每头都多步解压──额外计算相对节省的带宽较小,对长上下文推理而言净收益为正──

### 路由:无辅助损失负载均衡 (la ruta: equilibración de carga sin pérdidas auxiliares)

El MOE 路由器 (Router) decide cada palabra por el máximo de puntos obtenidos por los k 个专家处理──朴素路由器将把过多工作集中在少数专家,让其他专家空──标准修复是增加惩罚负载不均衡的辅助损失项──辅助损失项── Esto es válido, pero se reduce ligeramente la función principal──

Profundos Buscar-V3  introducción sin ayuda de pérdida de programa: en el módulo de los módulos de la ruta  Logits)  加入各专家偏置项  偏置项                                                                                                                                                                                                                                     `e`过载则降低                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `bias_e`, la carga insuficiente es mejorada, no se requiere extra pérdida, el objetivo de la formación es mantenerse simple, los especialistas mantienen el balance de la carga.

El impacto de la pérdida principal: no se ha evaluado.

### MTP: más intenso de entrenamiento con free草稿

阶段 10 · 18 已说明,DeepSeek-V3 增加 D=1 个 MTP 模块,预测后方两个位置的词元──推理时,训练好的模块改作推测解码(Speculative Decoding) 草稿网络, aceptación tasa superior al 80%;训练时, cada estado oculto obtenga D+1 = 2 个监督目标,信号更密集──

参数:671B                                                                                                                                                                                                                                                            

### 训练:DualPipe(El entrenamiento: DualPipe)

阶段 10 · 19 已说明,DualPipe es un flujo de agua doble, que se moverá hacia adelante y hacia atrás en un bloque de trabajo con un punto de comunicación de todo tipo.

### 逐字段阅读配置(La configuración, campo por campo)

A continuación se simplificó la configuración de DeepSeek-V3:

```
hidden_size: 7168
intermediate_size: 18432   （稠密 MLP 隐藏维度，用于前几层）
moe_intermediate_size: 2048 （专家 MLP 隐藏维度）
num_hidden_layers: 61
first_k_dense_layers: 3    （前 3 层使用稠密 MLP）
num_attention_heads: 128
num_key_value_heads: 128   （MLA 下形式上等于 num_heads，但
                           真正的压缩由 kv_lora_rank 决定）
kv_lora_rank: 512          （MLA 潜在维度）
num_experts: 256            （每块 MoE 专家数）
num_experts_per_tok: 8      （前 8 路由）
shared_experts: 1           （每块始终启用的共享专家）
max_position_embeddings: 163840
rope_theta: 10000.0
vocab_size: 129280
mtp_module: 1               （深度 1 的一个 MTP 模块）
```

逐项解析:

- `hidden_size=7168`: Enlazada en la dimensión.
- `num_hidden_layers=61`:总块深度──
- `first_k_dense_layers=3`El primer 3 bloques utilizan el MLP secreto de la dimensión oculta 18432 , el resto 58 bloques utilizan el MoE。
- `num_attention_heads=128`¿Qué es esto?
- `kv_lora_rank=512`:K y V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- `num_experts=256, num_experts_per_tok=8`Cada bloque de MoE tiene 256 especialistas, en el que se seleccionan 8 .
- `shared_experts=1`Además de los 256 "Route by Expert", hay otro especialista permanente que trata cada palabra.
- `moe_intermediate_size=2048`Cada experto tiene 256 dimensiones ocultas.

### 参数核算 (contabilidad de parámetros)

完整计算位于 `code/main.py`, los principales resultados son los siguientes:

- 嵌入:`vocab * hidden = 129280 * 7168 = ~0.93B`¿Qué es eso?
- Previo 3 个密块:MLA 注意力(在计算器的简化统计中每块约84M) + 密 SwiGLU MLP(每块 `3 * 7168 * 18432 = ~396M`) + 归一化,总计约1.4B。
- 58 个 MoE 块:MLA 注意力(约 84M) + 256 个路由专家( cada `3 * 7168 * 2048 = ~44M`) + 1 个共享专家(约44M) + 路由器 + 归一化──包含全部专家时每块约11.4B,58块共约661B──
- MTP 模块: 公开模块为14B, calculador utiliza aproximadamente 0.8B de 密替代模块──

总计: calculador obtén un modelo principal de aproximadamente 664B, un modelo público de 671B. Hugging Face 检查点为 685B, ya que se calcula en 671B 之上 14B MTP 模块──余下约1% de diferencia de la simplificación del procesamiento: calculador略去了 MLA 解 RoPE 维度、未绑定输出头以及少量小张量──

Cada uno de los parámetros de activación del anterior:

- Atención: cada nivel 84M * 61 = ~5.1B, todos los niveles están ejecutados。
- 激活 MLP:前 3 层为密(`3 * 396M = ~1.2B`);58 个 MoE 层每层激活 8 个路由专家 + 1 个共享专家(每层 `9 * 44M = ~396M`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , , , , , , , y , , , , , , , , y , , , , , , , y , , , , , , , , , , y ,
- 嵌入 + 归一化: aproximadamente 0.9B。
-  Activation total: resultados de calculador: aproximadamente 30B, public value: 37B。 La mayor parte del diferencial en atención: MLA completo incluye RoPE 维度以及 más amplio de consultas y clave, en comparación con la estadística simplificada más grande。 MTP 模块不计入这37B。

### 671B / 37B 比例(La relación 671B / 37B)

稀疏比为18倍,激活参数占总参数5.5%──DeepSeek-V3 es el más raro de los modelos de MoE de la primera línea abierta. Mixtral 8x7B tiene una proporción de 13/47(28%), 密得多;Llama 4 Maverick's 17B/400B(4.25%) está cerca de la misma.

### DeepSeek-V3 的定位(Donde se encuentra DeepSeek-V3)

| 模型 | 总参数 | 激活参数 | 比例 | 注意力 | 创新设计 |
|-------|------|-------|-------|-----------|-------------|
| Llama 3 70B | 70B | 70B | 100% | GQA 64/8 | 无 |
| Llama 4 Maverick | 400B | 17B | 4.25% | GQA | 无 |
| Mixtral 8x22B | 141B | 39B | 27% | GQA | 无 |
| DeepSeek V3 | 671B | 37B | 5.5% | MLA 512 | MLA + MTP + 无辅助损失 + DualPipe |
| Qwen 2.5 72B | 72B | 72B | 100% | GQA 64/8 | YaRN 扩展 |

### 后续:R1、V4(El siguiente:R1,V4)

Profundos Buscar-R1(2025) es un producto de entrenamiento de capacidad de pensamiento realizado en V3 骨干. R1 utiliza la misma estructura, la variación es el método de entrenamiento posterior.

DeepSeek-V4(si se publica) Prevé mantener MLA + MoE + MTP,并增加 DeepSeek 稀疏注意力(DeepSeek Sparse Attention,DSA),即阶段 10 · 17 原生稀疏注意力(Native Sparse Attention,NSA) de posterior rección──沿革保持稳定:架构创新逐步累积,每个版本增加新调整──

```figure
moe-routing
```

## Usar el método

`code/main.py`Es un calculador de parámetros de forma DeepSeek-V3 ⋅ para el que se produzca una comparación posterior con el valor numérico del artículo, reintentar falsamente los cambios:

Cuento de observación:

- 总参数与公开671B 的对比──
-  Actividad de la cantidad de elementos en el público 37B
- 128k 上下文 下 MLA y GQA de KV 缓存比较──
- Layer de detalles, conocer los parámetros presupuestarios realmente se han desarrollado en el país.

## 交付成果(Envío)

本课产 出  `outputs/skill-deepseek-v3-reader.md`△ dado DeepSeek familia modelo ((V3、R1 o futuros variaciones), que se ejecutará por componentes de la estructura de resolución, explicando los diferentes segmentos de configuración, por componentes de la cantidad de inducciones, y identificar el modelo adopta cuatro DeepSeek especial de las innovaciones.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Comparar la cantidad total de elementos estimados por el calculador con el 671B, encontrando la fuente de diferencia.

2. ¿Cuánto porcentaje de la capacidad de expresión de cada uno de los miembros de la Cámara de Representantes se ha reducido? ¿Cuál es el costo?

3. Comparar DeepSeek-V3 de ((256 专家、前 8 路由) con falsos pensamientos de ((512 专家、前 8 路由)  总参数增长,激活参数不变──额外专家容量在理论上带来什么收益,推理时有什么成本?

4. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 节 2.1 节的 MLA 内容──用三句话解释为何 K、V 解压矩阵可吸收到后续矩阵乘法中,提高推理效率──

5. La mayoría de las operaciones de DeepSeek-V3 utilizan 8 puntos flotantes de 8 bits,FP8) entrenamiento. ¿Qué relación tiene esto con el presupuesto de entrenamiento de 14.8T?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多头潜在注意力（Multi-Head Latent Attention，MLA） | “多头潜在注意力” | 将 K、V 压缩为共享低秩潜在表示（kv_lora_rank，通常 512），按头即时解压；KV 缓存只存潜在表示 |
| kv_lora_rank | “MLA 压缩维度” | K、V 共享潜在表示的大小，DeepSeek-V3 使用 512 |
| 前 k 个稠密层（First k Dense Layers） | “早期层保持稠密” | MoE 模型前几层跳过路由器，使用稠密 MLP 以保持稳定 |
| num_experts_per_tok | “前 k 路由” | 每词元激活的路由专家数，DeepSeek-V3 使用 8 |
| 共享专家（Shared Experts） | “始终启用的专家” | 不论路由结果都处理每个词元的专家，DeepSeek-V3 使用 1 个 |
| 无辅助损失路由（Auxiliary-Loss-Free Routing） | “偏置调整负载均衡” | 训练时调整各专家偏置，平衡负载，无需增加损失项 |
| MTP 模块（MTP Module） | “额外预测头” | 根据 $h^{(1)}$ 和 $E(t+1)$ 预测 $t+2$ 的 Transformer 块，提供更密集训练信号及免费草稿网络 |
| DualPipe | “双向流水线” | 将前向/反向计算与跨节点全互连重叠的训练调度 |
| 激活参数比例（Active Parameter Ratio） | “稀疏度” | active_params / total_params；DeepSeek-V3 为 5.5% |
| FP8 训练（FP8 Training） | “8 位训练” | 存储及许多计算使用 FP8，相比 BF16 内存约减半，付出少量质量代价 |

## 延伸阅读(Lea más)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados Unidos de los Estados Unidos de los Estados Unidos de América.
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3): configurar documentos y la descripción de la aplicación de la ley.
- [DeepSeek-V2 论文（arXiv:2405.04434）](https://arxiv.org/abs/2405.04434)Introducción: Modelo anterior de MLA
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)En el marco de la formación en la arquitectura V3, el desarrollo de la capacidad de
- [原生稀疏注意力（arXiv:2502.11089）](https://arxiv.org/abs/2502.11089): Profundos Buscar en el futuro de la familia
- [DualPipe 仓库](https://github.com/deepseek-ai/DualPipe)El desarrollo de la tecnología de la información en el mercado de la información
