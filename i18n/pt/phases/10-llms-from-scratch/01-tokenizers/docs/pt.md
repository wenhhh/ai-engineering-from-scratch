# 分词器(Tokenizers):BPE、WordPiece、SentencePiece

> O grande modelo de linguagem (Large Language Model, LLM) não é o inglês, mas sim o número inteiro.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde implementar零字节对编码 (BPE) WordPiece 和一元语言模型 (BPE) Unigram (Unigram) 分词算法, comparar suas estratégias de combinação
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)参数
- Análise de diferentes idiomas e código de palavras, encontrar situações específicas de fracasso de um
- Utilize tiktoken 和 sentencepiece 库对文本分词,并检查生成的词元(Token) ID

## 问题(O problema)

O modelo de grande linguagem não lê Inglês, nem lê qualquer linguagem.

Colocar "Olá, mundo!"  transformar em [15496, 11, 995, 0] é um "parágrafo". Cada palavra, cada espaço, cada ponto deve ser transformado em um número inteiro, para que o modelo possa processá-lo. Essa transformação não é secundária: ele vai fazer algumas suposições se consolidarem no modelo, e as coisas não poderão ser revogadas.

设计不当,模型就会浪费容量,使用多个词元编码常见词──" infelizmente" vai se transformar em quatro palavras, em vez de uma── para o texto com muitos vozes, sua janela de 128K 上下文文 (contexto janela) equivale a uma redução de 75%──design得当, a mesma janela já pode acomodar duas vezes o significado── Este modelo é bom em processar código e Este modelo é bom em processar Python sobre a diferença entre os vozes, muitas vezes dependendo do modo de treinamento de divisores de palavras──

Você emite uma interface de programação de aplicativos para GPT-4 ou Claude (API) para todos os processos de gerenciamento de dados.

## 概念(O conceito)

### 三种失败的方法与一种胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个胜出的方法 三种失败的方法和一个赢的方法三种失败的方法和一个赢的方法三种失败的方法和一个赢的方法三种失败的方法和一个赢的方法

Para converter o texto em números, há três métodos intuitivos.

**词级分词（Word-level tokenization）**O gato se sentou e se transformou em um "toque", mas a "tokenização" é muito simples.`[UNK]`词元, equivalente a modelo diz我完全不知道这是什么──只英语就有超过一百万种词形──再加代码、URL、科学记数法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"olá" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字符级词元的句子,会变成50个字符级词元──模型必须学习"t",、"h",、"e" 合起来就是"the",把注意力(Attention)

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词词分解成有意义的片段:"unhappy" 变成 ["un", "happy", "ness"]──词表大小可控,为30K到128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼成──

现代大语言模型都使用子词分词, GPT-2、GPT-4、BERT、Llama 3、Claude 无一例外──区别在采用哪种算法──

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

### 字节对编码(BPE: Encodificação em pares de byte)

BPE originalmente é um algoritmo de compressão gananciosa, mais tarde foi usado para分词――其思路简单到一张索引卡就能写下――.

A partir de um único caracter, cada par de palavras em seu corpo, aparece com mais frequência.

```figure
tokenizer-bpe
```

Abaixo mostramos como o BPE se compõe de pequenos componentes:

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

合并表(Merge table) é um sistema de palavras. Quando o texto é editado, o material de treinamento determina quais são as regras de combinação, e essa seleção afeta permanentemente o conteúdo do modelo.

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

### 字节级 BPE(BPE de nível de byte):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255)。 Portanto, o código base de palavras tem 256 项, pode ser processado em qualquer idioma ou código, e não produzir palavras desconhecidas。

GPT-2 introduziu esse método. O sistema de código aberto (GPT-2) introduziu o código aberto (GPT-2) e implementou o código aberto (GPT-2).

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### O que é o "Piece" (BERT)

O WordPiece parece ser similar ao BPE, mas escolhe de forma diferente. Não usa o original freqüentemente, mas a maior probabilidade de treinamento:

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

A BPE pergunta:  qual dos pares aparece mais?  WordPiece pergunta:  qual dos pares aparece com mais frequência do que o esperado? Esta pequena diferença gerará diferentes palavras.

WordPiece também usa "##" 前标记接续子词:

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" adiciona este fragmento de texto em um dos seguintes termos: "Bert" usando o WordPiece, o wordpiece contém 30 522 palavras.

### SentençaPiece (Llama, T5)

SentencePiece será inserido como um elemento original de Unicode que contém caracteres em branco. Não tem pre-ocionamento (pre-tokenization) e não usa regras de limites de palavras de uma determinada língua.

SentencePiece 支持两种算法:
- **BPE 模式**: é o mesmo que o padrão BPE, diretamente aplicado para sequência de caracteres originais
- **Unigram 模式**A partir do bigword表, 代除对整体似然影响最小的词元──与 BPE相反,它做剪枝而非合并── é uma forma de eliminar um termo que é muito mais comum em termos de forma geral.

Llama 2 utiliza SentencePiece BPE,词表有32,000个词元──T5 使用 SentencePiece Unigram,同样有32,000个词元──注意:Llama 3 改用基于TikToken的字节级 BPE 分词器,词表有128,256个词元──

### 词表大小的权衡(Vocábular Size Tradeoffs)

Esta é uma decisão de engenharia real, cujo impacto pode ser quantificado.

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

Olha números específicos: 128K 词表配合 4,096 维嵌入, apenas embutidos em matrizes já tem 128.000 x 4,096 = 5,24 bilhões de parâmetros. 32K 词表则是1.31 bilhões de parâmetros.

Mas um maior volume de palavras para a compressão do texto também é mais completo. O mesmo idioma, usando 32K palavras para o texto requer 100 palavras, usando 128K palavras para o texto pode ser necessário apenas 70 palavras. Isso significa que o número de vezes de passagem de texto em frente é reduzido em 30%.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约100K,Llama 3 为128K,GPT-4o 为200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (Taxa Multilíngue)

O GPT-2 é um sistema de linguagem que é usado principalmente para treinar inglês. O GPT-2 é um sistema de linguagem que é usado principalmente para treinar inglês.

É por isso que a Llama 3 aumentou o número de palavras de 32K para 128K.

```figure
tokenizer-tradeoff
```

## 动手实现(Construir)

### 步骤 1:字符级分词器(Passo 1: Tokenizer Nível de Caracteres)

Desde base fazê-lo.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"Hello" 变成 [104, 101, 108, 108, 111]── cada caracteres são palavras independentes────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

### 步骤 2: desde zero implementar BPE 分词器(Passo 2: Tokenizer BPE a partir do zero)

開始真正的实现──我们像GPT-2 一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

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

O ciclo de treinamento é o núcleo do BPE: Estatística de proximidade, de frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de maior frequência, de menor número de palavras, de maior frequência.`num_merges`轮后,词表 do 256 个基础字节增长为 256 + num_merges 项。

编码必须严格按照学习顺序执行合并――这很重要:如果第1次合并生成"the",第5次生成"the",编码时就必须先执行第1次合并,才能在第5次使用"th" + "e" 得到"the"――

解码则相反: 在词表中查找每个词元 ID,拼接字节,再按 UTF-8 解码──

### 步骤 3:编码与解码往返验证(Passo 3: Encode e Decode Roundtrip)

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

压缩比 (compressão ratio) reflete o efeito do linguagem. O seu valor é de 0,50, o que significa que o número de palavras é comprimido para metade do número de caracteres originais, cada vez menor.

### 步骤 4: Comparar com o tiktoken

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

Tiktoken usa o mesmo algoritmo, mas o texto de treinamento tem 100 GB, e executou 100.000 vezes mais de combinação. O algoritmo é o mesmo, a diferença é o treinamento de dados e o número de combinações.

### 步骤 5:词表分析(Passo 5: Análise do Vocabulário)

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

Esta descrição revela a distribuição de palavras em geral (Zipf) ⋅ Minúsculas de palavras ocupam a maioria dos usamentos, por exemplo, o espaço, o "e"; a maioria das palavras usa muito pouco ⋅

## 实际应用(Use It)

Desde o zero, o BPE já pode funcionar. Agora, veja como é que é o instrumento de produção.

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

Tiktoken usa Rust 编写,并提供 Python 绑定, por segundo pode codificar milhões de palavras.

### Embarcando Tokenizers Face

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

Abraçar Tokenizers Facial 库底层 também usa Rust, pode ser concluído em alguns segundos de GB 级语料 BPE 训练―― quando treinar seu próprio modelo, pode usá-lo――

### 加载 Llama 的分词器(Carregando Tokenizer de Llama)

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

Llama 3 128K 词表对非英语文文的压缩明显优于 GPT-2 50K 词表── você pode testar pessoalmente:将将同一句话的多种语言版本分别编码,再统计词元数──

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-tokenizer-analyzer.md`Uma prova de texto, que lhe dirá qual dos modelos é o melhor instrumento para processá-lo.

## 练习(Exercícios)

1. Modificar BPE 分词器,在每个合并步骤打印词表── observar "t" + "h" 如何变成"th",再由 "th" + "e" 变成"the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(Tocos especiais)`<pad>`- Não.`<eos>`- Não.`<unk>`, distribuir ID 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(probabilidade ratio)取代频次──在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表:

4. 构建多语言分词效率基准测试(Benchmark) ――为英语、西班牙语、中文、韩语和阿拉伯语各取 10 个句子, use tiktoken(cl100k_base)分词, measure average word count of each character, quantification of each language多语言税──

5. Usar um maior treinamento de linguagem BPE, por exemplo, baixar um artigo da Wikipedia 文章──调整并次数, faz com que a comparação de compressão com o tiktoken em um mesmo texto não seja superior a 10%── isso ajudará você a entender a relação entre o volume de linguagem、合并次数和压缩质量──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- 将 BPE 引入自然语言处理 (NLP) 的论文,将 1994 压缩算法变成现代分词的基础
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现,供 GPT-3.5/4/4o 使用
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具備 腐性能的生产级分词器训练工具
