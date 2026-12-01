# 层级架构及其故障模式 (architecture hiérarchique et son mode d'échec)

> 层级结构 (hierarchical) = 嵌套的监督者:管理智能体下设子管理者,再下设工作者── CrewAI `Process.hierarchical`C'est une version de la Bible.`manager_llm`动态委派任务并验证输出──Langgraph 对应形式为 `create_supervisor(create_supervisor(...))` Lorsque les tâches présentent une structure organisationnelle, ce modèle est naturel. Mais il est aussi le plus facile de tomber dans le cycle de gestion: gérer les erreurs de distribution des tâches intelligentes, les erreurs de production ou de non-conformité.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(Problem)

En effet, les entreprises ont des structures de travail qui sont en train de se former, et qui sont en train de se former.

Le problème réside dans le fait que les gestionnaires de l'LLM ne sont pas égaux aux gestionnaires humains. Les humains ont une expérience préalable de la connaissance de ce qui est stable.

## 概念(Concept)

### La forme

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

Chaque élément interne est responsable de la planification, du dépôt et de l'ensemble, mais seul le élément interne est responsable de l'exécution du travail.

### 适用优势(Là où il brille)

- **明确的组织映射。**Si les tâches réelles sont réparties par département, les relations de niveau sont évidentes.
- **局部汇总（Local summarization）。**Chaque fils de manager avant de compléter cette équipe de production, il est ensuite remis au chef de niveau supérieur.

### Où il se casse

2026 年复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。** administrateur                                                                                                                                                                                                                                                             
2. **输出误解（Output misinterpretation）。**子管理者返回无法验证断言 X, top层概括为断言 X未获确认──含义在每层漂移──
3. **共识循环（Consensus loops）。**Les deux fils administrateurs ont des opinions différentes; les exigences de haut niveau sont coordonnées; elles sont redirigées vers les commissions; les travailleurs recommencent à courir; les fils administrateurs retournent avec des réponses légèrement différentes; les cadres sont donc en circulation.`Process.hierarchical`Utilisez le nombre de paramètres limitant la protection, mais le limitation elle-même est également devenu un superparamètre.

### Question décisive

串行 (线性流水线) est-il un niveau: tâche vraiment avoir un groupe indépendant, aussi un processus de ligne de bois ? Si c'est le dernier, avec 串行; si c'est le premier, avec le niveau, mais pour une coordination claire règles pré-réservation budgétaire;;

### 角色框架实现 (implémentation du cadre de rôle)

Le personnel de l' équipage`Process.hierarchical`Dans le cadre de la formation professionnelle, il y a:

- 接收顶层任务,
- Donner les tâches à l'équipe,
- 评估团队输出,
- Décider de l'accepter 、 de la réincarner ou de la remplacer ∞

文档:https://docs.crewai.com/en/introduction（在核心概念Concepts de base 下查找 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层级流程 层流程 层流程 层流程 层流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程 流程

### 图框架实现(implémentation du cadre graphique)

LangGraph utilise le schéma `create_supervisor`调用──内层监督人拥有自己的图,外层把内层图视为不透明节点──调试时比CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑──

 référence:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(Cachez-le)

`code/main.py`运行一个3层结构:

- 顶层管理员:把任务拆为工程和法务分支,
- 工程子管理者: démolition pour 前端和后端工作者,
- Il est également un employé.

演示对比正常路径 (conformément à la définition de la méthode de formation)**扰动路径（Perturbed path）**Le premier est le cas de la réforme des comptes de la société civile.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排展示 两条路径中提出什么要求与交付什么──

## 实际应用(Utilisez-le)

`outputs/skill-hierarchy-fitness.md`évaluer les tâches déterminées 串行还是平监督者应使用层级 串行还是平监督者──输入: description of the task、 organisation structure、 coordination budget──输出:模式建议及需要防范的具体故障模式──

## 交付成果(Envoyez-le)

交付层级模式时:

- **树深度上限设为 2。**Les trois niveaux permettent à la plupart des erreurs de se démarquer de la scène de l'observation.
- **明确协调预算。**Le gestionnaire de haut niveau doit prendre la décision finale avant le nombre maximal de tours, généralement de 2*.
- **每次综合保留来源（Provenance）。**Le résumé de chaque nœud doit être cité pour générer son nœud de sortie.
- **分解漂移告警。**Chaque étape de la gestion des enregistrements décompose le résultat, comparé avec la requête de l'utilisateur.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`En ce qui concerne les interfaces entre les administrateurs de plusieurs niveaux, les sorties de haut niveau seront complètement déconnectées des utilisateurs.
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ―― mesure la profondeur augmentée, perturbation des voies de réparation automatique avec la fréquence de l'écart complet―
3. Dans chaque cas, les utilisateurs peuvent être interrogés sur la façon dont ils réagissent.
4. 阅读 CrewAI `Process.hierarchical`文档, pointant un mécanisme de protection spécifique, décrivant le mode de détérioration visé.
5. Comparer le modèle de niveau LangGraph  surveillant et CrewAI : quel cycle de coordination de contrôle peut être plus économique ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(Profondir la lecture)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction)Modèle de niveau de cours de la maîtrise de la loi
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor)Par le passé`create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Le modèle anthropologique pourquoi il est prévu de choisir 平监督者而非层级模式
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657):MAST 分类法; coordonn故障章节记录了分解漂移
