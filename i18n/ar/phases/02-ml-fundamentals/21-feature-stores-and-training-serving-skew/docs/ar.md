# خصائص تخزين مع تعليمي- خدمة偏差

> يجب أن يكون هناك مجموعة واحدة من المصفوفات، ولكن هناك طريقتين للقراءة: التدريب على قراءتها في كل علامة وقتا تاريخيا، والخدمة على قراءتها في أحدث قيمتها. عندما تكون المصفوفات من القراءة غير متطابقة، فإن ما يراه على الإنترنت هو ما لم يسبق له أن تم تدريب إدخال.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 學习目標 (تعليم أهداف)

- 说明离线存储(غائب التجارة) 、在线存储(تجارة على الانترنت) 、实体(كيان) 、事件时间(Event Timestamp) و生存时间(TTL)
- 实现时间点正确连接(Point-in-time Correct Join) ،并展示朴素连接 كيفية نقل قيمة المستقبل إلى بيانات التدريب
- 列举造成 تدريب الخدمة الاختلافات 列举造成 تدريب الخدمة الاختلافات 列举造成 تدريب الخدمة الاختلافات 列举造成 تدريب الخدمة الاختلافات 列举造成 تدريب الخدمة الاختلافات 列举造成 training-service biases 列举造成 training-service biases 列举造成 training-serving skew) 列举造成 training-serving skew 列举造成 training-serving skew 列举造成 training-serving skew 列举造成 training-serving skew 列举造成 training-serving skew 列举造成 training-serving skew 列举 列举造成 training-serving skew 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列举 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列表 列
- 构建特征注册表(Feature Registry) ، جعل نفس الخصائص تعريف في نفس الوقت لتقديم طريق التدريب وطرق الخدمة
- في عدم قراءة بيانات المقبل ، تعود تاريخياً إلى تاريخ المقبل
- من خلال مقارنة نفس الكيان في نفس النقطة في الوقت المحدد، خصائص السجل الخدمة وتدريب المسارات الناتجة عن خصائص، اختبار تدريب-تدريب التفاوت الخدمة

## مشكلة (المشكلة)

تم تطوير نموذج التوقعات التالية في كل مدونة تم تسجيل المستخدم في 30 يوم بعد يوم التوقيع`user_id`ضع علامة التجربة و علامة المستخدم متصلة ، لا تستخدم `days_since_last_purchase`訓練出一条规则,离线准确率高达0.948──

لكن في التدفق الحقيقي على الإنترنت ، فإن أدائه لا يشبه إصدار قديم أكثر بساطة. في الأصل ، يتم حفظ ميزة المستخدم في قائمة المستخدم أحدث قيمة الإصدار السريع لكل مستخدم ، من يوم العلامة بعد أسابيع قليلة.

هذه العيوبتان تأتي من نفس المصدر: تدريب و خدمة استخدام مجموعة مختلفة من الطرق الحسابية نفس الصفة. هذا الدروس سوف يكون من الصفر المكونات الأساسية لتخزين الصفات: كتابة سجل الصفات التاريخية.

## مفهوم (المفهوم)

### نفس الصفة من اثنين من القراءة

التدريب والخدمة على الإنترنت تتفاوت بشكل كبير عن الخصائص المتعلقة بطلب البيانات:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

خصائص الاحتفاظ (التخزين الميزات) يعتمد على نفس مجموعة من الخصائص المحددة في الوقت نفسه للحفاظ على هذه المجموعتين من الاحتفاظ.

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

### 实体、时间  مع TTL

كل صفة من السمات يمكن رسمها باستخدام أربعة مفاهيم:

- **实体（Entity）。**خصائص تصفية الرئيسية، على سبيل المثال`user_id`أو`card_id`.
- **事件时间戳（Event timestamp）。**قيمة الميزة في نقطة الوقات التي تم تأسيسها على الشركة. على سبيل المثال،  بحلول 14 أيام عدد المشتريات، وقت الحدث  هو 14 أيام.
- **创建时间戳（Created timestamp）。**النظام يكتب هذا الخط في نقطة الاحتفاظ بالوقت. المهام التي تعمل اليوم ستكتب وقت الحدث.
- **生存时间（TTL）。**يُعتبر قيمة الخصائص التي تتجاوز TTL مفقودة، وبالتالي يتم تغيير قيمة الاختيار.

共享同一实体、数据源和TTL 一组特征通常被称为特征视图(特征视图) 

### 时间点正确连接 ((نقطة في الوقت صحيح المفاصل)

نموذج تدريب يتطلب أن تُقارن العلامات مع العلامات التي كانت موجودة في ذلك الوقت.

1. 找到同一实体的所有特征行──
2. فقط الحفاظ على وقت الحدث                                                                                                                                                                                                                                                           
3. من وسط آخرها أقرب وقت)
4. إذا كان الوقت المحدد للانسحاب من الحدث يتجاوز TTL، فسيتم التخلي عنه.

على سبيل المثال، تم إصدار العلامات في اليوم الثاني عشر، في أسبوع:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

يظهر المستخدمون في الموقع أن عدد المستخدمين قد توقف عن شراء، وهذا هو بالضبط ما يفترض أن يتنبأ المستخدمين في الحدث.

نحن في صف الوقت في فصل واحد أيضاً لسبب مماثل حسب بيانات التقسيم الزمني.

### 訓練- خدمة الاختلاف

قواعد التعلم الآلي  ستعريف التدريب-خدمة الاختلافات  التدريب-خدمة Skew) على أنها تُعرّف على الاختلافات بين أداء فترة التدريب وأداء فترة الخدمة على الإنترنت، وتصف ثلاثة فئات عامة:

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

وفقًا للمبدأ، فإن المادة 32 من التوجيهات المحددة تتطلب: إعادة استخدام نفس الكود بقدر الإمكان بين تدريبات التدريب والخدمات.

### الميزات المرجعية

注册表(Registry) هي صفات محددة في المرجعية. كل إطار من المرجعية يحتوي على اسم، كيانات، مصادر بيانات، تغييرات منطقية، نافذة الزمن، القيمة المفروضة، TTL، المسؤول، الإصدار، والوصف الموضح.

两条规则保证它不出乱子:

-  تدريب وخدمة  طريقتين مباشرة من المرجعية  تعريف، أي خدمة يجب أن تحتفظ بنفسه
- ‬التغييرات على التعريف يجب أن يُجديد إصدار ‬، والإصدار القديم يستمر في الحفاظ عليه، ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 历史回填(ملفات خلفية)

لا يوجد سجل تاريخي للميزات الجديدة التي تمت على الإنترنت، ولكن تدريب النموذج يتطلبها في كل علامة تاريخية.

تكلفة الحسابات المكتسبة تزداد مع عدد المواد المضادة لعدد الأيام، كما أنها تحتوي على تسريب مخفي: اليوم يكتب المكتبة المكتبة وقت الحدث القديم، ولكن قد تحتوي البيانات المصدرة التي تقرأها على سجلات متأخرة إلى التسجيل أو التحديثات اللاحقة.

### 检测偏差

كما يوصي المادة 29 من المبادئ التوجيهية: سجل قيمة الخصائص المستخدمة فعلياً أثناء الخدمة، ثم قم بتكرار استخدامها أو التحقق منها أثناء التدريب. حتى لو كان هناك مجرد اقتباس لذكر جزء صغير من الطلب، يكفي أيضاً لتأكيد التوافق. سجل قيمة الخصائص المتواصلة المطبقة في كل مقالة، مع قيمة الخصائص التي تم حسابها في نفس الوقت ومتابعة نفس الكيان، ثم حسب النسبة الإحصائية للاختلافات والمتوسط في التباين المطلق.

لتحديد العوامل المحددة، تحتاج فقط إلى مقارنة مع مجموعة:

1. في حالة مثالية، يجب أن يكون الاختلاف إلى 0.
2. 实时现算vs 训练连接──这把时效差异(                                                                                                                                                                                                                                                     
3. ثانياً: "طريق الكود مقابل الحسابات الحالية في الوقت الحقيقي".

```figure
mlprod-pit-join
```

## 动手实现(بنيها)

`code/main.py`يستخدم الكود الوسطى فقط Python 標準庫── الوقت مع عدد كامل من الأيام يعبر عن أن حجم العمل في الأسبوع مرة واحدة سيكون في 7、14...... حتى 175 天 كتابة خصائص سريعة照──

### الخطوة الأولى: الميزة المحددة و المرجعية

`FeatureDefinition`ضع التغيير المنطقي على بيانات هيكلية: طريقة جمعها٬ نافذة الزمن والقيمة الاختيارية٬`compute`方法绝不会读取晚于 `as_of`الحوادث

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

`FeatureRegistry.register`يسمح بإعادة التسجيل بنفس التعريف تماما، ولكن إذا كان نفس الاسم والإصدار يحدد مختلفا، فسيتم الرفض مباشرة.`fill_defaults`∙ ضمان استخدام نفس القيمة الافتراضية الكاملة في الوقت الذي يفتقر فيه الطرق إلى الخصائص.

模型通过类似 `spend_30d@1`الإصدار الثابت`compute`和 `fill_defaults`سأقوم بتحليل هذا الإصدار`@`نسمة تدوين أحدث إصدارات`@`لكن النسخة المفتوحة`ValueError`, prevent拼写失误静默读成最新版本── هذا المقال في نفس الوقت كاسم مفاتيح في مجال الاحتفاظ، يجعل الاحتفاظ بالإنترنت والخدمة قراءة كاملة القفل نفس الإصدار تعريف──

### 第2 步: إعادة ملء مخزن

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序为299名用户在 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### 第3 步: توقيت

أولاً، سوف يتم ترتيب خصائص كل جسم حسب التاريخ مرة واحدة، ثم، على كل علامة، استخدام`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行。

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

### الخطوة الرابعة: قياس تسريب البيانات التي تسببها الاتصال البسيط

`naive_latest_join`فقط على اتصال كيس مادي ، لذلك سيتم استرجاع أحدث خصائص لكل علامة. في المادة 100 ، 120 و 140 ، يقوم برنامج التجربة بتكوين علامة ووضعها على حدة على مجموعة تدريبية واحدة من قواعد الخصائص ، ثم يستخدم نقطة الوقات لتحقيق النقاط الجديدة في المادة 145:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948 مقابل 0.893), reached on new data but noticeably worse(0.763 مقابل 0.876)  الإفشاحات المقبلة

### الخطوة الخامسة: التكافؤ مع التخزين على الإنترنت

تخزين على الإنترنت للكل من الكيانات فقط يحفظ صف واحد من أحدث السجلات، ورفض العودة إلى ما يزيد عن TTL المدة الممتدة.`materialize`فقط write in日期不晚于作业运行时间的特征行 行 行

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

عندما تتل ل 10 天时, في 145 天读取会返回第 140 天的特征行; إذا لم يكن هناك مواكبة جديدة للتجسيد, في 160 天再读就会改变默认值, لأن 140 天的行已经过期 20 天了.

### 第6 步: اختبار الاختلاف

`detect_skew`مقابل اثنين`(entity, day)`عندما تكون المجموعة الرئيسية من المشاهد مختلفة أو فارغة، فإنها تخرج مباشرة.`ValueError` لأن إفشال الطلبات يغطي الفجوة، و لا يوجد شيء لا يختبر.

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

سجل البرنامج التجريبي الطلبات خلال الفترة من 141 إلى 150 يومًا ((من بينها 20 مستخدمًا جديدًا بدون أي سجل تاريخي) ، وفقًا للمفهوم:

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

按顺序解读 三组输出:

- **同一定义、同一快照。**يتم أخذ نفس المجموعة من المواد بسرعة، وبالتالي فإن الاختلاف هو صفر.
- **数据时效差异。**يختلف القيمة الحاليّة في الوقت الحقيقي عن القيمة السّريعة في الأسبوعية في معظم الطلبات؛ حيث لا بدّ من تحسين البيانات الجديدة، لأنّ النموذج الذي يتعلم خلال التدريب هو القيمة السّريعة التي تأخر ستّة أيام على الأكثر.
- **代码实现差异。**في المجموعة الثانية من طرق الكود، كان عدد النافذة 12.5% غير متفق، لأنه يعد أكثر من يوم؛`days_since_last_purchase`على الرغم من أنّ ارتفاع خطأ في عدد المستخدمين الجدد هو 5.5%، إلا أنّ ارتفاع الفجوة هو -1، و365

## 实际应用(استعمل ذلك)

الاحتفال هو خزنة مفتوحة. كل عنصر من المكونات التي نكتبها من الصفر في الاحتفال لديه مفهوم:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

تعريف خصائص في فست وسط  快速入门 مثال ،运行本课不需要安装它):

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

بعد ذلك، تمتلك التدريب والخدمة نفس الخصائص تماما:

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

`labels_df`كل يوم حفظ علامة و`user_id`.`event_timestamp`و ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬`point_in_time_join`مركز TTL 校验完全一致── نفس الصفحة أيضاً`filter_by_created_timestamp=True`لم يتم دعم هذا الخيار من قبل جميع المحافظين خارج الإنترنت، ولا يتم دعم آخر المحافظين مباشرة عن الأخطاء وليس عن طريق الاهتمام.

تمت استخدام نفس التقسيمات التخزينية على الإنترنت / على الإنترنت. يمكن تقييم بيانات التدريب على بيانات التدريب والخدمات لتحديد التناقضات بين بيانات التدريب والخدمات.

## 交付物(شحن ذلك)

本课交付物为 `outputs/skill-feature-skew-audit.md` وجود التفاوت في الوقت المختلف بين التدريب والخدمة، وفقًا لطرق التوصيل، وصف الميزات، القيمة المخصصة، والجديد من الطرق، وآلية التفاوت اللازمة لتحقيق التفاوت.

## 练习(تمارين)

1. 将快照间隔从 7 天改为 1 天,重新运行数据时效对比并解释结果变化.
2. وضع TTL على 3 أيام، والحسابات لديها الكثير من التدريبات لأنها تتجاوز المدة والعودة إلى استخدام القيمة الاصطناعية.
3. أعطني`FeatureRow`添加创建日期字段,修改连接逻辑使它忽略迟于标签日才写入的特征行
4. ستعمل`spend_7d`لـ`spend_30d`الإصدار الثاني، والتي تمّ إزالةها من المرجعية، والتي تمّ طباعة إصدارين في نفس الوقت.
5. 修复 `legacy_serving_features`في المشكلة حتى تم إجراء المراجعة الثالثة، كل شيء تم تعديله في القائمة.

## 核心术语(شروط مفتاحة)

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

## 延伸阅读(تعالي القراءة)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins):TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/): خصائص المشاهد ✓ تخزين خارج الإنترنت ✓ تخزين عبر الإنترنت مع التجسيد
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): تدريب- خدمة الاختلافات المتعلقة
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/)نظام التحقق من البيانات و التدريبات في خدمة جوجل
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv): نموذج الاختبار ∆偏差检测与漂移检测
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): حول البيانات التي تعتمد على التدفقات التقنية
