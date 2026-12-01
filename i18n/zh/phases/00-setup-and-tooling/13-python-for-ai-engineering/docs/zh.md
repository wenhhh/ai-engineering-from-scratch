# 面向人工智能工程的Python (人工智能工程的Python)

> 在数学和模型课程上,首先掌握这个工具.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 学习目标 (学习目标)

- 读写课程代码最常用的惯用法,从解包 (解包) 解包 (解包) 解包 (解包) 和f-string 到数据类 (数据类) 解导式 (推导式) 解读
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(共享列表) 可变默认参数(可变默认参数) 默认) 与耗尽的生成器(生成器)
- 仅使用标准库编写CSV和JSON加载器,固定随机种子的分分函数以及小批量(迷你批量) 生成器
- 使用纯Python 实现点积(点产品) 均值与标准差,并测量其运行速度和内存占用量
- 解释为什么纯Python 数值循环很慢,以及NumPy 广播(广播) 如何把循环放进编译代码执行

## 问题问题问题

在本阶段之后,课程使用了纯Python来解释数学原理和模型结构. 在课程的541个Python文件中,有276个文件被导入.`dataclasses`另外,已有187份文件调用.`random.seed`创建了`random.Random`语法细节拖住语法细节拖住语法细节拖住语法

字符串还有一些不会抛出错误信息的行为,但会计算错误结果:两个变量名称可能指向同一列表,通过其中一个变量名称修改就会同时改变另一个;默认参数将在多次调用之间保留上次值;生成器在遍历一次后就会变为空的,导致第二次训练轮次 (代) 不读到任何数据,损失 (损失) 也纹丝不动.

最后一个问题是速度. 在我们的测试笔记本上,在一百万个浮点数量中,纯 Python 循环执行耗时约30毫秒,而 NumPy 计算和一个积分点的耗时不到1毫秒.

## 概念:概念

### 课程代码都在使用什么

我们使用`ast`模块解析了`phases/*/*/code/`下一页统计至少曾经使用过各语言特征文件的全部541个Python文件.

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

导入语句同样可以查看哪些标准模块最核心.`from __future__ import annotations`开头,276个导入了`dataclasses`,我知道.`math`,我知道.`random`和 `json`模块分别出现在187、175 和126个文件中;`collections`现在有70份文件,`itertools`只有4个文件中出现.

没有任何课程调用`map()`或`filter()`由于推导式已经完成了这些工作.`sorted`,我知道.`min`,我知道.`max`或`.sort`并传入`key=`参数文件超过140个. 本课程将重点放在这些列表中最前列的惯例.

### 变量名只是对象的引用

在Python中,变量是指对象的名称 (名) 赋值操作将一个名称绑定到对象上,不会复制对象本身.当两个名称指向同一列表时,通过任一名称所做的修改都会反映在另一个名称上.数字,字符串和元组不可变.因此,这条规则不会给它们带来意外;列表,字典和集合可变.

### 列表存储是指针,数组存储是数字

字符串列表并不是直接存储数值,它存储指针,每个指针指向一个完整的字符串对象. 在64位CPython上,每个指针占有8字节,而每个指针指向一个完整的字符串对象.`float`象征还需要占24字节;相比之下,数量`float64`数组会把原始8字节数值紧紧存放在同一块连续内存中.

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

遍历列表循环在每个元素上必须做大量的工作:解释器逐条执行字节码指令,对每个元素先顺序指针找到对象,检查两个操作数的类型,重新调用浮点乘法函数,并创建一个新的Python浮动对象保存结果.

NumPy则在编译好的本地代码循环中对原始数值进行直接的算术运算:它对整个块数组只检查一次数据类型,也不会单独分配每个元素给Python对象.`(x - mean) / std`根据本课程中的向量函数也遵循这一思想. 每个函数只做一个数组运算,方便你日后直接替换成单个数组调用.

### 列表保存全部元素,生成器每次只产生一个

列表推导式将在下一行代码执行之前把所有元素一次构建出来;生成器 (生成器) 则只在调用方请求下一个元素时计算那个元素――列表占用的内存随着元素数量的线性增长而生成器的内存占用不管处理多少条数据都几乎保持不变――

发电器只能经过一次. 直到最后一个元素,每次再请求都会被抛出.`StopIteration`现在,我们要做什么?`for`循环穿过它时不会得到任何元素. 训练代码每一个时代都会读取一次数据集,因此必须在每个时代重建一个生成器.

带产量生成器函数在课程代码中不多,但深度学习课程中的数据加载器 (Data Loader) 是可代代的批次流,因此这个概念几乎出现在每个训练循环中. 下图展示了两个方法处理相同的八行数据时差异.

```figure
s0-list-vs-generator
```

## 你需要的语法)

在本节中每个代码块都可以独立运行.`python3`执行即可. 代码块需要Python 3.11或更新版本,即我们在开发环境课中安装的版本.

### 1. 价值,容器和解包

字thon有四种内置容器, 需要确定它们适合的场景.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

下面的代码显示赋值不会复制列表.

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

表达式`[[0] * 3] * 2`建立的外层列表中有两个指向同一层列表的引用;而推导列表会为每一行创建新的内层列表而使用列表构建矩阵,因此请使用推导式写法――

解包(解包) 可以用一行代码赋予序列中的元素多个变量名称,带星号的变量名称会收集剩余元素――f-string 则可以将表达式的值嵌入字符串中,也可以在冒号后面附带格式说明符――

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

当关键不存在时,`dict.get`返回默认值.`in`成员判断的耗时几乎与集合大小无关.`{batch_size=}`这种写法会同时打印变量名和值,调试时非常顺利.

切片 `a[start:stop:step]`包含`start`而不包含`stop`负索引表示从末尾倒数――列表切片会生成一个新的列表,因此对大列表做切片会复制其中的所有指针――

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

推导式只用一个行表达式就能从可代的对象构建列表,字典或集合,读起来就像它表达的数学公式一样.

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

末尾的`if`仅保留符合条件的元素;`for`前面表达也可以写成条件表达`a if condition else b`两个`for`子句的执行顺序与两层嵌套循环完全相同.

圆括号构造是生成器表达式.`sum(s * s for s in scores)`在中,`sum`每次只读一个平方值,Python 不会构建中间列表.`zip(*matrix)`中,星号将把每一行分成独立参数传进,再通过`zip`让相同位置的元素配对起来.

### 3. 函数、参数与闭包

默认值使参数变成可选参数;关键字参数在调用时显然写出参数名;参数列表中的单独一个.`*`让它后面的参数变成了仅限关键字参数 (仅限关键字参数)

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

使用仅限关键字参数后,像`train(data, 0.1, 3)`这样的位置传参会直接抛出`TypeError`调用方必须写`lr=0.1`这样两个数值参数不会因为顺序写反而不响应地传错.

内层函数`scale`引用创建的函数中`factor`只是要`scale`现在,Python会一直保留这个.`factor`△这种记住外层创始人变量的函数称为闭包 (闭包) △后面动手实现中的标准化器就用闭包来保存训练集统计量.

`lambda`是没有名字的单式表达函数.`key=`参数传入排序和极值函数,第8 小节会展示具体写法──

 Python 只在执行`def`语句时对默认参数求值一次,之后每次使用默认参数调用得到的都是同一个对象.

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

当默认参数应该是列表,字典或集合时,请一律把默认值设为`None`并且在函数体内创建新对象.

### 4. 类与数据类 (数据类)

`@dataclass`装饰器会根据带类型注解的字段自动生成`__init__`,我知道.`__repr__`和 `__eq__`加上`frozen=True`后,对象创建后就不可修改,因此可以作为字典键或放入集合.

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

`field(default_factory=...)`为了每个实例,单独创建一个新的列表,从而在数据类内部解决了第3节所提到的共享默认对象陷.

特殊方法 (魔术方法) 把类连接到 Python 语法:`len(ds)`会调用`__len__`现在,`ds[2]`会调用`__getitem__`,我知道.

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

即使没有定义`__iter__`方法,`list(ds)`里里`for`循环也能正常工作:Python 会依次使用0、1、2......去调用`__getitem__`直到我遇到`IndexError`才停下――PyTorch的映射式数据集 (图像类数据集) 使用的正是`__len__`和 `__getitem__`这两种方法.

### 5. 代器与生成器

任何人都能放进来.`for`循环的对象都是可代的对象 (可代的对象).`iter()`现在,我们可以从中拿出一个代器.`next()`则向代器请求下一个元素.`StopIteration`,我知道.`for`循环会帮助你自动调用`next()`他遇到了`StopIteration`时停下来.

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

函数体内只要出现`yield`,它就是生成器函数.调用它时函数体一行也不会立即执行,而是返回一个生成器对象.每次调用.`next()`才会运行到下一个`yield`暂停在那里.`list(gen)`得到空格列表,正因为第一次已经把生成器耗尽了.

发动机可以一次只读一行文件.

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

`read_rows`每次只保留在内存中的文件,`read_rows`为了保持示例简短直接使用逗号切分;真实CSV文件的带引号字段内部可能包含逗号,因此动手实现部分会使用标准库`csv`模块──

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

在64位CPython上,这个列表本身的报告约8MB,而生成器只有大约200字节.`sys.getsizeof`只有统计列表指标数组的开销,整数对象本身也占据更多内存.`tracemalloc`测量真实的内存峰值我们已经在调试和性能分析课程中使用过它.

### 6. 上下文管理器与异常

`with`语句会先执行准备代码,再执行主体代码,最后执行清理代码;即使主体代码抛出异常,清理代码也会继续运行.`open()`返回文件的对象是一个将在退出时自动关闭文件的上下文管理器 (上下文管理器) :))

在调试与性能分析课中,我们写了一个带有`__enter__`和 `__exit__`的`Timer`类:`contextlib.contextmanager`装饰器可以把一个生成器变成同款上下文管理器:`yield`之前是准备代码,`finally`块里则是清理代码.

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

你机器上的时间用量会有所不同.`except`句中要明确写你预期捕获的具体异常类型,例如`ValueError`或`KeyError`带异常类型的裸体`except:`连 连`KeyboardInterrupt`输入不合法的时,请抛出有清晰信息的异常;如果你想用自己的报错替代原始调用,可以添加`from None`,我知道.

### 7. 类型注解、模块与主入口守护

类型注解(类型提示) 告诉读者一个函数接收什么、返回什么──Python 在运行代码时不会校验它们;静态类型检查器(如 mypy) 将在运行前进行检查──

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

加上`from __future__ import annotations`后,Python 会把每个类型注解保存为字符串,就像最后一行输出所示的那样.`Sequence`表示支持`len()`和索引访问的任何物体 ((如列表或元组);`Iterable`表示任何能放进的东西`for`循环的对象.`typing`导入同名类型,效果同样适用.

每个`.py`文件都是一个模块 (模块)`python3 file.py`直接运行文件时,Python会把它.`__name__`设为`"__main__"`其他模块被导入时,`__name__`则是模块名. 主入口保险保证只有直接运行时才调用.`main()`因为有这个守护者,`code/tests/`中的测试才能放心导入`main.py`没有任何可能的演示程序.

### 8. 文件、JSON、CSV 与排序

`pathlib.Path`用`/`拼接路径,并且可以使用一次调用读写整个文件.`encoding="utf-8"`默认编码取决于操作系统.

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

 JSON 将数字保留为数字类型,而 CSV 返回的每个字段都是字符串,因此你必须手动转换每个字段类型──打开 CSV 文件时请添加`newline=""`这也是`csv`官方文档明确给出的要求.

`key=`函数返回Python 在比较每个元素时真正使用的键值,`sorted`,我知道.`min`和 `max`都支持它──返回元组作为排序键时,会先按第一个值排序,相等时再使用第二值决胜;前面的负号让较大的标签排排序在前面── Python 的排序是稳定排序(稳定排序),键值相等元素将保持原有的相对顺序──

### 9. 计数,分组和代器工具

下面的两个标准库模块提供了普通列表和字典没有的数据结构和代码工具.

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

`Counter`用于统计可哈希元素的频率;`defaultdict(list)`在第一次访问新键时会自动创建空清单,让分组循环省去判断空逻辑;`deque(maxlen=3)`插入第四个元素时,将最旧的元素自动挤出,恰恰形成最近损失的滑动窗口;`enumerate`它们同时给出每个元素及其索引.

`product`生成输入的笛卡尔积组合,非常适合超参数网格搜索;`chain`把多个可代的对象首尾拼接起来;`islice`可以对任何代器 (包括生成器) 进行切片.`islice`,我知道.

### 10. 为什么数值循环如此慢

`dis`模块可以打印出解释器执行所有字节码指令的函数.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

从`FOR_ITER`到跳回它的命令,每处理一个元素必须一次又一次每一次加大约要执行十条字节码命令具体命令名称随着Python版本略有差异)

当执行的步骤越少,循环越快.`sum`,我知道.`map`,我知道.`zip`这类内置函数都是用C语言实现的. 动手实现的部分将在纯Python中测量这种差异,而实际应用的部分将整个循环放入NumPy.

## 动手实现(建立它)

现在来构建后续课程将使用的基础组件.`code/main.py`没有任何`code/tests/test_main.py`则对其进行测试. 下面的每个代码块都可以独立运行.

### 第1步:记录类型和数据集装载器

这个加载器将CSV文件或JSON文件读入一个统一的结构:由浮点特征构成的元组和一个整体标签.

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

第一行决定了特征名称及其顺序.`DictReader`和 `json.loads`由于JSON标准本身不规定对象键的顺序,`row_to_record`根据第一行确定的顺序逐一按名读取.缺少标签,缺少或多余特征以及未知文件类型都直接抛出带有说明的.`ValueError`让损坏的数据文件在最早的时间里被曝光.`main.py`里还包含`save_records`为了记录这两种形式.

### 第2步:固定随机种子的训练/测试集分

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

`random.Random(seed)`创建是私有随机数生成器;`random.seed(seed)`现在,我们将重置所有共享模块的全局生成器, 于是,在其他库里,一个调用就可能改变你的随机序列.`random.seed`创建了96个`random.Random`在编写新代码时请使用私有生成器.

这个函数打乱是索引列表,因此不会修改传输的原始列表.`ValueError`△请务必先划分数据,再执行标准化等将从数据中学习的步骤. 我们已经在调试和性能分析课程中看到,训练集和测试集存在重叠,导致测试分数虚高.

### 第3步:小批量(迷你批量) 生成器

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

`islice`每次从代器中得到最多的东西`batch_size`个元素.`batches`只有依赖`iter()`总长度不算批次大小的整数倍,最后批次会较小;如果模型要求固定的批次形状,传入`drop_last=True`现在,我们可以放弃这个最后的残余批次.

之所以分成两个函数,是因为生成器函数在第一次调用.`next()`如果把参数试验放进生成器内部,那么`batches(data, 0)`会无报错地返回,错误直到训练循环内部才会延迟爆发;外层写成普通函数就能在调用时刻立即检查参数――每个时代循环中必须重新调用一次.`batches()`由于生成器只能提供一次数据.

### 第四步:向量数学与标准化器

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

加上`strict=True`后,当两个向量长度不同,`zip`现在就会抛弃`ValueError`如果不加它,`zip`在较短序列结束时, 无声停下来, 回复不报错误结果.`strict`参数需要Python 3.10或更新版本.

`std`除了`n`由于这种情况,`statistics.pstdev`一致;当你使用样本估计更大的总体分离程度时,分母需要改变为`n - 1`,我知道.

`make_standardizer`是一个结局:它只从训练中计算一次平均值和标准差,并将它们保持存在.`standardize`中――你将同一个函数应用到测试行上,这样测试数据不会影响任何统计量――常量特征列的标准差别为0,因此标准化器将其缩小因子设为1.

### 第五步:完整运行

`code/main.py`把这些积木串放在一个上:它从两个中生成400条记录,分别保存为CSV和JSON再读回来;然后分开训练集和测试集,在训练集上适合标准化器,并根据每个批量48条计算各类质量.

最近质心分类器 (最近中心类型分类器) 为每个类别保存一条平均值特征向量,预测时返回平均值向量离输入最近的那个类别──`fit_centroids`每次只加上一批行,因此永远不需要把整个训练集成都读到内存中;`predict`则用带`key=`的`min()`找出最近的质心.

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

这两个特征的尺度差异极大:第二个特征的分离程度是第一个的十倍,因此在原始特征上它主导了距离计算,导致原始准确率较低.

### 第6步:测量速度与内存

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

`best_time`报告是多次运行中最快的一次. 机器上的其他后台程序只会延长运行时间,因此最小值才是最接近实际计算开销的.`timeit`模块的文档也提出了类似的建议.

在 Python 3.11 的测试笔记本上,索引循环耗时约33ms,zip 版本耗时约30ms,而`map`版本约14 ms──三者执行的算法完全相同,`map`版本更快是因为`map`和 `operator.mul`已实现,每个元素运行的字节码指令少得多――内存数字也复现了前文的对比图:列表约4MB,而生成器不到1 KB――

## 实际应用 (使用它)

### 标准库里的现成版本

你刚才手写的绝大多数积木,Python 标准库都经历过充分的测试现实实现.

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

本课程支持Python 3.11,所以`main.py`实现了自己.`dot`和 `batches`在 Python 3.11 上运行时,这个代码只会打印第一行.

### 用编译数组完成同样的计算

在你在Python 环境课程建立良好的虚拟环境中安装NumPy,例如执行`uv pip install numpy`△本课的代码与测试本身不依赖于它.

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

在我们的测试笔记本上,NumPy 耗时不到1ms,而纯 Python 版本约是30ms.

现在,我知道,

- 数组把每个占 8 字节的原始`float64`数值紧紧存在于内存块中,而浮点数列表对每个元素都需要一个8字节指针加上一个24字节的浮点对象.
- 循环运行在已编译的本地代码中:NumPy对整个块数组只检查一次数据类型,不为单个元素创建Python对象.
- 相邻存储的数值让NumPy 能利用 SIMD 指令,同时使用一条指令处理多个数值.

当数组非常小时,调用一次NumPy的固定开销可能超过一个简短的Python循环――练习4会让你亲手测试在你的机器上NumPy何时开始反超――

### 广播(广播)

广播让NumPy 无需在你的代码里写循环就能把不同形状的数组组合一起运算. 下面的代码干的正是第四步.`make_standardizer`活着的.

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

比比较两个形状:当两个维度相等,或者其中一个为1,它们是兼容的;缺失的前导维度一律视为1――长度为1的维度将沿着更大的维度方向复制,并且比不会为此复制数据――

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

最后一行是个极易踩的坑: 编号: 把最后的2和3对比,两者既不相等也不为1――当你按行做归约 (Reduction) 并且准备再和原数组运算时,请务必保留`keepdims=True`,我知道.

## 交付物品(运输它)

本课交付物为`outputs/prompt-python-review.md`给它传输到一个文件或一次不同的,它会对待本课程的习惯和默默错误来查询问题:

- 共享引用与可变默认参数
- 耗尽后又被第二个时代重新读取的生成器
- 不带随机种子或只依赖于全局种子随机数量调整
- 混入了测试集信息的统计量
- 对于大型数值数组使用纯 Python 循环

它会给出每个地方一个位置,一个原因以及一个可以直接贴的修复方案.

## 练习(练习)

1. 运行`main.py`中中 `run_demo(seed=8)`找出输出结果中发生变化的行程和保持不变的行程,并解释为什么分别大小没有变化.
2. 纯粹使用Python编写`median(values)`在奇数长度和偶数长度列表中使用`statistics.median`校验其结果――
3. 编写生成器`stream_records(path)`报道,每次从CSV文件中产出一条`Record`◎生成包含200,000 行文件,并使用`tracemalloc`对于`stream_records`与`load_records`记忆峰值
4. 分别使用纯Python和NumPy编写`matvec(matrix, vector)`用`best_time`测量尺寸4、64和1024的耗时, 找出在你的机器上数量何时变得更快.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`下的每一个文件运行`ast.parse`和 `ast.walk`统计包含`ast.ListComp`,我知道.`ast.Yield`和 `ast.With`文件数,并与前文表格核对.

### 提示(提示)

**练习 1。**从`code/main.py`导入`run_demo`分别的`seed=7`和 `seed=8`调用并使用`format_report`印制结果――依赖随机数据生成的值会变化,而分类大小只取决于`n`和 `test_fraction`让我们保持不变.

**练习 2。**偶数长度取两个元素的平均值.`[3, 1, 2]`和 `[4, 1, 3, 2]`等列表上与`statistics.median`相比之下,两者必须提供完全相同的数值.

**练习 3。**参考`code/main.py`中中 `load_records`并保留了其解析逻辑,但改为逐条.`yield`每个`Record`而不是添加到列表.`save_records`配合`make_dataset(200_000)`生成测试文件,再对比 `peak_bytes(lambda: load_records(path))`与`peak_bytes(lambda: sum(1 for _ in your_generator(path)))`△生成器必须在可调用对象内部消耗,否则`peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本.

**练习 4。**纯Python版本可以以`dot`为模板逐行调用,NumPy 版本则直接写`np.array(matrix) @ np.array(vector)`用`best_time`为两种版本计时并按尺寸打印成表格行; 在比较耗时前请先确认两种计算结果一致.

**练习 5。**用`Path.read_text`读取每份文件,用`ast.parse`解析语法树,再使用`any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断是否包含某种类节点. 注意每个文件只计一次,因为概念中的表格统计是文件数.

## 核心术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)列表,元组,集合,字典与推导式
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html)作用域类 代器与生成器
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html)装饰器的全部选项,包括`frozen`与`field`,我知道.
- [collections 文档](https://docs.python.org/3/library/collections.html)其他:`Counter`,我知道.`defaultdict`,我知道.`deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html)其他:`islice`,我知道.`chain`,我知道.`product`,我知道.`batched`及其组合配方
- [排序指南](https://docs.python.org/3/howto/sorting.html)关键函数、稳定排序以及多键排序──
- [timeit 文档](https://docs.python.org/3/library/timeit.html)如何测量小段代码耗时以及为什么应报告最小值
- [random 文档](https://docs.python.org/3/library/random.html)总局生成器`random.Random`实例与可复现性
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/)引入`yield`提案及其设计动机
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html)完整形状匹配规则与示意图
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2)许多数组的设计及其高性能成因.
