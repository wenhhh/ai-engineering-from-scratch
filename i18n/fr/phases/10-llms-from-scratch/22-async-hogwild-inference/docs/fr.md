# Il est en train de se faire une idée.

> 推测解码,阶段 10 · 15) dans un seul ordre de séquences dans le même ordre de génération de mots. 多智能体框架 (Multi-Agent Framework) dans un ordre complet, mais avec une coordination évidente, par exemple vote et sub-task demise. Hogwild! Inference(Rodionov et autres,arXiv:2504.06261) utilisant différentes pratiques: faire la même grande langue modèle (Large Language,LLM) dans le modèle N 个例并行访问共享键缓存 (共享键缓存) 多智能体框架 (多智能体框架)  Partager chaque processus de travail (Workers) immédiatement voir les autres processus générés.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 12（推理优化）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 描述三种常见并行 LLM 拓(Topologie): vote、子任务、Hogwild!, en soulignant leurs propres problèmes ciblés。
- 陈述 Hogwild! 核心配置:多个工作进程、一个共享 KV 缓存,以及通过自提示(Self-Prompting)
- 根据工作进程数 `N`、 niveau de tâches et proportion de tâches `p`et coordonnent la vente`c`Le temps de travail de Hogwild est plus rapide.
- Dans le domaine des jouets, il est possible de réaliser des processus de travail à deux étapes, en observant les tâches qui se présentent.

## 问题(Le problème)

Le système de calcul moderne est un système de calcul qui permet de calculer les valeurs de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur.

推测解码(阶段 10 · 15) À travers la seule séquence, le processus s'accélère de 35 fois.

La question naturelle est: est-ce que plusieurs copies du même modèle peuvent traiter le même problème, coopérer et partager le travail ?

Les méthodes préliminaires comprennent l'intégration du vote (en anglais: Vote Ensemble, running N 个模型并选多数答案) 、思维树 (en anglais: Tree of Thought,分支探索再合并推理路径) et le cadre multi-intelligents (en anglais: Multi-intelligents) ⋅ les tâches distribuées par chaque intelligent sont régulièrement réglées par le coordinateur (en anglais: Coordinator).

Hogwild! Inference  adopter différentes méthodes:N 个工作进程共享一个KV 缓存。 chaque processus voit immédiatement les autres processus générés par des mots,就像自己的上下文──无需训练或微调,它们就能自决分工──现代推理模型(QwQ、DeepSeek-R1、Claude 家族推理模式) 可读取共享缓存并表达:

Jusqu'en avril 2026, l'accélération des effets dépendra encore de la charge de travail et est en phase expérimentale.

## 概念(Le concept)

### 配置(La configuration)

Initialiser N 个工作进程,全部运行同一LLM──不为各进程分别保留KV 缓存,而是维护一个共享缓存──工作进程`i` 生成词元 `t_j`时,将其写入共享缓存的下一个位置──工作进程 `k`执行下一步时,读取当前缓存, qui contient tous les N 个进程截至此时生成的内容──

Chaque étape, aucun processus n'est indépendant de l'index de position, le cache est une séquence de croissance continue, en ordre d'écriture jusqu'à la décision du temps.

### 协调为何涌现(Pourquoi la coordination est apparue)

工作进程共享提示词(Prompt), généralement similaire à:你是共同解决这个问题的 N 个实例之一──每个实例都读取共享内存,能看到其他实例写下的内容──避免重复工作──提示词加共享缓存就已足够──推理模型读取缓存,注意哪些部分已经尝试,并经常转向未探索的部分,但并非总能如此──

Hogwild! 论文(Rodionov 等人,2025) a rapporté les observations suivantes:

- 工作进程制定计划, via cache transmettre à d'autres processus.
- 工作进程发现并指出其他进程推理中的错误――
- 计划失败时,工作进程调整并提出替代方案──
- 提示其检查冗余时,工作进程能识别重复并转转到其他工作──

Ces éléments ne nécessitent pas de modifications, les comportements qui se manifestent proviennent de la capacité de raisonnement du modèle.

### 命名来源(Le nom)

论文名称借借了Hogwild! 随机梯度下降(Stochastic Gradient Descent,SGD)(Recht 等人,2011), un type d'optimisation différente.

### RoPE 让方案可行(RoPE rend cela traitable)

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) par la rotation Q、K 向量编码位置。Désormais, la concentration de l'attention entre la requête et la clé de rotation est basée sur la distance entre les deux, l'ensemble du bloc de cache peut être déplacé vers une nouvelle position de décalage sans avoir à recalculer: il suffit de faire la rotation, sans avoir à faire la rotation de chaque clé de cache―Hogwild!`i_q`                           `i_k`开始的块, enquête par distance`i_q - i_k` rotation ⋅ chaque processus de travail est effectué de cette façon en lisant les blocs de stockage partagé dans leur propre ordre. ⋅ Cette technique s'applique à l'ensemble des blocs de rotation; si des mots se déplacent à différentes positions, cela change leur angle de rotation, il faut encore les recalculer.

Dans le modèle de position à apprendre ou de position absolue, Hogwild ! Chaque fois que vous écrivez, vous devez faire en sorte que le cache ne fonctionne pas.

### 实际耗时计算 (Mathématique du temps de la muraille)

设 `T_serial`Pour le temps d'un processus de travail indépendant,`p`Pour les tâches à accomplir,`c`Pour chaque étape de coordination des opérations de vente, y compris la lecture de la mise à jour et la décision de rédiger le contenu.

单工作进程时间:`T_serial`Il y a une autre.
Si vous êtes en train de travailler, vous pouvez vous y rendre.`T_serial * ((1 - p) + p / N)`, qui est la loi d'Amdahl)
计入协调开销:`T_serial * ((1 - p) + p / N) + c * steps_per_worker`Il y a une autre.

工作进程 doit être efficace,`c`Il faut comparer le temps à chaque étape. Il faut comparer le modèle de calcul à la production de plus de 5 000 mots, même si on paie 100 mots pour les coordonner.

### 具体示例 (exemple concret)

推理问题需要10k 词元思维链(Chain of Thought,CoT)`p = 0.7`Par exemple, les différentes stratégies et catégories de démonstration, chaque processus coordonnés et élaborés sont`c = 200`词元── adoption `N = 4`个进程时:

- Je suis en train de faire une pause.
- Hogwild ! 时间:10000 * (0.3 + 0.7 / 4) + 200 * 4 = 10000 * 0.475 + 800 = 5550 个解码步。
- Le taux de débit est de 1 000 / 5550 = 1,8x.

Ce résultat n'est pas énorme. Mais dans les 50 000 mots de logique de plus long, le coordonnement coûte moins cher, accélérant près de 2,5 à 3 fois.

### 何時選擇 Hogwild !(Quand atteindre Hogwild!)

- Il est possible de trouver des solutions à des problèmes de longueur de file.
-  est entraîné à réfléchir progressivement sur des modèles de raisonnement, non-réalisés ne sont pas doués pour se coordonner eux-mêmes
- 单节点部署,显存(Video RAM,VRAM) suffit à accueillir le cache partagé et N 个工作进程──缓存共享, mais chaque processus a un interne activé indépendant (Activation Memory)──

### 何时不使用(Quand pas à)

- 短交互聊天, coordonnés et réalisés
- Les tâches non égalées, par exemple, une seule ligne de preuve ou une seule compilation, ne peuvent être effectuées que le plus souvent N = 1.
- Il n'y a pas de modèle de coordination.
- Les besoins de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en en en en en en en en en en en.

### 实验状态 (état expérimental)

截至 2026 年 4 月, Hogwild! est une méthode de recherche à source ouverte qui n'est pas encore entrée en production et mise en œuvre.

1. Il est nécessaire de réaliser des travaux compliqués.
2. 涌现协调依赖任务,基准仍在建设──
3. Comparé à la méthode de résolution de problèmes, il a déjà des avantages, son accélération est limitée; les deux peuvent être combinés, mais la complexité du processus de fusion augmente de plus en plus.

Il vaut la peine de le savoir, mais il ne convient pas de laisser le produit dépendre de lui.

```figure
continuous-batching
```

## 动手实现(Cachez-le)

`code/main.py`实现玩具 Hogwild ! 模拟器:

- 两个工作进程,各为确定性的LLM,按已知概率生成几类词元:工作词元(Work-Token)、观察词元(Observe-Token)、协调词元(Coordinate-Token)。
- 共享缓存就是词元列表, deux processus sont tous lisibles.
- 简单协调逻辑: si un processus voit un autre processus déjà générer assez de travail dans un certain type de langage, on choisit un autre type de langage.

模拟器在固定步数预算下运行, rapport:

- Le nombre total de travailleurs
- 总实际耗时,即工作进程步数──
- Par rapport à l'accélération efficace d'un processus unique.
- 哪个进程写入哪个词元的轨迹(Trace)

### 步骤 1: le cache partagé)

两个工作进程向同一列表增加内容──真实实现使用简单锁,例如Python `threading.Lock`; ici avec un compteur

### 步骤 2: cycle de travail

Chaque étape du processus de travail:

- 读取当前共享缓存──
- Selon le contenu décidé de l'écriture.
- Je suis un homme.

### 步骤 3: coordonnation (étape 3: heuristique de coordination)

Si dans le cache class X 已有 K 个词元, alors que le processus était prévu à l'origine pour écrire X, il faut le changer à Y.

### 步骤 4:实测加速(Étapes 4: accélération mesurée)

Dans le même budget, séparément avec N=1 et N=2 运行模拟器,统计工作词元――由于协调驱动的任务分工, N=2 应产生约1.51.8 倍工作词元――

### 步骤 5:检验协调极限(Étapes 5: mettre l'accent sur la coordination)

降低协调启动式的敏感度,再运行──观察缺少良好协调时,N=2重复生成相同词元,加速比降至以下1──

## Utilisez-le

截至 2026 年 4 月, la production intégration de Hogwild! est toujours en cours de recherche.

务实的 adoption route:

1. 分析推理任务负载,测量探索性词元(多策略、分类讨论、搜索) et le ratio des mots de ligne
2. Si vous explorez le temps de travail, effectuez un double processus Hogwild!
3. Si l'amélioration est inférieure à 1,3 fois, indiquez le processus de coordination et de vente.
4. Si l'amélioration dépasse 1,5 fois, elle augmente jusqu'à N=4 réévaluation.

Avec un accélération de la même façon, le processus de travail est indépendant.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-parallel-inference-router.md`◊ donner une idée de charge de l'échantillon de données (en anglais: word元预算, task并行特征,模型家族,部署目标), il est utilisé dans le vote, le réflexion, le multi-intelligents, le logement, et le choix de la stratégie entre les deux.

## 练习(Les exercices)

1. Utilisation de la mise en œuvre`code/main.py`, confirme que dans le même temps réel, N = 2 Hogwild !

2. 降低协调启发式强度, définition `coordination_weight=0.1`, re-exploitation, démonstration d'accélération de l'effet de l'effondrement.

3. Pour 50 000 mots pour effectuer des tâches,`p=0.8, c=500`、N=4, calcul pré pré expectation accélération比──再对 1k 词元聊天任务,`p=0.3, c=200`N=4, faire le même calcul... Pourquoi un gain, un autre perte ?

4. 阅读Hogwild! 论文 第4 节初步评估, trouver les deux types de défaillance du rapport de l'auteur.

5. Dans le jeu de la version de Hogwild! et de la mise en cache, chaque processus utilise 2 mots à l'intérieur de la mise en cache.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Hogwild! | “并行进程，共享缓存” | 同一 LLM 的 N 个实例并发使用一个共享 KV 缓存，通过自提示涌现协调 |
| 共享 KV 缓存（Shared KV Cache） | “协调媒介” | 所有进程读写的单个增长型 KV 缓冲区，使词元立即跨进程可见 |
| 涌现协调（Emergent Coordination） | “无需训练” | 具备推理能力的 LLM 无需微调或显式协议，就能读共享缓存并分工 |
| 协调开销 c（Coordination Overhead） | “用于了解情况的词元” | 每进程读取扩展缓存并决定行动的成本，必须远小于总解码时间 |
| 可并行比例 p（Parallelizable Fraction） | “哪些可并行” | 任务级并行性，即总工作中并非天然顺序执行的比例 |
| RoPE 支持 Hogwild!（RoPE Enables Hogwild!） | “旋转位置具平移不变性” | 位置通过旋转表示，写共享缓存无需重新计算先前词元 |
| 投票集成（Voting Ensemble） | “运行 N 个，选多数” | 最简单的并行推理拓扑，适合分类，较不适合长篇推理 |
| 思维树（Tree of Thought） | “分支与剪枝” | 探索多个分支并剪枝的推理策略，需要显式协调逻辑 |
| 多智能体框架（Multi-Agent Framework） | “分配子任务” | 每个智能体承担角色，由协调者编排，协议开销较大 |

## 延伸阅读(Profondir la lecture)

- [Rodionov 等人：Hogwild! 推理，通过并发注意力并行生成 LLM 输出（arXiv:2504.06261）](https://arxiv.org/abs/2504.06261)Le projet de loi de la Commission européenne sur les droits de l'homme (CEP) est un projet de loi de la Commission européenne sur les droits de l'homme.
- [Recht、Re、Wright、Niu：Hogwild!，并行随机梯度下降的无锁方法（arXiv:1106.5730，NeurIPS 2011）](https://arxiv.org/abs/1106.5730)Il est aussi connu sous le nom de "Hogwild".
- [Su 等人：RoFormer，通过旋转位置嵌入增强 Transformer（arXiv:2104.09864）](https://arxiv.org/abs/2104.09864):RoPE 及 faire partager la conservation de la nature réalisable
- [Yao 等人：思维树，用大语言模型审慎解决问题（arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)Il est en train de se faire une idée.
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)Le système de la commande est de type:
- [Hogwild! 的 PyTorch 参考实现](https://github.com/eqimp/hogwild_llm)Le seul pouvoir de réalisation de l'expérience est la source de l'article.
