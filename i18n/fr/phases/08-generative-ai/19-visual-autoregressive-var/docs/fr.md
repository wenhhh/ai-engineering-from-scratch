# 视觉自归建模:下一尺度预测(Modélisation autorégressive visuelle (VAR): Prédiction à l'échelle suivante)

> 扩散模型沿时间代采样 (~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题(Le problème)

Autoregressif, AR) génère un langage dominant construit, parce que son expansion peut être prévue:

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会成什么样──生成质量随规模升级的表现不如文本上的GPT,相同计算量下从未达到扩散质量──

视觉自归归(Visual Autoregressive,VAR) par modification de la génération de l'objet pour résoudre le problème.

Chaque mesure se concentre sur toutes les mesures précédentes, la mesure elle-même s'écoule à l'intérieur.

## 概念(Le concept)

### VQ-VAE 多尺度分词器(VQ-VAE Tokenizer à grande échelle)

VAR 需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**Pour les images$x$, il produit une résolution progressivement améliorée de la séquence de mots:

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

Chaque$z_k$Utilisation du même code-conception:$f$- Le numéro de la liste:

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

C' est ça .**残差向量量化（Residual Vector Quantization，Residual VQ）**La taille$k$La taille de la taille$1 \ldots k-1$遗漏的内容──解码器接收所有尺寸嵌入之并产生图像──

Les différents types de VQ sont utilisés pour la formation de la formation de la formation.

### Prévision à la prochaine échelle)

生成模型是变形器, il voit tous les mots de la taille précédente, prédiction de la taille suivante.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引与尺度内空间位置──注意量按量顺序因果,在尺度内部则分块交互:尺度$k$Localisation$(i, j)$Les mots peuvent être concentrés sur la mesure.$1 \ldots k$Tous les mots, y compris la mesure$k$Il n'y a pas de séquence dans la mesure, ni de conséquence dans la mesure, et donc toutes les positions de la mesure sont des prédictions.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $k$, à déterminer à l'avance tous les paramètres, prédiction $z_k$◊ pour le VQ 编码使用交叉损失――结构与GPT相似, 只是序列现在具有尺寸结构

### 生成 (Génération)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$个尺时,生成需要10次 Transformer 前向传播──每次并行产生整个尺度,没有尺度内逐词元自归──256x256 图像需要10次传播,而DiT需要28至50次──

### Pourquoi la prochaine échelle gagne sur la prochaine échelle)

Trois avantages structurels:
1. **由粗到细符合自然图像统计。**Les données de l'image et de la perception visuelle ont des règles de mesure: la structure à faible fréquence est stable et prévisible, les détails à haute fréquence dépendent du contenu à faible fréquence.
2. **尺度内并行生成。**À la différence du GPT, le terme "récord" est utilisé pour désigner un terme qui est un terme qui signifie "récord".
3. **没有生成顺序偏差。**La mesure k 词元能看到全部尺度 k-1;没有左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律 (loi de l'échelle)

Tian等证明 VAR sur ImageNet FID suit une courbe d'agrégation de la loi, similaire à la confolie de GPT. Les paramètres ou la quantité de calcul sont doublés, les erreurs sont réduites de moitié. C'est le premier modèle de production d'images de cette agrégation, comme le modèle de langage.

### Relation avec la diffusion)

VAR et diffusion ont la même approche de compression des données: tout est généré en séquences de problèmes plus faciles à décomposer.

- 扩散: progressivement augmenter le bruit, apprendre à retirer progressivement.
- VAR: progressivement augmenter la résolution, apprendre à prévoir la mesure de la résolution.

Les résultats de la recherche sont les suivants:

```figure
gx-var-next-scale
```

## 动手实现(Cachez-le)

Dans le`code/main.py`Je vais vous dire:
1. Construire un micro-type sur la synthèse des images**多尺度 VQ 分词器**Il y a une autre.
2.  entraînement **VAR 式 Transformer**, execution de la mesure de prédiction.
3. 调用 Transformer 四次(四个尺度)并解码完成采样──
4. L'apprentissage de la mesure de la mesure permet de générer des mouvements à l'intérieur de la mesure.

C'est le jouet de réalisation. L'important est de voir la structure de la mesure et de la mesure.

## 交付成果(Envoyez-le)

本课产生 `outputs/skill-var-tokenizer-designer.md`, pour la conception de plusieurs dimensions: nombre de mesures, proportion de mesures, taille de code, taille de code, partage de décalage, structure de code.

## 练习(Les exercices)

1. **尺度数消融（Scale Count Ablation）。**Utilisez 4 ̊6 ̊8 ̊10 mesures de formation VAR, mesurer la relation entre la qualité de reconstruction et le nombre de fois de propagation auto-retournée.

2. **码本大小（Codebook Size）。**訓練码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**Pour un bon modèle de concentration de mesure de la VAR, la mesure K en est-elle axée sur la position transversale plutôt que sur la position interne de la mesure ?

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**Dans les mêmes tâches de catégorie, le VAR doit être le premier à chaque échelle, dans les résultats de thèse de réapprovisionnement à petite échelle.

5. **文本条件（Text Conditioning）。**扩展 VAR,通过自适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化) comme condition supplémentaire―这是HART方案―文本对齐采样 FID 提高多少?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(Profondir la lecture)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905):VAR 论文, autorité référence
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748):DIT, élargissement par rapport à la ligne de base
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841):VQGAN,VAR Multidimension
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE, séparée
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812):文本条件 VAR
