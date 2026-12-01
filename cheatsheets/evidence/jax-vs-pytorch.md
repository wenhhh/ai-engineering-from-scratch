# Evidence: cheatsheets/jax-vs-pytorch.md

缩写: P03 = phases/03-deep-learning-core. L10 = P03/10-mini-framework, L11 = P03/11-intro-to-pytorch, L12 = P03/12-intro-to-jax. d = docs/en.md. C11 = L11/code/pytorch_intro.py. C12 = L12/code/jax_intro.py.

## 核心特性横向对比 (defaults, 8 rows)
- 自动微分：基于磁带的 autograd、函数式变换: L11/d:275
- 执行方式：即时执行（C++ 核）、追踪 + JIT 编译: L11/d:276
- 模型形式：`nn.Module`、纯函数 `f(params, x) -> y`: L12/d:35
- TPU 支持：社区维护 (torch_xla)、一等支持: L12/d:216
- GPU 支持：业界最佳（原生 CUDA）、良好（经 XLA 调 CUDA）: L12/d:217
- 调试体验：容易（即时逐行）、较难（追踪与编译）: L12/d:218
- MNIST MLP 速度：~0.5s/epoch、~0.3s/epoch: L11/d:278
- 多设备：`FSDP`、`jax.pmap(f)`: L12/d:39, 221

## 同一任务的双框架 API 映射 (defaults, 8 rows)
- 计算梯度：`loss.backward()`、`jax.grad(loss_fn)(params, x, y)`: L12/d:36
- 清空梯度：`optimizer.zero_grad()`，JAX 无需清零: L11/d:116, L12/d:372
- 更新参数：`optimizer.step()`、`optax.apply_updates(params, updates)`: L11/d:212, L12/d:321
- Adam：`torch.optim.Adam(model.parameters(), lr=1e-3)`、`optax.adam(learning_rate=1e-3)`: L11/d:427, L12/d:336
- 批处理：`for x in batch:`、`jax.vmap(f)`: L12/d:38
- 参数存放：`model.parameters()`、不可变数组 pytree: L12/d:40
- 随机种子：`torch.manual_seed`、`jax.random.PRNGKey(42)`: L12/d:233, 238
- 保存权重：`torch.save(model.state_dict(), "model.pt")`、`checkpointer.save('/tmp/model', params)`: L11/d:475, L12/d:467

## 两种执行模型对比 (architecture, 8 nodes, 6 edges)
- model(x) 即时立即执行: L11/d:35
- 磁带记录每个算子: L11/d:103
- loss.backward() 反向回放磁带: L11/d:103
- optimizer.step() 更新参数: L11/d:212
- 纯函数 f(params, x) -> y: L12/d:35
- jax.grad 返回求导函数: L12/d:74
- jax.jit 首次调用时追踪: L12/d:98
- XLA 融合机器码: L12/d:98, 491
- 边 .grad 与交给 XLA 追踪: L11/d:110, L12/d:98

## 单次 JAX 训练步流程 (flow, 7 steps)
1. random.split(key, 3) 与 jnp.sqrt(2.0 / 784): C12:18-19, L12/d:272-273, 293
2. opt_state = optimizer.init(params): C12:81, L12/d:344
3. jax.value_and_grad 单遍返回损失与梯度: C12:59, L12/d:331
4. optimizer.update 生成更新量与新 opt_state: C12:60
5. optax.apply_updates 返回新参数: C12:61, L12/d:372
6. 首次调用追踪并编译为 XLA，首轮较慢: L12/d:98, 370
7. 后续调用跳过 Python，2-10 轮极快，测试准确率 ~97%: L12/d:100, 370

## PyTorch：MNIST MLP 训练循环 (annotated-code, 13 lines)
- MNISTModel().to(device) 结构 784 -> 256 -> 128 -> 10: L11/d:425, 337
- nn.CrossEntropyLoss() 接收原始 logits: L11/d:426, 169, 357
- torch.optim.Adam(model.parameters(), lr=1e-3): L11/d:427
- for epoch in range(10): L11/d:436
- model.train() 开启 dropout 层: L11/d:367, 346
- 循环体 images.to(device)、zero_grad、model、criterion、backward、step: L11/d:371-377
- 因梯度累加调用 zero_grad: L11/d:116
- backward 反向回放磁带: L11/d:103
- torch.save(model.state_dict(), "mnist_mlp.pt") 约 ~97.8%: L11/d:449, 454

## JAX：MNIST MLP 训练循环 (annotated-code, 14 lines)
- optax.adam(learning_rate=1e-3): C12:54
- @jax.jit train_step 函数体: C12:57-62
- jit 编译为 XLA: L12/d:331
- random.PRNGKey(0)、init_params(key)、optimizer.init(params): C12:79-81
- params 为嵌套字典 pytree: L12/d:293
- for epoch in range(n_epochs)、random.split、random.permutation: C12:86-88
- 按 batch_size 128 调用 train_step: C12:83, 98

## JAX 核心函数变换 (task-table, 8 rows)
- jax.grad(f): L12/d:70
- jax.grad(jax.grad(f)): L12/d:79
- jax.vmap(predict, in_axes=(None, 0)): L12/d:126
- jax.vmap(jax.grad(loss_fn), in_axes=(None, 0, 0)): L12/d:134
- jax.pmap(train_step, axis_name='devices'): L12/d:142
- jax.tree.map(lambda p, g: p - lr * g, params, grads): L12/d:164
- a = a.at[0].set(5): L12/d:58
- optax.chain(optax.clip_by_global_norm(1.0), optax.adam(1e-3)): L12/d:485

## 安装与运行命令 (command-table, 7 rows)
- pip install jax jaxlib optax flax: L12/d:439
- pip install jax[cuda12] 支持 GPU: L12/d:442-445
- pip install jax[tpu] -f <url> 支持 Google Cloud TPU: L12/d:448-451
- XLA_PYTHON_CLIENT_PREALLOCATE=false 关闭 75% 预分配: L12/d:460
- JIT 内使用 jax.debug.print(): L12/d:458
- 计时结束前调用 fast_fn(x).block_until_ready(): C12:163-166
- torch.load("model.pt", weights_only=True): L11/d:478

## 常见踩坑 (troubleshooting, 6 rows)
- Expected all tensors to be on the same device 移至同设备: L11/d:73
- softmax 喂给 CrossEntropyLoss 静默算错梯度，传原始 logits: L11/d:169
- 首次 JIT 调用慢，基准测试前预热: L12/d:456
- 追踪数组上写 if x > 0 改用 jax.lax.cond: L12/d:108, 112
- JIT 内 Python 循环改用 jax.lax.scan 或 jax.lax.fori_loop: L12/d:457
- 不允许 a[0] = 5，改用 a = a.at[0].set(5): L12/d:58

## 框架选型指南 (tips, 6 bullets)
- 无特殊理由默认用 PyTorch: L12/d:226
- PyTorch 支持 print()、pdb、breakpoint(): L11/d:280, 35
- 原型开发更快且拥抱 HuggingFace 生态: L12/d:222, 219
- 有 TPU 资源用 JAX: L12/d:226
- 逐样本梯度用 JAX: L12/d:226
- 大规模多设备训练用 JAX: L12/d:226

## 常见问题 (qa, 5 bullets)
- JIT 编译要求纯函数，同输入必得同输出: L12/d:42
- jax.grad 直接返回梯度，张量不存图且无 zero_grad: L12/d:74, 372
- 保存 state_dict()，模型对象用 pickle 会在重构后失效: L11/d:482
- torch.no_grad() 关闭自动求导并降低显存: L11/d:402
- Sequential、Adam、zero_grad、backward、step、train、eval 一一对应: L10/d:671
