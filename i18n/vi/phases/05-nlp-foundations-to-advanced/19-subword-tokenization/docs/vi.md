# 子词分词(Subword Tokenization):BPE、WordPiece、Unigram、SentencePiece

> 字级分词器遇到未见词就失效,字符级分词器使序列长度暴增──子词分词器在两者之间折断,每个现代 LLM都依赖于它──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题(Vấn đề)

词表包含 50,000 个词, người dùng输入untokenizable,分词器返回 `[UNK]`, mô hình là không có bất kỳ tín hiệu nào về từ này. Hơn nữa, trong tài liệu 90% trong thư viện ngôn ngữ có 40 từ hiếm, điều này có nghĩa là mỗi tài liệu bị mất 40 thông tin đặc biệt.

子词分词解决了这个问题──常见词保持为单单词元,罕见词分解为有意义的片段:`untokenizable`→ `un``token``izable`❖ tập dữ liệu có thể bao gồm tất cả, vì bất kỳ chữ cái nào cuối cùng là chuỗi chữ cái.

Mỗi năm 2026 LLM tiên phong đều sử dụng BPE, Unigram, WordPiece, và đóng gói trong một trong ba bộ sưu tập của các token, SentencePiece, HF Tokenizers.

## 概念(The Concept)

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**Từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ

**字节级 BPE（Byte-Level BPE）。**算法 giống nhau, nhưng tác dụng lên nguyên始字节, tức là 256 个基础词元, chứ không phải Unicode 字符.`[UNK]`字元, vì bất kỳ字节序列 nào đều có thể được编码. GPT-2 使用 50,257 个词元:256 个字节 + 50,000 次合并 + 1 个特殊词元.

**Unigram（一元模型）。**Từ biểu đồ từ lớn bắt đầu, cho mỗi từ một tỷ lệ xác suất, để cắt giảm những từ sau khi di chuyển để thu thập các từ trong bộ nhớ từ để tăng số ít nhất từ.

**WordPiece。**合并能够最大化训练语料似然的词对, thay vì chỉ nhìn vào tần số nguyên thủy.

**SentencePiece 与 tiktoken。**SentencePiece là trực tiếp trong Unicode gốc 文本上*训练*词表的库, hỗ trợ BPE hoặc Unigram,将空格编码为`▁` tiktoken là OpenAI 针对预建词表的快速*编码器*, không chịu trách nhiệm đào tạo。

经验规则:

- **训练新词表：**CâuPiece(多语言、无需预分词) hoặc HF Tokenizers。
- **针对 GPT 词表快速推理：**tiktoken(cl100k_base、o200k_base)
- **两者都要：**HF Tokenizers, một库 đồng thời hỗ trợ đào tạo và dịch vụ.

```figure
bpe-merge
```

## 动手实现(Construit It)

### Bước 1: Từ không thực hiện BPE

参见 `code/main.py`❖ vòng như sau:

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

算法体现了三个事实――`</w>`标记词尾,使作为后的low 与作为前的lower 保持区别──频率加权让高频字符对更早胜出──合并列表有序,推理按训练顺序应用合并──

### 步骤 2: Sử dụng học tập của hợp并规则编码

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

Sự phức tạp của việc thực hiện đơn giản là$O(n \cdot \lvert \text{merges} \rvert)$ sản xuất thực hiện ((tiktoken、HF Tokenizers) sử dụng hợp并 ưu tiên truy vấn và hàng đầu hàng, thời gian vận hành gần线性。

### 步骤 3:SentencePiece  thực tế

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

chú ý: không cần pre分词,空格编码为 `▁`-`character_coverage`控制保留罕见字符与映射到 `<unk>`之间的取舍力度──

### 步骤 4: sử dụng tiktoken  xử lý OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

仅负责编码,Rust 后端带来高速度――其分词与GPT-4/5 精确匹配,可用于字节计数、成本估计和上下文窗口预算――

## 2026 năm sản xuất vẫn còn tồn tại của các bẫy (Tạm dịch:

- **分词器漂移（Tokenizer Drift）。**Trong biểu tượng A 上训练,却使用词表 B 部署――词元 ID 不同,模型就输出垃圾――在CI 中检查 `tokenizer.json`哈希.
- **空白歧义（Whitespace Ambiguity）。**BPE đối với hello 和 hello 产生不同词元──始终显式指定 `add_special_tokens`和 `add_prefix_space`
- **多语言训练不足（Multilingual Undertraining）。**Từ ngữ được tạo ra từ ngữ chủ yếu bằng tiếng Anh, sẽ cắt thành nhiều từ từ không bằng tiếng Latin 510 lần. GPT-3.5 trên cùng lời khuyên từ ngữ sử dụng tiếng Nhật hoặc tiếng Ả Rập, chi phí cao 510 lần.
- **表情符号拆分（Emoji Splits）。**Một biểu tượng biểu tình có thể chiếm 5 từ.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数. 粗略经验:参数少于1B 用32k,110B 用50100k,多语言或前沿模型用200k以上.

## 交付成果(Ship It)

保存为 `outputs/skill-bpe-vs-wordpiece.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong `code/main.py`Trong khi đó, có bao nhiêu từ có thể tạo ra hơn một từ?
2. **中等。**Trong 100 câu Wikipedia tiếng Anh, so sánh`cl100k_base``o200k_base`Với 32k từ trong tự huấn luyện, báo cáo tỷ lệ nén riêng của mình.
3. **困难。**Trong cùng một ngôn ngữ tập BPE、Unigram 和 WordPiece── sẽ sử dụng chúng riêng cho các bộ máy cảm xúc nhỏ, đo lường tỷ lệ xác định.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):BPE 论文。
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959): Unigram 论文。
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226):介绍该库的论文──
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary):简明参考。
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken): dùng ví dụ và danh sách mã hóa
