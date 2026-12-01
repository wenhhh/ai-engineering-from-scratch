# Flamingo avec utilisé pour peu de modèles VLM de l'entrée contrôlée

> Flamingo de DeepMind (en 2022) a fait deux choses à la première place: prouver qu'un seul modèle peut traiter des images, des vidéos et des séquences de texte en toute logique; prouver que VLM peut apprendre dans le texte ci-dessus, en donnant trois groupes de images, des exemples de quelques exemples, sans aucune étape de degré, pour pouvoir générer de nouvelles images.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，门控交叉注意力 + Perceiver 重采样器演示）
**Prerequisites:** 阶段 12 · 03（BLIP-2 Q-Former）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 解释门控交叉注意力如何通过 tanh(gate) = 0, en débutant en conservant结 LLM's文本能力──
- 理 Perceptor 重采样器: 通过交叉注意力将 N 个图像块转换为固定 K 个潜在查询──
- 描述 Flamingo 如何通过尊重图像位置的因果掩码处理交错图文序列──
- 复现少样本多模态提示词结构:3 个图像描述示例,随后是等待查询图像──

## 问题(Le problème)

BLIP-2 va mettre en place 32 mots visuels pour les inserts de l'LLM. Ceci s'applique à chaque phrase de la phrase une image. Mais si vous voulez faire entrer * plusieurs images avec le texte, par exemple, c'est l'image A, décrissez-la; c'est l'image B, décris-la; maintenant c'est l'image C, décris-la, comment ?

La réponse de Flamingo est de ne pas changer complètement le flux de l'entrée de l'EML. Dans les blocs de l'EML déjà existants, l'entrée de l'EML est toujours conforme à la formation. Chaque couple de blocs de l'EML, le texte passe également par un nouveau niveau de contrôle de la qualité de l'image.

Flamingo répond à la deuxième question: comment traiter la quantité d'images variables dans chaque phrase de l'expression ? Utilisez le percepteur: un petit module de concentration de concentration de croisement, recevoir un nombre arbitratif de blocs d'images, et chaque image génère un nombre fixe de sous-entendus visuels. Le volume augmente avec la quantité d'images, mais chaque phrase de texte ne lit que la sous-entendance d'une seule image, donc peu importe la quantité d'images contenues dans chaque phrase de l'expression, les formes que vous voyez dans la concentration de croisement sont les mêmes.

## 概念(Le concept)

### Le LLM congelé

Flamingo de Chinchilla 70B LLM 起步──全部 70B 权重保持不动,既有文本自注意力和前网络(FFN) fonctionnement normal──

### Prise de contrôle des données

Pour chaque image dans le langage, ViT 生成 $N$个图像块词元──Percepteur 重采样器具有固定 $K$个可学习潜在向量(Flamingo utiliser $K=64$)■ Chaque bloc de travail comprend deux étapes:

1. 交叉注意力:$K$个潜在向量关注 $N$个图像块词元(Q de potentiel de l'échantillon, K/V de l'image du bloc)
2.  potentiel de l'auto-attention interne + FFN。

Après avoir passé 6 blocs de travail, peu importe le nombre d'images produites, l'exportation est totale.$K=64$个 1024 维视觉词元──224x224 图像(196 个图像块) et 480x480 图像(900 个图像块) ont été produits 64 个重采样词元──

Pour les vidéos, les échantillons sont utilisés en temps réel: chaque image génère 64 volumes potentiels, position de temps, codeur de temps, et différenciation de modèle.$t=0$Avec $t=N$完整视频变成 $T \cdot 64$Je suis un homme de bien.

### 门控交叉注意力(Attention croisée par voie de porte)

Dans le cadre de la formation en droit, chaque$M$层(Flamingo 使用 $M=4$) insérer un nouveau bloc de contrôle de la porte:

```
x_after_llm_block = llm_block(x_before)
cross = cross_attn(x_after, resampler_output)
gated = tanh(alpha) * cross + x_after
x_before_next_block = gated
```

- `alpha`Il est initialement classé à zéro.
- `tanh(0) = 0`, par conséquent, la contribution des branches de contrôle de la démarrage est de zéro.
- Avec moi .`alpha`偏离零,交叉注意力贡献平滑增大──
- Résiduel connexion) signifie que même si la porte est complètement ouverte, elle ne couvrira pas le texte de la LLM, elle ne fera que y ajouter de l'information visuelle.

C'est le choix le plus important de Flamingo: les conditions visuelles sont ajoutées à la mise en place et à la mise en œuvre, et le 0e pas de Flamingo est le Chinchilla 70B complet pour l'entrée de texte pur.

### Utilisation de l'interface de l'entrée (en utilisant l'interface de l'interface de l'interface)

Dans les expressions de type "image" et "image" de type "image" et "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" ou "image" de type "image" " , chaque texte "image" est "image" ou "image" de type "image" en référence à "image" ou "image" en référence à "image" ou "image" en référence à "image" en référence à "image" ou "image" en référence à "image" en référence à "image" en référence à "image" en référence à "image" en référence à "image" en référence à "image" comme "image" en référence à "image" en "image" en référence à "image" en " " "image" en " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "`t`Je suis en train de faire une photo.`i_t`Les mots sont les mêmes.`i_t`est position `t`之前最近的图像), de toutes les autres images, les mots sont cachés.

### 上下文内少样本学习(En contexte, peu de coups d'épaule)

Flamingo 提示词如下:

```
<image1> 一张猫的照片。 <image2> 一张狗的照片。 <image3> 一张
```

                                                                                                                                                                                                                                                              

### 训练数据(Données de formation)

Flamingo utilise trois données:

1. Le site Web MassiveMultiModalM3W (M3W):43M 个包含交错图文的网页,重建阅读顺序──
2. Parmi les autres, il y a aussi des images et des textes.
3. Vidéo-Texte Couples ((VTP):27M 个短视频片段──

OBÉLICS(2023) est un modèle de formation en flamingo.

### OpenFlamingo et Otter

OpenFlamingo(2023) est ouvert à nouveau. La même structure: 结 LLaMA ou MPT 上的感知器 重采样器 + 门控交叉注意力──提供 3B、4B、9B 检查点──由于基础 LLM 更小、数据更少,质量落后于 Flamingo──

Otter(2023) basé sur OpenFlamingo, dans le groupe de données MIMIC-IT, effectuer des instructions de mise en forme (Minute), indiquant que l'attention du contrôle de la communication est également applicable à l'instruction de suivi.

### Les descendants

- Idéfics / Idéfics2 / Idéfics3: Hugging Face's门控交叉注意力谱系,逐步简化(Idefics2 去掉重采样器,改用带自适应池化的直接图像块词元)
- De Flamingo à Chameleon: jusqu'en 2024, de nombreuses équipes se sont tournées vers la fusion précoce (Fusion précoce, 12.11); dans le cadre de la production de la requête, l'attention pour la mise en œuvre du Flamingo est toujours en cours.
- Gémeaux de la Flexibilité: conceptuellement hérité de la Flexibilité du format Flamingo, mais le mécanisme spécifique appartient à la propriété de l'information.

### Comparé à BLIP-2

| | BLIP-2 | Flamingo |
|---|---|---|
| 视觉桥接器 | 输入处使用一次 Q-Former | 每隔 M 层使用门控交叉注意力 |
| 视觉词元 | 每图 32 个 | 每图、每个交叉注意力层 64 个 |
| 冻结 LLM | 是 | 是 |
| 上下文内少样本能力 | 弱 | 强，是论文核心 |
| 交错输入 | 无原生支持 | 支持，是设计目标 |
| 训练数据 | 130M 对 | 约 2.1B 对 + 27M 视频片段 + 43M 交错网页 |
| 参数量 | 训练 188M | 训练约 10B（交叉注意力层） |
| 计算量 | 8 个 A100 上数天 | 数千 TPUv4 上数周 |

预算有限的单图 VQA 选择 BLIP-2──交错输入、少样本或多图像推理选择 Flamingo/Idefics2──

```figure
cross-attention-fusion
```

## 实际应用(Utilisez-le)

`code/main.py`演示:

1. Utilisation de 8 个可学习潜在向量处理 36 个模拟图像块词元的感知器 重采样器(纯Python 交叉注意力)
2. 门控交叉注意力步骤:`alpha = 0`→ 输出等于输入 (LLM 不变); ensuite `alpha = 2.0`→ 混入视觉贡献──
3. 交错掩码构建器,为(图像 1)(文本 1)(图像 2)(文本 2)序列生成二维注意力掩码。

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-gated-bridge-diagnostic.md` Donner une configuration de VLM (ou utiliser un échantillon de poids), il identifie les éléments du schéma Flamingo et explique les stratégies.

## 练习(Les exercices)

1. 计算 Flamingo-9B 的视觉参数:9B LLM + 1.4B 门控交叉注意力层 + 64M 重采样器── entraînement Paramètres représentent la proportion de l'ensemble des paramètres est combien?

2. Utiliser PyTorch pour réaliser les délais de contrôle`y = tanh(alpha) * cross + x` À travers des expériences`alpha=0`时,初始化阶段严格满足 `y==x`Il y a une autre.

3. 阅读OpenFlamingo 第 3.2 节(arXiv:2308.01390), comprendre chaque phrase de la proposition de la quantité d'images différente, comment traiter un lot de nombreuses images.

4. Pourquoi le Flamingo est-il un groupe de personnes qui se concentrent uniquement sur les images précédentes plutôt que sur toutes les images précédentes ?

5. 上下文内少样本:为一个新弗拉明戈 变体构建提示词,包含4 个图像 → 图像的示例――描述当示例数从0 变为8 时预期的准确率变化模式――

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Perceiver 重采样器（Perceiver resampler） | “固定潜在向量交叉注意力” | 从可变数量输入图像块生成固定 K 个词元的模块 |
| 门控交叉注意力（Gated cross-attention） | “Tanh 门控桥接器” | 残差层 `y = tanh(alpha)*cross + x`，alpha 可学习，初始化为 0 |
| 交错输入（Interleaved input） | “混合序列” | 图像和文本按阅读顺序自由混合的提示词格式 |
| 冻结 LLM（Frozen LLM） | “没有 LLM 梯度” | 文本 LLM 的权重不更新，只训练重采样器 + 交叉注意力层 |
| 少样本（Few-shot） | “上下文内示例” | 在提示词中给出少量（图像、答案）对，模型无需微调就能泛化 |
| OBELICS | “交错网页语料” | 包含 141M 个网页的开放数据集，图像和文本按阅读顺序排列 |
| Chinchilla | “70B 冻结基座” | Flamingo 冻结的文本 LLM，来自 DeepMind 的 Chinchilla 论文 |
| 门控调度（Gate schedule） | “alpha 如何变化” | 训练过程中交叉注意力门打开的速率 |
| 交叉注意力频率（Cross-attn frequency） | “每隔 M 层” | 门控交叉注意力块的插入频率，Flamingo 使用 $M=4$ |
| OpenFlamingo | “开放复现” | MosaicML/LAION 的 3-9B 开放检查点，与 Flamingo 架构相同 |

## 延伸阅读(Profondir la lecture)

- [Alayrac 等人：Flamingo（arXiv:2204.14198）](https://arxiv.org/abs/2204.14198): original论文──
- [Awadalla 等人：OpenFlamingo（arXiv:2308.01390）](https://arxiv.org/abs/2308.01390): ouverture de la réécriture
- [Laurençon 等人：OBELICS（arXiv:2306.16527）](https://arxiv.org/abs/2306.16527)Il est également un des principaux acteurs de la société.
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795): 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构: 架构:
- [Li 等人：Otter（arXiv:2305.03726）](https://arxiv.org/abs/2305.03726)Il a été remplacé par un autre Flamingo.
- [Laurençon 等人：Idefics2（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246): Flamingo 方法的现代简化──
