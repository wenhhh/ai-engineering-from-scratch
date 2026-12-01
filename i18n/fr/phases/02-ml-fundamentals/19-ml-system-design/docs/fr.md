# 机器学习系统设计: de problème définie à mise en ligne de la mise en œuvre de la conception du système ML  du problème au modèle déployé)

> Le modèle est un élément de l'ensemble du système. La conception du système détermine ce que le modèle prédit, qui le prend en compte, le coût de fonctionnement et le résultat de l'erreur.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 09 课（模型评估）与第 13 课（机器学习流水线）
**Time:** ~110 分钟

## Objectifs d'apprentissage)

- Pour définir les problèmes d'entreprise comme des tâches de machine learning, définir les objectifs de prévision, utiliser les décisions de prévision, et pourquoi se baser uniquement sur les règles ne suffit pas
- La mise en œuvre de la méthode de surveillance des données et des données de surveillance des données (voir le tableau ci-dessus).
- 根据流量数据估计批量推理(Batch Inference) et在线推理(Online Inference) du coût quotidien、延迟与数据时效率(Stanle)
- Pour chaque mode de défaillance choisir la stratégie de publication appropriée (Shadow Publishing, A/B Testing)
- 识别反闭环(Feedback Loop) 即模型的决策反过来改变下一版模型训练数据的情形
- 编写机器学习设计文档,并使用固定检查清单为其评分

## 问题(Le problème)

Une société de souscription a proposé la nécessité d'un modèle de prédiction de la perte de données. Un scientifique de données a formé un classifiant de degré de progression, le taux de conversion des données (AUC) a atteint 0,91 et, trois mois plus tard, personne ne l'a utilisé.

La cause n'a rien à voir avec l'algorithme lui-même: personne n'a décidé de déclencher quoi faire après avoir obtenu le score prévisionnel; le score n'est produit qu'une seule fois par semaine, mais l'équipe de réserve est toujours en contact avec le client; le label prend une feuille de réserve de la cause de réserve en même temps, ce qui entraîne une caractéristique qui contient directement la réponse; et personne n'a jamais comparé ce modèle aux règles déjà utilisées par l'équipe de clients.

Chaque erreur mentionnée ci-dessus se produit avant le début de la formation. Elles appartiennent aux erreurs de conception du système, et le document de conception du système d'une page est conçu pour répondre à ces questions de manière à ce que vous puissiez les traiter de manière progressive. Ce cours vous apprend à prendre les différentes décisions nécessaires dans ce document: vous allez construire un ensemble d'outils, pour calculer la masse et le coût des services en ligne, comparer les modèles et les bases, et en fonction de la vérification et de la conception des notes de documentation.

## 概念(Le concept)

### De l'objectif d'entreprise à l'objectif d'apprentissage de machine

Œuvre de l'objectif n'est pas égal à une tâche d'apprentissage automatique ‒ en suivant les quatre questions suivantes, vous pouvez transformer l'œuvre de l'objectif en tâche spécifique:

1. 模型究竟预测什么,针对哪类实体(用户、支付订单、门店、商品?
2. Quelles décisions seront utilisées pour réaliser ce résultat prévisible, par qui ou par quel système pour exécuter cette décision ?
3. Quand faut-il obtenir des résultats prévisionnels, et quelles données sont disponibles à ce moment-là ?
4. Comment pouvez-vous vérifier que cette décision est vraiment bonne ?

| 业务目标 | 预测内容 | 使用预测的决策 | 机器学习任务 |
|---|---|---|---|
| 降低用户流失 | 用户在未来 30 天内取消订阅的概率 | 每晚向风险最高的前 5% 用户发送挽留优惠 | 二分类（Binary classification） |
| 减少欺诈损失 | 一笔支付属于欺诈交易的概率 | 在 100 ms 内决定放行、人工审核或拦截 | 二分类（Binary classification） |
| 保持货架有货 | 未来一周每家门店每天的销量 | 确定每家门店的补货数量 | 预测（Forecasting） |
| 展示相关商品 | 一对 (user, item) 的相关性分数 | 信息流中商品的排列顺序 | 排序（Ranking） |

La deuxième phase nécessite un examen minutieux. La prédiction de la sortie du temps, des entités prévisionnelles et des opérations ultérieures sont restées inconnues; la prédiction de la réintégration de l'utilisateur dans les 30 jours à venir, afin que la sélection des bons d'émission de ces trois objets soit définie dans les 30 jours à venir.

### 何時不該使用机器学习

Le premier article de Google  Machine Learning Rules (Rules of Machine Learning) précise: ne craignez pas de mettre en ligne des produits sans machine learning.

- Une règle courte permet d'atteindre l'objectif et de rester valable à long terme.
- Vous n'avez pas de marque, ni aucun moyen de collecter des marqueurs réellement réalisables.
- Personne ne s'est fait attendre, donc une meilleure prédiction ne changera rien.
- Les données disponibles au moment de la prédiction ne contiennent pas de signaux valides.
- Le coût de la simple erreur est inacceptable et il est impossible de prévoir une sortie artificielle de la réaction nucléaire.
- Le coût de la construction et de la maintenance du système est supérieur aux avantages que peuvent apporter de meilleures décisions.

Lorsque les règles deviennent longues et fragiles, l'introduction de l'AM ne commence pas à planifier. La troisième section de la même directive suggère de remplacer l'AM par des règles de démarrage complexes, car les modèles apprentis sont plus faciles à mettre à jour et à entretenir.

### Système de trois niveaux

Vous devez ajouter un ensemble de limites de trois niveaux pour mesurer un système d'apprentissage automatique:

| 层次 | 何时可以测量 | 流失预测示例 |
|---|---|---|
| 离线指标（Offline metric） | 上线前，在留出的历史数据上 | 优惠触发阈值处的 F1、排名前 5% 的精确率 |
| 在线指标（Online metric） | 上线期间，在真实流量上 | 优惠接受率、获得评分的用户占比、分数分布 |
| 业务指标（Business metric） | 上线数周后，通过对照实验 | 实验组与对照组各自的 30 天流失率 |
| 护栏指标（Guardrail metric） | 全程持续监控 | 每挽留一名用户的优惠成本、退订通知率、p99 延迟 |

```mermaid
flowchart LR
    A[离线指标<br/>留出历史数据] --> B[在线指标<br/>线上实时流量]
    B --> C[业务指标<br/>对照实验结果]
    G[护栏指标<br/>绝不能变差] -.-> B
    G -.-> C
```

Ces niveaux d'indicateurs sont souvent contradictoires: l'évaluation des indices en ligne est basée sur des données historiques, alors que les données passées ne contiennent pas de nouveaux modèles; l'évaluation des indices en ligne dépend de la réaction réelle des utilisateurs aux décisions du système; les indices d'affaires changent lentement, mais aussi le bruit provoqué par d'autres actions de l'entreprise.

Pour choisir un indicateur d'offre correspondant à la décision réelle, il faut mesurer le taux d'exactitude des 5% précédents si les tâches ne sont pas liées à un maximum de 5% des utilisateurs; la CFA pour toutes les valeurs en moyenne, comprend les valeurs que vous n'utiliserez pas.

### 基线(bases)

Si le meilleur modèle alternatif n'est que 0,30, F1 atteint 0,56 est très bon; mais si une règle simple peut atteindre 0,60, alors 0,56 est trop différent.

- **平凡基线（Trivial baseline）。**永遠预测多数类, 或永遠预测训练集平均值────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
- **启发式基线（Heuristic baseline）。**Les règles d'entreprise de l'expérience dans le domaine ou les caractéristiques uniques qui sont adaptées au programme d'entraînement
- **现行系统（Current system）。**Tout processus de prise de décision en cours, même si c'est simplement un formulaire électronique à la main du personnel de l'exploitation.

提升量 (升) est défini comme le modèle de points de moins de points de la ligne de base la plus forte. Veuillez consulter les résultats de l'expérience et prévoir un niveau de mise à niveau minimum, et le niveau de mise à niveau doit être suffisant pour couvrir les coûts supplémentaires de cette installation.

### Les exigences en matière de données et de labels

开始训练前先回答下面这些问题:

- **标签来源。**Quels sont les fichiers ou événements qui définissent l'étiquette, et qui est responsable de la maintenance ?
- **标签延迟。**Les résultats réels ne seront obtenus que longtemps après la publication de la prédiction.
- **标签质量。**标签由谁标签, le taux d'erreur est probablement plus élevé ?
- **预测时刻的可用性。**Si une caractéristique est inscrite dans le système d'écriture après l'événement, on va mettre les étiquettes en fuite dans le centre d'entraînement.
- **各类别样本量。**Si seulement deux cents exemples étaient vrais, vous ne pourriez utiliser que des modèles simples.
- **按时间划分。**Pour les résultats de l'étude, nous avons pris la même décision.

### 延迟、 capacité de production et budget des coûts

Il y a trois chiffres qui définissent toutes les architectures de services en ligne:

- **延迟预算（Latency budget）。**Le délai de paiement peut être de 50 ms, tandis que le rapport de nuit peut être effectué pendant plusieurs heures.
- **峰值吞吐量（Peak throughput）。**Le flux le plus fréquent de cette minute est le plus fréquent pour estimer la capacité du système, plutôt que la moyenne de la journée.
- **成本预算（Cost budget）。**Utiliser des prévisions de USD/TAN ou USD/MIL pour exprimer, afin de pouvoir se diriger vers des conceptions différentes.

La loi de Little) lie les deux premiers indicateurs: le nombre de demandes traitées est égal à la capacité de débit multipliée par le retard.

###  Régulation de la quantité et de la ligne

Les résultats de prévision sont fournis par deux modes de base:

- **批量推理（Batch inference）。**L'application de la tâche fixe est effectuée à l'ensemble des entités, et les résultats sont écrits dans un tableau de données ou un stockage de valeur clé; l'application est directement lue à l'arrivée de la demande.
- **在线推理（Online inference）。**应用在请求到达时将特征发送给模型服务,并等待其现场回报分数──

| 特性 | 批量推理 | 在线推理 |
|---|---|---|
| 数据新鲜度 | 取决于上次运行时间加上任务耗时 | 直接使用当前请求时的最新数据 |
| 请求延迟 | 一次键值查询，仅几毫秒 | 读取特征耗时加上模型计算耗时 |
| 成本驱动因素 | 实体总数乘以每日运行次数 | 按峰值 QPS 预留的服务副本数 |
| 新实体 | 直到下次任务运行前都没有分数 | 第一次请求就能现场评分 |
| 发生故障时 | 旧分数依然可读 | 请求直接失败或超时 |

Le coût de la livraison de données est augmenté avec le nombre de pièces et le nombre de transactions par jour, ce qui permet de plus en plus de temps de péremption de données.

En pratique, l'utilisation de la méthode mixte est courante: les tâches de masse de nuit sont effectuées pour les utilisateurs anciens connus, les nouveaux utilisateurs sont responsables de leur utilisation en ligne et les demandes de caractéristiques réelles sont nécessaires.

### 部署与发布模式

Le nouveau modèle sera mis en ligne pour atteindre les utilisateurs réels:

1. **影子发布（Shadow）。**Le nouveau modèle reçoit une image d'un flux en temps réel sur la ligne, le système ne fait que enregistrer les résultats de sa prédiction sans l'adopter en pratique.
2. **金丝雀发布（Canary）。**Le nouveau modèle commence à prendre des décisions réelles sur une petite partie du flux, généralement de 1% à 5%, puis augmente progressivement le ratio, une fois que le indicateur est déclenché.
3. **A/B 测试（A/B test）。**Pour diviser les utilisateurs en deux groupes à chaque fois, il faut utiliser différents modèles, en utilisant des statistiques pour mesurer les changements d'indicateurs d'affaires, ce qui nécessite un flux suffisamment grand et une période d'observation suffisamment longue pour voir la différence.

Chaque étape doit avoir la capacité de terminer le rollout en quelques minutes: maintenir l'ancienne version du modèle en état de déploiement, en configurant le flux de changement.[影子与金丝雀发布课](../../../17-infrastructure-and-production/20-shadow-canary-progressive/docs/en.md)et [LLM 功能 A/B 测试课](../../../17-infrastructure-and-production/21-ab-testing-llm-features/docs/en.md)Le centre a également expliqué ces trois modes.

### Réponse de l'auteur:

Lorsque la décision du modèle change les données de formation utilisées dans la version suivante du modèle, il se forme un contrclose­ring.

- **干预动作掩盖了真实标签。**Le modèle de rééducation a émis des avantages de conservation, les avantages de conservation d'une partie de l'utilisateur; le mois suivant, les utilisateurs de risque élevé semblent être des utilisateurs fidèles, le modèle de rééducation se trompe de penser que ces caractéristiques ne représentent pas la perte.
- **被拦截的动作没有后续结果。**Le modèle de fraude intercepté un paiement, ce paiement ne sera donc jamais étiqueté par refus; le modèle de réentraînement est de moins en moins fréquent dans la zone interceptée.
- **曝光限制了反馈来源。**Le modèle de rangement ne montre que les produits les plus en avant, c'est pourquoi seuls ces produits peuvent être collectés jusqu'à click-back.

Les solutions de réponse sont axées sur la même idée centrale: conserver une partie des données non affectées par le modèle, par exemple, laisser une petite partie de l'intervention de l'intervention de l'intervention de l'intervention, ou prendre une décision de l'intervention de l'intervention de l'intervention de l'intervention, et enregistrer le nombre de modèles et la décision réelle de chaque échantillon, afin que la formation ultérieure puisse distinguer entre les données interceptées et les données propres.

### 失败模式与安全底

Chaque composant du système sera défectueux plus tard. Veuillez déterminer au stade de conception l'action de traitement par défaut de chaque défaut, plutôt que de décider de nouveau si un accident sur la ligne est survenu:

| 故障情形 | 缺乏预案的后果 | 安全兜底（Safe default） |
|---|---|---|
| 模型服务超时 | 请求直接失败 | 降级使用启发式基线 |
| 夜间批量任务失败 | 分数缺失或严重过期 | 在规定时间窗内继续沿用上一次有效分数，超时后切回规则 |
| 特征缺失或超出范围 | 模型对错误输入打出异常分数 | 填充文档规定的默认值并记录日志 |
| 没有任何历史的新实体 | 找不到对应分数 | 使用业务规则或总体均值 |
| 预测分数分布突然漂移 | 大规模做出错误决策 | 暂停自动执行并向人工告警 |

La plupart des problèmes de sécurité sont également des problèmes de sécurité, alors, s'il vous plaît, construisez-le d'abord.

### 系统设计文档

Le système de conception de documents à l'entraînement commence à mettre tous les décisions ci-dessus dans le même endroit. Le contrôleur de ce cours va cibler la version JSON du document. Les six éléments suivants, une fois manquants, bloquent l'évaluation, car chacun d'eux décide directement si le système est sûr, si il est utile:

| 章节 | 要回答的问题 | 是否为阻断项 |
|---|---|---|
| 问题定义（Problem） | 预测什么、哪项决策使用它、为什么仅靠规则不够？ | 使用预测的决策 |
| 指标（Metrics） | 适用哪些离线、在线、业务与护栏指标？ | 业务指标 |
| 基线（Baselines） | 对比哪些平凡基线、启发式基线和现行系统？ | 启发式或现行系统基线 |
| 数据（Data） | 标签来自哪里、延迟多久、每个特征在预测时是否都已存在？ | 确认无数据泄露 |
| 预算与服务模式（Budgets and serving） | 延迟、峰值 QPS、成本和过期限制分别是多少，哪种服务模式匹配？ | 否 |
| 发布策略（Rollout） | 采用哪些影子、金丝雀和 A/B 阶段，如何回滚？ | 影子或金丝雀阶段，外加回滚方案 |
| 反馈闭环（Feedback loops） | 模型会如何改变自己的未来数据，靠什么保留干净数据？ | 否 |
| 失败模式（Failure modes） | 每种故障的默认兜底动作是什么？ | 为每项故障指定兜底动作 |
| 监控（Monitoring） | 上线之后要持续盯住哪些指标？ | 否 |

```figure
mlprod-serving-cost
```

## 动手实现(Cachez-le)

`code/main.py`Le code central utilise uniquement Python 标准库, comprenant trois outils: service cost模型、基线对比器, ainsi que le design document checker。

### Étape 1: Définition du modèle de travail et de prix

工作负载保存流量规模和各类预算,成本模型保存单价参数―― ici, le prix unique est utilisé pour pratiquer la calcul de la valeur totale, non pas réel.

```python
@dataclass(frozen=True)
class Workload:
    name: str
    entities: int
    requests_per_day: int
    peak_qps: float
    max_staleness_hours: float
    latency_budget_ms: float


@dataclass(frozen=True)
class CostModel:
    batch_dollars_per_million: float = 0.40
    batch_job_hours: float = 1.0
    lookup_dollars_per_million: float = 0.25
    lookup_latency_ms: float = 4.0
    replica_dollars_per_hour: float = 0.50
    replica_qps: float = 200.0
    min_replicas: int = 2
    online_latency_ms: float = 35.0
```

### Deuxième étape: volume de la vérification et coût du service en ligne

Les tâches de masse doivent être effectuées dans le délai le plus long possible, l'intervalle entre les deux tâches est le temps de réduction de la tâche elle-même.

```python
def batch_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    refresh_hours = workload.max_staleness_hours - costs.batch_job_hours
    if refresh_hours <= 0:
        return ServingPlan(
            "batch", False, math.inf, costs.lookup_latency_ms, math.inf, 0.0,
            "staleness limit is shorter than one batch job",
        )
    runs_per_day = 24.0 / refresh_hours
    predictions = workload.entities * runs_per_day
    dollars = (
        predictions / 1e6 * costs.batch_dollars_per_million
        + workload.requests_per_day / 1e6 * costs.lookup_dollars_per_million
    )
    ...
```

Les services en ligne doivent préparer un nombre suffisant de copies selon la valeur de QPS, tout en conservant au moins deux copies pour assurer une utilisation élevée:

```python
def online_plan(workload: Workload, costs: CostModel) -> ServingPlan:
    replicas = max(costs.min_replicas, math.ceil(workload.peak_qps / costs.replica_qps))
    dollars = replicas * costs.replica_dollars_per_hour * 24.0
    feasible = costs.online_latency_ms <= workload.latency_budget_ms
    ...
```

`choose_serving`Réserve le programme de retard et de délai de fonctionnement et retourne à celui qui a le coût le plus bas; retourne à l'heure où aucun programme est disponible.`None`Je vous rappelle que vous devez régler les limites budgétaires.

### 3ème étape: par rapport au modèle et à la ligne de base

Pour comparer les appareils à un même indicateur, l'évaluation du modèle et de toutes les lignes de base, et la mise en valeur de la valeur de l'élévation est calculée en se concentrant sur les lignes de base les plus fortes et non sur les lignes de base les plus faibles.

```python
def compare_to_baselines(
    y_true: list,
    model_pred: list,
    baselines: dict[str, list],
    metric,
    metric_name: str,
    higher_is_better: bool = True,
    min_lift: float = 0.02,
) -> BaselineReport:
    if not baselines:
        raise ValueError("a model needs at least one baseline")
    scores = {name: metric(y_true, pred) for name, pred in baselines.items()}
    pick = max if higher_is_better else min
    best_name = pick(scores, key=scores.get)
    model_score = metric(y_true, model_pred)
    lift = model_score - scores[best_name] if higher_is_better else scores[best_name] - model_score
    return BaselineReport(metric_name, {"model": model_score, **scores}, best_name, lift, min_lift)
```

La ligne de base est une règle de caractères uniques.`fit_rule`Dans les données d'entraînement, essayez de prendre chaque valeur de cette caractéristique comme valeur, en conservant la plus haute F1.

### 第4 步: Pour le design

Chaque article de la liste de contrôle contient un nom clé, un poids, un indice de blocage, des indications et une fonction de contrôle.

```python
CheckItem("decision", 2, True, "name the action that uses each prediction", lambda d: _text(d, "problem.decision")),
CheckItem("baselines", 2, True, "add a heuristic or current-system baseline", check_baselines),
CheckItem("no_leakage", 2, True, "confirm every feature exists at prediction time",
          lambda d: get_path(d, "data.features_available_at_prediction_time") is True),
CheckItem("serving_fit", 1, False, "pick a serving mode that meets the staleness, latency, and cost budgets",
          check_serving_fit),
```

`check_serving_fit`复制前面的成本模型: il se base sur le document pour lire les paramètres de charge de travail, et il évalue le coût et le volume du modèle de service sélectionné. Si le modèle sélectionné dépasse le budget de coûts de données, le délai ou le budget de coûts quotidiens, le contrôle échouera.

`review_design_doc`Pour les points passés, le poids est ajouté et déduit du poids total.

### Section 5 - Le processus de mise en œuvre

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
nightly churn scores
  ok batch        $0.91/day      4 ms  1.0 runs per day over 2,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 40 peak QPS
  choose: batch

feed ranking, 2-hour freshness
  ok batch       $48.50/day      4 ms  24.0 runs per day over 5,000,000 entities
  ok online      $24.00/day     35 ms  2 replicas sized for 120 peak QPS
  choose: online

=== Model versus baselines (churn, metric F1) ===
  model                    0.564
  days_idle > 12.8688      0.500
  random at base rate      0.232
  majority class           0.000
  model beats the strongest baseline (days_idle > 12.8688) by +0.064
```

La F1 de la plupart des lignes de base est divisée en 0, car elle ne prévoit pas de fuite; les vrais concurrents sont les règles adaptées. Le modèle gagne 0.064, ce qui prouve qu'il vaut la peine de se connecter. Si l'on change les caractéristiques avec des signaux plus faibles, la règle est totalement possible contre le supermodèle, jusqu'à ce moment-là, les règles directement en ligne ne sont que plus raisonnables pour concevoir un système.

设计文档评审部分会分别印出一个包含六个阻断项的薄弱文档,以及一个成绩为1.00的完整文档――传入文件路径即可审查您自己的设计文档:

```bash
python3 code/main.py my_design_doc.json
npx tsx code/main.ts my_design_doc.json
```

## 实际应用(Utilisez-le)

Chaque élément de cette boîte à outils correspond à l'instrument réel utilisé par l'équipe d'ingénierie dans la production.

**基线（Baselines）。**Le scikit-learn a fourni une base de données ordinaire, permettant ainsi de s'intégrer directement dans le modèle officiel et dans la même ligne de référence:

```python
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import f1_score

majority = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
base_rate = DummyClassifier(strategy="stratified", random_state=0).fit(X_train, y_train)
mean_value = DummyRegressor(strategy="mean").fit(X_train, y_reg_train)

print(f1_score(y_test, majority.predict(X_test)))
```

`most_frequent`Pour la`majority_baseline`, et `stratified`Pour la`base_rate_baseline`◊ petit apprentissage n'offre pas de base de départ, car les règles de départ viennent de votre domaine d'activité spécifique.

**批量服务（Batch serving）。**Par Apache Airflow ou Dagster, ce type de workflow réviseur régulièrement lance des tâches d'évaluation, en mettant le nombre dans le nombre de rangements ou la base de données de valeur de Redis、DynamoDB et autres.

**在线服务（Online serving）。**KServe、BentoML、NVIDIA Triton 和 TorchServe etc. cadre de service modèle envelopper le modèle en HTTP ou gRPC interface; pour le modèle de la quantité légère, dans le service Web ordinaire 服务中载模型也能胜任。

**灰度发布（Rollouts）。**Les outils de mise en œuvre de l'Argo dans le cadre de Kubernetes sont disponibles pour la publication de flux de données; le GrowthBook, Statsig, etc.

**设计评审（Design review）。**Breck et d'autres ont proposé le ML Test Score, un ensemble comprenant 28 critères de test et de surveillance de systèmes de production. Notre testeur est plus léger, il suit les problèmes de conception du système qui se sont produits avant ces tests.

## - Je suis un homme.

本课交付物为 `outputs/skill-ml-design-review.md` Le comité de compétences examine un document de conception d'apprentissage automatique, en soulignant les lacunes en matière de blocage et en s'appuyant sur le volume et le coût du cours en ligne.

## 练习(Les exercices)

1. Pour`choose_serving`添加混合(Hybrid) Scheme: déjà connu utilisateur, nouveau utilisateur, calcul en ligne, et comparer son coût quotidien
2. 调整流失数据的生成参数, jusqu'à ce que le modèle ne bat plus les règles, le rapport modifie le minimum de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur.
3. Dans le cadre de la vérification`budgets.max_dollars_per_1k_predictions`检查项,并编写一个在缺失项时失败的测试──
4. Pour payer les fraudes, écrivez un JSON, lancez un contrôleur et réparez tous les obstacles.
5. 模拟流失挽留中的反闭环: déplacement de la réception à la retenue des utilisateurs de l'étiquette après réentraînement, mesure des changements de la F1

## 核心术语(Conditions clés)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 机器学习任务（ML task） | “做个流失模型” | 明确预测目标、实体、时间窗口以及消费该预测的业务决策 |
| 离线指标（Offline metric） | “模型跑分” | 上线前在留出的历史数据上计算得到的指标 |
| 在线指标（Online metric） | “线上实时数据” | 模型在真实流量上运行时实时观测到的指标 |
| 业务指标（Business metric） | “最终业务目标” | 决策真正要改善的公司级结果，通过对照实验测量 |
| 护栏指标（Guardrail metric） | “不能伤及无辜” | 新模型上线时绝不允许恶化的约束指标 |
| 基线（Baseline） | “傻瓜模型/对照模型” | 模型必须超越约定幅度的平凡预测器、启发式规则或现行系统 |
| 批量推理（Batch inference） | “离线提前算好” | 定时任务对所有实体评分并将结果存入存储供查询 |
| 在线推理（Online inference） | “实时模型” | 每次请求到达时由模型现场完成评分 |
| 影子部署（Shadow deployment） | “暗发布” | 新模型对实时流量打分，但系统并不采纳其输出 |
| 金丝雀发布（Canary release） | “小流量灰度” | 新模型接管一小部分且逐步扩大的流量决策，并随时准备回滚 |
| 反馈闭环（Feedback loop） | “模型自己训练自己” | 模型的历史决策改变了未来用于训练下一版模型的数据分布 |

## 延伸阅读(Profondir la lecture)

- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): contre le cycle clos, les caractéristiques de l'encombrement et le coût du système autour du modèle
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): face à un premier modèle, des principes de pratique de l'ingénierie de conception et de formation
- [Breck 等，The ML Test Score (IEEE Big Data 2017)](https://research.google/pubs/the-ml-test-score-a-rubric-for-ml-production-readiness-and-technical-debt-reduction/): 28 critères de mesure de la production et de la préparation des machines à apprendre
- [Kohavi、Tang 与 Xu，Trustworthy Online Controlled Experiments (Cambridge University Press, 2020)](https://experimentguide.com/)Comment concevoir et fonctionner pour obtenir des conclusions fiables
- [Sato、Wider 与 Windheuser，Continuous Delivery for Machine Learning (2019)](https://martinfowler.com/articles/cd4ml.html): données, modèles et la pratique de livraison de versions du déploiement
- [Google Cloud，MLOps: Continuous delivery and automation pipelines in machine learning](https://cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)Les trois étapes de maturité de l'automatisation des formations et des services
