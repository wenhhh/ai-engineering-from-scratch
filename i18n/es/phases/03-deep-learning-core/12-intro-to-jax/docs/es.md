# JAX Entrada en Entrada en JAX

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式将改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Utiliza JAX  función de API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
-  Explicar la diferencia de diseño clave de PyTorch 即时修改模型 y JAX 函数式编译模型
- 应用 jit 编译与 vmap 向量化,相比简单Python加快训练循环
- En JAX entrenar en una red simple, en comparación con su gestión de estado abierto y PyTorch face-to-objeto

## 问题(El problema)

Ya has usado PyTorch  Construir la red neuronal: definición `nn.Module`,调用 `.backward()`, ejecutar optimización actualización.

Pero el diseño de PyTorch tiene una limitación: es un proceso de seguimiento de cada uno de los elementos en Python.`tensor + tensor`Todo es un inicio interno independiente, cada paso de entrenamiento reinterpreta el mismo código Python. Hasta que se necesite entrenar en 2.048 TPUs hasta el modelo de 5400 mil millones de parámetros, esto no es un problema.

Google DeepMind utiliza JAX  entrenar Gemini, Antropic utiliza JAX  entrenar Claude. Estos no son trabajos a pequeña escala, sino el entrenamiento de la red neuronal más grande de la Tierra. Ellos eligieron JAX, porque considera el ciclo de entrenamiento como un programa de compilación, en lugar de una serie de Python 调用.

JAX es tener tres supercapacidades de NumPy: automática de diferenciación automática) 面向 XLA 的即时编译(JIT) así como automática de dimensionamiento automático (Automatic Vectorization)  Usted escribe una función de procesamiento de un solo muestreo, JAX 给出一个能处理批次、计算梯度、编译为机器码并跨设备运行的函数,而原始函数完全不用改变──

## 概念(El concepto)

### La filosofía de JAX)

JAX es un marco de funciones.`.backward()`方法,取而代之 es:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

Esto no es un tipo de preferencia, sino que se requiere una función pura: la misma entrada siempre obtiene la misma salida, sin efectos secundarios.

### Jax.numpy: familiar de contacto

JAX en el acelerador reimplemente la API NumPy:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

Igual nombre de la función, igual código de transmisión, igual número de bits de texto, pero el número se encuentra en la GPU/TPU, cada operación puede ser rastreada por el compilador.

Una clave: JAX 数组不可变, no puede escribir `a[0] = 5`, y para escribir`a = a.at[0].set(5)`La primera semana puede no acostumbrarse, después se entenderá: es una inmutable.`grad`¿Qué es esto?`jit`¿Qué es esto?`vmap`Las cosas cambian.

### Jax.grad: Función automática

PyTorch va a estar en la cantidad de`.grad`),JAX 将梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`Recibir una función, regresar a la nueva función de la escala de cálculo―`.backward()`,张量上也保存计算图;;梯度只是另一个可调用、可组合、可 JIT 编译的函数──

Esto puede ser combinado:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

Dos clases de instrucciones, tres clases de instrucciones, una matriz jacobina, otra matriz hessiana, todo puede ser combinado.`grad`También puedo hacer esto.`torch.autograd.functional.hessian`), pero pertenece a las funciones posteriores, en JAX en el medio de los principios es la base.

限制是:`grad`Sólo se aplica a funciones puras. El interno no puede imprimir palabras, ya que no se ejecutan en el tiempo de seguimiento, sino en el tiempo de ejecución. No puede modificar el estado externo.

### JIT:编译到XLA(JIT: Compilación a XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

En la primera vez de uso, la función de seguimiento de JAX, registra las operaciones ocurridas, no las ejecuta. Luego se entrega la trayectoria a XLA, que es el código de Google para TPU y GPU.

后续调用完全跳过Python,编译后的代码以C++ 速度运行在加速器上──

JIT tiene un escenario útil:
- 訓練步骤: igual calcular重复 miles de veces
- 推理: el mismo modelo, diferentes输入
- Uso de la forma de entrada de forma de la forma de la forma de la forma de la forma de la forma de la función de más de una vez

JIT tiene efectos negativos:
- Python  control流 dependiente de la función de valores, por ejemplo `if x > 0`, de los cuales x es el número de seguimiento
- Una vez se calcula: la composición de la venta supera el tiempo de ejecución
- 调试: Seguimiento de la ejecución real

控制流限制确实存在──使用 `jax.lax.cond`替代   en el`if/else`, usar `jax.lax.scan`替代   en el`for`循环── no son opciones, sino el precio de la compilación──

### vmap: automática vectorization)

Preén-editar para tratar una muestra de la función:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`Lo mejorará a una función de procesamiento en lote:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`Muestra que no está`params`批处理(共享参数), junto con`x`∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞`for`循环, no necesita de forma reformulada, también no necesita en el código de transmisión de la cantidad de dimensiones.

Esto no es un lenguaje.`vmap`Codificación de la convergencia de los datos de la base de datos, en comparación con Python 循环快 10-100x,并能与 `jit`¿Qué es esto?`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

样本梯度, sólo se necesita una línea. En PyTorch, no se necesita un medio de cambio.

### pmap:跨设备数据并行(pmap: Paralelo de datos a través de dispositivos)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`La función se repite a todas las GPU/TPU disponibles, y se separa en su totalidad.`jax.lax.pmean`Y `jax.lax.psum`跨设备同步梯度──

Google utiliza `pmap` y sus sucesores `shard_map`, en miles de TPU v5e chip entrenamiento Gemini ∙ 编程模型是:写单设备版本,套上 `pmap`, terminado .

### Pitre: la estructura de datos universal)

JAX 操作树结构(Pytree) , es decir, la lista, el grupo, el libro y el conjunto de números.

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

Cada tipo de JAX  cambios, incluyendo `grad`¿Qué es esto?`jit`¿Qué es esto?`vmap`, todos sabemos cómo atravesar el Pitre.`jax.tree.map(f, tree)`¿ Qué ?`f`应用于每个叶子节点, optimizador por lo tanto puede una vez actualizar todos los parámetros:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

No hay .`.parameters()`方法, no necesita parametros registrados, la estructura del árbol en sí misma es el modelo.

### 函数式与面向对象(Funcional frente a orientado a objeto)

PyTorch se mantendrá en el estado de objetos:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX utiliza la función pura de estado de expresión:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

Los parámetros son introducidos por fuera, no almacenan ningún estado, ni modifican ningún valor. Por lo tanto, cada función es probable, puede ser compilada, puede ser compilada. Esto también significa que usted debe administrar los parámetros por sí mismo, o usar Flax, Equinox, etc.

### El ecosistema JAX)

JAX  proporciona componentes básicos, otros servicios facilitan el uso:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax es un estándar optimizador. Se puede cambiar de grado (Adán, SGD, corte) con los parámetros de actualización separados, hacer que la combinación sea simple:

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何时选择 JAX 或 PyTorch ((Cuándo usar JAX vs PyTorch)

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

坦率地说, excepto que haya razones específicas para usar JAX, o usar PyTorch. Estas razones incluyen: puede usar TPU, necesita cada un tipo de nivel de capacitación de equipos de gran tamaño, o en Google/DeepMind/Anthropic 工作.

### JAX 中的随机数(Números aleatorios en JAX)

JAX  没有全局随机状态── cada operación随机都 requerir de manifiesto falso número de generadores de llaves(PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

Al principio es un problema, pero puede garantizar la capacidad de reproducción de los equipos, es PyTorch.`torch.manual_seed`En muchos escenarios de GPU no se puede asegurar.

```figure
batchnorm-effect
```

## 动手实现(Construirlo)

### 步骤 1: configuración con datos (Step 1: Configuración y datos)

Usamos JAX y Optax en MNIST para entrenar 3 niveles MLP: 784 个输入, dos niveles ocultos separados tienen 256、128 个神经元,10 个输出类别──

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

### 步骤 2: inicialización参数(Pase 2: Inicializa Parámetros)

没有类, sólo devuelve la función de Pytree:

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

Manual completado El inició, de una semilla se separa de tres claves PRNG. Cada peso es un número de cambios en el ensamblaje.

### 步骤 3:前向传播(Pase 3: Pasado hacia adelante)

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

纯函数,传入参数,返回预测──没有 `self`, no se almacena en estado de almacenamiento.`loss_fn`Desde el cálculo de la cifra de valores:

### 步骤 4:JIT 编译的训练步骤(Pase 4: Pase de entrenamiento compilado JIT)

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

`jax.value_and_grad`Una vez regreso de pérdida y gradiente.`@jax.jit`装饰器 va a compilar dos funciones a XLA。 Después de la primera调用, cada entrenamiento paso todos sin necesidad de pasar por Python。

### 步骤 5: training loop (país 5: ciclo de entrenamiento)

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

10 rutas, test准确率 alrededor del 97%.

No hay nada .`.zero_grad()`¿Qué es esto?`.backward()`¿Qué es esto?`.step()`◊ toda la actualización es una vez la función de conjunto de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la cuento.`train_step`En completado.

## 实际应用(Use It)

### Flax:Google 的标准选择(Flax: El estándar de Google)

El lino es el más común de JAX.`nn.Module`, pero el estado de gestión manifiesta:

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

结构与 PyTorch 相同, pero `params`Independiente del modelo.`model.init()`创建参数,`model.apply(params, x)`运行前向传播, el modelo objeto no tiene estado en sí mismo.

### Equinox: conforme a Python 习惯的替代方案 (Equinox: La alternativa pitónica)

Equinox (Patrick Kidger) con Pytree muestra el modelo:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

El modelo en sí mismo es Pitre, no necesita.`.apply()`◊ Los parámetros son los puntos de la hoja del modelo, más cerca del modo de pensar de JAX―

### Optaxis:可组合优化器(Optax: Optimizadores composibles)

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

梯度剪、学习率预热、权重衰减都组合成变换链──每变换读取梯度,修改它,再传给下一个变换──没有庞大的单体优化器类──

## 交付成果(Envío)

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
-  evitar en JIT en Python  ciclo a través JAX 数组, uso `jax.lax.scan`O `jax.lax.fori_loop`¿Qué es eso?
- `jax.debug.print()`可在 JIT内使用,普通 `print()`No me voy.
- Uso `jax.profiler`O TensorBoard  realizar análisis de rendimiento, XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, configuración `XLA_PYTHON_CLIENT_PREALLOCATE=false`¿Qué pasa?

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`: seleccion合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## 练习(Ejercicios)

1. Para MLP 添加随机失活──JAX 随机失活 需要 PRNG 键,将键显然传向前传播,并为每失活层分拆──比较有无随机失活的测试准确率──

2. ¿ Qué ?`jax.vmap`Para un grupo de 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数―― ¿cuál es el mayor de cada muestra, por qué?

3. Usado para el uso general de cualquier nivel de números `mlp_forward(params, x)`替代手写前向函数, usar `jax.tree.leaves`Autónoma determinación de la profundidad.

4. ¿ Qué hay ?`@jax.jit`¿Cuánto acelera el equipo de trabajo? ¿Cuánto es el primer trabajo de la compilación?

5. 组合                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))` realizar la reducción de la escala, por lo tanto, realizar un entrenamiento sin cortar  realizar la reducción de la escala durante el entrenamiento de dibujo, observar los efectos 

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- JAX 文档:https://jax.readthedocs.io/, documentos oficiales, contiene el programa de estudios de la Universidad de
- JAX:Python+NumPy 程序的可组合变换(JAX: transformaciones composibles de los programas Python+NumPy) (Bradbury等,2018):解释设计理念的原始论文
- El lino 文档:https://flax.readthedocs.io/,Google JAX Neural Network Library
- Patrick Kidger,Equinox: a través de la configuración de PyTree con过变换构建 JAX 神经网络(Equinox: redes neuronales en JAX a través de PyTrees llamables y transformaciones filtradas)(2021): conforme a Python 习惯的  替代方案
- Profundos pensamientos,Optax:可组合梯度变换与优化Optax: transformación y optimización de gradientes compuestos): estándar 优化器库
- 你不了解 JAX(No conoces JAX) (Colin Raffel,2020):T5 Autor de uno de los autores撰写的 JAX 陷与模式实践指南
