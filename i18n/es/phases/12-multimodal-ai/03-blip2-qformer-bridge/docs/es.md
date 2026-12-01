# Desde CLIP hasta BLIP-2: Como modelo de puente de puente de Q-Former (de CLIP a BLIP-2  Q-Former como puente de modalidad)

> CLIP 能对齐图像和文本,但无法生成描述,回答问题或对话.BLIP-2(Salesforce,2023) resolvió este problema con un pequeño módulo de puente de entrenamiento:32 个学习可查询向量通过交叉注意力(Cross-attention) centrarse en las características de ViT, volver a conectarse directamente a结结 LLM 输入流―188M 参数的桥接器将ViT-g/14 连结 LLM 连结 Flan-T5-XXL 等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

**Type:** Build
**Languages:** Python, TypeScript（标准库，交叉注意力 + 可学习查询演示）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

-  Explique por qué el programación visual y el programación LLM 
-  Realizar un bloque de atención de intercambio, hacer que una cantidad fija de consultas de aprendizaje se concentre en las características de la imagen externa
- 理 BLIP-2 的两阶段预训练:先学习表示(ITC + ITM + ITG),再学习生成(结解码器下的 LM 损失) ⋅
- Comparar el Q-Former con el MLP  proyector más simple de uso de LLaVA, en qué caso cada uno de ellos tiene un beneficio.

## 问题(El problema)

Usted tiene una conexión ViT, cada imagen genera 256  1408 维图像块词元; también hay una conexión de 7B LLM, requiere 4096 维词元嵌入.

El problema del BLIP-2 es: ¿podría comprimir 256 palabras para representar imágenes en menos palabras (por ejemplo 32), mientras se conserva suficiente información, para que el LLM genere una descripción, responda a la pregunta y haga razonamientos sobre las imágenes? ¿podría entrenar un puente en una red de base inmutable, para que el costo de entrenamiento se limite a los parámetros del puente?

答案是 Q-Former──32 个可学习查询向量对 ViT 图像块词元进行交叉注意,生成为 LLM使用的 32 词元视觉摘要──总数 188M 参数,就在接触 LLM 之前就用对比、匹配和生成目标训练──

## 概念(El concepto)

### 可学习查询(cuestiones de aprendizaje)

La técnica central de Q-Former es: no dejar que el texto de LLM se concentre directamente en los bloques de imágenes, sino introducir un nuevo grupo de 32 preguntas que se pueden aprender.`Q`,让*它们*关注图像块──查询是模型参数,在训练中学习; cada uno de los cuadros utiliza las mismas 32 consultas──

Después de la atención de intercambio, cada consulta tiene un resumen de compresión de la imagen, por ejemplo, describir los objetos principales, describir el contexto, el número de objetos estadísticos, etc. La consulta no se basa realmente en el lenguaje de la etiqueta, sino en aprender cualquier código que pueda reducir la pérdida de juego.

### 架构(Arquitectura)

Q-Former es un pequeño cambio de rotación de dos vías (12 niveles, aproximadamente 100M 参数):

1. 查询路径:32 个查询量先经过彼此自注意,再对结 ViT 的图像块词元进行交叉注意,最后经过前网络(FFN)。
2. 文本路径:类 BERT 文本编码器与查询路径共享自注意和FFN 权重──文本路径禁用交叉注意──

訓練時兩条路都運行──查詢和文本通過共享自注意交互, por lo tanto, para las tareas de la necesidad de texto, ITM、ITG), la consulta puede ser en condiciones de texto──推理時向VLM 交接, sólo ejecutar la ruta de consulta, generar 32 视觉词元──

### 两阶段训练 (Two-stage training)

BLIP-2 分两个阶段预训练:

阶段 1:表示学习(不使用LLM)
- 图文对比(Image-text contrastive,ITC): en池化查询词元与文本 CLS 词元之间应用 CLIP 式对比──
- 图文匹配(Image-text matching,ITM):
- 图像的文本生成 (图像基文生成,ITG): en condiciones de consulta, en el texto se utiliza el modelo de salida de la lengua de la causa, obligando a que el código de consulta pueda ser utilizado para generar el contenido del texto.

Sólo entrenar Q-Former。 ViT 结, no involucrar LLM。

阶段 2:生成学习──接入结 LLM(OPT-2.7B 或 Flan-T5-XL等)  A través de la pequeña línea de nivel 32 个查询输出投影到LLM的嵌入维度, colocar en el texto提示词之前── 在拼接的提示词 + 图像 + 描述序列上使用语言模型(LM) 损失,只训练线性投影和Q-Former──

阶段 2 后,Q-Former + 投影构成完整视觉适配器──推理路径为:图像 → ViT → Q-Former → 线性投影 → 前置于文本 → 结 LLM 输出结果──

### 参数经济性 (economía de parámetros)

BLIP-2  Configuración para ViT-g/14(1.1B,结) + OPT-6.7B(6.7B,结) + Q-Former(188M, entrenamiento) = 总计 8B,仅训练 188M。Q-Former 仅占整系统参数约2.4%── 训练成本反映这一点:少量A100 训练几天,而端到端训练需要几周──

En cuanto a calidad, BLIP-2 en el VQA alcanza o supera a Flamingo-80B, al mismo tiempo, pequeño 50 veces.

### InstructBLIP 与感知指令的 Q-Former(InstructBLIP y el Q-Former consciente de las instrucciones)

InstructBLIP(2023) para Q-Former  aumentó la extra entrada: instrucción texto en sí mismo。交叉注意力时,查询现在能访问图像块和指令──查询可以针对不同命令专门处理(数汽车描述情绪), en lugar de aprender un solo resumen fijo── en la tarea de dejarse obtuvo un nivel de base mejorado──

### MiniGPT-4 y el enfoque solo de proyector)

MiniGPT-4 guarda Q-Former, pero sólo entraña y proyecta lineal. El costo es bajo, el precio es de calidad.

### ¿Por qué LLaVA 选择更简单的方案(Por qué LLaVA fue más simple)

LLaVA(2023,第 12.05 课) con el uso de la común de dos niveles múltiples sensores de máquina(MLP) sustituye a Q-Former, va a proyectar cada ViT 图像块词元 hasta LLM 空间。24x24 网格 cada imagen producir 576 个词元, todo enviado a LLM。 comprimir peor, pero deja que LLM 能关注原始图像块。 esto en ese momento existe disputa; hasta el final de 2023 año, la opinión ya domina, ya que los datos de instrucciones visuales(LVA-Instruct-150k) demuestra que MLP 能被训练保持足够的信号权──

Hasta 2026, este campo se divide en dos caminos: el presupuesto de palabras (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget important) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word budget) (en inglés: word word word word word word budget) (en inglés: word word word word word word word word word word word word) (en inglés: word word word word word word word word word word) (en inglés: word word word word word word word word word word) (en inglés: word word word word word word word word word word) (en inglés: word word word word word word word word word) (en inglés: word word word word word word word word word) (en) (en inglés: word word word word word word word word word word word) (en) (en) (en inglés: word word word word word word word) (en) (en) (en inglés: word word word) (en) (en inglés: word) (en inglés: word) (en inglés: word) (en inglés: word) (en inglés: word) (en) (en) (en inglés: word) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)

### 门控交叉注意力:先驱 Flamingo (la atención cruzada de la puerta: Flamingo, el antepasado)

Flamingo (第 12.04 课) Antes de BLIP-2, se utilizó la misma idea de la atención de la intersección, pero se aplicó a cada capa de la LLM, y no a un solo dispositivo de puente. BLIP-2 indica que sólo se puede comprimir a la entrada y sigue siendo válido.

### Los descendientes del 2026)

- Previo:BLIP-2、InstructBLIP、MiniGPT-4, así como la mayoría de los comentarios en el programa de televisión.
- El receptor (C.A.R.S.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.E.R.R.E.R.R.E.R.E.R.R.E.R.R.R.R.E.R.R.R.E.R.R.R.R.R.R.E.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R.R
- MLP 投影器(MLP proyector):LLaVA、LLaVA-NeXT、LLaVA-OneVision、Cambrian-1。
- Nota: "PaliGemma" es un nombre que se puede llamar "PaliGemma".

Cuatro esquemas son válidos. El problema de la determinación es si tu límite proviene del presupuesto de palabras, o de la calidad de palabras.

```figure
modality-projection
```

## 实际应用(Use It)

`code/main.py`Usándole la base de datos Q-Former 式交叉注意力:

1. 模拟 256 个图像块词元(128 维)
2. 实例化 32 个可学习查询 (en inglés) 128 维)
3. 执行缩放点积交叉注意力(Q de la consulta, K/V de la imagen)
4. 通过线性层投影到 LLM 维度 ((512) ⋅
5. 输出 32 个可直接交给LLM 的视觉词元──

Todos los cálculos matemáticos utilizan Python puro (en geometría) aunque es un ejemplo de juguete, pero la forma es correcta. El programa imprime la matriz de peso de la atención, para que vea cada consulta de qué imágenes extraen información.

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-modality-bridge-picker.md` Proporcionar un objetivo VLM 配置(Visual Codecorder WordswordNumber、LLM 上下文预算、部署约束、质量目标), que dará recomendaciones entre los equipos de pesquisa Q-Former、MLP y Perceiver, junto con un breve argumento y una estimación de los parámetros de cada tipo de dispositivo de puente。

## 练习(Ejercicios)

1. Utiliza PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

2. BLIP-2 阶段 1 中,Q-Former 同时运行 ITC、ITM、ITG 三种损失──Use falso código para escribir sus propias firmas de funciones de dirección previa―¿Qué tipo de requerimiento de código de texto es activado?

3. Comparación de la cantidad de datos: Q-Former: 12 niveles, ocultos dimensiones 768) con dos niveles MLP  proyectores 1408 → 4096, dos niveles) LLM  ¿Qué tamaño alcanza 188M costos de Q-Former  ¿A través de la capacitación eficiencia de recuperación?

4. 阅读 BLIP-2 论文(arXiv:2301.12597) 节 3,2,了解Q-Former 如何初始化──解释为什么从BERT-base初始化(而非随机初始化)能加快收──

5. ¿Cuánto puede poner en la ventana de la LLM de 128k palabras en cada uno de los 10 minutos de video, calculado por Q-Former (en inglés) y MLP (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés (en inglés) (en inglés) (en inglés) (en inglés) (en inglés (en inglés) (en inglés) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Q-Former | “查询变换器（Querying transformer）” | 带 32 个可学习查询向量的小型变换器，通过交叉注意力关注冻结 ViT 特征 |
| 可学习查询（Learnable queries） | “视觉软提示词” | 固定的一组参数，作为交叉注意力的查询端；按模型学习，由所有输入共享 |
| 交叉注意力（Cross-attention） | “Q 来自这里，K/V 来自那里” | 查询、键和值来自不同来源的注意力；查询借此从 ViT 图像块中提取信息 |
| ITC | “图文对比（Image-text contrastive）” | 应用于 Q-Former 池化查询与文本 CLS 之间的 CLIP 式损失 |
| ITM | “图文匹配（Image-text matching）” | 对经难负样本挖掘的样本对进行二分类，迫使查询辨别细粒度不匹配 |
| ITG | “基于图像的文本生成（Image-grounded text generation）” | 以查询为条件生成文本的因果 LM 损失，迫使查询编码可解码为文本的内容 |
| 两阶段预训练（Two-stage pretraining） | “先表示，后生成” | 阶段 1 单独训练 Q-Former（ITC/ITM/ITG）；阶段 2 接入冻结 LLM，只训练投影 + Q-Former |
| 冻结骨干网络（Frozen backbone） | “不微调” | 视觉编码器和 LLM 权重固定，只训练桥接器 |
| 投影头（Projection head） | “线性映射到 LLM 维度” | 将 Q-Former 输出映射到 LLM 嵌入维度的最终线性层 |
| Perceiver 重采样器（Perceiver resampler） | “Flamingo 的版本” | 类似的可学习查询交叉注意力；Flamingo 对每张图像运行一次以生成固定潜在表示，然后在每个 LLM 层通过门控交叉注意力读取它们 |

## 延伸阅读(Lea más)

- [Li 等人：BLIP-2（arXiv:2301.12597）](https://arxiv.org/abs/2301.12597)El tema principal es:
- [Li 等人：BLIP（arXiv:2201.12086）](https://arxiv.org/abs/2201.12086)El objetivo de la investigación es mejorar la calidad de la información y la calidad de la información.
- [Li 等人：ALBEF（arXiv:2107.07651）](https://arxiv.org/abs/2107.07651)El primer paso de la formación es el de la formación.
- [Dai 等人：InstructBLIP（arXiv:2305.06500）](https://arxiv.org/abs/2305.06500):感知指令的 Q-Former。
- [Zhu 等人：MiniGPT-4（arXiv:2304.10592）](https://arxiv.org/abs/2304.10592): sólo entrenar el método de proyector
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795)En el caso de las empresas de la industria de la información, el uso de la información en la información es un factor importante.
