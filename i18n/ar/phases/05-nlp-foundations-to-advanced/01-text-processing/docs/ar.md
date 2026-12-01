# 文本处理:分词、词干提取与词形还原(معالجة النص  التوجه، الإستنتاج، التجميد)

> 语言是连续的,模型处理是离散数据──预处理(Preprocessing) متصلة الاثنين──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## مشكلة (المشكلة)

模型不能直接读懂 القطط كانت تجري.,它读取是整数──

كل نظام معالجة اللغة الطبيعية يجب أن يرد أولا على ثلاثة أسئلة: كلمة من أين تبدأ؟ ماذا هي جذورها؟ كيف يمكن أن يكون الجري في المجموعة مفيدًا عندما يكون الجري في المجموعة المشتركة؟

分词(Tokenization) 出错,模型就会学习从垃圾数据中.`don't`كـ كلمة , تـعـرف`do n't`كـثنين، التدريب ينفصل في التقسيم`organization`和 `organ`归并到同一词干,主题建模(主题建模) 就会失效──如果词形还原器(Lemmatizer)需要词性上下文而你未传入,动词就会被当作名词处理──

هذا الدروس من الصفر لتحقيق هذه الخطوات التالية، وإعادة عرض NLTK و spacy كيفية إنجاز نفس العمل، وجعلك تفهم إزالةها.

## مفهوم (المفهوم)

هناك ثلاثة أشكال من التشغيل، وكل أسلوب له عيب.

**分词（Tokenization）**将字符串拆分为词元(Token) ――词元刻意不限定具体单位,因为合适的粒度取决于任务:传统 NLP 使用词级单位,Transformer 使用子词(Subword),没有空格分隔的语言使用字符──

**词干提取（Stemming）**按规则截去后──速度快、处理激进,但不理解语义──例如 `running -> run`.`organization -> organ`مثال ثان هو كيفية فشلها

**词形还原（Lemmatization）**استخدام لغة الفكرية المعرفة سوف تعود إلى لغة الفكرية.`ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级形式──

 تجربة قانون: عندما السرعة مهمة ويمكن أن تتحمل الضجيج، استخدام الكلمات干提取، على سبيل المثال، سعر البحث  粗粒度分类; عندما语义 مهمة، استخدام الكلمات شكل مرة أخرى، على سبيل المثال، سؤال  语义 البحث، فضلا عن أي مستخدم سوف تقرأ المحتوى。

```figure
edit-distance
```

## 动手实现(بنيها)

### 步骤 1:正则表达式词级分词器(وجهة رمزية كلمة regex)

أسهل استخدام للكلمات الفعلية على أساس الكلمات الرقمية غير الكلمة، في حين سيتم الاحتفاظ بالعلامات على أنها كلمات مستقلة.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

ثلاث أشكال حسب الافضلات: interne可含撇号的单词`don't`.`it's`); مجرد رقم; أي واحد غير فارغ 、 غير حرفي حرفية, ككلمات مستقلة

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

لاحظ هذه النقصات:`3pm`سوف يتم تفكيكه`['3', 'pm']`، لأننا نُطابق بين الحروف المتصلة والرقم المتصل. هذا يكفي لمعظم المهام، ولكن URL والبريد الإلكتروني وتعلامات الموضوع سيتم تفكيكها.

### 步骤 2: Porter 词干提取器, فقط لتحقيق الخطوة 1a

يتضمن الخوارزمية الكاملة لبورتر قواعد من خمس مراحل. فقط الخطوة 1 أ تغطي أكثر اللغة الإنجليزية شيوعاً.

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

من فوق إلى أسفل قواعد القراءة`ies -> i`قواعد شرح لماذا هو`ponies -> poni`بدلاً من ذلك`pony` التغيير في الخطوة 1b من پورتر كاملة.

### 步骤 3: على أساس查表的词形还原器(معدل لعبة البحث القائم على البحث)

完整的词形还原需要形态学(مورفولوجيا)。 سهلة للتعلم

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

آخر مثال هو المفتاح:`watched`لا يوجد في العرض، والعودة للقانون فقط`ing`◊ الحقيقي كلمة شكلها`ed`、不规则动词、形容词比较级,以及伴随语音变化的复数(`children -> child`)― هذا هو السبب في أن نظام الإنتاج يستخدم WordNet ̇spaCy أو محلل شكل كامل.

### 步骤 4:串成流水线 ((أنشطهم معا)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

هناك أيضاً غياب واحد كلمة تعريف الموقع (POS tagger) `NOUN`,并明确 هذا القيود

## 实际应用(استعمل ذلك)

NLTK و spaCy 提供生产级版本, كل من باستخدام عدة خطوط من الكود即可调用──

### الـ " نيلتيك "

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`تنفيذ جميع الخمس مراحل`WordNetLemmatizer`要求把词性标签从NLTK Penn Treebank 体系转换为WordNet的缩写集合──以上标签转换接正是大多数教程略过的部分──

### السباق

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

سيبدأ المياه في التدفق`nlp(text)`后面,分词、词性标注和词形还原都会执行── في وقت المعالجة الكبيرة أسرع من NLTK، والكيس المفتوحة تحديدا أفضل، والكلفة هي مجرد استبدال المكونات ليس بهذه السهولة──

### 何時選擇哪种工具 ((متى للاختيار)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### لا يوجد الكثير من الناس يذكرونك بطرق الفشل

لقد انتهى عدد كبير من الدروس، ولكن الدروس لا تتعلق تقريبا.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy 不同版本分词与词形复原行为会变化──在 spaCy 2.x 中产生 `['do', "n't"]`من المدخلات، وصل إلى 3.x قد يحدث `["don't"]` تمارس النموذج على توزيع واحد، ولكن في الوقت الذي يُفترض فيه مواجهة توزيع آخر، فإن معدل الادقة يقل و السبب غير معروف.`requirements.txt`中固定库版本;编写预处理回归测试,固定 20 个示例句子的预期分词结果,每次升级都运行──

**训练与推理不一致（Training / inference mismatch）。** تعدّم عند تطبيق التحركات التمهيدية  تحويل الكتابة والتحرير ، وتطبيق عند تطبيقها مباشرة إلى النص الأصلي للمستخدم، وتحقيق ارتفاع الأداء ...................................................................................................................................................................................................................................

## 交付成果(شحن ذلك)

交付一个可复用提示词(Prompt), ساعد المهندس في اختيار استراتيجية التعامل المسبق, بدون الحاجة إلى قراءة أولى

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

## 练习(تمارين)

1. **简单。**扩展 `tokenize`, جعل عنوان البريد الحالي للحفاظ على كلمة واحدة.`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1ب。若单词包含元音且以 `ed`أو`ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`بدلاً من ذلك`hopp`(‬)
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的波特词干提取器──在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用波特比较──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(تعالي القراءة)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt): الخمسة صفحة من مقال أولي، حتى الآن ما زالوا أوضح تفسيرها.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)كيف تتواصل ؟
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html): أنت لا تفكر في ذلك
