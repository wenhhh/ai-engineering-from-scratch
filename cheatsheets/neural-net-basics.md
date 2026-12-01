---
id: neural-net-basics
title: 神经网络基础
code: NN
subtitle: 感知机、前向传播、反向传播、损失函数选型与迷你训练框架，涵盖公式、张量形状、默认值与排错。
hue: 265
sources: phases/03-deep-learning-core/01-the-perceptron, phases/03-deep-learning-core/02-multi-layer-networks, phases/03-deep-learning-core/03-backpropagation, phases/03-deep-learning-core/05-loss-functions, phases/03-deep-learning-core/10-mini-framework
source_hash: ab844e2f6b4f31f4
---

## 两层网络的前向与反向传播
type: architecture
from: phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md

```arch
node | x | 1,1 | 输入 x | 无计算 | client
node | l1 | 2,1 | 隐藏层 | a1 = sigmoid(W1 x + b1) | process
node | l2 | 3,1 | 输出层 | a2 = sigmoid(W2 a1 + b2) | process
node | loss | 4,1 | 损失 | L = (a2 - y)^2 | store
node | g2 | 4,2 | dL/dz2 | 2(a2 - y) a2 (1 - a2) |
node | w2 | 3,2 | dL/dW2 = dL/dz2 a1 | dL/da1 = dL/dz2 W2 |
node | g1 | 2,2 | dL/dz1 | dL/da1 a1 (1 - a1) |
node | w1 | 1,2 | dL/dW1 = dL/dz1 x | dL/db1 = dL/dz1 |
edge | x | l1 | 前向
edge | l1 | l2 | a1
edge | l2 | loss | a2
edge | loss | g2 | 反向
edge | g2 | w2 |
edge | w2 | g1 |
edge | g1 | w1 |
```

## 单步训练循环
type: flow
from: phases/03-deep-learning-core/10-mini-framework/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md

1. **DataLoader**: 每次产出一批输入与目标值，每轮 epoch 重新洗牌。
2. **模型**: 逐层执行前向传播，每层缓存各自的输入与输出。
3. **损失函数**: 对比预测值与目标值，输出单个标量损失。
4. **优化器**: 调用 `optimizer.zero_grad()` 将所有梯度清零。
5. **反向传播**: `loss.backward()` 沿计算图从右向左回传梯度。
6. **参数更新**: `optimizer.step()` 更新参数，SGD 为 `param -= lr * grad`。
7. **评估模式**: 测试前切换 `model.eval()`，推理阶段仅执行前向传播。

## 核心公式
type: concepts
from: phases/03-deep-learning-core/01-the-perceptron/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md

- **阶跃函数**: $\text{step}(z) = 1$（若 $z \ge 0$），否则为 0。
- **感知机更新律**: `w_i = w_i + learning_rate * error * x_i`，其中误差为 y_true 减去 y_pred。
- **Sigmoid**: $\sigma(z) = \frac{1}{1 + e^{-z}}$，值域为 (0, 1)，导数为 $a(1 - a)$。
- **全连接层**: $z = W x + b$，随后 $a = \text{sigmoid}(z)$。
- **MSE**: $\frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2$，梯度为 $\frac{2}{n}(y_{\text{pred}} - y_{\text{true}})$。
- **BCE**: $-\left(y \log(p) + (1 - y) \log(1 - p)\right)$
- **CCE**: $-\sum_i y_i \log(p_i)$，仅有真实类别项参与贡献。
- **Softmax 加 CE 梯度**: 真实类别处为概率减 1，其余类别处等于其预测概率。

## 代码中的常见任务
type: task-table
from: phases/03-deep-learning-core/01-the-perceptron/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md, phases/03-deep-learning-core/10-mini-framework/docs/en.md

| 任务 | 代码 |
|---|---|
| 在 AND 数据上训练感知机 | `p_and = Perceptron(2)` 然后 `p_and.train(and_data)` |
| 串联多个网络层 | `Network([hidden, output])` |
| 构建 2-4-1 自动求导网络 | `net = Network([2, 4, 1])` |
| 从损失出发反向传播 | `total_loss.backward()` |
| 数值稳定的多分类损失 | `F.cross_entropy(logits, labels)` |
| 平滑标签目标 | `label_smoothing=0.1` |
| 选择优化器 | `Adam(model.parameters(), lr=0.01)` |
| 按批加载数据 | `DataLoader(train_data, batch_size=16, shuffle=True)` |

## 带反向传播的 Value 节点
type: annotated-code
lang: python
from: phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/03-backpropagation/code/main.py

```python
out = Value(self.data + other.data, (self, other), '+')
self.grad += out.grad                 # 加法原样透传梯度
other.grad += out.grad
out = Value(self.data * other.data, (self, other), '*')
self.grad += other.data * out.grad    # 乘法交换输入作为乘数
other.grad += self.data * out.grad
self.grad += (s * (1 - s)) * out.grad # sigmoid 复用前向缓存 s
build_topo(self)                      # 对计算图做拓扑排序
self.grad = 1.0                       # dL/dL = 1
for v in reversed(topo):
    v._backward()                     # 按逆序将梯度推给子节点
```

## 迷你框架训练循环
type: annotated-code
lang: python
from: phases/03-deep-learning-core/10-mini-framework/docs/en.md, phases/03-deep-learning-core/10-mini-framework/code/main.py

```python
model = Sequential(Linear(2, 16), ReLU(), Linear(16, 16), ReLU(),
                   Linear(16, 8), ReLU(), Linear(8, 1), Sigmoid())
criterion = BCELoss()
optimizer = Adam(model.parameters(), lr=0.01)
model.train()                          # 开启 dropout 与批统计更新
for batch_inputs, batch_targets in loader:
    for x, t in zip(batch_inputs, batch_targets):
        pred = model.forward(x)
        loss = criterion(pred, t)
        optimizer.zero_grad()
        grad = criterion.backward()    # 计算 dL/dpred
        model.backward(grad)           # 按逆序反向穿过各模块
        optimizer.step()
model.eval()                           # 使用滑动统计量，关闭 dropout
```

## 损失函数选型表
type: command-table
from: phases/03-deep-learning-core/05-loss-functions/docs/en.md

| 损失函数 | 适用场景 |
|---|---|
| `F.mse_loss` | 回归任务，对离群点施加平方级惩罚 |
| MAE / Huber | 对离群点更稳健的回归损失 |
| `F.binary_cross_entropy` | 基于概率输入的二分类 |
| `F.cross_entropy` | 多分类，一步融合 log-softmax 与 NLL |
| 标签平滑（Label smoothing） | 多分类交叉熵预测过度自信时使用 |
| Focal Loss | 类别不平衡时压低易分样本权重 |
| Triplet Loss | 带间隔约束的锚点、正样本与负样本三元组 |
| InfoNCE | 大批次自监督表征学习对比损失 |

## 课程代码默认值
type: defaults
from: phases/03-deep-learning-core/01-the-perceptron/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md, phases/03-deep-learning-core/10-mini-framework/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 感知机 `learning_rate` | 0.1 | `epochs=100` |
| Adam `lr` | 0.001 | `beta1=0.9`, `beta2=0.999`, `eps=1e-8` |
| SGD `lr` | 0.01 | `param -= lr * grad` |
| Dropout `p` | 0.5 | 保留神经元按 1/(1-p) 缩放 |
| BatchNorm | `momentum=0.1` | `eps=1e-5`，评估时用滑动统计量 |
| BCE 裁剪 `eps` | 1e-15 | 迷你框架中 `BCELoss` 用 1e-7 |
| `alpha` | 0.1 | 标签平滑，10 分类正类目标为 0.91 |
| `temperature` | 0.07 | 对比损失 SimCLR 默认温度系数 |

## 必知数量级经验
type: tips
from: phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md

- Sigmoid 导数在 $a = 0.5$ 处达到峰值 0.25。
- 连续十层 Sigmoid 会将梯度至少衰减 $0.25^{10} = 0.000001$ 倍。
- 50/50 二分类任务中若用 MSE 预测 0.5，损失为 0.25 且学不到梯度。
- 交叉熵在 $p=0.5$ 时为 $-\log(0.5) = 0.693$，在 $p=0.99$ 时为 $-\log(0.99) = 0.01$。
- 置信度错误（$p = 0.01$）的交叉熵代价高达 $-\log(0.01) = 4.6$。
- 10 分类随机猜测的交叉熵基准为 $-\log(0.1) = 2.3$。
- $\gamma = 2$ 的 Focal loss 将简单样本权重压至 0.01，难样本保留 0.81。
- 一次反向传播即可算出全部梯度；而微扰数值法每个权重都需要一次前向传播。

## 故障排查
type: troubleshooting
from: phases/03-deep-learning-core/01-the-perceptron/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md, phases/03-deep-learning-core/10-mini-framework/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 感知机在 XOR 上永不收敛 | 异或问题非线性可分 | 增加隐藏层 |
| 分类器对所有样本输出 0.5 | 分类任务误用 MSE 损失 | 改用交叉熵损失 |
| 浅层权重几乎不学习 | Sigmoid 逐层压缩梯度 | 改用 ReLU（第 04 课）与缩放初始化 |
| 损失变成 inf 或 NaN | 出现 $\log(0) = -\infty$ | 将 p 裁剪至 [eps, 1 - eps] |
| `math.exp(1000)` 溢出 | Sigmoid 输入过大 | 将输入截断到 [-500, 500] |
| 复用节点的梯度出错 | 使用 `=` 覆盖了其他分支梯度 | 必须使用 `+=` 累加梯度 |
| 梯度随步数不断变大 | 旧梯度未清零 | 每次反向传播前调用 `zero_grad()` |
| 每次测试结果都在变化 | 测试时仍开启 Dropout | 调用 `model.eval()` |

## 常见问题
type: qa
from: phases/03-deep-learning-core/01-the-perceptron/docs/en.md, phases/03-deep-learning-core/02-multi-layer-networks/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/05-loss-functions/docs/en.md, phases/03-deep-learning-core/10-mini-framework/docs/en.md

- **权重矩阵 W 的形状是什么？** 行数等于当前层神经元数，列数等于上一层神经元数。
- **为什么训练用 Sigmoid 而不用阶跃函数？** Sigmoid 光滑可导，梯度才能传递。
- **为什么要缓存前向激活值？** 反向传播需要用到它们，用内存换取单次遍历速度。
- **为什么要做拓扑排序？** 确保每个节点汇总完所有下游梯度后再向上游回传。
- **为什么直接用 `F.cross_entropy` 而不是先 softmax 再取对数？** 融合算子在数值上更稳定。
- **为什么需要区分 `train()` 与 `eval()`？** Dropout 和 BatchNorm 在训练与评估模式下行为不同。
- **为什么 `zero_grad` 要单独调用？** 梯度默认通过 `+=` 累加，直到显式重置才清零。
