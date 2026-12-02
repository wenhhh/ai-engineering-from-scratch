# Đặc điểm lưu trữ và đào tạo dịch vụ

> Một đặc điểm chỉ nên được định nghĩa một bộ, nhưng có hai cách đọc: tập luyện đọc nó trong mỗi thời điểm của mỗi thẻ, dịch vụ đọc nó mới nhất giá trị.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói chi tiết 离线存储(Offline Store) 、在线存储(Online Store) 、实体(Entity) 、事件时间(Event Timestamp) 与生存时间(TTL) 的作用
- 实现时间点正确连接(Point-in-time Correct Join),并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练-服务偏差的四类原因:双套代码路径、过期特征、默认值不符合时间穿越
- 构建特征注册表(Feature Registry), để xác định cùng một đặc điểm đồng thời cung cấp đào tạo và dịch vụ
- Trong không đọc dữ liệu ngày tương lai, theo lịch sử ngày hoàn lại (Backfill) một đặc điểm mới
- Thông qua so sánh các đặc điểm của lịch sử dịch vụ trên cùng một điểm thời gian và các đường đào tạo tạo các đặc điểm, kiểm tra đào tạo- dịch vụ khác biệt

## 问题(Vấn đề)

Một nhóm phát triển triển流失预测模型── mỗi bài đăng ghi lại liệu người dùng đã không có hành vi mua hàng trong 30 ngày sau ngày đăng ký── nhóm theo`user_id`Đưa biểu tượng và biểu tượng đặc điểm người dùng kết nối, không sử dụng `days_since_last_purchase`训练出一条规则, tỷ lệ xác thực trên đường lên đến 0,948。

Nhưng trong dòng chảy thực tế trên mạng, nó thực sự không giống như một phiên bản cũ cũ hơn, đơn giản hơn. Ban đầu, biểu tượng tính năng người dùng tồn tại là giá trị nhanh nhất của mỗi người dùng, từ ngày đăng ký vài tuần sau khi người dùng lần cuối đặt hàng vào ngày 115 ngày, trong ngày 175 ngày hiển thị đã 60 ngày không hoạt động, do đó tính năng trực tiếp tiết lộ câu trả lời cho mô hình. Trong khi đó, một nhóm khác đã viết lại một tính năng dịch vụ trên mạng trên một dịch vụ khác: cửa sổ 30 ngày của họ tính đến một ngày, và nhập vào các giá trị mặc định cho người dùng mới là -1 thay vì 365.

Hai lỗ hổng này xuất phát từ cùng một nguồn gốc: đào tạo và dịch vụ sử dụng hai bộ khác nhau cách tính toán cùng một đặc điểm.

## 概念(The Concept)

### Hai cách đọc cùng một đặc điểm

Các hình thức đào tạo và dịch vụ trực tuyến khác nhau về các tính năng yêu cầu dữ liệu:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

Đặc điểm lưu trữ (Feature Store) dựa trên cùng một bộ đặc điểm được định nghĩa đồng thời duy trì hai loại lưu trữ.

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

### 实体、时间与 TTL

Mỗi dòng ghi chép đặc điểm có thể được vẽ bằng bốn khái niệm:

- **实体（Entity）。**Đặc điểm của mô tả chủ thể, ví dụ:`user_id`Hoặc`card_id`
- **事件时间戳（Event timestamp）。**Tính năng này là thời gian được thành lập trên doanh nghiệp. Ví dụ:
- **创建时间戳（Created timestamp）。**Hệ thống ghi dòng này vào kho thời gian. Các nhiệm vụ hoàn thành hoạt động ngày hôm nay sẽ ghi thời gian sự kiện rất sớm, nhưng thời gian tạo ra là dòng mới ngày hôm nay.
- **生存时间（TTL）。**Giá trị đặc điểm có hiệu lực tối đa hơn TTL sẽ được xem là thiếu, do đó thay đổi giá trị mặc định.

共享同一实体、数据源和TTL的一组特征通常称为特征视图(Feature View) 👇

### 时间点正确连接(Bộ kết hợp đúng thời điểm)

Một bài tập mẫu cần phải kết hợp các nhãn với các giá trị đặc điểm đã tồn tại tại tại thời điểm đó.

1. Tìm tất cả các đặc điểm của cùng một thực thể.
2. Chỉ giữ thời gian sự kiện 小于或等于标签 thời gian 行.
3. Từ trung lấy cuối cùng (the closest tag time)
4. Nếu thời gian ghi dấu giảm thời gian ghi dấu vượt quá TTL, thì sẽ bị bỏ qua.

Dưới đây là ví dụ của một người dùng, biểu tượng xảy ra trong ngày 16, biểu tượng biểu tượng tạo ra ghi chép:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

Việc xem xét nhãn là người dùng không tiêu thụ từ ngày 17 đến ngày 46 ⋅ Chế độ tính năng ngày 28 đã được thống kê vào thời gian tĩnh lặng sau ngày đăng ký ⋅ Nó cho thấy số lần mua hàng là 0, đúng là vì người dùng đã dừng mua hàng, và đây chính là sự kiện mà nhãn cần dự đoán ⋅ Simple link link trả lời trực tiếp vào nhập vào ⋅

Chúng ta cũng có trong chuỗi thời gian một bài học vì cùng một lý do theo thời gian phân chia dữ liệu.

### 训练-服务偏差的原因

Google Máy học quy tắc sẽ đào tạo- dịch vụ sự khác biệt (Training-Serving Skew) được định nghĩa là sự khác biệt giữa thời gian đào tạo và thời gian đào tạo trên đường dây, và liệt kê ba loại nguyên nhân: hai loại phân phối dữ liệu trên đường dây xử lý khác nhau, và các thay đổi phân phối dữ liệu giữa đào tạo và dịch vụ, cũng như các vòng kết thúc. Trong các đặc điểm của dòng chảy nước, có bốn loại vấn đề cụ thể sẽ xuất hiện lặp lại:

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

Điều 32 của cùng hướng dẫn yêu cầu rõ ràng: càng tốt sử dụng cùng một mã giữa đào tạo dòng chảy và dòng chảy dịch vụ.

### Đặc điểm đăng ký

注册表(Registry) là một danh mục thống nhất có nghĩa là:

两条规则保证 nó không ra ngoài rào rào:

-                                                                                                                                                                                                                                                               
-  sửa đổi định nghĩa phải xây dựng một phiên bản mới, phiên bản cũ tiếp tục giữ lại, để các mô hình cũ vẫn đang hoạt động trên đường dây có thể tiếp tục sử dụng các tính năng tương tự khi tập luyện nó.

### 历史回填(Lưu đầy)

Các đặc điểm mới của 刚上线 không có ghi chép lịch sử, nhưng việc đào tạo mô hình cần nó trong giá trị của mỗi thời điểm của mỗi nhãn lịch sử.

Chi phí tính toán của việc lấp đầy tăng theo số lượng thực thể nhân số ngày, và nó còn chứa một sự rò rỉ ẩn: ngày nay chạy lấp đầy sẽ viết ra thời gian sự kiện cũ, nhưng dữ liệu nguồn nó có thể chứa quá muộn để tài liệu bổ sung hoặc sự kiện sửa đổi ghi chép.

### 检测偏差

Theo đề xuất của Điều 29 của cùng một hướng dẫn: ghi lại giá trị các đặc điểm thực tế được sử dụng trong dịch vụ, và sử dụng lại hoặc kiểm tra chúng trong thời gian đào tạo.

Để xác định các yếu tố cụ thể, chỉ cần đối với ba nhóm:

1. Trong trường hợp lý tưởng, sự khác biệt nên là 0.
2. 实时现算与训练连接──这把时效差异 (实时现算与训练连接).
3. 2 bộ Code Pathway vs. Real Time Current Calculation.

```figure
mlprod-pit-join
```

## 动手实现(Construit It)

`code/main.py`Trong mã chỉ sử dụng Python 标准库. Thời gian chỉ ra với số lượng ngày đầy đủ, hàng tuần một lần khối lượng hoạt động sẽ được thực hiện vào ngày 7/14... cho đến ngày 175 viết ra đặc điểm nhanh照.

### 第1 步: Chất tính được định nghĩa và đăng ký

`FeatureDefinition`Thay đổi logic thành cấu trúc dữ liệu: tập hợp cách, cửa sổ thời gian và giá trị mặc định.`compute`方法绝不会读取晚于 `as_of`Chuyện xảy ra.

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

`FeatureRegistry.register`允许重复注册 hoàn toàn giống nhau, nhưng nếu cùng tên và phiên bản không xác định khác nhau sẽ trực tiếp báo cáo bị từ chối.`fill_defaults`确保 hai đường dẫn sử dụng giá trị mặc định hoàn toàn giống nhau trong các đặc điểm thiếu hụt.

模型通过类似 `spend_30d@1`引用固定特征版本──`compute`和 `fill_defaults`会解析这种带版本的引用,不带 `@`名称则读取最新版本;而带有 `@`Nhưng thiếu số lượng 引用会直接抛出 `ValueError`, ngăn chặn拼写失误静默读成最新版本── đây là một câu trích dẫn trong cùng thời gian là tên khóa trong bộ lưu trữ, làm cho việc lấp đầy                                                                                                                                                                                                                                            

### 第2 步: 填充离线存储

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为299名用户在25个快照日回填3个特征,共生成7475 行特征记录──

### 第3 步: thời gian điểm kết nối

Trước tiên sẽ phân loại các đặc điểm của mỗi vật thể theo ngày một lần; sau đó đối với mỗi nhãn, sử dụng`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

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

### Bước 4: Phân tích các vụ rò rỉ dữ liệu do kết nối đơn giản gây ra

`naive_latest_join`Chỉ theo kết nối phật chất, do đó, đối với mỗi thẻ sẽ lấy lại các tính năng mới nhất. Chương trình trình trình diễn sẽ xây dựng các thẻ trong 100、120 và 140 ngày và riêng biệt được phù hợp với các quy tắc đặc điểm đơn trên hai tập tập tập luyện, sau đó sử dụng thời điểm đặc điểm để thử nghiệm hai quy tắc trên các thẻ mới trong 145 ngày:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948 đối với 0.893), đạt đến dữ liệu mới nhưng rõ ràng kém hơn(0.763 đối với 0.876);;

### Bước 5: Khóa kho trực tuyến và vật lý hóa

Kho lưu trữ trực tuyến dành cho mỗi thực thể chỉ giữ một dòng hồ sơ mới nhất, và từ chối quay trở lại vượt quá thời hạn của TTL.`materialize`Chỉ viết vào ngày không muộn hơn thời gian hoạt động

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

Khi TTL là 10 天时, trong 145 天读取会返回第140 天的特征行; nếu không có sự đồng bộ vật lý hóa mới, đến 160 天再读就会改变默认值, vì 140 天的行已经过期20 天了。

### 第6 步:偏差检测

`detect_skew`Đối với hai phần`(entity, day)`Đối với các hình ảnh đặc điểm, theo các đặc điểm báo cáo tỷ lệ không phù hợp với mức trung bình tuyệt đối, và đánh dấu sự phân biệt khi có giá trị số trên 1% khác nhau.`ValueError`Vì việc bỏ qua yêu cầu sẽ che giấu sự khác biệt, và không có yêu cầu kiểm tra gì cũng không được kiểm tra.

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

Chương trình trình trình diễn ghi lại các yêu cầu trong khoảng từ 141 đến 150 ngày, trong đó có 20 người dùng mới không có bất kỳ ghi chép lịch sử nào, và các khái niệm được đề cập trong phần này:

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

- **同一定义、同一快照。**Trong khi đó, các bộ nhớ và tập trung được kết nối với các bộ phận khác nhau.
- **数据时效差异。**Giá trị hiện tại thực hiện tại trên hầu hết các yêu cầu khác với giá trị nhanh hàng tuần; trong đó dữ liệu mới nhất mới nhất không nhất thiết là tốt hơn, vì mô hình học được trong quá trình tập trung là giá trị nhanh nhất trong sáu ngày muộn.
- **代码实现差异。**Số lượng cửa sổ của bộ đường mã thứ hai có 12,5% không đồng bộ, vì nó tính đến một ngày;`days_since_last_purchase`Mặc dù chỉ có lỗi trên người dùng mới chiếm 5,5%), nhưng tỷ lệ sai lầm rất lớn.

## 实际应用( Sử dụng nó)

Lễ lễ là một lưu trữ đặc trưng mở. Mỗi thành phần của chúng ta viết từ không có ý tưởng đối với lễ lễ:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码遵循 Feast 快速入门例,运行本课不需要安装它):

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

Sau đó, đào tạo và dịch vụ đường đọc hoàn toàn giống nhau đặc điểm:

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

`labels_df`Mỗi行保存一条标签 và nó `user_id``event_timestamp`Và giá trị thẻ. Feast  tài liệu chỉ ra: TTL trong đây là tính toán về thời gian mỗi dòng trong khung dữ liệu thực thể, chứ không phải về thời gian hiện tại của việc khởi động truy vấn.`point_in_time_join`Trung TTL 校验完全一致──同一页还说明了`filter_by_created_timestamp=True`Để ngăn chặn việc lấp đầy dữ liệu vào tập hợp đào tạo; không phải tất cả các cuối lưu trữ không dây đều hỗ trợ tùy chọn này, không hỗ trợ các cuối sẽ báo cáo trực tiếp lỗi thay vì bỏ qua lặng lẽ.

Tecton、Hopsworks và các tính năng học máy trên các nền tảng đám mây lớn đều sử dụng phân chia phân tích kho lưu trữ trực tuyến / trực tuyến tương tự. Về kiểm tra phân biệt, Thiết lập dữ liệu dòng chảy Tensor có thể so sánh dữ liệu đào tạo với dữ liệu dịch vụ để phát hiện phân biệt dịch vụ đào tạo; Breck  et al. trong giới thiệu về hệ thống chứng minh dữ liệu của nền tảng học máy TFX của Google 端到端 cũng đã thảo luận chi tiết về loại phân biệt này.

## 交付物(Ship It)

本课交付物为 `outputs/skill-feature-skew-audit.md` Các kỹ năng này sẽ được kiểm tra tính năng của mỗi chương trình dòng nước có sự khác biệt trong thời gian qua và đào tạo dịch vụ, theo cách kết nối kiểm tra tính năng định nghĩa, giá trị mặc định, tính mới của hai đường và cơ chế ghi chép cần thiết để kiểm tra sự khác biệt.

## 练习(Các bài tập)

1. 将快照间隔从 7 天改为 1 天, tái运行数据时效对比并解释结果变化──
2. Đặt TTL được đặt cho 3 ngày, thống kê có nhiều bài tập được thực hiện vì các đặc điểm đã hết hạn và trở lại sử dụng giá trị mặc định.
3.  Đưa `FeatureRow`添加创建日期字段, sửa đổi logic kết nối làm cho nó bỏ qua muộn hơn ngày chỉ viết tính năng行
4. sẽ`spend_7d`Đăng ký`spend_30d`Bản 2 được thực hiện và được in hai phiên bản từ sổ đăng ký.
5. 修复 `legacy_serving_features`Trong vấn đề cho đến khi nhóm thứ ba kiểm tra phân biệt, danh sách đã thực hiện mọi sửa đổi.

## 核心术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins):TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/): Chất tính của hình ảnh ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]: ]]:
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): training-service偏差相关准则 ((第 29 至第 37 条)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)Google: Hệ thống kiểm tra dữ liệu và đào tạo dịch vụ phân biệt kiểm tra
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv): mô hình kiểm tra, phân biệt kiểm tra và di chuyển kiểm tra
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Data relying on the flow of waterline
