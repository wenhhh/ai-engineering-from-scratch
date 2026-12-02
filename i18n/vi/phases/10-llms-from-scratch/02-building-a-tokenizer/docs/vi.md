# Từ零构建分词器(Xây dựng một Tokenizer từ đầu)

> Chương 1: Bài học cho bạn là đồ chơi, bài học cho bạn là công cụ chiến đấu thực tế.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01 课（分词器：BPE、WordPiece、SentencePiece）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建生产级字节对编码(Byte Pair Encoding,BPE) 分词器, xử lý Unicode、空白规范化和特殊词元
- 实现字节级回退 (Byte-level fallback),让分词器能够编码 bất kỳ đầu vào nào, bao gồm biểu tình符号,中日韩文字和代码, mà không tạo ra từ chưa biết
- 加入预分词(Pre-tokenization) 正则表达式模式, 在应用 BPE 合并前按词边界拆分文本
- Trong ngữ cảnh, tập luyện tự định nghĩa phân từ, và so sánh nó với các giao thức ticktoken

## 问题(Vấn đề)

Chương 1: BPE phân từ có thể xử lý văn bản tiếng Anh.

Nó sẽ gây ra vấn đề.

Không phải BPE 错了, mà là实现不完整了――生产级分词器要处理任意编码的原始字节,在分分前规范化 Unicode,管理永不参与合并的特殊词元 (Nói đặc biệt),串联预分词与子词分,并且速度必须足够快,不能成为处理15亿万元的训练流水线的瓶──

Các phân từ của GPT-2 có 50,257 个词元, Llama 3 có 128,256 个, GPT-4 có khoảng 100,000 个. Đây không phải là một số lượng chơi game.

Bạn sẽ tự xây dựng những cơ chế này.

## 概念(The Concept)

### 完整流水线(Tổng đường ống)

生产级分词器 không phải là một thuật toán đơn lẻ, mà là một dòng chảy gồm năm giai đoạn, mỗi giai đoạn giải quyết một vấn đề khác nhau.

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

Mỗi giai đoạn đều có nhiệm vụ rõ ràng:

| 阶段 | 功能 | 重要性 |
|-------|-------------|----------------|
| 规范化（Normalize） | Unicode NFKC 规范化，可选转小写、去除重音 | "fi" 连字（U+FB01）变成 "fi" 两个字符。否则，同一个词会得到不同词元。 |
| 预分词（Pre-Tokenize） | 在 BPE 前将文本拆成块 | 防止 BPE 跨词边界合并。"the cat" 绝不应产生 "e c" 词元。 |
| BPE 合并（BPE Merge） | 将学到的合并规则应用于字节序列 | 核心压缩步骤，将原始字节变成子词词元。 |
| 特殊词元（Special Tokens） | 注入 [BOS]、[EOS]、[PAD] 和聊天模板标记 | 这些词元有固定 ID，永不参与 BPE 合并。模型靠它们识别结构。 |
| ID 映射（ID Mapping） | 将词元字符串转换为整数 ID | 模型看到的是整数，而不是字符串。 |

### 字节级 BPE(Byte-Level BPE)

Chương 01 课分词器处理 UTF-8 字节, lựa chọn này là đối với. Nhưng chúng ta đã bỏ qua một vấn đề quan trọng: những字节 này không hiệu quả khi UTF-8 字节 sẽ như thế nào?

字节级 BPE sẽ xem mỗi loại 字节值 ((0-255) đều là giá trị có hiệu lực, để giải quyết vấn đề này.

GPT-2 thêm một kỹ thuật: để mỗi chữ cái được chiếu thành chữ cái Unicode có thể in, để từ ngữ được giữ cho người đọc. Trong bản đồ của nó, chữ cái 0x20(空格) trở thành chữ cái "G"── đây là đơn thuần là xử lý trình bày, thuật toán không có ý định.

Ưu điểm thực sự là, BPE có thể xử lý từng ngôn ngữ trên thế giới. Trong mỗi chữ cái có 3 chữ cái UTF-8, tiếng Nhật có thể có 3-4 chữ cái.

### 预分词(Tổng thông báo trước)

Trong BPE  xử lý văn bản trước, cần phải trước tiên phân mảnh văn bản, ngăn chặn hợp đồng tạo ra các thuật toán vượt qua giới hạn từ.

GPT-2 使用正则表达式 (nói chung)模式拆分文本:

```
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

Các mô hình chia tách rút ngắn hình thức("don't"  biến thành "don" + "'t")、可带前导空格的单词、数字、标点和空白。前导空格保留在单词上, do đó "the cat" 变成 ["the", "cat"],而不是 ["the", "", "cat"]。

Llama sử dụng SentencePiece, hoàn toàn nhảy qua biểu hiện chính thức. Nó sẽ được xem như một chuỗi dài, để BPE tự tìm thấy giới hạn.

Sự lựa chọn này rất quan trọng. GPT-2 có thể ngăn chặn các từ học được "the" trong cuối một từ và "the" trong đầu một từ.

### 特殊词元(Special Tokens)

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

### 聊天模板(Template trò chuyện)

Đây là nơi mà đa số người cảm thấy bối rối, đa số thực hiện sai lầm.

Để chia sẻ mô hình gửi tin nhắn, API nhận được danh sách tin nhắn:

```
[
  {"role": "system", "content": "You are helpful."},
  {"role": "user", "content": "Hello"},
  {"role": "assistant", "content": "Hi there!"}
]
```

模型看的不是 JSON,而是一个平词元序列──聊天模板 (Chat Template) sử dụng đặc biệt từ元,将消息转换为这个平序列── mỗi kiểu mô hình có cách khác nhau:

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

模板弄错,模型就会输出垃圾──它 chỉ được đào tạo theo một hình thức chính xác── bất kỳ sự phân biệt nào, ít hơn một lần thay đổi, thay đổi một từ, nhiều hơn một空格, đều sẽ làm cho việc nhập phân phối phân biệt đào tạo──

### 速度(Tốc độ)

Python nói quá chậm đối với các từ sản xuất môi trường.

OpenAI của các mã thông báo sử dụng Rust 编写并提供 Python 绑定,HuggingFace tokeners cũng sử dụng Rust,SentencePiece sử dụng C ++。相比纯 Python, chúng có thể提速 10-100 倍。

Ví dụ, để làm việc cho Llama 3 预训练 xử lý 15 tỷ từ, nếu mỗi giây xử lý 100 triệu từ, tức là nhanh hơn Python 实现, cần 174 天; nếu mỗi giây xử lý 1 tỷ từ, tức là Rust 实现, chỉ cần 1.7 天.

Sử dụng Python 实现 là để hiểu thuật toán. Trong môi trường sản xuất, nên sử dụng 编译型实现, chỉ hoạt động Python 包装层.

```figure
weight-tying
```

## 动手实现(Construit It)

### 步骤 1:字节级编码(Step 1: Byte-Level Encoding)

Trước打基础:把任意字符串转换为字节序列,将每个字节映射为可印字符用于显示,再反向回原。

```python
def bytes_to_tokens(text):
    return list(text.encode("utf-8"))

def tokens_to_text(token_bytes):
    return bytes(token_bytes).decode("utf-8", errors="replace")
```

用多语言文本测试,查看字节数:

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

"Hello" là 5 chữ cái, "你好" là 6 chữ cái, mỗi chữ cái là 3 chữ cái.

### 步骤 2:正则表达式预分词器(Step 2: Pre-Tokenizer với Regex)

Sử dụng GPT-2 của mô hình biểu hiện chính thức để phân chia văn bản thành các khối, mỗi khối tự do thực hiện BPE 分词。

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

`regex`模块支持 Unicode 属性转义,`\p{L}`表示字母,`\p{N}`biểu tượng số.`re`Không ủng hộ, do đó quay lại sử dụng`\w`构造相同的字符类:`[^\W\d_]`匹配 bất kỳ Unicode 字母,`\d`匹配 bất kỳ Unicode số字──生产级多语言分词器应安装 `regex`

试一下:

```python
print(pre_tokenize("Hello, world! Don't stop."))
# ['Hello', ',', ' world', '!', ' Don', "'t", ' stop', '.']
```

前导空格 vẫn còn gắn liền với từ sau nó.`Hello`△缩略形式在撇号处拆开,标点单独成块──BPE 永远不会跨越这些边界合并词元──

### 步骤 3: 在字节序列上执行 BPE(Step 3: BPE trên Bytes Sequences)

Các thuật toán cốt lõi đến từ lớp 1, nhưng bây giờ chúng tôi đang xử lý từng khối từ trước.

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

### 步骤 4: xử lý đặc biệt từ元(Step 4: xử lý đặc biệt token)

特殊词元需要精确匹配和固定 ID, chúng hoàn toàn vượt qua BPE.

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

### 步骤 5:完整分词器类(Step 5: Đơn vị Tokenizer đầy đủ)

Hãy đưa tất cả các bước liên kết lên: quy định hóa, theo các từ đặc biệt phân chia, trước phân từ, BPE hợp并, chiếu để ID.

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

### 步骤 6:多语言测试(Step 6: Thử nghiệm đa ngôn ngữ)

Thử nghiệm thực sự đã đến: để nó xử lý tiếng Anh, tiếng Trung, biểu tượng và mã.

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

Trung文字符 mỗi tạo ra 3 字节, biểu tình符 tạo ra 4 字节. Chúng đều không làm cho分词器崩, cũng sẽ không tạo ra không biết từ.

## 实际应用( Sử dụng nó)

### 比较真实分词器(So sánh Tokenizers thực)

加载 Llama 3、GPT-4 和 Mistral 的实际分词器, xem chúng xử lý như thế nào với các văn bản đa ngôn ngữ.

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

Đồng 1 văn bản sẽ có nhiều từ khác nhau. Có 128K 词表 của Llama 3 hơn đầy đủ hợp nhất và thường thấy mô hình; 100K 词表 của GPT-4 居中; 32K 词表 của Mistral 会 tạo ra nhiều từ hơn, nhưng nhúng hơn.

权衡始终相同: 词表 lớn hơn có nghĩa là chuỗi ngắn hơn, nhưng số lượng nhiều hơn.

## 交付成果(Ship It)

本课产出一个用于构建和调试生产级分词器的提示词 (Prompt),见`outputs/prompt-tokenizer-builder.md`

## 练习(Các bài tập)

1. **简单：**添加 `get_token_bytes(id)`方法,显示任意词元 ID 的原始字节──用它检查最常见的合并词元实际表示什么──
2. **中等：**实现 Llama 风格的预分词器,按空白和数字分分,但保留前导空格──在同一语料上,将其词表与GPT-2 正则表达方案比较──
3. **困难：**添加聊天模板方法, tiếp nhận `{"role": ..., "content": ...}`消息列表,生成符合 Llama 3 聊天格式的正确词元序列──与 HuggingFace 实现进行对照测试──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI tiktoken 源码](https://github.com/openai/tiktoken)-- GPT-3.5/4 使用的 Rust BPE 实现
- [HuggingFace tokenizers 分词器库](https://github.com/huggingface/tokenizers)-- 支持 BPE、WordPiece、Unigram 的 Rust 分词器库
- [Llama 3 论文（Meta，2024）](https://arxiv.org/abs/2407.21783)-- 128K 词表及分词器训练细节
- [SentencePiece 论文（Kudo 与 Richardson，2018）](https://arxiv.org/abs/1808.06226)-- 独立于语言的分词
- [GPT-2 分词器源码](https://github.com/openai/gpt-2/blob/master/src/encoder.py)-- αρχικά字节 đến Unicode 映射
