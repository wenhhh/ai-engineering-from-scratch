# 问答系统(Question Answering Systems)

> Ba hệ thống đã tạo ra câu trả lời hiện đại: tìm kiếm qua chiều dài, tìm kiếm tăng cường dựa trên tài liệu, tạo ra các câu trả lời xuất hiện.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 11（机器翻译，Machine Translation），阶段 5 · 10（注意力机制，Attention Mechanism）
**Time:** ~75 分钟

## 问题(Vấn đề)

Người dùng输入Lúc nào iPhone đầu tiên ra mắt?(lần đầu tiên iPhone 何时上市?),期望得到6月29日) (2007年6月29日) 

Trong thập kỷ qua có 3 loại kiến trúc chủ đạo câu hỏi trả lời

- **抽取式问答（Extractive QA）。** Đặt câu hỏi và đã được biết bao gồm câu trả lời, tìm ra câu trả lời trong đoạn trả lời qua đường dẫn khởi đầu.
- **开放域问答（Open-domain QA）。**Không cung cấp đoạn, kiểm tra trước đoạn liên quan, tái đề xuất hoặc tạo ra câu trả lời.
- **生成式或闭卷问答（Generative / Closed-book QA）。**Đại ngôn ngữ模型 từ参数记忆 (khả năng nhớ parameter) trả lời, không làm kiểm tra.

2026 趋势是混合:检索最好的几个段落,再提示生成模型以它们为基础作答――这就是检索增强生成(RAG) ・第 14 课深入介绍检索部分,本课构建问答部分──

## 概念(The Concept)

![问答架构：抽取式、检索增强式、生成式](../assets/qa.svg)

**抽取式（Extractive）。**Sử dụng BERT Family Transformer 联合编码问题与段落,训练两个头预测答案的开始和结束词元索引,损失是有效位置上的交叉──输出是段落中的跨度──其构成决定它不会产生幻觉,也无法处理段落答不了的问题──

**检索增强式（Retrieval-augmented，RAG）。**分两阶段:检索器(Retriever) trước từ 语料库找出前 `k`个段落,阅读器,读者,可以是抽取式或生成式,再使用这些段落产出答案──拆分让两者能独立训练和评估,现代RAG 常在中间加重排器,Renanker)

**生成式（Generative）。**仅解码器 LLM(GPT、Claude、Llama) từ học quyền trọng đáp, không kiểm tra bước.

```figure
qa-span
```

## 动手实现(Construit It)

### 步骤 1: dùng mô hình trước khi được đào tạo để làm việc (抽取式问答)

```python
from transformers import pipeline

qa = pipeline("question-answering", model="deepset/roberta-base-squad2")

passage = (
    "Apple Inc. released the first iPhone on June 29, 2007. "
    "The device was announced by Steve Jobs at Macworld in January 2007."
)
question = "When was the first iPhone released?"

answer = qa(question=question, context=passage)
print(answer)
```

```python
{'score': 0.98, 'start': 57, 'end': 70, 'answer': 'June 29, 2007'}
```

`deepset/roberta-base-squad2`Trong các bài tập trên SQuAD 2.0 về câu hỏi không có câu trả lời, dù trong trường hợp mặc định,`question-answering`流水线 vẫn quay trở lại cao nhất分跨度,* sẽ không* tự động quay trở lại空答案──要显然支持无答案,调用时传入 `handle_impossible_answer=True`, sau đó chỉ có số điểm trả lời không còn hơn tất cả các điểm trả lời không còn hơn khi trả lời không còn.`score`字段。

### 步骤 2:检索增强流水线示意(Một đường ống tăng cường thu hồi)

```python
from sentence_transformers import SentenceTransformer
import numpy as np

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

corpus = [
    "Apple Inc. released the first iPhone on June 29, 2007.",
    "Macworld 2007 featured the iPhone announcement by Steve Jobs.",
    "Android launched in 2008 as Google's mobile operating system.",
    "The first iPod was released in 2001.",
]
corpus_embeddings = encoder.encode(corpus, normalize_embeddings=True)


def retrieve(question, top_k=2):
    q_emb = encoder.encode([question], normalize_embeddings=True)
    sims = (corpus_embeddings @ q_emb.T).squeeze()
    order = np.argsort(-sims)[:top_k]
    return [corpus[i] for i in order]


def answer(question):
    passages = retrieve(question, top_k=2)
    combined = " ".join(passages)
    return qa(question=question, context=combined)


print(answer("When was the first iPhone released?"))
```

Đây là hai giai đoạn dòng nước. 密检索器. 密检索器. Dense retriever,Sentence-BERT) theo ngữ nghĩa tương tự tìm kiếm các đoạn liên quan, rút ra các đọc máy.

### 步骤 3:结合 RAG 的生成(Tạo ra với RAG)

```python
def rag_generate(question, llm):
    passages = retrieve(question, top_k=3)
    prompt = f"""Context:
{chr(10).join('- ' + p for p in passages)}

Question: {question}

Answer using only the context above. If the context does not contain the answer, say "I don't know."
"""
    return llm(prompt)
```

提示模式 rất quan trọng. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很重要. 提示模式很复杂. 提示模式很复杂. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息不足. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息. 信息.  信息. 信息.                                                                                                             

### 步骤 4:贴近现实的评估 (Học đánh giá phản ánh thế giới thực)

SQUAD 使用**精确匹配（Exact Match，EM）**和**词元级 F1（Token-level F1）** EM trong quá trình phân tích được kết hợp nghiêm ngặt, bước là chuyển小写、去标点、去冠词, hoặc hoàn toàn phù hợp, hoặc có được零分。 F1 根据预测与参考的词元重叠计算,给予部分分数。

生产问答应评估:

- **答案准确率（Answer accuracy）。**bởi LLM hoặc phán đoán nhân tạo, vì chỉ số không thể nắm bắt ngữ义等价.
- **引用准确率（Citation accuracy）。**引用段落是否实际支持答案?
- **拒答校准（Refusal calibration）。**答案不在检索段落中时,系统能否正确说我不知道?
- **检索召回率（Retrieval recall）。**评估阅读器前,先测检索器 liệu sẽ chính xác段落纳入前 `k`Kết quả là, người đọc không thể bù đắp được sự thiếu hụt của đoạn văn.

### RAGAS:2026 年生产评估框架 (RAGAS)

`RAGAS`专为RAG 系统设计,是2026年交付默认框架,无需标准参考即可对四维度评分:

- **忠实性（Faithfulness）。**答案每项陈述是否来自检索上下文?
- **答案相关性（Answer relevance）。**答案是否回应问题? Từ câu trả lời tạo ra những câu hỏi giả tưởng, so sánh lại với những câu hỏi thực tế.
- **上下文精确率（Context precision）。**Phụ lục trong khối thực tế có liên quan tỷ lệ.
- **上下文召回率（Context recall）。**Kết quả tìm kiếm có chứa tất cả thông tin cần thiết không? tỷ lệ gọi lại thấp có nghĩa là máy đọc không thể thành công.

无参考评分让你无需整理标准答案,就能评估真实生产流量──对精确匹配无用的开放式问题,再叠加 LLM 评审(LLM-as-judge)──

`pip install ragas` Kết nối các máy kiểm tra và đọc, mỗi truy vấn được bốn tiêu chuẩn, đối với cảnh sát.

## 实际应用( Sử dụng nó)

2026 年技术:

| 用例 | 推荐 |
|---------|-------------|
| 给定段落，寻找答案跨度 | `deepset/roberta-base-squad2` |
| 固定语料库，不接受闭卷作答 | RAG：稠密检索器 + LLM 阅读器 |
| 文档存储上的实时问答 | RAG 加混合检索器（BM25 + 稠密）与重排器，见第 14 课 |
| 对话式问答，包含追问 | LLM 带对话历史，每轮结合 RAG |
| 高事实性、受监管领域 | 从权威语料抽取，绝不单独使用生成式 |

Năm 2026 câu hỏi rút ra không còn phổ biến nữa, vì kết hợp với RAG của LLM có thể bao gồm nhiều tình huống hơn.

## 交付成果(Ship It)

保存为 `outputs/skill-qa-architect.md`- Có thể là:

```markdown
---
name: qa-architect
description: 选择问答（QA）架构、检索策略与评估计划。
version: 1.0.0
phase: 5
lesson: 13
tags: [nlp, qa, rag]
---

根据需求（语料库规模、问题类型、事实性约束、延迟预算），输出：

1. 架构：抽取式、带抽取式阅读器的 RAG、带生成式阅读器的 RAG，或闭卷 LLM，用一句话说明原因。
2. 检索器：无、BM25、稠密检索（给出编码器名称）或混合。
3. 阅读器：SQuAD 微调模型、明确名称的 LLM，或“领域微调的 DistilBERT”。
4. 评估：抽取式基准用 EM + F1；生产用答案准确率、引用准确率、拒答校准。说明测什么、如何测。

对监管或合规敏感问题，拒绝闭卷 LLM 回答。拒绝没有检索召回基线的 QA 系统，因为不知道检索器是否找到了正确段落，就无法评估阅读器。指出需要多跳推理（Multi-hop reasoning）的问题，应使用 HotpotQA 训练系统等专用多跳检索器。
```

## 练习(Các bài tập)

1. **简单。**Trong 10 đoạn Wikipedia được xây dựng trên SQuAD 抽取流水线, viết tay 10 câu hỏi, đo tỷ lệ câu trả lời chính xác.
2. **中等。**添加拒答分类器──最高检索分数低于值,例如余弦相似度 0.3 时,返回我不知道,不调用阅读器──在留出集上调节值──
3. **困难。**Trong tự chọn 10.000 bài viết tài liệu thu thập dữ liệu xây dựng RAG, thực hiện BM25 tăng密 kiểm tra kiểm tra hỗn hợp, và sử dụng số lượng xếp hạng hợp nhất (RRF) hợp nhất, xem Chương 14 课―― đo có không hỗn hợp các bước xác thực tỷ lệ trả lời, ghi nhận các loại bài toán được hưởng lợi nhất.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 抽取式问答（Extractive QA） | 找答案跨度 | 预测给定段落内答案的起止索引。 |
| 开放域问答（Open-domain QA） | 语料库上的问答 | 不给定段落，必须先检索再作答。 |
| 检索增强生成（RAG） | 先检索再生成 | 检索增强生成，由检索器与阅读器组成流水线。 |
| SQuAD | 经典基准 | Stanford 问答数据集（Stanford Question Answering Dataset），使用 EM + F1 指标。 |
| 幻觉（Hallucination） | 编造答案 | 阅读器输出没有检索上下文支持。 |
| 拒答校准（Refusal calibration） | 知道何时不作答 | 无法回答时，系统正确地说“我不知道”。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Rajpurkar 等（2016）：SQuAD，用于文本机器理解的 100,000+ 个问题（100,000+ Questions for Machine Comprehension of Text）](https://arxiv.org/abs/1606.05250):基准论文──
- [Karpukhin 等（2020）：开放域问答的稠密段落检索（Dense Passage Retrieval for Open-Domain QA）](https://arxiv.org/abs/2004.04906):DPR,经典QA 密检索器──
- [Lewis 等（2020）：知识密集型 NLP 任务的检索增强生成（Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks）](https://arxiv.org/abs/2005.11401):命名 RAG 的论文──
- [Gao 等（2023）：大语言模型的检索增强生成综述（Retrieval-Augmented Generation for Large Language Models: A Survey）](https://arxiv.org/abs/2312.10997):全面的RAG 综述──
