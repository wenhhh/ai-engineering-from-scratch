# 零构建分词器(क्रैच से टोकन बनाने)

> पहला पाठ तुम्हें खिलौने देता है, यह पाठ तुम्हें वास्तविक युद्ध के उपकरण देता है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01 课（分词器：BPE、WordPiece、SentencePiece）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建生产级字节对编码(बाइट जोड़ी एन्कोडिंग,BPE)分词器,处理 यूनिकोड、空白规范化和特殊词元
- 实现字节级回退 (Byte-level fallback),让分词器能够编码任何输入,包括表情符号、中日韩文字和代码,而不产生未知词元
- 加入预分词(पूर्व टोकनकरण) 正则表达式模式,在应用 BPE 合并前按词边界分文本
- भाषा सामग्री पर स्वयं परिभाषित शब्द निकालने का अभ्यास करें, और बहुभाषी ग्रंथों पर इसे टिक्टोकन के साथ संपीड़न के अनुपात के साथ तुलना करें

## 问题(प्रश्न)

कक्षा 1  के बीपीई 分词器能处理英文文本──现在试试日文、表情符号,或混合制表符和空格的 Python 代码──

यह समस्याएं पैदा होगी.

नहीं बीपीई 错了, बल्कि实现不完整了――生产级分词器 应处理任意编码的原始字节,在分分前规范化 यूनिकोड,管理永不参与合并的特殊词元(特殊代币),串联预分词与子词分,并且速度必须足够快,不能成为处理15亿万元的训练流水线的瓶──

जीपीटी-2 के विभाजन में 50,257 शब्द होते हैं, लमा 3 में 128,256 शब्द होते हैं, जीपीटी-4 में लगभग 100,000 शब्द होते हैं। ये खिलौना-वर्ग के आंकड़े नहीं हैं। शब्द-प्रकाश के पीछे के संयोजन में 100 जीबी ग्रंथों पर प्रशिक्षित किया गया है; जबकि सीमांत तंत्र, जिसमें विनियमन, पूर्व-उपसर्ग शब्द, विशेष शब्द-प्रवेश, चैट-मॉडेल प्रारूपण शामिल हैं, निर्धारित करते हैं कि विभाजन में केवल "हैलो दुनिया" को संसाधित करने का अधिकार है, या पूरे इंटरनेट को संसाधित करने में सक्षम है।

आप इन तंत्रों को स्वयं ही बना लेंगे।

## 概念(कन्सेप्ट)

### 完整流水线(पूरी पाइपलाइन)

उत्पादन श्रेणी शब्दयंत्र एक एकल एल्गोरिथ्म नहीं है, बल्कि यह पांच चरणों से बनी धारा है, प्रत्येक चरण एक अलग समस्या को हल करता है।

```mermaid
graph LR
    A[原始文本] --> B[规范化]
    B --> C[预分词]
    C --> D[BPE 合并]
    D --> E[特殊词元]
    E --> F[词元 ID]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style C fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
```

प्रत्येक चरण में स्पष्ट कार्य होते हैंः

| 阶段 | 功能 | 重要性 |
|-------|-------------|----------------|
| 规范化（Normalize） | Unicode NFKC 规范化，可选转小写、去除重音 | "fi" 连字（U+FB01）变成 "fi" 两个字符。否则，同一个词会得到不同词元。 |
| 预分词（Pre-Tokenize） | 在 BPE 前将文本拆成块 | 防止 BPE 跨词边界合并。"the cat" 绝不应产生 "e c" 词元。 |
| BPE 合并（BPE Merge） | 将学到的合并规则应用于字节序列 | 核心压缩步骤，将原始字节变成子词词元。 |
| 特殊词元（Special Tokens） | 注入 [BOS]、[EOS]、[PAD] 和聊天模板标记 | 这些词元有固定 ID，永不参与 BPE 合并。模型靠它们识别结构。 |
| ID 映射（ID Mapping） | 将词元字符串转换为整数 ID | 模型看到的是整数，而不是字符串。 |

### 字节级 BPE(बाइट-स्तर BPE)

कक्षा 1  के分词器处理 UTF-8 字节, यह विकल्प है के लिए पर. लेकिन हम एक महत्वपूर्ण सवाल छोड़ दियाः इन字节 को प्रभावी नहीं हैं UTF-8 字节 के लिए कैसे होगा?

字节级 BPE प्रत्येक संभावित字节值 ((0-255) को वैध शब्द के रूप में माना जाएगा, इस प्रकार इस समस्या को हल किया जा सकता है।

GPT-2 एक युक्ति जोड़ता हैः प्रत्येक वर्ण को मुद्रित करने योग्य यूनिकोड 字符 के रूप में मैगज़ेट करें, शब्द表 को मानव पठनीय बनाए रखें।

वास्तविक लाभ यह है कि, बाइट्स क्लास बीपीई दुनिया की हर भाषा को संभाल सकता है। प्रत्येक में 3 यूटीएफ-8 बाइट्स होते हैं। जापानी भाषा में 3-4 बाइट्स हो सकते हैं।

### 预分词(पूर्व टोकनाइज़ेशन)

BPE में 处理文本前, पहले आवश्यक है कि पाठ को टुकड़े में तोड़ दिया जाए, ताकि एक संयोजन एल्गोरिथ्म शब्द के क्रॉस-वर्ड बॉर्डर के शब्द के निर्माण को रोक सके।

GPT-2 使用正则表达式 (सामान्य अभिव्यक्ति) मोड तोड़分文本:

```
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

इस प्रकार "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "मक्खी" "म "मक्खी" "मक्खी" "म "मक्खी" "म "मक्खी" "म "मक्खी" "म "म "मक्खी" "म "म "मक्खी" "म "म "म "मक्खी" "म "म "म "म "म "मक्खी" "म "म "म "म "म "मक्खी" "म "म "म "म "मक्खी" "म "म "म "म "म "म "म "म "म "म "मक्खी" "म "म "म "म "म "म "म "म "मक्खी" "म "म "म "म "म "म "म "म "म "म" के "म "म "म "म "म "म" के "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "म "

Llama उपयोग वाक्य टुकड़ा, पूरी तरह से सही अभिव्यक्ति से कूद गया। यह एक लंबी श्रृंखला के रूप में मूलभूत शब्द प्रवाह को दर्शाता है, जिससे बीपीई खुद को सीमाओं का पता लगाने में मदद करता है। यह अधिक सरल है, लेकिन यह बीपीई को अधिक बनाने की स्वतंत्रता देता है।

इस चयन महत्वपूर्ण है। जीपीटी-2 के सही अभिव्यक्ति शब्द को एक शब्द के अंत में "the" और अगले शब्द के अंत में "the" के साथ जोड़ने से रोकती है। वाक्य का टुकड़ा इस प्रकार के संचालन की अनुमति देता है, कभी-कभी संक्षेप अधिक कुशल होता है, लेकिन शब्द की व्याख्या करना अधिक कठिन होता है।

### 特殊词元(विशेष टोकन)

所有生产级分词器都会为结构标记预留词元 ID:

| 词元 | 用途 | 使用模型 |
|-------|---------|---------|
| `[BOS]` / `<s>` | 序列起始 | Llama 3, GPT |
| `[EOS]` / `</s>` | 序列结束 | 所有模型 |
| `[PAD]` | 填充以对齐批次 | BERT, T5 |
| `[UNK]` | 未知词元，字节级 BPE 可消除它 | BERT, WordPiece |
| `<\|im_start\|>` | 聊天消息边界起始 | ChatGPT, Qwen |
| `<\|im_end\|>` | 聊天消息边界结束 | ChatGPT, Qwen |
| `<\|user\|>` | 用户轮次标记 | Llama 3 |
| `<\|assistant\|>` | 助手轮次标记 | Llama 3 |

特殊词元永远不会被 BPE 拆分──合并算法运行前,先精确匹配它们并替换它们为固定ID,周围文本则正常分词──

### 聊天模板(चैट टेम्पलेट्स)

यहाँ है जहाँ अधिकांश लोग उलझन में हैं, अधिकांश लोग गलत काम करते हैं।

के लिए चैट मॉडल भेजते समय, एपीआई स्वीकार संदेश सूची हैः

```
[
  {"role": "system", "content": "You are helpful."},
  {"role": "user", "content": "Hello"},
  {"role": "assistant", "content": "Hi there!"}
]
```

模型看的不是 JSON, बल्कि एक平词元序列──聊天模板(聊天模板) विशेष शब्द元 का उपयोग करके, संदेश को इस平序列 में परिवर्तित किया जाएगा── प्रत्येक प्रकार के मॉडल का अभ्यास अलग हैः

```
Llama 3:
<|begin_of_text|><|start_header_id|>system<|end_header_id|>

You are helpful.<|eot_id|><|start_header_id|>user<|end_header_id|>

Hello<|eot_id|><|start_header_id|>assistant<|end_header_id|>

Hi there!<|eot_id|>

ChatGPT:
<|im_start|>system
You are helpful.<|im_end|>
<|im_start|>user
Hello<|im_end|>
<|im_start|>assistant
Hi there!<|im_end|>
```

模板弄错,模型就会输出垃圾── यह केवल एक सटीक प्रारूप पर प्रशिक्षित किया गया है── कोई भी विकृति, थोड़ा एक परिवर्तन करें、 बदलना एक शब्द、多一个空格,都会使输入偏离训练分布──

### 速度(गति)

पाइथन उत्पादन पर्यावरण के लिए बहुत धीमी है।

OpenAI के टिकटोक Rust के साथ 编写并提供 Python 绑定,HuggingFace टोकनाइज़र भी Rust,SentencePiece का उपयोग C++──相比纯 Python, वे 10-100 倍提速可──

उदाहरण के लिए, Llama 3 के लिए 15 बिलियन शब्द को संसाधित करने के लिए, यदि प्रति सेकंड 100 मिलियन शब्द को संसाधित करना, तो फास्ट पाइथन 实现, 174 दिनों की आवश्यकता है; यदि प्रति सेकंड 1 बिलियन शब्द को संसाधित करना, तो केवल 1.7 दिनों की आवश्यकता है।

उपयोग करें पायथन 实现 算法 को समझने के लिए ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

```figure
weight-tying
```

## 动手实现(यह निर्माण)

### 步骤 1:字节级编码(चरण 1: बाइट-स्तर एन्कोडिंग)

पूर्व打基础: किसी भी字符串 को字节 क्रम में परिवर्तित करें, प्रत्येक字节 को प्रदर्शित करने के लिए मुद्रित करने योग्य字符 के लिए मैगज़ेट करें, पुनः उलट向返原。

```python
def bytes_to_tokens(text):
    return list(text.encode("utf-8"))

def tokens_to_text(token_bytes):
    return bytes(token_bytes).decode("utf-8", errors="replace")
```

प्रयोग बहुभाषी文本测试,查看字节数:

```python
texts = [
    ("English", "hello"),
    ("Chinese", "你好"),
    ("Emoji", "🔥"),
    ("Mixed", "hello你好🔥"),
]

for label, text in texts:
    b = bytes_to_tokens(text)
    print(f"{label}: {len(text)} chars -> {len(b)} bytes -> {b}")
```

"हैलो" 5 字节 है, "你好" 6 字节 है, प्रत्येक字符 3 字节 है, अग्नि अभिव्यक्ति प्रतीक 4 字节 है,

### 步骤 2:正则表达式预分词器(चरण 2: रेजेक्स के साथ प्री-टोकनीज़र)

प्रयोग GPT-2 का मूल अभिव्यक्ति मोड पाठ को खंडों में तोड़ना, प्रत्येक खंड स्वतंत्र रूप से BPE 分词── निष्पादित करना

```python
import re

try:
    import regex
    GPT2_PATTERN = regex.compile(
        r"""'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+"""
    )
except ImportError:
    GPT2_PATTERN = re.compile(
        r"""'(?:[sdmt]|ll|ve|re)| ?[^\W\d_]+| ?\d+| ?(?:[^\s\w]|_)+|\s+(?!\S)|\s+"""
    )

def pre_tokenize(text):
    return [match.group() for match in GPT2_PATTERN.finditer(text)]
```

`regex`模块支持 यूनिकोड 属性转义,`\p{L}`表示字母,`\p{N}`表示数字──标准库 `re`                                                                                                                                                                                                                                                              `\w`构造相同的字符类:`[^\W\d_]`匹配任意 यूनिकोड 字母,`\d`匹配任意 यूनिकोड 数字──生产级多语言分词器应安装 `regex`

试一下:

```python
print(pre_tokenize("Hello, world! Don't stop."))
# ['Hello', ',', ' world', '!', ' Don', "'t", ' stop', '.']
```

पूर्वनिर्देशित रिक्त स्थान अभी भी इसके पीछे के शब्दों पर संलग्न है।`Hello`◊ संक्षिप्त रूप में में पर छोड़ने के लिए अलग-अलग, एक अलग टुकड़े में बिन्दु को तोड़ने के लिए।

### 步骤 3:在字节序列上执行 BPE(चरण 3: बाइट अनुक्रम पर BPE)

核心算法 第01 课程 से आया है, लेकिन अब अलग-अलग रूप से प्रत्येक पूर्व分词块 को संभाल रहा है।

```python
from collections import Counter

def get_byte_pairs(chunks):
    pairs = Counter()
    for chunk in chunks:
        byte_seq = list(chunk.encode("utf-8"))
        for i in range(len(byte_seq) - 1):
            pairs[(byte_seq[i], byte_seq[i + 1])] += 1
    return pairs

def apply_merge(byte_seq, pair, new_id):
    merged = []
    i = 0
    while i < len(byte_seq):
        if i < len(byte_seq) - 1 and byte_seq[i] == pair[0] and byte_seq[i + 1] == pair[1]:
            merged.append(new_id)
            i += 2
        else:
            merged.append(byte_seq[i])
            i += 1
    return merged
```

### 步骤 4: विशेष शब्द元处理(चरण 4: विशेष टोकन हैंडलिंग)

特殊词元需要精确匹配和固定 ID, वे पूरी तरह से BPE से परे हैं

```python
class SpecialTokenHandler:
    def __init__(self):
        self.special_tokens = {}
        self.pattern = None

    def add_token(self, token_str, token_id):
        self.special_tokens[token_str] = token_id
        escaped = [re.escape(t) for t in sorted(self.special_tokens.keys(), key=len, reverse=True)]
        self.pattern = re.compile("|".join(escaped))

    def split_with_specials(self, text):
        if not self.pattern:
            return [(text, False)]
        parts = []
        last_end = 0
        for match in self.pattern.finditer(text):
            if match.start() > last_end:
                parts.append((text[last_end:match.start()], False))
            parts.append((match.group(), True))
            last_end = match.end()
        if last_end < len(text):
            parts.append((text[last_end:], False))
        return parts
```

### 步骤 5:完整分词器类(चरण 5: पूर्ण टोकनाइज़र वर्ग)

सभी चरणों को जोड़ें: नियमनीकरण, विशेष शब्दों के अनुसार विभाजन, पूर्व शब्द, बीपीई, संयुक्त रूप से, आईडी के लिए मैपिंग

```python
import unicodedata

class ProductionTokenizer:
    def __init__(self):
        self.merges = {}
        self.vocab = {i: bytes([i]) for i in range(256)}
        self.special_handler = SpecialTokenHandler()
        self.next_id = 256

    def normalize(self, text):
        return unicodedata.normalize("NFKC", text)

    def train(self, text, num_merges):
        text = self.normalize(text)
        chunks = pre_tokenize(text)
        chunk_bytes = [list(chunk.encode("utf-8")) for chunk in chunks]

        for i in range(num_merges):
            pairs = Counter()
            for seq in chunk_bytes:
                for j in range(len(seq) - 1):
                    pairs[(seq[j], seq[j + 1])] += 1
            if not pairs:
                break
            best = max(pairs, key=pairs.get)
            new_id = self.next_id
            self.next_id += 1
            self.merges[best] = new_id
            self.vocab[new_id] = self.vocab[best[0]] + self.vocab[best[1]]
            chunk_bytes = [apply_merge(seq, best, new_id) for seq in chunk_bytes]

    def add_special_token(self, token_str):
        token_id = self.next_id
        self.next_id += 1
        self.special_handler.add_token(token_str, token_id)
        self.vocab[token_id] = token_str.encode("utf-8")
        return token_id

    def encode(self, text):
        text = self.normalize(text)
        parts = self.special_handler.split_with_specials(text)
        all_ids = []
        for part_text, is_special in parts:
            if is_special:
                all_ids.append(self.special_handler.special_tokens[part_text])
            else:
                for chunk in pre_tokenize(part_text):
                    byte_seq = list(chunk.encode("utf-8"))
                    for pair, new_id in self.merges.items():
                        byte_seq = apply_merge(byte_seq, pair, new_id)
                    all_ids.extend(byte_seq)
        return all_ids

    def decode(self, ids):
        byte_parts = []
        for token_id in ids:
            if token_id in self.vocab:
                byte_parts.append(self.vocab[token_id])
        return b"".join(byte_parts).decode("utf-8", errors="replace")

    def vocab_size(self):
        return len(self.vocab)
```

### 步骤 6:多语言测试(चरण 6: बहुभाषी परीक्षण)

असली परीक्षा आ गई: इसे अंग्रेजी, चीनी, अभिव्यक्ति और कोड से निपटने दें।

```python
corpus = (
    "The quick brown fox jumps over the lazy dog. "
    "The quick brown fox runs through the forest. "
    "Machine learning models process natural language. "
    "Deep learning transforms how we build software. "
    "def train(model, data): return model.fit(data) "
    "def predict(model, x): return model(x) "
)

tok = ProductionTokenizer()
tok.train(corpus, num_merges=50)

bos = tok.add_special_token("<|begin|>")
eos = tok.add_special_token("<|end|>")

test_texts = [
    "The quick brown fox.",
    "你好世界",
    "Hello 🌍 World",
    "def foo(x): return x + 1",
    f"<|begin|>Hello<|end|>",
]

for text in test_texts:
    ids = tok.encode(text)
    decoded = tok.decode(ids)
    print(f"Input:   {text}")
    print(f"Tokens:  {len(ids)} ids")
    print(f"Decoded: {decoded}")
    print()
```

中文字符每产生3字节,表情符产生4字节──它们都不会使分词器崩,也不会产生未知词元──这是字节级 BPE的能力──

## 实际应用(इसे उपयोग करें)

### तुलना करें वास्तविक टोकन बनाने वाले (Real Tokenizers)

加载 Llama 3、GPT-4 和 Mistral 的实际分词器, देखें कि वे एक ही बहुभाषी ग्रंथों को कैसे संभालते हैं。

```python
import tiktoken

gpt4_enc = tiktoken.get_encoding("cl100k_base")

test_paragraph = "Machine learning is powerful. 机器学习很强大。 L'apprentissage automatique est puissant. 🤖💪"

tokens = gpt4_enc.encode(test_paragraph)
pieces = [gpt4_enc.decode([t]) for t in tokens]
print(f"GPT-4 ({len(tokens)} tokens): {pieces}")
```

```python
from transformers import AutoTokenizer

llama_tok = AutoTokenizer.from_pretrained("meta-llama/Meta-Llama-3-8B")
mistral_tok = AutoTokenizer.from_pretrained("mistralai/Mistral-7B-v0.1")

for name, tok in [("Llama 3", llama_tok), ("Mistral", mistral_tok)]:
    tokens = tok.encode(test_paragraph)
    pieces = tok.convert_ids_to_tokens(tokens)
    print(f"{name} ({len(tokens)} tokens): {pieces[:20]}...")
```

समान एक文本会得到不同词元数――拥有128K 词表的Llama 3 更充分地合并常见模式;100K 词表的GPT-4 居中;32K 词表的Mistral会产生更多词元,但嵌层更小──

权衡始终相同: बड़ा शब्द表 का अर्थ होता है छोटा क्रम, लेकिन参数更多──

## 交付成果(जहाज यह)

इस वर्ग में एक लेख प्रकाशित किया गया है जिसका उपयोग निर्माण और उत्पादन के लिए किया जाता है।`outputs/prompt-tokenizer-builder.md`

## 练习(अनुশীলन)

1. **简单：**添加 `get_token_bytes(id)`方法,显示任意词元 ID के मूल字节── इसका प्रयोग सबसे आम के लिए प्रयोग करें
2. **中等：**实现 लामा 风格的预分词器,按空白和数字分分,但保留前导空格──在同一语料上,将其词表与GPT-2 正则表达方案相比较──
3. **困难：**添加聊天模板方法,接收 `{"role": ..., "content": ...}`消息列表,生成符合 Llama 3 聊天格式的正确词元序列──与 HuggingFace 实现对照测试──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 字节级 BPE（Byte-level BPE） | “处理字节的分词器” | 基础词表包含 256 个字节值的 BPE，可处理任意输入而不产生未知词元 |
| 预分词（Pre-tokenization） | “在 BPE 前拆分” | 基于正则表达式或规则的拆分，防止 BPE 跨词边界合并 |
| NFKC 规范化（NFKC normalization） | “清理 Unicode” | 先规范分解再兼容合成，将 "fi" 连字变成 "fi"，将全角 "A" 变成 "A" |
| 聊天模板（Chat template） | “消息如何变成词元” | 将角色与内容消息列表转换为扁平词元序列的精确格式，各模型不同，且必须匹配训练格式 |
| 特殊词元（Special tokens） | “控制词元” | 绕过 BPE 的保留词元 ID，包括 [BOS]、[EOS]、[PAD] 和聊天标记，在合并前精确匹配 |
| 词元繁殖率（Fertility） | “每词词元数” | 输出词元数与输入词数之比；GPT-4 的英文为 1.3，韩文为 2-3，越高越浪费上下文 |
| tiktoken | “OpenAI 分词器” | 提供 Python 绑定的 Rust BPE 实现，比纯 Python 快 10-100 倍 |
| 合并表（Merge table） | “词表” | 训练学到的字节对合并有序列表，这就是分词器学到的知识 |

## 延伸阅读( आगे पढ़ना)

- [OpenAI tiktoken 源码](https://github.com/openai/tiktoken)-- GPT-3.5/4 उपयोग का रुस्ट बीपीई 实现
- [HuggingFace tokenizers 分词器库](https://github.com/huggingface/tokenizers)-- 支持 BPE、WordPiece、Unigram 的 Rust 分词器库
- [Llama 3 论文（Meta，2024）](https://arxiv.org/abs/2407.21783)-- 128K 词表及分词器 प्रशिक्षण细节
- [SentencePiece 论文（Kudo 与 Richardson，2018）](https://arxiv.org/abs/1808.06226)-- 独立于语言的分词
- [GPT-2 分词器源码](https://github.com/openai/gpt-2/blob/master/src/encoder.py)-- मूल वर्णमाला Unicode 映射 तक
