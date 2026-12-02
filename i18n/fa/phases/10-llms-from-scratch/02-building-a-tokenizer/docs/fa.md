# از零构建分词器(با ساختن یک توکن از ابتدا)

> اول درس تو يه بازي هست که بايد بهت يه ابزار جنگي واقعي بده

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01 课（分词器：BPE、WordPiece、SentencePiece）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 构建生产级字节对编码(Byte Pair Encoding,BPE)分词器,处理 یونیکوڈ、空白规范化和特殊词元
- 实现字节级回退 (Byte-level fallback) ،让分词器能够编码任何输入,包括表情符号、中日韩文字和代码,而不产生未知词元
- 加入预分词(پیش از توکنیزاسیون)正则表达式模式,在应用 BPE 合并前按词边界拆分文本
- در متن آموزش خود تعریف کلمات و در متن چند زبان در مقایسه با آن و tiktoken

## 问题(مشکل)

第01 课的 BPE 分词器能处理英文文本──现在试试日文、表情符号,或混合制表符和空格的 Python 代码──

مشکل داره

نه BPE 错了,而是实现不完整. ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

GPT-2 دارای 50257 کلمه است، Llama 3 دارای 128256 کلمه است، GPT-4 حدود 100،000 کلمه است. این ها تعداد بازیگری نیستند.

تو ميخواي اين دستگاه ها رو به دستت بسازي

## مفهوم

### 完整流水线 (مجموع خط لوله)

تولید درجه تقسیم کلمات دستگاه یک الگوریتم نیست، بلکه از پنج مرحله تشکیل شده است، هر مرحله یک مشکل متفاوت را حل می کند.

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

هر مرحله يه وظیفه مشخصه داره:

| 阶段 | 功能 | 重要性 |
|-------|-------------|----------------|
| 规范化（Normalize） | Unicode NFKC 规范化，可选转小写、去除重音 | "fi" 连字（U+FB01）变成 "fi" 两个字符。否则，同一个词会得到不同词元。 |
| 预分词（Pre-Tokenize） | 在 BPE 前将文本拆成块 | 防止 BPE 跨词边界合并。"the cat" 绝不应产生 "e c" 词元。 |
| BPE 合并（BPE Merge） | 将学到的合并规则应用于字节序列 | 核心压缩步骤，将原始字节变成子词词元。 |
| 特殊词元（Special Tokens） | 注入 [BOS]、[EOS]、[PAD] 和聊天模板标记 | 这些词元有固定 ID，永不参与 BPE 合并。模型靠它们识别结构。 |
| ID 映射（ID Mapping） | 将词元字符串转换为整数 ID | 模型看到的是整数，而不是字符串。 |

### 字节级 BPE(BPE باطری سطح)

فصل اول 课分词器处理 UTF-8 字节, این انتخاب در مقابل است. اما ما یک سوال مهم را رد کردیم: این字节 ها در UTF-8 چگونه می توانند موثر باشند؟

字节级 BPE 将每种可能的字节值 ((0-255) 都视为有效词元,从而解决这个问题――基础词表恰好包含 256 项―― هر فایل، چه متن、二进制还是损坏文件،都可以分词而产生未知词元――

GPT-2 اضافه یک تکنیک:把每个字节映射为可打印的 یونیکوڈ 字符,使词表保持人类可读. در نقشه برداری,字节 0x20(空格) تبدیل به字符 "G"──

اصل مزیت این است که، با استفاده از کلاس字节 BPE می توان با هر زبان جهان کار کرد. هر یک از آن ها شامل 3 بایت UTF-8 است. زبان ژاپنی ممکن است شامل 3-4 بایت باشد.

### 预分词(پیش از توکنیزاسیون)

در BPE 处理文本前, نیاز به اولین متن را به قطعه ها تجزیه کنید, جلوگیری از ترکیب الگوریتم ایجاد عبور از مرز کلمات.

GPT-2 استفاده از رسم و رسوم

```
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

این مدل جدا شده به شکل خلاصه شده است. "don't" تبدیل به "don" + "'t")、可带前导空格的单词、数字、标点和空白。前导空格保留在单词上,因此 "猫" تبدیل به ["the", "cat"],而不是 ["the", "", "cat"]。

Llama استفاده از جملات، کاملاً از طریق بیان واقعی عبور کرد. این به عنوان یک سلسله طولانی به نظر می رسد. اجازه می دهد BPE خود را به مرزها پیدا کند.

این انتخاب بسیار مهم است. بیان صحیح GPT-2 مانع از یادگیری分词器 از "the" در پایان یک کلمه به "the" در پایان یک کلمه می شود.

### 特殊词元(توکین های ویژه)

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

### 聊天模板(چت قالب ها)

اینجا جایی است که اکثر مردم احساس کنجکاوی می کنند.

به عنوان مثال، در زمان ارسال پیام، API دریافت می کند:

```
[
  {"role": "system", "content": "You are helpful."},
  {"role": "user", "content": "Hello"},
  {"role": "assistant", "content": "Hi there!"}
]
```

模型看到的不是 JSON,而是一个平词元序列──聊天模板(聊天模板) با استفاده از کلمات ویژه,将消息转换为这个平序列──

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

模板弄错,模型就会输出垃圾──它只在一个精确的形式上训练过──任何偏差,少一个换行,换错一个词元、多一个空格,都会使输入偏离训练分布──

### سرعت

پایتون برای تولید محیط بسیار کند است.

توکن های OpenAI با استفاده از Rust 编写并提供 Python 绑定,HuggingFace توکن های نیز با استفاده از Rust,SentencePiece استفاده C ++。相比纯 Python, آنها می توانند提速 10-100 倍。

به عنوان مثال، برای Llama 3 预训练处理 15 ملیارد کلمه، اگر در هر ثانیه پردازش 100 میلیون کلمه، یعنی سریع تر از پایتون 实现، نیاز به 174 天؛ اگر در هر ثانیه پردازش 1 ملیارد کلمه، یعنی رستا 实现، تنها نیاز به 1.7 天.

استفاده از پایتون 实现 برای درک الگوریتم ها. در محیط تولید، باید از نوع编译实现 استفاده شود. فقط از لایه بسته بندی پایتون استفاده شود.

```figure
weight-tying
```

## 动手实现(بنیادش کنید)

### 步骤 1:字节级编码( مرحله 1: کد بندی باط

پیش打基础:把任意字符串转换为字节序列,将每个字节映射为可印字符用于显示,再反向回原。

```python
def bytes_to_tokens(text):
    return list(text.encode("utf-8"))

def tokens_to_text(token_bytes):
    return bytes(token_bytes).decode("utf-8", errors="replace")
```

استفاده از چند زبان متن تست,查看字节数:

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

"سلام" 5 字节، "你好" 6 字节، هر字符 3 字节――火焰表情符号是 4 字节――字节级分词器不关心语言种类,字节就是字节――

### 步骤 2:正则表达式预分词器( مرحله 2: Pre-Tokenizer با Regex)

استفاده از GPT-2 روشی بیان شده برای تجزیه متن به قطعات، هر قطعه به طور مستقل انجام BPE 分词――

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

`regex`模块支持 یونیکود 属性转义،`\p{L}`نشان دادن حرف`\p{N}`نشان دادن اعداد ٬ استاندارد库 `re`پس از این، از این برنامه استفاده می شود.`\w`构构相同字符类:`[^\W\d_]`匹配任意 یونیکوڈ 字母،`\d`匹配任意 یونیکوڈ 数字──生产级多语言分词器应安装 `regex`

试一下:

```python
print(pre_tokenize("Hello, world! Don't stop."))
# ['Hello', ',', ' world', '!', ' Don', "'t", ' stop', '.']
```

پیش导空格 هنوز هم در زیرش به دنباله ی کلمه ی بعدی است.`Hello`△ شکل کوتاه در کنار کنار هم جدا شدن، نشان نقطه به قطعه ای جداگانه.

### 步骤 3: در字节序列上执行 BPE(پای 3: BPE در بایت های ترتیب)

الگوریتم اصلی از کلاس اول است، اما در حال حاضر به طور جداگانه به هر یک از بلوک های پیش فرض را پردازش می کند.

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

### 步骤 4:处理特殊词元( مرحله 4: کنترل نماد ویژه)

特殊词元需要精确匹配和固定 ID,它们完全绕过BPE──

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

### 步骤 5:完整分词器类( مرحله 5: کلاس Tokenizer کامل)

تمام مراحل را به صورت مرتب کنید: تنظیمات، جداسازی، پیش فرض، BPE، جمع بندی، نقشه برداری برای ID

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

### 步骤 6:多语言测试(پای قدم 6: آزمون چند زبانی)

آزمون واقعی اومده: اجازه بده با انگليسي، صيني، رمز و رمز رو پردازش کنه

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

در هر یک از کلمات 3 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات 4 تا و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از کلمات و در هر یک از این است. این توانایی BPE است.

## 实际应用(استفاده کنید)

### مقایسه واقعی (Tokenizers)

加载 Llama 3、GPT-4 和 Mistral 的实际分词器, ببینید چگونه آنها با یکپارچه متن چند زبان برخورد می کنند.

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

در یک متن دیگر، تعداد کلمات مختلف یافت می شود. در یک متن دیگر، تعداد کلمات مختلف یافت می شود. در یک متن دیگر، تعداد کلمات مختلف یافت می شود. در یک متن دیگر، تعداد کلمات مختلف یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری یافت می شود. در یک متن دیگر، تعداد کلمات بیشتری وجود دارد.

权衡始终相同: larger word表 به معنای کوتاه تر ترتیب است، اما参数 بیشتر。

## 交付成果(باده اش)

本课产出一份用于构建和调试生产级分词器的提示词 (Prompt)`outputs/prompt-tokenizer-builder.md`

## تمرینات

1. **简单：**添加 `get_token_bytes(id)`方法,显示任意词元 ID 的原始字节──用它检查最常见的合并词元实际表示什么──
2. **中等：**实现 Llama 风格的预分词器,按空白和数字分分,但保留前导空格──在同一语料上,将其词表与GPT-2 正则表达方案相比──
3. **困难：**添加聊天模板方法,接收 `{"role": ..., "content": ...}`消息列表,生成符合 Llama 3 聊天格式的正确词元序列──与 HuggingFace 实现对照测试──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [OpenAI tiktoken 源码](https://github.com/openai/tiktoken)-- GPT-3.5/4 استفاده از Rust BPE 实现
- [HuggingFace tokenizers 分词器库](https://github.com/huggingface/tokenizers)-- 支持 BPE、WordPiece、Unigram 的 Rust 分词器库
- [Llama 3 论文（Meta，2024）](https://arxiv.org/abs/2407.21783)-- 128K 词表及分词器训练细节
- [SentencePiece 论文（Kudo 与 Richardson，2018）](https://arxiv.org/abs/1808.06226)-- 独立于语言的分词
- [GPT-2 分词器源码](https://github.com/openai/gpt-2/blob/master/src/encoder.py)-- ابتدا از字节 تا یونیکوڈ 映射
