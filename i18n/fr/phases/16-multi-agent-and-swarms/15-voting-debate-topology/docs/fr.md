# 投票、自一致性与辩论拓(Voting, auto-cohérence et topologie du débat)

> Le plus bon marché est la prise de vue de N 个独立智能体并多数投票――Wang 等人 2022 年的自一致性(Self-consistency) sur un modèle de prise de vue N 次――多智能体通过**异构（Heterogeneous）**成员扩展它, using不同模型、提示词、温度、上下文摆脱单一模型生态──除多数投票外,辩论拓也重要:MultiAgentBench(arXiv:2503.01935,ACL 2025) évaluer astraforma/链/树/图协调,发现**图最适合研究**, environ 4 个智能体以上出现协调税 (Coordination Tax) ──AgentVerse (ICLR 2024)) enregistrer les comportements volontaires et les comportements de la population dans deux modes, à la fois à partir du nombre des personnes qui ont atteint un consensus, et aussi à partir du groupe de pensée (Group Thinking, Section 24)风险──本课映射拓空间、构建各变体并测量协调税──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Problem)

Le débat peut augmenter le taux de précision (du etc,arXiv:2305.14325), peut également être réduit.

1. 谁与谁交流, est-ce que vous pouvez vous y connecter ?
2. Du 2023: nombre de roues et nombre de corps intelligents indépendamment de l'importance de chacun)
3. Si oui, différents modèles de base brisent un mode de vie.
4. Il y a-t-il une résistance au son, c'est-à-dire à l'acier ou à la paille ?

 Résultats de la réélection  5  équipes de réélection  échec  ne sont pas aléatoires, mais évoluent avec des modifications de la structure et de la structure 

## 概念(Concept)

### Autodiscipline, base de modèle unique)

Wang et d'autres ont déclaré que l'amélioration de la coïncidence de l'esprit de la chaîne de réflexion en 2022 était un avantage significatif par rapport à la simple décomposition de l'esprit de l'esprit.

 Limite: seulement avec un modèle de base, erreur naturelle associée  Modèle avec un système de parité, N 个样本都共享它

### 多智能体投票:异构扩展(vot multi-agent, l'extension hétérogène)

Le prix est différent pour chaque appareil intelligent, le coût est différent, le coût est augmenté.

Le nom typique du débat de 2026 est**A-HMAD**, contre l'équipe de débats multi-intelligents opposés (Hétérogène débat multi-agent) )  n'est pas encore largement adopté, mais le thème est utilisé pour indiquer différents modèles de débats, réduire les erreurs liées à la rupture 

### Les quatre topologies)

```
星形                链形                树形                图

    ┌─A─┐           A─B─C─D         ┌──A──┐              A───B
    │   │                           │     │              │ × │
    B   C                           B     C              D───C
    │   │                          / \   / \
    D   E                         D   E F   G           （全连接）
```

星形: un pôle, restant uniquement en liaison avec le pôle, équivalent à un surveillant-travailleur de communication sans bord.
Chaîne: ligne, chaque intelligent regarde le premier, ressemble à un courant d'eau.
树(Tree): niveau, niveau intelligent système d'utilisation ((第 06 课) ⋅
图(Graphe): interaction, y compris l'ensemble des connexions et DAG

### 协调税 (la taxe de coordination,Bénéfice multi-agent)

Le nombre de personnes concernées par la recherche est de plus de 500 000 personnes.

- **图**En recherche des tâches gagnantes, des informations, des interactions, des critiques intelligentes.
- **星形**Dans le cas d'une crise économique, le taux de croissance est de 4,5% en moyenne.
- **链**Dans le processus de développement, la croissance est un processus de développement.
- 图拓 plus de 4 智能体 sont apparus**协调税**Le temps et le coût des mots augmentent plus rapidement que la qualité.

4 智能体上限是经验性的,不是根本限制──它反映了2026年LLM 上下文容量:每上下文被同伴输出填满,当人可见彼此时,加入第 N+1 个的边际价值下降──

### 多智能体辩论策略(Multi-Agent Strategies de débat,Serions-nous devenus fous?)

ArXiv:2311.17371 est une découverte clé de la stratégie MAD de 2023 综述──经他人复现的关键发现:* Structure similaire à la cohérence ([[采样独立采样 +聚合]]) de la MAD 变体, dans le même budget, elle est souvent différente de la cohérence ([[[[square]]]]]]]].

### AgentVerse 涌现模式(AgentVerse des modèles émergents)

L'agent Verse (ICLR 2024)https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf）记录了即使未显式设计也会涌现的两种行为：

- **志愿（Volunteer）。**L'activité de l'intelligence fournit une aide: I peut faire le prochain pas.
- **从众（Conformity）。**Même si les critiques ont tort, le cerveau est aussi en train de se mettre à l'épreuve.

De nombreux députés ont expliqué pourquoi le débat jusqu'à l'accord de la récompense des puissants.

### 异构性: réellement affecter准确率的维度(Hétérogénéité: le bouton réel qui déplace la précision)

La pratique de la littérature présente la règle suivante: remplacer N 个智能体之一为不同基础模型,比把 N 增加 1 更能提升准确率──直觉在单一生态: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new independent error source: a new error source: a new error source: a new error source: a new error source: a new error source: a new error source: a new error source: a new error source: a new error source: a new error to change in the new example: a new error to change the same value of the same value as an increase in the new example: a new example is replaced by a new example: a new example of a new example: a new example of the new example of the same value as an increase in the same value as an increase in the same basis as a new model as an increase in the same basis of the same basis as an increase in the same basis as an increase in the same basis of the new model as an increase in the new model as an increase in the new model as a new model of the new model as a new model of the new model as a new model of the new model of the new model of the new model of the new model

En fin de compte, la plupart des tâches ont une vraie base de données claire, trois modèles différents gagnant cinq copies d'un modèle.

### 陪审团方法 (méthodes du jury)

Sibyl  framework Minsky-LLM 文献引用) forma化陪审团 陪审团) :少量专职智能体每阶段投票细化答案──不同于普通多数投票,陪审团有角色:一个交叉质询,一个提供上下文,一个评估可信性──它介于普通投票(便宜,单单一生态) 与完整 MAD(昂贵,易从众) 之间──

### 辩论投票何时占优 (Quand le vote avec le débat domine)

- 问题有真实基准 (facts, maths, code behavior), vote recevoir 有意义 (voting receiving)
- 智能体可访问不同来源或工具,能够构建──
- Il y a un nombre de routes, généralement 2-3, et il y a un arbitre ou un vérificateur indépendant.
- 预算支持 3-5 智能体,图拓超过 5-7 时协调税占主导.

### 辩论投票何时有害 (Quand le vote avec le débat fait mal)

- 问题偏观点, reçu jusqu'à la plus confiance plutôt que la réponse la plus exacte.
- Comme le modèle de base, le mode de vie unique rend le consensus sans sens.
- Le nombre de roues est sans limite, de nombreux gagnent.
- 任务简单,单智能体 N=5 自一致性更便宜且同样准确──

```figure
sw-debate-topology
```

## 动手实现(Cachez-le)

`code/main.py`实现:

- `run_star(agents, hub, question)`Le travail de chaque travailleur est à la fois un travail de formation et un travail de formation.
- `run_chain(agents, question)`Pour le faire.
- `run_tree(root, children, question)`La profondeur 2 est la structure de la concentration de niveaux.
- `run_graph(agents, question, rounds)`: il y a un certain nombre de débats interconnectés.
- 脚本化异构性调节: chaque corps intelligent utilisé `error_bias`Indiquer une erreur systémique:
- 测量框架在 N=3、5、7 运行各拓,报告 ( précision, total_tokens, wallclock_simulated)

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:拓 × N →(准确率、词元、延迟)表──研究型任务 N=3-5 时图胜出,快速事实任务星形胜出;N=7 的图体现协调税,延迟比准确率增长更快──

## 实际应用(Utilisez-le)

`outputs/skill-topology-picker.md`读取任务描述,推拓(星形/链/树/图)、N(智能体数)、异构性配置(使用哪些基础模型) 与轮数上限──

## 交付成果(Envoyez-le)

Tout le monde doit:

- De la base de la force**N=5 自一致性**開始, comme un moyen de gagner du terrain.
- 准确率                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          **N=3 异构投票**, mesure de la valeur de la différence.
-  seulement les tâches ont une structure  recherche  plusieurs étapes) et le nombre de tours est contrôlable, et seulement la mise à niveau**辩论拓扑**Il y a une autre.
- Il y a aussi des manifestations de diversité.
- Le coût de la transformation est de 10 fois plus élevé que le coût de la transformation.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
2.  réalisation de A-HMAD, trois êtres intelligents ont des différences de parcours.
3. Dans le tableau, augmenter le non-voting, seulement évaluer le rôle du juge final consensus, va-t-il changer l'émergence du public ?
4. 阅读 AgentVerse (ICLR 2024), soulignant l'évolution la plus évidente du comportement.
5. 阅读MultiAgentBench(arXiv:2503.01935) 第4 节拓实验, using his own test framework in文中一项任务复现图最适合研究──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 自一致性（Self-consistency） | “采样 N 次，投票” | Wang 2022，单模型温度>0 采样 N 次，按推理路径多数投票。 |
| 异构性（Heterogeneity） | “不同模型” | 不同基础模型或提示词族的集成，打破单一生态。 |
| 多智能体辩论（Multi-agent debate，MAD） | “多智能体辩论” | 多轮互评的总称，见 Du 2023。 |
| 对抗异构 MAD（A-HMAD） | “对抗异构多智能体辩论” | 强调不同模型与对抗结构的 MAD 变体。 |
| 拓扑（Topology） | “谁与谁交流” | 星形、链、树、图，决定信息流。 |
| 协调税（Coordination tax） | “收益递减” | 图上约 4 个以上智能体，成本比质量增长更快。 |
| 志愿行为（Volunteer behavior） | “主动帮助” | AgentVerse 涌现模式，智能体主动接一步。 |
| 从众行为（Conformity behavior） | “压力下同意” | AgentVerse 涌现模式，智能体迎合批评者。 |
| 陪审团（Jury） | “小型专职小组” | Sibyl 式角色集成：质询者、上下文提供者、评分者。 |

## 延伸阅读(Profondir la lecture)

- [Wang 等：自一致性改善思维链推理（Self-Consistency Improves Chain of Thought Reasoning）](https://arxiv.org/abs/2203.11171): un modèle basé
- [Du 等：多智能体辩论改善事实性与推理（Improving Factuality and Reasoning via Multiagent Debate）](https://arxiv.org/abs/2305.14325): le nombre de corps intelligents et le nombre de roues sont indépendants
- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935): étendue, plan le plus adapté à la recherche, chaîne le plus adapté au flux de l'eau
- [我们应该采用 MAD 吗（Should we be going MAD?）](https://arxiv.org/abs/2311.17371)Le budget de la MAD est toujours conforme à la stratégie.
- [AgentVerse（ICLR 2024）](https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf): Volonté et mode d'émergence du public
- [MARBLE 仓库（repo）](https://github.com/ulab-uiuc/MARBLE): base de référence pour la réalisation
