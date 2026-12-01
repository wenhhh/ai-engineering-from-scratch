# 生成式智能体与涌现模拟(Agent génératif et simulation émergente)

> Parque et 2023 ans  UIST '23, arXiv:2304.03442) avec trois parties architecture construire 25 智能体沙箱 **Smallville**- Le numéro de la liste:**记忆流（Memory stream）**Il est naturel.**反思（Reflection）**Il est intelligent et complète dans le flux de mémoire.**计划（Plan）**Le résultat de la réorganisation de la fête est l'émergence de la fête des amoureux: un seul organisme intelligent veut organiser une fête des amoureux. L'objectif initial de cette fête est de ne plus préparer de scénarios, d'inviter à la diffusion, de coordonner la journée, de conclure la réunion. Les 24 autres organismes intelligents ont montré que la confiance dans la fête des amoureux nécessite trois personnes.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problem)

La plupart des systèmes intelligents sont des équipes de scripting stricte: planificateur, éditeur, éditeur, réviseur. Ils sont adaptés à des tâches précises, mais ne peuvent pas capturer les comportements non scriptés de l'esprit intelligent ayant une mémoire, une priorité, un monde ouvert.

Smallville architecture est le fondement de cette direction. Avant 2023, le meilleur modèle était simplement un petit modèle de base; après, il est devenu un modèle standard intelligent généré par le monde ouvert.

## 概念(Concept)

### Les trois composants)

**记忆流（Memory stream）。**观察、行动、反思、计划的仅额外日志──每条含时间、类型、自然语言描述及派生元数据:**近因性（Recency）**- Je suis là.**重要性（Importance）**(Smart body)**相关性（Relevance）**(À la même fréquence que la fréquence de la recherche)

```
[2026-02-14 09:12:03] observation: Isabella Rodriguez 问我是否喜欢爵士乐
[2026-02-14 09:14:22] reflection:   我喜欢长时间谈论音乐
[2026-02-14 10:05:00] plan:         今晚参加 Isabella 的情人节派对
```

检索结合三项分数:`score = w_recency * e^(-decay * age) + w_importance * importance + w_relevance * cos_sim`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊    ◊ ◊    ◊ ◊     ◊     ◊ ◊    ◊       ◊   ◊ ◊                    ◊                         ◊      

**反思（Reflection）。**定期(每 N 条记忆或重要事件时) de la mémoire de la période récente générer un complexe de haute phase。反思写回流, comme d'autres souvenirs, est à rechercher, de ce fait, la formation理解, c'est-à-dire la conviction de longue durée de cette structure。

**计划（Plan）。**Plan de réorganisation: observation et contradiction du plan, seulement réorganisation affectée par les épisodes.

### 三者为何都重要:消融(Pourquoi les trois sont importants, ablation)

Parque et autres déménagements observation, réflexion, projet de dissolution, chaque fois réduit la crédibilité du comportement:

- Pas de**观察**, , , , , , , , , , , sur la base de l'action de la foi .
- Pas de**反思**, ne peut pas former de croyances élevées,
- Pas de**计划**Le comportement devient un bruit réactif, l'objectif est de disparaître.

Les trois sont prêts à être mis en place, la plus grande fiabilité donnée par les évaluateurs humains; en éliminant tout, une détérioration de la qualité est possible.

### L'émergence de la Saint-Valentin

给伊莎贝拉罗德里格斯 初始目标:2月14日下午5点在霍布斯咖啡馆 举办情人节聚会──剩余24个没有这个目标──在模拟几天内:

1. Isabella a prévu d'inviter d'autres personnes.
2. Chaque invité à entrer dans le quartier de mémoire devient observateur.
3. Isabelle est en train de faire la fête.
4. 邻居计划加入2月14日 participer à la réunion──
5. Les voisins disent aux autres voisins, invitent sans besoin de centre de coordination et de diffusion.
6. 2 月 14 日下午 5 点, plusieurs personnes se sont rassemblées dans le café Hobbs.

C'est une émergence technique: les comportements des réunions de classe systémique proviennent de l'interaction bilatérale entre les invitations et les plans locaux, sans organisateur central.

### 已记录故障(Les modes de défaillance documentés)

Parque et autres détails:

- **空间规范错误（Spatial norm errors）。**进入已关闭商店、同时使用单人卫生间、在非用餐室吃饭――模型不能单靠环境推断社会物理规范──
- **记忆溢出。**La profondeur de l'impression est de plus en plus élevée.
- **反思幻觉。**Réfléchissez à ce que vous pouvez faire pour créer des relations qui n'existent pas dans le flux de mémoire.

Toutes ces failles sont liées à la production, et tout modèle de 2026 devrait être hérité de ces failles.

### 三组件实现规则(Règles de mise en œuvre à trois composantes)

1. **记忆仅追加。**从不修改条目, rectifications pour le nouveau条目.
2. **重要性评分便宜。**写入时调用 LLM 评 1-10 分,缓存结果──
3. **检索排序，不硬过滤。**综合分前 k 条, ne pas avoir à perdre sur la base de la dure过──
4. **定期反思。**Il est également possible de faire des observations sur la valeur de la mémoire.
5. **计划可修改。**Les nouveaux observateurs et les plans sont contradictoires, ne sont que des éléments affectés, ne sont pas réécrits.

### Agents génératifs au-delà de Smallville)

20242026 ans suivants

- **政策/市场研究的多智能体社会模拟。**Les résultats de l'analyse de la fonctionnalité sont plus rapides que ceux de l'analyse de la fonctionnalité.
- **游戏 NPC AI。**Utiliser Smallville 智能体  RPG 产生涌现剧情而非脚本任务──
- **生成式智能体评估基准。**Le taux de précision des tâches est transformé en crédibilité + cohérence des comportements de longue durée.

Cette structure est une référence. Élargissement de la structure.

### Pour l'ingénierie multi-agents, c'est important.

La création de la société de l'information est une réalité.**涌现社会行为**Le système de production de cette structure est nécessaire.**严格任务执行**Le système d'adoption de cette étape est le modèle de superviseur/rôle/origénage.

```figure
a5-memory-reflection
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation de la base de données Python et de la stratégie de script intelligent pour réaliser trois composants, sans véritable LLM, en réduisant la réalité

- `MemoryStream`: seulement ajouté journal, en fonction de la proximité/importance/réalité
- `reflect(stream)`Le récit de la rédaction de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de référence de la note de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence à la note de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence de référence à la note de référence de référence de référence de référence de référence de référence de la note de référence de référence de référence de référence de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de la note de référence de référence de référence de la note de la note de la note de référence de référence de la note de la note de la note de la note de la
- `plan(agent_state)`: basé sur les croyances actuelles de jour et heure de plan.
- 场景:5 个智能体,智能体 1 初始目标下午5 点办聚会──模拟时间步进进,邀请传播、智能体聚集──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期逐时间步轨迹──最后至少5 个中3 个把聚会写入计划,并到聚会地点聚集──单个初步目标无需编排者即产生协调到达──

## 实际应用(Utilisez-le)

`outputs/skill-simulation-designer.md`设计生成式模拟: nombre de corps intelligents, mode de mémoire, rythme de réflexion, domaine de planification, indicateur d'évaluation.

## 交付成果(Envoyez-le)

Règles de production:

- **记忆就是数据库。**规模化用真存储 (en anglais seulement), 内存标准库 (en anglais seulement)
- **记录检索轨迹。**Chaque acte est un récit de sa première mémoire, c'est la capacité de réécriture.
- **为各智能体设词元预算。**Chaque étape de la période de réflexion$O(k)$Suivant LLM 调用──N 智能体 × T 时间步 × 每步调用数可远超预算──
- **定期压缩记忆。**Pour les articles de faible importance, le résumé et la coupe sont des décisions de conception, pas des détails.
- 显式**检测空间/社会规范违规**, les architectures ne vont pas apprendre ces règles.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Il y a encore des réunions ?
2. 移除反思步骤, comportement comment ?对应Park 2023 消融发现──
3.  Introduction à la compétition Objectif  17h  Klaus 想作研究報告 智能体分流还是某个目标主导?
4. 增加空间约束: Hobbs Cafe 最多容纳 4 个.
5. Parque et autres (ArXiv:2304.03442)

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆流（Memory stream） | “智能体日记” | 观察、行动、反思、计划的仅追加日志。 |
| 近因性（Recency） | “记忆多新” | 按时间指数衰减评分。 |
| 重要性（Importance） | “多在意” | 写入时自评 1-10 并缓存。 |
| 相关性（Relevance） | “与当前查询多相关” | 基于嵌入的余弦相似度。 |
| 反思（Reflection） | “高阶信念” | 近期记忆的综合，重新作为记忆摄入。 |
| 计划（Plan） | “日/小时/行动分解” | 自顶向下计划树，观察矛盾时可修订。 |
| Smallville | “Park 2023 沙箱” | 产生情人节涌现的 25 智能体模拟。 |
| 行为可信度（Believability） | “质量指标” | 人类评估行为是否像可信智能体的评分。 |

## 延伸阅读(Profondir la lecture)

- [Park 等：生成式智能体，人类行为交互模拟（Generative Agents: Interactive Simulacra of Human Behavior）](https://arxiv.org/abs/2304.03442): référence
- [UIST '23 论文页面（paper page）](https://dl.acm.org/doi/10.1145/3586183.3606763): éditer des informations
- [Smallville 代码发布（code release）](https://github.com/joonspk-research/generative_agents)Python 参考实现
- [Hayes-Roth 1985：控制的黑板架构（A Blackboard Architecture for Control）](https://www.sciencedirect.com/science/article/abs/pii/0004370285900639): précédentes travaux de la mémoire structurée
