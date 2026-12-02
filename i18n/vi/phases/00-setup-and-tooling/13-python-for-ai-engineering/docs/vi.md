# 面向 AI 工程的 Python(Python cho Kỹ thuật AI)

> Phần lớn các mã trong khóa học này chỉ sử dụng một bộ Python 惯用法 (Idiom) . Trước khi các khóa học toán học và mô hình phụ thuộc vào chúng, hãy bắt đầu nắm bắt các công cụ này.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 读写课程代码 phổ biến nhất, từ giải包 (解包) (Unpacking) (làm việc mở gói) (F-string) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking))) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking) (unpacking)))
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Share List) 可变默认参数(Mutuable Default) với phát triển hết hạn(Tăng máy)
- Chỉ sử dụng thư viện chuẩn để viết CSV với JSON tải bộ, hàm phân chia của phân loại và bộ tạo bộ máy nhỏ
- Sử dụng Python 实现点积(Dot Product) ≈平均值与标准差,并测量其运行速度与内存占用
- 解释 tại sao vòng lặp số lượng Python đơn giản là chậm, cũng như NumPy 广播(Broadcasting) làm thế nào để đưa vòng lặp vào biên dịch mã code thực hiện

## 问题(Vấn đề)

Trong các khóa học sau giai đoạn này, tất cả các khóa học đều sử dụng Python tinh khiết để giải thích các nguyên tắc toán học và cấu trúc mô hình. Trong 541 tệp Python trong khóa học, có 276 tệp được nhập vào.`dataclasses`Ngoài ra còn có 187 tài liệu được sử dụng.`random.seed`Hoặc tạo ra`random.Random`Nếu bạn không quen với những cách sử dụng thông thường này, bạn sẽ bị cuốn vào các bài học về toán học.

Python còn có một số hành vi không đưa ra thông tin sai trái, nhưng sẽ tính kết quả sai: hai biến thể có thể chỉ ra cùng một danh sách, thông qua một trong số đó thay đổi tên sẽ thay đổi cùng một lúc; các biến thể mặc định sẽ giữ lại giá trị trên trong nhiều lần gọi; máy phát triển sau khi trải qua một lần sẽ trở nên trống rỗng, dẫn đến một phiên tập thứ hai lần nữa.

Một vấn đề cuối cùng là tốc độ. Trong sổ tay thử nghiệm của chúng tôi, thực hiện một triệu điểm trôi qua trong vòng lặp Python đơn giản mất khoảng 30 mi giây, trong khi số tính toán với một điểm trôi qua chỉ mất ít hơn 1 mi giây. Bạn cần hiểu nguyên nhân đằng sau để thực hiện đúng sự thay đổi giữa vòng lặp trực tiếp và các hoạt động của các tập hợp.

## 概念(The Concept)

### 课程代码都在什么用

Chúng tôi sử dụng`ast`模块解析了 `phases/*/*/code/`下的全部 541 Python 文件── 下表统计至少曾经使用过各语言特色文件的文件数量(数据采集自编写本课时,随课程扩充会有变化)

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

导入语句 cũng có thể xem những mô-đun tiêu chuẩn nào là trung tâm nhất. Trong 541 tệp, có 340 tệp.`from __future__ import annotations`Đầu tiên, 276 người nhập khẩu`dataclasses``math``random`和 `json`模块分别 xuất hiện trong 187、175 và 126 文件;`collections`Hiện tại có 70 hồ sơ, và`itertools`Chỉ xuất hiện trong 4 tài liệu.

Không có bất kỳ khóa học调用`map()`Hoặc`filter()`, vì sự tiến hành đã hoàn thành những công việc này.`sorted``min``max`Hoặc`.sort`Không truyền vào`key=`Các tài liệu tham số trên 140 ⋅ bài học này sẽ tập trung vào các cách sử dụng thông thường trên danh sách này.

### 变量名只是对象的引用

Trong Python, biến số là chỉ định tên của đối tượng (Name) ⋅赋值操作 sẽ đưa một tên gắn vào đối tượng, không sao chép đối tượng tự nó. Khi hai tên chỉ định cùng một danh sách, các thay đổi được thực hiện thông qua tên sẽ phản ánh trên một tên khác.

### 列表存的是指针,数组存的是数字

Python không phải là một danh sách trực tiếp lưu trữ giá trị số, nó lưu trữ chỉ số, mỗi chỉ số chỉ định đối tượng Python hoàn chỉnh.`float`Đối tượng cũng phải chiếm 24 字节; so với số`float64`数组会把原始8字节数值紧紧存放在同一块连续内存中.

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

Các vòng lặp trong danh sách phải làm rất nhiều công việc trên mỗi yếu tố: trình giải thích từng dòng thực hiện lệnh mã chữ, tìm đối tượng cho từng yếu tố trước khi theo hướng chỉ dẫn, kiểm tra hai loại số hoạt động, tái sử dụng hàm floating point乘法, và tạo ra một Python float đối tượng để lưu lại kết quả.

NumPy thường làm việc tương tự với các phép toán hoạt động trong vòng lặp mã bản địa được biên dịch tốt đối với giá trị nguyên thủy: nó chỉ kiểm tra một loại dữ liệu cho toàn bộ khối, và không phân bổ riêng cho mỗi yếu tố đối với Python.`(x - mean) / std`, từ thư viện cấp dưới để chạy vòng. Các hàm khối lượng trong bài học này cũng theo ý tưởng này. Mỗi hàm chỉ làm một số lượng vận hành, dễ dàng để sau đó trực tiếp thay thế thành một số đơn lẻ.

### 列表保存全部元素, máy tạo mỗi lần chỉ xuất ra một

Các trình dẫn danh sách sẽ xây dựng tất cả các yếu tố một lần trước khi thực hiện các mã hàng đầu; máy phát triển (Generator) chỉ tính toán một yếu tố sau khi người sử dụng yêu cầu một yếu tố sau đó.

Các thiết bị tạo chỉ có thể đi qua một lần. Cho đến khi đạt đến một phần tử cuối cùng, mỗi lần yêu cầu lại sẽ được thả ra.`StopIteration`, vì vậy thứ hai `for`Chuyển qua nó sẽ không có bất kỳ yếu tố nào. Mỗi thời đại sẽ đọc một tập dữ liệu, vì vậy phải tạo lại một bộ tạo lại trong mỗi thời đại.

Các hàm tạo năng suất trong mã khóa học không nhiều, nhưng các bộ tải dữ liệu trong khóa học học sâu (Data Loader) là tất cả các dòng hàng loạt có thể được phát triển, vì vậy khái niệm này xuất hiện gần như trong mỗi vòng tập luyện.

```figure
s0-list-vs-generator
```

## 必备惯用法 (Những ngôn ngữ bạn cần)

Mỗi khối mã trong phần này có thể hoạt động độc lập.`python3`执行即可. 代码块需要Python 3.11或更新版本,即我们在开发环境课中安装的版本.

### 1. Giá trị, dung lượng và giải包

Python có 4 loại thiết bị, để tìm ra những tình huống phù hợp với chúng.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

Các đoạn mã dưới đây cho thấy giá trị không sao chép danh sách.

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

biểu hiện`[[0] * 3] * 2`Trong danh sách bên ngoài được tạo ra có hai chỉ dẫn về một danh sách bên trong; và danh sách dẫn xuất sẽ được tạo ra cho mỗi dòng danh sách bên trong mới.

解包(Unpacking) có thể sử dụng một dòng mã để gán cho các yếu tố trong chuỗi nhiều tên biến, tên biến số của带星号 sẽ thu thập các yếu tố còn lại. F-string có thể đặt giá trị biểu hiện vào trong chuỗi, cũng có thể được gắn vào hình thức biểu thị bên sau của số.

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

Khi không có chìa khóa,`dict.get`会返回默认值――对集合做 `in`成员判断的耗时几乎与集合大小无关.`{batch_size=}`Việc viết này cũng được in đổi tên và giá trị, rất thành công khi thử.

切片 `a[start:stop:step]`包含 `start`Không bao gồm`stop`, chỉ số tiêu cực biểu hiện từ cuối倒数.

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

推导式 chỉ sử dụng một dòng biểu thức để tạo ra danh sách, từ điển hoặc tập hợp từ các đối tượng có thể được tạo ra, đọc lên như các công thức toán học được biểu hiện.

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

末尾 của `if`Chỉ giữ nguyên tố có điều kiện;`for`biểu hiện trước cũng có thể được viết thành biểu hiện điều kiện `a if condition else b`; hai `for`Các chuỗi thực hiện của các câu được hoàn toàn giống với hai lớp vòng tròn.

圆括号构造 là biểu hiện của máy tạo.`sum(s * s for s in scores)`Trung,`sum`Mỗi lần chỉ đọc một giá trị vuông, Python sẽ không xây dựng danh sách giữa.`zip(*matrix)`Trung, sao sẽ phân chia mỗi dòng thành các thành phần độc lập truyền vào, lại bởi `zip`Đặt các yếu tố cùng vị trí đối tác lên.

### 3. 函数、参数与闭包

默认值 biến các参数 thành các参数 có thể chọn; keyword参数 trong调用显然写出参数名;参数列表中的单独一个`*`会让它后面参数变成只限关键字参数 (Điều chỉ bằng từ khóa) 👇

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

Sử dụng chỉ giới hạn từ khóa`train(data, 0.1, 3)`Đó là một vị trí mà tôi sẽ bỏ ra.`TypeError`调用方必须写 `lr=0.1`, như vậy hai số lượng các tham số sẽ không vì thứ tự viết phản không âm không đáp lại truyền lỗi.

hàm trong tầng`scale`引用创建中的函数 `factor` Nếu `scale`Có, Python sẽ giữ lại nó.`factor`◊ loại ghi nhớ bên ngoài tạo viên biến số hàm được gọi là đóng gói (closure) ◊ hậu hậu  động tác thực hiện trong các chuẩn hóa  trong sử dụng đóng gói để lưu trữ tập hợp tập thể toán ◊

`lambda`là hàm biểu hiện đơn không có tên.`key=`参数传入排序和极值函数, 第8 小节会展示具体写法──

Python chỉ đang thực hiện`def`语句 khi các tham số mặc định được giá trị một lần, sau đó mỗi lần sử dụng các tham số mặc định được sử dụng đều là cùng một đối tượng.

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

Khi các parameter mặc định nên là danh sách, chữ cái hoặc tập hợp, xin một lần đặt giá trị mặc định cho`None`, và tạo ra các đối tượng mới bên trong hàm.

### 4. 类与数据类(Dataclass)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__``__repr__`和 `__eq__`    `frozen=True`后, đối tượng được tạo ra sau đó không thể thay đổi, do đó có thể được sử dụng như một chữ cái hoặc đưa vào tập hợp.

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

`field(default_factory=...)`Để tạo ra một danh sách mới riêng cho từng trường hợp, trong đó trong lớp dữ liệu  nội bộ giải quyết bẫy của các đối tượng cố định chia sẻ được đề cập trong phần 3.

特殊方法(魔术方法)把类连接到 Python 语法:`len(ds)`会调用 `__len__`, và `ds[2]`会调用 `__getitem__`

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

Ngay cả không có định nghĩa`__iter__`方法,`list(ds)`里的 `for`循环也能正常工作: Python 会依次使用 0、1、2......去调用 `__getitem__`, cho đến khi gặp nhau`IndexError`才停下──PyTorch's映射式数据集(Map-style Dataset) sử dụng chính là `__len__`和 `__getitem__`Hai cách này.

### 5. 代器与生成器

Bất cứ thứ gì cũng được đưa vào.`for`Các đối tượng của vòng tròn đều có thể thay đổi.`iter()`Có thể lấy ra một 代器 (Iterator)`next()`Khi không có nhiều yếu tố hơn, nó sẽ bị ném ra.`StopIteration``for`循环会帮你自动调用 `next()`, và gặp nhau .`StopIteration`时停下.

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

函数体内 chỉ cần xuất hiện `yield`, nó là hàm máy tạo. Khi调用 nó, hàm không thể thực hiện ngay lập tức, mà quay lại đối tượng máy tạo.`next()`才会运行到下一个 才会运行到下一个`yield`Không dừng lại ở đó.`list(gen)`Tôi đã có một danh sách trống, vì lần đầu tiên tôi đã sử dụng máy phát điện.

Cỗ máy tạo ra có thể làm một lần chỉ đọc một dòng tài liệu.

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

`read_rows`Mỗi lần chỉ có một dòng trong bộ nhớ, đó là một dòng trong lịch sử giao tiếp trước.`read_rows` Để giữ ví dụ ngắn gọn trực tiếp sử dụng逗号切分; thực tế CSV 文件的带引号字段内部可能包含逗号,因此动手实现部分会使用标准库 `csv`模块──

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

Trong 64 điểm CPython, danh sách này tự báo cáo khoảng 8 MB, và máy phát hành chỉ có khoảng 200 字节.`sys.getsizeof`Chỉ tính toán số lượng các mục chỉ số, tổng số các đối tượng tự nó cũng sẽ chiếm nhiều bộ nhớ hơn.`tracemalloc` đo lường giá trị tối đa trong bộ nhớ thực sự Chúng tôi đã sử dụng nó trong các lớp học kiểm tra và phân tích hiệu suất.

### 6. 上下文 quản lý và bất thường

`with`语句 sẽ trước tiên thực hiện chuẩn bị mã, tái thực hiện mã chủ thể, cuối cùng thực hiện xóa mã; ngay cả khi mã chủ thể bỏ ra bất thường, mã xóa cũng sẽ vẫn hoạt động.`open()` returned file object là một người sẽ tự động đóng cửa trên văn bản quản lý của tài liệu khi xuất phát (Context Manager) ]]

Trong bài học kiểm tra và phân tích hiệu suất, chúng tôi đã viết một cuốn sách có`__enter__`和 `__exit__`của `Timer`类──`contextlib.contextmanager`装饰器 có thể biến một máy phát triển thành một trình quản lý văn bản trên cùng một thiết bị:`yield`之前是准备代码,`finally`块里则是清理代码.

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

Số lượng thời gian trên máy tính của bạn sẽ khác nhau.`except`Trong câu cần phải rõ ràng viết trên bạn dự kiến bắt giữ các loại đặc biệt cụ thể, ví dụ:`ValueError`Hoặc`KeyError`Không mang một loại đồ tỏa thân bất thường`except:`连 `KeyboardInterrupt`cũng sẽ bị ngập tắt, dẫn đến Ctrl + C không thể cắt đứt bao gồm vòng lặp của nó. Khi nhập không hợp pháp, xin hãy bỏ đi với thông tin rõ ràng của bất thường; nếu bạn muốn thay thế chính bản báo lỗi của mình, bạn có thể thêm `from None`

### 7. 类注解、模块与主入口守卫

类型注解(Type Hint) nói với người đọc một hàm nhận được gì, trả lại gì, Python sẽ không kiểm tra chúng trong quá trình chạy; tĩnh trạng kiểu kiểm tra máy (如 mypy) sẽ kiểm tra trước khi chạy。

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

     `from __future__ import annotations`后, Python sẽ lưu từng loại注解 lưu thành字符串, như cuối cùng xuất phát hiển thị.`Sequence`表示支持 `len()`和索引访问的任何对象(如列表或元组);`Iterable`Chỉ ra bất cứ điều gì có thể được đưa vào`for`循环的对象──许多课程文件从 `typing`导入同名类型, hiệu ứng cũng thích hợp.

Mỗi người`.py`文件都是一个模块 (模块) ⋅当你用`python3 file.py`Khi chạy trực tiếp, Python sẽ đưa nó ra.`__name__`设为 `"__main__"`; và khi các mô-đun khác nhập vào nó,`__name__`则是模块名──主入口守卫保证只有直接运行时才调用`main()`Vì có người bảo vệ này,`code/tests/`Trung's test才能放心导入 `main.py`Và sẽ không có hiệu quả trong việc khởi động chương trình trình trình diễn.

### 8. 文件、JSON、CSV và排序

`pathlib.Path`用 `/`拼接路径,并且能用一次调用读写整个文件──读写文本时请始终显式传入 `encoding="utf-8"`, vì mã thông thường phụ thuộc vào hệ điều hành.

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

JSON sẽ giữ số cho loại số, và mỗi đoạn CSV trả lại là một chuỗi, vì vậy bạn phải chuyển đổi thủ công từng đoạn của loại.`newline=""`, cũng vậy .`csv`官方文档明确给出的要求──

`key=`Phụng hàm trả về Python trong so sánh giá trị khóa thực sự sử dụng mỗi yếu tố,`sorted``min`和 `max`Đỗ trợ nó. Khi quay lại một nhóm như một thứ tự, sẽ đi theo thứ nhất, và sau đó sử dụng thứ hai để quyết định.

### 9. 计数,分组与代器工具

Dưới đây là hai mô-đun thư viện tiêu chuẩn cung cấp các cấu trúc dữ liệu và các công cụ truyền thống không có danh sách và từ điển thông thường.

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

`Counter`Sử dụng cho các yếu tố thống kê có thể được phân tích thường xuyên như nhãn hoặc từ元;`defaultdict(list)`Khi truy cập lần đầu tiên vào các khóa mới sẽ tự động tạo ra một danh sách trống, để phân nhóm vòng tỉnh để phân tích logic trống;`deque(maxlen=3)`sẽ tự động loại bỏ các yếu tố cũ nhất khi đưa vào phần tử thứ tư, tạo ra cửa sổ trượt của mất gần đây;`enumerate`Sẽ đồng thời đưa ra mỗi yếu tố và chỉ dẫn.

`product`生成输入的笛卡尔积组合, rất phù hợp với tìm kiếm trên các hệ thống mạng;`chain`Đặt nhiều vật thể có thể được tạo ra`islice`Có thể làm các mảnh với bất kỳ 代器 (bao gồm cả máy tạo) 动手实现中的小批量生成器就会使用到`islice`

### 10. Tại sao vòng lặp giá trị lại chậm đến vậy?

`dis`模块 có thể in ra trình giải thích cho một hàm thực hiện tất cả các lệnh mã chữ số.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

Từ `FOR_ITER`Đến khi nhảy trở lại đó chỉ thị, mỗi xử lý một yếu tố phải chạy một lần nữa mỗi lần làm một lần tăng khoảng để thực hiện 10 chữ số code chỉ thị.

Khi càng ít bước được thực hiện dưới dạng chữ cái, vòng lặp sẽ nhanh hơn.`sum``map``zip`Các hàm được thực hiện bằng ngôn ngữ C. Các phần thực hiện động sẽ đo sự khác biệt này trong Python, trong khi các phần thực tế sẽ đưa toàn bộ vòng lặp vào NumPy.

## 动手实现(Construit It)

Hiện tại, các chương trình tiếp theo sẽ được sử dụng để xây dựng các thành phần cơ bản.`code/main.py`- Tôi không biết.`code/tests/test_main.py`则对其进行测试―― 下面的每个代码块都可以独立运行――

### Bước 1: loại hồ sơ và bộ tải tập dữ liệu

Bộ tải này đưa CSV file hoặc JSON file vào một cấu trúc thống nhất: từ các tính năng浮点 tạo thành một tập hợp và một kiểu thẻ toàn bộ.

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

Đường đầu tiên quyết định tên đặc tính và thứ tự của nó.`DictReader`和 `json.loads`Trong khi đó, các từ điển sẽ giữ các khóa nhập theo thứ tự.`row_to_record`Sẽ được đọc theo thứ tự được xác định theo thứ nhất, theo từng tên.`ValueError`, để các tài liệu dữ liệu bị hư hỏng xuất hiện ngay từ đầu.`main.py`里还包含 `save_records`, để ghi lại lại hai hình thức này.

### Bước 2: Tập hợp tập luyện/ kiểm tra phân chia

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

`random.Random(seed)`创建 là một máy phát hành số tự nhiên tư nhân;`random.seed(seed)`Sẽ đặt lại tất cả các mô-đun chia sẻ toàn diện máy phát, vì vậy một lần điều chỉnh trong các thư mục khác có thể thay đổi trình tự của bạn. Trong mã chương trình đã có, có 100 file đã được điều chỉnh.`random.seed`96 thành lập.`random.Random`; khi viết code mới hãy sử dụng máy tạo riêng 

Hàm này là danh sách chỉ mục, do đó sẽ không thay đổi danh sách ban đầu của các mục nhập. Các giống tự nhiên tương tự sẽ được phân chia hoàn toàn giống nhau.`ValueError`❖ Hãy cần phải phân chia dữ liệu trước, thực hiện lại tiêu chuẩn hóa như vậy sẽ được học từ dữ liệu.

### 第 3 步: 小批量(Mini-batch) máy tạo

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

`islice`Mỗi lần được lấy nhiều nhất trong các thiết bị`batch_size`个元素.`batches`Chỉ phụ thuộc vào`iter()`, vì vậy nó cũng có thể nhận danh sách, cũng có thể nhận các tập tin và các trình tạo khác. Khi tổng chiều dài không phải là số lượng lớn của khối, khối cuối cùng sẽ nhỏ hơn; nếu mô hình yêu cầu hình dạng khối cố định, truyền vào.`drop_last=True`Ngay cả khi bỏ rơi phần cuối cùng còn lại của các lần.

Vì vậy, phân chia thành hai hàm, vì hàm máy phát sinh được sử dụng lần đầu tiên.`next()`之前一行代码都不会运行. Nếu bạn đặt các tham số vào bên trong máy phát hành, thì`batches(data, 0)`Sẽ không có báo cáo về, lỗi cho đến khi vòng tập luyện bên trong sẽ bị trì hoãn; lớp bên ngoài viết thành hàm thông thường sẽ có thể được调用 ngay lập tức kiểm tra các tham số.`batches()`, vì máy phát điện chỉ cung cấp một lần dữ liệu.

### 第4 步: Kiến thức toán học và tiêu chuẩn hóa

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

     `strict=True`后, khi hai khối lượng chiều dài khác nhau,`zip`- Tôi sẽ bỏ đi.`ValueError`Nếu không thêm nó,`zip`Trong một chuỗi ngắn hơn, không có tiếng nói, dừng lại, trả lại kết quả sai lầm không báo cáo.`strict`参数 cần Python 3.10 hoặc phiên bản mới hơn.

`std`Ngoài ra`n`, vì vậy nó tính là tổng thể tiêu chuẩn khác nhau, với`statistics.pstdev`Một致; khi bạn sử dụng mô hình ước tính mức độ phân tán lớn hơn, phân tử cần phải được thay đổi cho `n - 1`

`make_standardizer`Đó là một kết thúc: nó chỉ tính toán một lần từ tập luyện và tiêu chuẩn khác nhau, và giữ chúng tồn tại.`standardize`Trong, bạn áp dụng cùng một hàm vào đường thử nghiệm, như vậy dữ liệu thử nghiệm sẽ không ảnh hưởng đến bất kỳ thống kê nào.

### 第5 步:完整运行

`code/main.py`Đặt các bộ phận này vào một: nó tạo ra 400 bài đăng từ hai bài viết, riêng biệt lưu lại thành CSV và JSON đọc lại; sau đó phân chia tập hợp đào tạo và tập hợp thử nghiệm, phù hợp với bộ chuẩn hóa trên tập hợp đào tạo, và tính toán theo từng tập hợp 48 bài toán các loại chất lượng.

最近质心分类器(Nearest-centroid Classifier) dành cho mỗi loại lưu giữ một条平均值特征向量,预测时返回平均值向量离输入 gần nhất trong đó của các loại。`fit_centroids`Mỗi lần chỉ thêm một loạt các dòng, do đó không cần phải đọc toàn bộ tập tập trong bộ nhớ;`predict`则用带 `key=`của `min()`Tìm ra những gì gần đây nhất.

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

Sự khác biệt về quy mô của hai đặc điểm này rất lớn: độ phân tán của đặc điểm thứ hai là gấp 10 lần của đặc điểm thứ nhất, do đó, trên đặc điểm ban đầu nó thống trị tính toán khoảng cách, dẫn đến tỷ lệ chính xác ban đầu thấp hơn.

### 第6 步: đo tốc độ và bộ nhớ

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

`best_time` báo cáo là một lần chạy nhanh nhất trong nhiều lần. Các chương trình sau trên máy tính sẽ chỉ kéo dài thời gian chạy, do đó giá trị tối thiểu là gần nhất với tính toán thực tế.`timeit`Các tài liệu của 模块 cũng đưa ra những lời khuyên tương tự.

Trong phiên bản Python 3.11 trên sổ thử nghiệm, vòng chỉ dẫn mất khoảng 33 ms, phiên bản zip mất khoảng 30 ms, và`map`版本约14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`和 `operator.mul`C 实现, mỗi phần tử chạy chỉ dẫn mã chữ số ít hơn nhiều.

## 实际应用( Sử dụng nó)

### 标准库里的现成版本

Phần lớn các bản viết tay của bạn, trong Python  tiêu chuẩn đã được thử nghiệm đầy đủ.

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

本课程支持 Python 3.11, vì vậy `main.py`Tôi đã thực hiện được.`dot`和 `batches` Trong Python 3.11 trên chạy, đoạn mã này chỉ được in đầu tiên 

### 用编译数组完成同样计算

Trong khi bạn trong Python  môi trường học xây dựng tốt môi trường ảo cài đặt NumPy, ví dụ: thực hiện `uv pip install numpy`                                                                                                                                                                                                                                                              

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

Trong sổ tay thử nghiệm của chúng tôi,NumPy mất ít hơn 1 ms, trong khi phiên bản Python hoàn toàn là khoảng 30 ms.

NumPy 之所以更快, có ba lý do:

- Số lượng mỗi phần 8 字节的原始 `float64`Các giá trị được giữ trong một khối trong bộ nhớ, và các danh sách số điểm trên mỗi yếu tố cần một chỉ số 8 chữ cái bên ngoài một đối tượng nổi 24 chữ cái.
- 循环运行在已编译的本地代码中:NumPy chỉ kiểm tra một kiểu dữ liệu một lần cho toàn bộ khối, không tạo ra đối tượng Python cho một yếu tố riêng lẻ.
- 相邻存储的数值让NumPy 能利用 SIMD 指令, sử dụng một chỉ thị đồng thời xử lý nhiều số值──

Khi số组 rất nhỏ, một lần sử dụng sốPy có thể vượt quá một vòng Python ngắn.

### 广播(Tác phẩm phát sóng)

广播让 NumPy 无需在你的代码里写循环就能把不同形的数组组合一起运算―― 下面的代码干的正是第四步里`make_standardizer`Đời sống.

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

NumPy sẽ bắt đầu từ chiều cuối cùng để bắt đầu so sánh hai hình dạng từng chiều: khi hai chiều giống nhau, hoặc một trong số đó là 1 , chúng là khả năng; thiếu đi của chiều hướng trước được xem là 1 .

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

Cuối cùng là một cái cỗ máy dễ dàng để đạp: Số: Đặt 2 và 3 đối với cuối cùng, hai không giống nhau cũng không giống nhau cho 1 ⋅ Khi bạn làm theo đường tròn để giảm) và sẵn sàng để tái và số nguyên nhân vận hành, xin hãy giữ`keepdims=True`

## 交付物(Ship It)

本课交付物为 `outputs/prompt-python-review.md`, nó là một lời khuyên đánh giá về mã Python dành cho AI và dự án dữ liệu. Để truyền nó vào một tệp hoặc một lần khác, nó sẽ đối phó với các cách sử dụng thông thường và sai lầm tĩnh để xem xét các vấn đề:

- 共享引用与可变默认参数
- Sau khi hết, nó lại được tạo ra bởi một thời đại thứ hai.
- Không mang theo hạt bất thường, hoặc chỉ phụ thuộc vào số lượng bất thường của hạt toàn cầu
- 混入测试集信息的统计量
- Đối với các số lượng lớn sử dụng vòng lặp Python

Nó sẽ cho mỗi nơi tìm thấy vị trí, lý do và các chương trình sửa chữa trực tiếp dán.

## 练习(Các bài tập)

1. 运行 `main.py`Trung `run_demo(seed=8)`, tìm ra các đường thay đổi trong kết quả xuất và giữ không thay đổi, và giải thích tại sao phân chia lớn không thay đổi.
2. Sử dụng Python 编写 `median(values)`, sử dụng trên danh sách các chiều dài kỳ lạ và đôi`statistics.median`校验其结果──
3. 编写生成器 `stream_records(path)`, mỗi lần xuất hiện từ CSV 文件中产一条 `Record` tạo ra một tài liệu có chứa 200.000 行, được sử dụng `tracemalloc`Đối với`stream_records`Với`load_records`                                                                                                                                                                                                                                                              
4. 分別使用纯Python和NumPy 编写 `matvec(matrix, vector)`, dùng`best_time`n số lượng 4 ⁄64 và 1024 của thời gian tiêu thụ, tìm ra trên máy của bạn số gì thời gian trở nên nhanh hơn.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`下的每文件运行 `ast.parse`和 `ast.walk`, thống kê bao gồm`ast.ListComp``ast.Yield`和 `ast.With`Số tài liệu,并与前文表格核对──

### 提示(Công cớ)

**练习 1。**Từ `code/main.py`导入 `run_demo`, phân biệt với`seed=7`和 `seed=8`调用并用 `format_report`印结果―― phụ thuộc vào giá trị được tạo ra theo thời gian, và phân chia kích thước chỉ phụ thuộc vào `n`和 `test_fraction`, vì vậy giữ không thay đổi.

**练习 2。**Trước để xếp hàng thứ hai, số lượng kỳ lạ có giá trị trung bình của hai yếu tố.`[3, 1, 2]`和 `[4, 1, 3, 2]`Đăng danh sách`statistics.median`Đối với đó, cả hai phải cung cấp giá trị số hoàn toàn giống nhau.

**练习 3。**参考 `code/main.py`Trung `load_records`Không giữ lại logic giải thích của nó, nhưng thay đổi cho từng条 `yield`Mỗi người`Record`Thay vì thêm vào danh sách.`save_records`配合 `make_dataset(200_000)`生成测试文件,再对比 `peak_bytes(lambda: load_records(path))`Với`peak_bytes(lambda: sum(1 for _ in your_generator(path)))` Máy tạo phải được tiêu thụ trong vật thể có thể điều chỉnh, nếu không `peak_bytes`测到的只是创建生成器对象的开销;正确测法下的峰值应远小于列表版本──

**练习 4。**纯Python 版本可以以 `dot`Vì mô hình từng bước, số bản sao viết trực tiếp`np.array(matrix) @ np.array(vector)` `best_time`Đối với hai phiên bản kế hoạch và in theo kích thước thành bảng; trước khi so sánh thời gian, xin xác nhận kết quả tính toán của cả hai đều phù hợp.

**练习 5。**用 `Path.read_text`读取 mỗi tài liệu, dùng `ast.parse`解析语法树, tái sử dụng `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断是否包含某类节点──注意每个文件只计一次,因为概念一节中的表格统计是文件数──

## 核心术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html):列表、元组、集合、字典与推导式──
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html):作用域、类、代器与生成器──
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): toàn bộ các lựa chọn của trang trí, bao gồm:`frozen`Với`field`
- [collections 文档](https://docs.python.org/3/library/collections.html)- Có thể là:`Counter``defaultdict``deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html)- Có thể là:`islice``chain``product``batched` và các bộ phận phụ tùng
- [排序指南](https://docs.python.org/3/howto/sorting.html): hàm khóa, xếp hạng ổn định và nhiều hàm khóa.
- [timeit 文档](https://docs.python.org/3/library/timeit.html): làm thế nào để đo thời gian sử dụng mã nhỏ, và tại sao nên báo cáo giá trị tối thiểu
- [random 文档](https://docs.python.org/3/library/random.html): toàn局生成器`random.Random`例与可复现性──
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/):引入 `yield`của đề xuất và động cơ thiết kế
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): quy tắc phù hợp hình dạng hoàn chỉnh với biểu tượng
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2):NumPy 数组的设计及其高性能成因──
