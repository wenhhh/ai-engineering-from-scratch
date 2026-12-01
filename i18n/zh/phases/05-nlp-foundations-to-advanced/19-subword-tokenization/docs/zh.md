# 子词分词(子词标记化):BPE、WordPiece、单形码、句子片

> 字级分词器遇到未见词就失效,字符级分词器使序列长度暴增──子词分词器在两者之间折断,每个现代的LLM都依赖于它──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题问题问题

词表包含5万个词,用户输入不可定制,分词器返回 `[UNK]`模型是没有任何关于这个词的信号. 更糟糕的是,语料库中90%的文档有40个罕见词,这意味着每个文档都丢失了40个比特信息.

子词分词解决了这个问题.常见词保持为单个词元,罕见词分解为有意义的片段:`untokenizable`其他`un`,我知道.`token`,我知道.`izable`△训练数据可以覆盖一切,因为任何字符串最终都是字节序列.

2026年每一个前沿的LLM都采用BPE、单格式、WordPiece 三种算法之一,并封装在TikToken、SentencePiece、HF Tokenizers 三个库之一之一.

## 概念:概念

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**从字符级词表开始,统计每个相邻字符对,将最常见的对合并为新词元,重复直到达到目标词表大小──这是主流算法,GPT-2/3/4、Llama、Gemma、Qwen2 和 Mistral 均采用它──

**字节级 BPE（Byte-Level BPE）。**算法相同,但作用于原始字节,即 256 个基础词元,而不是 Unicode 字符.`[UNK]`字元,因为任何字节序列都编码可编码――GPT-2 使用 50,257 个字元:256 个字节 + 50,000 次合并 + 1 个特殊词元――

**Unigram（一元模型）。**从巨大的词表开始,给每个词赋予一个概率,代剪除这些移除后让语料库对数似增加最小的词.

**WordPiece。**合并能够最大化训练语料似然的词对,而不是只看原始频率──BERT、DistilBERT 和 ELECTRA使用它──

**SentencePiece 与 tiktoken。**文文Piece 是直接在原始的 Unicode 文本上*训练*词表的库,支持BPE或 Unigram,将空格编码为`▁`△tiktoken 是 OpenAI 针对预建词表的快速编码器*,不负责训练──

经验规则:

- **训练新词表：**语句Piece(多语言、无需预分词) 或HF标记者──
- **针对 GPT 词表快速推理：**果公司的公司
- **两者都要：**们在此之前,

```figure
bpe-merge
```

## 动手实现(建立它)

### 步骤1:从零实现BPE

参见`code/main.py`△循环如下:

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

算法体现了三个事实.`</w>`标记词尾,使作为后的低 与作为前的低 保持区别──频率加权让高频字符对更早胜出──合并列表有序,推理按训练顺序应用合并──

### 步骤2:使用已学到的合并规则编码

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

简单实现的复杂性是$O(n \cdot \lvert \text{merges} \rvert)$△生产实现 (标,HF标记) 使用合并优先级查询和优先队列,运行时间接近线性――

### 步骤3:SentencePiece 实践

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

注意:无需预分词,空格编码为 `▁`其他`character_coverage`控制保留罕见字符与映射到`<unk>`之间的取舍力度――

### 步骤 4:使用TikTok 处理OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

仅负责编码,Rust 后端带来高速度――其分词与GPT-4/5 精确匹配,可用于字节计数、成本估计和上下文窗口预算――

## 现在还存在陷 (陷)

- **分词器漂移（Tokenizer Drift）。**在词表 A 上训练,却使用词表 B 部署.`tokenizer.json`哈希.
- **空白歧义（Whitespace Ambiguity）。**语和语产生不同词元──始终显式指定`add_special_tokens`和 `add_prefix_space`,我知道.
- **多语言训练不足（Multilingual Undertraining）。**在英语主导语料中产生的词表将非拉丁文字切成多于510倍的词元.
- **表情符号拆分（Emoji Splits）。**单个表情符号可能占有5个词元.

## 实际应用 (使用它)

2026 年技术:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数. 粗略经验:参数少于1B 用32k,110B 用50100k,多语言或前沿模型用200k以上.

## 交付成果(发送它)

保存为`outputs/skill-bpe-vs-wordpiece.md`其他:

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

## 练习(练习)

1. **简单。**在`code/main.py`编码三个留言词,有多少恰好产生1个词元,有多少超过1个词元?
2. **中等。**在100个英语维基百科文章上,比较`cl100k_base`,我知道.`o200k_base`与自动训练的32k词表 SentencePiece BPE的词元数,报告各自的压缩率──
3. **困难。**在同一语料上训练BPE、单形和WordPiece──将它们分别用于小型情感分类器,测量下游准确率──选择不同的算法将使F1 变化超过1点吗?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读(进一步阅读)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909)们的生活
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959)单字体论文:
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226)介绍该库的论文
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary)简明参考:
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)编码列表:
