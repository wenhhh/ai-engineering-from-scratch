# 多词元预测(Prédition multi-tokens, MTP)

> De GPT-2 à Llama 3, le modèle grand langage autorégressif, LLM) ne s'entraîne qu'une seule perte à chaque position: prévoir un nouveau mot (Token) ⋅ DeepSeek-V3 augmente une seconde perte à chaque position, prévoit un nouveau mot (B). Le 14B parlementaire augmenté sur le modèle 671B, par le passage de la gradience ⋅ Gradient Flow) va faire évoluer le modèle principal; un bon générateur de dessins MTP est utilisé à la mise en œuvre, le générateur de dessins MTP (Speculative Decoding) est utilisé à nouveau pour le déchiffrement du code, le taux d'acceptation dépasse 80%, ce qui permet d'obtenir 1,8 fois la capacité de génération ⋅ En cours, le nombre de modules MTP ⋅ DeepSeek ⋅ Technical Report dans la séquence est réalisé, le calcul des pertes ⋅ L'explication de la chaîne MTP ⋅ MTP ⋅ Gloe ⋅ Gloe ⋅ etc.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 04（预训练迷你 GPT）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 陈述 MTP 训练目标,推导各预测深度的联合损失(Joint Loss)
- 解释 Gloeckle et autres personnes  MTP 头(2024) 与 DeepSeek-V3 顺序 MTP 模块的区别,以及顺序设计为何保持因果链──
- 计算预训中增加MTP 模块的参数和内存开销──
- De la réalisation de un MTP 模块:共享嵌入 (enregistrement partagé) 、各深度的变压器块、投影 (enregistrement) 及共享输出头 (enregistrement) ‧Exit tête partagée) ‖

## 问题(Le problème)

La prédiction de mots-clés (en anglais: Prédiction de mots-clés) est l'objectif de formation standard de la LLM. Chaque état caché (en anglais: Hidden State) ne reçoit qu'un seul type de surveillance: prédiction et les mots suivants. Ce signal est défectueux. La plupart des informations du processus traversent plusieurs mots-clés, y compris la structure, la cohérence, la réalité et le processus d'algorithme.

Le MTP pose la question suivante: si le contrôle de chaque état caché prévoit simultanément plusieurs futures mots, comment ?Gloeckle et d'autres personnes (Meta 2024) prouvent que cela est valable. Ils placent plusieurs têtes de sortie indépendantes sur le réseau de base (Backbone) et leurs prévisions diffèrent selon les positions de décalage.

DeepSeek-V3 (en anglais) a été créé en 2024, en fonction de la profondeur de chaque prédiction.`h_i^(0)`预测 `t+1`, revoir `h_i^(0)`Avec `E(t+1)`嵌入结合成 nouveau état caché `h_i^(1)`Selon cette prédiction.`t+2`Les modules MTP de chaque profondeur ont leurs propres petits blocs de transformateurs. Les intégrations et sorties partagées contrôlent les paramètres de distribution.

Le cours de formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la formation de la

## 概念(Le concept)

### 顺序 MTP 的构建方法(La recette séquentielle de MTP)

DeepSeek-V3 est en augmentation sur le modèle principal`D`个 MTP 模块── 主模型预测 `t_{i+1}` Chaque module`k`(dont `k = 1..D`) à une position déterminée`i`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `k`步,即词元 `t_{i+k+1}`Il y a une autre.

模块 `k`包含:

- 带有独立注意力  Attention 和多层感知机  Multilayer Perceptron,MLP)                                                                                                                                                                                                                                                 `T_k`Il y a une autre.
- 投影矩阵(Matrice de projection)`M_k`, combinera l'état caché de la profondeur supérieure avec l'intégration de la profondeur réelle du texte de la base.
- Le même modèle de partage de l'intégration`E`Il y a une autre.
- Partage des sorties et sorties du même modèle principal `Out`Il y a une autre.

                                                                                                                                                                                                                                                              `i`Les conditions cachées de chaque profondeur sont:

```math
\begin{aligned}
h_i^{(0)} &= \text{main model backbone at position } i \\
h_i^{(k)} &= T_k\Big( M_k \cdot \mathop{\mathrm{concat}}\big(\mathop{\mathrm{RMSNorm}}(h_i^{(k-1)}), \mathop{\mathrm{RMSNorm}}(E(t_{i+k}))\big) \Big) \quad \text{for } k \ge 1
\end{aligned}
```

Les prévisions de profondeur sont:

```math
\text{logits}_{i+k+1} = \mathop{\mathrm{Out}}(h_i^{(k)}) \quad \text{for } k = 1, \ldots, D
```

Les pertes de profondeur sont par rapport à la vraie valeur (la vérité de fond)`t_{i+k+1}`Je suis en train de faire une petite histoire.

```math
L_k = \mathop{\mathrm{CE}}(\text{logits}_{i+k+1}, t_{i+k+1})
```

跨深度的联合损失为:

```math
L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k
```

`lambda`Il est plus petit que le poids de l'entraînement.`L_main + L_MTP`Il y a une autre.

### Pourquoi adopter l'ordre plutôt que de faire le suivi ?

Le premier échange de Gloeckle MTP a des têtes de sortie, chacune ayant un effet direct sur le`h_i^(0)`, du même état caché des os`t_{i+k}` ainsi, on peut s'entraîner normalement, mais la prédiction entre les deux ne s'interdite pas.`head_1`De l'aide à sortir `head_2`Parce qu'elles vont et vont et vont.

L' ordre de conception de DeepSeek-V3`h_i^(k-1)`和真实下一词元   dans lequel vous êtes inséré`E(t_{i+k})` Construction `h_i^(k)`                                                                                                                                                                                                                                                              `k`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `t_{i+k+1}`时,能看到 `t_{i+k}`Le contenu de MTP est le même que celui du codeur auto-régulier, de sorte que le module MTP peut être directement utilisé comme générateur de projet de code de déchiffrement.

推理时,将 `h_i^(k-1)`和草稿词元 `t_{i+k}`输入模块 `k`Je suis là .`t_{i+k+1}`Le taux d'acceptation des modules de MTP est supérieur à 80%, accélérant d'environ 1,8 fois.

### 参数核算 (compte tenu des paramètres)

Pour le cache`h`、词表大小为 `V`Le modèle:

- Le modèle principal: des milliards de paramètres, plus de taille pour`V * h`Le produit est de la production.
- 共享输出头: Répondre le modèle principal du modèle, pas augmenter le paramètre.
- 共享嵌入: répétition du modèle principal, non augmentation de paramètres
- Chaque MTP est composé de:
  -  projet `M_k`- Le numéro de la liste:`(2h) * h = 2h^2`Il y a une autre.
  - Transformateur 块 `T_k`Attention à la tête, MHA)`4h^2`) + MLP(pourcentage de 8/3 de la RSI est habituellement`8h^2`), par bloc `12h^2`Il y a une autre.

Chaque module comporte des éléments supplémentaires`~14h^2`Pour DeepSeek-V3`h = 7168`,D = 1 模块的理论参数为 `~14 * 7168^2 = ~720M` DeepSeek-V3  rapport est 14B, la différence provient principalement de la MTP 模块中的专家层也采用混合专家(Mixure of Experts,MoE) 

### 推测解码的收益(Le paiement par décoding spéculatif)

Pendant la formation préalable, le MTP module ralentit la formation d'environ 10%, car il nécessite plus de calculs anticipés et de pertes supplémentaires.

1. Les résultats de la recherche ont été obtenus en moyenne en moyenne en moyenne de plusieurs centaines de points.

2. 推理时免费获得推测解码草稿网络── MTP 模块 已训练为预测后几词元,改作草稿网络后接受率超过80%── 在这个水平下, N=3 或 N=5 的推测解码可获得1.8倍吞吐量──10% 的训练时间成本在第一次推理时就能得到回报──

### Avec l'AIGLE (Relation avec l'AIGLE)

EAGLE, à la fin de la formation préliminaire, a intégré la formation de projet à la formation préliminaire.

| 维度 | EAGLE-3 | MTP (DeepSeek-V3) |
|-----------|---------|------------------|
| 训练时机 | 预训练之后 | 预训练期间 |
| 是否兼容现有权重 | 是 | 否（需要重新训练） |
| 草稿参数 | 1–2 层 Transformer | 1 个 Transformer 块 + 投影 |
| 接受率 | 0.88–0.92 | 深度 1 时超过 0.80 |
| 加速之外的收益 | 仅推测解码 | 更密集的训练信号 + 加速 |

```figure
multi-token-predict
```

## 动手实现(Cachez-le)

`code/main.py`端到端构建单个MTP模块,包括共享嵌入,投影,变压器块和共享输出头. 后, calculer les pertes de chaque tranche de profondeur sur une séquence de synthèse courte, et imprimer le nombre de composants. 玩具例使用32词元的词表,方便阅读数值.

### 步骤 1: Tableau d'intégration partagée)

Le principal modèle et tous les MTP de profondeur utilisent le même module.`vocab_size x hidden`Il n'y a pas de deuxième tome, mais le même volume.

### 步骤 2: la combinaison par profondeur)

```python
def combine(prev_hidden, next_token_embed, M_k):
    # concat along feature dim, then project down to hidden
    concat = rms_norm(prev_hidden) + rms_norm(next_token_embed)  # vector addition stand-in
    projected = matvec(M_k, concat)
    return projected
```

Réalisé par DeepSeek-V3 avec deux traces de la normalisation de la moyenne carrée de la racine, RMSNorm)`[2h]`, à nouveau .`h x 2h`矩阵投影── Pour simplifier l'utilisation uniquement de la mise en œuvre de la bibliothèque de normes, la version du jouet adopte la dimension de l'émetteur.

### 步骤 3: profondité k 的 Transformer 块(Étapes 3: le bloc de transformateur à la profondeur k)

Autosouciance (Self-Attention)

### 步骤 4: la tête de sortie partagée)

复用主模型的输出投影, obtenir couvert l'ensemble du vocabulaire de la figure de code

### 步骤 5: chaque perte de profondeur

计算 softmax (logits)`k+1`处真词元的交叉, encore une fois `lambda / D`缩放系数汇总各深度损失──

### 步骤 6: paramètres de calcul

印总参数、共享部分(嵌入、输出头) 参数, ainsi que le nombre de paramètres supplémentaires de chaque module。 afficher MTP 额外参数与主模型规模之比──

## Utilisez-le

La série DeepSeek-V3 (en anglais) et DeepSeek-R1 (en anglais) sont déjà intégrées dans la série MTP.

- DeepSeek est utilisé pour le déchiffrement de code.
- 截至 2026 年 4 月,vLLM 和 SGLang 提供 DeepSeek-V3 MTP 的集成路径──
- Le programme de mise en œuvre de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de calcul de la méthode de calcul de calcul de la méthode de calcul

Quelques minutes avant la formation,

- Vous contrôlez la ligne de train de l'eau, vous voulez obtenir un signal d'entraînement plus intense.
- Vous êtes certain de fournir des services de modèle à grande échelle, espérons obtenir gratuitement la capacité de tester et de déchiffrer.
- Le chiffre d'affaires est au moins de 4096 et, à l'échelle 1B, les coûts de vente sont plus importants que les bénéfices.

何時不使用:

- 微调已有的预训练密模型(Dense Model):MTP 模块尚未训练──
- MTP va changer l'architecture.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-mtp-planner.md` Donner une spécification de tâche de formation préalable (en anglais seulement), elle reviendra à MTP intégration de l'échantillon:`lambda`调度、内存开销, ainsi que le mode de connexion du code 推理时推测解码

## 练习(Les exercices)

1. 运行  référencement`code/main.py` démontrer les pertes de profondeur avec l'augmentation et la diminution des signaux synthétiques.

2. 計算密 70B 模型(隐藏维度 8192、80 层) augmenter D=1 个 MTP 模块的参数开销, par rapport à 14B du rapport DeepSeek-V3 报告──解释后者为何更高:MTP Transformer 块继承了相同的MoE 结构,增加了每块参数──

3. Dans la version jouet réaliser D=2: Ajouter un deuxième MTP 模块, recevoir $h^{(1)}$Il n' y a pas de prédiction`t_{i+3}` L'analyse des pertes et des défauts combinés avec DeepSeek 论文公式 1921 一致──

4. Pour modifier la version du jouet en MTP (MTP) (Gloeckle): ajouter des D 个输出头, respectivement prédictés à des positions différentes de décalage.

5. Pour former un bon MTP 模块用作 EAGLE 式草稿网络:推理时调用模块 k 提议 `t_{i+k+1}` Dans la séquence de sortie de jeu (Held-Out Sequence), le taux d'acceptation des mots de jeu est de 50% ou plus.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MTP 模块（MTP Module） | “额外损失块” | 小型 Transformer 块加投影，预测主模型前方 `k` 个位置的词元 |
| 预测深度（Prediction Depth） | “哪个偏移” | 整数 `k`；模块 `k` 从截至位置 `i` 的前缀预测 `t_{i+k+1}`（主模型为深度 0，预测 `t_{i+1}`） |
| 并行 MTP（Parallel MTP） | “Gloeckle 式” | D 个独立头读取同一骨干隐藏状态，没有条件依赖链 |
| 顺序 MTP（Sequential MTP） | “DeepSeek-V3 式” | 每个模块以上一深度隐藏状态及下一词元嵌入为条件，保持因果链 |
| 共享输出头（Shared Output Head） | “复用主输出头” | MTP 模块调用主模型的语言模型（Language Model，LM）头，不另建输出投影 |
| 共享嵌入（Shared Embedding） | “复用主嵌入表” | 各处使用同一词表嵌入表，不重复参数 |
| 投影矩阵 $M_k$（Projection Matrix） | “合并隐藏状态与下一词元” | `h x 2h` 线性层，将上一隐藏状态与目标词元嵌入合并为下一深度的输入 |
| 联合损失 $L_{\text{MTP}}$（Joint Loss） | “额外损失取平均” | 各深度交叉熵损失的算术平均，再乘 `lambda` |
| 深度 1 接受率（Acceptance Rate at Depth 1） | “MTP 草稿多常正确” | D=1 模块的最高分预测与主模型最高分预测一致的比例；DeepSeek-V3 超过 80% |
| Lambda 加权（Lambda Weighting） | “额外损失的重要性” | 各深度缩放系数；DeepSeek-V3 在训练开始时为 0.3，之后为 0.1 |

## 延伸阅读(Profondir la lecture)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)Le système de calcul de la perte totale est le plus rapide possible.
- [Gloeckle 等人：通过多词元预测构建更好、更快的大语言模型（arXiv:2404.19737）](https://arxiv.org/abs/2404.19737): Profonde recherche design所改进的并行 MTP 基线。
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)Le projet de loi de la Commission sur les mesures de protection des données (voir paragraphe 1.
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192):MTP 所接入的推测解码框架──
- [Li 等人：EAGLE-3（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840)Le projet de loi de 2025 de l'EAGLE, avec le MTP, a été adopté par le Conseil européen de l'environnement.
