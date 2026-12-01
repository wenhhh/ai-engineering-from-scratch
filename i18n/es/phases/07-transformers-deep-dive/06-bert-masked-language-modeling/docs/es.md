# BERT:掩码语言建模(BERT  Modelado de lenguaje enmascarado)

> GPT 预测 下一个词,BERT 预测缺失的词──一句话的差异,支了后五年各种嵌入相关应用──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题(El problema)

2018 años, cada natural language processing (NLP) tareas, incluyendo el análisis de emociones, el nombre de un objeto identificado, el reconocimiento de nombre de una entidad, el NER) ̇, la respuesta y la respuesta, incluidos, todos con su propio marcado de datos desde el modelo de entrenamiento de cero.

BERT(Devlin etc., 2018) propone: si una Transformer 编码器, en Internet todos los términos de entrenamiento, forzarlo a utilizar los dos lados de la siguiente predicción de la falta de palabras, ¿qué pasará?

El resultado es que, en 18 meses, BERT y sus variantes (Robert 、 Albert 、 ELECTRA) dominan todos los rankings de NLP.

En 2026 año, sólo el modelo de codificador todavía está adecuado a la clasificación, la búsqueda y la extracción estructurada: cada palabra de su funcionamiento es 510 veces más rápido que el codificador rápido, su inserción se basa en la tecnología moderna de búsqueda.

## 概念(El concepto)

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号(La señal de entrenamiento)

¿Qué es eso ?`the quick brown fox jumps over the lazy dog`¿Qué es eso?

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

训练模型预测被遮蔽位置的原词元──编码器 es bivétero, por lo tanto,预测位置 1 的 `[MASK]`时能使用位置 2 及后后的 `brown fox jumps` Ésta es la GPT haciendo no hasta 

### Las reglas de la máscara BERT)

En el 15% de los términos utilizados en la evaluación:

- 80% 替换为 `[MASK]`¿Qué es eso?
- 10% se sustituye por palabras como sea.
- El 10% se mantiene en el mismo estado.

¿Por qué no siempre lo hace?`[MASK]`?Porque no aparece nunca ?`[MASK]`Si el entrenamiento hace que el modelo se espera que todo esté oculto`[MASK]`El 10% se sustituye al 10% de mantener el modelo original, lo que hace que el modelo no dependa de este método.

### 下一句预测 y sus causas de su eliminación

El primer programa de la serie de programas de programación de la serie de televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de Estados Unidos de la televisión de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados Unidos de Estados

### 2026 年的变化:ModernBERT(Qué cambió en 2026: ModernBERT)

2024 años ModernBERT 论文用 2026 años de componentes básicos reconstruir:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

Diferente a la tecnología de 2018, originalmente soporta Flash Attention.

### 2026 年仍适合编码器的用途(Use cases que todavía escogen un codificador en 2026)

| 任务 | 编码器优于解码器的原因 |
|------|---------------------------|
| 检索/语义搜索嵌入 | 双向上下文带来更高的每词元嵌入质量 |
| 分类（情感、意图、有害内容） | 一次前向传播，没有生成开销 |
| NER / 词元标注 | 逐位置输出，原生双向 |
| 零样本蕴含（自然语言推断，Natural Language Inference，NLI） | 编码器顶部的分类头 |
| 检索增强生成（Retrieval-Augmented Generation，RAG）的重排序器 | 交叉编码器打分，比大语言模型重排序器快 10 倍 |

```figure
transformer-residual
```

## 动手实现(Construirlo)

### 第 1 步:掩码逻辑(Pase 1: Enmascarar la lógica)

参见 `code/main.py`△ Función `create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID与标签(sólo se encuentran en posición de ocultamiento con un etiquetado, el resto es -100, esto es el índice de ignorancia de PyTorch aproximadamente) ]]

```python
def create_mlm_batch(tokens, vocab_size, mask_prob=0.15, rng=None):
    input_ids = list(tokens)
    labels = [-100] * len(tokens)
    for i, t in enumerate(tokens):
        if rng.random() < mask_prob:
            labels[i] = t
            r = rng.random()
            if r < 0.8:
                input_ids[i] = MASK_ID
            elif r < 0.9:
                input_ids[i] = rng.randrange(vocab_size)
            # else: keep original
    return input_ids, labels
```

### Paso 2: ejecutar predicción de MLM en un corpus pequeño)

En el contexto de 20 palabras, 200 frases, se ha entrenado en dos niveles de codificación y lenguaje de encubierto.

### Paso 3: comparación de tipos de máscaras)

展示三路规则 cómo hacer que el modelo esté en falta `[MASK]`时仍可用──分别对未遮蔽句子和被遮蔽句子预测── ambos deben generar una distribución de palabras razonable, ya que los modelos de entrenamiento han visto estos dos tipos de modelos──

### Paso 4: cabeza de ajuste fino)

En el juego emoción de datos, se sustituirá el MLM por la clasificación de los títulos.

## 实际应用(Use It)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`En el centro`all-MiniLM-L6-v2`Es el mismo que el BERT, pero la pérdida ha cambiado.

**交叉编码器重排序器也是微调后的 BERT。**Ellos están en el`[CLS] query [SEP] doc [SEP]` hacer un par de clases

**2026 年何时不选 BERT。**任何生成任务──编码器没有合理的自归词元生成方式──另外, en falta de 1B 参数──而小型解码器能以更高灵活性达到同等质量的场景,也不应选择它(Phi-3-Mini、Qwen2-1.5B)──

## 交付成果(Envío)

参见 `outputs/skill-bert-finetuner.md` Esta habilidad se utiliza para la nueva clasificación o extracción de tareas de definición de BERT 微调方案, incluida la selección de la base, la clasificación de datos, la evaluación y las condiciones de detención.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, imprimir 10.000 palabras de distribución en el cuadro de la información.`[MASK]`¿Qué es eso?
2. **中等。**实现全词遮蔽(Todo el uso de palabras en máscara): un término se divide en palabras, todas las palabras se encuentran en un mismo término o se encuentran en un mismo término.
3. **困难。**Usando 10.000 个句子 training en el conjunto público de datos, para realizar las tareas de emoción de la SST-2`[CLS]`词元── Comparado con el mismo parámetro de base de código, ¿quién mejor?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 掩码语言建模（MLM） | “遮蔽后预测语言” | 训练信号：随机把 15% 的词元替换为 `[MASK]`，预测原词元。 |
| 双向（Bidirectional） | “两边都看” | 编码器注意力没有因果掩码，每个位置都能看到其他所有位置。 |
| `[CLS]` | “池化词元” | 加在每个序列前的特殊词元，其最终嵌入用作句子级表示。 |
| `[SEP]` | “片段分隔符” | 分隔成对序列，例如查询/文档、句子 A/B。 |
| 下一句预测（NSP） | “预测下一句” | BERT 的第二项预训练任务；RoBERTa 表明它无用，2019 年后被移除。 |
| 微调（Fine-tuning） | “适配任务” | 编码器大部分保持冻结，在顶部训练小型输出头完成下游任务。 |
| 交叉编码器（Cross-encoder） | “重排序器” | 同时接收查询与文档，输出相关性分数的 BERT。 |
| ModernBERT | “2024 年更新版” | 用 RoPE、RMSNorm、GeGLU、交替局部/全局注意力和 8K 上下文重建的编码器。 |

## 延伸阅读(Lea más)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805):原始论文──
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)¿Cómo entrenar correctamente BERT,并去掉 NSP──
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555): igual calcularse, sustituirse los términos de MLM.
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663)El trabajo de la empresa de la industria de la información
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py): típico codificador en referencia a la realización.
