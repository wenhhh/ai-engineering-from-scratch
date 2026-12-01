# Les éditeurs de la série ont été invités à participer à la séance de lecture.

> Le modèle de langue large (LLM) ne se lit pas en anglais, mais en entier.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 05（自然语言处理基础，NLP Foundations）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la réalisation de零字节 à la codification de paires de bits, BPE) 、WordPiece 和一元语言模型(Unigram) 分词算法, comparer leurs propres stratégies de fusion
- 解释词表大小如何影响模型效率:过小会产生长序列,过大会浪费嵌入(Embedding)
- Analyse des différences de mots et des mots dans le code, pour trouver des cas spécifiques de défaillance du mot
- Utiliser un jeton et une phrase 库对文本分词,并检查生成的词元(Token) ID

## 问题(Le problème)

Il est écrit en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français ou en français, en français, en français, en français ou en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français ou en français, en français, en français, en français, en français ou en français, en français, en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français ou en français, en français, en français ou en français, en français, en français, en français ou en français, en français, en français, en français, en français ou en français, en français ou en français, en français, en français, en français, en français, en français, en français ou en français, en français ou en français, en français, en français, en français, en français, en français, en français, en français, en français ou en français, en français, en français, en français ou en français, en français, en français, en français, en français, en français ou

Pour transformer "Hello, world!" en un mot, chaque mot, chaque espace, chaque point doit d'abord être transformé en un nombre entier, le modèle peut le traiter. Ce changement n'est pas intermédiaire: il va faire des hypothèses qui s'inséreront dans le modèle, et les choses ne pourront pas être annulées.

设计不当,模型就会浪费容量,使用多个词元编码常见词──"malheureusement" se transformeront en quatre mots, et non en un seul── Pour le texte intensif de plusieurs phrases, votre 128K 上下文窗口 (Context Window) équivaut à une réduction de 75%──

Vous avez besoin de l'interface de programmation d'application (API) pour chaque application GPT-4 ou Claude.

## 概念(Le concept)

### 三种失败的方法与一种胜出的方法三种失败的方法 (et une qui a gagné))

Pour transformer le texte en numérique, il existe trois méthodes intuitives, dont deux ne peuvent pas être efficacement étendues à une application à grande échelle.

**词级分词（Word-level tokenization）**Le chat s'est assis et a été transformé en un simple mot, mais la "tokenization" est une "GPT-4o" ou une "Geschwindigkeitsbegrenzung" est un mot qui a besoin d'un énorme nombre de mots pour couvrir chaque mot de la langue.`[UNK]`词元, équivalent à modèle 我完全不知道这是什么──仅英语就有超过一百万种词形──再加代码、URL、科学记号法和其他100种语言,就需要无限大的词表──

**字符级分词（Character-level tokenization）**走向另一个极端──"hello" 变成 ["h", "e", "l", "l", "o"]──词表很小,只有几百字符,也不会出现未知词元──但序列会变得很长:原本只需要10个字符级词元的句子,会变成50个字符级词元──模型必须学习"t",、"h"、"e" 合起来就是"the",把注意力(Attention)

**子词分词（Subword tokenization）**找到了折中点──常见词保持完整:"the" 是一个词元──罕见词分解成有意义的片段:"unhappy" 变成 ["un", "happy", "ness"]──词表大小可控,为30K到128K个词元;序列也保持较短──未知词元基本消失,因为任何词都可以由子词片段拼拼──

Les modèles modernes utilisent des mots différents, GPT-2、 GPT-4、 BERT、 Llama 3、 Claude 无一例外──区别在采用哪种算法──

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

### 字节对编码(BPE: Codage par paires de octets)

BPE était un algorithme de compression avide, utilisé plus tard pour la compression de la pensée.

De simples caractères, statistique entraînement de la langue de chaque couple de mots appartenant à un corps, apparaît le plus souvent un ensemble de mots en nouveaux mots.

```figure
tokenizer-bpe
```

Les éléments suivants montrent comment les BPE sont "inférieurs""",inférieurs" et "nouveaux"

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

La table de fusion est un composant de mots. La sélection de mots décide de la manière dont le modèle est utilisé.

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

### 字节级 BPE(BPE de niveau byte):GPT-2、GPT-3、GPT-4

标准 BPE 处理 Unicode 字符;字节级 BPE 处理原始字节(0-255)。 donc le vocabulaire de base a 256 états, peut traiter n'importe quelle langue ou code, et ne produit pas de mots inconnus。

GPT-2 introduit cette méthode. Les mots de base de chaque modèle sont les suivants:

- GPT-2:50,257 个词元
- GPT-3.5/GPT-4: ~100,256 个词元(cl100k_base 编码)
- GPT-4o:200,019 个词元(o200k_base 编码)

### Le code de référence

WordPiece ressemble à BPE, mais choisit différemment le format de l'option.

```
BPE 合并准则：      count(A, B)
WordPiece 合并准则： count(AB) / (count(A) * count(B))
```

La question de la BPE est: quel est le groupe le plus fréquent ? La question de la WordPiece est: quel est le groupe le plus fréquent qui dépasse les attentes ? Cette petite différence génère des différences de vocabulaire.

WordPiece utilise également "##"

```
"unhappiness" -> ["un", "##happi", "##ness"]
"embedding"   -> ["em", "##bed", "##ding"]
```

"##" pré signifie ce passage de texte qui se trouve dans le texte précédent.

### La phrase "Piece" (Llama, T5)

SentencePiece sera inséré comme étant contenant les caractères Unicode originaux en blanc. Il n'a pas de pré-paramètres (pré-tokenization) et n'utilise pas de règles de limite de mots de certaines langues. Il est donc vraiment indépendant de la langue, adapté au chinois, japonais, taïwan, etc.

La phrase "Piece" est une expression de l'expression "Piece"
- **BPE 模式**: est la même que la norme BPE, directement appliquée à la séquence de caractères originaux
- **Unigram 模式**Le BPE, au contraire, fait de la branche plutôt que de la coupe.

Llama 2 utilise la phrasePiece BPE,词表有32,000 个词元──T5 使用 SentencePiece Unigram,同样有32,000 个词元──注意:Llama 3 改用基于TikToken的字节级 BPE 分词器,词表有128,256 个词元──

### 词表大小的权衡(La taille du vocabulaire)

C'est une décision technique réelle dont l'impact peut être mesuré.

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

Regardez le chiffre spécifique: 128K 词表配合 4,096 维嵌入, uniquement dans la matrice de嵌入就有128,000 x 4,096 = 5,24 milliards de paramètres。32K 词表则是1.31 milliards de paramètres。

Mais un plus grand nombre de mots est également plus complet. Pour les mêmes termes, l'utilisation de 32K 词表 nécessite 100 词元, l'utilisation de 128K 词表可能只需要70 个. Cela signifie que le nombre de fois de production avant de passer à l'avance est réduit de 30%.

趋势很明确:词表正在变大──GPT-2 使用 50,257 个词元,GPT-4 约100K,Llama 3 为128K,GPT-4o 为200K──

| 模型 | 词表大小 | 分词器类型 | 每个英文单词的平均词元数 |
|-------|-----------|----------------|---------------------------|
| BERT | 30,522 | WordPiece | ~1.4 |
| GPT-2 | 50,257 | 字节级 BPE | ~1.3 |
| Llama 2 | 32,000 | SentencePiece BPE | ~1.4 |
| GPT-4 | ~100,256 | 字节级 BPE | ~1.2 |
| Llama 3 | 128,256 | 字节级 BPE（tiktoken） | ~1.1 |
| GPT-4o | 200,019 | 字节级 BPE | ~1.0 |

### 多语言税 (la taxe sur les nombreuses langues)

Le traitement de la langue dans le monde entier est très difficile. En moyenne, chaque mot nécessite 2 à 3 mots; en chinois, il peut être pire. Cela signifie que la moitié des utilisateurs de la langue dans le monde entier ne paient pas le même prix, mais obtiennent une densité d'information inférieure.

C'est la raison pour laquelle Llama 3 va augmenter le nombre de mots de 32K à 128K. Pour les lettres non anglophones, la répartition de plus de mots signifie que chaque langue peut obtenir un taux de contraction plus équitable.

```figure
tokenizer-tradeoff
```

## 动手实现(Cachez-le)

### 步骤 1:字符级分词器(Étapes 1: Tokenizer au niveau des caractères)

De base à base à base à base à base à base à base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base à base de base de base à base de base de base à base de base de base à base de base de base à base de base de base à base de base de base.

```python
class CharTokenizer:
    def encode(self, text):
        return [ord(c) for c in text]

    def decode(self, tokens):
        return "".join(chr(t) for t in tokens)
```

"Hello" est transformé en [104, 101, 108, 108, 111].

### 步骤 2: de la réalisation BPE 分词器(Étapes 2: Tokenizer BPE de zéro)

开始真正实现──我们像GPT-2一样在原始字节上训练,统计相邻对,合并出现最多的对,并按顺序记录每次合并──合并表就是分词器──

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

Le cycle d'entraînement est au cœur du BPE: statistique de l'équivalent, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus haut nombre de participants, du plus bas nombre de participants.`num_merges`轮后,词表 de 256 个基础字节增长为 256 + num_merges 项。

Le code doit être strictement appliqué selon le processus d'apprentissage et de réalisation. C'est important: si la première fois que le code est réalisé, la cinquième fois que le code est réalisé, il faut d'abord le faire pour obtenir le "th" + "e".

解码则相反: dans le langage de chaque mot, recherchez l'identifiant de chaque mot, et reprenez UTF-8 解码──

### 步骤 3:编码与解码往返验证(Étapes 3: Encode et décode Voyage en rond)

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

Le ratio de compression (compression ratio) reflète l'effet du langage. Le ratio est de 0,50, ce qui signifie que le nombre de mots est comprimé à la moitié du nombre de caractères originaux, plus faible que bon.

### 步骤 4: Comparer avec tiktoken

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

tiktoken utilise le même algorithme, mais le texte de formation a 100 Go, et a exécuté 100 000 fois la même combinaison.

### 步骤 5: Analyse de la parole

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

Ceci révélera la distribution de la plupart des mots dans la liste des mots. La distribution de la plupart des mots est très rare.

## 实际应用(Utilisez-le)

Depuis la réalisation de zéro BPE  déjà en mesure de travailler.

### Tickets (OpenAI)

```python
import tiktoken

enc = tiktoken.get_encoding("cl100k_base")

text = "Tokenizers convert text to integers"
tokens = enc.encode(text)
print(f"Tokens: {tokens}")
print(f"Pieces: {[enc.decode([t]) for t in tokens]}")
print(f"Roundtrip: {enc.decode(tokens)}")
```

Tiktoken utilisant Rust 编写,并提供Python 绑定, par seconde peut être codifié plusieurs millions de mots.

### Les symboles de visage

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

Embracer face Tokenizers 库底层 également utiliser Rust, vous pouvez terminer en quelques secondes de BPE entraînement de GB 级语料.

### 加载 Llama 的分词器(Carré le Tokenizer de Llama)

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

La compression de 128K de l'expression Llama 3 est nettement supérieure à celle de 50K de GPT-2.

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-tokenizer-analyzer.md`Une simple méthode de calcul est utilisée pour analyser l'efficacité des mots de chaque texte et de chaque ensemble de modèles.

## 练习(Les exercices)

1. 修改 BPE 分词器,在每个合并步骤打印词表──观察 "t" + "h" 如何变成 "th",再由 "th" + "e" 变成 "the"──追踪常见英文单词如何逐片组装起来──

2. 给 BPE 分词器加入特殊词元(Token spéciaux)`<pad>`- Je suis là.`<eos>`- Je suis là.`<unk>`, distribuer ID 0、1、2,并相应移动其他词元的 ID──实现预分词步骤,在运行 BPE 前按空白字符拆分──

3. 实现 WordPiece 合并准则,以似然比(probabilité ratio)取代频次──在同一语料上,以相同合并次数训练 BPE 和 WordPiece──比较所得词表:

4. Pour le langage anglais, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le langage chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, le chinois, et le chinois, et le chinois, et le chinois, et le chinois, et le chinois, et le

5. Utilisez un plus grand langage pour apprendre à utiliser des BPE, par exemple, pour télécharger un article de Wikipedia.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Sennrich 等，2016：《利用子词单元进行罕见词的神经机器翻译》](https://arxiv.org/abs/1508.07909)-- Pour introduire le BPE dans le traitement des langues naturelles (NLP), le complément de 1994 est devenu la base de la modernisation des mots
- [Kudo 与 Richardson，2018：《SentencePiece：简单且独立于语言的子词分词器》](https://arxiv.org/abs/1808.06226)-- 让多语言模型走向实用语言无关分词方法
- [OpenAI tiktoken 仓库](https://github.com/openai/tiktoken)-- Rust 编写、提供 Python 绑定的生产级 BPE 实现, pour GPT-3.5/4/4o Utilisation
- [Hugging Face Tokenizers 文档](https://huggingface.co/docs/tokenizers)-- 具備 腐性能的生产级分词器训练工具
