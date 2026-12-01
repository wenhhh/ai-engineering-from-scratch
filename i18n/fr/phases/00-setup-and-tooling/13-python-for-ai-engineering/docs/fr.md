# 面向 AI 工程的Python(Python pour l'ingénierie de l'IA)

> La plupart des codes de ce cours utilisent seulement un petit ensemble de méthodes typiques Python (Idiom) ⋅ avant que les cours de mathématiques et de modèles ne s'y appuient, il faut d'abord maîtriser cet ensemble de outils.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 开发环境（Dev Environment）、Python 环境（Python Environments）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- 读写课程代码最常用的惯用法, de dépôt à dépôt avec f-string à données class
- 找出三类不报错却给出错误结果的 Python 陷:共享列表(Shared List) 可变默认参数(Mutuable Default) avec générateur de débit(Générateur)
-  utiliser uniquement des bases de données standard pour rédiger CSV et JSON 加载器、 fixes avec des fonctions de division des graines ainsi que des petits lots(Mini-batch) générateur
- Utilisez Python pour réaliser des points de production (PPC) ≈ moyenne et standard difference, et mesurez sa vitesse de fonctionnement et sa capacité de stockage
- Expliquer pourquoi le cycle de Python est lent, ainsi que NumPy 广播(Broadcasting) Comment mettre le cycle dans la compilation de code d'exécution

## 问题(Le problème)

Dans les 541 fichiers Python du cours, 276 ont été introduits.`dataclasses`En outre, 187 documents ont été mis en œuvre.`random.seed`Ou créée .`random.Random`Si vous ne connaissez pas encore ces méthodes habituelles, vous devriez vous concentrer sur les mathématiques.

Python a aussi quelques comportements qui ne dévoilent pas d'erreurs, mais qui calculent les erreurs: deux variables peuvent se référer à la même liste, en modifiant l'une d'elles en changeant l'autre; les paramètres par défaut conservent la valeur supérieure entre plusieurs appels; le générateur devient vide après une fois, entraînant une deuxième série d'entraînements.

Le dernier problème est la vitesse. Dans notre journal de test, il faut environ 30 millisecondes pour exécuter un simple cycle Python sur un million de points de débit, tandis que le calcul NumPy ne prend pas moins de 1 millisecondes pour un seul point de débit.

## 概念(Le concept)

### - C'est quoi le code ?

Nous utilisons`ast`- Je suis désolé.`phases/*/*/code/`La liste ci-dessous comporte au moins un nombre de fichiers de différentes langues utilisés.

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

导入语句 Il est également possible de voir quelles sont les normes les plus centrales.`from __future__ import annotations`Au début, 276 personnes ont été importées.`dataclasses`Il y a une autre.`math`- Je suis là.`random`et `json`模块分别出现在187、175和126 文件中;`collections`Il est apparu dans 70 dossiers.`itertools`Il n'y a que quatre documents qui apparaissent.

 aucun cours de régularisation `map()`Ou `filter()`Les travaux sont terminés.`sorted`- Je suis là.`min`- Je suis là.`max`Ou `.sort`Il n' y a pas de transmission`key=`Les documents de paramètres dépassent les 140 et ce cours met l'accent sur les pratiques habituelles de ces listes.

### 变量名只是 une référence à un objet

Dans Python, la variation est une opération de valeur qui se rapporte à un nom de l'objet. Elle ne reproduit pas l'objet lui-même. Lorsque deux noms se rapportent à la même liste, les modifications apportées par le nom se reflètent dans un autre nom.

### La liste est la pointe, le nombre est le nombre

La liste Python n'est pas directement en stockage de valeur numérique, elle contient des pointers, chacun pointant vers un objet Python complet.`float`Les objets doivent également représenter 24 caractères; par rapport, le nombre de caractères est de`float64`Le nombre de caractères 8 est conservé dans le même bloc de mémoire continue.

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

Le cycle de la liste doit faire beaucoup de travail sur chaque élément: interprète à l'exécution de l'ordre de caractères, recherchez un objet pour chaque élément, vérifiez les types de deux opérateurs, réutilisez la fonction de float multiplication des points, et créez une nouvelle fonction Python pour enregistrer les résultats.

NumPy est utilisé dans un cycle de code local de compilation pour effectuer le même calcul direct sur la valeur initiale: il ne répertorie pas un seul type de données sur un tout bloc, et ne répartit pas un seul élément de Python sur un objet.`(x - mean) / std`, de base de la base de données à courir cycle. Les fonctions de météorologie de cette classe suivent également cette idée. Chaque fonction ne fait qu'un calcul numérique, facilité à votre journée et directement remplacé par un seul numérique.

### Liste de conservation de tous les éléments, générateur chaque fois que se produit un seul

La mise en œuvre de la liste comporte une seule fois tous les éléments avant l'exécution du code; le générateur (Generator) ne compte que le premier élément lors de la demande de l'utilisateur. La mémoire de la liste augmente avec le nombre d'éléments, tandis que la mémoire du générateur ne change presque pas.

Le générateur ne peut passer qu'une seule fois.`StopIteration`, donc le deuxième `for`Le cycle ne se déroulera pas à travers elle. Chaque époque sera un ensemble de données, il faut donc créer à nouveau un générateur à chaque époque.

Les fonctions de générateur de rendement ne sont pas nombreuses dans le code de cours, mais les chargeurs de données dans les cours de profondeur de formation (Data Loader) sont tous des flux de lots génératifs, de sorte que ce concept apparaît presque dans chaque cycle de formation.

```figure
s0-list-vs-generator
```

## Il faut les idiomes

Chaque bloc de code de ce chapitre peut être utilisé indépendamment.`python3`L'exécution de ce code nécessite Python 3.11 ou une version mise à jour, soit la version installée dans le cours de développement environnemental.

### 1. ≈ valeur du contenant

Python a quatre conteneurs intégrés, pour déterminer quelles sont les situations qui s'y rattachent.

| 类型 | 示例 | 是否有序 | 是否可变 | 在课程中的典型用途 |
|------|---------|---------|------------|---------------------------|
| `list` | `[0.5, 1.2]` | 是 | 是 | 样本、损失列表、权重 |
| `tuple` | `(32, 784)` | 是 | 否 | 张量形状、固定记录、字典键 |
| `dict` | `{"lr": 0.01}` | 按插入顺序 | 是 | 配置、词表（Vocabulary）、JSON 行数据 |
| `set` | `{"cat", "dog"}` | 否 | 是 | 唯一词元（Token）、重合度检查 |

Le code ci-dessous montre que la valeur attribuée ne reproduit pas la liste.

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

Expression `[[0] * 3] * 2`Les listes de niveau extérieur créées ont deux références à la même liste interne; les listes de référence sont créées pour chaque ligne de nouvelle liste interne. Les étapes mathématiques utilisent la structure de la liste, donc utilisez la méthode de référence.

解包(Unpacking) peut être utilisé pour donner plusieurs noms de variables aux éléments de la séquence, avec le nom de variable de la série.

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

Quand le lien n'existe pas,`dict.get`Réponse: Retourner à la valeur de la mise en œuvre.`in`Le temps de jugement des membres n'a presque rien à voir avec la taille du groupe.`{batch_size=}`Cette méthode d'écriture imprime en même temps des variables nom et valeur, très bien en cours de rédaction.

切片 `a[start:stop:step]`包含 `start`et ne contient pas`stop`, indice négatif indique que le nombre de pièces de la liste est de la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la dernière à la fois.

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

推导式 est un langage d'expression qui peut être utilisé pour construire une liste, un dictionnaire ou un ensemble d'objets à partir d'objets à générer, et se lit comme une formule mathématique exprimée.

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

Le dernier`if`ne conserver que les éléments conformes à la condition;`for`L'expression de la première partie peut également être écrite comme une expression conditionnelle.`a if condition else b`; deux `for`L'ordre d'exécution du 子句 est exactement le même que le cycle de deux niveaux de nœuds.

Le générateur est l'expression de l'ordre.`sum(s * s for s in scores)`Dans le milieu,`sum`Chaque fois que vous lisez une valeur carrée, Python ne construit pas une liste centrale.`zip(*matrix)`Le nombre de stars décompose chaque ligne en paramètres indépendants.`zip`Rendre les éléments de la même position parallèles.

### 3. 函数、参数与闭包

默认值: parámet transformé en paramètre sélectif; keyword paramètre en cours de rédaction:`*`Le paramètre de l'arrière deviendra un seul argument.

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

Utilisation uniquement en utilisant les mots clés`train(data, 0.1, 3)`Cette position est directement jetée.`TypeError`◊调用方必须写 `lr=0.1`, de sorte que deux paramètres numériques ne seront pas parce que l'ordre écrit contre et sans résonance transférée.

Fonction de niveau`scale`引用 créer dans sa fonction `factor`- Si tu veux.`scale`Il y a aussi Python qui a gardé ça.`factor`◊ Cette fonction de la variable de l'équipe de création est appelée closed () ⋅ Closure.

`lambda`C'est une fonction unique sans nom.`key=`参数传入排序和极值函数, 第8 小节会展示具体写法──

Python est en cours d' exécution`def`语句当对默认参数求值一次,之后每次使用默认参数调调得到都是同一个对象──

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

Lorsque les paramètres par défaut doivent être une liste, un dictionnaire ou un ensemble, veuillez définir la valeur par défaut en`None`, et créer de nouveaux objets à l'intérieur du corps de fonctionnement.

### 4. 类与数据类(Dataclasse)

`@dataclass`装饰器会根据带类型注解的字段自动生成 `__init__`- Je suis là.`__repr__`et `__eq__`Il y a une autre.`frozen=True`后, objet créé après est immuable, donc peut être utilisé comme un code ou mis dans une collection.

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

`field(default_factory=...)`Pour chaque cas, une nouvelle liste sera créée, afin de résoudre le piège de l'objet partagé partagé mentionné dans la section 3 de la classe de données.

特殊方法(魔术方法) 把类连接到Python 语法:`len(ds)`Il est utilisé`__len__`, et `ds[2]`Il est utilisé`__getitem__`Il y a une autre.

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

Même sans définition`__iter__`- Je ne sais pas.`list(ds)`里  dans le`for`循环也能正常工作: Python 会依次使用 0、1、2......去调用 `__getitem__`Jusqu' à ce que je te rencontre .`IndexError`才停下──PyTorch's映射式数据集(Map-style Dataset) utilisé est correct`__len__`et `__getitem__`Ces deux méthodes...

### 5. 代器与生成器

Tout ce qu' on peut mettre dedans.`for`Les objets du cycle sont des objets à évoquer.`iter()`On peut en retirer un générateur,`next()`则向代器请求下一个元素──没有更多元素时,它会抛出 `StopIteration`Il y a une autre.`for`循环会帮你自动调用 `next()`, et rencontré .`StopIteration`Je suis en train de me faire arrêter.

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

函数体内 seulement pour apparaître `yield`, il est une fonction de générateur.`next()`才会运行到下一个 `yield`Il n'y a pas de repos.`list(gen)`J'ai une liste vide, c'est parce que le générateur est déjà épuisé pour la première fois.

Le générateur peut le faire une seule fois en lisant un seul passage de fichier.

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

`read_rows`Chaque fois qu'une seule ligne de fichier est conservée dans la mémoire, c'est celle de l'interview précédente.`read_rows` Pour maintenir l'exemple en utilisant directement les commentaires de ces parties; les éléments de code de CSV peuvent contenir des commentaires, de sorte que les éléments de code de CSV utilisent les bases de données.`csv`Il y a une autre partie.

```python
import sys

as_list = [i * i for i in range(1_000_000)]
as_generator = (i * i for i in range(1_000_000))
print(sys.getsizeof(as_list), sys.getsizeof(as_generator))
print(sum(as_list) == sum(as_generator))
```

Dans le 64e CPython, cette liste elle-même rapporte environ 8 Mo, tandis que le générateur n'a que 200 caractères.`sys.getsizeof`En effet, les données de l'ensemble des indicateurs de liste statistique sont en train de se déployer, le nombre total d'objets lui-même occupant également plus de mémoire.`tracemalloc`La mesure de la valeur maximale de la mémoire réelle est déjà utilisée dans les cours de test et d'analyse des performances.

### 6. 上下文 gestionnaire et les anomalies

`with`语句 va d'abord exécuter le code préparé, reexécuter le code principal, finalement exécuter le code de nettoyage; même si le code principal a été abandonné, le code de nettoyage continuera à fonctionner.`open()`L'objet du fichier retourné est un gestionnaire de texte qui se ferme automatiquement lors du retour.

Dans le cours d'analyse des performances, nous avons écrit un avec`__enter__`et `__exit__``Timer`类──`contextlib.contextmanager`装饰器 peut faire un générateur en même style sur le gestionnaire de texte:`yield`之前是准备代码,`finally`Le bloc est le code de nettoyage.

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

Le temps passé sur votre appareil est différent.`except`Il faut préciser le type de catastrophe spécifique que vous attendez de capturer, par exemple:`ValueError`Ou `KeyError`不带异常类型的裸 `except:`连 `KeyboardInterrupt`Il y a aussi des anomalies de l'information claire, qui peuvent être résolues par Ctrl + C. Si vous souhaitez remplacer l'original par votre propre journal, vous pouvez ajouter.`from None`Il y a une autre.

### 7. 类注解、模块与主进口守卫

类型注解(Type Hint) Dit au lecteur qu'une fonction reçoit quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi, quoi ?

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

À la suite`from __future__ import annotations`后, Python va enregistrer chaque type de type en un string, comme le montre la dernière ligne de sortie.`Sequence`Indiquer le soutien `len()`et tout objet visité par l'indice, comme la liste ou le groupe de données;`Iterable`Je veux dire tout ce que je peux mettre`for`Les objets du cycle.`typing`导入同名类型,effet également adapté

Chaque .`.py`Les documents sont un module.`python3 file.py`Quand le fichier sera directement utilisé, Python le mettra en place.`__name__`设为 `"__main__"`; et quand d'autres modules sont importés dans elle,`__name__`则是模块名.                                                                                                                                                                                                                                                            `main()`Parce qu'il y a un gardien,`code/tests/`Le test de l'équipe de formation`main.py`Il ne réussira pas à déclencher une démonstration.

### 8. 文件、JSON、CSV et la répartition

`pathlib.Path`- Je veux le faire .`/`拼接路径, et peut être utilisé une fois pour lire et écrire l'ensemble du fichier.`encoding="utf-8"`, parce que le code par défaut dépend du système d'exploitation.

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

JSON conservera le nombre en type numérique, tandis que chaque élément de CSV retourné est un type de caractères, vous devez donc transformer manuellement chaque élément de type.`newline=""`C' est ça aussi .`csv`官方文档明确给出的要求──

`key=` fonction retourner Python en comparant chaque élément de valeur de clé réellement utilisée,`sorted`- Je suis là.`min`et `max`Ils sont donc plus nombreux à utiliser les éléments de Python comme un ordre stable, et les éléments de Python conservent leur ordre relatif original.

### 9. Les outils de calcul, de division et de génération

Les deux modules de bibliothèque standard ci-dessous fournissent des listes et des outils de données et de génération de données qui ne sont pas disponibles dans les dictionnaires ordinaires.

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

`Counter`Utilisé pour la fréquence des éléments statistiques (comme les étiquettes ou les mots);`defaultdict(list)`Lors de la première visite à la nouvelle clé, vous créerez automatiquement une liste vide, permettant au groupe de cycle de décider de la logique vide;`deque(maxlen=3)`Il se déplace automatiquement les éléments les plus anciens lorsqu'il est inséré dans le quatrième élément, formant ainsi une fenêtre de glissement de la perte la plus récente;`enumerate`Il fournira simultanément chaque élément et son indice.

`product`Produit de résidus de résidus, très adapté à la recherche en réseau de superparamètres;`chain`Rassembler plusieurs objets à générer;`islice`Il peut être utilisé pour toute machine à produire des pièces.`islice`Il y a une autre.

### 10. Pourquoi le cycle de valeurs est si lent ?

`dis`模块 peut imprimer l'explicateur pour exécuter toutes les instructions de code de caractères d'une fonction.

```python
import dis


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total += x * y
    return total


dis.dis(dot)
```

De `FOR_ITER`Pour le sauter en arrière, chaque traitement d'un élément doit être effectué à nouveau et à nouveau.

Lorsque plus de pas sont effectués sous forme de caractères, le cycle devient plus rapide.`sum`- Je suis là.`map`- Je suis là.`zip`Cette classe de fonction intégrée est réalisée en C. La partie de la réalisation de la fonction intégrée mesure cette différence dans le Python pur, tandis que la partie de l'application réelle met l'ensemble du cycle dans NumPy.

## 动手实现(Cachez-le)

La version complète se trouve dans la version complète.`code/main.py`- Je suis désolé .`code/tests/test_main.py`Il est testé. Chaque bloc de code ci-dessous peut fonctionner indépendamment.

### 1ère étape: type de dossier et chargeur de données

Ce chargement intègre les fichiers CSV ou JSON dans une structure unifiée: un ensemble composé de caractéristiques de points d'étapes et un type de balise complet.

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

La première ligne détermine le nom et l'ordre des caractéristiques.`DictReader`et `json.loads`L'ordre dans le fichier conserve la clé, tandis que le dictionnaire conserve l'ordre de l'insertion de la clé.`row_to_record`Les documents sont publiés en ordre de première ligne, en suivant les noms et les instructions.`ValueError`Les données détériorées sont exposées dès le début.`main.py`里还包含 `save_records`Pour écrire les deux formats.

### Deuxième étape: sélectionner les sélections/ sélectionner les sélections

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

`random.Random(seed)`Créer est un générateur de nombres aléatoires privé;`random.seed(seed)`Retourner tous les modules partagés générateur de l'ensemble, c'est une modification dans d'autres cours peut changer votre séquence.`random.seed`96 ont été créés.`random.Random`; utilisez un générateur privé lorsqu'il s'agit de rédiger du nouveau code.

Cette fonction est perturbée par une liste d'indexation, donc elle ne modifie pas la liste d'origine de l'introduction. Les mêmes graines sont toutes divisées de manière identique. Les deux côtés conservent au moins un échantillon, de sorte que moins de deux éléments sont éliminés.`ValueError` Il faut d'abord diviser les données, réexécuter la normalisation, etc. Les étapes d'apprentissage à partir des données.

### 第 3 步: petite quantité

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

`islice`Chaque fois que tu es le plus générateur`batch_size`Il y a des éléments.`batches`Je ne peux pas.`iter()`, il peut donc aussi recevoir des listes, des fichiers et d'autres générateurs. Lorsque la longueur totale n'est pas le nombre entier de fois la taille du lot, le dernier lot se réunit plus petit; si le modèle exige une forme de lot fixe, il est transmis.`drop_last=True`Même si on peut abandonner ce dernier reste de la série.

之所以分成两个函数,是因为生成器函数在第一次调用中`next()`之前一行代码都不会运行──如果把参数校验放进生成器内部,那么`batches(data, 0)`Il y aura un retour sans rapport, un retour sans erreur jusqu'à ce que le cycle interne de formation soit retardé; l'extérieur écrit en fonction ordinaire pourra être réutilisé instantanément.`batches()`, parce que le générateur ne peut fournir que une seule fois les données.

### Section 4 - Les calculs et les normes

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

À la suite`strict=True`后, une fois que deux vecteurs de longueur différentes,`zip`Je vais le jeter dehors.`ValueError`Si tu ne le fais pas,`zip`La séance de séances est terminée en silence, et les résultats sont incorrects.`strict`参数 nécessite Python 3.10 ou une version mise à jour.

`std`À l' exception de`n`, il est donc calculé comme un standard de différence, avec`statistics.pstdev`Une fois que vous utilisez un échantillon pour estimer le degré de dispersion du corps plus grand, la fraction doit être modifiée.`n - 1`Il y a une autre.

`make_standardizer`Il ne comptera qu'une fois la valeur moyenne et la différence de niveau dans la formation et les conservera.`standardize`En effet, si vous appliquez la même fonction à la ligne de test, les données de test n'affectent aucune statistique.

### 第5 步:完整运行

`code/main.py`Rassembler ces blocs en une seule fois: il génère 400 articles de deux , enregistrés séparément en CSV et JSON et recommencés à lire; ensuite, partager les ensembles de formation et de test, se mettre en place en train de préparer des standardisateurs, et calculer les différents types de qualité en fonction de chaque lot de 48 articles.

Pour chaque catégorie, un autre type de classification est conservé.`fit_centroids`Chaque fois, il n'y a qu'une seule ligne à ajouter, donc il n'y a jamais besoin de lire l'ensemble de l'entraînement dans l'immédiat.`predict`- Avec le coup.`key=``min()`Trouvez le dernier bonheur.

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

Les différences de taille de ces deux caractéristiques sont extrêmement grandes: la dispersion du deuxième caractère est dix fois supérieure à la première, de sorte qu'il domine le calcul de la distance sur les caractéristiques originales, ce qui entraîne un taux d'exactitude initial inférieur.

### Section 6 étape: mesure de la vitesse et de l'inventaire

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

`best_time`Le rapport est le plus rapide des plusieurs opérations. Les autres programmes de la machine prolonge le temps de fonctionnement, de sorte que la valeur minimale est la plus proche de la vraie calcul.`timeit`Le dossier du module a également donné des suggestions similaires.

Dans le test de Python 3.11 en cours de fonctionnement, le cycle d'indexation prend environ 33 ms, la version zip prend environ 30 ms, et`map`版本 environ 14 ms──三者执行的算术完全相同,`map`版本更快是因为 `map`et `operator.mul`C'est la réalisation, chaque élément courant de caractères code instruction peu à peu.

## 实际应用(Utilisez-le)

### 标准库里现成版本

La plupart des projets que vous avez écrits à la main ont déjà été pleinement testés dans les bibliothèques standards de Python.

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

Le cours prend en charge Python 3.11, donc `main.py`Je me suis réalisé.`dot`et `batches` Dans Python 3.11 en cours de fonctionnement, ce code n'imprime que la première ligne

### Utilisez le même calcul

Dans votre Python  Environnement de formation en en environnement virtuel, installez NumPy, par exemple, exécuter `uv pip install numpy`Le code et les tests de ce cours ne dépendent pas d'eux-mêmes.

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

Dans notre notebook de test, NumPy ne prend pas moins de 1 ms, tandis que la version pure Python est d'environ 30 ms. Les deux derniers chiffres des résultats ont une légère différence, car les deux sont différents dans l'ordre de multiplication.

NumPy 之所以更快, il y a trois raisons:

- Numéro de chaque partie de 8 caractères`float64`Les valeurs sont présentes dans un bloc de mémoire, tandis que la liste de points de float nécessite un indice de 8 caractères pour chaque élément et un objet flottant de 24 caractères.
- 循环运行在已编译的本地代码中:NumPy pour un ensemble de blocs ne vérifie qu'une seule fois le type de données, pas pour un seul élément pour créer des objets Python。
- L'utilisation de l'instruction SIMD est possible grâce à une instruction simultanée.

Lorsque l'unité est très petite, la mise en service d'une seule fois de NumPy peut dépasser un court cycle Python.

### 广播(Télédiffusion)

广播让 NumPy 无需在你的代码里写循环就能把不同形状的数组组合一起运算──下面这个代码干的正是第四步里`make_standardizer`Je suis en vie.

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

NumPy compare deux formes de dimension à la première dimension: lorsque deux dimensions sont égales, ou lorsque l'une d'elles est de 1, elles sont compatibles; la dimension de direction de la défaillance est considérée comme 1[6].

| `X` 的形状 | 另一个数组的形状 | 结果 |
|--------------|--------------------------|--------|
| `(3, 2)` | `(2,)`，列均值 | `(3, 2)` |
| `(3, 2)` | `(3, 1)`，带 `keepdims=True` 的行范数 | `(3, 2)` |
| `(3, 2)` | `(3,)`，不带 `keepdims` 的行范数 | `ValueError` |

La dernière ligne est un puits très facile à piétiner: NumerPy Place la dernière 2 et 3 par rapport, les deux ne sont pas égaux ni pour 1.`keepdims=True`Il y a une autre.

## - Je suis un homme.

本课交付物为 `outputs/prompt-python-review.md`, c'est un conseil d'examen du code Python pour l'IA et les projets de données. Donnez-lui un fichier ou une fois différent, il s'agit de la méthode d'utilisation habituelle et de l'erreur de silence de cette classe pour élucider les questions:

- Partage de référence avec paramètres par défaut
- Après avoir été consommé, il a été reprise par une seconde ère.
- Ne pas avoir de semences aléatoires, ou seulement dépendre du nombre aléatoire de semences de l'ensemble de la région
- 混入测试集信息的统计量
- Pour les grandes numéros utilisent des cycles Python purement

Il fournit à chaque endroit une position, une cause et un programme de réparation directement attacheable.

## 练习(Les exercices)

1. 运行  référencement`main.py`Le centre`run_demo(seed=8)`, trouver les lignes de changement qui se produisent dans les résultats de sortie et de conservation des lignes, et expliquer pourquoi la division de la taille ne change pas.
2. Utilisation pure Python`median(values)`, utilisé dans la liste des longitudes et des longitudes occasionnelles`statistics.median`Il y a aussi des résultats.
3. 编写生成器 `stream_records(path)`, chaque fois que le CSV 文件中产出一条 `Record` générer un fichier contenant 200 000 pages, et utiliser `tracemalloc`Pour le reste`stream_records`Avec `load_records`La valeur maximale de l'inventaire
4. Répondre à Python et NumPy`matvec(matrix, vector)`, utilisez `best_time`La taille de mesure 4⁄64 et 1024 est une dépense, trouvez-la sur votre machine.
5. 复现概念一节中的代码结构扫描:对 `phases/*/*/code/*.py`Chaque document est en cours de rédaction.`ast.parse`et `ast.walk`, statistique`ast.ListComp`- Je suis là.`ast.Yield`et `ast.With`Le nombre de dossiers, et la répartition des dossiers.

### 提示(Des conseils)

**练习 1。**De `code/main.py`导入 `run_demo`, séparément`seed=7`et `seed=8`调用并用 `format_report`印結果── dépend de la variation des valeurs générées par les données, tandis que la taille et la taille sont déterminées par `n`et `test_fraction`, donc garder le même.

**练习 2。**Pour la première fois, la liste est en double ordre, la longueur d'un nombre de fois prend le juste milieu d'éléments, la longueur d'un nombre de fois prend le moyen de deux éléments.`[3, 1, 2]`et `[4, 1, 3, 2]`La liste des autres`statistics.median`En revanche, les deux doivent donner une valeur numérique parfaitement identique.

**练习 3。** référence `code/main.py`Le centre`load_records`Il ne conserve pas sa logique de résolution, mais il se transforme en une phrase.`yield`Chaque .`Record`Au lieu d'ajouter à la liste, utilisez-la.`save_records` coup de coeur `make_dataset(200_000)`Produits de test de réécriture`peak_bytes(lambda: load_records(path))`Avec `peak_bytes(lambda: sum(1 for _ in your_generator(path)))` Le générateur doit être consommé à l'intérieur de l'objet utilisable, sinon `peak_bytes`测到的只是创建生成器对象的开销;正确测法下峰值应远小于列表版本──

**练习 4。** Pure Python  version peut être `dot`Pour le modèle par modèle, numérique  version  direct `np.array(matrix) @ np.array(vector)`Il est utilisé.`best_time`Pour deux versions, le calcul est imprimé en forme de feuille de calcul; confirmez d'abord les résultats de calcul de l'une ou l'autre des deux versions.

**练习 5。**- Je veux le faire .`Path.read_text`读取每个文件,用 `ast.parse`解析语法树, encore une fois `any(isinstance(node, ast.ListComp) for node in ast.walk(tree))`判断是否包含某类节点──注意每文件只计一次,因为概念一节中的表格统计是文件数──

## 核心术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Python 官方教程：数据结构](https://docs.python.org/3/tutorial/datastructures.html)Les résultats de la recherche ont été obtenus en 1er janvier.
- [Python 官方教程：类](https://docs.python.org/3/tutorial/classes.html): rôle de domaine 类 代器与生成器
- [dataclasses 文档](https://docs.python.org/3/library/dataclasses.html): Tous les choix des décorateurs, y compris `frozen`Avec `field`Il y a une autre.
- [collections 文档](https://docs.python.org/3/library/collections.html)- Le numéro de la liste:`Counter`- Je suis là.`defaultdict`- Je suis là.`deque`及其他容器类型──
- [itertools 文档](https://docs.python.org/3/library/itertools.html)- Le numéro de la liste:`islice`- Je suis là.`chain`- Je suis là.`product`- Je suis là.`batched` et sa composition et sa composition
- [排序指南](https://docs.python.org/3/howto/sorting.html): fonction clé, répartition stable et répartition à plusieurs caractères.
- [timeit 文档](https://docs.python.org/3/library/timeit.html)Comment mesurer le temps de dépense de code et pourquoi il faut le rapporter en valeur minimale ?
- [random 文档](https://docs.python.org/3/library/random.html): l'ensemble des générateurs`random.Random`e.g. avec la réactivité
- [PEP 255: Simple Generators](https://peps.python.org/pep-0255/): introduction `yield`Proposition et projet de projet
- [NumPy：广播机制](https://numpy.org/doc/stable/user/basics.broadcasting.html): la forme complète correspond à la règle et à la figure.
- [Harris 等，Array programming with NumPy，Nature 585，2020](https://doi.org/10.1038/s41586-020-2649-2): NumPy 数组的设计及其高性能成因──
