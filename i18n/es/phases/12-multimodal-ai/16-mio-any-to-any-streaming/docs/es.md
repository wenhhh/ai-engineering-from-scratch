# MIO y cualquier modelo de transmisión multimodal de cualquier tipo de modelo de transmisión

> GPT-4o lanzó una mayoría de los modelos abiertos que no pueden ser reproducidos: capaces de escuchar el lenguaje, ver el vídeo y en realidad abrir la respuesta de los cuerpos inteligentes. Hasta finales de 2024, la respuesta de los modelos abiertos es MIO (Wang et al.) (2024 9月) MIO va a preparar textos, imágenes, voz y música en la secuencia de cambios, entrenando un transformador de causa (Causal Transformer), y apoyar a cualquier modelo para generar cualquier modelo.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，四模态词元分配器 + 流式解码循环）
**Prerequisites:** 阶段 12 · 11（Chameleon），阶段 6（语音与音频）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Diseñar una capacidad de texto, imágenes, palabras y música y no generar conflictos en el uso de palabras comunes.
- Comparación entre SEED-Tokenizer (图像) y SpeechTokenizer (speechTokenizer)
- Explicar paso a paso el desarrollo de cuatro fases de la capacidad de intercambio de modelos.
- 列出三种开放的任意模态互转配方及其主要权衡:MIO、AnyGPT、Unified-IO 2──

## 问题(El problema)

宣称构建统一多模态模型很容易,要大规模实现却很难. Hasta el año 2024, la mayoría de los modelos de transformación de modo arbitrario siguen adoptando fluid水线:视觉模型 → 文本表示 → 语音模型 → 音频── cada vez que se realiza la transformación se pierde información, aumenta la demora, y hace que el entrenamiento sea más complejo.

工程挑战 incluye:

- Cada modelo debe tener un separador, su compresión debe conservar suficiente información para apoyar la reconstrucción y generar un ritmo de procesamiento que el transformador pueda procesar.
- Una palabra se debe hacer para el texto ((32k+) 、图像 ((8k+) 、语音 ((4k+) 、音乐 ((8k+) ∞) distribuir espacio―al menos necesita 50.000 más artículos―
- 训练数据必须覆盖所有输入输出组合(文本→图像、图像→语音、语音→图像等), de lo contrario el modelo debe auto-rombotar capacidad。
- 推理必须足够快地流式输出词元,以满足对话延迟要求(首音频字节时间 <500ms) ⋅

## 概念(El concepto)

### Cuatro tokenizers para cuatro modalidades)

El nombre de la palabra "MIO" es:

- 文本:标准字节对编码(BPE),词表约32,000──
- 图像:SEED-Tokenizer(2023), una especie de separador de imágenes, tiene 8192 个码本条目, cada imagen genera 32 个词元──
- 语音:SpeechTokenizer 残差 VQ(2023), se va a codificar 16kHz 波形编码为 8 个分层码本; primera层表示粗粒度内容,后层补充律和说话人身份──MIO 保留内容层加上前三音色层,每层 1024 个编码,共 4096 个语音 ID──
- 音乐: similar similar残差 VQ(Meta de MusicGen / Encodec 系列),4-8 个码本。MIO 本身并未附带音乐分词器(Su cuarto modo es el vídeo, en forma de imágenes分词器); ejemplos de juguetes de esta clase incluyen música, para mostrar cómo el nuevo modo ocupa un segmento de ID 范围。

Cada tipo de forma genera un número total de palabras.

```
text:   0..31999
image:  32000..40191  （8192 个图像词元）
speech: 40192..44287  （4 个码本 x 1024 个语音词元）
music:  44288..52479  （8192 个音乐词元，玩具示例的扩展）
sep:    52480..52485  （<image>, <speech>, <music>, </...>）
```

总计:约52k 词表──输入嵌入和输出投影覆盖整个词表──

### 流式解码(Décodificación de transmisión)

语音生成使用残差 VQ──变换器预测基础层(第0层)语音词元;并行解码的残差量化器预测后续层── cada uno de los niveles de los cambios de palabras aproximadamente se corresponde a 16kHz 下的 50ms 音频──

流式处理模式:

1. Usuario habla en el aire; realtime audio频分词器每50ms 输出语音词元──
2. MIO 在词元到达时处理它们 (MIO 在词元到达时处理它们)
3. 输出词元生成后立即流式传出;并行语音解码器以约50-150ms 延迟将其转换为音频采样──
4. 首音频字节时间:MIO 论文未报告具体延迟数值──下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──

Mini-Omni (arXiv:2408.16725) √GLM-4-Voice (arXiv:2412.02612) y Moshi (arXiv:2410.00037) son modelos de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en formato de lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje en lenguaje.

### Cuatro etapas del plan de estudios)

Programa de entrenamiento de la MIO:

1. 阶段 1:对齐――使用大规模模态配对语料:文本图像、文本语音、文本音乐―― cada tipo de配对 utiliza sus propios词词表分段――训练共享词表――
2. 阶段 2:交错──使用多模态交错文档(带图像和视频的博客、带转录文本的播客等)  Entrenamiento 跨模态上下文能力──
3. 阶段 3:语音增强──增加音频数据, mejorar la calidad del habla, sin perder la capacidad de texto──
4. 阶段 4:监督微调(SFT) ――跨模态指令微调:视觉问答、图像描述、旁白、语音到语音对话。

缺少某阶段会削弱特定能力:跳过阶段 2,模型会失去跨模态上下文能力;跳过阶段 3,语音质量就差──

### 视觉思维链 (Cadenas de pensamiento visual)

MIO introdujo la visión de pensamiento: modelo de salida de imágenes intermedias, como un paso de la raciocinio.

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `<image>`词元, 染场景(来自输入图像或草图)
2. 输出分析草图的文本──
3. 输出最终答案──

染出的中间图像充当草稿纸. 空间推理任务上的基准表现得到提升.

### 任意模态互转的竞争方案(Competiciones en cualquier-a-algo)

- CualquierGPT(arXiv:2402.12226): 4 种模态(文本、图像、语音、音乐), diseño similar。
- Unidad de trabajo 2 ((arXiv:2312.17172): aumentar la visión de movimiento
- NExT-GPT(arXiv:2309.05519):LLM + 模态专属扩散解码器──不是单模型方案──
- El proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de la Unión Europea (UE) de la Unión Europea) de los Estados Unidos de las Naciones Unidas) de las Naciones Unidas (UE) por medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio medio

MIO más cercano a la expresión pura de cualquier forma de intercambio.

### 延迟预算 (Budget de retraso)

Para los productos de diálogo, el retraso de cada componente es importante:

- 麦克风到音频词元: unos 50 ms。
- 预填充(音频词元 + 历史):8B 模型上约100ms。
- 首个输出词元: alrededor de 50ms。
- Y行残差 VQ + 语音解码器: aproximadamente 100-150ms。

总首音频字节时间: 最低约300ms──GPT-4o 宣称约250ms──Moshi 宣称160ms──MIO与AnyGPT均未公布实测数值,因此请将该预算视为估算,而不是基准测试结果──

### ¿Por qué cualquier modo de intercambio sigue siendo difícil?

Incluso hasta 2026, el modelo de intercambio de modalidad abierta sigue en dos dimensiones, quedando atrás en el modelo de fuente cerrada:

- 语音质量──残差 VQ 分词器有损;相比 ElevenLabs 级别的声音,对话语音听起来像机器──
- 跨模态推理──让模型把你所看到的东西唱出来, su tasa de fracaso sigue siendo alta en la tarea de la pura visión

Estos son todavía un problema de investigación abierto.

```figure
any-to-any-stream
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- 定义四模态词表 分配并打印。
- 通过分词器路由器处理一组多模态输入(文本、图像、音频片段、音乐)
- 模拟文本转语响应的流式解码,并统计延迟──
- 根据编码器、预填充和码器延迟计算预期首音频字节时间。

## 交付成果(Envío)

本课产 出  `outputs/skill-any-to-any-pipeline-auditor.md` establecer los requisitos de los productos de diálogo (输入模态、输出模态、延迟目标), auditando la serie de diseños de MIO, y calcular el presupuesto de la producción y el presupuesto de la producción.

## 练习(Ejercicios)

1. Su producto acepta la entrada de voz y vuelve a la salida de voz. ¿Cuál es el objetivo del presupuesto de la entrega de tiempo?

2. DiscursoTokenizer residual VQ utiliza 8 个码本──explica por qué debe hacerse并行解码残差层(y no串行),以及能节省多少延迟──

3. 词表包含 32k 文本 + 8k 图像 + 4k 语音──再加入 8k 音乐和约10个分隔符──当隐藏维度为4096 时,嵌矩阵的参数开销是多少?

4. 视觉思维链会输出中间图像── ¿Qué problemas se beneficiarán? ¿Qué problemas se verán perjudicados por los términos extra?

5. 阅读 Moshi(arXiv:2410.00037)。 describir su 内心独白技术,并与MIO的视觉思维链比较──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任意模态互转（Any-to-any） | “多模态输入输出” | 单个模型能够沿任意方向接收并输出文本、图像、语音和音乐 |
| 残差向量量化（Residual-VQ） | “语音分词器栈” | 多码本词元化，每层添加信息；基础层表示内容，后续层表示韵律 |
| SEED-Tokenizer | “图像编码” | MIO 使用的离散图像分词器，具有 8192 个码本条目，每张图像 32 个词元 |
| 视觉思维链（Chain-of-visual-thought） | “视觉草稿纸” | 模型在最终回答前生成中间图像，作为推理步骤 |
| 首音频字节时间（Time-to-first-audio-byte） | “TTFAB” | 从用户语音到首个音频输出的延迟；对话体验要求 <500ms |
| 四阶段课程（Four-stage curriculum） | “训练配方” | 按顺序依次为对齐 -> 交错 -> 语音增强 -> SFT |

## 延伸阅读(Lea más)

- [Wang 等人：MIO（arXiv:2409.17692）](https://arxiv.org/abs/2409.17692)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Lu 等人：Unified-IO 2（arXiv:2312.17172）](https://arxiv.org/abs/2312.17172)
- [Wu 等人：NExT-GPT（arXiv:2309.05519）](https://arxiv.org/abs/2309.05519)
- [Tang 等人：CoDi（arXiv:2305.11846）](https://arxiv.org/abs/2305.11846)
