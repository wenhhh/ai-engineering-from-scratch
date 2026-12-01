# Il est également un des principaux acteurs de la technologie.

> La tradition de l'apprentissage de la force de l'intelligence dans le cadre du multi-coordination de l'intelligence continue d'influencer le système de gestion de l'intelligence en 2026:**MADDPG**(Lowe 等, NeurIPS 2017, arXiv:1706.02275) propose un entraînement concentré, une exécution décentralisée, un entraînement décentralisé, un CTDE): pendant le entraînement, chaque commentateur voit l'état et l'action de tous les organismes intelligents; le test ne fonctionne que pour les acteurs locaux.**QMIX**(Rashid 等, ICML 2018,arXiv:1803.11485) par un seul mode mixte réseau pour effectuer la décomposition de la valeur; Q 合 de chaque intelligent corps devenir un Q, faire `argmax`Il est également le premier à avoir été créé par le groupe de recherche de StarCraft.**MAPPO**(Yu 等,NeurIPS 2022,arXiv:2103.01955) est l'adoption de la fonction de valeur centrée PPO; il suffit d'une petite quantité de modification, pour obtenir une efficacité incroyable dans le monde des particules, SMAC, Google Research Football et Hanabi.**2026 年合作式 MARL 的默认基线** Le cours de formation de la formation de la formation en sciences de l'esprit, en utilisant des exemples de jouets de la petite en ligne, est consacré à la formation de la formation en sciences de l'esprit.

**Type:** Learn
**Languages:** Python (stdlib, small NumPy-free implementations), TypeScript
**Prerequisites:** Phase 09 强化学习（Reinforcement Learning）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~90 分钟

## 问题(Problem)

Le système de formation de l'intelligence humaine est de plus en plus utilisé pour coordonner les stratégies de formation de l'intelligence humaine:何時让渡、何時行動、调用哪个伴侶.

缺少模式术语,阅读 MARL 论文会很困难――集中训练、分散执行(CTDE) 价值分解和集中式评论家

- 独立强化学习(每个智能体单独学习): du point de vue de chaque intelligentsia, l'environnement est déséquilibré.
- 集中式强化学习 (集中式强化学习) : ne peut pas être étendu, et ne peut pas être exécuté.
- CTDE et les deux avantages: utilisation de la formation de l'information globale, mise en œuvre de stratégies locales.

## 概念(Concept)

### 论文使用的三类环境(Les trois environnements utilisés par les journaux)

- **Particle World（多智能体粒子环境）。**包含合作 / 竞争任务的简单二维物理环境――MADDPG La première plateforme de test――
- **StarCraft Multi-Agent Challenge（SMAC）。**合作式微操,部分可观测──QMIX 的试验平台──动作离散、状态连续──
- **Google Research Football、Hanabi、MPE。**Le programme de répartition des données

Les différents environnements ont des mouvements / types d'observation différents, selon ce choix de l'algorithme.

### MADDPG(2017):CTDE 模式(le modèle de CTDE)

Chaque être intelligent`i`拥有行动者 (acteur)`mu_i(o_i)`,将自观察映射为动作.`Q_i(x, a_1, ..., a_n)`Les actions et les observations des acteurs, selon les évaluations des critiques, sont mises à jour par la formation.

```
行动者更新：    grad_theta_i J = E[grad_theta mu_i(o_i) * grad_a_i Q_i(x, a_1..n) at a_i=mu_i(o_i)]
评论家更新：    给定下一状态联合估计，对 Q_i(x, a_1..n) 执行时序差分（TD）更新
```

Pourquoi utiliser CTDE: En entraînement, nous savons le mouvement de tous les organes intelligents, en utilisant le même système pour réduire les différences entre les critiques.`o_i`Il n' a pas été utilisé`mu_i(o_i)`Il y a une autre.

失败模式: la taille des commentateurs augmente avec la croissance de N 个智能体 (nombre de participants comprend tous les mouvements) ⋅ ne pas adopter la approximation, difficile à étendre à environ 10 个以上智能体──

### QMIX(2018): valeur décomposée

pour le seul usage dans le cadre de la coopération`Q_tot`est la seule modification de la fonction mixte de chaque Q                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

```math
Q_{\text{tot}}(\tau, a) = f\big(Q_1(\tau_1, a_1), \ldots, Q_n(\tau_n, a_n)\big), \quad \frac{\partial f}{\partial Q_i} \ge 0
```

单调性保证: chaque être intelligent choisit indépendamment `argmax_{a_i} Q_i`On peut compter .`argmax_a Q_tot`C'est le cas.**恰好就是所需的分散执行性质** En formation, un réseau mixte selon les Q de chaque organe intelligent`Q_tot`Il y a une autre.

QMIX pourquoi en SMAC: coopération StarCraft 微操具有同构智能体、局部观察、全局奖励,完美匹配价值分解──

失败模式: un seul réglage est plus fort; certaines tâches de récompense ne peuvent être uniquement réglées.

### MAPPO(2022): été négligé de l'erreur de paiement

PPO multi-agents: PPO avec une fonction de valeur concentrée. Chaque organisme intelligent possède sa propre stratégie. Tous les êtres intelligents partagent ou possèdent une fonction de valeur qui peut voir l'état complet.

- MAPPO dans le monde des particules, SMAC, Google Research Football, Hanabi, MPE, atteindre ou dépasser la stratégie MARL 方法
- Il suffit de peu de surparamètres.
- 訓練稳定,可跨随机种子复现──

Avant cet article, les communautés ont sous-estimé la même stratégie MARL. En 2026, la MAPPO est la base de base de la MARL de coopération; toute nouvelle méthode doit la surmonter.

### LLM 智能体工程师为何应关注(Pourquoi les ingénieurs-agents de LLM devraient s'en préoccuper)

3 utilisations directes:

1. **路由器训练（Router training）。**L'objectif de la carte est de déterminer le type de système intelligent qui est utilisé.
2. **角色涌现（Role emergence）。**Dans la modélisation de l'intelligence générée, l'intelligence formée assume un rôle complémentaire au fil du temps, en substance, il s'agit du problème MARL.
3. **多智能体工具使用（Multi-agent tool use）。**Lorsque les outils de partage des ressources intelligentes et les budgets sont en concurrence, la formation CTDE permet d'obtenir des stratégies locales qui respectent les ressources limitées et déployables.

实际注意点:2026年, la plupart des entreprises de production de MLL 智能体系统通过提示设定策略,而不是训练――只有具备(a) un grand nombre de données de communication、(b) 明确奖励信号、(c) 投入训练基础设施的意愿时,才适合引入 MARL──

### 超越强化学习的CTDE 设计模式(CTDE comme modèle de conception au-delà de la LR)

Même pas entraîné, CTDE est également un modèle d'architecture utile:

- Dans la phase de conception, on suppose qu'il y ait une visibilité de l'équipe complète.
- En cours de fonctionnement, forcez l'exécution: chaque intelligent ne voit que`o_i`Il y a une autre.

Ce modèle vous oblige à maintenir clairement l'état de l'organisme intelligent, et à penser à une partie de la perceptibilité.

### Problème de non-stabilité)

Lorsque plusieurs corps intelligents apprennent simultanément, chaque environnement intelligent contient des stratégies intelligentes) est déséquilibré. La preuve de l'apprentissage classique de la force chimique est abandonnée.

- MADDPG: Les critiques de la totalité du monde ont vu tous les mouvements, donc l'estimation de leur valeur est stable.
- QMIX: la valeur décomposée sera apprise à se déplacer à la définition optimale de l'espace Q.
- MAPPO: une fonction de valeur concentrée qui inhibe les différences provoquées par les autres changements de stratégie de l'esprit.

Dans le système de l'LLM, l'inhabituel est: mon corps intelligent est revenu à la normale, maintenant il y a un autre corps intelligent, mon comportement est anormal.

### 本课不涵盖的内容(Ce que cette leçon ne couvre PAS)

La formation en réseau pratique appartient à la phase IX. Le cours de formation de la version de stratégie de scripting, ne se déroule pas à la mise à jour de la échelle, présente la méthode de décomposition des valeurs et de la méthode de décomposition des valeurs concentrées.

```figure
sw-ctde
```

## 动手构建(Cachez-le)

`code/main.py`Dans le monde de la coopération en ligne, trois modèles ont été réalisés:

- 环境:4×4 网格 格上 2 智能体、一个奖励点──任一智能体到达奖励点,则奖励 = 1,任务结束──
- `IndependentAgents`Chaque corps intelligent va voir l'autre être intelligent en tant qu'environnement.
- `MADDPGStyle`Les critiques concentrés calculent la valeur commune, les actions des acteurs selon cette mise à jour.
- `QMIXStyle`: utilisation d'un mélangeur unique pour effectuer la décomposition de la valeur.
- `MAPPOStyle`: une fonction de valeur concentrée; un stratège relativement à la base de partage

Quatre méthodes fonctionnent dans le même cycle, rapportant le nombre moyen de pas de l'objectif.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: l'individu intelligent a besoin d'une moyenne d'environ 6 étapes; CTDE 变体趋向约3.5 étapes(4×4 网格的最佳值为3);;

## 实际使用(Use It)

`outputs/skill-marl-picker.md`Il est nécessaire de choisir les compétences de l'algorithme MARL, de réfléchir à la coopération ou à la concurrence, de la conception ou de l'élaboration, du type de l'espace d'action, de la taille et des signaux de récompense.

## 交付上线(Viaillez le faire)

MARL n'est pas fréquent dans l'environnement de production.

- **从 MAPPO 开始（Start with MAPPO）。**Le document de 2022 a établi son statut de base; il est révisé, il peut être conservé pendant plusieurs semaines pour poursuivre le style de l'artisanat.
- **记录每个智能体的观察与动作流（Log every agent's observation and action stream）。**Il n'y a pas de tracé intelligent, il n'y a pas de souhait.
- **分离训练代码与执行代码（Separate training code from execution code）。**CTDE est une norme; faire exécuter des chemins vraiment seulement voir`o_i`Il y a une autre.
- **奖励塑形警告（Reward shaping warning）。**MARL pour le design de récompense est extrêmement sensible. Une faille de coordination dans la forme plastique sera utilisée par l'Association de l'Intelligence.
- **对于 LLM 智能体（For LLM agents）**Il faut d'abord prendre en compte les stratégies de niveau.

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Mesurer la différence entre les différents types de systèmes intelligents et les différents types de systèmes intelligents pour atteindre l'objectif.
2. 实现竞争变体: deux intelligents· un point de récompense, seul le premier arrivé obtient un prix
3. 阅读 MADDPG(arXiv:1706.02275) 第 3 节──Une ta propre déclaration, dans un pseudo codex en forme de symboles pour réaliser une mise à jour de règles──
4. L'article suivant est publié dans le journal de la Société des Nations unies (SUN) et publié dans le journal de la Société des Nations unies (SUN) en juin 2015.
5. Le CTDE est utilisé comme modèle de conception, appliqué à la fausse idée de l'LLM 智能体系统 (par exemple, recherche de l'intelligence + résumé + codeur).

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 多智能体强化学习（MARL） | “Multi-Agent RL” | 用于多智能体系统的强化学习。 |
| 集中训练、分散执行（CTDE） | “Centralized Training, Decentralized Execution” | 利用全局信息训练；以局部策略部署。 |
| MADDPG | “多智能体 DDPG（Multi-Agent DDPG）” | 使用逐智能体评论家的 CTDE；评论家看到所有观察与动作。 |
| QMIX | “价值分解” | 对逐智能体 Q 做单调混合。用于合作环境。 |
| MAPPO | “多智能体 PPO（Multi-Agent PPO）” | 具有集中式价值函数的 PPO。2026 年默认基线。 |
| 价值分解（Value decomposition） | “各个 Q 之和” | 将联合 Q 表示为逐智能体 Q 的单调函数。 |
| 非平稳性（Non-stationarity） | “移动目标” | 其他智能体学习时，每个智能体的环境随之变化。MARL 的核心问题。 |
| 同策略 / 离策略（On-policy / off-policy） | “从当前策略 / 回放中学习” | PPO 是同策略（MAPPO）；DDPG 和 Q-learning 是离策略。 |
| SMAC | “StarCraft Multi-Agent Challenge” | 合作式微操基准，QMIX 最初成长的试验场。 |

## 延伸阅读(Profondir la lecture)

- [Lowe 等：用于混合合作竞争环境的多智能体行动者评论家（Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments）](https://arxiv.org/abs/1706.02275)Le projet de loi sur les droits de l'homme (MADDPG;NeurIPS 2017)
- [Rashid 等：QMIX：深度多智能体强化学习的单调价值函数分解（Monotonic Value Function Factorisation for Deep Multi-Agent Reinforcement Learning）](https://arxiv.org/abs/1803.11485):QMIX;ICML 2018。
- [Yu 等：PPO 在合作多智能体游戏中的意外有效性（The Surprising Effectiveness of PPO in Cooperative Multi-Agent Games）](https://arxiv.org/abs/2103.01955)Le programme de réforme de la situation actuelle est prévu pour l'année 2022.
- [BAIR 关于 MAPPO 的博客文章（BAIR blog post on MAPPO）](https://bair.berkeley.edu/blog/2021/07/14/mappo/)Le résultat de la carte est le suivant:
- [SMAC 仓库（SMAC repository）](https://github.com/oxwhirl/smac)Le défi multi-agents StarCraft.
