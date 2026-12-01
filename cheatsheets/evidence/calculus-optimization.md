# Evidence: cheatsheets/calculus-optimization.md

缩写: P = phases/01-math-foundations. L04 = P/04-calculus-for-ml, L05 = P/05-chain-rule-and-autodiff, L08 = P/08-optimization, L18 = P/18-convex-optimization. d = docs/en.md. L04/c = code/derivatives.py, L05/c = code/autodiff.py, L08/c = code/optimizers.py, L18/c = code/convex.py.

## 单个神经元的前向与反向传播 (architecture, 8 nodes, 7 edges)
- x 输入节点: L04/d:340
- z1 = w*x 节点与边 *w: L04/d:340-341
- z2 = w*x + b 节点与边 +b: L04/d:341-342
- a = sigmoid(z2) 激活节点: L04/d:342-343
- L 交叉熵损失节点: L04/d:343
- dL/dz2 = dL/da * a(1-a): L04/d:351
- dL/dw = dL/dz2 * x: L04/d:352
- dL/db = dL/dz2 * 1: L04/d:353

## Value.backward 中的反向模式自动微分 (flow, 7 steps)
1. Value 记录子节点与 _backward 闭包: L05/d:178-183, 196-200
2. build_topo 构建拓扑序: L05/d:228-234, 241
3. 种子梯度 self.grad = 1.0: L05/d:236, L05/c:102
4. 按 reversed(topo) 调用 v._backward(): L05/d:237-238, L05/c:103-104
5. 复用节点通过 += 累加梯度: L05/d:220, 523
6. 下次 loss.backward() 前将 p.grad 置为 0.0: L05/d:370-372
7. 按 p.data -= lr * p.grad 更新: L05/d:375-376

## 代码常用操作 (task-table, 8 rows)
- numerical_derivative(f, x, h=1e-7): L04/c:5
- numerical_gradient(f, point, h=1e-7): L04/c:9
- hessian_2d(f, x, y, h=1e-5): L04/c:121
- gradient_check(build_expr, x_val, h=1e-7): L05/c:229
- model = MLP([2, 4, 1]) 含 4 个隐层神经元: L05/d:361
- optimize(optimizer, func, grad_func, start, steps=5000): L08/c:75
- check_convexity(f, dim, ...): L18/c:5
- newtons_method(grad_f, hessian_f, x0, ...): L18/c:87

## 从零实现优化器 (annotated-code, 6 lines)
- GradientDescent(lr=0.001) 与 w = w - lr * gradient: L08/c:16-17, L08/d:42
- SGDMomentum(lr=0.001, momentum=0.9) 与 v = beta * v + gradient: L08/c:24-25, L08/d:99
- Adam(lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8) 双矩估计: L08/c:40-41, L08/d:127-130
- m_hat 偏差修正: L08/c:66
- p - self.lr * mh / (vh ** 0.5 + self.epsilon): L08/c:69-70
- adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start): L08/d:310

## PyTorch 中的自动求导与优化器 (annotated-code, 8 lines)
- torch.tensor(2.0, requires_grad=True)、y = x ** 2 + 3 * x + 1、y.backward()、x.grad 7.0: L05/d:152-155
- backward 沿记录计算图反向求导: L05/d:162
- torch.optim.SGD、torch.optim.Adam、torch.optim.AdamW(weight_decay=0.01): L08/d:329-331
- torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100): L08/d:333

## 核心公式 (concepts, 8 bullets)
- 中心差分: L04/d:123-127
- 链式法则与分支求和: L05/d:34, L04/d:356
- 梯度下降: L08/d:42
- 动量法: L08/d:99-100
- 带偏差修正的 Adam 更新: L08/d:134-138
- 牛顿更新: L18/d:164
- 凸函数不等式: L18/d:52-55
- 拉格朗日函数梯度为零: L18/d:225-233

## 常见求导公式表 (command-table, 8 rows)
- x^2 得 2x（MSE）: L04/d:141
- wx + b: L04/d:142-144
- e^x: L04/d:145
- ln(x) 得 1/x: L04/d:146
- sigmoid f(x)(1-f(x)): L04/d:147
- tanh 1 - tanh^2: L05/d:309
- x^n 得 n x^(n-1)（__pow__）: L05/d:305
- sin(x^2) 得 cos(x^2) * 2x: L05/d:39-45

## 优化方法选型 (command-table, 7 rows)
- 梯度下降 O(n) 基线: L18/d:387
- 动量 SGD 追求最佳最终准确率: L08/d:339
- Adam 对角曲率近似与深度学习默认: L18/d:383, 390
- AdamW 用于 Transformer: L08/d:340
- 牛顿法 O(n^3) 用于小型凸问题: L18/d:388
- L-BFGS 最近 m 次梯度差用于中等凸问题: L18/d:377, 389
- K-FAC 用于大批量训练: L18/d:379, 391

## 数值与默认超参数 (defaults, 8 rows)
- Adam lr 0.001: L08/d:75, 144, 338
- beta2 0.999、beta1 0.9: L08/d:144
- epsilon 1e-8: L08/d:144
- 动量 SGD lr 0.01、momentum 0.9: L08/d:75, 339
- AdamW weight_decay 0.01: L08/d:331
- 小批量大小 32-256: L08/d:89
- numerical_derivative 中 h = 1e-7: L04/c:5
- 梯度检查误差 < 1e-5: L05/d:417

## 故障排查 (troubleshooting, 8 rows)
- 学习率过大导致发散和 nan: L08/d:342, 362
- 训练过慢需增大学习率并使用调度器: L08/d:341-342
- 条件数过大引起狭长山谷震荡: L18/d:488, 560
- 鞍点需动量与随机噪声: L08/d:179
- 梯度累加需重置为 0.0: L05/d:164, 371
- 梯度检查捕获反向规则缺陷: L05/d:420, 427
- 噪声二阶导改用 h=1e-4: L04/d:617
- 牛顿法 O(n^2) 显存与 O(n^3) 求逆开销: L18/d:194-196

## 常见问题 (qa, 5 bullets)
- 多输入单输出适用反向模式: L05/d:113
- 凸性检验 f'' >= 0 与海森矩阵半正定: L18/d:78, 84
- 鞍点占多数，局部极小值接近全局最优: L18/d:356-358
- L1 菱形尖角带来稀疏性: L18/d:317
- 互补松弛条件与支持向量: L18/d:274, 280

## 实用提示 (tips, 6 bullets)
- 较长运行使用学习率调度器: L08/d:341
- 余弦退火适用 Transformer，预热适用大模型: L08/d:156-157
- 牛顿法一步求解二次函数: L18/d:488, 542
- 梯度检查每参数耗时 2 倍前向，生产勿开: L05/d:428
- 特征值正负混杂标记鞍点: L04/d:209, L18/d:153
- 平坦极小值泛化更优: L08/d:198, L18/d:371
