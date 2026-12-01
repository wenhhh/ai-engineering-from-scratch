# 子词分词(Subword Tokenization):BPE、WordPiece、Unigramm、SentencePiece

> Le nombre de mots dans le langage de la langue est de plus en plus élevé.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题(Le problème)

词表包含 50,000 个词, user输入untokenizable,分词器返回 `[UNK]`Le modèle est donc de ne pas avoir de signal sur ce mot. Pire encore, le document de la 90e place de la bibliothèque de langage contient 40 mots rares, ce qui signifie que chaque document perd 40 bits d'informations.

子词分词解决了这个问题──常见词保持为单单词元,罕见词分解为有意义的片段:`untokenizable`- Je suis là.`un`- Je suis là.`token`- Je suis là.`izable`◊ la formation peut tout couvrir, car tout caractère est finalement un ordre de caractères.

Chaque premier cycle de l'année 2026 sera réalisé avec BPE, Unigram, WordPiece, et enveloppé dans un des trois groupes de tokens.

## 概念(Le concept)

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**Depuis le schéma de caractères, chaque type de caractère adjacent est utilisé par l'algorithme principal, GPT-2/3/4、Llama、Gemma、Qwen2 和 Mistral.

**字节级 BPE（Byte-Level BPE）。**L'algorithme est le même, mais il agit sur le caractère original, c'est-à-dire 256 mots de base, plutôt que sur un caractère Unicode.`[UNK]`字元, parce que n'importe quel ordre de caractères peut être codé. GPT-2 使用 50,257 个词元:256 个字节 + 50,000 次合并 + 1 个特殊词元.

**Unigram（一元模型）。**À partir de la liste de mots énormes, pour chaque mot, une probabilité est attribuée, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de la liste de mots, à partir de la taille de mots, à partir de la taille de mots, à partir de la taille de mots, à partir de la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de mots, à la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille de la taille.

**WordPiece。**合并能够最大化训练语料似然的词元对,而不是只看原始频率──BERT、DistilBERT 和 ELECTRA使用它──

**SentencePiece 与 tiktoken。**SentencePiece est directement dans le livre original de l'Unicode, supporté par BPE ou Unigram, sera disponible en format`▁` tiktoken est OpenAI 针对预建词表的快速*编码器*,不负责训练──

经验规则:

- **训练新词表：**La phrase "Piece" est une expression de la phrase "HF Tokenizers".
- **针对 GPT 词表快速推理：**Il est également possible de faire des tests de détection de la quantité de données.
- **两者都要：**HF Tokenizers, un groupe de soutien à la formation et au service.

```figure
bpe-merge
```

## 动手实现(Cachez-le)

### étape 1: réalisation de la BPE à partir de zéro

参见 `code/main.py`: cycle suivant:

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

L'algorithme révèle trois faits:`</w>`标记词尾,使作为后的 low 与作为前的 lower 保持区别──频率加权让高频字符对更早胜出──合并列表有序,推理按训练顺序应用合并──

### 步骤 2: utiliser le code des règles de cohésion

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

La complexité de la simple réalisation est$O(n \cdot \lvert \text{merges} \rvert)$ réalisation de la production de tokens (HF Tokenizers) en utilisant des requêtes et des rangs de priorité, le temps de fonctionnement approximatif 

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

Attention: pas besoin de pré分词,空格编码为 `▁`Le dépôt de la commission`character_coverage`控制保留罕见字符与映射到 `<unk>`间取舍力度──

### 步骤 4: utiliser des jetons 处理 OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

                                                                                                                                                                                                                                                              

## Il y a encore des pièges dans la production en 2026

- **分词器漂移（Tokenizer Drift）。**Dans le cadre de la formation, il est possible de faire des recherches sur les produits de la production de déchets.`tokenizer.json`Je suis là.
- **空白歧义（Whitespace Ambiguity）。**BPE pour hello 和 hello 产生不同词元──始终显式指定 `add_special_tokens`et `add_prefix_space`Il y a une autre.
- **多语言训练不足（Multilingual Undertraining）。**Le coût élevé de l'utilisation de la langue japonaise ou arabe est de 5 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000 000
- **表情符号拆分（Emoji Splits）。**Un seul symbole d'expression peut contenir 5 mots.

## 实际应用(Utilisez-le)

2026:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数. 粗略经验:参数少于1B 用32k,110B 用50100k,多语言或前沿模型用200k以上.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-bpe-vs-wordpiece.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**Dans le`code/main.py`En plus de 500 BPE, il y a trois mots qui sortent, combien de mots en sortent, combien de mots en dépassent un ?
2. **中等。**Dans 100 phrases de Wikipédia en anglais, comparez`cl100k_base`- Je suis là.`o200k_base`Avec 32k 词表 SentencePiece BPE de l'auto-entraînement, le nombre de mots de BPE, rapportez leur taux de compression respectif.
3. **困难。**Dans le même langage, entraînez BPE、Unigram 和 WordPiece── les utiliser séparément pour les petits émotions, mesurer le taux de précision.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读(Profondir la lecture)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909)Le projet de loi de la Commission européenne sur les droits de l'homme
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959)Unigramme 论文。
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226): introduction à l'article du livre
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary): simple référence
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken): Exemple de la pratique et liste de code
