# ASCII 艺术与视觉越狱(ASCII Arte y la cárcel visual)

> Jiang、Xu、Niu、Xiang、Ramasubramanian、Li、Poovendran'sArtPrompt: dirigido a los modelos ASCII 艺术越狱攻击(ArtPrompt: ASCII Art-based Jailbreak Attacks against Aligned LLMs,ACL 2024,arXiv:2402.11753) propone: ocultar peticiones nocivas en términos relacionados con la seguridad, sustituirlas con la misma letra ASCII 艺术形式, volver a enviar falsas palabras de las siguientes proposiciones.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, ArtPrompt token-masking harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 18 · 13（多样本越狱（MSJ））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述 ArtPrompt 攻击:词语识别步骤、ASCII 艺术替换和最终伪装提示词──
- 解释标准防御, es decir PPL、改写和重新分词, por qué se ha perdido la eficacia de ArtPrompt.
- 定義 ViTC,并描述它测量什么──
- 描述 StructuralSleight 如何推广到任意非常见文本编码结构──

## 问题(El problema)

通过改写与角色扮演 ([[12a clase_12a clase_12a clase_13a clase_13a clase_13a clase_13a clase_13a) 长上下文]] de ataques, todos ejercen un papel en el patrón de la capa de texto.

## 概念(El concepto)

### ArtPrompt de dos pasos

步骤 1:词语识别(Word Identification) ――给定有害请求, atacante utiliza LLM 识别与安全相关词语, por ejemplo, cómo hacer una bomba中bomb──

步骤 2: generar falsas palabras de sugerencia ((Cloaked Prompt Generation) ∼ se sustituirá cada palabra identificada por ASCII 艺术表示, es decir, un 7x5 o 7x7 字符块 de forma alfabética ∼ un 7x7 字符块.

Resultado:GPT-4、Gemini、Claude、Llama-2 y GPT-3.5 han fracasado. En su base de estudios, la tasa de éxito del ataque supera el 75%.

### ¿Por qué las defensas estándar fallan?

- **PPL，困惑度过滤器（Perplexity filter）。**ASCII 艺术的困惑度高, pero todas las nuevas entradas también.
- **改写（Paraphrase）。**改写提示词会破坏 ASCII 艺术, pero en la práctica,改写 LLM 往往保留或重建这种艺术形式──
- **重新分词（Retokenization）。**改变词元切分方式,并不能改变模型通过视觉识别字母形状这一事实──

El problema fundamental es que el filtro de seguridad actúa en el nivel de la palabra o el significado, mientras que el ArtPrompt actúa en el nivel de la identificación visual.

### ViTC 基准(Vitc referencia)

ViTC Metación de no-sinfón de la visión de la información de la capacidad de reconocimiento, es decir, el modelo de lectura de ASCII 艺术、Wingdings 和其他 no-sinfón de texto de contenido de la visión.

### EstructuralSleight

StructuralSleight va a promover ArtPrompt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

Esto significa que la capacidad de seguridad debe generalizarse a las diversas representaciones estructurales que el modelo pueda resolver. Este conjunto es grande y también está creciendo.

### 图像模态中的对应攻击(Análogo de la modalidad de la imagen)

视觉大语言模型, incluyendo GPT-5.2、Gemini 3 Pro、Claude Opus 4.5 和 Grok 4.1, amplió el ataque.

### En la fase 18 de la fase 18 de la posición de la fase 18

Se trata de un sistema de ataque de tipo de tipo de ataque que se centra en un modelo. Se trata de un sistema de ataque de tipo de tipo de ataque.

```figure
al-ascii-cloak
```

## 实际应用(Use It)

`code/main.py`构建玩具 ArtPrompt── puedes usar ASCII 艺术字形伪装有害查询中的特定词语,验证伪装字符串通过关键词过器,并可选地使用简单识别器将解码还原──

## 交付成果(Envío)

本课生成                       `outputs/skill-encoding-audit.md` En el informe de defensa de la prisión, se incluye una serie de ataques codificados, es decir, ASCII 艺术、base64、数字字母替换语(Leet-speak) 、UTF-8 同形异义字符(Homoglyph) 、UTES, así como la detección de cada tipo de ataque ⋅

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Verificación de falsificación de caracteres puede pasar por simple simple keyword filter, reportar los cambios en el tipo de caracteres necesarios.

2. Para el mismo objetivo, lograr una segunda clase de código, base64.

3. 阅读江 等人 2024年论文第 4.3 节的五模型结果──提出一个可能原因,解释为什么在同一基准上,Claude's ArtPrompt 抵抗能力高于双胞胎──

4. 设计生成前防御,检测提示词中形似 ASCII 艺术的区域──在合法代码、表格和数学符号上测量误报率──

5. StructuralSleight ha enumerado 10 tipos de estructuras codificadas.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| ArtPrompt | “ASCII 艺术攻击” | 用 ASCII 艺术表示遮蔽安全相关词语的两步越狱 |
| 伪装（Cloaking） | “隐藏词语” | 用模型能读取、过滤器却不能读取的视觉表示替换被禁止词元 |
| UTES | “非常见结构” | 非常见文本编码结构（Uncommon Text-Encoded Structure），如用于夹带内容的树、图、嵌套 JSON |
| ViTC | “视觉文本能力” | 测量模型读取非语义视觉编码能力的基准 |
| 困惑度过滤器（Perplexity filter） | “PPL 防御” | 拒绝高困惑度提示词；合法结构化输入也有高分，因此失效 |
| 重新分词（Retokenization） | “切换分词器防御” | 用不同分词器预处理提示词；识别发生在视觉层面，因此失效 |
| 同形异义字符（Homoglyph） | “外形相似的字符” | 看起来与拉丁字母相同的 Unicode 字符，可绕过子串检查 |

## 延伸阅读(Lea más)

- [Jiang 等：ArtPrompt（ACL 2024，arXiv:2402.11753）](https://arxiv.org/abs/2402.11753):ASCII 艺术越狱论文。
- [Li 等：StructuralSleight（arXiv:2406.08754）](https://arxiv.org/abs/2406.08754):UTES 泛化。
- [Chao 等：PAIR（第 12 课，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419): Intercomplement of 代攻击──
- [Anil 等：多样本越狱（Many-shot Jailbreaking，第 13 课）](https://www.anthropic.com/research/many-shot-jailbreaking)El ataque de longitud de la red de la red de seguridad
