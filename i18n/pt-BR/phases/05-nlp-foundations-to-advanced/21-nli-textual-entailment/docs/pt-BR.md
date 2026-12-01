# Naturalidade linguística:文本含(Inferência linguística natural  Entenção textual)

> t 含 h significa que o ser humano lê-lo, e que ele pensa que h 为真──NLI é uma tarefa de pré-determinar 含、矛盾或中立──表面平淡, mas é uma importante parte do sistema de produção──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(O problema)

Construíste um resumo, ele gerou resumos. Como é que sabes que não há ilusões?

Você construiu um chatbot, ele respondeu que sim. Como é que o que o segmento de pesquisa suporta essa resposta?

Você precisa de 10.000 artigos de notícias por tema, mas não tem treinamento para etiquetar.

Três problemas são atribuíveis ao desenvolvimento de uma língua natural (NLI)`t`和假设 `h`- Não .`h`É o que é ?`t`含、与其矛盾,还是中立(无关)?

- **幻觉检查（Hallucination Check）：**`t`= 源文档,`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落,`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档,`h`= Used natural language expression's tags, por exemplois about体育的──含 = 预测标签──

Uma tarefa, três usos de produção. Portanto, cada RAG  avaliação estrutura interna todos têm modelos NLI ⋅

## 概念(O conceito)

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`→ `h`O gato está no seu filho.
- **矛盾（Contradiction）。**`t`→`h`Não há contradição com o gato.
- **中立（Neutral）。**As duas direções são impossíveis de determinar.

**并非逻辑蕴含（Logical Entailment）。**NLI é * natural* linguagem de sugestão, julgar o que o leitor comum vai sugestão, e não rigoroso lógico.

**数据集（Datasets）。**

- **SNLI**(2015)──570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**(2017)── abrangendo 10 espécies de 433 mil 个句对, é o padrão de treinamento de 2026 ⋅
- **ANLI**(2019)──对抗式 NLI(Adversarial NLI)──人类专门编写用于击败现有模型的样本,难度更高──
- **DocNLI、ConTRoL**(20202021)──precedentes de longo prazo, test testado

**架构（Architecture）。**Transformador 编码器(BERT、RoBERTa、DeBERTa) 读取`[CLS] premise [SEP] hypothesis [SEP]`,将 `[CLS]`Indicar o envio em três categorias de softmax. Em treino no MNLI, em avaliação no nível de base, pode obter uma taxa de precisão superior a 90% no ponto de distribuição.

**通过 NLI 实现零样本。**                                                                                                                                                                                                                                                              `zero-shot-classification`Mecanismo de transmissão de água

```figure
nli-router
```

## 动手实现(Construir)

### 步骤 1:运行预训练 NLI 模型

```python
from transformers import pipeline

nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)  # return all labels; replaces deprecated return_all_scores=True

premise = "The cat is sleeping on the couch."
hypothesis = "There is a cat in the room."

result = nli({"text": premise, "text_pair": hypothesis})[0]
print(result)
# [{'label': 'entailment', 'score': 0.97},
#  {'label': 'neutral', 'score': 0.02},
#  {'label': 'contradiction', 'score': 0.01}]
```

O produto é o produto de um produto de um grupo de produtos.`facebook/bart-large-mnli`和 `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`❖ DeBERTa-v3 位居排行榜前列──

### 步骤 2:零样本分类(Classificação de tiros zero)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是 Este exemplo é sobre {label}.,即这个样本关于 {label}──通过 `hypothesis_template`Não é necessário treinar dados ou microeconomia, abre-se a usar.

### 步骤 3:RAG 忠实性检查(Cheque de fidelidade)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

É o núcleo da RAGAS 忠实性:将生成答案分解为原子主张 (Relações Atômicas), dirigidas a inspecção sobre cada objecto de inspecção, relatório foi 含比例.

### 步骤 4: Manual realização NLI 分类器 (Concept demonstration)

 Exemplos de brinquedos que só são implementados com padrões `code/main.py`Por meio de palavras: 词汇重叠和否定检测比较前提与假设──它不能与 Transformer 模型竞争, but demonstrated task form:输入两段文本,输出三分类标签,损失为`{entail, contradict, neutral}`A primeira vez que o meu pai morreu, eu não sei.

## - Não.

- **仅假设捷径（Hypothesis-Only Shortcuts）。**No SNLI, o modelo só vê a suposição de que pode prever a etiqueta com uma taxa de precisão de cerca de 60%, pois não há ninguém que esteja relacionado com a etiqueta contraditória.
- **词汇重叠启发式（Lexical Overlap Heuristic）。** Cada sequência de sub-sequências é iniciada por SNLI, mas vai falhar em HANS/ANLI.
- **文档长度退化（Document-Length Degradation）。**句级 NLI 模型在文档长度前提上 F1 下降超过20点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。**Este exemplo é sobre {label}{label}O tópico é {label}等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**MNLI em geral Inglês em formação.

## 实际应用(Use It)

Tecnologia de 2026:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

Modelo geral de 2026: NLI é um instrumento de ligação geral para o entendimento do texto.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-nli-picker.md`- Não .

```markdown
---
name: nli-picker
description: 为分类、忠实性或零样本任务选择 NLI 模型、标签模板和评估配置。
version: 1.0.0
phase: 5
lesson: 21
tags: [nlp, nli, zero-shot]
---

给定用例（忠实性检查、零样本分类、文档级推断），输出：

1. 模型（Model）。指出具体 NLI 检查点，并结合领域、长度、语言说明理由。
2. 模板（Template，零样本时）。标签自然语言表述模式及示例。
3. 阈值（Threshold）。决策规则中的蕴含概率截断值，依据校准说明理由。
4. 评估（Evaluation）。留出标注集准确率、仅假设基线、对抗子集。

没有 100 个标注样本的合理性检查，就拒绝上线零样本分类。拒绝将句级 NLI 模型用于文档长度前提。对任何“NLI 解决了幻觉”的主张提出警示：它能减少幻觉，不能消除幻觉。
```

## 练习(Exercícios)

1. **简单。**Em abrangendo todas as três categorias de 20 pré-requisitos de construção de empreendimentos pessoais, hipóteses, etiquetas,`facebook/bart-large-mnli`, medida a precisão da taxa. Adicione que não comi pastel com que comi pastel.
2. **中等。**Em 100 个 AG News 标题, comparar 零样本模板 `"This text is about {label}"`- Não.`"The topic is {label}"`和 `"{label}"`, relatório de variação de taxa de precisão:
3. **困难。**Construir um verificador de fidelidade RAG: atomic theory of decomposition, re-evaluation of theory of NLI ∙ avaliar as 50 respostas geradas por RAG em conformidade com os padrões seguintes, comparando a mensagem de etiquetas artificiais a taxa de falsidade positiva e a taxa de falsidade negativa ∙

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(Ler mais)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326)- Não, não.
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426)Multidisciplinares
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599)- Não, não.
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161):将 NLI 用作分类器。
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 ano NLI 主力模型──
