# Özellik depolama ve eğitim servisleri

> Bir özellik sadece bir set tanımlanması gerekir, ancak iki okuma yöntemi vardır: eğitim onu her etiket zamanının tarihi değerinde okumak, servis onu en son değerinde okumak. İki okuma yöntemi kalitesi uyumsuz olduğunda, model çevrimiçi olarak gördüğü sadece hiç eğitim görmemiş bir giriştir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标(Eğitim hedefleri)

- Konu: Açıklama: %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %2$s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s%s
- 实现时间点正确连接(Bunlardaki Nokta Doğru Bağlantı),并展示朴素连接如何把未来数值复制进训练数据
- 列举造成训练服务偏差的四类原因:双套代码路径、过期特征、默认值不符合时间穿越
- 构建特征注册表(Feature Registry), aynı özellikleri tanımlamak için aynı anda eğitim yolları ve hizmet yolları sunmak
- Gelecek tarih tarihlerini okumadan önce, tarih tarih tarihlerini geri doldurun.
-  Aynı zaman noktasında aynı varlıklara karşı servis günlük özellikleri ve eğitim yolları ile ilgili özellikler, test eğitim- hizmet ayrımları üretilir

## 问题(Problem)

Bir ekip geliştirir ve bir etiketleme modeli oluşturur. Etiketleme gününden sonraki 30 gün içinde bir kullanıcı tarafından herhangi bir satın alma davranışının olup olmadığını belirler.`user_id`Etiket listesi ve kullanıcı özellik listesi bağlantısı, kullan `days_since_last_purchase`訓練出一条規則,離線准确率高達0.948──

Ancak, gerçek çevrimiçi akışta, daha eski ve daha basit bir eski sürüm gibi görünmüyor. Asıl olarak, kullanıcı özellikleri listesinde, etiket gününden birkaç hafta sonra gelen her kullanıcıya verilen en son hızlı görüntü değeri vardır. 115'inci gün son kez gelen kullanıcı, 175'inci gün son kez 60 gün aktif olmadığını gösterir. Bu özellik, cevapları doğrudan modellere sızdırır. Aynı zamanda, diğer bir ekip başka bir hizmette bir genel hizmet özelliğini yeniden yazır: 30 gün pencerelerinde bir gün daha fazla hesaplanır ve yeni kullanıcılara verilen öntanımlı değer -1 değil 365 olarak doldurulur.

Bu iki eksiklik aynı kökenden geliyor: eğitim ve hizmet kullanımı iki farklı yöntemle hesaplanmıştır. Aynı özellikleri ︎ Bu ders, özellik depolamaların çekirdek parçalarını sıfırdan inşa edecek: özellik kayıt defterleri, tarihsel doldurma, zaman noktası bağlantısı, TTL'nin çevrimiçi depolama ve fark denetleyicisi ile, ayrıca gösterim kodlarını belirli sayısal değerlere göre yeniden oluşturmak için yukarıda belirtilen iki eksiklikle birlikte.

## 概念(Konsep)

### Aynı özellikten iki kişilik bir

Eğitim ve çevrimiçi hizmetler arasında farklı bir form vardır.

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

Özellik depolama (Feature Store) aynı özellikler definisi üzerine dayanarak bu iki tür depolamaları aynı zamanda korur.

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

### 实体、时间  TTL ile

Her bir özellik kaydı dört kavramla çizilebilir:

- **实体（Entity）。**Özellikleri Özetleyici Kilitleri`user_id`Ya da`card_id`- Evet.
- **事件时间戳（Event timestamp）。**Bu özellik, işletme üzerinde kurulan zaman noktasıdır. Örneğin, 14. gün sayılı bir satın alma yapısı, 14. gün sayılı bir olay yapımı.
- **创建时间戳（Created timestamp）。**Sistem bu satırı depolama zaman noktasına yazıyor. Bugün yürütülen görevlerin yeniden doldurulması olay zamanını çok erken yazıyor.
- **生存时间（TTL）。**Özellik değerinin en geçerli yaşı: TTL'den fazla olan özellik değerinin eksikliği olarak görülebilir ve bu nedenle öntanımlı değer kullanılır.

共享同一实体、数据源和 TTL'nin bir dizi özelliği genellikle özellik görünümü olarak adlandırılır.

### 时间点正确连接(Bunlar doğru nokta zamanında)

Bir eğitim örneği, etiketleri şu anda mevcut olan  etiket değerleriyle eşleştirmelidir.

1. Aynı varlığın tüm özelliklerini bul.
2. Sadece olayın kalınlığı 小于或等于标签时间的行程.
3. En son olanın en yakını.
4. Eğer etiketleme zamanı  kaldırma zamanı  TTL'den fazla ise,  atılır.

Aşağıda, bir kullanıcı örneği olarak, etiket 16 gün önce oluştu, özellik gösterisi haftalık olarak kaydedildi:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

Etiket incelemesi, kullanıcıların 17'den 46'a kadar tüketimi olmadığıdır. 28'inci günün özellikleri, etiket gününden sonraki sessizlik dönemine kaydedilmiştir. Bu, kullanıcıların satın almalarını durdurduğu için 0.

Zaman dizisi bir ders içinde aynı sebeple zaman bölümü verilerine göre de yapılır. Zaman nokta bağlantısı, tek bir bütün bölümü değil, her bir örnek çizgisine kuralları yaymak gibidir.

### 訓練- servis偏差的因因

Google  Makine öğrenme kuralları                                                                                                                                                                                                                                                           

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

Aynı yönlendirme'nin 32. maddesinde belirtilmiş bir talep bulunmaktadır: Eğitim akımı ve hizmet akımı arasında mümkün olduğunca aynı kodun tekrar kullanılması.

### Özellikler kayıtlı

Registration Register (Registry) is a character defined by the Unified Directory. Her kayıtlı bir liste içinde adı, varlık, veri kaynağı, değişim mantığı, zaman penceresi, belirlenmiş değer, TTL, sorumlu kişi, sürüm numara ve açıklama dosyası bulunmaktadır.

两条规则保证 it doesn't come out of trouble:

- 訓練とサービス                                                                                                                                                                                                                                                             
- Değiştirilmiş tanım yeni bir sürüm oluşturulmalıdır, eski sürüm devam eder, böylece çalışmakta olan eski modelin eğitim sırasında aynı kalitede özelliklerini kullanmaya devam edebilmesi için.

### 历史回填(Backfills)

刚上线'in yeni özellikleri tarihsel kayıt yoktur, ancak model eğitimi her tarihsel etiket zamanının değerini gerektirir.

Yeniden doldurma hesaplama maliyeti, fiziksel sayı ile gün sayısında artış gösterir ve ayrıca gizli bir sızıntı vardır: Bugün çalışmakta olan Yeniden doldurma eski olay zamanını yazır, ancak okunmuş kaynak verilerinde geç saatlere kadar yapılan eklemeler veya daha sonra değiştirilmiş kayıtlar olabilir.

### 检测偏差

Aynı yönergenin 29. maddesinde önerilen: Hizmet sırasında kullanılmış özelliklerin değerini kaydetmek ve eğitim sırasında tekrar kullanmak veya onları kontrol etmek için kullanmak. Hatta sadece örnek kayıtlarının bir küçük bölümünü talep etmek, aynı zamanda uyumluluğu onaylamak için yeterli.

Konkreti bir faktörü belirlemek için, sadece üç grupla karşı karşıya kalmak gerekir:

1. Online depo okuyucu vs. eğitim bağlantısı.
2. 实时现算与 训练连接──这把时效差(Stalenness) 单独隔离出来──
3. İkinci set kod yolları karşı real time 现算── bu 代码差

```figure
mlprod-pit-join
```

## 动手实现(Build It)

`code/main.py`Orta kod sadece Python 標準庫を用いる時間 整数日表示,週一回の批量作业会在第 7、14......175 天まで書き出する特征快照。

### 1. adım: Özellikler tanımlama ve kayıt

`FeatureDefinition`Yapılandırılmış verilere yazmayı değiştirmek: toplama biçimi, zaman penceresi ve öntanımlı değer.`compute`方法绝不会读取晚于 `as_of`- Evet.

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

`FeatureRegistry.register`允许重复注册完全相同的定义, ancak aynı isimle aynı versiyon farklı tanımlarsa, doğrudan haberini reddeder.`fill_defaults`                                                                                                                                                                                                                                                              

模型通过类似 `spend_30d@1`Çıkış:`compute`和 `fill_defaults`Bu tür bir sözcükle,`@`Yazı: İzmir`@`缺少版本号的引用会直接抛出 `ValueError`Bu alıntı aynı zamanda depolama alanında bir anahtar olarak kullanılır, böylece yeniden doldurulur, çevrimiçi depolama ve servis okuma tüm süreci aynı sürüm tanımını kilitler.

### İkinci adım: İletişim depoları

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为 299名用户在 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### 第3 步:时间点连接

Önce her bir varlığın özelliklerini tarihsel olarak sıralayıp, sonra her bir etiket için kullanın.`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行──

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

### Dördüncü adım: Basit bağlantıların kaynaklandığı veri sızıntılarını ölçmek

`naive_latest_join`Sadece fiziksel anahtar bağlantısı ile, bu nedenle her etiket için en son özellikleri alınır. Gösterim programı 100、120 ve 140 gün etiket oluşturur ve iki eğitim kitinde ayrı ayrı tek özellik kurallarına uygun olur, ardından 145 gün yeni etiket üzerinde iki kural test edilir:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948对0.893), yeni verilere ulaştı, ancak belirgin olarak daha düşük(0.763对0.876);;

### Beşinci adım: Çevrimiçi depolama ve maddileşme

On-line depolama, her bir işletme için sadece en son bir kayıt kaydını saklar ve TTL'nin geçmiş döneminden fazla geri dönmeyi reddeder.`materialize`Sadece yazın güncelleme iş yürütme zamanının özelliklerini gösterir.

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

TTL 10 天時, 145 天讀取會返回140 天的特征行; eğer yeni maddeleşme eşleşmesi yapılmamışsa, 160 天再讀會變更默認值, çünkü 140 天的行已过期20 天了──

### 第6 步:偏差检测

`detect_skew`İki bölüme karşı.`(entity, day)`Özellik görüntüsü, özellik raporları oranının ortalama mutlak fark ile uyumsuzluğuna göre, %1'den fazla bir sayı değerinin farkında olduğunda belirlenir ve fark belirler.`ValueError` Çünkü kaçınma talepleri farkı örtbas ederken, hiçbir talep kontrolü de yok.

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

Gösterim programı 141 ila 150 gün arasında yapılan talepleri kaydeder.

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

- **同一定义、同一快照。**Online depolama ve eğitim bağlantısı aynı miktarda hızlı yayımlanır, bu nedenle özet farkı sıfırdır.
- **数据时效差异。**Gerçek zamanlı hesaplama değerleri, çoğu istek üzerinde haftalık hızlı resimler ile farklıdır; burada  yeni veriler daha iyi olmayacaktır, çünkü model eğitim sırasında en fazla altı gün gecikmiş hızlı resimler değerini öğrenir.
- **代码实现差异。**İkinci kod yolunun pencerelerinin sayısı %12.5 oranında farklıdır.`days_since_last_purchase`Yeni kullanıcılar %5.5 oranında hatalar yapsalar da, hata oranı çok büyüktür.

## 实际应用(Use It)

Bayram, bir açık kaynaklı özellik depolamacıktır. Bayramda yazılmış her bir bileşenin bir karşılığı vardır:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码 快速入门例,运行本课不需要安装它):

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

Daha sonra, eğitim ve hizmet yolları tamamen aynı özellikleri görüyor:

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

`labels_df`Bir etiket ve onun `user_id`- Evet.`event_timestamp`Ünlü bir veri çerçevesinde her satırın zamanına göre hesaplanır, sorguların hazırkı zamanına göre değil.`point_in_time_join`Orta TTL 校验完全一致──同一页还说明了`filter_by_created_timestamp=True`Bu seçenek, tüm çevrimdışı depolama bitkilerinin desteklemediği, desteklemediği ve doğrudan raporlama hatası yerine sessizce göz ardı edilmediği için kullanılmıştır.

Tekton、Hopsworks ve her büyük bulut platformu üzerinde makineler öğrenme özellikleri depolama aynı çevrimiçi/ çevrimiçi iki depolama bölümü kullanıyor.

## 交付物(Gemiş Ol)

本课交付物为 `outputs/skill-feature-skew-audit.md` Bu beceri programı, zaman geçiş ve eğitim- hizmet ayrımlarının olup olmadığını, verifi bağlantı biçimlerini, özellik tanımlarını, öntanımlı değerlerini, iki yolun yeniliğini ve ayrım ayrımlarının denetlenmesi için gerekli bir günlük mekanizmasını kontrol eder.

## 练习(Eğitimler)

1. 将快照间隔将7天改为1天,重新运行数据时效对比并解释结果变化──
2. TTL'yi 3 gün için ayarlayın, genel olarak çok fazla eğitim yapılır çünkü özellikler geçerli ve geri dönüşü öntanımlı değer kullanılır.
3. - Ver .`FeatureRow`添加创建日期字段,修改连接逻辑使它忽略标签日才写入的特征行──
4. - Ben de .`spend_7d`Kayıt için`spend_30d`2. sürüm, 2. başlatma ve 2. başlatma.
5. 修复 `legacy_serving_features`Sorunlar, 3. grup farkı kontrolü geçene kadar, yapılan her değişiklik listede bulunur.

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

## 延伸阅读(Daha Fazla Okumak)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins)TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/): Özellikler: Görüntü, İntel·n Ürün Kayıt, İntel·n Kayıt ve Fizikselleşme
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): eğitim- hizmet farkı ilişkili kurallar (§ 29 ila 37)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)Google'ın veri doğrulama sistemi ve eğitim- hizmet farkı kontrolü
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv)Moderator test 偏差检测与漂移检测
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)Modelle ilgili veriler akım su hattı teknik borçlarına bağlıdır
