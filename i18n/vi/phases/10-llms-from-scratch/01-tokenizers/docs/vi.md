# 分词器(Tokenizers):BPE、WordPiece、SentencePiece

> Đại ngôn ngữ模型 (Large Language Model, LLM)读的不是英语,而是整数──分词器 (Tokenizer) quyết định những整数 này là chịu đựng nghĩa, cũng là lãng phí biểu hiện không gian──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ实现零字节对编码 (BPE)  WordPiece 和一元语言模型 (BPE)  Unigram (Unigram) 分词算法, so sánh các chiến lược hợp nhất của riêng mình
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
- 分析分词异常 trong các ngôn ngữ khác nhau và mã, tìm ra tình huống cụ thể của các phân từ không hiệu quả
- Sử dụng tiktoken 和 sentencepiece 库对文本分词,并检查生成的词元(Token) ID

## 问题(Vấn đề)

Đại ngôn ngữ mô hình không đọc tiếng Anh, cũng không đọc bất kỳ ngôn ngữ nào. Nó đọc là số.

Để "Hello, world!"  biến thành [15496, 11, 995, 0] là một phần từ. Mỗi từ, mỗi trống, mỗi điểm phải được chuyển đổi thành số nguyên, mô hình có thể xử lý.

设计不当,模型就会浪费容量,使用多个词元编码常见词――"khán giả" sẽ biến thành bốn từ, chứ không phải là một―― đối với văn bản dày đặc nhiều âm tiết từ, cửa sổ ngữ cảnh của bạn 128K 上下文窗口 (Context Window) tương đương với thu hẹp 75%―― được thiết kế, cùng một cửa sổ có thể chứa hai lần ý nghĩa―― mô hình này giỏi xử lý mã hóa và mô hình này xử lý Python về sự khác biệt giữa các từ, thường phụ thuộc vào cách đào tạo của phân từ器──

Bạn dùng mỗi lần ứng dụng lập trình giao diện GPT-4 hoặc Claude 调用都按词元计费――模型每生成一个词元都要消耗计算资源――表示输出所需的词元越少,端到端推理(Inference)就越快――分词不仅仅是预处理,它也是架构设计――

## 概念(The Concept)

### 三种失败的方法与一种胜出的方法 三种失败的方法 (và một cách chiến thắng)

Để chuyển văn bản thành số, có ba phương pháp trực tiếp. Hai trong số đó không thể mở rộng hiệu quả đến ứng dụng quy mô lớn.

**词级分词（Word-level tokenization）**按空格和标点拆分──"Căn ngồi" 变成 ["The", "cat", "sat"]── rất đơn giản, nhưng "tokenization" này?"GPT-4o" này? hoặc "Geschwindigkeitsbegrenzung" 这样德语复合词呢?词级方法需要庞大的词表,才能覆盖所有语言中的每个词──漏掉一个词,就会出现令人疼痛的词`[UNK]`词元, tương đương với mô hình nói我完全不知道这是什么── chỉ có tiếng Anh có hơn một triệu loại hình từ──再加代码、URL、科学记数法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"hello" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字符级词元的句子,会变成50个字符级词元──模型必须学习"t",、"h"、"e" 合起来就是"the",把注意力注意力(注意力) 容量耗尽在人类三岁就学会的事情上──

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词分解成有意义的片段:"不快乐" 变成 ["un", "happy", "ness"]──词表大小可控,为30K至128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼成──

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

### 字节对编码(BPE: Mã hóa cặp octet)

BPE ban đầu là một thuật toán nén tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham tham

Từ đơn ký tự bắt đầu, thống kê đào tạo ngôn ngữ (语料) trong mỗi đối tượng tương ứng, đưa ra xuất hiện thường xuyên nhất một đối tượng hợp并成新词元──重复 quá trình này, cho đến khi đạt được mục tiêu từ表大小──

```figure
tokenizer-bpe
```

Dưới đây là những lý do tại sao BPE có thể được coi là "hơn thấp""",hơn thấp" và "hơn mới nhất":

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

合并表(Merge table) là một phần của các từ ngữ. 编码新文本时, phải theo trật tự thực hiện các từ ngữ được học tập.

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

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255)。 do đó, các từ cơ bản có 256 项, có thể xử lý bất kỳ ngôn ngữ hoặc mã hóa nào, và sẽ không tạo ra các từ không rõ ràng。

GPT-2 đã đưa ra phương pháp này. Từ ngữ cơ bản bao gồm tất cả các chữ cái có thể, BPE hợp và được thực hiện trên cơ sở này.

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### WordPiece (BERT)

WordPiece trông giống như BPE, nhưng chọn hợp并项 khác nhau. Nó không sử dụng thường xuyên, mà làm tối đa hóa dữ liệu đào tạo giống như vậy:

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

BPE hỏi:  1 đối tượng xuất hiện nhiều nhất?  WordPiece hỏi:  1 đối tượng xuất hiện thường xuyên hơn dự kiến trong tình huống ngẫu nhiên?  Sự khác biệt nhỏ này sẽ tạo ra biểu tượng từ khác nhau.

WordPiece còn sử dụng "##" 前标记接续子词:

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" trước  biểu thị đoạn này kết nối ở trước một từ sau một từ sau một từ.

### Câu (Llama, T5)

SentencePiece sẽ được nhập vào như bao gồm các chữ cái Unicode gốc của các chữ cái trắng trống. Nó không có pre分词 (đáng từ trước khi được mã hóa) bước, cũng không sử dụng các quy tắc giới hạn từ của một ngôn ngữ cụ thể, do đó thật sự độc lập với ngôn ngữ, phù hợp với tiếng Trung, tiếng Nhật, tiếng Thái, v.v. không có các ngôn ngữ trống phân từ.

CâuPiece 支持两种算法:
- **BPE 模式**: cùng với chuẩn BPE của hợp并逻辑, trực tiếp được ứng dụng cho các chuỗi chữ nguyên bản
- **Unigram 模式**Từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ

Llama 2 sử dụng SentencePiece BPE, từ表 có 32.000 个词元──T5 sử dụng SentencePiece Unigram, cũng có 32.000 个词元── lưu ý: Llama 3 đã được thay đổi dựa trên mã thông báo của BPE 分词器, từ表 có 128.256 个词元──

### 词表大小的权衡(Tình dung từ ngữ (Tương đương với số lượng từ ngữ)

Đây là một quyết định kỹ thuật thực sự, ảnh hưởng của nó có thể được định đo.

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

Xem số cụ thể: 128K 词表配合 4,096 维嵌入, chỉ嵌入矩阵就有128,000 x 4,096 = 5.24 tỷ参数──32K 词表则是1.31 tỷ参数── chỉ分词器的选择就带来了约400M参数差异──

Nhưng biểu tượng từ lớn hơn đối với sự nén của văn bản cũng đầy đủ hơn. Trong cùng một đoạn tiếng Anh, sử dụng 32K 词表 cần 100 词元, sử dụng 128K 词表 chỉ cần 70 词元. Điều này có nghĩa là số lần chuyển tiếp giảm 30%. Đối với mô hình hàng triệu lần yêu cầu dịch vụ, điều này sẽ trực tiếp giảm chi phí tính toán.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约 100K,Llama 3 为 128K,GPT-4o 为 200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (Bí lệ thuế đa ngôn ngữ)

GPT-2 của phân từ thiết bị xử lý Hàn Quốc, trung bình mỗi từ cần 2-3 từ; Trung Quốc có thể tồi tệ hơn. Điều này có nghĩa là người dùng Hàn Quốc có hiệu quả trên cửa sổ văn bản dưới chỉ có một nửa người dùng Anh: thanh toán cùng giá, nhưng nhận được mật độ thông tin thấp hơn.

Đó là lý do tại sao Llama 3 sẽ mở rộng biểu ngữ từ 32K lên 128K.

```figure
tokenizer-tradeoff
```

## 动手实现(Construit It)

### 步骤 1:字符级分词器(Step 1: Character-Level Tokenizer)

Từ cơ sở làm từ lên. Từ từ: 字符级分词器把每个字符映射到它的 Unicode 码点.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"Hello" 变成 [104, 101, 108, 108, 111]── mỗi chữ đều là từ độc lập────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

### 步骤 2: Từ零实现 BPE 分词器(Step 2: BPE Tokenizer từ Nửa)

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

Chuyển tập là cốt lõi của BPE: thống kê đối tác, hợp đồng thường xuyên nhất, lặp lại.`num_merges`轮后,词表 từ 256 个基础字节 tăng lên 256 + số_sự hợp nhất 项。

编码 phải thực hiện nghiêm ngặt theo trình tự học tập để thực hiện hợp并. Điều này rất quan trọng: nếu lần thứ nhất hợp并 tạo ra "th", lần thứ 5 tạo ra "the", 编码时就必须先执行第1次合并,才能在第5次使用 "th" + "e" 得到 "the"。

解码则相反: 在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### 步骤 3:编码与解码往返验证(Step 3: Encode và Decode Roundtrip)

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

压缩比 (compression ratio) phản ánh hiệu quả của các từ ngữ. 比值为0.50, cho thấy số từ được nén đến một nửa số các chữ ngữ ban đầu,越低越好.

### 步骤 4: Bước 4: So sánh với tiktoken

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

tiktoken sử dụng hoàn toàn cùng thuật toán, nhưng văn bản đào tạo có 100 GB, và thực hiện 100.000 lần hợp并── thuật toán giống nhau, sự khác biệt là dữ liệu đào tạo và số lần hợp并── thiết bị phân từ của bạn chỉ được đào tạo trên một đoạn văn bản và hợp并 40 lần, không thể so sánh với 100K lần hợp trên nội dung biển TikTok tương đương, nhưng cơ chế giống nhau──

### 步骤 5:词表分析(Step 5: Phân tích từ vựng)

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

Đây sẽ tiết lộ phân bố 齐普夫 trong bảng biểu từ (Zipf phân phối) ⋅ một số ít từ chiếm đa số lượng sử dụng, ví dụ như空格、"the"、"e"; hầu hết từ rất ít sử dụng ⋅ một số phân bố được sử dụng để tạo ra các biểu thức.

## 实际应用( Sử dụng nó)

Từ khi thực hiện được BPE đã có thể làm việc. Bây giờ hãy xem công cụ sản xuất là như thế nào.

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

tiktoken dùng Rust 编写,并提供 Python 绑定, mỗi giây có thể编码 hàng triệu từ.

### Nhấp mặt tokeners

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

Hugging Face Tokenizers 库底层 cũng sử dụng Rust, có thể hoàn thành trong vài giây BPE 训练 GB 级语料.

### 加载 Llama 的分词器(Loading Llama's Tokenizer)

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

Llama 3 có 128K từ ngữ đối với các văn bản không tiếng Anh được nén rõ ràng hơn 50K từ ngữ của GPT-2. Bạn có thể tự chứng minh: 将同一句话的多种语言版本分编码,再统计词元数――

## 交付成果(Ship It)

本课产 出 `outputs/prompt-tokenizer-analyzer.md`Một mẫu văn bản sẽ cho bạn biết phân từ nào của mô hình phù hợp nhất để xử lý nó.

## 练习(Các bài tập)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成 "th",再由 "th" + "e" 变成 "the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(Special tokens)`<pad>``<eos>``<unk>`, phân chia ID 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(Lợi lí tương đương)取代频次──在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表:

4. 构建多语言分词效率基准测试 (Bênchmark) ⋅为英语、西班牙语、中文、韩语和阿拉伯语各取 10 个句子, sử dụng tiktoken(cl100k_base) 分词, đo số từ trung bình của mỗi ký tự, đo số lượng các ngôn ngữ của多语言税──

5. Sử dụng các cụm từ lớn hơn để đào tạo BPE phân từ, ví dụ: tải xuống một bài viết trên Wikipedia 文章──调整并次数, làm cho tỷ lệ nén so với tiktoken trên cùng một văn bản không khác hơn 10%── điều này sẽ giúp bạn hiểu được mối quan hệ giữa các cụm từ lớn,并次数 và chất lượng nén.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- 将 BPE 引入自然语言处理 (NLP) 论文, biến thuật toán nén năm 1994 thành cơ sở của ngôn ngữ hiện đại
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现,供 GPT-3.5/4/4o 使用
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具備 腐性能的生产级分词器训练工具
