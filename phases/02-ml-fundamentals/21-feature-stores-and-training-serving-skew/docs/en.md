# 特征存储与训练-服务偏差（Feature Stores and Training-Serving Skew）

> 一个特征应当只有一套定义，但有两个读取方：训练读取它在每个标签时刻的历史值，服务读取它的最新值。当两个读取方口径不一致时，模型在线上看到的便是它从未训练过的输入。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标（Learning Objectives）

- 说明离线存储（Offline Store）、在线存储（Online Store）、实体（Entity）、事件时间戳（Event Timestamp）与生存时间（TTL）的作用
- 实现时间点正确连接（Point-in-time Correct Join），并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练-服务偏差（Training-Serving Skew）的四类原因：双套代码路径、过期特征、默认值不一致与时间穿越
- 构建特征注册表（Feature Registry），让同一份特征定义同时供给训练路径与服务路径
- 在不读取未来日期数据的前提下，按历史日期回填（Backfill）一个新特征
- 通过对比同一实体在相同时间点上的服务日志特征与训练路径产出特征，检测训练-服务偏差

## 问题（The Problem）

一个团队开发流失预测模型。每条标签记录某位用户在标签日之后的 30 天内是否没有任何购买行为。团队按 `user_id` 把标签表和用户特征表连接起来，并用 `days_since_last_purchase` 训练出一条规则，离线准确率高达 0.948。

可是一放到线上真实流量中，它的表现居然还不如一个更老、更简单的旧版本。原来，用户特征表里存的是每位用户最新的快照值，来自标签日几周之后——一个在第 115 天最后一次下单的用户，在第 175 天的快照里显示已经 60 天未活跃，于是特征直接把答案泄露给了模型。与此同时，另一个团队在另一个服务里重写了一遍线上服务特征：他们的 30 天窗口多算了一天，并且对新用户填的默认值是 -1 而不是 365。

这两个缺陷出自同一个根源：训练与服务用两套不同的方式计算了“同一个特征”。本课将从零搭建特征存储的核心部件：编写特征注册表、历史回填、时间点连接、带 TTL 的在线存储以及偏差检测器，并用演示代码以具体数值重现上述两种缺陷。

## 概念（The Concept）

### 同一个特征的两个读取方

训练与线上服务向特征索取数据的形态截然不同：

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

特征存储（Feature Store）依靠同一套特征定义同时维护这两类存储。物化（Materialization）作业负责把离线存储中的最新值同步复制到在线存储中。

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

### 实体、时间戳与 TTL

每一行特征记录都可以用四个概念来刻画：

- **实体（Entity）。** 特征所描述的主体键，例如 `user_id` 或 `card_id`。
- **事件时间戳（Event timestamp）。** 该特征值在业务上成立的时间点。例如“截至第 14 天的购买次数”，其事件时间戳就是第 14 天。
- **创建时间戳（Created timestamp）。** 系统把这一行写入存储的时间点。今天运行的回填任务会写出事件时间戳很早、但创建时间戳是今天的新行。
- **生存时间（TTL）。** 特征值的最大有效年龄。超过 TTL 的特征值会被视同缺失，从而改用默认值。

共享同一实体、数据源和 TTL 的一组特征通常被称为特征视图（Feature View）。

### 时间点正确连接（Point-in-time Correct Joins）

一条训练样本需要把标签与“标签时刻当时已经存在”的特征值配对起来。时间点连接对每条标签按以下步骤执行：

1. 找到同一实体的所有特征行。
2. 仅保留事件时间戳小于或等于标签时间戳的行。
3. 从中取最晚（最接近标签时刻）的那一行。
4. 如果标签时间戳减去该行事件时间戳超过了 TTL，则将其丢弃。

下面以一位用户为例，标签发生在第 16 天，特征表按周产生记录：

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

标签考察的是用户从第 17 天到第 46 天之间有没有消费。第 28 天的特征行已经统计进了标签日之后的静默期——它显示购买次数为 0，恰恰是因为用户已经停购了，而这正是标签要去预测的事件。朴素连接把答案直接抄进了输入里。

我们在时间序列一课中也是出于同样的原因按时间划分数据。时间点连接等于把那条规则推广到了每一行样本，而不只是单个全局切分点。

### 训练-服务偏差的成因

Google《机器学习规则》将训练-服务偏差（Training-Serving Skew）定义为训练期表现与线上服务期表现之间的差异，并列出三类总根源：两条流水线数据处理方式不同、训练与服务之间数据分布变化，以及反馈闭环。在特征工程流水线中，有四类具体问题会反复出现：

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

同份指南的第 32 条明确要求：尽可能在训练流水线与服务流水线之间复用同一份代码。特征存储正是通过“一份特征定义同时驱动两条路径”来落实这条规则的。

### 特征注册表

注册表（Registry）是特征定义的统一目录。每条登记项包含名称、实体、数据源、变换逻辑、时间窗口、默认值、TTL、负责人、版本号和说明文档。

两条规则保证它不出乱子：

- 训练与服务两条路径都直接从注册表读取定义，任何服务不得私自保留一份变换逻辑副本。
- 修改定义必须新建一个版本号，旧版本继续保留，让线上仍在运行的旧模型能继续使用它训练时的同口径特征。

### 历史回填（Backfills）

刚上线的新特征没有历史记录，但模型训练需要它在每一个历史标签时刻的值。回填任务会在每个历史日期依次运行特征定义，为每个实体和日期写出一行结果，且每次运行只读取事件时间戳不晚于该日期的事件。

回填的计算成本随实体数乘以日期数增长，而且它还藏着一种隐蔽泄露：今天跑的回填会写出旧的事件时间戳，但它读取的源数据里可能包含晚到才补录或事后修正过的记录。严格的时间点连接还会校验创建时间戳也必须小于或等于标签时间戳。

### 检测偏差

同份指南的第 29 条建议：在服务时把实际用到的特征值记录下来，并在训练时复用或核对它们。哪怕只抽样记录一小部分请求，也足以核对一致性：把每条记录下来的线上特征值，与训练路径针对同一实体和同一时间算出的特征值逐一对比，然后按特征统计不一致比例以及平均绝对差值。

要定位具体成因，只需对比三组组合：

1. 在线存储读取 vs 训练连接。这测试整套系统，理想情况下偏差应为零。
2. 实时现算 vs 训练连接。这把“时效差异（Staleness）”单独隔离出来。
3. 第二套代码路径 vs 实时现算。这把“代码差异”（如窗口边界与默认值）单独隔离出来。

```figure
mlprod-pit-join
```

## 动手实现（Build It）

`code/main.py` 中的代码仅使用 Python 标准库。时间用整数天数表示，每周一次的批量作业会在第 7、14……直到第 175 天写出特征快照。

### 第 1 步：特征定义与注册表

`FeatureDefinition` 把变换逻辑写成结构化数据：聚合方式、时间窗口和默认值。它的 `compute` 方法绝不会读取晚于 `as_of` 的事件。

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

`FeatureRegistry.register` 允许重复注册完全相同的定义，但如果同名同版本却定义不同就会直接报错拒绝。`fill_defaults` 确保两条路径在特征缺失时使用完全相同的默认值。

模型通过类似 `spend_30d@1` 的引用固定特征版本。`compute` 和 `fill_defaults` 会解析这种带版本的引用，不带 `@` 的名称则读取最新版本；而带有 `@` 却缺少版本号的引用会直接抛出 `ValueError`，防止拼写失误静默读成最新版本。这个引用同时作为存储行里的键名，使回填、在线存储与服务读取全程锁定同一版本定义。

### 第 2 步：回填离线存储

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为 299 名用户在 25 个快照日回填 3 个特征，共生成 7475 行特征记录。

### 第 3 步：时间点连接

先将每个实体的特征行按日期排序一次；然后对每条标签，用 `bisect_right` 找到不晚于标签日的最晚一行；最后再通过 TTL 检查丢弃过于陈旧的行。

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

### 第 4 步：量化朴素连接造成的数据泄露

`naive_latest_join` 只按实体键连接，因此对每条标签都会取回最新的特征行。演示程序在第 100、120 和 140 天构造标签并分别在两套训练集上拟合单特征规则，随后用时间点特征在第 145 天的新标签上测试两条规则：

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴素连接在离线评估时显得更强（0.948 对 0.893），到了新数据上却明显更差（0.763 对 0.876）。泄露进来的未来特征把拟合出的阈值从 19 天错误地拉偏到了 53 天。

### 第 5 步：在线存储与物化同步

在线存储为每个实体只保留一行最新记录，并拒绝返回超过 TTL 的过期行。`materialize` 只写入日期不晚于作业运行时间的特征行。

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

当 TTL 为 10 天时，在第 145 天读取会返回第 140 天的特征行；如果一直没有新的物化同步，到了第 160 天再读就会改用默认值，因为第 140 天的行已经过期 20 天了。

### 第 6 步：偏差检测

`detect_skew` 对比两份以 `(entity, day)` 为键的特征视图，按特征报告不一致率与平均绝对差，并在超过 1% 的数值不同时标出偏差。当两份视图的键集合不同或为空时，它会直接抛出 `ValueError`——因为漏掉请求会掩盖偏差，而没有请求的检查什么也测不出来。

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

演示程序记录了第 141 到 150 天期间的请求（其中包括 20 名没有任何历史记录的新用户），并运行概念一节提到的三组对比：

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

按顺序解读这三组输出：

- **同一定义、同一快照。** 在线存储和训练连接读取的是同一批物化快照行，因此偏差为零。
- **数据时效差异。** 实时现算值在绝大多数请求上都与每周快照不同；在这里“更新鲜”的数据未必更好，因为模型在训练时学到的是最多延迟六天的快照值。
- **代码实现差异。** 第二套代码路径的窗口计数有 12.5% 不一致，因为它多算了一天；而 `days_since_last_purchase` 虽然只在新用户上出错（占比 5.5%），但误差幅度极大——一边是 -1，一边是 365。

## 实际应用（Use It）

Feast 是一个开源特征存储。我们从零编写的每个组件在 Feast 中都有对应概念：

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下（代码遵循 Feast 快速入门示例，运行本课不需要安装它）：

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

随后，训练与服务路径读取完全相同的特征视图：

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

`labels_df` 每行保存一条标签及其 `user_id`、`event_timestamp` 和标签值。Feast 文档指出：这里的 TTL 是相对于实体数据框中每一行的时间戳来计算的，而不是相对于发起查询的当前时间——这与 `point_in_time_join` 中的 TTL 校验完全一致。同一页面还说明了 `filter_by_created_timestamp=True` 用来防止回填数据泄露进训练集；并非所有离线存储后端都支持该选项，不支持的后端会直接报错而非静默忽略。

Tecton、Hopsworks 以及各大云平台上的机器学习特征存储都采用了同样的离线/在线双存储拆分。至于偏差检测，TensorFlow Data Validation 可以对比训练数据与服务数据来发现训练-服务偏差；Breck 等人在介绍 Google 端到端机器学习平台 TFX 的数据验证系统时也详细讨论了这类偏差。

## 交付物（Ship It）

本课交付物为 `outputs/skill-feature-skew-audit.md`。该技能会逐项审计特征流水线是否存在时间穿越与训练-服务偏差，依次核查连接方式、特征定义、默认值、两条路径的新鲜度以及偏差检测所需的日志机制。

## 练习（Exercises）

1. 将快照间隔从 7 天改为 1 天，重新运行数据时效对比并解释结果变化。
2. 把 TTL 设为 3 天，统计有多少训练行因为特征过期而退回使用默认值。
3. 给 `FeatureRow` 添加创建日期字段，修改连接逻辑使其忽略晚于标签日才写入的特征行。
4. 将 `spend_7d` 注册为 `spend_30d` 的版本 2，执行回填并从注册表中同时打印两个版本。
5. 修复 `legacy_serving_features` 中的问题直到第三组偏差检测通过，列出所做的每一处修改。

## 核心术语（Key Terms）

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

## 延伸阅读（Further Reading）

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)：TTL 语义与创建时间戳过滤说明
- [Feast 官方文档](https://docs.feast.dev/)：特征视图、离线存储、在线存储与物化同步
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)：训练-服务偏差相关准则（第 29 至第 37 条）
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)：Google 的数据验证体系与训练-服务偏差检测
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv)：模式校验、偏差检测与漂移检测
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)：围绕模型的数据依赖与流水线技术债
