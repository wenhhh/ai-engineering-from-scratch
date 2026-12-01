# 子词分词(Subpacho Tokenization):BPE、WordPiece、Unigram、SentencePiece

> 词级分词器遇到未见词就失效,字符级分词器使序列长度暴增──子词分词器在两者之间折中,每个现代 LLM都依赖于──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 5 · 01（文本处理 Text Processing）、阶段 5 · 04（GloVe / FastText / 子词 Subword）
**Time:** 约 60 分钟

## 问题(El problema)

词表包含 50,000 个词, usuario输入untokenizable,分词器返回 `[UNK]`El modelo es que no se puede encontrar ningún señal sobre este término. Lo peor es que el 90% del archivo de la biblioteca de lenguaje tiene 40 palabras raras, lo que significa que cada documento pierde 40 bits de información.

子词分词解决了这个问题――常见词保持为单单词元,罕见词分解为有意义的片段:`untokenizable`¿ Qué es esto ?`un`¿Qué es esto?`token`¿Qué es esto?`izable`❖ Entrenamiento de datos puede cubrir todo, ya que cualquier enlace final son enlace de enlaces.

Cada LLM de 2026 años de vanguardia adoptar BPE, Unigram, WordPiece, y envasar en ticktoken, SentencePiece, HF Tokenizers, entre tres librerías.

## 概念(El concepto)

![逐字符比较 BPE、Unigram 与 WordPiece](../assets/subword-tokenization.svg)

**BPE（字节对编码，Byte-Pair Encoding）。**Desde el alfabeto de la palabra de la clase comenzó, el cálculo de cada caracteres vecinos, se hará más común un par de la combinación para nuevos términos, repetir hasta alcanzar el objetivo de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la que se utiliza en el que el nombre de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la que el que el que el que el nombre de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la palabra de la que el que el que el que el

**字节级 BPE（Byte-Level BPE）。**El algoritmo es el mismo, pero se basa en el original, es decir, 256 palabras básicas, en lugar de Unicode.`[UNK]`字元,因为任何字节序列都可编码──GPT-2 使用 50,257 个词元:256 个字节 + 50,000 次合并 + 1 个特殊词元──

**Unigram（一元模型）。**Desde la lista de palabras gigantes, para cada palabra se otorga una probabilidad, y después se cortan las palabras que se extraen para que la base de palabras pueda aumentar el número de palabras.

**WordPiece。**合并能够最大化训练语料似然的词元对, en lugar de sólo mirar la frecuencia original.

**SentencePiece 与 tiktoken。**SentencePiece es directamente en el original Unicode 文本上*训练*词表的库,支持 BPE或 Unigram,将空格编码为`▁` tiktoken es OpenAI 针对预建词表的快速*编码器*, no es responsable de entrenamiento‬

经验规则:

- **训练新词表：**SentenciaPiece(多语言、无需预分词) o HF Tokenizers──
- **针对 GPT 词表快速推理：**Tiktoken: [cl100k_base ≈o200k_base]
- **两者都要：**HF Tokenizers, una库 simultáneamente apoyo entrenamiento y servicio.

```figure
bpe-merge
```

## 动手实现(Construirlo)

### Paso 1: Implementar desde cero el BPE

参见 `code/main.py`❖ En el siguiente ciclo:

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

El algoritmo muestra tres hechos:`</w>`标记词尾,使作为后的 low 与作为前的 lower 保持区别──频率加权让高频字符对更早胜出──合并列表有序,推理按训练顺序应用合并──

### Paso 2: Usar el código de las reglas de la combinación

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

La complejidad de la simple realización es$O(n \cdot \lvert \text{merges} \rvert)$ Producción de tokens (HF Tokenizers) con la ayuda de la información de la empresa y la línea de prioridades, tiempo de ejecución de la empresa.

### 步骤 3:SentenciaPiece  práctica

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

Nota: No hay necesidad de pre-分词,空格编码为 `▁`El artículo 1`character_coverage`控制保留罕见字符与映射到                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `<unk>`间取舍力度── entre el mismo y el otro.

### Paso 4: Usar un token 处理 OpenAI 兼容词表

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
print(enc.encode("untokenizable"))        # [127340, 101028]
print(len(enc.encode("Hello, world!")))   # 4
```

仅负责编码,Rust 后端带来高速度――其分词与GPT-4/5 精确匹配,可用于字节计数、成本估计和上下文窗口预算――

## 2026 años de producción todavía existen trampas

- **分词器漂移（Tokenizer Drift）。**En la lista de palabras A, la formación, pero el uso de palabras B 部署。词元 ID 不同,模型就输出垃圾──在CI 中检查 `tokenizer.json`¿Qué pasa?
- **空白歧义（Whitespace Ambiguity）。**BPE para hello 和 hello 产生不同词元──始终显式指定 `add_special_tokens`Y `add_prefix_space`¿Qué es eso?
- **多语言训练不足（Multilingual Undertraining）。**En el idioma inglés, los términos de los idiomas de la lengua se cortan en 510 veces en palabras.
- **表情符号拆分（Emoji Splits）。** Un símbolo de expresión puede ocupar 5 palabras                                                                                                                                                                                                                                                         

## 实际应用(Use It)

Tecnología de 2026:

| 场景 | 选择 |
|-----------|------|
| 从零训练单语言模型 | HF Tokenizers（BPE） |
| 训练多语言模型 | SentencePiece（Unigram，`character_coverage=0.9995`） |
| 提供 OpenAI 兼容 API | tiktoken（GPT-4+ 使用 `o200k_base`） |
| 领域专用词表（代码、数学、蛋白质） | 在领域语料上训练自定义 BPE，再与基础词表合并 |
| 边缘推理、小模型 | Unigram（小词表表现更好） |

词表大小是规模决策,不是常数. 粗略经验:参数少于1B 用32k,110B 用50100k,多语言或前沿模型用200k以上.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-bpe-vs-wordpiece.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En el`code/main.py`¿Cuántos son los más grandes de los que se han producido?
2. **中等。**En 100 个英语维基百科 句子上, comparar `cl100k_base`¿Qué es esto?`o200k_base`Con 32k palabras de entrenamiento automático SentencePiece BPE número de palabras, informe su propio índice de compresión。
3. **困难。**En el mismo lenguaje entrenar BPE、Unigram y WordPiece―¿los utilizará por separado para pequeños tipos de emoción, la tasa de precisión de la medida? ¿Es posible elegir diferentes algoritmos para hacer que F1  cambie más de 1 punto?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| BPE | 字节对编码（Byte-Pair Encoding） | 贪心合并最常见字符对，直到达到目标词表大小。 |
| 字节级 BPE（Byte-Level BPE） | 永远没有未知词元 | 在 256 个原始字节上执行 BPE；GPT-2 / Llama 使用它。 |
| Unigram | 概率分词器（Probabilistic Tokenizer） | 使用对数似然从大型候选集合剪枝；T5、Gemma 使用它。 |
| SentencePiece | 处理空白的那个 | 在原始文本上训练 BPE/Unigram 的库，空格编码为 `▁`。 |
| tiktoken | 快的那个 | OpenAI 基于 Rust 的预建词表 BPE 编码器，不训练词表。 |
| 合并列表（Merge List） | 神奇的数字 | 有序的 `(a, b) → ab` 合并列表，推理按顺序应用。 |
| 字符覆盖率（Character Coverage） | 多罕见才算太罕见？ | 分词器必须覆盖的训练语料字符比例，典型值约为 0.9995。 |

## 延伸阅读(Lea más)

- [Sennrich、Haddow、Birch（2015）：使用子词单元进行罕见词神经机器翻译（Neural Machine Translation of Rare Words with Subword Units）](https://arxiv.org/abs/1508.07909):BPE 论文。
- [Kudo（2018）：基于一元语言模型的子词正则化（Subword Regularization with Unigram Language Model）](https://arxiv.org/abs/1804.10959)Unigramas:
- [Kudo、Richardson（2018）：SentencePiece：简单且与语言无关的子词分词器（SentencePiece: A simple and language independent subword tokenizer）](https://arxiv.org/abs/1808.06226)El artículo de la biblioteca:
- [Hugging Face：分词器概览（Summary of the Tokenizers）](https://huggingface.co/docs/transformers/tokenizer_summary):简明参考。
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken): Uso de ejemplos y la lista de código
