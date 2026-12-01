# 推测解码与 EAGLE-3(Décodage spéculatif et EAGLE-3)

> 阶段 7 第 16 课已证明数学结论:Leviathan 拒绝规则精确保留验证模型的分布──本课从训练角度解读 2026年生产推测解码──EAGLE-3 将草稿模型从廉价近似变成专门设计的小网络,使用验证模型自隐状态训练,再加入训练时测试循环,使训练与推理分布一致──结果是端到端提升速度3到6.5倍,聊天任务逐词接受率超过0.9,且不牺牲分布精度──2026年每一个生产推都默认提供了它──

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 16 课（推测解码数学），阶段 10 第 12 课（推理优化）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Utiliser une phrase pour décrire la théorie de Léviathan, et prouver la distribution et la génération de modèles et de modèles de test de la génération de cycles de hypothèse.
- Réalisé de l'origine de la proposition de règlement (CE) du Léviathan 2023) à l'évolution de l'EAGLE EAGLE-2 et de l'EAGLE-3, soulignant chaque étape de l'élimination des limites spécifiques.
- 根据接受率 `α`Comparé au coût du modèle de projet et de test`c`计算预期加速,并为各区间选择最优草稿长度 `N`Il y a une autre.
- De la réalisation de la totalité du cycle de dépôt: de la mise en œuvre, de l'essai, de la réception de la distribution des déchets, de la réception des valeurs de cache, ainsi que de la totalité des valeurs de récompense de sortie et de la réception.

## 问题(Le problème)

70B 模型在 H100 上自归归解码,可能每秒只生成35个词元──GPU 远未和,上限来自内存带宽:每个词元从高带宽内存(HBM) 载入70B权重,执行一步运算,产生一个浮点数──计算单元大多置──

推测解码将其转化为可解决的吞吐量问题――低成本草稿通过 `N`La première étape de la propagation`N`个词元──验证模型对前和全部 `N`个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个草稿 个个个个个个个个个个个个`i`La répartition des résultats de l'étude est conforme au projet.`N+1`个接受词元,而非一个──

关键定理由 Leviathan、Kalman、Matthias dans le ICML 2023  propose: la distribution de sortie et la prise de modèle de test directe sont complètement identiques, pas approximatifs, mais entièrement cohérents.

阶段 7 第 16 课提供数学,本课提供训练──优质草稿的加速收益可达到廉价草稿的2倍──EAGLE、EAGLE−2、EAGLE-3;; Li 等,20242025)

## 概念(Le concept)

### 不变量:Leviathan 拒绝采样(L'invariable: échantillonnage de rejet du Leviathan)

Pour faire`p(t)`Pour déterminer la distribution des mots et des expressions du modèle,`q(t)`Pour la répartition du modèle de test.`d ~ p`, en général`min(1, q(d) / p(d))` acceptation  refusation `(q - p)_+ / ||(q - p)_+||_1`采样──最终样本服从 `q` quoi qu'il en soit `p`Il y a beaucoup de différences, c'est tout: plus de différences, plus de refus, plus de fréquence, mais le sort est toujours précis.

Il va`N`Pour la première fois, il y a une différence.`prefix + d_1 + ... + d_N`Il suffit d'exécuter une fois le modèle d'essai avant de se propager.`q_1, q_2, ..., q_{N+1}` De gauche à droite, première fois en position `j`拒绝时, de `residual(q_j, p_j)`采样并停止──全部接受时,从 `q_{N+1}`采样一个奖励词元(Token bonus)

### 加速由什么决定(Ce qui détermine la vitesse)

Pour faire`α`Pour chaque projet de loi, le taux d'acceptation prévu,`c = cost(draft) / cost(verifier)`Pour le coût comparatif, le nombre de mots acceptés prévus pour chaque modèle de test avant de se propager est:

```math
\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}
```

Le temps réel de chaque expression est de l' heure prévue.`(N * c + 1) / E[accepted]`Pour moi.`N`Pour le mieux, on peut trouver le meilleur point.`α = 0.8, c = 0.05`, le meilleur `N`Environ 57, accélérer 3,2 fois.`α = 0.95, c = 0.02`, le meilleur `N`Environ 810 fois, accélérée à près de 5 fois.

Le facteur le plus important est:`α`❖ Fixée `N = 5`时, de `α = 0.6`(original) améliorer jusqu' à `α = 0.9`(EAGLE-3), le nombre de mots reçus prévus par expérience pré-orientée de propagation est passé de 2,2 à 4,1 ⋅ le même modèle d'essai, le volume de débit approximativement doublé ⋅

### 两年的演进 (La progression de deux ans)

**原始推测解码（Vanilla Speculative，Leviathan，2023）。**Le projet est un modèle de langue plus petit et plus grand, facile à intégrer,`α ≈ 0.6`Il faut qu'on accélère deux fois.

**EAGLE-1（Li 等，2024）。**Le projet est généralement un petit transformateur de deux niveaux, le dernier niveau du modèle de validation est caché pour l'entrée, prédiction directe.`α`Il est passé à 0,7 0,8 

**EAGLE-2（Li 等，2024）。**增加动态草稿树(Arbre de projet dynamique): cessée de proposer `N`个词元的单序列, mais plutôt proposer un petit nommé tree, utiliser un modèle de validation une fois à l'avant de se propager à travers un arbre de l'évaluation de l'attention, suivre le chemin de la plus haute probabilité.`α`≈ 0,85

**EAGLE-3（Li 等，2025，NeurIPS）。**Réinitialiser deux modifications. Tout d'abord, éliminer complètement les caractéristiques de prédiction de perte: EAGLE-1/2 trainage 草稿匹配验证模型隐藏状态, limiter l'augmentation des recettes de données; EAGLE-3 直接训练词元预测。 suivante introduction 训练时测(Trainage-time Test,TTT):

### 键值缓存回滚(KV cache déverrouillage)

验证在一次传播中将验证模型键值缓存扩展 `N`个条目──如果位置 `j`- Je suis désolé.`j-1`后缓存内容就不再正确──常见实现有两种:写入临时缓冲区,接受后提交(vLLM、TensorRT-LLM);或维护物理缓存与逻辑长度,在拒绝时截断──无论哪种,回滚成本都是层次的字节操作,相对前向传播可忽略──

Dans la recherche de l'arbre EAGLE-2, le modèle de validation est utilisé pour effectuer un calcul d'attention en suivant le cache non-faux de l'arbre.

### 2026 年草稿架构(Draft architectures en 2026)

| 策略 | 草稿类型 | `α` | 加速 | 训练成本 |
|----------|-----------|-----|---------|---------------|
| 原始方法（Vanilla） | 独立小型大语言模型 | 0.55-0.70 | 1.8-2.3× | 无（复用已有小模型） |
| Medusa | 验证模型上的额外语言模型头 | 0.65-0.75 | 2-3× | ~1B SFT 词元 |
| EAGLE-1 | 基于隐藏状态的单层 Transformer | 0.70-0.80 | 2.5-3× | ~60B 词元 |
| EAGLE-2 | EAGLE-1 + 动态草稿树 | 0.80-0.88 | 3-4× | ~60B 词元 |
| EAGLE-3 | 多层特征融合 + TTT | 0.88-0.92 | 3.5-6.5× | ~60-200B 词元 |
| 前瞻方法（Lookahead） | 无草稿（雅可比迭代，Jacobi Iteration） | 不适用 | 1.3-1.6× | 无 |

Il est là .`α`L'échantillon est le taux d'acceptation de chaque mot sur le chemin d'acceptation, en fonction du bas de page du chat, et le modèle de projet est le niveau de formation correspondant.`N`之前, veuillez d'abord faire des tests sur votre propre flux `α`Il y a une autre.

En 2026 année de production, VLLM et SGLang ont un point de contrôle disponible en utilisant EAGLE-3, sinon en utilisant EAGLE-2.

```figure
l5-spec-decode-eagle
```

## 动手实现(Cachez-le)

Je vous en prie .`code/main.py` C'est un cycle complet de levitaine de suggestion, contenant N 词元草稿、验证模型并行传播、 per position rejet、残差采样、奖励词元、键值回滚, ainsi que la distribution de sortie et directement de `q`采样一致的经验证──

### 第 1 步: refus de règlement

```python
def accept(q_prob, p_prob, u):
    if p_prob <= 0:
        return True
    return u < min(1.0, q_prob / p_prob)
```

### 第 2 步: distribution restante

```python
def residual(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    if s == 0:
        return list(q)
    return [r / s for r in raw]
```

### 第 3 步:完整推测步骤(Étapes 3: une étape spéculative complète)

`spec_step`De `p`起草 `N`个词元, encore une fois`q`评估验证全部草稿──对每个词元应用拒绝规则,首次拒绝时从残差分布采样修正──若全部接受,则从 `q_{N+1}`输出奖励词元──

### 第 4 步: clé de valeur de roulement de comptes

模拟器为每工作器跟踪逻辑 `kv_length` Accepter`k`个草稿时, exécuté `kv_length += k`La position`j`拒绝时,缓存已写到 `j`后,但逻辑长度设为 `prefix_length + j + 1`, qui est un changement de position après un changement de position.

### 第 5 步: Leviathan 检验(Étapes 5: le contrôle du Leviathan)

运行 50,000 个推测步骤, statistique de la répartition de l'expérience des mots, avec directement à partir `q`采样 50,000 样本比较;;卡方统计量(Chi-quadrat Statistics) devrait être bien inférieur à la valeur critique, en pratique, la vérification des critères

### 第 6 步: accélération avec α(Étapes 6: accélération contre α)

Avec une grandeur différente`p`- Je suis désolé.`q`,扫描草稿质量──测量 `α`, redéfinir chaque expérience de formation prévue avec le nombre de mots`α`Avec `N`Les éditions de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de l'édition de la série de la série de l'édition de la série de la série de l'édition de la série de la série de la série de l'édition de la série de la série de la série de la série de la série de édition de édition de la série de édition de la série de édition de la série de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de édition de é`α ≈ 0.9`) comment faire pour obtenir 45 个词元

## 实际应用(Utilisez-le)

Utilisation de la classe de production de l' EAGLE-3 `vllm serve`- Le numéro de la liste:

```bash
vllm serve meta-llama/Llama-3.3-70B-Instruct \
  --speculative-config '{
    "model": "yuhuili/EAGLE3-LLaMA3.3-Instruct-70B",
    "num_speculative_tokens": 5,
    "method": "eagle3"
  }'
```

Selon le thème de l'Eagle-3, dans le H100, la capacité de débit de l'Eagle-3 est de 1,38 fois supérieure à celle du débit initial de l'Eagle 64.

适合使用推测解码的场景:

- P50 延迟比峰值吞吐量更重要任何交互聊天负载──
- 代码生成与结构化输出(JSON、SQL) ―― objectif de distribution hauteur prévisible, donc `α`- Plus de 0,9
- 长文本生成(1000词元) ―― l'accélération de la vente de déchets continue à générer des bénéfices。

Scène de l'événement:

- 很小的模型(< 3B), le projet n'est pas moins bon que l'essai du modèle.
- La mise en service de la CPU de petite taille de lot 1 est sans valeur.
- 导致 `α`La température de la chute est très élevée.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-eagle3-tuner.md`◊ donner une idée de la charge (模型、批大小、目标延迟、任务画像),`N`La température est en train de changer.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirme que dans le cas de 50 000 échantillons de Léviathan, la statistique de la carapace est inférieure à 95% de la valeur critique.

2.  Fixée `α`Pour 0,9`c`Pour 0,04`N`De 1 à 10 ⋅ tracer le nombre de mots prévus à chaque fois que vous utilisez le temps réel de chaque mot, en déterminant le temps réel le plus petit ⋅`N`, expliquer la forme du mouvement

3. 修改代码模拟 EAGLE-2 树搜索: chaque étape du projet de loi`[2, 2, 2]`Le modèle de validation est effectué une fois, la probabilité la plus élevée de réussir le processus de validation est de gagner.`α`Comparer avec chaque expérience le nombre total de mots, en même calcul que la ligne de chaîne de calcul.

4. Pour deux séries de mise en œuvre de la série de valeurs de roulement de la série A, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la série B, la dernière, la dernière, la dernière, la dernière, la plus la plus la plus la plus la plus la plus la plus la plus importante, la plus la plus importante, la plus la plus importante, la plus la plus importante, la plus la plus importante.`kv_length`, et pas de travail.

5. 阅读EAGLE-3 论文第 4 节(训练时测试,Training-Time Test) ・・・用两句解释:没有 TTT 的朴素草稿训练为何存在暴露偏差(Exposition Bias),以及训练时输入自预测为何能修改它──联系序列到序列(seq2seq) 中的计划采样(Scheduled Sampling)文献──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Leviathan 规则（Leviathan Rule） | “min(1, q 除以 p)” | 以 `min(1, q(d)/p(d))` 进行伯努利接受或拒绝；拒绝时从残差采样即可精确保留验证分布 |
| 残差分布（Residual Distribution） | “q 减 p 的正部，再归一化” | 将 `(q - p)_+` 截断到非负并重新归一化，是拒绝时应采样的正确分布 |
| 接受率 α（Acceptance Rate α） | “草稿答对的频率” | 拒绝规则下预期的逐词元伯努利成功概率，决定所有加速计算 |
| EAGLE-1 | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的小型 Transformer 草稿（Li 等，2024） |
| EAGLE-2 | “动态草稿树” | EAGLE-1 加候选续接树，通过一次验证传播中的树注意力评分 |
| EAGLE-3 | “训练时测试” | 去掉特征预测损失，直接训练词元预测，训练时向草稿输入自身输出 |
| 训练时测试（Training-time Test，TTT） | “修复暴露偏差” | 训练时自回归运行草稿，使训练与测试输入分布匹配，直接对应计划采样 |
| 键值回滚（KV Rollback） | “撤销拒绝草稿” | 拒绝后将验证模型键值缓存重置到已接受前缀长度的记账操作 |
| 奖励词元（Bonus Token） | “免费那个” | 全部 `N` 个草稿被接受时，从 `q_{N+1}` 额外采样一个，无需额外验证模型成本 |
| 树注意力（Tree Attention） | “一次验证很多候选” | 使用遵循草稿树拓扑的非因果掩码，一次前向传播计算树中每个节点的 `q_i` |

## 延伸阅读(Profondir la lecture)

- [Leviathan、Kalman、Matias：《通过推测解码实现 Transformer 快速推理》（arXiv:2211.17192，ICML 2023）](https://arxiv.org/abs/2211.17192): Thèse de fondation et thèse de prix
- [Chen 等：《使用推测采样加速大语言模型解码》（arXiv:2302.01318）](https://arxiv.org/abs/2302.01318): Les méthodes proposées par l'Independent, preuve claire
- [Li 等：《EAGLE：推测采样需要重新思考特征不确定性》（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077):Eagle-1, rédaction de projet en condition de mise en cache
- [Li 等：《EAGLE-2：通过动态草稿树加速语言模型推理》（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858):动态树搜索
- [Li 等：《EAGLE-3：通过训练时测试扩展推理加速》（arXiv:2503.01840，NeurIPS 2025）](https://arxiv.org/abs/2503.01840):2026 année de production
- [Cai 等：《Medusa：多解码头》（arXiv:2401.10774）](https://arxiv.org/abs/2401.10774): sans besoin de modèle de projet
- [vLLM 推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode.html): intégration de toutes les stratégies de référence de production standard
