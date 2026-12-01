# • la mise en œuvre de la politique de proximité (PPO)

> A2C, chaque fois qu'il est mis à jour, abandonne sa trajectoire. Le PPO propose cette méthode en 2026, qui reste un algorithme de trajectoire par défaut en 2026.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题(Le problème)

A2C (第 07 课) est la même méthode stratégique:$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$Une fois, une fois, une fois.$\pi_\theta$En revanche, les données de la technologie sont devenues des données stratégiques.

采集轨迹很昂贵── Dans Atari, une seule fois une seule piste a été mise à disposition à travers 8 environnements × 128 étapes = 1024 étapes de transfert, il faut 10 secondes de temps de fonctionnement de l'environnement── une seule fois une nouvelle étape a été mise à jour et elle a été abandonnée.

La stratégie de confiance dans la région de la confiance (TRPO;Schulman, 2015) a d'abord résolu ce problème:$\delta$ La théorie est simple, mais chaque mise à jour doit être réalisée à la même échelle.

PPO(Schulman et autres, 2017) avec un simple objectif de coupe pour remplacer le domaine de confiance de la loi.

## 概念(Le concept)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

C'est une nouvelle stratégie par rapport à la stratégie de collecte de données.$r_t = 1$Indiquer qu'il n'y a pas de changement;$r_t = 2$Indiquer une nouvelle stratégie$a_t$La probabilité est deux fois plus élevée que l'ancienne stratégie.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

Deux branches:

- Je suis un bon$A_t > 0$, et le taux tente de dépasser $1 + \epsilon$, coupure de la échelle: ne pas augmenter la probabilité de bons mouvements à une probabilité supérieure à l'ancienne$+\epsilon$Je suis là.
- Je suis un bon$A_t < 0$Le taux a tenté de tomber.$1 - \epsilon$(ce qui signifie que par rapport à l'ancienne stratégie, nous allons faire de mauvais mouvements plus impossible), réduire la température de changement: ne pas faire de mauvais mouvements pressés à une probabilité plus basse que l'ancienne.$-\epsilon$Voici le résumé.

`min`处理另一个方向: si le ratio se déplace dans une direction favorable, vous obtenez toujours une tendance, en ayant un effet négatif, en ne coupe pas le côté.

La valeur typique est $\epsilon = 0.2$Il est en train de mourir.$r_t$Pour le schéma de la variable, on obtient une fonction de la ligne:

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

Les acteurs et les critiques sont généralement comparables à A2C.$c_v = 0.5$- Je suis là.$c_e = 0.01$- Je suis là.$\epsilon = 0.2$Il y a une autre.

**训练循环。**

1. Dans le$N$个并行环境中各采集 $T$- Je suis là.$N \times T$条转移──
2. 計算优势 (GAE),并结为常量──
3. Il va$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$Je suis en train de faire une photo.
4.  entraînement $K$Ronde, pour chacun`(s, a, A, V_target, log π_old(a|s))`Petit groupe:
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$Il y a une autre.
   -  appli $L^{\text{CLIP}}$、Périt de valeur et de pertes ̇
   - 执行梯度更新──
5. J'ai abandonné le chemin, je suis revenu à la première étape.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 很稳健: la valeur spécifique est de ±50%

**KL 惩罚变体。**Le premier article a également proposé l'adaptation à KL 惩罚:$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$, selon l' observation de KL 调整 $\beta$ La version de coupe est plus tard largement utilisée, mais la KL est encore utilisée par RLHF, car la KL est une exigence indépendante par rapport à la stratégie de référence.

```figure
ppo-clip
```

## 动手实现(Cachez-le)

### 第 1 步:采集轨迹时记录 `log π_old(a | s)`(Étapes 1: capturer l'ancienne probabilité de log)

```python
for step in range(T):
    probs = softmax(logits(theta, state_features(s)))
    a = sample(probs, rng)
    s_next, r, done = env.step(s, a)
    buffer.append({
        "s": s, "a": a, "r": r, "done": done,
        "v_old": value(w, state_features(s)),
        "log_pi_old": log(probs[a] + 1e-12),
    })
    s = s_next
```

快照只在采集轨迹时采一次,后续各轮更新中不变──

### 第 2 步:计算 GAE 优势,第 07 课(Étapes 2: calculer les avantages de la GAE)

Par rapport à A2C, la réduction en masse est la même.

### 第 3 步:裁剪替代目标更新(Étap 3: mise à jour de substitution coupée)

```python
for _ in range(K_EPOCHS):
    for mb in minibatches(buffer, size=64):
        for rec in mb:
            x = state_features(rec["s"])
            probs = softmax(logits(theta, x))
            logp = log(probs[rec["a"]] + 1e-12)
            ratio = exp(logp - rec["log_pi_old"])
            adv = rec["advantage"]
            surrogate = min(
                ratio * adv,
                clamp(ratio, 1 - EPS, 1 + EPS) * adv,
            )
            # backprop -surrogate, add value loss, subtract entropy
            grad_logpi = onehot(rec["a"]) - probs
            if (adv > 0 and ratio >= 1 + EPS) or (adv < 0 and ratio <= 1 - EPS):
                pg_grad = 0.0  # clipped
            else:
                pg_grad = ratio * adv
            for i in range(N_ACTIONS):
                for j in range(N_FEAT):
                    theta[i][j] += LR * pg_grad * grad_logpi[i] * x[j]
```

 été coupé → 梯度为零是PPO's core mode。 si la nouvelle stratégie a déjà dévié vers la direction favorable, le renouvellement s'arrête。

### 第4 步:价值与(Étapes 4: valeur et entropie)

 Comme A2C, rejoignez les normes de MSE visées par les critiques, ainsi que les récompenses des acteurs

### 第5 步: diagnostique

Chaque mise à jour de surveillance trois éléments:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$Il faut rester là.`[0, 0.02]`Si tu veux`0.1`, réduit `K_EPOCHS`Ou `LR`Il y a une autre.
- **裁剪比例（Clip Fraction）**: le taux de$[1-\epsilon, 1+\epsilon]$                                                                                                                                                                                                                                                              `~0.1-0.3`若为 `~0`, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe, coupure de coupe de coupe, coupure de coupe, coupure de coupe de coupe, coupure de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure de coupe de coupe, coupure`LR`Ou `K_EPOCHS`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `~0.5+`Il faut les réduire.
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$◊ Mesurer la qualité des commentaires, avec l'apprentissage à 1

## - Je suis en train de vous dire.

- **裁剪系数不合适。** $\epsilon = 0.2$Il est vrai que c'est un problème.`0.1`La mise à jour sera trop conservée,`0.3+`Il est facile de ne pas être sûr.
- **训练轮数过多。** $K > 20$ souvent en raison de la stratégie$\pi_{\text{old}}$Il est trop loin pour que l'entraînement soit instable.
- **没有奖励归一化。**Les mesures de récompense sont utilisées pour réduire la consommation de récompenses.
- **忘记优势归一化。**La réduction de la quantité de produits en 0 est une pratique standard.
- **学习率不衰减。**Le PPO bénéficie d'un taux d'apprentissage de déclin à zéro.
- **重要性比率计算错误。**Pour assurer la valeur de la valeur stable, toujours utilisez `exp(log_new - log_old)`, au lieu de `new / old`Il y a une autre.
- **梯度符号错误。**Objectif de mise au maximum = * minimisation* $-L^{\text{CLIP}}$◊ Les erreurs de PPO les plus fréquentes sont les

## 实际应用(Utilisez-le)

En 2026, le PPO est un algorithme de formation de force et de force dans de nombreux domaines, couvrant une gamme de domaines:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

La structure de la PPO* perdue*, c'est-à-dire la réduction de l'objectif + de la valeur + de la valeur, est le cadre de base de la DPO、 la GRPO 和 presque tous les RLHF 流水线。

## 交付成果(Envoyez-le)

保存为 `outputs/skill-ppo-trainer.md`- Le numéro de la liste:

```markdown
---
name: ppo-trainer
description: 为给定环境生成 PPO 训练配置和诊断计划。
version: 1.0.0
phase: 9
lesson: 8
tags: [rl, ppo, policy-gradient]
---

给定环境和训练预算，输出：

1. 轨迹规模。`N` 个环境 × `T` 步。
2. 更新调度。`K` 轮、小批量大小、学习率调度。
3. 替代目标参数。`ε`（裁剪）、`c_v`、`c_e`，开启优势归一化。
4. 优势。使用 GAE(`λ`)，明确 `γ` 和 `λ`。
5. 诊断计划。KL、裁剪比例、解释方差的阈值及告警。

拒绝 `K > 30` 或 `ε > 0.3`，因为信赖域不安全。没有优势归一化或 KL/裁剪监控时，拒绝运行 PPO。裁剪比例持续高于 0.4 时标记为漂移。
```

## 练习(Les exercices)

1. **简单。**Dans le monde entier$\epsilon=0.2, K=4$运行 PPO──在环境步数相相同时, comparer avec A2C (en anglais seulement)
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$, tracer le récit avec la courbe de changement de l'environnement, et suivre chaque mise à jour de la moyenne KL.$K$Il va exploser quand ?
3. **困难。**Utiliser l'adaptation KL 惩罚替代裁剪替代目标:若 $\mathrm{KL} > 2 \cdot \text{target}$则将 $\beta$翻倍,若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖剪裁的表现──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 重要性比率（Importance Ratio） | “r_t(θ)” | $\pi_\theta(a \mid s) / \pi_{\text{old}}(a \mid s)$；相对于采集数据策略的偏离。 |
| 裁剪替代目标（Clipped Surrogate） | “PPO 的主要技巧” | $\min(r \cdot A, \mathop{\mathrm{clip}}(r, 1-\epsilon, 1+\epsilon) \cdot A)$；有利方向超出裁剪边界后梯度变平。 |
| 信赖域（Trust Region） | “TRPO / PPO 的意图” | 限制每次更新的 KL，以保证单调改进。 |
| KL 惩罚（KL Penalty） | “软信赖域” | PPO 的替代形式：$L - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$，使用自适应 $\beta$。 |
| 裁剪比例（Clip Fraction） | “多久触发一次裁剪” | 诊断指标，应为 0.1-0.3；超出说明调参不当。 |
| 多轮训练（Multi-epoch Training） | “数据复用” | 每条轨迹训练 K 轮，以方差代价换取样本效率。 |
| 近似同策略（On-policy-ish） | “基本同策略” | PPO 名义上是同策略，但 K>1 轮时会安全地使用略微离策略的数据。 |
| PPO-KL | “另一种 PPO” | KL 惩罚变体，用于本就约束参考策略 KL 的 RLHF。 |

## 延伸阅读(Profondir la lecture)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347): original论文──
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)Le président de la République a déclaré:
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990)Pour les PPO, les différents super-paramètres sont désintégrés.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)Le programme de PPO est utilisé dans le cadre de l'InstructionGPT,RLHF.
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html):清晰的现代讲解,附 PyTorch 实现──
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl): nombreux articles utilisés par un seul document PPO 参考实现。
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer)Le programme de production de PPO est utilisé dans le cadre de la formation de la langue.
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729)Le thème de la rédaction de la série est:
