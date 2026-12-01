# 从零构建分词器(Construyendo un Tokenizer desde cero)

> La primera clase te da herramientas, la segunda te da herramientas de combate.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01 课（分词器：BPE、WordPiece、SentencePiece）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建生产级字节对编码(Byte Pair Encoding, BPE) 分词器,处理 Unicode、空白规范化和特殊词元
- 实现字节级回退 (Byte-level fallback), hacer que los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los cuyo.
- 加入预分词(Pre-tokenization) 正则表达式模式, 在应用 BPE 合并前按词边界分文本
- En el lenguaje entrenar a sí mismo la definición de los términos, y en el texto multilingüe en comparación con la compresión de tiktoken

## 问题(El problema)

Se trata de un código de Python que se utiliza para el uso de la lengua inglesa.

Se pondrá en problemas.

No es BPE 错了, sino que se realiza incompleto. Los componentes de la producción deben procesar los caracteres originales de cualquier código, en la separación pre-especificación de Unicode, administrar siempre no participan en la combinación de los caracteres especiales, los tokens especiales, los caracteres pre-fabricados y los caracteres subyacentes, y la velocidad debe ser lo suficientemente rápida como para poder procesar 15 mil millones de palabras.

El grupo de palabras de GPT-2 tiene 50,257 palabras, Llama 3 128,256 palabras, GPT-4 aproximadamente 100,000 palabras. Estos no son números de clase juguete. La combinación de palabras detrás de la tabla se ha entrenado en cientos de GB de texto. El mecanismo circundante, incluida la regulación, pre-partición, palabras especiales, entradas y chat, decidió que el grupo de palabras sólo puede procesar "hola mundo", o puede procesar toda la red de Internet.

Usted construirá estos mecanismos.

## 概念(El concepto)

### 完整流水线(El oleoducto completo)

El sistema de producción no es un solo algoritmo, sino que está formado por cinco fases de flujo, cada una de las cuales resuelve un problema diferente.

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

Cada etapa tiene una tarea clara:

| 阶段 | 功能 | 重要性 |
|-------|-------------|----------------|
| 规范化（Normalize） | Unicode NFKC 规范化，可选转小写、去除重音 | "fi" 连字（U+FB01）变成 "fi" 两个字符。否则，同一个词会得到不同词元。 |
| 预分词（Pre-Tokenize） | 在 BPE 前将文本拆成块 | 防止 BPE 跨词边界合并。"the cat" 绝不应产生 "e c" 词元。 |
| BPE 合并（BPE Merge） | 将学到的合并规则应用于字节序列 | 核心压缩步骤，将原始字节变成子词词元。 |
| 特殊词元（Special Tokens） | 注入 [BOS]、[EOS]、[PAD] 和聊天模板标记 | 这些词元有固定 ID，永不参与 BPE 合并。模型靠它们识别结构。 |
| ID 映射（ID Mapping） | 将词元字符串转换为整数 ID | 模型看到的是整数，而不是字符串。 |

### 字节级 BPE(Byte-Level BPE)

Se trata de un sistema de texto que se utiliza para la composición de un texto de UTF-8.

字节级 BPE将每种可能的字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值 ((0-255) 字节值)) 字节值 (0-255) 字节值)) 字节值 (0-255) 字节值) 字节值 (0-255) 字节值) 字节值 (0-255) 字节值) 字节值 (0-255) 字节值) 字节值 (0-255) 字节值) 字符 (0-255) 字元) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符) 字符 (字符) 字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字) 字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符) 字符 (字符) 字符 (字符) 字符 (字符) 字符 (字符) 

GPT-2 añade un truco: poner cada字节映射为可打印的Unicode 字符, hacer que el字表保持人类可读. En su mapeo, el字节 0x20(空格) se convierte en el carácter "G"── esto es puramente el procesamiento de la muestra de nivel, el algoritmo no está dispuesto─.

La verdadera ventaja es que el BPE puede procesar cada idioma del mundo en la clase de letras. Cada uno de ellos tiene 3 letras UTF-8, el japonés puede tener 3-4 letras.

### 预分词(Pre-tokenization)

En BPE 处理文本前, necesita primero deshacer el texto en bloques, para evitar que un algoritmo de combinación cree palabras que transcenden la frontera.

GPT-2 Uso de la expresión regular (GPT-2) Modelo de separación de texto:

```
'(?:[sdmt]|ll|ve|re)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
```

El modelo se descompone en forma abreviada de "don" + "t") 、可带前导空格的单词、数字、标点和空白──前导空格保留在单词上, por lo tanto "el gato" 变成 ["el", "gato"], en lugar de ["el", "", "gato"]──

Llama utiliza SentencePiece, completamente saltó la expresión de los textos. Se considera que el texto original se abre como una larga secuencia, lo que permite que BPE descubra la frontera.

Esta opción es importante. La expresión de la norma de GPT-2 impide que los componentes de los términos aprendan a combinar el "el" del final de un término con el "el" del primer término.

### 特殊词元(Token especiales)

Todos los tipos de productos se identifican con los siguientes elementos:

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

### 聊天模板(Muestras de chat)

Aquí es donde la mayoría se siente confundida, donde la mayoría realiza errores.

Cuando se envían mensajes, la API recebe es la lista de mensajes:

```
[
  {"role": "system", "content": "You are helpful."},
  {"role": "user", "content": "Hello"},
  {"role": "assistant", "content": "Hi there!"}
]
```

模型看的不是 JSON, sino una serie de palabras y palabras. 聊天模板 (Chat Template) utiliza palabras especiales, las noticias se convertirán en esta serie y las prácticas de cada modelo son diferentes:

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

### 速度(Velocidad)

Python es demasiado lento para la producción.

OpenAI de los tokens con Rust 编写并提供 Python 绑定,HuggingFace tokenizers también usan Rust,SentencePiece utiliza C++──相比纯Python,它们 pueden提提速 10-100 倍──

Por ejemplo, para Llama 3 预训练处理15亿词元, si por segundo procesar 1000000词元, es decir, más rápido Python 实现, necesita 174 天; si por segundo procesar 1亿词元, es decir, Rust 实现, entonces sólo necesita 1.7 天。

Usar Python 实现 es para entender el algoritmo. En el entorno de producción, se debe adoptar el tipo de implementación de la composición, sólo operar su Python  empaquetado.

```figure
weight-tying
```

## 动手实现(Construirlo)

### 步骤 1:字节级编码(Pase 1: codificación de nivel de byte)

Antes de escribir: convertir cualquier caracteres en secuencias de caracteres, proyectar cada caracteres para imprimir los caracteres utilizados para mostrar, volver a reverse.

```python
def bytes_to_tokens(text):
    return list(text.encode("utf-8"))

def tokens_to_text(token_bytes):
    return bytes(token_bytes).decode("utf-8", errors="replace")
```

Usado en varios idiomas, ver el número de letras:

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

"Hola" es 5 字节, "你好" es 6 字节, cada字符 es 3 字节──火焰表情符号是 4 字节──字节级分词器不关心语言种类,字节就是字节──

### 步骤 2: Pre-Tokenizer con Regex)

Utiliza el modelo de expresión de GPT-2 para desmantelar el texto en bloques, cada bloque ejecutando independientemente BPE 分词──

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

`regex`模块支持 Unicode 属性转义,`\p{L}`Se dice que es un "título"`\p{N}`Indicar números.`re`No apoyar, por lo tanto, el programa de retorno utiliza `\w`构构相同的字符类:`[^\W\d_]`匹配 arbitrario Unicode 字母,`\d`匹配任意 Unicode 数字──生产级多语言分词器应安装 `regex`¿Qué es eso?

¿Qué es eso?

```python
print(pre_tokenize("Hello, world! Don't stop."))
# ['Hello', ',', ' world', '!', ' Don', "'t", ' stop', '.']
```

Antes de la dirección de espacio todavía se encuentra en el siguiente término.`Hello`△ abreviado en forma de un punto de separación, un punto de separación en un bloque. BPE nunca cruzará estas fronteras.

### 步骤 3: en la secuencia de bits ejecutar BPE

El algoritmo central proviene de la clase 1, pero ahora se trata de los bloques de pre-parentes.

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

### 步骤 4: procesar palabras especiales (Etapado 4: Manejo de tokens especiales)

特殊词元需要精确匹配和固定 ID, se omiten completamente BPE。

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

### 步骤 5:完整分词器类(Pase 5: Clasificación completa de Tokenizer)

Colocar todos los pasos en un conjunto: especificación, en particular, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, la clasificación, etc.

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

### 步骤 6:多语言测试(Pase 6: Prueba multilingüe)

El verdadero test ha llegado: haz que se trate Inglés, chino, símbolos y códigos.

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

Los símbolos de expresión producen 4 caracteres. Estos no hacen que el sistema de caracteres se desplome, ni producen un valor desconocido.

## 实际应用(Use It)

### Comparar los Tokenizers reales)

Cargar Llama 3、GPT-4 和 Mistral's actual分词器, ver cómo tratan el mismo segmento de textos multilingües。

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

La misma textbook se encuentra en diferentes palabras. La Llama de 128K 词表 3 es más completa y se encuentra en un modo común. La GPT de 100K 词表 4 se encuentra en el mismo. La Mistral de 32K 词表 produce más palabras, pero la inserción es más pequeña.

权衡始终相同: mayor palabra表 significa secuencia más corta, pero más参数──

## 交付成果(Envío)

Este curso ofrece una lista de consejos para la construcción y la producción de los ordenadores de palabras`outputs/prompt-tokenizer-builder.md`¿Qué es eso?

## 练习(Ejercicios)

1. **简单：**添加                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `get_token_bytes(id)`方法,显示任意词元 ID 的原始字节──用它检查最常见的合并词元实际表示什么──
2. **中等：**实现 Llama 风格的预分词器,按空白和数字分分, pero conservar la pre导空格── en el mismo语料, comparar su expresión con el esquema de GPT-2
3. **困难：**添加聊天模板方法, recibo `{"role": ..., "content": ...}`消息列表,生成符合 Llama 3 聊天格式的正确词元序列──与 HuggingFace 实现进行对照测试──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [OpenAI tiktoken 源码](https://github.com/openai/tiktoken)-- GPT-3.5/4 Uso de Rust BPE   realización
- [HuggingFace tokenizers 分词器库](https://github.com/huggingface/tokenizers)-- 支持 BPE、WordPiece、Unigram 的 Rust 分词器库
- [Llama 3 论文（Meta，2024）](https://arxiv.org/abs/2407.21783)-- 128K 词表及分词器训练细节
- [SentencePiece 论文（Kudo 与 Richardson，2018）](https://arxiv.org/abs/1808.06226)-- 独立于语言的分词
- [GPT-2 分词器源码](https://github.com/openai/gpt-2/blob/master/src/encoder.py)-- inicial de los caracteres hasta Unicode 映射
