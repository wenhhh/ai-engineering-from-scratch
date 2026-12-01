# Flamingo con para usar poco ejemplos VLM de la puerta control交叉注意力(Flamingo y Gated Cross-Attention para VLM de pocos disparos)

> Flamingo de DeepMind (del 2022) se ha iniciado en dos cosas: demostrar que un modelo individual puede procesar cualquier tipo de interacción entre imágenes, vídeos y secuencias de texto; demostrar que VLM puede aprender en el texto siguiente, dando un ejemplo de tres grupos de imágenes, sin necesidad de ningún paso de escala para poder generar nuevas imágenes.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，门控交叉注意力 + Perceiver 重采样器演示）
**Prerequisites:** 阶段 12 · 03（BLIP-2 Q-Former）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释门控交叉注意力如何通过 tanh(gate) = 0, en el inicio de la formación, retención 结 LLM de la capacidad de texto.
- 理 Perceptor 重采样器: 通过交叉注意力将 N 个图像块转换为固定 K 个潜在查询──
- Describir Flamingo  Cómo por el respeto de la posición de la imagen                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- 复现少样本多模态提示词结构:3 个图像描述示例,随后是查询图像──

## 问题(El problema)

BLIP-2 enviará 32 palabras visuales a la entrada de LLM. Esto se aplica a cada frase de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la

La respuesta de Flamingo es que no cambia totalmente el LLM 输入流―― entre los bloques de LLM existentes se inserta la capa de atención externa. La palabra de texto sigue siendo la misma que en el LLM. Cada bloques de LLM, el texto de texto también pasará por una nueva capa de control sobre las características de la imagen. La entrada inicializada es cero, significa que la etapa de la nueva capa no realiza ninguna operación efectiva, el comportamiento del modelo y la pre-entrenamiento LLM  perfectamente coincide.

Flamingo respondió a la segunda pregunta: ¿cómo manejar la cantidad de imágenes variables en cada frase de la palabra? Usó Perceptor: un pequeño módulo de atención de intersección, que recibe un número de bloques de imágenes, y cada imagen genera un número fijo de potenciales de visión. El total crece con la cantidad de imágenes, pero cada palabra de texto sólo lee una representación de la imagen, por lo que sin importar cuántas imágenes contienen las palabras de la palabra de intersección, las formas que se ven en la atención de intersección son las mismas.

## 概念(El concepto)

### 结的LLM(El LLM congelado)

Desde el final de Chinchilla 70B LLM 起步──全部 70B 权重保持不动,既有文本自注意力和前网络(FFN) normal funcionamiento──

### El receptor 重采样器 (re-sampler del receptor)

Para cada imagen en el texto, ViT 生成 $N$个图像块词元──Perceptor 重采样器具有固定 $K$个可学习潜在向量(Flamingo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   $K=64$)■ Cada proyecto de trabajo contiene dos pasos:

1. 交叉注意力:$K$个潜在向量关注                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $N$个图像块词元(Q de potenciales potenciales, K/V de imágenes)
2.  potenciales volúmenes internos de autoatención + FFN。

Después de 6 bloques de extracción pesada, sin importar cuántos bloques de imágenes haya producido, la salida es total.$K=64$个 1024 维视觉词元──224x224 图像(196 图像块) y 480x480 图像(900 图像块) por lo general han producido 64 重采样词元──

对于视频,重采采器沿时间应用: por cada bloco de imágenes se generan 64 potenciales volúmenes, tiempo de posición codificación 让模型区分 $t=0$Con$t=N$完整视频变成 $T \cdot 64$个视觉词元──

### 门控交叉注意力 (la atención cruzada por puerta)

En el LLM, cada uno de los dos$M$层(Flamingo 使用 $M=4$) para introducir un nuevo bloque de atención:

```
x_after_llm_block = llm_block(x_before)
cross = cross_attn(x_after, resampler_output)
gated = tanh(alpha) * cross + x_after
x_before_next_block = gated
```

- `alpha`Es la primera forma de aprender en la forma de un lenguaje.
- `tanh(0) = 0`, por lo tanto, la contribución inicial del tiempo de control de la división es de 0.
- ¿ Qué pasa ?`alpha`偏离零,交叉注意力贡献平滑增大──
- El texto del LLM se muestra que, aunque la puerta esté completamente abierta, sólo se añadirá información visual.

Este es el primer proyecto de Flamingo: el control de la pantalla se añade a la entrada de texto y el primer paso de Flamingo es el completo Chinchilla 70B.

### Usó para intercalar las entradas de intercambio

En la descripción de las imágenes de la letra A, cada palabra puede ver sólo las imágenes anteriores en la secuencia.`t`Ya está en el libro, sólo mira las imágenes.`i_t`De los que se trata`i_t`Es la posición`t`之前最近的图像), de todas las demás imágenes de los términos 都都会被掩盖──只看最近的前置图像和看所有的前置图像都是有效选择; Flamingo 选择前者──

### 上下文内少样本学习(En el contexto de poco-disco aprendizaje)

Flamingo 提示词如下:

```
<image1> 一张猫的照片。 <image2> 一张狗的照片。 <image3> 一张
```

模型看补全模式后,输出鸟或图像 3 中实际展示的对象) 无需梯度步骤──结 LLM 下文学习能力通过门控交叉注意力可延续, esto es precisamente la conclusión central del trabajo y su importancia.

### 训练数据(Datos de capacitación)

Flamingo utiliza tres grupos de entrenamiento:

1. MultiModal MassiveWeb(M3W):43M 个包含交错图文的网页,重建阅读顺序──
2. Imagen-Texto pares: ALIGN(1.8B para) + LTIP(312M para), total de aproximadamente 2.1B para。
3. Video-Texto parejas ((VTP):27M 个短视频片段。

Obélicos (obélicos) 2023: es el modelo de los flamencos que utilizan el aprendizaje.

### OpenFlamingo y Otter

OpenFlamingo(2023) es un sistema de control de datos de la base de LLM.

Otter(2023) basado en OpenFlamingo, en el conjunto de datos MIMIC-IT, se realiza un pequeño ajuste de instrucciones, indicando que el control de la información también se aplica a las instrucciones seguidas.

### Los descendientes)

- Idefics / Idefics2 / Idefics3: Hugging Face's门控交叉注意力谱系,逐步简化(Idefics2 去掉重采样器,改用带自适应池化的直接图像块词元) ⋅
- Desde Flamingo hasta el Camelion: hasta el año 2024, muchos equipos se dirigen a la primera fusión (Fusion Early, 12.11 课); en el entorno de producción de la red de la demanda, la atención de la división de Flamingo sigue en uso.
- Gemini's交错输入: Concepto heredado de la flexibilidad de Flamingo 交错格式, pero el mecanismo concreto pertenece a la información especializada.

### Comparación con BLIP-2

| | BLIP-2 | Flamingo |
|---|---|---|
| 视觉桥接器 | 输入处使用一次 Q-Former | 每隔 M 层使用门控交叉注意力 |
| 视觉词元 | 每图 32 个 | 每图、每个交叉注意力层 64 个 |
| 冻结 LLM | 是 | 是 |
| 上下文内少样本能力 | 弱 | 强，是论文核心 |
| 交错输入 | 无原生支持 | 支持，是设计目标 |
| 训练数据 | 130M 对 | 约 2.1B 对 + 27M 视频片段 + 43M 交错网页 |
| 参数量 | 训练 188M | 训练约 10B（交叉注意力层） |
| 计算量 | 8 个 A100 上数天 | 数千 TPUv4 上数周 |

预算有限的单图 VQA 选择 BLIP-2──交错输入、少样本或多图像推理选择 Flamingo/Idefics2──

```figure
cross-attention-fusion
```

## 实际应用(Use It)

`code/main.py`演示:

1. Usando 8 个可学习潜在向量处理 36 个模拟图像块词元的感知器重采样器(puro Python 交叉注意力)
2. 门控交叉注意力步骤:`alpha = 0`→ 输出等于输入 (LLM 不变); posteriormente `alpha = 2.0`→ 混入视觉贡献──
3. 交错掩码构建器,为(图像 1)(文本 1)(图像 2)(文本 2)序列生成二维注意力掩码。

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-gated-bridge-diagnostic.md` Dado que el VLM está configurado para usar un dispositivo de pesquisa, la frecuencia de atención de intercambio, el esquema de control, identifica los elementos de los parámetros de flamenco y explica las estrategias de resolución.

## 练习(Ejercicios)

1. 计算 Flamingo-9B 的视觉参数:9B LLM + 1.4B 门控交叉注意力层 + 64M 重采样器──¿Cuál es la proporción de los parámetros de entrenamiento en los parámetros de la formación?

2. Utiliza PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `y = tanh(alpha) * cross + x` A través de la demostración experimental`alpha=0`时,初始化阶段严格满足 `y==x`¿Qué es eso?

3. 阅读OpenFlamingo 第 3.2 节(arXiv:2308.01390), entender cada frase de la sugerencia de la cantidad de imágenes diferentes, cómo manejar una cantidad de imágenes en un lote.

4. ¿Por qué Flamingo tiene que hacer que el texto se preocupe sólo en las imágenes anteriores y no en todas las imágenes anteriores?

5. 上下文内少样本:为一个新弗拉明戈 变体构建提示词,包含4 个图像 → Ejemplos de colores de los principales objetos .

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Perceiver 重采样器（Perceiver resampler） | “固定潜在向量交叉注意力” | 从可变数量输入图像块生成固定 K 个词元的模块 |
| 门控交叉注意力（Gated cross-attention） | “Tanh 门控桥接器” | 残差层 `y = tanh(alpha)*cross + x`，alpha 可学习，初始化为 0 |
| 交错输入（Interleaved input） | “混合序列” | 图像和文本按阅读顺序自由混合的提示词格式 |
| 冻结 LLM（Frozen LLM） | “没有 LLM 梯度” | 文本 LLM 的权重不更新，只训练重采样器 + 交叉注意力层 |
| 少样本（Few-shot） | “上下文内示例” | 在提示词中给出少量（图像、答案）对，模型无需微调就能泛化 |
| OBELICS | “交错网页语料” | 包含 141M 个网页的开放数据集，图像和文本按阅读顺序排列 |
| Chinchilla | “70B 冻结基座” | Flamingo 冻结的文本 LLM，来自 DeepMind 的 Chinchilla 论文 |
| 门控调度（Gate schedule） | “alpha 如何变化” | 训练过程中交叉注意力门打开的速率 |
| 交叉注意力频率（Cross-attn frequency） | “每隔 M 层” | 门控交叉注意力块的插入频率，Flamingo 使用 $M=4$ |
| OpenFlamingo | “开放复现” | MosaicML/LAION 的 3-9B 开放检查点，与 Flamingo 架构相同 |

## 延伸阅读(Lea más)

- [Alayrac 等人：Flamingo（arXiv:2204.14198）](https://arxiv.org/abs/2204.14198):原始论文──
- [Awadalla 等人：OpenFlamingo（arXiv:2308.01390）](https://arxiv.org/abs/2308.01390):: ¡Creo que es un buen trabajo!
- [Laurençon 等人：OBELICS（arXiv:2306.16527）](https://arxiv.org/abs/2306.16527)Por ejemplo, el nombre de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página web de la página de la página web de la página de la página web de la página web de la página web de la página de la página de la página web de la página de la página web de la página de la página de la página de la página de la página de la página de la página web.
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795): 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构
- [Li 等人：Otter（arXiv:2305.03726）](https://arxiv.org/abs/2305.03726)Ha sido una pequeña modificación de Flamingo.
- [Laurençon 等人：Idefics2（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246):Flamingo 方法的现代简化──
