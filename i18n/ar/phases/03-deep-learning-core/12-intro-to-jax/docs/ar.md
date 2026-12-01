# JAX 入门 ((تعريف لـ JAX)

> بيتورش 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式会改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- استخدام JAX  وظيفة式 API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
-  شرح فرق التصميم الرئيسية في نموذج PyTorch 即时修改模型 و JAX 函数式编译模型
- 应用 jit 编译与 vmap 向量化,相比简单Python 加速训练循环
- في JAX تدريب شبكة بسيطة، مقارنة مع إدارة الحالة الواضحة مع PyTorch الجهة نحو العنصر

## مشكلة (المشكلة)

سوف تستخدم PyTorch  بناء شبكة العصبية: تعريف `nn.Module`,调用 `.backward()`, تنفيذ تحسينات تحديثها.

ولكن هناك قيود ثابتة في تصميم PyTorch: إنه يعمل على تعقب كل شيء على الفور في Python.`tensor + tensor`كل خطوة تدريبية ستعيد تفسير نفس رمز بايثون. حتى تحتاج إلى تدريب ماڊل 5400 مليار عنصر قبل أن يتم تدريب 2048 TPU، وهذا ليس مشكلة.

Google DeepMind يستخدم JAX التدريب Gemini، Anthropic يستخدم JAX التدريب Claude. . . . هذه ليست مهمة صغيرة، ولكن أكبر شبكة عصبية على مستوى الأرض. . .

JAX هو أن يكون لديه ثلاث قدرات فائقة من NumPy: الذاتية التفريق الآلي) 面向 XLA 的即时编译(JIT) وكذلك التقييم الآلي ((Vektorization)  أنت تكتب معالجة وظيفة نموذج واحد، JAX  تعطى وظيفة قادرة على معالجة الجملة、 الحساب التعدد、 التدوين للجهاز والعمل على جميع الأجهزة، بينما وظيفة الأصل لا تحتاج إلى تغيير تماما ً

## مفهوم (المفهوم)

### الفلسفة JAX)

JAX هو إطار عمل.`.backward()`方法,取而代之 هي:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

هذا ليس من المفضلات، بل من المحددات التي تتطلب وظيفة نقية: نفس المدخول دائما يحصل على نفس المخرج، لا عواقب جانبية.

### جاكس: السطح المألوف)

JAX في التسارع إعادة تنفيذ NumPy API:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

نفس اسم الوظيفة، نفس قواعد الإعلان، نفس القسمات، ولكن الحجم يقع على GPU / TPU، ويمكن تعقب كل عملية بواسطة المُعدل.

واحد فرق مهم:JAX 数组不可变,不能写 `a[0] = 5`و يجب أن أكتب`a = a.at[0].set(5)`في الأسبوع الأول ربما لا تتعود، بعد ذلك ستفهم:`grad`.`jit`.`vmap`等变换可以组合──

### jax.grad: فعل式自动微分(jax.grad: تحديد المفعول)

سيتم تشغيل الطاقة على نطاق واسع`.grad`),JAX 将梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`接收一个函数,返回计算梯度的新函数──不调用 `.backward()`,张量上也保存计算图.梯度只是另一个可调用,可组合,可 JIT 编译的函数.

يمكن أن تكون أي مجموعة:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

ثانوية  ثلاثية                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `grad`حصلت على:`torch.autograd.functional.hessian`), ولكن ينتمي إلى وظيفة إضافية، في JAX وسط النظام هو الأساس.

الحد هو:`grad`لا يمكن أن يطبق داخل لغات الطباعة، لأنها لا تنفذ أثناء التتبع، لا يمكن أن تغير الحالة الخارجية، لا يمكن أن تدير بشكل واضح كيوت随机键، لا يمكن أن تولد أي عدد随机.

### (تجميع إلى (XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

في أول مرة، يقوم جياكس بتتبع وظيفة، سجل أي عمليات حدثت، دون تنفيذها. ثم سيسلم مسارها إلى XLA.

后续调用完全跳过Python,编译后代码以C++ 速度运行在加速器上──

المشهد المفيد:
- التدريب: نفس الحساب
- 推理: نفس النموذج, مختلف输入
- استخدام الصورة القريبة وضع مدخل استخدام أكثر من مرة من أي وظيفة

المشهد الذي كان له تأثير سلبي:
- Python 控制流依赖数值的函数,例如 `if x > 0`، من بينها x هو عدد متعقب
- واحد: حسابات: إعدادات:
- 调试: تتبع تكشف عملية تنفيذ فعلية

الحد من التدفقات الحدّية موجودة`jax.lax.cond`替代 `if/else`, استخدام`jax.lax.scan`替代 `for`循环── ليست خيارات، بل تكلفة المجموعة──

### vmap:自动向量化(vmap: التنقل الآلي)

قبل إعداد معالجة نموذج من وظيفة:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`تحسينها إلى وظيفة المعالجة الجماعية:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)` 表示不沿 `params`批处理(共享参数) ، على طول `x`‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬`for`循环,无需重塑形状,也无需在代码中逐处传递批次维度──JAX自动识别批次维度并向量化整个计算──

هذا ليس لغة "سكر"`vmap`كودات التكليف المتعدد بعد التكليف، مقارنة بـ Python 循环快 10-100x،并能与 `jit`.`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬

### pmap:跨设备数据并行(pmap: مواصلة البيانات عبر الأجهزة)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`سوف تقوم بتكرار الوظيفة إلى جميع GPU / TPU المتاحة ، و تمزيقها إلى مجموعاتها.`jax.lax.pmean`和 `jax.lax.psum`عبر الجهاز مع التقدم درجة

استخدام جوجل`pmap` و ما بعد ذلك`shard_map`، على آلاف أجهزة التشغيل التابعة لـ TPU v5e  التدريب على أجهزة Gemini ∙`pmap`, إنتهى

### بيتري:通用数据结构 ((بيتري: هيكل البيانات العالمي)

JAX 操作树结构(Pytree) ,即列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

كل نوع من التغيرات، بما في ذلك`grad`.`jit`.`vmap`, الجميع يعرف كيف يمرون عبر (بيتري)`jax.tree.map(f, tree)`ستعمل`f`يتم تطبيقها على كل نقطة من الصفحات، وذلك يمكن أن تقوم بتحديث جميع العناصر مرة واحدة:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

لا يوجد`.parameters()`方法,不需要参数注册,树结构本身就是模型──

### 函数式与面向对象(العملية مقابل المتحركات)

سيتم حفظ حالة PyTorch في العبارة:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX استخدام وظيفة خالصة مع حالة واضحة:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

العناصر من خارجية، لا تخزن أي حالة، ولا تغير أي قيمة. لذلك كل وظيفة يمكن اختبارها، يمكن تجميعها، يمكن تجميعها.

### JAX 生态 ((نظام بيئي JAX)

JAX  تزويد الهياكل الأساسية، وغيرها تزويد بسهولة الاستخدام:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

الاختيار هو المعدل المحدد. سوف يتغير التدريج (أدم، أس جي دي، خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خيارات خ

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何時選擇 JAX أو PyTorch ((متى تستخدم JAX مقابل PyTorch)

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

坦率地说, إلا إذا كان هناك سبب محدد لاستخدام JAX, وإلا لا استخدام PyTorch.

### JAX 中的随机数(أرقام عشوائية في JAX)

JAX  ليس هناك حالة كاملة من الوضع. كل عملية تتطلب صراحة من الاختلافات.

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

في البداية كان ذلك مشاكل لكن يمكن أن يضمن التطبيق عبر الجهاز`torch.manual_seed`في العديد من المواقف الجيبو لا يمكن ضمانها.

```figure
batchnorm-effect
```

## 动手实现(بنيها)

### الخطوة 1: إعداد مع البيانات

نحن نستخدم JAX و Optax في MNIST على تدريب 3 طبقات MLP: 784 个输入, طبقات مخفية منفصلة لديها 256、128 个神经元,10 个输出类别.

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

### 步骤 2:初始化参数(خطوة 2: إعادة تشغيل المعايير)

لا يوجد نوع، فقط أعود إلى عمل بيتري:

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

يدفع إلى الانتهاء من البداية، من بذرة واحدة تفصل إلى ثلاثة كلمات PRNG. كل وزن هو مجموعة لا تتغير في الكتب.

### 步骤 3:前向传播(خطوة 3: التسلل الأمامي)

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

純函数,传入参数,返回预测──没有 `self`, عدم الاحتفاظ بالحالة`loss_fn`من صفر حساب交叉:Softmax、对数、负平均值

### 步骤 4:JIT 编译的训练步骤(خطوة 4: خطوة التدريب المجمعة من JIT)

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

`jax.value_and_grad`مرة أخرى خسارة قيمة و تدرج`@jax.jit`سوف يقوم المعدات بتحويل وظيفتين إلى XLA. بعد أول تطبيق، كل خطوة تدريبية بدون الحاجة إلى Python.

### الخطوة 5: دورة التدريب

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

10 دورة، شرح إختبار مؤكد حوالي 97%.

انتبه لا شيء`.zero_grad()`.`.backward()`.`.step()` الإصلاح كله هو استخدام وظيفة مجموعة واحدة  الحساب التدريج  آدم 变换  تطبيق إلى العاملات ، كلها في `train_step`إنهُ تمّ إنجازه

## 实际应用(استعمل ذلك)

### اللون: Google 的标准选择(اللون: معيار جوجل)

فلانكس هو الأكثر شيوعاً من JAX`nn.Module`، ولكن وضوحاً حالة الإدارة:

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

结构与 PyTorch 相同,但 `params`独立于模型。`model.init()`创建参数،`model.apply(params, x)`运行前向传播، لا يوجد حالة للنموذج نفسه

### الإستثنائي: مطابقة بايثون 习惯的替代方案(إستثنائي: البديل البايتوني)

الإستوايات (Patrick Kidger 开发)

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

الموديل نفسه هو بيتري، لا حاجة`.apply()`العنصر هو نقطة الشكل من النموذج، أقرب إلى طريقة التفكير JAX.

### أوتتاكس:可组合优化器(أوتتاكس: أوتتاكسات مكونات)

التطبيقات ستقوم بتغيير التدريج مع تحديث解:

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

## 交付成果(شحن ذلك)

**安装：**

```bash
pip install jax jaxlib optax flax
```

GPU 支持:

```bash
pip install jax[cuda12]
```

(تبي يو) 支持(غوجل كلاود):

```bash
pip install jax[tpu] -f https://storage.googleapis.com/jax-releases/libtpu_releases.html
```

**性能注意事项：**

- 首次 JIT 调用因编译较慢,基准测试前先预热──
- 避免在JIT内使用Python 循环穿越JAX 数组,使用 `jax.lax.scan`أو`jax.lax.fori_loop`.
- `jax.debug.print()`可在 JIT 内使用,普通 `print()`لا تذهب
- استخدام `jax.profiler`أو TensorBoard  إجراء تحليل الأداء، XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, إعداد `XLA_PYTHON_CLIENT_PREALLOCATE=false`إغلاق

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`:选择合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## 练习(تمارين)

1. لـ MLP 添加随机失活──JAX 随机失活需要PRNG 键,将键显然传向前传播,并为每失活层分拆──比较有无随机失活的测试准确率──

2. استخدام`jax.vmap`لفرقة 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数――哪些样本梯度最大,为什么?

3. يُستخدم في استخدامات عامة لأعداد المُستوى المُختلفة`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`تحديد عمق الذاتية

4. على ما هو`@jax.jit`من التدريبات إلى التدريبات، من المقرر أن يتم اختبارها في 100 خطوة.

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`实现梯度剪裁,分别进行有无剪剪的训练――绘制训练期间梯度范数,观察效果――

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- JAX 文档:https://jax.readthedocs.io/, المستندات الرسمية , تحتوي على درجة
- JAX:Python+NumPy 程序的可组合变换(JAX: تحويلات قابلة للتكوين من برامج Python+NumPy) (برادبري 等,2018):解释设计理念的原始论文
- الفحم 文档:https://flax.readthedocs.io/,مكتبة جوجل للـ JAX
- باتريك كيدجر،Equinox: من خلال قابل للدخول في بيثري مع过变换构建 JAX 神经网络(Equinox: شبكات عصبية في جياكس عبر بيثريات قابلة للتصوير والتحولات المصفاة)(2021): مطابقة ل Python 习惯的  替代方案
- DeepMind,Optax:可组合梯度变换与优化(Optax: تحويل وتحسين التراجع المتكامل):标准优化器库
- 你不了解 JAX(أنت لا تعرف JAX) (كولين رافيل,2020):T5 作者之一撰写的 JAX 陷与模式实践指南
