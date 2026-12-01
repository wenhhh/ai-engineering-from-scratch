# Révision et planification: planification déconnectée)

> ReAct dans le même flux pour effectuer des échanges de pensées et d'actions. ReWOO va déployer deux éléments: d'abord élaborer un plan complet, puis l'exécuter.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 解释为什么 ReWOO 的规划器(Planner) / 执行器(Worker) / 求解器(Solver)划分比 ReAct 的交替循环更省词元、更稳健──
-  Le programme de mise en œuvre est uniquement basé sur des normes de mise en œuvre de l'exécuteur et des solutions de sortie de l'exécuteur de la combinaison 
- 借助 2026 年的五种工作流模式(Anthropic) Framework, les tâches de jugement doivent être prises en compte avant la planification et l'exécution, ou bien en remplacement de la ReAct¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- Identifier les tâches mobiles ou les pages Web.

## 问题(Le problème)

ReAct 交换进行思考、行动、观察的循环简单而灵活, mais chaque utilisation d'un outil doit comporter un précédent complet, y compris chaque utilisation de la pensée précédente.

ReWOO(Xu 等人,arXiv:2305.18323,2023 年 5 月) a noté ce point, et a essayé une autre voie:

## 概念(Le concept)

### Les trois rôles)

```
规划者（Planner）：user_question -> [plan_dag]
工作者（Workers）：[plan_dag] -> [evidence]（工具调用，可并行）
求解者（Solver）：user_question, plan_dag, evidence -> final_answer
```

规划器生成 DAG── chaque élément spécifie le nom de l'outil, les paramètres, ainsi que les éléments précédents dont il dépend, utilisation `#E1`- Je suis là.`#E2`之类的引用──执行器按拓顺序(Topologique order) Exécution du nœud, recherche de résolution

### Pourquoi 5 fois moins de jetons)

Le nombre de propositions de ReAct est de plus en plus important. Il s'agit de la première étape de la réaction.

ReWOO n'a besoin que d'un plus grand planificateur de propositions ∞ N ∞ plus petit exécuteur de propositions ∞ pour chaque seul outil de propositions, sans chaîne complète ∞), ainsi qu'un proposateur de propositions ∞ pour les propositions ∞.

### Pourquoi est-il plus robuste ?

Dans ReAct, si l'exécuteur 3  échoue, le cycle doit réfléchir à comment se débarrasser de l'erreur. Dans ReWOO, l'exécuteur 3  retourne à l'erreur.

### 规划器蒸(Planner distillation)

Le deuxième résultat du thème est: parce que le planificateur ne voit pas les résultats observés, vous pouvez utiliser le planificateur du modèle 175B pour produire une petite modification d'un modèle 7B.

### Prévoir la mise en œuvre du plan et de l'exécution (2023)

Dans un article publié en août 2023, le groupe LangChain a annoncé que ReWOO serait plus proche de ReAct que ReWOO, car le planificateur d'observation reviendra à la planification, mais conserverait les avantages de l'économie de mots.

### Il est également possible de faire des efforts pour améliorer la qualité de la vie des personnes vivant dans le monde.

Plan-and-Act étendra ce modèle à des pages web et des smartphones mobiles à long terme. Son contribution clé est la synthèse des données du plan: le générateur de trajectoires de marquages produit des données de formation qui contiennent manifestement des données du plan. Ces données sont utilisées pour un modèle de micro-réglageur, ce qui lui permet de continuer à travailler après plus de 30 à 50 étapes dans des tâches similaires à WebArena, tandis que les traces de ReAct perdent leur cohérence dans ce type de tâches.

### 何時選擇哪一种 (Quand choisir lequel)

| 模式（Pattern） | 适用情况 |
|---------|------|
| ReAct | 短任务、未知环境、需要即时响应的异常处理 |
| ReWOO | 工具已知的结构化任务、对词元用量敏感、证据获取可并行 |
| 先规划后执行（Plan-and-Execute） | 类似 ReWOO，但在部分执行后重新规划 |
| 先规划后行动（Plan-and-Act） | 长时程（>30 步）的网页、移动或计算机使用任务 |
| 思维树（Tree of Thoughts） | 值得为搜索付出成本时（第 04 课） |

En décembre 2024, Anthropic a suggéré de commencer par le programme le plus simple. Si la tâche n'est qu'une simple utilisation d'un extrait, ne construisez pas ReWOO.

```figure
rewoo-plan
```

## 动手实现(Cachez-le)

`code/main.py`实现一个玩具 ReWOO:

- `Planner`: scripting strategy, selon le conseil de la DAG
- `Worker`: par le biais du registre des différents éléments de l'outil de référencement
- `Solver`: par écrit composé, lecture de preuves et génération de réponses finales.
- Selon la résolution de la dépendance:将 `#E1`之类的引用替换为较早执行器的输出──

演示回答法国首都的人口是多少,按百万取整?这个问题,采用两步计划: 1) 查找首都, 2) 查找人口,然后求解──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹先展示完整计划,再展示执行器的结果,最后展示求解器的组合过程──将词元数(程序印字是粗略字符数) 轨迹先展示完整计划,再展示执行器的结果,最后展示求解器的组合过程──将词元数(程序印字是粗略字符数) 轨迹先展示完整计划,再展示执行器的结果,最后展示求解器的组合过程──将词元数 (将词元数) 轨迹先展示完整计划,再展示执行器的结果,最后展示执行器的组合过程──将词元数 (将词元数) 轨迹先展示完整计划,再展示执行器的结果,最后展示执行器的组合过程──将词元数 (将词元数) 轨迹数 (将词元数) 轨迹数 (将词数) 轨迹数 (将运行) 轨迹运行进行进行比较: ReAct 式交换运行中, ReWOO 结构化任务中, ReWOO 更有优势, ReWOO 更多优势,

## 实际应用(Utilisez-le)

LangGraph 提供 Plan-et-exécuter 实现范例:ReAct 使用 `create_react_agent`Le mode de codage direct: pré-définition des tâches, réécrit par Flow DAG  ejection. Le mode de synthèse des données du plan et de l'action est encore principalement à la phase de recherche; son mode de fonctionnement, c'est-à-dire le processus de planification de l'équipage, a été adopté par LangGraph et CrewAI Flow pour la production.

## 交付成果(Envoyez-le)

`outputs/skill-rewoo-planner.md`根据给定工具目录和用户请求生成 ReWOO 计划 DAG──交给执行器之前, elle se réalise par un test plan无环──每引用都可解析──每工具都存在──

## 练习(Les exercices)

1. Et le travail de l'équipe de planification indépendante. Dans un jour où il y a 6 nœuds, 2 groupes de planification indépendants, quels sont les avantages que cela peut apporter?
2. Pour ajouter un programmeur, si l'exécuteur retourne à l'erreur, il faut le transformer en plan et exécuteur.
3. Uzal小模型(7B 级别) remplacement `Planner`,并让 `Solver`continuer à utiliser le modèle de la frontière.
4. 阅读 ReWOO 论文 第4节的规划器蒸内容──从概念上复现 175B -> 7B 结果:需要什么训练数据?如何给计划质量评分?
5. La mise en œuvre de la mise en œuvre de la mise en œuvre de la stratégie et de l'action: la mise en œuvre de la stratégie est une séquence et non un jour.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| ReWOO | “无观察推理（Reasoning without observations）” | 先规划、再并行获取证据、最后求解；规划提示词中没有观察结果 |
| 先规划后执行（Plan-and-Execute） | “LangChain 的规划执行模式” | 在执行后增加可选重规划器节点的 ReWOO |
| 先规划后行动（Plan-and-Act） | “扩展版规划执行” | 显式划分规划器与执行器，并用合成计划训练数据支持长时程任务 |
| 证据引用（Evidence reference） | “#E1、#E2、……” | 计划节点的占位符，分派时替换为先前执行器输出 |
| 规划器蒸馏（Planner distillation） | “小规划器、大执行器” | 用大型教师模型的规划轨迹微调小模型 |
| 词元效率（Token efficiency） | “更少往返” | 论文中，在 HotpotQA 上的词元用量为 ReAct 的 1/5 |
| DAG 执行器（DAG executor） | “拓扑分派器” | 按依赖顺序运行计划节点，每一层可并行执行 |

## 延伸阅读(Profondir la lecture)

- [Xu 等人，ReWOO：将推理与观察解耦（Decoupling Reasoning from Observations，arXiv:2305.18323）](https://arxiv.org/abs/2305.18323)Le thème de la rédaction de l'article
- [Erdogan 等人，先规划后行动（Plan-and-Act，arXiv:2503.09572）](https://arxiv.org/abs/2503.09572): emprunt à un programme de développement et de planification et de réalisation de projets de développement.
- [LangGraph 先规划后执行教程（Plan-and-Execute tutorial）](https://docs.langchain.com/oss/python/langgraph/overview): cadre pour réaliser les cas
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): choisir le mode de conduite le plus simple.
