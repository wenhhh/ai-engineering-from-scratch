# 分词器(代码化器):BPE、WordPiece、SentencePiece

> 大语言模型 (大语言模型,LLM) 读的不是英语,而是整数――分词器 (Tokenizer) 决定这些整数是承载意义,也是在浪费表达空间――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 从零字节实现对编码,比较各自的合并策略
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(嵌入)参数
- 分析不同语言和代码中的分词异常,找出具体分词器失效的情况
- 使用tiktoken 和句子片 库对文本分词,并检查生成的词元(Token) ID

## 问题问题问题

大语言模型不读英语,也不读任何语言――它读的是数字――

把"你好,世界!"变成一个分词器. 每个单词, 每个空格, 每个标点都必须先转换为整数,模型才能处理.

设计不当,模型就会浪费容量,使用多个词元编码常见词语――"不幸的是"会变成四个词元,而不是一个――对于多音节词密集的文本,你的128K上下文窗口 (Context Window) 相当于缩小了75%――设计得当,同样的窗口就能容纳两倍的意义――这个模型擅长处理代码和这个模型处理Python 卡卡之间的差异,往往取决于分词器的训练方式――

你对GPT-4或Claude发出的每次应用程序编程接口 (API) 都按词元计费调用.模型每次生成一个词元都要消耗计算资源.表示输出所需的词元越来越少,端到端推理.

## 概念:概念

### 三种失败的方法与一种胜出的方法三种失败的方法 (和一个赢得的方法)

转换文本为数字有三种直观方法.

**词级分词（Word-level tokenization）**按空格和标点拆分──"猫坐了"变成了 ["The", "cat", "sat"]──很简单,但"代码化" 呢?GPT-4o" 呢?或"Geschwindigkeitsbegrenzung" 这样的德语复合词呢?词级方法需要庞大的词表,才能覆盖所有语言中的每个词──漏掉一个词,就会出现令人痛苦的词`[UNK]`词元,相当于模型说我完全不知道这是什么──只不过英语就有超过一百万种词形──再加上代码,URL,科学记号法和其他100种语言,就需要无限的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"你好" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百个字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字符级词元的句子,将变成50个字符级词元──模型必须学习"t",、"h"、"e" 合起来就是"the",把注意力注意) 容量耗尽在人类三岁就学会的事情上──

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词分解成有意义的片段:"不快乐" 变成 ["un", "happy", "ness"]──词表大小可控,为30K到128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼成──

现代大语言模型都使用子词分词,GPT-2、GPT-4、BERT、Llama 3、Claude 无一例外──区别在于采用哪种算法──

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

### 字节对编码(BPE:字节对编码)

的压缩算法 (BPE) 是一种贪心压缩算法,后来被用于分词――其思路简单到一张索引卡就能写下――

从单个字符开始,统计训练语料(Corpus) 中的每对相邻项,把出现最频繁的对合并成新词元――重复这个过程,直到达到目标词表大小――

```figure
tokenizer-bpe
```

下面展示了BPE如何处于"低""",低"和"新"的构成小语料:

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

合并表 (合并表) 就是分词器.编码新文本时,要按训练时学到的顺序执行合并.训练语料决定有哪些合并规则,而这种选择会永久影响模型看到的内容.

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

### 字节级 BPE(字节级 BPE):GPT-2、GPT-3、GPT-4

标准BPE 处理Unicode字符;字节级BPE 处理原始字节(0-255) ⋅因此基础词表恰好有256个,可以处理任何语言或编码,并且不会产生未知的词元──

GPT-2 引入了这种方法――基础词表覆盖所有可能的字节,BPE 合并并基于此进行――OpenAI的标库实现字节级 BPE,各模型的词表大小如下:

- 基因的使用量
- 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因: 基因:
- 其他类型: 基因 编码

### 字体 (BERT)

字体看起来与BPE类似,但选择合并项的方式不同. 它不使用原始频次,而是最大化训练数据的似然:

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

Piece 问:哪个对合出现频率超过随机情况的预期? 这种微小差异会产生不同的词表.

字片还使用"##" 前标记接续子词:

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" 前表示这个段子接在前一个词元后面──BERT 使用WordPiece,词表包含30,522个词元──说到BERT的各个变体,例如DistilBERT,需要注意罗伯塔的分词器实际上是BPE,而BERT本身使用WordPiece──

### 句子 (拉马,T5)

文本版将输入视为包含空白字符的原始 Unicode 字符流――它没有预分词 (Pre-tokenization) 步骤,也不使用特定语言的词边界规则,因此真正独立于语言,适用于中文、日文、泰文等不以空格分词的语言――

支持两种算法:
- **BPE 模式**按照标准BPE的合并逻辑相同,直接应用于原始字符序列
- **Unigram 模式**从大词表开始,代删除对整体似乎影响最小的词元. 相反,它做的是剪枝而不是合并.

拉马2 使用SentencePiece BPE,词表有32,000个词元──T5 使用SentencePiece Unigram,同样有32,000个词元──注意:拉马3 改用基于TikTok的字节级BPE 分词器,词表有128,256个词元──

### 词表大小的权衡(词汇尺寸交易)

这是一个真正的工程决策,其影响可以量化.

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

看具体数字:128K 词表配合4,096维嵌入,仅嵌矩阵就有128,000 x4,096 =5.24亿参数――32K 词表则是1.31亿参数――仅分词器的选择就带来了约400M的参数差异――

但更大的词表对文本的压缩也更充分. 同段英文,使用32K词表需要100个词元,使用128K词表可能只需要70个. 这意味着生成时前向传播 (前传) 次数减少了30%――对于数百万次请求的服务模型,这将直接降低计算成本――

趋势很明确:词表正在变大──GPT-2 使用 50,257个词元,GPT-4约100K,Llama 3为 128K,GPT-4o为 200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (多语言税)

韩文时,平均每一个词需要2-3个词;中文可能更糟. 这意味着韩语用户有效上下文窗口只有英语用户的一半:支付相同的价格,但获得较低的信息密度.

这就是Llama 3将词表从32K扩大到128K的原因.

```figure
tokenizer-tradeoff
```

## 动手实现(建立它)

### 步骤 1:字符级分词器(步骤 1:字符级标记器)

从基础做起──字符级分词器把每个字符映射到它的单码点 (码点) 〔代码点〕.不需要训练,没有未知词元,只有直接映射──

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"hello"变成了 [104, 101, 108, 108, 111]──每个字符都是独立词元──这就是后续改进的基线──

### 步骤 2:从零实现BPE 分词器(步骤 2:从零实现BPE标记器)

开始真正实现── 我们像GPT-2一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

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

训练循环是BPE的核心:统计相邻对,合并频次最高者,再重复.`num_merges`轮后,词表从 256 个基础字节增长为 256 + 号合

编码必须严格按照学习顺序执行合并. 这很重要:如果第1次合并生成"th",第5次生成"the",编码时就必须先执行第1次合并,才能在第5次使用"th" +"e"得到"the".

解码则相反:在词表中查找每个词元ID,拼接字节,再按 UTF-8 解码──

### 步骤3:编码与解码往返验证(步骤3:编码和解码回路)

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

压缩比率) 反映分词器的效果.比值为0.50,表示词元数被压缩到原始字节数量的一半,越低越好. 在训练语料上,比值通常较好;对于"不快乐" 这种在语料中未出现的分布外 (离分) 文本,比值会更差,因为分词器会对未见的模式返回字符级编码.

### 步骤 4:与TikTok比较(步骤 4:与Tiktok比较)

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

tiktoken 使用完全相同的算法,但训练文本有10000GB,并执行了100,000次合并.算法相同,区别是训练数据和合并次数.你的分词器只在一段文字上训练并合并40次,无法与海量语料上合并100K次的 tiktoken相比,但机制相同.

### 步骤 5:词表分析(步骤 5:词汇分析)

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

这会揭示词表中的齐普夫分布 (Zipf分布) .少数词元占大多数使用量,例如空格"",the"、"e";大多数词元很少使用.生产级分词器会针对这种分布优化:常见模式获得短词元ID,罕见模式则使用更长的表示.

## 实际应用 (使用它)

现在看看生产工具是什么样子.

### 投资者

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

果使用Rust编写,并提供Python 绑定,每秒编码数百万个词元──同样 BPE 算法,转变为工业级实现──

### 拥抱脸标记器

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

拥抱面孔代币器 库底层也使用了Rust,可以在几秒钟内完成 GB 级语料的 BPE 训练.

### 加载拉马的分词器(加载拉马的标记器)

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

拉马3的128K词表对非英语文本的压缩明显优于GPT-2的50K词表――你可以亲自验证:将同一句话的多种语言版本分别编码,再统计词元数――

## 交付成果(发送它)

本课产出发 `outputs/prompt-tokenizer-analyzer.md`简单的提示词,用于分析任意文本和模型组合的分词效率.

## 练习(练习)

1. 修改 BPE 分词器,在每个合并步骤打印词表――观察"t" + "h" 如何变成"th",再由"th" + "e" 变成"the"――追踪常见英文单词如何逐片组装起来――

2. 给BPE 分词器加入特殊词元(特殊代币)`<pad>`,我知道.`<eos>`,我知道.`<unk>`实现预分词步骤,在运行中 BPE 前按空白字符分分.

3. 实现 WordPiece 合并准则,以似然比 (相似之比) 取代频次――在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表:哪种产生的子词更有语言学意义?

4. 构建多语言分词效率基准测试 (基准测试)  设法:为英语,西班牙语,中文,韩语和阿拉伯语取10个句子,使用tiktoken,测量每个字符的平均词数,测量各语言的多语言税.

5. 用更大的语料训练 BPE 分词器,例如下载一篇维基百科文章.调整并次数,使压缩比与在同一文本上的结果差不多10%.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- 将BPE引入自然语言处理 (NLP) 的论文,将1994年的压缩算法变成现代分词的基础
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- 化编写、提供Python 绑定生产级BPE 实现,供GPT-3.5/4/4o使用
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具有性能的生产级分词器训练工具
