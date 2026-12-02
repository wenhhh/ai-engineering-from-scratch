# JAX 入门(JAX'e giriş)

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式将改变您思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- JAX 函数式 API ((jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
-  açıklama PyTorch 即時修改模型と JAX 函数式編译模型のキーデザインの違い
- 应用 jit 编译与 vmap 向量化,相比简单Python加快训练循环
- JAX'de basit bir ağ eğitimi, açık durum yönetimi ile PyTorch'ın objet yönlü yöntemi karşılaştırıldığında

## 问题(Problem)

PyTorch ile Neural Networks oluşturursunuz: Definition`nn.Module`,调用 `.backward()`Bu işe yarıyor, milyonlarca kişi kullanıyor.

Fakat PyTorch'un tasarımında bir sınırlama var: Python'da hemen bir süre sonra takip işlemleri yapılır.`tensor + tensor`Bu, bağımsız bir nükleer başlangıç, her eğitim adımının aynı Python kodunu yeniden yorumlamasıdır. 2.048 TPU'nun üzerinde eğitim yapılması gereken 5400 milyar parametre modeli olmadan önce, bu hiç sorun değil; bu boyutta, satış kabul edilemez hale gelmiştir.

Google DeepMind JAX'i kullanarak Gemini, Anthropic JAX'i kullanarak Claude'u eğitmiştir. Bunlar küçük ölçekli iş değil, dünyadaki en büyük sinir ağı eğitimi.

JAX, üç tane süper yeteneğe sahip. NumPy: otomatik küçük ayrımcılık (Automatic Differentiation) 面向 XLA 的即时编译 (即时编译)  JIT) 及自动向量化 (自动量化) 自動向量化 (Automatic Vectorization)  JAX 给出一个能处理批次的函数,计算梯度、编译为机器码并跨设备运行的函数,而原始函数完全不用改变──

## 概念(Konsep)

### JAX'in felsefesi

JAX bir fonksiyonel çerçeve.`.backward()`方法,取而代之 şunlardır:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

Bu tip bir seçim değil, bir kısıtlama. Bu kısıtlama 100 kat daha hızlı olmasını sağlar.

### Jax.numpy:熟悉的接口(jax.numpy: The Familiar Surface)

JAX NumPy API'si hızlandırıcıda yeniden başlatıldı:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

Aynı fonksiyon adı, aynı yayın kuralları, aynı parçalar, ama sayı GPU/TPU'da yer alır, her işlem, bir derceden takip edilebilir.

Bir anahtar ayrım:JAX 数组不可变,不能写 `a[0] = 5`Yazmaktan başka bir şey yok.`a = a.at[0].set(5)`İlk hafta alışık olmayabilir, sonra anlayacaksın:`grad`- Evet.`jit`- Evet.`vmap`Üzerine değişim yapılır.

### jax.grad: Functional Autodiff)

PyTorch'in                                                                                                                                                                                                                                                            `.grad`),JAX 梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`接收一个函数,返回计算梯度的新函数──不调用 `.backward()`,张量上也保存计算图;;梯度只是另一个可调用、可组合、可 JIT 编译的函数──

Bu herhangi bir kombinasyon olabilir:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

İki aşama  Üç aşama  Yakup 矩阵  Hessian 矩阵, tüm 组合 `grad`得到──PyTorch 也能做(`torch.autograd.functional.hessian`), ama sonrakilerden oluşur, JAX'de temel olarak kullanılır.

限制是:`grad`Sadece saf fonksiyonlar için uygundur. İçeriden baskılama yapılmaz, çünkü takip sırasında yerine yürütülürken çalışırlar. Dış durumunu değiştiremezler.

### JIT:编译到 XLA(JIT: XLA'ya kompile et)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

İlk kez kullanıldığında, JAX  takip işlevi, hangi işlemler gerçekleştirildiğini kaydetir, onları gerçekleştirmez. Sonra da bir yolunu XLA'ya teslim eder.

后续调用完全跳过Python,编译后的代码在加速器上运行以C++ 速度而已

JIT'in yardımcı bir sahne:
- 訓練步骤: aynı hesap tekrar binlerce kez
- 推理: Aynı model, farklı giriş
- Fase yakın şekli giriş düzenleme bir kez daha herhangi bir işlevi kullanmak

JIT'in olumsuz etkileri:
- Python  kontrol                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `if x > 0`, x'in takip edilmesi için bir dizi
- Bir kez: Çaplama Zamanından Fazla
- 调试: takip gizleme gerçek uygulama süreci

Kontrol akışı kısıtlamalar var.`jax.lax.cond`替代 `if/else`, `jax.lax.scan`替代 `for`Çeviri: Bunlar seçilebilir değil, fakat düzenlenmiş bir fiyatlar.

### vmap:自动向量化(vmap: Otomatik vektörleştirme)

Önceden bir örnek işlevi:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`Toplu işlem işlevi olarak yükseltmek:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`Gösterme`params`批处理(共享参数),沿 `x`Çekilme işlemleri.`for`Çevre, yeniden şekil gerektirmez, ayrıca kodda bir bölümden bir bölümden bir bölümden bir bölüm aktarmak gerektirmez.

Bu bir şeker değil.`vmap`Doğuştan birleşik olan ve Python'dan daha hızlı 10-100x döngüye sahip olan ∆`jit`- Evet.`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

样本梯度, sadece bir satır gerekir. PyTorch'de, neredeyse hiçbir değişim aracı kullanılmıyor.

### pmap:跨设备数据并行(pmap: Deviceler arasında veri paralelliği)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`Bu işlem tüm kullanılabilir GPU/TPU'ya kopyalanır ve parça parçaları ayırılır.`jax.lax.pmean`和 `jax.lax.psum`跨设备同步梯度──

Google kullanımı `pmap` ve sonrası `shard_map`Binlerce TPU v5e çip üzerinde eğitim Gemini.`pmap`Tamamlandı.

### Pytree:通用数据结构 (Pytree: Evrensel Veriler Yapısı)

JAX 操作树结构(Pytree) ,即列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

Her çeşit JAX 变变,`grad`- Evet.`jit`- Evet.`vmap`Pytree'yi nasıl geçeceğini biliyorsun.`jax.tree.map(f, tree)`- Ben de .`f`应用于每个叶子节点,优化器因此能一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

Hiç .`.parameters()`方法, doesn't need parameter register, tree structure itself is the model。

### 函数式与面向对象(Fonksiyonel vs. Nesne Dönemi)

PyTorch'in durumu şu nesnelerde korunacak:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX kullanımı açık durumdaki saf işlevi:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

参数 dıştan aktarılır, herhangi bir durum saklanmaz, herhangi bir değerde değişiklik yapmaz. Bu nedenle her fonksiyon test edilebilir, bir araya gelebilir, bir araya gelebilir, bir araya gelebilir.

### JAX 生态 (JAX Ekosistemi)

JAX  temel bileşenler, diğerleri kolay kullanımı:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax standard optimizer kitlesidir. Bu, ılımlı bir şekilde değişecek.

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何時選擇 JAX 或 PyTorch (JAX vs PyTorch ne zaman kullanılır)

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

Açıkçası, JAX'i kullanmanın belirli bir nedeni yoksa PyTorch kullanmak zorunda kalmak gerekir.

### JAX 中的随机数(JAX'de rastgele sayılar)

JAX 没有全局随机状态──每个随机操作都要求显然的伪随机数生成器键(PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

Başta çok zor ama PyTorch'ın yapabildiği gibi bir cihazın yapabildiğini garanti edebilirim.`torch.manual_seed`Çok sayıda GPU'da kesin bir şekilde gerçekleşmeyecek.

```figure
batchnorm-effect
```

## 动手实现(Build It)

### 步骤 1: setup与数据(Adım 1: Kurulum ve Veriler)

JAX ve Optax'ı MNIST'de kullandık. 3 katlı MLP: 784 个输入, iki gizli katlı 256、128 个神经元,10 个输出类别.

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

### 步骤 2:初始化参数(Adım 2: Parametreyi başlat)

没有类,只有返回 Pytree's函数:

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

Hızlı bir şekilde yapılır. Bir tohumdan üç PRNG anahtarı ayırılır.

### 步骤 3:前向传播(Adım 3: Önye Geçit)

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

純函数,传入参数,返回预测──没有 `self`,Hem depolama durumu değil.`loss_fn`Zıfı hesaplama :Softmax ≠ sayı ≠ negatif ortalama değer 

### 步骤 4:JIT 编译的训练步骤(Adım 4: JIT-Compiled Training Adım)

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

`jax.value_and_grad`Bir geri dönüş kayıp değeri ve derecesi`@jax.jit`装饰器 iki işlevi XLA'ya özetleyecek. İlk kullanımdan sonra, her eğitim adımını Python'dan geçmek zorunda kalmayacaksınız.

### 步骤 5: training loop (Eğitim döngüsü)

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

10 轮, test准确率约97%──第1 轮因 JIT 编译较慢,第2-10 轮很快──

Dikkat et hiç bir şey yok .`.zero_grad()`- Evet.`.backward()`- Evet.`.step()`△ tüm yenilik bir kez bir kombinasyon işlevi düzenlemektir.`train_step`İçinde tamamlanıyorum.

## 实际应用(Use It)

### Flax:Google'ın standart seçimi

Flax en yaygın olan JAX sinir ağı, yeniden katıldı.`nn.Module`, ama açık yönetim durumu:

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

结构与 PyTorch 相同,但 `params`Özgürlük.`model.init()`创建参数,`model.apply(params, x)`运行前向传播, model objects itself has no state──

### Ekinox: conforme Python 习惯的替代方案(Equinox: The Pythonic Alternative)

Equinox (Patrick Kidger) Python gösterir model:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

Model kendisi Pytree'dir, gerek yok.`.apply()`◊ parametre modelin yaprak noktaları, JAX'in düşünce biçimine daha yakın ◊

### Optax:可组合优化器(Optax: Yapılandırılabilir Optimizerler)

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

梯度裁剪、学习率预热、权重衰减都组合成变换链──每个变换读取梯度,修改它,再传给下一个变换──没有庞大的单体优化器类──

## 交付成果(Gemiş Yap)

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
- 避免在JIT内使用Python 循环穿越JAX 数组,使用 `jax.lax.scan`Ya da`jax.lax.fori_loop`- Evet.
- `jax.debug.print()`Can in JIT 内使用,普通 `print()`- Hayır.
- Kullanım`jax.profiler`Ya da TensorBoard  performans analizi yapın, XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, ayar `XLA_PYTHON_CLIENT_PREALLOCATE=false`- Kapalı.

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`:选择合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`JAX 函数式模式的技能文档:介绍 JAX 函数式模式的技能文档

## 练习(Eğitimler)

1. MLP için 随机失活──JAX 随机失活 关键, PRNG 键 gerektirir, 关键 açıkça ileriye doğru yayılır, ve her 失活层 için ayrılır──比较有无随机失活的测试准确率──

2. Kullan .`jax.vmap`Bir grup 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数―― hangi örneklerin梯度最大, neden?

3. Herhangi bir kat sayısının genel kullanımına uygundur.`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`Kendinden derinliği belirle.

4. - Hayır .`@jax.jit`Bu yüzden, bu programın ilk kez kullanıldığı yazılımların sayısı ne kadar?

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`                                                                                                                                                                                                                                                              

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- JAX 文档:https://jax.readthedocs.io/, resmi dosya, içeren Ünlü Öğretmenlik Programı
- JAX:Python+NumPy 程序的可组合变换(JAX: Python+NumPy programlarının yapılandırılabilir dönüşümleri)(Bradbury等,2018):解释设计理念的原始论文
- İpek 文档:https://flax.readthedocs.io/Google'ın JAX sinir ağı kütüphanesi
- Patrick Kidger,Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: Equinox: 
- DeepMind,Optax:可组合梯度变换与优化(Optax: kompozit gradient dönüşümü ve optimizasyonu):标准优化器库
- 你不了解 JAX(You Don't Know JAX) (Colin Raffel,2020):T5 作者之一撰写的 JAX 陷与模式实践指南
