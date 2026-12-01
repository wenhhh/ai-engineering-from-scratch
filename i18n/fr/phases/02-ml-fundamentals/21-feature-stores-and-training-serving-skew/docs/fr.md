# 特征存储与训练-服务偏差(Réserves de fonctionnalités et services de formation)

> Une caractéristique doit être définie uniquement par un ensemble, mais il y a deux modes de lecture: entraînement à la lecture de chaque étiquette à chaque moment de l'historique, service à la lecture de sa dernière valeur.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## Objectifs d'apprentissage)

- Il est également possible de détecter les données de l'entreprise en ligne.
- 实现时间点正确连接(Point-in-time Correct Join),并展示朴素连接
- 列举造成训练-服务偏差 (→ 列举造成训练-服务偏差) 列举造成训练-服务偏差 (→ 列举造成训练-服务偏差) 列举造成训练-服务偏差 (→ 列举造成训练-服务偏差) 列举造成训练-服务偏差 (→ 列举造成训练-服务偏差) 列举造成训练-服务偏差 (→ 列举造成训练-服务偏差) 列举造成训练-服务偏差 (→ 列举导致训练偏差) 列举导致训练-服务偏差 (→ 列举偏差) 列举导致训练-服务偏差) 列举导致训练-服务偏差 (→ 列举) 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列举: 列: 列举: 列: 列举: 列: 列举: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列: 列:
- 构建特征注册表(Feature Registry), faire définir les mêmes caractéristiques en même temps que la fourniture de formation et de services
- Dans le pré-récit de l'échéance à venir, remplir une nouvelle caractéristique en fonction de l'échéance historique
-  par rapport à la même entité sur le même point de temps caractéristiques et des trajets de formation émerger des caractéristiques, l'examen de formation- service de différence

## 问题(Le problème)

Un groupe développe un modèle de prévision de l'achat. Pour chaque article de l'étiquette, un utilisateur a-t-il fait une acquisition au cours des 30 jours qui ont suivi l'étiquette ?`user_id`Connecter le tableau de bord et le tableau de bord des caractéristiques utilisateur, et utiliser `days_since_last_purchase`訓練出一条規則, déconnexion accuracité Rate de hauteur de 0,948。

Mais dans le flux réel en ligne, il ne se présente pas comme une version ancienne, plus simple. À l'origine, le tableau de caractères utilisateur contient la dernière valeur de la carte de crédit de chaque utilisateur, provenant du jour de l'étiquetage quelques semaines plus tard. Un utilisateur qui a effectué sa dernière commande au 115ème jour, a été indiqué dans le tableau de crédit au 175ème jour, n'ayant pas été actif depuis 60 jours, a donc été levé directement à la réponse du modèle.

Ces deux défauts proviennent d'une même source: entraînement et service utilisent deux ensembles différents de méthodes de calcul de la même caractéristique. Ce cours va être basé sur les deux éléments principaux du stockage de caractéristiques: rédaction de registre de caractéristiques, réapprovisionnement historique, connexion à des points de temps, stockage en ligne de TTL et détecteur de déviation, et utilise le code de démonstration pour les deux défauts énoncés ci-dessus.

## 概念(Le concept)

### Les deux lecteurs ont le même caractère.

Les caractéristiques de formation et de service en ligne sont très différentes des caractéristiques de recherche de données:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

La fonctionnalité de stockage est de définir les mêmes caractéristiques et de les maintenir en même temps.

```mermaid
flowchart LR
    R[原始事件] --> D[注册表中的<br/>特征定义]
    D --> O[离线存储<br/>带时间戳的历史数据]
    O --> J[与标签做<br/>时间点连接]
    J --> T[训练集]
    O --> M[物化同步]
    M --> N[在线存储<br/>每个实体的最新值]
    N --> S[线上服务请求]
    S --> L[记录的服务特征日志]
    L --> K[偏差检测]
    J --> K
```

### 实体、时间  et TTL

Chaque ligne de caractères peut être dessinée à partir de quatre concepts:

- **实体（Entity）。**Caractéristiques de la description des éléments clés, par exemple`user_id`Ou `card_id`Il y a une autre.
- **事件时间戳（Event timestamp）。**Le temps de création de l'entreprise est le 14e jour, par exemple, jusqu'à la 14e journée.
- **创建时间戳（Created timestamp）。**Le système met cette ligne dans le temps de stockage. Les tâches de remplissage en cours d'exécution d'aujourd'hui seront écrites très tôt.
- **生存时间（TTL）。**La valeur maximale valide de la valeur de la caractéristique dépasse la valeur de la TTL est considérée comme manquante, ce qui modifie la valeur par défaut.

Une même collection de caractéristiques de TTL et de données est généralement appelée caractéristique.

### 时间点正确连接(Poient-in-time Correcte des joints)

Un modèle d'entraînement doit associer les caractéristiques de chaque étiquette à la valeur des caractéristiques qui existaient déjà à l'époque.

1. 找到同一实体的所有特征行──
2.                                                                                                                                                                                                                                                               
3. Du milieu à la dernière ligne.
4. Si le temps de la réduction de l'étiquette dépasse le TTL, il sera abandonné.

Le profil suivant est le cas d'un utilisateur qui a enregistré un épisode le 16 janvier:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

Le suivi des étiquettes est le fait que les utilisateurs n'ont pas consommé de 17 jours à 46 jours. La période de silence qui suit le 28 jours est celle du nombre de fois où les utilisateurs ont arrêté de faire leurs achats.

Nous sommes aussi dans la même classe de séquences de temps pour la même raison que les données de division de temps.

### 訓練-服務偏差的因因

Google  Machine Learning Rules  Will Train-Service Paradox  Training-Serving Skew) est défini comme la différence entre la performance de la période de formation et la performance de la période de service en ligne, et énumère trois catégories générales: deux types de traitement de données en ligne différentes  Distribution des données entre la formation et le service, ainsi que les changements de distribution de données  Closed Circles  Dans les caractéristiques de la ligne de service en ligne, il y a quatre types de problèmes spécifiques qui se reproduisent:

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

L'article 32 de la même directive exige que le même code soit réutilisé autant que possible entre la ligne de formation et la ligne de service.

### Liste des caractéristiques

Registre) est un ensemble de caractères définies. Chaque élément de registre contient un nom, un objet, une source de données, une logique de changement, une fenêtre de temps, une valeur de démarrage, une TTL, un responsable, une version et un document de description.

Il n'y a pas de problème.

- Les deux voies de formation et de service sont directement définies par le registre, aucun service ne doit être privé d'une copie de la modification logique.
-  Modifier la définition doit être rebâti une version numérique, l'ancienne version continue de se conserver, de sorte que l'ancienne version qui est encore en fonction puisse continuer à utiliser les mêmes caractéristiques de qualité que celle de son entraînement.

### 历史回填(Répétitions)

Les nouvelles caractéristiques de la ligne de départ n'ont pas de registre historique, mais la formation du modèle nécessite qu'elle soit définie dans chaque heure de chaque étiquette historique.

Le coût de calcul du remplissage augmente avec le nombre d'objets multiplié par le nombre de dates, et il contient également une fuite cachée: le remplissage de la course d'aujourd'hui écrit l'ancienne période de l'événement, mais les données de source qu'il contient peuvent contenir des enregistrements modifiés ou modifiés par la suite.

### 检测偏差

L'article 29 du même guide recommande: enregistrer la valeur des caractéristiques utilisées réellement pendant le service, et les réutiliser ou les vérifier lors de la formation. Même si une petite partie de la demande de preuve est enregistrée, il suffit de vérifier la cohérence:

Pour déterminer les composants spécifiques, il suffit de comparer les trois composants suivants:

1. En ligne stockage en ligne et en ligne de stockage en ligne.
2. 实时现算与 训练连接──这把时效差异 ( 实时现算与 训练连接).
3. Deuxième série de code pathway versus 实时现算── This is a 代码差异((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

```figure
mlprod-pit-join
```

## 动手实现(Cachez-le)

`code/main.py`Le code central n'utilise que Python 標準庫── temps avec un nombre total de jours, le nombre de jours de travail hebdomadaire de la série se produit au 7/14... jusqu'au 175°.

### 1ère étape: Caractéristiques définis et registre

`FeatureDefinition`Transformer la logique en données structurées: mode de regroupement, fenêtre de temps et valeur par défaut.`compute`Le moyen ne va pas être lu plus tard.`as_of`De l'événement.

```python
@dataclass(frozen=True)
class FeatureDefinition:
    name: str
    entity: str
    aggregate: str
    window_days: int | None
    default: float
    version: int = 1
    owner: str = "growth-team"
    description: str = ""

    def compute(self, events: list[Event], as_of: int) -> float:
        visible = [e for e in events if e.day <= as_of]
        if self.window_days is not None:
            visible = [e for e in visible if e.day > as_of - self.window_days]
        if self.aggregate == "count":
            return float(len(visible))
        if self.aggregate == "sum":
            return round(sum(e.amount for e in visible), 2)
        if self.aggregate == "days_since_last":
            return float(as_of - max(e.day for e in visible)) if visible else self.default
        raise ValueError(f"unknown aggregate {self.aggregate!r}")
```

`FeatureRegistry.register`允许重复注册完全相同的定义, mais si le même nom et la même version définissent différemment, il sera directement report error refusé.`fill_defaults`¢ s'assurer que les deux voies utilisent la même valeur par défaut en cas de défaut de caractéristique¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

模型                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `spend_30d@1`La version de la référence est la version de la référence.`compute`et `fill_defaults`C'est une version de la Bible.`@`Les noms sont les derniers à être lus.`@`                                                                                                                                                                                                                                                              `ValueError`, empêcher l'écriture de l'erreur.

### Section 2 - Remplissage des réserves

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

Le programme de démonstration est utilisé par 299 utilisateurs pour 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### 第3 步: temps de connexion

Il faut d'abord mettre en ordre les caractéristiques de chaque élément selon les dates, puis utiliser les étiquettes.`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

```python
def point_in_time_join(labels: list[LabelRow], rows: list[FeatureRow], ttl_days: int | None = None) -> list[JoinedRow]:
    by_entity: dict[str, list[FeatureRow]] = defaultdict(list)
    for row in rows:
        by_entity[row.entity].append(row)
    days_index = {}
    for entity, entity_rows in by_entity.items():
        entity_rows.sort(key=lambda r: r.day)
        days_index[entity] = [r.day for r in entity_rows]
    joined = []
    for label in labels:
        days = days_index.get(label.entity, [])
        pos = bisect.bisect_right(days, label.day) - 1
        match = by_entity[label.entity][pos] if pos >= 0 else None
        if match is not None and ttl_days is not None and label.day - match.day > ttl_days:
            match = None
        joined.append(JoinedRow(
            label.entity, label.day, label.label,
            match.day if match else None, match.values if match else None,
        ))
    return joined
```

### Étape 4: Mesurer les fuites de données causées par des connexions simples

`naive_latest_join`Le programme de démonstration se déroule sur les 100、120 et 140 jours pour construire des étiquettes et adapter les deux règles de caractères individuellement à deux ensembles d'entraînement, puis pour tester les deux règles sur les nouveaux étiquettes de 145 jours avec des points de temps:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

La situation est plus difficile à trouver dans les données de l'année précédente.

### 5e étape: synchronisation entre le stockage en ligne et la matérialisation

Le stockage en ligne ne conserve qu'une seule ligne de données, et refuse de revenir au-delà de la période de TTL.`materialize`Il n'y a que des jours de travail qui ne sont pas en retard.

```python
class OnlineStore:
    def __init__(self, ttl_days: int):
        self.ttl_days = ttl_days
        self._latest: dict[str, FeatureRow] = {}

    def write(self, row: FeatureRow) -> None:
        current = self._latest.get(row.entity)
        if current is None or row.day >= current.day:
            self._latest[row.entity] = row

    def read(self, entity: str, now: int) -> dict[str, float] | None:
        row = self._latest.get(entity)
        if row is None or row.day > now or now - row.day > self.ttl_days:
            return None
        return dict(row.values)
```

Lorsque le TTL est de 10 天时, le 145.天读取会返回第140天的特征行; si il n'y a pas eu de nouveau matérialisation, atteindre le 160 天再读就会改变默认值, car le 140 天的行已经过期20 天了。

### 第6 步: décalage

`detect_skew`Par rapport à deux`(entity, day)`Pour les images de caractères clés, le rapport de caractères indique un taux de désaccord avec la différence absolue moyenne et désigne une différence de valeur de plus de 1% lorsque les deux images sont différentes ou vides, il est directement rejeté.`ValueError` Parce que la demande de défaut couvre les différences, alors que le contrôle de la demande ne peut pas être vérifié.

```python
def detect_skew(
    training: dict[tuple[str, int], dict[str, float]],
    serving: dict[tuple[str, int], dict[str, float]],
    features: list[str],
    tolerance: float = 1e-6,
    max_mismatch_rate: float = 0.01,
) -> list[SkewReport]:
    if set(training) != set(serving):
        raise ValueError(f"{len(set(training) ^ set(serving))} keys are in only one view: log and compare the same requests")
    if not training:
        raise ValueError("no requests to compare")
    keys = sorted(training)
    reports = []
    for feature in features:
        diffs = [abs(training[k][feature] - serving[k][feature]) for k in keys]
        mismatches = sum(1 for d in diffs if d > tolerance)
        rate = mismatches / len(keys)
        mean_diff = sum(diffs) / len(keys)
        reports.append(SkewReport(feature, len(keys), rate, mean_diff, rate > max_mismatch_rate))
    return reports
```

Le programme de démonstration a enregistré les demandes effectuées entre 141 et 150 jours, dont 20 nouveaux utilisateurs sans aucun enregistrement historique, et a été utilisé par les trois groupes mentionnés dans le concept:

```bash
python3 code/main.py
npx tsx code/main.ts
```

```console
=== Skew checks on 383 logged requests, days 141 to 150 ===
  online store read  vs  training join (one definition, same snapshots)
    ok   days_since_last_purchase   mismatch   0.0%  mean |diff|    0.00
    ok   purchases_30d              mismatch   0.0%  mean |diff|    0.00
    ok   spend_30d                  mismatch   0.0%  mean |diff|    0.00
  fresh compute      vs  training join (staleness only)
    SKEW days_since_last_purchase   mismatch  83.0%  mean |diff|    2.77
    SKEW purchases_30d              mismatch  30.5%  mean |diff|    0.38
    SKEW spend_30d                  mismatch  37.1%  mean |diff|   16.77
  second code path   vs  fresh compute (code differences only)
    SKEW days_since_last_purchase   mismatch   5.5%  mean |diff|   20.07
    SKEW purchases_30d              mismatch  12.5%  mean |diff|    0.13
    SKEW spend_30d                  mismatch  12.5%  mean |diff|    5.09
```

按顺序解读 这三组输出:

- **同一定义、同一快照。**Les données de stockage et de formation en ligne sont les mêmes que les données de stockage, de sorte que le parcours est de zéro.
- **数据时效差异。**La valeur actuelle en temps réel est différente de celle de la plupart des demandes; les données actualisées ne sont pas nécessairement meilleures, car le modèle apprit le plus tard pendant la formation la valeur de la vitesse de six jours.
- **代码实现差异。**Le nombre de fenêtres de la deuxième série de code paths est de 12,5% car il est de plus de un jour.`days_since_last_purchase`Bien que l'erreur soit seulement de 5,5% sur les nouveaux utilisateurs, l'écart de la marge d'erreur est très large.

## 实际应用(Utilisez-le)

La fête est un trésor de caractères ouverts. Chaque composant de notre édition est composé de concepts qui se rapportent à la fête:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码 快速进门例,运行本课不需要安装它):

```python
from datetime import timedelta

from feast import Entity, FeatureView, Field, FileSource
from feast.types import Float32, Int64

user = Entity(name="user", join_keys=["user_id"])

user_activity_source = FileSource(
    name="user_activity_source",
    path="data/user_activity.parquet",
    timestamp_field="event_timestamp",
    created_timestamp_column="created",
)

user_activity = FeatureView(
    name="user_activity",
    entities=[user],
    ttl=timedelta(days=10),
    schema=[
        Field(name="purchases_30d", dtype=Int64),
        Field(name="spend_30d", dtype=Float32),
        Field(name="days_since_last_purchase", dtype=Int64),
    ],
    source=user_activity_source,
)
```

Ensuite, les trajets d'entraînement et de service ont été complètement identiques.

```python
from feast import FeatureStore

store = FeatureStore(repo_path=".")

training_df = store.get_historical_features(
    entity_df=labels_df,
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    filter_by_created_timestamp=True,
).to_df()

online = store.get_online_features(
    features=["user_activity:purchases_30d", "user_activity:days_since_last_purchase"],
    entity_rows=[{"user_id": 42}],
).to_dict()
```

`labels_df`Chaque jour conserve un étiquette et ses`user_id`- Je suis là.`event_timestamp`Et le TTL est calculé par rapport au temps de chaque ligne dans le cadre de données physiques, plutôt que par rapport au temps actuel de la mise en œuvre de la requête.`point_in_time_join`Le TTL est parfaitement conforme.`filter_by_created_timestamp=True`Pour éviter la fuite de données dans le train de formation; pas tous les terminaux de stockage hors ligne supportent cette option, ne supportent pas les terminaux de reporting directement et non silencieusement ignorés.

Les deux systèmes de stockage ont été déployés en ligne et hors ligne. La validation des données de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit de débit.

## - Je suis un homme.

本课交付物为 `outputs/skill-feature-skew-audit.md` la différence entre le temps de passage et le service de formation, la connexion de la différence de contrôle, la définition des caractéristiques, la valeur par défaut, la nouveauté des deux voies et le mécanisme de dépistage des différences nécessaires à la différence de contrôle.

## 练习(Les exercices)

1. 将快照间隔将7天改为1天,重新运行数据时效对比并解释结果变化──
2. Pour les résultats de l'étude, il est nécessaire de définir le TTL en 3 jours, en fonction de la durée de l'exercice et de la valeur par défaut.
3. Je vous en donne .`FeatureRow`添加创建日期字段, modifier la logique de connexion pour ignorer les caractéristiques de l'étiquette.
4. Il va`spend_7d`Inscrire pour`spend_30d`La version 2, exécutée et remplie, est imprimée simultanément dans le registre.
5. 修复 `legacy_serving_features`La question est de savoir si le troisième groupe de préjugés est passé, et si chaque modification est faite.

## 核心术语(Conditions clés)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 特征存储（Feature store） | “特征数据库” | 基于同一套特征定义计算特征并同时服务于训练与线上推理的系统 |
| 离线存储（Offline store） | “训练数据仓库” | 保存带事件时间戳的完整特征历史，供训练作业与回填读取 |
| 在线存储（Online store） | “特征缓存” | 保存每个实体的最新特征值，供线上服务以毫秒级延迟读取 |
| 实体（Entity） | “主键 ID” | 特征所描述的对象键，例如用户或银行卡 |
| 事件时间戳（Event timestamp） | “事情什么时候发生” | 该特征值在真实业务中生效的时间点 |
| 时间点连接（Point-in-time join） | “截至时刻关联” | 为每条标签匹配事件时间戳不晚于标签时刻的最新特征行的连接操作 |
| TTL | “过期时间” | 特征值在被读取方视作缺失之前的最大允许有效年龄 |
| 物化（Materialization） | “同步到线上” | 把离线存储中的最新特征值复制到在线存储中的作业 |
| 回填（Backfill） | “补算历史特征” | 在历史日期上运行特征定义以补齐过往特征记录 |
| 训练-服务偏差（Training-serving skew） | “离线挺好、上线就崩” | 训练时与线上服务时的特征分布或计算行为不一致 |

## 延伸阅读(Profondir la lecture)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins):TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/)Les caractéristiques:
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): formation-services préférences relatives aux règles (article 29 à 37)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)Le système de vérification des données et les services de Google
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv): mode de contrôle, de décalage et de décalage
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)Les données sur le modèle dépendent des coûts de production et de la production de l'eau.
