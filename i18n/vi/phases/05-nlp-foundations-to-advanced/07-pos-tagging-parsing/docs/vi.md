# 词性标注与句法解析(POS Tagging và Syntactic Parsing)

> 语法 từng không được coi trọng, sau đó mỗi dòng LLM 流水线都需要验证结构化提取, nó lại trở lại.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Vấn đề)

第01 课提到,词形还原 (Lemmatization) cần词性标签──不知道 `running`Đó là từ, từ hình thức để trả lại.`run`; không biết `better`là形容词,就无法恢复为`good`

Đây là một phần của các bài học được phân tích trong các bài học khác nhau, trong đó có các bài học về ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ, ngôn ngữ

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树 (Dependency tree)──LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

Những giá trị cần nắm bắt.

## 概念(The Concept)

**词性标注（POS tagging）**为每个词元标注语法类别──**Penn Treebank（PTB）**标签集是英语默认选择,共 36标签,区分之细可能让普通读者觉得繁:`NN`Vì một số từ,`NNS`Vì vậy,`NNP`Vì một số đặc biệt,`VBD`Vì động từ quá khứ,`VBZ`为第三人称单数现在时动词,等等等.**通用依存（Universal Dependencies，UD）**标签集粒度更粗, có 17 标签, và không liên quan đến ngôn ngữ, đã trở thành lựa chọn được chọn trong các công việc跨语言.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**生成一棵树, có hai hình thức chính:

- **成分句法解析（Constituency parsing）。**Nên từ ngắn gọn, động từ ngắn gọn, từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ.
- **依存句法解析（Dependency parsing）。**Mỗi từ có một từ trung tâm phụ thuộc vào nó (đọc từ đầu),并以语法关系标记──输出一棵树,每条边是(中心词,依赖词,关系) 三元组──

依解析在2010年代胜出, vì nó có thể tự nhiên biến đổi thành các ngôn ngữ khác nhau, đặc biệt là tự do từ ngữ.

```
running 是 ROOT
cats 是 running 的 nsubj
were 是 running 的 aux
at 是 running 的 prep
3pm 是 at 的 pobj
```

```figure
pos-tagger
```

```figure
dependency-arcs
```

## 动手实现(Construit It)

### 步骤 1: 频率最高标签基线(Từ điểm gốc thẻ thường xuyên nhất)

Đài đánh dấu từ dễ sử dụng nhất: cho mỗi từ dự đoán nó là các nhãn đối phó thường xuyên nhất trong tập luyện.

```python
from collections import Counter, defaultdict


def train_mft(train_examples):
    word_tag_counts = defaultdict(Counter)
    all_tags = Counter()
    for tokens, tags in train_examples:
        for token, tag in zip(tokens, tags):
            word_tag_counts[token.lower()][tag] += 1
            all_tags[tag] += 1
    word_best = {w: c.most_common(1)[0][0] for w, c in word_tag_counts.items()}
    default_tag = all_tags.most_common(1)[0][0]
    return word_best, default_tag


def predict_mft(tokens, word_best, default_tag):
    return [word_best.get(t.lower(), default_tag) for t in tokens]
```

Trong Brown 语料库, tỷ lệ chính xác của cơ sở này là khoảng 85%.

### 步骤 2:二元 HMM 标注器(Bigram HMM tagger)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

Sử dụng hai bảng: chuyển đổi tỷ lệ, tức là tỷ lệ xác suất của các thẻ hiện tại trong thời gian đặt dấu; phát triển tỷ lệ, tức là tỷ lệ xác suất của các từ trong thời gian đặt dấu.

```python
import math


def train_hmm(train_examples, alpha=0.01):
    transitions = defaultdict(Counter)
    emissions = defaultdict(Counter)
    tags = set()
    vocab = set()

    for tokens, ts in train_examples:
        prev = "<BOS>"
        for token, tag in zip(tokens, ts):
            transitions[prev][tag] += 1
            emissions[tag][token.lower()] += 1
            tags.add(tag)
            vocab.add(token.lower())
            prev = tag
        transitions[prev]["<EOS>"] += 1

    return transitions, emissions, tags, vocab


def log_prob(table, given, key, smooth_denom, alpha):
    return math.log((table[given].get(key, 0) + alpha) / smooth_denom)


def viterbi(tokens, transitions, emissions, tags, vocab, alpha=0.01):
    tags_list = list(tags)
    n = len(tokens)
    V = [[0.0] * len(tags_list) for _ in range(n)]
    back = [[0] * len(tags_list) for _ in range(n)]

    for j, tag in enumerate(tags_list):
        em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
        tr_denom = sum(transitions["<BOS>"].values()) + alpha * (len(tags_list) + 1)
        tr = log_prob(transitions, "<BOS>", tag, tr_denom, alpha)
        em = log_prob(emissions, tag, tokens[0].lower(), em_denom, alpha)
        V[0][j] = tr + em
        back[0][j] = 0

    for i in range(1, n):
        for j, tag in enumerate(tags_list):
            em_denom = sum(emissions[tag].values()) + alpha * (len(vocab) + 1)
            em = log_prob(emissions, tag, tokens[i].lower(), em_denom, alpha)
            best_prev = 0
            best_score = -1e30
            for k, prev_tag in enumerate(tags_list):
                tr_denom = sum(transitions[prev_tag].values()) + alpha * (len(tags_list) + 1)
                tr = log_prob(transitions, prev_tag, tag, tr_denom, alpha)
                score = V[i - 1][k] + tr + em
                if score > best_score:
                    best_score = score
                    best_prev = k
            V[i][j] = best_score
            back[i][j] = best_prev

    last_best = max(range(len(tags_list)), key=lambda j: V[n - 1][j])
    path = [last_best]
    for i in range(n - 1, 0, -1):
        path.append(back[i][path[-1]])
    return [tags_list[j] for j in reversed(path)]
```

HMM ở Brown đạt khoảng 93% tỷ lệ chính xác.`DET NOUN`常见, và `NOUN DET`- Tôi thấy.

### 步骤 3:现代标注器为何更好(Tại sao các tagger hiện đại đánh bại điều này)

 Tỷ lệ chuyển và phát phát là rất cơ bản, không thể nắm bắt được `saw`Trong khi đó, tôi đã xem phim. Trong khi đó, tôi đã xem phim. Tôi đã xem phim. Tôi đã xem phim. Tôi đã xem phim. Tôi đã xem phim. Tôi đã xem phim. Tôi đã xem phim.

Hạn chế trên nhiệm vụ này được quyết định bởi người tham gia phân biệt. tỷ lệ đồng thuận của người tham gia nhân tạo tại Penn Treebank là khoảng 97%.

### 步骤 4: phụ thuộc phân tích概述

Từ phân tích hoàn toàn thực hiện phụ thuộc vượt ra ngoài phạm vi của bài học, các nhà giáo dục cần phải hiểu hai loại phương pháp truyền thống:

- **基于转移（Transition-based）**Các phân tích viên, như arc-eager、arc-standard, tương tự như chuyển进归约(Shift-reduce) phân tích viên:读取词元,移进,再通过创建弧的归约动作处理。贪心解码速度快──经典实现是MaltParser,现代神经版本是陈与曼宁的转移式解析器──
- **基于图（Graph-based）**Các máy phân tích, như Eisner 算法、Dozat-Manning 双仿射(Biaffine) mô hình,为所有可能的中心词依词边评分,再选择最大生成树 (tối đa cây trải dài) ⋅速度较慢,但准确率更高──

多数应用工作直接调用空间:

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running at 3pm.")
for token in doc:
    print(f"{token.text:10s} tag={token.tag_:5s} pos={token.pos_:6s} dep={token.dep_:10s} head={token.head.text}")
```

```
The        tag=DT    pos=DET    dep=det        head=cats
cats       tag=NNS   pos=NOUN   dep=nsubj      head=running
were       tag=VBD   pos=AUX    dep=aux        head=running
running    tag=VBG   pos=VERB   dep=ROOT       head=running
at         tag=IN    pos=ADP    dep=prep       head=running
3pm        tag=NN    pos=NOUN   dep=pobj       head=at
.          tag=.     pos=PUNCT  dep=punct      head=running
```

Từ dưới đến trên đọc `dep`列,句子的语法结构已清楚了──

## 实际应用( Sử dụng nó)

Các sản xuất NLP 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(`en_core_web_sm`- `md`- `lg`- `trf`):快速、准确,与分词、NER、词形还原集成──`token.tag_`Đó là Penn 标签,`token.pos_`标签:`token.dep_`Đó là sự phụ thuộc.
- **Stanford NLP（stanza）**Dự án tiếp theo của CoreNLP của Stanford, đạt được mức độ tiên tiến nhất trên 60+ ngôn ngữ.
- **trankit**: dựa trên Transformer,UD 准确率高──
- **NLTK**- Có thể là:`pos_tag` 可用但较慢,较老,适合教学

### 2026 年仍然重要的用途 ((Khi điều này vẫn quan trọng vào năm 2026)

- **词形还原（Lemmatization）。**第01 课  正确恢复原词形就需要词性,一直如此──
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子 tuân thủ语法约束,如主谓一致、必修语──
- **基于方面的情感分析（Aspect-based sentiment）。**依解析告诉你哪个形容词修饰哪个名词──
- **查询理解（Query understanding）。** phim đạo diễn bởi Wes Anderson với Bill Murray(Wes Anderson 执导、Bill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**UD 标签和依赖与语言无关, do đó có thể thực hiện phân tích cấu trúc mô hình không có mô hình đối với ngôn ngữ mới.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典, vẫn có thể hoàn thành hơn dự kiến.

## 交付成果(Ship It)

保存为 `outputs/skill-grammar-pipeline.md`- Có thể là:

```markdown
---
name: grammar-pipeline
description: 为下游 NLP 任务设计传统词性（POS）与依存（Dependency）流水线。
version: 1.0.0
phase: 5
lesson: 07
tags: [nlp, pos, parsing]
---

根据下游任务（信息提取、改写验证、查询分解、词形还原），输出：

1. 标签集：纯英语旧流水线用 Penn Treebank，多语言或跨语言用 Universal Dependencies。
2. 库：多数生产场景用 spaCy，学术级多语言用 stanza，追求最高 UD 准确率用 trankit。给出具体模型 ID。
3. 集成模式：展示 3-5 行调用库并使用所需属性（`.pos_`、`.dep_`、`.head`）的代码。
4. 待测失效情况：名词与动词歧义（`saw`、`book`、`can`）及介词短语附着歧义（PP-attachment ambiguity）是经典陷阱。抽取 20 个输出人工检查。

拒绝推荐自行编写解析器。从零构建解析器是研究项目，不是应用任务。对使用词性标签却不处理大小写变体的流水线，指出其脆弱性。
```

## 练习(Các bài tập)

1. **简单。**Trong các bài viết nhỏ, tỷ lệ xác thực của các câu được ghi lại, xác nhận khoảng 85% kết quả.
2. **中等。**训练上述二元 HMM, báo cáo từng nhãn hiệu xác định tỷ lệ và tỷ lệ triệu hồi. HMM dễ nhất để nhầm lẫn?
3. **困难。**Sử dụng không gian  dựa phân tích từ 1000 câu mẫu提取主语动词宾语三元组, được đánh giá trên 50 个工标注三元组.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/): từ tính và phân tích quyền lực
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): đa ngôn ngữ phân tích máy sử dụng của跨语言标签集与树库集合。
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features)- Có thể là:`Token`☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf): thúc đẩy các máy phân tích thần kinh vào các bài luận chính.
