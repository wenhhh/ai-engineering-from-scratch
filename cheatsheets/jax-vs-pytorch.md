---
id: jax-vs-pytorch
title: JAX 对比 PyTorch
code: JP
subtitle: 动态磁带自动微分对比追踪编译纯函数。同一 MNIST MLP 的双框架实现、API 映射与常见陷阱。
hue: 280
sources: phases/03-deep-learning-core/10-mini-framework, phases/03-deep-learning-core/11-intro-to-pytorch, phases/03-deep-learning-core/12-intro-to-jax
source_hash: 070e4f15cf334c17
---

## 核心特性横向对比
type: comparison
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

| 维度 | PyTorch | JAX |
|---|---|---|
| 自动微分 | 基于磁带（tape）的动态图求导 | 纯函数式高阶变换 |
| 执行方式 | 即时执行（C++ 算子核） | 追踪后 JIT 编译执行 |
| 模型形式 | `nn.Module` 类实例 | 纯函数：`f(params, x) -> y` |
| TPU 支持 | 社区维护（torch_xla） | 一等公民原生支持 |
| GPU 支持 | 业界最佳（原生 CUDA） | 良好（通过 XLA 调 CUDA） |
| 调试体验 | 容易（即时逐行断点） | 较难（涉及追踪与编译） |
| 速度（MNIST MLP） | 约 0.5 秒/epoch | 约 0.3 秒/epoch |
| 多卡扩展 | `FSDP` | `jax.pmap(f)` |

## 同一任务的双框架 API 映射
type: comparison
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

| 任务 | PyTorch | JAX |
|---|---|---|
| 计算梯度 | `loss.backward()` | `jax.grad(loss_fn)(params, x, y)` |
| 清空梯度 | `optimizer.zero_grad()` | 无需清零，梯度作为返回值输出 |
| 更新参数 | `optimizer.step()` | `optax.apply_updates(params, updates)` |
| Adam 优化器 | `torch.optim.Adam(model.parameters(), lr=1e-3)` | `optax.adam(learning_rate=1e-3)` |
| 样本批处理 | `for x in batch:` | `jax.vmap(f)` |
| 存放参数 | `model.parameters()` | 不可变数组构成的 pytree |
| 固定随机种子 | `torch.manual_seed` | `jax.random.PRNGKey(42)` |
| 保存权重 | `torch.save(model.state_dict(), "model.pt")` | `checkpointer.save('/tmp/model', params)` |

## 两种执行模型对比
type: architecture
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

```arch
node | call | 1,1 | model(x) | 即时立即执行 | process
node | tape | 2,1 | 计算磁带 | 记录每步算子 | store
node | bwd | 3,1 | loss.backward() | 反向回放磁带 | process
node | step | 4,1 | optimizer.step() | 原地修改参数 | process
node | fn | 1,2 | 纯函数 | f(params, x) -> y | process
node | grad | 2,2 | jax.grad | 返回求导函数 | process
node | jit | 3,2 | jax.jit | 首次调用时追踪 | process
node | xla | 4,2 | XLA | 融合后的机器码 | gpu
edge | call | tape | 算子
edge | tape | bwd |
edge | bwd | step | .grad
edge | fn | grad |
edge | grad | jit |
edge | jit | xla | 追踪
```

## 单次 JAX 训练步流程
type: flow
from: phases/03-deep-learning-core/12-intro-to-jax/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/code/jax_intro.py

1. **init_params**: `random.split(key, 3)` 切分出三个新密钥；He 初始化缩放为 `jnp.sqrt(2.0 / 784)`。
2. **optimizer.init**: `opt_state = optimizer.init(params)` 创建独立的 Adam 优化器状态。
3. **jax.value_and_grad**: 单次前向加反向同时返回损失值与梯度。
4. **optimizer.update**: 将梯度转换为参数更新量以及新的 `opt_state`。
5. **optax.apply_updates**: 返回全新的参数树，原对象不做任何原地修改。
6. **首次调用**: JAX 追踪 `train_step` 并编译为 XLA，因此第 1 个 epoch 较慢。
7. **后续调用**: 彻底跳过 Python 开销，第 2-10 轮极快，10 轮测试准确率约 97%。

## PyTorch：MNIST MLP 训练循环
type: annotated-code
lang: python
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/11-intro-to-pytorch/code/pytorch_intro.py

```python
model = MNISTModel().to(device)                  # 结构 784, 256, 128, 10
criterion = nn.CrossEntropyLoss()                # 直接接收原始 logits
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
for epoch in range(10):
    model.train()                                # 开启 dropout 等训练态
    for images, labels in train_loader:
        images, labels = images.to(device), labels.to(device)
        optimizer.zero_grad()                    # 防止梯度累加
        outputs = model(images)
        loss = criterion(outputs, labels)
        loss.backward()                          # 反向回放计算磁带
        optimizer.step()
torch.save(model.state_dict(), "mnist_mlp.pt")   # 测试准确率约 97.8%
```

## JAX：MNIST MLP 训练循环
type: annotated-code
lang: python
from: phases/03-deep-learning-core/12-intro-to-jax/code/jax_intro.py, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

```python
optimizer = optax.adam(learning_rate=1e-3)
@jax.jit                                           # 编译为 XLA 计算图
def train_step(params, opt_state, x, y):
    loss, grads = jax.value_and_grad(loss_fn)(params, x, y)
    updates, opt_state = optimizer.update(grads, opt_state, params)
    params = optax.apply_updates(params, updates)
    return params, opt_state, loss                 # 返回更新后的新状态
key = random.PRNGKey(0)
params = init_params(key)                          # 嵌套字典形式的 pytree
opt_state = optimizer.init(params)
for epoch in range(n_epochs):
    key, subkey = random.split(key)                # 每轮显式派生新随机密钥
    perm = random.permutation(subkey, len(X_train))
    params, opt_state, loss = train_step(params, opt_state, xb, yb)  # batch_size 128
```

## JAX 核心函数变换
type: task-table
span: 2
from: phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

| 任务 | 代码 |
|---|---|
| 对函数求一阶导数 | `jax.grad(f)` |
| 求二阶导数 | `jax.grad(jax.grad(f))` |
| 自动向量化单样本函数 | `jax.vmap(predict, in_axes=(None, 0))` |
| 计算逐样本独立梯度 | `jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0))` |
| 多设备并行切分批次 | `jax.pmap(train_step, axis_name='devices')` |
| 更新 pytree 所有叶子节点 | `jax.tree.map(lambda p, g: p - lr * g, params, grads)` |
| 不可变数组修改单个元素 | `a = a.at[0].set(5)` |
| 先裁剪梯度再接 Adam | `optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3))` |

## 安装与运行命令
type: command-table
from: phases/03-deep-learning-core/12-intro-to-jax/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/code/jax_intro.py, phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

| 命令或调用 | 作用 |
|---|---|
| `pip install jax jaxlib optax flax` | 安装 JAX、Optax 与 Flax 生态 |
| `pip install jax[cuda12]` | 安装带 GPU 支持的 JAX |
| `pip install jax[tpu] -f <url>` | 在 Google Cloud 安装 TPU 版 JAX |
| `XLA_PYTHON_CLIENT_PREALLOCATE=false` | 关闭默认的 75% GPU 显存预分配 |
| `jax.debug.print()` | 在 JIT 编译函数内部安全打印日志 |
| `fast_fn(x).block_until_ready()` | 计时结束前等待异步计算完成 |
| `torch.load("model.pt", weights_only=True)` | 安全加载已保存的权重字典 |

## 常见踩坑
type: troubleshooting
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 报错 `Expected all tensors to be on the same device` | 模型与批次张量不在同一设备 | 两者统一调用 `.to(device)` |
| 梯度算错且无任何报错 | 将 Softmax 输出喂给了 `CrossEntropyLoss` | 直接传入未归一化的原始 Logits |
| 首次执行一步异常缓慢 | 首次调用触发 JIT 追踪编译 | 正式计时前先预热一次调用 |
| JIT 内写 `if x > 0` 直接报错 | 控制流分支依赖被追踪的动态值 | 改用 `jax.lax.cond` |
| JIT 内写 Python 循环极慢 | 每次迭代都被静态展开到图中 | 改用 `jax.lax.scan` 或 `jax.lax.fori_loop` |
| 执行 `a[0] = 5` 报错 | JAX 数组为不可变对象 | 改写为 `a = a.at[0].set(5)` |

## 框架选型指南
type: tips
from: phases/03-deep-learning-core/12-intro-to-jax/docs/en.md, phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

- 没有明确用 JAX 的理由时，默认首选 PyTorch。
- 需要逐行调试时选 PyTorch，`print()`、`pdb` 和 `breakpoint()` 均可直接使用。
- 快速原型开发以及对接 HuggingFace 生态时首选 PyTorch。
- 有 TPU 算力资源时选用 JAX。
- 需要高效计算逐样本独立梯度（如 DP-SGD）时选用 JAX。
- 进行超大规模多设备并行训练时选用 JAX。

## 常见问题
type: qa
from: phases/03-deep-learning-core/10-mini-framework/docs/en.md, phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/12-intro-to-jax/docs/en.md

- **为什么 JAX 要求必须是纯函数？** JIT 编译依赖纯函数性质，保证相同输入永远产生相同输出。
- **为什么 JAX 里没有 `zero_grad`？** `jax.grad` 直接把梯度作为返回值输出，张量本身不保存计算图。
- **为什么保存 `state_dict()` 而不是整个模型对象？** 直接保存对象依赖 pickle，代码一经重构就会反序列化失败。
- **为什么评估时要加 `torch.no_grad()`？** 关闭自动求导跟踪，大幅降低前向推理的显存占用。
- **迷你教学框架对应哪些标准 API？** `Sequential`、`Adam`、`zero_grad`、`backward`、`step`、`train`、`eval`。
