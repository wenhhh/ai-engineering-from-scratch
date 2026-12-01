# 面向 AI 工程的 Python(Python para Engenharia de IA)

> A maioria dos códigos deste curso usam apenas um pequeno conjunto de padrões Python (Idioma) ⋅ antes de o curso de matemática e modelo depender deles, primeiro aqui dominar este conjunto de ferramentas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写课程代码 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读写 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 读 
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Share List) 可变默认参数(Mutuable Default) com gerador de consumo (Generador)
-  apenas usando a biblioteca de padrões para escrever CSV e JSON 加载器、 fixação de função de divisão de sementes e pequeno lote(Mini-batch) gerador
- Utilize Python                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- explica por que o ciclo de valores de Python é lento, bem como NumPy 广播(Broadcasting) como colocar o ciclo em compilare código executar

## 问题(O problema)

Os cursos posteriores desta fase usaram Python puro para explicar princípios e estrutura de modelos matemáticos.`dataclasses`Além disso , existem 187 documentos .`random.seed`Ou criou.`random.Random`Se você ainda não está familiarizado com estas práticas, você vai ficar atento a estas práticas.

Python também tem alguns que não emitem informações erradas, mas que calculaem resultados errados: dois nomes de variáveis podem se referir à mesma lista, através de um nome modificado, alterando o outro; o parametro padrão retém o valor acima entre várias convocações; o gerador se torna vazio após uma vez, levando a uma segunda série de treinamentos.

O último problema é a velocidade. Nos nossos blocos de testes, para executar um ciclo de Python puro, o número de pontos de cálculo de um ponto de cálculo de Python leva cerca de 30 milissegundos, enquanto o número de pontos de cálculo de um ponto de cálculo de Python demora menos de 1 milissegundo.

## 概念(O conceito)

### O que é que estamos a fazer?

Nós usamos`ast`- Não .`phases/*/*/code/`A lista abaixo está composta por 541 documentos Python. A lista abaixo está composta por pelo menos um número de documentos de diferentes idiomas utilizados.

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

导入语句 também pode ver quais são os módulos de padrão mais fundamentais.`from __future__ import annotations`- O primeiro, 276 pessoas foram introduzidas.`dataclasses`- Não.`math`- Não.`random`和 `json`模块分别出现在187、175和126文件中;`collections`Aparece em 70 documentos, e...`itertools`Só aparecem em 4 documentos.

Não há qualquer programa de aprendizagem .`map()`Ou `filter()`O Conselho Europeu de Administração e de Desenvolvimento Económico e Social (CEP)`sorted`- Não.`min`- Não.`max`Ou `.sort`Não se transmitem`key=`Os documentos de parâmetros são mais de 140 e este curso centra-se nas práticas de uso mais comuns.

### 变量名只是对象的引用

Em Python, a variação é referir-se ao nome de um objeto. Em Python, a operação de atribuição de valores coloca um nome ligado ao objeto, não duplica o objeto em si. Quando dois nomes se referem à mesma lista, as modificações feitas por um nome são refletidas em outro nome.

### Listagem é indicador, número é número

A lista de Python não guarda diretamente valores numéricos, mas apenas pontos, cada ponto aponta para um objeto Python completo.`float`Os objetos também devem representar 24 字节; em comparação, Número de `float64`O número de bits é colocado no bloco de memória permanente.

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

O ciclo da lista deve fazer um grande número de trabalhos em cada elemento: o explicador executar instruções de código de caracteres por linha, encontrar objetos em cada elemento, verificar os tipos de dois operadores, reajustar a função de floating point multiplication, e criar um novo Python float para objetos para salvar os resultados.

NumPy é um bom ciclo de código local em composição que faz o mesmo cálculo do cálculo do valor original: ele só verifica um tipo de dados para um conjunto inteiro de blocos, e não distribui Python para cada elemento separadamente para um objeto.`(x - mean) / std`, por base de biblioteca para correr ciclo. A função de vector nesta aula também segue este conceito. Cada função faz apenas um número de operações, facilitando o seu dia depois a substituição direta em um único NumPy 调用.

### Lista de todos os elementos, gerador por vez apenas produz um

A lista de introdução de código é feita antes de executar a linha seguinte; gerador (Generator) calcula apenas o seguinte elemento quando o usuário pede o seguinte. A memória da lista aumenta com o número de elementos, enquanto a memória do gerador permanece quase inalterada, independentemente do número de dados processados.

O gerador só pode atravessar uma vez. Até o último elemento, cada reapreciação é lançada.`StopIteration`, portanto , segundo .`for`O ciclo através dele não vai conseguir nenhum elemento. Cada época leva um conjunto de dados, por isso, em cada época, é necessário re-criar um gerador.

As funções de gerador de rendimento não são muitas no código de curso, mas os carregadores de dados em cursos de aprendizagem profunda (Data Loader) são todos fluxos de lote geráveis, por isso o conceito aparece quase em cada ciclo de treinamento.

```figure
s0-list-vs-generator
```

## "Os idiomas que você precisa"

Cada bloco de código nesta secção pode ser executado de forma independente.`python3` Execução  Código bloco requer Python 3.11 ou versão atualizada,  versão que estamos instalado no desenvolvimento ambiente de aula

### 1. Valor, contêiner e desembaraço

Python tem quatro tipos de recipientes, para descobrir quais são os seus cenários.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

Abaixo, este código demonstra que o valor de atribuição não será copiado na lista.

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

Expressão`[[0] * 3] * 2`As listas de estruturas externas criadas têm duas referências para a mesma lista de estruturas internas; enquanto as listas de introdução são utilizadas para cada linha de criação de novas listas internas.

解包(Unpacking) pode usar uma linha de código para dar aos elementos da sequência vários nomes de variações, os nomes de variações do número de estrelas coletam os elementos restantes.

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

Quando o que quer que seja não existe,`dict.get`会返回默认值──对集合做 `in`O tempo de avaliação dos membros não tem relação com a grandeza do conjunto.`{batch_size=}`Esta forma de escrever é muito bem sucedida quando se imprime o nome e o valor de variação.

切片 `a[start:stop:step]`包含 `start`Não contém`stop`, índice negativo indica que a partir do final do número de bits da lista, os bits da lista geram uma nova lista, por isso, os bits da grande lista são copiados por todos os índices da mesma.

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

O formulário de adição pode ser construído a partir de objetos que possam ser expressos em uma linha, formando uma lista, um dicionário ou um conjunto, e pode ser lido como uma fórmula matemática que ele expressa.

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

末尾的 `if`Apenas manter os elementos que cumpram as condições;`for`O expresso anterior pode ser escrito como expresso condicional.`a if condition else b`; dois `for`O sequência de execução do 子句 é completamente igual ao ciclo de emplacamento de duas camadas.

圆括号构构造是生成器表达式──在 `sum(s * s for s in scores)`- Não.`sum`Cada vez que apenas lê um valor quadrado, Python não construirá uma lista central.`zip(*matrix)`No meio, a estrela vai separar cada linha em elementos independentes, e depois vai para dentro.`zip`Colocar elementos da mesma posição em conjunto.

### 3. Função ∞

默认值使参数变为可选参数; 关键字参数在调用时显然写出参数名; 参数列表中单独的一个`*`Vai fazer com que o parâmetro de trás se torne apenas o argumento de palavras-chave.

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

Usar apenas os caracteres de um elemento, como`train(data, 0.1, 3)`Esta posição é a que se vai jogar.`TypeError`◊调用方必须写 `lr=0.1`, assim dois parâmetros numéricos não serão por ordem de escrever contra e não responder a erros.

Fungção interna`scale`引用创建的函数中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `factor`- Só que...`scale`Há, Python vai manter isto.`factor`◊ Esta função de variação de um criador de nível externo é chamada de "closure" ◊ posterior  movimentos de mão em implementação ◊ em um sistema de padronização é usada como um "closure" para guardar o conjunto de dados ◊

`lambda`É uma função de expressão única sem nome.`key=`参数传入排序和极值函数, 第 8 小节会展示具体写法──

Python apenas em execução`def`语句时对默认参数求值一次,之后每次使用默认参数调调得到都是同一个对象──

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

Quando o parâmetro padrão deve ser uma lista, dicionário ou conjunto, por favor, coloque o valor padrão para`None`, e criar novos objetos dentro do função.

### 4. 类与数据类 (Data-classe)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__`- Não.`__repr__`和 `__eq__`- Não.`frozen=True`后, object é invariável após a criação, portanto pode ser usado como um dicionário ou colocado em conjunto.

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

`field(default_factory=...)`A partir de então, a classe de dados resolveu a armadilha de objetos comuns mencionados no capítulo 3.

特殊方法(魔术方法) 把类连接到 Python 语法:`len(ds)`- Não .`__len__`, e`ds[2]`- Não .`__getitem__`- Não.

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

Mesmo sem definição`__iter__`- Como?`list(ds)`里  `for`O Python irá usar 0、1、2...... para fazer o trabalho normal.`__getitem__`Até que eu te conheça .`IndexError`才停下──PyTorch's映射式数据集(Map-style Dataset)`__len__`和 `__getitem__`Estas duas formas.

### 5. 代器与生成器

Tudo o que pode entrar.`for`Os objetos do ciclo são objetos que podem ser alterados.`iter()`Pode tirar um Iterador,`next()`Quando o elemento não tem mais elementos, ele vai sair.`StopIteration`- Não.`for`O ciclo vai ajudar-te a fazer o teu trabalho .`next()`E ele encontrou-me .`StopIteration`- Não.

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

Função dentro só para aparecer`yield`, é uma função do gerador. Quando a utiliza, a função não se executa imediatamente, mas retorna a um objeto do gerador.`next()`Só vai funcionar até o próximo.`yield`Não parou por aí.`list(gen)`Não tenho nenhuma lista, porque já esgotou o gerador pela primeira vez.

O gerador pode fazer isso uma vez apenas para ler uma linha de documentos.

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

`read_rows`Cada vez que um arquivo é guardado na memória, é o que está na foto anterior.`read_rows` Para manter um exemplo simples, usar o código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de`csv`- Não.

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

Em 64 sites CPython, esta lista em si relata cerca de 8 MB, enquanto o gerador é de apenas cerca de 200 bits.`sys.getsizeof`Apenas a expansão do conjunto de listas de índices, o número total de objetos em si também ocupará mais memória.`tracemalloc`Métendo o valor máximo de memória real, já o usamos em cursos de análise de desempenho e de teste.

### 6. 上下文管理器与异常

`with`语句 primeiro executará o código de preparação, re-executará o código de sujeito, finalmente executará o código de limpeza; mesmo que o código de sujeito tenha sido lançado de forma anormal, o código de limpeza ainda funcionará.`open()`O objeto do arquivo de devolução é um gerenciador de conteúdo que fecha automaticamente o arquivo em seu regresso.

Na aula de análise de desempenho, escreviamos um com`__enter__`和 `__exit__`de `Timer`类──`contextlib.contextmanager`装饰器 pode transformar um gerador em um gerador de texto:`yield`Antes de estar pronto,`finally`O bloco é um código de limpeza.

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

O tempo gasto em sua máquina é diferente.`except`Para o caso, o artigo deve ser escrito em uma nota de texto.`ValueError`Ou `KeyError`Não têm nada de estranho.`except:`连 `KeyboardInterrupt`Também vai ter que engolir, levando a Ctrl + C não poder interromper o seu ciclo. Quando a entrada for ilegal, por favor, deixe fora com informações claras. Se quiser substituir o seu próprio relatório com erros, pode adicionar.`from None`- Não.

### 7. Tipo de entrada

类型注解(Type Hint) Diga ao leitor que uma função recebe o que、 retornar o que。Python em execução em código não irá experimentá-los;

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

- Não .`from __future__ import annotations`后,Python 会把每条类型注解保存成字符串, assim como a última linha de输出所示.`Sequence`Indicar apoio`len()`和索引访问的任何对象(如列表或元组);`Iterable`Expressar qualquer coisa que possa ser colocada.`for`O ciclo de objetos.`typing`导入同名类型,效果同适用──

Cada um .`.py`O documento é um módulo.`python3 file.py`Quando o Python estiver a executar o documento, ele vai fazê-lo.`__name__`设为 `"__main__"`Quando outro módulo é importado,`__name__`则是模块名.                                                                                                                                                                                                                                                            `main()`Porque há um guarda,`code/tests/`O teste é para a concentração.`main.py`E não vai resultar em um programa de demonstração.

### 8. 文件、JSON、CSV e排序

`pathlib.Path`- Não .`/`拼接路径,并且可以用一次调用读写整个文件──读写文本时请始终显式传入 `encoding="utf-8"`, porque o código por defeito depende do sistema operacional.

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

O JSON irá manter o número como tipo digital, enquanto cada parágrafo de CSV retornar é um fio, por isso você deve manualmente transformar cada parágrafo do tipo.`newline=""`- É isso mesmo .`csv`官方文档明确给出的要求──

`key=`Função retorna Python em comparação com cada elemento, o valor de chave realmente usado,`sorted`- Não.`min`和 `max`Todos os elementos do Python são classificados como classificados, mas os elementos do Python são classificados como classificados, assim como os elementos do Python.

### 9. 计数、分组与代器工具

Os dois módulos de biblioteca de padrões abaixo fornecem uma estrutura de dados e ferramentas de geradores que não existem em listagem e dicionário comum:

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

`Counter`Utilizado para a frequência de elementos de cálculo (como marcadores ou palavras);`defaultdict(list)`Na primeira visita ao novo código, você irá criar automaticamente uma lista em branco, fazendo com que o grupo de círculos de dados possa decidir o logico em branco.`deque(maxlen=3)`Quando se inserem os quatro elementos, eliminam automaticamente os elementos mais antigos, formando uma janela de deslizamento de perda recente.`enumerate`E, ao mesmo tempo, dará cada elemento e sua indicação.

`product`Produção de dados de dados, muito adequado para pesquisa em rede de superparâmetros;`chain`Colocar vários objetos em conjunto.`islice`Pode ser usado para qualquer gerador de geradores.`islice`- Não.

### 10. Por que o ciclo de valores é tão lento

`dis`模块 pode imprimir um explicador para executar todas as instruções de código de caracteres de uma função.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

De`FOR_ITER`Até o ponto em que o comando é dado, cada elemento deve ser executado de novo e de novo.

Quando os poucos passos são executados em forma de código, o ciclo é cada vez mais rápido.`sum`- Não.`map`- Não.`zip`Esta classe de funções internas são realizadas em C. A implementação manual da parte da função mede essa diferença em Python puro, enquanto a aplicação real da função coloca todo o ciclo em NumPy.

## 动手实现(Construir)

Agora, para construir a subsequente aula será usado o componente básico.`code/main.py`- Não .`code/tests/test_main.py`Em seguida, foi testado.

### 1o passo: tipo de registro e carregador de conjuntos de dados

Este carregador coloca os arquivos CSV ou JSON em uma estrutura unificada: um conjunto de elementos constituídos por elementos de um ponto e um tipo de etiqueta inteiro.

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

A primeira linha decidiu o nome da característica e sua ordem.`DictReader`和 `json.loads`O JSON não determina a ordem do objeto.`row_to_record`As informações sobre o documento serão divulgadas em ordem de texto, segundo a primeira linha definida.`ValueError`Deixem os documentos de dados danificados aparecerem no início.`main.py`里还包含 `save_records`Para escrever o registo de volta a estes dois formatos.

### Segundo passo: Formação/Testamento de Sequenças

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

`random.Random(seed)`A criação é um gerador de números aleatórios privado;`random.seed(seed)`Vai reinstalar todos os módulos compartilhados em um gerador global, então uma única modificação em outros arquivos pode mudar a sua sequência.`random.seed`96 anos de criação.`random.Random`; Usar geradores privados quando escrever novo código.

Esta função é uma lista de índices, portanto não altera a lista original da entrada. As mesmas sementes de qualquer tipo recebem a mesma divisão. Os dois lados conservam pelo menos uma amostra, por isso menos de dois elementos são lançados.`ValueError` Por favor, precise que se precise de dividir os dados, reexecutar a padronização etc. passos de aprendizagem a partir dos dados.

### 第 3 步: 小批量(Mini-batch) gerador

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

`islice`Cada vez que mais de um gerador é retirado .`batch_size`个元素──`batches`Depende só de`iter()`, portanto, ele também pode receber listas, também pode receber documentos e outros geradores. Quando o tamanho total não é o número inteiro de vezes do tamanho do lote, o último lote é menor; se o modelo exige uma forma de lote fixa, transmite.`drop_last=True`Mesmo que possa deixar este último, falta-lhe um lote.

之所以拆分两个函数,是因为生成器函数在第一次调用中 之所以拆分两个函数,是因为生成器函数在第一次调用中`next()`之前一行代码都不会运行──如果把参数校验放进生成器内部,那么`batches(data, 0)`Será que o erro retorna sem qualquer informação, o erro até que o ciclo interno do treinamento seja atrasado; o nível externo escrito em função comum pode ser reutilizado instantaneamente.`batches()`, porque o gerador só pode fornecer dados uma vez.

### 第4 步: Matemática de massa e padronização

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

- Não .`strict=True`Depois, quando dois vectores de comprimento diferem,`zip`- Não .`ValueError`Se não o acrescentar,`zip`Quando a série terminou, o silêncio parou, e retornaram os resultados errados.`strict`参数 requer Python 3.10 ou versão atualizada.

`std`Além de`n`, portanto, calcula-se que o diferencial de padrão geral, com`statistics.pstdev`Uma linha; quando você usa uma estimativa de amostra para estimar a maior dimensão do corpo, a divisão precisa ser alterada para `n - 1`- Não.

`make_standardizer`É um encerramento: ele só calcula o valor médio e o diferencial padrão durante a formação, e mantém-os.`standardize`Em geral, o padrão de diferença entre as características de uma série de valores é 0, portanto, o padronizador define o seu fator de redução como 1.

### 第 5 步:完整运行

`code/main.py`Colocar estes blocos em uma só vez: geram 400 artigos de dois blocos, sendo salvos em CSV e JSON e recorrendo; depois dividem os conjuntos de treinamento e testes, se adaptam ao estandarizado no conjunto de treinamento, e calculaem os diferentes tipos de qualidade em cada lote de 48 artigos.

Recent质心分类器(Nearest-centroid Classifier) para cada classe guardar uma entrada média de valores, pré-conhecimento, retornar o valor médio de valores de entrada para a classe mais próxima.`fit_centroids`Cada vez somente adiciona um lote de linhas, portanto, nunca é necessário ler todo o treino em memória;`predict`- Não.`key=`de `min()`Descobre o que é mais recente.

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

A diferença de escala destas duas características é enorme: a diferença de escala da segunda característica é dez vezes maior que a primeira, por isso, na característica original domina a calculação de distância, levando a uma taxa de precisão original menor.

### 第 6 步: medida de velocidade e memória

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

`best_time`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `timeit`O arquivo do módulo também deu uma recomendação semelhante.

Em execução Python 3.11 no test notebook, o ciclo de índice leva cerca de 33 ms, a versão zip leva cerca de 30 ms, enquanto`map`版本约14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`和 `operator.mul`Todos os elementos são executados em C, cada um deles em menor número.

## 实际应用(Use It)

### 标准库里现成版本

A maioria dos blocos que você escreveu com a sua mão, em Python, já experimentou um grande número de testes.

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

Este curso suporta Python 3.11, por isso `main.py`Eu próprio realizei.`dot`和 `batches`Quando o Python 3.11 estiver em operação, o código só imprimirá a primeira linha.

### Usar o mesmo cálculo

Em Python  ambiente de ensino construído em um ambiente virtual bom instalar NumPy, por exemplo executar `uv pip install numpy`                                                                                                                                                                                                                                                              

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

Nos nossos blocos de teste, NumPy demora menos de 1 ms, enquanto a versão Python pura é de cerca de 30 ms. Os dois resultados têm uma pequena diferença numérica, porque as duas sequências de acumulação multiplicadas são diferentes.

NumPy 之所以更快, há três razões:

- Número de números em cada um de 8 字节的原始 `float64`Os valores estão presentes num bloco de memória, enquanto a lista de pontos de cada elemento requer um indicador de 8 caracteres adicionado a um objeto flutuante de 24 caracteres.
- 循环运行在已编译的本地代码中:NumPy para todo o bloco de números apenas verifica um tipo de dados, não para um único elemento criar Python objetos。
- O número de valores armazenados em seu lado permite que NumPy possa usar a instrução SIMD, usando uma instrução para processar vários valores numéricos ao mesmo tempo.

Quando um número é muito pequeno, o uso de uma vez de NumPy pode ser mais do que um breve ciclo Python.

### 广播(Broadcasting)

广播让 NumPy 无需在你的代码里写循环就能把不同形的数组组合一起运算──下面的代码干的正是第4步里`make_standardizer`- Não.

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

NumPy irá comparar duas formas de forma gradual desde a última dimensão até a anterior: quando duas dimensões são iguais, ou uma delas é de 1, elas são compostas; a dimensão de direção anterior da falta é vista como 1― a dimensão de duração de 1 é repetida em direção a dimensões maiores, e NumPy não irá para essa duplicação de dados―.

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

A última linha é um cratera de extremamente fácil pisar: NumPy Colocar 2 e 3 para a final, ambos não são iguais nem para 1── Quando você estiver a fazer a rota de regresso (Reduzção) e pronto para re-apontar o número original, por favor, mantenha-se.`keepdims=True`- Não.

## 交付物(Enviá-lo)

本课交付物为 `outputs/prompt-python-review.md`, é uma dica de revisão de código Python para projetos de IA e dados. Se for transmitido a um arquivo ou uma vez diferente, ele irá examinar os usos usuais e erros silenciosos desta aula para resolver os problemas:

- Compartilhar citações com variação de parâmetros
- Depois de tudo, foi outra época, gerador de leitura.
- Não trazer sementes aleatórias, ou apenas depender do número aleatório de sementes da região inteira
- 混入测试集信息的统计量
- Para grandes números de valores usar puros Python ciclo

Ele irá encontrar uma posição, uma causa e um esquema de reparação que pode ser diretamente adesivo para cada um.

## 练习(Exercícios)

1. 运行 `main.py`Em meio`run_demo(seed=8)`, descobrir as mudanças que ocorrem no resultado de saída e manter as mudanças, e explicar por que a divisão de tamanho não muda.
2. Usando Python 编写 `median(values)`, em lista de longitudes singulares e longitudes parciais`statistics.median`校验其结果──
3. 编写生成器 `stream_records(path)`, cada vez que a CSV 文件中产出一条 `Record` gerar um arquivo que contém 200.000 行, e usar `tracemalloc`Em relação a`stream_records`Com`load_records`O valor máximo da memória.
4. Separar com Python e NumPy`matvec(matrix, vector)`, usá-lo`best_time`Quando você mede 4⁄64 e 1024 vezes, descubra o número de vezes que você tem em sua máquina.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`Todos os documentos são executados.`ast.parse`和 `ast.walk`, estatística`ast.ListComp`- Não.`ast.Yield`和 `ast.With`O número de documentos,并与前文的表格核对──

### 提示(Pensas)

**练习 1。**De`code/main.py`导入 `run_demo`, separar-se`seed=7`和 `seed=8`调用并用 `format_report`印結果── depende do tempo em que os valores gerados variam, enquanto a distribuição depende apenas de `n`和 `test_fraction`, para manter-se inalterado.

**练习 2。**Primeiro, para a lista, a ordem de dois elementos, a quantidade de longitude extra é a média dos elementos.`[3, 1, 2]`和 `[4, 1, 3, 2]`E assim por diante.`statistics.median`Em comparação, ambos devem dar um valor numérico completamente igual.

**练习 3。** referência `code/main.py`Em meio`load_records`Não manteve sua lógica de resolução, mas mudou para cada linha.`yield`Cada um .`Record`Em vez de adicionar à lista.`save_records`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `make_dataset(200_000)`O processo de avaliação é de um modo geral.`peak_bytes(lambda: load_records(path))`Com`peak_bytes(lambda: sum(1 for _ in your_generator(path)))` O gerador deve ser consumido no interior do objeto de manipulação, caso contrário `peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。**Pure Python versão pode ser`dot`Para o modelo de cada versão, numericamente, é escrito diretamente.`np.array(matrix) @ np.array(vector)`- Não.`best_time`Para duas versões, o cálculo é impresso em formato de papel; antes de o tempo de comparação, confirme primeiro o resultado do cálculo.

**练习 5。**- Não .`Path.read_text`读取每个文件,用 `ast.parse`解析语法树, reutilizar `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断 whether contain a certain class of elements. Note each file only counts once, since  concept                                                                                                                                                                                                                                                    

## 核心术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)O que é um "computador" de "computador"?
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html)O que é um sistema de gestão de dados?
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): todas as opções de decoração, incluindo`frozen`Com`field`- Não.
- [collections 文档](https://docs.python.org/3/library/collections.html)- Não .`Counter`- Não.`defaultdict`- Não.`deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html)- Não .`islice`- Não.`chain`- Não.`product`- Não.`batched` e sua composição e composição
- [排序指南](https://docs.python.org/3/howto/sorting.html)Funções: função chave, ordem e ordem de vários tipos.
- [timeit 文档](https://docs.python.org/3/library/timeit.html)Como medir o tempo de utilização do código, e por que deve relatar o valor mínimo?
- [random 文档](https://docs.python.org/3/library/random.html)O que é que é isso?`random.Random`例与可复现性──
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/):引入 `yield`Proposta e seu design
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): completa forma de correspondência de regras e desenhos
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2)A concepção e o seu elevado desempenho são factores:
