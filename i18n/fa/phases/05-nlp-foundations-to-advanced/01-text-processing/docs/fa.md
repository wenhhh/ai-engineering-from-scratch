# 文本处理:分词、词干提取与词形还原(معالجه متن  توکن سازی، ریشه، لمیت سازی)

> 语言是连续的,模型处理是离散数据――预处理(Preprocessing) به دو مورد متصل شده است――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(مشکل)

مدل نمی تونه مستقیماً بخواند گربه ها می دویدند

هر یک از پردازش زبان طبیعی (NLP) سیستم باید ابتدا به سه سوال پاسخ دهد: یک کلمه از کجا شروع می شود؟ ریشه کلمه آن چیست؟ چگونه در زمان مشترک به نفع خواهد بود؟

分词(Tokenization) 出错,模型就会从垃圾数据中学习――如果分词器(Tokenizer) 把 `don't`به عنوان یک کلمه، به عنوان یک کلمه`do n't`به عنوان دو، آموزش تقسیم می شود.`organization`و`organ`归并到同一词干,主题建模(主题建模) 就会失效──如果词形还原器(Lemmatizer) نیاز词性上下文而你未传入,动词就会被当作名词处理──

این درس از صفر به دست آوردن این سه مرحله پیش پردازش، نشان می دهد که چگونه NLTK و spaceCy همان کار را انجام می دهند، اجازه می دهد تا شما درک کنید که از آنها چه می شود.

## مفهوم

سه نوع عمل هر کدام دارای مسئولیت و هر کدام دارای روش های ناکامی هستند.

**分词（Tokenization）**将字符串拆分为词元(Token) ・词元刻意不限定具体单位,因为合适的粒度取决于任务:传统 NLP 使用词级单位,Transformer 使用子词(Subword),没有空格分隔的语言使用字符──

**词干提取（Stemming）**按照规则截去后──速度快、处理激进,但不理解语义──例如 `running -> run``organization -> organ`مثال دوم این است که روش ناکامی آن است.

**词形还原（Lemmatization）**استفاده از زبان法 دانش将词还原为词典形式──速度较慢,但准确,需要查找表或形态分析器 (形态分析器) `ran -> run`باید بدانیم که گذشته ی آن ها چیست.`better -> good`باید بدونم که در چه صورته

经验法则: وقتی سرعت مهم و می تواند با شور کنار بیاید، از کلمه استفاده کنید، به عنوان مثال، جستجوگرها، استفاده کنید.

```figure
edit-distance
```

## 动手实现(بنیادش کنید)

### 步骤 1:正则表达式词级分词器(یک رمزنگاری کننده کلمه regex)

ساده ترین استفاده از کلمات به صورت غیر حرفی با کلمات دیجیتال تقسیم می شود، در عین حال، علامت گذاری به عنوان یک کلمه مستقل حفظ می شود.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

سه حالت بر اساس درجه بندی: داخلی قابل ذکر`don't``it's`); عدد خالص; هر یک از غیر خالی سفید, غیر字母, اعداد, به عنوان کلمه مستقل,

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

توجه به این موارد:`3pm`ميخوام برم`['3', 'pm']`، چون ما به طور جداگانه با خطوط و اعداد متصل هستیم. این برای اکثر وظایف کافی است، اما URL ها و برچسب های موضوع هم از بین می روند.

### 步骤 2: Porter 词干提取器, فقط实现步骤 1a

 الگوریتم پورتر کامل شامل پنج مرحله ای است.  فقط مرحله 1a به طور کامل شامل رایج ترین زبان انگلیسی است.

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

از بالا تا پایین قوانين را مطالعه کنید`ies -> i`قوانین توضیح میدن چرا`ponies -> poni`، بجاي اين`pony`◊ کامل پورتر مرحله 1b 会修正这一点―― قوانین بین قوانین رقابت وجود دارد، قوانین ظهور اول اولویت دارند، قوانین در ترتیب از هر یک از قوانین مهمتر هستند―

### 步骤 3: مبتنی بر جستجوی表的词形还原器(یک لیماتیزر مبتنی بر جستجوی)

完整的词形还原需要形态学(مورفولوژی) ・ آسان برای یادگیری نسخه می تواند از یک张小型词元原形表和回退规则 استفاده شود。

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

آخرین مثال کلیدی است:`watched`نه در عرض، و فقط به قوانين بازپرداخت`ing`                                                                                                                                                                                                                                                              `ed`、不规则动词、形容词比较级,以及伴随语音变化的复数`children -> child`)― این دلیل است که سیستم تولید از WordNet ٬spaCy یا مکمل شکل تحلیلگر استفاده می کند―

### 步骤 4:串成流水线(باید آنها را با هم ببند)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

همچنین کمبود یک کلمه ی برچسب گذاری (POS Tagger)`NOUN`، و اين محدودیت رو مشخص کرد

## 实际应用(استفاده کنید)

NLTK و spaCy  ارائه نسخه تولید درجه، هر یک با استفاده از چند خط کد است که می تواند调用.

### NLTK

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

`word_tokenize`处理缩约词、 یونیکوڈ 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段――`WordNetLemmatizer`要求把词性标签从NLTK Penn Treebank 体系转换为WordNet的缩写集合―― 要求把词性标签从NLTK的 Penn Treebank 体系转换为WordNet的缩写集合―― 要求把词性标签转换接正是大多数教程略过的部分──

### اسپاسی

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

تمام خط آب رو بسته بندی ميکنيم`nlp(text)`后面,分词、词性标注和词形还原都会执行―― در زمان پردازش در مقیاس بزرگ سریع تر از NLTK، دقت استفاده در جعبه باز نیز بهتر است، قیمت اجزای جایگزین جداگانه نیست.

### 何時选择哪种工具 ((کدام زمان انتخاب کردن)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### خیلی کم کسی یادتون میاد دو روش شکست

بسیاری از آموزش ها در حال تکمیل الگوریتم ها هستند.

**可复现性漂移（Reproducibility drift）。**NLTK و spaCy مختلف نسخه های分词与词形恢复行为会变化──在 spaCy 2.x تولید `['do', "n't"]`.درآمدی، به 3.x ممکن است تولید شود`["don't"]` مدل در یک توزیع آموزش می دهد، در حال بررسی با توزیع دیگری روبرو می شود، نرخ دقت 然下降 و علت آن مشخص نیست.`requirements.txt`در نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه ی کنسول باکس، نسخه یکس، نسخه یکس، نسخه یکس، نسخه یکس، نسخه یکس، نسخه یکس، نسخه یکس.

**训练与推理不一致（Training / inference mismatch）。**訓練時采用激进预处理(转小写、移除停用词、词干提取),部署時却直接输入用户原文本,性能就会骤降――这是生产 NLP 最常见的失效原因――訓練时若做预处理,推理时就必须执行同一函数――应把预处理函数放入模型包一起交付,而不是留在笔记本单元格中,让服务团队重新实现――

## 交付成果(باده اش)

交付一个可复用提示词(Prompt),帮助工程师选择预处理策略,无需先读完三本教材──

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

## تمرینات

1. **简单。**扩展 `tokenize`, make URL 保留为单个词元──测试:`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 پورتر 步骤 1ب。若单词含元音且以 `ed`یا`ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`، بجاي اين`hopp`)
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的 Porter 词干提取器──在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用 Porter比较──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读( ادامه مطلب)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt): پنج صفحه اصلی مقاله، تا به امروز هنوز هم روشن ترین توضیح است.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features):真实流水线如何接──
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)شما هنوز فکر نکرده اید که در مورد این موضوع صحبت کنید.
