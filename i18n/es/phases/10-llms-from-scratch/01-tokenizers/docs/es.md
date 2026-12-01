# Por ejemplo, el nombre de la persona que ha sido nombrada en el documento de identificación de la persona que ha sido nombrada en el documento de identificación.

> El modelo de lenguaje grande (LLM) no es un texto en inglés, sino un número completo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde零实现字节对编码,BPE) WordPiece 和一元语言模型,Unigram) 分词算法,comparar sus estrategias de combinación
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
- Análisis de las diferencias de palabras en diferentes idiomas y códigos, encontrar situaciones concretas de falta de palabras en el código
- Utiliza tiktoken 和 sentencepiece 库对文本分词,并检查生成的词元(Token) ID

## 问题(El problema)

El modelo de la lengua no se lee en inglés, ni en ningún idioma.

Para convertir "Hola, mundo!" en un "15496, 11, 995, 0" es un "parágrafo". Cada palabra, cada espacio, cada punto debe ser transformado en un número entero, para que el modelo pueda procesarlo.

设计不当,模型就会浪费容量,使用多个词元编码常见词──"Desafortunadamente" se convertirá en cuatro palabras, en lugar de una──En cuanto a un texto intenso de muchos voces, tu 128K 上下文窗口 (contexto ventana) equivale a un 75% reducido──Design得当, el mismo ventana tiene capacidad para dos veces el significado── Este modelo es bueno en procesar código y Este modelo trata Python sobre la diferencia entre los voces, a menudo depende del modo de entrenamiento de los divisores──

Usted utiliza los datos de cada aplicación de GPT-4 o Claude  (API)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  (en)  ( ( (en)  ( ( ( ()  ()  ()  ()  ( () )  ( ()  ()  ()  ()  ()  () ()  () () () ()  () ( () () () () () () ( () () () () (

## 概念(El concepto)

### 三种失败的方法与一种胜出的方法三种失败的方法 (y uno que ganó)

Para convertir el texto en números, hay tres métodos intuitivos.

**词级分词（Word-level tokenization）**按空格和标点拆分──"El gato se sentó" 变成 ["El", "el gato", "sat"]── es muy simple, pero "tokenization" ¿eh?"GPT-4o" Hey? o "Geschwindigkeitsbegrenzung" 这样德语复合词呢?词级方法需要庞大的词表,才能覆盖所有语言中的每个词──漏掉一个词,就会出现令人疼痛的词`[UNK]`词元, equivalente a modelo dice我完全不知道这是什么──仅英语就有超过一百万种词形──再加代码、URL、科学记数法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"hola" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字符级词元的句子,将变成50个字符级词元──模型必须学习"t",、"h",、"e" 合起来就是"the",把注意力(Attención) capacidad de consumo en humanos三岁就学会的事情──

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"el" es un词元──罕见词 word拆成有意义的片段:"malheur" 变成 ["un", "happy", "ness"]──词表大小可控,为30K至128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼拼──

现代大语言模型都使用子词分词, GPT-2、GPT-4、BERT、Llama 3、Claude 无一例外──区别在于采用哪种算法──

```mermaid
graph TD
    A["文本：'unhappiness'"] --> B{"分词策略"}
    B -->|词级| C["['unhappiness']\n在词表中则为 1 个词元\n否则为 [UNK]"]
    B -->|字符级| D["['u','n','h','a','p','p','i','n','e','s','s']\n11 个词元"]
    B -->|子词 BPE| E["['un','happi','ness']\n3 个词元"]

    style C fill:#ff6b6b,color:#fff
    style D fill:#ffa500,color:#fff
    style E fill:#51cf66,color:#fff
```

### 字节对编码(BPE: codificación en pares de byte)

BPE originalmente era un algoritmo de compresión codicioso, más tarde se utilizó como un algoritmo de compresión codiciosa.

Desde un solo carácter, comienza el proceso de formación de los idiomas de cada par de los demás idiomas del cuerpo, y se produce con mayor frecuencia un par de los otros idiomas.

```figure
tokenizer-bpe
```

En el siguiente ejemplo se muestra cómo se componen los BPE en los términos "bajo""",bajo" y "nuevo":

```
语料（含词频）：
  "lower"  x5
  "lowest" x2
  "newest" x6

步骤 0 -- 从字符开始：
  l o w e r       (x5)
  l o w e s t     (x2)
  n e w e s t     (x6)

步骤 1 -- 统计相邻对：
  (e,s): 8    (s,t): 8    (l,o): 7    (o,w): 7
  (w,e): 13   (e,r): 5    (n,e): 6    ...

步骤 2 -- 合并最频繁的相邻对 (w,e) -> "we"：
  l o we r        (x5)
  l o we s t      (x2)
  n e we s t      (x6)

步骤 3 -- 重新计数并合并 (e,s) -> "es"：
  l o we r        (x5)
  l o we s t      (x2)    <- 'es' 只能由 'e'+'s' 构成，不能由 'we'+'s' 构成
  n e we s t      (x6)    <- 等等，'e' 在 'we' 前，'s' 在 'we' 后

准确追踪实际过程：
  合并 "we" 后，剩余相邻对为：
  (l,o): 7   (o,we): 7   (we,r): 5   (we,s): 8
  (s,t): 8   (n,e): 6    (e,we): 6

步骤 3 -- 合并 (we,s) -> "wes" 或 (s,t) -> "st"（均为 8 次，选第一对）：
  合并 (we,s) -> "wes"：
  l o we r        (x5)
  l o wes t       (x2)
  n e wes t       (x6)

步骤 4 -- 合并 (wes,t) -> "west"：
  l o we r        (x5)
  l o west        (x2)
  n e west        (x6)

……继续，直到达到目标词表大小。
```

合并表(Merge table) é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é é

```mermaid
graph LR
    subgraph Training["BPE 训练循环"]
        direction TB
        T1["开始：字符词表"] --> T2["统计所有相邻对"]
        T2 --> T3["合并最频繁的一对"]
        T3 --> T4["将合并后的词元加入词表"]
        T4 --> T5{"达到目标\n词表大小了吗？"}
        T5 -->|否| T2
        T5 -->|是| T6["完成：保存合并表"]
    end
```

### 字节级 BPE(BPE de nivel de byte):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255)。 por lo tanto, la palabra básica tiene 256 项, puede procesar cualquier lenguaje o código, y no se producirá un palabra desconocido。

GPT-2 introdujo este método. La base de palabras de BPE cubre todos los posibles caracteres, BPE 合并并在此基础进行.

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### El proyecto de ley de la UE

WordPiece se parece a BPE, pero la forma de seleccionar un proyecto es diferente. No utiliza frecuencias originales, sino que aumenta la probabilidad de que el proyecto se forme.

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

BPE ̇ pregunta:  ¿Cuál es el par más frecuente?  WordPiece ̇ pregunta:  ¿Cuál es la frecuencia de aparición conjunta que supera la expectativa en las circunstancias casuales?  Esta pequeña diferencia generará diferentes palabras.

WordPiece también usa "##" 前标记接续子词:

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" pre significa este fragmento en el primer término de un término posterior.

### La frasePiece (Llama, T5)

SentencePiece se introducirá como un elemento original de Unicode que contiene caracteres en blanco. No tiene pre-parácho (pre-tokenization) y no utiliza ninguna regla de límite de palabras en un idioma específico.

SentenciaPiece 支持两种算法:
- **BPE 模式**: con el estándar BPE de la misma lógica, directamente aplicado a la serie de caracteres originales
- **Unigram 模式**Desde el principio, la eliminación de palabras tiene un efecto mínimo en el conjunto.

Llama 2 utiliza SentencePiece BPE,词表有32,000个词元──T5 使用 SentencePiece Unigram, similarmente hay32,000个词元──注意:Llama 3 改用基于TikToken的字节级 BPE 分词器,词表有128,256个词元──

### 词表大小的权衡(Volume del vocabulario (compromisos)

Esta es una decisión de ingeniería real, cuyo impacto puede medirse.

```mermaid
graph LR
    subgraph Small["小词表（32K）\n例如 BERT、T5"]
        S1["相同文本需要更多词元"]
        S2["序列更长"]
        S3["嵌入矩阵更小"]
        S4["更好地处理罕见词"]
    end
    subgraph Large["大词表（128K+）\n例如 Llama 3、GPT-4o"]
        L1["相同文本需要更少词元"]
        L2["序列更短"]
        L3["嵌入矩阵更大"]
        L4["推理更快"]
    end
```

Mira números concretos: 128K 词表配合 4,096 维嵌入, sólo enmarcado en una matriz de 128,000 x 4,096 = 5,24 mil millones de parámetros. 32K 词表则为1.31 mil millones de parámetros.

Pero el mayor volumen de palabras para la compresión del texto es también más completo. En el mismo idioma, el uso de 32K 词表 requiere 100 词元, el uso de 128K 词表 sólo requiere 70 词元. Esto significa que el número de veces se reduce en el 30% en el tiempo de generación y transmisión.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约100K,Llama 3 为128K,GPT-4o 为200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (la tasa multilingüe)

El uso principal de los grupos de palabras en inglés no es amigable con otros idiomas. En el proceso de tratamiento de los idiomas de Corea, el promedio de cada palabra requiere de 2-3 palabras; el chino puede ser peor. Esto significa que la mitad de los usuarios de Corea del Sur solo pagan el mismo precio, pero obtienen una menor densidad de información.

Esta es la razón por la cual Llama 3 ampliará la lista de palabras de 32K a 128K. Para los textos no ingleses se distribuyen más palabras, lo que significa que cada idioma puede obtener una tasa de compresión más equitativa.

```figure
tokenizer-tradeoff
```

## 动手实现(Construirlo)

### 步骤 1:字符级分词器(Pase 1: Tokenizer de nivel de caracteres)

Desde la base de hacerse.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"Hola" se transforma en [104, 101, 108, 108, 111]. Cada letra es un palabra independiente.

### 步骤 2: desde el punto de implementación BPE 分词器(Pase 2: Tokenizer BPE desde cero)

开始真正实现──我们像GPT-2 一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

```python
from collections import Counter

class BPETokenizer:
    def __init__(self):
        self.merges = {}
        self.vocab = {}

    def _get_pairs(self, tokens):
        pairs = Counter()
        for i in range(len(tokens) - 1):
            pairs[(tokens[i], tokens[i + 1])] += 1
        return pairs

    def _merge_pair(self, tokens, pair, new_token):
        merged = []
        i = 0
        while i < len(tokens):
            if i < len(tokens) - 1 and tokens[i] == pair[0] and tokens[i + 1] == pair[1]:
                merged.append(new_token)
                i += 2
            else:
                merged.append(tokens[i])
                i += 1
        return merged

    def train(self, text, num_merges):
        tokens = list(text.encode("utf-8"))
        self.vocab = {i: bytes([i]) for i in range(256)}

        for i in range(num_merges):
            pairs = self._get_pairs(tokens)
            if not pairs:
                break
            best_pair = max(pairs, key=pairs.get)
            new_token = 256 + i
            tokens = self._merge_pair(tokens, best_pair, new_token)
            self.merges[best_pair] = new_token
            self.vocab[new_token] = self.vocab[best_pair[0]] + self.vocab[best_pair[1]]

        return self

    def encode(self, text):
        tokens = list(text.encode("utf-8"))
        for pair, new_token in self.merges.items():
            tokens = self._merge_pair(tokens, pair, new_token)
        return tokens

    def decode(self, tokens):
        byte_sequence = b"".join(self.vocab[t] for t in tokens)
        return byte_sequence.decode("utf-8", errors="replace")
```

El ciclo de entrenamiento es el núcleo del BPE: estadística de la proximidad, de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia de la frecuencia.`num_merges`轮后,词表 de 256 个基础字节增长为 256 + num_merges 项──

编码必须严格按照学习顺序执行合并――这很重要: si la primera vez que se combina genera "th", la quinta vez que se genera "the",编码时就必须先执行 la primera vez que se combina, para poder ejecutar la quinta vez que se utiliza "th" + "e" 得到 "the"――

解码则相反: 在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### Paso 3: codificación y decodificación de viaje)

```python
corpus = (
    "The cat sat on the mat. The cat ate the rat. "
    "The dog sat on the log. The dog ate the frog. "
    "Natural language processing is the study of how computers "
    "understand and generate human language. "
    "Tokenization is the first step in any NLP pipeline."
)

tokenizer = BPETokenizer()
tokenizer.train(corpus, num_merges=40)

test_sentences = [
    "The cat sat on the mat.",
    "Natural language processing",
    "tokenization pipeline",
    "unhappiness",
]

for sentence in test_sentences:
    encoded = tokenizer.encode(sentence)
    decoded = tokenizer.decode(encoded)
    raw_bytes = len(sentence.encode("utf-8"))
    ratio = len(encoded) / raw_bytes
    print(f"'{sentence}'")
    print(f"  Tokens: {len(encoded)} (from {raw_bytes} bytes) -- ratio: {ratio:.2f}")
    print(f"  Roundtrip: {'PASS' if decoded == sentence else 'FAIL'}")
```

压缩比 (compression ratio) refleja el efecto de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los

### Paso 4: Compare con el tipo de ticktoken

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

texts = [
    "The cat sat on the mat.",
    "unhappiness",
    "Hello, world!",
    "def fibonacci(n): return n if n < 2 else fibonacci(n-1) + fibonacci(n-2)",
    "Geschwindigkeitsbegrenzung",
]

for text in texts:
    our_tokens = tokenizer.encode(text)
    tiktoken_tokens = enc.encode(text)
    tiktoken_pieces = [enc.decode([t]) for t in tiktoken_tokens]
    print(f"'{text}'")
    print(f"  Our BPE:   {len(our_tokens)} tokens")
    print(f"  tiktoken:  {len(tiktoken_tokens)} tokens -> {tiktoken_pieces}")
```

tiktoken utiliza el mismo algoritmo, pero el texto de entrenamiento tiene 100 GB, y ejecuta 100.000 veces combinando. El mismo algoritmo, la diferencia es que el entrenamiento de datos y el combinando de veces.

### 步骤 5:词表分析(Pase 5: Análisis del vocabulario)

```python
def analyze_vocabulary(tokenizer, test_texts):
    total_tokens = 0
    total_chars = 0
    token_usage = Counter()

    for text in test_texts:
        encoded = tokenizer.encode(text)
        total_tokens += len(encoded)
        total_chars += len(text)
        for t in encoded:
            token_usage[t] += 1

    print(f"Vocabulary size: {len(tokenizer.vocab)}")
    print(f"Total tokens across all texts: {total_tokens}")
    print(f"Total characters: {total_chars}")
    print(f"Avg tokens per character: {total_tokens / total_chars:.2f}")

    print(f"\nMost used tokens:")
    for token_id, count in token_usage.most_common(10):
        token_bytes = tokenizer.vocab[token_id]
        display = token_bytes.decode("utf-8", errors="replace")
        print(f"  Token {token_id:4d}: '{display}' (used {count} times)")

    unused = [t for t in tokenizer.vocab if t not in token_usage]
    print(f"\nUnused tokens: {len(unused)} out of {len(tokenizer.vocab)}")
```

Esto revela la distribución de los términos en la lista de palabras (Zipf) ⋅ Un número reducido de palabras ocupa la mayoría de la cantidad de uso, por ejemplo, el espacio, el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o el, o, o el, o, o el, o el, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o, o

## 实际应用(Use It)

Desde la implementación de BPE  ya puede trabajar. Ahora veamos cómo es el instrumento de producción.

### Tiktoken (OpenAI)

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

Tiktoken utiliza Rust 编写,并提供 Python 绑定, por segundo se puede codificar millones de palabras.

### Embracing Face tokenizers

```python
from tokenizers import Tokenizer
from tokenizers.models import BPE
from tokenizers.trainers import BpeTrainer
from tokenizers.pre_tokenizers import ByteLevel

tokenizer = Tokenizer(BPE())
tokenizer.pre_tokenizer = ByteLevel()

trainer = BpeTrainer(vocab_size=1000, special_tokens=["<pad>", "<eos>", "<unk>"])
tokenizer.train(["corpus.txt"], trainer)

output = tokenizer.encode("The cat sat on the mat.")
print(f"Tokens: {output.tokens}")
print(f"IDs: {output.ids}")
```

Embracing Face Tokenizers 库底层 también utiliza Rust, puede completar en pocos segundos el entrenamiento BPE de GB 级语料── entrenar su propio modelo, puede usarlo──

### 加载 Llama 的分词器(Cargar el Tokenizer de Llama)

```python
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

text = "Tokenizers are the unsung heroes of LLMs"
tokens = tokenizer.encode(text)
print(f"Token IDs: {tokens}")
print(f"Tokens: {tokenizer.convert_ids_to_tokens(tokens)}")
print(f"Vocab size: {tokenizer.vocab_size}")

multilingual = ["Hello world", "Hola mundo", "Bonjour le monde"]
for text in multilingual:
    ids = tokenizer.encode(text)
    print(f"'{text}' -> {len(ids)} tokens")
```

La composición de 128K de palabras de Llama 3 en textos no en inglés es claramente superior a la de 50K de GPT-2.

## 交付成果(Envío)

本课产 出  `outputs/prompt-tokenizer-analyzer.md`Una muestra de texto, que te dirá cuál es el instrumento de la prueba más adecuado para procesarlo.

## 练习(Ejercicios)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成 "th",再由 "th" + "e" 变成 "the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(Token especiales)`<pad>`¿Qué es esto?`<eos>`¿Qué es esto?`<unk>`, distribuir ID 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(probabilidad ratio)取代频次──在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表: ¿qué tipo de palabras surgen?

4. 构建多语言分词效率基准测试 (BENCHMARK) ⋅为英语、西班牙语、中文、韩语和阿拉伯语各取 10 个句子,使用tiktoken(cl100k_base) 分词,测量每个字符的平均词元数,量化各语言的多语言税──

5. Usar un mayor entrenamiento de lenguaje BPE, por ejemplo descargar un artículo de Wikipedia 文章──调整并次数, hacer que la comparación de compresión con los resultados de un tiktoken en el mismo texto no sea superior al 10%── esto le ayudará a comprender la relación entre el tamaño de la lenguaje、并次数 y la calidad de compresión──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 词元（Token） | “一个单词” | 模型词表中的单位，可以是字符、子词、单词或多词片段 |
| 字节对编码（Byte Pair Encoding，BPE） | “某种压缩技术” | 迭代合并出现最频繁的相邻词元对，直到达到目标词表大小 |
| WordPiece | “BERT 的分词器” | 类似 BPE，但合并时最大化似然比 count(AB)/(count(A)*count(B))，而不是原始频次 |
| SentencePiece | “一个分词器库” | 独立于语言的分词器，直接处理原始 Unicode，不做预分词，支持 BPE 和 Unigram 算法 |
| 词表大小（Vocabulary size） | “它认识多少词” | 不同词元的总数：GPT-2 有 50,257 个，BERT 有 30,522 个，Llama 3 有 128,256 个 |
| 词元繁殖率（Fertility） | “这不是分词术语吧” | 每个词的平均词元数，用于衡量跨语言分词效率；1.0 为理想值，3.0 表示模型需要付出三倍工作量 |
| 字节级 BPE（Byte-level BPE） | “GPT 的分词器” | 在原始字节（0-255）而非 Unicode 字符上运行的 BPE，保证任何输入都不会出现未知词元 |
| 合并表（Merge table） | “分词器文件” | 训练学到的词元对合并操作的有序列表，它本身就是分词器，且顺序很重要 |
| 预分词（Pre-tokenization） | “按空格拆分” | 子词分词前应用的规则，包括空白拆分、数字分离、标点处理 |
| 压缩比（Compression ratio） | “分词器有多高效” | 生成词元数除以输入字节数；越低表示压缩越好、推理越快 |

## 延伸阅读(Lea más)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- Introducir BPE  Naturaleza de lenguaje (NLP) en el trabajo, transformar el algoritmo de compresión de 1994 en la base de la palabra moderna
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现, para GPT-3.5/4/4o Uso
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具具具 腐性能的生产级分词器训练工具
