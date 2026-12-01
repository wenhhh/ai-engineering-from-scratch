# 词性标注与句法解析(POS Tagging و Syntactic Parsing)

> لم يكن اللغة في وقت ما مهمة، بعد ذلك كل خط LLM 流水线都需要验证结构化提取, فإنه عاد مرة أخرى.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 01（文本处理，Text Processing），阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## مشكلة (المشكلة)

第01 课提到,词形还原(حد) تحتاج إلى كلمة 标签`running`نعم , نعم , نعم , نعم , نعم , نعم`run`لا أعرف`better`نعم , لا أستطيع أن أصلحها`good`.

هذه العبارات خلفها藏藏着一整子领域──词性标注(جزء من التسمية الخطاب، التسمية POS) تقسيم语法类别؛句法解析(الجزء السينتاكتيكى) استعادة جملة من الشجرة:哪个词修饰哪个词,哪个动词支配哪些论元(الحجج)── التقليدية النموذجية النووية قضت عشرين عاماً على إكمال هذين الاثنين── بعد ذلك، فإن التعلم العميق سيعيد إلى تعيينهم إلى تدريب التحويل الصناعي

لا يوجد 应用界却没有──每条结构化提取流水线底层仍使用词性与依赖树)──LLM 生成的 JSON 要按语法约束验证;问答系统通过依赖解析分解查询;机器翻译质量评估器检查解析树的对齐──

هذه القيم التي يجب أن تتحكم فيها.

## مفهوم (المفهوم)

**词性标注（POS tagging）**لكل كلمة تعني كلاسيفا**Penn Treebank（PTB）**标签集是英语默认选择,共 36标签,区分之细可能让普通读者觉得繁:`NN`لأجل عدد الكلمات`NNS`"لعدة أرقام"`NNP`لعدد من الكلمات المشهورة`VBD`لـ "مـنـذ"`VBZ`"من ثمّ، أُطلق على العدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ، والذي يُسمى بالعدد العاديّ.**通用依存（Universal Dependencies，UD）**标签集粒度更粗,共 17 标签,且无关语言,已成为跨语言工作的默认选择.

```
The/DET cats/NOUN were/AUX running/VERB at/ADP 3pm/NOUN ./PUNCT
```

**句法解析（Syntactic parsing）**تُصبح شجرة، ولها أشكال رئيسية:

- **成分句法解析（Constituency parsing）。**اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم اسم
- **依存句法解析（Dependency parsing）。**كل كلمة لديها مركز تعتمد عليها كلمة رأس) ،并以语法关系标记──输出一棵树,每条边是( مركز كلمة,依赖词,关系) 三元组──

تعتمد على تحليل في 2010 年代胜出، لأنه يمكن أن ينمو بشكل طبيعي إلى لغات مختلفة، وخاصة لغات الحرية.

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

## 动手实现(بنيها)

### 步骤 1: أعلى تكرار 标签基线(أفضل تكرار 标签)

أسهل علامات الكلمات المتاحة: للتنبؤ بالكلمات في التدريبات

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

في المجموعة البنية، فإن معدل الصلة على هذا القاعدة هو حوالي 85%.

### 步骤 2:二元 HMM 标注器(بيغرام HMM تاجر)

建模序列的联合概率:

```math
P(\text{tags}, \text{words}) = \prod_i P(\text{tag}_i \mid \text{tag}_{i-1}) \cdot P(\text{word}_i \mid \text{tag}_i)
```

استخدام اثنين من المخططات: احتمالية الانتقال، أي احتمالية العلامات الحالية عند العلامات السابقة؛ احتمالية الإرسال، أي احتمالية العلامات السابقة عند العلامات السابقة.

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

2 HMM في براون يصل إلى حوالي 93% ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪ ٪`DET NOUN`常见، و `NOUN DET`-أرى

### 步骤 3: مودرن تاجر لماذا أفضل ((لماذا يضرب التجميله الحديثة هذا))

احتمالات التحويل والإرسال هي محلية، لا يمكن التقاطها`saw`في اشتريت صاخة( اشتريت صاخة) من بينها اسم كلمة، وفي رأيت الفيلم(شاهدت ذلك الفيلم) من بينها اسم كلمة动词── استخدام أي خصائص                                                                                                                                                                                                                                      

الحد الأعلى لهذا المهمة هو الذي يقرره المؤشرين.

### 步骤 4: dependen解析概述 (تبعية تحليل الخريطة)

من الصفر التكامل للتطبيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق والتحقيق في هذه المواد.

- **基于转移（Transition-based）**المتحللات، مثل القوس-سعيدة、القوس-معياري، مثل المتحول  المتحول  المتحول  المتحول  المتحللات:读取词元,移进,再通过创建弧的归约动作处理──贪心解码速度快──经典实现是马尔特帕尔塞,现代神经版本是陈与曼宁的转移式解析器──
- **基于图（Graph-based）**解析器,如艾斯纳 算法、多扎特-مانينغ 双仿射(بيفين) النموذج,为所有可能的中心词依词边评分,再选择最大生成树 (最大生成树) ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼   ∼ ∼ ∼   ∼            ∼ ∼          ∼ ∼                        

多数应用工作直接调调用空间:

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

من أسفل إلى أعلى`dep`列,句子的语法结构已清楚了──

## 实际应用(استعمل ذلك)

كل إنتاج NLP 库都将词性与依赖解析器作为标准流水线的一部分提供──

- **spaCy**(`en_core_web_sm`- لا ، لا`md`- لا ، لا`lg`- لا ، لا`trf`): 快速、准确,与分词、NER、词形还原集成。`token.tag_`نعم , هل أنت بخير ؟`token.pos_`هو UD 标签،`token.dep_`تعتمد على العلاقة
- **Stanford NLP（stanza）**: مشروع ستانفورد للبرنامج الأساسي للإنترنت، والذي يصل إلى مستوى متقدم في أكثر من 60 لغة
- **trankit**على أساس المحولات، الدخول 准确率高──
- **NLTK**:`pos_tag`可用但较慢、较旧,适合教学

### 2026 年仍然重要的用途 ((حيثما لا يزال هذا يهم في 2026)

- **词形还原（Lemmatization）。**第1 课要正确回原词形就需要词性,一直如此──
- **从 LLM 输出中结构化提取（Structured extraction）。**验证生成句子遵守语法约束,如主谓一致、必修饰语──
- **基于方面的情感分析（Aspect-based sentiment）。**تعتمد على تحليل أخبرك أي اسم تعبير
- **查询理解（Query understanding）。**فيلم مخرج من ويس أندرسون بيل موراي(ويس أندرسون 执导、بيل موراي 主演的电影)可通过解析分解为结构化约束──
- **跨语言迁移（Cross-lingual transfer）。**لا علاقة لها باللغة، وبالتالي يمكن إجراء تحليل هيكلي لمعينة جديدة.
- **低计算量流水线（Low-compute pipelines）。**无法交付 Transformer 时,词性加依解析再加专名词典,仍能完成超乎预期的工作──

## 交付成果(شحن ذلك)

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

## 练习(تمارين)

1. **简单。**في مواد تعليقات صغيرة مثل NLTK ( Brown 子集) على استخدام أعلى عدد من العلامات على الحدود، قياسات ترك خارج العبارات (Held-out sentences)
2. **中等。**訓練上述二元 HMM, تقرير كل علامة تحديد المعدل ومعدل استدعاءها.
3. **困难。**استخدام الفضاء  اعتماد الحل من 1000 句样本提取主语动词宾语三元组,  50 个人工标注三元组评估记录提取失效场景,常见于动句、并列结构和省略主语

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词性标签（POS tag） | 词的类型 | 语法类别，PTB 有 36 个，UD 有 17 个。 |
| Penn Treebank | 标准标签集 | 英语专用，细分动词时态与名词的数。 |
| 通用依存（Universal Dependencies） | 多语言标签集 | 比 PTB 更粗，与语言无关，是跨语言工作的默认选择。 |
| 依存解析（Dependency parse） | 句子树 | 每个词有一个中心词，每条边有一种语法关系。 |
| Viterbi | 动态规划（Dynamic programming） | 给定发射与转移概率，寻找概率最高的标签序列。 |

## 延伸阅读(تعالي القراءة)

- [Jurafsky 与 Martin：《语音与语言处理》（Speech and Language Processing）第 8、18 章](https://web.stanford.edu/~jurafsky/slp3/): الكلمات والتحليلات
- [通用依存（Universal Dependencies）项目](https://universaldependencies.org/): مجموعة من المستخدمين متعددة اللغات
- [spaCy 语言特征指南](https://spacy.io/usage/linguistic-features):`Token`المعلومات المستخدمة في كل من هذه الصفات
- [Chen 与 Manning（2014）：使用神经网络的快速准确依存解析器（A Fast and Accurate Dependency Parser using Neural Networks）](https://nlp.stanford.edu/pubs/emnlp2014-depparser.pdf): دفع محللات العصب إلى النشرات الرئيسية
