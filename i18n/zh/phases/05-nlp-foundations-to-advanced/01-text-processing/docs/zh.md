# 文本处理:分词、词干提取与词形还原(文本处理 标记化,源源,化)

> 语言是连续的,模型处理是离散数据.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题问题问题

模型不能直接读懂 猫们跑了.,它读取的是整数.

每个自然语言处理系统必须首先回答三个问题:一个词从哪里开始?它的词根是什么?如何在合并时将运行ran视为同一件事,而在不合并时保留区别?

分词(托克尼化) 出错,模型就会从垃圾数据中学习――如果分词器(托克尼化) 把`don't`作为一个词元,却把`do n't`作为两个,训练分布就会分裂.`organization`和 `organ`归并到同一词干,主题建模 (主题建模) 就会失效.

本课程从零实现这三个预处理步骤,再展示NLTK和空间如何完成相同的工作,让你理解其中的取舍.

## 概念:概念

操作各有责任,也各有失效方式.

**分词（Tokenization）**将字符串拆分为词元 (Token) 词元 刻意不限定具体单位,因为合适的粒度取决于任务:传统NLP 使用词级单位,变换器 使用子词字符,没有空格分隔的语言使用字符.

**词干提取（Stemming）**根据规则截去后──速度快──处理激进,但不理解语义──例如`running -> run`,我知道.`organization -> organ`另一个例子就是它失效的方式.

**词形还原（Lemmatization）**用语法知识将词还原为词典形式――速度较慢,但准确,需要查找表或形态分析器 (Morphological analyzer) 』――`ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级别的形式.

经验法则:当速度重要且能容忍噪音时,使用词干提取,例如搜索索引、粗粒度分类;当语义重要时,使用词形还原,例如问答、语义搜索,以及任何用户会阅读的内容──

```figure
edit-distance
```

## 动手实现(建立它)

### 步骤 1:正则表达式词级分词器(一个regex词代币器)

最简单的实用分词器按非字母数字字符分,同时将标点保留为独立词元――它不是完美的,也不是最终版本,但一行就能运行――

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

三个模式按优先排列:内部可含留号的单词`don't`,我知道.`it's`);纯数字;任意单个非空白、非字母数字字符,作为独立词元(标点) 』

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

注意这些失效情况:`3pm`会拆除`['3', 'pm']`由于我们分别匹配连续字母和连续数字. 这对大多数任务已经足够了,但URL,电子邮箱和话题标签都会被拆除.

### 步骤2: Porter 词干提取器,仅实现步骤 1a(A Porter stemmer)

完整的波特算法包含五个阶段的规则. 仅仅步骤1a就覆盖了最常见的英语后,也足以展示实现模式.

```python
def stem_step_1a(word):
    if word.endswith("sses"):
        return word[:-2]
    if word.endswith("ies"):
        return word[:-2]
    if word.endswith("ss"):
        return word
    if word.endswith("s") and len(word) > 1:
        return word[:-1]
    return word
```

```python
>>> [stem_step_1a(w) for w in ["caresses", "ponies", "caress", "cats"]]
['caress', 'poni', 'caress', 'cat']
```

从上到下阅读规则.`ies -> i`规则解释了为什么`ponies -> poni`没有什么.`pony`◎完整的波特的步骤 1b 会修改这一点. 规则之间存在竞争,先出现的规则优先,规则顺序比任何单条规则都更重要.

### 步骤3:基于查表的词形还原器 (基于搜索的 lemmatizer)

完整的词形还原需要形态学(摩理学) ・ 简单的教学版本可以使用一张小词元原形表和回归规则――

```python
LEMMA_TABLE = {
    ("running", "VERB"): "run",
    ("ran", "VERB"): "run",
    ("runs", "VERB"): "run",
    ("better", "ADJ"): "good",
    ("best", "ADJ"): "good",
    ("cats", "NOUN"): "cat",
    ("cat", "NOUN"): "cat",
    ("were", "VERB"): "be",
    ("was", "VERB"): "be",
    ("is", "VERB"): "be",
}

def lemmatize(word, pos):
    key = (word.lower(), pos)
    if key in LEMMA_TABLE:
        return LEMMA_TABLE[key]
    if pos == "VERB" and word.endswith("ing"):
        return word[:-3]
    if pos == "NOUN" and word.endswith("s"):
        return word[:-1]
    return word.lower()
```

```python
>>> lemmatize("running", "VERB")
'run'
>>> lemmatize("cats", "NOUN")
'cat'
>>> lemmatize("better", "ADJ")
'good'
>>> lemmatize("watched", "VERB")
'watched'
```

最后一个例子是关键:`watched`没有表现,而回归规则只处理`ing` 真正的词形还原还要覆盖`ed`、不规则动词、形容词比较级,以及伴随语音变化的复数`children -> child`)──这就是生产系统使用WordNet、spaCy的形态标记器或完整形态分析器的原因──

### 步骤 4:串成流水线(把它们连接在一起)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

还缺少一个词性标记器. 现在已经认定全部为.`NOUN`并明确了这一限制.

## 实际应用 (使用它)

提供生产级版本,各用几行代码即可调用.

### 其他国家

```python
import nltk
nltk.download("punkt_tab")
nltk.download("wordnet")
nltk.download("averaged_perceptron_tagger_eng")

from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk import pos_tag

text = "The cats were running."
tokens = word_tokenize(text)
stems = [PorterStemmer().stem(t) for t in tokens]
lemmatizer = WordNetLemmatizer()
tagged = pos_tag(tokens)


def nltk_pos_to_wordnet(tag):
    if tag.startswith("V"):
        return "v"
    if tag.startswith("J"):
        return "a"
    if tag.startswith("R"):
        return "r"
    return "n"


lemmas = [lemmatizer.lemmatize(t, nltk_pos_to_wordnet(tag)) for t, tag in tagged]
```

`word_tokenize`处理缩写词、Unicode 和正则表达式漏掉的边界情况――`PorterStemmer`执行全部五个阶段.`WordNetLemmatizer`要求把词性标签从NLTK的宾恩树银行体系转换为WordNet的缩写集合――上述标签转换接正是大多数教程略过的部分――

### 空间

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running.")

for token in doc:
    print(token.text, token.lemma_, token.pos_)
```

```
The      the     DET
cats     cat     NOUN
were     be      AUX
running  run     VERB
.        .       PUNCT
```

整个水线将封装在`nlp(text)`后面,分词、词性标注和词形还原都会执行――大规模处理时比NLTK更快,开箱即时使用的准确性也更好,代价是单独替换组件不那么方便――

### 何时选择哪种工具 (何时选择哪种工具)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### 很少有人提醒的两种失效方式

实际预处理流水线会遇到以下两个问题,但教程几乎不涉及.

**可复现性漂移（Reproducibility drift）。**转变的行为与形式在 spaCy 2.x 中产生`['do', "n't"]`输入,到达3.x可能产生`["don't"]`△模型在一种分布上训练,推理时却面对另一种分布,准确率然下降,原因不明.`requirements.txt`中固定库版本;编写预处理回归测试,固定20个示例句子的预期分词结果,每次升级都运行──

**训练与推理不一致（Training / inference mismatch）。**训练时采用激进预处理(转小写、移除停用词、词干提取),部署时却直接输入用户原始文本,性能就会骤降.这是生产NLP最常见的失效原因.

## 交付成果(发送它)

交付一个可复用提示词(Prompt),帮助工程师选择预处理策略,无需先读完三本教材──

保存为`outputs/prompt-preprocessing-advisor.md`其他:

```markdown
---
name: preprocessing-advisor
description: 为 NLP 任务推荐分词（Tokenization）、词干提取（Stemming）和词形还原（Lemmatization）方案。
phase: 5
lesson: 01
---

你为传统 NLP 预处理提供建议。根据任务描述，输出：

1. 分词方案（正则表达式、NLTK word_tokenize、spaCy 或 Transformer 分词器），并解释原因。
2. 使用词干提取、词形还原、两者都用还是都不用，并解释原因。
3. 具体库调用，给出函数名。若涉及 NLTK，列出词性标签（POS tag）的转换方式。
4. 用户应测试的一种失效情况。

拒绝为用户可见文本推荐词干提取。拒绝推荐不带词性标签的词形还原。指出非英语输入需要另一条流水线。
```

## 练习(练习)

1. **简单。**扩展`tokenize`让URL保留为单个词元――测试:`tokenize("Visit https://example.com today.")`应产生一个URL词元──
2. **中等。**实现 Porter 步骤 1b.若单词包含元音且以`ed`或`ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`没有什么.`hopp`
3. **困难。**构建词形还原器,使用WordNet查表,无对应词条时回归你的波特词干提取器――在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用波特比较――

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(进一步阅读)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt)五页的原始论文,至今仍然是最清楚的解释.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)如何接接?
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)你还没有想到的分词边界情况.
