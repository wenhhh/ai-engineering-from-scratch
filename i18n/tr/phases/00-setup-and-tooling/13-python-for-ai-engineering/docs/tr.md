# 面向 AI 工程的 Python(AI Mühendisliği için Python)

> Bu dersdeki kodların çoğu sadece bir küçük seti Python'un alışkanlıklı kullanım yöntemlerini kullanır. Matematik ve model dersleri bunlara bağımlı olmadan önce, bu araçları ilk önce öğrenmek gerekir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 读写课程代码 en sık kullanılan adet üslubu,解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包 (解包) 解包) 解包 (解包) 解包) 解包 (解包) 解包) 解包 (解包) 解包) 解包 (解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解包) 解包 (解包) 解包) 解 () 解 () 解 () 解 ()
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Share List)、可变默认参数(Mutual Default) 随耗的生成器(Generator)
-  Sadece standart kütüphanesi kullanılarak CSV ve JSON yükleyiciyi oluşturmak için  sabit bir bitki biçiminde bir bölüm fonksiyonu ve küçük bir miktarda küçük bir seri üreticisi
- Temiz Python ile 实现点积(Dot Product) ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ ≈ 
- 解释为什么纯Python 数值循环很慢,以及 NumPy 广播(广播) 如何将循环放进编译代码执行

## 问题(Problem)

Bu aşamada, derslerin tümü matematik prensiplerini ve model yapısını açıklamak için saf Python kullanıyor.`dataclasses`Ayrıca 187 dosya da kullanıldı.`random.seed`Ya da kurmuştur.`random.Random`Eğer bu alışkanlıkları bilmiyorsanız, matematik önerisini okumak istiyorsanız dikkatiniz, dil kurallarının ayrıntılarına çekilir.

Python'da hata bilgileri ortaya çıkarmaz, fakat hata sonuçlarını hesaplayan davranışlar da vardır: iki değişken isim aynı listeye işaret edebilir, bir isim değiştirerek diğerini değiştirir; öntanımlı parametreler bir çok çağrı arasında yukarıdaki değerleri korur; jeneratör bir kez geçtikten sonra boş olur, ikinci bir antrenman sırasına yol açar.

Son sorun hızdır. Test notlarımızda, saf Python döngüsünü gerçekleştirmek için bir milyon atış noktasına yaklaşık 30 milisaniye sürer. NumPy'nin bir atış noktası ile toplam süresi ise 1 milisaniye kadar değildir.

## 概念(Konsep)

### Neyi kullanıyorsun ?

Biz kullanıyoruz .`ast`模块解析了 `phases/*/*/code/`Aşağıda, her dilden farklı bir dosya kullanıldığı tahmin ediliyor.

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

导入语句 Aynı şekilde hangi standart modüllerinin en merkezi olduğunu görebilirsiniz. 541 dosyanın içinde 340'u var.`from __future__ import annotations`Başlangıçta 276 kişi içeri girdi.`dataclasses`- Evet.`math`- Evet.`random`和 `json`模块分别出现在187、175和126文件中;`collections`70 dosyada görünüyordu.`itertools`Sadece 4 dosyada göründü.

Hiç ders yok .`map()`Ya da`filter()`Bu işlerin tamamlanması için de bu yöntemler kullanılıyor.`sorted`- Evet.`min`- Evet.`max`Ya da`.sort`Ve içeri girdi .`key=`Bu ders, bu listelerin en önde gelen uygulamalarına odaklanır.

### 变量名只是对象的引用

Python'da, değişim bir nesne adı üzerine bağlanmış bir isim, nesneyi kendisiyle kopyalamaz. İki isim aynı listeye doğru yönlendirilince, bir isimle yapılan değişiklikler başka bir isim üzerinde de yansıtılır.

### Liste kalır işaret, sayı kalır sayı

Python listesi doğrudan sayısal değeri saklamaz, işaretler, her işaret tam bir Python nesneye işaret eder.`float`Bu konularda 24 字节 bulunmaktadır.`float64`数组会将原始8字节数值紧紧存放在同一块连续内存中.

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

List'in döngüsü her element üzerinde çok fazla iş yapmalı: açıklayıcı bir aşama bir şifre koduyla görevlendirmek, her element için önce bir nesne bulmak, iki işletim sayısının tiplerini kontrol etmek, float point乘法 işlevi yeniden düzenlemek ve sonuçları korumak için yeni bir Python yüzer nesne oluşturmak.

NumPy, iyi bir yerel kod döngüsünde orijinal değere doğrudan aynı algoritmik işlem yapar: tüm birim için yalnızca bir kez veri türünü kontrol eder, Python'un her bir elementine ayrı ayrı dağıtmaz.`(x - mean) / std`Bu sınıfdaki vektör fonksiyonu da bu düşünceyi takip eder. Her fonksiyon sadece bir sayı hesaplaması yapar ve kolayca bir gün sonra doğrudan tek bir NumPy 调用 olarak değiştirir.

### 列表保存全部元素,生成器每次只产出一个

Listesi yönlendirme biçimi, bir sonraki satırdaki kodun icrasından önce tüm elementleri bir kere oluşturur; jeneratör (generator) yalnızca bir sonraki elementin kullanıcının isteklerinde o elementin hesaplanmasını sağlar. Listesi kullanan bellek, elementlerin sayısı ile birlikte doğrusal olarak büyürken, jeneratörün bellek kullanımı ne kadar çok veri işlemesi olursa olsun neredeyse değişmez.

Üreticiler sadece bir kez geçebilirler. Son elementlere ulaştıktan sonra, her tekrar istek atılır.`StopIteration`Bu yüzden ikinci.`for`Bu süreçte hiçbir element elde edilmez. Her dönem bir veri kümesi okur. Bu nedenle her dönemde bir jeneratör yeniden oluşturulmalıdır.

带 yield'in üreticisi fonksiyonu ders kodunda pek fazla değildir, ancak derin öğrenim dersindeki veri yükleyicisi (Data Loader) tümü de oluşabilir bir seri akışıdır, bu nedenle bu kavram neredeyse her bir eğitim döngüsünde ortaya çıkar.

```figure
s0-list-vs-generator
```

## İhtiyacın olan diller

Bu bölümdeki her kod parçası bağımsız olarak çalıştırılabilir.`python3`执行即可──代码块 Python 3.11 veya yeni bir sürüm gerektirir, yani geliştirme ortamı dersinde kurulan sürüm.

### 1. √ konteyner ve çözülme

Python'da dört çeşit içe girmiş bir depo var.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

Aşağıdaki kod, verim değerinin listesi kopyalamayacağını göstermektedir.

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

İfadeler`[[0] * 3] * 2`Yapılan dış katman listelerinde aynı iç katman listelerinin iki yönü vardır; ve listelerden gelen metinler her satırda yeni iç katman listeleri oluşturur. Matematik aşamalar listelerden gelen metinler ile metinler oluşturur, bu nedenle, lütfen metinlerin alıntı biçimlerini kullanın.

解包(Unpacking) bir satır kod kullanarak dizideki elementleri birden fazla değişken adına verebilir,带星号'nin değişken adları kalan elementleri toplayabilir. f-string 则可以嵌入字符串中,也可以附带形式说明符在冒号后面.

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

Eğer bu anahtar yoksa,`dict.get`Birlikte çalışmaya devam et.`in`Üye kararlarının tüketimi neredeyse toplam büyüklüğü ile ilgisi yoktur.`{batch_size=}`Bu yazma yönteminin aynı zamanda değişim adı ve değeri basılması,调试时非常顺利.

Çekim`a[start:stop:step]`包含 `start`İçeriği yok`stop`, negatif indeksi gösterir son倒数〜 list 切片会生成一个新列表,因此对大列表做切片会复制其中的所有指针──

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

推导式 sadece bir satır ifadeler kullanarak, oluşabilir nesnelerden bir liste, bir sözlük veya bir topluluk oluşturur ve ifade ettiği gibi okunuyor.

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

Son sonuncu`if`Sadece uygun elemanları korumak;`for`Önceki ifade koşullu ifade olarak da yazılabilir.`a if condition else b`İki`for`子句'un icra sırası iki katlı嵌套 döngüsü ile tamamen aynıdır.

圆括号构造是生成器表达式──在 `sum(s * s for s in scores)`İçeride,`sum`Her seferinde sadece bir kare değerini okuyun, Python orta listeler oluşturmaz.`zip(*matrix)`Orta, yıldızlar her satırı bağımsız bir element olarak ayırıp içeriye aktarır, tekrar yapılır.`zip`Aynı konumda bulunan elementleri birbiriyle karşılaştırın.

### 3. 函数、参数与闭包

Öntanımlı değerler, parametreleri seçilebilir parametrelere dönüştürür; keyword parametre in调用显然出参数名;参数列表中单独的一个.`*`Bu, bir anahtar kelime argümanı oluşturur.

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

Sadece kullanın`train(data, 0.1, 3)`Bu şekilde bir yerlere doğru atılır.`TypeError`❖调用方必须写 `lr=0.1`Bu iki sayısal değer parametri, sırayla yazılmadan yanılışından dolayı gerçekleşmez.

İç katı fonksiyon`scale`引用创建的函数中 `factor`- Ne kadar istersen.`scale`Hayatta, Python bunu koruyacak.`factor`◊ Bu şekilde, dış kattaki yaratıcı değişkenliğinin işlevi kapatılma olarak adlandırılır.

`lambda`Bu isimsiz tek ifade işlevi.`key=`参数传入排序和极值函数,第 8 小节会展示具体写法──

Python sadece çalıştırılıyor.`def`语句当默认参数值求一次, sonra her defa kullanılmış默认参数lerin调用得到的都是相同的对象──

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

Eğer öntanımlı parametreler bir listede, kitlesinde veya bir toplumda bulunursa, öntanımlı değerleri bir şekilde ayarlayın.`None`, ve işlevi içinde yeni nesneler oluşturur.

### 4. 类与数据类(Dataklass)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__`- Evet.`__repr__`和 `__eq__`❖ 加上 `frozen=True`后, objects created after is irreplaceable, therefore can be used as a dictionary key or put into a collection.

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

`field(default_factory=...)`Bu nedenle, 3. bölümde bahsedilen ortak kayda sahip nesnelerin tuzağını çözmek için, her bir örnek için tek başına yeni bir liste oluşturulacaktır.

特殊方法(魔术方法) 把类连接到 Python 语法:`len(ds)`İşe yarayacak .`__len__`... ve ...`ds[2]`İşe yarayacak .`__getitem__`- Evet.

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

Hatta tanımlanmamış.`__iter__`- Nasıl?`list(ds)`里  `for`循环也能正常工作:Python 会依次使用0、1、2......调用`__getitem__`- Ben de .`IndexError`才停下──PyTorch'ın映射式数据集 (Karta tarzında bir veri kümesi) kullanımı`__len__`和 `__getitem__`Bu iki yöntem.

### 5. 代器与生成器

İçeri girebilecek her şey.`for`Çevre nesneleri ise değişen nesnelerdir.`iter()`Bir 代器 (Iterator) çıkarıp alabilirsin.`next()`则向代器请求下一个元素──没有更多元素时,它会抛出`StopIteration`- Evet.`for`Çember size otomatik olarak yardımcı olur .`next()`Ve o da buluştu .`StopIteration`- Durdurma.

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

函数体内 sadece ortaya çıkmak için `yield`, bu bir jeneratör işlevi. Onu kullanırken, bir dizi işlevi hemen yerine getirilmez, tersine bir jeneratör nesneye geri döner.`next()`才会运行到下一个 才会运行到下一个`yield`Orada durmadı.`list(gen)`Bu listede boşluk var çünkü ilk kez üretici tükeniyor.

Bir yazıcı bir satır okur.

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

`read_rows`Kayıtta saklanan her bir dosyanın bir satırı, önceki görüşme fotoğrafındaki bir satır.`read_rows`△ Burada örnekleri kısaca doğrudan bir çizgi kullanarak tutmak için; gerçek CSV dosyalarının iç iç içindeki çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi çizgi`csv`- Evet.

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

64 sitede CPython'da, bu listenin kendisi yaklaşık 8 MB rapor ederken jeneratör sadece yaklaşık 200 字节.`sys.getsizeof`Sadece statistik listelerinde bir dizi gösterge kullanılırken, tüm nesnelerin kendisi de daha fazla kayda sahip olur.`tracemalloc` Gerçek bellek zirvesini ölçmek                                                                                                                                                                                                                                                          

### 6. Ün下文管理器与异常

`with`语句 önce hazırlık kodunu, tekrar başlık kodunu, son olarak temizleme kodunu yerine getirecek; başlık kodunun sıradan bir şekilde atılması bile, temizleme kodunun hala çalışması olacaktır.`open()`Geri gönderilen dosyaların nesnesi, bir dosyanın geri gönderilmesinde otomatik olarak kapatılacak bir dosya yöneticisidir.

Sınav ve performans analizi dersinde bir tane yazdık.`__enter__`和 `__exit__``Timer`类──`contextlib.contextmanager`装饰器 bir jeneratörü aynı yöntemle aşağıdaki yazı yöneticisine dönüştürebilir:`yield`Önceden hazırlıklı kod,`finally`Bu da bir kod temizleme.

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

Makinenizdeki zamanın farklı olduğunu görüyorum.`except`Sözcükler arasında, yakalanmayı beklediğiniz özel tiplerin açıkça yazılması gerekir.`ValueError`Ya da`KeyError`不带异常类型的裸 `except:`连 `KeyboardInterrupt`Ayrıca bir birliği de yok olur, Ctrl + C'ye göre bu döngüyü kesemiyor. Giriş yasadışı olduğunda, açık bir bilgiyle birlikte bir eşya bırakın.`from None`- Evet.

### 7. 类注解、模块与主入口守卫

类型注解(Type Hint) okuyucuya bir işlevi almayı söyle 、返回什么──Python 运行代码时不会校验它们;静态类型检查器(如 mypy) 运行前进行检查──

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

Üstüne`from __future__ import annotations`Sonraki, Python her türü bir şerit olarak kaydetir, son satırın gösterdiği gibi.`Sequence`Gösterme `len()`和索引访问的任何对象(如列表或元组);`Iterable`İçeri girebilecek her şeyi göster .`for`Çevre nesneleri.`typing`导入同名类型,效果同适用──

Her biri .`.py`文件都是一个模块 (Module) ⋅当你用 (When you use)`python3 file.py`Kayıtları doğrudan yürütürken Python onu kullanacak.`__name__`设为 `"__main__"`Ve diğer modüller içeri girdiğinde,`__name__`则是模块名. 主入口守卫保证 只有直接运行时才调用 `main()`Çünkü bu koruyucu var.`code/tests/`Orta testler için bir ders .`main.py`Bu bir gösteri programı başlatmak için yeterli değil.

### 8. 文件、JSON、CSV ve排序

`pathlib.Path`Kullan .`/`拼接路径,并且可以用一次调用读写整个文件──读写文本时请始终显式传入 `encoding="utf-8"`, çünkü öntanımlı kodlama işletim sistemine bağlıdır.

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

JSON, sayıları dijital tip olarak saklar, CSV'nin geri gönderdiği her bölüm ise tüm karakterler, bu nedenle her bölümün tipini elden değiştirmelisiniz.`newline=""`Bu da öyle .`csv`官方文档明确给出的要求──

`key=`Python'a döndürme fonksiyonu, her element karşılaştırıldığında gerçekte kullanılan anahtar değerini,`sorted`- Evet.`min`和 `max`%s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s

### 9. 计数、分组与代器工具

Aşağıdaki iki standart kütüphane modülü, sıradan listeler ve sözlüklerde bulunmayan veri yapısı ve generasyon araçları sağlar.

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

`Counter`İstatistik olarak kullanılabilir elementlerin (örneğin etiket veya kelimeler) sık sık kullanılması;`defaultdict(list)`İlk ziyaretinde yeni anahtarlar otomatik olarak boş bir liste oluşturur, boşlukları belirlemek için bir grup döngüsü oluşturur.`deque(maxlen=3)`Dördüncü element eklendiğinde en eski elementleri otomatik olarak çıkarıp, yeni kayıpların kayıp penceresini oluşturur.`enumerate`Aynı zamanda her element ve göstergeyi de verir.

`product`Üst düzey birleştirme, çok uygun bir süper parametre ağ arama;`chain`Bir sürü nesneyi toplayıp birbiriyle bağlayın.`islice`Herhangi bir 代器 (örneğin jeneratör) için parça yapabilirsiniz.`islice`- Evet.

### 10. Neden değer döngüsü bu kadar yavaş ?

`dis`模块 bir işlevi gerçekleştirmek için tüm karakter kod talimatları için bir açıklayıcıya basılabilir.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

- Evet .`FOR_ITER`Bu yönlendirmeye göre, her işlem bir elementin tekrar tekrar çalışması gerekir.

Ne kadar az adım atılırsa, döngü daha hızlıdır.`sum`- Evet.`map`- Evet.`zip`Bu tür yerleşik fonksiyonlar C 言語で实现 edilir. Bu tür farklılıkları saf Python'da ölçmek için kullanılan bir bölümdür.

## 动手实现(Build It)

Şimdilik, sonraki kursların temel bileşenleri kullanılacak.`code/main.py`- Evet .`code/tests/test_main.py`则对其进行测试――下面的每个代码块都可以独立运行――

### 1. adım: Kayıt tipi ve veri kümesi yükleyici

Bu yükleyici CSV dosyalarını veya JSON dosyalarını bir yapı olarak okuyor: bir bütün tip etiket ve bir alt nokta özelliklerinden oluşan bir grup.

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

İlk satır özellik adını ve sırasını belirler.`DictReader`和 `json.loads`Dosyada sırayı tutmak için kilitler vardır.`row_to_record`İlk satırda belirtilen sırada birbiriyle okunur.`ValueError`Bu yüzden, zararlı veriler en başta ortaya çıkıyor.`main.py`里还包含 `save_records`Bu iki biçimi de kaydetmek için kullanılır.

### İkinci adım: sabit bir dizi tohumların eğitim/testerleme bölümü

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

`random.Random(seed)`创建是私有随机数生成器;而 创建是私有随机数生成器;而`random.seed(seed)`Tüm modüllerin paylaşılan genel jeneratörünü yeniden yerleştirir, böylece diğer kitaplarda bir düzenleme senin sıralamayı değiştirebilir.`random.seed`96'sı kuruldu.`random.Random`Yeni kod yazırken özel bir jeneratör kullanın.

Bu işlevi bir indeks listesi olarak değiştirmez. Bu nedenle, gönderilen orijinal listesi değiştirmez. Aynı bitki her seferinde tamamen aynı bölünme elde eder.`ValueError`◊ Lütfen öncelikle verileri ayırın, yeniden standartlandırmayı uygulayın ve böylece verilerden öğrenme adımlarını atın.

### 第 3 步:小批量(Mini-batch) jeneratör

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

`islice`Her zaman en çok çıkardığım şey.`batch_size`个元素──`batches`Sadece bağımlı.`iter()`Bu nedenle, aynı zamanda listeleri ve diğer üreticileri de alabilir. Toplam uzunluk bir grup büyüklüğünün tam sayısı değilse, son bir grup daha küçük olur. Eğer model belirli bir grup şeklini isterse, aktar.`drop_last=True`Bu sonuncu kısmı terk edebilirim.

Bu yüzden iki işlevi ayırmak, çünkü jeneratör işlevi ilk kez kullanılır.`next()`之前一行代码都不会运行──如果把参数校验放进生成器内,那么`batches(data, 0)`Bu nedenle, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir kez, bir`batches()`Çünkü jeneratör sadece bir kez veri sağlayabilir.

### 第4 aşama: Kütle Matematik ve Standardizatör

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

Üstüne`strict=True`后, iki vektörün uzunluğu farklı olduğunda,`zip`Çıkarıp gideceğim.`ValueError`Eğer eklemezse,`zip`Kısa bir dizi sona erdiğinde sessizce durdu ve yanlış sonuçlara geri döndü.`strict`Python 3.10 veya yeni bir sürüm gerektirir.

`std`Üstelik`n`, bu nedenle toplam standart farkı hesaplanır.`statistics.pstdev`Birliği; örnekle daha büyük bir toplam bölünme oranını tahmin ettiğinizde, bölünme değişmesi gerekir.`n - 1`- Evet.

`make_standardizer`Bu bir kapak: sadece bir kez ortalama değer ve standart farkı hesaplamak için eğitim süreci, ve onları korumak için.`standardize`Orta. Aynı işlevi test çizgisine uyguladığınızda, test verileri herhangi bir istatistik kaydını etkilemez.

### 第5 步:完整运行

`code/main.py`Bu yapıları bir arada birleştirmek: iki yapıtan 400 adet kayıt oluşturur, CSV ve JSON olarak kaydedilir ve tekrar okur; sonra bir eğitim kümesi ve test kümesi ayırır, bir eğitim kümesine uygun bir standartlaştırıcı oluşturur ve her bir 48 maddeye göre her kaliteyi hesaplar.

最近质心分类器(Nearest-centroid Classifier) için her sınıf için保存一条平均值特征向量,预测时返回平均值向量离输入最近的那个类──`fit_centroids`Her seferinde sadece bir satır eklenir, bu yüzden tüm antrenmanı bir anlık olarak belleğe koymak zorunda kalmaz.`predict`- Evet.`key=``min()`En son içerikleri bul.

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

Bu iki özellikin ölçek farkı son derece büyüktür: İkinci özellikin dağılımı ilk özellikten on kat daha fazladır, bu nedenle orijinal özelliklerde mesafe hesaplamasına hakimdir ve bu da başlangıçtaki doğruluk oranının düşük olmasına neden olur.

### 第6 aşama: hız ve akış ölçümü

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

`best_time`Rapor, çok sayıda çalışmanın en hızlı bir şekilde gerçekleşmesi için kullanılır. Makinadaki diğer sonraki programlar sadece çalışmanın süresini uzatır. Bu nedenle en az değer gerçek hesaplama işlemine en yakın şekilde gerçekleşir.`timeit`Modlock'un dosyası da aynı önerileri verdi.

Python 3.11'in test defterinde, indeks döngüsü yaklaşık 33 ms, zip sürümü yaklaşık 30 ms sürüyor.`map`版本约14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`和 `operator.mul`C 实现, her element run'un字节码指令少得多──内存数字也复现前文的对比图:列表约4MB,而生成器不到1 KB──

## 实际应用(Use It)

### 标准库里的现成版本

Sadece el yazmış olduğunuz büyük çoğunluk Python standart kitaplarında tam olarak test edilmiş bir gerçekleşme olmuştur.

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

Bu ders Python 3.11, yani `main.py`Kendimi gerçekleştirdim.`dot`和 `batches`Python 3.11'de çalıştırıldığında bu kod sadece ilk satır basılıyor.

### Ül编译数组完成同样计算

Python'da  ortam ortamı oluşturmak için iyi bir sanal ortamda NumPy kurmak, örneğin, yürütmek `uv pip install numpy`本课的代码与测试本身不依赖于它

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

Test notlarımızda, NumPy 1 ms'e kadar sürmez, tam Python'un sürümü ise 30 ms'dir. İki sonuçta son birkaç sayıdaki küçük fark vardır. Bu da iki toplam çarpımın sırasındaki farklılıkların nedeni.

NumPy 之所以更快, üç nedeni var:

- Hedefler 8 字节的原始 `float64`Bir blokta bir sayı varken, bir sayı listesi her element için bir 8 字符 gösterge eklenir ve bir 24 字符 yüzen nesne gerekir.
- 循环运行在已编译的本地代码中:NumPy tüm bloklar için yalnızca bir kez veri türünü kontrol eder, tek bir öğe için Python nesneleri oluşturmaz.
- Sohbette saklanan sayı değerleri NumPy'nin SIMD yönergeleri kullanmasına izin vererek, bir yönerge ile birden fazla sayı değerini aynı anda işleyebilmesine izin vererek.

Bir NumPy'nin sabit maliyetinin bir kez kullanılması çok küçük bir Python döngüsünden daha fazla olabilir.

### 广播(Yapışım)

NumPy'nin, farklı biçimlerin bir araya gelmesi için kodunuza bir döngü yazması gerekmiyor.`make_standardizer`Hayatın var.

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

NumPy iki biçimi son boyuttan önüne göre birbiriyle karşılaştırır: iki boyuttan biri 1 olarak veya birinden eşittirken, bunlar uyumludur; eksik olan ön yönlü boyut bir şekilde 1 olarak görülür.

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

Son bir satır çok kolay bir çukur: Son 2 ve 3 oranını koy, ikisi de aynı değil ve 1 için de değil.`keepdims=True`- Evet.

## 交付物(Gemiş Ol)

本课交付物为 `outputs/prompt-python-review.md`, bu bir AI ve veri projesi Python kodunun inceleme önerisi bir kelime. Bir dosya veya bir kez farklı bir dosya ile aktarılınca, bu dersin konuşulan alışkanlıkları ve sessiz hataları ile ilgili sorular sorulur:

- 共享引用与可变默认参数
- Sonrasında ikinci bir çağla tekrar okuduk.
- Ya da sadece tüm ülkenin tohumlarının rastgele sayısına bağlı olarak.
- Testlerdeki bilgi istatistiklerine karıştı
- Büyük sayısal bir dizi için saf Python döngüsü kullanmak

Her bir yer için belirlenen bir yer, neden ve doğrudan yapıştırılabilir bir düzeltme programı bulunur.

## 练习(Eğitimler)

1. 运行  İşlem`main.py`Orta `run_demo(seed=8)`, çıkış sonuçlarında meydana gelen değişimlerin ve değişmeyenlerin değişmesini bulup, neden büyüklükte değişme olmadığını açıklamak.
2. Sadece Python ile yazıyorum.`median(values)`, Çekil sayı uzunluğu ve çift sayı uzunluğu listelerinde kullanılır `statistics.median`校验其结果──
3. 编写生成器 `stream_records(path)`, CSV dosyalarından her seferinde bir yazı çıkıyor`Record`❖ 200.000 行 içeren bir dosya oluşturmak, kullanmak`tracemalloc`- Karşılaştır .`stream_records`ile`load_records`İç kayda değeri:
4. Ayrıcalık için saf Python ve NumPy`matvec(matrix, vector)`, `best_time`Ölçüm boyutları 4⁄64 ve 1024'in tüketimi zamanını, makinenizdeki NumPy'yi bul.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`Aşağıdaki her dosya çalışacak.`ast.parse`和 `ast.walk`, istatistik içerir`ast.ListComp`- Evet.`ast.Yield`和 `ast.With`Bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede, bu sayede,

### 提示(İşaretler)

**练习 1。**- Evet .`code/main.py`导入 `run_demo`, 分別以`seed=7`和 `seed=8`调用并用 `format_report`印結果── DATA üretilen değerlerin değişmesine bağlıdır, bölünme büyüklüğü ise `n`和 `test_fraction`Bu yüzden değişmez.

**练习 2。**Birinci sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada sırada`[3, 1, 2]`和 `[4, 1, 3, 2]`Listeye çıkıp`statistics.median`Buna karşılık, ikisi de tamamen aynı sayı değerini vermelidir.

**练习 3。**Referans`code/main.py`Orta `load_records`Ve çözümü sakladı, ama değişti.`yield`Her biri .`Record`Bu listede eklenmek değil.`save_records`配合 `make_dataset(200_000)`生成测试文件,再对比 `peak_bytes(lambda: load_records(path))`ile`peak_bytes(lambda: sum(1 for _ in your_generator(path)))` Üreticiler, kullanılabilir nesnelerin içinden tüketilmelidir, aksi takdirde `peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。**純 Python 版本可以以 `dot`Modelle birbiriyle, numPy  versiyon ise doğrudan yaz `np.array(matrix) @ np.array(vector)`- Kullanıyorum.`best_time`İki versiyon için bir tablo olarak boyutlara göre basılmış; karşılaştırma süresi önceden önce iki hesaplama sonuçlarının aynı olduğunu onaylayın.

**练习 5。**Kullan .`Path.read_text`Her dosyayı oku, kullan `ast.parse`解析语法树,再用 `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断是否包含某类节点──注意每文件只计一次,因为概念一节中的表格统计是文件数──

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

## 延伸阅读(Daha Fazla Okumak)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)Liste, grup, koleksiyon, kitaptaki ve önerilen yöntemler
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html):作用域、类、代器与生成器──
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): Dekorasyon cihazının tüm seçenekleri,`frozen`ile`field`- Evet.
- [collections 文档](https://docs.python.org/3/library/collections.html)- ...`Counter`- Evet.`defaultdict`- Evet.`deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html)- ...`islice`- Evet.`chain`- Evet.`product`- Evet.`batched` ve onun kombinasyonları 
- [排序指南](https://docs.python.org/3/howto/sorting.html):key fonksiyonları、稳定排序以及多键排序──
- [timeit 文档](https://docs.python.org/3/library/timeit.html): nasıl küçük bölüm kod tüketimini ölçmek ve neden rapor edilmesi gereken en az değer
- [random 文档](https://docs.python.org/3/library/random.html)Tüm bölge jeneratörleri`random.Random`例与可复现性──
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/):引入 `yield`Öneriler ve tasarım motorları:
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): tam şekil uyum kuralları ve şablonlar
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2)NumPy 数组のデザインとその高性能因子──
