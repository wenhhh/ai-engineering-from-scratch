# Evidence: cheatsheets/neural-net-basics.md

缩写: P = phases/03-deep-learning-core. L01 = P/01-the-perceptron, L02 = P/02-multi-layer-networks, L03 = P/03-backpropagation, L05 = P/05-loss-functions, L10 = P/10-mini-framework. d = docs/en.md, c = code/main.py.

## 两层网络的前向与反向传播 (architecture, 8 nodes, 7 edges)
- 输入 x 无计算: L02/d:33
- 隐藏层 a1 = sigmoid(W1 x + b1): L03/d:111-112
- 输出层 a2 = sigmoid(W2 a1 + b2): L03/d:113-114
- 损失 L = (a2 - y)^2: L03/d:115
- dL/dz2 = 2(a2 - y) a2 (1 - a2): L03/d:125
- dL/dW2 = dL/dz2 a1 与 dL/da1 = dL/dz2 W2: L03/d:126, 128
- dL/dz1 = dL/da1 a1 (1 - a1): L03/d:129-130
- dL/dW1 = dL/dz1 x 与 dL/db1 = dL/dz1: L03/d:131-132
- 前向从左到右、反向从右到左: L03/d:48, 50

## 单步训练循环 (flow, 7 steps)
1. DataLoader 产出批次并每轮洗牌: L10/d:53, 102
2. 逐层前向传播并缓存中间值: L10/d:103, L03/d:73
3. 损失计算单个标量: L10/d:104-105
4. optimizer.zero_grad() 清零梯度: L10/d:660, 705
5. loss.backward() 从右向左回传梯度: L10/d:663, L03/d:50
6. optimizer.step() 与 SGD 更新公式 param -= lr * grad: L10/d:49, 664
7. 测试前调用 model.eval()，推理只走前向: L10/d:666, L03/d:436

## 核心公式 (concepts, 8)
- 阶跃函数定义: L01/d:41-45
- 感知机更新律 w_i = w_i + learning_rate * error * x_i: L01/d:75, 78
- Sigmoid 值域 (0, 1) 与导数 a(1 - a): L02/d:79, 82, L03/d:87
- 全连接层 z = W x + b 与 a = sigmoid(z): L02/d:102-107
- MSE 与梯度公式: L05/d:33-35, 43-45
- 二元交叉熵 BCE: L05/d:55-57
- 分类交叉熵 CCE 仅真实类贡献: L05/d:75-79
- Softmax 加 CE 梯度: L05/d:260

## 代码中的常见任务 (task-table, 8)
- p_and = Perceptron(2) 与 p_and.train(and_data): L01/d:174-175
- Network([hidden, output]): L02/d:244
- net = Network([2, 4, 1]): L03/d:313
- total_loss.backward(): L03/d:333
- F.cross_entropy(logits, labels): L05/d:412
- label_smoothing=0.1: L05/d:413
- Adam(model.parameters(), lr=0.01): L10/d:580
- DataLoader(train_data, batch_size=16, shuffle=True): L10/d:587

## 带反向传播的 Value 节点 (annotated-code, 11 lines)
- 加法节点及双向梯度累加 += out.grad: L03/c:18, 21-22
- 乘法节点及交叉乘数梯度: L03/c:32, 35-36
- sigmoid 反向传播复用 s: L03/c:56, L03/d:215
- build_topo(self)、self.grad = 1.0 与逆序调用 v._backward(): L03/c:72-75, L03/d:247

## 迷你框架训练循环 (annotated-code, 14 lines)
- Sequential 串联 Linear(2, 16) 至 Sigmoid(): L10/d:568-577
- criterion = BCELoss() 与 Adam(model.parameters(), lr=0.01): L10/c:394-395
- model.train() 开启 dropout 与批统计: L10/c:404, L10/d:703
- 遍历批次与样本计算前向与损失: L10/c:411-414
- zero_grad、criterion.backward()、model.backward(grad)、step: L10/c:417-420
- model.eval() 使用滑动统计并关闭 dropout: L10/c:433, L10/d:704
- 反向传播从右到左顺序: L10/d:382

## 损失函数选型表 (command-table, 8)
- F.mse_loss 回归及离群点平方惩罚: L05/d:407, 37, 163
- MAE / Huber 对离群点稳健: L05/d:164
- F.binary_cross_entropy: L05/d:166, 408
- F.cross_entropy 融合 log-softmax 与 NLL: L05/d:416
- 过度自信时使用标签平滑: L05/d:169
- Focal Loss 处理不平衡并压低易分样本: L05/d:141, 168
- Triplet Loss 三元组与间隔: L05/d:131-137, 172
- InfoNCE 大批次自监督嵌入: L05/d:173

## 课程代码默认值 (defaults, 8)
- 感知机 learning_rate=0.1, epochs=100: L01/d:124, 134
- Adam lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8: L10/d:484
- SGD lr=0.01, param -= lr * grad: L10/d:49, 464
- Dropout p=0.5 与 1/(1-p) 缩放: L10/d:279, 283
- BatchNorm momentum=0.1, eps=1e-5 评估用滑动统计: L10/d:302, 306
- BCE eps=1e-15 与 BCELoss eps = 1e-7: L05/d:221, L10/d:439
- alpha 0.1 与 10 类目标值 0.91: L05/d:109, 265
- SimCLR 默认 temperature=0.07: L05/d:127, 289

## 必知数量级经验 (tips, 8)
- Sigmoid 导数在 a = 0.5 处最大值为 0.25: L03/d:87
- 0.25^10 = 0.000001 衰减: L03/d:87, 98
- 50/50 任务上 MSE 预测 0.5 损失 0.25: L05/d:23
- -log(0.5) = 0.693 与 -log(0.99) = 0.01: L05/d:23
- -log(0.01) = 4.6: L05/d:61
- 10 分类随机猜测 -log(0.1) = 2.3: L05/d:79
- Focal gamma 2 对应易样本 0.01 与难样本 0.81: L05/d:147-150
- 单次反向传播对比逐权重前向微扰: L03/d:19-23

## 故障排查 (troubleshooting, 8)
- XOR 非线性可分导致无法收敛，需隐藏层: L01/d:97, 110-112, 211
- MSE 分类输出 0.5 改用交叉熵: L05/d:19, 23
- 浅层梯度消失需 ReLU（第 04 课）与 sqrt(2/n_inputs) 初始化: L03/d:91, 101, 307
- log(0) = -inf 需裁剪: L05/d:216, 225
- math.exp(1000) 溢出需截断至 [-500, 500]: L02/d:169
- 复用 Value 节点需用 += 累加梯度: L03/d:195
- zero_grad 在下一批次前清零梯度: L10/d:705
- eval 禁用训练期开启的 Dropout: L10/d:45, 704

## 常见问题 (qa, 7)
- W 形状为当前层行数乘上一层列数: L02/d:123
- Sigmoid 光滑可导才有梯度: L01/d:322, L02/d:82
- 反向传播需要缓存激活值以换取速度: L03/d:73
- 拓扑排序保证先汇总全部梯度: L03/d:227, 467
- F.cross_entropy 具有数值稳定性: L05/d:416
- train() 与 eval() 切换 dropout 与 BatchNorm 模式: L10/d:45
- 梯度通过 += 累加故需显式 zero_grad: L10/d:25, 215-217, 705
