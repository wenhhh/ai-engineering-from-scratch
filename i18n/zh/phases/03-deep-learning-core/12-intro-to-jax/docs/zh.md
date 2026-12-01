# 简介: 简介:

> 托奇修改张量,ensorFlow 构建计算图,JAX 编译纯函数――最后一种方式会改变你思考深度学习的方式――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 学习目标 (学习目标)

- 使用JAX 函数式API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
- 解释 PyTorch 即时修改模型与JAX 函数式编译模型的关键设计差异
- 应用 jit 编译与 vmap 向量化,相比简单的Python 加快训练循环
- 在JAX中训练简单网络,对其显式状态管理与PyTorch 面对对象的方式

## 问题问题问题

你已经使用PyTorch 构建神经网络:定义`nn.Module`调用`.backward()`现在,我们已经在使用了数百万个.

但PyTorch的设计有一个固定的限制:它在Python中即时追踪操作.`tensor + tensor`之前需要在 2,048 个TPU 上训练 5400 亿参数模型之前,这没什么问题;到了那个规模,开销就很难承受──

谷歌深度思维使用JAX训练双胞胎,人类使用JAX训练克劳德. 这些不是小规模的作业,而是地球上最大的神经网络训练.

JAX就是拥有三项超能力的NumPy:自动微分(自动区分) 面向XLA的即时编译(JIT) 以及自动向量化(自动向量化) 你编写处理单样本的函数,JAX 给出一个能够处理批量、计算梯度、编译为机器码并跨设备运行的函数,而原始函数完全不需要改变──

## 概念:概念

### 杰克斯的理念 (杰克斯哲学)

没有类,没有可变状态,没有`.backward()`方法,取而代之是:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

这不是风格偏好,而是编译器约束――JIT 编译要求纯函数(纯函数):相同输入始终得到相同输出,没有副作用――这种限制使100倍加快成为可能――

### 简单的说法:

JAX 在加速器上重新实现NumPy API:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

相同函数名,相同广播规则,相同的切片语义,但数组位于GPU/TPU上,每个操作都可由编译器追踪.

一个关键区别:JAX 数组不可变,不能写`a[0] = 5`写作`a = a.at[0].set(5)`首先,你可能不会习惯,然后就会明白:正是不可变的让.`grad`,我知道.`jit`,我知道.`vmap`等变更可以组合.

### 函数式自动微分(jax.grad: 函数式自动微分)

火将梯度附在张量上`.grad`),JAX 将梯度关联到函数――

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`接收一个函数,返回计算梯度的新函数――不调用`.backward()`梯度只是另一个可调用,可组合,可编译的函数.

这可以任意组合:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

两阶导数 三阶导数 雅可比人矩阵 赫西亚人矩阵`grad`得到. 皮托奇也能做.`torch.autograd.functional.hessian`),但属于后加功能,在JAX中则是基础.

限制是:`grad`内部不能放印语句,因为它们在追踪时而不是执行时运行;不能修改外部状态;不显然管理随机键,就不能生成随机数.

### 编译到XLA (编译到XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

首次调用时,JAX 追踪函数,记录发生的操作,而不是执行它们.然后将轨迹交给XLA (加速线性代数,加速线性代数,加速线性代数),即谷歌面向TPU和GPU的编译器.

后续调用完全跳过Python,编译后代码以C++速度在加速器上运行.

让我们有帮助的场景:
- 训练步骤:同样的计算重复数千次
- 推理:相同模型,不同输入
- 使用相近形输入调用超过一次的任何函数

影响的场景:
-  Python 控制流依赖数值的函数,例如`if x > 0`其中,x 是被追踪数组
- 一次性计算:编译开销超过运行时间
- 调试:追踪掩盖实际执行过程

控制流限制确实存在.`jax.lax.cond`替代`if/else`用`jax.lax.scan`替代`for`循环──它们不是可选项,而是编译的代价──

### 动向量化 (自动向量化)

先编写处理一个样本的函数:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`将其升级为批量处理函数:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`表示不沿 `params`批处理(共享参数),沿 `x`无需手动处理`for`循环,无需重塑形状,也无需在代码中逐个传递批次维度――JAX自动识别批次维度并向量化整个计算――

这不是语法糖.`vmap`成后的量化代码,比Python 循环快10-100x,并能与`jit`,我知道.`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

在 PyTorch 中,几乎没有变通手段.

### 跨设备数据并行

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`将函数复制到所有可用的GPU/TPU,并分断批次.`jax.lax.pmean`和 `jax.lax.psum`跨设备同步梯度――

谷歌使用`pmap`及其后续`shard_map`编程模型是:写单设备版本,套上`pmap`完成了.

### 字树:通用数据结构

简称:JAS 操作树结构Pytree) ,即列表,元组,字典和数组的嵌套组合.

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

每种JAX变变,包括`grad`,我知道.`jit`,我知道.`vmap`知道如何穿过皮特里.`jax.tree.map(f, tree)`将`f`应用于每个叶子节点,优化器因此可以一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

没有`.parameters()`方法,不需要参数注册,树结构本身就是模型.

### 函数式与面向对象 (函数式与对象导向)

火将在对象中保持状态:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX 使用显式状态的纯函数:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

参数由外部传输,不存储任何状态,也不修改任何值.因此每个函数都可测试,组合,编译.

### 简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的简单的

其他库提供易用性:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

优化是标准优化器库. 它将变化梯度 (Adam,SGD,剪裁) 与参数更新分开,让组合变得简单:

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何时选择 JAX 或 PyTorch ((何时使用 JAX 与 PyTorch)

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

坦率地说,除非有特定的理由使用JAX,否则使用 PyTorch. 这些理由包括:能使用TPU,需要逐样梯度,超大规模多设备训练,或者在Google/DeepMind/Anthropic工作.

### JAX 中的随机数(在 JAX 中随机数字)

没有全局随机状态. 每个随机操作都要求显然的伪随机数生成器键:

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

起初这很麻烦,但能保证跨设备,跨编译的可复现性,这是Pytorch的.`torch.manual_seed`在多个GPU场景中无法保证的.

```figure
batchnorm-effect
```

## 动手实现(建立它)

### 步骤1:设置与数据(步骤1:设置和数据)

我们使用JAX和Optax在MNIST上训练3层MLP:784个输入,两个隐藏层分别有256个,128个神经元,10个输出类别.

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

### 步骤 2:初始化参数(步骤 2:启动参数)

没有类,只有返回Pytree的函数:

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

手动完成 他初始化,从一个种子分开三个PRNG键――每个权重都是嵌套字典中的不可变数组――

### 步骤3:前向传播(步骤3:前进通行)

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

纯函数,传入参数,返回预测──没有`self`没有存储状态.`loss_fn`从零计算交叉:软max、对数、负平均值

### 步骤4:JIT编译的训练步骤(步骤4:JIT编译训练步骤)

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

`jax.value_and_grad`一次回报损失值和梯度`@jax.jit`装饰器将两个函数编译成XLA──第一次调用后,每个训练步骤都无需通过Python──

### 步骤5:训练循环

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

测试准确率约97%.

注意没有什么:没有`.zero_grad()`,我知道.`.backward()`,我知道.`.step()`△整个更新就是一次组合函数调用――计算梯度、经过亚当变换、应用到参数,全部在`train_step`在完成中.

## 实际应用 (使用它)

### 软件:Google的标准选择

是最常见的JAX神经网络库,重新加入`nn.Module`管理状态:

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

结构与 PyTorch 相同,但`params`独立于模型.`model.init()`创建参数,`model.apply(params, x)`运行前向传播,模型对象本身没有状态.

### 方程:符合Python 习惯的替代方案

平日 (Patrick Kidger 开发) 用Pytree表示模型:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

模型本身就是皮特里,不需要`.apply()`△参数就是模型的叶子节点,更接近JAX的思考方式.

### 优化器 (可组合优化器)

优势将变化与更新解:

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

梯度剪裁、学习率预热、权重衰减都组合成变换链──每变换读取梯度,修改它,再传给下一个变换──没有庞大的单体优化器类──

## 交付成果(发送它)

**安装：**

```bash
pip install jax jaxlib optax flax
```

支持GPU:

```bash
pip install jax[cuda12]
```

支持谷歌云:

```bash
pip install jax[tpu] -f https://storage.googleapis.com/jax-releases/libtpu_releases.html
```

**性能注意事项：**

- 首次JIT调用因编译较慢,基准测试前先预热──
- 避免在JIT内使用Python 循环穿越JAX 数组,使用`jax.lax.scan`或`jax.lax.fori_loop`,我知道.
- `jax.debug.print()`可在JIT内使用,普通 `print()`没有.
- 使用 `jax.profiler`或机板 进行性能分析,XLA 编译可能掩盖瓶──
- 默认预分配 75% GPU 内存,设置`XLA_PYTHON_CLIENT_PREALLOCATE=false`关闭

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`:选择合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`介绍 JAX 函数式模式的技能文档

## 练习(练习)

1. 为MLP 添加随机失活──JAX 的随机失活需要PRNG键,将键显然传向前传播,并分为每个失活层.

2. 用`jax.vmap`为一批32张MNIST图像计算样本梯度,再计算每个样本的梯度范数――哪个样本梯度最大,为什么?

3. 用于任意层数的通用用途`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`自动确定深度.

4. 没有什么`@jax.jit`训练步骤做基准测试,分别计时100步.

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`实现梯度剪裁,分别进行无剪裁训练――绘画训练期间梯度范数,观察效果――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- 简介:https://jax.readthedocs.io/官方文档,包含优秀的学位,
- JAX:Python+NumPy 程序的可组合变换(JAX:Python+NumPy 程序的复合变化) (布拉德伯里等,2018):解释设计理念的原始论文
-  文档:https://flax.readthedocs.io/谷歌的JAX神经网络库
- 通过可调用Pytree与过变换构建JAX 神经网络
-                                                                                                                                                                                                                                                               
- 你不了解JAX(你不了解JAX) (Colin Raffel,2020):T5 作者之一撰写的JAX 陷与模式实践指南
