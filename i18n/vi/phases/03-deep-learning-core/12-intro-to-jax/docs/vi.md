# JAX 入门(Tạo ra JAX)

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式将改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng JAX  hàm式 API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
- 解释 PyTorch 即时修改模型与 JAX 函数式编译模型的关键设计差异
- 应用 jit 编译与 vmap 向量化,相比简单Python 加速训练循环
- Trong JAX tập trung vào mạng đơn giản, đối với các hình thức quản lý trạng thái rõ ràng của nó với PyTorch  hướng đối tượng

## 问题(Vấn đề)

Bạn đã sử dụng PyTorch  xây dựng mạng lưới thần kinh: định nghĩa `nn.Module`,调用 `.backward()`, thực hiện tối ưu hóa mới. Nó hiệu quả, hàng triệu người đang sử dụng.

Nhưng trong thiết kế của PyTorch có một hạn chế: nó hoạt động theo dõi từng phần trong Python.`tensor + tensor`Tất cả đều là một khởi động tự do trong hạt nhân, mỗi bước đào tạo đều sẽ giải thích lại cùng một mã Python. Cho đến khi cần phải đào tạo trên 2.048 TPU trước khi mô hình số lượng thành phần 5400 tỷ, điều này không có vấn đề gì; đến quy mô đó, việc phát triển là khó chịu.

Google DeepMind sử dụng JAX  đào tạo Gemini, Anthropic sử dụng JAX  đào tạo Claude. Đây không phải là một công việc quy mô nhỏ, mà là đào tạo mạng thần kinh lớn nhất trên Trái Đất. Họ chọn JAX, vì nó coi vòng đào tạo là một chương trình biên dịch, thay vì một chuỗi Python.

JAX là có ba siêu năng lực NumPy: tự động phân biệt (Automatic Differentiation) 面向 XLA 的即时编译 (即时编译)  JIT) 及自动向量化 (自动量化) 自動向量化 (自动量化)  Bạn viết để xử lý một hàm mẫu, JAX 给出一个能处理批次,计算梯度,编译为机器码并跨设备运行的函数,而原始函数完全不用改变──

## 概念(The Concept)

### JAX 的理念 (Phát lý của JAX)

JAX là một khung hàm. Không có loại, không có trạng thái biến đổi, không có.`.backward()`方法,取而代之 là:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

Đây không phải là một lựa chọn kiểu, mà là một sự hạn chế về các hàm đơn giản.

### jax.numpy:熟悉的接口(jax.numpy: The Familiar Surface)

JAX trên bộ tăng tốc tái thực hiện NumPy API:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

Hình thức của các hàm tương tự, quy tắc phát sóng tương tự, nhưng các hàm nằm trên GPU/TPU, mỗi hoạt động đều có thể được bộ viền biên dịch theo dõi.

Một quan trọng khác biệt:JAX 数组不可变,不能写`a[0] = 5`, và phải viết`a = a.at[0].set(5)` Đầu tiên có thể không quen, sau đó sẽ rõ ràng:`grad``jit``vmap`等变换可以组合――

### jax.grad: hàm式自动微分(jax.grad: Functional Autodiff)

PyTorch sẽ có một lượng lớn hơn`.grad`),JAX sẽ 梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`接收一个函数,返回计算梯度的新函数──不调用 `.backward()`,张量上也保存计算图――梯度只是另一个可调调用、可组合、可 JIT 编译的函数──

Có thể được kết hợp tùy chọn:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

2 阶导数、三 阶导数、Jacobian 矩阵、Hessian 矩阵, tất cả đều thông qua组合 `grad`得到──PyTorch 也能做`torch.autograd.functional.hessian`), nhưng thuộc vào các chức năng bổ sung, trong JAX Trung则是基础──

限制 là:`grad`Chỉ áp dụng cho hàm thuần túy. Nội không thể in ấn语句, vì chúng đang theo dõi mà không thực hiện khi chạy. Không thể sửa đổi trạng thái bên ngoài. Không thể quản lý bất cứ khóa nào, không thể tạo bất cứ số nào.

### jit:编译到XLA(jit: Sắp xếp thành XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

Lần đầu tiên được sử dụng, hàm theo dõi JAX, ghi lại những hoạt động xảy ra, không thực hiện chúng. Sau đó sẽ chuyển giao quỹ đạo cho XLA (tương tự như:                                                                                                                                                                                                                                          

后续调用 hoàn toàn nhảy qua Python, biên dịch后代码 chạy trên bộ tăng tốc C ++ ︎

JIT có giúp đỡ cảnh:
- 训练步骤: cùng tính toán重复数千 lần
- 推理: cùng mô hình, khác nhau nhập
- Sử dụng hình thức gần nhập调用 hơn một lần bất kỳ hàm nào

JIT có ảnh hưởng tiêu cực:
- Python 控制流依赖数值的函数, ví dụ `if x > 0`, trong đó x là được theo dõi số
- Một lần tính toán: biên dịch
- 调试: theo dõi ẩn chứa thực tế thực hiện quá trình

控制流限制确实存在.`jax.lax.cond`替代 `if/else`, dùng`jax.lax.scan`替代 `for`循环──它们 không phải là một lựa chọn, mà là một cái giá của việc biên dịch──

### vmap: tự động向量化(vmap: Dòng đo tự động)

先编写处理一个样本的函数:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`Để nâng cấp thành hàm xử lý hàng:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`表示不沿 `params`批处理(共享参数),沿 `x`                                                                                                                                                                                                                                                              `for`循环,无需重塑形状,也无需在代码中逐处传递批次维度──JAX tự động nhận dạng批次维度并向量化整个计算──

Đó không phải là một đường.`vmap`Các mã hóa hóa mô hình hóa sau khi kết hợp, hơn Python 循环快 10-100x,并能与 `jit``grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

Trong PyTorch, không cần phải thay đổi thông qua hầu như không có gì.

### pmap:跨设备数据并行(pmap: Dữ liệu song song trên các thiết bị)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`将 hàm sao chép thành tất cả GPU / TPU có sẵn,并 phân chia từng phần.`jax.lax.pmean`和 `jax.lax.psum`跨设备同步梯度──

Google sử dụng `pmap` và những gì tiếp theo `shard_map`, trên hàng ngàn chip TPU v5e  luyện tập Gemini ∙`pmap`, hoàn thành.

### Phytree:通用数据结构 (Phytree: Cơ cấu dữ liệu phổ quát)

JAX 操作树结构(Pytree) ,即列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

Mỗi loại JAX 变换, bao gồm `grad``jit``vmap`, đều biết cách đi qua Pytree.`jax.tree.map(f, tree)`sẽ`f`应用于每个叶子节点,优化器因此能一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

Không có gì`.parameters()`方法, không cần phải đăng ký tham số, tree structure itself is the model。

### 函数式与面向对象(Phục vụ đối với đối tượng định hướng)

PyTorch sẽ được giữ trong các đối tượng:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX sử dụng hàm đơn của trạng thái hiển nhiên:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

Các tham số được truyền vào từ bên ngoài, không lưu trữ bất kỳ trạng thái nào, cũng không thay đổi bất kỳ giá trị nào. Vì vậy, mỗi hàm đều có thể kiểm tra, kết hợp, biên dịch.

### JAX 生态 (Xế hệ sinh thái JAX)

JAX  cung cấp các bộ phận cơ bản, các bộ phận khác cung cấp dễ sử dụng:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax là bộ quản lý tiêu chuẩn. Nó sẽ thay đổi độ thay đổi (Adam, SGD, cắt) với các tham số mới, để làm cho bộ kết hợp trở nên đơn giản:

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何時選擇 JAX 或 PyTorch ((Khi nào sử dụng JAX vs PyTorch)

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

Nói thẳng thắn, trừ khi có lý do cụ thể sử dụng JAX, hay sử dụng PyTorch. Những lý do này bao gồm: có thể sử dụng TPU, cần phải từng mô hình, quá lớn, hoặc trên Google / DeepMind / Anthropic 工作.

### JAX 中的随机数(Tài số ngẫu nhiên trong JAX)

JAX không có toàn bộ tình trạng tự động. Mỗi hoạt động tự động đều yêu cầu một cái khóa tạo số tự động (PRNG Key):

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

Lúc đầu là rất khó khăn, nhưng có thể đảm bảo tính khả thi của các thiết bị, đó là PyTorch.`torch.manual_seed`Trong nhiều trường hợp GPU không thể đảm bảo được.

```figure
batchnorm-effect
```

## 动手实现(Construit It)

### 步骤 1: cài đặt với dữ liệu (Step 1: Setup and Data)

Chúng tôi sử dụng JAX và Optax trong MNIST để đào tạo 3 tầng MLP:784 个输入, hai tầng ẩn phân biệt có 256、128 个神经元,10 个输出类别。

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

### 步骤 2:初始化参数(Step 2: khởi động Parameters)

Không có loại, chỉ trả lại hàm Pytree:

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

Cần được thực hiện bằng cách tự động.

### 步骤 3:前向传播(Step 3: Forward Pass)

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

纯函数,传入参数,返回预测──没有 `self`, không lưu trữ tình trạng.`loss_fn`Từ 零计算交叉:Softmax、对数、负平均值──

### 步骤 4:JIT 编译的训练步骤(Step 4: JIT-Compiled Training Step)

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

`jax.value_and_grad`Một lần trở lại giá trị và mức độ mất mát.`@jax.jit`装饰器 sẽ biên dịch hai hàm thành XLA。 sau khi được调用 lần đầu tiên, mỗi bước đào tạo đều không cần phải đi qua Python。

### 步骤 5: training loop (Phát 5: vòng tròn tập luyện)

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

10 vòng, tỷ lệ xác nhận xét nghiệm khoảng 97%.

chú ý gì: không có gì`.zero_grad()``.backward()``.step()`◊ toàn bộ update là một lần tập hợp hàm调用――计算梯度、经亚当变换、应用到参数,全部在`train_step`Trong hoàn thành.

## 实际应用( Sử dụng nó)

### Flax:Google 的标准选择(Flax: The Google Standard)

Lạt là phổ biến nhất của JAX, tái gia nhập`nn.Module`, nhưng tình trạng quản lý rõ ràng:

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

结构与 PyTorch 相同, nhưng `params`独立于模型――`model.init()`创建参数,`model.apply(params, x)`运行前向传播, mô hình đối tượng không có trạng thái chính nó.

### Equinox:符合Python 习惯的替代方案(Equinox: The Pythonic Alternative)

Equinox (Patrick Kidger) dùng Pytree để biểu thị mô hình:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

Mô hình chính là Pytree, không cần thiết.`.apply()`◊ Các yếu tố là các nút của mô hình, gần hơn với cách suy nghĩ của JAX.

### Optax:可组合优化器(Optax: Composable Optimizers)

Optax sẽ thay đổi độ với giải thích mới:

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

梯度剪、学习率预热、权重衰减都组合成变换链──每个变换读取梯度,修改它,再传给下一个变换──没有庞大的单体优化器类──

## 交付成果(Ship It)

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
- 避免在JIT内使用Python 循环穿越JAX 数组,使用 `jax.lax.scan`Hoặc`jax.lax.fori_loop`
- `jax.debug.print()`可在 JIT 内使用,普通 `print()`Không đi đâu.
- Sử dụng `jax.profiler`Hoặc TensorBoard  tiến hành phân tích hiệu suất,XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, cài đặt `XLA_PYTHON_CLIENT_PREALLOCATE=false`- Bắt cửa.

**检查点保存：**

```python
import orbax.checkpoint as ocp
checkpointer = ocp.PyTreeCheckpointer()
checkpointer.save('/tmp/model', params)
restored = checkpointer.restore('/tmp/model')
```

**本课产出：**
- `outputs/prompt-jax-optimizer.md`: chọn合适 JAX 优化器配置的提示词
- `outputs/skill-jax-patterns.md`:介绍 JAX 函数式模式的技能文档

## 练习(Các bài tập)

1. Để MLP 添加随机失活──JAX 随机失活需要PRNG 键,将键显然传向前传播,并为每个失活层分拆──相较有无随机失活的测试准确率──

2. 用 `jax.vmap`Đối với một tập hợp 32 张 MNIST 图像计算 từng mô hình gradient, tái tính số lượng gradient của mỗi mô hình gradient.

3. Sử dụng cho bất kỳ số lượng cấp độ chung `mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`tự xác định độ sâu.

4. Đối với không có`@jax.jit`Trong khi đó, bạn có thể sử dụng các thiết bị của mình để làm bài kiểm tra cơ bản, phân biệt thời gian 100 bước.

5. 组合 `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))`实现梯度剪裁,分别进行有无剪剪的训练――绘画训练期间梯度范数,观察效果――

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

## 延伸阅读(Vì tiếp tục đọc)

- JAX 文档:https://jax.readthedocs.io/, Văn bản chính thức, chứa chương trình dạy học tốt nghiệp
- JAX:Python+NumPy 程序的可组合变换(JAX: biến đổi hợp nhất của các chương trình Python+NumPy) (Bradbury 等,2018):解释设计理念的原始论文
- Thơ lơ:https://flax.readthedocs.io/,Tổ库 JAX của Google
- Patrick Kidger,Equinox: thông qua có thể调用 Pytree với过变换构建 JAX 神经网络(Equinox: mạng thần kinh trong JAX thông qua gọi PyTrees và chuyển đổi lọc)(2021): phù hợp với Python 习惯的  替代方案
- DeepMind,Optx:可组合梯度变换与优化(Optx: biến đổi và tối ưu hóa gradient hợp nhất):标准优化器库
- 你不了解 JAX(You Don't Know JAX) (Colin Raffel,2020):T5 作者之一撰写的 JAX 陷与模式实践指南
