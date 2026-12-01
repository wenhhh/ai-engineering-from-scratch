---
id: summarization-qa-nli
title: 摘要、问答、自然语言推理与多语言 NLP
code: SQ
subtitle: 文本摘要、抽取与生成问答、文本蕴含校验及跨语言迁移。涵盖模型、指标、默认值与常见失效。
hue: 285
sources: phases/05-nlp-foundations-to-advanced/12-text-summarization, phases/05-nlp-foundations-to-advanced/13-question-answering, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment
source_hash: 452c3d3b36b29868
---

## 带 NLI 门禁的有据问答
type: architecture
from: phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

```arch
node | q | 1,1 | 问题 | | client
node | retr | 2,1 | 检索器 | Top-k 段落 | process
node | read | 3,1 | 阅读器 | 跨度或 LLM 生成 | model
node | nli | 4,1 | NLI 校验 | 上下文蕴含答案? | model
node | corpus | 2,2 | 语料库 | BM25/稠密/混合 | store
node | out | 4,2 | 最终答案 | 或回答我不知道 | client
edge | q | retr |
edge | corpus | retr | 检索
edge | retr | read | 段落
edge | read | nli | 答案
edge | nli | out | 蕴含校验
```

## 代码中的任务函数
type: task-table
span: 2
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/code/main.py, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

| 任务 | 代码 |
|---|---|
| 抽取式摘要 | `textrank(text, top_k=3, damping=0.85, iterations=50, epsilon=1e-4)` |
| 生成式（抽象）摘要 | `pipeline("summarization", model="facebook/bart-large-cnn")` |
| 生成控制长度的摘要 | `summarizer(article, max_length=120, min_length=60, do_sample=False)` |
| 带词干还原的 ROUGE | `rouge_scorer.RougeScorer(["rouge1", "rouge2", "rougeL"], use_stemmer=True)` |
| 抽取式问答 | `pipeline("question-answering", model="deepset/roberta-base-squad2")` |
| 允许返回空答案（拒答） | 向流水线调用传入 `handle_impossible_answer=True` |
| SQuAD 评测指标 | `exact_match(pred, gold)` 与 `token_f1(pred, gold)` |
| 零样本主题分类 | `zs(text, candidate_labels=labels)` |

## SQuAD 文本归一化
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/13-question-answering/code/main.py

```python
def normalize(text):
    text = text.lower()
    text = re.sub(r"\b(a|an|the)\b", " ", text)  # 去除英文冠词
    text = re.sub(r"[^\w\s]", " ", text)         # 去除标点符号
    return " ".join(text.split())

exact_match("June 29th, 2007", "June 29, 2007")  # 0.0
token_f1("June 29th, 2007", "June 29, 2007")     # 0.67
token_f1("29 June 2007", "June 29, 2007")        # 1.00，但 EM 为 0
refusal_from_score(top_retrieval_score, threshold=0.3)  # 返回 True 表示拒答
```

## TextRank 分步流程
type: flow
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/code/main.py, phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md

1. **Split**: `sentence_split` 按 `.`、`!`、`?` 分句；句子太少时直接全部返回。
2. **Graph**: `similarity` 以词重叠除以两句长度对数之和计算边权。
3. **Iterate**: 每句得分更新为 `1 - damping` 加上经阻尼加权的邻居得分。
4. **Stop**: 当最大变化量低于 `epsilon` 或达到 `iterations` 轮时停止。
5. **Output**: 选出得分最高的 `top_k` 句，按原文档先后顺序输出。

## 评估指标体系
type: concepts
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/code/main.py

- **ROUGE-1 / ROUGE-2**: 与参考摘要之间的一元词（Unigram）和二元词（Bigram）重叠度。
- **ROUGE-L**: 最长公共子序列重叠；40 分算优秀，50 分极佳。
- **EM**: 归一化后的精确匹配率，未完全匹配即记 0 分。
- **Token F1**: 基于词元重叠的 $F_1 = \frac{2PR}{P + R}$，给予部分匹配得分。
- **BERTScore**: 上下文嵌入相似度，建议与 ROUGE 并列汇报。
- **G-Eval**: 带思维链的 LLM 裁判，与人类评价约 80% 一致。
- **实体级 F1**: 仅出现在摘要中而原文没有的实体高度可疑。
- **RAGAS**: 涵盖忠实度、答案相关性、上下文精确率与上下文召回率四维指标。

## 常见问答
type: qa
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

- **选抽取式还是生成式摘要？** 新闻、医疗、法律与金融文本选抽取式；生成式必须加事实性校验。
- **零样本分类如何借助 NLI 工作？** 把每个候选标签写成假设句，选出蕴含概率最高的标签。
- **跨语言迁移选哪种源语言？** 优先试同语族的高资源近亲语言，例如印度诸语首选印地语。
- **为什么要分语种统计准确率？** 总体均值会掩盖低资源长尾语种的严重退化。
- **RAGAS 需要标准答案（Gold）吗？** 不需要，它可在无参考答案时评估四个维度。

## 实践提示
type: tips
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

- 计算 ROUGE 时务必开启词干还原，否则 `"running"` 与 `"run"` 无法匹配。
- 同时汇报 ROUGE-L、BERTScore 与 G-Eval，并用 50–100 条人工标注摘要做校准。
- 明确要求模型仅依据上下文作答，信息不足时直接回答“我不知道”。
- 使用 QA 流水线时务必检查其返回的 `score` 置信度字段。
- 上线零样本分类前，先用 100 条人工标注样本做一次健全性验证。
- 输入超出上下文窗口时采用分块 Map-Reduce，不要粗暴截断。

## NLI 与忠实度校验
type: annotated-code
lang: python
from: phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

```python
nli = pipeline("text-classification",
               model="facebook/bart-large-mnli",
               top_k=None)                       # 返回全部三个类别得分
result = nli({"text": premise, "text_pair": hypothesis})[0]
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
result = zs(text, candidate_labels=labels)       # 标签按得分从高到低排序

def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold           # 上下文蕴含并支撑该论断
```

## 故障排查
type: troubleshooting
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 摘要凭空出现 "John Brown" | 生成式摘要发生实体替换 | 标记并拦截未在原文出现的实体 |
| "25,000" 被改写成 "25 million" | 数值发生漂移 | 改用抽取式摘要或加事实性门禁 |
| 无解问题仍返回了某段跨度 | 默认忽略空答案置信度 | 设置 `handle_impossible_answer=True` |
| 阅读器表现看似很差 | 检索器未能召回包含答案的段落 | 单独衡量 Top-`k` 检索召回率 |
| 仅看假设句就能猜对 ~60% | "not"、"never" 等词泄露了标签 | 设立仅假设基线并引入 ANLI 评测 |
| 长前提上 F1 暴跌 20+ 分 | 使用了句子级 NLI 模型 | 换用 DocNLI 训练的文档级模型 |
| 零样本准确率波动 10+ 个点 | 对假设模板措辞过于敏感 | 调优 `hypothesis_template` 模板 |
| 印地语输出隐约不对劲 | 每词切出 3–5 倍词元 | 检查分词膨胀率（Fertility）与 `byte_fallback=True` |

## 默认值与关键数字
type: defaults
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/code/main.py, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| TextRank `damping` | 0.85 | PageRank 经典阻尼系数 |
| TextRank `iterations` | 50 | 变化低于 `epsilon` 1e-4 时提前停止 |
| BART `max_length` | 120 | 常配合 `min_length=60` 使用 |
| 拒答阈值 `threshold` | 0.3 | 最高检索分低于此值即拒答 |
| `is_faithful` 阈值 | 0.5 | 蕴含得分须高于该阈值 |
| 少样本迁移示例数 | 100-500 | 目标语言样本数，可达英文 95–98% 效果 |
| `learning_rate` | 2e-5 | 学习率过高会破坏跨语言对齐 |
| `num_train_epochs` | 5 | 适合 100–500 条样本的安全轮数 |

## 术语缩写
type: glossary
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

- **ROUGE**: Recall-Oriented Understudy for Gisting Evaluation，基于 N-gram 与 LCS 重叠的摘要指标。
- **SQuAD**: 斯坦福问答数据集，使用 EM 与 F1 指标。
- **NLI**: 自然语言推理（Natural Language Inference），判定蕴含、矛盾或中立三类关系。
- **RTE**: 文本蕴含识别（Recognizing Textual Entailment），NLI 的早期名称。
- **MultiNLI**: 涵盖 10 种文体的 43.3 万对语料，标准 NLI 训练语料库。
- **ANLI**: 对抗性 NLI，由人工专门构造用于击破模型的难例。
- **XLM-R**: 在 CommonCrawl 上训练的 100 语种 RoBERTa；Base 270M，Large 550M。
- **NLLB**: No Language Left Behind，覆盖 200 种语言（含 55 种低资源语言）。

## 模型选型清单
type: command-table
from: phases/05-nlp-foundations-to-advanced/12-text-summarization/docs/en.md, phases/05-nlp-foundations-to-advanced/13-question-answering/docs/en.md, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/21-nli-textual-entailment/docs/en.md

| 模型标识 | 适用任务 |
|---|---|
| `facebook/bart-large-cnn` | 英文新闻 3–5 句摘要 |
| `google/pegasus-pubmed` | 学术论文摘要生成 |
| `philschmid/bart-large-cnn-samsum` | 对话记录摘要 |
| `deepset/roberta-base-squad2` | 从给定段落抽取答案跨度 |
| `facebook/bart-large-mnli` | 轻量级零样本分类与 NLI |
| `cross-encoder/nli-deberta-v3-base` | 适合边缘或低延迟的快速 NLI |
| `joeddav/xlm-roberta-large-xnli` | 多语言零样本分类 |
| `facebook/nllb-200-distilled-600M` | 支持 200 种语言的机器翻译 |
