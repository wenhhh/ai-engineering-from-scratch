# JAX Entrée dans le jeu

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式将改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- Utiliser JAX  fonctionnalité API(jax.numpy、jax.grad、jax.jit、jax.vmap)
-  Explication des différences de conception clés entre le modèle de modification de PyTorch et le modèle de compilation de JAX
- 应用 jit 编译与 vmap 向量化,相比简单Python加快训练循环
- En JAX, entraînement simple réseau, par rapport à son apparent gestion de l'état avec PyTorch face à l'objet mode

## 问题(Le problème)

Vous avez utilisé PyTorch pour construire un réseau de neurones: définition`nn.Module`,调用 `.backward()`Il est efficace, des millions de personnes l'utilisent.

Mais PyTorch a une limite: il est en Python et fonctionne instantanément.`tensor + tensor`C'est un démarrage indépendant interne, chaque étape de formation redéfinira le même code Python. Jusqu'à ce que le modèle de paramètres de 5400 milliards de TPU soit formé, cela n'a pas été un problème.

Google DeepMind utilise JAX trainer Gemini, Anthropic utilise JAX trainer Claude. Ces activités ne sont pas de petite taille, mais le plus grand réseau neuronal de la planète. Ils ont choisi JAX, car il considère le cycle de formation comme un programme comptable, plutôt que la série Python 调用.

JAX est posséder trois supercapacités numériques: automate micro分(Automate Differentiation) 面向 XLA 的即时编译(JIT) ainsi que automate向量化(Automate Vectorization)  Vous écrivez pour traiter une seule fonction de l'échantillon, JAX  donne une capacité de traiter les lots、 calcul gradience、 compiler pour la fonction qui fonctionne sur l'appareil et le système, alors que la fonction initiale est complètement inchangée。

## 概念(Le concept)

### La philosophie du JAX)

JAX est un cadre de fonctionnement.`.backward()`Le processus de réception est le suivant:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

Ceci n'est pas un préférentiel, mais un système de calcul.

### Je suis en train de faire une petite histoire.

JAX réimplémentera l'API NumPy sur l'accélérateur:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

Le même nombre de fonctions, les mêmes règles de diffusion, les mêmes bits de texte, mais le nombre est situé sur le GPU/TPU, chaque opération peut être suivie par un compilateur.

Un important point de départ: JAX 数组不可变, ne peut pas être écrit `a[0] = 5`Je vais écrire.`a = a.at[0].set(5)`La première semaine peut ne pas être habituée, puis tu comprendras: c'est indéfectible.`grad`- Je suis là.`jit`- Je suis là.`vmap`Ça change peut être combiné.

### jax.grad: fonctionnement automatique)

PyTorch va être plus en volume`.grad`),JAX va établir une relation entre les fonctions.

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`Recevoir une fonction, retourner à la nouvelle fonction de la taille du calcul―不调用 `.backward()`,张量上也保存计算图;;梯度只是 une autre fonction à régler, à assembler, à compiler en JIT;;

Ceci peut être combiné:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

Deuxièmement, troisièmement, troisièmement, deuxièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièmement, troisièm, troisièm, troisièm, troisièm, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, troisi, et troisi, troisi, troisi, et troisi, troisi, troisi, et troisi, et troisi, et troisi, troisi, et troisi, et troisi, et troisi, et troisi, et troisi, et troisi, et troisi, et troisi, sont).`grad`Je peux aussi le faire.`torch.autograd.functional.hessian`), mais appartient à la fonction ultérieure, dans JAX, le milieu est la base.

La limite est:`grad`Il ne peut être utilisé que pour des fonctions pures. L'intérieur ne peut pas imprimer de phrases, car elles sont en cours de suivi et non en cours d'exécution.

### JIT:编译到XLA(JIT: Compile à XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

La première fois que le système est utilisé, la fonction de suivi de JAX, enregistre les opérations qui ont eu lieu, sans les exécuter.

后续调用完全跳过Python,编译后的代码以C++ 速度运行在加速器上──

JIT a aidé à scène:
- 訓練步骤: la même calculs
- 推理: le même modèle, différentes saisons
- Utilisation de phase approximation de mode d'entrée de plus d'une fois de toute fonction

JIT ayant des effets négatifs:
- Python  contrôle flux dépendant de la fonction de valeur numérique, par exemple `if x > 0`, dont x est la suite
- Un second calcul: la commande est supérieure à la durée de la course
- 调试: suivre le processus d'exécution réelle

Il y a une limite de contrôle.`jax.lax.cond`替代 `if/else`, utilisez `jax.lax.scan`替代 `for`循环── elles ne sont pas des choix, mais des coûts de compilation──

### Vmap: Vétéralisation automatique)

Précédent de la fonction de traitement d'un échantillon:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`Le mettre à niveau en tant que fonction de traitement en série:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)` 表示不沿 `params`批处理(共享参数), along `x`∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞`for`循环, sans besoin de re-formation, sans besoin de transmettre des lots de dimensions dans le code.

Ce n'est pas du sucre.`vmap`Codes de métamorphose de la fusion post-élaboration, par rapport à Python 循环快 10-100x,并能与 `jit`- Je suis là.`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

Dans le PyTorch, il n'y a pratiquement pas besoin de changer de moyen de communication.

### pmap:跨设备数据并行(pmap: Parallélisme des données entre les appareils)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`La fonction est copiée à tous les GPU/TPU disponibles, et décomposée en lots.`jax.lax.pmean`et `jax.lax.psum`跨设备同步梯度──

Google utilisé `pmap` et ses successeurs `shard_map`, sur des milliers de TPU v5e cscs entraînés Gemini ∙`pmap`C'est terminé.

### Pytree: la structure de données universelle)

JAX 操作树结构(Pytree) , qui est une liste, un groupe, un ensemble de nombres et un ensemble de nombres.

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

Chaque type de JAX change, y compris`grad`- Je suis là.`jit`- Je suis là.`vmap`Tu sais comment traverser le Pytre.`jax.tree.map(f, tree)`Il va`f`应用于每个叶子节点,优化器因此能一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

Il n' y a pas de`.parameters()`方法, n'a pas besoin de paramètres enregistrés, la structure du arbre elle-même est le modèle.

### 函数式与面向对象(Fonctionnel par rapport à orienté objet)

PyTorch sera maintenu dans l' état des objets:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX utilise une pure fonction de l'état explicite:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

Les paramètres sont introduits par l'extérieur, ne stockent aucun état, ne modifient aucune valeur. Ainsi, chaque fonction peut être testée, assemblée, compilée. Cela signifie également que vous devez gérer vous-même les paramètres, ou utiliser Flax, Equinox, etc.

### L'écosystème JAX)

JAX  fournit des composants de base, d'autres fournissent des éléments faciles à utiliser:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax est un standard optimizer. Il va changer de degré (Adam, SGD, cissé) avec les paramètres, la mise à jour se démarque, la composition devient simple:

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何时选择 JAX 或 PyTorch(Quand utiliser JAX vs PyTorch)

| 因素 | JAX | PyTorch |
|--------|-----|---------|
| TPU 支持 | 一等支持，Google 构建了两者 | 社区维护（torch_xla） |
| GPU 支持 | 良好（通过 XLA 使用 CUDA） | 领先（原生 CUDA） |
| 调试 | 困难（追踪与编译） | 容易（即时、逐行） |
| 生态 | 面向研究（Flax、Equinox） | 庞大（HuggingFace、torchvision 等） |
| 招聘 | 小众（Google/DeepMind/Anthropic） | 主流（广泛使用） |
| 大规模训练 | 更优（XLA、pmap、mesh） | 良好（FSDP、DeepSpeed） |
| 原型迭代速度 | 较慢（函数式开销） | 较快（修改后直接运行） |
| 生产推理 | TensorFlow Serving、Vertex AI | TorchServe、Triton、ONNX |
| 使用者 | DeepMind（Gemini）、Anthropic（Claude） | Meta（Llama）、OpenAI（GPT）、Stability AI |

坦率地说, sauf si il y a des raisons spécifiques d'utiliser JAX, sinon PyTorch.

### JAX 中的随机数(Nombres aléatoires dans JAX)

JAX 没有全局随机状态──每个随机操作都要求显然的伪随机数生成器键(PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

Au début, c'est un problème, mais ça peut être sûr de la réactivité des appareils, c'est PyTorch.`torch.manual_seed`Dans de nombreuses situations, il est impossible de s'assurer.

```figure
batchnorm-effect
```

## 动手实现(Cachez-le)

### 步骤 1: configuration avec données (étape 1: configuration et données)

Nous utilisons JAX et Optax dans le MNIST pour entraîner 3 niveaux MLP:784 个输入, deux niveaux cachés séparés avec 256、128 个神经元,10 个输出类别──

```python
import jax
import jax.numpy as jnp
from jax import random
import optax

def get_mnist_data():
    from sklearn.datasets import fetch_openml
    mnist = fetch_openml('mnist_784', version=1, as_frame=False, parser='auto')
    X = mnist.data.astype('float32') / 255.0
    y = mnist.target.astype('int')
    X_train, X_test = X[:60000], X[60000:]
    y_train, y_test = y[:60000], y[60000:]
    return X_train, y_train, X_test, y_test
```

### 步骤 2: init initiale paramètres

没有类, seulement retourner Pytree's fonction:

```python
def init_params(key):
    k1, k2, k3 = random.split(key, 3)
    scale1 = jnp.sqrt(2.0 / 784)
    scale2 = jnp.sqrt(2.0 / 256)
    scale3 = jnp.sqrt(2.0 / 128)
    params = {
        'layer1': {
            'w': scale1 * random.normal(k1, (784, 256)),
            'b': jnp.zeros(256),
        },
        'layer2': {
            'w': scale2 * random.normal(k2, (256, 128)),
            'b': jnp.zeros(128),
        },
        'layer3': {
            'w': scale3 * random.normal(k3, (128, 10)),
            'b': jnp.zeros(10),
        },
    }
    return params
```

Il est initié, à partir d'une seule semence, à séparer en trois clés PRNG.

### 步骤 3: avant de se propager

```python
def forward(params, x):
    x = jnp.dot(x, params['layer1']['w']) + params['layer1']['b']
    x = jax.nn.relu(x)
    x = jnp.dot(x, params['layer2']['w']) + params['layer2']['b']
    x = jax.nn.relu(x)
    x = jnp.dot(x, params['layer3']['w']) + params['layer3']['b']
    return x

def loss_fn(params, x, y):
    logits = forward(params, x)
    one_hot = jax.nn.one_hot(y, 10)
    return -jnp.mean(jnp.sum(jax.nn.log_softmax(logits) * one_hot, axis=-1))
```

純函数,传入参数,返回预测──没有 `self`, état de stockage`loss_fn`De la 0 à la 0:Softmax, contre le nombre, contre la moyenne moyenne.

### 步骤 4: JIT 编译的训练步骤(Étapes 4: JIT-Compiled Training Step)

```python
@jax.jit
def train_step(params, opt_state, x, y):
    loss, grads = jax.value_and_grad(loss_fn)(params, x, y)
    updates, opt_state = optimizer.update(grads, opt_state, params)
    params = optax.apply_updates(params, updates)
    return params, opt_state, loss

@jax.jit
def accuracy(params, x, y):
    logits = forward(params, x)
    preds = jnp.argmax(logits, axis=-1)
    return jnp.mean(preds == y)
```

`jax.value_and_grad`Une perte de valeur et de degré de retour.`@jax.jit`Le décorateur va compiler deux fonctions à XLA. Après la première mise en service, chaque étape de formation est sans passer par Python.

### 步骤 5: cycle de formation

```python
optimizer = optax.adam(learning_rate=1e-3)

X_train, y_train, X_test, y_test = get_mnist_data()
X_train, X_test = jnp.array(X_train), jnp.array(X_test)
y_train, y_test = jnp.array(y_train), jnp.array(y_test)

key = random.PRNGKey(0)
params = init_params(key)
opt_state = optimizer.init(params)

batch_size = 128
n_epochs = 10

for epoch in range(n_epochs):
    key, subkey = random.split(key)
    perm = random.permutation(subkey, len(X_train))
    X_shuffled = X_train[perm]
    y_shuffled = y_train[perm]

    epoch_loss = 0.0
    n_batches = len(X_train) // batch_size
    for i in range(n_batches):
        start = i * batch_size
        xb = X_shuffled[start:start + batch_size]
        yb = y_shuffled[start:start + batch_size]
        params, opt_state, loss = train_step(params, opt_state, xb, yb)
        epoch_loss += loss

    train_acc = accuracy(params, X_train[:5000], y_train[:5000])
    test_acc = accuracy(params, X_test, y_test)
    print(f"Epoch {epoch + 1:2d} | Loss: {epoch_loss / n_batches:.4f} | "
          f"Train Acc: {train_acc:.4f} | Test Acc: {test_acc:.4f}")
```

10 rounds, taux de réussite de 97%.

Attention pas de quoi: pas de quoi`.zero_grad()`- Je suis là.`.backward()`- Je suis là.`.step()`◊ Toute mise à jour est une fois la composition de la fonction de modification.`train_step`Je suis terminée.

## 实际应用(Utilisez-le)

### Le code de la ligne de référence est le code de la ligne de référence.

Le lin est le plus courant de JAX.`nn.Module`, mais en état de gestion explicite:

```python
import flax.linen as nn

class MLP(nn.Module):
    @nn.compact
    def __call__(self, x):
        x = nn.Dense(256)(x)
        x = nn.relu(x)
        x = nn.Dense(128)(x)
        x = nn.relu(x)
        x = nn.Dense(10)(x)
        return x

model = MLP()
params = model.init(jax.random.PRNGKey(0), jnp.ones((1, 784)))
logits = model.apply(params, x_batch)
```

结构与 PyTorch 相同, mais `params`Il est indépendant du modèle.`model.init()`创建参数,`model.apply(params, x)`运行前向传播, le modèle n'est pas en état lui-même.

### Équinoxe: conforme à Python 习惯的替代方案 (Equinoxe: L'alternative Python)

Équinoxe (Patrick Kidger) avec Pytree

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

Le modèle lui-même est Pytree, pas besoin.`.apply()`◊ Le paramètre est le point de la feuille du modèle, plus proche du mode de pensée JAX.

### Optaxe:可组合优化器(Optaxe: Optimisateurs composables)

Optax 将梯度变换与更新解:

```python
schedule = optax.warmup_cosine_decay_schedule(
    init_value=0.0, peak_value=1e-3,
    warmup_steps=1000, decay_steps=50000
)

optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adamw(learning_rate=schedule, weight_decay=0.01),
)
```

梯度裁剪、学习率预热、权重衰减都组合成变换链──每变换读取梯度,修改它,再传递给下一个变换──没有庞大的单体优化器类──

## 交付成果(Envoyez-le)

**安装：**

```bash
pip install jax jaxlib optax flax
```

GPU 支持:

```bash
pip install jax[cuda12]
```

TPU 支持(Google Cloud):

```bash
pip install jax[tpu] -f https://storage.googleapis.com/jax-releases/libtpu_releases.html
```

**性能注意事项：**

- 首次 JIT 调用因编译较慢,基准测试前先预热──
-  éviter dans JIT en utilisant Python  cycle à travers JAX 数组, usage `jax.lax.scan`Ou `jax.lax.fori_loop`Il y a une autre.
- `jax.debug.print()`可在 JIT 内使用,普通 `print()`Je ne vais pas.
- Utilisation `jax.profiler`Ou TensorBoard  effectuer une analyse de performance, XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, réglage `XLA_PYTHON_CLIENT_PREALLOCATE=false`Ça va être fini.

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`: choix adapt JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## 练习(Les exercices)

1. Pour MLP 添加随机失活──JAX 随机失活需要PRNG 键,将键显然传向前传播,并为每个失活层分拆──比较有无随机失活的测试准确率──

2. - Je veux le faire .`jax.vmap`Pour un groupe de 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数――

3. Utilisé pour l'utilisation générale de n'importe quel nombre de niveaux `mlp_forward(params, x)`替代手写前向函数, usage `jax.tree.leaves`Autonomement déterminer la profondeur.

4. Pour ce qui est de`@jax.jit`Combien d'accélérations sur votre matériel ? Combien de temps pour la première fois ?

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))` réaliser des séquences de taille, respectivement effectuer des séquences de séquences de taille  réaliser des séquences de taille pendant la séquence de dessin, observer les résultats 

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 加速线性代数（XLA） | “让 JAX 变快的东西” | 融合操作、从计算图生成优化 GPU/TPU 内核的编译器 |
| 即时编译（JIT） | “运行时编译” | JAX 首次调用时追踪函数并编译到 XLA，后续调用运行编译版本 |
| 纯函数（Pure Function） | “没有副作用” | 输出仅取决于输入的函数，没有全局状态、修改操作，随机性需要显式键 |
| 向量化映射（vmap） | “自动分批” | 无需重写，将单样本处理函数变换为批处理函数 |
| 并行映射（pmap） | “自动并行” | 将函数复制到多设备并拆分输入批次 |
| 树结构（Pytree） | “数组的嵌套字典” | JAX 可遍历与变换的任意列表、元组、字典和数组嵌套结构 |
| 追踪（Tracing） | “记录计算” | JAX 用抽象值执行函数，构建计算图而不计算真实结果 |
| 函数式自动微分（Functional Autodiff） | “函数的 grad” | 通过变换函数求导，而非将梯度存储附加到张量 |
| Optax | “JAX 的优化器库” | 可串联组合的梯度变换库，包含 Adam、SGD、裁剪、调度 |
| Flax | “JAX 的 nn.Module” | Google 的 JAX 神经网络库，增加层抽象，同时保持显式状态 |

## 延伸阅读(Profondir la lecture)

- JAX 文档:https://jax.readthedocs.io/, officiel, contenant des cours de diplôme
- JAX:Python+NumPy 程序的可组合变换(JAX: transformations composables des programmes Python+NumPy) (Bradbury 等,2018): expliquer le design理念的原始论文
- Le lin 文档:https://flax.readthedocs.io/, la base de données de JAX de Google
- Patrick Kidger,Equinox: à travers le Pytre avec le passage à l'échange de construction JAX 神经网络(Equinox: réseaux neuraux dans JAX via des PyTres appelables et des transformations filtrées)(2021): conforme à Python 习惯的  替代方案
- DeepMind,Optax:可组合梯度变换与优化(Optax: transformation et optimisation des gradients composables): standard优化器库
- 你不了解 JAX(Vous ne connaissez pas JAX) (Colin Raffel,2020):T5 Autors et écrivains de JAX 陷与模式实践指南
