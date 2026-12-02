# 文本处理:分词、词干提取与词形还原(Message Processing  Tokenization, Stemming, Lemmatization)

> 语言是连续的,模型处理是离散数据──预处理──预处理──preprocessing) 连接了两者──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Problem)

Model Can't Directly Read  Kediler koşuyordu., it read is inte numbers──

Her bir doğal dil işleme (NLP) sistemi önce üç soruya cevap vermeli: Bir kelime nereden başlar?

Çöp verilerinden öğrenmek için bir model oluşturmak için, bir model oluşturmak için bir şey yapın.`don't`Bir kelime olarak, onu bir kelime olarak kullan.`do n't`İki tane olarak, eğitim dağıtılır.`organization`和 `organ`归并到同一词干,主题建模(Topik modeli) 就会失效──如果词形还原器(Lemmatizer) 需要词性上下文而你未传入,动词就会被当作名词处理──

Bu ders, bu üç önceden işleme adımını sıfırdan gerçekleştirmek için, aynı işi nasıl tamamlayacağınızı yeniden gösterir.

## 概念(Konsep)

Üç çeşit operasyon var, her türlü sorumluluk ve her türlü başarısızlık vardır.

**分词（Tokenization）**Bu nedenle, bu konularda bir dizi farklılık vardır.

**词干提取（Stemming）**規則截去后──速度快、处理激进, fakat anlamıyorum语义──例如 `running -> run`- Evet.`organization -> organ`İkinci örnek ise başarısızlık biçimidir.

**词形还原（Lemmatization）**Bilgiyi kullanmak için bir biçim kullanmak gerekir.`ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级形式──

経験法: 速度が重要で音が耐えるとき,単語干提取,例えば検索索引、粗粒度分类; 语义が重要とき,単語形還原,例えば質問答、语义検索,以及任何ユーザー会読む内容──

```figure
edit-distance
```

## 动手实现(Build It)

### 步骤 1:正则表达式词级分词器(Bir regex kelime tokenizer)

En basit pratik yazılım, bir sözcük için ayrılır.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

Üç modüs öncelikli sırayla: interne可含撇号的单词`don't`- Evet.`it's`); purı sayı; herhangi bir单个非空白、非字母数字字符,作为独立词元(标点) ・・・

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

Dikkat et bu başarısızlık durumlarına:`3pm`Çıkarılmak üzere .`['3', 'pm']`, çünkü biz birbirine uyumlu devamlı harfler ve devamlı rakamlar için yeterli. Bu çoğu görev için yeterli, ancak URL, e-posta ve konu etiketleri devirilmiştir.

### 步骤 2: Porter 词干提取器, sadece gerçekleştirmek için 步骤 1a(A Porter stemmer)

Porter'ın tam algoritması beş aşamalı kuralları içerir. Sadece 1a aşamalı en yaygın İngilizceyi kapsar ve bunu gerçekleştirme biçimini göstermek için yeterli.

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

Yukarıdan aşağıya kadar okumak kuralları:`ies -> i`Kurallar neden olduğunu açıklıyor.`ponies -> poni`- Hayır .`pony`◊ tamamı Porter'ın adım 1b Bu noktayı düzeltmek için. Kurallar arasında rekabet vardır, önce ortaya çıkan kurallar öncelik verir, kurallar sırası herhangi bir kuralın sırasından daha önemlidir.

### 步骤 3:基于查表的词形还原器(Bir arama tabanlı lemmatizer)

完整的词形还原需要形态学(Morfoloji) ・・・ kolayca öğretilmek için bir küçük kelime orijinal biçim şefkası ve geri dönüş kuralları kullanılabilir.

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

Son örnek önemli bir şey:`watched`Bu yüzden, bu durumun bir parçası olarak,`ing`◊ Gerçek kelimeler yeniden oluşmalı`ed`、不规则动词、形容词比较级,以及伴随语音变化的复数(`children -> child`)― Bu, üretim sisteminin WordNet ̇spaCy'nin biçim işaretleyicisini veya tam biçim analizisini kullanmasının nedeni budur―

### 步骤 4:串成流水线(pipe onları bir araya getir)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

Ayrıca bir kelime işaretleyicisi eksik.`NOUN`Bu kısıtlamaları açıkça belirtti.

## 实际应用(Use It)

NLTK ve spaCy                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段──`WordNetLemmatizer`要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合──上述标签转换接正是大多数教程略过的部分──

### spaCy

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

Tüm su akımını kaplayacağız.`nlp(text)`后面,分词、词性标注和词形还原都会执行──大规模处理时比NLTK更快,开箱即时使用的准确性也更好,代价是单独替换组件不那么方便──

### 何時选择哪种工具 (Ne zaman hangisini seçmek)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### Çok az kişi uyarıyor iki başarısızlık modunu kimse sizi uyarmıyor

Çoğu ders, bitmiş gibi. Gerçek önceden işleme akımı aşağıdaki iki soruya rastlanır.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy 不同版本的分词与词形复原行为会变化──在 spaCy 2.x içinde oluştu`['do', "n't"]`3.x'e kadar girdi.`["don't"]` Model bir dağılım üzerinde eğitim alırken, öneriler başka bir dağılımla karşı karşıya kalırken, doğruluk oranı 然  düşer ve nedenleri bilinmez                                                                                                                                                                                                                                                                                                                                          `requirements.txt`中固定库版本;编写预处理回归测试,固定 20 个示例句子的预期分词结果,每次升级都运行──

**训练与推理不一致（Training / inference mismatch）。**訓練時採用激進预处理 (), 轉小写時移除停用词、词干提取), deployment時卻直接输入用户原始文本,性能就会骤降── bu, NLP üretimi en yaygın başarısızlık nedenidir──訓練時若進行预处理,推理時必須執行同一函数──预处理函数を模型包に入れて, 筆記本單元格の中に留まること yerine, servis ekibini yeniden gerçekleştirmek üzere teslim etmek gerekir──

## 交付成果(Gemiş Yap)

交付一个可复用提示词(Prompt), yardımcı mühendis seçme önceden işleme stratejisi, önce okumak zorunda değildir

保存为 `outputs/prompt-preprocessing-advisor.md`- ...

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

## 练习(Eğitimler)

1. **简单。**扩展 `tokenize`, make URL 保留为单个词元──测试:`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1b。若单词包含元音且以 `ed`Ya da`ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`- Hayır .`hopp`)。
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的 Porter 词干提取器──在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用 Porter比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(Daha Fazla Okumak)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt):5 sayfa orijinal makale, bugüne kadar hala en net açıklama.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)Gerçekten nasıl 接──
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)Sen de düşünmemiştin.
