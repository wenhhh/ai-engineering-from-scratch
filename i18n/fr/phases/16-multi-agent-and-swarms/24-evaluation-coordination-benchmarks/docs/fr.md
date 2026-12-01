# 评估与协调基准(Préférentiels d'évaluation et de coordination)

> 五个20252026年基准覆盖多智能体评估领域──**MultiAgentBench / MARBLE**(ACL 2025,arXiv:2503.01935) utilisant le KPI 评估星形 / 链形 / 树形 / 图拓;**图拓扑最适合研究**Le taux de réussite de la planification cognitive a augmenté d'environ 3%.**COMMA**评估多模态非对称信息协调; y compris les modèles les plus avancés du GPT-4o sont difficiles à battre avec les bases de données.**MedAgentBoard**(arXiv:2505.12371) couvrant quatre catégories de tâches médicales, il est souvent constaté que plusieurs corps intelligents ne sont pas supérieurs à un seul LLM.**AgentArch**(arXiv:2509.10769)**SWE-bench Pro**(le secteur de l'énergie)[arXiv:2509.16941](https://arxiv.org/abs/2509.16941)) contient 456 questions dans 41 entrepôts, couvrant les applications commerciales, les services et les outils des développeurs; le modèle avant-coureur est de 23% en Pro, de 70% en Verified et plus, pour fournir des tests réels de contamination des données.**64.3%**(尚無人類一手来源发布,应视为初步结果);Verdent(智能体支架) sont vérifiés**76.1% pass@1**(le secteur de l'énergie)[Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。**AAAI 2026 Bridge Program WMAC**(le secteur de l'énergie)https://multiagents.org/2026/）是Le programme de formation en matière de formation en éducation et de formation en éducation est basé sur le MARBLE Indicators, la mise en place de la formation en éducation en éducation et de formation en éducation en éducation et en éducation en éducation en éducation et en éducation en éducation en éducation en éducation et en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation en éducation

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(Problem)

Le thème de l'étude est de savoir si notre système multi-intelligents est meilleur. Il faut se demander: qui est mieux, sur quelles missions, comment mesurer ?

 sans base de données partagée, on ne peut pas comparer significativement deux systèmes intelligents.  Pire encore, aucun modèle avant-coureur ne peut être contaminé. D'ici 2025, le banc SWE a vérifié  une partie de son entrée en formation.

Le cours présente cinq critères de base typiques pour l'année 2026, en soulignant le contenu de chaque mesure, et en vous enseignant à lire attentivement les critères de base.

## 概念(Concept)

### Le nombre de personnes concernées est de 0,5%

ArXiv:2503.01935── évaluer les quatre coordonnées de la recherche, du code et de la planification des tâches, en fonction des progrès réalisés par les PIC, sans seulement voir le succès final―

测量结果:

- **图（Graph）**拓最适合研究场景, supporting arbitrary节点间相互批评──
- **链形（Chain）**Le codeur est le plus adapté à la tâche de codage de l'élaboration progressive.
- **星形（Star）**Pour le moment, je suis en train de faire une petite histoire.
- Après plus de 4 corps intelligents, apparaîtra**协调税（Coordination tax）**Il y a une autre.
- **认知规划（Cognitive planning）**Dans les différents secteurs, le taux de réussite a augmenté d'environ 3%.

适用场景:希望在同等条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### COMMA:多模态非对称信息 (information asymétrique multimodal)

覆盖智能体具有不同观察模式、必须在无法完整共享信息条件下协调的任务――报告结果令人不安:包括GPT-4o在内的前沿模型,在COMMA的智能体间协作上难以击败**随机基线（random baseline）** ceci montre une insuffisance de formation et d'évaluation des modes multi-intelligents: les MLL peuvent être traitées avec une coopération de mode unique, mais les coordination de modes multiples s'effondrent

适用场景:系统涉及多模态或非对称信息协调──COMMA 无显著效果结果提醒我们:先测量,再作出主张──

### MedAgentBoard: domaine压力测试 (test de stress du domaine)

Les médecins ont été formés par des chercheurs spécialisés dans la recherche et la recherche en médecine.

发现:多智能体在多数类别上不优于单个LLM──其优势范围有限:子任务可以明确分离时,任务分解有帮助;;诊断 + 治疗;协调开销超过专业化收益时,则有害;;报告生成)──

适用场景: votre domaine a une seule ligne de base de LLM. Si l'expérience de MedAgentBoard peut être généralisée, de nombreux systèmes multi-intelligents proposés sont sur-développés.

### AgentArch: architecture d'entreprise

Les différents types de mémoires sont utilisés dans les entreprises.

适用场景: Vous êtes en train de concevoir une technologie intelligente pour l'entreprise, vous devez prouver la nécessité de chaque niveau.

### SWE-bench Pro:现实检验 (la vérification de la réalité)

Les résultats de la formation ont été obtenus en 1865, en particulier en ce qui concerne les applications commerciales, les services et les outils de développement.**未受污染（uncontaminated）**                                                                                                                                                                                                                                                              

2026 年 4 月分数:
- Claude Opus 4.7 est en pro:**64.3%**(selon le rapport adopté par le groupe de coordination de l'esprit intelligent;尚无人类 一手来源发布,应视为初步结果)
- Le numéro de téléphone de la société est le numéro de téléphone de la société.**76.1% pass@1**(le secteur de l'énergie)[技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report))。
- En utilisant un support intelligent, le modèle avant-coureur est en pro de 2335%[SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941))。

启示:我们超越SWE-bench Verified不再构建能力证据──Pro is the current entry test──智能体团队支架在 Pro 上带来可测量的收益 (environ 3040 个百分点差距), est l'un des arguments les plus puissants de coordination multi-intelligibles de 2026[2].

### AAAI 2026 WMAC

Le programme de pont 2026 de l'AAAI:多智能体协调研讨会(ateliers sur la coordination multi-agents,https://multiagents.org/2026/）。这是Les thèmes de recherche sur l'IA multi-intelligente de l'année 2026 sont un lieu typique d'évaluation des nouvelles méthodes; lors de la prise de décision de production, par rapport à l'archiv, les thèmes d'admission du WMAC doivent être prioritaires.

### 审慎阅读基准主张:2026年检查清单(Lire les allégations de référence de manière sceptique  la liste de contrôle 2026)

Quelqu'un a affirmé avoir obtenu des résultats multi-intelligents lorsque:

1. **哪个基准、哪个划分（Which benchmark, which split）？**SWE-bench Verified et Pro 差别很大──若数字来自不对应的划分,便无价值──
2. **污染检查（Contamination check）。**基准是否发布在模型训练截止时间之后?
3. **基线比较（Baseline comparison）。**Comparé à un seul LLM, il existe déjà plusieurs systèmes intelligents, et non à la même version non modifiée.
4. **统计显著性（Statistical significance）。**N° de test, valeur, valeur de confiance, différence de modèle de première ligne, erreur de conduite
5. **任务多样性（Task diversity）。**Une tâche ou plusieurs ?
6. **成本披露（Cost disclosure）。**Chaque tâche représente un nombre de temps réel.

### Ces bases de données ne sont pas suffisamment mesurées pour mesurer le contenu de ces données.

- **长程协调（Long-horizon coordination）。**实际持续数天的交互――目前所有基准运行时间都较短――
- **对抗韧性（Adversarial resilience）。**Qu'est-ce qui se passe quand un être intelligent est attaqué ?
- **部署中的漂移（Drift under deployment）。**基准静态, production distribution会变化
- **成本归一化性能（Cost-normalized performance）。**Le taux de précision initial du rapport de base est le plus élevé, et non le taux de précision par dollar.

La construction de son fondement intérieur, autour de la dimension de l'intérêt réel, est souvent la bonne pratique.

```figure
a5-bench-gap
```

## 动手构建(Cachez-le)

`code/main.py`C'est une démonstration non interactive:

- Dans les tâches de jouets, il est possible de simuler 3 systèmes intelligents.
- Le marbre est un marbre de la marbre.
- En effet, les personnes qui sont en situation de contamination sont en train de se concentrer sur des tâches de contrôle de la pollution.
- Comparison de la ligne de référence
- 打印基准主张评分卡──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

 Exploitations prévus: carte d'évaluation du système, contenant le taux de précision initial, le taux de réussite de l'événement, le coût de la tâche individuelle, la différence de valeur par rapport à la base de données, ainsi que les informations sur les contrôles de pollution.

## 实际使用(Use It)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单──输出:评级与限制说明──

## 交付上线(Viaillez le faire)

Règlement sur l'évaluation de la production:

- **构建内部基准（Build an internal benchmark）**Les données publiques peuvent fournir des informations, mais ne peuvent pas les remplacer.
- Chaque fois que je compare**加入随机基线（Include a random baseline）**◊ coordonnation des tâches si elles ne peuvent pas être dépassées de manière significative, les tâches peuvent être définies.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**Les deux sont nécessaires.
- **每季度重建基准（Rebuild the benchmark quarterly）。**La distribution des produits change; la mise en place des méthodes de production est erronée.
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**Si le groupe s'est spécialisé dans l'optimisation des fractions pro de la banque SWE, la production de performances sera réduite.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Trouver le système le plus rentable de trois systèmes de simulation, chacun ayant un coût de référence.
2. 阅读 MultiAgentBench(arXiv:2503.01935)。 Pour votre domaine de tâches, jugez MARBLE 会推四种拓中的哪一种──用论文结果说明理由──
3. 阅读SWE-bench Pro 论文──具体是什么让它抗污染?
4. 阅读 COMMA 关于多模态协调的发现――construire une simple tâche de coordination de plusieurs modèles qui peut être intégrée à la base interne―― quels sont les signaux utiles?
5. Pour les résultats de l'étude sur le sujet, comment évalueriez-vous le sujet ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(Profondir la lecture)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935): l'adoption de la base de données de l'IPC
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE): pour la réalisation.
- [MedAgentBoard](https://arxiv.org/abs/2505.12371)Le nombre de personnes qui ont une expérience de travail dans le domaine de la santé est de plus en plus élevé.
- [AgentArch](https://arxiv.org/abs/2509.10769): entreprise intelligente
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/): préfrontal du modèle vérifié avec Pro 分数──
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 年社区焦点──
