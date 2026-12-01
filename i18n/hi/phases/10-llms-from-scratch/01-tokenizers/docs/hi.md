# 分词器( टोकनाइज़र):BPE、WordPiece、SentencePiece

> 大语言模型 (Large Language Model,LLM) पढ़ के अंग्रेजी नहीं, बल्कि पूरा संख्या,

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 零实现字节对编码(बाइट जोड़ी एन्कोडिंग,BPE) 、WordPiece 和一元语言模型(Unigram)分词算法, अपनी-अपनी संयुक्त रणनीति की तुलना करें
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
- 分析不同语言和代码中的分词异常, विशिष्ट分词器失效 की स्थिति का पता लगाएं
- उपयोग करें tiktoken 和 वाक्य टुकड़ा 库对文本分词,并检查生成的词元(Token) ID

## 问题(प्रश्न)

大语言模型不读英语,也不读任何语言──它读的是数字──

"हैलो, दुनिया! " को "हैलो, दुनिया! " में बदलना है। यह एक शब्द है। प्रत्येक शब्द, प्रत्येक रिक्त स्थान, प्रत्येक बिंदु को पहले पूर्णांक में परिवर्तित किया जाना चाहिए, ताकि मॉडल इसे संभाल सके। यह परिवर्तन मध्यम नहीं है। यह कुछ परिकल्पनाओं को मॉडल में समेकित करेगा, जो बाद में रद्द नहीं किया जा सकता है।

设计不当,模型就会浪费容量,多个词元编码常见词――"दुर्भाग्य से" एक के बजाय चार शब्द में बदल जाएगा――多音节词密集文本,你的128K上下文窗口 (Context Window) के लिए 75% छोटा होने के बराबर है――设计得当, इसी तरह की खिड़की दो गुना अर्थों को समायोजित कर सकती है―― यह मॉडल कोड को संभालने में अच्छा है और यह मॉडल पायथन पर काम करता है के बीच अंतर, अक्सर शब्द विभाजन के प्रशिक्षण के तरीके पर निर्भर करता है

आप GPT-4 या Claude ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ् ्

## 概念(कन्सेप्ट)

### 三种失败的方法与一种胜出的方法三种失败的方法 (और एक जो जीता)

पाठ को संख्यात्मक रूप से परिवर्तित करने के तीन प्रकार के सीधा-सादा तरीके हैं।

**词级分词（Word-level tokenization）**按空格和标点拆分──" बिल्ली बैठ गई" 变成 ["The", "cat", "sat"]── यह बहुत सरल है, लेकिन "tokenization" है? GPT-4o" है? या "Geschwindigkeitsbegrenzung" इस तरह के德语复合词呢? शब्द श्रेणी विधि की आवश्यकता है विशाल शब्द表, ताकि सभी भाषाओं में प्रत्येक शब्द को कवर कर सकें──漏掉一个词,就会出现令人疼痛的词`[UNK]`词元, मॉडल के बराबर 我完全不知道这是什么──仅英语中有超过一百万种词形──再加上代码、URL、科学记号法等100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"हैलो" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字级词元的句子,会变成50个字级词元──模型必须学习"t",、"h"、"e" 合起来就是"the",把注意力注重)

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词分解成有意义的片段:"不快乐" 变成 ["un", "happy", "ness"]──词表大小可控,为30K到128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼成──

आधुनिक भाषा मॉडल सभी उपयोग करते हैं子词分词,GPT-2、GPT-4、BERT、Llama 3、Claude 无一例外──区别在采用哪种算法──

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

### 字节对编码(बीपीई: बाइट जोड़ी एन्कोडिंग)

बीपीई मूल रूप से एक लालचपूर्ण संपीड़न एल्गोरिथ्म है, जिसे बाद में分词――其思路简单到一张索引卡就能写下―― में इस्तेमाल किया गया।

एक ही अक्षर से शुरू होकर, प्रत्येक एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक दूसरे के साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक साथ एक साथ एक दूसरे के साथ एक साथ एक दूसरे के साथ एक साथ एक साथ एक दूसरे के साथ एक साथ एक साथ एक साथ एक साथ एक दूसरे के साथ एक साथ एक साथ एक साथ एक साथ एक दूसरे के साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ एक साथ

```figure
tokenizer-bpe
```

नीचे दिखाएँ कि बीपीई कैसे "कम" ̊"कम" और "नया"  के कारण बनता हैः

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

合并表(Merge table) =分词器──编码新文本时,应按训练时学到的顺序执行合并──训练语料决定有哪些合并规则,而这个选择会永久影响模型的内容──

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

### 字节级 BPE(बाइट-स्तर BPE):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255) ⋅ इसलिए आधार शब्द表恰好有 256 项, किसी भी भाषा या编码 को संभाल सकता है, और अज्ञात शब्द उत्पन्न नहीं होगा ⋅

जीपीटी-2 ने इस पद्धति को पेश किया है। आधार शब्द表覆盖所有可能的字节,BPE 合并并 इस आधार पर किया गया है। OpenAI के टिक टोकन库 ने字节级 BPE को लागू किया है। प्रत्येक मॉडल के शब्द表大小如下:

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4:~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### WordPiece (BERT)

WordPiece BPE के समान दिखता है, लेकिन यह मूल बार नहीं है, बल्कि अधिकतम प्रशिक्षण डेटा की संभावनाओं की तरह हैः

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

BPE  प्रश्न यह है कि:  किस भाग में सबसे अधिक घटनाएं हुई हैं?  WordPiece  प्रश्न यह है कि:  किस भाग में सामूहिक घटनाओं की आवृत्ति अपेक्षित से अधिक है? इस छोटे से अंतर से अलग शब्दप्रकाश उत्पन्न होता है。 WordPiece  में सामूहिक घटनाओं की संभावना अपेक्षा से अधिक होती है, न कि केवल उच्च-अवधि के अंशों में।

WordPiece भी "##" का उपयोग करता है

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" का अर्थ है कि यह खंड पहले एक शब्द के पीछे है।

### वाक्यछंद (लमा, टी5)

SentencePiece को मूल यूनिकोड 字符流── में कोई पूर्व-शब्द नहीं होगा, और यह किसी विशेष भाषा के शब्द सीमा नियम का उपयोग नहीं करेगा।

वाक्यपीस 支持两种算法:
- **BPE 模式**: मानक बीपीई के साथ एक ही संयोजन तर्क, सीधे मूल वर्ण क्रम में प्रयोग किया जाता है
- **Unigram 模式**: से बड़ा शब्द表 शुरू,代删除对整体似然影响最小的词元──与 BPE相反, यह शाखा काटना है और नहीं संयुक्त करना──

Llama 2 प्रयोग वाक्यपीस BPE, शब्द表 में 32,000 个词元──T5 प्रयोग वाक्यपीस यूनिग्राम, इसी तरह में 32,000 个词元── ध्यान दें: Llama 3 改用基于 टिक टोकन के字节级 BPE 分词器,词表 में 128,256 个词元──

### 词表大小的权衡(शब्द संग्रह आकार व्यापार)

यह एक वास्तविक इंजीनियरिंग निर्णय है, जिसका प्रभाव मापकर लिया जा सकता है।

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

देखें विशिष्ट संख्याः 128K शब्द का चयन 4,096 आयामों में शामिल है, केवल में इम्बेड किए गए रचकों में 128,000 x 4,096 = 5.24 बिलियन पैरामीटर हैं। 32K शब्द का चयन 1.31 बिलियन पैरामीटर है।

लेकिन अधिक शब्द प्रदर्शन के लिए पाठ के संपीड़न भी अधिक पर्याप्त है। अंग्रेजी में, 32K शब्द प्रदर्शन के लिए 100 शब्द की आवश्यकता होती है, 128K शब्द प्रदर्शन के लिए केवल 70 शब्द की आवश्यकता होती है। इसका मतलब है कि उत्पादन समय में अग्रिम प्रसारण (प्रोवर्स पास) की संख्या 30% कम हो जाती है।

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约100K,Llama 3 为 128K,GPT-4o 为 200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (बहुभाषी कर)

मुख्य रूप से अंग्रेजी प्रशिक्षण के लिए शब्द का उपयोग अन्य भाषाओं के लिए अनुकूल नहीं है। जीपीटी-2 के शब्द का उपयोग करने के लिए शब्द का उपयोग करने के लिए, औसत शब्द को 2-3 शब्दों की आवश्यकता होती है।

यही कारण है कि लैमा 3 ने शब्द सूची को 32K से बढ़ाकर चार गुना बढ़ाकर 128K कर दिया है।

```figure
tokenizer-tradeoff
```

## 动手实现(यह निर्माण)

### 步骤 1:字符级分词器(चरण 1: वर्ण-स्तर टोकनाइज़र)

字符级分词器把每个字符映射到它的 यूनिकोड 码点(Code point) ⋅ प्रशिक्षण की आवश्यकता नहीं है, कोई अज्ञात शब्द नहीं है, केवल प्रत्यक्ष映射──

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"हैलो" 变成 [104, 101, 108, 108, 111]── प्रत्येक अक्षर हैं स्वतंत्र शब्द元── यह है बाद续改进的基线──

### 步骤 2: शून्य से BPE 分词器实现 से(चरण 2: BPE टोकनराइज़र स्क्रैच से)

开始真正实现──我们像GPT-2一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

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

प्रशिक्षण चक्र बीपीई का मूल है: सांख्यिकीय समीकरण के प्रति, संयुक्त अधिवेशन के बाद उच्चतम, पुनः दोहराव।`num_merges`轮后,词表 256 个基础字节增长为 256 + num_merges 项──

编码必须严格按照学习顺序执行合并―― यह महत्वपूर्ण हैः यदि प्रथम बार合并生成 "th", द्वितीय बार生成 "the",编码时就必须先执行第一次合并,才能在第五次使用"th" + "e" 得到"the"――

解码则相反:在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### 步骤 3:编码与解码往返验证(चरण 3: एन्कोड और डिकोड राउंडट्रिप)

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

压缩比 (compression ratio) 分词器 के प्रभावों को दर्शाता है। 比值 0.50, जो शब्दों की संख्या को आधे से कम करने के लिए संपीड़ित करता है।

### 步骤 4: TikTok के साथ तुलना करें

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

tiktoken पूरी तरह से एक ही एल्गोरिथ्म का उपयोग करता है, लेकिन प्रशिक्षण पाठ में 100 GB है, और 100,000 बार एक साथ मिला है।

### 步骤 5:词表分析(चरण 5: शब्दावली विश्लेषण)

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

यह शब्द सूची में विस्तृत वितरण (Zipf वितरण) को प्रकट करेगा। कुछ शब्द बहुमत का उपयोग करते हैं, जैसे कि रिक्त, "the"、"e"; अधिकांश शब्द बहुत कम उपयोग करते हैं।

## 实际应用(इसे उपयोग करें)

अब देखिए उत्पादन उपकरण क्या हैं।

### टिक टॉक (ओपनएआई)

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

tiktoken उपयोग Rust 编写,并提供 Python 绑定, प्रति सेकंड कई लाख शब्दों को कोड करने योग्य है।

### गले लगाना चेहरा टोकन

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

गले लगाना चेहरा टोकन बनाने वाले 库 तल्लो स्तर भी उपयोग करते हैं रुस्ट, आप कुछ ही सेकंड में पूरा कर सकते हैं GB 级语料 के BPE 训练―― प्रशिक्षण अपने मॉडल, आप इसे उपयोग कर सकते हैं――

### 加载 Llama 的分词器(लोडिंग Llama के टोकनाइज़र)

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

Llama 3 के 128K शब्द का प्रदर्शन गैर-अंग्रेजी ग्रंथों के संपीड़न से स्पष्ट रूप से बेहतर है GPT-2 के 50K शब्द का प्रदर्शन। आप व्यक्तिगत रूप से पुष्टि कर सकते हैंः

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-tokenizer-analyzer.md`: एक दोहराया जा सकता सुझाव शब्द ((प्रॉम्प्ट), किसी भी पाठ और मॉडल संयोजन की分词效率 का विश्लेषण करने के लिए उपयोग किया जाता है। एक पाठ नमूना प्रदान करें, यह आपको बताएगा कि किस मॉडल का分词器 इसे संसाधित करने के लिए सबसे उपयुक्त है।

## 练习(अनुশীলन)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成"th",再由 "th" + "e" 如何变成"the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(विशेष टोकन)`<pad>``<eos>``<unk>`, आवंटित आईडी 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(संभाव्यता अनुपात)取代频次──在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表: किस प्रकार के उत्पन्न हुए子词更有语言学意义?

4. 构建多语言分词效率基准测试(Benchmark) ⋅为英语、西班牙语、中文、韩语和阿拉伯语各取 10 个句子,使用Tiktoken(cl100k_base) 分词, माप प्रत्येक वर्ण के औसत शब्द संख्या, माप विभिन्न भाषाओं के 多语言税──

5. बड़े भाषा सामग्री प्रशिक्षण BPE 分词器, उदाहरण के लिए डाउनलोड एक विकिपीडिया 文章──调整并次数, ताकि संपीड़न अनुपात और टिक टोकन के समान पाठ पर परिणामों में अंतर 10% से अधिक न हो। यह आपको भाषा सामग्री के आकार,并次数 और संपीड़न गुणवत्ता के बीच संबंध को समझने में मदद करेगा।

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- BPE को प्राकृतिक भाषा प्रसंस्करण (NLP) में शामिल करना, 1994 के संपीड़न एल्गोरिदम को आधुनिक分词 के आधार में बदलना
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现, के लिए GPT-3.5/4/4o उपयोग
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)--  रस्ट सेक्सनेबल उत्पादन श्रेणी分词器 प्रशिक्षण उपकरण
