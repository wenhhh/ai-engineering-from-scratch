# Transfusion: un changement de machine dans un seul transformateur)

> Chameleon et Emu3 Total mise à part pour les mots. Ils sont efficaces, mais quantifier.

**Type:** Build
**Languages:** Python, TypeScript（标准库，MNIST 规模玩具问题上的双损失训练器）
**Prerequisites:** 阶段 12 · 11（Chameleon）、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## Objectifs d'apprentissage)

-  Connexion sur un réseau de base sur deux types de changeurs de perte: NTP du texte et erreur de dispersion moyenne du bloc d'image (MSE) 
- Expliquer pourquoi l'attention entre les blocs d'image et les mots de texte est une vraie option de masque.
- Comparer la complexité du code au transfusion des images continuelles et à la perte de diffusion, ainsi que le Chameleon des images dispersées et au NTP.
- Pour les contributions de MMDiT: chaque bloc utilise un modèle de poids spécifique, pour faire un effort commun dans le flux de déficit.

## 问题(Le problème)

Les arguments de séparation et de séparation sont plus courants que les arguments de séparation et de séparation.

Chameleon / Emu3 选择离散: une perte, une construction, mais l'image est garantie par un nombre limité de mots.

扩散模型选择连续: image quality excelle, mais avec LLM est un modèle indépendant, nécessite un projet de régulation du bruit complexe, ne peut pas non plus être intégré dans la production de texte.

Transfusion 问:能否兼得? garder l'image连续, encore seulement entraîner un modèle, deux types de perte combinées à la même échelle de étapes.

## 概念(Le concept)

### L'architecture à deux pertes)

单单单解码器变换器处理的序列 contient:

- 文本词元:离散, provenant du BPE 词表──
- 图像块:连续的16x16 像素块, via linear emplacement projection jusqu'à dimension cachée, avec ViT 编码器输入相同──
- `<image>`et `</image>`标签,标记连续图像块所在位置──

Avant de diffuser une fois, perdus selon les mots choisir l'un des deux sortes:

- 文本词元:在词表未归一化分数(Logits)头上计算标准交叉──
- 图像块: en calculant la perte de propagation sur les blocs d'image en continu, prédiction de chaque bloc est ajouté au bruit.

梯度流过共享变换器主体,两种损失同时改进共享权重──

### Attention masque: texte causal + image bidirectionnelle)

文本词元必须保持因果性, ne peut pas se concentrer sur le futur文本, sinon le professeur obligatoire (Professeur forçant) va manquer de fonctionnement.

掩码如下:

```
M[i, j] = 1 if:
  (i is text and j is text and j <= i)   # causal for text
  OR (i is image and j is image and same_image_block(i, j))   # bidirectional within image
  OR (i is text and j is image and j < i)   # text attends to images that closed before it
  OR (i is image and j is text and j < i_image_start)   # image attends to preceding text
```

訓練与推理时实现为块三角掩码 (masque triangulaire à bloc)

### 变换器内部的扩散损失(perte de diffusion à l'intérieur du transformateur)

扩散损失是标准做法: donner un bloc d'image à un bloc de bruit, exiger un modèle de prédiction du bruit (ou égal prix de prédiction de la taille d'un bloc d'image)  La version de transfusion utilise un flux de correspondance, prédiction de la taille du bruit à la taille de la vitesse du champ de vitesse (Velocity field) 

訓練時:
1. Pour chaque image$x_0$, à chaque fois que le temps passe .$t$Il y a une autre.
2. - Je suis un peu bruyante .$\epsilon$, calcul $x_t = (1-t) \cdot x_0 + t \cdot \epsilon$, est la valeur de l'intégration de la ligne correspondante.
3. 变换器预测  référencement$v_\theta(x_t, t)$Le dépôt de la commission$\text{loss} = \mathop{\mathrm{MSE}}(v_\theta(x_t, t), \epsilon - x_0)$Il y a une autre.
4. Avec le texte de la même séquence, la perte de NTP est réciproque.

推理时生成方式为:
- 文本词元:标准自归采样──
- 图像块: précédentes pages de texte 词元为条件, execute la diffusion 样式循环, typiquement 10-30 步

### MMDiT: Diffusion stable 3 的变体(MMDiT: Variante de diffusion stable 3)

La diffusion stable 3 (Esser 等人,2024 年 3 月) et la transfusion 前后相近地 ont introduit un modèle de diffusion de plusieurs modes.

MMDiT principale distinction:

- Chaque bloc de modèles a un poids spécifique. Chaque bloc de changeur est composé de textes et d'images.
- 整流流(Réctifié flux) 训练──一种具体流匹配变体,采样方法明确,数学比DDPM 简单──
- △MMDiT est le réseau de base de SD3, avec 2B et 8B 参数 version; Transfusion 论文扩展到7B。

Les deux tendances sont les mêmes: un changeur fonctionne sur le texte NTP, en continu sur l'image indiquant la diffusion du fonctionnement.

### Pourquoi ça bat le style du chameau ?

 Continuous diffusion et dispersion NTP dans la production d'images La différence de masse peut être mesurée.

- 7B 参数时,FID par rapport à la taille du chameau 式模型好 3-5 点──
- 无需训练分词器,图像编码器更简单: projection de ligne à dimension cachée, identique à ViT 输入层――
- 推理可并行去噪图像块,而自归图像词元不行──

缺点是输血为双损失模型, entraînement动态更难控制;;

### 后续发展(Ce qui est en aval)

Janus-Pro (l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de l'écriture de la série de l'écriture de l'écriture de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de l'écriture de la série de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de la série de l'écriture de l'écriture de la série de l'écriture de l'écriture de la section de la section de la section de la section de la

Le modèle de production de source fermée capable de produire des images originales peut adopter un certain type de succession de la famille, mais son architecture n'est pas publique, donc tout ce genre de propos est une conjecture.

```figure
cfg-guidance-scale
```

## 实际应用(Utilisez-le)

`code/main.py`Dans le domaine de la construction de jouets en mini-type MNIST Transfusion:

- 文本描述是描述数字0-9的短整数序列──
- L'image est 4x4
- Un projet de mise en ligne en charge de changement de couleur; texte en charge de la NTP perte, avec un bloc d'image bruyante en charge de la MSE perte¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- L'entraînement de cycle de calcul des pertes, l'attention cache une évidence de donner.
- Une présentation masquée se déroule en texte, image, séquence de texte imprimé en bloc.

Le changement est un jouet, le vrai livraison est un double mode de connexion perdue, une attention cachée à la construction et au cycle de la conception.

## 交付成果(Envoyez-le)

本课交付 `outputs/skill-two-loss-trainer-designer.md`◊ donner une nouvelle formation de mode ◊ 文本 + 图像、文本 + 音频、文本 + 视频), il conçoit deux modes de perte de poids: perte de poids ∙ masquerode shape ‧ partage avec un modèle spécifique de bloc, et marque la réalisation de risque ◊

## 练习(Les exercices)

1. 70% des données de formation de modèle de transfusion sont pour le texte, 30% pour les blocs d'images.

2. Pour la séquence `[T, T, <image>, P, P, P, P, </image>, T]`实现块三角掩码, sera chaque élément marqué par 0 ou 1

3. MMDiT 具有模态特定QKV 权重── par rapport à Transfusion 完全共享的变换器, cela augmente combien de paramètres?

4. Il est également possible de trouver des informations sur les différents types de données.`<image>`后, pour 256 blocs d'image, 20 étapes de diffusion.

5. 阅读 SD3 论文第 3 节──描述整流流,以及为什么它比DDPM使用更少推理步骤收──

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 双损失训练（Two-loss training） | “NTP + 扩散” | 同一变换器在同一梯度步骤中优化文本词元交叉熵和连续图像块 MSE |
| 流匹配（Flow matching） | “整流流” | 预测从噪声到干净数据速度场的扩散变体，数学比 DDPM 简单 |
| MMDiT | “多模态 DiT” | Stable Diffusion 3 架构：联合注意力、模态特定 MLP 与归一化 |
| 块三角掩码（Block-triangular mask） | “因果文本 + 双向图像” | 文本之间保持因果性、图像区域内部双向的注意力掩码 |
| 连续图像表示（Continuous image representation） | “无 VQ” | 图像块表示为实值向量，而非整数码本索引 |
| 速度预测（Velocity prediction） | “v 参数化” | 网络输出噪声与数据之间的速度场，而非噪声本身 |

## 延伸阅读(Profondir la lecture)

- [Zhou 等人：Transfusion（arXiv:2408.11039）](https://arxiv.org/abs/2408.11039)
- [Esser 等人：Stable Diffusion 3 / MMDiT（arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
- [Peebles 与 Xie：DiT（arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
- [Zhao 等人：MonoFormer（arXiv:2409.16280）](https://arxiv.org/abs/2409.16280)
- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
