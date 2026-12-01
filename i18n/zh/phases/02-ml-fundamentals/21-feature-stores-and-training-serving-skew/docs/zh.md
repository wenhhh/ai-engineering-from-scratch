# 特征存储与训练服务偏差 (特征存储和训练服务 Skew)

> 一个特征应该只有一套定义,但有两个读法:训练读取它在每个标签时刻的历史值,服务读取它的最新值.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标 (学习目标)

- 说明离线存储(离线商店) 、在线存储(在线商店) 、实体(实体) 、事件时间(事件时间标签) 与生存时间TTL) 的作用
- 实现时间点正确连接(点-in-time正确连接),并展示简单连接如何把未来数值复制进训练数据
- 列举造成训练服务偏差的四类原因:双套代码路径、过期特征、默认值不符合穿越时间
- 构建特征注册表(特征注册表),让同一特征定义同时提供训练路径和服务路径
- 在不读取未来日期数据的前提下,按历史日期回填 (回填) 一个新的特征
- 通过与同一实体在同一时间点的服务日志特征和训练路径的比较,检测训练-服务偏差

## 问题问题问题

一个团队开发流失预测模型――每条标签记录一个用户在标签日后30天内是否没有任何购买行为――团队按`user_id`链接标签表和用户特征表,并使用`days_since_last_purchase`训练出一条规则,离线准确率高达0.948──

但在线上真实流量中,它的表现确实不像较老更简单的旧版本.原来,用户特征表里存留的是每个用户的最新快照值,从标签日几周后,一个用户在第115天下单的最后一次快照显示已有60天未活跃,所以特征直接泄露答案给模型.同时,另一个团队在另一个服务中重写了一项全线服务特征:他们的30天窗口数量了一天,并且对新用户填充默认值是 -1 而不是 365 .

这两个缺陷来自同一源头:训练和服务使用两套不同的方法计算同一个特征.本课程将从零构建特征存储的核心部件:编写特征注册表,历史回填,时间点连接,带TTL的在线存储以及偏差检测器,并使用演示代码以具体数值重现的两个缺陷.

## 概念:概念

### 两个读取相同的特征

训练与线上服务的特征与数据采集的形式截然不同:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

特性存储 (特征存储) 基于相同的特征定义同时维护这两类存储.物化.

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

### 实体时间与TL

每一行特征记录都可以用四种概念来绘制:

- **实体（Entity）。**特征所描述的主体键,例如`user_id`或`card_id`,我知道.
- **事件时间戳（Event timestamp）。**据此,该特征值在业务上建立时间点.
- **创建时间戳（Created timestamp）。**系统将这一行写入存储时间点. 今天运行的填写任务将写出事件时间很早,但创建时间是今天的新行.
- **生存时间（TTL）。**标志值的最大有效年龄──超过TL的标志值将被视为缺失,从而改用默认值──

共享相同实体、数据源和TL的一组特征通常被称为特征视图(特征视图) 👇

### 时间点正确连接

一条训练样本需要将标签与当时已经存在的标签时刻的特征值相对应.

1. 找到同一实体的所有特征行程.
2. 仅保留事件时间小于或等于标签时间的行程.
3. 从中取最晚的 (从中取最晚的)
4. 如果标签时间减去该行事件时间超过TTL,则将被丢弃.

下面以一个用户为例,标签发生在第16天,特征表表按周产生记录:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

标签检查是用户从第17天到第46天之间没有消费. 第28天的特征行已统计进入标签日后的静止期. 它显示购买次数为0,恰恰是因为用户已经停购,而这是标签需要预测的事件.

我们在时间序列一课中也是因为时间分数数据的原因.时间分数连接等于将规则推广到每一行样本,而不是单个全局分点.

### 训练服务偏差的原因

机器学习规则将训练服务偏差定义为训练期表现与线上服务期表现之间的差异,并列出三个类型的总根源:两条流水线数据处理方式不同,训练与服务之间的数据分布变化,以及反闭环.

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

同份指南第32条明确要求:尽可能在训练流水线和服务流水线之间重复使用相同的代码.

### 标签名表

注册表(登记) 是特征定义的统一目录. 每条登记项包含名称,实体,数据源,变化逻辑,时间窗口,默认值,TTL,负责人,版本号和说明文档.

两条规则保证它不会出乱子:

- 训练与服务两条路径都直接从注册表读取定义,任何服务不得自私保留一个变换逻辑副本.
- 修改定义必须新建一个版本号,旧版本继续保留,让线上仍在运行的旧模型能够继续使用它训练时的同样质量特征.

### 历史回填 (后填)

刚上线的新特征没有历史记录,但模型训练需要它在每个历史标签时刻的值. 填写任务将在每个历史日期内定义运行特征,为每个实体和日期写出一行结果,并且每次运行只读取事件时间不晚于该日期的事件.

填写计算成本随着实体数量乘以日期数量增长,而且还存在隐藏泄露:今天运行的填写会写出旧事件时间,但它读取的源数据可能包含迟到才补录或事件修改的记录.

### 检测偏差

同份指南第29条建议:在服务中记录实际使用的特征值,并在训练中复用或核对它们.即使仅仅记录一个小部分的样本请求,也足以核对一致性:将每条记录的线上特征值,与训练路径针对同一实体和同一时间计算的特征值进行比较,然后根据特征统计不一致比例以及平均绝对差值进行比较.

为了确定具体因素,只需要对比三组组合:

1. 在线存储读取 vs 训练连接.
2. 实时现算与训练连接.
3. 第二套代码路径与实时现算.

```figure
mlprod-pit-join
```

## 动手实现(建立它)

`code/main.py`中代码仅使用Python 标准库.时间表示,每周一次的批量作业会在第7、14......直到第175天写出特征快照.

### 第1步:特征定义与注册表

`FeatureDefinition`把变换逻辑写成结构化数据:聚合方式、时间窗口和默认值――它的`compute`方法绝不会读取晚于`as_of`事件发生了.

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

`FeatureRegistry.register`允许重复注册完全相同的定义,但如果同名和版本的定义不同,则会直接报错拒绝.`fill_defaults`确保两条路径在缺失特征时使用完全相同的默认值.

模型通过类似的`spend_30d@1`引用固定特征版本`compute`和 `fill_defaults`分析这种带版本的引用,不带`@`的名称则读取最新版本;而带有`@`却缺少版本号的引用会直接抛出`ValueError`为了防止拼写失误静默读成最新版本.

### 第2步:回填离线存储

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为299名用户在 25 个快照日回填满 3 个特征,共生成 7475 行特征记录.

### 第3步:时间点连接

首先将每个实体的特征按日期排序一次;然后对每个标签,使用`bisect_right`找到不晚于标签日的最晚一行;最后再通过TTL检查丢弃过旧行.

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

### 第四步:量化导致的数据泄露

`naive_latest_join`演示程序在第100、120和140天构建标签并分别在两个训练集中适应单个特征规则,然后在第145天的新标签上测试两个条规则:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

简单连接在离线评估时显得更强(0.948对0.893),到了新数据上却明显更差(0.763对0.876);;泄露进来的未来特征将适合的值从19天误地拉偏向到53天;;

### 第五步:在线存储与物物化同步

在线存储器只保留一个行最新记录,并拒绝返回超过TL的期期期.`materialize`只有写入日期不晚于作业运行时间的特征行行.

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

当TTL为10天时,在145天读取会返回140天的特征行;如果一直没有新的物化同步,到160天再读就会改变默认值,因为140天的行已经过期20天了。

### 第六步:偏差检测

`detect_skew`两部分`(entity, day)`根据特征报告的不同与平均绝对差异,在超过1%的数值不同时标出偏差.`ValueError`由于漏掉请求会掩盖差异,而没有请求检查也测不出来.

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

演示程序记录了第141至150天期间的请求,其中包括没有任何历史记录的20名新用户,并运行概念一节提到的三组对比:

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

- **同一定义、同一快照。**在线存储和训练连接读取相同的批量,因此偏差为零.
- **数据时效差异。**实时现实计算值在绝大多数请求中与每周快照不同;在这里更新的最新数据不一定会更好,因为模型在训练中学习的快照值最多是6天的延迟.
- **代码实现差异。**两个代码路径的窗口数量是12.5%不一致,因为它超过了一天;`days_since_last_purchase`虽然只有新用户出现错误,但差距幅度极大,

## 实际应用 (使用它)

节日是一个开源特征储存. 我们从零编写的每个组件都在节日中有应对概念:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

节日中特征定义大致如下:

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

随后,训练与服务路径的读取完全相同的特征视图:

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

`labels_df`每行保存一条标签及其`user_id`,我知道.`event_timestamp`和标签值. 节目 文档指出:这里的TL是对实体数据框中每行时间来计算的,而不是对发问的当前时间.`point_in_time_join`中的TL校验完全一致.`filter_by_created_timestamp=True`为了防止填充数据泄露进入训练集; 并非所有离线存储端都支持该选项, 并不支持后端会直接报错而不是默默忽略.

对于偏差检测,光流数据验证,可以比较训练数据和服务数据来发现训练服务偏差; 破解等在介绍谷歌端到端机器学习平台TFX的数据验证系统时也详细讨论了这种偏差.

## 交付物品(运输它)

本课交付物为`outputs/skill-feature-skew-audit.md`△ 技能会项目审计 流水线是否存在时间穿越与训练服务差距, 根据检查连接方式, 特性定义,默认值,两条路径的新鲜性以及差距检查所需日志机制.

## 练习(练习)

1. 将快照间隔从7天改为1天,重新运行数据时效对比并解释结果变化.
2. 设置为3天,统计有多少训练行业因为特征过期而返回使用默认值.
3. 给我一个`FeatureRow`添加创建日期字段,修改连接逻辑使其忽略在标签日才写入的特征行程.
4. 将`spend_7d`注册为`spend_30d`版本 2,执行回填并从注册表同时打印两个版本.
5. 修复`legacy_serving_features`在第三组偏差检查通过之前,列出所做的每一个修改.

## 核心术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)语义与创建时间 过说明
- [Feast 官方文档](https://docs.feast.dev/)网络存储与物质化同步
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml)训练服务偏差相关准则 (第29条至第37条)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)谷歌的数据验证体系与训练服务差异检测
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv)模式校验、偏差检测与漂移检测
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)模型的数据依赖流水线技术债务
