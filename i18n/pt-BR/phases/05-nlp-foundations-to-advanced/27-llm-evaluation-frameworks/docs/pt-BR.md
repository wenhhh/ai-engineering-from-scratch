# Mestrado em Direito e Direito (LLM)  avaliação  avaliação:RAGAS、DeepEval、G-Eval

> 精确匹配和 F1 会遗漏语义等价,复核人工难以扩展──Use LLM 作裁判是生产方案,但必须充分校准,才能信任分数──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(O problema)

RAG 系统回答:June 29th, 2007.(2007年 6月 29 日)
标准参考答案是:29 de junho de 2007.。
O resultado é de 0,F1 de 75%, mas os humanos dão 100%.

Agora, multiplica-o por 10 mil casos de teste, multiplica-o por cada mudança de pesquisador, bloco, dica ou modelo. Você precisa de um avaliador que compreenda o significado de uma operação em escala de baixo custo que não vai voltar a oculto e que pode revelar um verdadeiro modelo de fracasso.

Em 2026 existem três quadros que regem esta questão:

- **RAGAS。**检索增强生成评估(Retrieval-Augmented Generation ASsment) ⋅四个RAG指标:忠实性、答案相关性、上下文精确率、上下文召回率,采用NLI + LLM 裁判后端,有研究支且轻量──
- **DeepEval。**面向 LLM Pyest, fornecendo G-Eval Tasks completude Haloes e desvios indicadores, original
- **G-Eval。**Uma forma, também DeepEval indicador:

O Mestrado em Direito e Direito (LLM) é um dos principais fundadores da aprendizagem.

## 概念(O conceito)

![四个评估维度与 LLM 裁判架构](../assets/llm-evaluation.svg)

**LLM 作裁判（LLM-as-Judge）。**Utilizando o critério de avaliação de resultados de LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 `(query, context, answer)`, 提示裁判 LLM: 按忠实打 01 分,返回分数──

Causas eficazes: LLM é muito inferior ao custo de artefatos, como o julgamento humano. GPT-4o-mini, por exemplo, utiliza cerca de 0,003 dólares por avaliação, fazendo com que 1000 amostras sejam avaliadas em torno de 5 dólares.

Causas do silêncio:

1. **裁判偏差（Judge Bias）。**裁判偏好长答案、同系列模型生成的答案,以及符合提示词风格的答案──
2. **JSON 解析失败。**错误 JSON → NaN 分数 → 被然排除在汇总之外,RAGAS Usuário muito familiar com este problema.
3. **跨模型版本漂移。**升级裁判会改变所有指标──固定裁判模型及版本──

**RAG 四项指标。**

| 指标 | 问题 | 后端 |
|--------|----------|---------|
| 忠实性（Faithfulness） | 答案的每项主张是否来自检索上下文？ | 基于 NLI 的蕴含判断 |
| 答案相关性（Answer Relevance） | 答案是否回应问题？ | 根据答案生成假想问题，与真实问题比较 |
| 上下文精确率（Context Precision） | 检索块中相关块占多少？ | LLM 裁判 |
| 上下文召回率（Context Recall） | 检索是否返回所有所需内容？ | LLM 裁判对照标准答案 |

**G-Eval。** define padrões auto-definidos, por exemplo 答案是否引用正确来源── framework automatically extended for thought维链 assessment steps, re-give 01 分── adaptado ao RAGAS não abrangido áreas de dimensão de qualidade especializada──

**校准（Calibration）。**Antes de fazer análises de correlação com os rótulos artificiais, absolutamente não confiamos no número de árbitros originais.

```figure
n5-judge-gauge
```

## 动手实现(Construir)

### 步骤 1: Usar NLI 评估忠实性(RAGAS 风格)

```python
from typing import Callable
from transformers import pipeline

nli = pipeline("text-classification",
               model="MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli",
               top_k=None)

# `llm` is any callable: prompt str -> generated str.
# Example: llm = lambda p: client.messages.create(model="claude-haiku-4-5", ...).content[0].text
LLM = Callable[[str], str]


def atomic_claims(answer: str, llm: LLM) -> list[str]:
    prompt = f"""Break this answer into simple factual claims (one per line):
{answer}
"""
    return llm(prompt).splitlines()


def faithfulness(answer: str, context: str, llm: LLM) -> float:
    claims = atomic_claims(answer, llm)
    if not claims:
        return 0.0
    supported = 0
    for claim in claims:
        result = nli({"text": context, "text_pair": claim})[0]
        entail = next((s for s in result if s["label"] == "entailment"), None)
        if entail and entail["score"] > 0.5:
            supported += 1
    return supported / len(claims)
```

Para que a resposta seja dividida em atômicos, a análise em linha de frente deve ser feita em NLI.

### 步骤 2: resposta (Relatividade da resposta)

```python
import numpy as np
from sentence_transformers import SentenceTransformer

# encoder: any model implementing .encode(texts, normalize_embeddings=True) -> ndarray
# e.g., encoder = SentenceTransformer("BAAI/bge-small-en-v1.5")

def answer_relevance(question: str, answer: str, encoder, llm: LLM, n: int = 3) -> float:
    prompt = f"Write {n} questions this answer could be the answer to:\n{answer}"
    generated = [line for line in llm(prompt).splitlines() if line.strip()][:n]
    if not generated:
        return 0.0
    q_emb = np.asarray(encoder.encode([question], normalize_embeddings=True)[0])
    g_embs = np.asarray(encoder.encode(generated, normalize_embeddings=True))
    sims = [float(q_emb @ g_emb) for g_emb in g_embs]
    return sum(sims) / len(sims)
```

Se a resposta implicita da questão for diferente da pergunta real, a correlação diminuirá.

### 步骤 3: G-Eval

```python
from deepeval.metrics import GEval
from deepeval.test_case import LLMTestCaseParams, LLMTestCase

metric = GEval(
    name="Correctness",
    criteria="The answer should be factually accurate and match the expected output.",
    evaluation_steps=[
        "Read the expected output.",
        "Read the actual output.",
        "List factual claims in the actual output.",
        "For each claim, mark supported or unsupported by the expected output.",
        "Return score = fraction supported.",
    ],
    evaluation_params=[LLMTestCaseParams.INPUT, LLMTestCaseParams.ACTUAL_OUTPUT, LLMTestCaseParams.EXPECTED_OUTPUT],
)

test = LLMTestCase(input="When was the first iPhone released?",
                   actual_output="June 29th, 2007.",
                   expected_output="June 29, 2007.")
metric.measure(test)
print(metric.score, metric.reason)
```

Estes passos de avaliação são os critérios de avaliação.

### 步骤 4: CI 检查(CI Gate)

```python
import deepeval
from deepeval.metrics import FaithfulnessMetric, ContextualRelevancyMetric


def test_rag_system():
    cases = load_regression_cases()
    faith = FaithfulnessMetric(threshold=0.85)
    rel = ContextualRelevancyMetric(threshold=0.7)
    for case in cases:
        faith.measure(case)
        assert faith.score >= 0.85, f"faithfulness regression on {case.id}"
        rel.measure(case)
        assert rel.score >= 0.7, f"relevancy regression on {case.id}"
```

Como um dos maiores documentos de entrega, em cada PR, aparece o regresso para impedir a união.

### 步骤 5: Avaliação de brinquedos a partir do zero

参见 `code/main.py`◊ Apenas utilizar o padrão de base de aproximação fidelidade (→ A) e correlação (→ A) e sobreposição dos termos de resposta e dos termos de problema (→ A) e não ser usado para a produção, apenas para mostrar a forma do método (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de problema (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de problema (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de problema (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição dos termos de resposta (→ A) e sobreposição de resposta (→ A) e sobreposição de métodos (→ A)

## - Não.

- **没有校准。**Relação com a etiqueta artificial apenas 0,3 de um juiz é ruído.
- **自我评估（Self-Evaluation）。**O mesmo LLM, o mesmo tempo de produção e avaliação, faz com que o número de partidas se expanda 1020%── utilizando diferentes modelos.
- **成对评判的位置偏差（Positional Bias）。**裁判偏好先呈现的选项──始终随机化顺序,并对两种顺序都运行──
- **原始汇总掩盖失败。**均分 0.85 经常掩盖 5% 的灾难性失败──始终查看底部位样本──
- **标准数据集腐化（Golden Dataset Rot）。**无版本控制,随时间漂移的评估集会破坏纵向比较.                                                                                                                                                                                                                                                      
- **LLM 成本。**规模化时裁判调用主导成本──使用满足校准值的最便宜模型,例如 GPT-4o-mini、Claude Haiku、Mistral-small──

## 实际应用(Use It)

Tecnologia de 2026:

| 用例 | 框架 |
|---------|-----------|
| RAG 质量监控 | RAGAS（4 项指标） |
| CI/CD 回归检查 | DeepEval + pytest |
| 自定义领域标准 | DeepEval 中的 G-Eval |
| 在线真实流量监控 | RAGAS 无参考模式 |
| 人在回路中的抽查 | 带标注界面的 LangSmith 或 Phoenix |
| 红队 / 安全评估 | Promptfoo + DeepEval |

典型技术:RAGAS fazer monitoramento,DeepEval fazer CI,G-Eval 评估新维度──三都运行,它们的分歧有价值──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-eval-architect.md`- Não .

```markdown
---
name: eval-architect
description: 设计具有校准裁判与 CI 检查的 LLM 评估计划。
version: 1.0.0
phase: 5
lesson: 27
tags: [nlp, evaluation, rag]
---

给定用例（RAG / 智能体 / 生成任务），输出：

1. 指标（Metrics）。忠实性、相关性、上下文精确率、上下文召回率，以及附标准的自定义 G-Eval 指标。
2. 裁判模型（Judge Model）。具体模型及版本，说明成本与准确率权衡。
3. 校准（Calibration）。人工标注集大小，目标为相对人工的 Spearman rho > 0.7。
4. 数据集版本控制（Dataset Versioning）。标签策略、变更日志、分层。
5. CI 检查（CI Gate）。各指标阈值、回归窗口逻辑、底部分位告警。

拒绝依赖未在至少 50 个人工标注样本上测试的裁判。拒绝同一模型生成与评分的自我评估。拒绝仅报告汇总而不展示最低 10% 样本。对裁判升级时没有并行基线评估的流水线提出警示。
```

## 练习(Exercícios)

1. **简单。**Em 10 amostras RAG contendo visão já conhecida, usando RAGAS, os indicadores de fidelidade de verificação podem capturar cada um.
2. **中等。**Para 50 个问答案人工标注 01 正确性分数, reutilize G-Eval 评分, Measure arbitro e artificial entre Spearman rho──
3. **困难。**Usar DeepEval construir um teste de CI check。故意让检查器退化,验证检查失败,再对至少10%样本做值检查以添加底部位告警──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| LLM 作裁判（LLM-as-Judge） | 用 LLM 评分 | 给裁判模型评分标准，提示其为输出打 0–1 分。 |
| RAGAS | RAG 指标库 | 开源评估框架，提供 4 个无参考 RAG 指标。 |
| 忠实性（Faithfulness） | 答案有依据吗？ | 答案主张中被检索上下文蕴含的比例。 |
| 上下文精确率（Context Precision） | 检索块相关吗？ | 前 K 个块中真正有用的比例。 |
| 上下文召回率（Context Recall） | 检索找全了吗？ | 标准答案主张中被检索块支持的比例。 |
| G-Eval | 自定义 LLM 裁判 | 评分标准 + 思维链评估步骤 + 0–1 分数。 |
| 校准（Calibration） | 信任但验证 | 裁判与人工分数之间的 Spearman 相关性。 |

## 延伸阅读(Ler mais)

- [Es 等（2023）：RAGAS：检索增强生成的自动评估（Automated Evaluation of Retrieval Augmented Generation）](https://arxiv.org/abs/2309.15217)O que é que é que é?
- [Liu 等（2023）：G-Eval：使用 GPT-4 实现更好人类对齐的自然语言生成评估（NLG Evaluation using GPT-4 with Better Human Alignment）](https://arxiv.org/abs/2303.16634)G-Eval 论文──
- [DeepEval 文档](https://deepeval.com/docs/metrics-introduction): Open Production Technology (Técnica de produção aberta)
- [Zheng 等（2023）：使用 MT-Bench 与 Chatbot Arena 评判 LLM 裁判（Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena）](https://arxiv.org/abs/2306.05685)• diferença, classificação e limitação
- [MLflow GenAI Scorer](https://mlflow.org/blog/third-party-scorers):集成 RAGAS、DeepEval、Phoenix'统一框架──
