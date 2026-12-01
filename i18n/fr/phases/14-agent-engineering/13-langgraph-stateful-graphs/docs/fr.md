# Il y a des conditions de mise en œuvre et de contrôle.

> 智能体是状态机 (?? 州机),节点是函数,边是转移, chaque节后都保存状态检查点──任何失败都从最近成功检查点恢复──长图是2026年这种底层有状态编排模型的参考实现──

**Type:** Learn + Build
**Languages:** Python (stdlib)
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Description du modèle LangGraph: avec le type de l'état, le fonctionnement, le point de contrôle, le point de contrôle et le point de contrôle.
- Il est également possible de faire des recherches sur les différents types de données et de les mettre en œuvre.
- 解释 LangGraph 支持的三种编排拓:监督者 (Supervisor) 点对点群体 (Peer-to-Peer / Swarm) 分层 (Hérarchique,嵌套子图) ⋅
- Utilisation de la base de normes pour réaliser avec le type de statut, les conditions et les points de contrôle de conservation, de restauration du cycle de l'état.

## 问题(Le problème)

智能体和工作流 ont un problème commun: 40 étapes du fonctionnement quand vous avez échoué à la 38e étape, vous voulez récupérer à partir de la 38e étape, plutôt que de recommencer à nouveau.

La réponse à la conception de LangGraph est: l'état est un objet de type de bande égal, des changements se produisent de manière évidente, chaque nœud est suivi d'un point de contrôle.`load_state(session_id)`Il est très important de le faire.

## 概念(Le concept)

### 图(Le graphique)

图由以下内容定义:

- **状态类型（State type）。**带类型字典或 Pydantic 模型, chaque élément est lu et modifié.
- **节点（Nodes）。**纯函数 `(state) -> state_update`                                                                                                                                                                                                                                                              
- **边（Edges）。**Les conditions entre les points sont transférées ou transférées directement.
- **入口与出口（Entry and exit）。** `START`et `END`Le poste de garde a été marqué.

Par exemple, un corps intelligent contient`classify`- Je suis là.`refund`- Je suis là.`bug`- Je suis là.`sales`- Je suis là.`done`节点,即以图表示的路由工作流──

### 持久执行(Exécution durable)

Chaque nœud retourne après, fonctionnement en état de séquencement,并写入检查点储存器(Checkpointer), disponible SQLite、Postgres、Redis或自定义实现──第第 N 步失败时,运行时可调用`resume(session_id)`, à l'état précis à partir de la phase N+1 步继续──

LangGraph document souligne particulièrement l'importance de cette capacité pour les utilisateurs de production de Klarna, Uber, JP Morgan et autres.

### 流式输出(Référence)

Chaque nœud peut être produit en partie.

### Il est un homme dans la boucle.

Le mode de réalisation est: pendant le premier arrêt du point clé, à l'état de démonstration artificielle, à accepter la modification, à rétablir.

### 记忆(Memorie)

rémoire à court terme se trouve dans une seule opération, c'est-à-dire l'histoire de la conversation dans un état; rémoire à long terme se trouve dans une autre opération, en passant par le point de contrôle du stockage et le stockage à long terme indépendant.

### 三种拓(trois topologies)

1. **监督者（Supervisor）。**Le programme de formation en sciences de l'enseignement supérieur est dédié à des enfants intelligents.`langgraph-supervisor``create_supervisor()`, cependant LangChain  équipe en 2026 suggère directement par l'outil de référencement de réalisation, pour mieux maîtriser le texte ci-dessous.
2. **群体 / 点对点（Swarm / peer-to-peer）。**智能体 通过共享工具接口直接接口, pas de routeur central ⋅
3. **分层（Hierarchical）。**监督者管理子监督者, par le biais de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de l'écriture.

### C'est un modèle qui va mal.

- **检查点太小（Checkpoints too small）。**Il suffit de conserver les conversations, ce qui rend l'écriture de mémoire et de l'outil impossible à récupérer.
- **非确定性节点（Non-deterministic nodes）。**恢复假设节点输入产生相同状态更新──随机种子、壁上时钟和外部API 必须被记录──
- **过度使用条件边（Over-use of conditional edges）。**Chaque ligne est une carte de la ligne, difficile à déduire.

```figure
langgraph-state
```

## 动手实现(Cachez-le)

`code/main.py`实现标准库有状态图:

- `State`:带类型字典,包含 `messages`- Je suis là.`step`- Je suis là.`route`- Je suis là.`output`- Je suis là.`human_approval`Il y a une autre.
- `Node`: acceptation de l'état, retour à l'objet modifiable du livre.
- `StateGraph`:节点 + 边 + 条件边 + 运行 + 恢复。
- `SQLiteCheckpointer`(内存模拟实现): état de séquence de chaque point après le point,`load(session_id)`Pour récupérer.
- 演示图:分类 -> 分支(退款 / 缺陷 / 销售) -> 人工门禁 -> 发送──

运行:

```
python3 code/main.py
```

轨迹 montrer la première opération dans un blocage artificiel, la réparation, la rétablissement et la production finale.

## 实际应用(Utilisez-le)

- **LangGraph**: pouvant être utilisées pour la production`create_react_agent`- Je suis là.`create_supervisor`Ou construire son propre dessin.
- **AutoGen v0.4**(第 14 课): face向高并发场景的参与者模型 (Modèle acteur)
- **Claude Agent SDK**(第 17 课): Avec le cadre d'exécution du système de gestion du stockage (Total)
- **自定义（Custom）**: besoin de contrôle précis de la structure ou du point de contrôle à l'arrière-plan

## 交付成果(Envoyez-le)

`outputs/skill-state-graph.md`Pour un objectif de fonctionnement, générer LangGraph 式状态图,接好检查点保存和恢复──

## 练习(Les exercices)

1. 添加从 `classify`À la`end`La définition de la valeur de la confiance est différente de celle de la valeur de la confiance.`route`后恢复运行──
2. Pour les données de calcul, le calcul de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de
3. 实现并行边: deux nœuds并发运行, par définition propre à l'instrument de réduction) 合并── ici, l'état indéfini a une valeur ?
4. 阅读 `langgraph-supervisor`参考文档──将玩具实现迁移到 `create_supervisor`, comparé à la trajetée
5. 添加流式输出: chaque point de fonctionnement lorsqu'il est produit en partie, en augmentation jusqu'à l'arrivée de l'impression.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态图（State graph） | “智能体即状态机” | 带类型状态 + 节点 + 边 + 归约器 |
| 检查点存储器（Checkpointer） | “持久化后端” | 每个节点后序列化状态，支持恢复 |
| 归约器（Reducer） | “状态合并器” | 将当前状态与节点更新组合起来的函数 |
| 条件边（Conditional edge） | “分支” | 由状态函数选择的边 |
| 子图（Subgraph） | “嵌套图” | 在另一个图中充当节点的图 |
| 持久执行（Durable execution） | “从失败中恢复” | 以精确状态从最近成功节点重新开始 |
| 监督者（Supervisor） | “路由 LLM” | 专门子智能体的中央分派器 |
| 群体（Swarm） | “点对点智能体” | 通过共享工具交接，没有中央路由器 |

## 延伸阅读(Profondir la lecture)

- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): voir l'article
- [langgraph-supervisor 参考文档（Reference）](https://reference.langchain.com/python/langgraph/supervisor/): surveillant de mode API。
- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/): participants模型替代方案。
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview)Le référencement est un élément clé de la stratégie de la société.
