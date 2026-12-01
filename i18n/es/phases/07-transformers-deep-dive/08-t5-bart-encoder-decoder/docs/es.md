# T5、BART:编码器解码器模型(T5, BART  Modelos de codificación y decodificación)

> 编码器负责理解,解码器负责生成;;把它们重新组合,就得到专为输入 → 输出任务设计的模型:翻译、摘要、改写、转录。

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(El problema)

仅解码器 GPT y仅编码器 BERT para diferentes objetivos se han refinado la estructura de 2017―― pero muchas tareas naturales tienen una estructura de entrada y salida:

- 翻译:英语 → 法语。
- 摘要: 5.000 词元文章 → 200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

Para estas tareas, el codificador es el más adecuado. El codificador genera contenido de origen, el codificador genera salida, cada paso pasa por el paso de la intersección.

两篇论文 definió la práctica moderna:

1. **T5**(Raffel 等,2019) ・・・文本到文本迁移 Transformer(Text-to-Text Transfer Transformer) ・・・ va a volver a expresar todas las tareas de la PNL para el texto de entrada, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de salida, de la cualquiera, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual, de la cual es el cual es el cual es el cual es el cual es el cual es el cual es el cual es el cual es el cual es
2. **BART**(Lewis 等,2019)──双向与自归变压器(Bidireccional y Auto-Regressive Transformer)──去噪自编码器:以多种方式破坏输入(打乱、遮蔽、删除、旋转),让解码器重建原文──

En 2026 años, los codificadores se utilizarán en casos de importancia estructural:

- Susurro (语音)
- Google's traducción de la tecnología
- 某些具有明确上下文和编辑结构的代码补充/修复模型──
- Utilizado para la estructuración de las tareas de la Flan-T5 y sus variantes.

Sólo el descifrador obtuvo la luz de polluoro, pero el descifrador nunca desapareció.

## 概念(El concepto)

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### 前向循环 (El bucle hacia adelante)

```
源词元 ─▶ 编码器 ─▶ (N_src, d_model)  ──┐
                                                 │
目标词元 ─▶ 解码器模块                            │
                 ├─▶ 带掩码自注意力              │
                 ├─▶ 交叉注意力 ◀───────────────┘
                 └─▶ FFN
                ↓
              下一词元逻辑值
```

La clave es que el codificador sólo se ejecuta una vez por cada entrada. El codificador se vuelve a funcionar, pero cada paso de la transición es el mismo.

### T5 预训练:片段破坏(T5 preentrenamiento  corrupción de duración)

随机选择输入片段, duración media 3 个词元、总量 15%──每段替换为唯一哨兵:`<extra_id_0>`¿Qué es esto?`<extra_id_1>`... sólo emitir fragmentos de la destrucción y sus enviados:

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

Este tipo de entrenamiento es más fácil que predecir toda la serie. En la descomposición de los trabajos de T5, es competitivo con el modelo de lenguaje MLM (BERT) y el modelo de lenguaje anterior (Prefijo-LM, UniLM).

### BART 预训练:多噪声去噪音(BART preentrenamiento  denociación de múltiples ruidos)

BART 尝试五种加噪函数:

1. 词元遮蔽──
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) ⋅
4. 句子置换── y luego se vuelve más fuerte.
5. 文档旋转── y también

文本填充与句子置换组合得到最好的下游结果──解码器始终重建原文──BART 输出完整序列,而不是仅仅被破坏片段,因此预训计算量高于T5──

### 推理(Inferencia)

La generación de auto-regreso, similar a la GPT, se utiliza en búsqueda de grupos de la misma manera que en búsqueda de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos

### 2026 年如何选择变体(Cuándo elegir cada variante en 2026)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

Desde aproximadamente el año 2022, el mercodeador se ha hecho cargo de las tareas de los codificadores originales, ya que: a) la instrucción de la pequeña modificación del mercodeador puede generalizarse a través de la palabra de la palabra; b) una estructura de dos tipos es más fácil de extender; c) RLHF 假设使用解码器──输入模态不同语音、图像) o束搜索质量重要时,编码器解码器仍占据位置──

```figure
encoder-decoder
```

## 动手实现(Construirlo)

参见 `code/main.py` Hemos logrado T5 片段破坏为玩具语料──这是本课最实用单一组件,因为后来的编码器解码器预训配方中都能见到它──

### 第 1 步:片段破坏(Pase 1: corrupción en el rango)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目标格式遵循 T5 约定:`<sent0> span0 <sent1> span1 ...` Introdución de los elementos destruidos entre los elementos inalterados, en el punto de inserción de los elementos en el punto de inserción.

### Paso 2: verificar viaje de ida y vuelta)

Según los datos de entrada y objetivo de reconstrucción original. Si se destruye de forma inversa, el proceso de desarrollo se define claramente.

### Paso 3: BART + ruido

五个函数:`token_mask`¿Qué es esto?`token_delete`¿Qué es esto?`text_infill`¿Qué es esto?`sentence_permute`¿Qué es esto?`document_rotate`◊ 组合 de los dos y mostrar resultados

## 实际应用(Use It)

HuggingFace 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

La técnica de T5 es escribir el nombre de la tarea en el texto de entrada. El mismo modelo puede procesar docenas de tareas, ya que cada tarea es de entrada de texto, de salida de texto.

## 交付成果(Envío)

参见 `outputs/skill-seq2seq-picker.md` Esta habilidad se basa en la estructura de entrada  salida  retraso y objetivo de calidad, para la nueva tarea seleccionar el codificador  descifrador o simplemente el descifrador 

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, para 30 词元句子应用片段破坏,验证将非哨兵源词元与解码后的目标片段拼接能重现原文──
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `text_infill`噪声: se sustituirá por un solo `<mask>`词元,解码器 debe deducir el contenido y la longitud de un episodio correcto.
3. **困难。**En la lengua inglesa 猪拉丁语语料(200 对)`flan-t5-small` 50 para la evaluación de la lengua en el mundo`Llama-3.2-1B`Comparado

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器—解码器（Encoder-decoder） | “序列到序列 Transformer” | 两套堆叠：输入用双向编码器，输出用带交叉注意力的因果解码器。 |
| 交叉注意力（Cross-attention） | “源与目标交流的位置” | 解码器 Q × 编码器 K/V，是编码器信息进入解码器的唯一位置。 |
| 片段破坏（Span corruption） | “T5 的预训练技巧” | 用哨兵词元替换随机片段，由解码器输出这些片段。 |
| 去噪目标（Denoising objective） | “BART 的游戏” | 对输入应用噪声函数，训练解码器重建干净序列。 |
| 哨兵词元（Sentinel token） | “`<extra_id_N>` 占位符” | 在源中标记被破坏片段，并在目标中再次标记它们的特殊词元。 |
| Flan | “指令微调的 T5” | 在 >1,800 个任务上微调 T5，使编码器—解码器在指令遵循方面具有竞争力。 |
| 束搜索（Beam search） | “解码策略” | 每步保留最优 k 个部分序列，是翻译/摘要的标准方法。 |
| 教师强制（Teacher forcing） | “训练时输入” | 训练时向解码器输入真实的前一输出词元，而非采样词元。 |

## 延伸阅读(Lea más)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683)¿Qué es esto?
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)¿Qué es eso?
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416):Flan-T5──
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Susurro,2026 años típico codificador解码器──
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py)Para su realización:
