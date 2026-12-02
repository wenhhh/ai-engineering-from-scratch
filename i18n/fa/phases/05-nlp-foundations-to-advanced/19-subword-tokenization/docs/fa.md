# 子词分词(توکنیزاسیون زیرکلمه):BPE、WordPiece、یونیگرام、SentencePiece

> 词级分词器遇到未见词就失效,字符级分词器使序列长度暴增──子词分词器在两者之间折中,每个现代 LLM都依赖于它──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题(مشکل)

词表包含 50,000 个词,用户输入untokenizable,分词器返回 `[UNK]`در مورد این کلمه هیچ سیگنال ای دریافت نمی شود. بدتر از این، در ۹۰ درصد اسناد موجود در کتابخانه زبان، ۴۰ کلمه نادر وجود دارد، به این معنی که هر سند ۴۰ کلمه از دست می دهد.

子词分词解决了这个问题――常见词保持为单单词元,罕见词分解为有意义的片段:`untokenizable`→ `un``token``izable`❖ آموزش داده می تواند همه چیز را پوشش دهد، چون هر字符串 در نهایت یک字节序列 است.

در سال 2026 هر پیشرو LLM با استفاده از BPE、Unigram、WordPiece 三种算法之一,并封装在 tiktoken、SentencePiece、HF Tokenizers 三个库之一──要交付语言模型,就必须做出选择──

## مفهوم

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**از از نوع کلمات شروع می شود، آمار هر یک از متقابل متقابل، خواهد شد رایج ترین یک تا و یک به عنوان کلمات جدید، تکرار تا رسیدن به هدف کلمه表大小── این الگوریتم اصلی است، GPT-2/3/4、Llama、Gemma、Qwen2 و Mistral 均采用 آن──

**字节级 BPE（Byte-Level BPE）。**الگوریتم مشابه است، اما به عنوان یک عنصر اصلی، به عنوان 256 کلمه اساسی، به جای یک عنصر یونیکوڈ، کار می کند.`[UNK]`字元,因为任何字节序列都编码可──GPT-2 使用 50,257 个词元:256 个字节 + 50,000 次合并 + 1 个特殊词元──

**Unigram（一元模型）。**از جدول کلمات بزرگ شروع به، برای هر کلمه یک احتمال را به دست می دهد، سپس از حذف آنها به بعد از حذف، اجازه دهید که کتابخانه از کلمات به تعداد و افزایش حداقل کلمات باشد.

**WordPiece。**合并能够最大化训练语料似然的词对,而不是只看原始频率──BERT、DistilBERT 和 ELECTRA 使用它──

**SentencePiece 与 tiktoken。**SentencePiece is directly in original Unicode 文本上*训练*词表的库, پشتیبانی از BPE یا Unigram,将空格编码为`▁` تیتوکین ها OpenAI هستند 针对预建词表的快速*编码器*,不负责训练──

经验规则:

- **训练新词表：**جملاتPiece(多语言、无需预分词) یا HF Tokenizers。
- **针对 GPT 词表快速推理：**تاکن ((cl100k_base、o200k_base)
- **两者都要：**HF Tokenizers، یک库 همزمان حمایت از آموزش و خدمات

```figure
bpe-merge
```

## 动手实现(بنیادش کنید)

### مرحله ی اول: از صفر تحقق BPE

参见 `code/main.py`❖ چرخه:

```python
def train_bpe(corpus, num_merges):
    vocab = {tuple(word) + ("</w>",): count for word, count in corpus.items()}
    merges = []
    for _ in range(num_merges):
        pairs = Counter()
        for symbols, freq in vocab.items():
            for a, b in zip(symbols, symbols[1:]):
                pairs[(a, b)] += freq
        if not pairs:
            break
        best = pairs.most_common(1)[0][0]
        merges.append(best)
        vocab = apply_merge(vocab, best)
    return merges
```

算法体现了三个事实――`</w>`标记词尾,使作为后的 low 与作为前的 lower 保持区别──频率加权让高频字符对更早胜出──合并列表有序,推理按训练顺序应用合并──

### مرحله 2: استفاده از یادگیری

```python
def encode_bpe(word, merges):
    symbols = list(word) + ["</w>"]
    for a, b in merges:
        i = 0
        while i < len(symbols) - 1:
            if symbols[i] == a and symbols[i + 1] == b:
                symbols = symbols[:i] + [a + b] + symbols[i + 2:]
            else:
                i += 1
    return symbols
```

پیچیدگی ساده انجام دادن$O(n \cdot \lvert \text{merges} \rvert)$◊ تولید实现 ((تیکن ها、HF Tokenizers) با استفاده از هم并 اولویت سوالات و اولویت های قطار، زمان اجرا نزدیک به线性

### 步骤 3:SentencePiece 实践

```python
import sentencepiece as spm

spm.SentencePieceTrainer.train(
    input="corpus.txt",
    model_prefix="my_tokenizer",
    vocab_size=8000,
    model_type="bpe",          # or "unigram"
    character_coverage=0.9995, # lower for CJK (e.g. 0.9995 for English, 0.995 for Japanese)
    normalization_rule_name="nmt_nfkc",
)

sp = spm.SentencePieceProcessor(model_file="my_tokenizer.model")
print(sp.encode("untokenizable", out_type=str))
# ['▁un', 'token', 'izable']
```

توجه: بدون نیاز به پیش از کلمه،空格编码为 `▁`؛`character_coverage` کنترل حفظ حروف نادر و نقشه برداری `<unk>`之间的取舍力度。

### 步骤 4: استفاده از تکه ها 处理 OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

仅负责编码,Rust 后端带来高速度――其分词与GPT-4/5 精确匹配,可用于字节计数、成本估计和上下文窗口预算――

## در سال 2026 هنوز در تولید وجود دارد

- **分词器漂移（Tokenizer Drift）。**در قالب A بالا آموزش، با استفاده از قالب B 部署。 کلمه ID 不同,模型就输出垃圾──在CI 中检查 `tokenizer.json`. هاش
- **空白歧义（Whitespace Ambiguity）。**BPE برای hello 和 hello 产生不同词元──始终显式指定 `add_special_tokens`و`add_prefix_space`
- **多语言训练不足（Multilingual Undertraining）。**در زمان استفاده از زبان انگلیسی، هزینه 510 倍──o200k_base 部分 اصلاح این مشکل.
- **表情符号拆分（Emoji Splits）。**单个表情符号可能占 5词元――制定下文预算时检查表情符号处理――

## 实际应用(استفاده کنید)

سال 2026:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数.粗略经验:参数 کمتر از 1B استفاده 32k,110B استفاده 50100k,多语言或前沿模型 استفاده 200k以上.

## 交付成果(باده اش)

保存为 `outputs/skill-bpe-vs-wordpiece.md`:

```markdown
---
name: tokenizer-picker
description: 根据给定语料库和部署目标，选择分词算法、词表大小与库。
version: 1.0.0
phase: 5
lesson: 19
tags: [nlp, tokenization]
---

给定语料库（规模、语言、领域）和部署目标（从零训练 / 微调 / API 兼容推理），输出：

1. 算法（Algorithm）。BPE、Unigram 或 WordPiece，用一句话说明理由。
2. 库（Library）。SentencePiece、HF Tokenizers 或 tiktoken，说明理由。
3. 词表大小（Vocabulary Size）。四舍五入到最接近的 1k，结合模型大小和语言覆盖说明理由。
4. 覆盖设置（Coverage Settings）。`character_coverage`、`byte_fallback`、特殊词元列表。
5. 验证计划（Validation Plan）。留出集上平均每词词元数、OOV 比例、压缩率，以及编码解码往返的一致性。

对于含罕见书写系统内容的语料库，拒绝训练字符覆盖率低于 0.995 的分词器。没有在 CI 中检查冻结的 `tokenizer.json` 哈希，就拒绝上线词表。单语言分词器词表少于 16k 时，提示规格可能不足。
```

## تمرینات

1. **简单。**در`code/main.py`در این بخش، در حال مطالعه و مطالعه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک کلمه، در مورد یک، در مورد یک کلمه، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در مورد یک، در یک، در یک، در یک، در مورد یک، در یک، در مورد یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، در یک، یک، در یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک، یک،
2. **中等。**در 100 جمله ویکی پدیا انگلیسی, مقایسه `cl100k_base``o200k_base`با 32k کلمه در خود آموزش شده است عدد کلمات در SentencePiece BPE، گزارش نرخ فشرده سازی خود را
3. **困难。**در یک متن مشابه آموزش BPE、Unigram و WordPiece٬ آنها را به طور جداگانه برای نوع های کوچک احساساتی، اندازه گیری، پایین رفتن و دقت نرخ٬ انتخاب الگورتھمی متفاوت می کند که F1  تغییر بیش از 1 نقطه؟

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读( ادامه مطلب)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):BPE 论文。
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959): Unigram 论文。
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226):介绍该库的论文──
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary):简明参考
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken): استفاده از نمونه های قانون و لیست کد گذاری
