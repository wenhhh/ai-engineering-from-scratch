# Utiliser HTN et progresser dans la recherche pour planifier (planifier avec HTN et Evolutionary Search)

> 符号规划(Symbolic planning)处理需要证明计划正确的场景――进化代码搜索(Evolutionnaire code search)处理适应度函数可由机器检查的场景――ChatHTN(2025) et AlphaEvolve(2025) ont montré que les deux sont liés à LLM 后各自能实现什么──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 02（ReWOO 与先规划后执行，ReWOO and Plan-and-Execute）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 解释分层任务网络(Hiérarchique des réseaux de tâches,HTN): tâches, méthodes, calculs, conditions et effets
- 描述 ChatHTN 的混合循环:符号搜索结合 LLM 后备分解──
- Expliquer le cycle d'évolution d'AlphaEvolve, ainsi que pourquoi il doit y avoir un évaluateur procédural pour pouvoir travailler.
- Utiliser la bibliothèque de mise en œuvre des jouets HTN  planificateur et recherche d'évolution des jouets 

## 问题(Le problème)

ReWOO (第 02 课) 、先规划后执行 (Plan-et-Execute) et ReAct couvrent la plupart des projets intelligents.

1. **可证明正确的计划（Plans with provable correctness）。**La mise en œuvre de la planification des routes de vol, la conformité des travaux, etc. est une exigence qui garantit la fiabilité du plan de construction.
2. **具有机器可检查适应度函数的优化（Optimizations with a machine-checkable fitness function）。**矩阵乘法、调度启发式、编译器优化阶段等, l'objectif n'est pas de planifier correctement, mais plutôt de planifier le mieux possible.

HTN 规划和 AlphaEvolve séparément résoudre ces deux problèmes différents.

## 概念(Le concept)

### 分层任务网络(Réseaux de tâches hiérarchiques)

HTN incluant:

- **任务（Tasks）**: Les tâches complexes sont à décomposer, les tâches originales peuvent être exécutées directement.
- **方法（Methods）**:将复合任务分解为子任务的方式,带前置条件──
- **算子（Operators）**:带前置条件和效果的原始行动──
- **状态（State）**Une série de faits.

规划就是: donner des tâches et des objectifs déterminés à l'état initial, trouver la décomposition des éléments composés par les éléments originaux, afin que leurs conditions de préposition soient satisfaites en ordre.

Le programme de formation professionnelle est encore un moyen de référence à la formation professionnelle.

### ChatHTN(Gopalakrishnan 等人, 2025)

ChatHTN(arXiv:2505.11814)交替使用符号 HTN 与 LLM 查询:

1. 尝试用已有方法分解当前复合任务──
2. Si aucune méthode n'est appliquée, demandez à la MLL:`s`Vous allez vous défaire.`task`- Je suis désolé.
3. Le programme de formation en maîtrise de la médecine est un outil de formation en maîtrise de la médecine.
4. Pour le calcul de la structure définie, le schéma est testé, il est rejeté.
5. 递归处理──

Le thème central de l'article est: chaque plan de production est fiable, car les recommandations de la LLM ne sont pas directement éditées dans le système, mais elles sont directement responsables de la validité de la méthode de la LLM.

En ligne, méthode d'apprentissage, OpenReview `gwYEDY9j2x`,2025 ans de recherche ultérieure) augmenter les appareils d'apprentissage, en recourant à la généralisation de la décomposition des études de droit, réduire au maximum la fréquence de recherche de la formation de droit de la loi de 75%:

### AlphaEvolve (Novikov et autres, 2025)

AlphaEvolve(arXiv:2506.13131,DeepMind,2025 年 6 月) adopte différentes méthodes:

Les cycles suivants:

1. Les résultats de l'évaluation des résultats de la recherche ont été analysés par le programme de recherche et de recherche.
2. Le MLL 集成 a proposé une mutation ().
3. 通过评估器运行变异版本──
4. Il est toujours le meilleur, il change de nouveau.

Œuvres publiées comprennent:

- Il faut 48 fois le nombre de fois.
- 通过 Borg 调度启发式回收 Google 0,7% des ressources de calcul
- En un premier temps, la charge de travail, FlashAttention augmentera de 32%

La fonction de la capacité doit être vérifiée par un appareil.

### 何时使用哪一种(Quand utiliser lequel)

| 问题类别 | 使用方案 | 原因 |
|---------------|-----|-----|
| 带硬约束的调度 | HTN + ChatHTN | 可证明可靠性（Provable soundness） |
| 编译器优化 | AlphaEvolve | 机器可检查的适应度 |
| 多步任务执行 | ReAct / ReWOO | LLM 在循环中，没有形式化保证 |
| 带测试的代码改进 | AlphaEvolve | 测试就是评估器 |
| 受策略约束的自动化 | HTN | 前置条件编码策略 |

### C'est un modèle qui va mal.

- **没有算子的 HTN（HTN without operators）。**无前置条件和效果的结构定义 (Schema), la fiabilité de la proposition n'est pas établie.
- **没有真实评估器的 AlphaEvolve（AlphaEvolve without a real evaluator）。**question LLM 代码 否更好不是适应度函数──évaluateur doit être déterminé et rapide──
- **过度工程（Over-engineering）。**La plupart des tâches intelligentes ne nécessitent pas de réaction.

```figure
htn-tree-expand
```

## 动手实现(Cachez-le)

`code/main.py`实现 deux exemples de jouets:

- 标准库 HTN 规划器, contenant des calculs, des méthodes, des conditions de mise en avant, des effets, ainsi que des interventions lors de tâches complexes sans méthode`LLMFallback`LLM est un découpageur scripté, donc le planificateur peut être utilisé en ligne
- Pour les procédures de calcul effectuer des recherches standard de recherche: générer progressivement des expressions, faire des essais sur les ensembles`|f(x) - target|`Le plus petit des évaluateurs est celui de la certitude.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 HTN 规划器分解复合任务, middleway use LLM 后备方案, ainsi que le processus de cycle d'élaboration de la réception à l'expression des objectifs.

## 实际应用(Utilisez-le)

- **HTN 规划器（HTN planners）**- Le numéro de la liste:`pyhop`- Je suis là.`SHOP3`, ou pour mettre en œuvre des stratégies spécialisées dans le domaine de la construction autonome.
- **ChatHTN**:研究代码;符号方法 + LLM 后备的模式可直接迁移到任意HTN 规划器──
- **AlphaEvolve**Le modèle de l'évaluation est en cours de développement.
- **智能体框架（Agent frameworks）**Il n'existe actuellement aucun cadre pour fournir un premier HTN ou AlphaEvolve 支持──可将其构建为子智能体或后台工作单元──

## 交付成果(Envoyez-le)

`outputs/skill-hybrid-planner.md`Il peut être HTN ou évolué, et clairement limiter la portée du rôle de LLM.

## 练习(Les exercices)

1. Pour HTN 规划器扩展回溯: lorsque les conditions de mise en arrière de l'arithmétique échouent en cours de fonctionnement, rassemblez et essayez la prochaine méthode:
2. Pour le chatHTN 添加 LLM 方法缓存:LLM 在状态模式 `P`La tâche est à résoudre`T`时保存结果──下次调用先重新检查方法库──
3. Pour modifier le système d'évaluation de recherche, il est nécessaire de modifier le système de test réel.
4. 阅读 AlphaEvolve's assessment apparatus design说明── Pour les domaines qui vous intéressent, les évaluateurs de conception, tels que SQL 查询优化、测试套件最小化、部署 YAML──
5. 组合两者: utiliser HTN pour diviser les tâches complexes en tâches sub, refaire des calculs originaux de chaque tâche sub utilisant la recherche évoluée.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分层任务网络（HTN） | “分层规划器” | 带算子、前置条件、效果的任务分解 |
| 方法（Method） | “分解规则” | 将复合任务拆为子任务的方式 |
| 算子（Operator） | “原始行动” | 带前置条件和效果的具体步骤 |
| ChatHTN | “LLM + HTN” | 没有匹配方法时，符号规划器询问 LLM |
| AlphaEvolve | “进化代码搜索” | LLM 集成对代码进行变异，确定性评估器进行选择 |
| 适应度函数（Fitness function） | “评估器” | 对输出进行确定、机器可检查的评分 |
| 在线方法学习（Online method learning） | “缓存 LLM 分解” | 保存并泛化 LLM 计划，以减少查询成本 |

## 延伸阅读(Profondir la lecture)

- [Gopalakrishnan 等人，ChatHTN（arXiv:2505.11814）](https://arxiv.org/abs/2505.11814):符号方法 + LLM 混合规划器。
- [Novikov 等人，AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): utiliser LLM 变异的进化代码搜索──
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):何时选择规划器,何时使用简单循环──
