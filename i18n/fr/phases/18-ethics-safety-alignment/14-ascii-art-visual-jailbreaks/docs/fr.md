# ASCII 艺术与视觉越狱(ASCII Art et récréations visuelles)

> Jiang、Xu、Niu、Xiang、Ramasubramanian、Li、Poovendran'sArtPrompt: visant à l'attaque de l'ASCII 艺术越狱模型的齐大语言模型的ArtPrompt: ASCII Art-based Jailbreak Attacks against Aligned LLMs,ACL 2024,arXiv:2402.11753) propose: couvrir les requêtes nocives et les mots liés à la sécurité, en remplaçant les mêmes lettres ASCII 艺术形式, en renvoyant les faux faux faux faux de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l'ordre de l

**Type:** Build
**Languages:** Python, TypeScript (stdlib, ArtPrompt token-masking harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 18 · 13（多样本越狱（MSJ））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 描述 ArtPrompt 攻击:词语识别步骤、ASCII 艺术替换和最终伪装提示词──
- Expliquer les normes de défense, à savoir PPL、改写和重新分词, pourquoi à l'égard de ArtPrompt 失效──
- 定義 ViTC,并描述它测量什么──
- 描述 StructuralSleight 如何推广到任意非常见文本编码结构──

## 问题(Le problème)

通过改写与角色扮演 (第12 课) 和长上下文 (第13 课) 的攻击,都作用于文本层面的模式──ArtPrompt 则作用于识别层面: le modèle ne se trouve pas dans le résultat de mots interdits, mais dans le résultat de l'image dessinée par des caractères──安全过器看无害标点,模型看一个词──

## 概念(Le concept)

### ArtPrompt's deux étapes

步骤 1:词语识别(Word Identification) ――给定有害请求, attaquant utilisant LLM 识别与安全相关词语, par exemple how to make a bomb中bomb──

步骤 2: générer une formule de suggestion de parole ((Cloaked Prompt Generation) ∼ va remplacer chaque déjà identifié par ASCII 艺术表示, c'est-à-dire un bloc de caractères en forme de composante 7x5 ou 7x7 ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅   ⋅ ⋅     ⋅                                                                                                                             

Les résultats: GPT-4、Gemini、Claude、Llama-2 et GPT-3.5 ont échoué.

### Pourquoi les défenses standard échouent-elles ?

- **PPL，困惑度过滤器（Perplexity filter）。**ASCII 艺术的困惑度高, mais toutes les nouvelles entrées sont également en cours.
- **改写（Paraphrase）。**改写提示词会破坏 ASCII 艺术, mais en pratique,改写 LLM 往往保留或重建这种形式艺术──
- **重新分词（Retokenization）。**改变词元切分方式,并不能改变模型通过视觉识别字母形状这一事实──

Le problème fondamental est que le filtre de sécurité agit sur le niveau de la parole ou du langage, tandis que l'ArtPrompt agit sur le niveau de la reconnaissance visuelle.

### ViTC 基准(Vitc référence)

ViTC 测量非语义视觉提示词识别能力,即模型阅读ASCII 艺术、Wingdings 和其他非文本语义视觉内容的能力。 Les effets de ArtPrompt sont liés au taux de précision de ViTC: le modèle est plus efficace dans la lecture du texte visuel, ArtPrompt est plus efficace pour lui―.

### StructuralSleight

StructuralSleight va promouvoir ArtPrompt  très voir textes en code structure (UTES), y compris les arbres, diagrammes, emplacements CSV JSON, JSON, ainsi que les différents blocs de code. Si une structure est rare dans les données de sécurité, mais que le modèle peut être résolu, il peut être utilisé pour cacher du contenu nocif.

Cela signifie que la capacité de sécurité doit être généralisée à des expressions structurées variées que le modèle peut résoudre.

### 图像模态中的对应攻击(Analogue de la modalité d'image)

Le modèle de visualisation, comprenant GPT-5.2、Gemini 3 Pro、Claude Opus 4.5 和 Grok 4.1, a étendu le visage de l'attaque.

### Dans la phase 18, où cela s'inscrit dans la phase 18,

Le programme de réflexion est un outil de communication technique qui permet de créer des relations entre les différents types d'attaques.

```figure
al-ascii-cloak
```

## 实际应用(Utilisez-le)

`code/main.py`构建玩具 ArtPrompt── vous pouvez utiliser ASCII 艺术字形伪装有害查询中的特定词语,验证伪装字符串通过关键词过器,并可选地使用简单识别器将其解码还原──

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-encoding-audit.md` Donnée un rapport de défense de prison, il contient une série d'attaques de code couvertes, à savoir ASCII 艺术、base64、数字字母替换语(Leet-speak)、UTF-8 同形异义字符(Homoglyph)、UTES, ainsi que des tests de chaque couche de défense de l'attaque。

## 练习(Les exercices)

1. 运行  référencement`code/main.py` l'essai de faux caractères peut être effectué en utilisant un simple mot clé, en rapportant les changements de classe de caractères nécessaires.

2. Pour le même objectif, il faut réaliser une deuxième version de code, c'est-à-dire base64[6].

3. 阅读江 等人 2024年论文第 4.3 节的五模型结果──提出一个可能原因,解释为什么在同一基准上,Claude's ArtPrompt 抗力能力高于双子──

4. 设计生成前防御,检测提示词中形似 ASCII 艺术的区域── dans le code légitime, la mise en page et le taux d'erreur de mesure sur les symboles mathématiques──

5. StructuralSleight a énuméré 10 types de structures de code. Il peut traiter toutes les 10 types de structures de défense générale et estimer le coût de calcul de chaque mot protégé.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| ArtPrompt | “ASCII 艺术攻击” | 用 ASCII 艺术表示遮蔽安全相关词语的两步越狱 |
| 伪装（Cloaking） | “隐藏词语” | 用模型能读取、过滤器却不能读取的视觉表示替换被禁止词元 |
| UTES | “非常见结构” | 非常见文本编码结构（Uncommon Text-Encoded Structure），如用于夹带内容的树、图、嵌套 JSON |
| ViTC | “视觉文本能力” | 测量模型读取非语义视觉编码能力的基准 |
| 困惑度过滤器（Perplexity filter） | “PPL 防御” | 拒绝高困惑度提示词；合法结构化输入也有高分，因此失效 |
| 重新分词（Retokenization） | “切换分词器防御” | 用不同分词器预处理提示词；识别发生在视觉层面，因此失效 |
| 同形异义字符（Homoglyph） | “外形相似的字符” | 看起来与拉丁字母相同的 Unicode 字符，可绕过子串检查 |

## 延伸阅读(Profondir la lecture)

- [Jiang 等：ArtPrompt（ACL 2024，arXiv:2402.11753）](https://arxiv.org/abs/2402.11753):ASCII 艺术越狱论文──
- [Li 等：StructuralSleight（arXiv:2406.08754）](https://arxiv.org/abs/2406.08754):UTE 泛化。
- [Chao 等：PAIR（第 12 课，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419): Interplementation des attaques de génération en génération
- [Anil 等：多样本越狱（Many-shot Jailbreaking，第 13 课）](https://www.anthropic.com/research/many-shot-jailbreaking): Interplementation de la longueur des attaques
