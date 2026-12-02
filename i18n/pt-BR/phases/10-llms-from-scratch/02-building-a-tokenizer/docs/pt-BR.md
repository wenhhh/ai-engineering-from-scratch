# 从零构建分词器(Construir um Tokenizer a partir do zero)

> Primeiro, a lição é para brincar, e o primeiro é para fazer a guerra.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01 课（分词器：BPE、WordPiece、SentencePiece）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 构建生产级字节对编码(Byte Pair Encoding, BPE)分词器,处理 Unicode、空白规范化和特殊词元
- 实现字节级回退 (Byte-level fallback),让分词器能够编码任何输入, incluindo expressão符号、中日韩文字和代码, sem produzir palavras desconhecidas
- 加入预分词(Pre-tokenization) 正则表达式模式,在应用 BPE 合并前按词边界分文本
- Em linguagem, treinar auto-definição de palavras, e em textos multilíngues em comparação com a compressão de tiktoken

## 问题(O problema)

No primeiro curso, o BPE dividido em palavras pode ser usado para processar textos em inglês.

Vai aparecer um problema.

Não é BPE 错了,而是实现不完整――生产级分词器要处理任意编码的原始字节,在分分前规范化 Unicode,管理永不参与合并的特殊词元 () 特殊代币),串联预分词与子词分分,并且速度必须足够快,不能成为处理15亿万元的训练流水线的瓶──

O GPT-2 tem 50.257 palavras, o Llama 3 tem 128.256 palavras, o GPT-4 tem cerca de 100.000 palavras. Estas não são números de classe de brinquedo. A combinação de palavras atrás do gráfico é treinada em cem GB de texto.

Você vai construir estes mecanismos.

## 概念(O conceito)

### O oleoduto completo)

O sistema de produção não é um único algoritmo, mas é composto por cinco fases de fluxo, cada fase resolvendo um problema diferente.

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

Cada fase tem uma missão definida:

| 阶段 | 功能 | 重要性 |
|-------|-------------|----------------|
| 规范化（Normalize） | Unicode NFKC 规范化，可选转小写、去除重音 | "fi" 连字（U+FB01）变成 "fi" 两个字符。否则，同一个词会得到不同词元。 |
| 预分词（Pre-Tokenize） | 在 BPE 前将文本拆成块 | 防止 BPE 跨词边界合并。"the cat" 绝不应产生 "e c" 词元。 |
| BPE 合并（BPE Merge） | 将学到的合并规则应用于字节序列 | 核心压缩步骤，将原始字节变成子词词元。 |
| 特殊词元（Special Tokens） | 注入 [BOS]、[EOS]、[PAD] 和聊天模板标记 | 这些词元有固定 ID，永不参与 BPE 合并。模型靠它们识别结构。 |
| ID 映射（ID Mapping） | 将词元字符串转换为整数 ID | 模型看到的是整数，而不是字符串。 |

### 字节级 BPE(Byte-Level BPE)

No primeiro curso, a seleção é feita por um usuário de um código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código

O BPE classifica cada tipo de código como um valor válido, resolvendo o problema. Qualquer documento, seja ele escrito ou não, pode ser dividido sem produzir um código de código.

GPT-2 adicionou uma técnica: transformar cada caracter em um caracteres de Unicode impressionais, fazendo com que o caracter permaneça humano.

A verdadeira vantagem é que a classe de caracteres BPE pode processar todas as línguas do mundo.

### 预分词(Pre-tokenization)

Em BPE 处理文本前, precisamos primeiro desmontar o texto em blocos, evitando que os algoritmos de combinação criem palavras transversais.

GPT-2 使用正则表达式 (Expressão regular) Modelo de separação de texto:

```
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

O modelo de separação em forma reduzida de "don" + "t") 、可带前导空格的单词、数字、标点和空白。前导空格保留在单词上, portanto "o gato" 变成 ["o", " gato"], em vez de ["o", " ", " gato"]。

Llama utiliza SentencePiece, completamente saltando sobre a expressão de palavras. Ele vai ser visto como um longo sequência, deixando o BPE auto-descobrir as fronteiras.

Esta escolha é importante. A expressão normal do GPT-2 impede o separador de palavras de aprender a combinar "a" no final de um termo com "a" no começo do seguinte.

### 特殊词元(Tocos especiais)

Todos os tipos de produtos são identificados como:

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

特殊词元永远不会被 BPE 拆分──合并算法运行前,先精确匹配它们并替换它们为固定 ID,周围文本则正常分词──

### 聊天模板(Chats Templates)

É aqui que a maioria se sente confusa, onde a maioria realiza erros.

Para o chat model enviar mensagens, a API recebe a lista de mensagens:

```
[
  {"role": "system", "content": "You are helpful."},
  {"role": "user", "content": "Hello"},
  {"role": "assistant", "content": "Hi there!"}
]
```

模型看的不是 JSON,而是一个平词元序列──聊天模板 (Chat Template) usando palavras especiais,将消息转换为这个平序列── cada tipo de modelo é diferente:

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

模板弄错,模型就会输出垃圾──它只在一个精确的形式上训练过──任何偏差,少一个换行、换错一个词元、多一个空格,都会使输入偏离训练分布──

### 速度(Velocidade)

Python é muito lento para a produção de palavras.

OpenAI de tiquetes usando Rust 编写并提供 Python 绑定,HuggingFace tokenizers também usam Rust,SentencePiece usando C++──相比纯Python,它们可以提提速 10-100 倍──

Por exemplo, para Llama 3 预训练处理15亿词元, se por segundo processar 1000000词元, é a implementação mais rápida do Python, requer 174 天; se por segundo processar 1 bilhão palavras, é a Rust 实现, é apenas 1,7 天.

Usar Python 实现 é para entender algoritmos. Em ambiente de produção, deve-se utilizar o tipo de implementação, apenas operar seu Python 包装层.

```figure
weight-tying
```

## 动手实现(Construir)

### 步骤 1:字节级编码(Passo 1: Encodificação em nível de byte)

Primeiro打基础:把任意字符串转换为字节序列,将每个字节映射为可印字符用于显示,再反向回原──

```python
def bytes_to_tokens(text):
    return list(text.encode("utf-8"))

def tokens_to_text(token_bytes):
    return bytes(token_bytes).decode("utf-8", errors="replace")
```

Usado em vários idiomas,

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

"olá" é 5 字节, "你好" é 6 字节, cada字符 3 字节。火焰表情符号是 4 字节。字节级分词器不关心语言种类,字节就是字节。

### 步骤 2: 正则表达式预分词器(Passo 2: Pre-Tokenizer com Regex)

Utilize GPT-2 de forma formal expressão de modo a separar o texto em blocos, cada bloco executando BPE 分词──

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

`regex`模块支持 Unicode 属性转义,`\p{L}`Expressão`\p{N}`Indicar números.`re`Não apoiado, portanto, re-utilização do programa `\w`构构相同的字符类:`[^\W\d_]`匹配任意 Unicode 字母,`\d`匹配任意 Unicode 数字──生产级多语言分词器应安装 `regex`- Não.

- Não .

```python
print(pre_tokenize("Hello, world! Don't stop."))
# ['Hello', ',', ' world', '!', ' Don', "'t", ' stop', '.']
```

Antes de conduzir, o espaço ainda está em cima de seu outro.`Hello`△ abreviatura forma em em mão, ponto de separação em bloco. BPE ∞ nunca atravessará essas fronteiras ∞

### 步骤 3: em Byte Sequences)

O algoritmo central vem da primeira aula, mas agora trata separadamente os blocos de pré-parágrafo.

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

### 步骤 4: xử lý đặc từ元(Passo 4: Manuseio de Token Especial)

特殊词元需要精确匹配和固定 ID, eles completamente contornam BPE。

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

### 步骤 5:完整分词器类(Passo 5: Classe de Tokenizer Completo)

Colocar todos os passos em conjunto: regulamentação, separar em palavras especiais, pre-partilhar em palavras, mapear para ID.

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

### 步骤 6:多语言测试(Passo 6: Teste de Multilinguagem)

O teste real chegou: deixe-o processar Inglês, Chinês, símbolos e código.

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

O símbolo de expressão produz 4 caracteres. Não fazem a máquina de expressão cair, nem produzem palavras desconhecidas.

## 实际应用(Use It)

### Comparar Tokenizers reais)

Carregar Llama 3、GPT-4 和 Mistral's actual分词器, ver como eles tratam o mesmo segmento de textos em várias línguas.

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

Assim, o texto recebe diferentes palavras. O Mistral apresenta mais palavras, mas emplaça-se em camadas menores.

权衡始终相同: maior palavra表 significa menor sequência, mas mais参数──

## 交付成果(Enviá-lo)

Este curso é desenvolvido para a construção e a regulação de produção de classes de palavras`outputs/prompt-tokenizer-builder.md`- Não.

## 练习(Exercícios)

1. **简单：**添加 `get_token_bytes(id)`方法,显示任意词元 ID 的原始字节──用它检查最常见的合并词元实际表示什么──
2. **中等：**实现 Llama 风格的预分词器,按空白和数字分分,但保留前导空格──在同一语料上,将其词表与GPT-2 正则表达式方案比较──
3. **困难：**添加聊天模板方法, recepção `{"role": ..., "content": ...}`消息列表,生成符合 Llama 3 聊天格式的正确词元序列──与 HuggingFace 实现对照测试──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [OpenAI tiktoken 源码](https://github.com/openai/tiktoken)-- GPT-3.5/4 Utilização de Rust BPE   realização
- [HuggingFace tokenizers 分词器库](https://github.com/huggingface/tokenizers)-- 支持 BPE、WordPiece、Unigram 的 Rust 分词器库
- [Llama 3 论文（Meta，2024）](https://arxiv.org/abs/2407.21783)-- 128K 词表及分词器训练细节
- [SentencePiece 论文（Kudo 与 Richardson，2018）](https://arxiv.org/abs/1808.06226)-- 独立于语言的分词
- [GPT-2 分词器源码](https://github.com/openai/gpt-2/blob/master/src/encoder.py)-- inicial de letras para Unicode 映射
