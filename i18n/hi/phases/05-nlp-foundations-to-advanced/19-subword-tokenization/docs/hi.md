# 子词分词(उपशब्द टोकनाइज़ेशन):BPE、WordPiece、Unigram、SentencePiece

> 词级分词器遇到未见词就失效,字符级分词器使序列长度暴增──子词分词器在两者之间折断中,每现代 LLM都依赖于──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题(प्रश्न)

词表包含 50,000 个词,用户输入untokenizable,分词器返回 `[UNK]`इससे भी बदतर बात यह है कि भाषा भंडार में 90 प्रतिशत के दस्तावेजों में 40 दुर्लभ शब्द हैं, जिसका अर्थ है कि प्रत्येक दस्तावेज में 40 विशिष्ट जानकारी खो गई है।

子词分词解决了这个问题──常见词保持为单单词元,罕见词分解为有意义的片段:`untokenizable`→ `un``token``izable` प्रशिक्षण डेटा सब कुछ कवर कर सकता है, क्योंकि किसी भी वर्ण अंततः वर्ण क्रम हैं

2026 के प्रत्येक अग्रिम LLM में BPE, Unigram, WordPiece, तीन प्रकार के एल्गोरिदम का उपयोग किया जाएगा, और इसे टिकटोकन, सेन्टेन्सपीस, एचएफ टोकनवादियों के तीन संग्रहों में से एक में शामिल किया जाएगा।

## 概念(कन्सेप्ट)

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**से वर्ण श्रेणी शब्द表 प्रारंभ,统计 प्रत्येक आसन्न वर्ण对,将最常见的对合并为新词元,重复直到达到目标词表大小── यह मुख्य एल्गोरिथ्म है, जीपीटी-2/3/4、Llama、Gemma、Qwen2 和 Mistral 均采用它──

**字节级 BPE（Byte-Level BPE）。**算法 समान है, लेकिन मूल वर्णों पर प्रभाव डालता है, यानी 256 个基础词元, यूनिकोड 字符 के बजाय 字符 नहीं।`[UNK]`字元,因为任何字节序列都编码──GPT-2 使用 50,257 个词元:256 个字节 + 50,000 次合并 + 1 个特殊词元──

**Unigram（一元模型）。**बड़ी शब्दावली से शुरू होकर, प्रत्येक शब्द को एक युनिट संभावना दी जाती है,代剪除后让语料库对数似然增加最小的词典──推理时具有概率性,可采样不同分词结果,通过子词正则化(Subword Regularization)实现数据增强──T5、mBART、ALBERT、XLNet和Gemma इसका उपयोग करें──

**WordPiece。**合并能够最大化训练语料似然的词对,而不是只看原始频率──BERT、DistilBERT 和 ELECTRA使用它──

**SentencePiece 与 tiktoken。**SentencePiece is directly in original Unicode 文本上* प्रशिक्षण* शब्द表的库, समर्थित BPE या Unigram,将空格编码为`▁` टिक टोकन ⇒ ओपन एआई ⇒ पूर्वनिर्माण शब्द表 के लिए त्वरित *编码器*, ⇒ प्रशिक्षण के लिए जिम्मेदार नहीं ⇒

经验规则:

- **训练新词表：**वाक्यपीस ((多语言、无需预分词) या एचएफ टोकनाइज़र。
- **针对 GPT 词表快速推理：**tiktoken(cl100k_base、o200k_base) 👇
- **两者都要：**एचएफ टोकनेजर्स, एक库同时支持训练与服务──

```figure
bpe-merge
```

## 动手实现(यह निर्माण)

### 步骤 1: शून्य से BPE को प्राप्त करना

参见 `code/main.py` चक्र निम्नानुसार हैः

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

### 步骤 2: उपयोग करने के लिए सीखा गया है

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

 सरलता से प्राप्त करने की जटिलता $O(n \cdot \lvert \text{merges} \rvert)$◊ उत्पादन को पूरा करना ((टिकटोकन、HF Tokenizers) सह并 प्राथमिकता क्वेरी और प्राथमिकता क्वेरी का उपयोग करके, परिचालन समय निकटता से ◊

### 步骤 3:संज्ञापत्र 实践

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

ध्यानः बिना पूर्वानुमान के,空格编码为 `▁`.`character_coverage`控制保留罕见字符与映射到 `<unk>`之间取舍力度──

### 步骤 4: उपयोग करें टिक टोकन 处理 OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

                                                                                                                                                                                                                                                              

## 2026 साल के उत्पादन में अभी भी फंदे हैं

- **分词器漂移（Tokenizer Drift）。**शब्द表 A 上 प्रशिक्षण,却使用词表 B 部署──词元 ID 不同,模型就输出垃圾──在CI 中检查 `tokenizer.json`哈希
- **空白歧义（Whitespace Ambiguity）。**BPE के लिए hello 和 hello 产生不同词元──始终显式指定 `add_special_tokens`和 `add_prefix_space`
- **多语言训练不足（Multilingual Undertraining）。**अंग्रेजी-आधारित भाषण में उत्पन्न शब्द-शैली, गैर-लैटिन अक्षरों को 510 गुना के शब्दों में काट देगा।
- **表情符号拆分（Emoji Splits）。**एक व्यक्तित्व प्रतीक 5 शब्दों में हो सकता है️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数──粗略经验:参数少于1B 用32k,110B 用50100k,多语言或前沿模型用200k以上──

## 交付成果(जहाज यह)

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

## 练习(अनुশীলन)

1. **简单。**`code/main.py`500 बार बीपीई को जोड़कर, तीन शब्द छोड़ने का अभ्यास किया गया है, क्या एक शब्द का उत्पादन करने में कितना समय लगता है, क्या एक से अधिक शब्द हैं?
2. **中等。**100 अंग्रेजी विकिपीडिया वाक्यों में, तुलना करें`cl100k_base``o200k_base`अपने आप को प्रशिक्षित करने वाले 32k शब्द तालिका SentencePiece BPE के शब्दों की संख्या, अपनी-अपनी संपीड़न दरों की रिपोर्ट करें
3. **困难。**एक ही भाषा पर प्रशिक्षण BPE、Unigram 和 WordPiece── इन्हें अलग-अलग छोटे से भावनात्मक वर्गों के लिए उपयोग किया जाएगा, मापने के लिए नीचे जाने की सटीकता दर── विभिन्न एल्गोरिदम का चयन करेगा F1  परिवर्तन 1 से अधिक अंक?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读( आगे पढ़ना)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):बीपीई 论文。
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959): यूनोग्राम 论文──
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226):介绍该库的论文──
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary):简明参考。
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken): विधि उदाहरण एवं कोड सूची
