# 文本处理:分词、词干提取与词形还原(Prosseguição de texto  Tokenization, Stemming, Lemmatization)

> 语言是连续的,模型处理是离散数据――预处理(Preprocessing) está conectado a ambos――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(O problema)

O modelo não consegue entender diretamente os gatos estavam correndo.

Cada sistema de tratamento de linguagem natural (NLP) deve responder primeiro a três questões: um termo a partir de onde começar? qual é a sua raiz? como é que, quando combinado, o sistema de tratamento de linguagem natural (NLP) pode ser considerado como uma mesma coisa, e quando não combinado, manter a diferença?

分词(Tokenization) 出错,模型就会从垃圾数据中学习──如果分词器(Tokenizer) 把 `don't`Como um termo, é o que se diz.`do n't`Como dois, a formação se divide.`organization`和 `organ`归并到同一词干,主题建模(Thematic modeling) 就会失效──如果词形还原器(Lemmatizer) 需要词性上下文而你未传入,动词就会被当作名词处理──

Este curso, que vai desde zero para a realização destas três etapas de pré-processamento, mostra como o NLTK e o espaço podem realizar o mesmo trabalho, fazendo com que você compreenda o que é que é feito.

## 概念(O conceito)

Três tipos de operações têm responsabilidades, e também há métodos ineficazes.

**分词（Tokenization）**O termo "nlp" é usado para designar um subverso, que é um subverso, que é usado para designar um subverso, que é usado para designar um subverso.

**词干提取（Stemming）**按规则截去后──速度快、处理激进,但不理解语义──例如 `running -> run`- Não.`organization -> organ`O segundo exemplo é a sua forma de falhar.

**词形还原（Lemmatization）**Utilize语法知识将词还原为词典形式──速度较慢,但准确,需要查找表或形态分析器 (形态分析器) `ran -> run`需要知道ran是run的过去式;`better -> good`需要知道比较级形式──

經驗法则: quando a velocidade é importante e pode tolerar ruído, use words干提取, por exemplo, pesquisa índice 粗粒度分类; quando é importante, use words形還原, por exemplo, pergunta 语义搜索, bem como o conteúdo que qualquer usuário vai ler。

```figure
edit-distance
```

## 动手实现(Construir)

### 步骤 1:正则表达式词级分词器(Um tokenizer de palavras regex)

O mais simples dos elementos de uso em termos de letras não-alfabetas, é que o símbolo é reservado para palavras independentes.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

Três modos por classificação prioritária: interno`don't`- Não.`it's`); puro número; qualquer único não-cabeça-cabeça、 não-literação, como palavra independente (标点) ⋅

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

Observe estas falhas:`3pm`- Vou desmontar .`['3', 'pm']`, porque nós separadamente combinamos letras e números continuos. Isso já é suficiente para a maioria das tarefas, mas URLs, e-mails e etiquetas de tópicos serão destruídos.

### 步骤 2:Porter 词干提取器, apenas realizar 步骤 1a(Um Porter stemmer)

O algoritmo completo de Porter contém cinco fases de regras. Apenas o passo 1a cobre o mais comum do inglês, também suficiente para demonstrar o modo de realizar.

```python
def stem_step_1a(word):
    if word.endswith("sses"):
        return word[:-2]
    if word.endswith("ies"):
        return word[:-2]
    if word.endswith("ss"):
        return word
    if word.endswith("s") and len(word) > 1:
        return word[:-1]
    return word
```

```python
>>> [stem_step_1a(w) for w in ["caresses", "ponies", "caress", "cats"]]
['caress', 'poni', 'caress', 'cat']
```

Desde cima até baixo.`ies -> i`As regras explicam porquê.`ponies -> poni`- Não .`pony`◊ completos Porter's Step 1b 会修正这一点── regras existem entre competências, regras que aparecem primeiro são prioritárias, regras são mais importantes do que qualquer outra regra.

### 步骤 3: Baseada em um "check-out" (uma leitura baseada em um "lematizer")

完整的词形还原需要形态学(Morfologia) 』 é fácil de aprender.

```python
LEMMA_TABLE = {
    ("running", "VERB"): "run",
    ("ran", "VERB"): "run",
    ("runs", "VERB"): "run",
    ("better", "ADJ"): "good",
    ("best", "ADJ"): "good",
    ("cats", "NOUN"): "cat",
    ("cat", "NOUN"): "cat",
    ("were", "VERB"): "be",
    ("was", "VERB"): "be",
    ("is", "VERB"): "be",
}

def lemmatize(word, pos):
    key = (word.lower(), pos)
    if key in LEMMA_TABLE:
        return LEMMA_TABLE[key]
    if pos == "VERB" and word.endswith("ing"):
        return word[:-3]
    if pos == "NOUN" and word.endswith("s"):
        return word[:-1]
    return word.lower()
```

```python
>>> lemmatize("running", "VERB")
'run'
>>> lemmatize("cats", "NOUN")
'cat'
>>> lemmatize("better", "ADJ")
'good'
>>> lemmatize("watched", "VERB")
'watched'
```

O último exemplo é o seguinte:`watched`Não está em circulação, e regra de regresso só é tratada.`ing`◊ verdadeiro palavraformá-se-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á-á`ed`、不规则动词、形容词比较级, bem como o número de alterações de voz que acompanham`children -> child`)― é a razão pela qual o sistema de produção usa o WordNet、spaCy, um marcador de forma ou um analista de forma completa―

### 步骤 4:串成流水线(Paipe-os juntos)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

Há ainda falta de um marcador de palavras (POS tagger) (Parte de tagger de fala, POS tagger) (Pase 5 · 07 (POS tagging)) vai implementá-lo).`NOUN`,并明确这一限制──

## 实际应用(Use It)

NLTK e espaCy fornecem versões de produção, cada uma com várias linhas de código.

### NLTK

```python
import nltk
nltk.download("punkt_tab")
nltk.download("wordnet")
nltk.download("averaged_perceptron_tagger_eng")

from nltk.tokenize import word_tokenize
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk import pos_tag

text = "The cats were running."
tokens = word_tokenize(text)
stems = [PorterStemmer().stem(t) for t in tokens]
lemmatizer = WordNetLemmatizer()
tagged = pos_tag(tokens)


def nltk_pos_to_wordnet(tag):
    if tag.startswith("V"):
        return "v"
    if tag.startswith("J"):
        return "a"
    if tag.startswith("R"):
        return "r"
    return "n"


lemmas = [lemmatizer.lemmatize(t, nltk_pos_to_wordnet(tag)) for t, tag in tagged]
```

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段──`WordNetLemmatizer`要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合── 要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合── 要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合── 要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合── 要求把词性标签转换接正是大多数教程略过的部分──

### Espaço

```python
import spacy

nlp = spacy.load("en_core_web_sm")
doc = nlp("The cats were running.")

for token in doc:
    print(token.text, token.lemma_, token.pos_)
```

```
The      the     DET
cats     cat     NOUN
were     be      AUX
running  run     VERB
.        .       PUNCT
```

O espaço vai ser todo um fluxo de água`nlp(text)`后面,分词、词性标注和词形还原都会执行── em grande escala de tratamento em vez de NLTK, mais rápido, a precisão de uso imediato de caixa também é melhor, o preço é único substituição de componentes não é tão fácil──

### 何時選擇哪种工具 (quando escolher qual)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

###  Raramente alguém te lembrou de duas formas de falha

A maioria dos cursos de ensino terminou.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy Diferentes versões de分词与词形恢复行为会变化──`['do', "n't"]`de entrada, atingindo 3.x pode ocorrer `["don't"]` O modelo é treinado numa distribuição, mas, ao se apresentar, enfrenta outra distribuição, a taxa de precisão é descrescente e a razão é desconhecida.`requirements.txt`中固定库版本;编写预处理回归测试,固定 20 个示例句子的预期分词结果,每次升级都运行──

**训练与推理不一致（Training / inference mismatch）。**                                                                                                                                                                                                                                                              

## 交付成果(Enviá-lo)

交付一个可复用提示词(Prompt), ajudar o engenheiro a escolher estratégias de tratamento prévio, não precisa de ler primeiro.

保存为 `outputs/prompt-preprocessing-advisor.md`- Não .

```markdown
---
name: preprocessing-advisor
description: 为 NLP 任务推荐分词（Tokenization）、词干提取（Stemming）和词形还原（Lemmatization）方案。
phase: 5
lesson: 01
---

你为传统 NLP 预处理提供建议。根据任务描述，输出：

1. 分词方案（正则表达式、NLTK word_tokenize、spaCy 或 Transformer 分词器），并解释原因。
2. 使用词干提取、词形还原、两者都用还是都不用，并解释原因。
3. 具体库调用，给出函数名。若涉及 NLTK，列出词性标签（POS tag）的转换方式。
4. 用户应测试的一种失效情况。

拒绝为用户可见文本推荐词干提取。拒绝推荐不带词性标签的词形还原。指出非英语输入需要另一条流水线。
```

## 练习(Exercícios)

1. **简单。**扩展 `tokenize`, fazer URL guardar para um único palavra.`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1b。若单词包含元音且以 `ed`Ou `ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`- Não .`hopp`)。
3. **困难。**Construir um vocabulário de forma recarregadora, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, usar o WordNet, e usar o WordNet, e usar o WordNet, comparar o WordNet, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio, por ele próprio,

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(Ler mais)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt)O artigo original de cinco páginas, até hoje, ainda é a explicação mais clara.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)A minha vida é muito diferente.
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)Não me lembro de que o meu pai não me conheceu.
