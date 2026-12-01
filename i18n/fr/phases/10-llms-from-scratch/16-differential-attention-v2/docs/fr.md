# 差分注意力 V2(Attention différentielle (V2))

> Softmax Attention se répartira pour chaque mot non correspondant pour une probabilité de faible volume. Après avoir traversé 100 000 mots, le bruit accumule et se met à flotter.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 02 课（自注意力）、阶段 7 第 15 课（注意力变体）、阶段 10 第 14 课（架构详解）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 准确说明 softmax 注意力为什么存在噪音底下 (噪 Floor),以及为什么它随着下文长度增长而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加而增加.
- 推导差分注意力公式, expliquer pourquoi la réduction peut résister au volume de bruit commun tout en conservant le signal―
-  Différences entre les V1 et V2: quels sont les plus rapides, les plus simples, les plus stables, ainsi que les changements nécessaires à la production de formation préalable
- Utiliser Python purement à partir de zéro pour réaliser la différence d'attention et synthétiser les signaux et les requêtes de recherche sur l'évaluation du bruit.

## 问题(Le problème)

标准 softmax Attention une nature mathématique, à grande échelle, se traduit par des problèmes difficiles à gérer.`q`, attention`softmax(qK^T / sqrt(d))` Softmax 永远不能产生精确零值: chaque expression non correspondante obtendra une bonne probabilité de qualité.  Ces caractéristiques restantes sont de bruit, avec l'augmentation de la longueur de la phrase.  Dans 128k 词元下, même chaque expression non correspondante ne représente que 0,0001% de la probabilité.

实测表现为注意力头干扰:长上下文检索增强生成(RAG) dans le phénomène de référence, 100k 词元检索任务中中间信息丢失(Lost in the Middle), ainsi que plus de 32k 后大海捞针(Needle-in-haystack) sur le基准微准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准准

Les trois problèmes du DIFF V1 l'ont empêché d'entrer dans le flux de formation préliminaire: chaque étape de déchiffrement doit charger deux fois de valeur de cache; exige de se définir CUDA 内核, détruire FlashAttention 兼容性; chaque RMSNorm utilise 70B au-dessus de la taille de longue durée de formation est instable。 Le DIFF V2(Microsoft unilm 博客,2026 年 1 月 20 日) a résolu les trois éléments。 本课理理两版本,构建差分算子,并使用教学查询测试噪声抵消──

## 概念(Le concept)

### Sous le bruit du softmax

Pour les enquêtes`q`Avec la clé`K = [k_1, ..., k_N]`, attention attention权重为:

```math
w_i = \frac{\exp(q \cdot k_i / \sqrt{d})}{\sum_j \exp(q \cdot k_j / \sqrt{d})}
```

- Je ne sais pas .`w_i`Je serai à l'abri.`k_i`Avec `q`完全无关,分数 `q . k_i`Il n'y a pas de 0 mais de 0 à 0 à 0`||q||^2 / d` la douceur maximale                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `O(1/N)`◊无关词元总贡献为 `O((N-1)/N) = O(1)`, n'est pas petite taille .

模型想要类似硬顶-k 的行为:匹配词元权重高,其他位置接近零──Softmax 太平滑,无法直接做到──

### 差分思想 (l'idée différentielle)

Pour chaque Q et K, le projet est divisé en deux parties:$Q = (Q_1, Q_2)$- Je suis désolé .$K = (K_1, K_2)$△计算两个注意力图:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d})
\end{aligned}
```

输出:

```math
\mathop{\mathrm{DiffAttn}} = (A_1 - \lambda \cdot A_2) V
```

减法抵消两个图共享的噪声分布――如果两个图在127,000 无关词元上有近似均权重,随时初始化时就这样,这些权重就会抵消――信号, c'est-à-dire le pic pic pic de la charge sur quelques véritables mots liés, ne sera pas抵消, que dans les deux phases de la longueur du tableau; la formation du modèle ne le sera pas après――

`lambda`Il est possible d'apprendre à chaque fois la quantité, la paramétrisation en`lambda = exp(lambda_q1 dot lambda_k1) - exp(lambda_q2 dot lambda_k2) + lambda_init`Il peut être négatif.`lambda_init`C'est un petit nombre normal.

### Pourquoi ça correspond à la tête de l'annulation du bruit)

Imaginez deux signaux de musique bruyants enregistrant la même voix, tous deux recueillant des voix de conversation et des bruits de fond associés.`lambda`C'est exactement ce que l'apprentissage fait.

### Différence entre V1 et V2

V1  maintenir des paramètres similaires à ceux du transformateur de ligne de base ⋅ pour que chaque tête ait deux requêtes, il réduira la taille de la tête à moitié, la capacité d'expression de la tête à moitié, plus grave encore est la capacité de mise en cache de la tête à moitié ⋅ de mettre en cache chaque étape doit être chargée deux fois, chaque softmax décompose une fois ⋅ le résultat est que même si les paramètres sont les mêmes, la mise en cache est toujours plus lente que la ligne de base ⋅

V2 va doubler le nombre de requêtes, maintenir la KV en constante évolution, de la projection à la prise en charge par les paramètres.$O_W$投影── trois choses se sont produites en même temps:

1. La vitesse de décomposition est égale à la ligne de base, la valeur de la clé de cache est chargée une seule fois.
2. FlashAttention 无需修改,不用自定义内核──
3. 解码算术强度(Arithmétique Intensité) améliorer, chaque HBM 载入一字节, effectuer davantage de calcul。

V2 a également déménagé le V1 utilisé pour la réduction de la stabilité RMSNorm.

### 适用时机(Quand le faire)

| 工作负载 | 收益 |
|----------|---------|
| 长上下文 RAG（64k 以上） | 更干净的注意力图，更少幻觉引用 |
| 大海捞针基准 | 超过 32k 后准确性明显提升 |
| 多文档问答（Multi-document QA） | 减少跨文档干扰 |
| 8k 代码补全 | 收益很小，不值得修改架构 |
| 短对话（< 4k） | 与基线基本无法区分 |

La valeur augmente avec la longueur de la page de sortie.

### Avec 2026 années d'autres conceptions de la combinaison de l'appareil avec d'autres boutons 2026)

| 特性 | 是否兼容 DIFF V2？ |
|---------|------------------------|
| GQA | 是，V2 增加 Q 头而非 KV 头 |
| MLA（DeepSeek） | 原理上可以，但尚无将两者结合的公开论文 |
| MoE | 是，注意力独立于 MLP 块 |
| RoPE | 是，无变化 |
| YaRN / 长上下文缩放 | 是，正是 DIFF 最有帮助的场景 |
| FlashAttention | V2 兼容，V1 不兼容 |
| 推测解码（Speculative Decoding） | 是，注意力变化对推测解码循环不可见 |

```figure
differential-attention
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation pure Python pour réaliser la différence de concentration.

### 第 1 步: standard softmax attention attention

Utilisation de la base de données: liste de la base de données, liste de la base de données, référencement de la base de données, et déduction de la valeur maximale de la valeur de la valeur stable.

```python
def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]
```

### 第 2 步:将 Q、K 拆为两半(Étapes 2: Divisez Q, K en deux halves)

La méthode V1 est de réduire la taille à moitié; la méthode V2 est de maintenir la taille, le nombre de têtes est multiplié.

### 第 3 步: deux branches de la douceur max 分支再相减( Étape 3: deux branches de la douceur max + soustraction)

```python
A1 = [softmax([dot(q1, k) / scale for k in K1]) for q1 in Q1]
A2 = [softmax([dot(q2, k) / scale for k in K2]) for q2 in Q2]
diff_weights = [[a1 - lam * a2 for a1, a2 in zip(r1, r2)] for r1, r2 in zip(A1, A2)]
out = [[sum(w * v[j] for w, v in zip(row, V)) for j in range(d_v)] for row in diff_weights]
```

Note: la valeur de la réserve est toujours en mesure de traiter avec le symbole contribution, le symbole de l'absorption de la réserve est en mesure de traiter avec le symbole contribution.

### 第 4 步:测量噪声抵消(Étapes 4: Mesure de l'annulation du bruit)

Construire une longueur de 1024 séquences de synthèse, placer les mots de signal dans un endroit connu, le reste remplir le bruit. 

### 第 5 étape: V1 et V2 参数核算(Étape 5: comptabilité des paramètres V1 et V2)

给定配置 ((hidden=4096  heads=32  heads=128), imprimer:

- 基线 Transformer: Q、K、V `hidden * hidden`, MLP pour 4 * caché
- DIFF V1: Q、K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `hidden * hidden`Pour moi.`hidden * hidden`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`lambda`参数 $(O(\text{heads} \cdot d_{\text{head}}))$Il y a une autre.
- DIFF V2: Q`2 * hidden * hidden`Je suis là.`hidden * hidden`Pour moi.`hidden * hidden`◊ Extrême dimension dans$O_W$Avant de commencer à réfléchir, augmenter la même chose.`lambda`- Je suis un homme.

Le coût des paramètres supplémentaires de la V2 est augmenté pour chaque bloc d'attention.`hidden * hidden`Il y a une autre.

## 实际应用(Utilisez-le)

截至 2026 年 4 月,DIFF V2  尚未出现所有生产推理服务器,但vLLM与SGLang 正在集成.

- Microsoft 内部长上下文生产模型──
- Plusieurs facteurs à 256k ou plus
- Dans le cadre de la mise en place de la DIFF, attention et attention des fenêtres de glissement sont des structures mixtes.

En 2026, la situation de l'utilisation adaptée:

- De zéro entraînement nouveau modèle, objectif efficace sur la page ci-dessous dépasse 64k.
- 微调长上下文模型,且评估失败主要来自中间信息丢失――在 Q 投影上进行低排适配 (Low-Rank Adaptation, LoRA),可以近似 DIFF 结构――

Il n'est pas adapté à l'utilisation:

- Les coûts de reprise sont généralement irrécupérables pour les poids déjà accrus.
- Le son est toujours inférieur à 16K, le bruit est négligeable.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-diff-attention-integrator.md` Donner une structure de modèle  Objectif sur la longueur de texte  image d'images et budget de formation, il génère une différence d'attention entre les nouveaux entraînements ou les programmes d'intégration de la LoRA 

## 练习(Les exercices)

1. 运行  référencement`code/main.py` l'essai de la recherche synthétique sur le rapport de la différence de l'attention du bruit de la voix est supérieur à la norme de la douceurmax attention.

2. Pour les modèles de classe 7B ((hidden=4096}}, heads=32、d_head=128、32 层), calculer la différence de paramètres entre les composants de DIFF V1、基线 et DIFF V2, montrant quels composants augmentent les paramètres, lesquels restent inchangés―

3. 阅读 DIFF V1 论文(arXiv:2410.05258) 节 3 et DIFF V2 Hugging Face 博客第2节──用两句话解释V1's per head RMSNorm 为何必要,以及V2为何能够移除它而不导致训练发散──

4. 实现消融实验(Ablation): usage `lambda = 0`(pure première douceur max) avec`lambda = 1`(réduction de la phase complète) calcul de la différence de concentration.`lambda`Il y a une autre.

5. Pour réaliser l'expansion de l'enseignement, vous devez utiliser 8 têtes KV et 32 têtes Q.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 差分注意力（Differential Attention） | “两个 softmax 相减” | 将 Q、K 各拆成两半，计算两个 softmax 图，从第一个中减去经 $\lambda$ 缩放的第二个，再乘 V |
| 噪声底（Noise Floor） | “softmax 非零尾部” | softmax 为每个无关词元分配 $O(1/N)$ 权重，在长上下文中总和为 $O(1)$ |
| lambda | “相减缩放量” | 逐头可学习标量，参数化为 `exp(lq1.lk1) - exp(lq2.lk2) + lambda_init`，可为负 |
| DIFF V1 | “ICLR 2025 版本” | 原始差分 Transformer，为保持参数量而将头维度减半，需要自定义内核，解码较慢 |
| DIFF V2 | “2026 年 1 月修正版” | Q 头翻倍、KV 头不变，解码速度与基线相当，兼容 FlashAttention |
| 逐头 RMSNorm（Per-head RMSNorm） | “V1 稳定器” | V1 在相减后应用的额外归一化，V2 为防止训练后期不稳定而移除 |
| 信噪比（Signal-to-noise Ratio） | “多少注意力被浪费” | 真实信号位置权重与无关位置平均权重之比 |
| 中间信息丢失（Lost in the Middle） | “长上下文故障模式” | 长上下文中间文档的检索准确性下降的经验现象，DIFF 可缓解 |
| 算术强度（Arithmetic Intensity） | “每载入字节的 FLOPs” | V2 通过每次 KV 载入处理双倍查询，提高解码算术强度，对内存受限解码很重要 |

## 延伸阅读(Profondir la lecture)

- [Ye 等：《差分 Transformer》（arXiv:2410.05258，ICLR 2025）](https://arxiv.org/abs/2410.05258): original article, contenant la théorie de l'élimination du bruit et longue durée de l'expérience de la dégradation du bruit
- [Microsoft unilm：《差分 Transformer V2》（Hugging Face 博客，2026 年 1 月）](https://huggingface.co/blog/microsoft/diff-attn-v2): production重写,解码与基线相当,兼容 FlashAttention
- [《理解差分 Transformer 如何释放预训练自注意力》（arXiv:2505.16333）](https://arxiv.org/abs/2505.16333): analyse de la réduction de la capacité de récupération pré-entraînement
- [《共享 DIFF Transformer》（arXiv:2501.17900）](https://arxiv.org/html/2501.17900): paramètres communs
- [Vaswani 等：《注意力就是你所需要的一切》（arXiv:1706.03762）](https://arxiv.org/abs/1706.03762)Transformateur basé sur le DIFF
- [Liu 等：《迷失在中间》（arXiv:2307.03172）](https://arxiv.org/abs/2307.03172)Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé: Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Résumé Rés
