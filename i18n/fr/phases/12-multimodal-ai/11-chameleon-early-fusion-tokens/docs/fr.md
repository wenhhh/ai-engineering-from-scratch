# Chameleon et les modèles multimodels à fusion précoce uniquement avec des jetons de chamelion)

> Jusqu'à présent, chaque VLM a séparé les images du texte. Les mots visuels proviennent du codeur visuel, via le projecteur, à nouveau dans le LLM.

**Type:** Build
**Languages:** Python, TypeScript（标准库，VQ-VAE 分词器 + 交错解码器）
**Prerequisites:** 阶段 12 · 05、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- 解释为何共享词表 + 单一损失会改变模型的能力──
- 描述 VQ-VAE 如何将图像分词为兼容变换器下一词元目标的离散序列──
- Pour le faire, il faut savoir comment faire pour se faire un bon choix.
- Comparer le Chameleon avec le Q-Former 方法 de BLIP-2, décrivez leur situation d'utilisation.

## 问题(Le problème)

基于适配器的VLM(LLaVA、BLIP-2、Qwen-VL) va voir le texte et l'image en tant que différentes choses.`embed(text_token)`, images passées `visual_encoder(image) → projector → ... pseudo_tokens` Le modèle a deux voies d'entrée, en milieu de route.

Cela a trois résultats:

1. LLM ne peut recevoir que des images, ne peut pas exporter des images.
2. 混合模态文档 (exemple: 文章中交替出现的段落和图像) est difficile à traiter, il faut résoudre plusieurs modes d'entrée ou de génération en dehors du modèle.
3. Les mots visuels et les mots littéraires sont situés dans différentes régions de l'espace caché, ce qui provoque des problèmes de coordination.

Chameleon refusait cette prémisse: l'image est une séquence de mots dispersés dans le tableau de partage.

## 概念(Le concept)

### 作为图像分词器的 VQ-VAE(VQ-VAE comme jeton d'image)

分词器是向量量化变分自编码器 (VV) ⋅

- 编码器:CNN + ViT,将图像映射为空间特征图,例如 32x32 个 256 维特征──
- 码本(Codebook): contient K 个向量的可学习词表(Chameleon 使用 8192), également pour 256 维──
- Quantisation: pour chaque caractéristique spatiale, selon L2 距离查找最近码本条目, avec un nombre entier d'indices pour remplacer les caractéristiques continues。
- 解码器:将量化特征转换回像素的CNN.

訓練采用 VAE 重建损失 + 承诺损失(Loss of commitment) + 码本损失──码本索引构成图像的离散字母表──

Dans le chaméléon, un seul tableau change en 32*32 = 1024 mots, prenant de la taille à 8192 mots, pour les mettre dans le même espace.

### 共享词表(Le vocabulaire partagé)

Chaque mot possède un unique ID. L'entrée de chaque ID est une image de l'image de l'image.

Il est important de se séparer .`<image>`Avec `</image>`标签包围图像词元序列──生成时,如果模型输出 `<image>`, Download Software déjà savoir ensuite 1024 个词元是 VQ 索引, devrait être envoyé à la décodeur 染像素

### 混合模态生成(Génération de la modalité mixte)

推理就是共享词表中的下一词元预测──提示词示例:画一只猫并描述它──Chameleon 输出:

```
<image> 4821 1029 2891 ...（1024 个图像词元）</image>
猫是橘色的，坐在窗台上……
```

模型自选择序列:可能先图像后文本、先文本后图像,或交错输出── utiliser le même décodeur et la même perte──

En comparaison, l'adaptateur VLM ne peut générer que du texte.

### 训练稳定性:QK-Norm、随机失活、LayerNorm 顺序(Stabilité de formation  QK-Norm, décrochage, commandement de LayerNorm)

Les entraînements de fusion à grande échelle sont instables.

- QK-Norm: Avant de commencer à appliquer des techniques de recherche et de projection, plusieurs modèles de conception utilisent cette technique.
- 随机失活位置──每次残差相加后都应用随机失活, non seulement attention et MLP 后──图像词元梯度可能占主导地位时,需要更强正则化──
- LayerNorm 顺序──残差分支采用标准的 Pre-LN, et sur le dernier bloc de saut de connexion augmenter de plus en plus LN, stabiliser le dernier niveau de gradient流──

 sans ces techniques,34B 参数 Chameleon 训练曾经在多个检查点发散;加入后才收──

### 分词器重建上限(Le plafond de reconstruction du jeton)

VQ-VAE est une image perdue.

Le groupe de travail est un groupe de travail qui a été créé pour la production de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la qualité de la

### Le chameau et le BLIP-2 / LLaVA

Chameleon ([[frère fusion,共享词表):
- Une perte, un déchiffreur.
- Produit et production
- Le mot décide de la qualité.
- 成本高: Chaque image produite sur le chemin de la conception nécessite un VQ-VAE 解码器.

BLIP-2 / LLaVA(晚期融合,独立双塔):
- 输入视觉, seulement sortir du texte.
- 复用预训练 LLM。
- Comprendre les tâches ne sont pas limitées.
- 成本低:单次前向传播。

按任务选择──需要图像生成时,选择Chameleon 家族;只需理解时,适配器 VLM 更简单,也复用更多预训练计算──

### Fuyu et AnyGPT

Fuyu(Adept,2023) est un procédé relatif: complètement sauter le codeur de visuel indépendant, mettre les blocs d'image originaux comme des mots, passer par LLM 输入投影送入, pas utiliser分词器──比 马利昂 简单, mais avoir perdu la capacité de partage des mots, de se faire passer pour des mots.

En 2024, le Chameleon s'étendra à quatre modèles: texte, images, voix, musique, etc.

```figure
vq-codebook
```

## 实际应用(Utilisez-le)

`code/main.py`构建玩具端到端早期融合模型:

- 微型 VQ-VAE 式量化器,将 8x8 图像块映射为码本索引(K=16)。
- 共享词表:文本 ID 0..31 + 图像 ID 32..47 + 分隔符 48、49。
- 玩具自归解码器 (二元组表), dans la synthèse description + 图像词元序列上训练──
- 采样循环, selon les suggestions

Le code est prêt à changer le changement de machine pour garder très petit, utilisez le 2e groupe, vous pouvez suivre le signal du bout au bout.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-tokenizer-vs-adapter-picker.md`◊ donner un produit spécifique ((( seulement comprendre, ou comprendre + 生成) 、 besoin de qualité d'image et de budget de coûts, il choisit entre Chameleon familière ((époque de fusion) et LLaVA familière ((époque de fusion) et utilise des règles d'expérience quantitative pour expliquer les raisons。

## 练习(Les exercices)

1. Chameleon utilise K=8192 个码本条目,每张 512x512 图像 1024 词元──estimation relative à 24 bits RGB 图像的压缩率──有损吗?损失多少?

2. 4K 图像(3840x2160) Dans la même densité VQ-VAE  densité, combien d'images sont produites ?

3. Utiliser Python purement pour réaliser la norme QK-Norm. Donnez-moi 64 questions et clés, montrant les points de la norme LayerNorm avant et après. Pourquoi est-ce important de contrôler la longueur de profondeur ?

4. Le thème de l'exercice de stabilité du chameau, section 2.3

5. 扩展玩具解码器, selon le langage pur du texte, générer un modèle mixte de réponse.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 早期融合（Early fusion） | “统一词元” | 从第一步起，图像转换为与变换器共享词表的离散词元 |
| VQ-VAE | “图像分词器” | CNN + ViT + 码本，将图像映射为变换器可以预测的整数索引 |
| 共享词表（Shared vocabulary） | “一本词典” | 覆盖文本 + 图像 + 模态分隔符的统一词元 ID 空间 |
| QK-Norm | “注意力稳定器” | 在查询和键点积前应用 LayerNorm，防止范数爆炸 |
| 混合模态生成（Mixed-modality generation） | “文本 + 图像输出” | 在一次过程中自主生成交错文本和图像词元的推理 |
| 码本大小（Codebook size） | “K 个条目” | VQ-VAE 可量化到的离散向量数量，权衡压缩与保真度 |
| 分词器上限（Tokenizer ceiling） | “重建极限” | 解码 VQ 词元能达到的最佳 PSNR，限制模型图像质量 |

## 延伸阅读(Profondir la lecture)

- [Chameleon 团队：《Chameleon：混合模态早期融合基础模型（Mixed-Modal Early-Fusion Foundation Models）》（arXiv:2405.09818）](https://arxiv.org/abs/2405.09818)
- [Aghajanyan 等人：CM3（arXiv:2201.07520）](https://arxiv.org/abs/2201.07520)
- [Yu 等人：CM3Leon（arXiv:2309.02591）](https://arxiv.org/abs/2309.02591)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Adept：Fuyu-8B 博客（adept.ai）](https://www.adept.ai/blog/fuyu-8b)
