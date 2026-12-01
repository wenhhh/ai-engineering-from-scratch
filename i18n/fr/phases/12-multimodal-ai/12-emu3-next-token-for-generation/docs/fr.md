# Emu3: pour la génération d'images et de vidéos)

> Emu3(Wang 等人 de BAAI, 2024 9 月) est le résultat de 2024 de l'argument de propagation et de retour avec les différends. Il s'agit d'un seul Llama 式 仅解码器变换器, dans un texte unifié + VQ 图像词元 + 三维 VQ 视频词表, uniquement avec le suivant:

**Type:** Learn
**Languages:** Python, TypeScript（标准库，3D视频分词器数学 + 自回归采样器框架）
**Prerequisites:** 阶段 12 · 11（Chameleon）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 解释为什么Emu3的单损失下一词元目标有效, bien que depuis longtemps on considère que la qualité de l'image doit dépendre de la diffusion.
- 描述三维视频分词器:时空 VQ码本是什么样子,为什么图像块跨越时间──
- Le coût de l'entraînement est de 2,0%, le coût de la formation est de 3,0%, le coût est de 3,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,0%, le coût est de 4,4%.
- Il est également utilisé pour la création de films et de films.

## 问题(Le problème)

Jusqu'en 2024, la tradition croit toujours que la production d'images doit être diffusée. Les thèmes sont: la diffusion d'images perdent trop d'informations, ne peuvent pas être reconstruites; la recouvrement de la même image se produit à nouveau dans des milliers de mots. La diffusion stable, DALL-E 3, Imagen, Midjourney sont utilisés dans une certaine mesure.

Le problème est que le modèle est plus large et plus large que le modèle est plus large.

发表时, cette décision est controversée.

## 概念(Le concept)

### Le jeton ému3

关键是视觉分词器──Emu3 训练定制 IBQ 类分词器(逆瓶量化器,Inverse Bottleneck Quantizer, appartient à SBER-MoVQGAN 家族), chaque mot va réduire sa résolution à 8x8──512×512 图像变成64x64 = 4096 词元,码本大小为 32768──

Le nombre de mots atteint 4 fois le nombre de mots, la taille de code atteint également 4 fois le nombre de mots. La capacité supplémentaire est changée pour une qualité de reconstruction plus élevée.

视频方面,三维 VQ 分词器将将一个时空图像块(4  x 8 x 8 像素)编码为一个整数──4s、8 FPS 片段有32 ;256x256、空间缩减8 倍、时间缩减4 倍时,词元数为 (256/8) * (256/8) * (32/4) = 32 * 32 * 8 = 8,192──

La contribution de l'ému3 réside en ce que nous avons entraîné très bien le

### 单损失训练 (trainage à perte unique)

Emu3 utilise un objectif: prévoir les conditions de travail de l'équipe de formation en utilisant les mêmes méthodes de formation.

训练混合:
- image générée:`<text caption> <image> image_tokens </image>`
- 图像感知:`<image> image_tokens </image> <question> text_tokens`
- 视频生成:`<text caption> <video> video_tokens </video>`
- 视频感知: similaire à la même chose
- 纯文本:标准下一词元预测(NTP)。

模型 de données distribuées 學習何時输出图像词元、何時输出文本词元──在 `<image>`标签后预测 图像词元, dès lors que la capacité de production est née.

### 无分类器引导与温度 (indication de la température et de la direction sans classement)

推理时使用无分类器引导(CFG),自归图像生成会好很多──Emu3 采用它:生成两次,一次使用完整描述,一次使用空描述,再通过引导权重混合未归化分数(Logits,典型 3.0-7.0)──这是扩散使用相同的CFG技巧,被借用到自归场景──

温度(Temperature) très important: trop élevé pour produire une faux ombre, trop faible pour entraîner un effondrement.

### 三个角色,一个模型(Trois rôles, un modèle)

Emu3 offre trois API différentes, mais la couche inférieure est un ensemble de droits:

- Emu3-Gen: génération d'images, saisie de texte, saisie de images
- Emu3-Chat:VQA 和描述,输入图像词元,输出文本──
- Emu3-Étape 2: vidéo génération et vidéo VQA,输入文本或视频,输出文本或视频──

没有任务特定输出头,只是提示词模板不同――使用相同检查点――

### 基准(Périphériques)

根据 Emu3 论文(2024 年 9 月):

- 图像生成:MJHQ-30K FID 超越SDXL(5.4 contre 5.6),GenEval 总体(0.54 contre 0.55,统计上持平),Deep-Eval 综合指标相当──
- 图像感知: dans VQAv2(75.1 contre 81.8) et MMMU(31.6 contre 35.1) sur落后于 LLaVA-1.6, mais dans SEED-Bench、OCRBench 和 ChartQA 上胜出──
- 视频生成:4 秒片段 在 FVD 上可与 Sora 时期公开测试的模型竞争──

Ces chiffres ne sont pas des sources de prévisions, ils ont des gains et des défauts sur différents projets; mais la prédiction est la base de toutes les prévisions, et il y a des raisons de justifier ces prévisions.

### 计算成本 (coût de calcul)

Emu3 est un modèle de 8B 参数. Pour un échantillon de GPU, le Llama-2-7B est utilisé pour une formation préliminaire de 184.000 GPUs.

推理时,Emu3 图每图慢于SDXL:4096 个图像词元、30 tok/s, générer un张 512x512 图像约需要2分钟,而SDXL为2-5秒──推测解码(Spéculative decoding)

### 重要性(Pourquoi cela importe)

Si la prédiction de l'émotion peut s'étendre à la génération d'images qui correspondent à la propagation, alors le chemin du modèle unifié, c'est-à-dire une perte, un réseau de base, un modèle arbitratif, est réalisable.

Le projet de recherche de l'équipe de recherche de l'Institut de recherche et de recherche de l'information (IET) a été lancé en juin 2015 par le groupe de recherche de l'Institut de recherche et de recherche de l'information (IET) et a été publié en juin 2015.

```figure
l5-emu3-next-token
```

## 实际应用(Utilisez-le)

`code/main.py`Construire deux composants de jouets:

- Deux dimensions et trois dimensions VQ: données (résolution, patch, longueur de clip, FPS), calcul des images et des images vidéo
- 带无分类器引导、按温度采样自归图像词元采样器──

La mise en œuvre du CFG est basée sur le programme Emu3, en utilisant le pouvoir de régulation de la combinaison conditionnelle et inconditionnelle de la fraction de régulation non réglementée.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-token-gen-cost-analyzer.md` Il calculait le nombre de mots, le coût de calcul, et choisit Emu3 Famille ou diffusion.

## 练习(Les exercices)

1. Emu3 en 8x8  diminution, pour chaque张 512x512 image générée 4096 词元──计算 1024x1024 和 2048x2048 的对应值──推理延迟会如何变?

2. 阅读 Emu3 第 3.3 节的视频分词器内容──描述三维 VQ 图像块形状,以及为什么它跨越4  x 8x8 像素,而不是单──

3. 无分类器引导权重5.0 et 3.0 Quelles sont les différences visuelles ?`code/main.py`Le processus mathématique intermédiaire

4. 計算 Emu3(8B) dans l'hypothèse de 300B 词元, quel entraînement est plus cher que Stable Diffusion 3 ?

5. L'ému3 sur FID dépasse le SDXL, mais VQAv2 n'est pas comme le VLM spécial.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 下一词元预测（Next-token prediction） | “NTP” | 标准自回归损失：给定 token[0..i] 预测 token[i+1]；分词后适用于每种模态 |
| IBQ 分词器（IBQ tokenizer） | “逆瓶颈量化器” | 一类码本更大（32768+）、重建优于 Chameleon 的 VQ-VAE |
| 三维 VQ（3D VQ） | “时空量化器” | 按时间、行、列索引的码本；一个词元覆盖 4 帧 x 8x8 像素 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 用 gamma 权重混合有条件与无条件的未归一化分数，提升推理图像质量 |
| 统一词表（Unified vocabulary） | “共享词元” | 文本 + 图像 + 视频都来自同一整数空间，模型预测接下来任意模态的词元 |
| MJHQ-30K | “图像生成基准” | 包含 30k 提示词的 Midjourney 质量基准，Emu3 在此报告 FID |

## 延伸阅读(Profondir la lecture)

- [Wang 等人：《Emu3：下一词元预测就是全部所需（Next-Token Prediction is All You Need）》（arXiv:2409.18869）](https://arxiv.org/abs/2409.18869)
- [Sun 等人：《Emu：多模态生成式预训练（Generative Pretraining in Multimodality）》（arXiv:2307.05222）](https://arxiv.org/abs/2307.05222)
- [Liu 等人：LWM（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Yu 等人：MAGVIT-v2（arXiv:2310.05737）](https://arxiv.org/abs/2310.05737)
- [Tian 等人：VAR（arXiv:2404.02905）](https://arxiv.org/abs/2404.02905)
