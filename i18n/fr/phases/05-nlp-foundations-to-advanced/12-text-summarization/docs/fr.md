# 文本摘要(Résumé du texte)

> Le système de production vous dit ce que l'auteur veut exprimer.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋与 TF-IDF，BoW + TF-IDF），阶段 5 · 11（机器翻译，Machine Translation）
**Time:** ~75 分钟

## 问题(Le problème)

信息流里来了一个2000 词新闻, vous devez le résumer en 120 mots. Vous pouvez choisir les trois phrases les plus importantes de l'article. Vous pouvez aussi réécrire votre propre contenu avec votre propre phrase.

抽取式摘要 (extraction) 是排序问题:为每个句子打分,返回前 `k`个──输出直接逐字摘取, donc la prononciation est toujours correcte;风险是遗漏分散在全文各处的内容──

Le transformateur est une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, une source de contenu, etc.

Ce cours est composé de deux méthodes, présentant leurs défaillances.

## 概念(Le concept)

![抽取式 TextRank 与生成式 Transformer 对比](../assets/summarization.svg)

**抽取式（Extractive）。**Pour les articles, voir diagramme, voir le point est la phrase, voir le côté est la similitude.**TextRank**(Mihalcea et Tarau, 2004):

**生成式（Abstractive）。**Dans le cadre de la formation, le programme de formation est mis en œuvre pour la formation des étudiants et les chercheurs en médecine de l'Université de Paris.

Utilisation **ROUGE（Recall-Oriented Understudy for Gisting Evaluation，面向召回的摘要评估方法）**评估──ROUGE-1 和 ROUGE-2 衡量一元、二元词组重叠,ROUGE-L 衡量最长公共子序列(La plus longue sous-sequence commune)──越高越好,40 ROUGE-L 算好,50 算出色──每篇论文都会报告三者,使用`rouge-score`- Je suis désolé.

```figure
summarize-collapse
```

## 动手实现(Cachez-le)

### 步骤 1:抽取式 TextRank (Rank du texte, extractif)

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

Il est également possible de faire une comparaison avec la fonction de similitude.

### 步骤 2: avec BART 生成摘要(Abstractif avec BART)

```python
from transformers import pipeline

summarizer = pipeline("summarization", model="facebook/bart-large-cnn")

article = """(long news article text)"""

summary = summarizer(article, max_length=120, min_length=60, do_sample=False)
print(summary[0]["summary_text"])
```

BART-grand-CNN en ligne sur CNN/DailyMail 语料, OpenBox即可生成新闻风格摘要── dans d'autres domaines, tels que les travaux scientifiques, les conversations, la loi, devrait être utilisé pour les points de contrôle de Pegasus, ou dans les données cibles.

### 步骤 3:ROUGE 评估(Évaluation de la Région)

```python
from rouge_score import rouge_scorer

scorer = rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)
scores = scorer.score(reference_summary, generated_summary)
print({k: round(v.fmeasure, 3) for k, v in scores.items()})
```

始终启用词干提取(Voting) 否则running与run被算作不同词,ROUGE 会少算匹配──

### 超越 ROUGE:2026 年摘要评估(Au-delà du ROUGE)

ROUGE 主导摘要评估已二十年, mais jusqu'en 2026, l'utilisation seule de ce thème est insuffisante.

- **BERTScore**Utilisation de la similitude de l'impression de l'article ci-dessous, qui se poursuivra jusqu'en 2023, la plupart des articles de résumé seront présentés dans un rapport de ROUGE.
- **BARTScore**Va évaluer la production: selon la pré-entraînement BART dans la probabilité de donner un résumé lors d'une source donnée.
- **MoverScore**Utilisation de la distance de la Terre, en 2025 résumé de la base de données, parce qu'il est plus capable de capturer la signification de la masse de la lumière.
- **FactCC**和**基于问答的忠实性（QA-based faithfulness）**En 2021-2023 année habituelle, aujourd'hui habituée **G-Eval**Le deuxième est la série de concepts de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de
- **G-Eval**及 similaire LLM 评审方法, dans le cadre de la bonne conception des normes d'évaluation, environ 80% des situations sont en accord avec les jugements artificiels.

Produit recommandé: rapport ROUGE-L 以便历史比较,BERTScore 衡量语义重叠,G-Eval 衡量连贯性与事实性,并使用 50-100 个人工标注摘要校准──

### 步骤 4: problème de réalité

Le résumé de production est facile à générer. Le résumé de production est très facile à générer.

需要区分的幻觉类型:

- **实体替换（Entity swap）。**源文写John Smith, résumé écritJohn Brown──
- **数字漂移（Number drift）。**源文写25,000, résumé写25 millions──
- **极性翻转（Polarity flip）。**源文写rejecté l'offre(拒绝提议),摘要写accepta l'offre(接受提议)。
- **事实编造（Fact invention）。**Le président de la Commission a été désigné par le président de la Commission.

Méthode d'évaluation efficace:

- **FactCC。**Dans les deux cas, les prévisions sont conformes ou non aux faits.
- **基于问答的事实性（QA-based factuality）。**À l'aide de l'analyse de la qualité, le résumé de la réponse est fourni à des questions de la source.
- **实体级 F1（Entity-level F1）。**Comparer les noms des textes originaux et des résumés, les noms des textes apparaissant dans les résumés sont les seuls à être en doute.

Pour les utilisateurs de contenu visible important pour la réalité, comme les nouvelles, la médecine, la loi, la finance, l'extraction est un choix par défaut à faible risque.

## 实际应用(Utilisez-le)

2026:

| 用例 | 推荐 |
|---------|-------------|
| 英语新闻，3-5 句摘要 | `facebook/bart-large-cnn` |
| 科学论文 | `google/pegasus-pubmed` 或微调后的 T5 |
| 多文档、长篇 | 任意支持 32k+ 上下文的 LLM，加提示词 |
| 对话摘要 | `philschmid/bart-large-cnn-samsum` |
| 抽取式，从机制上降低幻觉风险 | TextRank 或 `sumy` 的 LSA / LexRank |

En 2026, lorsque les ressources en calcul sont illimitées, le MLL est toujours plus efficace que le modèle spécialisé, en fonction du coût et de la réactivité, le modèle spécial est plus efficace.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-summary-picker.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Pour 5 articles de presse, voir la section RANGE, voir la section RANGE-L.
2. **中等。**¢ réaliser des vérifications factuelles à niveau physique: utiliser l'espaceCy pour extraire des entités nommées de la source et du résumé, le taux de réaction des entités de la source calculée dans le résumé, ainsi que le taux de précision des entités de la résumé par rapport à la source.
3. **困难。**Dans un article de 50 articles CNN/DailyMail 文章上比较BART-big-CNN与LLM(Claude或GPT-4), le rapport ROUGE-L、 basé sur les faits de l'élément F1, ainsi que chaque résumé des coûts, enregistre les scénarios de victoire respectifs.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式（Extractive） | 挑选句子 | 逐字返回源文句子，绝不产生幻觉。 |
| 生成式（Abstractive） | 重写 | 以源文为条件生成新文本，可能产生幻觉。 |
| ROUGE | 摘要指标 | 系统输出与参考之间的 n 元词组或最长公共子序列（LCS）重叠。 |
| TextRank | 基于图的抽取式方法 | 在句子相似度图上执行 PageRank。 |
| 事实性（Factuality） | 是否正确 | 摘要中的陈述是否得到源文支持。 |
| 幻觉（Hallucination） | 编造内容 | 摘要中源文不支持的内容。 |

## 延伸阅读(Profondir la lecture)

- [Mihalcea 与 Tarau（2004）：TextRank，为文本带来秩序（Bringing Order into Texts）](https://aclanthology.org/W04-3252/):抽取式经典论文──
- [Lewis 等（2019）：BART，去噪序列到序列预训练（Denoising Sequence-to-Sequence Pre-training）](https://arxiv.org/abs/1910.13461)Le sujet est le suivant:
- [Zhang 等（2019）：PEGASUS，通过提取缺句进行预训练（Pre-training with Extracted Gap-sentences）](https://arxiv.org/abs/1912.08777)Pegasus et son but
- [Lin（2004）：ROUGE，摘要自动评估工具包（A Package for Automatic Evaluation of Summaries）](https://aclanthology.org/W04-1013/)Le sujet est:
- [Maynez 等（2020）：论生成式摘要的忠实性与事实性（On Faithfulness and Factuality in Abstractive Summarization）](https://arxiv.org/abs/2005.00661)Le thème de la rédaction de la revue de la presse
