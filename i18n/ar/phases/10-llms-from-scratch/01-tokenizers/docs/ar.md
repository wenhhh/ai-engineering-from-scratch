# 分词器(Tokenizers):BPE、WordPiece、SentencePiece

> نموذج اللغة الكبير، (LLM)读的不是英语,而是整数──分词器, (Tokenizer) decide these整数在承载意义,也在浪费表达空间──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- من零实现字节 إلى编码(Byte Pair Encoding,BPE)、WordPiece 和一元语言模型(يونيغرام) 分词算法, compare their respective 合并策略
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
-  تحليل الفرديات الغير عادية في مختلف اللغات والكود، ومعرفة حالة الفشل المحددة
- استخدام تيكتون وقطع الجملة 库对文本分词,并检查生成的词元(توكين) ID

## مشكلة (المشكلة)

ما هو الـ "مُدَلُ لغةٍ" ؟

أن تحويل "مرحباً، العالم!" إلى [15496, 11, 995, 0] هو جهاز الكلمات. كل كلمة، كل فجوة، كل نقطة يجب أن تحوّل أولاً إلى عدد كامل، والنموذج قادر على التعامل معها.

设计不当,模型就会浪费容量,使用多个词元编码常见词语──"لسوء الحظ" سوف تتحول إلى أربعة كلمات, وليس واحد── بالنسبة إلى متن كثيف بكلمات متعددة الصوتات, فإنك 128K 上下文窗口(Context Window) يعادل تقليص 75%──تصميم得当,同样窗口就能容纳两倍的意义──

تمتلك كل مرة تقوم فيها برنامج التطبيقات التطبيقية على GPT-4 أو كلود بإنتاجها.

## مفهوم (المفهوم)

### 三种失败的方法与一种胜出的方法 三种失败的方法 (وواحدة فازت)

تحويل النص إلى رقم، هناك ثلاث طرق مباشرة.

**词级分词（Word-level tokenization）**按空格和标点拆分──"القطة جلست" 变成 ["The", "cat", "sat"]── بسيطة جدا، ولكن "التكنولوجيا" هيه؟GPT-4o" هيه؟ أو "Geschwindigkeitsbegrenzung" 这样的德语复合词呢?词级方法需要庞大的词表,才能覆盖所有语言中的每个词──漏掉一个词,就会出现令人头痛的词`[UNK]`词元,相当于模型说我完全不知道这是什么──仅英语就有超过一百万种词形──再加代码、URL、科学记号法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"مرحبا" 变成 ["h", "e", "l", "l", "l", "o"]──表表很小,只有 بضع مئات من الأحرف, لن يظهر الكلمات غير معروفة── ولكن序列会变得很长:原本只需要 10 个字符级词元的句子,将变成 50 个字符级词元──模型必须学习"t"、"h"、"e" 合起来就是"the",把注意力注意)

**子词分词（Subword tokenization）**وجدتها في نقطة مُعدلة. تعني الكلمات المُتَمَكِّنَة: "ال" هي كلمة مُعدَّلة إلى قطعٍ ذات معنى. تعني الكلمات المُعدَّلة إلى قطعٍ مُعدَّلة إلى قطعٍ مُعدَّلة إلى قطعٍ مُعدَّلةٍ.

现代大语言模型都使用子词分词,GPT-2、GPT-4、BERT、Llama 3、Claude 无一例外──区别在采用哪种算法──

```mermaid
graph TD
    A["文本：'unhappiness'"] --> B{"分词策略"}
    B -->|词级| C["['unhappiness']\n在词表中则为 1 个词元\n否则为 [UNK]"]
    B -->|字符级| D["['u','n','h','a','p','p','i','n','e','s','s']\n11 个词元"]
    B -->|子词 BPE| E["['un','happi','ness']\n3 个词元"]

    style C fill:#ff6b6b,color:#fff
    style D fill:#ffa500,color:#fff
    style E fill:#51cf66,color:#fff
```

### 字节对编码(BPE: تشفير زوج البايت)

BPE كان في الأصل هو حزمة ضغط الحسبانية (الخوارزمية الضغط الحسبانية) ، ثم استخدم في وقت لاحق إلى分词──其思路简单到一张索引卡就能写下──

من مجرد حرف يبدأ، والحسابات تدريبات لغات                                                                                                                                                                                                                                                        

```figure
tokenizer-bpe
```

أدناه عرض BPE  كيف يوجد سبب "أدنى" 、"أدنى" و "أحدث" تركيب مصطلحات صغيرة:

```
语料（含词频）：
  "lower"  x5
  "lowest" x2
  "newest" x6

步骤 0 -- 从字符开始：
  l o w e r       (x5)
  l o w e s t     (x2)
  n e w e s t     (x6)

步骤 1 -- 统计相邻对：
  (e,s): 8    (s,t): 8    (l,o): 7    (o,w): 7
  (w,e): 13   (e,r): 5    (n,e): 6    ...

步骤 2 -- 合并最频繁的相邻对 (w,e) -> "we"：
  l o we r        (x5)
  l o we s t      (x2)
  n e we s t      (x6)

步骤 3 -- 重新计数并合并 (e,s) -> "es"：
  l o we r        (x5)
  l o we s t      (x2)    <- 'es' 只能由 'e'+'s' 构成，不能由 'we'+'s' 构成
  n e we s t      (x6)    <- 等等，'e' 在 'we' 前，'s' 在 'we' 后

准确追踪实际过程：
  合并 "we" 后，剩余相邻对为：
  (l,o): 7   (o,we): 7   (we,r): 5   (we,s): 8
  (s,t): 8   (n,e): 6    (e,we): 6

步骤 3 -- 合并 (we,s) -> "wes" 或 (s,t) -> "st"（均为 8 次，选第一对）：
  合并 (we,s) -> "wes"：
  l o we r        (x5)
  l o wes t       (x2)
  n e wes t       (x6)

步骤 4 -- 合并 (wes,t) -> "west"：
  l o we r        (x5)
  l o west        (x2)
  n e west        (x6)

……继续，直到达到目标词表大小。
```

合并表(Merge table) هو 分词器──编码新文本时,应按训练时学到的顺序执行合并──训练语料决定有哪些合并规则,而这个选择会永久影响模型看到的内容──

```mermaid
graph LR
    subgraph Training["BPE 训练循环"]
        direction TB
        T1["开始：字符词表"] --> T2["统计所有相邻对"]
        T2 --> T3["合并最频繁的一对"]
        T3 --> T4["将合并后的词元加入词表"]
        T4 --> T5{"达到目标\n词表大小了吗？"}
        T5 -->|否| T2
        T5 -->|是| T6["完成：保存合并表"]
    end
```

### 字节级 BPE(BPE بيت-مستوى):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255) ・・・ لذلك الكلمات الأساسية لديها 256 项, يمكن أن يعالج أي لغة أو编码, ولن يخلق كلمة غير معروفة。

أدى GPT-2 إلى إدخال هذه الطريقة. تغطي كل الكلمات المحتملة، و يتم تنفيذها على أساسها.

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### ورودبيس (BERT)

يبدو WordPiece مشابهًا لـ BPE ، ولكن لا يستخدم طريقة اختيار المشاركة.

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

السؤال هو:  من المشاركين يظهرون أكثر؟  من المشاركين يظهرون أكثر من المشاركين؟  من المشاركين يظهرون أكثر من المشاركين؟  من المشاركين يظهرون أكثر من المشاركين.

WordPiece أيضاً يستخدم "##" 前标记接续子词:

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" 前表示这个片段连在前一个词元后面──BERT 使用 WordPiece,词表包含 30,522 个词元──说到BERT的各个变体,例如 DistilBERT,需要注意罗伯塔的分词器实际是BPE,而BERT本身使用 WordPiece──

### جملة (لاما، T5)

ستقوم SentencePiece بإدخال فيوي على أنها تحتوي على حرفات فارغة في يونيكود الأصلية 字符流── انها لا تمتلك أي كلمة سابقة (Pre-tokenization) ، ولا تستخدم قواعد الحدود الكلمات في لغة محددة، وبالتالي فهي مستقلة عن اللغة، تطبق على الصين文、日文、泰文等 不以空格分词的语言──

جملة:
- **BPE 模式**: نفس المرتبة مع المعيار BPE، مباشرة تطبيقها لسلسلة الكتب الأصلية
- **Unigram 模式**: من الكلمات الكبيرة تبدأ، 代 حذف على الكامل يبدو أن يؤثر على أقل الكلمات.

Llama 2 استخدام جملةBPE، كلمة表 لديها 32,000 个词元──T5 استخدام جملةPiece Unigram، أيضاً هناك 32,000 个词元── ملاحظة: Llama 3 改用基于TikToken 的字节级 BPE 分词器,词表有 128,256 个词元──

### 词表大小的权衡(حجم الكلمات التجارة)

هذا قرار هندسي حقيقي، يمكن قياس تأثيره.

```mermaid
graph LR
    subgraph Small["小词表（32K）\n例如 BERT、T5"]
        S1["相同文本需要更多词元"]
        S2["序列更长"]
        S3["嵌入矩阵更小"]
        S4["更好地处理罕见词"]
    end
    subgraph Large["大词表（128K+）\n例如 Llama 3、GPT-4o"]
        L1["相同文本需要更少词元"]
        L2["序列更短"]
        L3["嵌入矩阵更大"]
        L4["推理更快"]
    end
```

انظر الرقم المحدد: 128K 词表配合 4,096 维嵌入, فقط嵌入矩阵就有 128,000 x 4,096 = 5.24 مليار参数──32K 词表则是1.31 مليار参数──选择单分词器就带来了约400M 参数差异──

ولكن الكلمات الأكبر تضغط على النص أيضا أكثر اكتمالا. نفس المادة الإنجليزية، استخدام 32K الكلمات تحتاج إلى 100 كلمات، استخدام 128K الكلمات قد تحتاج فقط إلى 70 كلمات. وهذا يعني إنتاج وقت قبل والنشر.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约100K,Llama 3 为 128K,GPT-4o 为 200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (ضريبة متعددة اللغات)

لا يعد استخدام الكلمات المختلفة في التدريبات في اللغة الإنجليزية صديقاً للغات الأخرى. في معالجة الكلمات في اللغة اليونانية، يتطلب كل كلمة في المتوسط 2-3 كلمات.

هذا هو السبب في أن Llama 3 ستوسع نطاق الكلمات من 32K إلى 128K.

```figure
tokenizer-tradeoff
```

## 动手实现(بنيها)

### 步骤 1:字符级分词器(خطوة 1: Tokenizer مستوى الشخصيات)

من البنية إلى الأعلى.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"مرحبا" 变成 [104, 101, 108, 108, 111]── كل حرف هو كلمة مستقلة──

### 步骤 2: من零实现 BPE 分词器(خطوة 2: BPE Tokenizer من الصفر)

开始真正实现──我们像GPT-2 一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

```python
from collections import Counter

class BPETokenizer:
    def __init__(self):
        self.merges = {}
        self.vocab = {}

    def _get_pairs(self, tokens):
        pairs = Counter()
        for i in range(len(tokens) - 1):
            pairs[(tokens[i], tokens[i + 1])] += 1
        return pairs

    def _merge_pair(self, tokens, pair, new_token):
        merged = []
        i = 0
        while i < len(tokens):
            if i < len(tokens) - 1 and tokens[i] == pair[0] and tokens[i + 1] == pair[1]:
                merged.append(new_token)
                i += 2
            else:
                merged.append(tokens[i])
                i += 1
        return merged

    def train(self, text, num_merges):
        tokens = list(text.encode("utf-8"))
        self.vocab = {i: bytes([i]) for i in range(256)}

        for i in range(num_merges):
            pairs = self._get_pairs(tokens)
            if not pairs:
                break
            best_pair = max(pairs, key=pairs.get)
            new_token = 256 + i
            tokens = self._merge_pair(tokens, best_pair, new_token)
            self.merges[best_pair] = new_token
            self.vocab[new_token] = self.vocab[best_pair[0]] + self.vocab[best_pair[1]]

        return self

    def encode(self, text):
        tokens = list(text.encode("utf-8"))
        for pair, new_token in self.merges.items():
            tokens = self._merge_pair(tokens, pair, new_token)
        return tokens

    def decode(self, tokens):
        byte_sequence = b"".join(self.vocab[t] for t in tokens)
        return byte_sequence.decode("utf-8", errors="replace")
```

دورة التدريب هي جوهر BPE: الإحصائي الجوار إلى الجوار، معظم المواطنين، مرة أخرى.`num_merges`轮后,词表 项 项 项 项 项 项 项 节 基础字节增长为 256 + عدد_合并

يجب أن يكون التدوين على النحو التدريبي لتنفيذ التكوين. هذا مهم: إذا كانت المرة الأولى التي تنتج فيها "ث"، والمرة الخامسة التي تنتج فيها "ال" ، يجب أن يكون التدوين في الوقت الحالي أولاً لتنفيذ المرة الأولى التي تنتج فيها "ث" + "إي"

解码则相反: 在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### 步骤 3:编码与解码往返验证(خطوة 3: إرسال الرمز والإرسال الرمز)

```python
corpus = (
    "The cat sat on the mat. The cat ate the rat. "
    "The dog sat on the log. The dog ate the frog. "
    "Natural language processing is the study of how computers "
    "understand and generate human language. "
    "Tokenization is the first step in any NLP pipeline."
)

tokenizer = BPETokenizer()
tokenizer.train(corpus, num_merges=40)

test_sentences = [
    "The cat sat on the mat.",
    "Natural language processing",
    "tokenization pipeline",
    "unhappiness",
]

for sentence in test_sentences:
    encoded = tokenizer.encode(sentence)
    decoded = tokenizer.decode(encoded)
    raw_bytes = len(sentence.encode("utf-8"))
    ratio = len(encoded) / raw_bytes
    print(f"'{sentence}'")
    print(f"  Tokens: {len(encoded)} (from {raw_bytes} bytes) -- ratio: {ratio:.2f}")
    print(f"  Roundtrip: {'PASS' if decoded == sentence else 'FAIL'}")
```

压缩比率 (压缩比率) يعكس نتائج الجهاز. 比值 0.50, يعبر عن عدد الكلمات يتم ضغطها إلى نصف عدد الخطوط الأصلية,越低越好.

### 步骤 4: مقارنة مع تيكتون

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

texts = [
    "The cat sat on the mat.",
    "unhappiness",
    "Hello, world!",
    "def fibonacci(n): return n if n < 2 else fibonacci(n-1) + fibonacci(n-2)",
    "Geschwindigkeitsbegrenzung",
]

for text in texts:
    our_tokens = tokenizer.encode(text)
    tiktoken_tokens = enc.encode(text)
    tiktoken_pieces = [enc.decode([t]) for t in tiktoken_tokens]
    print(f"'{text}'")
    print(f"  Our BPE:   {len(our_tokens)} tokens")
    print(f"  tiktoken:  {len(tiktoken_tokens)} tokens -> {tiktoken_pieces}")
```

تيكتون يستخدم نفس الخوارزمية تماما، ولكن كتاب التدريب لديه مئات جيجا بايت، وأجرى 100,000 مرة المشاركة.

### 步骤 5: كلمة表分析(خطوة 5: تحليل الكلمات)

```python
def analyze_vocabulary(tokenizer, test_texts):
    total_tokens = 0
    total_chars = 0
    token_usage = Counter()

    for text in test_texts:
        encoded = tokenizer.encode(text)
        total_tokens += len(encoded)
        total_chars += len(text)
        for t in encoded:
            token_usage[t] += 1

    print(f"Vocabulary size: {len(tokenizer.vocab)}")
    print(f"Total tokens across all texts: {total_tokens}")
    print(f"Total characters: {total_chars}")
    print(f"Avg tokens per character: {total_tokens / total_chars:.2f}")

    print(f"\nMost used tokens:")
    for token_id, count in token_usage.most_common(10):
        token_bytes = tokenizer.vocab[token_id]
        display = token_bytes.decode("utf-8", errors="replace")
        print(f"  Token {token_id:4d}: '{display}' (used {count} times)")

    unused = [t for t in tokenizer.vocab if t not in token_usage]
    print(f"\nUnused tokens: {len(unused)} out of {len(tokenizer.vocab)}")
```

هذا سوف يكشف عن التوزيع في جدول الكلمات (Zipf)  توزيع زيف.‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## 实际应用(استعمل ذلك)

من الصفر التحقق من BPE 已能工作. الآن انظروا كيف هي أدوات الإنتاج.

### تيكتون (OpenAI)

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

تيكتون استخدام الروس 编写,并提供 Python 绑定, في كل ثانية يمكن ترميز عدة ملايين الكلمات.

### أجهزة إشارة للوجه

```python
from tokenizers import Tokenizer
from tokenizers.models import BPE
from tokenizers.trainers import BpeTrainer
from tokenizers.pre_tokenizers import ByteLevel

tokenizer = Tokenizer(BPE())
tokenizer.pre_tokenizer = ByteLevel()

trainer = BpeTrainer(vocab_size=1000, special_tokens=["<pad>", "<eos>", "<unk>"])
tokenizer.train(["corpus.txt"], trainer)

output = tokenizer.encode("The cat sat on the mat.")
print(f"Tokens: {output.tokens}")
print(f"IDs: {output.ids}")
```

تعبئة الوجوه الوهمية 库底层 مثل استخدام الخرق، يمكن أن تنتهي في بضع ثوان من GB 级语料 BPE 训练―― تدريب نموذج الخاص بك، يمكنك استخدامها――

### 加载 Llama 的分词器(تحميل Tokenizer للاما)

```python
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

text = "Tokenizers are the unsung heroes of LLMs"
tokens = tokenizer.encode(text)
print(f"Token IDs: {tokens}")
print(f"Tokens: {tokenizer.convert_ids_to_tokens(tokens)}")
print(f"Vocab size: {tokenizer.vocab_size}")

multilingual = ["Hello world", "Hola mundo", "Bonjour le monde"]
for text in multilingual:
    ids = tokenizer.encode(text)
    print(f"'{text}' -> {len(ids)} tokens")
```

إشارة إلى أن إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إشارة إ

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-tokenizer-analyzer.md`: a replicable tip word ((Prompt) ، يستخدم لتحليل كفاءة الكلمات في أي متن ومجموعة من النماذج.

## 练习(تمارين)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成"th",再由 "th" + "e" 变成"the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(رموز خاصة)`<pad>`.`<eos>`.`<unk>`, تقسيم الهوية 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(احتمال النسبة)取代频次──在同一语料上,以相同合并次训练 BPE 和 WordPiece──比较所得词表: أي نوع من الكلمات التي تظهر لها معنى لغوي أكثر؟

4. 构建多语言分词效率基准测试(المعيار)  لإنكليزية  西班牙语  中文 韩语 和阿拉伯语各取 10 个句子,使用 tiktoken(cl100k_base) 分词,测量每个字符的平均词元数,量化各语言的多语言税──

5. باستخدام أكبر لغة تدريب BPE 分词器، على سبيل المثال تحميل مقال فيكيپيديا 文章──调整并次数، جعل الاختلاف في النتائج على نفس النص لا يتجاوز 10%، وهذا سوف يساعدك على فهم العلاقة بين حجم الكلمات٬并次数 والجودة المضغوطة──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 词元（Token） | “一个单词” | 模型词表中的单位，可以是字符、子词、单词或多词片段 |
| 字节对编码（Byte Pair Encoding，BPE） | “某种压缩技术” | 迭代合并出现最频繁的相邻词元对，直到达到目标词表大小 |
| WordPiece | “BERT 的分词器” | 类似 BPE，但合并时最大化似然比 count(AB)/(count(A)*count(B))，而不是原始频次 |
| SentencePiece | “一个分词器库” | 独立于语言的分词器，直接处理原始 Unicode，不做预分词，支持 BPE 和 Unigram 算法 |
| 词表大小（Vocabulary size） | “它认识多少词” | 不同词元的总数：GPT-2 有 50,257 个，BERT 有 30,522 个，Llama 3 有 128,256 个 |
| 词元繁殖率（Fertility） | “这不是分词术语吧” | 每个词的平均词元数，用于衡量跨语言分词效率；1.0 为理想值，3.0 表示模型需要付出三倍工作量 |
| 字节级 BPE（Byte-level BPE） | “GPT 的分词器” | 在原始字节（0-255）而非 Unicode 字符上运行的 BPE，保证任何输入都不会出现未知词元 |
| 合并表（Merge table） | “分词器文件” | 训练学到的词元对合并操作的有序列表，它本身就是分词器，且顺序很重要 |
| 预分词（Pre-tokenization） | “按空格拆分” | 子词分词前应用的规则，包括空白拆分、数字分离、标点处理 |
| 压缩比（Compression ratio） | “分词器有多高效” | 生成词元数除以输入字节数；越低表示压缩越好、推理越快 |

## 延伸阅读(تعالي القراءة)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- 将 BPE 引入自然语言处理 (NLP) 论文,把1994年的压缩算法变成现代分词的基础
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现,供 GPT-3.5/4/4o استخدام
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具備                                                                                                                                                                                                                                                             
