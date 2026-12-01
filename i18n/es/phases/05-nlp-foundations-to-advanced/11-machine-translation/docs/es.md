# 机器翻译(Traducción automática)

> 翻译为NLP研究提供了三十年的资金支持, hoy sigue siendo así.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 10（注意力机制，Attention Mechanism），阶段 5 · 04（GloVe、FastText 与子词，Subword）
**Time:** ~75 分钟

## 问题(El problema)

模型读取一语句的句子,生成另一种语言的句子──长度会变,词序会变,有些源词对应多个目标词,反之亦然──习语不服从一映射──I miss you 在法语中是tu me manques,字面意思是你对我有缺点──任何单词对齐都应付不了──

机器翻译(Machine translation,MT) obliga a la PNL a inventar codificadores解码器、注意力、Transformer, finalmente desarrollarse en todo el LLM 范式── cada paso se basa en la traducción质量可测量, mientras que las diferencias entre los seres humanos siempre son difíciles de eliminar──

En el curso de la investigación, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de la Universidad de San Francisco, el profesor de San Francisco, el profesor de la Universidad de San Francisco, el cual se encuentra en el centro de la Universidad de San Francisco, el cual se encuentra en el centro de la Universidad de San Francisco, y el cual se encuentra en el centro de la ciudad de la ciudad de San Francisco, la ciudad de la ciudad de la ciudad de Catar, la ciudad de Catar, la cual se encuentra en el cual se encuentra en el trabajo, la cual se encuentra en el trabajo en el trabajo de la cual se encuentra en el trabajo en el trabajo en la forma de la cual no se encuentra en la forma de la forma de la forma de la forma de la cual no se haya en forma de la cual no se haya en forma de la forma de la cual se haya en forma de la cual se haya en el proceso de la cual se haya de la cual se haya de la cual se haya de la cual se haya de la.

## 概念(El concepto)

![机器翻译流水线：分词 → 编码 → 带注意力解码 → 反分词](../assets/mt-pipeline.svg)

现代 MT es un ensayo en el texto en línea ([[text paralelo]]) 编码器解码器──编码器按源语言分词读取输入,解码器通过交叉注意力(Cross-attention,第10 课) 编码器输出,个个子词生成目标──解码束搜索避免贪心陷,输出经反分词(Detokenization) 、再原始大小写(Detruecasing),再与参考译文比较评分──

Tres operaciones que determinan la calidad de MT en la realidad:

- **分词器（Tokenizer）。**En el contexto de la formación en lenguaje mixto, la NLLB ha apoyado el uso de lenguaje de la lengua.
- **模型大小（Model size）。**NLLB-200 destilado 600M Cobrable en computadora de ordenador, NLLB-200 3.3B es una producción de elección por escrito, 54.5B es una investigación sobre la limitación.
- **解码（Decoding）。**Contenido de uso de la cadena de 4 a 5 años, en la longitud de castigo evitar la producción de exceso de corto.

```figure
seq2seq-alignment
```

## 动手实现(Construirlo)

### 步骤 1:调用预训练机器翻译模型(Una llamada MT preentrenada)

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

model_id = "facebook/nllb-200-distilled-600M"
tok = AutoTokenizer.from_pretrained(model_id, src_lang="eng_Latn")
model = AutoModelForSeq2SeqLM.from_pretrained(model_id)

src = "The cats are running."
inputs = tok(src, return_tensors="pt")

out = model.generate(
    **inputs,
    forced_bos_token_id=tok.convert_tokens_to_ids("fra_Latn"),
    num_beams=5,
    length_penalty=1.0,
    max_new_tokens=64,
)
print(tok.batch_decode(out, skip_special_tokens=True)[0])
```

```text
Les chats courent.
```

Hay tres cosas importantes:`src_lang`告诉分词器采用哪种书写系统和切分方式, 告诉分词器采用哪种书写系统和切分方式,`forced_bos_token_id`告诉解码器生成哪种语言── ambas son prácticas de NLLB 专有做法; mBART y M2M-100 tienen sus respectivos acuerdos, no pueden intercambiarse──

### 步骤 2:BLEU y chrF

BLEU 衡量输出与参考译文的 n 元词组重叠──采用 1-4 四种长度,取精确率的几何平均,对过短输出施加短句惩罚(Brevity penalty),分数范围为 [0, 100]──它普遍使用,但难解释:30 BLEU 是可用,40 是好,50 是出色,小于1 BLEU 的差异属于噪音──

Para el formato de la riqueza, BLEU es más fácil de calcular en un idioma, es más sensible, normalmente con un informe de BLEU.

```python
import sacrebleu

hypotheses = ["Les chats courent."]
references = [["Les chats courent."]]

bleu = sacrebleu.corpus_bleu(hypotheses, references)
chrf = sacrebleu.corpus_chrf(hypotheses, references)
print(f"BLEU: {bleu.score:.1f}  chrF: {chrf.score:.1f}")
```

始终使用 `sacrebleu` It unified分词, making different papers' fractional comparable Auto-realización de BLEU es la razón por la cual surge el error de referencia

### 三层评估体系,2026 年(La jerarquía de evaluación de tres niveles)

现代 MT 评估使用三类互补指标, en la entrega al menos se adoptan dos clases。

- **启发式（Heuristic）**, como BLEU、chrF── velocidad rápida、 dependiendo de la referencia、 se puede explicar, pero no es sensible a la traducción, para la comparación histórica y el análisis de regreso―
- **学习式（Learned）**, como COMET、BLEURT、BERTScore。 basado en el entrenamiento de juicio artificial, comparación de traducciones con fuentes 、 referencia de traducciones de la semejimilidad de la lengua.
- **LLM 评审（LLM-as-judge）**, sin necesidad de referencia. Por medio de la sugerencia de hacer que el gran modelo de la fluidez, la plenitud, el lenguaje, la cultura y la aptitud de la evaluación. Cuando los estándares de evaluación están bien diseñados, el GPT-4 tiene un 80% de las situaciones de la evaluación con arreglo a los juicios artificiales.

2026 años de uso práctico:`sacrebleu`计算 BLEU y chrF,`unbabel-comet`计算 COMET,再用提示驱动的 LLM 提供最终面向人的信号――信任生产数据上的指标前,先用50-100个工标样本校准每个指标――

无参考指标(COMET-QE、BLEURT-QE、LLM 评审) 让你无需参考译文即可评估翻译,对缺少参考译文的长尾语言对特别重要──

### 步骤 3: producción中会出什么问题(Qué se rompe en la producción)

El 80% de las líneas de agua disponibles en el momento de la traducción, el 20% restante se producirá en el momento de la traducción.

- **幻觉（Hallucination）。**模型编编源文中没有内容,常见于陌生领域词汇──症状是译文流,但声称源文未陈述的事实──缓解方法:
- **目标语言偏离（Off-target generation）。**模型译成错误语言,NLLB 在稀有语言对上尤其容易出现──缓解方法:验证 `forced_bos_token_id`,并始终使用语言识别模型检查解码输出──
- **术语漂移（Terminology drift）。**Sign up在文档 1 中译为s'inscri,文档 2 中却译为creer un compte──UI 和用户可见字符串的一致性比单纯质量更重要──缓解办法:词汇表约束解码或译后编辑词典──
- **正式程度不匹配（Formality mismatch）。**Como el francés tu con vous、日语敬语等级── modelo seleccionar forma más común en el entrenamiento, el contenido que puede ver al cliente suele no ser adecuado──缓解方法: modelo apoyo cuando se le ofrece pre para incorporar palabras de forma oficial, o sólo con un pequeño modelo de forma oficial──
- **短输入导致长度激增（Length explosion）。**极短句常生成过长译文,因为源词元少于约5时,长度惩罚会急剧减弱──缓解方法: establecer la duración máxima de la duración en proporción a la duración de la fuente──

### 步骤 4: área de configuración (Fine-tuning)

预训模型是通才;;法律、医学或游戏对话翻译, en el ámbito de la medición de los resultados en la información de la mediación, la práctica no es especial:

```python
from transformers import Trainer, TrainingArguments
from datasets import Dataset

pairs = [
    {"src": "The defendant pleaded guilty.", "tgt": "L'accusé a plaidé coupable."},
]

ds = Dataset.from_list(pairs)


def preprocess(ex):
    return tok(
        ex["src"],
        text_target=ex["tgt"],
        truncation=True,
        max_length=128,
        padding="max_length",
    )


ds = ds.map(preprocess, remove_columns=["src", "tgt"])

args = TrainingArguments(output_dir="out", per_device_train_batch_size=4, num_train_epochs=3, learning_rate=3e-5)
Trainer(model=model, args=args, train_dataset=ds).train()
```

 Muchas muestras de datos de alta calidad han superado cientos de millones de muestras de páginas web con ruido                                                                                                                                                                                                                                                 

## 实际应用(Use It)

2026 年机器翻译生产技术:

| 用例 | 推荐起点 |
|---------|---------------------------|
| 200 种语言之间任意互译 | `facebook/nllb-200-distilled-600M`（笔记本电脑）或 `nllb-200-3.3B`（生产） |
| 以英语为中心，高质量，50 种语言 | `facebook/mbart-large-50-many-to-many-mmt` |
| 短任务、低成本推理、英法／英德／英西互译 | Helsinki-NLP / Marian 模型 |
| 延迟关键的浏览器端场景 | ONNX 量化 Marian（约 50 MB） |
| 追求最高质量，愿意付费 | GPT-4 / Claude / Gemini 加翻译提示词 |

Hasta 2026, el LLM en varios idiomas ha superado el modelo MT especializado, especialmente en el aprendizaje del contenido y el contenido de la lengua.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-mt-evaluator.md`¿Qué es esto ?

```markdown
---
name: mt-evaluator
description: 评估机器翻译（Machine translation）输出是否可以交付。
version: 1.0.0
phase: 5
lesson: 11
tags: [nlp, translation, evaluation]
---

给定源文本和候选译文，输出：

1. 自动评分估计：预期的 BLEU 与 chrF 范围，说明是否有参考译文。
2. 五项可人工核验的清单：（a）保留内容、没有幻觉；（b）语言正确；（c）语域及正式程度匹配；（d）提供词汇表时术语与其一致；（e）没有截断或长度激增。
3. 一个领域专用检查点。例如法律：命名实体和法条引用；医学：药名和剂量；UI：占位变量 `{name}`。
4. 置信标记：“Ship”（交付）/“Ship with review”（审核后交付）/“Do not ship”（不交付），与步骤 2 发现的问题严重性对应。

未检查输出语言 ID 时拒绝交付译文。没有参考译文时拒绝评估，除非用户明确选择无参考评分（COMET-QE、BLEURT-QE）。指出超过 1000 词元的内容可能需要分块翻译。
```

## 练习(Ejercicios)

1. **简单。**¿ Qué ?`nllb-200-distilled-600M`Se puede ver el significado de la palabra en el texto, pero la palabra se puede mover.
2. **中等。**Uso `fasttext lid.176`O `langdetect`检查翻译输出的语言 ID,集成到MT 调用中,确保返回前发现错误目标语言──
3. **困难。**En el ámbito de la elección propia, 5.000 para la modificación de la lengua`nllb-200-distilled-600M`, en el caso de la producción de la medida de la reducción de la cantidad de residuos, el valor de la reducción de los residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residuos de residu

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BLEU | 翻译分数 | 带短句惩罚的 n 元词组精确率，范围 [0, 100]。 |
| chrF | 字符 F 分数 | 字符级 F 分数，对形态丰富的语言更敏感。 |
| 神经机器翻译（NMT） | 神经 MT | 在平行文本上训练的 Transformer 编码器–解码器，2017 年后的默认方式。 |
| NLLB | No Language Left Behind | Meta 的 200 语言机器翻译模型家族。 |
| 约束解码（Constrained decoding） | 可控输出 | 强制特定词元或 n 元词组出现在或不出现在输出中。 |
| 幻觉（Hallucination） | 编造内容 | 源文不支持的模型输出。 |

## 延伸阅读(Lea más)

- [Costa-jussà 等（2022）：No Language Left Behind，扩展以人为中心的机器翻译（Scaling Human-Centered Machine Translation）](https://arxiv.org/abs/2207.04672)El proyecto de ley de la Ley de Derechos Humanos (NLLB)
- [Post（2018）：呼吁清晰报告 BLEU 分数（A Call for Clarity in Reporting BLEU Scores）](https://aclanthology.org/W18-6319/)¿ Por qué ?`sacrebleu`Es la única forma correcta de informar sobre BLEU.
- [Popović（2015）：chrF，用于自动 MT 评估的字符 n 元组 F 分数（Character n-gram F-score for automatic MT evaluation）](https://aclanthology.org/W15-3049/)El artículo 4 del Tratado de Maastricht establece que las medidas de seguridad deben ser adoptadas.
- [Hugging Face 机器翻译指南](https://huggingface.co/docs/transformers/tasks/translation)El uso de la palabra "página"
