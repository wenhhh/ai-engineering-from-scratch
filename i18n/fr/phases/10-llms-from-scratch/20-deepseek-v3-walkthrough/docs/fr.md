# Le projet de construction de la série "DeepSeek-V3" est un projet de construction de la série "DeepSeek-V3 Architecture Walkthrough"

> 阶段 10 第 14 课介绍了每个开放模型都会调整的六项架构设计――DeepSeek-V3(12月, 2024年,总参数 671B、激活参数 37B) a ajusté les six éléments, ajouté quatre éléments:多头潜在注意力(Multi-Head Latent Attention,MLA)、无助损负载均衡(Auxiliary-Loss-Free Load Balancing)、多词元预测(Multi-Token Prediction,MTP) ainsi que DualPipe 训练──本课本上下阅读DeepSeek-V3 架构,从公开推广导向各种参数量──学完毕后,你能解释为何选择671B/37B 比如,以及在前沿 MLA组合的模组中,MLA 专家使用了独的优点,MLA 专家使用了独的优点.

**Type:** Learn
**Languages:** Python (stdlib, parameter calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型详解）、阶段 10 · 17（NSA）、阶段 10 · 18（MTP）、阶段 10 · 19（DualPipe）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- Depuis le début de la série, nous avons commencé à utiliser les six éléments de la configuration de DeepSeek-V3 et quatre nouveaux éléments de la configuration de DeepSeek.
- 推导总参数(671B) 、激活参数(37B)及各组成部分的贡献──
- 计算 MLA в 128k 上下文 下键值缓存(Key-Value Cache,KV Cache) occupation, avec la même activation paramètres taille、 adoption de la séquence de recherche attention(Grouped-Query Attention,GQA) 密模型比较──
- 陈述四项DeepSeek特有创新 (MLA, MTP,无辅助损失路由, DualPipe), en précisant quelles sont les parties de leur structure ou de leur formation.

## 问题(Le problème)

DeepSeek-V3 est la première architecture à avoir des différences de substance avec Llama Familia. Llama 3 405B est la première à avoir modifié six conceptions de GPT-2, DeepSeek-V3 a modifié ces six éléments, ajoutant quatre autres. Llama 3 est la première à avoir modifié ses conceptions.

Leur architecture est devenue un des nombreux projets de formation de 2026 à l'étude.

## 概念(Le concept)

### La base invariante, encore une fois)

DeepSeek-V3 仍是自归归(Autoregressive) modèle, encore堆叠解码器块(Decoder Blocks) ・・・每块仍包含注意力、多层感知机(Multilayer Perceptron,MLP) 和两次均方根归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

### 变化:以 MLA 替代 GQA(Le virage: MLA au lieu de GQA)

阶段 10 · 14 已说明,GQA 让多组 Q 头共享 K 和 V, afin de réduire KV 缓存──MLA 更进一步:将 K 和 V 压缩为共享低排潜在表示(Low-Rank Latent Representation),维度由`kv_lora_rank`指定,再按头即时解压;; KV 缓存 缓存 保存 潜能表示, chaque couche par mots est généralement de 512 浮点数, plutôt que de 8 x 128 = 1024 个。

Dans 128k 上下文下,DeepSeek-V3 Utilisez MLA: chaque niveau par mot un potentiel de partage `c^{KV}`,K et V sont des projections qui sortent du milieu; ces projections peuvent être absorbées dans les multiples matrices suivantes:

```
kv_cache = num_layers * kv_lora_rank * max_seq_len * bytes_per_element
         = 61 * 512 * 131072 * 2
         = 7.6 GB
```

假设采用 GQA 基线(Llama 3 70B 的形状,8 个 KV 头、头维度 128),其成本为:

```
kv_cache = 2 * 61 * 8 * 128 * 131072 * 2
         = 30.5 GB
```

Dans le 128k 上下文下, MLA 缓存大小是 Llama-3-70B 式 GQA 的四分之一──

Le coût est MLA, chaque attention calculée, chaque tête est plus d'un pas à l'autre.

### 路由: aucun bilan de charge auxiliaire

Le MoE 路由器 (Router) décide de chaque mot par le score le plus élevé de k 个专家处理──朴素路由器将把过多工作集中在少数专家,让其他专家空──标准修复是增加惩罚负载不均衡的辅助损失项──辅助损失── ceci est efficace, mais va légèrement réduire la performance de la tâche principale──

DeepSeek-V3  introduction sans aide logiciel: dans le routeur de non-réintégration分数 (Logits)`e`- Je suis en train de tomber.`bias_e`, la charge insuffisante est améliorée, il n'y a pas besoin de perte supplémentaire, l'objectif de formation est de garder la simplicité, le charge spécialisé est de garder l'équilibre.

L'impact sur la structure de l'Etat: plus simple, plus facile à régler

### MTP: plus denses entraînements avec un projet gratuit)

阶段 10 · 18 已说明,DeepSeek-V3 增加 D=1 个 MTP 模块,预测后方两个位置的词元──推理时,训练好的模块改作推测解码(Spéculative Decoding)

参数:671B En plus du modèle principal, la vente a augmenté de 14B à 2,1%

### 训练:DualPipe

阶段 10 · 19 已说明,DualPipe est un routeur à double sens, va être un routeur à double sens et un routeur à double sens avec un routeur à travers un point de communication.

### 逐字段阅读配置(La configuration, champ par champ)

Voici une configuration simplifiée de DeepSeek-V3:

```
hidden_size: 7168
intermediate_size: 18432   （稠密 MLP 隐藏维度，用于前几层）
moe_intermediate_size: 2048 （专家 MLP 隐藏维度）
num_hidden_layers: 61
first_k_dense_layers: 3    （前 3 层使用稠密 MLP）
num_attention_heads: 128
num_key_value_heads: 128   （MLA 下形式上等于 num_heads，但
                           真正的压缩由 kv_lora_rank 决定）
kv_lora_rank: 512          （MLA 潜在维度）
num_experts: 256            （每块 MoE 专家数）
num_experts_per_tok: 8      （前 8 路由）
shared_experts: 1           （每块始终启用的共享专家）
max_position_embeddings: 163840
rope_theta: 10000.0
vocab_size: 129280
mtp_module: 1               （深度 1 的一个 MTP 模块）
```

逐项解析:

- `hidden_size=7168`Il est en train de se faire remarquer.
- `num_hidden_layers=61`Il est très proche de la ville.
- `first_k_dense_layers=3`Les 3 blocs utilisant le MLP de 18432, les 58 blocs utilisant le MoE。
- `num_attention_heads=128`Je suis en train de vous demander comment vous avez pu faire.
- `kv_lora_rank=512`:K et V  pressions à cette dimension potentielle, repressées à la résolution de la pression 
- `num_experts=256, num_experts_per_tok=8`Chaque bloc de MoE compte 256 spécialistes, en choisissant 8 .
- `shared_experts=1`Outre les 256 spécialistes, il existe un spécialiste en permanence qui traite chaque mot.
- `moe_intermediate_size=2048`: chaque MLP de spécialiste a une dimension cachée.

### 参数核算 (compte tenu des paramètres)

完整计算位于 `code/main.py`Les résultats principaux sont les suivants:

- 嵌入:`vocab * hidden = 129280 * 7168 = ~0.93B`Il y a une autre.
- Il y a aussi des échanges de données sur les données de l'entreprise.`3 * 7168 * 18432 = ~396M`) + 归一化,总计约1.4B。
- 58 个 MoE 块:MLA 注意力(约 84M) + 256 个路由专家(每个 `3 * 7168 * 2048 = ~44M`) + 1 个共享专家(约44M) + 路由器 + 归一化──包含全部专家时每块约11.4B,58块共约661B──
- MTP: un module ouvert est de 14B, le calculateur utilise environ 0,8B de modules alternatifs.

总计: calculateur a obtenu un modèle principal d'environ 664B, un modèle public de 671B. Hugging Face 检查点为 685B, car il est comptabilisé sur 671B  14B MTP 模块──余下约1% de différence du traitement simplifié: calculateur a obtenu une solution RoPE 维度、未绑定输出头以及少量小张量──

Parmi les paramètres d'activation de chaque précédent:

- Attention: chaque niveau 84M * 61 = ~5.1B, tous les niveaux sont exécutés.
- 激活 MLP:前 3 层为密(`3 * 396M = ~1.2B`);58 个 MoE 层每层激活8 个路由专家 +1 个共享专家(每层 `9 * 44M = ~396M`,共约23B) ⋅合计约24B⋅
- Enregistrement + intégration: environ 0,9B
-  Activation totale: résultats du calculateur sont d'environ 30B, valeur publique est de 37B。 la majorité de la différence est prise en compte: MLA complet contient RoPE 维度以及 plus large de requêtes et de clés, par rapport à la statistique simplifiée.

### 671B / 37B 比例(Le ratio 671B / 37B)

Le ratio de raridité est de 18 fois plus élevé que le total de 5,5% du total. Le ratio de 8x7B mixte est de 13/47x28% plus élevé que celui de la Llama 4 Maverick, 17B/400B, 4,25% plus élevé que celui de l'unité de recherche.

### DeepSeek-V3 est situé à l'endroit où se trouve DeepSeek-V3.

| 模型 | 总参数 | 激活参数 | 比例 | 注意力 | 创新设计 |
|-------|------|-------|-------|-----------|-------------|
| Llama 3 70B | 70B | 70B | 100% | GQA 64/8 | 无 |
| Llama 4 Maverick | 400B | 17B | 4.25% | GQA | 无 |
| Mixtral 8x22B | 141B | 39B | 27% | GQA | 无 |
| DeepSeek V3 | 671B | 37B | 5.5% | MLA 512 | MLA + MTP + 无辅助损失 + DualPipe |
| Qwen 2.5 72B | 72B | 72B | 100% | GQA 64/8 | YaRN 扩展 |

### 后续:R1、V4(La suite:R1,V4)

DeepSeek-R1(2025) est un produit de formation de capacité de raisonnement sur le V3 骨干. R1 utilise la même architecture, la modification est la méthode de formation ultérieure.

DeepSeek-V4(si émis) prévoir conserver MLA + MoE + MTP,并增加 DeepSeek 稀疏注意力(DeepSeek Sparse Attention,DSA),即阶段 10 · 17 原生稀疏注意力(Native Sparse Attention,NSA)

```figure
moe-routing
```

## Utilisez-le

`code/main.py`Il est destiné à un calculateur de paramètres en forme de DeepSeek-V3 ⋅ après la mise en œuvre, il sera publié avec des valeurs numériques comparées à des essais de réétudes:

Je suis en train de faire une remarque.

-  Le total des paramètres par rapport au public 671B
- Par rapport à la quantité d'activation et à la quantité d'activation de 37B
- 128k 上下文 下 MLA et GQA de KV 缓存比较──
- 層次明細, comprendre les paramètres budgétaires réellement dépensés

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-deepseek-v3-reader.md` Donner un modèle familial DeepSeek (V3、R1 ou futur varia­os), il s'agit de définir les composants par composants, en indiquant les composants, en fonction du nombre de composants, et en identifiant les modèles qui utilisent quatre modèles de recherche profonde spécialement innovants.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Comparer le total des paramètres estimés par le calculateur avec le public 671B, trouver des sources de différences  Le chapitre 2 du traité donne une section complète 

2. Le MLA de la répartition sera passé de 512 à 256, calculé à 128k, et le KV de la répartition sera réduit à quel prix?

3. Comparer DeepSeek-V3 avec les faux-pensées de 256 spécialistes, 512 spécialistes, 8 précédents.

4. 阅读DeepSeek-V3 技术报告(arXiv:2412.19437) 第 2.1 节的 MLA 内容──用三句话解释为何 K、V 解压矩阵可吸收到后续矩阵乘法中,提高推理效率──

5. La plupart des opérations de DeepSeek-V3 utilisent 8 points de floatement,FP8 entraînement.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多头潜在注意力（Multi-Head Latent Attention，MLA） | “多头潜在注意力” | 将 K、V 压缩为共享低秩潜在表示（kv_lora_rank，通常 512），按头即时解压；KV 缓存只存潜在表示 |
| kv_lora_rank | “MLA 压缩维度” | K、V 共享潜在表示的大小，DeepSeek-V3 使用 512 |
| 前 k 个稠密层（First k Dense Layers） | “早期层保持稠密” | MoE 模型前几层跳过路由器，使用稠密 MLP 以保持稳定 |
| num_experts_per_tok | “前 k 路由” | 每词元激活的路由专家数，DeepSeek-V3 使用 8 |
| 共享专家（Shared Experts） | “始终启用的专家” | 不论路由结果都处理每个词元的专家，DeepSeek-V3 使用 1 个 |
| 无辅助损失路由（Auxiliary-Loss-Free Routing） | “偏置调整负载均衡” | 训练时调整各专家偏置，平衡负载，无需增加损失项 |
| MTP 模块（MTP Module） | “额外预测头” | 根据 $h^{(1)}$ 和 $E(t+1)$ 预测 $t+2$ 的 Transformer 块，提供更密集训练信号及免费草稿网络 |
| DualPipe | “双向流水线” | 将前向/反向计算与跨节点全互连重叠的训练调度 |
| 激活参数比例（Active Parameter Ratio） | “稀疏度” | active_params / total_params；DeepSeek-V3 为 5.5% |
| FP8 训练（FP8 Training） | “8 位训练” | 存储及许多计算使用 FP8，相比 BF16 内存约减半，付出少量质量代价 |

## 延伸阅读(Profondir la lecture)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)Le projet de loi de la Commission européenne sur les droits de l'homme (CEPC) est un projet de loi de la Commission européenne sur les droits de l'homme.
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3): configurer et déployer les informations.
- [DeepSeek-V2 论文（arXiv:2405.04434）](https://arxiv.org/abs/2405.04434)Introduction: Modèle de la première génération de MLA
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)Le programme de formation en V3
- [原生稀疏注意力（arXiv:2502.11089）](https://arxiv.org/abs/2502.11089)Rechercher profondément l'orientation future de l'attention familiale.
- [DualPipe 仓库](https://github.com/deepseek-ai/DualPipe)Le programme de formation est basé sur la mise en œuvre.
