# 游戏强化学习:AlphaZero、MuZero 与大语言模型推理时代(RL pour les jeux  AlphaZero, MuZero, et l'ère du raisonnement LLM)

> 1992 , TD-Gammon 仅用 TD 就在双陆棋中击败人类冠军。2016 , AlphaGo 击败李世石。2017 , AlphaZero 从零开始称国际象棋、将棋和围棋。2025 ,DeepSeek-R1 证明把PPO 换成GRPO 后,同方案也适用于推理──游戏是推动本阶段的每次突破的基准──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 05（DQN），阶段 9 · 08（PPO），阶段 9 · 09（RLHF），阶段 9 · 10（MARL）
**Time:** 约 120 分钟

## 问题(Le problème)

Le jeu possède tout ce dont il a besoin: un certain récompense (s) et un certain nombre de stratégies (s) pour résister à la réaction de la structure de plusieurs corps intelligents.

Le jeu est également un moyen de tester chaque fois une grande force majeure de formation.

Cette pratique complète est réalisée à l'aide d'un ensemble de trois architectures: AlphaZero, MuZero, GRPO,**自我对弈 + 搜索 + 策略改进**Les dernières sont progressivement diffusées par les premières; en particulier, le GRPO, utilise le schéma AlphaZero pour le modèle de logique de grandes langues, en utilisant les mots pour l'action, l'épreuve mathématique pour le signal de victoire.

## 概念(Le concept)

![AlphaZero ↔ MuZero ↔ GRPO：相同循环，不同环境](../assets/rl-games.svg)

**统一循环。**

```
while True:
    trajectory = self_play(current_policy, search)     # play game against self
    policy_target = search.improved_policy(trajectory) # search improves raw policy
    policy_net.update(policy_target, value_target)     # supervised on search output
```

**AlphaZero（2017）。**Silver et ainsi de suite.

- 策略价值网络:一个网络主干 $f_\theta(s) \to (p, v)$Il y a une autre.$p$Il est légal de faire le voyage.$v$Il est attendu que les résultats soient obtenus.
- 蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS): chaque étape peut être étendue$(p, v)$作为先验与自举──通过置信上界(UCB, adoption du PUCT)$a^{\ast} = \arg\max_a Q(s, a) + c \cdot p(a \mid s) \cdot \sqrt{N(s)} / (1 + N(s, a))$Il y a une autre.
- Je suis contre vous.$t$步,MCTS 访问分布 $\pi_t$成为策略训练目标──
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $L = (v - z)^2 - \pi \cdot \log p + c \cdot \lVert \theta \rVert^2$Il y a une autre.$z$Pour le résultat de la situation (+1 / 0 / -1):

Le même programme, qui consiste à effectuer des milliers de fois de soi-même sur chaque jeu, est devenu le maîtriseur de l'échec, du jeux de cartes et du jeu de cartes.

**MuZero（2019）。**Schrittwieser et autres proposés, ont abandonné les règles déjà connues exigences.

- Il est également possible de faire des recherches sur les différents types de modèles de dynamique latente.$(h, g, f)$- Le numéro de la liste:
  - $h(s)$:将观测编码为潜在状态──
  - $g(s_{\text{latent}}, a)$Le prix de la récompense est de 5 000 euros.
  - $f(s_{\text{latent}})$Le prix de l'échange est de 0,5%
- MCTS dans le même espace d'apprentissage.
-  adapté au jeu de société, à l'échec international, au jeu de société et à l'atari; un algorithme, n'a pas besoin de règles de connaissance.

**随机 MuZero（Stochastic MuZero，2022）。**加入随机动力学和机会节点, étendre à du jeu de cartes bi-terre

**Muesli、Gumbel MuZero（2022–2024）。**改进样本效率与确定性搜索──

**GRPO（2024–2025）。**Le schéma de DeepSeek-R1 ⋅ utilise le cycle de forme AlphaZero, pour le modèle linguistique:

-  jeu est de répondre à la mathématique, programmation ou question de raisonnement  gagnant                                                                                                                                                                                                                                                  
- 策略是大语言模型,动作是词元,状态是提示词加当前已生成的答案──
- 没有评论家,即 PPO 风格的 $V_\phi$Pour chaque mot, de la stratégie à la manière$G$个补全文,分别计算奖励,使用**组相对优势（Group-relative Advantage）** $A_i = (r_i - \text{mean}_r) / \text{std}_r$作为 REINFORCE 风格更新的信号──
- Comme le RLHF, il faut appliquer des stratégies de référence pour empêcher le déménagement.
- 完整损失:
  $L_{\text{GRPO}}(\theta) = -\mathbb E_{q, \lbrace o_i \rbrace} \left[ \frac{1}{G} \sum_i A_i \cdot \log \pi_\theta(o_i \mid q) \right] + \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$

没有学习得到的奖励模型,没有评论员,也没有MCTS. 基于规则的验证器提供奖励,组对基线取代评论员,并省去搜索步骤. 只有使用一小部分的计算量,就能在推理基准上达到或超过PPO-RLHF的质量.

**完整 R1 方案。**DeepSeek-R1 ((DeepSeek,2025) dans le même article

- **R1-Zero。**De DeepSeek-V3 基座模型发发发,不做 SFT,直接应用GRPO, using two reward fractional quantity:*准确性奖励*, selon les règles de vérification finale答案能否解析为正确数字、代码能否通过单元测试;以及*format奖励*, vérification补全文是否将思考链(Chain of Thought,CoT)包在`<think>…</think>`Après des milliers de pas, la longueur moyenne des réponses passe de 100 à 10 000 mots, le score de base mathématique passe à peu près à la première vue.
- **R1。**Utilisez quatre étapes de la ligne de circulation pour résoudre le problème de la lecture R1-Zero:
  1. **冷启动 SFT。** Collecter des milliers de pièces de démonstration de longue pensée, faire des contrôles et des modifications sur le modèle de base, fournir des points de départ lisibles ⋅
  2. **面向推理的 GRPO。**En plus de la préférence et du prix de forme, la réadhésion à la promotion de la cohérence linguistique empêche le changement de langage.
  3. **拒绝采样 + 第二轮 SFT。**De la force chimique à la recherche de 600K de traces de réflexion, seulement conserver la réponse finale correctement et penser à la trace lisible, à nouveau avec environ 200K de traces non réflexion SFT 样本(写作、问答、自我认知) 合并,重新微调基座模型──
  4. **全领域 GRPO。**Il est également possible de faire une série de séances de formation complémentaire, en couvrant les recommandations et les récompenses de règles (comme les récompenses générales pour les personnes en situation de handicap).

Le même article publie également six modèles de fumée, de Qwen-1.5B à Llama-70B, en passant par R1 推理轨迹做SFT 得到,学生端不做强化学习──

**推理为什么选择 GRPO 而非 PPO？**DeepSeekMath 论文(2024年 2月) donne trois raisons: 1) 1) non entraîner la valeur du réseau, diminuer la moitié du stockage; 2) 组基线自然处理推理任务产生的轨迹末端稀疏奖励; 3) 按提示词归化,使难度差异巨问题之间优势可比,而PPO's individual commentator does not do.

**无搜索与基于搜索。**Le jeu est divisé en deux routes:

- *长时域完全信息游戏*, comme le jeu de société, encore basé sur la recherche, AlphaZero / MuZero 占主导──
- *大语言模型推理*:生产环境尚无MCTS, using GRPO on complete track, 通过 N 选优分配推理计算――过程奖励模型(PRM)暗示未来可能重新引入逐步搜索──

```figure
f3-selfplay-ladder
```

## 动手实现(Cachez-le)

`code/main.py` réalisé**微缩 GRPO**Le problème du système est le même que celui du modèle de langage, mais il est plus simple.

### 第 1 步: micro type de vérificateur environnement

```python
QUESTIONS = [
    {"prompt": "q1", "correct": 3},
    {"prompt": "q2", "correct": 1},
]

def verify(prompt_idx, answer_token):
    return 1.0 if answer_token == QUESTIONS[prompt_idx]["correct"] else 0.0
```

L'équipe de vérification de GRPO est un groupe de tests ou d'examen de mathématiques.

### Deuxième étape: stratégie, pour chaque mot de la proposition

```python
def policy_probs(theta, p_idx):
    return softmax(theta[p_idx])
```

相当于以提示词为条件的大语言模型最后层输出──

### Section 3 步:组采样与组相对优势(Étapes 3: prélèvement de groupe et avantage par rapport au groupe)

```python
def grpo_step(theta, p_idx, G=8, beta=0.01, lr=0.1, rng=None):
    probs = policy_probs(theta, p_idx)
    samples = [sample(probs, rng) for _ in range(G)]
    rewards = [verify(p_idx, s) for s in samples]
    mean_r = sum(rewards) / G
    std_r = stddev(rewards) + 1e-8
    advs = [(r - mean_r) / std_r for r in rewards]

    for a, A in zip(samples, advs):
        grad = onehot(a) - probs
        for i in range(len(probs)):
            theta[p_idx][i] += lr * A * grad[i]
    # KL penalty: pull theta toward reference
    for i in range(len(probs)):
        theta[p_idx][i] -= beta * (theta[p_idx][i] - reference[p_idx][i])
```

Le groupe par rapport à l'avantage est DeepSeek dans les techniques de 2024, sans besoin de commentaires.

### Section 4 步: comparaison de la force de réaction avec la fonction sans valeur 基线

La même configuration, la même quantité de calcul, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de reprise, la même quantité de force de reprise, la même quantité de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise, la même quantité de force de reprise.

### 第 5 步: observer与 KL(Étapes 5: observer l'entropie et KL)

Le diagnostic est similaire à celui de la RLHF: la moyenne de la stratégie de référence KL, la stratégie , la récompense change avec le temps.

## - Je suis en train de vous dire.

- **利用验证器漏洞进行奖励投机。**GRPO  Héritage RLHF 风险: les validateurs ont des erreurs ou peuvent être utilisés, les grands modèles linguistiques trouveront des lacunes.
- **组太小。**组平均值基线的方差按 $1/G$变化(其标准误按 $1/\sqrt{G}$Il est petit.$G = 4$时优势信号噪声大; 标准选择为$G = 8$À 64...
- **长度偏差。**Les modèles de langage de grande longueur complissent le texte avec une probabilité de nombre différente.
- **纯自我对弈循环。**Les techniques de formation de type AlphaZero peuvent être utilisées dans les jeux généraux et dans les jeux.
- **搜索与策略不匹配。**AlphaZero entraînement 策略模仿搜索输出──策略网络若太小,无法表示搜索分布, entraînement est en arrêt──
- **计算门槛。**MuZero / AlphaZero  nécessite un grand nombre de calculs, une seule fois consommé nécessite toujours des centaines de GPU 小时── il existe des démonstrations de micro-type à apprendre, comme AlphaZero sur quatre jeux.
- **验证器覆盖。**Si les résultats sont obtenus par un test unique, il est nécessaire que le testateur capture les limites de la situation.

## 实际应用(Utilisez-le)

按领域划分的2026年游戏强化学习版图:

| 领域 | 主流方法 |
|--------|-----------------|
| 双人零和棋盘游戏（围棋、国际象棋、将棋） | AlphaZero / MuZero / KataGo |
| 不完全信息纸牌游戏（扑克） | 反事实遗憾最小化（Counterfactual Regret Minimization，CFR）+ 深度学习（DeepStack、Libratus、Pluribus） |
| Atari / 像素游戏 | Muesli / MuZero / IMPALA-PPO |
| 大型多人策略游戏（Dota、StarCraft） | PPO + 自我对弈 + 联赛（OpenAI Five、AlphaStar） |
| 大语言模型数学 / 代码推理 | GRPO（DeepSeek-R1、Qwen-RL、开放复现） |
| 大语言模型对齐 | DPO / RLHF-PPO，不用 GRPO；评判依据是偏好而非可验证结果 |
| 机器人 | PPO + DR，并非游戏强化学习，但使用相同策略梯度工具 |
| 组合问题 | AlphaZero 变体（AlphaTensor、AlphaDev） |

Ce système* est le dernier exemple, le futur en fera encore plus.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-game-rl-designer.md`- Le numéro de la liste:

```markdown
---
name: game-rl-designer
description: 为给定领域设计游戏强化学习或推理强化学习训练流水线，选择 AlphaZero / MuZero / GRPO。
version: 1.0.0
phase: 9
lesson: 12
tags: [rl, alphazero, muzero, grpo, self-play]
---

给定目标（完全信息游戏 / 不完全信息 / Atari / 大语言模型推理 / 组合问题），输出：

1. 环境匹配。规则是否已知？是否马尔可夫？是否随机？是否多智能体？据此选择 AlphaZero、MuZero 或 GRPO。
2. 搜索策略。MCTS（带学习先验的 PUCT）、Gumbel 采样、N 选优，或不搜索。
3. 自我对弈计划。对称自我对弈 / 联赛 / 离线数据 / 验证器生成。
4. 目标信号。对局结果 / 验证器奖励 / 偏好 / 学习模型，并包含稳健性计划。
5. 诊断。相对基线胜率、ELO 等级分曲线、验证器通过率、相对参考策略的 KL。

拒绝对不完全信息游戏使用 AlphaZero，转用 CFR。没有可信验证器时拒绝 GRPO。没有固定基线对手集时，拒绝任何游戏强化学习流水线，否则自我对弈 ELO 未经校准。
```

## 练习(Les exercices)

1. **简单。** réaliser `code/main.py`Les résultats de l'étude ont été obtenus par le GRPO.$G=8$, dans moins de 1000 fois de mise à jour dans la réception.
2. **中等。** la réduction de la PPO par rapport à la REINFORCE ordinaire, par rapport à la différence entre l'efficacité et la récompense des échantillons par rapport à la GRPO sur les mêmes problèmes de machines à sous 
3. **困难。**扩展为长度 2 的推理链:智能体输出两个词元,验证器对词元对奖励──衡量GRPO 如何处理两步序列的信用分配──(提示:按*完整序列*计算组优势,再传播到两个词元位置──)

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛树搜索（MCTS） | “带学习网络的树搜索” | 用学习到的 $(p, v)$ 先验进行 UCB1/PUCT 选择。 |
| AlphaZero | “自我对弈 + MCTS” | 训练策略—价值网络，匹配 MCTS 访问分布和对局结果。 |
| MuZero | “学习模型的 AlphaZero” | 相同循环，但通过学习的动力学在潜在空间中进行。 |
| 组相对策略优化（Group Relative Policy Optimization，GRPO） | “无评论家的 PPO” | REINFORCE 加组均值基线与 KL。 |
| PUCT | “AlphaZero 的 UCB” | $Q + c \cdot p \cdot \sqrt{N} / (1 + N_a)$，平衡价值估计与先验。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 零和游戏的标准方法，训练信号对称。 |
| 联赛训练（League Play） | “基于种群的自我对弈” | 从历史策略、当前策略和利用者中采样对手。 |
| 验证器奖励（Verifier Reward） | “可验证强化学习” | 奖励来自确定性检查器，如测试通过、答案匹配。 |
| 过程奖励（Process Reward） | “PRM” | 对每个推理步骤评分，而不只看最终答案。 |

## 延伸阅读(Profondir la lecture)

- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)Il y a une autre.
- [Silver 等（2018）：通过自我对弈掌握国际象棋、将棋和围棋的通用强化学习算法（AlphaZero）](https://www.science.org/doi/10.1126/science.aar6404)Il y a une autre.
- [Schrittwieser 等（2020）：通过学习模型进行规划，掌握 Atari、围棋、国际象棋和将棋（MuZero）](https://www.nature.com/articles/s41586-020-03051-4)Il y a une autre.
- [Vinyals 等（2019）：StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)Il y a une autre.
- [DeepSeek-AI（2024）：DeepSeekMath，推动开放语言模型的数学推理极限（GRPO）](https://arxiv.org/abs/2402.03300)Le projet de loi sur les droits de l'homme (GRP) a été présenté par le Conseil européen des droits de l'homme (CEDH).
- [DeepSeek-AI（2025）：DeepSeek-R1，通过强化学习激励大语言模型推理能力](https://arxiv.org/abs/2501.12948)R1 方案及 R1-Zero 消融──
- [Brown 等（2019）：多人扑克中的超人 AI（Pluribus）](https://www.science.org/doi/10.1126/science.aay2400): CFR à grande échelle + profondeur de formation
- [Tesauro（1995）：时序差分学习与 TD-Gammon](https://dl.acm.org/doi/10.1145/203330.203343)- Je suis en train de lire.
- [Hugging Face TRL：GRPOTrainer](https://huggingface.co/docs/trl/main/en/grpo_trainer): utilisation de la fonction de récompense de définition propre appliquer GRPO
- [Qwen 团队（2024）：Qwen2.5-Math，GRPO 复现](https://github.com/QwenLM/Qwen2.5-Math)R1 方案 à grande échelle
- [Sutton 与 Barto（2018）：第 17 章，强化学习前沿](http://incompleteideas.net/book/RLbook2020.pdf)Le cadre de l'enseignement de l'auto-réseau de recherche et de conception, R1 en particulier, est mis en œuvre à l'échelle du modèle linguistique.
