# 分词器(Tokenizers):BPE、WordPiece、SentencePiece

> Büyük Dil Model, LLM) Read'in İngilizce değil, tüm sayıların olmasıdır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- From零实现字节对编码,BPE) 、WordPiece 和一元语言模型,Unigram) 分词算法,各自的合并策略,比较
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
- 分析不同语言和代码中的分词异常,特定分词器失效的情形的找出
- kullanmak tiktoken 和 cümle parçası 库对文本分词,并检查生成的词元(Token) ID

## 问题(Problem)

Büyük dil model ne İngilizce okuyor ne de herhangi bir dil okuyor.

"Merhaba dünya!" ı [15496, 11, 995, 0] ına çevirmek, bir sözcük makinesi olarak kullanılır. Her kelime, her boşluk, her nokta önce bütün sayıya dönüştürülmelidir, model bunu işleyebilmelidir. Bu dönüşüm ortalama değildir.

设计不当,模型就会浪费容量,多词元编码常见词──"Ne yazık ki" bir değil, dört kelimeye dönüşecek──多音节词密集文文,你的128K 上下文窗口 (Kontext Window) için, %75'i azaltılmış demektir──design得当,同样窗口就能容两倍的意义──

GPT-4 veya Claude'un yayımladığı her uygulama programlama arayüzü (API) ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü

## 概念(Konsep)

### Üç başarısız yaklaşım ve bir kazanım)

Metni sayıya dönüştürmek için üç yöntemi vardır. Bunlardan ikisi büyük çapta uygulanmaya etkili şekilde yayılmamıştır.

**词级分词（Word-level tokenization）**按空格和标点拆分──"Kedi oturdu" 变成 ["The", "cat", "sat"]── çok basit, ama "tokenization" 呢?"GPT-4o" 呢? veya "Geschwindigkeitsbegrenzung" 这样德语复合词呢?词级方法需要庞大的词表,才能覆盖所有语言中的每个词──漏掉一个词,就会出现令人疼痛的词`[UNK]`词元, model sayın 我完全不知道这是什么──仅英语就有超过一百万种词形──再加代码、URL、科学记数法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"hello" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字级词元的句子,将变成50个字级词元──模型必须学习"t",、"h"、"e" 合起来就是"the",把注意力(注意) 容量耗在人类三岁就学会的事情上──

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词分解成有意的片段:"不快乐" 变成 ["un", "happy", "ness"]──词表大小可控,为30K至128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼成──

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

### 字节对编码(BPE: Byte Pair Encoding)

BPE, aslında açgözlülükle sıkıştırma algoritması (Greedy Compression Algorithm) bir tür algoritmasıydı.

Tek karakterden başlayan, statistics training语料(Corpus) içindeki her bir komşu element, en sık ortaya çıkan bir çiftin yeni kelimelere dönüşmesini sağlar.

```figure
tokenizer-bpe
```

Aşağıda BPE'nin nasıl "en düşük" ̳en düşük" ve "en yeni" den oluştuğunu göstermek için nedenler belirtilmiştir:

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

合并表(Merge table)就是分词器──编码新文本时,训练时学到的顺序执行合并──训练语料决定有哪些合并规则,而这个选择会永久影响模型的内容──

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

### 字节级 BPE(Byte-Level BPE):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255)。 bu nedenle temel kelime表恰好有 256 项,任何语言或编码处理,且不会产生未知词元──

GPT-2 bu yöntemi başlatmıştır. Bu yöntem temel kelime şablonunun tüm olası kelime şablonlarını kapsamaktadır. Bu temel üzerinde OpenAI'nin tiktok kutubunun BPE kaliteli kelime şablonunun büyüklüğü aşağıdaki şekilde gerçekleşmiştir:

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### WordPiece (BERT)

WordPiece BPE'ye benzer görünüyor, ancak birleştirme yöntemini seçmek farklıdır.

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

BPE sorusu:  Hangi çift en çok ortaya çıkıyor?  WordPiece sorusu:  Hangi çiftin ortak ortaya çıkış sıklığı beklenenin ötesine çıkıyor?  Bu küçük fark farklı kelime şekilleri oluşturacaktır.

WordPiece ayrıca "##" kullanıyor.

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" ön ifade eder bu bölümü bağlanmaktadır önce bir kelime arkası¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### CezaBöğüt (Llama, T5)

SentencePiece, boş beyaz karakterlerin içeren orijinal Unicode 字符流──i olarak girer.

Cevap: Piece 支持两种算法:
- **BPE 模式**Standart BPE'nin ortaklama logikası aynı, doğrudan orijinal karakter sırasına uygulanır
- **Unigram 模式**BPE'ye göre, kesim değil, birleşim yapmaktadır.

Llama 2 kullanıyor SentencePiece BPE,词表有32,000个词元──T5 使用 SentencePiece Unigram,同样有32,000个词元──注意:Llama 3 改用基于TikToken的字节级 BPE 分词器,词表有128,256个词元──

### 词表大小的权衡(Sözlük Boyutu İşlemleri)

Bu gerçek bir tasarım kararıdır, etkisi ölçülebilir.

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

Görelim: 128K 词表配合 4,096 维嵌入, sadece嵌入矩阵就有128,000 x 4,096 = 5.24 milyar参数──32K 词表则是1.31 milyar参数──仅分词器的选择就带来了约400M 的参数差──

Ama daha büyük kelime şefkatı metinlerin sıkıştırılmasına da daha fazla katkı sağlar. Aynı İngilizce, 32K kelime şefkatini kullanmak 100 kelime gerektirir, 128K kelime şefkatini kullanmak sadece 70 kelime gerektirir. Bu, üretim sırasında önde geçişlerin sayısı %30 azalır.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 yaklaşık 100K,Llama 3 için 128K,GPT-4o için 200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (Çoğu Dil Vergi)

İngilizce eğitiminin ana kısmı diğer dillere karşı dostu değildir. GPT-2'nin ayırt edici kelimeleri, ortalama olarak her kelimenin 2-3 kelimesi gerektirir.

İşte bu nedenle Llama 3 kelimelerin 32K'den 128K'ye 4 katına çıkarılması için neden oldu.

```figure
tokenizer-tradeoff
```

## 动手实现(Build It)

### 步骤 1:字符级分词器(Adım 1: Karakter-Denevi Tokenizer)

Temel olarak yapılmaktadır. Bilimsel karakter sınıfı, her bir karakterin Unicode'e yerleştirilmesini sağlar.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"hello" 变成 [104, 101, 108, 108, 111]── her karakter bağımsız kelimedir────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

### 步骤 2: BPE 分词器(Hatır 2: BPE Tokenizer sıfırdan)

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

訓練循環 BPE'nin çekirdeğidir: 統計相邻对,合并频次最高者,再重复──每次合并都将减少词元总数──经过`num_merges`轮后,词表 256 个基础字节增长为 256 + num_merges 项──

编码必须严格按照学习顺序执行合并――这很重要: eğer 1.次合并生成 "th", 5.次生成 "the",编码时就必须先执行 1.次合并,才能在第5次使用 "th" + "e" 得到 "the"――

解码则相反: 在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### 步骤 3:编码与解码往返验证(Adım 3: Encode ve Decode Roundtrip)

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

压缩比 (compression ratio) 分词器的效果. 比值为0.50,表示词元数被压缩到原始字节数的一半,越低越好. 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比 (compression ratio) 压缩比) 压缩比 (compression ratio) 压缩比值 (compression ratio) 压缩比值 (compression ratio) 压缩) 压缩比值 (compression ratio) 压缩 (compression ratio) 压缩) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩) 压缩 (compression ratio (compression ratio) 压缩) 压缩 (compression ratio (compression ratio) 压缩 (compression ratio) 压缩) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) 压缩) 压缩 (compression ratio) 压缩 (compression ratio) 压缩 (compression ratio) ), 压缩 (compression ratio (compression ratio (compression ratio) 压缩) ), 压缩 (compression ratio (compression ratio (compression

### 步骤 4: TikTok ile karşılaştırın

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

tiktoken tamamen aynı algoritmayı kullanır, ancak eğitim metni 100 GB'dır, ve 100.000 kez birleştirilmiştir. Aynı algoritma, farkı eğitim verisi ve birleştirilmiştir.

### 步骤 5:词表分析(Adım 5: Sözlük Analizi)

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

Bu, kelimenin şablondaki 齐普夫分布ı (Zipf dağılım) ı ortaya çıkarır.

## 实际应用(Use It)

Zülalı BPE'nin çalışmaya başladığını görüyor.

### tiktoken (OpenAI)

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

tiktoken kullanımı Rust 编写,并提供 Python 绑定,每秒编码数百万词元──同样 BPE 算法,转变为工业级实现──

### Kucaklayan Yüz Tokenizeri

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

Üstüne sarılan yüz tokenizeri de Rust'i kullanıyor. GB sınıfı dilinin BPE eğitimi birkaç saniye içinde tamamlanabiliyor.

### Llama'nın Tokenizer'ini yükleniyor)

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

Llama 3'ün 128K 词表, İngilizce olmayan metinlerin sıkıştırılmasına göre GPT-2'nin 50K 词表ından çok daha iyi.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-tokenizer-analyzer.md`Bir metin örneği, hangi modelin bir metin örneği daha iyi işlenmeye uygun olduğunu size söyler.

## 练习(Eğitimler)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成"th",再由 "th" + "e" 如何变成"the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(Special tokens)`<pad>`- Evet.`<eos>`- Evet.`<unk>`, paylaştırmak ID 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(概率比)取代频次──在同一语料上,以相同合并次训练 BPE 和 WordPiece──比较所得词表: hangi türden doğmuş子词更有语言学意义?

4. 构建多语言分词效率基准测试(Benchmark) ⋅为英语、西班牙语、中文、韩语和阿拉伯语各取 10 个句子,使用tiktoken(cl100k_base) 分词,测量每个字符的平均词元数,测量化各语言的多语言税──

5. Daha büyük bir dil tercüme eğitimi kullanarak BPE 分词器, örneğin bir Wikipedia yazı indirmek, tıklama oranını aynı metinde tiktoken ile sonuçların farkının %10'dan fazla olmamasına yardımcı olmak için tıklama oranı ve tıklama kalitesi arasındaki ilişkiyi anlamanıza yardımcı olacaktır.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- BPE'yi doğal dil işleme (NLP) çalışmalarına dahil etmek, 1994'teki basınç algoritmasını modern分词 temeline dönüştürmek
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现, GPT-3.5/4/4o için kullan
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具備 腐性能的生产级分词器訓練工具
