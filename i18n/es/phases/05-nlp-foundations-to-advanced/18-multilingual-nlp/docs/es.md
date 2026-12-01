# 多语言自然语言处理 (NLP multilingüe)

> Un modelo, 100 lenguas, la mayoría de las cuales no tienen tareas de entrenamiento datos.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(El problema)

Inglés tiene miles de millones de muestras de marcas, Urdu sólo miles, Maitili casi no. Cualquier sistema práctico de NLP orientado a usuarios globales, debe funcionar en el lenguaje de larga duración de los datos de entrenamiento especializado de tareas faltantes.

El modelo multilingüe se ha desarrollado en varios idiomas y se ha entrenado a la vez para resolver este problema. Compartir significa que el modelo se va a transferir la capacidad de alto recurso de lenguaje aprendido a lenguaje de bajo recurso.

Este curso explica el peso de los modelos clásicos, así como una decisión fácilmente errónea del equipo multilingüe: seleccionar la lengua de origen de la migración.

## 概念(El concepto)

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**Muchos modelos de lenguaje se utilizan en todos los textos de lenguaje objetivo en los que se entrenan SentencePiece o WordPiece 分词器──词表是共享的:相同子词单元表示相同语素──英语和意大利语中的相同词单元在相关语言中表示相同语素──英语和意大利语中的相同词单元在相关语言中表示相同语素──英语和意大利语中的相同词单元在相关语言中表示相同语素──英语和意大利语中的相同词表是共享的.`anti-`Te voy a dar el mismo mensaje.

**共享表示（Shared Representation）。**En muchos idiomas, los transformadores se entrenan en el trabajo de construcción de lenguaje escondido. Los transformadores aprenden que las oraciones de los idiomas diferentes deben tener un estado oculto similar.

**零样本迁移（Zero-Shot Transfer）。**En un idioma (normalmente en inglés) el modelo de etiquetado se ejecuta en cualquier otro idioma que el modelo apoye, no necesita etiquetas de idioma objetivo.

**少样本微调（Few-Shot Fine-Tuning）。**加入 100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%──这是多语言NLP中性价格最高的单项手段──

## 模型(Los modelos)

| 模型 | 年份 | 覆盖范围 | 说明 |
|-------|------|----------|-------|
| mBERT | 2018 | 104 种语言 | 在 Wikipedia 上训练。第一个实用多语言语言模型，对低资源语言较弱。 |
| XLM-R | 2019 | 100 种语言 | 在比 Wikipedia 大得多的 CommonCrawl 上训练，确立了跨语言基线。Base 为 270M，Large 为 550M。 |
| XLM-V | 2023 | 100 种语言 | 词表从 250k 扩展为 1M 词元的 XLM-R，对低资源语言更好。 |
| mT5 | 2020 | 101 种语言 | 用于多语言生成的 T5 架构。 |
| NLLB-200 | 2022 | 200 种语言 | Meta 的翻译模型，包含 55 种低资源语言。 |
| BLOOM | 2022 | 46 种自然语言 + 13 种编程语言 | 多语言训练的开放 176B LLM。 |
| Aya-23 | 2024 | 23 种语言 | Cohere 的多语言 LLM，擅长阿拉伯语、印地语和斯瓦希里语。 |

按用例选择──分类任务采用XLM-R-base 作为合理默认值即可──生成任务根据翻译或开放生成的需求选择 mT5或NLLB──LLM 风格任务可搭配 Aya-23或Claude,并明确使用多语言提示──

## 源语言选择(La decisión sobre el idioma fuente,2026年研究)

La mayoría de los equipos de la comunidad internacional de la región han aceptado el uso de inglés como lenguaje de origen.

语言相似性比原始语料库规模更能预测迁移质量──对于斯拉夫语族目标语言,德语或俄语通常优于英语;对于印度语支目标语言,印地语通常优于英语──**qWALS**Para el año 2026, se evaluará la cantidad de datos que se han obtenido en el conjunto de las lenguas del mundo.**LANGRANK**(Lin 等, ACL 2019) es un método independiente y más temprano, combinado a la similitud lingüística, la escala de la base de palabras y la relación de género, para organizar a las lenguas candidatas.

 Reglas prácticas: si el idioma objetivo existe un tipo cercano de alta fuente de lenguaje, primero intenta modificar el idioma, luego vuelve a compararlo con el inglés.

```figure
n5-crosslingual-bridge
```

## 动手实现(Construirlo)

### 步骤 1:零样本跨语言分类(Clasificación interlingüística de tiro cero)

```python
from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

tok = AutoTokenizer.from_pretrained("joeddav/xlm-roberta-large-xnli")
model = AutoModelForSequenceClassification.from_pretrained("joeddav/xlm-roberta-large-xnli")


def classify(text, candidate_labels, hypothesis_template="This text is about {}."):
    scores = {}
    for label in candidate_labels:
        hypothesis = hypothesis_template.format(label)
        inputs = tok(text, hypothesis, return_tensors="pt", truncation=True)
        with torch.no_grad():
            logits = model(**inputs).logits[0]
        entail_score = torch.softmax(logits, dim=-1)[2].item()
        scores[label] = entail_score
    return dict(sorted(scores.items(), key=lambda x: -x[1]))


print(classify("I love this product!", ["positive", "negative", "neutral"]))
print(classify("मुझे यह उत्पाद पसंद है!", ["positive", "negative", "neutral"]))
print(classify("J'adore ce produit !", ["positive", "negative", "neutral"]))
```

Un modelo, tres idiomas, la misma API, pasando por el entrenamiento de datos NLI XLM-R, pasando por técnicas que pueden muy bien migrar a las tareas de clase.

### 步骤 2:多语言嵌入空间 (espace de incorporación multilingüe)

```python
from sentence_transformers import SentenceTransformer
import numpy as np

model = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")

pairs = [
    ("The cat is sleeping.", "Le chat dort."),
    ("The cat is sleeping.", "El gato está durmiendo."),
    ("The cat is sleeping.", "Die Katze schläft."),
    ("The cat is sleeping.", "The dog is barking."),
]

for eng, other in pairs:
    emb_eng = model.encode([eng], normalize_embeddings=True)[0]
    emb_other = model.encode([other], normalize_embeddings=True)[0]
    sim = float(np.dot(emb_eng, emb_other))
    print(f"  {eng!r} <-> {other!r}: cos={sim:.3f}")
```

互译文本在嵌入空间中距离接近,不同意义的英语句子距离更远―― esto es la razón por la cual el análisis 聚类和相似性计算 pueden funcionar.

### 步骤 3:少样本微调策略(Estrategia de ajuste fino de pocos disparos)

```python
from transformers import TrainingArguments, Trainer
from datasets import Dataset


def few_shot_finetune(base_model, base_tokenizer, examples):
    ds = Dataset.from_list(examples)

    def tokenize_fn(ex):
        out = base_tokenizer(ex["text"], truncation=True, max_length=128)
        out["labels"] = ex["label"]
        return out

    ds = ds.map(tokenize_fn)
    args = TrainingArguments(
        output_dir="out",
        per_device_train_batch_size=8,
        num_train_epochs=5,
        learning_rate=2e-5,
        save_strategy="no",
    )
    trainer = Trainer(model=base_model, args=args, train_dataset=ds)
    trainer.train()
    return base_model
```

对于100500 个目标语言样本,`num_train_epochs=5`Y `learning_rate=2e-5`Es un valor predeterminado estable. La tasa de aprendizaje más alta conducirá a la desintegración de varios idiomas, y en última instancia, sólo se puede tratar el modelo del inglés.

## 真正有效的评估(Evaluación que realmente funciona)

- **在留出集上逐语言评估准确率。**No sólo mires el valor total, el valor total es el que oculta el final.
- **与单语言基线比较。** Para un lenguaje lleno de datos, el modelo monolingüe de entrenamiento de cero es a veces superior al modelo multilingüe.
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量中差异──

## 实际应用(Use It)

Tecnología de 2026:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

Si se tiene en cuenta el resultado, siempre se debe a un presupuesto reducido y limitado.

### 分词税:低资源语言问题(El Impuesto a la Tokenización)

El modelo de múltiples idiomas permite que todos los idiomas comparten un separador de palabras. El material de entrenamiento de este programa se basa en inglés, francés, español, chino y alemán.

- **词元膨胀税（Fertility Tax）。**低资源语言每词会被切除远多于英语的词语──一句印地语可能需要等义英语句 35倍的词语,消耗相应倍数的上下文窗口、训练效率和延迟──
- **变体恢复税（Variant Recovery Tax）。**Cada error de letra, cambio de sonido, variación de un código único, o cambio de escritura en tamaño, se convierte en una secuencia de inicio en frío sin relación en el espacio de inserción.
- **容量挤占税（Capacity Spillover Tax）。**Los dos tipos de costos consumen en la posición, profundidad y dimensión de inserción de la base. El mismo modelo deja la capacidad de la hipótesis real, sistemáticamente menor que la capacidad obtenida por el lenguaje de alto recurso.

 Los síntomas reales son: el modelo se entrena normalmente en el idioma indio, la curva de pérdida parece correcta, la evaluación de la confusión también es razonable, pero la producción y producción existen pequeños errores.**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法: seleccionar plenamente覆盖目标语言的分词器,XLM-V's 1M 词元词表就是直接修复; entrenamiento前在留下的目标文本上验证词元膨胀率;对真正长尾的书写系统,使用字节级回退(Byte-Level Fallback),例如 SentencePiece's `byte_fallback=True`O GPT-2 风格字节级 BPE, asegurarse de que cualquier contenido no se convierta en OOV.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-multilingual-picker.md`¿Qué es esto ?

```markdown
---
name: multilingual-picker
description: 为多语言 NLP 任务选择源语言、目标模型和评估计划。
version: 1.0.0
phase: 5
lesson: 18
tags: [nlp, multilingual, cross-lingual]
---

给定需求（目标语言、任务类型、每种语言可用的标注数据），输出：

1. 微调源语言（Source Language）。默认英语；如果目标语言存在类型接近的高资源语言，检查 LANGRANK 或 qWALS。
2. 基础模型（Base Model）。XLM-R 用于分类，mT5 用于生成，NLLB 用于翻译，Aya-23 用于生成式 LLM。
3. 少样本预算（Few-Shot Budget）。有条件时从 100–500 个目标语言样本开始，只有标注不可行时才采用零样本。
4. 评估计划（Evaluation Plan）。逐语言准确率而非汇总值、跨语言一致性、非拉丁文字的实体级 F1。

没有逐语言评估就拒绝上线多语言模型，汇总指标会掩盖长尾失败。对于分词覆盖率较低的书写系统，例如阿姆哈拉语、提格雷尼亚语和许多非洲语言，指出需要支持字节回退的模型，例如设置 byte_fallback=True 的 SentencePiece，或类似 GPT-2 的字节级分词器。
```

## 练习(Ejercicios)

1. **简单。**Para cada 10 frases de inglés, francés, hindi y árabe, el rendimiento de los idiomas es inestable.
2. **中等。**Uso `paraphrase-multilingual-MiniLM-L12-v2`, en una pequeña biblioteca de lenguajes mixtos, construido en un translingual examinador.
3. **困难。**Para las tareas de clasificación de idiomas indios, en comparación con las de las lenguas de origen en inglés e indio, los dos programas utilizan 500 muestras de idiomas objetivo para realizar pequeñas muestras de modificación.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读(Lea más)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116)El trabajo de la Comisión de Asuntos Exteriores
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502): Opening a través de la lengua de migración de estudios de la ruta de análisis de los trabajos de la
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672)El proyecto de ley de la Unión Europea (UE) se ha desarrollado en el marco de la política de la Unión Europea.
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):QWALS / LANGRANK 源语言选择论文──
