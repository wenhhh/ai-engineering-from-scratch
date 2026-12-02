# 文本处理:分词、词干提取与词形还原(Tác phẩm xử lý  Đánh dấu, Nguồn gốc, Lemmatization)

> 语言是连续的,模型处理是离散数据――预处理(Preprocessing) kết nối hai cái――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Vấn đề)

模型不能直接读懂The cats were running.,它读取的是整数──

Mỗi hệ thống xử lý ngôn ngữ tự nhiên (NLP) phải trả lời trước tiên ba câu hỏi: một từ bắt đầu từ đâu?

分词(Tokenization) 出错,模型就会从垃圾数据中学习──如果分词器(Tokenizer) 把 `don't`Như một từ, nhưng lại là`do n't`Như hai, tập phân chia sẽ chia rẽ. Nếu từ làm ra thì làm ra.`organization`和 `organ`归并到同一词干,主题建模(Thematic modeling) 就会失效──如果词形还原器(Lemmatizer) cần词性上下文而你未传入,动词就会被当作名词处理──

Bài học này sẽ thực hiện từ không những ba bước xử lý trước, tái trình bày NLTK và không gian làm thế nào để hoàn thành cùng một công việc, để bạn hiểu được những bước trong đó.

## 概念(The Concept)

Có 3 cách hoạt động có trách nhiệm, cũng có cách không hiệu quả.

**分词（Tokenization）**将字符串拆分为词元 (Token) 词元 (Token) 词元 (Token) 刻意不限定具体单位,因为合适的粒度取决于任务:传统 NLP 使用词级单位,Transformer 使用子词(Subword),没有空格分隔的语言使用字符──

**词干提取（Stemming）**按规则截去后──速度快、处理激进, nhưng không hiểu语义──例如 `running -> run``organization -> organ`, ví dụ thứ hai là cách nó thất bại.

**词形还原（Lemmatization）**Sử dụng ngôn ngữ法知识将词还原为词典形式──速度较慢,但准确,需要查找表或形态分析器 (Morphological analyzer)──`ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级别形式──

经验法则: khi tốc độ quan trọng và có thể chịu được tiếng ồn, sử dụng từ干提取, ví dụ như tìm kiếm索引、粗粒度分类; khi ngữ义 quan trọng, sử dụng từ hình trả原, ví dụ như hỏi答、语义 tìm kiếm, cũng như bất kỳ người dùng sẽ đọc nội dung。

```figure
edit-distance
```

## 动手实现(Construit It)

### 步骤 1:正则表达式词级分词器(Một từ regex tokeniser)

Các chữ số không chữ số được phân chia, đồng thời sẽ được giữ lại như một từ độc lập. Nó không hoàn hảo, cũng không phải là phiên bản cuối cùng, nhưng một dòng có thể hoạt động.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

三模式按优先排列:内部可含撇号的单词`don't``it's`); đơn số; bất kỳ đơn单单非空白、非字母数字字符,作为独立词元(标点)。

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

Lưu ý những tình huống không hiệu quả này:`3pm`会拆成`['3', 'pm']`, vì chúng ta phân biệt phù hợp với chữ nối và số nối. Đây là đủ cho hầu hết các nhiệm vụ, nhưng URL, thư điện tử và thẻ chủ đề đều bị phá hủy.

### 步骤 2: Porter 词干提取器, chỉ thực hiện bước 1a

完整的波特算法包含五阶段的规则──只有步骤1a就覆盖了最常见的英语后,也足以展示实现模式──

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

Từ trên xuống đọc quy tắc.`ies -> i`Quy tắc giải thích tại sao `ponies -> poni`, thay vì `pony`◊ toàn bộ Porter's Step 1b 会 sửa chữa điều này.

### 步骤 3: dựa trên tìm kiếm của từ hình trả原器 (một tìm kiếm dựa trên lemmatizer)

完整的词形还原需要形态学(Morphology) ―― dễ dàng để học phiên bản có thể sử dụng một张小词元原形表和回退规则──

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

Ví dụ cuối cùng là quan trọng:`watched`Không trong biểu diễn, và trở lại quy tắc chỉ xử lý `ing`◊ thực sự từ hình trả lại trả lại phải bao phủ `ed`、不规则动词、形容词比较级,以及伴随语音变化的复数(`children -> child`)― Đó là lý do hệ thống sản xuất sử dụng WordNet, không gian của hình thức đánh dấu hoặc phân tích hình thức hoàn chỉnh.

### 步骤 4:串成流水线(đồng chúng)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

Còn thiếu một từ ngữ Tagger (POS tagger)  giai đoạn 5 · 07`NOUN`,并明确这一限制.

## 实际应用( Sử dụng nó)

NLTK và spaCy cung cấp phiên bản cấp sản xuất, mỗi sử dụng một số mã có thể được điều chỉnh.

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段――`WordNetLemmatizer`要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合──上述标签转换接正是大多数教程略过的部分──

### spacy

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

SpaceCy sẽ đóng gói toàn bộ dòng nước trong `nlp(text)`后面,分词、词性标注和词形还原都会执行── 较大规模处理时更快,开箱即用准确性也更好,代价是单独替换组件不那么方便──

### 何時選擇哪种工具 (Khi nào chọn)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### Rất ít người nhắc nhở về hai cách thất bại không ai cảnh báo bạn về)

Phần lớn các bài giảng về thuật toán đã kết thúc.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy 不同版本分词与词形复原行为会变化──在 spaCy 2.x 中产生 `['do', "n't"]`của nhập, đạt 3.x có thể xảy ra `["don't"]` Mô hình được đào tạo trên một phân bố, khi đưa ra các ý kiến đối mặt với một phân bố khác, tỷ lệ xác thực 然 giảm và lý do là không rõ `requirements.txt`Trung cố định库 phiên bản; biên tập dự đoán xử lý trở lại kiểm thử, cố định 20 个例句的预期分词结果, mỗi lần nâng cấp都运行──

**训练与推理不一致（Training / inference mismatch）。**训练时采用激进预处理(转小写、移除停用词、词干提取), triển khai khi trực tiếp nhập vào văn bản gốc của người dùng, hiệu suất就会骤降―― đây là nguyên nhân gây ra thất bại phổ biến nhất trong sản xuất NLP.

## 交付成果(Ship It)

交付一个可复用提示词(Prompt), giúp kỹ sư chọn chiến lược xử lý trước, không cần phải đọc trước

保存为 `outputs/prompt-preprocessing-advisor.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**扩展 `tokenize`, make URL 保留为单个词元──测试:`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1b。若单词包含元音且以 `ed`Hoặc`ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`, thay vì `hopp`(■)
3. **困难。**构建词形还原器, sử dụng WordNet 查表,无对应词条时回归你的 Porter 词干提取器── 在带标签的语料库上测量准确率,并与单独使用 WordNet、单独使用 Porter比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt):五页的原始论文, cho đến nay vẫn là giải thích rõ ràng nhất.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features):真实流水线如何接──
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)Bạn chưa bao giờ nghĩ đến tình huống phân từ giới hạn.
