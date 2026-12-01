# FinOps de LLM: unit économique et multi-locatariat

> Les FinOps ne peuvent pas traiter directement les dépenses de LLM. Les coûts proviennent des termes de transaction, et non du temps de fonctionnement des ressources. Les étiquettes ne peuvent pas non plus être directement mappées, car l'API utilise des termes de transaction, et non des actifs.`user_id`) pour le prix et l'augmentation des places;`task_id`+ `route`) pour les coûts et les priorités des fonctions des produits;`tenant_id`Les produits multi-locataires sont classés en quatre niveaux: selon le flux limité du locataire, avec une valeur de 23 fois plus élevée que la valeur maximale prévue, avec un retour précis de 429 et après-vente; les dépenses quotidiennes limitées à 1,53 fois la valeur de la limite de contrat, avec un taux de décharge et de réception; les dépenses z-score >4 touch pour l'arrêt d'urgence, l'arrêt automatique des appels au personnel.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带紧急停止开关的简化成本归因模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 14（缓存）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 解释传统FinOps'标签与档位为什么无法直接处理LLM 支出,并指出三个新归因维度──
- 列出提示词、工具、记忆、响应四个词元层, expliquer pourquoi un seul baril de dépenses va couvrir les coûts。
- Pour le plus grand nombre de locataires, le projet de production est de taille moyenne.
- 选择每次已解决查询或每件产品成本作为单位指标,而不是每百万词元美元数――

## 问题(Le problème)

Le compte-rendu montre 40 000 $, mais tu ne sais pas:
- Quel locataire a dépensé cet argent ?
- 哪一产品功能驱动支出──
- Y a-t-il une seule utilisation abusive ?
- Le principal facteur est l'expansion, l'utilisation ou l'agrandissement de la mémoire.

L'apport de l'API de l'étiquette de fournisseur est adapté aux ressources EC2、S3 et autres, car l'étiquette sera transmise au compte explicitement.

## 概念(Le concept)

### 3 dimensions d'attribution)

**按用户（per-user）**, utiliser `user_id`: qui a dépensé beaucoup d'argent. Pour le prix des sièges, augmenter les achats de communication et identifier les utilisateurs.

**按任务（per-task）**, utiliser `task_id`+ `route`: quelles sont les fonctionnalités des produits qui ont coûté beaucoup d'argent.

**按租户（per-tenant）**, utiliser `tenant_id`Le prix de l'unité économique, le prix de la durée et la valeur du rang sont utilisés.

Depuis le premier jour, on est en train de faire des choses.

### Quatre couches de symboles)

| 层 | 示例 | 典型总量占比 |
|-------|---------|---------------------|
| 提示词（Prompt） | 系统与用户输入 | 40–60% |
| 工具（Tool） | 回传给模型的工具调用结果 | 20–40%，智能体工作负载 |
| 记忆（Memory） | 先前对话或检索文档 | 10–30% |
| 响应（Response） | 模型输出 | 10–30% |

Les quatre niveaux sont placés dans le même baril de frais, ce qui rend l'optimisation sans fondement.

### La échelle d'exécution)

1. **按租户限流（rate limit）**Le taux de croissance est de 2,3 fois le taux de croissance.`Retry-After`Les locataires seront limités, mais ne recevront pas de factures imprévues.

2. **按租户每日支出上限（daily spend cap）**Le contrat est terminé à la fin de la période de validité de la garantie.

3. **紧急停止开关（kill switch）**Les services de logement sont les suivants:

### 归因模式(Prouches d'attribution)

- **打标签后聚合（tag-and-aggregate）**: écrire une demande de données, puis les regrouper.
- **遥测关联器（telemetry joiner）**Le taux de précision le plus élevé, les équipes mûres adoptent cette méthode.
- **抽样与外推（sampling + extrapolation）**Le coût de la dépense est faible, mais va manquer de longueur.
- **基于模型的分摊（model-based allocation）**: en utilisant les données historiques sans étiquette, en revenant à la conclusion des facteurs de coût.
- **事件溯源（event-sourced）**:把成本作为流中的事件, comme Kafka / Kinesis,实时处理──
- **实时流处理（real-time streaming）**Le tableau de bord est mis à jour en deuxième classe.

### 单位指标是每项成果成本(Cost par X est la métrique unitaire)

Le nombre de milliards de mots en dollars est le langage de l'entrepreneur.

- Chaque entreprise a déjà résolu le coût de son travail.
- Le coût de chaque article de production.
- Le coût de chaque tâche réussie de l'intelligence.
- Chaque utilisateur se retrouve à un moment donné.

Le coût est lié au produit, sinon l'optimisation n'a pas de point.

### 成本归因链路结构(Forme de trace de l'attribution des coûts)

```
trace_id: abc123
  user_id: u_42
  tenant_id: t_7
  task_id: task_classify_doc
  route: model_haiku
  layers:
    prompt_tokens: 1800
    tool_tokens: 600
    memory_tokens: 400
    response_tokens: 150
  cost_usd: 0.0135
  cached_input: true
  batch: false
```

Chaque fois que les utilisateurs ont publié ce document, ils ont enregistré le tableau de données, en fonction de la taille de la collection.

### 叠加节省的技术组合(La pile d'épargne composée)

组合为缓存 + 批处理 + 路由 + 网关──四者都使用时:
- L2 缓存 (阶段 17 · 14):
- 批处理 (阶段 17 · 15): 5折。
- 路由到低成本模型 (étape 17 · 16): le coût est réduit de 60%
- 网关效率 (阶段 17 · 19): redundancy et réécriture

Le meilleur résultat de superposition peut être atteint à environ 510% du coût du simple fondement. La plupart des équipes utilisent 23 méthodes, très peu superposent toutes les quatre.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- 归因维度: utilisateur 任务 租户。
- Les quatre mots sont:
- 紧急停止开关: dépenses z-score >4
- Indicateur de l'unité: le coût de la requête résolu par seconde, pas le nombre de milliards de dollars par seconde.
- 叠加优化:可能降至基准约510%

```figure
i4-spend-ladder
```

## 动手使用(Utilisez-le)

`code/main.py`L'application de la loi sur les droits de propriété intellectuelle et intellectuelle est une activité de la société civile.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-finops-plan.md` Il est basé sur le produit et la taille, le modèle de conception et la classification.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Stop urgent open on what z-score 下触发? comment choisir la valeur ?
2. Design per rent, per mission, cost instrument.
3. Le plus grand nombre de locataires a été négatif.
4. 计算客服产品每张已解决工单的成本: 3M词元/工单, 800 工单/天, toutes les importations sont moyennes selon GPT-5 缓存费率 $0.125/M(
5. Le document de révision de l'accord de révision est-il possible de le faire, quand peut-il être accepté ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 按用户归因（Per-user attribution） | “用户级成本” | 每次调用都标记 `user_id` |
| 按任务归因（Per-task attribution） | “功能成本” | `task_id` + `route` 标识产品功能 |
| 按租户归因（Per-tenant attribution） | “客户成本” | `tenant_id`，用于单位经济性 |
| 四个词元层（Four token layers） | “成本层” | 提示词 + 工具 + 记忆 + 响应 |
| 限流（Rate limit） | “429 防护” | 网关执行的租户级上限 |
| 每日支出上限（Daily spend cap） | “每日额度” | 带告警的租户预算 |
| 紧急停止开关（Kill switch） | “自动暂停” | 支出 z-score >4 触发自动停用 |
| 每次解决成本（Cost per resolved） | “产品单位指标” | 成本关联产品结果，而非词元 |
| 遥测关联器（Telemetry joiner） | “链路到账单” | 准确率最高的归因模式 |
| 叠加优化（Stacked optimization） | “缓存、批处理、路由、网关” | 叠加节省至基准的约 5–10% |

## 延伸阅读(Profondir la lecture)

- [FinOps Foundation：AI 的 FinOps 概览](https://www.finops.org/wg/finops-for-ai-overview/)
- [FinOps School：2026 年单位成本指南](https://finopsschool.com/blog/cost-per-unit/)
- [Digital Applied：2026 年 LLM 智能体成本归因](https://www.digitalapplied.com/blog/llm-agent-cost-attribution-guide-production-2026)
- [PointFive：Azure OpenAI 中的托管 LLM](https://www.pointfive.co/blog/finops-for-ai-economics-of-managed-llms-in-azure-open-ai)
