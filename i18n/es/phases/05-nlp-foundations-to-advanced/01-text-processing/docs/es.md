# 文本处理:分词、词干提取与词形还原(Procesamiento de texto  Tokenization, Stemming, Lemmatization)

> 语言是连续的, el modelo de procesamiento es separado de datos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(El problema)

模型不能直接读懂 Los gatos estaban corriendo.,它读取是整数──

Cada sistema de procesamiento de lenguaje natural (NLP) debe responder primero a tres preguntas: ¿de dónde comienza un palabra? ¿Cuál es su raíz? ¿Cómo se puede considerar el funcionamiento de una lenguaje como una misma cosa y mantener la diferencia en el tiempo de la combinación?

Se puede aprender de la basura en el medio de los datos.`don't`Como un palabra, que se`do n't`Como dos, entrenar se divide. Si se hace esto, se hace.`organization`Y `organ`归并到同一词干,主题建模(Tema modelado) 就会失效──如果词形还原器(Lemmatizer) necesita词性上下文而你未传入,动词就会被当作名词处理──

Este curso, que se desarrolla desde cero para realizar estos tres pasos de preprocesamiento, muestra de nuevo cómo realizar el mismo trabajo, permitiendo que comprendas las consecuencias de los mismos.

## 概念(El concepto)

Tres tipos de operaciones tienen responsabilidades y también diferentes formas de fallas.

**分词（Tokenization）**Se trata de un proyecto de investigación que se desarrolla en el campo de la lengua, que se desarrolla en el campo de la lengua, y que se desarrolla en el campo de la lengua.

**词干提取（Stemming）**按规则截去后──速度快、处理激进, pero no entiendo el significado──例如 `running -> run`¿Qué es esto?`organization -> organ`, el segundo ejemplo es su manera de fallar.

**词形还原（Lemmatization）**Utilize语法知识将词还原为词典形式──速度较慢,但准确,需要查找表或形态分析器 (Analista morfológico)──`ran -> run`Necesitamos saber el pasado de la carrera.`better -> good`需要知道比较级形式──

经验法则: cuando la velocidad es importante y puede tolerar ruido, utiliza palabras que se extraen, por ejemplo, búsqueda de índices 粗粒度分类; cuando el significado es importante, utiliza palabras que se recuperan, por ejemplo, búsqueda de preguntas 语义, así como el contenido que cualquier usuario lee.

```figure
edit-distance
```

## 动手实现(Construirlo)

### 步骤 1:正则表达式词级分词器(Un tokenizer de palabras regex)

La versión más simple de la palabra es la de un símbolo de un símbolo de un símbolo.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

Tres modos por prioridad: interno puede contener un número de palabras`don't`¿Qué es esto?`it's`); puro número; arbitrario单个非空白、非字母数字字符, como palabra independiente

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

Atención a estas fallas:`3pm`¿ Qué es eso ?`['3', 'pm']`, ya que nos separamos de las letras continuas y los números continuos. Esto ya es suficiente para la mayoría de las tareas, pero las URLs, correos electrónicos y etiquetas de temas se desmoronarán.

### 步骤 2:Porter 词干提取器, sólo realizar el paso 1a

El algoritmo completo de Porter contiene cinco etapas de reglas. Sólo el paso 1a cubre el inglés más común, y también es suficiente para mostrar el modo de realizar.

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

Desde arriba hasta abajo...`ies -> i`La regla explica por qué.`ponies -> poni`, en lugar de`pony`◊ completos Porter's Step 1b 会修正这一点──规则之间存在竞争,规则出现的规则优先,规则顺序比任何单条规则都更重要──

### Paso 3: Basado en el buscador de palabras (un lemmatizer basado en búsqueda)

完整的词形还原需要形态学(Morfología) 』 es fácil de aprender.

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

El último ejemplo es clave:`watched`No está en el mercado, y las reglas de regreso sólo se tratan.`ing`◊ verdadera palabra forma de nuevo`ed`、不规则动词、形容词比较级, así como el número de cambios de lenguaje que acompañan`children -> child`)― es la razón por la cual el sistema de producción utiliza WordNet, espaCy, marcador de forma o analizador de forma completa―.

### Paso 4:串成流水线(Pipos juntos)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

También falta un marcador de palabras (POS tagger)  Etapa 5 · 07                                                                                                                                                                                                                                                     `NOUN`,并明确这一限制──

## 实际应用(Use It)

NLTK y spaCy ofrecen versiones de producción, cada una con varias líneas de código que se pueden utilizar.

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段──`WordNetLemmatizer`要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合── 要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet的缩写集合── 要求把词性标签转换接正是大多数教程略过的部分──

### el espacio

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

El espacio va a estar lleno de agua`nlp(text)`后面,分词、词性标注和词形还原都会执行── en el proceso a gran escala más rápido que en el NLTK, la precisión de uso inmediato en la caja también es mejor, el precio es un componente de reemplazo individual no tan fácil──

### 何時選擇哪种工具 (cuándo elegir cuál)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

###  Muy pocos se recuerdan de dos modos de fracaso

La mayoría de los cursos de aprendizaje terminan.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy Diferentes versiones de分词与词形恢复行为会变化── en spaCy 2.x se producen `['do', "n't"]`de entrada, alcanzó 3.x puede producirse `["don't"]` El modelo se entrena en una distribución, se enfrenta a otra distribución, el índice de precisión se reduce y la causa se desconoce.`requirements.txt`En la versión fija de la biblioteca, se redacta el test de regreso de la prueba de tratamiento, se fijan 20 ejemplos de frases de resultados de la prueba de evaluación, cada uno de los niveles de actualización se ejecuta.

**训练与推理不一致（Training / inference mismatch）。**                                                                                                                                                                                                                                                              

## 交付成果(Envío)

交付一个可复用提示词(Prompt), ayuda al ingeniero a elegir la estrategia de tratamiento, no necesita leerlo antes.

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/prompt-preprocessing-advisor.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**扩展 `tokenize`, hacer URL guardar reservado para un solo palabra.`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1b。若单词包含元音且以 `ed`O `ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`, en lugar de`hopp`)。
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的 Porter 词干提取器──在带标签的语料库上测量准确率,并与单独使用WordNet、单独使用 Porter比较──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(Lea más)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt)El artículo original de cinco páginas, hasta el día de hoy sigue siendo la explicación más clara.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)¿Cómo se puede hacer esto?
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)¿Qué es lo que te ocurre?
