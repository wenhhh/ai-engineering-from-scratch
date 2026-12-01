# 面向 AI 工程的 Python(بايتون لمهندسة الذكاء الاصطناعي)

> معظم الكود في هذا الدروس يستخدم فقط مجموعة صغيرة من أدوات Python المعتادة. قبل أن تعتمد على هذه الأدوات في دروس الرياضيات والنماذج.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 學习目標 (تعليم أهداف)

- 读写课程代码最常用的惯用法,从解包(Unpacking) مع f-string إلى数据类(Dataclass) مع推导式(فهم)
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Share List) 可变默认参数(可变默认参数(Default) ومولد متنفذ(مدول)
-  فقط باستخدام المقاييس المختلفة لتحرير CSV مع JSON 加载器、 ثابتة مع الحجم من وظيفة التقسيم وكذلك الحزمة الصغيرة(مجموعة صغيرة) المولّد
- باستخدام Python 实现点积(dot Product) ≈ متوسط القيمة والمعيارات،并测量其运行速度和内存占用
-  شرح لماذا الدورة البيانية البيانية البيانية بطيئة جدا، وكذلك NumPy 广播(البث) كيفية وضع الدورة في编译代码执行

## مشكلة (المشكلة)

في هذه المرحلة بعد ذلك، تستخدم الدروس في Python لتفسيراً للمبادئ والصيغة المادية.`dataclasses`بالإضافة إلى ذلك ، هناك 187 ملفات تم استخدامها`random.seed`أو أنشأت`random.Random`إذا كنت غير مألوف مع هذه القواعد المعتادة، كنت قد حاولت أن تدرك التعليمات الرياضية، فإن الاهتمام سيتم التقاطها.

هناك بعض العناصر الأخرى التي لا تنشر معلومات خاطئة ، ولكن تقوم بتحساب نتائج خاطئة: اثنين من اسم المتغيرات يمكن أن تشير إلى نفس القائمة ، من خلال إحدى الأسماء تغييرها سوف تغير في نفس الوقت في الآخر ؛ الحفاظ على القيمة المتبقية بين عدة مرات الدعوة ؛ المولّد بعد مرور مرة واحدة سوف تصبح فارغة ، مما يؤدي إلى دورة تدريبية ثانية مرة أخرى ؛ لا تقرأ أي بيانات ، الخسارة ؛ الخسارة ؛ أيضا التشابك غير متحرك.

آخر مشكلة هي السرعة. في دفتر أبحاثنا، تستغرق عدد الفوايات في حلقة Python الطاهرة حوالي 30 ملث ثانية، بينما تستغرق عدد الفوايات في الحساب مع نقطة واحدة أقل من 1 ملث ثانية. تحتاج إلى فهم السبب وراء ذلك، لكي تتمكن من إجراء التفاوض الصحيح بين حلقة الهوائية والحسابات الجماعية.

## مفهوم (المفهوم)

###                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

نحن نستخدم`ast`模块解析了 `phases/*/*/code/`                                                                                                                                                                                                                                                              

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

导入语句 كما يمكن أن ترى أي من المعايير هي الأكثر أساسية.`from __future__ import annotations`أطلقوا، 276 إدخال`dataclasses`.`math`.`random`和 `json`模块分别出现在187、175 和 126 文件;`collections`في 70 ملفاً`itertools`فقط في 4 وثائق تظهر

لا يوجد أي دروس`map()`أو`filter()`، لأن التوصيل قد أكملت هذه الأعمال`sorted`.`min`.`max`أو`.sort`و لم يصل`key=`الملفات المعدنية تزيد عن 140 . هذا الدروس سوف تركز على هذه القائمة على أهم القواعد المعتادة.

### 变量名只是引用对象的引用

في بايثون، التغير هو الإشارة إلى اسم الكائن. اسم. تمنح عملية التشغيل تُضع اسمًا مقيدًا على الكائن، ولا تُنسخ الكائن نفسه. عندما يُشار إلى نفس القائمة، فإن التغييرات التي يتم إجراؤها من خلال اسم واحد تنعكس على اسم آخر.

### قائمة موجودة هي المؤشر ، عدد موجودة هي الرقم

قائمة Python لا تحتوي على قيمة رقمية مباشرة، بل تحتوي على مؤشر، كل مؤشر يتوجه إلى كائن Python كامل.`float`المواد أيضاً يجب أن تكون 24 字节، بالمقارنة، عدد`float64`عدد الجماعات يضع قيمة العدد الأصلية من 8 طوائف في نفس الكتلة المتواصلة في الذاكرة.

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

يجب القيام بكميات كبيرة من العمل على كل عنصر: المفسر يقوم بتنفيذ التعليمات الكودية للخطوط، ويحاول العثور على كل عنصر أولاً على العين، ويحاول فحص نوعي العاملين، ويعيد استخدام وظيفة الفوهة المتعددة، ويحقق طائرة Python جديدة لتحفظ النتائج.

NumPy يستخدم في حلقة الكود المحلية المُعدلة بشكل جيد لتحقيق القيمة الأصلية مباشرة. يقوم بتفريغ نفس الحسابات: فإنه يبحث فقط عن نوع بيانات واحد لكل مجموعة كاملة، ولا يوزع كل عنصر بشكل منفصل على Python على كائن.`(x - mean) / std`، من المكتبة السفلية إلى الدورة التدريبية. تابع وظيفة اليموتور في هذا الصف أيضاً هذه الفكرة. كل وظيفة تقوم فقط بعمل عدد من الحسابات ، وسهولة تحويلها مباشرة إلى عدد واحد بعد ذلك.

### 列表保存全部元素,生成器每次只产出一个

يتم إعداد القائمة بشكل عام قبل تنفيذ الصفحة التالية من الكود. المولد (الجهاز المولد) يقوم فقط باستخدام العنصر التالي عند طلب المولد.

يمكن للجهاز أن يمر مرة واحدة فقط. حتى يصل إلى العنصر الأخير، كل مرة أخرى الطلب يتم إلقاء.`StopIteration`، لذلك الثاني `for`لا يمكن أن تحصل على أي عنصر في كل دورة، لذا يجب أن تقوم بإعادة إنشاء مولد في كل دورة.

لا يوجد عدد كبير من وظائف المولدات في كود الدورة ، ولكن محمولات البيانات في دروس التعلم العميق (Data Loader) كلها تدفقات كتلة قابلة للتنظيم ، لذلك فإن هذا المفهوم يظهر تقريبًا في كل دورة تدريبية.

```figure
s0-list-vs-generator
```

## (الغرف التي تحتاجها)

كل قطعة من هذه القسم يمكن أن تعمل بشكل مستقل.`python3` تنفيذها  مطلوبة من Python 3.11 أو إصدار جديد، أي إصدار نستخدم في دروس التطوير المحيطة.

### 1. √ الحاويات و التفريغ

هناك أربعة حاويات متضمنة في بايثون، لتعرف ما هي المناسبة لكل منهما

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

يظهر هذا المقطع التالي أن القيمة الممنوحة لن تكرر القائمة.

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

الإعلان`[[0] * 3] * 2`في القائمة الخارجية التي تم إنشاؤها هناك اثنين من الإشارات إلى نفس القائمة الداخلية؛ بينما تقديم القائمة سوف تتم لكل سطر لإنشاء قائمة جديدة الداخلية.

解包(Unpacking) يمكن استخدام صف واحد من الكودات لتعطي العناصر في الترتيب العديد من أسماء المتغيرات، وتجمع أسماء المتغيرات من عدد النجوم العناصر المتبقية.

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

عندما لا توجد`dict.get`سأعود إلى القيمة المتبنية`in`成员判断的耗时几乎无关与集合大小.`{batch_size=}`هذا النوع من الكتابة سوف يطبق في نفس الوقت التغيرات والقيمة، والتي نجحت في التجربة.

切片 `a[start:stop:step]`包含 `start`لا يحتوي`stop`, إشارة سلبية تعبر عن عدد القطع من القائمة من نهاية الوضع.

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

推导式 فقط باستخدام خط واحد من التعبيرات يمكن أن تكون من العناصر القابلة للتطور إلى بناء قائمة أو كلمات أو مجموعات، وقراءة مثلما يُعبر عن عبارة عبارة عن عبارة رياضية.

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

末尾的 `if`فقط الاحتفاظ بالعناصر المتطابقة؛`for`يمكن كتابة تعبيرات سابقة كعبارات شروطية`a if condition else b`؛ اثنان `for`تسلسل تنفيذ الحروف هو نفس الحلقة المرتبطة بالمركزين.

圆括号构构造是生成器表达式──在 `sum(s * s for s in scores)`في وسط`sum`كل مرة تُقرأ فيها قيمة مربعة، فـ (بايتون) لن يُبني قائمة وسطية`zip(*matrix)`في وسط، ستارونغ ستقوم بتفريق كل سطر إلى عناصر مستقلة`zip`وضع عناصر من نفس الموقع متزايدة

### 3. 函数、参数与闭包

القيمة الاختيارية تجعل العنصرة تكون قابلة للاختيار ؛ keyword العنصرة في المستخدمة واضحة كتابة اسم العنصرة ؛ العنصرة واحدة فقط في قائمة العنصر`*`سوف تجعل العناصر الخلفية تصبح فقط Keyword-Only Argument)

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

استخدام فقط                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `train(data, 0.1, 3)`مثل هذا الموقع يُرَفّضُ مباشرةً`TypeError`◊调用方必须写 `lr=0.1`، مثل هذه العنصرين العاديين لن يكون لأن الترتيب كتب ضد و غير صوتي لا تردد على خطأ.

        `scale`引用创建中的函数 `factor`-لا، لا، لا`scale`هناك، (بايتون) سوف يبقى هذا`factor` هذه الحفاظ على وظيفة التغيرات المبدعة خارج المستوى يطلق عليها تغلق (غلق) 

`lambda`هو لا يوجد اسم لـ "مظلّة تعبير واحدة" .`key=`参数传入排序和极值函数,第 8 小节会展示具体写法──

Python فقط في تنفيذ`def`语句 عندما يتم استفادة من القيمة المفروضة مرة واحدة، بعد كل مرة تستخدم فيها القيمة المفروضة، يتم استفادة من نفس العبارة.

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

عندما يكون العيار المفرد قائمة أو كلمات أو مجموعات، يرجى وضع القيمة المفردة ل`None`، وخلق كائن جديد داخل المكونات.

### 4. 类与数据类(دراسة المعلومات)

`@dataclass`الديكورات سوف تتم بناء على الفقرات`__init__`.`__repr__`和 `__eq__`‬ ‫إضافة`frozen=True`بعد ذلك، لا يمكن تغيير الكائنات بعد إنشاءها، وبالتالي يمكن أن تكون كحروفية مفتاح أو إدخالها في المجموعة.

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

`field(default_factory=...)`سوف تقوم بتكوين قائمة جديدة لكل حالة، وبالتالي في فئة البيانات، يتم حل مشكلة المشاركة المشتركة المذكورة في القسم الثالث.

特殊方法(魔术方法)把类连接到 Python 语法:`len(ds)`会调用 `__len__`و`ds[2]`会调用 `__getitem__`.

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

حتى لا يوجد تعريف`__iter__`طريقة`list(ds)`في`for`循环也能正常工作: بايثون 会依次使用 0、1、2......去调用 `__getitem__`حتى يلتقي`IndexError`才停下──PyTorch's映射式数据集(خريطة نمط المجموعة) استخدام`__len__`和 `__getitem__`هذان الطرق

### 5. 代器 و مولد

كل ما يمكن أن يُدخل`for`كائنات الدورة هي كائنات قابلة للتغيير`iter()`يمكن أن تأخذ من بينها a 代器 ((Iterator) ،`next()`إذا طلب الجهاز العنصر التالي.`StopIteration`.`for`الدورة ستساعدك على التدوين الذاتي`next()`و قد تلقيت`StopIteration`توقّف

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

函数体内 فقط لتظهر `yield`, هو عمل المولّد. . . عندما تستخدمها , لا تنفذ فترة واحدة من المولّد , بل تعود إلى جسم المولّد .`next()`فقط سأعمل إلى القادم`yield`لم يتوقف هناك`list(gen)`حصلت على قائمة فارغة، لأن أول مرة تمت إستنتاج المولد.

يمكن أن تقوم به مرة واحدة فقط قراءة الملفات على سطر واحد.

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

`read_rows`كل سطر في الملفات التي تم حفظها في الذاكرة، هو واحد في المقابلات السابقة.`read_rows` هنا للحفاظ على مثال بسيط مباشرة باستخدام المقاطع المقطوعة ؛ المقاطع المقطوعة داخل الملفات CSV الحقيقية قد تحتوي على المقاطع ، لذلك 动手实现部分会使用标准库 `csv`模块‬

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

في 64 موقع CPython، هذه القائمة نفسها تقرير حوالي 8 MB، والجهاز المولد فقط حوالي 200 字节.`sys.getsizeof`فقط إحصائيات قائمة إشارات مجموعة من التكلفة، عدد الكائنات نفسها سوف تستغرق أيضا المزيد من الذاكرة.`tracemalloc`قياس القيمة القصوى للحاسة الحقيقية تم استخدامها في دروس التجربة وتحليل الأداء

### 6. 上下文 إدارة مع عادة

`with`语句 سوف تنفذ أولاً إعداد الكود، ثم إعادة تنفيذ الكود المفتاح، ثم تنفيذ التطهير الأخير؛ حتى لو كان الكود المفتاح قد خرج عن النظام الغير طبيعي، فإن الكود المفتاح ما زال يعمل.`open()`الملفات المرجعة هي الملفات التي يتم إغلاقها تلقائياً عند إرجاعها.

في دروس التحليل والتحليل، كتبنا واحدة`__enter__`和 `__exit__``Timer`类。`contextlib.contextmanager`يمكن أن يُحول المُصدر إلى المُصدر المُصدر على متن المُصدر:`yield`قبل أن تكون جاهزة`finally`块里则是清理代码.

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

إنّ الوقت الذي تستغرقه جهازك سيكون مختلفاً`except`يجب أن تكون واضحة في الحروف على نوع المفرد المحدد الذي تتوقعه من القبض على سبيل المثال`ValueError`أو`KeyError`不带异常类型的裸 `except:`连 `KeyboardInterrupt`أيضا سوف تتلاشى، مما يؤدي إلى أن Ctrl + C لا يمكن أن يقطع تحتوي على الدورة. عندما يتم إدخال غير قانوني، يرجى إلقاء مع معلومات واضحة غير عادية. إذا كنت ترغب في استبدال استخداماتك الأصلية باستخدام رسالة خطأ، يمكنك إضافة.`from None`.

### 7. 类注解、模块 مع الحارس المدخل الرئيسي

类型注解(Type Hint) أخبر القارئ وظيفة استلام ما、 عودة ما。 Python في تشغيل المخططات لا تقوم بتجربتها؛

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

إضافة`from __future__ import annotations`بعد ذلك، سوف يقوم Python بتخزين كل نوع من الأنواع إلى خيط، كما أظهرت الصف الأخير.`Sequence` 表示支持 `len()`و أي كائن يزورها (مثل قائمة أو مجموعة) ؛`Iterable`أظهري أي شيء يمكن أن يضعه`for`循环的对象──许多课程文件从 `typing`导入同名类型,效果同适用──

كل واحد`.py`الملفات كلها هي ماكلة`python3 file.py`عندما يتم تشغيل الملف مباشرة، سيتم وضعها في (بايتون)`__name__`设为 `"__main__"`و عندما يُستوردها أحد الطرازين الآخرين`__name__`则是模块名──主入口守卫保证只有直接运行时才调用 `main()`لأن هناك حارس`code/tests/`中的测试才能放心导入 `main.py`و لن ينجح في إطلاق برنامج التفريض

### 8. 文件、JSON、CSV و排序

`pathlib.Path`استخدام`/`拼接路径,并且可以用一次调用读写整个文件──读写文本时请始终显式传入 `encoding="utf-8"`، لأن التعريف المميز يعتمد على النظام التشغيلي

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

JSON سوف تحافظ على الرقم على النوع الرقمي ، بينما كل حلقة من CSV  عودة كلها حروف ، لذلك يجب عليك تحويل يدويا كل حلقة من نوعها ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬`newline=""`، هذا أيضاً`csv`المستندات الرسمية

`key=`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `sorted`.`min`和 `max`تدعم ذلك. تعود المجموعة كـ صفوف أساسية، سوف تستخدم أولاً صفوف القيمة الأولى، والصفوف الأخرى في وقت لاحق، والصفوف الثاني؛ والصفوف السابقة من الصفات السلبية يجعل صفوف العلامات الأكبر من الصفات الأساسية.

### 9. أدوات الحسابات والتنظيمات

توفر هذه المواد المعتدلة المكتبة المعدنية أدوات هيكل البيانات والإعدادات التي لا توجد فيها القائمة والكتابات العادية.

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

`Counter`تستخدم في عدد من العناصر التي يمكن تحديدها مثل العلامات أو الكلمات`defaultdict(list)`في أول زيارة للفتاح الجديد، سوف تقوم بتكوين قائمة فارغة تلقائيا، لتسمح للقسم بالدورة في منطقة الحكم الفارغ.`deque(maxlen=3)`عندما يضع العنصر الرابع، يخرج العنصر القديم تلقائياً، مما يشكّل نافذة التزلج التي تسببت في الخسارة الأخيرة.`enumerate`سأعطى كل عنصر ومؤشر في الوقت نفسه

`product`生成输入的笛卡尔积组合,非常适合超参数网格搜索;`chain`أن نضع عدة أجزاء قابلة للتأثير`islice`يمكن أن يتم استخدام أي جهاز (بما في ذلك المولّد) لتحقيق قطعة.`islice`.

### 10. لماذا دورة القيمة بطيئة جدا

`dis`يمكن طباعة 模块 خارج مفسر لتنفيذ كل وظيفة التعليمات الكودية.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

من`FOR_ITER`إلى القفز مرة أخرى، كل معالجة عنصر يجب أن يمر مرة أخرى  كل مرة القيام بها ضرب تقريبا لتنفيذ 10 条字节码命令(اسم المواصفات المحددة مع Python 版本略有差异) 

عندما يكون عدد قليل من الخطوات في شكل حروف تنفيذ، الدورة تتزايد بسرعة.`sum`.`map`.`zip`هذه الفعاليات الداخلية يتم تنفيذها باستخدام لغة C.

## 动手实现(بنيها)

الآن في بناء الدورات التالية سيتم استخدامها في الجمعيات الأساسية.`code/main.py`،`code/tests/test_main.py`تم إجراء اختبار على كل قطعة من الكود التالية يمكن أن تعمل بشكل مستقل

### الخطوة الأولى: نوع السجلات ومحمول مجموعات البيانات

يضع هذا المحمول CSV أو JSON في بنية موحدة: مجموعة من المكونات من صفات النقاط والعلامة الكاملة.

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

الأول خط قرر اسم الصفة وتسلسلها.`DictReader`和 `json.loads`سوف تحافظ على الترتيب في الملف، بينما الكتب سوف تحافظ على الترتيب لإدخال المفاتيح.`row_to_record`سيتم قراءة هذه الملفات حسب الترتيب الذي تم تحديده على الصف الأول.`ValueError`، دع الملفات الملفية الملفة تظهر في البداية`main.py`里还包含 `save_records`، للكتابة السجلات مرة أخرى في هذه النماذج

### الخطوة الثانية: التدريب / اختبار مجموعة التقسيم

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

`random.Random(seed)`إنشاء هو مولد عدد عشوائي خاص`random.seed(seed)`سوف أعيد وضع كل وحدات المشتركة في مولد المنتج، لذا فإن استخدام واحد في الكتب الأخرى يمكن أن يغير ترتيبك.`random.seed`96 تم إنشاؤها`random.Random`؛ عند كتابة كود جديد، استخدم المولد الخاص.

هذه الوظيفة تُعد قائمة المؤشر، لذلك لن تُغير القائمة الأصلية للدخول. كل مرة يتمّ تخصيص نفس النوع تماماً.`ValueError` يجب عليك أولاً تقسيم البيانات، وإعادة تنفيذ المعايير وغيرها من الخطوات للتعلم من البيانات.

### 第 3 步: 小批量(ميني-بارت) مولد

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

`islice`كل مرة أخرجت فيها أكثر من كل مرة`batch_size`العناصر`batches`فقط يعتمد`iter()`، لذلك فإنه يمكن أن تستقبل قائمة، ويمكن أيضاً استلام الملفات ومولداتها الأخرى. عندما يكون طول الإجمالي ليس عدد الكامل من حجم الجملة، فإن الحزمة الأخيرة تكون أصغر. إذا كان النموذج يتطلب شكلًا ثابتًا للجملة، فيمكن أن يتم إرسالها إلى`drop_last=True`حتى يمكن أن تترك هذا النهاية بقايا المجموعة

之所以拆分成两个函数,是因为生成器函数在第一次调用中`next()`之前一行代码都不会运行── إذا وضعت العناصر في الجيناتور، ثم `batches(data, 0)`سوف لا تظهر خطأ في العودة، الخطأ حتى تتأخر الدورة التدريبية داخلها؛ الطبقة الخارجية كتبت في وظيفة عادية على أن تكون في حالة الدفع في اللحظة الفورية.`batches()`لأن المولد يمكنه تقديم بيانات مرة واحدة فقط

### 第4 步: الرياضيات والمعايير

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

إضافة`strict=True`بعد، عندما اثنين من قطرات طول مختلفة،`zip`سأخرج`ValueError`إذا لم يضيفها`zip`في نهاية المسلسل القصير، توقف الهدوء، ويعود إلى نتائج الخطأ غير المبلغ عنها.`strict`参数需要 Python 3.10 أو إصدار جديد.

`std`إضافة إلى`n`، لذلك فإنه يحسب هو مجموع المعايير الاختلاف ، مع`statistics.pstdev`واحد، عندما تستخدم النموذج لتقدير حجم الانفصال الكلي، تحتاج إلى تغيير`n - 1`.

`make_standardizer`هو مغلقة: فإنه يحسب فقط من خلال التدريب مرة واحدة متوسط القيمة والمعيار الفارق، ويحافظ عليها.`standardize`في وسط، فإنك تطبق نفس الوظيفة على خط الاختبار، وبالتالي فإن بيانات الاختبار لن تؤثر على أي إحصاءات.

### 第5 步: كامل运行

`code/main.py`وضع هذه المجموعات في واحدة: فإنه من اثنين من  تولد 400 条 السجلات، بشكل منفصل حفظها في CSV و JSON وقراءة مرة أخرى؛ ثم تقسيم مجموعات التدريب والاختبار، وتكييف المعياريات على مجموعات التدريب، ومحاسبة كل مجموعة 48 条 كل نوع من الجودات.

最近质心分类器(قرب مركز الدوائر Classifier) للحصول على كل فئة حفظ 条平均值特征向量,预测时返回平均值向量离输入最近的那个类别──`fit_centroids`كل مرة فقط أضيف مجموعة من الخطوط، لذلك لا حاجة إلى دائما أن تقرأ كل التدريبات في الذاكرة.`predict`则用带 `key=``min()`找出最近的质心──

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

اختلاف الحجم في هذه الخصائصين كبير جدا: الخصائص الثانية هي درجة الانفصال عشرة أضعاف الأولى، لذلك في الخصائص الأصلية أنها تتحكم في حساب المسافة، مما يؤدي إلى انخفاض معدل التوصل الأصلي.

### 第6 步: قياس السرعة والحفظ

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

`best_time`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `timeit`وقدم المستندات المكتوبة نفس النصيحة.

في إطار إدارة Python 3.11 ، تستغرق حلقة المؤشر حوالي 33 ms ، و نسخة زيب تستغرق حوالي 30 ms ،`map`版本约14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`和 `operator.mul`كانت C 实现, كل عنصر يدير أدوات كود إرشادات أقل كثيرا.

## 实际应用(استعمل ذلك)

### 标准库里现成版本

معظم كتبك التي كتبتها يدوياً، في كتيبه المعايير، تم اختبارها بشكل كامل.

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

هذا الدور يدعم Python 3.11, لذلك `main.py`لقد تحقق نفسي`dot`和 `batches`عندما يبدأ تشغيل Python 3.11، فإن هذا البرنامج سيتم طباعة الخط الأول فقط.

### 用编译数组完成同样计算

في دراستك في بيثون  البيئة بناء جيد في بيئة افتراضية تثبيت NumPy، على سبيل المثال تنفيذ `uv pip install numpy`                                                                                                                                                                                                                                                              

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

في دفتر أوراق اختبارنا، تستغرق عدد البيانات أقل من 1 ms، بينما نسخة بيثون النقي حوالي 30 ms.

هناك ثلاثة أسباب:

- عدد الصفحات لكل 8 字节`float64`هناك قيمة قريبة من وجودها في كتلة من الذاكرة، بينما تحتاج قائمة العدد العائمة لكل عنصر إلى مؤشر 8 خيارات إضافة إلى شيء عائم 24 خيارات.
- 循环运行在已编译的本地代码中:NumPy لجميع مجموعة من الكتائب فقط تحقق من نوع البيانات مرة واحدة، وليس لعنصر واحد لإنشاء Python للكائن.
- مقارنة قيمة الاحتفاظ بها NumPy 能利用 SIMD 指令, باستخدام إرشاد واحد معالجة العديد من القيم الاحتفاظ بها في نفس الوقت.

عندما تكون الحجم صغير جداً، فإن استخدام عدد (NumPy) في وقت واحد قد يتجاوز دورة (Python) قصيرة.

### 广播(الاعلانات)

广播让NumPy 无需在你的代码里写循环就能把不同形状的数组组合一起运算――下面这段代码干的正是第四步里`make_standardizer`-أجل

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

يُقارن NumPy من الاولى إلى الاولى بشكل متقدم اثنين من الأشكال: عندما يكون الاولى أو الاولى متوافقة مع الاولى، فهي متوافقة مع الاولى.

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

آخر خط هو خندق من الصعب الوقوف عليه: عدد وضع آخر 2 و 3 مقابل، لا يزال لا يوافق ولا ل 1. عندما تقوم بتقديم التخفيضات) وإعداد إعادة وتحويل الحجم الأصلي، يرجى الاحتفاظ به`keepdims=True`.

## 交付物(شحن ذلك)

本课交付物为 `outputs/prompt-python-review.md`، هو نصيحة مراجعة لمشروعات الذكاء الاصطناعي والبيانات Python كود. إعطائها في ملف أو مرة أخرى مختلفة ، فإنه يتعامل مع الممارسات العادية التي تمت دراستها والخطأ الصامت لتفحص المشكلة:

- 共享引用与可变默认参数
- بعد أن انتهت ، تم إعادة تشغيلها في عصر آخر
- لا تحمل بذور عشوائية أو تعتمد فقط على عدد عشوائي من البذور في جميع أنحاء العالم
- المشترك في إحصائيات المجموعة
- لعدد كبير من الأعداد تستخدم طوائف Python

سوف تجد كل مكان و سبب و إصلاحات يمكن لصقها مباشرة.

## 练习(تمارين)

1. 运行 `main.py`وسط`run_demo(seed=8)`، ومعرفة التغيرات التي تحدث في النتائج المخرجة والحفاظ على الصفوف التي لا تتغير ، وتفسير لماذا تقسيم الكبيرة لا تتغير.
2. باستخدام Python فقط`median(values)`، في قائمة الطول العادي والطول المتكرر`statistics.median`校验其结果──
3. 编写生成器 `stream_records(path)`, كل مرة من CSV 文件中产出一条 `Record` إنشاء ملف يحتوي على 200،000 صف، ومستخدم `tracemalloc`بالمقارنة`stream_records`مع`load_records`أعلى قيمة الحفاظ عليها
4. 分別使用纯 Python 和 NumPy 编写 `matvec(matrix, vector)`, استخدام`best_time`أرقام القياس 4⁄64 و 1024 و 1024، تحديد عدد الأرقام على آلةك
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`كل ملف يعمل`ast.parse`和 `ast.walk`, الإحصاءات`ast.ListComp`.`ast.Yield`和 `ast.With`عدد الملفات،并与前文表格核对──

### 提示(معلومات)

**练习 1。**من`code/main.py`导入 `run_demo`, تفرق`seed=7`和 `seed=8`调用并用 `format_report`印結果── يعتمد على تغير قيمة البيانات المنتجة، والتنظيم يعتمد فقط على `n`和 `test_fraction`لذا لا تتغير

**练习 2。**أولاً على الترتيب المرتبة، العدد العادي من العنصر الوسطى، والعدد العادي من العنصر الوسطى من العنصر الوسطى.`[3, 1, 2]`和 `[4, 1, 3, 2]`على قائمة`statistics.median`على النقيض، يجب أن يعطي كل منهما قيمة عددية متطابقة تماما.

**练习 3。** المرجح `code/main.py`وسط`load_records`و لا يحتفظون بحل منطقها، ولكن يتغيرون`yield`كل واحد`Record`بدلاً من إضافة إلى القائمة..`save_records`配合 `make_dataset(200_000)`生成测试文件,再对比 `peak_bytes(lambda: load_records(path))`مع`peak_bytes(lambda: sum(1 for _ in your_generator(path)))`يجب أن يتم استهلاك المولد في داخل الكائن المستخدم، وإلا`peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。**纯 Python 版本可以以 `dot`لأجل نموذج لتنفيذ، النسخة`np.array(matrix) @ np.array(vector)`. . .`best_time`وذلك في حال تم إصدار نسختين من النسخة وطباعةها على حسب الحجم في المخططات؛ وذلك قبل أن يتم التأكد من أن نتائج الحسابات المتطابقة بينهما تتفق مع الوقت المستهلك.

**练习 5。**استخدام`Path.read_text`读取 كل الملف، استخدام `ast.parse`解析语法树,再用 `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断 whether contain a certain class of elements.                                                                                                                                                                                                                                                          

## 核心术语(شروط مفتاحة)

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

## 延伸阅读(تعالي القراءة)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html):列表、元组、集合、字典与推导式──
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html):作用域、类、代器与生成器──
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): جميع اختيارات المعدات، بما في ذلك`frozen`مع`field`.
- [collections 文档](https://docs.python.org/3/library/collections.html):`Counter`.`defaultdict`.`deque`及其他 نوع الحاويات
- [itertools 文档](https://docs.python.org/3/library/itertools.html):`islice`.`chain`.`product`.`batched` وتكوينها وتركيبها
- [排序指南](https://docs.python.org/3/howto/sorting.html):مهمة رئيسية 稳定排序以及多键排序──
- [timeit 文档](https://docs.python.org/3/library/timeit.html)كيفية قياس وقت التلفزيون، ولماذا يجب تقديم الحد الأدنى للقيمة
- [random 文档](https://docs.python.org/3/library/random.html):全局生成器`random.Random`مثلة مع قابلية التأثير
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/): إدخال`yield`مقترحات وتحركات تصميمها
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): كاملة الشكل مطابقة قواعد مع شكل
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2):مصممة عدد المجموعات وارتفاع أداءها
