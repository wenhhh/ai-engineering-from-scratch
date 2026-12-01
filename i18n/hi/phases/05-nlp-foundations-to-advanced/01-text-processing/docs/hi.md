# 文本处理:分词、词干提取与词形还原(पाठ प्रसंस्करण  टोकनाइज़ेशन, स्टemming, लिमिटाइजेशन)

> 语言是连续的,模型处理是离散数据──预处理(Preprocessing) दोनो से जुड़े हुए हैं──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(प्रश्न)

模型不能直接读懂猫们跑着.,它读取是整数──

प्रत्येक प्राकृतिक भाषा प्रसंस्करण प्रणाली को तीन प्रश्नों का उत्तर देना चाहिएः एक शब्द से कहाँ शुरू होता है? इसका शब्दमूल क्या है?

分词(Tokenization) 出错,模型就会从垃圾数据中学习──如果分词器(Tokenizer)把 `don't`作为一个词元,却把 `do n't`作为两个,训练分布就会分裂――如果词干提取器(Stemmer) 把 `organization`和 `organ`归并到同一词干,主题建模(主题建模) 就会失效──如果词形还原器(Lemmatizer) 需要词性上下文而你未传入,动词就会被当作名词处理──

इस विषय में इन तीनों पूर्व प्रसंस्करण चरणों को शून्य से प्राप्त करने के लिए, एनएलटीके और स्पेस को फिर से प्रदर्शित करें कि एक ही कार्य को कैसे पूरा किया जाए, जिससे आप उनमें से एक को समझ सकें।

## 概念(कन्सेप्ट)

तीन प्रकार के कार्य हैं, जिनमें कार्य करना है, और विभिन्न प्रकार के कार्य करने में विफलता है।

**分词（Tokenization）**将字符串拆分为词元(Token) ・词元刻意不限定具体单位,因为合适的粒度取决于任务:传统 NLP 使用词级单位,Transformer 使用子词(Subword),没有空格分隔的语言使用字符──

**词干提取（Stemming）**                                                                                                                                                                                                                                                              `running -> run``organization -> organ`, दूसरा उदाहरण है कि इसका विफलता तरीका है.

**词形还原（Lemmatization）**प्रयोग语法知识将词还原为词典形式──速度较慢,但准确,需要查找表或形态分析器 (Morphological analyzer)──`ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级别形式──

 अनुभव नियम: जब गति महत्वपूर्ण और शोर सहन करने में सक्षम हो, तो शब्द का उपयोग करें, जैसे कि खोज सूचकांक 粗粒度分类; जब भाषा की आवश्यकता हो, तो शब्द का उपयोग करें, जैसे कि प्रश्न答、语义 खोज, तथा किसी भी उपयोगकर्ता द्वारा पढ़े जाने वाले सामग्री──

```figure
edit-distance
```

## 动手实现(यह निर्माण)

### 步骤 1:正则表达式词级分词器(एक रेजेक्स शब्द टोकनराइज़र)

सबसे सरल प्रयुक्त शब्द-आकारों को अलग-अलग शब्दों में विभाजित करने के लिए प्रयोग किया जाता है।

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

तीन प्रकार के क्रमबद्ध शब्द`don't``it's`); शुद्ध संख्या; किसी भी एकल एकल非空白、非字母数字字符,作为独立词元(标点)。

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

इन विफलताओं पर ध्यान देंः`3pm`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `['3', 'pm']`, क्योंकि हम अलग-अलग लगातार अक्षरों और लगातार संख्याओं को मेल खाते हैं। यह अधिकांश कार्यों के लिए पर्याप्त है, लेकिन यूआरएल, ईमेल और विषय टैग भी टूट जाएंगे।

### 步骤 2: Porter 词干提取器, केवल चरण 1a को पूरा करना

पूर्ण पोर्टर एल्गोरिथ्म में पांच चरणों के नियम शामिल हैं  केवल चरण 1a में सबसे आम अंग्रेजी के बाद  शामिल हैं, यह भी प्रदर्शन करने के लिए पर्याप्त है 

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

ऊपर से नीचे तक पढ़ना नियम`ies -> i`नियम समझाता है क्यों है`ponies -> poni`, बजाय `pony` संपूर्ण पोर्टर का चरण 1b इस बिंदु को सुधारने हेतु होगा। नियम के बीच प्रतिस्पर्धा होती है, पहले आने वाले नियम प्राथमिकता प्राप्त करते हैं, नियम क्रम किसी भी एकल नियम से अधिक महत्वपूर्ण है।

### 步骤 3: आधारित查表的词形还原器(एक खोज आधारित lemmatizer)

完整的词形还原需要形态学( morfology) ⋅ आसान सीखने के लिए एक छोटा सा शब्द शब्द形表和回退规则──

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

अंतिम उदाहरण महत्वपूर्ण हैः`watched`नॅशनल रिटर्न, रिटर्न रिटर्न`ing`真正的词形还原还要覆盖 `ed`、不规则动词、形容词比较级,以及伴随语音变化的复数(`children -> child`)― यही कारण है कि उत्पादन प्रणाली वर्डनेट, स्पेस साइ के रूपदर्शक या पूर्ण रूप विश्लेषक का उपयोग करती है―

### 步骤 4:串成流水线( उन्हें एक साथ पाइप)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

वहाँ भी एक शब्दात्मक टैगिंग मशीन है जो इसे प्राप्त करेगा।`NOUN`,并明确这一限制──

## 实际应用(इसे उपयोग करें)

NLTK तथा spaCy 提供生产级版本, प्रत्येक को कई कोड के साथ अनुकूलित किया जा सकता है

### एनएलटीके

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段──`WordNetLemmatizer`要求把词性标签从 NLTK के Penn Treebank 体系转换为 WordNet के संक्षिप्त संग्रह―― उपर्युक्त标签转换接正是大多数教程略过的部分──

### स्पाइसी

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

अंतरिक्ष में पूरे प्रवाह को कवर किया जाएगा`nlp(text)`后面,分词、词性标注和词形还原都会执行── बड़े पैमाने पर प्रसंस्करण के समय NLTK की तुलना में अधिक तेज़, खुले बॉक्स में उपयोग की सटीकता भी बेहतर है, कीमतें अलग-अलग प्रतिस्थापन घटक नहीं हैं त्यों आसान──

### 何時選擇哪种工具 (कब कौन सा चुनना है)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

###  बहुत कम लोग याद करते हैं दो तरह के विफलता के तरीके

अधिकांश पाठ्यक्रमों में, यह समाप्त हो गया है।

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy भिन्न संस्करणों के分词与词形复原行为会变化──在 spaCy 2.x में उत्पन्न `['do', "n't"]`के इनपुट, तक 3.x हो सकता है उत्पन्न `["don't"]` एक प्रकार के वितरण पर प्रशिक्षण, एक प्रकार के वितरण के साथ तुलना, सटीकता दर  फिर से घटती है और इसका कारण ज्ञात नहीं है`requirements.txt`中固定库版本;编写预处理回归测试,固定 20 个示例句子的预期分词结果,每次升级都运行──

**训练与推理不一致（Training / inference mismatch）。** प्रशिक्षण के दौरान सक्रिय पूर्वप्रक्रिया (उत्पादन) का उपयोग करते समय 转小写、移除停用词、词干提取), तैनाती के दौरान सीधे उपयोगकर्ता के मूल पाठ में सम्मिलित होता है, प्रदर्शन में वृद्धि होती है। यह NLP उत्पादन के लिए सबसे आम विफलता कारण है।

## 交付成果(जहाज यह)

交付一个可复用提示词(Prompt), help engineer choose预处理策略,无需先读完三本教材──

保存为 `outputs/prompt-preprocessing-advisor.md`:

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

## 练习(अनुশীলन)

1. **简单。**扩展 `tokenize`, make URL 保留为单个词元──测试:`tokenize("Visit https://example.com today.")`应产生一个URL 词元──
2. **中等。**实现 Porter 步骤 1b──若单词含元音且以 `ed`या `ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`, बजाय `hopp`)。
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的波特词干提取器──在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用波特比较──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读( आगे पढ़ना)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt):5 पन्नों का मूल निबंध, आज तक सबसे स्पष्ट व्याख्या है।
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features):真实流水线如何接──
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html): तुम भी नहीं सोचा था के分词边界情况――
