# 自然语言推断:文本含(自然语言推理 文本含义)

> t 含 h意味着人类读完 t 会认为 h 为真.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题问题问题

你建立了摘要器,它生成了摘要.

你建立了聊天机器,它回答了是.

你需要按主题分类 10,000 篇新闻,但没有训练标签.

三个问题都归约为自然语言推断`t`和假设`h`没有任何`h`是被被`t`含有与其矛盾,还是中立?

- **幻觉检查（Hallucination Check）：**`t`源文档,`h`摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`检索段落,`h`成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`文档`h`标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标签: 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标 标

因此,每个RAG 评估框架内部都带有NLI 模型.

## 概念:概念

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`其他`h`猫在子上含有只猫
- **矛盾（Contradiction）。**`t``h`猫在子上与没有猫的矛盾.
- **中立（Neutral）。**两方面都无法推断.

**并非逻辑蕴含（Logical Entailment）。**在NLI中,约翰他的狗含着约翰有一个只狗;但严格的阶段的逻辑只有在将所有权关系公认后才接受这一结论.

**数据集（Datasets）。**

- **SNLI**个人工标注句对,以图像描述为前提,领域狭窄.
- **MultiNLI**据悉,这项工作将在2026年完成.
- **ANLI**(2019) ・对抗式NLI(对抗性NLI) ・人类专门编写用于击败现有模型的样本,难度更高――
- **DocNLI、ConTRoL**文档长度的前提,测试多跳和长距离推断

**架构（Architecture）。**变压器 编码器                                                                                                              `[CLS] premise [SEP] hypothesis [SEP]`将`[CLS]`在MNLI上训练,在留出基准上评估,可以在分布式中句子上获得90%以上的准确率.

**通过 NLI 实现零样本。**给定档案和候选标签,将每个标签转换为假设,例如 这段关于体育的文本,计算各自的含概率并选择最大值.`zero-shot-classification`流水线背后的机制――

```figure
nli-router
```

## 动手实现(建立它)

### 步骤1:运行预训练 NLI 模型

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

生产 NLI 的开放默认选择是`facebook/bart-large-mnli`和 `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎ ◎

### 步骤 2:零样本分类(零射击分类)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是 这个例子是关于{标签}.,即 这个样本关于 {标签}──通过 `hypothesis_template`没有必要训练数据或微调,开箱即用.

### 步骤3:RAG 忠实性检查

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

这就是RAGAS忠实性的核心:将生成答案分解为原子主张,针对检查上下文检查每一个主张,报告被含比例.

### 步骤 4:手工实现NLI 分类器 (概念演示)

仅使用标准库实现的玩具示例见`code/main.py`通过词汇重叠和否定检测比较前提与假设.它无法与变压器模型竞争,但显示任务形态:输入两段文本,输出三分类标签,损失为`{entail, contradict, neutral}`交叉──

## 陷(陷)

- **仅假设捷径（Hypothesis-Only Shortcuts）。**在SNLI上,模型只看假设就能以60%的准确率预测标签,因为没有人从来没有等否定词与矛盾标签相关.
- **词汇重叠启发式（Lexical Overlap Heuristic）。**每个子序列都被含的子序列启动式能通过SNLI,但会在HANS/ANLI上失败.
- **文档长度退化（Document-Length Degradation）。**文档长度前提上的F1下降超过20点――长上下文应使用经过DocNLI训练的模型――
- **零样本模板敏感性（Template Sensitivity）。**这个例子是关于{标签}{标签} 话题是 {标签}等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**在一般英语上训练的法律,医学和科学文本需要SCINLI,MedNLI等领域的专业NLI模型.

## 实际应用 (使用它)

2026 年技术:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

2026年通用模式:NLI是文本理解的通用连接工具.只要需要判断是否支持B或是否与B矛盾,

## 交付成果(发送它)

保存为`outputs/skill-nli-picker.md`其他:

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

## 练习(练习)

1. **简单。**覆盖所有三类20个个人工业构建的前提,假设,标签`facebook/bart-large-mnli`测量准确率. 添加我没有吃蛋糕. 连同我吃蛋糕.
2. **中等。**在 100 个AG新闻标题上,比较零样本模板 `"This text is about {label}"`,我知道.`"The topic is {label}"`和 `"{label}"`报告准确率变化
3. **困难。**构建RAG 忠实检查器:原子主张分解,再逐主张执行NLI──在带有标准下面的50个RAG 生成答案上评估,对人工标签测量假阳性率和假阴性率──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(进一步阅读)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326)没有什么可做.
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426)许多人
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599)们都在着.
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161),我还没有说过.
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 年 NLI 主力模型──
