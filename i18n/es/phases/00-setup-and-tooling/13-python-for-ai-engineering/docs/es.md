# 面向 AI 工程的 Python(Python para la Ingeniería de IA)

> La mayoría de los códigos de este curso sólo utilizan un pequeño conjunto de métodos de Python convencionales (Idiom) ⋅ antes de que los cursos de matemáticas y modelos dependen de ellos, primero aprenda este conjunto de herramientas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 读写课程代码常用法, de desembarazo (desembarazo) con f-string hasta datos (dataklas) con推导式 (comprensión)
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Compartidos Lista) 可变默认参数(Mutuable Default) con el generador de desgaste(Generador)
-  sólo utilizar la biblioteca de estándares para escribir CSV y JSON 加载器、 fijarse con la función de división de la semilla y el pequeño lote(Mini-batch) generador
- Utiliza pure Python 实现点积(Dot Product) ≈ media y estándar,并测量 su velocidad de funcionamiento y el uso de memoria
- explica por qué el ciclo de valores de Python puro es lento, así como NumPy 广播(Broadcasting)

## 问题(El problema)

En el curso de esta etapa, todos los cursos utilizan Python puro para explicar los principios y estructuras de los modelos matemáticos.`dataclasses`Además, se han utilizado 187 documentos.`random.seed`O creado .`random.Random`Si no estás familiarizado con estas prácticas, cuando estabas pensando en leer matemáticas, la atención te quedaría arrastrada por el lenguaje.

Python también tiene algunos comportamientos que no emitirán información errónea, pero calcularán resultados erróneos: dos nombres variables pueden indicarse a la misma lista, a través de uno de los cuales la modificación de nombre cambia al mismo tiempo que cambia el otro; los parámetros predeterminados conservarán el valor anterior entre varias veces de uso; el generador se volverá vacío una vez después de la generación, lo que provocará una segunda ronda de entrenamiento.

El último problema es la velocidad. En nuestro libro de pruebas, para ejecutar un millón de puntos de movimiento en un ciclo de Python, el tiempo de ejecución de un ciclo de movimiento de Python es de 30 milisegundos, mientras que para calcular el número de puntos de movimiento de un ciclo de movimiento de Python, el tiempo de movimiento de movimiento de un punto es de menos de 1 milisegundos.

## 概念(El concepto)

### ¿Qué es lo que estás haciendo?

Nosotros usamos`ast`模块解析了                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `phases/*/*/code/`Se han calculado al menos una vez los archivos de cada idioma.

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

导入语句 También puede ver cuáles son los módulos estándar más centrales.`from __future__ import annotations`En primer lugar, 276 personas han ingresado.`dataclasses`¿Qué es eso?`math`¿Qué es esto?`random`Y `json`模块分别 aparece en 187、175 y 126 文件;`collections`Aparecen en 70 archivos, y...`itertools`Sólo aparece en 4 documentos.

 no hay ningún curso `map()`O `filter()`, ya que la propuesta ya ha completado estos trabajos.`sorted`¿Qué es esto?`min`¿Qué es esto?`max`O `.sort`Y no se transmitió .`key=` Los documentos de los parámetros superan los 140 . Este curso se centrará en los usos habituales de estas listas.

### 变量名只是引用对象的引用

En Python, la variación se refiere al nombre de un objeto. La operación de asignación de valores pone un nombre atado a un objeto, no copia el objeto en sí mismo. Cuando dos nombres se refieren a la misma lista, las modificaciones realizadas a través de un nombre se reflejan en otro nombre.

### 列表存的是指针,数组存的是数字

La lista de Python no guarda directamente valores numéricos, sino que guarda puntos, cada uno de los cuales se dirige a un objeto completo de Python. En el CPython de 64 lugares, cada uno de los puntos ocupa 8 caracteres, mientras que cada uno de los puntos representa 8 caracteres.`float`El objeto también debe tener 24 字节; en comparación, el número de `float64`El número de números de los 8 caracteres originales se mantiene en el mismo bloque de memoria continua.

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

El ciclo de la lista tiene que hacer un montón de trabajo en cada elemento: el explicador ejecuta una instrucción de código de guión por línea, busca objetos en cada elemento, revisa los tipos de dos operantes, vuelve a recurrir a la función de flotación de puntos y crea una nueva función de Python flotante para objetos para guardar los resultados.

NumPy se utiliza en un buen ciclo de código local para compilar el mismo cálculo al valor original: sólo revisa un tipo de datos para un conjunto de bloques enteros, y no distribuye Python por cada elemento a un objeto.`(x - mean) / std`, por el libro de base para correr ciclo. La función de velocidad en esta clase también sigue esta idea. Cada función sólo hace un número de operaciones, para facilitar su día después directamente sustituido en un solo NumPy 调用.

### 列表保存全部元素, generador por cada vez que sólo se produce uno

La lista de inducción se construye una vez antes de la ejecución de la siguiente línea de código; el generador (Generador) calcula el siguiente elemento solo cuando el usuario lo solicita. La memoria de la lista aumenta con el número de elementos, mientras que la memoria del generador se mantiene casi inalterada, independientemente del número de datos procesados.

El aparato de producción sólo puede atravesar una vez. Hasta el último elemento, cada re-petición se lanza.`StopIteration`, por lo tanto , segundo .`for`En cada época, se lee un conjunto de datos, por lo que hay que volver a crear un generador en cada época.

带 yields de la función de generador no son numerosos en el código de los cursos, pero los cargadores de datos en los cursos de aprendizaje profundo (Data Loader) son todos los flujos de lote generables, por lo que este concepto aparece casi en cada ciclo de entrenamiento.

```figure
s0-list-vs-generator
```

## ¡Los idiomas que necesitas!

Cada código en este apartado puede funcionar de forma independiente.`python3` ejecutar                                                                                                                                                                                                                                                             

### 1. √ Contenedor y desembarazo

Python tiene cuatro contenedores incorporados, para determinar su escenario adecuado.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

En el siguiente párrafo se muestra que el valor de asignación no copiará la lista.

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

Expreso `[[0] * 3] * 2`En la lista de niveles externos hecha hay dos referencias a la misma lista de niveles internos; mientras que la lista de introducción se hace para cada línea de creación de una nueva lista de niveles internos.

解包(Unpacking) se puede usar una línea de código para dar a los elementos de la secuencia varios nombres de variaciones, con números de variaciones para recoger los elementos restantes.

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

Cuando la clave no existe,`dict.get`¿Cómo se puede hacer esto?`in`El tiempo de uso de los miembros de la Junta de Jueces no tiene relación con el tamaño del conjunto.`{batch_size=}`Esta forma de escribir se imprime al mismo tiempo en el tiempo.

切片                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `a[start:stop:step]`包含 `start`Y no contiene`stop`, indice negativo indica que desde el final de la lista, los fragmentos generarán una nueva lista, por lo que se copiarán todos los puntos de la lista.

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

推导式 sólo utiliza una línea de expresión en la que puede construir una lista, un diccionario o un conjunto de objetos de generación, que se lee como una fórmula matemática que se expresa.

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

末尾的 `if`Sólo se conservarán los elementos que cumplan las condiciones;`for`La expresión anterior también puede ser escrita como expresión condicional.`a if condition else b`• dos`for`El orden de ejecución de los 子句 es exactamente el mismo que el ciclo de los dos niveles de emplazamiento.

圆括号构造 es el expresamiento de generador.`sum(s * s for s in scores)`En el medio,`sum`Cada vez que sólo se lee un valor cuadrado, Python no construirá una lista central.`zip(*matrix)`En el medio, el número de estrellas se descompone cada línea en elementos independientes, se transmite, re-`zip`Colocar los elementos de la misma posición en pareja.

### 3. Función ∞ Parámetro y cierre

默认值使参数变成可选参数; 关键字参数在调用时显然写出参数名; 参数列表中的单独一个`*`¡La palabra clave es la única que puede ser usada!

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

Usar sólo en clave`train(data, 0.1, 3)`Esta posición se lanza directamente.`TypeError`◊调用方必须写 `lr=0.1`, así dos parámetros numéricos no se producen por el orden escrito en contra y no se resuelve en el error.

La función de nivel interno`scale`引用创建中的函数 `factor`Sólo que...`scale`Hay, Python siempre lo mantendrá.`factor`◊ Esta función de la variación de los creadores de la capa externa se llama cierre (closure) ◊ posterior 动手实现中的标准化器就用闭包保存训练集统计量

`lambda`Es una función de expresión única sin nombre.`key=`参数传入排序和极值函数, 第8 小节会展示具体写法──

Python sólo está en ejecución`def`语句当对默认参数求值一次,后每次使用默认参数调用得到的都是同一个对象──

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

Cuando los parámetros por defecto deben ser una lista, un guión o un conjunto, por favor, establezca un valor por defecto para`None`, y crear nuevos objetos dentro del cuerpo de la función.

### 4. 类与数据类(Dataclase)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__`¿Qué es esto?`__repr__`Y `__eq__`✿加上 `frozen=True`后, objetos creados después de la creación es inalterable, por lo que puede ser utilizado como un guión o como un conjunto.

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

`field(default_factory=...)`Se creará una nueva lista para cada caso, para así resolver el problema de objetos comunes y confidenciales mencionados en el apartado 3 dentro de la clase de datos.

特殊方法(魔术方法)把类连接到Python 语法:`len(ds)`¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡`__len__`, y`ds[2]`¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡`__getitem__`¿Qué es eso?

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

Incluso no hay definición `__iter__`¿Cómo?`list(ds)`里  en el`for`循环也能正常工作:Python 会依次使用0、1、2......去调用 `__getitem__`Hasta que me encuentre .`IndexError`才停下──PyTorch's映射式数据集(Mapa-style Dataset) el uso de`__len__`Y `__getitem__`Estos dos métodos.

### 5. 代器与生成器 代器 y generadores

Todo lo que pueda entrar.`for`Los objetos del ciclo son objetos que pueden ser rotados.`iter()`Se puede sacar de un Iterador,`next()`Cuando el elemento siguiente se requiere, no hay más elementos.`StopIteration`¿Qué es eso?`for` ciclo te ayudará a auto-调用 `next()`, y se encontró .`StopIteration`时停下.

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

函数体内 sólo para aparecer `yield`, es una función del generador. Cuando la utilice, la función no se ejecuta de inmediato, sino que regresa a un objeto del generador.`next()`Sólo iremos a la siguiente.`yield`No se detuvo allí.`list(gen)`Se ha quedado en la lista, porque ya se ha agotado el generador por primera vez.

El aparato puede hacerlo una sola vez sólo para leer un documento.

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

`read_rows`Cada vez que sólo hay una línea de archivo en la memoria, es la que está en la foto anterior.`read_rows` Para mantener el ejemplo breve directamente con la estadía de la parte; el verdadero código de código de CSV puede contener la estadía de la parte interna, por lo que la parte de la estadía puede utilizar la base de datos.`csv`¿Qué es eso?

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

En 64 sitios de CPython, esta lista en sí misma reporta alrededor de 8 MB, mientras que el generador solo tiene alrededor de 200 字节.`sys.getsizeof`Sólo se calcula la cantidad de datos que se pueden utilizar en el conjunto de los puntos de referencia, y el número total de objetos en sí mismo también ocupa más memoria.`tracemalloc` Medir el máximo de memoria real  Ya lo hemos usado en las clases de análisis de rendimiento y de prueba.

### 6. 上下文 gerente y las anomalías

`with`语句 primero ejecutará el código preparado, volverá a ejecutar el código principal, finalmente ejecutará el código de limpieza; incluso si el código principal se desprende de lo inusual, el código de limpieza también seguirá funcionando.`open()`objet de archivo de devolución es un administrador de texto de archivo que se cierra automáticamente en el momento de su retorno 

En el curso de análisis de rendimiento, escribimos un cuadro.`__enter__`Y `__exit__`de la `Timer`类──`contextlib.contextmanager`装饰器 puede convertir un generador en el mismo modo que el siguiente gerente de texto:`yield`Antes está listo para el código,`finally`El bloqueo es el código de limpieza.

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

El tiempo que se consume en tu máquina es diferente.`except`En el contexto de la frase, debe escribir claramente sobre el tipo específico de anomalías que espera capturar, por ejemplo:`ValueError`O `KeyError`不带异常类型的裸 `except:`连 `KeyboardInterrupt`También se puede absorber, lo que lleva a que Ctrl + C no pueda interrumpir el ciclo que contiene. Cuando la entrada es ilegal, por favor, deje con una información clara de las anomalías; si desea sustituir con su propio periódico error el uso original, puede añadir.`from None`¿Qué es eso?

### 7. 类注解、模块与主入口守卫

类型注解(Type Hint) le dice al lector que una función recibe lo que 、 devuelve lo que──Python en el código de ejecución no los va a probar;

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

Además`from __future__ import annotations`后,Python 会把每条类型注解保存成字符串, así como la última línea de输出所示.`Sequence`Muestra apoyo`len()`y cualquier objeto visitado por los índices, como la lista o el grupo de datos;`Iterable`Quiero decir cualquier cosa que pueda entrar.`for`环的对象── muchos documentos de los cursos`typing`导入同名类型, efecto también se aplica¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Cada uno .`.py`文件都是一个模块 (Módulo) ⋅当你用 `python3 file.py`Cuando se ejecute el archivo, Python lo hará.`__name__`设为 `"__main__"`Cuando otros módulos se introdujeron en ella,`__name__`则是模块名.                                                                                                                                                                                                                                                            `main()`❖ Porque hay este guardia,`code/tests/`En medio de los ensayos se puede concentrarse en`main.py`Y no se puede llevar a cabo un programa de demostración.

### 8. 文件、JSON、CSV y la clasificación

`pathlib.Path`¿ Qué ?`/`拼接路径, y puede utilizarse una sola vez para leer y escribir todo el archivo.`encoding="utf-8"`, porque el código por defecto depende del sistema operativo.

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

JSON conservará el número como tipo digital, mientras que cada pasaje de CSV devuelto es un todo de caracteres, por lo que debe transformar manualmente cada pasaje de tipo.`newline=""`, eso también .`csv`官方文档明确给出的要求──

`key=` Función regresa Python en comparación con cada elemento de valor clave realmente utilizado,`sorted`¿Qué es esto?`min`Y `max`Todos los elementos de Python se mantienen en orden relativo. Los elementos de Python se mantienen en orden relativo.

### 9. 计数分组与代器工具 计数分组与代器工具 计数分组与代器工具 y herramientas y herramientas y herramientas

A continuación, estos dos módulos de la biblioteca de estándares proporcionan una estructura de datos y herramientas de generación que no existen en la lista y el diccionario ordinarios.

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

`Counter`Usado para la estadística de los elementos que pueden ser utilizados en la frecuencia de los elementos (como los etiquetas o los valores de los valores);`defaultdict(list)`En la primera visita a la nueva clave se crea automáticamente una lista de espacio en blanco, haciendo que el grupo de círculos de la provincia de juzgar la lógica de espacio en blanco;`deque(maxlen=3)`Cuando se inserta el cuarto elemento, se expulsa automáticamente el elemento más antiguo, formando una ventana de deslizamiento de la pérdida reciente;`enumerate`También dará a cada elemento y su índice.

`product`Productos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información.`chain`Colocar varios objetos que pueden ser generados.`islice`Se puede hacer pedazos de cualquier generador (incluido el generador).`islice`¿Qué es eso?

### 10. ¿Por qué el ciclo de valores es tan lento?

`dis`模块 puede imprimir un explicador para ejecutar todas las instrucciones de código de un tipo de función.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

Desde`FOR_ITER`Para saltar hacia atrás de la instrucción, cada procesamiento de un elemento debe correr una y otra vez cada vez más veces aproximadamente para ejecutar 10 字节码命令(llamado de instrucción específica con Python 版本略有差异) 

Cuando se ejecutan pocos pasos en forma de código, el ciclo se hace más rápido.`sum`¿Qué es esto?`map`¿Qué es esto?`zip`Esta clase de funciones integradas se realiza en C. La parte de la implementación se mide en Python puro, mientras que la parte de la aplicación real se coloca en el ciclo completo de NumPy.

## 动手实现(Construirlo)

Ahora se utilizará el componente básico para construir los cursos posteriores.`code/main.py`¿ Qué ?`code/tests/test_main.py`Se ha realizado un test para ello. Cada bloque de código de abajo puede funcionar independientemente.

### Paso 1: Tipo de registro y cargador de datos

Este cargador lee los archivos CSV o JSON en una estructura unificada: un conjunto de elementos y un tipo de etiqueta completo.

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

La primera línea determina el nombre del rasgo y su orden.`DictReader`Y `json.loads`Se trata de un código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de`row_to_record`Se leerán en orden determinado por primera línea, por primera vez, por nombre, por falta de etiquetas, falta de características o excedentes, así como por tipo de documentos desconocidos, y se lanzarán directamente con una explicación.`ValueError`, que los archivos de datos dañados se exponan al principio.`main.py`里还包含 `save_records`, para escribir los registros de estos dos formatos.

### Paso 2: Formación / prueba de los grupos de semillas fijas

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

`random.Random(seed)`创建是私有随机数生成器; y 创建是私有随机数生成器; y 创建是私有随机数生成器; y 创建是私有随机数生成器;`random.seed(seed)`Reinstalar todos los módulos de generación general compartida, así que una sola modificación en otros cuartos puede cambiar tu secuencia de secuencias.`random.seed`,96               `random.Random`; Cuando escriba un nuevo código, use un generador privado。

Esta función se compone de una lista de índices, por lo que no se modifica la lista original de la entrada. Cada vez que se distribuye la misma cantidad de semillas, se retenga al menos una muestra.`ValueError` Por favor, debe ser necesario primero dividir los datos, reexécuter la estandarización etc. para los pasos de aprendizaje de los datos.

### Sección 3: Producción de pequeñas cantidades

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

`islice`Cada vez que más de los generadores se extraen`batch_size`个元素── es el mismo.`batches`Sólo depende de`iter()`, por lo que tanto puede recibir listas, también puede recibir archivos y otros generadores. Cuando la longitud total no es el número completo de veces el tamaño de la batería, la última batería es menor; si el modelo requiere una forma de batería fija, transmite.`drop_last=True`Incluso puede dejar este último resto de la cantidad de veces.

之所以分成两个函数, es porque la función generadora en el primer调用 `next()`之前一行代码都不会运行──如果把参数校验放进生成器内部,那么`batches(data, 0)`El error se produce hasta que el ciclo interno del entrenamiento se retrasa; el estrado se escribe en función ordinaria y puede ser utilizado en el momento de la revisión de los elementos.`batches()`, porque el generador sólo puede proporcionar una vez datos.

### Paso 4: Matemáticas y estandarización de la masa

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

Además`strict=True`后, una vez que dos vectores de longitud diferente,`zip`¡ Me voy a dejar!`ValueError`Si no lo añade,`zip`Cuando la serie terminó, el silencio se detuvo, y regresó a los errores de la presentación.`strict`参数 necesita Python 3.10 o una versión actualizada.

`std`Además de`n`, por lo que se calcula que el estándar de diferencia general, con`statistics.pstdev`Una línea; cuando se utiliza la estimación de la muestra de mayor grado de separación del cuerpo general, la matriz necesita ser modificada para `n - 1`¿Qué es eso?

`make_standardizer`Es un cierre: sólo calcula una vez el valor medio y el estándar de diferencia en el entrenamiento, y los mantiene en su existencia.`standardize`En la normalización de la normalización de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la de la función de la de la función de la de la de la función de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de

### Sección 5: Completo funcionamiento

`code/main.py`Colocar estos bloques en una sola pieza: generó 400 artículos de dos bloques, guardados en CSV y JSON de nuevo y de nuevo; luego dividido en entrenamiento y ensayo, se adaptó a un estandarizador en entrenamiento, y calculado en cada lote de 48 artículos.

最近质心分类器(Nearest-centroid Classifier) para cada clase guardar una entrada de la categoría, predicción de tiempo de regreso de la entrada de la categoría más reciente.`fit_centroids`Cada vez sólo se agrega un lote de líneas, por lo que nunca es necesario leer todo el entrenamiento en memoria;`predict`则用带   entonces`key=`de la `min()`找出最近的质心──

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

La diferencia de escala de estas dos características es muy grande: la dispersión de la segunda característica es diez veces mayor que la primera, por lo que en la característica original domina el cálculo de distancia, lo que lleva a una tasa de precisión inicial más baja.

### Paso 6: Medir la velocidad y la memoria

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

`best_time`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `timeit`El archivo del módulo también ha dado el mismo consejo.

En el registro de pruebas de Python 3.11 , el ciclo de índice tarda aproximadamente 33 ms, la versión zip tarda aproximadamente 30 ms, mientras que`map`版本约14 ms──三者执行的算术完全相同,`map` versión más rápida es porque `map`Y `operator.mul`Todos los elementos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de la lista de datos de datos de la lista de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de la lista de datos de datos de datos de la lista de datos de datos de datos de la lista de datos de datos de datos de datos de la lista de datos de datos de datos de datos de datos de la lista de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo de datos de cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cuya cu

## 实际应用(Use It)

### 标准库里现成版本

La mayoría de los libros que has escrito a mano, en Python, han sido experimentados y han sido realizados.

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

Este curso apoya Python 3.11, así que `main.py`Yo mismo lo hice.`dot`Y `batches` Cuando Python 3.11 se ejecuta, este código sólo imprimirá la primera línea

### Usar el mismo cálculo

En tu Python  ambiente de clases construido en un buen ambiente virtual instalar NumPy, por ejemplo ejecutar `uv pip install numpy`                                                                                                                                                                                                                                                              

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

En nuestro libro de pruebas, NumPy tarda menos de 1 ms, mientras que la versión de Python pura tiene unos 30 ms. Los dos resultados de los últimos números tienen una pequeña diferencia, porque el orden de los dos aumentos aumenta en diferentes secuencias.

NumPy 之所以更快, tiene tres razones:

- Número de números de cada uno de los 8 字节的原始 `float64`Los valores están en un bloque de memoria, y la lista de puntos de flotación requiere un índice de 8 caracteres para cada elemento, además de un objeto flotante de 24 caracteres.
- 循环运行在已编译的本地代码中:NumPy para un conjunto de bloques sólo verifica una sola vez el tipo de datos, no para un solo elemento para crear objetos de Python.
- En el caso de los números almacenados en el sistema SIMD, NumPy puede utilizar una instrucción para procesar varios valores simultáneamente.

Cuando el número es muy pequeño, el uso de una vez de NumPy puede ser más que un breve ciclo Python.

### 广播(Entradación)

广播让 NumPy 无需在你的代码里写循环就能把不同形状的数组组合一起运算―― abajo este pasaje de código se hace exactamente en el cuarto paso`make_standardizer`De la vida.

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

NumPy se compara de la última dimensión a la anterior en forma de dos formas: cuando dos dimensiones son iguales, o uno de ellos es de 1 , son compatibles; la dimensión preliminar de la falta se considera como 1 . La dimensión de longitud de 1 se utiliza en la dirección de dimensión más grande, y NumPy no se reproduce para este dato .

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

La última línea es un cratero muy fácil de pisar: NúmeroPy Colocar los 2 y 3 finales en comparación, ambos no son iguales ni para 1. Cuando usted haga el regreso a la línea (Reducción) y esté listo para volver a la operación del número original, por favor, debe reservar.`keepdims=True`¿Qué es eso?

## 交付物(Envío)

本课交付物为 `outputs/prompt-python-review.md`, es un consejo de revisión de código Python para proyectos de IA y datos. Si se le transmite a un archivo o una vez diferente, se trata de la práctica de uso y los errores de silencio que han sido tratados en esta clase para evaluar los problemas:

- 共享引用与可变默认参数 (en inglés)
- Después de haberse consumido, fue otra época.
- No con semillas o sólo depende de la cantidad de semillas de la generalidad
- 混入了测试集信息的统计量
- Para grandes números de valores utilizar puros Python ciclo

Se encuentra en cada lugar una posición, una causa y un esquema de reparación directamente pegajoso.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `main.py`En el centro`run_demo(seed=8)`, encontrar las líneas de cambios ocurridas en el resultado de la salida y mantener las líneas invariables, y explicar por qué la división de tamaño no cambia.
2. Usando Python 编写 `median(values)`, en la lista de longitudes raras y longitudes par`statistics.median`校验其结果──
3. 编写生成器                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `stream_records(path)`, cada vez que se produce una artículo de CSV 文件中产出一条 `Record` Generar un archivo que contenga 200.000 行, y utilizar `tracemalloc`En comparación`stream_records`Con`load_records`El valor máximo de la memoria.
4. Se divide en Python y NumPy`matvec(matrix, vector)`, usar `best_time`Cuantas veces se ha pasado el tiempo de medir las dimensiones 4⁄64 y 1024 en tu máquina, ¿qué pasa más rápido?
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`Cada documento se ejecuta`ast.parse`Y `ast.walk`, estadísticas`ast.ListComp`¿Qué es esto?`ast.Yield`Y `ast.With`El número de documentos,并与前文的表格核对──

### 提示(Intigo)

**练习 1。**Desde`code/main.py`导入   en el`run_demo`, separarse de`seed=7`Y `seed=8`调用并用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `format_report`印印結果── depende de que el valor generado por los datos cambie, mientras que la distribución de tamaño y tamaño sólo depende de `n`Y `test_fraction`, así que mantenerse invariable.

**练习 2。**Primero a la lista, la secuencia de la secuencia de los números, la cantidad de números de la longitud de los elementos correctos, la cantidad de números de la longitud de los elementos correctos, la media de los elementos correctos.`[3, 1, 2]`Y `[4, 1, 3, 2]`En la lista`statistics.median`En cambio, ambos deben dar el mismo valor numérico.

**练习 3。** referencia `code/main.py`En el centro`load_records`No se conserva su lógica de resolución, pero se cambia por una frase.`yield`Cada uno .`Record`En vez de añadir a la lista.`save_records`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `make_dataset(200_000)`Produce pruebas de evaluación y evaluación`peak_bytes(lambda: load_records(path))`Con`peak_bytes(lambda: sum(1 for _ in your_generator(path)))` El generador debe consumirse en el objeto interior de la manipulación, de lo contrario `peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。**Pure Python versión puede ser`dot`Por el modelo de cada uno, NumPy  versión  directos `np.array(matrix) @ np.array(vector)`。 Usado `best_time`Para las dos versiones de la plantilla se imprimieron en forma de plantilla de tamaño; antes de la comparación, por favor, confirme primero que los resultados de las dos versiones coinciden en la comparación.

**练习 5。**¿ Qué ?`Path.read_text`读取每个文件,用 `ast.parse`解析语法树, reutilización `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断是否包含某类节点──注意每文件只计一次,因为概念一节中的表格统计是文件数──

## 核心术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)El grupo de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html):作用域、类、代器与生成器──
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): todas las opciones de los dispositivos de decoración, incluyendo`frozen`Con`field`¿Qué es eso?
- [collections 文档](https://docs.python.org/3/library/collections.html)¿Qué es esto ?`Counter`¿Qué es esto?`defaultdict`¿Qué es esto?`deque`及其他 tipos de contenedores。
- [itertools 文档](https://docs.python.org/3/library/itertools.html)¿Qué es esto ?`islice`¿Qué es esto?`chain`¿Qué es esto?`product`¿Qué es esto?`batched` y su composición
- [排序指南](https://docs.python.org/3/howto/sorting.html): clave de función, de la clasificación y de la clasificación de varios tipos de clave.
- [timeit 文档](https://docs.python.org/3/library/timeit.html)Como medir el tiempo de uso del código, y por qué debe reportarse el valor mínimo.
- [random 文档](https://docs.python.org/3/library/random.html): la generación de la totalidad`random.Random`ejen­tos y la capacidad de reactiva­ción:
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/): introducción `yield`Proposición y movimiento de diseño:
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): reglas de ajuste de forma completa con el dibujo
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2): Número de números de diseño y sus altas prestaciones
