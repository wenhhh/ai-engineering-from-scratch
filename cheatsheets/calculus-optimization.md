---
id: calculus-optimization
title: 微积分、梯度与凸优化
code: CG
subtitle: 导数、自动微分、梯度下降、动量法、Adam、牛顿法与凸性检验；附从零实现 Python 与 PyTorch 代码。
hue: 30
sources: phases/01-math-foundations/04-calculus-for-ml, phases/01-math-foundations/05-chain-rule-and-autodiff, phases/01-math-foundations/08-optimization, phases/01-math-foundations/18-convex-optimization
source_hash: e8999348285411d1
---

## 单个神经元的前向与反向传播
type: architecture
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md

```arch
node | x | 1,1 | x | 输入
node | z1 | 2,1 | z1 = w*x | 乘法
node | z2 | 3,1 | z2 = w*x + b | 加偏置
node | a | 4,1 | a = sigmoid(z2) | 激活
node | dw | 1,2 | dL/dw | dL/dz2 * x
node | db | 2,2 | dL/db | dL/dz2 * 1
node | dz2 | 3,2 | dL/dz2 | dL/da * a(1-a)
node | loss | 4,2 | L | 交叉熵损失
edge | x | z1 | *w
edge | z1 | z2 | +b
edge | z2 | a |
edge | a | loss |
edge | loss | dz2 | 反向传播
edge | dz2 | dw | x
edge | dz2 | db | 1
```

## Value.backward 中的反向模式自动微分
type: flow
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/05-chain-rule-and-autodiff/code/autodiff.py

1. **记录计算图**: 每次运算创建新的 `Value` 节点，保存其子节点与 `_backward` 闭包。
2. **拓扑排序**: `build_topo` 确保每个节点都排在它所依赖的节点之后。
3. **初始化种子**: 将输出节点的 `self.grad = 1.0`，即 dy/dy = 1。
4. **反向遍历**: 按拓扑序的逆序依次调用每个节点的 `v._backward()`。
5. **累加梯度**: 每个闭包使用 `+=` 累加到 `.grad`，被复用多次的节点会获得各支路梯度之和。
6. **梯度清零**: 下一次 `loss.backward()` 前将所有参数置为 `p.grad = 0.0`。
7. **参数更新**: 对每个参数执行 `p.data -= lr * p.grad`。

## 代码常用操作
type: task-table
from: phases/01-math-foundations/04-calculus-for-ml/code/derivatives.py, phases/01-math-foundations/05-chain-rule-and-autodiff/code/autodiff.py, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/code/optimizers.py, phases/01-math-foundations/18-convex-optimization/code/convex.py

| 任务 | 代码 |
|---|---|
| 中心差分数值求导 | `numerical_derivative(f, x, h=1e-7)` |
| 多输入函数数值梯度 | `numerical_gradient(f, point, h=1e-7)` |
| 计算 f(x, y) 的海森矩阵 | `hessian_2d(f, x, y, h=1e-5)` |
| 校验自动微分梯度 | `gradient_check(build_expr, x_val, h=1e-7)` |
| 4 隐层神经元 XOR 网络 | `model = MLP([2, 4, 1])` |
| 运行优化器迭代 | `optimize(optimizer, func, grad_func, start)` |
| 采样检验函数凸性 | `check_convexity(f, dim)` |
| 二维牛顿法迭代 | `newtons_method(grad_f, hessian_f, x0)` |

## 从零实现优化器
type: annotated-code
lang: python
from: phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/08-optimization/code/optimizers.py

```python
GradientDescent(lr=0.001)  # w = w - lr * gradient
SGDMomentum(lr=0.001, momentum=0.9)  # v = beta * v + gradient
Adam(lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8)  # 为每个权重维护一二阶矩
m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]  # 偏差修正
p - self.lr * mh / (vh ** 0.5 + self.epsilon)  # 按权重自适应步长
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)
```

## PyTorch 中的自动求导与优化器
type: annotated-code
lang: python
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()  # 沿已记录的计算图反向求导
print(x.grad)  # 7.0 = 2*x + 3
sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)
scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

## 核心公式
type: concepts
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/18-convex-optimization/docs/en.md

- **中心差分**: $f'(x) \approx \frac{f(x + h) - f(x - h)}{2h}$。
- **链式法则**: $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$；计算图分叉时将各路径导数相加。
- **梯度下降**: $w = w - \text{lr} \cdot \text{gradient}$。
- **动量法**: $v = \beta \cdot v + \text{gradient}$，随后更新 $w = w - \text{lr} \cdot v$。
- **Adam**: $w = w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$，采用偏差修正后的一二阶矩。
- **牛顿法**: $x_{\text{new}} = x - H^{-1} \cdot \text{gradient}$。
- **凸函数定义**: 对任意 $t \in [0, 1]$，满足 $f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$。
- **拉格朗日函数**: $L(x, \lambda) = f(x) + \lambda g(x)$，令其梯度为零求解极值。

## 常见求导公式表
type: command-table
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md

| 函数 | 导数与典型场景 |
|---|---|
| x^2 | 导数 2x，均方误差（MSE）损失 |
| wx + b | 对 w 为 x、对 b 为 1、对 x 为 w，线性层 |
| e^x | 导数 e^x，Softmax 与注意力机制 |
| ln(x) | 导数 1/x，交叉熵损失 |
| sigmoid | 导数 f(x)(1-f(x))，Sigmoid 激活函数 |
| tanh | 导数 1 - tanh^2，经典激活函数 |
| x^n | 导数 n x^(n-1)，由 `__pow__` 实现 |
| sin(x^2) | 导数 cos(x^2) * 2x，链式法则示例 |

## 优化方法选型
type: command-table
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/18-convex-optimization/docs/en.md

| 方法 | 特点与适用场景 |
|---|---|
| 梯度下降 | 一阶导数，O(n) 内存开销，基础基线 |
| 动量 SGD | 精细调参后往往能取得最佳最终测试准确率 |
| Adam | 利用梯度矩估计对角曲率，深度学习默认首选 |
| AdamW | 解耦权重衰减的 Adam，Transformer 训练标配 |
| 牛顿法 | 完整海森矩阵，每步 O(n^3)，适合小型凸优化问题 |
| L-BFGS | 保留最近 m 次梯度差近似曲率，适合中等规模凸问题 |
| K-FAC | 克罗内克分解 Fisher 矩阵，适合超大批量训练 |

## 数值与默认超参数
type: defaults
from: phases/01-math-foundations/04-calculus-for-ml/code/derivatives.py, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/08-optimization/code/optimizers.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| Adam `lr` | 0.001 | 大多数深度学习任务的稳妥起点 |
| Adam `beta2` | 0.999 | `beta1` 为 0.9，二阶与一阶矩衰减率 |
| Adam `epsilon` | 1e-8 | 防止分母除以零的数值稳定项 |
| 动量 SGD `lr` | 0.01 | 常搭配 momentum = 0.9 |
| AdamW `weight_decay` | 0.01 | 与梯度更新步完全解耦的权重衰减 |
| 小批量大小 | 32-256 | 兼顾梯度估计质量与适度随机噪声 |
| 有限差分步长 `h` | 1e-7 | `numerical_derivative` 中的默认步长 |
| 梯度检查误差容限 | < 1e-5 | 自动微分与数值微分的允许偏差上限 |

## 故障排查
type: troubleshooting
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/18-convex-optimization/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 损失发散飙升或变成 nan | 学习率过大 | 调小学习率并检查梯度裁剪 |
| 训练收敛过于缓慢 | 学习率过小 | 适当提高学习率并添加学习率调度器 |
| 在狭长山谷地形中剧烈震荡 | 海森矩阵条件数过大 | 加入动量项，或改用牛顿法/预处理 |
| 梯度接近 0 却停滞不前 | 陷入了鞍点 | 利用动量与小批量噪声逃离鞍点 |
| 梯度值每步不断膨胀 | `.grad` 使用 `+=` 持续累加 | 每次 `backward` 前显式置 `p.grad = 0.0` |
| 自动微分与数值求导结果不符 | 某个 `_backward` 规则写错了 | 运行 `gradient_check` 逐算子定位 |
| 二阶导数数值计算充满噪声 | 有限差分步长 h 过小导致舍入误差 | 二阶导数两次调用均改用 `h=1e-4` |
| 大模型上牛顿法开销无法承受 | O(n^2) 显存与 O(n^3) 矩阵求逆 | 改用 L-BFGS 或 Adam 优化器 |

## 常见问题
type: qa
from: phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/18-convex-optimization/docs/en.md

- **为什么神经网络采用反向模式自动微分？** 因为网络通常有海量输入参数但只有单个标量损失，一次反向传播即可算出所有参数的梯度。
- **如何检验一个函数是否具备凸性？** 一维函数检验二阶导 f'' >= 0；多维函数检验海森矩阵是否半正定。
- **为什么 SGD 在非凸损失面上依然表现很好？** 高维空间中绝大多数临界点是鞍点而非局部极小值，且大多数局部极小值质量都足够好。
- **为什么 L1 正则化会产生稀疏权重？** L1 范数约束域呈菱形，其尖角正好落在坐标轴上。
- **什么是互补松弛条件？** 即 $\lambda_i \, g_i(x) = 0$；只有处于边界上的支持向量才具有 $\lambda > 0$。

## 实用提示
type: tips
from: phases/01-math-foundations/04-calculus-for-ml/docs/en.md, phases/01-math-foundations/05-chain-rule-and-autodiff/docs/en.md, phases/01-math-foundations/08-optimization/docs/en.md, phases/01-math-foundations/18-convex-optimization/docs/en.md

- 只要训练超过几个轮次（epoch），就应当配备学习率调度器。
- 余弦退火配合线性预热非常适合 Transformer 与大语言模型训练。
- 牛顿法对标准二次函数只需一步即可精确求解。
- 梯度检查每个参数都要额外跑 2 次前向传播，切勿在生产训练中开启。
- 若临界点处海森矩阵特征值正负混杂，则该点必为鞍点。
- 平坦极小值往往比尖锐极小值具有更好的泛化能力。
