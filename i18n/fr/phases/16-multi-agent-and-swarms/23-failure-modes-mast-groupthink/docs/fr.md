# 失败模式:MAST、群体思维、单一化与级联错误(Failure modes  MAST, groupe de pensée, monoculture, cascade d'erreurs)

> Le système de référence pour l'année 2026 est:**MAST**(Cemri 等,NeurIPS 2025,arXiv:2503.13657)  Il est issu de 7 条 执行轨迹,测得**41–86.7% 的失败率**◊ trois catégories fondamentales:**规范问题（Specification Problems）**(41,77%), incluant les rôles discriminatoires, les tâches définies et les tâches non résolues;**协调失败（Coordination Failures）**(36,94%), y compris les problèmes de communication, les problèmes de statut;**验证缺口（Verification Gaps）**(21,30%), y compris les vérifications de qualité insuffisantes.**群体思维（Groupthink）**Famili(arXiv:2508.05687) comprennent davantage: un seul échec de base du même modèle → 相关失败)  du public partage  un groupe de personnes qui se rendent plus forts les uns les autres err err err err)  insuffisance de la théorie du cœur  un groupe de personnes qui se rendent plus fiables  échec de la capacité de réception de leurs données  échec de la capacité de réception de leurs données  échec de la capacité de réception de leurs données  échec de la capacité de réception de leurs données  échec de la capacité de réception de leurs données  échec de la capacité de réception de leurs données  échec de réception de leurs données  échec de réception de leurs données  échec de réception de leurs données  échec de réception de leurs données  échec de réception de leur données  échec de réception de leur données  échec de réception  échec de réception de réception  échec de réception  échec de réception  échec de réception  échec de réception  échec de réception  réception  réception de réception  réception de réception  réception de réception  réception de réception  réception de réception de réception  réception  réception de réception  réception de réception  réception de réception de réception  réception  réception de réception  réception de réception  réception de réception  réception  réception de réception  réception  réception  réception de réception  réception de réception  réception  réception  réception  réception de réception  réception de réception  réception  réception  réception  réception  réception  réception  réception  réception  réception de réception  réception  réception  réception  réception  réception  réception **STRATUS**Le rapport (NeurIPS 2025) a montré que l'utilisation de tests spécialisés / diagnostics / vérifications intelligents permettrait d'améliorer le taux de réussite de la réduction de la réaction à 1,5 fois.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题(Problem)

Le taux d'échec des systèmes multi-intelligents sur les tâches réelles est de 4186.7% (Cemri et autres en 2025 contre 7 MAS open source) 测得) ⋅ Ceci ne peut pas être relié à plusieurs autres systèmes intelligents 调试解决── échec ayant des causes structurelles──MAST 分类体系提供类──本课将各类映射到具体检查,诊断和缓解模式,让这些数字不再显得任意──

La pratique de production de 2026 est de considérer le modèle de défaillance comme un modèle de conception.

## 概念(Concept)

### Les catégories de MAST 类别(MAST)

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严密──par exemple:

- 角色歧义: Deux êtres intelligents se considèrent comme des examinateurs.
- 任务规则不足: seulement dire 总结这个, tandis que l'utilisateur veut un angle spécifique
- Success Standard: le corps intelligent ne peut pas se juger de son succès.

缓解措施:
- 编写显式角色契约──每个智能体的提示说明它做什么,*以及不做什么*──
- Pour chaque tâche, il faut présenter X──
- 执行前规范检查:调度前, défini par l'autorité de contrôle de l'intelligence.

**协调失败（Coordination Failures，36.94%）。**通信或状态故障──

Par exemple:
- Les deux êtres intelligents ne sont pas en phase avec l'actualisation du partage de données.
- Le groupe a perdu son numéro de téléphone.
- 状态漂移: intelligent A 认为任务完成, intelligent B 仍在执行──

缓解措施:
- 具有乐观并发控制的版本化共享状态──
- 关键消息采用显式确认(continues re-tests, jusqu'à ce que la confirmation soit reçue)
- 定期进行状态同步检查点,提前检测漂移──

**验证缺口（Verification Gaps，21.30%）。**Aucun contrôle indépendant n'a été effectué sur les produits de transport.

Par exemple:
- Un homme intelligent prétend réussir, mais il n'y a pas de preuve.
- 智能体链中的每环都信任前一环的输出──
- 涌现的组合行为缺少测试覆盖──

缓解措施:
- 独立验证智能体 (第13 课) ∼ 只有读、独立访问来源──
- 显式交接契约:B 开始前,A's output doit passer par le contrôleur C。
- 记录结果, afin de faire une analyse ultérieure.

### La famille de la pensée de groupe,arXiv:2508.05687)

Lorsqu'un être intelligent est assimilé ou simulé, il y a cinq défaillances connexes:

**单一化坍塌（Monoculture collapse）。**Les trois êtres intelligents partagent un LLM, partageant aussi leurs idées.

**从众偏差（Conformity bias）。**Le plus grand ou le plus confiant de ses compagnons, même s'ils sont dans l'erreur.

**心智理论不足（Deficient ToM）。**Le corps intelligent ne peut se croire mutuellement.

**混合动机动态（Mixed-motive dynamics）。**La partie stimulante de la tendance à la déformation du corps intelligent est la moyenne des résultats, mais ne peut satisfaire aucune des parties.

**级联可靠性失败（Cascading reliability failures）。**Un modèle d'erreur d'un composant provoque un modèle d'erreur de dépendance du composant.

### 级联案例:重试风暴(Exemple de cascade  la tempête de réessayer)

典型的2026年事故模式:

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

C'est un classique.**熔断器（circuit breakers）**◊ Lower游 error rate exceedsvalue, via cache ou par défaut résultat court retour.

Le décompteur est l'une des rares mesures de réduction des défaillances de plusieurs systèmes intelligents qui peuvent être directement utilisées à partir de systèmes distribués sans modification.

### Re谈记忆投毒(Poison de mémoire, révisité)

Retourner à la 13e leçon: l'illusion d'un intelligent devient un fait de mémoire partagée, le fait de se rendre compte que le intelligent est contaminé.

Les symptômes sont de la diminution progressive du taux de précaution.

缓解措施: 仅添日志、来源追踪、不可被写的验证者──第13 课已介绍──

### STRATUS: pour le contrôle de défaillance spécialisé (expertise spécialisée pour la détection des défaillances)

STRATUS(NeurIPS 2025) rapport, déploiant les rôles suivants pour améliorer le taux de réussite de la lutte contre la pollution jusqu'à 1,5 fois:

- **检测智能体（Detection agent）。**观察症状模式 (高分歧、重试突增、准确率漂移)
- **诊断智能体（Diagnosis agent）。**Selon les symptômes, le système de calcul de MAST peut être enraciné en:
- **验证智能体（Validation agent）。** la mise en œuvre de mesures de réduction, la suppression des symptômes de l'inspection ou non 

C'est le cas de la SRE 风格应应应应应用于智能体系统── les trois rôles peuvent être tous des LLM 智能体──

### 失败模式审计 (la vérification en mode défaillance)

Une des meilleures pratiques de l'année 2026 est de mener à bien l'audit des défaillances chaque trimestre (et chaque édition majeure publiée):

1. **轨迹样本（Trace sample）。**收集约1000 条真实执行轨迹──
2. **分类（Categorize）。**Pour chaque échec de la trajectoire, il faut se concentrer sur les catégories de pensées de groupe.
3. **计算分类失败率（Compute failure-by-category rate）。**Quels sont les types de systèmes qui dominent votre système ?
4. **排序缓解措施（Rank mitigations）。**Quels sont les changements qui éliminent le plus de défaillances ?
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施,并下季度重新审计──

Il est plus important de continuer à appliquer cette norme que de choisir spécifiquement.

### 系统静默失败时(Quand les systèmes échouent silencieusement)

Le système qui semble raisonnable mais qui produit des erreurs ne peut pas passer par un examen de journal d'erreurs. Ainsi, bien que la carence en certificats ne représente que 21,30%, le coût d'un défaut unique est le plus élevé.

应投入:
- 基于抽样的人工审查──
- 黄金数据集回归测试──
- Pour des exportations importantes, effectuer des contrôles de liaison entre les différents systèmes intelligents.

### 失败与缓慢失败 (échec contre échec lent)

Certains échecs se produisent immédiatement, d'autres se produisent lentement.

Pratique de l'ingénierie de 2026: pour les indicateurs d'intervention de la détérioration du point de décombrement, en déménagement pour devenir visible erreur avant de la saisir; cohérence, réessayer, générer une distribution de longueur, distance de rédaction entre les versions de l'intelligent adjacent, sont tous des indicateurs d'intervention utiles.

```figure
a5-retry-cascade
```

## 动手构建(Cachez-le)

`code/main.py`实现:

- `FailureTaxonomy`:将模拟事故归归 MAST + 群体思维类别──
- `CircuitBreaker`Le taux d'erreur dépasse la valeur de l'ouverture.
- `RetryStormSimulator`: démonstration de la défaite du niveau de l'équipe;
- `DetectionAgent`: écriture de la stratégie 风格症状匹配器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 无断器的重试风暴: stockage
- Il y a un découpage: dans le cadre de la couverture, fournir un mode de réponse de dégradation.
- 检测智能体标记该模式,并指出 MAST 类别──

## 实际使用(Use It)

`outputs/skill-mast-auditor.md`Pour le système multi-intelligent, l'exécution MAST 风格失败模式审计──轨迹 → 分类 → 缓解措施排序──

## 交付上线(Viaillez le faire)

Règlement sur les défaillances de l'environnement de production:

- **每季度进行 MAST 审计（MAST audit per quarter）。**Ne faites pas seulement des audits annuels.
- **处处部署熔断器（Circuit breakers everywhere）。**Chaque émetteur de service dépendant doit avoir une mise à jour de la valeur de 5 à 10% de taux d'erreur.
- **黄金数据集（Golden datasets）。**Les tests de retour sont effectués chaque semaine.
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产── depuis le début du contrôle des smart body; les symptômes augmentent lorsque le bruit est plus fréquent──
- **失败预算（Failure budget）。**Pour les taux de défaillance définir la SLO.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`── confirmer断器限制了重试风暴──改变失败值并观察权衡──
2.  réaliser un**缓慢失败代理指标（slow-failure proxy）**Les résultats de l'étude ont été obtenus en raison de la croissance des capacités de production de l'énergie.
3. 阅读 Cemri 等(arXiv:2503.13657) ―― sélectionne l'un des 7 systèmes MAS,映射前三大失败类别──
4. 阅读群体思维论文(arXiv:2508.05687)  souligne qu'entre les cinq modes, lequel est le plus difficile dans le contrôle de l'environnement de production propose un indicateur de représentation
5. Pour que vous compreniez un système multi-intelligent de conception STRATUS 风格的检查,诊断,验证三角色――检查关注哪些症状?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读(Profondir la lecture)

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)Le système de calcul de la décharge de l'énergie
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687): unité, de nombreuses catégories et de cinq catégories de systèmes.
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/): NeurIPS 2025 论文集条目(检测 + 诊断 + 验证)
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/): classique 断器 référence
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Il est également connu pour sa production de produits chimiques.
