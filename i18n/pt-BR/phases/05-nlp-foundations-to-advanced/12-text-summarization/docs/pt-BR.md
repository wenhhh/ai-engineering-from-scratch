# 文本摘要(Resumo do texto)

> O sistema de extração diz-te o que o documento diz, o sistema de geração diz-te o autor quer expressar o que.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(O problema)

信息流里来了一个2000 词新闻, você precisa de 120 palavras para generalizar. Você pode escolher as três frases mais importantes do artigo. Você também pode reescrever o seu próprio texto.

抽取式摘要 (extração abstracta) 是排序问题:为每个句子打分,返回前 `k`个──输出直接逐字摘取, portanto, o línguas é sempre correcto;风险是遗漏分散在全文各处的内容──

O processo de produção é um processo de produção de conteúdo, que é um processo de produção de conteúdo.

Esta aula constrói dois métodos, apresentando os seus métodos de falha.

## 概念(O conceito)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**Colocar um artigo em um gráfico, um ponto é uma frase, um lado é uma semelhança.**TextRank**(Mihalcea 与 Tarau, 2004):

**生成式（Abstractive）。**Em seu livro, o autor escreve um livro sobre a história de um homem que, em sua vida, não tinha sido capaz de fazer nada.

Utilização **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(Longest common subsequence)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用 `rouge-score`- Não.

```figure
summarize-collapse
```

## 动手实现(Construir)

### 步骤 1:抽取式 TextRank (Rank de texto, extractivo)

```python
import math
import re
from collections import Counter


def sentence_split(text):
    return re.split(r"(?<=[.!?])\s+", text.strip())


def similarity(s1, s2):
    w1 = Counter(s1.lower().split())
    w2 = Counter(s2.lower().split())
    intersection = sum((w1 & w2).values())
    denom = math.log(len(w1) + 1) + math.log(len(w2) + 1)
    if denom == 0:
        return 0.0
    return intersection / denom


def textrank(text, top_k=3, damping=0.85, iterations=50, epsilon=1e-4):
    sentences = sentence_split(text)
    n = len(sentences)
    if n <= top_k:
        return sentences

    sim = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            if i != j:
                sim[i][j] = similarity(sentences[i], sentences[j])

    scores = [1.0] * n
    for _ in range(iterations):
        new_scores = [1 - damping] * n
        for i in range(n):
            total_out = sum(sim[i]) or 1e-9
            for j in range(n):
                if sim[i][j] > 0:
                    new_scores[j] += damping * sim[i][j] / total_out * scores[i]
        if max(abs(s - ns) for s, ns in zip(scores, new_scores)) < epsilon:
            scores = new_scores
            break
        scores = new_scores

    ranked = sorted(range(n), key=lambda k: scores[k], reverse=True)[:top_k]
    ranked.sort()
    return [sentences[i] for i in ranked]
```

Há dois pontos que devem ser mencionados. A função de similaridade usa o termo sobreposição para a regularização de números, que é o original TextRank 变体; TF-IDF 向量余弦相似度也可行.

### 步骤 2: usando BART 生成摘要(abstractivo com BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-large-CNN em CNN/DailyMail 语料上微调,开箱即可生成新闻风格摘要── outras áreas, tais como ciência论文、对话、法律, devem ser usadas em relação ao Pegasus 检查点, ou em metas de dados 微调──

### 步骤 3:ROUGE 评估(RUE avaliação)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(Votering) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 年摘要评估(Beyond ROUGE)

ROUGE 主导摘要评估已二十年, mas até 2026 anos, o uso único já não é suficiente.

- **BERTScore**Utilizando a semelhança em termos de texto, a popularização continua até 2023, e a maioria dos resumos de artigos de hoje será comparada com o ROUGE, em um relatório.
- **BARTScore**A avaliação da produção visual: baseada no treinamento prévio BART em dados de origem, a probabilidade de atribuição de resumos para avaliar:
- **MoverScore**Utilize sobre o abaixo em seu emplaçado a Distância do Mover da Terra), em 2025 resumo
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**Em 2021-2023 anos de vida, hoje em dia**G-Eval**取代──后者是GPT-4 提示链,用思维链(Chain-of-thought)推理评估连贯性、一致性、流性和相关性──
- **G-Eval**及 similar LLM 评审方法, em avaliação padrão de design bom, cerca de 80% das situações coincidem com o julgamento artificial.

Produção de recomendações: relatório ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4: facto facto problema (Problema da factualidade)

O resumo de produção é fácil de produzir. O resumo de extração é fácil de produzir. O resumo de extração é fácil de extrair.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith,摘要写John Brown──
- **数字漂移（Number drift）。**源文写25,000,摘要写25 milhões──
- **极性翻转（Polarity flip）。**源文写rejected the offer(拒绝提议),摘要写acceptou a oferta(接受提议)。
- **事实编造（Fact invention）。**O CEO não é o CEO, mas o CEO aprova.

Método de avaliação eficaz:

- **FactCC。**Em termos de definição, a previsão é de acordo com o fato ou não.
- **基于问答的事实性（QA-based factuality）。**Para QA 模型提出答案在源文中的问题,若摘要支持不同答案,则标记──
- **实体级 F1（Entity-level F1）。**Comparar a origem do texto com a figura do resumo, apenas os elementos que aparecem no resumo são suspeitos.

Para os conteúdos visíveis dos usuários importantes para a realidade, como a informação, a medicina, a lei e a finança, a extração é uma opção padrão de risco menor.

## 实际应用(Use It)

Tecnologia de 2026:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

Até 2026, quando os recursos de cálculo não são limitados, o Mestrado em Ciências Magistrais (MH) sempre venceu o modelo especializado, em vez de ser mais costoso e reprodutivo, o modelo especializado é mais consistente em produção.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-summary-picker.md`- Não .

```markdown
---
name: summary-picker
description: 选择抽取式或生成式摘要，给出库名，并加入事实性检查。
version: 1.0.0
phase: 5
lesson: 12
tags: [nlp, summarization]
---

根据任务（文档类型、合规要求、长度、计算预算），输出：

1. 方法：抽取式或生成式，用一句话解释原因。
2. 起始模型或库：给出名称，如 `sumy.TextRankSummarizer`、`facebook/bart-large-cnn`、`google/pegasus-pubmed`，或 LLM 提示词。
3. 评估计划：ROUGE-1、ROUGE-2、ROUGE-L，使用带词干提取的 rouge-score。若为生成式，额外加入事实性检查。
4. 一个待查失效情况。实体替换是生成式新闻摘要最常见的问题，标记源文实体未出现在摘要中的样本。

医学、法律、金融或受监管内容若没有事实性门禁，拒绝采用生成式摘要。指出超出模型上下文窗口的输入需要分块映射–归约（Map-reduce）摘要，而不只是截断。
```

## 练习(Exercícios)

1. **简单。**Para 5 篇新闻运行 TextRank,将前3句句与参考摘要比较并测量 ROUGE-L──在 CNN/DailyMail 风格文章上,应见 30-45 ROUGE-L──
2. **中等。** Realizar o controlo de facto em nível de objeto: utilizar espaCy para extrair o nome do objeto de origem e resumo, a taxa de recomposição do objeto de origem calculada no resumo, bem como a taxa de precisão do objeto de resumo em relação ao objeto de origem.
3. **困难。**Em 50 篇 CNN/DailyMail 文章上比较BART-big-CNN与LLM(Claude或GPT-4), relatar ROUGE-L、 baseada na realidade da F1 em corpo, bem como cada artigo resumo custo, registar as suas vitórias.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(Ler mais)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/)O que é que é o "tradução" do livro?
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461)- Não, não.
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)Pegasus e a sua falta de objetivos.
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/)O que é que é que é?
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)O que é o problema?
