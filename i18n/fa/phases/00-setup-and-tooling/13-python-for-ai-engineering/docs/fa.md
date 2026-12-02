# 面向 AI 工程的 Python(Python برای مهندسی AI)

> بیشتر کد های این دوره فقط با استفاده از یک مجموعه مشخص از روش های معمول پایتون استفاده می شود.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 学习目标 (هدف های یادگیری)

- 读写课程代码常用法, از解包(Unpacking) با f-string تا数据类(Dataclass) با推导式(فهم)
- 找出三类不报错却给出错误结果 Python 陷:共享列表(共有列表) 可变默认参数(可变默认参数(Default) با تولید کننده تمام شده(生成器)
-  فقط با استفاده از کتابخانه استاندارد برای نوشتن CSV و JSON 加载器、 ثابت随机种子的分分函数以及小批量(Mini-batch) Generator
- با استفاده از خالص پایتون 实现点积(Dot Product) ⁄ متوسط ارزش و استاندارد تفاوت,并测量运行速度 و حافظه
- توضیح اینکه چرا چرخه ی اعداد و ارقام خالص پایتون خیلی کند است و همچنین NumPy 广播(بخش) چگونه چرخه را به ترتیب تنظیم کردن کد اجرا کنیم

## 问题(مشکل)

در کلاس های بعد از این مرحله، از پایتون خالص برای توضیح اصول و ساختار مدل ریاضی استفاده می شود. در 541 فایل پایتون در کلاس، 276 فایل وارد شده است.`dataclasses`؛ علاوه بر اين 187 پرونده مورد استفاده قرار گرفته`random.seed`یا ایجاد کرد`random.Random`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

پایتون همچنین برخی از موارد را دارد که اطلاعات غلط را نمی دهد، اما نتایج غلط را محاسبه می کند: دو متغیر نام ممکن است به یک لیست اشاره کند، از طریق تغییر نام یکی از آنها به طور همزمان تغییر می کند؛ متغیر عنصر در میان چندین بار استفاده از ارزش بالا را حفظ می کند؛ تولید کننده پس از یک بار به طور خالی تبدیل می شود، منجر به دوره تمرین دوم می شود.

آخرین مشکل سرعت است. در دفترچه ی امتحان ما، برای انجام یک میلیون نقطه ی فلو در یک چرخه ی خالص پایتون حدود ۳۰ میلی ثانیه طول می کشد، در حالی که NumPy  محاسبه با یک نقطه ی فلو در کمتر از ۱ میلی ثانیه است. شما باید دلیل آن را درک کنید تا بین چرخه ی مستقیم و عملیات های چندگانه ی فلو را درست انجام دهید.

## مفهوم

###  برنامه کد همه در حال استفاده

ما استفاده می کنیم`ast`模块解析了 `phases/*/*/code/`下的全部 541 字thon 文件── 下表统计至少曾经使用过各语言特性的文件的数量(数据收集自编写本课时,随课程扩充会有变化)

| 语法结构 | 文件数 | 占比 |
|-----------|-------|-------|
| 函数定义 | 541 | 100% |
| `if __name__ == "__main__":` | 529 | 98% |
| f-string 格式化字符串 | 517 | 96% |
| 元组解包（Tuple Unpacking） | 448 | 83% |
| 类（Class） | 379 | 70% |
| 列表推导式（List Comprehension） | 375 | 69% |
| 函数类型注解（Type Hint） | 342 | 63% |
| 生成器表达式（Generator Expression） | 326 | 60% |
| 切片（Slice） | 314 | 58% |
| `lambda` 匿名函数 | 175 | 32% |
| `try` 与 `except` | 120 | 22% |
| `with` 上下文语句 | 96 | 18% |
| 字典推导式（Dict Comprehension） | 93 | 17% |
| 带 `yield` 的生成器函数 | 14 | 3% |

导入语句 همچنین می توان دید که کدام یک از استاندارد های اصلی ترین است. در 541 پرونده، 340 مورد وجود دارد.`from __future__ import annotations`شروع شد، 276 تا وارد شد`dataclasses``math``random`و`json`模块分别出现在187、175 و 126 文件中;`collections`در حال حاضر در 70 پرونده ظاهر شده`itertools`فقط در 4 پرونده ظاهر شد

 هیچ درس و برنامه ای نیست `map()`یا`filter()`، چون این کار ها به پایان رسیده است.`sorted``min``max`یا`.sort`و وارد نشده`key=`در این دوره تمرکز بر روی استفاده های معمول در این لیست قرار می گیرد.

### 变量名只是对象的引用

در پایتون، متغیر به نام یک شی اشاره دارد. نام. عمل به ارزش داده می کند که یک نام را به یک شی متصل کند و خود را به خود اشکالی نمی کند. هنگامی که دو نام به یک لیست اشاره می کنند، تغییرات انجام شده توسط یک نام در یک نام دیگر منعکس می شود. اعداد،字符串 و元组不可变 (غیر قابل تغییر) ، بنابراین این قاعده به آنها ناچیزی نمی دهد. لیست،字典 و مجموعه قابل تغییر (غیر قابل تغییر) ، بنابراین وقتی شما نیاز به نسخه مستقل دارید باید به طور کامل کپی کنید.

### لیست موجود است اشاره،数 موجود است اعداد

لیست پایتون به طور مستقیم مقدار ارقام را ذخیره نمی کند، آن را ذخیره می کند اشاره، هر اشاره به یک شی کامل پایتون اشاره می کند.`float`این موضوع باید 24 قسمت را تشکیل دهد. در مقایسه، تعداد`float64`数组会把原始8字节数值紧紧存放在同一块连续内存中.

```mermaid
graph LR
    subgraph PY["包含 3 个浮点数的 Python 列表"]
        L["list 对象<br/>3 个指针，每个 8 字节"] --> F1["float 对象<br/>24 字节"]
        L --> F2["float 对象<br/>24 字节"]
        L --> F3["float 对象<br/>24 字节"]
    end
    subgraph NP["包含 3 个数值的 NumPy float64 数组"]
        A["单块连续数据区<br/>3 个数值，每个 8 字节"]
    end
```

در چرخه ی لیست باید روی هر عنصر کاری زیادی انجام شود: توضیح دهنده به ترتیب اجرای دستورات رمز و ضوابط، برای هر عنصر ابتدا به دنبال اشاره برای پیدا کردن یک شی، بررسی دو نوع عامل، دوباره استفاده از تابع浮点乘法، و ایجاد یک فایل جدید برای ذخیره نتایج شی.

NumPy در یک چرخه کد محلی خوب برای مرتب کردن یک مقدار اولیه به طور مستقیم انجام می دهد: این یک نوع داده را فقط برای کل تعداد بلاک بررسی می کند و به طور جداگانه برای هر عنصر به طور جداگانه به Python به ارگانیک توزیع نمی کند.`(x - mean) / std`در این کلاس، تابع محور نیز از این روش پیروی می کند. هر تابع فقط یک عدد کار می کند، به راحتی به روز بعد به طور مستقیم به یک عدد واحد تبدیل می شود.

### 列表保存全部元素,生成器 هر بار فقط یک تولید می کند

列表推导式会在下一行代码执行之前把所有元素一次构建出来;生成器 (Generator) تنها در زمان درخواست کاربر برای调用 عنصر بعدی محاسبه می کند.

دستگاه تولید فقط می تواند یک بار از طریق آن عبور کند تا آخرین عنصر، هر بار درخواست مجدد از آن خارج می شود.`StopIteration`، پس دومين`for`در هر دوره ای که یک مجموعه داده می خوانند، باید در هر دوره ای یک ژنراتور جدید ایجاد کنیم.

عملکرد تولید کننده در کد کلاس ها زیاد نیست، اما بارنده داده در کلاس های یادگیری عمیق (Data Loader) همه جریان های دسته بندی قابل استفاده هستند، بنابراین این مفهوم تقریبا در هر چرخه تمرین ظاهر می شود.

```figure
s0-list-vs-generator
```

## حتماً به زبان میاد

هر کود بلاک در این بخش می تواند به طور مستقل اجرا شود.`python3`执行即可──代码块需要 Python 3.11 یا نسخه جدید،即我们在开发环境课中安装的版本──

### 1. √ ارزش ظرف و تحلیل

پایتون چهار دستگاه داره که باید مشخص کنی که برای هر یک از این صحنه ها مناسبه

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

در زیر این بخش کد نشان می دهد که ارزش ارجاعی لیست را کپی نمی کند.

```python
weights = [0.5, -1.2, 3.0]
alias = weights
alias[0] = 99.0
print(weights)

independent = list(weights)
independent[1] = 0.0
print(weights, independent)

grid = [[0] * 3] * 2
grid[0][0] = 1
print(grid)

grid = [[0] * 3 for _ in range(2)]
grid[0][0] = 1
print(grid)
```

```text
[99.0, -1.2, 3.0]
[99.0, -1.2, 3.0] [99.0, 0.0, 3.0]
[[1, 0, 0], [1, 0, 0]]
[[1, 0, 0], [0, 0, 0]]
```

اظهار نظر`[[0] * 3] * 2`در لیست های بیرونی ساخته شده دو اشاره به یک لیست داخلی وجود دارد؛ در حالی که لیست های پیش فرض برای هر خط ایجاد لیست های جدید در سطح داخلی هستند.

解包(Unpacking) می توان با یک خط کد به عناصر در ترتیب داده نام های متعدد، با شماره ی ستاره نام های متغیر را جمع آوری باقی مانده عناصر. f-string می تواند ارزش بیان را در یک رشته قرار دهد، همچنین می تواند در قسمت اول شماره ی بعدی به همراه با شکل توضیحات باشد.

```python
shape = (32, 784)
batch_size, n_features = shape
first, *middle, last = [1, 2, 3, 4, 5]
x, y = 1.0, 3.0
x, y = y, x

config = {"lr": 0.01, "epochs": 5}
config["seed"] = 7
tokens = ["the", "cat", "sat", "on", "the", "mat"]
vocab = set(tokens)

print(batch_size, n_features, first, middle, last, x, y)
print(config.get("momentum", 0.9), "cat" in vocab, len(vocab))
print(f"lr={config['lr']:.0e} loss={0.123456:.3f} n={60_000:,} {batch_size=}")
```

```text
32 784 1 [2, 3, 4] 5 3.0 1.0
0.9 True 5
lr=1e-02 loss=0.123 n=60,000 batch_size=32
```

وقتی که کلید وجود نداره`dict.get`会返回默认值――对集合做 `in`成员判断的耗时几乎与集合大小无关.`{batch_size=}`این نوع نوشتن در زمان چاپ تغییر نام و ارزش، در حال بررسی بسیار خوب است.

切片 `a[start:stop:step]`包含 `start`و شامل نیست`stop`, شاخص منفی نشان می دهد که از آخر倒数.

```python
tokens = ["<s>", "the", "cat", "sat", "on", "the", "mat", "</s>"]
print(tokens[1:-1])
print(tokens[:3], tokens[-3:])
print(tokens[::2])
print(tokens[::-1][:2])
windows = [tokens[i:i + 3] for i in range(len(tokens) - 2)]
print(len(windows), windows[0])
```

```text
['the', 'cat', 'sat', 'on', 'the', 'mat']
['<s>', 'the', 'cat'] ['the', 'mat', '</s>']
['<s>', 'cat', 'on', 'mat']
['</s>', 'mat']
6 ['<s>', 'the', 'cat']
```

### 2. 推导式

推导式 با استفاده از یک خط از عبارت می تواند از اشیاء قابل استفاده برای ساخت یک لیست، یک لغت یا مجموعه، مانند فرمول های ریاضی که آن را بیان می کند، خوانده شود.

```python
scores = [0.91, 0.42, 0.77, 0.15, 0.66]
labels = [1 if s >= 0.5 else 0 for s in scores]
high = [s for s in scores if s > 0.6]
squares = {i: i * i for i in range(4)}
lengths = {len(word) for word in ["a", "bb", "cc", "ddd"]}
sum_sq = sum(s * s for s in scores)

matrix = [[1, 2, 3], [4, 5, 6]]
transposed = [list(column) for column in zip(*matrix)]
flat = [v for row in matrix for v in row]

print(labels, high, squares, lengths, round(sum_sq, 4))
print(transposed, flat)
```

```text
[1, 0, 1, 0, 1] [0.91, 0.77, 0.66] {0: 0, 1: 1, 2: 4, 3: 9} {1, 2, 3} 2.0555
[[1, 4], [2, 5], [3, 6]] [1, 2, 3, 4, 5, 6]
```

آخرين`if`فقط عناصر واجد شرایط را حفظ کنید.`for`بیان پیش رو نیز می تواند به عنوان بیان شرط بندی نوشته شود.`a if condition else b`؛ دو`for`ترتیب اجرا از 子句 با دو لایه ی دایره ی嵌套 کاملاً یکسان است.

圆括号构构构是生成器表达式──在 `sum(s * s for s in scores)`در وسط`sum`هر بار فقط یک مقدار مربع را بخوان، پایتون نمی تواند لیست وسط را بسازد.`zip(*matrix)`در وسط، ستاره ها هر خط رو به جزو مستقل تقسیم می کنن و از طرفشون میرسن`zip`...فقط عناصر مشابهي را با هم جمع كنيم

### 3. 函数、参数与闭包

默认值 باعث می شود که پارامتر به پارامتر انتخاب شده تبدیل شود; keywordparameter در زمان استفاده به طور آشکار به نام پارامتر نوشته می شود; Parameter listing is a unique.`*`به این ترتیب، این موضوع به عنوان یک بحث کلیدی تبدیل می شود.

```python
def clip(value, low=0.0, high=1.0):
    return max(low, min(high, value))


def train(data, *, lr=0.01, epochs=3):
    return f"{len(data)} samples, lr={lr}, epochs={epochs}"


def make_scaler(factor):
    def scale(values):
        return [v * factor for v in values]
    return scale


print(clip(1.7), clip(-3.0, low=-1.0), clip(0.4, high=0.3))
print(train([1, 2, 3], lr=0.1))
to_percent = make_scaler(100)
print(to_percent([0.25, 0.5]))
```

```text
1.0 -1.0 0.3
3 samples, lr=0.1, epochs=3
[25.0, 50.0]
```

استفاده فقط از کلمات کلیدی`train(data, 0.1, 3)`اين موقعيت رو به طور مستقیم از بين مي اندازم`TypeError`◊调用方必须写`lr=0.1`، این دو عنصر ارقام به دلیل ترتیب نوشتن مخالف و بدون صدا در زمین خطا نمی شود.

              `scale`引用 ساختش در تابعش`factor`✿ تا وقتي که`scale`وجود داره، پایتون تا حالا اينو نگه داشته`factor`◊ این یاد ماندگار خارج از سطح سازنده تابع متغیر نامیده می شود闭包 (闭包) ◊ بعد از 动手实现中的标准化器就用闭包来保存训练集统计量――

`lambda`این یک تابع بدون نام است.`key=`参数传入排序和极值函数,第 8 小节会展示具体写法──

پایتون فقط در حال اجراست`def`语句 وقتی برای پارامترهای默认 یک بار ارزش پیدا می شود، پس از هر بار استفاده از پارامترهای默认، همان شی را دریافت می کند.

```python
def add_bad(item, bucket=[]):
    bucket.append(item)
    return bucket


def add_good(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket


add_bad("a")
print(add_bad("b"))
add_good("a")
print(add_good("b"))
```

```text
['a', 'b']
['b']
```

وقتی که متمایز بودن باید یک لیست، یک لغت یا مجموعه باشد، لطفاً یک مقدار متمایز را برای`None`, و در داخل تابع ها یک جسم جدید ایجاد کنید.

### 4. 类与数据类 (درست داده)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__``__repr__`و`__eq__`✿ اضافه کردن`frozen=True`后,对象创建后就不可修改,因此可以作为字典键或放入集合.

```python
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Example:
    features: tuple[float, ...]
    label: int


@dataclass
class TrainConfig:
    lr: float = 0.01
    epochs: int = 5
    hidden: list[int] = field(default_factory=lambda: [64, 32])

    def describe(self):
        return f"lr={self.lr} epochs={self.epochs} hidden={self.hidden}"


ex = Example((1.5, 2.0), 1)
print(ex)
print(ex == Example((1.5, 2.0), 1), len({ex, Example((1.5, 2.0), 1)}))
print(TrainConfig(epochs=10).describe())
try:
    ex.label = 0
except AttributeError as err:
    print(type(err).__name__)
```

```text
Example(features=(1.5, 2.0), label=1)
True 1
lr=0.01 epochs=10 hidden=[64, 32]
FrozenInstanceError
```

`field(default_factory=...)`برای هر مورد به طور جداگانه یک لیست جدید ایجاد می شود، بنابراین در داخل کلاس داده ها، تله های متمایز شده مشترک در بخش 3 مورد بحث را حل می کند.

特殊方法(魔术方法)把类连接到 Python 语法:`len(ds)`会调用`__len__`و`ds[2]`会调用`__getitem__`

```python
class SquaresDataset:
    def __init__(self, n):
        self.n = n

    def __len__(self):
        return self.n

    def __getitem__(self, index):
        if not 0 <= index < self.n:
            raise IndexError(index)
        return index, index * index


ds = SquaresDataset(4)
print(len(ds), ds[2])
print(list(ds))
```

```text
4 (2, 4)
[(0, 0), (1, 1), (2, 4), (3, 9)]
```

حتی بدون تعریف`__iter__`روش`list(ds)`里 `for`循环也能正常工作:پایتون会依次使用0、1、2......去调用 `__getitem__`تا وقتي که ملاقات کنم`IndexError`才停下──PyTorch's映射式数据集(نقشه ها (Data Set) استفاده شده`__len__`و`__getitem__`اين دو روش

### 5. 代器与生成器

هرچي که ميتونه داخل بشه`for`اشیاء چرخه ای هستند که می توانند از زمان به زمان تغییر کنند.`iter()`می تونم ازش یه دستگاه رو از بین ببرم`next()`则向代器请求下一个元素──没有更多元素时,它会抛出`StopIteration``for`دوگول بهتون کمک ميکنه خودتون رو به کار بگيره `next()`و با هم ملاقات کرد`StopIteration`时停下――

```python
numbers = [10, 20, 30]
it = iter(numbers)
print(next(it), next(it), next(it))
try:
    next(it)
except StopIteration:
    print("no more items")


def countdown(n):
    while n > 0:
        yield n
        n -= 1


gen = countdown(3)
print(type(gen).__name__)
print(list(gen))
print(list(gen))
```

```text
10 20 30
no more items
generator
[3, 2, 1]
[]
```

函数体内 فقط باید ظاهر شود `yield`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`next()`تا آخر کار کنم`yield`نه به خاطر توقف اونجا...`list(gen)`.در لیست خالی می گیرم، چون اولین بار که ژنراتور رو مصرف کردم

دستگاه تولیدی می تواند یکبار فقط یک خط فایل را بخواند.

```python
import os
import tempfile


def read_rows(path):
    with open(path, encoding="utf-8") as fh:
        header = fh.readline().rstrip("\n").split(",")
        for line in fh:
            yield dict(zip(header, line.rstrip("\n").split(",")))


with tempfile.TemporaryDirectory() as tmp:
    path = os.path.join(tmp, "rows.csv")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write("x,label\n")
        fh.writelines(f"{i * 0.5},{i % 2}\n" for i in range(5))
    rows = read_rows(path)
    print(next(rows))
    print(sum(1 for _ in rows))
```

```text
{'x': '0.0', 'label': '0'}
4
```

`read_rows`هر بار که فقط يه خط از پرونده ها توي حافظه نگه داشته ميشه اون همون خطي که توي عکس هاي قبل از اين ملاقات بود`read_rows` اینجا برای حفظ مثال کوتاه مستقیم با استفاده از逗号切分; واقعی CSV 文件的带引号字段内部可能包含逗号,因此动手实现部分会使用标准库 `csv`模块。

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

در 64 سایت CPython بالا، این لیست خود را گزارش حدود 8 MB، و تولید کننده تنها حدود 200字节.`sys.getsizeof`صرفاً در تعداد تعداد تعداد شاخص های فهرست، تعداد کامل اشیاء به خودی خود نیز به میزان بیشتری از حافظه خود را می گیرد.`tracemalloc` اندازه گیری واقعی حافظه اوج ما در کلاس های بررسی و تحلیل عملکرد استفاده کرده ایم.

### 6. 上下文 مدیر و غیر معمول

`with`语句会先执行准备代码,再执行主体代码,最后执行清理代码; حتی اگر主体代码抛出异常,清理代码也仍将运行.`open()` object file returned is a will automatically close files on the following text manager (منتظم متن) ]]

در کلاس تحليل عملکردي، ما يه کتابي نوشتيم`__enter__`و`__exit__``Timer`类──`contextlib.contextmanager`装饰器 می تواند یک ژنراتور را به یک مدیر زیر تبدیل کند:`yield`قبل از اينکه آماده باشين`finally`块里则是清理代码.

```python
import time
from contextlib import contextmanager


@contextmanager
def timer(label):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label}: {(time.perf_counter() - start) * 1000:.1f} ms")


def parse_label(text):
    try:
        return int(text)
    except ValueError:
        raise ValueError(f"label must be an integer, got {text!r}") from None


with timer("sum of squares"):
    total = sum(i * i for i in range(200_000))

print(parse_label("3"))
try:
    parse_label("cat")
except ValueError as err:
    print("rejected:", err)
```

```text
sum of squares: 9.4 ms
3
rejected: label must be an integer, got 'cat'
```

وقتي که روي دستگاهت مصرف ميکني، تعدادش فرق ميکنه.`except`در جملات باید مشخصی در مورد نوع خاص از نوع غیر معمول که انتظار دارید به دست آورید، به عنوان مثال`ValueError`یا`KeyError`不带异常类型的裸`except:`连 `KeyboardInterrupt`همچنین می شود یک并吞掉، منجر به Ctrl + C نمی تواند از چرخه آن جلوگیری کند. هنگامی که وارد کردن غیرقانونی است، لطفا با اطلاعات واضح از غیر معمول را خارج کنید. اگر می خواهید با استفاده از خود را گزارش اشتباه جایگزین اصلی调用، می توانید اضافه کنید.`from None`

### 7. 类注解、模块与主入口守护员

类型注解(Type Hint) به خواننده بگو یک تابع دریافت چه چیزی、 برگرداندن چه چیزی。 پایتون در زمان اجرا کدهای زمانی نمی خواهد آنها را آزمایش کند؛ حالت حالت کتاپ چکگر (((مانند mypy) خواهد در زمان اجرا قبل از انجام چک٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

```python
from __future__ import annotations

from collections.abc import Iterable, Sequence


def mean(values: Sequence[float]) -> float:
    if not values:
        raise ValueError("mean() needs at least one value")
    return sum(values) / len(values)


def count_tokens(docs: Iterable[str]) -> int:
    return sum(len(doc.split()) for doc in docs)


def main() -> None:
    print(mean([1.0, 2.0, 4.0]))
    print(count_tokens(["the cat sat", "on the mat"]))
    print(mean.__annotations__)


if __name__ == "__main__":
    main()
```

```text
2.3333333333333335
6
{'values': 'Sequence[float]', 'return': 'float'}
```

اضافه شد`from __future__ import annotations`پس از آن، پایتون هر نوع را به عنوان یک بیت ذخیره می کند، همانطور که آخرین خط از output نشان داده شده است.`Sequence` 表示支持`len()`و هر گونه شیری از بازدیدها مانند فهرست یا گروه های موجود؛`Iterable`هرچی که میشه گذاشت رو نشان بده`for`循环的对象── بسیاری از اسناد درسی از `typing`导入同名类型,效果同适用

هر یک`.py`文件都是一个模块 (模块) ⋅当你用`python3 file.py`وقتي که پرونده رو به طور مستقیم اجرا ميکنه، پيتون مياد اون رو نگه داره`__name__`设为 `"__main__"`و وقتی دیگر از این مدل ها وارد آن می شوند،`__name__`则是模块名.                                                                                                                                                                                                                                                            `main()`چون يه نگهبان هست`code/tests/`中的测试才能放心导入 `main.py`و نمی تونم با برنامه نمایش شروع کنم

### 8. 文件、JSON、CSV و排序

`pathlib.Path`استفاده کن`/`拼接路径,并且可以用一次调用读写整个文件──读写文本时请始终显式传入 `encoding="utf-8"`، چون کد گذاری بطور متضاد به سیستم عامل بستگی داره

```python
import csv
import json
import tempfile
from pathlib import Path

rows = [
    {"text": "great movie", "label": 1, "score": 0.93},
    {"text": "boring plot", "label": 0, "score": 0.12},
    {"text": "fine acting", "label": 1, "score": 0.58},
]

with tempfile.TemporaryDirectory() as tmp:
    json_path = Path(tmp) / "reviews.json"
    json_path.write_text(json.dumps(rows, indent=2), encoding="utf-8")
    from_json = json.loads(json_path.read_text(encoding="utf-8"))

    csv_path = Path(tmp) / "reviews.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=["text", "label", "score"])
        writer.writeheader()
        writer.writerows(rows)
    with csv_path.open(newline="", encoding="utf-8") as fh:
        from_csv = list(csv.DictReader(fh))

print(from_json == rows)
print(from_csv[0])

by_score = sorted(rows, key=lambda r: r["score"], reverse=True)
print([r["text"] for r in by_score])
print(max(rows, key=lambda r: r["score"])["text"])
print([r["text"] for r in sorted(rows, key=lambda r: (-r["label"], r["text"]))])
```

```text
True
{'text': 'great movie', 'label': '1', 'score': '0.93'}
['great movie', 'fine acting', 'boring plot']
great movie
['fine acting', 'great movie', 'boring plot']
```

JSON اعداد را به عنوان نوع دیجیتال حفظ می کند، و هر بخش CSV به آن باز می گردد، به طور کلی یک رشته است، بنابراین شما باید هر بخش را به صورت دستی تبدیل کنید.`newline=""`، اين هم همين`csv`官方文档明确给出的要求──

`key=`函数 بازگشت به پایتون در مقایسه با هر عنصر در واقع استفاده از کلید ارزش،`sorted``min`و`max`△ حمایت از آن. △ بازگشت به یک گروه به عنوان یک گروه بندی کلید، ابتدا با ترتیب اول، و غیره در زمان استفاده مجدد از دومین ارزش تصمیم گیری. △ منفی در مقابل باعث می شود که یک دسته بندی بزرگتر در مقابل باشد. △ Python در حال ترتیب استوار است. △ Sort ثابت، عناصر کلیدی در برابر یک گروه بندی باقی می مانند.

### 9. 计数、分组与代器工具

در زیر این دو مدل کتابخانه استاندارد ارائه داده های ساختار و ابزار تولید کننده ای که لیست و لغات معمولی ندارند.

```python
from collections import Counter, defaultdict, deque
from itertools import chain, islice, product

labels = ["cat", "dog", "cat", "bird", "cat", "dog"]
counts = Counter(labels)
print(counts.most_common(2))

positions = defaultdict(list)
for i, label in enumerate(labels):
    positions[label].append(i)
print(dict(positions))

recent = deque(maxlen=3)
for loss in [2.0, 1.5, 1.2, 1.1, 0.9]:
    recent.append(loss)
print(list(recent), round(sum(recent) / len(recent), 3))

print(list(product([0.1, 0.01], [16, 32])))
print(list(chain([1, 2], [3], [4, 5])))
print(list(islice(range(100), 5, 10)))
```

```text
[('cat', 3), ('dog', 2)]
{'cat': [0, 2, 4], 'dog': [1, 5], 'bird': [3]}
[1.2, 1.1, 0.9] 1.067
[(0.1, 16), (0.1, 32), (0.01, 16), (0.01, 32)]
[1, 2, 3, 4, 5]
[5, 6, 7, 8, 9]
```

`Counter`استفاده از فرکانس عناصر قابل محاسبه مانند برچسب یا کلمه`defaultdict(list)`در اولین بازدید از کلید جدید به طور خودکار یک لیست خالی ایجاد می شود، اجازه دهید که چرخه گروه به منطق خالی قضاوت کند.`deque(maxlen=3)`وقتي که عنصر چهارم رو وارد ميکنه، به طور اتوماتيک قدیمی ترين عنصر رو از بين مي برد و به طور تصادفي پنجره ي خروجي تازه اي رو ميسازد`enumerate`در عین حال به هر عنصر و شاخصش می پردازیم.

`product`生成输入的笛卡尔积组合, بسیار مناسب برای جستجوی شبکه های فوق参数;`chain`چند تا از عباراتی را با هم جمع کنید`islice`می توان برای هر代器 (با شامل تولید کننده) قطعه ای انجام داد.`islice`

### 10. چرا چرخه ارقام اینقدر کند است

`dis`模块 می تواند برای یک تابع برای اجرای تمام دستورات رمز و اکران توضیح دهنده چاپ شود.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

از`FOR_ITER`تا به آن قسمت دستور، هر پردازش یک عنصر باید یک بار و یک بار اجرا شود هر بار باید به طور متوسط 10 کلمه ای را اجرا کند.

وقتی که مراحل کمتری به شکل رمز و اکران اجرا می شوند، چرخه سریع تر می شود.`sum``map``zip`این نوع تابع های داخلی با استفاده از زبان C انجام می شوند. بخش های متحرک انجام می شوند تا این تفاوت را در پیتون خالص اندازه گیری کنند. در حالی که بخش های کاربردی واقعی به طور کامل چرخه را به NumPy وارد می کنند.

## 动手实现(بنیادش کنید)

در حال حاضر برای ساخت دوره های بعدی استفاده می شود.`code/main.py`،`code/tests/test_main.py`则对其进行测试――下面的每个代码块都可以独立运行――

### مرحله اول: نوع ثبت و بارنده مجموعه داده

این بارنده فایل CSV یا JSON را به یک ساختار متحد می خواند: از یک مجموعه از ویژگی های浮点 و یک نوع کامل برچسب تشکیل شده است.

```python
import csv
import json
import tempfile
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Record:
    features: tuple[float, ...]
    label: int


def row_to_record(row, names, label_field="label"):
    if label_field not in row:
        raise ValueError(f"row has no {label_field!r} field: {row}")
    if set(row) != {*names, label_field}:
        raise ValueError(f"row fields {list(row)} do not match {[*names, label_field]}")
    return Record(tuple(float(row[name]) for name in names), int(row[label_field]))


def load_records(path, label_field="label"):
    path = Path(path)
    if path.suffix == ".json":
        rows = json.loads(path.read_text(encoding="utf-8"))
    elif path.suffix == ".csv":
        with path.open(newline="", encoding="utf-8") as fh:
            rows = list(csv.DictReader(fh))
    else:
        raise ValueError(f"unsupported file type: {path.suffix!r}")
    if not rows:
        return []
    names = [key for key in rows[0] if key != label_field]
    return [row_to_record(row, names, label_field) for row in rows]


with tempfile.TemporaryDirectory() as tmp:
    csv_path = Path(tmp) / "data.csv"
    csv_path.write_text("x1,x2,label\n1.5,60,1\n1.8,82.5,0\n", encoding="utf-8")
    json_path = Path(tmp) / "data.json"
    json_path.write_text('[{"x1": 1.5, "x2": 60, "label": 1}]', encoding="utf-8")
    print(load_records(csv_path))
    print(load_records(json_path))
```

```text
[Record(features=(1.5, 60.0), label=1), Record(features=(1.8, 82.5), label=0)]
[Record(features=(1.5, 60.0), label=1)]
```

اولین خط تعیین کرد که چه ویژگی و ترتیب دارد.`DictReader`و`json.loads`به عنوان یک سند در یک فایل ترتیب نگه داشتن کلید، و یک سند در یک سند نگه داشتن کلید وارد کردن.`row_to_record`به ترتیب مشخص شده در اولین خط به ترتیب به ترتیب به نام خوانده می شود.`ValueError`، اجازه بده پرونده هاي خراب شده در اولين مرحله به ظاهر بياد`main.py`里还包含 `save_records`، برای نوشتن این دو شکل

### مرحله دوم: تقسیم بندی آموزش/ آزمون

```python
import random


def train_test_split(items, test_fraction=0.2, seed=0):
    if not 0.0 < test_fraction < 1.0:
        raise ValueError(f"test_fraction must be between 0 and 1, got {test_fraction}")
    if len(items) < 2:
        raise ValueError(f"need at least 2 items to split, got {len(items)}")
    order = list(range(len(items)))
    random.Random(seed).shuffle(order)
    n_test = min(max(1, round(len(items) * test_fraction)), len(items) - 1)
    test = [items[i] for i in order[:n_test]]
    train = [items[i] for i in order[n_test:]]
    return train, test


items = list(range(10))
print(train_test_split(items, seed=1))
print(train_test_split(items, seed=1) == train_test_split(items, seed=1))
print(train_test_split(items, seed=2)[1])
print(items)
```

```text
([9, 7, 5, 3, 0, 4, 1, 2], [6, 8])
True
[5, 9]
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
```

`random.Random(seed)`ایجاد یک ژنراتور تصادفی خصوصی است و`random.seed(seed)`تمام ماژول های مشترک را به طور کامل در یک ژنراتور باز می سازیم، بنابراین یک تغییر در سایر کوری ها ممکن است ترتیب شما را تغییر دهد. در کد موجود، 100 فایل در حال تغییر است.`random.seed`96 تا ساخته شده`random.Random`در هنگام نوشتن کد جدید لطفا از ژنراتور خصوصی استفاده کنید.

این تابع در یک لیست شاخص است، بنابراین لیست اصلی وارد شده را تغییر نمی دهد. هر بار همۀ دانه های تصادفی کاملاً یکسان را به دست می آورند. هر دو طرف حداقل یک نمونه را حفظ می کنند، بنابراین کمتر از دو عنصر در لیست خارج می شوند.`ValueError`◊ لطفاً باید ابتدا داده ها را تقسیم کنید، دوباره استاندارد سازی را اجرا کنید و غیره.

### 第3 步:小批量(مینی دسته) تولید کننده

```python
from itertools import islice


def batches(items, batch_size, drop_last=False):
    if batch_size < 1:
        raise ValueError(f"batch_size must be at least 1, got {batch_size}")
    return _batch_iter(iter(items), batch_size, drop_last)


def _batch_iter(iterator, batch_size, drop_last):
    while True:
        batch = list(islice(iterator, batch_size))
        if not batch or (drop_last and len(batch) < batch_size):
            return
        yield batch


print(list(batches(range(10), 4)))
print(list(batches(range(10), 4, drop_last=True)))
squares = (i * i for i in range(7))
print([len(b) for b in batches(squares, 3)])

for epoch in range(2):
    sizes = [len(b) for b in batches(range(10), 4)]
    print(f"epoch {epoch}: {sizes}")
```

```text
[[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]
[[0, 1, 2, 3], [4, 5, 6, 7]]
[3, 3, 1]
epoch 0: [4, 4, 2]
epoch 1: [4, 4, 2]
```

`islice`هر بار از دستگاه هاي نسل بيشترين`batch_size`个元素――`batches`فقط وابسته`iter()`در این صورت، این دو می توانند لیست ها و همچنین فایل ها و تولید کنندگان دیگر را دریافت کنند.`drop_last=True`حتی می تونم این آخرش رو از دست بدم

之所以分成两个函数,是因为生成器函数在第一次调用中`next()`之前一行代码都不会运行―― اگر پارامترهای محکمی را داخل ژنراتور قرار دهید، پس`batches(data, 0)`بدون گزارش خطا بازمی گردد، خطا تا زمانی که چرخه داخلی تمرین تأخیر می شود؛ سطح بیرونی به عنوان تابع معمولی نوشته می شود تا بتواند در حال调用 در لحظه بلافاصله چک کنید.`batches()`، چون ژنراتور فقط ميتونه يه بار داده رو ارائه بده

### 第4 步: ریاضیات و استاندارد سازی در مقیاس

```python
import math


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def mean(values):
    if not values:
        raise ValueError("mean() needs at least one value")
    return sum(values) / len(values)


def std(values):
    mu = mean(values)
    return math.sqrt(sum((v - mu) ** 2 for v in values) / len(values))


def make_standardizer(rows):
    columns = list(zip(*rows))
    means = [mean(c) for c in columns]
    scales = [s if s > 0 else 1.0 for s in (std(c) for c in columns)]

    def standardize(row):
        return [(v - m) / s for v, m, s in zip(row, means, scales, strict=True)]

    return standardize


print(dot([1.0, 2.0, 3.0], [4.0, 5.0, 6.0]))
values = [2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]
print(mean(values), std(values))

train_rows = [(1.0, 100.0), (2.0, 300.0), (3.0, 500.0)]
standardize = make_standardizer(train_rows)
print([[round(v, 3) for v in standardize(r)] for r in train_rows])
print([round(v, 3) for v in standardize((4.0, 700.0))])
```

```text
32.0
5.0 2.0
[[-1.225, -1.225], [0.0, 0.0], [1.225, 1.225]]
[2.449, 2.449]
```

اضافه شد`strict=True`بعد، وقتی دو طول قطر متفاوت باشد،`zip`تا به حال از دستش دادم`ValueError`اگر اضافه نکنه`zip`در پایان سریال کوتاه تر، بدون صدا متوقف می شود و نتایج اشتباه را باز می گرداند.`strict`参数 نیاز به پایتون 3.10 یا نسخه جدید دارد.

`std`از`n`، بنابراین آن را محاسبه می کند که مجموع استاندارد تفاوت، با`statistics.pstdev`یکجام؛ وقتی با نمونه تخمین می زنی میزان انتشار کل بدن بزرگتر است، تقسیمات نیاز به تغییر برای `n - 1`

`make_standardizer`یک بسته بندی: این فقط از تمرینات محاسبه یک بار میانگین و استاندارد تفاوت، و حفظ آنها وجود دارد.`standardize`در میان٬ شما یک تابع را به یک خط تست می گذارید، بنابراین داده های تست هیچ تاثیرگذاری بر آمار نمی گذارد٬ بنابراین استاندارد سازنده آن را به عنوان یک عنصر کوچک می کند٬

### 第5 步:完整运行

`code/main.py`این مجموعه را در یک مجموعه قرار دهید: از دو مجموعه 400 رکورد تولید می کند، به طور جداگانه به CSV و JSON بازخورد و بازخورد می شود؛ سپس مجموعه های آموزش و آزمایش را تقسیم می کند، در مجموعه های آموزش استاندارد سازی را تنظیم می کند و بر اساس هر دسته 48 ماده، انواع کیفیت را محاسبه می کند.

最近质心分类器(近ترین-centroid Classifier) برای هر دسته ذخیره یک条 متوسط ارزش ویژگی در طول، پیش بینی زمانی بازگشت متوسط ارزش در طول از وارد شدن در آخرین دسته بندی.`fit_centroids`هر بار فقط یک دسته از خط ها را اضافه می کنیم، بنابراین همیشه نیازی به خواندن کل تمرین ها در حافظه نیست.`predict`则用带 `key=``min()`找出最近的质心──

```bash
python3 phases/00-setup-and-tooling/13-python-for-ai-engineering/code/main.py
npx tsx phases/00-setup-and-tooling/13-python-for-ai-engineering/code/main.ts
```

```text
Python for AI engineering: a standard-library toolkit
data     400 records, CSV and JSON load back unchanged: True
split    320 train, 80 test, records in both: 0
batches  size 48: [48, 48, 48, 48, 48, 48, 32]
scale    train feature means after standardizing: [0.0, 0.0]
model    nearest-centroid test accuracy: raw 0.86, standardized 0.89
speed    dot product of 200,000 floats, best of 5:
           index loop         6.60 ms
           zip generator      5.93 ms
           map + mul          2.89 ms
memory   peak bytes to sum 100,000 squares:
           list              4,000,616
           generator               472
```

تفاوت مقیاس این دو ویژگی بسیار زیاد است: میزان انتشار ویژگی دوم ده برابر اولین است، بنابراین در ویژگی اولیه آن بر محاسبه فاصله غالب است، که منجر به نرخ دقیق اولیه پایین تر می شود.

### 第6 步: اندازه گیری سرعت و حافظه

```python
import operator
import random
import time
import tracemalloc


def dot_index_loop(a, b):
    total = 0.0
    for i in range(len(a)):
        total += a[i] * b[i]
    return total


def dot_zip(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def dot_map(a, b):
    return sum(map(operator.mul, a, b))


def best_time(fn, *args, repeat=5):
    times = []
    for _ in range(repeat):
        start = time.perf_counter()
        fn(*args)
        times.append(time.perf_counter() - start)
    return min(times)


def peak_bytes(fn):
    tracemalloc.start()
    try:
        fn()
        return tracemalloc.get_traced_memory()[1]
    finally:
        tracemalloc.stop()


rng = random.Random(0)
a = [rng.random() for _ in range(1_000_000)]
b = [rng.random() for _ in range(1_000_000)]
for fn in (dot_index_loop, dot_zip, dot_map):
    print(f"{fn.__name__:15} {best_time(fn, a, b) * 1000:7.2f} ms")

print(peak_bytes(lambda: sum([i * i for i in range(100_000)])))
print(peak_bytes(lambda: sum(i * i for i in range(100_000))))
```

`best_time`گزارش سریع ترین زمان اجرا در چند بار است. سایر برنامه های بعدی در دستگاه فقط زمان اجرا را طولانی می کند، بنابراین حداقل ارزش تنها نزدیک ترین به محاسبه واقعی است.`timeit`همچنین، اسناد 模块 نیز توصیه های مشابهی را ارائه می دهند.

در برنامه های آزمایشی Python 3.11، چرخه شاخص حدود 33 ms، نسخه zip حدود 30 ms است.`map`版本约14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`و`operator.mul`هر عنصر در حال اجرا در C است. تعداد تعداد موجود در آن ها کمتر است.

## 实际应用(استفاده کنید)

### 标准库里的现成版本

اکثر کتاب های شما که به دست نوشته شده است، از طریق آزمایش کامل در کتابخانه های استاندارد پایتون به دست آمده است.

| 你手写的函数 | 标准库版本 | 说明 |
|-----------|------------------|------|
| `mean`, `std` | `statistics.fmean`, `statistics.pstdev` | 测试用例会拿你的实现与它们核对 |
| `dot` | `math.sumprod` | 需要 Python 3.12 或更新版本 |
| `batches` | `itertools.batched` | 需要 Python 3.12 或更新版本，返回元组 |
| `best_time` | `timeit.repeat` | 运行期间还会自动关闭垃圾回收 |
| `peak_bytes` | `tracemalloc` | 同一个模块，还支持快照和按行统计 |

```python
import statistics
import sys

values = [2.0, 4.0, 4.0, 4.0, 5.0, 5.0, 7.0, 9.0]
print(statistics.fmean(values), statistics.pstdev(values))

if sys.version_info >= (3, 12):
    import math
    from itertools import batched

    print(math.sumprod([1.0, 2.0, 3.0], [4.0, 5.0, 6.0]))
    print(list(batched(range(10), 4)))
```

```text
5.0 2.0
32.0
[(0, 1, 2, 3), (4, 5, 6, 7), (8, 9)]
```

本课程支持 پایتون 3.11, بنابراین `main.py`خودم رو تحقق دادم`dot`و`batches` وقتی که Python 3.11 بالا اجرا می شود، این کد فقط اولین خط را چاپ می کند

### 用编译数组完成同样计算

در شما در پایتون  محیط کلاس ساخت خوب مجازی محیط نصب NumPy، به عنوان مثال اجرا `uv pip install numpy`                                                                                                                                                                                                                                                              

```python
import time

import numpy as np

n = 1_000_000
rng = np.random.default_rng(0)
a = rng.random(n)
b = rng.random(n)
a_list, b_list = a.tolist(), b.tolist()

start = time.perf_counter()
slow = sum(x * y for x, y in zip(a_list, b_list))
python_ms = (time.perf_counter() - start) * 1000

start = time.perf_counter()
fast = float(a @ b)
numpy_ms = (time.perf_counter() - start) * 1000

print(f"pure Python {python_ms:8.2f} ms")
print(f"NumPy       {numpy_ms:8.2f} ms")
print(f"difference  {abs(slow - fast):.1e}")
print(a.dtype, a.itemsize, a.nbytes)
```

در دفترچه ی آزمون ما، NumPy زمان کمتری برای 1 ms مصرف می کند، در حالی که نسخه ی خالص پایتون حدود 30 ms است.

تعدادش خیلی سریع تر شده، سه دلیل داره:

- اعداد هر 8 تا را تشکیل می دهند`float64`تعداد ارزش ها در یک بلاک حافظه وجود دارد، و لیست تعداد نقطه ها برای هر عنصر نیاز به یک شاخص 8 بیت اضافه به یک شی 24 بیت شناور دارد.
- 循环运行在已编译的本地代码中:NumPy برای کل بلاک ها فقط یک بار از نوع داده ها بررسی می کند، نه برای یک عنصر ایجاد برای شی های پایتون.
- در مقایسه با ذخیره سازی عدد ارزش NumPy 能利用 SIMD 指令, با یک دستور همزمان پردازش چندین عدد ارزش.

وقتی تعداد بسیار کوچک است، یک بار استفاده از هزینه ثابت NumPy ممکن است بیش از یک چرخه کوتاه پایتون باشد. تمرین 4 می تواند شما را به دست خود در دستگاه خود نشان دهد.

### 广播(بخشاندن)

广播让NumPy 无需在你的代码里写循环就能把不同形的数组组合一起运算――下面的代码干的正是第四步里`make_standardizer`. از زندگی

```python
import numpy as np

X = np.array([[1.0, 100.0], [2.0, 300.0], [3.0, 500.0]])
mu = X.mean(axis=0)
sigma = X.std(axis=0)
Z = (X - mu) / sigma
print(X.shape, mu.shape, Z.shape)
print(Z.round(3))

norms = np.sqrt((X ** 2).sum(axis=1, keepdims=True))
print(norms.shape, (X / norms).shape)
```

```text
(3, 2) (2,) (3, 2)
[[-1.225 -1.225]
 [ 0.     0.   ]
 [ 1.225  1.225]]
(3, 1) (3, 2)
```

NumPy از آخرین ابعاد شروع به مقایسه دو شکل می کند: وقتی دو ابعاد برابر هستند، یا یکی از آنها برای 1 است، آنها قابل قبول هستند؛ طول و عرض پیش رهایی از عدم وجود به عنوان 1 دیده می شود. طول و عرض 1 در طول ابعاد بزرگتر استفاده می شود و NumPy برای این تکرار داده ها نیست.

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

آخرین خط یک خندق بسیار آسان است: شماره گذاری 2 و 3 در مقایسه با 2 و 3 ، که هیچ یک از آنها یکسان نیستند و برای 1 نیز نیستند.`keepdims=True`

## 交付物(شحن آن)

本课交付物为`outputs/prompt-python-review.md`، این یک پیشنهاد بررسی برای پروژه های هوش مصنوعی و داده های پایتون است. به آن در یک فایل یا یک بار متفاوت منتقل می شود، این موضوع با توجه به روش های معمول استفاده و اشتباهات سکوت در این کلاس بحث می کند:

- اشتراک گذاری با متغیر متضمن
- بعد از تموم شدن دوباره توسط عصر دوم دوباره توسط تولید کننده دوباره خوانده شد
- بدون بیکاری تخم یا تنها به تعداد بیکاری تخم های کل جهان بستگی دارد
- 混入 آزمون اطلاعات آماری
- برای اعداد اعداد بزرگ استفاده از چرخه های خالص پایتون

این برای هر مکان مشخص شده، علت و همچنین برنامه های اصلاحی که می تواند به طور مستقیم به آن پیوند داده شود.

## تمرینات

1. 运行 `main.py`در وسط`run_demo(seed=8)`، پیدا کردن خط تغییراتی که در نتیجه تولید رخ می دهد و خط باقی ماندن ، و توضیح اینکه چرا تقسیم بزرگ تغییر نمی کند.
2. با استفاده از پایتون`median(values)`, در لیست طول های عجیب و غریب و طول های偶 استفاده می شود`statistics.median`校验其结果──
3. 编写生成器 `stream_records(path)`، هر بار از CSV 文件中产出一条 `Record` تولید یک فایل حاوی 200،000 行، استفاده نمی شود`tracemalloc`در مقابل`stream_records`با`load_records`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
4. با پاک پایتون و NumPy جدا شده`matvec(matrix, vector)`، استفاده`best_time`اندازه گیری اندازه 4٬64 و 1024 در زمان مصرف، پیدا کردن در دستگاه خود را NumPy چه زمانی تبدیل به سریعتر.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`هر پرونده ای که در حال اجراست`ast.parse`و`ast.walk`, آمار شامل`ast.ListComp``ast.Yield`و`ast.With`تعداد پرونده ها،并与前文表格核对──

### 提示(مسلحات)

**练习 1。**از`code/main.py`导入 `run_demo`، جدا شدن`seed=7`و`seed=8`调用并用 `format_report`印结果―― بستگی به مقدار تولید داده ها دارد، و تقسیم اندازه و اندازه فقط به `n`و`test_fraction`، پس نگه دارين

**练习 2。**در این لیست، عدد عجیب طول می گیرد از عناصر متوسط، عدد عجیب طول می گیرد از دو عنصر متوسط.`[3, 1, 2]`و`[4, 1, 3, 2]`در لیست بالا`statistics.median`در مقابل، هر دو باید مقدار کاملا یکسان را ارائه دهند.

**练习 3。**参考`code/main.py`در وسط`load_records`و منطق حلش را حفظ نکرد، اما به طور منظم تغییر داد.`yield`هر یک`Record`نه اضافه شدن به لیست`save_records`配合 `make_dataset(200_000)`生成测试文件,再对比 `peak_bytes(lambda: load_records(path))`با`peak_bytes(lambda: sum(1 for _ in your_generator(path)))` تولید کننده باید در داخل شی قابل تنظیم مصرف شود، در غیر این صورت`peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。**纯 Python 版本 می توان به `dot`برای مدل به صورت منظم، شماره شماره نسخه به طور مستقیم نوشته شده است`np.array(matrix) @ np.array(vector)`✿ استفاده می کنم`best_time`برای دو نسخه از زمان و اندازه چاپ شده به صورت ورق چاپ شده است؛ در مقابل زمان مصرف، لطفاً نتایج محاسبه آن دو را تایید کنید.

**练习 5。**استفاده کن`Path.read_text`读取每文件,用 `ast.parse`解析语法树,再用 `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`توجه کنید که هر پرونده فقط یک بار محاسبه می شود، زیرا شکل در یک بخش شامل تعداد پرونده ها است.

## 核心术语(شهرهای کلیدی)

| 术语 | 通俗说法 | 准确含义 |
|------|----------------|----------------------|
| 可迭代对象（Iterable） | “能用 for 遍历的东西” | 任何 `iter()` 接受的对象，如列表、文件或生成器 |
| 迭代器（Iterator） | “游标” | 每次调用 `__next__` 返回一个元素、并在结束时抛出 `StopIteration` 的对象 |
| 生成器（Generator） | “懒加载列表” | 由带 `yield` 的函数或生成器表达式创建的迭代器，按需生成元素且只能遍历一次 |
| 推导式（Comprehension） | “单行循环” | 从可迭代对象构造列表、字典或集合的表达式，可附带过滤条件 |
| 闭包（Closure） | “函数里的函数” | 记住了创建它的外层函数作用域中变量的函数 |
| 数据类（Dataclass） | “结构体” | Python 根据带类型注解的字段自动生成 `__init__`、`__repr__` 和 `__eq__` 的类 |
| 上下文管理器（Context manager） | “with 代码块” | 在 `with` 块开始时执行准备逻辑、结束时执行清理逻辑（即便发生异常）的对象 |
| 随机种子（Seed） | “随机数起点” | 伪随机数生成器的初始状态，相同种子会生成完全相同的随机序列 |
| 向量化代码（Vectorized code） | “高速代码” | 把单一操作直接施加到整个数组上，由编译代码执行底层循环的写法 |
| 广播（Broadcasting） | “自动对齐形状” | NumPy 按规则将不同形状的数组通过复用长度为 1 的维度进行组合而不拷贝数据的机制 |

## 延伸阅读( ادامه مطلب)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html):列表、元组、集合、字典与推导式──
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html):作用域、类、代器与生成器──
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): تمام گزینه های آداپتور، شامل`frozen`با`field`
- [collections 文档](https://docs.python.org/3/library/collections.html):`Counter``defaultdict``deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html):`islice``chain``product``batched` و ترکیب و ترکیب آن
- [排序指南](https://docs.python.org/3/howto/sorting.html)::فنگشن کلیدی٬ استقرار و چندفنگشن کلیدی٬
- [timeit 文档](https://docs.python.org/3/library/timeit.html)چگونه زمان مصرف کوده را اندازه گیری کنیم و چرا باید حداقل ارزش را گزارش کنیم
- [random 文档](https://docs.python.org/3/library/random.html):全局生成器`random.Random` نمونه و قابل تکرار بودن
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/):引入`yield`پیشنهاد و طراحی آن
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): کامل شکل تطابق قواعد و طرح
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2):نمایش و عملکرد بالا
