# 多语言自然语言处理 (NLP multilingue)

> Um modelo, 100 diversas línguas, a maioria delas sem missão de treinamento dados.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 04（GloVe、FastText、子词 Subword）、阶段 5 · 11（机器翻译 Machine Translation）
**Time:** 约 45 分钟

## 问题(O problema)

O Inglês tem bilhões de marcas de marcas, o Urdu apenas milhares, o Maitili quase não existe. Qualquer sistema prático de PNL para usuários globais, tem que funcionar no longo prazo da missão de treinamento especial de dados.

O modelo multi-lingual passa a treinar um modelo para resolver este problema em várias línguas. Compartilhamento mostra que o modelo vai transferir a capacidade de alta fonte de linguagem aprendida para a baixa fonte de linguagem.

Esta aula explica os modelos clássicos e a decisão fácil de enganar: escolher a língua-fonte para a migração.

## 概念(O conceito)

![通过共享多语言嵌入空间实现跨语言迁移](../assets/multilingual.svg)

**共享词表（Shared Vocabulary）。**Multi-linguística modelo de uso em todos os textos de língua-alvo treinado SentencePiece ou WordPiece 分词器──词表是共享的:相同子词单元在相关语言中表示相同语素──英语和意大利语中.`anti-`Vai ter a mesma palavra.

**共享表示（Shared Representation）。**Em vários idiomas, os transformadores aprendem que as frases próximas de diferentes idiomas devem produzir um estado oculto semelhante.

**零样本迁移（Zero-Shot Transfer）。**Em uma linguagem (normalmente em inglês) de marcas de dados em modelos, quando se pensa em executar em qualquer outra linguagem que o modelo apoie, não é necessário marcas de linguagem alvo.

**少样本微调（Few-Shot Fine-Tuning）。**加入 100500 个目标语言标注样本,分类任务准确率就能跃升到英语基线的9598%──这是多语言NLP中性价格最高的单项手段──

## 模型(Os Modelos)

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

## 源语言选择(A decisão da língua-fonte,2026年研究)

O uso de Inglês como língua de origem é um facto comum.

语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相似性 语言相比 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语言 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语 语**qWALS**O índice de similaridade (→ 2026), baseado em características do conjunto de linguagens do mundo (→ 2026), será quantificado.**LANGRANK**(Lin 等, ACL 2019) é um método independente e mais antigo, combinando linguagem semelhança, tamanho e genealogia de linguagem, para classificar linguagens candidatas.

Regra prática: se a língua-alvo existe um tipo de língua de alto recurso, primeiro tente uma pequena modulação na mesma, e depois a comparação com a língua inglesa.

```figure
n5-crosslingual-bridge
```

## 动手实现(Construir)

### 步骤 1:零样本跨语言分类(Classificação interlingual de tiros zero)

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

Um modelo, três idiomas, a mesma API, através do treinamento de dados NLI XLM-R, através de técnicas, pode muito bem mudar para a classificação de tarefas.

### 步骤 2:多语言嵌入空间 (Espaço de inserção multilíngue)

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

互译文在嵌入空间中的距离接近,不同意义的英语句距离更远―― é por isso que a pesquisa translingüística, a concentração e a comparação podem funcionar.

### 步骤 3:少样本微调策略(Few-Shot Fine-Tuning Strategy)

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

对于100500 个目标语言样本,`num_train_epochs=5`和 `learning_rate=2e-5`É um padrão estável. Uma taxa de aprendizagem mais alta levará à queda de várias línguas, e, eventualmente, apenas será possível lidar com o modelo do inglês.

## Evaluação que realmente funciona)

- **在留出集上逐语言评估准确率。**Não olhes só para o valor total, o valor total oculta o seu final.
- **与单语言基线比较。**Para linguagens com dados suficientes, um modelo monolingüe de treinamento de zero é, às vezes, superior a um modelo multilingüe.
- **实体级测试（Entity-Level Tests）。**测试目标语言中的命名实体──多语言模型对与拉丁文字差较大的书写系统,往往分词较弱──
- **跨语言一致性（Cross-Lingual Consistency）。**两种语言中相同含义应产生相同预测,测量其中差异──

## 实际应用(Use It)

Tecnologia de 2026:

| 任务 | 推荐方案 |
|-----|-------------|
| 100 种语言的分类 | 微调 XLM-R-base（约 270M） |
| 零样本文本分类 | `joeddav/xlm-roberta-large-xnli` |
| 多语言句子嵌入 | `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M`（见第 11 课） |
| 多语言生成 | Claude、GPT-4、Aya-23、mT5-XXL |
| 低资源语言 NLP | XLM-V，或在相关高资源语言上进行领域专用微调 |

Se se importa o efeito, é sempre o objectivo do orçamento.

### 分词税:低资源语言问题(O Imposto de Tokenization)

O modelo multi-linguístico permite que todas as línguas compartilhem um divisor de palavras.

- **词元膨胀税（Fertility Tax）。**低资源语言每一个词会被切成远多于英语的词语──一句印地语可能需要等义英语句 35 倍的词语,消耗相应倍数的上下文窗口、训练效率和延迟──
- **变体恢复税（Variant Recovery Tax）。**Cada erro de letra, alteração de som, Unicode, em que se reúne uma grande variância, se transforma em uma sequência de inicialização em frio sem relação no espaço embuído.
- **容量挤占税（Capacity Spillover Tax）。**Os dois tipos de custos consomem a posição, a profundidade de camada e a dimensão de inserção. O mesmo modelo deixa a capacidade de raciocínio real, sistematicamente menor que a capacidade de alta recursos de linguagem obtida.

Os sintomas reais são: o modelo em indiano está em treinamento normal, a perda de curva parece ser correta, a avaliação da confusão também é razoável, mas a produção e produção são pequenas e pequenas errores.**分词器出了根本问题，扩大数据规模也救不了。**

缓解方法:选择充分覆盖目标语言的分词器,XLM-V's 1M 词元词表就是直接修复; 训练前在留下的目标文本上验证词元膨胀率;对真正长尾的书写系统,使用字节级回退(Byte-Level Fallback),例如 SentencePiece's `byte_fallback=True`Ou GPT-2 风格字节级 BPE, assegurar que qualquer coisa não se torne OOV。

## 交付成果(Enviá-lo)

保存为 `outputs/skill-multilingual-picker.md`- Não .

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

## 练习(Exercícios)

1. **简单。**Para cada 10 sentenças de inglês, francês, hindi e árabe, executar zero exemplos de classes de fluxo, relatar a taxa de precisão de cada língua.
2. **中等。**Utilização `paraphrase-multilingual-MiniLM-L12-v2`, construção de um cross-lingual check-out em uma pequena biblioteca de linguagens misturas.
3. **困难。**Para a tarefa de classificação de línguas indianas, em comparação com as linguagens de origem em inglês e indiano. Ambos os programas usam 500 amostras de línguas-alvo para realizar pequenas pequenas pequenas modificações.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 多语言模型（Multilingual Model） | 一个模型，多种语言 | 跨语言共享词表和参数。 |
| 跨语言迁移（Cross-Lingual Transfer） | 在一种语言上训练，在另一种语言上运行 | 在源语言上微调，在没有目标语言标签的情况下评估目标语言。 |
| 零样本（Zero-Shot） | 没有目标语言标签 | 不在目标语言上微调就进行迁移。 |
| 少样本（Few-Shot） | 少量目标语言标签 | 使用 100–500 个目标语言样本微调。 |
| mBERT | 第一个多语言语言模型 | 在 Wikipedia 上预训练、覆盖 104 种语言的 BERT。 |
| XLM-R | 标准跨语言基线 | 在 CommonCrawl 上预训练、覆盖 100 种语言的 RoBERTa。 |
| NLLB | Meta 的 200 语言机器翻译 | No Language Left Behind，包含 55 种低资源语言。 |

## 延伸阅读(Ler mais)

- [Conneau 等（2019）：大规模无监督跨语言表示学习（Unsupervised Cross-lingual Representation Learning at Scale）](https://arxiv.org/abs/1911.02116)O que é que é o problema?
- [Pires、Schlinger、Garrette（2019）：多语言 BERT 有多多语言？（How Multilingual is Multilingual BERT?）](https://arxiv.org/abs/1906.01502)O estudo foi concluído em outubro de 2015.
- [Costa-jussà 等（2022）：不让任何语言掉队（No Language Left Behind）](https://arxiv.org/abs/2207.04672)O artigo 1.o do Tratado de Maastricht é publicado em
- [Üstün 等（2024）：Aya 模型：指令微调的开放多语言语言模型（Aya Model: An Instruction Finetuned Open-Access Multilingual Language Model）](https://arxiv.org/abs/2402.07827):Cohere 的多语言 LLM Aya。
- [语言相似性预测跨语言迁移学习表现（Language Similarity Predicts Cross-Lingual Transfer Learning Performance，2026）](https://www.mdpi.com/2504-4990/8/3/65):QWALS / LANGRANK 源语言选择论文──
