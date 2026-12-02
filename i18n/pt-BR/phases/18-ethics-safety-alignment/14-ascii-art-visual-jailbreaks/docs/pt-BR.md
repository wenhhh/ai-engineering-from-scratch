# ASCII 艺术与视觉越狱(ASCII Arte e Prisões Visuais)

> Jiang、Xu、Niu、Xiang、Ramasubramanian、Li、Poovendran'sArtPrompt: dirigido contra Z齐大语言模型的ASCII 艺术越狱攻击(ArtPrompt: ASCII Art-based Jailbreak Attacks against Aligned LLMs,ACL 2024,arXiv:2402.11753) propôs: ocultar pedidos nocivos em palavras relacionadas com a segurança, substituir o mesmo alfabeto ASCII 艺术形式, reenviar falsos sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões de sugestões

**Type:** Build
**Languages:** Python, TypeScript (stdlib, ArtPrompt token-masking harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 18 · 13（多样本越狱（MSJ））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 描述 ArtPrompt 攻击:词语识别步骤、ASCII 艺术替换和最终伪装提示词──
- 解释标准防御, isto é, PPL、改写和重新分词,为什么对ArtPrompt 失效──
- 定義 ViTC,并描述它测量什么──
- 描述 StructuralSleight 如何推广到任意非常见文本编码结构──

## 问题(O problema)

通过改写与角色扮演 ([[12a classe_12a classe_12a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a_12a classe_13a classe_13a classe_13a_12a classe_13a_12a classe_13a_13a classe_13a_12a classe_13a_13a classe_13a_12a classe_13a_13a_12a classe_13a_12a classe_13a_13a classe_13a_13a_12a classe_13a_13a_12a) class_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a classe_13a_12a_12a_12a_12a_12a_12a) class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13a class_13_13a class_13_1 class_13a class_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_1_______1__1__1___1_1_1____1_1_1_1_1___1______1_1____1_1____1_______1_______________________

## 概念(O conceito)

### ArtPrompt's two steps(ArtPrompt, dois passos)

步骤 1:词语识别(Word Identification) ――给定有害请求, attacker use LLM 识别与安全相关词语,例如如何制造炸弹中的炸弹──

步骤 2: gerar falsos dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

Resultado:GPT-4、Gemini、Claude、Llama-2 和 GPT-3.5 todos fracassaram.

### Por que as defesas padrão falham)

- **PPL，困惑度过滤器（Perplexity filter）。**ASCII 艺术的困惑度高, mas todas as novas entradas também.
- **改写（Paraphrase）。**改写提示词会破坏 ASCII 艺术, mas na prática,改写 LLM 往往保留或重建这种艺术形式──
- **重新分词（Retokenization）。**改变词元切分方式,并不能改变模型通过视觉识别字母形状这一事实──

O problema fundamental é que o sistema de segurança funciona no nível de palavras ou significados, enquanto o ArtPrompt funciona no nível de reconhecimento visual.

### ViTC 基准(ViTC referência)

ViTC Measure non-lingual visual cue word identification ability, i.e. modelo de leitura ASCII 艺术、Wingdings 和其他非文本语义视觉内容的能力。 Efeitos do ArtPrompt Related to ViTC 准确率:

### EstruturaSleight

StructuralSleight irá promover o ArtPrompt                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

Isto significa que a capacidade de segurança deve ser generalizada para que os modelos possam resolver várias representações estruturais.

### 图像模态中的对应攻击(Análogo de imagem-modalidade)

视觉大语言模型, incluindo GPT-5.2、Gemini 3 Pro、Claude Opus 4.5 和 Grok 4.1, ampliou o ataque face── utilizar ArtPrompt 风格 ataque de imagens verdadeiras, em comparação com ASCII 艺术对应形式更强, pois o codificador de imagens fornece sinais mais ricos──

### Em fase 18 de posição, onde isso se encaixa na fase 18

Seção 1214 课描述三个相互独立的攻击途径:代改进 (PAR) 、上下文长度 (MSJ) 和编码 (编码) ArtPrompt/StructuralSleight)  Seção 15 课从模型中心的攻击转向系统边界攻击,即间接提示词注入.

```figure
al-ascii-cloak
```

## 实际应用(Use It)

`code/main.py`构建玩具 ArtPrompt── você pode usar ASCII 艺术字形伪装有害查询中的特定词语,验证伪装字符串通过关键词过器,并可选地使用简单识别器将其解码还原──

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-encoding-audit.md` dado o relatório de defesa da prisão, ele irá listar a série de ataques codificados, isto é, ASCII 艺术、base64、数字字母替换语(Let-speak)、UTF-8 同形异义字符(Homoglyph)、UTES, bem como a detecção de cada tipo de ataque defensiva 

## 练习(Exercícios)

1. 运行 `code/main.py`验证伪装字符串能通过简单关键词过器,报告所需字符级变化──

2. Para o mesmo objetivo, o segundo código é base64:

3. 阅读江 等人 2024 年论文第 4.3 节的五模型结果──提出一个可能原因,解释为什么在同一基准上,Claude's ArtPrompt 抵抗能力高于双胞胎──

4. 设计生成前防御,检测提示词中形似 ASCII 艺术的区域──在合法代码、表格和数学符号上测量误报率──

5. StructuralSleight listou 10 tipos de estrutura de código.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| ArtPrompt | “ASCII 艺术攻击” | 用 ASCII 艺术表示遮蔽安全相关词语的两步越狱 |
| 伪装（Cloaking） | “隐藏词语” | 用模型能读取、过滤器却不能读取的视觉表示替换被禁止词元 |
| UTES | “非常见结构” | 非常见文本编码结构（Uncommon Text-Encoded Structure），如用于夹带内容的树、图、嵌套 JSON |
| ViTC | “视觉文本能力” | 测量模型读取非语义视觉编码能力的基准 |
| 困惑度过滤器（Perplexity filter） | “PPL 防御” | 拒绝高困惑度提示词；合法结构化输入也有高分，因此失效 |
| 重新分词（Retokenization） | “切换分词器防御” | 用不同分词器预处理提示词；识别发生在视觉层面，因此失效 |
| 同形异义字符（Homoglyph） | “外形相似的字符” | 看起来与拉丁字母相同的 Unicode 字符，可绕过子串检查 |

## 延伸阅读(Ler mais)

- [Jiang 等：ArtPrompt（ACL 2024，arXiv:2402.11753）](https://arxiv.org/abs/2402.11753)Associação de Arte e Ciências da Educação.
- [Li 等：StructuralSleight（arXiv:2406.08754）](https://arxiv.org/abs/2406.08754)O que é que é o que é?
- [Chao 等：PAIR（第 12 课，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419)Interplementar de ataques de geração em geração.
- [Anil 等：多样本越狱（Many-shot Jailbreaking，第 13 课）](https://www.anthropic.com/research/many-shot-jailbreaking)A resposta é:
