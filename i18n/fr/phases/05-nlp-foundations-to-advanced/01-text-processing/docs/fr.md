# 文本处理:分词、词干提取与词形还原(Procès du texte  Tokenization, Stemming, Lemmatization)

> 语言是连续的, le modèle de traitement est le traitement de données dispersées.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2 · 14（朴素贝叶斯，Naive Bayes）
**Time:** ~45 分钟

## 问题(Le problème)

Le modèle ne peut pas comprendre directement les chats courent.

Chaque système de traitement de la langue naturelle doit répondre à trois questions: un mot à partir de où commence-t-il?

Le modèle est à apprendre à partir de la collecte de données.`don't`Comme un mot, tu l'as fait.`do n't`Comme deux, l'entraînement se divise.`organization`et `organ`归并到同一词干,主题建模(Thomet modélisation) 就会失效──如果词形还原器(Lemmatizer) 需要词性上下文而你未传入,动词就会被当作名词处理──

Ce cours vous permet de comprendre ces trois étapes de pré-traitement, de réécrire comment la TNTK et l'espace peuvent réaliser le même travail.

## 概念(Le concept)

Trois types d'opérations ont des responsabilités, et différentes méthodes ont des défaillances.

**分词（Tokenization）**Le terme "référencement" est utilisé pour désigner les éléments de la structure de la structure de la structure de la structure de la structure de la structure de la structure.

**词干提取（Stemming）**按规则截去后──速度快、处理激进, mais ne comprend pas la signification──例如`running -> run`- Je suis là.`organization -> organ`Le deuxième exemple est son mode de défaillance.

**词形还原（Lemmatization）**Utiliser le langage français pour apprendre le langage français.`ran -> run`需要知道ran是run的过去式;`better -> good`Il faut savoir la forme de la comparaison.

经验法则: lorsque la vitesse est importante et peut tolérer le bruit, utiliser le vocabulary, par exemple, recherche de référencement 粗粒度分类; lorsque le vocabulary est important, utiliser le vocabulary, par exemple, recherche de questions 语义, ainsi que le contenu que tout utilisateur peut lire.

```figure
edit-distance
```

## 动手实现(Cachez-le)

### 步骤 1: un jeton de mot régex)

Le plus simple des éléments de la définition de la définition de la définition est la définition de la définition de la définition de la définition de la définition de la définition.

```python
import re

def tokenize(text):
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]", text)
```

3 modes par ordre de priorité: interne`don't`- Je suis là.`it's`); pur numérique; arbitrary single non-空白、非字母数字字符, en tant que mots indépendants (标点)

```python
>>> tokenize("The cats weren't running at 3pm.")
['The', 'cats', "weren't", 'running', 'at', '3', 'pm', '.']
```

Attention à ces défaillances:`3pm`Je vais le démolir.`['3', 'pm']`, parce que nous avons séparément correspondu continual lettres et continual numéros. Ceci est suffisant pour la plupart des tâches, mais les URL, les e-mails et les étiquettes de sujet seront démolies.

### 步骤 2: Porter 词干提取器, seulement réaliser le pas 1a

L'algorithme complet de Porter contient cinq étapes de règles. Seulement l'étape 1a couvre les plus courantes versions de l'anglais, ce qui est également suffisant pour démontrer le mode de réalisation.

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

De haut en bas`ies -> i`Les règles expliquent pourquoi.`ponies -> poni`, au lieu de `pony`◊ complet Porter's step 1b 会修正 this point── règle entre règle existe une concurrence, règle apparue d'abord est prioritaire, règle d'ordre sont plus importants que toute règle unique──

### 步骤 3: Basé sur le look of words (un lemmatizer basé sur la recherche)

完整的词形还原需要形态学(Morphologie) ・・・ est facile à apprendre.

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

Le dernier exemple est clé:`watched`Il n'y a pas de règles de traitement.`ing`◊ véritable mot forme de nouveau`ed`、不规则动词、形容词比较级, ainsi que le nombre de changements de langage qui accompagnent`children -> child`)¬ c'est la raison pour laquelle le système de production utilise WordNet, un marqueur de forme ou un analyseur de forme complet de la spatiale.

### 步骤 4:串成流水线(les piles ensemble)

```python
def preprocess(text, pos_tagger=None):
    tokens = tokenize(text)
    stems = [stem_step_1a(t.lower()) for t in tokens]
    tags = pos_tagger(tokens) if pos_tagger else [(t, "NOUN") for t in tokens]
    lemmas = [lemmatize(word, pos) for word, pos in tags]
    return {"tokens": tokens, "stems": stems, "lemmas": lemmas}
```

Il manque aussi un étiquetteur de mots (partie de la parole, étiquetteur de postes)  Étape 5 · 07  Étiquette de mots, étiquetteur de postes)  Réalisera  Actuellement, tout est déjà partagé `NOUN`,并明确这一限制──

## 实际应用(Utilisez-le)

NLTK et spacy fournissent des versions de production, chacun avec plusieurs codes.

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

`word_tokenize`处理缩约词、Unicode 和正则表达式漏掉的边界情况──`PorterStemmer`执行全部五个阶段──`WordNetLemmatizer`要求把词性标签从NLTK's Penn Treebank 体系转换为WordNet's缩写集合──

### - le secteur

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

L' espace sera entièrement couvert`nlp(text)`后面,分词、词性标注和词形还原都执行──大规模处理时比NLTK更快,开箱即使用的准确性也更好,代价是单独替换组件不那么方便──

### 何時選擇哪种工具 (Quand choisir lequel)

| 场景 | 选择 |
|-----------|------|
| 教学、研究、替换组件 | NLTK |
| 生产、多语言、重视速度 | spaCy |
| Transformer 流水线（本来就会使用模型配套分词器） | 使用 `tokenizers` / `transformers`，跳过传统预处理 |

### Il y a peu de gens qui vous rappellent les deux modes d'échec.

La plupart des cours de calcul sont terminés.

**可复现性漂移（Reproducibility drift）。**NLTK 和 spaCy Different versions de la fraction des mots et des mots de forme`['do', "n't"]`de l'entrée, jusqu'à 3.x pourrait se produire `["don't"]` Le modèle est formé sur une distribution, la raison est inconnue, mais il est confronté à une autre distribution.`requirements.txt`La version de base de données est fixée; rédaction de test de traitement pré-régulier, résultat des 20 phrases d'exemple pré-expectés, pour chaque mise à niveau.

**训练与推理不一致（Training / inference mismatch）。**                                                                                                                                                                                                                                                              

## 交付成果(Envoyez-le)

交付一个可复用提示词(Prompt), aider l'ingénieur à choisir la stratégie de traitement préalable, sans avoir à lire les trois articles de cours.

保存为 `outputs/prompt-preprocessing-advisor.md`- Le numéro de la liste:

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

## 练习(Les exercices)

1. **简单。**扩展 `tokenize`, faire l'URL de garder pour un seul mot.`tokenize("Visit https://example.com today.")`应产生一个URL 词元。
2. **中等。**实现 Porter 步骤 1b。若单词含元音且以 `ed`Ou `ing`结尾,移除该后──处理双辅音规则(`hopping -> hop`, au lieu de `hopp`)。
3. **困难。**构建词形还原器,使用WordNet 查表,无对应词条时回归你的 Porter 词干提取器──在带标语库测量准确率,并与单独使用WordNet、单独使用 Porter比较──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词元（Token） | 一个词 | 模型消耗的任意单位，可以是词、子词、字符或字节。 |
| 词干（Stem） | 词根 | 按规则剥离后缀得到的结果，不一定是真实单词。 |
| 词元原形（Lemma） | 词典形式 | 查词典时使用的形式，需要语法上下文才能正确计算。 |
| 词性标签（POS tag） | 词性 | NOUN、VERB、ADJ 等类别，准确还原词形所必需。 |
| 形态学（Morphology） | 单词形式规则 | 单词如何随时态、数和格改变形式；词形还原依赖它。 |

## 延伸阅读(Profondir la lecture)

- [Porter, M. F.（1980）：后缀剥离算法（An algorithm for suffix stripping）](https://tartarus.org/martin/PorterStemmer/def.txt): 5 pages de l'article original, jusqu'à présent encore l'explication la plus claire.
- [spaCy 入门：语言特征（Linguistic features）](https://spacy.io/usage/linguistic-features)Comment ça se passe ?
- [NLTK 教材第 3 章](https://www.nltk.org/book/ch03.html)Tu ne l'as pas encore imaginé.
