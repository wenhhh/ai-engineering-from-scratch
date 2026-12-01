# 推测解码:起草、验证、重复(Décodage spéculatif  Développement, vérification, répétition)

> Le code de résolution est en série, chaque mot attend le premier. Le modèle de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution de résolution.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(Le problème)

70B Grand modèle de langage dans H100 上采样一个词元约30 ms,3B 草稿模型约3 ms──如果让3B 提前起草 5 词元,再用70B *一次*验证全部 5 词,总计 $5 \times 3 + 30 = 45$ms, le plus accepté 5 个词元; directement générer`5×30 = 150 ms`                                                                                                                                                                                                                                                              

Cette technique doit être maintenue distribuée.**分布完全相同**Il ne faut pas sacrifier la qualité, il faut accélérer.

Les projets de révision des normes de sécurité et de sécurité des services de sécurité et de sécurité des entreprises

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型, tels que Llama 3 1B,加验证模型, tels que Llama 3 70B。
2. **Medusa（Cai，2024）。**验证模型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `t+1..t+k`, sans avoir besoin de modèle de projet indépendant
3. **EAGLE 家族（Li，2024、2025）。**Le taux d'acceptation des projets est généralement plus élevé que le niveau standard, généralement 34 fois.
4. **前瞻解码（Lookahead decoding，Fu，2024）。**Jacobi 代,完全不需要草稿模型──自我推测,较小众但无需依赖──

En 2026, tous les projets de production de la technologie de production seront acceptés pour la mise en œuvre de la stratégie de développement de la technologie de production de la technologie de production de la technologie de production de la technologie de production de la technologie de développement de la technologie de production de la technologie de production de la technologie de production de la technologie de la production de la technologie de la production de la technologie de production de la technologie de la production de la production de la technologie de la production de la production de la technologie de la production de la production de la production de la technologie de la production de la production de la technologie de la production de la production de la production de la production de la technologie de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la production de la société de la société de la société de la société de la société de la société de la société de la société de l'Europe.

## 概念(Le concept)

### 核心算法 (l'algorithme du cœur)

给定验证模型 $M_q$Avec un modèle de dessin plus abordable$M_p$- Le numéro de la liste:

1. 设 $x_1 \ldots x_k$Pour le moment, je suis en train de me lancer.
2. **起草**: usage $M_p$Autogestion proposée $d_{k+1}, d_{k+2}, \ldots, d_{k+N}$,草稿概率为 $p_1 \ldots p_N$Il y a une autre.
3. **并行验证**Dans le$x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$Une fois de plus.$M_q$Je suis en position .$k+1 \ldots k+N+1$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $q_1 \ldots q_{N+1}$Il y a une autre.
4. **从左至右接受或拒绝草稿词元**Pour chacun$i$, en général$\min(1, q_i(d_i) / p_i(d_i))$- Je le sais.
5. À la place$j$La première fois que l'on refuse, on se retrouve dans la distribution des déchets.$(q_j - p_j)_+$采样 $t_j$J'ai été abandonné.$j$Après tout le projet.
6. Si tout le monde$N$Je suis d'accord.$q_{N+1}$额外采样一个 $t_{N+1}$, qui est gratuit.

Les techniques de distribution de différence sont essentielles en mathématiques, ce qui rend la distribution de sortie précise égale à celle de la distribution de différence.$M_q$À partir de zéro.

### 什么决定加速比(Ce qui détermine la vitesse)

设 $\alpha$Pour chaque projet, le taux d'acceptation est prévu.$c$Pour le projet et le coût de l'essai:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码每 $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

典型经验:$\alpha = 0.75$- Je suis là.$N = 5$Le coût de la rédaction est de 5 fois le coût de la rédaction, le coût total du rédaction est de 2,5 fois le coût de la rédaction.

**$\alpha$ 取决于：**

- 草稿近近验证模型程度──同家族、同训练数据可显著提高$\alpha$Il y a une autre.
- 解码策略──贪心草稿对贪心验证模型时 $\alpha$La température est plus difficile à adapter, le taux d'acceptation baisse.
- 任务类型──代码和结构化输出更可预测, taux d'acceptation plus élevé;

### Medusa:没有草稿模型的草稿(Medusa  projets sans modèle de projet)

Medusa utilise le modèle de test en plus de la production de projet de modèle.`t`- Le numéro de la liste:

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

Chaque tête produit sa propre valeur logique. Lorsqu'elle émet des suggestions, elle forme une séquence de candidatures à partir de chaque échantillon, en utilisant à nouveau le programme d'attention à la fois avant et après vérification, tout en considérant la rédaction de toutes les candidatures.

L'avantage est qu'il n'y a pas de deuxième modèle. L'absence est d'augmenter les paramètres entraînables, nécessitant environ 1B de mots de surveillance et de phase de régularisation, le taux d'acceptation est légèrement inférieur à celui du modèle de projet de référence.

### Eagle: Reutiliser l'état caché pour obtenir un meilleur drapeau

EAGLE-1/2/3(Li 等,20242025) utilisant un modèle de projet de transformateur de type micro, généralement de 1 étage, le dernier étage du modèle de réception est caché. Le projet de projet de modèle de réception montre que la prédiction et la distribution de sortie de l'essai sont très liées, le taux d'acceptation passe de 0,6 à 0,85+.

EAGLE-3(2025) augmenter les candidatures pour la recherche de l'arbre.

### KV 缓存的协调(La danse cache de KV)

验证把 $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长 $N$ Si un projet est rejeté, il doit être révisé jusqu'à ce qu'il ait été accepté.

Produit réalisé`--speculative-config`、TensorRT-LLM's LookaheadDecoder) utilise le KV provisoire 缓冲区 pour traiter ce problème:

```figure
draft-verify-tokens
```

## 动手实现(Cachez-le)

参见 `code/main.py` réaliser un algorithme de détachement de la base, c'est-à-dire de rejet des étapes et de la distribution des déchets, comprenant:

- 大模型: pour la rédaction de la distribution à la main, l'exécution de la détermination est plus facile à résoudre.
- 草稿模型: pour la distribution du grand modèle
-  acceptation/déni de cycle, produisant une distribution de bord identique à celle du modèle direct 

`code/main.rs`est une version Rust 移植 de la même fonction et de l'expression, uniquement en utilisant la base de données standard.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步: refuser 步骤(Étapes 1: la phase de rejet)

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`est un nombre moyen,`q_prob`est la probabilité que le modèle de validation donne le texte du projet,`p_prob`Le modèle de Leviathan est un modèle de référence qui est un modèle de référence.

### 第 2 步: distribution restante

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

Œuvres de l'homme`q`- Je ne sais pas .`p`, la valeur négative est de 0, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration, la réintégration et la réintégration.

### 第 3 步:一次推测步骤(Étapes 3: une étape spéculative)

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts = []
    p_probs = []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        q_prob = q_dists[i][d]
        p_prob = p_probs[i]
        if u < min(1.0, q_prob / p_prob if p_prob > 0 else float("inf")):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    prefix = prefix + [sample(q_dists[N], rng)]
    return prefix
```

接受五个,加一个奖励词元,一次验证前向产生六个词元──

### 第 4 步:测量接受率(Étapes 4: mesure le taux d'acceptation)

Dans le cadre de la mise en œuvre de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction de la rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction du rédaction

### 第5 étape:验证分布等价性(Étape 5: vérifier l'équivalence de la distribution)

实测推测 cycle génération des mots, devrait être en accord avec directement de la prise de modèle de test 实测推测循环生成词元的直方图.

## 实际应用(Utilisez-le)

La mise en œuvre de la politique de sécurité

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

Jusqu'en 2026 année, TensorRT-LLM fournit le plus rapide chemin de la Méduse.`faster-whisper`Pour le grand sourire, j'ai fait une petite résolution de ce modèle.

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序列 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单序 单 单序 单序 单序 单 单 单序 单 单序 单 单 单 单序 单 单 单序 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 单 
- à haute créativité ou à haute température,$\alpha$Je vais descendre.
- Le modèle de projet augmentera la survie.

## 交付成果(Envoyez-le)

参见 `outputs/skill-spec-decode-picker.md`△ Ce savoir-faire est utilisé pour la mise en place de nouveaux projets de recherche.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, confirmant une distribution de la proposition avec un modèle de vérification directement par exemple, en 50 000 mots, le carré d'essai p > 0,05。
2. **中等。**Dans le$\alpha = 0.5, 0.7, 0.85$下绘制加速比(每大模型前向产生的词元数) À propos de $N$Les fonctions sont différentes.$\alpha$Le meilleur$N$◊                                                                                                                                                                                                                                                              $(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型Medusa:取第14 课综合实践 GPT, ajouter 3 额外语言模型头,预测 t+2、t+3、t+4──
4. **困难。**实现回滚:从 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝――验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 草稿模型（Draft model） | “便宜的那个” | 提出候选词元的较小模型，通常比验证模型便宜 10–50 倍。 |
| 验证模型（Verifier） | “大的那个” | 我们要保持其分布的目标模型，每推测步骤运行一次。 |
| 接受率（Acceptance rate，$\alpha$） | “草稿多常正确” | 验证模型接受草稿的逐词元概率，通常 0.7–0.9。 |
| 残差分布（Residual distribution） | “拒绝后的备用分布” | 归一化的 `(q - p)_+`，拒绝时从中采样可保留验证模型分布。 |
| 奖励词元（Bonus token） | “免费的那个” | 全部 N 个草稿被接受时，再从验证模型下一步分布采样一个。 |
| Medusa | “无独立草稿的推测” | 验证模型上的多个语言模型头并行预测 t+1..t+k。 |
| EAGLE | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的微型 Transformer 草稿。 |
| 前瞻解码（Lookahead decoding） | “Jacobi 迭代” | 通过不动点迭代自我推测，无需草稿模型。 |
| 树注意力（Tree attention） | “同时验证多个候选” | 同时考虑多条草稿续写的分支验证。 |
| KV 回滚（KV rollback） | “撤销拒绝的草稿” | 临时 KV 缓冲区，接受时提交，拒绝时丢弃。 |

## 延伸阅读(Profondir la lecture)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)Le système de calcul de la valeur de l'égale
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318)Le même temps, il a proposé que Bernard refuse de prouver clairement.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)Le thème de la méduse est:
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077):Eagle-1, le récit de la rédaction de la présente loi.
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858)Le défi de la réforme est de réduire les coûts de production.
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840)- Il est bien.
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057): 无草稿的前方案──
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html)Le modèle de production est le modèle de production de l'ensemble des quatre stratégies.
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE):Eagle-1/2/3 参考代码──
