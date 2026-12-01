# MIO et modèles multimodels de streaming à tout type de diffusion)

> GPT-4o a lancé une majorité de produits ouverts qui ne peuvent être reproduits: capable d'entendre le langage, regarder la vidéo et réellement répondre à l'intelligence. Jusqu'à la fin de l'année 2024, la réponse à l'économie ouverte est MIO ((Wang 等人) (2024 9 mois) ⋅ MIO va utiliser des textes, des images, des voix et des mots musicaux, entraîner un transformateur de causes sur une séquence de séquences, et soutenir la génération de modèles à partir de modèles arbitraires.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，四模态词元分配器 + 流式解码循环）
**Prerequisites:** 阶段 12 · 11（Chameleon），阶段 6（语音与音频）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Œuvre d'un contenu de texte, d'images, de voix et de musique et de mots communs qui ne se confondent pas.
- Comparer SEED-Tokenizer (image) et SpeechTokenizer (speechTokenizer)
- Expliquer progressivement l'établissement d'un programme de quatre étapes de capacité de génération de l'autre.
- 列出三种开放的任意模态互转配方及其主要权衡:MIO、AnyGPT、Unified-IO 2──

## 问题(Le problème)

宣称构建统一多模态模型很容易,要大规模实现却很难. Jusqu'en 2024, la plupart des modèles volontaires intertrans系统 sont encore en cours d'adoption.

工程挑战 comprennent:

- Chaque modèle doit avoir un composant, son compression doit conserver suffisamment d'informations pour soutenir la reconstruction, et le changement doit permettre de produire des mots à un rythme de traitement.
- Un langage doit être distribué pour le texte.
- 訓練資料必須覆蓋所有输入输出组合 (文本→图像、图像→语音、语音→图像等), sinon le modèle doit être capable de se rassembler lui-même.
- 推理必须足够快地流式输出词元, pour répondre aux exigences du dialogue延迟

## 概念(Le concept)

### Quatre symboles pour quatre modalités)

Le mot de passe de MIO:

- 文本:标准字节对编码(BPE),词表约32000──
- 图像:SEED-Tokenizer(2023), un type d'image séparée, avec 8192 个码本条目, chaque image génère 32 个词元。
- 语音:SpeechTokenizer 残差 VQ(2023), va 16kHz 波形编码为 8 个分层码本;第一层表示粗粒度内容,后层补充律和说话人身份──MIO 保留内容层加上前三个音色层,每层 1024 个编码,共 4096 个语音 ID──
- 音乐: similaire à la musique de la série Encodec 系列),4-8 个码本──MIO 本身并未附带音乐分词器──·························································································································································································································································································································································································································································································

Chaque mode produit un nombre total de mots. Les mots sont identifiés dans la liste commune.

```
text:   0..31999
image:  32000..40191  （8192 个图像词元）
speech: 40192..44287  （4 个码本 x 1024 个语音词元）
music:  44288..52479  （8192 个音乐词元，玩具示例的扩展）
sep:    52480..52485  （<image>, <speech>, <music>, </...>）
```

总计:约52k 词表──输入嵌入和输出投影覆盖整个词表──

### 流式解码(Décode de diffusion)

语音生成使用残差 VQ──变换器预测基础层(第0层) 语音词元;并行解码的残差量化器预测后续层──每第0层词元大约对应 16kHz 下的50ms 音频──

流式处理模式:

1. Utilisateur pour le langage à la mode; réel temps audio频分词器每50ms 输出语音词元。
2. MIO 在词元到达时处理它们 (→ Prononciation de la phrase pré-remplir + 增量前向计算)
3. 输出词元生成后立即流式传出;并行语音解码器以约50-150ms 延迟将其转换为音频采样──
4. 首音频字节时间:MIO 论文未报告具体延迟数值──下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──

Mini-Omni (arXiv:2408.16725) ✓GLM-4-Voice (arXiv:2412.02612) et Moshi (arXiv:2410.00037) est un modèle de langage large en cours de développement (LLM) conçu par Moshi, qui a réalisé 160 ms de retard de retour sur un seul GPU.

### Le programme de formation est en quatre étapes.

Le programme de formation de MIO:

1. 阶段 1:对齐――使用大规模模态配对语料:文本图像、文本语音、文本音乐――
2. 阶段 2:交错──使用多模态交错文档(带图像和视频的博客、带转录文本的播客等)  Entrenage à la capacité de la traduction de l'article.
3. 阶段 3: augmentation du langage, amélioration de la qualité du langage, en même temps que la perte de la capacité de texte.
4. 阶段 4:监督微调(SFT) ・・・跨模态指令微调:视觉问答、图像描述、旁白、语音到语音对话。

缺少某阶段会削弱特定能力:跳过阶段 2,模型会失去跨模态上下文能力;跳过阶段 3,语音质量就差──

### 视觉思维链(Chain-of-visual-think)

MIO introduit la chaîne de réflexion visuelle: modèle sortent les images intermédiaires, comme étape de réflexion.

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `<image>`词元, 染场景(来自输入图像或草图)
2. 输出分析草图的文本──
3. 输出最终答案──

Le cadre de la conception de l'espace est amélioré. Ce processus est lié à la conception de l'écriture.

### 任意模态互转的竞争方案(Combatants dans n'importe quel à n'importe quel)

- Toutes les formes de musique sont différentes.
- Unité de travail: augmentation des besoins en matière de développement, de développement et de développement.
- NExT-GPT(arXiv:2309.05519):LLM + 模态专属扩散解码器──不是单模型方案──
- Le projet de loi de la Commission sur les droits de l'homme (CEPC) est un projet de loi de la Commission sur les droits de l'homme et de la justice.

MIO est le plus proche de la conversion des mots.

### 延迟预算 (budget de retard)

Pour les produits de dialogue, le retard de chaque composant est important:

- 麦克风到音频词元: environ 50ms。
- 预填充(音频词元 + 历史):8B 模型上约100ms。
- 首个输出词元: environ 50ms。
- Il y a aussi des différences de VQ + 语音解码器: environ 100-150ms.

总首音频字节时间: minimum environ 300ms。GPT-4o 宣称约250ms。Moshi 宣称160ms。MIO与AnyGPT 均未公布实测数值,因此请将该预算视为估算,而不是基准测试结果。

### Pourquoi le mode de conversion est toujours difficile ?

Même jusqu'en 2026, le modèle libre de mode de conversion est encore en deux dimensions derrière le modèle de source de fermeture:

- 语音质量──残差 VQ 分词器有损;相比 ElevenLabs 级别的声音,对话语音听起来像机器──
- 跨模态推理──让模型把你看到的东西说出来, son taux de défaillance est encore plus élevé que la tâche de la pure vision

Ces questions sont toujours ouvertes à la recherche.

```figure
any-to-any-stream
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- 定义四模态词表 分配并打印。
- 通过分词器路由器处理一组多模态输入(文本、图像、音频片段、音乐)
- 模拟文本转语响应的流式解码,并统计延迟──
- Selon le codeur, le préchargement et le codeur, le délai de calcul, le pré-chargement et le temps de la mise en ligne.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-any-to-any-pipeline-auditor.md` donner des règles de production de produits, elle vérifiera la séquence de conception de MIO et calculera le budget de retard.

## 练习(Les exercices)

1. Votre produit accepte les entrées et les retours de la production de voix.

2. Le talktokenizer reste différent VQ utiliser 8 个码本。 expliquer pourquoi il faut faire le même processus pour résoudre le reste du niveau de la conversation (à la place de faire le même processus), ainsi que pour économiser beaucoup de retard。

3. 词表包含 32k 文本 + 8k 图像 + 4k 语音──再加入 8k 音乐和约10个分隔符──当隐藏维度为4096 时,嵌矩阵的参数开销是多少?

4. 视觉思维链会输出中间图像── quels problèmes seront bénéfiques? quels problèmes seront préjudiciables à cause des mots supplémentaires?

5. 阅读 Moshi(arXiv:2410.00037)。 décrit sa technique de conception unique et de conception de la MIO, et compare sa conception avec celle de la MIO.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任意模态互转（Any-to-any） | “多模态输入输出” | 单个模型能够沿任意方向接收并输出文本、图像、语音和音乐 |
| 残差向量量化（Residual-VQ） | “语音分词器栈” | 多码本词元化，每层添加信息；基础层表示内容，后续层表示韵律 |
| SEED-Tokenizer | “图像编码” | MIO 使用的离散图像分词器，具有 8192 个码本条目，每张图像 32 个词元 |
| 视觉思维链（Chain-of-visual-thought） | “视觉草稿纸” | 模型在最终回答前生成中间图像，作为推理步骤 |
| 首音频字节时间（Time-to-first-audio-byte） | “TTFAB” | 从用户语音到首个音频输出的延迟；对话体验要求 <500ms |
| 四阶段课程（Four-stage curriculum） | “训练配方” | 按顺序依次为对齐 -> 交错 -> 语音增强 -> SFT |

## 延伸阅读(Profondir la lecture)

- [Wang 等人：MIO（arXiv:2409.17692）](https://arxiv.org/abs/2409.17692)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Lu 等人：Unified-IO 2（arXiv:2312.17172）](https://arxiv.org/abs/2312.17172)
- [Wu 等人：NExT-GPT（arXiv:2309.05519）](https://arxiv.org/abs/2309.05519)
- [Tang 等人：CoDi（arXiv:2305.11846）](https://arxiv.org/abs/2305.11846)
