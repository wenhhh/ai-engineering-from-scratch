# 面向 AI 工程的 Python（Python for AI Engineering）

> 本课程的大多数代码都只使用一小套固定的 Python 惯用法（Idiom）。在数学与模型课程依赖它们之前，先在这里掌握这套工具。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 学习目标（Learning Objectives）

- 读写课程代码最常用的惯用法，从解包（Unpacking）与 f-string 到数据类（Dataclass）与推导式（Comprehension）
- 找出三类不报错却给出错误结果的 Python 陷阱：共享列表（Shared List）、可变默认参数（Mutable Default）与耗尽的生成器（Generator）
- 仅使用标准库编写 CSV 与 JSON 加载器、固定随机种子的划分函数以及小批量（Mini-batch）生成器
- 用纯 Python 实现点积（Dot Product）、均值与标准差，并测量其运行速度与内存占用
- 解释为什么纯 Python 数值循环很慢，以及 NumPy 广播（Broadcasting）如何把循环放进编译代码执行

## 问题（The Problem）

本阶段之后的课程都使用纯 Python 来讲解数学原理与模型结构。在课程的 541 个 Python 文件中，有 276 个导入了 `dataclasses`；此外有 187 个文件调用了 `random.seed` 或创建了 `random.Random` 生成器。如果你还不熟悉这些惯用法，原本想读懂数学推导时，注意力却会被语法细节拖住。

Python 还有一些不会抛出报错信息、却会悄悄算出错误结果的行为：两个变量名可能指向同一个列表，通过其中一个名字修改就会同时改掉另一个；默认参数会在多次调用之间保留上次的值；生成器在遍历一次之后就会变成空的，导致第二个训练轮次（Epoch）读不到任何数据，损失（Loss）也纹丝不动。

最后一个问题是速度。在我们的测试笔记本上，对一百万个浮点数执行纯 Python 循环大约耗时 30 毫秒，而 NumPy 计算同一个点积耗时不到 1 毫秒。你需要理解背后的原因，才能在“直观循环”和“数组运算”之间做出正确取舍。

## 概念（The Concept）

### 课程代码都在用什么

我们用 `ast` 模块解析了 `phases/*/*/code/` 下的全部 541 个 Python 文件。下表统计了至少使用过一次各语言特性的文件数（数据采集自编写本课时，随课程扩充会有所变化）。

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

导入语句同样能看出哪些标准模块最核心。在 541 个文件中，有 340 个以 `from __future__ import annotations` 开头，276 个导入了 `dataclasses`。`math`、`random` 和 `json` 模块分别出现在 187、175 和 126 个文件中；`collections` 出现在 70 个文件中，而 `itertools` 仅在 4 个文件中出现。

没有任何课程调用 `map()` 或 `filter()`，因为推导式已经完成了这些工作。调用 `sorted`、`min`、`max` 或 `.sort` 并传入 `key=` 参数的文件超过 140 个。本课会把重点放在这些榜单最前列的惯用法上。

### 变量名只是对象的引用

在 Python 中，变量是指向对象的名称（Name）。赋值操作会把一个名称绑定到对象上，并不会复制对象本身。当两个名称指向同一个列表时，通过任一名称所做的修改都会反映在另一个名称上。数字、字符串和元组不可变（Immutable），因此这条规则不会给它们带来意外；列表、字典和集合可变（Mutable），因此当你需要独立副本时必须显式拷贝。

### 列表存的是指针，数组存的是数字

Python 列表并不直接存放数值，它存放的是指针，每个指针指向一个完整的 Python 对象。在 64 位 CPython 上，每个指针占 8 字节，而每个 `float` 对象还要占 24 字节；相比之下，NumPy 的 `float64` 数组会把原始 8 字节数值紧挨着存放在同一块连续内存中。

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

遍历列表的循环在每个元素上都要做大量工作：解释器逐条执行字节码指令，对每个元素先顺着指针找到对象、检查两个操作数的类型，再调用浮点乘法函数，并新创建一个 Python float 对象来保存结果。

NumPy 则在编译好的本地代码循环里对原始数值直接做同样的算术运算：它对整块数组只检查一次数据类型，也不会为每个元素单独分配 Python 对象。向量化代码（Vectorized Code）把一次运算直接写成作用于整块数组的形式，例如 `(x - mean) / std`，由底层库去跑循环。本课中的向量函数也遵循这一思路——每个函数只做一种数组运算，方便你日后直接替换成单个 NumPy 调用。

### 列表保存全部元素，生成器每次只产出一个

列表推导式会在下一行代码执行之前把所有元素一次性构建出来；生成器（Generator）则只在调用方请求下一个元素时才计算那一个元素。列表占用的内存随元素数量线性增长，而生成器的内存占用无论处理多少条数据都几乎保持不变。

生成器只能遍历一次。到达最后一个元素后，每次再请求都会抛出 `StopIteration`，因此第二个 `for` 循环遍历它时不会拿到任何元素。训练代码每个 epoch 都会读取一次数据集，因此必须在每个 epoch 重新创建一个生成器。

带 yield 的生成器函数在课程代码里不算多，但深度学习课程里的数据加载器（Data Loader）全都是可迭代的批次流，所以这个概念几乎出现在每一个训练循环中。下图展示了两种方式处理同一批八行数据时的差异。

```figure
s0-list-vs-generator
```

## 必备惯用法（The Idioms You Need）

本节中的每个代码块都可以独立运行。把它存成文件并用 `python3` 执行即可。代码块需要 Python 3.11 或更新版本，即我们在开发环境课中安装的版本。

### 1. 值、容器与解包

Python 有四种内置容器，要弄清楚各自适合的场景。

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

下面这段代码演示了赋值并不会复制列表。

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

表达式 `[[0] * 3] * 2` 造出的外层列表里有两个指向同一内层列表的引用；而列表推导式会为每一行创建新的内层列表。数学阶段会用列表构造矩阵，因此请使用推导式写法。

解包（Unpacking）可以用一行代码把序列里的元素赋给多个变量名，带星号的变量名会收集剩余元素。f-string 则能把表达式的值嵌入字符串中，还可以在冒号后面附带格式说明符。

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

当键不存在时，`dict.get` 会返回默认值。对集合做 `in` 成员判断的耗时几乎与集合大小无关。`{batch_size=}` 这种写法会同时打印变量名和值，调试时非常顺手。

切片 `a[start:stop:step]` 包含 `start` 而不包含 `stop`，负索引表示从末尾倒数。列表切片会生成一个新列表，因此对大列表做切片会复制其中的全部指针。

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

推导式只用一行表达式就能从可迭代对象构造出列表、字典或集合，读起来就像它所表达的数学公式。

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

末尾的 `if` 只保留符合条件的元素；`for` 前面的表达式也可以写成条件表达式 `a if condition else b`；两个 `for` 子句的执行顺序与两层嵌套循环完全相同。

圆括号构造的是生成器表达式。在 `sum(s * s for s in scores)` 中，`sum` 每次只读取一个平方值，Python 不会构建中间列表。而在 `zip(*matrix)` 中，星号会把每一行拆成独立参数传进去，再由 `zip` 把相同位置的元素配对起来。

### 3. 函数、参数与闭包

默认值使参数变成可选参数；关键字参数在调用时显式写出参数名；参数列表里单独的一个 `*` 会让它后面的参数变成仅限关键字参数（Keyword-only Argument）。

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

使用仅限关键字参数后，像 `train(data, 0.1, 3)` 这样的位置传参会直接抛出 `TypeError`。调用方必须写 `lr=0.1`，这样两个数值参数就不会因为顺序写反而不声不响地传错。

内层函数 `scale` 引用了创建它的函数中的 `factor`。只要 `scale` 还存在，Python 就会一直保留这个 `factor`。这种记住外层创建者变量的函数称为闭包（Closure）。后面“动手实现”中的标准化器就用闭包来保存训练集统计量。

`lambda` 是没有名字的单表达式函数。课程代码主要把它用作 `key=` 参数传入排序和极值函数，第 8 小节会展示具体写法。

Python 只在执行 `def` 语句时对默认参数求值一次，之后每次使用默认参数的调用拿到的都是同一个对象。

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

当默认参数应该是列表、字典或集合时，请一律把默认值设为 `None`，并在函数体内部创建新对象。

### 4. 类与数据类（Dataclass）

`@dataclass` 装饰器会根据带类型注解的字段自动生成 `__init__`、`__repr__` 和 `__eq__`。加上 `frozen=True` 后，对象创建后就不可修改，因而可以作为字典键或放入集合。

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

`field(default_factory=...)` 会为每个实例单独创建一个新列表，从而在 dataclass 内部解决了第 3 小节提到的共享默认对象陷阱。

特殊方法（魔术方法）把类连接到 Python 语法：`len(ds)` 会调用 `__len__`，而 `ds[2]` 会调用 `__getitem__`。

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

即使没有定义 `__iter__` 方法，`list(ds)` 里的 `for` 循环也能正常工作：Python 会依次用 0、1、2……去调用 `__getitem__`，直到遇到 `IndexError` 才停下。PyTorch 的映射式数据集（Map-style Dataset）使用的正是 `__len__` 和 `__getitem__` 这两个方法。

### 5. 迭代器与生成器

凡是能放进 `for` 循环的对象都是可迭代对象（Iterable）。`iter()` 可以从中取出一个迭代器（Iterator），`next()` 则向迭代器请求下一个元素。没有更多元素时，它会抛出 `StopIteration`。`for` 循环会帮你自动调用 `next()`，并在遇到 `StopIteration` 时停下。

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

函数体内只要出现 `yield`，它就是生成器函数。调用它时函数体一行也不会立即执行，而是返回一个生成器对象；每次调用 `next()` 才会运行到下一个 `yield` 并暂停在那里。第二次调用 `list(gen)` 得到空列表，正是因为第一次已经把生成器耗尽了。

生成器可以做到一次只读取文件的一行。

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

`read_rows` 每次只在内存里保留文件的一行，它就是前面交互图里的那个 `read_rows`。这里为了保持示例简短直接用逗号切分；真实 CSV 文件的带引号字段内部可能包含逗号，因此“动手实现”部分会使用标准库 `csv` 模块。

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

在 64 位 CPython 上，这个列表本身报告约 8 MB，而生成器只有约 200 字节。`sys.getsizeof` 只统计列表指针数组的开销，整数对象本身还会占用更多内存。“动手实现”部分会用 `tracemalloc` 测量真实的内存峰值——我们在调试与性能分析课里已经用过它。

### 6. 上下文管理器与异常

`with` 语句会先执行准备代码，再执行主体代码，最后执行清理代码；即使主体代码抛出了异常，清理代码也依然会运行。`open()` 返回的文件对象就是一个会在退出时自动关闭文件的上下文管理器（Context Manager）。

在调试与性能分析课中，我们写过一个带有 `__enter__` 和 `__exit__` 的 `Timer` 类。`contextlib.contextmanager` 装饰器可以把一个生成器变成同款上下文管理器：`yield` 之前是准备代码，`finally` 块里则是清理代码。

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

你机器上的耗时数字会有所不同。在 `except` 子句中要明确写上你预期捕获的具体异常类型，例如 `ValueError` 或 `KeyError`。不带异常类型的裸 `except:` 连 `KeyboardInterrupt` 也会一并吞掉，导致按 Ctrl+C 都无法中断包含它的循环。当输入不合法时，请抛出带有清晰信息的异常；如果你希望用自己的报错替代原始调用栈，可以加上 `from None`。

### 7. 类型注解、模块与主入口守卫

类型注解（Type Hint）告诉读者一个函数接收什么、返回什么。Python 在运行代码时并不会校验它们；静态类型检查器（如 mypy）会在运行前进行检查。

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

加上 `from __future__ import annotations` 后，Python 会把每条类型注解保存成字符串，正如最后一行输出所示。`Sequence` 表示支持 `len()` 和索引访问的任何对象（如列表或元组）；`Iterable` 表示任何能放进 `for` 循环的对象。许多课程文件从 `typing` 导入同名类型，效果同样适用。

每个 `.py` 文件都是一个模块（Module）。当你用 `python3 file.py` 直接运行文件时，Python 会把它的 `__name__` 设为 `"__main__"`；而当别的模块导入它时，`__name__` 则是模块名。主入口守卫保证只有直接运行时才调用 `main()`。正因为有这个守卫，`code/tests/` 中的测试才能放心导入 `main.py` 而不会顺带触发演示程序。

### 8. 文件、JSON、CSV 与排序

`pathlib.Path` 用 `/` 拼接路径，并且能用一次调用读写整个文件。读写文本时请始终显式传入 `encoding="utf-8"`，因为默认编码取决于操作系统。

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

JSON 会把数字保留为数字类型，而 CSV 返回的每个字段全都是字符串，因此你必须手动转换每个字段的类型。打开 CSV 文件时请加上 `newline=""`，这也是 `csv` 官方文档明确给出的要求。

`key=` 函数返回 Python 在比较每个元素时真正使用的键值，`sorted`、`min` 和 `max` 都支持它。返回元组作为排序键时，会先按第一个值排序，相等时再用第二个值决胜；前面的负号让较大的标签排在前面。Python 的排序是稳定排序（Stable Sort），键值相等的元素会保持原有的相对顺序。

### 9. 计数、分组与迭代器工具

下面这两个标准库模块提供了普通列表和字典所没有的数据结构与迭代器工具。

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

`Counter` 用于统计可哈希元素（如标签或词元）的频次；`defaultdict(list)` 在首次访问新键时会自动创建一个空列表，让分组循环省去判空逻辑；`deque(maxlen=3)` 会在插入第四个元素时自动挤掉最旧的元素，恰好形成最近损失的滑动窗口；`enumerate` 会同时给出每个元素及其索引。

`product` 生成输入的笛卡尔积组合，非常适合超参数网格搜索；`chain` 把多个可迭代对象首尾拼接起来；`islice` 可以对任何迭代器（包括生成器）做切片。“动手实现”中的小批量生成器就会用到 `islice`。

### 10. 为什么数值循环这么慢

`dis` 模块可以打印出解释器为一个函数执行的所有字节码指令。

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

从 `FOR_ITER` 到跳回它的那段指令，每处理一个元素都要跑一遍——每做一次乘加大约要执行十条字节码指令（具体指令名随 Python 版本略有差异）。

当越少步骤以字节码形式执行时，循环就越快。`sum`、`map`、`zip` 这类内置函数都是用 C 语言实现的。“动手实现”部分会在纯 Python 中测量这种差异，而“实际应用”部分则会把整层循环放进 NumPy。

## 动手实现（Build It）

现在来构建后续课程会用到的基础组件。完整版本位于 `code/main.py`，`code/tests/test_main.py` 则对其进行了测试。下面的每个代码块都可以独立运行。

### 第 1 步：记录类型与数据集加载器

这个加载器把 CSV 文件或 JSON 文件读入成统一的结构：由浮点特征构成的元组和一个整型标签。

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

第一行决定了特征名及其顺序。`DictReader` 和 `json.loads` 会按文件中的顺序保留键，而字典会保持键插入的顺序。由于 JSON 标准本身并不规定对象键的顺序，`row_to_record` 会按照第一行确定的顺序逐一按名读取。缺少标签、缺少或多余特征、以及未知文件类型都会直接抛出带有说明的 `ValueError`，让损坏的数据文件在最开始就暴露出来。`main.py` 里还包含 `save_records`，用于把记录写回这两种格式。

### 第 2 步：固定随机种子的训练/测试集划分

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

`random.Random(seed)` 创建的是私有的随机数生成器；而 `random.seed(seed)` 会重置所有模块共享的全局生成器，于是其他库里的一次调用就可能改变你的随机序列。在已有课程代码中，有 100 个文件调用了 `random.seed`，96 个创建了 `random.Random`；在编写新代码时请使用私有生成器。

这个函数打乱的是索引列表，因此不会修改传入的原始列表。相同的随机种子每次都会得到完全相同的划分。两侧都至少保留一个样本，所以少于 2 个元素的列表会抛出 `ValueError`。请务必先划分数据，再执行标准化等会从数据中学习的步骤。我们在调试与性能分析课里已经看到，训练集与测试集存在重叠会导致测试分数虚高。

### 第 3 步：小批量（Mini-batch）生成器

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

`islice` 每次从迭代器中最多取出 `batch_size` 个元素。`batches` 只依赖 `iter()`，因此它既能接收列表，也能接收文件和其它生成器。当总长度不是批次大小的整数倍时，最后一个批次会较小；如果模型要求固定的批次形状，传入 `drop_last=True` 即可丢弃这个末尾残缺批次。

之所以拆成两个函数，是因为生成器函数在第一次调用 `next()` 之前一行代码都不会运行。如果把参数校验放进生成器内部，那么 `batches(data, 0)` 会毫无报错地返回，错误直到训练循环内部才会延迟爆发；外层写成普通函数就能在调用瞬间立即检查参数。每个 epoch 的循环里都要重新调用一次 `batches()`，因为生成器只能提供一次数据。

### 第 4 步：向量数学与标准化器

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

加上 `strict=True` 后，一旦两个向量长度不同，`zip` 就会抛出 `ValueError`；如果不加它，`zip` 会在较短序列结束时悄无声息地停下来，返回不报错的错误结果。`strict` 参数需要 Python 3.10 或更新版本。

`std` 除以 `n`，因此它计算的是总体标准差，与 `statistics.pstdev` 一致；当你用样本估计更大总体的离散程度时，分母需要改为 `n - 1`。

`make_standardizer` 是一个闭包：它只从训练行中计算一次均值和标准差，并把它们保存在 `standardize` 中。你把同一个函数应用到测试行上，这样测试数据就不会影响任何统计量。常量特征列的标准差为 0，因此标准化器会把它的缩放因子设为 1。

### 第 5 步：完整运行

`code/main.py` 把这些积木串在了一起：它从两个簇中生成 400 条记录，分别保存成 CSV 与 JSON 再读回来；接着划分训练集与测试集，在训练集上拟合标准化器，并按每批 48 条计算各类质心。

最近质心分类器（Nearest-centroid Classifier）为每个类别保存一条均值特征向量，预测时返回均值向量离输入最近的那个类别。`fit_centroids` 每次只累加一个批次的行，因此永远不需要把整个训练集都读进内存；`predict` 则用带 `key=` 的 `min()` 找出最近的质心。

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

这两个特征的尺度差异极大：第二个特征的离散程度是第一个的十倍，因此在原始特征上它主导了距离计算，导致原始准确率较低。你运行出来的速度和内存数字会与示例略有差异。

### 第 6 步：测量速度与内存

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

`best_time` 报告的是多次运行中最快的一次。机器上的其他后台程序只会把运行时间拉长，因此最小值才最接近真实计算开销——`timeit` 模块的文档也给出了同样的建议。

在运行 Python 3.11 的测试笔记本上，索引循环耗时约 33 ms，zip 版本耗时约 30 ms，而 `map` 版本约 14 ms。三者执行的算术完全相同，`map` 版本更快是因为 `map` 和 `operator.mul` 都是 C 实现，每个元素跑的字节码指令少得多。内存数字也复现了前文的对比图：列表约 4 MB，而生成器不到 1 KB。

## 实际应用（Use It）

### 标准库里的现成版本

你刚才手写的绝大多数积木，Python 标准库里都有经过充分测试的现成实现。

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

本课程支持 Python 3.11，所以 `main.py` 自己实现了 `dot` 和 `batches`。在 Python 3.11 上运行时，这段代码只会打印第一行。

### 用编译数组完成同样的计算

在你在 Python 环境课搭建好的虚拟环境中安装 NumPy，例如执行 `uv pip install numpy`。本课的代码与测试本身不依赖它。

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

在我们的测试笔记本上，NumPy 耗时不到 1 ms，而纯 Python 版本约 30 ms。两个结果的最后几位数字略有差异，这是因为两者累加乘积的顺序不同——浮点加法在不同求和顺序下会产生极微小的舍入差异。

NumPy 之所以更快，有三个原因：

- 数组把每个占 8 字节的原始 `float64` 数值紧挨着存在一块内存里，而浮点数列表对每个元素都需要一个 8 字节指针外加一个 24 字节的 float 对象。
- 循环运行在已编译的本地代码中：NumPy 对整块数组只检查一次数据类型，不为单个元素创建 Python 对象。
- 相邻存放的数值让 NumPy 能利用 SIMD 指令，用一条指令同时处理多个数值。

当数组非常小时，调用一次 NumPy 的固定开销可能会超过一个简短的 Python 循环。练习 4 会让你亲手测出在你的机器上 NumPy 何时开始反超。

### 广播（Broadcasting）

广播让 NumPy 无需在你的代码里写循环就能把不同形状的数组组合在一起运算。下面这段代码干的正是第 4 步里 `make_standardizer` 的活。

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

NumPy 会从最后一维开始往前逐维比较两个形状：当两个维度相等，或者其中之一为 1 时，它们就是兼容的；缺失的前导维度一律视为 1。长度为 1 的维度会沿着更大的维度方向被复用，并且 NumPy 不会为此复制数据。

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

最后一行是个极易踩的坑：NumPy 把末尾的 2 和 3 对比，两者既不相等也不为 1。当你按行做归约（Reduction）并准备再和原数组运算时，请务必保留 `keepdims=True`。

## 交付物（Ship It）

本课交付物为 `outputs/prompt-python-review.md`，它是一份针对 AI 与数据项目 Python 代码的审查提示词。给它传入一个文件或一次 diff，它就会对照本课讲过的惯用法和静默错误来排查问题：

- 共享引用与可变默认参数
- 耗尽之后又被第二个 epoch 再次读取的生成器
- 不带随机种子、或只依赖全局种子的随机数调用
- 混入了测试集信息的统计量
- 对大型数值数组使用纯 Python 循环

它会为每一处发现给出位置、原因以及可直接粘贴的修复方案。

## 练习（Exercises）

1. 运行 `main.py` 中的 `run_demo(seed=8)`，找出输出结果中发生变化的行和保持不变的行，并解释为什么划分大小没有变。
2. 用纯 Python 编写 `median(values)`，在奇数长度和偶数长度的列表上用 `statistics.median` 校验其结果。
3. 编写生成器 `stream_records(path)`，每次从 CSV 文件中产出一条 `Record`。生成一个包含 200,000 行的文件，并用 `tracemalloc` 对比 `stream_records` 与 `load_records` 的内存峰值。
4. 分别用纯 Python 和 NumPy 编写 `matvec(matrix, vector)`，用 `best_time` 测量尺寸 4、64 和 1024 的耗时，找出在你的机器上 NumPy 何时变得更快。
5. 复现“概念”一节中的代码结构扫描：对 `phases/*/*/code/*.py` 下的每个文件运行 `ast.parse` 和 `ast.walk`，统计包含 `ast.ListComp`、`ast.Yield` 和 `ast.With` 的文件数，并与前文的表格核对。

### 提示（Hints）

**练习 1。** 从 `code/main.py` 导入 `run_demo`，分别以 `seed=7` 和 `seed=8` 调用并用 `format_report` 打印结果。依赖随机数据生成的值会变，而划分大小只取决于 `n` 和 `test_fraction`，所以保持不变。

**练习 2。** 先对列表副本排序，奇数长度取正中间元素，偶数长度取中间两个元素的均值。在 `[3, 1, 2]` 和 `[4, 1, 3, 2]` 等列表上与 `statistics.median` 对比，两者必须给出完全相同的数值。

**练习 3。** 参考 `code/main.py` 中的 `load_records` 并保留其解析逻辑，但改为逐条 `yield` 每个 `Record` 而不是追加到列表。用 `save_records` 配合 `make_dataset(200_000)` 生成测试文件，再对比 `peak_bytes(lambda: load_records(path))` 与 `peak_bytes(lambda: sum(1 for _ in your_generator(path)))`。生成器必须在可调用对象内部被消费掉，否则 `peak_bytes` 测到的只是创建生成器对象的开销；正确测法下的峰值应远小于列表版本。

**练习 4。** 纯 Python 版本可以以 `dot` 为模板逐行调用，NumPy 版本则直接写 `np.array(matrix) @ np.array(vector)`。用 `best_time` 为两种版本计时并按尺寸打印成表格行；在对比耗时前请先确认两者的计算结果一致。

**练习 5。** 用 `Path.read_text` 读取每个文件，用 `ast.parse` 解析语法树，再用 `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))` 判断是否包含某类节点。注意每个文件只计一次，因为“概念”一节中的表格统计的是文件数。

## 核心术语（Key Terms）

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

## 延伸阅读（Further Reading）

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)：列表、元组、集合、字典与推导式。
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html)：作用域、类、迭代器与生成器。
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html)：装饰器的全部选项，包括 `frozen` 与 `field`。
- [collections 文档](https://docs.python.org/3/library/collections.html)：`Counter`、`defaultdict`、`deque` 及其他容器类型。
- [itertools 文档](https://docs.python.org/3/library/itertools.html)：`islice`、`chain`、`product`、`batched` 及其组合配方。
- [排序指南](https://docs.python.org/3/howto/sorting.html)：键函数、稳定排序以及多键排序。
- [timeit 文档](https://docs.python.org/3/library/timeit.html)：如何测量小段代码耗时，以及为何应报告最小值。
- [random 文档](https://docs.python.org/3/library/random.html)：全局生成器、`random.Random` 实例与可复现性。
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/)：引入 `yield` 的提案及其设计动机。
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html)：完整的形状匹配规则与示意图。
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2)：NumPy 数组的设计及其高性能成因。
