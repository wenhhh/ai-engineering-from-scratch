# 推测解码与EAGLE(Décodage spéculatif et EAGLE)

> Le modèle de langage large (LLM) génère un mot, nécessite d'exécuter des milliards de paramètres à l'échelle complète. Il est nécessaire de passer à l'avant. La capacité de calcul est très grande.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10 第 12 课（推理优化）、阶段 10 第 04 课（预训练 Mini-GPT）
**Time:** 约 75 分钟

## 问题(Le problème)

Le modèle de classe 70B sur H100 a une capacité de décomposition typique de 40 80 词元. Chaque mot doit être complètement déformé, de haute bande passante à grande bande passante.

La réaction de l'homme est la suivante:`x_{t+1} = sample(p(· | x_{1:t}))`, mais il existe une opportunité: si le prédicteur de prix bon marché pense que 接下来 4 个词元大概是 [a, b, c, d], alors nous pouvons être**大模型的一次前向中**验证全部 5 个位置,接受最长匹配前(Prefix)

Léviathan, Kalai, Matias, 2023,                                                                                                                                                                                                                                                         

## 概念(Le concept)

### 双模型配置(La configuration à deux modèles)

- **目标模型（Target Model）** `M_p`Vous voulez vraiment que le modèle gros, plus lent, de haute qualité, distribué en`p(x)`Il y a une autre.
- **草稿模型（Draft Model）** `M_q`Modèles de petite vitesse et de faible qualité, distribués en`q(x)`, taille petite 530 倍。

Chaque étape:

1. 草稿模型自归提议 `K`个词元:`x_1, x_2, ..., x_K ~ q`Il y a une autre.
2. 目標模型一次前向并行处理全部 `K+1`个位置,为各提议词元产生 `p(x_k)`Il y a une autre.
3. 按下述修正拒绝采样 (Réjection de l'échantillonnage) règle, de gauche à droite accepter ou rejeter chaque mot, accepter le plus long correspondant
4. Si des mots sont rejetés, ils ne cessent pas de modifier la distribution.`p(· | x_1...x_K)`额外采样一个奖励词元(Token bonus)

草稿 pleinement correspondant à l'objectif, chaque objectif avant de se faire obtenir K+1 词元; si la première position est en erreur, il ne se fait obtenir que 1 个.

### 精确性规则 (la règle de l'exactitude)

推测解码**在分布上可证明等价于从 p 采样**                                                                                                                                                                                                                                                              

```
对每个草稿词元 x_t：
    r ~ Uniform(0, 1)
    if r < p(x_t) / q(x_t):
        接受 x_t
    else:
        从残差分布采样替代词元：(p - q)+ / ||(p - q)+||_1
        停止
```

Parmi eux `(p - q)+`Indiquer la valeur de différence de point de vue.`p ≈ q`) lorsque le taux de réception approche 1; lorsque le résidu reste réparti)`p`Il y a une autre.

**贪心情况（Greedy Case）。**La température est de 0, il suffit de vérifier.`argmax(p) == x_t` L'accès à l'emploi`argmax(p)`Il ne s'arrête pas.

### 预期加速(Vite attendue)

Rate d'acceptation du projet`α`, pour chaque objectif précédent de pré prévision

```math
\mathbb{E}[\text{tokens}] = \frac{1 - \alpha^{K+1}}{1 - \alpha} \qquad K = \text{draft length}, \ \alpha \in [0, 1]
```

Dans le`α = 0.8, K = 4`时, chaque fois avant de se faire`(1 - 0.8^5)/(1 - 0.8) = 3.36`个词元──一轮目标前向总成本约为 `cost_q * K + cost_p`, c'est-à-dire K 步草稿加一次目标验证──若 `cost_p >> cost_q * K`, le débit d' accélération par rapport à`3.36× / 1 = 3.36×`Il y a une autre.

Les paramètres de la clé sont seulement `α`Le résultat final du projet dépend entièrement de la qualité du projet et de la portée de son objectif.

### 训练草稿:蒸(Formation du projet: Distillation)

随机小模型不是好草稿──标准方法是从目标模型蒸(Distillation):

1. 选择小架构:70B 目标配约1B,7B 目标配约500M。
2. Dans le langage du texte, conservez la distribution de ses mots.
3. Utilisation et distribution de l'objectif de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture de l'écriture.

结果: tâches de programmation `α`Normalement à 0,60,8, la production s'accélère à 2,3 fois.

### L'AIGLE: Treeforming drawing + Reuse de la fonctionnalité)

Li Wei Zhang Zhang (en 2024): ÉGLE: la réflexion sur les caractéristiques de l'incertitude

1. Le projet exécute K 个串行步骤, chaque pas à travers le réseau complet. Mais il est réutilisable avec les caractéristiques de calcul de l'objectif de l'essai récent, à savoir l'état caché.
2. 草稿输出线性链──若改为候选树(每个节点有多猜测),目标就能用树注意力掩码(Tree Attention Mask) 在一次前向中并行验证多条路径,选择最长接受分支──

Évolution de l'ÉGLE-1:
- 草稿输入为目标在位置 t 的最终隐藏状态,而不是原始词元──
- 草稿架构为 1层 Transformer 解码器,而非独立小模型──
- 输出为树, per depth K = 48 个候选, depth 46。

Résumé: Le projet de loi sur les arbres et les arbres est en cours de réalisation.`α_effective`La Commission a également décidé de modifier le code de conduite.

EAGLE-3 (Li et d'autres),2025,EAGLE-3: à travers l'entraînement des tests pour élargir la logique du modèle de langage) éliminer la dépendance à la hauteur fixe, en utilisant un nouveau test en mode perte de formation de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet de projet

### 树注意力验证(Vérification de l'attention des arbres)

草稿输出树时, objectif utilisé**树注意力掩码**Le test est toujours un test de multiplication de la réaction, le test ne représente que la plus petite quantité de KV.

```
        根（Root）
       /    \
      a      b
     / \    / \
    c  d   e   f
```

Je suis`a, b`C'est le premier candidat de la compétition,`c, d, e, f`Il y a deux mots qui sont les premiers à être validés.

### 何时获益,何时不获益 ((Quand il gagne, quand il ne gagne pas)

**获益：**
- 文本可预测的聊天或补充, tels que code 常见英语 结构化输出,`α`- Plus haut.
- 解码时 GPU 计算能力置,即内存受限(Memory-Bound)阶段,树状草稿可利用空浮点运算能力(Floating-Point Operations,FLOPs)

**亏损或无收益：**
- High random output, par exemple haute température`α`À`1/|vocab|`Je suis en train de tomber.
- Il y a eu un nombre élevé de services de masse, le traitement de masse a été rempli de FLOP, le lieu de test est très limité.
- 目標模型很小,草稿没有小很多──

Les équipes de production rapportent généralement: le temps de discussion s'accélère de 23 fois, la génération de code de 35 fois, la création d'écriture approche de zéro bénéfice.

```figure
speculative-decoding
```

## 动手实现(Cachez-le)

`code/main.py`- Le numéro de la liste:

- 参考 réalisation `speculative_decode(target, draft, prompt, K, temperature)`, réaliser une réflexion de réflexion,并验证保持目标分布: relative à l'expérience directe de l'objectif KL < 0.01──
- ÉGLE 式树状草稿生成器, selon le modèle nucléaire
- 树注意力掩码构建器, pour que le testateur génère un modèle de cause réelle.
- 接受率测试工具,在微型语言模型 (Language Model,LM) 上运行两种方法: de GPT-2 medium 目标蒸 GPT-2-small。

```python
def speculative_step(p_target, q_draft, K, temperature=1.0):
    """One round of speculative decoding. Returns list of accepted tokens."""
    # 1. Draft K tokens
    draft_tokens = []
    q_dists = []
    state = draft_state_init()
    for _ in range(K):
        probs = softmax(q_draft(state) / temperature)
        t = np.random.choice(len(probs), p=probs)
        draft_tokens.append(t)
        q_dists.append(probs)
        state = draft_step(state, t)

    # 2. Target computes p at every drafted position + 1 extra
    p_probs_all = target_forward_batched(p_target, draft_tokens, temperature)

    # 3. Accept/reject left-to-right
    accepted = []
    for k, tok in enumerate(draft_tokens):
        r = np.random.uniform()
        if r < p_probs_all[k][tok] / q_dists[k][tok]:
            accepted.append(tok)
        else:
            residual = np.maximum(p_probs_all[k] - q_dists[k], 0)
            residual /= residual.sum()
            accepted.append(np.random.choice(len(residual), p=residual))
            return accepted
    # 4. All K accepted → sample bonus token from target
    accepted.append(np.random.choice(len(p_probs_all[-1]), p=p_probs_all[-1]))
    return accepted
```

## Utilisez-le

- **vLLM**et **SGLang**Toutes les fonctionnalités sont utilisées dans le système de gestion de la sécurité.`--speculative-config`传入包含 `method`- Je suis là.`model`et `num_speculative_tokens`Les résultats de la recherche ont été obtenus en 1er janvier.`"method": "eagle3"`Il y a une autre.
- **NVIDIA TensorRT-LLM**La méduse et l'aigle sont en vie.
- **参考草稿模型：** `Qwen/Qwen3-0.6B`(pour Qwen3-32B 生成草稿)`meta-llama/Llama-3.2-1B-Instruct`(pour Llama 3.x 70B 生成草稿)
- **Medusa 头（Medusa Heads）**(Cai 等人,2024,Medusa: Based on multiple solutions 推理加速框架): ne pas utiliser le modèle de projet, mais augmenter la valeur de K 个并行预测头, déployer plus simple, le taux d'acceptation est légèrement inférieur à EAGLE.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-speculative-tuning.md`, cette compétence analyse objectif modèle chargement, sélectionner le modèle de projet K( longueur du projet) 、 largeur du bois ≈ température, ainsi que quand retourner à la normale

## 练习(Les exercices)

1. 实现精确拒绝规则并实测验证──分别使用 `speculative_decode`L'objectif est de générer 10K de échantillons, calculer la différence totale de distribution des deux sorties (Total Variation Distance,TV), devrait être inférieur à 0,01。

2. 计算加速公式──给定固定 `α`et `K`, dessiner le nombre de mots prévus de chaque objectif, demander $\alpha \in \lbrace 0.5, 0.7, 0.9 \rbrace$Le meilleur de l' heure$K$Il y a une autre.

3. 訓練微型草稿──以 124M GPT-2 为目标,在 100M 词元上使用 KL 损失蒸 30M GPT-2 草稿──在留出文本上测量 `α`, prévue pour 0,60,7。

4.  réaliser EAGLE 式树状草稿──草稿 ce n'est plus une chaîne de sortie, mais c'est à chaque sortie de profondeur que se déroulent les 3 branches.

5. 测量失败模式──在温度=1.5的高随机性下运行推测解码,显示 α 大幅下降,且因草稿开销导致算法比普通解码更慢──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 目标模型（Target Model） | “大模型” | 希望从中采样的慢速高质量模型，服从 p 分布 |
| 草稿模型（Draft Model） | “推测者” | 小型快速预测器，服从 q 分布，规模小 5–30 倍 |
| K / 草稿长度（Draft Length） | “向前看” | 每轮验证所推测的词元数 |
| α / 接受率（Acceptance Rate） | “命中率” | 每词元草稿提议被接受的概率 |
| 精确拒绝规则（Exact Rejection Rule） | “接受测试” | 保持目标分布的 r < p/q 比较 |
| 残差分布（Residual Distribution） | “修正后的 p-q” | (p - q)+ / ||(p - q)+||_1，拒绝时用于采样的分布 |
| 树状草稿（Tree Drafting） | “分支推测” | 草稿输出候选树，用树结构注意力掩码一次验证 |
| 树注意力掩码（Tree Attention Mask） | “拓扑掩码” | 编码树拓扑的因果掩码，各节点只关注祖先 |
| Medusa 头（Medusa Heads） | “并行头” | 在目标本身增加 K 个预测头，不需要独立草稿模型 |
| EAGLE 特征复用（EAGLE Feature Reuse） | “隐藏状态草稿” | 输入为目标最后隐藏状态而非原始词元，从而缩小草稿 |
| 测试时模拟损失（Test-Time Simulation Loss） | “EAGLE-3 训练” | 用匹配目标测试时分布的输出训练草稿，而非教师强制 |

## 延伸阅读(Profondir la lecture)

- [Leviathan、Kalai、Matias，2023：通过推测解码实现 Transformer 快速推理](https://arxiv.org/abs/2211.17192): précisément rejeter les règles et l'analyse théorique accélérée
- [Chen、Borgeaud、Irving 等人，2023：用推测采样加速大语言模型解码](https://arxiv.org/abs/2302.01318)Le thème de la rédaction de la série est:
- [Cai、Li、Geng、Wang、Wang、Zhu、Dao，2024：Medusa，基于多个解码头的简单 LLM 推理加速框架](https://arxiv.org/abs/2401.10774):以并行头替代草稿模型──
- [Li、Wei、Zhang、Zhang，2024：EAGLE，推测采样需要重新思考特征不确定性](https://arxiv.org/abs/2401.15077): Caractéristiques et réutilisation et ébauche de la plante
- [Li 等人，2024：EAGLE-2，通过动态草稿树加速语言模型推理](https://arxiv.org/abs/2406.16858)Le projet de loi de la Commission européenne sur les droits de l'homme
- [Li 等人，2025：EAGLE-3，通过训练时测试扩大大语言模型推理加速](https://arxiv.org/abs/2503.01840): formation et test de distribution correspondant
- [Fu、Haotian、Peng 等人，2024：用前瞻解码打破 LLM 推理的顺序依赖](https://arxiv.org/abs/2402.02057)Le code de déchiffrement est un code de déchiffrement.
