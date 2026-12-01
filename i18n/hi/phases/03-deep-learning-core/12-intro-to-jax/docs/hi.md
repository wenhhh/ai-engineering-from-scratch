# JAX प्रवेश द्वार (जाक्स का परिचय)

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数── अंतिम तरीका आपके विचार को गहराई से सीखने के तरीके को बदल देगा──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- प्रयोग JAX  फ़ंक्शन式 API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
- 解释 PyTorch 即时修改模型与 JAX 函数式编译模型的关键设计差异
- 应用 jit 编译与 vmap 向量化,相比简单字符串 加速训练循环
- JAX में प्रशिक्षण सरल नेटवर्क, इसके स्पष्ट स्थिति प्रबंधन के साथ PyTorch आधारित तरीके के मुकाबले

## 问题(प्रश्न)

आप PyTorch का उपयोग कर रहे हैं  निर्माण तंत्रिका नेटवर्क: परिभाषा `nn.Module`,调用 `.backward()`, निष्पादन अनुकूलक अद्यतन. यह प्रभावी है, लाखों लोग उपयोग कर रहे हैं.

लेकिन PyTorch के डिजाइन में एक निश्चित सीमा हैः यह पायथन में तुरंत प्रत्येक पर एक ट्रैक ऑपरेशन है।`tensor + tensor`यह एक स्वतंत्र आंतरिक आरंभ है, प्रत्येक प्रशिक्षण चरण में सभी को उसी पायथन कोड को फिर से समझाया जाएगा।

गूगल डीपमाइंड ने जेएएक्स का इस्तेमाल किया, जेमिनी ने जेएएक्स का इस्तेमाल किया, मानव ने क्लाउड का इस्तेमाल किया। ये छोटे पैमाने पर काम नहीं हैं, बल्कि पृथ्वी पर सबसे बड़े तंत्रिका नेटवर्क का प्रशिक्षण हैं।

JAX यानि तीन सुपरकक्षता वाले NumPy: स्वचालित微分(स्वचालित विभेदन) ̊面向 XLA के तत्काल编译(JIT) तथा स्वचालित向量化(स्वचालित वेक्टरिज़ेशन) ̊ आप एक नमूना का कार्य लिखते हैं, JAX ̊ एक ऐसा कार्य देता है जो批次处理 कर सकता है、 गणना梯度、编译为机器码并跨设备运行的函数, जबकि मूल कार्य पूर्ण रूप से अपरिवर्तित है。

## 概念(कन्सेप्ट)

### JAX का विचार (जैक्स दर्शन)

JAX है फ़ंक्शनल फ्रेमवर्क── कोई वर्ग, कोई परिवर्तनीय स्थिति, कोई `.backward()`方法,取而代之 यह हैः

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

यह एक प्रकार का विकल्प नहीं है, बल्कि एक संयोजन है। यह एक प्रकार का संयोजन है।

### jax.numpy:熟悉的接口(jax.numpy: परिचित सतह)

JAX में त्वरक पर पुनः लागू NumPy एपीआईः

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

समान कार्यनाम, समान प्रसारण नियम, समान टुकड़ा अर्थ, लेकिन संख्या जीपीयू/टीपीयू पर स्थित है, प्रत्येक ऑपरेशन को संकलक द्वारा ट्रैक किया जा सकता है।

एक महत्वपूर्ण अंतरःJAX संख्या अपरिवर्तनीय, नहीं लिख सकते `a[0] = 5`, और लिखना होगा`a = a.at[0].set(5)`पहले हफ्ते शायद आदत न हो, फिर पता चलेगा:`grad``jit``vmap`等变换可以组合──

### jax.grad: फ़ंक्शन式自动微分(jax.grad: फ़ंक्शनल ऑटोडिफ़)

पिटोरच में वृद्धि होगी`.grad`),JAX 梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`接收一个函数,返回计算梯度的新函数──不调用 `.backward()`,张量上也保存计算图――梯度只是另一个可调用、可组合、可 JIT 编译的函数──

यह किसी भी तरह से संयोजन किया जा सकता हैः

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

द्वितीय श्रेणी  तृतीय श्रेणी  जैकोबियन 矩阵  हेसियन 矩阵, सभी सामूहिक रूप से संकलित हैं`grad`得到──PyTorch 也能做(`torch.autograd.functional.hessian`), लेकिन बाद में अतिरिक्त कार्य में शामिल है, जो JAX के बीच में आधार है।

限制是:`grad`केवल शुद्ध फ़ंक्शन के लिए उपयुक्त है। आंतरिक वाक्य छाप नहीं सकते, क्योंकि वे अनुवर्ती करते समय निष्पादित नहीं होते हैं; बाहरी स्थिति को संशोधित नहीं कर सकते हैं; स्पष्ट रूप से किसी भी प्रकार का प्रबंधन नहीं कर सकते हैं, इसलिए कोई भी संख्या उत्पन्न नहीं कर सकते हैं।

### jit:编译到XLA(jit: XLA में संकलित करें)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

पहली बार प्रयुक्त होने पर,JAX  ट्रैकिंग फ़ंक्शन, रिकॉर्ड करता है कि कौन से ऑपरेशन हुए हैं, उन्हें निष्पादित नहीं करता है।

后续调用完全跳过Python,编译后的代码以C++ 速度在加速器上运行──

JIT उपयोगी दृश्यः
- प्रशिक्षण चरण: वही गणना दोहराएँ हजारों बार
- 推理: समान मॉडल, भिन्न输入
- उपयोग फ़ैमा क़रीब आकार में किसी भी फ़ंक्शन से अधिक एक बार में

JIT के नकारात्मक प्रभाव के परिदृश्यः
- पायथन  नियंत्रण प्रवाह पर निर्भर संख्यात्मक मान के फ़ंक्शन, उदाहरण के लिए `if x > 0`, जिसमें से x है पीछा किया जा रहा है
- एक बार में गणनाः संकलन
- 调试: ट्रैकिंग छिपाई वास्तविक निष्पादन प्रक्रिया

नियंत्रण प्रवाह की सीमा वास्तव में मौजूद है।`jax.lax.cond`替代 `if/else`, उपयोग `jax.lax.scan`替代 `for`循环── वे विकल्प नहीं, बल्कि संकलन की कीमत हैं──

### vmap: स्वयंसिद्ध स्वयंसिद्ध

पहले एक नमूना के कार्य को संसाधित करने के लिए एक प्रारूपः

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`इसे थोक प्रसंस्करण फ़ंक्शन में उन्नत करनाः

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)` 表示不沿 `params`批处理(共享参数),沿 `x`                                                                                                                                                                                                                                                              `for`循环,无需重塑形状,也无需在代码中逐处传递批次维度──JAX स्वचालित रूप से批次维度识别并向量化整个计算──

यह भाषा नहीं है।`vmap`                                                                                                                                                                                                                                                              `jit``grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

 प्रति नमूना                                                                                                                                                                                                                                                             

### pmap:跨设备数据并行(pmap: डिवाइस के पार डेटा समानांतर)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`फ़ंक्शन को सभी उपलब्ध GPU/TPU में कॉपी करें, और इसे अलग-अलग बैट में विभाजित करें।`jax.lax.pmean`和 `jax.lax.psum`跨设备同步梯度──

गूगल उपयोग `pmap` और उसके बाद `shard_map`, हजारों टीपीयू v5e चिप्स पर प्रशिक्षण Gemini ∙ 编程模型是:写单设备版本,套上 `pmap`, पूरा किया गया

### पिट्रीः通用数据结构 (पीट्रीः यूनिवर्सल डेटा संरचना)

JAX 操作树结构(Pytree) , यानी列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

प्रत्येक प्रकार के JAX 变更, सहित `grad``jit``vmap`, तुम जानते हो कैसे पिट्री पार करने के लिए`jax.tree.map(f, tree)``f`应用于每叶子节点,优化器因此能一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

 नहीं `.parameters()`方法, 参数注册, tree structure itself is the model──

### 函数式与面向对象(कार्यात्मक बनाम वस्तु उन्मुख)

PyTorch स्थिति वस्तुओं में बनाए रखा जाएगाः

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX उपयोग स्पष्ट स्थिति के शुद्ध फ़ंक्शनः

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

参数 बाहरी रूप से प्रवेश करता है, किसी भी स्थिति को संग्रहीत नहीं करता है, न ही किसी भी मूल्य को संशोधित करता है। इसलिए प्रत्येक फ़ंक्शन का परीक्षण किया जा सकता है, संयोजन किया जा सकता है, या संकलन किया जा सकता है। इसका मतलब यह भी है कि आपको स्वयं पैरामीटर का प्रबंधन करना होगा, या फ्लेक्स, इक्विनॉक्स आदि का उपयोग करना होगा।

### JAX 生态 (जाक्स पारिस्थितिकी तंत्र)

JAX  बुनियादी घटक प्रदान करता है, अन्य उपलब्धता प्रदान करता हैः

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax is standard optimizer library. यह डिग्री बदल जाएगा (Adam, SGD, Cut) और तत्वों के साथ अपडेट अलग-अलग, संयोजन को सरल बनाने के लिएः

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何時選擇 JAX या PyTorch(जब JAX बनाम PyTorch का उपयोग करें)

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

坦率地说, JAX का उपयोग करने के लिए विशिष्ट कारणों के अलावा, PyTorch का उपयोग नहीं करना है। इन कारणों में शामिल हैंः TPU का उपयोग कर सकते हैं, प्रति नमूना स्तर की आवश्यकता होती है, या Google/DeepMind/Anthropic 工作

### JAX 中的随机数(जाक्स में यादृच्छिक संख्या)

JAX 没有全局随机状态──每随机操作都要求显然的伪随机数生成器键(PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

यह शुरू में बहुत परेशानी है, लेकिन यह सुनिश्चित कर सकते हैं कि उपकरण के पार, यह PyTorch के पार की पुनरावृत्ति है।`torch.manual_seed`कई जीपीयू परिदृश्यों में यह सुनिश्चित नहीं किया जा सकता है।

```figure
batchnorm-effect
```

## 动手实现(यह निर्माण)

### 步骤 1: सेटिंग्स और डेटा (Settings and Data)

हम JAX और Optax का उपयोग MNIST में करते हैं 3 स्तर MLP:784 个输入, दो छिपे हुए स्तरों में 256、128 个神经元,10 个输出类别的分别.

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

### 步骤 2:初始化参数(चरण 2: पैरामीटर आरंभिकरण)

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

हाथ से पूरा किया गया वह प्रारम्भिक, एक बीज से तीन PRNG कुंजी में विभाजित किया गया है। प्रत्येक भार में एक ही अमूर्त संख्या है।

### 步骤 3:前向传播(चरण 3: आगे का पास)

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

纯函数,传入参数,返回预测──没有 `self`, भंडारण नहीं है`loss_fn`शून्य गणना交叉:Softmax、对数、负平均值

### 步骤 4:JIT 编译的训练步骤(चरण 4:JIT-Compiled Training Step)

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

`jax.value_and_grad`एक बार नुकसान और परत की दरों में वापसी`@jax.jit`装饰器 दो फ़ंक्शन को XLA में संकलित करेगा। पहली बार संकलित होने के बाद, प्रत्येक प्रशिक्षण चरण को पायथन से गुजरने की आवश्यकता नहीं है।

### 步骤 5: प्रशिक्षण चक्र (शिक्षा चक्र)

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

10 轮,测试准确率约97%──第1 轮因 JIT 编译较慢,第2-10 轮很快──

ध्यान नहीं है कुछ नहीं है`.zero_grad()``.backward()``.step()` संपूर्ण अद्यतन एक बार संयोजन फ़ंक्शन调用 गणना梯度经 आदम 变换应用到参数,全部在 `train_step`अंदर पूरा हो गया

## 实际应用(इसे उपयोग करें)

### फ़्लेक्सःGoogle के मानक चयन

फ्लेक्स सबसे आम है JAX तंत्रिका नेटवर्क, पुनः शामिल हो गया `nn.Module`, लेकिन स्पष्ट प्रबंधन स्थितिः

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

 संरचना से PyTorch समान, लेकिन `params`独立于模型――`model.init()`创建参数,`model.apply(params, x)`运行前向传播, मॉडल वस्तु स्वयं की कोई स्थिति नहीं है

### समोच्चः पायथन के अनुसार 习惯的替代方案(समोच्चः पायथनिक विकल्प)

Equinox(Patrick Kidger 开发) के साथ Pytree प्रदर्शित मॉडलः

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

模型本身就是Pytree,不需要 `.apply()`◊ तत्व मॉडल के पत्ते के बिंदुओं से अधिक निकट है, JAX के विचार के तरीके से।

### ऑप्टाक्स:可组合优化器(ओप्टाक्स: कम्पोजेबल ऑप्टिमाइज़र)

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

梯度剪、学习率预热、权重衰减都组合成变换链── प्रत्येक परिवर्तन 梯度读取链── प्रत्येक परिवर्तन 梯度读取链, इसे संशोधित करें, इसे अगले परिवर्तन को पुनः传递 करें── कोई विशाल एकल अनुकूलक वर्ग नहीं है──

## 交付成果(जहाज यह)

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
- 避免在JIT内使用Python 循环穿越JAX 数组,使用 `jax.lax.scan`या `jax.lax.fori_loop`
- `jax.debug.print()`可在 JIT内使用,普通 `print()`नहीं जाता है
- उपयोग `jax.profiler`या TensorBoard  प्रदर्शन विश्लेषण,XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU内存, सेटिंग `XLA_PYTHON_CLIENT_PREALLOCATE=false`बंद कर दिया गया

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`: चयन合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## 练习(अनुশীলन)

1. MLP 添加随机失活──JAX के随机失活需要PRNG 键,将键显然过向前传传播,并为每失活层分拆──比较有无随机失活的测试准确率──

2. उपयोग `jax.vmap`एक बैच 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数―― किस नमूना梯度最大,为什么?

3. किसी भी स्तर संख्या के लिए उपयुक्त`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`स्वयंचलित रूप से गहराई निर्धारित करें

4. के लिए`@jax.jit`के प्रशिक्षण चरणों में किया गया है, अलग अलग समय में 100 कदम. आपके हार्डवेयर पर कितनी गति है? पहली बार इस्तेमाल किया गया है?

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- JAX 文档:https://jax.readthedocs.io/, आधिकारिक दस्तावेज, उत्कृष्टता के स्नातक, जी.टी. वी.एम.पी.
- JAX:पायथन+नमपाय 程序的可组合变换(JAX:पायथन+नमपाय कार्यक्रमों के कम्पोजीबल परिवर्तन)(ब्राडबरी等,2018):解释设计理念的原始论文
- फ्लेक्स 文档:https://flax.readthedocs.io/गूगल के JAX तंत्रिका नेटवर्क की भण्डारण
- पैट्रिक किडर,इक्विनोक्स: के माध्यम से可调用 पायथ्री के साथ过变换构建 JAX 神经网络(इक्विनोक्स: कॉलबेल पायट्री और फ़िल्टर किए गए परिवर्तनों के माध्यम से JAX में तंत्रिका नेटवर्क)(2021):符合 पायथन 习惯的 布替方案
- DeepMind,Optax:可组合梯度变换与优化(Optax: कम्पोजिबल ग्रेडिएंट ट्रांसफॉर्मेशन और ऑप्टिमाइजेशन): मानक优化器库
- 你不了解JAX(You Don't Know JAX) (Colin Raffel,2020):T5 作者之一撰写的JAX 陷与模式实践指南
