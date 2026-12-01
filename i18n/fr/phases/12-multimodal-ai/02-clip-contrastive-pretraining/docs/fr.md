# CLIP et Pré-entraînement en langage de vision contrasté)

> Le CLIP de OpenAI (en 2021) prouve une idée suffisante pour soutenir le développement de cinq ans suivants: utiliser uniquement des images de pages Web avec un bruit pour décrire les pertes et les pertes en comparaison, et être en mesure de combiner des codeurs d'image et des codeurs de texte dans le même espace vectoriel.

**Type:** Build
**Languages:** Python, TypeScript（标准库，InfoNCE + sigmoid 损失实现）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

- De l'information mutuelle (en anglais) 推导 InfoNCE 损失, réalisation de la version numérique stable en météo.
- Expliquer pourquoi le sigmoid 成对损失 (sigLIP) peut être étendu à 32768+ de la taille du lot, sans avoir besoin de la plus grande quantité de la collection requise par le softmax.
- 通过构造文本模板`a photo of a {class}`)并对余弦相似度取 argmax,执行 ImageNet 零样本分类──
- Il existe quatre modes de régulation fournis par CLIP / SigLIP:

## 问题(Le problème)

L'équipe de communication de l'image a été créée en 2008 et a été créée en 2008 par le groupe de communication de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l'image de l

网络图像描述数据免费提供了超过10亿个宽松标签的样本. 图片的图片,替代文字是我的狗 Max 在公园里,就带带监督信号:文本描述图像.

La réponse à CLIP est de faire correspondre les images à la tâche de correspondance visuelle. Donnée la série de descriptions contenant N 张图像和 N 条, apprendre à faire correspondre chaque image dans un N-1 perturbation.

L'implantation de l'espace peut dépasser les objectifs de CLIP. L'implantation de l'imageNet est donc efficace, car l'implantation de photos d'un chat est proche de celles qui n'ont jamais été clairement marquées pour un chat. Cette idée a donné naissance à chaque image de chat en 2026.

## 概念(Le concept)

### 双编码器 (Le double encodeur)

CLIP Il y a deux tours:

-  image codeur `f`:ViT ou ResNet, pour chaque image de sortie d'une D 维向量。
- 文本编码器 `g`: petit changeur, pour chaque description en sortant un D 维向量

Les deux tours seront classées en unités de longueur.`cos(f(x), g(y)) = f(x)^T g(y)`Il y a une autre.

对于含 $N$个(图像、描述) pour les lots, la construction de la forme est`(N, N)`La même chose.`S`- Le numéro de la liste:

```math
S[i, j] = \cos(f(x_i), g(y_j)) / \tau
```

Parmi eux `tau`C'est possible à apprendre la température.

### L'informationNCE 损失(perte d'informationNCE)

CLIP pour la ligne et la ligne utilisant la ligne de référence:

```
loss_i2t = CE(S, labels=identity)     # each image's positive is its own caption
loss_t2i = CE(S^T, labels=identity)   # each caption's positive is its own image
loss = (loss_i2t + loss_t2i) / 2
```

C'est le cas de l'InfoNCE. La faible maxime de l'interface. La correspondance de chaque image avec sa description est plus élevée que la totalité des autres descriptions de la série.

### 温度(Temperature)

`tau`控制 softmax   程度$\tau$→ Répartition de l'équipement de production de mines$\tau$→ Répartition de l'enseignement, tout le monde contribue à la formation.$\log(1/\tau)$,并 effectuer des coupures pour éviter le choc.$\tau$, pour la mise en œuvre des changements de position.

### Pourquoi le sigmoïde est meilleur, SigLIP)

Softmax 需要同步完整的相似度矩阵──在分布式训练中, il faut rassembler chaque emplacement dans chaque copie, puis calculer softmax──通信量对进程总数 (世界规模)呈二次增长──

SigLIP Utilisation par élément sigmoïde 取代软max:对每一对 `(i, j)`, les pertes à la correspondance sont-elles correspondantes à la classe 2 de la ligne de l'angle ?, les autres sont toutes classées négatives ?, les pertes sont:

```math
L = -\frac{1}{N} \sum_{(i, j)} \Big[ y_{ij} \log \mathop{\mathrm{sigmoid}}(S[i,j]) + (1-y_{ij}) \log \mathop{\mathrm{sigmoid}}(-S[i,j]) \Big]
```

Je suis`i == j`, `y_ij = 1`Il est nécessaire de collecter l'ensemble des données, chaque GPU calculant les blocs de données et les demandes. SigLIP 2 peut être étendu à un coût réduit à 32k-512k de volume, tandis que CLIP doit augmenter la communication en proportion.

### 零样本分类(Classification à tir zéro)

给定 N 个类别名称,为每类构建一个文本模板:

```
"一张{class}的照片"
```

Utilisez un codeur de texte dans chaque modèle, un codeur d'image dans l'image.

提示词模板很重要──CLIP Originis论文对每个类别使用80个模板(普通、艺术、照片、绘画等),并对嵌入取平均,使ImageNet表现提升3个百分点──现代用法通常选择一个两个模板──

### 线性探测与微调(Probes de détection et de réglage fin)

零样本是基线――线性探测(Linear probe, c'est-à-dire une classe de formation à l'objectif à un niveau de ligne) sur les tâches de domaine est supérieure à zero样本――

### SigLIP 2: NaFlex et caractéristiques denses)

SigLIP 2(2025)
- NaFlex: un modèle unique pour traiter la largeur et la résolution de la taille.
- Une meilleure division et une profondeur d'estimation des caractéristiques de densité, en vue de l'utilisation dans le VLM comme réseau de connexion de la structure.
- 多语言: utiliser 100+ 种语言训练, tandis que CLIP 仅使用英语──
- La taille des paramètres atteint 1B, tandis que le CLIP maximal est de 400M.

En 2026 ouverte dans le VLM, SigLIP 2 SO400m/14 est la cible de la formation standard.

### 模型家族:ALIGN、BASIC、OpenCLIP、EVA-CLIP(ALIGN, BASIC, OpenCLIP, EVA-CLIP)

ALIGN(Google,2021): similaire à CLIP, de 1,8 B pour les données, 90% avec bruit, prouvant que les données bruyantes peuvent être étendues.

### 零样本上限 (Le plafond de tir zéro)

La limite de performance de l'imageNet 零 sample de CLIP 类模型 est d'environ 76% (environ 76%).

```figure
multimodal-fusion
```

## 实际应用(Utilisez-le)

`code/main.py`实现:

1. 玩具双编码器(basée sur les caractéristiques d'image de hash 文本字符特征),让你不用呆呆就能观察InfoNCE的形态──
2. 純 Python InfoNCE 损失(通过日记-sum-exp 保证数值稳定)
3. Il est utilisé pour la comparaison de sigmoïdes.
4. 零样本分类流程: calcul avec un groupe de textes

运行它并观察损失曲线──绝对数值来自玩具示例,但曲线形态与真实CLIP 训练器的输出一致──

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-clip-zero-shot.md` Donner un ensemble d'images (à travers des chemins) et des listes de catégories cibles, il utilise CLIP 模板 pour construire un texte de suggestion, par exemple avec un point de contrôle de déclaration`openai/clip-vit-large-patch14`) est inséré dans les deux côtés, et retourne avec le top-1 / top-5 du ratio de similitude 预测── cette compétence refuse de juger des catégories en dehors de la liste de mots de suggestion──

## 练习(Les exercices)

1. Le calcul d'un calcul de 4 pour les lots d'échantillons de l'InfoNCE. Construire une matrice de similitude 4x4 , calculer la softmax, extraire le contour de la ligne, calculer le transfert.

2. SigLIP à l'extérieur de la température`b`- Le numéro de la liste:`S'[i,j] = S[i,j]/tau + b`◊ lorsque les classes sont gravement déséquilibrées (en moyenne, les échantillons négatifs sont plus élevés que les échantillons réels)`b`Il est donc possible de faire une demande de règlement.

3. 构建猫狗零样本分类器──尝试两个提示词模板:`a photo of a {class}`et `a picture of a {class}`◊ Le taux de précision de mesure sur 100 张测试图像―― est l'intégration de modèles supérieure à celle d'un seul modèles?

4. 計算 512  GPU 量 32k 时软max InfoNCE et sigmoid 成对损失通信成本──哪种按 $O(N)$扩展, selon $O(N^2)$Il est également possible de faire une demande de règlement.

5. 阅读 OpenCLIP 缩放定律论文(arXiv:2212.07143,Cherti 等人) ⋅ Selon le diagramme Répondre à son data缩放结论:

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| InfoNCE | “对比损失” | 对批次相似度矩阵计算交叉熵；每项的正样本是其配对项，其余全部是负样本 |
| Sigmoid 损失（Sigmoid loss） | “SigLIP 损失” | 逐对二元交叉熵；无需 softmax 或全收集，在分布式训练中可低成本扩展 |
| 温度（Temperature） | “tau” | 在 softmax/sigmoid 前缩放未归一化分数（Logits）的标量；控制分布的尖锐程度 |
| 零样本（Zero-shot） | “无需微调的分类” | 使用文本提示词构建类别嵌入，按余弦相似度分类；不对目标类别训练 |
| 提示词模板（Prompt template） | “一张……的照片” | 包围类别名称的文本框架；影响零样本准确率 1-5 个百分点 |
| 双编码器（Dual encoder） | “双塔” | 一个图像编码器 + 一个文本编码器，输出位于共享 D 维空间 |
| 难负样本（Hard negative） | “难以区分的干扰项” | 与正样本足够相似、模型必须努力才能分开的负样本 |
| 线性探测（Linear probe） | “冻结 + 一层” | 只在冻结特征之上训练线性分类器；衡量特征质量 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 不经缩放就接收任意宽高比和分辨率图像的能力 |
| 温度缩放（Temperature scaling） | “对数参数化的 tau” | CLIP 将 `log(1/tau)` 参数化以改善梯度行为；通过截断防止坍塌到接近零的 tau |

## 延伸阅读(Profondir la lecture)

- [Radford 等人：《从自然语言监督中学习可迁移的视觉模型（Learning Transferable Visual Models From Natural Language Supervision）》（arXiv:2103.00020）](https://arxiv.org/abs/2103.00020)Le projet de loi de la Commission européenne sur les droits de l'homme
- [Zhai 等人：《语言图像预训练的 Sigmoid 损失（Sigmoid Loss for Language Image Pre-Training）》（arXiv:2303.15343）](https://arxiv.org/abs/2303.15343)Je suis un homme.
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786):多语言 + NaFlex。
- [Jia 等人：ALIGN（arXiv:2102.05918）](https://arxiv.org/abs/2102.05918): utilisation de l'expansion des données du réseau avec le bruit
- [Cherti 等人：《对比式语言图像学习的可复现缩放定律（Reproducible scaling laws for contrastive language-image learning）》（arXiv:2212.07143）](https://arxiv.org/abs/2212.07143):OpenCLIP 缩放定律──
