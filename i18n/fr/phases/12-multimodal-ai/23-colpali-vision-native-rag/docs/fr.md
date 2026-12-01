# ColPali et le document RAG de la vision natif)

> Le RAC a posé une question plus simple: pourquoi extraire du texte ? directement par PaliGemma, en intégrant des images sur la page, en utilisant la dernière phase du style de Colbert DATA Interaction interletée)

**Type:** Build
**Languages:** Python（标准库，多向量索引器 + MaxSim 评分器）, TypeScript
**Prerequisites:** 阶段 11（LLM 工程：RAG 基础），阶段 12 · 05（LLaVA）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- Expliquer la différence entre chaque document et la phase suivante de la révision.
- Décrivez le calcul de MaxSim de ColBERT, ainsi que la façon dont ColPali le diffuse du texte à l'image.
- 构建微型类型 ColPali 索引:页面 → 图像块嵌入 → 对查询词嵌入执行 MaxSim → 前 k 个页面──
- Dans le cas de l'émission de billets / rapport financier, compare ColPali + Qwen2.5-VL

## 问题(Le problème)

Pour les PDF, l'utilisation du texte RAG va abandonner la majeure partie du contenu du dossier. La croissance des revenus du troisième trimestre du rapport financier est généralement dans le graphique. Les résultats du rapport médical apparaissent dans les images marquées.

文本 RAG 流水线:

1. PDF → 通过 OCR / pdftotext 得到文本──
2. 文本 → 300-500 词元分块。
3. 分块 → 双编码器嵌入(一个向量)
4. Utilisateur: recherche → 嵌入 → 余弦相似度 → 前 k 个分块──
5. 分块 + 查询 → 大语言模型 (LLM)

五有损步骤──图片未被捕,表格被分块断裂,多布局被展平,图片标签消失──

La solution de ColPali: sauter le OCR, directement intégrer l'image de page. Utiliser la recherche de correspondance de dernière phase du style ColBERT, afin que le modèle puisse se concentrer sur les petits blocs d'image lors de la requête.

## 概念(Le concept)

### Le projet de loi de la Commission sur les droits de l'homme

ColBERT(Khattab 和 Zaharia,arXiv:2004.12832) est une méthode de recherche de texte.

- 查询词元获得各自嵌入($N_q$Il y a aussi des étoiles.
- 文档词元获得嵌入($N_d$个向量, habituellement缓存)
- Pour chaque mot de requête, le plus grand équivalent est le plus grand équivalent de l'article.$\sum_i \max_j \cos(q_i, d_j)$Il y a une autre.

C'est le calcul de MaxSim. Chaque requête est sélectionnée pour les mots correspondant au plus grand nombre de ses propres mots.

优点:召回率高,处理词项级语义──缺点:每个文档有 $N_d$Le stockage est cher.

### Il est également possible de faire des recherches.

Le modèle de Colbert est utilisé pour l'image.

- Chaque page est réalisée par PaliGemma(ViT + 语言)编码为图像块嵌入:每页 $N_p$Je suis un homme.
- Chaque requête utilisateur (en anglais)$N_q$Je suis un homme.
-  分数 = $\sum_i \max_j \cos(q_i, p_j)$, c'est-à-dire pour exécuter le texte de requête avec des blocs d'images de page MaxSim.
- Selon la page de la rédaction.

文档摄取时: Utilisez PaliGemma 嵌入每页, stockage de tous les blocs d'images 嵌入──查询时:嵌入查询词元,对全部已存储页面嵌入计算MaxSim,返回前 k个页面──

优点: Dans les archives de vidéos riches, la performance du bout au bout est de 20 à 40% plus élevée que dans le texte RAG.

缺点: chaque page $N_p$个图像块 × 4 字节浮点数 × $D$维向量, stockage augmentation très rapidement.

### ColQwen2 et ColSmol

Il est également possible de modifier le code de base de l'application pour qu'elle soit plus efficace.

ColSmol est utilisé pour les petites variantes de scénarios de terrain / bord de bord.

### Le groupe de travail de la société

VisRAG(Yu 等人,arXiv:2410.10594) est une autre variante: pas pour exécuter un bloc d'image MaxSim, mais d'abord VLM va former chaque page en un seul vecteur, puis effectuer un double coder de recherche.

质量与成本的权衡: la qualité est prioritaire ColPali, la taille est prioritaire VisRAG

### Le projet de loi de la Commission sur les droits de l'homme

M3DocRAG(Cho 等人,arXiv:2411.04952) va se développer à plusieurs pages, à plusieurs pages de documents, à plusieurs pages de documents, à plusieurs pages de documents, à plusieurs pages de documents.

### ViDoRe:基准(ViDoRe  le point de référence)

Il s'agit du cadre de ColPali, qui consiste à évaluer les documents visuels.

ColPali-v1 en ViDoRe 上's nDCG@5 约为 80%; le texte RAG sur le même dossier 约为 50-60%。

### 端到端 RAG 流水线(Le pipeline de bout en bout de RAG)

视觉原生 RAG 的流程:

1. 摄取:PDF → 页面图像 → PaliGemma 编码 → 存储全部图像块嵌入──
2. 查询: user文本 → 查询词元嵌入 → 对所有已索引页面执行 MaxSim → 前 k 个页面──
3. 生成:前 k 个页面图像 + 查询 → VLM(Qwen2.5-VL 或 Claude)→ 答案。

Il n'y a pas de code de détection complet. Les images, les graphiques, les polices et les lignes sont toutes impliquées dans la production de réponses.

### 存储计算(Mathématique du stockage)

Un rapport financier de 50 pages, 729 blocs d'images par page, intégré en 128 dimensions:

- ColPali:50 * 729 * 128 * 4 octets = environ 18 Mo de stockage initial, 8x PQ 后约 2.3 MB。
- 文本 RAG:50 morceaux * 768-dim * 4 octets = environ 150 kB。

ColPali: Le stockage initial de chaque document est d'environ 120 fois. Dans une situation de grande envergure, 8 fois le POQ/PQ sera réduit à environ 15 fois, généralement acceptable.

### 文本 RAG 何时仍然胜出(Quand le texte-RAG gagne toujours)

- 没有布局信号的纯文本文档(维基文章、聊天日志) ⋅文本 RAG 更简单,存储更便宜──
- Le coût de stockage représente le principal de plusieurs millions de pages de dossiers.
-  strictement de surveillance des exigences de contrôle                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

Pour l'année 2026, tous les autres scénarios, y compris les rapports financiers, les travaux scientifiques, les contrats juridiques, les dossiers médicaux, les expériences utilisateur, les vidéos RAG 胜出.

```figure
mm-maxsim
```

## 动手使用(Utilisez-le)

`code/main.py`- Le numéro de la liste:

- 简化图像块编码器:将页面(特征向量组成的小网格) cartographiée pour le nombre de blocs d'images emblématiques
- MaxSim 评分器:计算查询词元嵌入集合与页面图像块集合之间的 ColBERT 风格分数──
- 索引 5 个简化页面,运行 3 个查询,返回带分数的前 k 个结果──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-vision-rag-designer.md` Donner des données à caractère personnel, choisir ColPali / ColQwen2 / VisRAG / 文本 RAG,并估算储存──

## 练习(Les exercices)

1. 200 pages 年报, page par page 729 个图像块,128 维嵌入,4 字节浮点数──计算原始存储和PQ 压缩(8x)后的存储──

2. MaxSim est $\sum_i \max_j \cos(q_i, p_j)$◊ Cette recherche et la capture de la simple similitude moyenne ne capture pas quoi ?

3. ColPali va référencer les pages pour le groupe d'images. Si on change les mots pour les références, comme Colbert, que se passera-t-il ?

4. Pour 1M pages de contenu conception de la ligne de débit, chaque requête retardé budget de 500ms.

5. 阅读 M3DocRAG(arXiv:2411.04952)  description du mode d'attention à plusieurs pages, ainsi qu'à ses différences avec le ColPali 检索

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late interaction） | “ColBERT 风格” | 使用逐词元或逐图像块嵌入 + MaxSim 检索，而非单个文档向量 |
| 最大相似度（MaxSim） | “对图像块取最大值” | 为每个查询词元选择相似度最高的文档词元，再沿查询求和 |
| 双编码器（Bi-encoder） | “单向量” | 每个文档一个向量；更快，但丢失细粒度信息 |
| 多向量（Multi-vector） | “每文档多个向量” | 每个文档 / 页面存储 $N_p$ 个向量；存储成本增加，但召回率提高 |
| 图像块嵌入（Patch embedding） | “页面特征” | VLM 编码器为每个图像块产生一个向量，按页面缓存 |
| ViDoRe | “视觉文档基准” | ColPali 的视觉文档检索基准套件 |
| PQ 量化（PQ quantization） | “乘积量化” | 保持向量相似度、同时将存储缩小约 8x 的压缩 |

## 延伸阅读(Profondir la lecture)

- [Faysse 等人：ColPali（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449)
- [Khattab 与 Zaharia：ColBERT（arXiv:2004.12832）](https://arxiv.org/abs/2004.12832)
- [Yu 等人：VisRAG（arXiv:2410.10594）](https://arxiv.org/abs/2410.10594)
- [Cho 等人：M3DocRAG（arXiv:2411.04952）](https://arxiv.org/abs/2411.04952)
- [illuin-tech/colpali 的 GitHub 仓库](https://github.com/illuin-tech/colpali)
