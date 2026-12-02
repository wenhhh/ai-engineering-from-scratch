# Naturalspruch:文本含(Natural Language Inference  Textural Entailment)

> t 含 h nghĩa là con người đọc xong t 会认为 h 为真――NLI nhiệm vụ là dự đoán 含、矛盾或中立―― bề mặt đơn giản, nhưng là một phần quan trọng của hệ thống sản xuất──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析 Sentiment Analysis）、阶段 5 · 13（问答 Question Answering）
**Time:** 约 60 分钟

## 问题(Vấn đề)

Bạn xây dựng một máy rút ngắn, nó tạo ra một bản rút ngắn... làm thế nào bạn biết không có ảo giác trong đó?

Bạn đã xây dựng chatbot, nó trả lời                                                                                                                                                                                                                                                          

Bạn cần phân loại 10.000 bài báo theo chủ đề, nhưng không có bài tập về thẻ. Bạn có thể sử dụng mô hình không?

三个问题都归归约为自然语言推断(Natural Language Inference,NLI)`t`和假设 `h`- Tôi không biết.`h` 是被 `t`含、与其矛盾,还是中立(无关)?

- **幻觉检查（Hallucination Check）：**`t`= 源文档,`h`= 摘要主张──不含 = 幻觉──
- **有依据的问答（Grounded QA）：**`t`= 检索段落,`h`= 生成答案──不含 = 编造──
- **零样本分类（Zero-Shot Classification）：**`t`= 文档,`h`= 用自然语言表述的标签, ví dụ:

Một nhiệm vụ, ba mục đích sản xuất. Vì vậy, mỗi RAG  đánh giá khung bên trong đều có mô hình NLI.

## 概念(The Concept)

![NLI：对前提与假设关系进行三分类](../assets/nli.svg)

**三个标签（Labels）。**

- **蕴含（Entailment）。**`t`→ `h`猫在子上 含有一个猫
- **矛盾（Contradiction）。**`t`→`h`猫在子上与没有猫矛盾──
- **中立（Neutral）。**Hai hướng đều không thể đoán được.

**并非逻辑蕴含（Logical Entailment）。**NLI là * tự nhiên * ngôn ngữ suy đoán, phán xét người đọc thông thường sẽ suy đoán gì, chứ không phải là logic nghiêm ngặt. Trong NLI, John  đã đưa ra câu lạc bộ của mình. John có một con chó.

**数据集（Datasets）。**

- **SNLI**(2015)──570k 个人工标注句对,以图像描述为前提,领域狭窄──
- **MultiNLI**(2017)── bao gồm 10 loại hình học tập 433k 个句对, là tiêu chuẩn đào tạo năm 2026 语料──
- **ANLI**(2019)── đối kháng NLI(NLI đối thủ)── loài người đặc biệt được viết để đánh bại các mô hình hiện có, khó khăn hơn.
- **DocNLI、ConTRoL**(20202021) ・文档长度的前提,测试多跳和长距离推断──

**架构（Architecture）。**Chuyển đổi 编码器(BERT、RoBERTa、DeBERTa)读取 `[CLS] premise [SEP] hypothesis [SEP]`,将 `[CLS]`Cụ thể được đưa vào 3 phân loại mềmmax. Trong MNLI trên đào tạo, trong việc đánh giá trên cơ sở, có thể đạt được tỷ lệ chính xác hơn 90% trên phân bố trong các câu.

**通过 NLI 实现零样本。**给定文档和候选标签,将每个标签转为假设, ví dụ:  文章关于体育,计算各自的含概率并选取最大值.`zero-shot-classification`Cơ chế sau dòng nước:

```figure
nli-router
```

## 动手实现(Construit It)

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

生产 NLI 的开放默认选择是`facebook/bart-large-mnli`和 `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli`❖ DeBERTa-v3 位居排行榜前列──

### 步骤 2:零样本分类(Tân loại Shot không)

```python
zs = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")

text = "The stock market rallied after the central bank cut interest rates."
labels = ["finance", "sports", "politics", "technology"]

result = zs(text, candidate_labels=labels)
print(result)
# {'labels': ['finance', 'politics', 'technology', 'sports'],
#  'scores': [0.92, 0.05, 0.02, 0.01]}
```

默认模板是 Đây là ví dụ về {label}.,即这个样本关于 {label}──通过 `hypothesis_template`Bản thân định nghĩa: Không cần phải tập dữ liệu hoặc điều chỉnh nhỏ, mở hộp即用:

### 步骤 3:RAG 忠实性检查(Trước kiểm tra sự trung thành)

```python
def is_faithful(answer, context, threshold=0.5):
    result = nli({"text": context, "text_pair": answer})[0]
    entail = next(s for s in result if s["label"] == "entailment")
    return entail["score"] > threshold
```

Đây là cốt lõi của RAGAS: sẽ tạo ra các câu trả lời chia thành các chủ đề nguyên tử, theo dõi các mục tiêu kiểm tra trên các mục tiêu kiểm tra, báo cáo được 含比例.

### 步骤 4: 手工实现 NLI 分类器 (nói ra mô hình)

Chỉ sử dụng các tiêu chuẩn để thực hiện ví dụ về đồ chơi`code/main.py`Từ khóa: thông qua từ ngữ重叠和否定检测比较前提与假设──它无法与Transformer 模型竞争, nhưng cho thấy hình thức nhiệm vụ:输入两段文本,输出三分类标签,损失为`{entail, contradict, neutral}`                                                                                                                                                                                                                                                              

## 陷(Thân thủng)

- **仅假设捷径（Hypothesis-Only Shortcuts）。**Trên SNLI, mô hình chỉ xem giả định có thể dự đoán nhãn hiệu với tỷ lệ chính xác khoảng 60%, vì không ai nhiều nhiều nhiều nhiều nhiều nhiên n từ n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n
- **词汇重叠启发式（Lexical Overlap Heuristic）。**Mỗi bộ phận được bắt đầu bằng SNLI, nhưng sẽ thất bại trên HANS/ANLI.
- **文档长度退化（Document-Length Degradation）。**句级 NLI 模型在文档长度前提上 F1 下降超过20点──长上下文应使用经过 DocNLI 训练的模型──
- **零样本模板敏感性（Template Sensitivity）。** Ví dụ này là về {label} {label}  Chủ đề là {label} 等不同措辞可能使准确率变化超过10点──需要调优模板──
- **领域不匹配（Domain Mismatch）。**MNLI trong các lĩnh vực tập luyện trên tiếng Anh phổ biến. Luật, Y khoa và khoa học cần các mô hình chuyên môn của NLI trong lĩnh vực SciNLI, MedNLI và các lĩnh vực khác.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 用例 | 模型 |
|---------|-------|
| 通用 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 快速 / 边缘场景 | `cross-encoder/nli-deberta-v3-base` |
| 轻量零样本分类 | `facebook/bart-large-mnli` |
| 文档级 NLI | `MoritzLaurer/DeBERTa-v3-large-mnli-fever-anli-ling-wanli` |
| 多语言 | `MoritzLaurer/multilingual-MiniLMv2-L6-mnli-xnli` |
| RAG 幻觉检测 | RAGAS / DeepEval 内的 NLI 层 |

Mô hình chung năm 2026: NLI là công cụ kết nối chung để hiểu văn bản. Nếu cần quyết định liệu A có ủng hộ B hoặc A có không và B 矛盾, trước khi tăng một lần LLM 调用, hãy xem xét trước NLI.

## 交付成果(Ship It)

保存为 `outputs/skill-nli-picker.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong bao gồm tất cả ba loại 20 cơ sở xây dựng công nghiệp cá nhân giả định 标签`facebook/bart-large-mnli`, đo tỷ lệ chính xác.                                                                                                                                                                                                                                                            
2. **中等。**Trong 100 个 AG News 标题, so sánh零样本模板 `"This text is about {label}"``"The topic is {label}"`和 `"{label}"`, báo cáo tỷ lệ thay đổi
3. **困难。**Construction RAG trustworthiness tester: Atomic Proposal to decompose, re-post-proposal to execute NLI;; được đánh giá trên 50 ứng dụng RAG sinh ra trên tiêu chuẩn bên dưới, so với các nhãn nhân tạo đo tỷ lệ dương tính giả và tỷ lệ âm tính giả;;

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| NLI | 自然语言推断（Natural Language Inference） | 对前提—假设关系进行三分类。 |
| RTE | 文本蕴含识别（Recognizing Textual Entailment） | NLI 的旧称，任务相同。 |
| 蕴含（Entailment） | “t 推出 h” | 给定 t，普通读者会认为 h 为真。 |
| 矛盾（Contradiction） | “t 排除 h” | 给定 t，普通读者会认为 h 为假。 |
| 中立（Neutral） | “未定” | 从 t 到 h 在任一方向上都无法推断。 |
| 零样本分类（Zero-Shot Classification） | 用 NLI 分类 | 将标签表述为假设，选择最大蕴含概率。 |
| 忠实性（Faithfulness） | 答案有支持吗？ | 对检索上下文与生成答案执行 NLI。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Bowman 等（2015）：用于学习自然语言推断的大型标注语料（A large annotated corpus for learning natural language inference）](https://arxiv.org/abs/1508.05326):SNLI。
- [Williams、Nangia、Bowman（2017）：通过推断理解句子的广覆盖挑战语料（A Broad-Coverage Challenge Corpus for Sentence Understanding through Inference）](https://arxiv.org/abs/1704.05426):MultiNLI。
- [Nie 等（2019）：对抗式 NLI（Adversarial NLI）](https://arxiv.org/abs/1910.14599):ANLI 基准。
- [Yin、Hay、Roth（2019）：零样本文本分类基准评估（Benchmarking Zero-shot Text Classification）](https://arxiv.org/abs/1909.00161):将 NLI 用作分类器。
- [He 等（2021）：DeBERTa：采用解耦注意力的解码增强 BERT（DeBERTa: Decoding-enhanced BERT with Disentangled Attention）](https://arxiv.org/abs/2006.03654):2026 năm NLI 主力模型──
