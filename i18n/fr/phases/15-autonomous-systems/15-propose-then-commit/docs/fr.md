# Il y a aussi des propositions de la part de l'homme.

> Le consensus de l'année 2026 pour les personnes en route (HITL) est très spécifique: non pas de la question intelligente, de l'utilisateur cliquer sur la ratification, mais de la proposition avant de la soumettre.`interrupt()`配 PostgreSQL 检查点、Microsoft Agent Framework `RequestInfoEvent`Les éclairs de nuage`waitForApproval()`Les mesures de réduction déjà enregistrées sont les plus efficaces pour relever les défis et les réponses.

**Type:** Learn
**Languages:** Python（标准库，带幂等性的先提案后提交状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 14（告警触发机制，Tripwires）
**Time:** ~60 分钟

## 问题(Le problème)

En face d'un système intelligent, l'utilisateur doit décider si une opération doit être approuvée. Si une décision est prise instantanément, il est très probable qu'elle n'ait pas été examinée; si, selon un examen explicite, le résultat, bien que lent, est plus fiable.

En 2023, HITL 模式是同步提示:智能体想给 X 发正文为 Y 的邮件,批准吗?用户点批准,大家觉得安全──实践中, il y a ici une forte augmentation皮图章式批准:用户快速批准,批准几乎没有预测力;智能体出错时,审计轨迹是一长串用户不记得的批准──

Le modèle de soumission de la proposition précédente de 2026 a été mis en place pour la mise en œuvre du SDK de gestion des ressources intelligentes.`interrupt()`、Microsoft Agent Framework `RequestInfoEvent`Cloudflare`waitForApproval()` API 名称 diffèrent, le mode d'utilisation est le même.

## 概念(Le concept)

### Proposition de la Commission sur la mise en œuvre de la politique de l'Union européenne

1. **提案（Propose）。**智能体生成拟议动作,持久化到存储(PostgreSQL、Redis、Durable Object), notamment:
   - Pourquoi faire ?
   - L'origine de la proposition
   - 涉及权限: quelles sont les limites / 文件 / 端点
   - 影响范围(radius de l'explosion): la pire situation
   - Retour à la procédure de révocation
   - 等键(Clé d'indépendance): chaque proposition unique, remise à nouveau dans le même registre
2. **呈现（Surface）。**Le réviseur est un homme, pas un être intelligent.
3. **提交（Commit）。**Il est clair que tu le confirmes, puis tu fais l'action.
4. **验证（Verify）。**执行后回读并确认副作用──验证失败即进入已知异常状态,启动告警──

### 等键(La clé de l'indemnité)

等键,瞬时故障后的重试可能重复执行已批准动作──例如用户批准从A转账到B转账$100,网络动、工作流重试;只批准一次,却转账两次──等键将批准绑定到单一唯一副作用,第二次执行为空操作──

Il est identique à Stripe, aux API AWS utilisées dans le cadre de Microsoft Agent Framework.

### 持久性: processus de retrait de l'autorisation pour lequel il est encore possible de conserver le dossier de l'autorisation

L'attente de la demande de ratification est un état, non géré par le corps intelligent.`interrupt()`Avec PostgreSQL checkpoint couplage utilisation, et non seulement dépend de l'état de mémoire: même deux jours après la réception de l'approbation, l'état du flux de travail est toujours complet.

### 皮图章式批准与挑战应答(Approbations du timbre en caoutchouc et l'atténuation des défis et des réponses)

默认 HITL 界面(批准 / 拒绝按) produire rapidement mais non pas par l'examen réel de la ratification.

- Vous comprenez ce que cela signifie ?
- 
- Tu as un plan de retour ?

Ce n'est pas pour augmenter le processus formel, mais pour forcer à effectuer les inspections nécessaires. Si le contrôleur ne peut pas choisir une chose, il doit exiger une clarification, un traitement plus adapté ou un refus selon la valeur par défaut de sécurité.

### Qu'est-ce qui compte comme conséquent ?

Il n'y a pas de projet de loi qui ne soit soumis à l'Assemblée générale.

- **有实质后果的动作**(始终 HITL): iné逆写入、金融交易、对外通信、生产数据库变更、破坏性文件系统操作──
- **可逆动作**(quand HITL): éditer des fichiers locales, publier des modifications de l'environnement, y ajouter des répliques explicites.
- **读取与检查**(de l'origine: le texte de l'article)

### 动作后验证(Vérification post-action)

 l'opération de soumission a déjà été exécutée  n'est pas égale à  les changements externes attendus ont déjà eu lieu                                                                                                                                                                                                                                            `RETURNING`Les données de base de données, ou dans AWS `PutObject`后调用 `GetObject`Il y a une autre.

### 欧盟 AI 法案第 14 条(Loi sur l'IA de l'UE Article 14)

Article 14 条 Requérir l'UE 系统受到有效人工监督──有效不是装饰词,监管表述明确排除皮图章模式── Dans le Kit d'outils de gouvernance des agents de Microsoft 合规文档, avec la proposition de réponse au défi, la première proposition de soumission du modèle peut être examinée dans le paragraphe 14 条──

```figure
mx-propose-then-commit
```

## 实际应用(Utilisez-le)

`code/main.py`Il est également possible de modifier le code de type JSON en utilisant Python 標準庫 实现先提案后提交状态机── JSON 文件作为持久存储,等键为:

## 交付成果(Envoyez-le)

`outputs/skill-hitl-design.md`审查拟议 HITL 工作流是否符合 la proposition précédente après avoir soumis le format, le marquage de données 等性、验证、挑战应答缺失──

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, confirmer la proposition approuvée, réessayer de réutiliser le record de vie, de ne pas réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de réécrire, de rééer, de rééer, de réécrire, de rééer, de rééer, de rééer, de rééer, de réécrire, de rééer, de rééer, de rééer, de rééer, de rééer, de rééer, de rééer, de rééer, de rééer, de rééer,

2. 给 proposition record augmenté `rollback`字段,模拟验证失败的执行,展示自动触发回滚──

3. 阅读 Microsoft Agent Framework `RequestInfoEvent`文档, trouver API avec et jouet moteur manque de données de base, joindre et expliquer ce qu'il est de la protection.

4. Pour des actions spécifiques telles que:  À l'ouverture de compte Twitter                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

5. 选择同步批准吗 提示已足够、无需持久存储情况, expliquer les raisons et accepter les risques

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 先提案后提交（Propose-then-commit） | “两阶段批准” | 持久提案 + 明确提交 + 验证 |
| 幂等键（Idempotency key） | “可安全重试的令牌” | 每提案唯一，第二次执行为空操作 |
| 数据血缘（Data lineage） | “来自哪里” | 导致提案的具体源内容 |
| 影响范围（Blast radius） | “最坏情况” | 动作出错后的影响范围 |
| 橡皮图章（Rubber-stamp） | “快速批准” | 未真实审查就点击批准 |
| 挑战应答（Challenge-and-response） | “强制清单” | 审查者必须明确确认具体问题 |
| RequestInfoEvent | “MS Agent Framework 基本机制” | 带结构化元数据的持久 HITL 请求 |
| `interrupt()` / `waitForApproval()` | “框架基本机制” | LangGraph / Cloudflare 中相同形态的等价实现 |

## 延伸阅读(Profondir la lecture)

- [Microsoft Agent Framework：人在回路](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)- Le numéro de la liste:`RequestInfoEvent`Il est toujours approuvé.
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/)- Le numéro de la liste:`waitForApproval()`Avec des objets durables.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le problème est que le nombre de personnes qui ont été arrêtées est de plus en plus élevé.
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/)Le système de surveillance:
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Le gouvernement de la République a adopté un projet de loi sur la protection des données.
