# ویژگی ذخیره سازی و آموزش- سرویس偏差

> یک ویژگی باید فقط یک مجموعه تعریف شود، اما دو روش خواندن وجود دارد: تمرین خواندن آن در هر زمان تاریخچه در هر برچسب، خدمات خواندن آن در آخرین ارزش. وقتی دو روش خواندن از نوع متفاوت است، آنچه که در اینترنت می بینید، ورودی است که هرگز آموزش دیده نشده است.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 2，第 08 课（特征工程）、第 13 课（机器学习流水线）、第 15 课（时间序列）与第 19 课（机器学习系统设计）
**Time:** ~100 分钟

## 学习目标 (هدف های یادگیری)

- 说明离线存储(غائب فروشگاه) 、在线存储(آنلاین فروشگاه) 、实体(حرکت) 、事件时间(حدث زمان مهر) و زمان زنده ماندن(TTL)
- 实现时间点正确连接(Point-in-time Correct Join) ،并展示 ساده ارتباط چگونه به آینده ارقام ارقام را به آموزش داده ها
- 列举造成训练服务偏差的四类原因:双套代码路径、过期特征、默认值不与时间穿越一致
- 构建特征注册表(Feature Registry) ، اجازه دهید یک ویژگی یکسان را تعریف کنید در عین حال راه آموزش و راه خدمات را ارائه دهید
- در غیر خواندن آینده تاریخ داده ها، بر اساس تاریخ تاریخ به طور کامل (بازکش) یک ویژگی جدید
- 通过 مقایسه با یک جسم در نقطه زمانی مشابه، ویژگی های تاریخ خدمات و مسیر آموزش، تشخیص، تفاوت های آموزشی و خدمات

## 问题(مشکل)

یک تیم توسعه داده و پیش بینی کرد. هر تگ ثبت کرد که آیا یک کاربر در 30 روز بعد از روز تگ خرید رفتاری نداشته است.`user_id`برچسب ها و ویژگی های کاربر را به صورت متصل کنید و استفاده کنید`days_since_last_purchase`訓練出一条规则,离线准确率高达0.948──

اما در جریان واقعی آنلاین، عملکرد آن به طور واقعی مانند نسخه قدیمی قدیمی تر و ساده تر نیست. در اصل، ویژگی کاربر در لیست آخرین ویژگی های کاربر است که از چند هفته پس از روز برچسب گذاری به دست آمده است. یک کاربر که در 115 روز آخرین بار وارد شده است، در 175 روز 60 روز غیر فعال شده است، به این ترتیب ویژگی مستقیماً پاسخ را به مدل افشا می کند. در عین حال، یک تیم دیگر در یک سرویس دیگر یک ویژگی خدمات آنلاین را دوباره نوشت: پنجره 30 روز خود را به شمار می برد و مقدار پیش فرض را برای کاربران جدید به جای 365 به -1 پر کرد.

این دو نقص از یک منبع اصلی: آموزش و خدمات دو مجموعه مختلف از روش محاسبه یک ویژگی. این دوره از عناصر اصلی ذخیره ویژگی ها: نوشتن چک لیست ویژگی ها, تاریخچه, زمان نقطه اتصال, ذخیره آنلاین TTL و بازبینی انحراف استفاده می شود.

## مفهوم

### دو تا از یک ویژگی

آموزش و خدمات آنلاین به خصوصیت های درخواست داده ها متفاوت است:

| 特性 | 训练（离线） | 服务（在线） |
|---|---|---|
| 核心问题 | “这 1000 万个 (entity, time) 对在各自时刻的特征值分别是什么？” | “这一个实体此刻的特征值是什么？” |
| 时间维度 | 过去大量的历史时间点 | 当前时刻 |
| 数据规模 | 每次作业数百万行 | 每次请求一行 |
| 延迟要求 | 几分钟内完成即可 | 几毫秒内返回 |
| 存储介质 | 离线存储：带时间戳的完整历史，存放于列式文件或数据仓库 | 在线存储：每个实体的最新值，存放于键值数据库 |

ویژگی های ذخیره سازی (Feature Store) به یک مجموعه ویژگی های تعریف شده و در عین حال حفظ این دو نوع ذخیره سازی است.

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

### 实体、时间 与 TTL

هر خط از ویژگی ها می تواند با چهار مفهوم برای نقاشی:

- **实体（Entity）。**ویژگی های مورد نظر`user_id`یا`card_id`
- **事件时间戳（Event timestamp）。**این ویژگی ارزش زمان تاسیس در کسب و کار است. به عنوان مثال، از 14 روز به 14 روز به 14 روز به 14 روز به 14 روز.
- **创建时间戳（Created timestamp）。**系统把这个行写入存储的时间点――今天运行的回填任务会写出事件时间很早,但创建时间是今天的新行――
- **生存时间（TTL）。**حداکثر سن معتبر ارزش ویژگی های TTL بیشتر از ارزش ویژگی های TTL به عنوان یک غیاب و از دست رفته در نظر گرفته می شود، بنابراین از ارزش های پیش فرض استفاده می شود.

اشتراک گذاری یک واحد از عناصر و منابع داده و TTL معمولاً به عنوان ویژگی های مشخص می شوند.

### زمان نقطه درست ارتباط

یک نمونه تمرین نیاز به مقایسه برچسب ها با ارزش ویژگی هایی که در آن زمان وجود داشته است.

1. 找到 تمام ویژگی های یک جسم
2. فقط زمان نگه داشتن رویداد 小于或等于 زمان برچسب 行.
3. از وسط تا آخر (بهترین زمان)
4. اگر زمان تگگگ کردن از این رویداد بیش از TTL باشد، از آن رها می شود.

در زیر به عنوان مثال یک کاربر، برچسب ها در روز 16 رخ می دهند، ویژگی ها در هفته تولید شده اند:

| 特征行日期 | `purchases_30d` | 时间点连接 | 仅按 `user_id` 的朴素连接 |
|---|---|---|---|
| 7 | 4 | | |
| 14 | 3 | 选中 | |
| 21 | 1 | 未来数据 | |
| 28 | 0 | 未来数据 | 选中 |

بررسی برچسب ها از بین 17 تا 46 روز، مصرفی وجود دارد. 28 روز، روند مشخصه ها به مدت خاموشی پس از روز برچسب ها وارد شده است. این نشان می دهد که تعداد خرید 0 است. به راستی، این به این دلیل است که کاربر خرید را متوقف کرده است. این دقیقاً یک رویداد است که باید برای پیش بینی برچسب ها انجام شود.

ما در یک کلاس در یک سری زمان نیز به همین دلیل به طور همزمان با داده های تقسیم زمان هستیم.

### 訓練- خدمات تفاوت علت

Google قوانین یادگیری ماشین将训练服务偏差 (训练服务偏差) را به تفاوت بین عملکرد دوره آموزشی و عملکرد دوره های خدمات آنلاین تعریف می کند و سه نوع اصلی را به شرح می دهد: دو نوع جریان های جریان داده: شیوه های مختلف پردازش داده، تغییرات توزیع داده بین آموزش و خدمات و همچنین تغییرات در تقسیم بندی داده ها.

| 成因 | 实际发生的事情 | 演示程序中的例子 |
|---|---|---|
| 双套代码路径 | 训练与服务用两套不同代码计算特征 | 服务窗口多算了 `now - 30` 那一天，而训练窗口没有 |
| 过期特征 | 服务读到的特征与训练所用特征的时效年龄不同 | 训练读取按周快照，而新服务现算实时值 |
| 默认值不一致 | 两条路径用不同的数值填补缺失值 | 训练对“尚无购买”填 365，服务却填 -1 |
| 时间穿越 | 训练读到了标签时刻之后的未来特征值 | 朴素连接对每条标签都取最新快照 |

در بخش 32 از دستورالعمل، به طور واضح تقاضا می شود: تا جایی که ممکن است در بین جریان های آموزشی و جریان های خدمات، از یک کد مشابه استفاده شود.

### ویژگی های ثبت نام

ثبت نام (رجستری) یک فهرست مشخصی است. هر رکورد شامل نام، موجود، منبع داده، تغییر منطق، پنجره زمان، ارزش مرموز، TTL، مسئول، شماره نسخه و توضیحات است.

دو قاعده تضمین می کنه که این اتفاق نمی افتد

- آموزش و خدمات دو راه هستند مستقیما از ثبت نام خواندن تعریف، هر سرویس باید به صورت خصوصی نگه داشتن یک تغییر منطق副本.
-  تغییر تعریف باید یک نسخه جدید ایجاد شود  شماره نسخه قدیمی ادامه دارد، اجازه دهید مدل قدیمی که هنوز در حال اجرا است همچنان از ویژگی های مشابهی در زمان تمرین استفاده کند 👇

### 历史回填(پرداخت های پس)

ویژگی های جدید آن ها هیچ سابقه ای ندارند، اما تمرین مدل ها نیاز به آن دارد تا در هر زمان از هر تاریخ مشخص شود.

هزینه محاسبه ی پر کردن با افزایش تعداد اجسام در تعداد روزها، و همچنین یک مخفف مخفف دارد: پر کردن امروز به زمان رویداد های قدیمی می نویسد، اما داده های منبع خوانده شده ممکن است شامل دیر تا زمان اضافه یا موارد اصلاح شده باشد.

### 检测偏差

ماده 29 از دستورالعمل نیز توصیه می کند: ارزش ویژگی های مورد استفاده در خدمت را ثبت کنید و در هنگام آموزش از آنها استفاده کنید یا بر اساس آنها بررسی کنید. حتی اگر فقط یک بخش کوچک از درخواست نمونه ثبت شود، همچنین کافی است برای تأیید توافق: ارزش ویژگی های آنلاین ثبت شده را با ارزش ویژگی های محاسبه شده در مورد یک جسم و مسیر تمرین در برابر یک مقدار یک به یک مقایسه کنید، سپس با تناسب آمار متناقض و متوسط تفاوت مطلق با ارزش ویژگی ها.

برای تعیین عوامل خاص، فقط باید در مقایسه با سه گروه:

1. در حال حاضر، این آزمون در حال انجام است.
2. 实时现算与 训练连接──这把时效差异 ( 实时现算与 训练连接) 单独隔离出来──
3. دو تا کد رویتور در مقابل 现时算.

```figure
mlprod-pit-join
```

## 动手实现(بنیادش کنید)

`code/main.py`در میان کد فقط با استفاده از پایتون  استاندارد库. زمان با تعداد کامل روز نشان می دهد، هر هفته یک بار حجم کار در 7 14... تا 175 روز نوشته شده است.

### مرحله اول: ویژگی تعریف و ثبت نام

`FeatureDefinition`ترجمه ی منطق به داده های ساختاری: جمع آوری شیوه٬ پنجره زمان و ارزش پیش فرض٬ آن`compute`方法 قطعاً نمیخواد دیرتر شود `as_of`...حوادث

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

`FeatureRegistry.register`اجازه تکرار ثبت نام کاملاً همان تعریف را دارد، اما اگر همان نام و نسخه تعریف متفاوتی داشته باشد، به طور مستقیم گزارش را رد می کند.`fill_defaults`确保 دو راه در زمان عدم وجود ویژگی ها از یک ارزش پیش فرض کاملا یکسان استفاده کنند.

模型通过类似 `spend_30d@1`引用固定特征版本──`compute`و`fill_defaults`به خاطر این که این کتاب را منتشر کردم`@`ناتو: در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر است.`@`اما تعداد کمی از نسخۀ شماره ها به طور مستقیم منتشر شده است`ValueError`, prevent拼写失误静默读成最新版本── این اقتباس به عنوان یک نام کلیدی در ذخیره سازی، باعث می شود دوباره پر شود٬ ذخیره سازی آنلاین و خدمات خواندن تمام فرآیند را به طور کامل به طور کامل به همان نسخه تعریف میکند──

### مرحله دوم: ذخیره سازی

```python
def backfill(registry: FeatureRegistry, names: list[str], events: list[Event], days: list[int]) -> list[FeatureRow]:
    rows = []
    for entity, entity_events in sorted(group_events(events).items()):
        for day in days:
            rows.append(FeatureRow(entity, day, registry.compute(names, entity_events, day)))
    return rows
```

演示程序 برای 299 کاربر در 25 个快照日回填 3 个特征,共生成 7475 行特征记录──

### 第3 步: زمان نقطه ارتباط

اول ویژگی های هر موجود را به ترتیب یک بار در روز ترتیب دهید؛ سپس برای هر برچسب، استفاده کنید.`bisect_right`找到不晚于标签日的最晚一行;最后再通过 TTL 检查丢弃过陈旧的行。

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

### مرحله چهارم: اندازه گیری انتشار داده های ناشی از ارتباط ساده

`naive_latest_join`فقط با اتصال کلید فیزیکی، بنابراین برای هر برچسب به آخرین ویژگی های باز می گردد. برنامه نمایش در قسمت های 100،120 و 140 روز ایجاد برچسب و به طور جداگانه در دو مجموعه تمرینات مناسب به قوانین ویژگی های واحد، سپس با استفاده از زمان نقطه ویژگی در قسمت 145 روز تست دو قانون جدید برچسب:

```console
  naive join used a snapshot from after the label day for 100% of rows
  offline accuracy, naive join: 0.948 (rule: idle > 53 days)
  offline accuracy, PIT join:   0.893 (rule: idle > 19 days)
  accuracy on day 145, trained with naive join: 0.763
  accuracy on day 145, trained with PIT join:   0.876
```

朴连接在离线评估时显得更强(0.948对0.893),到了新数据上却明显更差(0.763对0.876);;泄露进来的未来特征将适合的值从19天错地拉偏向到53天;;

### مرحله پنجم: ذخیره سازی آنلاین و تجسم

ذخیره سازی آنلاین برای هر موجود تنها یک خط آخرین رکورد را حفظ می کند و از بازگشت بیش از مدت گذشته TTL انکار می کند.`materialize`فقط نوشتن روز نه دیر از زمان عملیات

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

وقتی TTL برای 10 天时, در第145 天读取会返回第140 天的特征行; اگر بدون یک هماهنگی جدید از تجسم، به 160 天再读就会 تغییر ارزش默认, چون در第140 天的行已经过期20 天了;;

### 第6 步:偏差检测

`detect_skew`در مقایسه با دو بخش`(entity, day)`برای ویژگی های کلیدی، با توجه به تفاوت های مشخصی با متوسط مطلق، و زمانی که مقدار ارقام بیش از ۱٪ متفاوت باشد، تفاوت را نشان می دهد.`ValueError` چون درخواست های گمشده می توانند تفاوت را پنهان کنند، و بدون بررسی درخواست ها هیچ چیز نمی تواند امتحان شود.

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

برنامه نمایش در دوره 141 تا 150 روز درخواست را ثبت کرد، از جمله 20 کاربر جدید بدون هیچ سابقه ای، و در این بخش از 3 گروه در نظر گرفته شده:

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

- **同一定义、同一快照。**در محفظه آنلاین و آموزش ارتباط خواندن همان دسته بندی سریع است، بنابراین تفاوت صفر است.
- **数据时效差异。** ارزش واقعی در اکثر درخواست ها با تصاویر سریع هفته ای متفاوت است؛ در اینجا  داده های تازه تازه لزوما بهتر نیست، زیرا مدل در طول تمرین بیشترین مقدار سریع در شش روز دیرتر یاد گرفته شده است.
- **代码实现差异。**تعداد پنجره های دوتا مجموعه راه کد 12.5 درصد متفاوت است، زیرا آن را بیش از یک روز محاسبه می کند.`days_since_last_purchase`در حالی که تنها در کاربران جدید اشتباه می شود، نسبت به 5.5% است، اما میزان اشتباه بسیار زیاد است.

## 实际应用(استفاده کنید)

جشن یک منبع باز است. هر بخش از برنامه های ما در جشن دارای مفهوم های مرتبط است:

| 从零实现组件 | Feast 对应物 |
|---|---|
| `FeatureDefinition`, `FeatureRegistry` | 特征仓库中的 `Entity`、`FeatureView` 与 `Field`，通过 `feast apply` 注册 |
| `FeatureRow` 历史表 | 离线存储，例如基于 Parquet 文件或数仓表的 `FileSource` |
| 带 TTL 的 `point_in_time_join` | `store.get_historical_features(entity_df=..., features=[...])` |
| `materialize` | `feast materialize-incremental <end time>` |
| `OnlineStore.read` | `store.get_online_features(features=[...], entity_rows=[...])` |
| 创建时间戳校验 | 数据源上的 `created_timestamp_column` 与 `filter_by_created_timestamp=True` |

Feast 中的特征定义大致如下(代码 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快速入门 快入门 快入门 快入门 快入门 快入门 快入入门 快入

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

سپس، آموزش و خدمات مسیر خواندن کاملا یکسان است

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

`labels_df`هر روز نگه داشتن یک برچسب و آن`user_id``event_timestamp`و ارزش برچسب ها: فیس  مستند اشاره می کند: TTL در اینجا نسبت به زمان هر خط در چارچوب داده های فیزیکی محاسبه می شود، نه نسبت به زمان فعلی شروع سوال.`point_in_time_join`                                                                                                                                                                                                                                                              `filter_by_created_timestamp=True`برای جلوگیری از پر کردن مجدد داده ها به مجموعه آموزشی؛ نه همه دستگاه های ذخیره سازی غیر آنلاین از این گزینه حمایت می کنند، نه پشتیبانی از دستگاه های ذخیره سازی مستقیم و نه خاموش نادیده گرفته می شوند.

Tecton、Hopsworks و همچنین ویژگی های یادگیری ماشین در هر سیستم عامل بزرگ ابری از الگوی مشابه جداسازی دو ذخیره سازی آنلاین استفاده می کنند.

## 交付物(شحن آن)

本课交付物为`outputs/skill-feature-skew-audit.md`                                                                                                                                                                                                                                                              

## تمرینات

1. 将快照间隔从7天改为1天,重新运行数据时效对比并解释结果变化――
2. برای تنظیم TTL به 3 روز، به خاطر زمان انقضاء و بازگشت به استفاده از ارزش پیش فرض، تعداد زیادی تمرینات وجود دارد.
3. بهشون بده`FeatureRow`添加创建日期字段,修改连接逻辑使它忽略迟于标签日才写入的特征行
4. .`spend_7d`ثبت نام کنید`spend_30d`نسخه 2، اجرا شده و در دو نسخه از ثبت شده در همان زمان چاپ شده است.
5. 修复 `legacy_serving_features`تا زماني که گروه سوم از بازيک هاي تعريفي از دست ميگيرند، هر چيزي که در فهرست انجام شده اصلاح مي شود.

## 核心术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Feast：时间点连接](https://docs.feast.dev/getting-started/concepts/point-in-time-joins):TTL 语义与创建时间过说明
- [Feast 官方文档](https://docs.feast.dev/): ویژگی های نظارو٬ ذخیره سازی غیر آنلاین٬ ذخیره سازی آنلاین و تجسم
- [Google，Rules of Machine Learning](https://developers.google.com/machine-learning/guides/rules-of-ml): آموزش- خدمات偏差相关准则 ((第 29 تا第 37 条)
- [Breck 等，Data Validation for Machine Learning (SysML 2019)](https://research.google/pubs/data-validation-for-machine-learning/): سیستم تأیید داده و آموزش خدمات گوگل
- [TensorFlow Data Validation 指南](https://www.tensorflow.org/tfx/guide/tfdv): مدل امتحان٬ بررسی تفاوت و بررسی حرکت
- [Sculley 等，Hidden Technical Debt in Machine Learning Systems (NeurIPS 2015)](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): اطلاعات مربوط به مدل وابسته به جریان های تکنولوژی
