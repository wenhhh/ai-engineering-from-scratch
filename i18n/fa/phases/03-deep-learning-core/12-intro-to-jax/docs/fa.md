# JAX 入门 ((توسعه به JAX)

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式会改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- استفاده از JAX 函数式 API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
- توضیح تفاوت کلیدی طراحی مدل PyTorch 即时修改模型 و مدل JAX 函数式编译模型
- 应用 jit 编译与 vmap 向量化,相比简单Python 加速训练循环
- در JAX آموزش ساده شبکه، در مقایسه با مدیریت وضوحی حالت با PyTorch جهاز به اشیاء

## 问题(مشکل)

شما با PyTorch استفاده کرده اید  ساخت شبکه های عصبی: تعریف `nn.Module`,调用 `.backward()`، اجرا اصلاح ساز تازه شده. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

اما یک محدودیت در طراحی PyTorch وجود دارد: این در پیتون در حال حاضر به صورت جداگانه ردیابی عملیات است.`tensor + tensor`تا زمانی که نیاز به آموزش در مدل ۵۴۰۰ میلیارد عنصر TPU بالا باشد، این هیچ مشکلی نیست؛ تا زمانی که به آن اندازه برسد، هزینه ها قابل تحمل است.

گوگل DeepMind با JAX آموزش داده اند Gemini، Anthropic با JAX آموزش داده اند Claude. اینها کار کوچک نیستند، بلکه بزرگترین شبکه عصبی در سطح زمین هستند. آنها JAX را انتخاب کردند، زیرا آن را به عنوان یک برنامه کامپئلیشن می دانند، نه یک سری از Python.

JAX یعنی داشتن سه سوپر کمالتی NumPy: خودکار微分(آتوماسی تفاوت) 面向 XLA 即时编译(JIT) و همچنین خودکار向量化(آتوماسی متری)  شما نوشتن پردازش یک نمونه از تابع،JAX  یک قادر به پردازش دسته بندی  محاسبه تراژدی 编译为机器码并跨设备运行函数,而原始函数完全不用改变──

## مفهوم

### فلسفه جاکس

JAX یک چارچوب تابع است.`.backward()`روش،取而代之 این است:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

این یک نوع انتخاب نیست، بلکه یک نوع تنظیم کننده است.

### جکس: آشنايي با سطح

JAX در اکسسلرر دوباره انجام NumPy API:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

همان نام تابع، همان قواعد پخش، همان قسمت های زبان، اما تعداد در GPU / TPU قرار دارد، هر عملیاتی را می توان توسط یک مترجم ردیابی کرد.

یک کلید مختلف:JAX 数组不可变,不能写 `a[0] = 5`، و بايد بنويسم`a = a.at[0].set(5)`اول هفته ممکنه عادت نکن بعدش فهميدم که واقعاً بايد عوض بشه`grad``jit``vmap`等变换可以组合――

### jax.grad: تابع式自动微分(jax.grad: خودکشی عملکردی)

پيترچ در حال حاضر در سطح زياد و زياد است`.grad`),JAX 将梯度关联到函数――

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad` دریافت یک تابع، بازگشت به تابع جدید در درجه محاسبه`.backward()`,张量上也不保存计算图.梯度只是另一个可调用,可组合,可 JIT 编译的函数.

این می تواند هر کدام را ترکیب کند:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

دو مرحله ٬ سه مرحله ٬ جکوبین 矩阵٬ هسیان 矩阵، همه از طریق组合 `grad`得到──PyTorch 也能做(`torch.autograd.functional.hessian`), اما به تابع بعدی تعلق دارد, در JAX 中则是基础.

 محدودیت این است:`grad`فقط برای تابع های خالص کاربرد دارد. داخلی نمی تواند کلمات چاپی را چاپ کند، زیرا آنها در زمان پیگیری و نه در زمان اجرا اجرا می شوند. نمی تواند حالت خارجی را تغییر دهد.

### (JIT:编译到XLA(JIT: به XLA کامپایل کنید)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

اولین بار در زمان استفاده، JAX  ردیابی تابع، ثبت کرد که چه عملیات رخ داده است، آنها را اجرا نمی کند. سپس مسیر را به XLA منتقل می کند.

后续调用完全跳过Python,编译后代码以C++ 速度在加速器上运行.

منظره ی کمک کننده:
- 訓練步骤: همان محاسبه 重复数千 بار
- 推理: همان مدل، مختلف输入
- استفاده از شکل نزدیک وارد کردن调用 بیش از یک بار هر تابع

صحنه های تاثیر منفی:
- Python  کنترل流 وابسته به مقدار فانکشن، به عنوان مثال `if x > 0`، از جمله x تعداد تعقيب شده
- یک次性计算:编译开销超过运行时间
- 调试: تعقیب پنهان کردن روند عملی اجرا

کنترل جریان محدود واقعا وجود داره`jax.lax.cond`替代 `if/else`، استفاده`jax.lax.scan`替代 `for`循环── آنها گزینه ای نیستند بلکه هزینه های مرتب شده هستند──

### vmap: خودآگاهی

پیش تر نوشتن و پردازش یک نمونه از تابع:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`به عنوان تابع پردازش دسته بندی ارتقا:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`نشان دادن`params`批处理(共享参数) ،沿 `x`██ ██████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████████`for`循环,无需重塑形状,也无需在代码中逐处传递批次维度──JAX自动识别批次维度并向量化整个计算──

این زبان زبان نیست.`vmap`کد محور سازی پس از ترکیب، از پایتون 循环快 10-100x،并能与 `jit``grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

در پیتورچ، تقریباً هیچ کاری برای تغییر در راه نیست.

### pmap:跨设备数据并行(pmap: موازی داده ها در سراسر دستگاه ها)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`به تمام GPU / TPU های قابل استفاده، و تقسیم بندی کنید.`jax.lax.pmean`و`jax.lax.psum`跨设备同步梯度──

استفاده گوگل`pmap` و پس از آن`shard_map`, در هزاران تراشه TPU v5e آموزش داده شده Gemini.`pmap`، تکمیل شده

### پیتر: ساختار داده جهانی)

JAX 操作树结构(Pytree) ,即列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

هر جور جاکس تغییر می کنه، شامل`grad``jit``vmap`، تو ميدوني چطور از روي درخت پيترا عبور کني`jax.tree.map(f, tree)`.`f`应用于 هر بخش پا، بهینه سازی ساز بنابراین می تواند یک بار تمام پارامتر ها را به روز کند:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

 هیچ`.parameters()`روش، نیازی به ثبت نمرات ندارد، ساختار درخت خودش مدل است.

### 函数式与面向对象(فункционаل در مقابل هدفمند)

پیتورچ حالت خود را در این موارد حفظ خواهد کرد:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX استفاده از تابع خالص حالت آشکار:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

参数 از خارج وارد می شود، هیچ حالت ذخیره نمی شود، و هیچ مقدار را تغییر نمی دهد. بنابراین هر تابع قابل آزمایش، قابل جمع آوری، قابل مرتب کردن است.

### JAX 生态 ((نظام زیست محیطی JAX)

JAX  ارائه اجزای پایه، دیگر کتابخانه ها ارائه استفاده آسان:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax یک استاندارد بهینه سازی است. این درجات تغییر می کند.

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何时选择 JAX یا PyTorch ((کاش از JAX در مقابل PyTorch استفاده کنیم))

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

坦率地说,除非有特定理由使用JAX,否则使用PyTorch.这些理由包括:能使用TPU.需要逐样本梯度.

### JAX 中的随机数(عدد تصادفی در JAX)

JAX 没有全局随机状态──每个随机操作都要求显然的伪随机数生成器键(PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

اولش خيلي سخت بود ولي ميتونم مطمئن بشم که اين کار از طرف PyTorch انجام ميشه`torch.manual_seed`در چند صحنه گپيوي مطمئن نيستم

```figure
batchnorm-effect
```

## 动手实现(بنیادش کنید)

### 步骤 1: تنظیمات و داده ها

ما از JAX و Optax در MNIST استفاده می کنیم آموزش 3 لایه MLP:784 个输入, دو لایه پنهان به طور جداگانه دارای 256、128 个神经元,10 个输出类别.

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

### 步骤 2:初始化参数( مرحله 2: شروع کردن پارامتر ها)

没有类,只有返回 Pytree 的函数:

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

دستکاری انجام شده او ابتداء، از یک دانه جدا شده به سه کلید PRNG. هر یک از آنها در یک نماد متغیر هستند.

### 步骤 3:前向传播( مرحله 3: گذرگاه جلو)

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

纯函数,传入参数,返回预测──没有 `self`, حالت ذخیره سازی نیست`loss_fn`از صفر محاسبه交叉:Softmax、对数、负平均值

### 步骤 4:JIT 编译的训练步骤( مرحله 4: مرحله آموزش JIT-Compiled)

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

`jax.value_and_grad`یک بار بازده از دست دادن ارزش و درجه`@jax.jit`装饰器 دو تابع را به XLA مرتب می کند. پس از اولین استفاده، هر مرحله آموزشی بدون نیاز به Python است.

### مرحله 5: چرخه آموزش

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

10 دور، آزمون درست بودن حدود 97 درصد.

توجه نکن`.zero_grad()``.backward()``.step()`◊ کل بروز رسانی یک بار است که یک تابع ترکیب را تنظیم می کند.`train_step`...به پایان رسید

## 实际应用(استفاده کنید)

### فلیکس:Google 的标准选择(فلیکس: استاندارد گوگل)

فلانس رایج ترین جاکس است.`nn.Module`، اما ظاهراً حالت مدیریت:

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

结构与 PyTorch 相同,但 `params`独立于模型――`model.init()`创建参数`model.apply(params, x)`运行前向传播، مدل对象 خود را هیچ حالت ندارد.

### یکوینوکس: مطابق با Python 习惯的替代方案

اکوینوکس (Patrick Kidger) با استفاده از Pytree نشان می دهد مدل:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

مدل خودش "پایتری" هست، نیازی نیست`.apply()`◊参数就是 √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 

### Optax:可组合优化器(Optax: بهینه سازی سازنده)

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

梯度剪、学习率预热、权重衰减都组合成变换链──每个变换读取梯度,修改它,再传递给下一个变换──没有庞大的单体优化器类──

## 交付成果(باده اش)

**安装：**

```bash
pip install jax jaxlib optax flax
```

GPU 支持:

```bash
pip install jax[cuda12]
```

TPU 支持(گوجل کلاو):

```bash
pip install jax[tpu] -f https://storage.googleapis.com/jax-releases/libtpu_releases.html
```

**性能注意事项：**

- 首次 JIT 调用因编译较慢,基准测试前先预热──
- 避免在JIT内使用Python 循环遍历JAX 数组,使用 `jax.lax.scan`یا`jax.lax.fori_loop`
- `jax.debug.print()`可在 JIT 内使用,普通 `print()`نه رفت
- استفاده کنید`jax.profiler`یا TensorBoard  انجام تحلیل عملکرد,XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, تنظیم `XLA_PYTHON_CLIENT_PREALLOCATE=false`-آره .

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`: انتخاب مناسب JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## تمرینات

1. برای MLP 添加随机失活──JAX 随机失活需要PRNG 键,将键显然传向前传播,并为每失活层分拆──比较有无随机失活的测试准确率──

2. استفاده کن`jax.vmap`برای یک دسته 32张 MNIST 图像计算对样本梯度,再计算对样本的梯度范数―― کدام نمونه梯度最大,为什么?

3. برای استفاده کلی از هر عدد طبقه ای مناسب است`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`خودآگاهي در عمق معلومه

4. برای هیچ چیز`@jax.jit`در آموزش مرحله به مرحله آزمون پایه، به طور جداگانه زمان 100 مرحله. در سخت افزار شما چقدر سرعت می یابد؟

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`实现 تراژدی برش، به طور جداگانه انجام بدون برش آموزش.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- JAX 文档:https://jax.readthedocs.io/, رسمي , شامل برنامه های آموزشی
- JAX:Python+NumPy 程序的可组合变换(JAX: تحولات قابل ترکیب برنامه های Python+NumPy) (برادبری 等,2018):解释设计理念的原始论文
- فلان 文档:https://flax.readthedocs.io/,جوجل ,جاکس
- پاتریک کیجر،Equinox:通过可调用Pythree 与过变换构建JAX 神经网络(Equinox: شبکه های عصبی در JAX از طریق PyTrees قابل تماس و تحولات فیلتر شده)(2021): مطابق با Python 习惯的 
- DeepMind,Optax:可组合梯度变换与优化(Optax: تغییر و بهینه سازی گرادیانت ترکیب شده): استاندارد优化器库
- 你不了解JAX(You Don't Know JAX) (Colin Raffel,2020):T5 作者之一撰写的JAX 陷与模式实践指南
