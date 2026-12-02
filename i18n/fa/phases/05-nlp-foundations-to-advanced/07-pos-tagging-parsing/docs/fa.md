# 词性标注与句法解析(POS Tagging و Syntactic Parsing)

> زبان زبان یک بار مورد توجه قرار نمی گیرد، بعد هر رشته LLM 流水线都需要验证结构化提取,

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(مشکل)

第01 课提到,词形还原(Lemmatization) نیاز به词性标签──不知道 `running`کلمه ی حرکت، کلمه ی شکل بازگردانده شده`run`؛ نمی دونم`better`"ابو" ، "بالعبور"`good`

این جمله پشت سر یک کل بخش زیر است. واژه ی برچسب گذاری. بخش از گفتار. برچسب گذاری. پوز) توزیع语法类别.句法解析. ترکیب تجزیه و تحلیل. بازیابی درخش ساختۀ جملات.

应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树 () .LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

این ارزش ها را باید در اختیار داشته باشید.

## مفهوم

**词性标注（POS tagging）**برای هر کلمه ای که در زبان است**Penn Treebank（PTB）**برچسب ها مجموعه ای از برچسب ها است که در زبان انگلیسی به طور کلی انتخاب شده است.`NN`به خاطر تعداد نامها`NNS`به خاطر تعداد نام ها`NNP`به خاطر چند کلمه`VBD`به خاطر حرف گذشته`VBZ`برای سومین نفر به نام "单数现在时动词" و غیره**通用依存（Universal Dependencies，UD）**برچسب ها جمع بندی شده اند، با 17 برچسب، و بدون ارتباط با زبان، تبدیل به یک انتخاب متفق در میان زبان های مختلف شده است.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**یک درخت به صورت دو نوع است:

- **成分句法解析（Constituency parsing）。**ناو词短语、动词短语、介词短语相互嵌套──输出由非终结类别(NP、VP、PP) ساخت درخت,词是叶节点──
- **依存句法解析（Dependency parsing）。**هر کلمه یک کلمه مرکزی دارد که به آن وابسته است (→ "تکید" و "تکید")

依存解析 در سال 2010 به طور طبیعی به زبان های مختلف، به ویژه آزادی کلمه آغاز شد.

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

## 动手实现(بنیادش کنید)

### 步骤 1: بالاترین频标签基线(در اکثر موارد با برچسب های پایه)

ساده ترین برچسب قابل استفاده: برای هر کلمه پیش بینی می کند که در تمرین ها به طور معمول در نظر گرفته می شود.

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

در کتاب زبان قهوه ای، این نرخ دقیق حدود 85٪ است.

### 步骤 2:二元 HMM 标注器(Bigram HMM tagger)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

استفاده از دو جدول: انتقال احتمال، یعنی احتمال یک برچسب در زمان مشخص شدن؛ احتمال ارسال، یعنی احتمال یک برچسب در زمان مشخص شدن.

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

HMM در سطح قهوه ای به میزان 93% رسید. از 85٪ تا 93٪ افزایش عمدتا از احتمال انتقال:模型学会`DET NOUN`常见، و `NOUN DET`-فقط ببین

### 步骤 3:现代标注器为何更好(چرا تاگرهای مدرن این را شکست می دهند)

احتمال انتقال و انتشار هم محلی است و نمی توان آن را گرفت.`saw`در میان این موارد، CRF می تواند به 97 درصد برسد، BiLSTM-CRF یا Transformer می تواند به 98 درصد برسد.

محدوده بالا این وظیفه توسط نشان دهنده تقسیم بندی شده است. نرخ توافق در Penn Treebank در مورد 97% است. بیش از 98% از مدل ها ممکن است در مجموعه آزمون های بیش از حد مناسب باشد.

### 步骤 4: وابسته解析概述

از صفر کامل به تحقق وابسته به تجزیه و تحلیل فراتر از این دوره، آموزش و پرورش

- **基于转移（Transition-based）**در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال، در حال حاضر، در حال، در حال حاضر، در حال حاضر، در حال حاضر، در حال، در حال حاضر، در حال حاضر، در حال حاضر، در
- **基于图（Graph-based）**از راه حلگرها مانند آیسنر 算法、دوزات-منینگ 双仿射(بیافین) مدل، برای همه ممکن است مرکز کلمه وابسته کلمه边评分,再选择最大生成树 (最大生成树) ٬ حداکثر امتداد درخت) ٬ سرعت کندتر, اما准确率 بالاتر٬٬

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

از پایین تا بالا مطالعه`dep`列,句子的语法结构已经清楚了──

## 实际应用(استفاده کنید)

در هر تولید NLP 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(`en_core_web_sm`-`md`-`lg`-`trf`):快速、准确,与分词、NER、词形还原集成。`token.tag_`اینم یه "پین"`token.pos_`标签:`token.dep_`این وابسته است.
- **Stanford NLP（stanza）**: پروژه بعدی CoreNLP استانفورد، در 60+ زبان به سطح پیشرفته دست یافت
- **trankit**بر اساس ترانسفورم، نرخ رسيدن به ديگر
- **NLTK**:`pos_tag`可用但较慢、较旧,适合教学

### سال 2026 هنوز هم کاربرد مهم است ((که هنوز در سال 2026) مهم است)

- **词形还原（Lemmatization）。**第1 课要正确恢复原词形就需要词性,一直如此――
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子遵守语法约束,如主谓一致、必修饰语。
- **基于方面的情感分析（Aspect-based sentiment）。**依存解析 به شما میگه کدام یک از اسم ها را تغییر دهید
- **查询理解（Query understanding）。**فیلم های کارگردانی ووس آندرسون با بازی بل مورای(ویس آندرسون 执导、بill Murray 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**UD 标签和依赖与语言无关, بنابراین می توان از زبان جدید تجزیه و تحلیل ساختاری صفر نمونه انجام داد.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典,仍能完成超乎预期的工作──

## 交付成果(باده اش)

保存为 `outputs/skill-grammar-pipeline.md`:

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

## تمرینات

1. **简单。**در مواد کوچک برچسب语料 (مانند NLTK) با استفاده از بالا ترین اغلب برچسب های زیربنایی، اندازه گیری留出句子 (در جمله های زیر) نرخ دقت، آزمایش حدود 85% نتایج است.
2. **中等。**آموزش بالا دو دلار HMM، گزارش هر برچسب دقیق و نرخ فراخوان. HMM آسان ترین ترکیب کدام برچسب است؟
3. **困难。**با استفاده از اسپاسی   بستگی به تجزیه و تحلیل از 1000 句样本提取主语动词宾语三元组, در 50 个人工标注三元组 ارزیابی。记录提取失效场景,常见于动句、并列结构和省略主语。

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读( ادامه مطلب)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/): کلمه性与解析的权威教材讲解
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): انواع مختلف زبان های مختلف با استفاده از دستگاه های مختلف
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features):`Token`استفاده از هر نوع از موارد
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf): به تحلیلی عصبی در مقالات اصلی نفوذ کنید
