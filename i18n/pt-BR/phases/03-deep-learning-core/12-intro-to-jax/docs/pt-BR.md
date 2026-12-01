# JAX 入门(Introdução ao JAX)

> PyTorch 修改张量,TensorFlow 构建计算图,JAX 编译纯函数──最后一种方式将改变你思考深度学习的方式──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 03 第 01-10 课，NumPy 基础
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Utilize JAX  função-式 API(jax.numpy、jax.grad、jax.jit、jax.vmap)编写纯函数神经网络代码
-  Explicar o PyTorch 即时修改模型与 JAX 函数式编译模型的关键设计差异
-  aplicativo 编译与 vmap 向量化,相比简单Python 加速训练循环
- Em JAX, treinamento simples de rede, em comparação com seu controle de estado expresso e PyTorch face-to-objeto

## 问题(O problema)

Você já usou PyTorch  Construir Neural Network: definição `nn.Module`,调用 `.backward()`É válido, milhões de pessoas estão a usá-lo.

Mas o PythonTorch tem uma limitação: ele funciona em Python instantaneamente.`tensor + tensor`Todo é um arranque interno independente, cada passo de treinamento reexplica o mesmo código Python. Até que seja necessário treinar 5400 bilhões de modelos de parâmetros em 2.048 TPU, isso não é problema.

Google DeepMind usa JAX trenagem Gemini, Antropic usa JAX trenagem Claude. Estes não são pequenas tarefas, mas a maior rede de treinamento de neurônios da Terra. Eles escolheram JAX, porque ele considera o ciclo de treinamento como um programa de compilação, em vez de uma série de Python 调用.

JAX é ter três supercapacidades numPy: automática de diferenciação automática) 面向 XLA 的即时编译(JIT) bem como automática de dimensionamento (Automatic Vectorization)  Você escreveu para tratar uma função de um único modelo, JAX 给出一个能处理批次、计算梯度、编译为机器码并跨设备运行的函数,而原始函数完全不用改变──

## 概念(O conceito)

### JAX 理念 (A Filosofia do JAX)

JAX é um quadro de funções.`.backward()`方法,取而代之 é:

| PyTorch | JAX |
|---------|-----|
| 带状态的 `nn.Module` 类 | 纯函数：`f(params, x) -> y` |
| `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 即时执行（Eager Execution） | 通过 XLA 进行 JIT 编译 |
| 手动 `for x in batch:` 循环 | `jax.vmap(f)` 自动向量化 |
| `DataParallel` / `FSDP` | `jax.pmap(f)` 自动并行 |
| 可变的 `model.parameters()` | 不可变数组树（Pytree） |

Não é um tipo de preferência, mas sim um tipo de composição.

### Jax.numpy: familiar de contacto

JAX em acelerador reimplementação NumPy API:

```python
import jax.numpy as jnp

a = jnp.array([1.0, 2.0, 3.0])
b = jnp.array([4.0, 5.0, 6.0])
c = jnp.dot(a, b)
```

O mesmo número de funções é igual ao número de funções, mas o número está localizado na GPU/TPU, e cada operação pode ser rastreada pelo compilador.

Uma diferença importante: JAX 数组不可变, não pode ser escrito `a[0] = 5`E escrever.`a = a.at[0].set(5)`A primeira vez que não se acostuma, depois percebe que é impossível.`grad`- Não.`jit`- Não.`vmap`É possível fazer mudanças.

### jax.grad: Função automática

PyTorch vai aumentar a sua quantidade de`.grad`),JAX 将梯度关联到函数──

```python
import jax

def f(x):
    return x ** 2

df = jax.grad(f)
df(3.0)
```

`jax.grad`Receber uma função, retornar a nova função da escala de cálculo― não调用 `.backward()`,张量上也保存计算图;;梯度只是另一个可调用、可组合、可 JIT 编译的函数──

Pode ser combinado:

```python
d2f = jax.grad(jax.grad(f))
d2f(3.0)
```

Segundo ciclo, três dias, Jacobiano, Hessiano,`grad`- Não, não. - Não, não.`torch.autograd.functional.hessian`), mas pertence a função posterior, no JAX.

限制是:`grad`Apenas para funções puras. O interno não pode imprimir palavras, porque elas executam quando seguidas, não executadas; não pode modificar o estado externo; não consegue gerenciar as chaves, não pode gerar números.

### JIT:编译到 XLA(JIT: Compile to XLA)

```python
@jax.jit
def train_step(params, x, y):
    loss = loss_fn(params, x, y)
    return loss

fast_step = jax.jit(train_step)
```

A primeira vez que a função de rastreamento do JAX é usada, a função registra quaisquer operações ocorridas, sem executá-las.

后续调用完全跳过Python,编译后的代码以C++ 速度在加速器上运行──

JIT tem uma cena útil:
- 訓練步骤: igual calcular重复数千次
- 推理: o mesmo modelo, diferentes
- Utilize相近形输入调用 mais de uma vez qualquer função

JIT tem efeitos negativos:
- Python  control流 dependência de valores numéricos funções, por exemplo `if x > 0`, dos quais x é um número de seguidores
- Uma vez:
- 调试: acompanhar o processo de execução real

O controle de fluxo de restrições realmente existe.`jax.lax.cond`替代   substituir`if/else`, usá-lo`jax.lax.scan`替代   substituir`for`循环── não são opções, mas o preço da composição──

### Vmap: Automática Vectorização)

Pre-editar para tratar uma função de exemplo:

```python
def predict(params, x):
    return jnp.dot(params['w'], x) + params['b']
```

`vmap`Avaliar para função de processamento em lote:

```python
batch_predict = jax.vmap(predict, in_axes=(None, 0))
```

`in_axes=(None, 0)`Expressão não junto`params`批处理(共享参数), along `x`O processo de produção de produtos não é necessário.`for`循环, não precisa de forma de reformulação, também não precisa de transferir em cada parte do código um lote de dimensões.

Não é um açúcar.`vmap`O código de transformação em quantidade posterior ao desenvolvimento, em comparação com Python, foi desenvolvido 10-100x, e pode ser comparado com`jit`- Não.`grad`组合:

```python
per_example_grads = jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))
```

                                                                                                                                                                                                                                                              

### pmap:跨设备数据并行(pmap: Data Parallelism Across Devices)

```python
parallel_step = jax.pmap(train_step, axis_name='devices')
```

`pmap`A função será copiada para todas as GPUs / TPUs disponíveis, e separada em lote.`jax.lax.pmean`和 `jax.lax.psum`跨设备同步梯度──

Google utiliza `pmap` e seus sucessores `shard_map`, em milhares de TPU v5e chipes treinados Gemini ∙ 编程模型是:写单设备版本,套上 `pmap`- É o que eu faço.

### Pitre:通用数据结构 (Pitre: A Estrutura Universal de Dados)

JAX 操作树结构(Pytree) ,即列表、元组、字典和数组的嵌套组合──模型参数就是一个Pytree:

```python
params = {
    'layer1': {'w': jnp.zeros((784, 256)), 'b': jnp.zeros(256)},
    'layer2': {'w': jnp.zeros((256, 128)), 'b': jnp.zeros(128)},
    'layer3': {'w': jnp.zeros((128, 10)),  'b': jnp.zeros(10)},
}
```

Cada tipo de JAX                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `grad`- Não.`jit`- Não.`vmap`Todos sabem como atravessar o Pitre.`jax.tree.map(f, tree)`- Não .`f`应用于每个叶子节点,优化器因此能一次更新全部参数:

```python
params = jax.tree.map(lambda p, g: p - lr * g, params, grads)
```

Não há nada .`.parameters()`方法, não precisa de parametros registrados, a estrutura da árvore em si é o modelo.

### Função = Objeto (Functional vs Object-Oriented)

PyTorch vai manter o estado de existência em objetos:

```python
class Model(nn.Module):
    def __init__(self):
        self.linear = nn.Linear(784, 10)

    def forward(self, x):
        return self.linear(x)
```

JAX utilização de uma função pura de estado expresso:

```python
def predict(params, x):
    return jnp.dot(x, params['w']) + params['b']
```

Os parâmetros são introduzidos por fora, não são armazenados em nenhum estado, nem modificados em qualquer valor. Portanto, cada função é testável, pode ser combinada, pode ser compilada. Isso também significa que você deve gerenciar os parâmetros por si mesmo, ou usar o Flax, Equinox, etc.

### O ecossistema JAX)

JAX  fornecer componentes básicos, outros fornecer facilidade de utilização:

| 库 | 作用 | 风格 |
|---------|------|-------|
| **Flax**（Google） | 神经网络层 | 带显式状态的 `nn.Module` |
| **Equinox**（Patrick Kidger） | 神经网络层 | 基于 Pytree，符合 Python 习惯 |
| **Optax**（DeepMind） | 优化器与学习率调度 | 可组合梯度变换 |
| **Orbax**（Google） | 检查点（Checkpointing） | 保存/恢复 Pytree |
| **CLU**（Google） | 指标与日志 | 训练循环工具 |

Optax é um sistema de optimização padrão. Ele vai mudar de nível (Adam, SGD, corte) com o parâmetro de atualização separado, deixando a combinação ser simples:

```python
optimizer = optax.chain(
    optax.clip_by_global_norm(1.0),
    optax.adam(learning_rate=1e-3),
)
```

### 何時選擇 JAX ou PyTorch ((quando usar JAX vs PyTorch)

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

坦率地说, excepto que haja uma razão específica para usar JAX, ou usar PyTorch. Estas razões incluem:

### JAX 中的随机数(Números aleatórios em JAX)

JAX                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

```python
key = jax.random.PRNGKey(42)
key1, key2 = jax.random.split(key)
w = jax.random.normal(key1, shape=(784, 256))
```

Inicialmente foi um grande problema, mas garantiu a reprodução de um dispositivo, é o PyTorch.`torch.manual_seed`Em muitas situações de GPU não há garantias.

```figure
batchnorm-effect
```

## 动手实现(Construir)

### 步骤 1: configuração com dados(Pase 1: Configuração e dados)

Usamos JAX e Optax no MNIST para treinar 3 níveis MLP: 784 个输入, duas camadas ocultas separadas têm 256、128 个神经元,10 个输出类别──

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

### 步骤 2: inicialização参数(Passo 2: Iniciar Parâmetros)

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

Manual complet He inició, de uma semente separada de três PRNG 键── cada peso são um número invariável em um bloco de palavras-chave──

### 步骤 3: 前向传播(Passo 3: Passagem para a frente)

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

純函数,传入参数,返回预测──没有 `self`, não está em estado de armazenamento.`loss_fn`Desde o zero cálculo交叉:Softmax、对数、负均值

### 步骤 4: JIT 编译的训练步骤(Passo 4: Passo de treinamento compilado JIT)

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

`jax.value_and_grad`Uma volta de perda de valor e de gradiente.`@jax.jit`O equipamento de decoração irá compor duas funções para XLA. Depois da primeira adoção, cada passo de treinamento é necessário passar pelo Python.

### 步骤 5: training loop (paço 5: ciclo de treinamento)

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

10 rotas, test准确率约97%──第 1 轮因 JIT 编译较慢,第 2-10 轮很快──

Não há nada .`.zero_grad()`- Não.`.backward()`- Não.`.step()`◊ Toda a actualização é uma vez que a função de conjunto é utilizada.`train_step`"Não é nada".

## 实际应用(Use It)

### Flax:Google 的标准选择(Flax: O padrão do Google)

O linho é o mais comum do JAX.`nn.Module`, mas estádio de gestão expressa:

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

结构与 PyTorch 相同, mas `params`Independente do modelo.`model.init()`创建参数,`model.apply(params, x)`运行前向传播, modelo objeto não tem estado em si mesmo.

### Equinox: conforme Python 习惯的替代方案(Equinox: A Alternativa Pythonic)

Equinox (Patrick Kidger 开发) usando Pytree expressar modelo:

```python
import equinox as eqx

model = eqx.nn.MLP(
    in_size=784, out_size=10, width_size=256, depth=2,
    activation=jax.nn.relu, key=jax.random.PRNGKey(0)
)
logits = model(x)
```

O modelo em si é o Pitre, não precisa.`.apply()`◊ O parametro é o ponto de folha do modelo, mais próximo do modo de pensar do JAX.

### Optaxe:可组合优化器(Optax: Optimizadores compostos)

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

梯度剪、学习率预热、权重衰减都组合成变换链──每个变换读取梯度,修改它,再传给下一个变换──没有庞大的单体优化器类──

## 交付成果(Enviá-lo)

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
-  evitando em JIT interna Python  ciclo através JAX 数组, uso `jax.lax.scan`Ou `jax.lax.fori_loop`- Não.
- `jax.debug.print()`可在 JIT 内使用,普通 `print()`Não vai.
- Utilização `jax.profiler`Ou TensorBoard  realizar análise de desempenho, XLA 编译可能掩盖瓶──
- JAX 默认预分配 75% GPU 内存, configuração `XLA_PYTHON_CLIENT_PREALLOCATE=false`- Não.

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

## 练习(Exercícios)

1. Para MLP 添加随机失活──JAX 随机失活需要PRNG 键,将键显然传向前传播,并为每个失活层分拆──相比有无随机失活的测试准确率──

2. - Não .`jax.vmap`Para um lote de 32 张 MNIST 图像计算对样本梯度,再计算每个样本的梯度范数―― quais são as maiores, porquê?

3. Utilizado para uso geral de qualquer nível de números`mlp_forward(params, x)`替代手写前向函数,使用 `jax.tree.leaves`Automaticamente determinar a profundidade.

4. Para o que não`@jax.jit`Como é que o seu hardware é mais rápido?

5. 组合                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))` realçar a redução de gradientes, separadamente realizar um treino sem corte

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- JAX 文档:https://jax.readthedocs.io/, oficial, contém o programa de ensino superior
- JAX:Python+NumPy 程序的可组合变换(JAX: transformações compostas de programas Python+NumPy) (Bradbury 等,2018):解释设计理念的原始论文
- Fino 文档:https://flax.readthedocs.io/,A biblioteca de redes de JAX do Google
- Patrick Kidger,Equinox: através de Pytree com over变换构建 JAX 神经网络(Equinox: redes neurais no JAX através de PyTrees chamáveis e transformações filtradas)(2021): conforme Python 习惯的  替代方案
- DeepMind,Optaks:可组合梯度变换与优化(Optaks: transformação e otimização de gradientes compostos): standar优化器库
- 你不了解 JAX(You Don't Know JAX) (Colin Raffel,2020):T5 Autor é um dos autores de 陷与模式实践指南
