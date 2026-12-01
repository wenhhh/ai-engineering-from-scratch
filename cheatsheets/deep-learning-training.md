---
id: deep-learning-training
title: 神经网络训练实战
code: TN
subtitle: 选对优化器、初始化、归一化、正则化与学习率调度，并在损失异常时精准排错。
hue: 270
sources: phases/03-deep-learning-core/03-backpropagation, phases/03-deep-learning-core/04-activation-functions, phases/03-deep-learning-core/06-optimizers, phases/03-deep-learning-core/07-regularization, phases/03-deep-learning-core/08-weight-initialization, phases/03-deep-learning-core/09-learning-rate-schedules, phases/03-deep-learning-core/13-debugging-neural-networks
source_hash: 5ce2f5345af9d91c
---

## 单步 AdamW 更新
type: architecture
from: phases/03-deep-learning-core/06-optimizers/docs/en.md

```arch
node | loss | 1,1 | Loss | 前向传播输出
node | bwd | 2,1 | loss.backward() | 链式法则回传梯度
node | clip | 3,1 | clip_grad_norm_ | max_norm=1.0
node | m | 1,2 | 一阶矩 m_t | 均值，beta1 0.9
node | v | 2,2 | 二阶矩 v_t | 方差，beta2 0.999
node | hat | 3,2 | 偏差修正 | 除以 1 - beta^t
node | upd | 2,3 | Adam 更新 | lr · m̂ / (√v̂ + ε)
node | wd | 3,3 | 解耦权重衰减 | 减去 lr · λ · w
edge | loss | bwd |
edge | bwd | clip |
edge | clip | m |
edge | clip | v |
edge | m | hat |
edge | v | hat |
edge | hat | upd |
edge | upd | wd | AdamW
```

## 标准训练步流程
type: flow
from: phases/03-deep-learning-core/06-optimizers/docs/en.md

1. **zero_grad**：清空上一批次残留的梯度。
2. **前向传播（Forward）**：对当前批次数据执行模型推理。
3. **计算损失（Loss）**：将模型输出与真实标签进行比对。
4. **反向传播（backward）**：计算全部可学习参数的梯度。
5. **梯度裁剪（Clip）**：限制全局梯度范数上限，此步骤可选。
6. **参数步进（step）**：由优化器更新模型权重。
7. **学习率调度（Schedule）**：`scheduler.step()` 必须在 `optimizer.step()` 之后调用。

## AdamW 与余弦退火训练循环
type: annotated-code
lang: python
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md

```python
optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)
scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)
for epoch in range(100):
    optimizer.zero_grad()                  # 清空历史梯度
    output = model(torch.randn(32, 784))   # 前向传播
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()                        # 按链式法则填充 .grad
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()                       # 更新模型权重
    scheduler.step()                       # 放在 optimizer.step() 之后
# 先预热再余弦衰减（来自 HuggingFace 库）
scheduler = get_cosine_schedule_with_warmup(
    optimizer, num_warmup_steps=2000, num_training_steps=100000)
```

## 核心数学公式
type: concepts
from: phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/07-regularization/docs/en.md, phases/03-deep-learning-core/08-weight-initialization/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md

- **链式法则**：$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$
- **Adam 矩估计**：$m_t = \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient}$ 且 $v_t = \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2$
- **偏差修正**：$\hat{m} = \frac{m_t}{1 - \beta_1^t}$ 且 $\hat{v} = \frac{v_t}{1 - \beta_2^t}$
- **AdamW 更新律**：$w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w$
- **余弦衰减**：$\text{lr}(t) = \text{lr}_{\min} + 0.5 \cdot (\text{lr}_{\max} - \text{lr}_{\min}) \cdot \left(1 + \cos\left(\frac{\pi t}{T}\right)\right)$
- **线性预热**：$\text{lr}(t) = \text{lr}_{\max} \cdot \frac{t}{\text{warmup\_steps}} \quad \text{for } t < \text{warmup\_steps}$
- **初始化方差**：Kaiming 为 $\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}$，Xavier 为 $\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}$
- **反向缩放 Dropout**：训练阶段 $\text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p)$

## 按场景选型
type: command-table
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/08-weight-initialization/docs/en.md

| 适用场景 | 推荐选择 |
|---|---|
| Transformer 或 LLM | AdamW, lr=1e-4, wd=0.01-0.1 |
| CNN 或 ResNet | SGD + Momentum, lr=0.1, momentum=0.9 |
| 生成对抗网络 GAN | Adam, lr=2e-4, beta1=0.5 |
| 模型微调（Fine-tuning） | AdamW, lr=2e-5, wd=0.01 |
| 暂不确定选型 | AdamW, lr=3e-4, wd=0.01 |
| Sigmoid 或 tanh 网络层 | Xavier 初始化 |
| ReLU、GELU 或 Swish 层 | Kaiming 初始化 |
| Transformer 残差层 | 按 $1/\sqrt{2N}$ 缩放（$N$ 为层数） |

## 初始化、归一化与正则化代码速查
type: task-table
from: phases/03-deep-learning-core/08-weight-initialization/docs/en.md, phases/03-deep-learning-core/07-regularization/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

| 任务 | 代码 |
|---|---|
| 为 ReLU 执行 Kaiming 初始化 | `nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')` |
| Xavier 均匀初始化 | `nn.init.xavier_uniform_(layer.weight)` |
| Linear 层后接 BatchNorm | `nn.BatchNorm1d(256)` |
| Transformer 中使用 LayerNorm | `nn.LayerNorm(d_model)` |
| 在 MLP 中添加 Dropout | `nn.Dropout(0.3)` |
| 带下限的余弦衰减 | `CosineAnnealingLR(optimizer, T_max=1000, eta_min=1e-5)` |
| 定位首个 NaN 或 Inf | `with torch.autograd.detect_anomaly():` |
| 测量全局梯度范数 | `torch.nn.utils.clip_grad_norm_(model.parameters(), float("inf"))` |

## 优化器默认参数
type: defaults
from: phases/03-deep-learning-core/06-optimizers/docs/en.md

| 配置项 | 默认值 | 说明 |
|---|---|---|
| Adam lr | 0.001 | 调参时优先调整 lr |
| beta1 | 0.9 | 几乎无需改动 |
| beta2 | 0.999 | 有需要时再其次调整 |
| epsilon | 1e-8 | 几乎无需改动 |
| AdamW weight_decay | 0.01 | 不受自适应学习率缩放影响 |
| SGD momentum | 0.9 | 大致相当于平滑最近 10 次梯度 |
| CNN 上的 SGD 权重衰减 | 1e-4 | 常搭配阶梯衰减或余弦调度 |
| 梯度裁剪 max_norm | 1.0 | 按全局范数执行裁剪 |

## 正则化与调度默认参数
type: defaults
from: phases/03-deep-learning-core/07-regularization/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

| 配置项 | 默认值 | 说明 |
|---|---|---|
| Transformer Dropout | 0.1 | 适用于基于 LayerNorm 的结构 |
| MLP Dropout | 0.5 | 每次随机关闭一半神经元 |
| BatchNorm momentum | 0.1 | 保留 90% 历史统计与 10% 新统计 |
| BatchNorm eps | 1e-5 | 加在方差项上防止除零 |
| 预热步数占比 | 3-5% | 占总训练步数的比例 |
| 余弦下限 eta_min | 1e-5 | 衰减终点最低学习率 |
| 阶梯衰减系数 | 0.1 | 到达指定 epoch 时的乘数 |
| 对数钳位 eps | 1e-7 | 确保 log(p) 保持有限值 |

## 故障排查
type: troubleshooting
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/03-deep-learning-core/03-backpropagation/docs/en.md, phases/03-deep-learning-core/08-weight-initialization/docs/en.md

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 损失卡在 -log(1/num_classes) | 模型输出接近均匀分布 | 检查数据读取流水线与标签映射 |
| 训练数步后损失变为 NaN | 学习率过高 | 将学习率下调 10 倍 |
| 损失一上来就是 NaN | 出现 log(0) 或除以零 | 将预测概率钳位至 [eps, 1-eps] |
| 损失剧烈震荡 | 忘记调用 `optimizer.zero_grad()` | 在 `loss.backward()` 前调用清零 |
| 多次测试准确率飘忽不定 | 未切换为 `model.eval()` | 加上 `model.eval()` 与 `torch.no_grad()` |
| 训练集高、测试集低 | 发生过拟合 | 启用 Dropout、权重衰减或扩充数据 |
| 所有参数梯度全为零 | ReLU 坏死或计算图意外断开 | 改用 LeakyReLU 并检查 `.requires_grad` |
| 浅层网络停止更新 | sigmoid 最大导数仅 0.25 | 改用 ReLU/GELU 搭配 Kaiming 初始化 |

## 术语表
type: glossary
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/07-regularization/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

- **SGD**：基于小批量（mini-batch）数据的随机梯度下降。
- **AdamW**：采用解耦权重衰减（decoupled weight decay）的 Adam 优化器。
- **BatchNorm**：跨当前 mini-batch 样本维度对每个特征通道做归一化。
- **LayerNorm**：在单个样本内部跨所有特征维度做归一化。
- **RMSNorm**：省去了减去均值步骤的简化版 LayerNorm。
- **1cycle**：学习率在一个周期内先升高后降低的调度策略。
- **SGDR**：带热重启（warm restarts）的余弦退火调度。
- **LR range test**：在短程试跑中逐步拉高学习率，定位损失发散拐点的测试方法。

## 常见问答
type: qa
from: phases/03-deep-learning-core/06-optimizers/docs/en.md, phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, phases/03-deep-learning-core/07-regularization/docs/en.md, phases/03-deep-learning-core/08-weight-initialization/docs/en.md

- **为什么用 AdamW 而不是 Adam 加 L2 正则？** Adam 会用自适应分母缩放 L2 梯度项，导致大梯度权重的衰减被削弱；AdamW 则按固定比例等幅收缩所有权重。
- **为什么要做学习率预热（warmup）？** 训练起步时 Adam 的一二阶矩估计均从零起步，若直接用大学习率会跟随失真的早期统计量跑偏。
- **为什么要做偏差修正？** 当 beta1 取 0.9 时，第 1 步的一阶矩估计 m 只有真实梯度的 0.1 倍。
- **为什么 Transformer 选用 LayerNorm？** 因为它的计算完全不依赖批大小（batch size）或序列长度。
- **为什么 ReLU 搭配 Kaiming 初始化？** ReLU 会将一半激活值置零，因此需要 2/fan_in 的权重方差来保持信号能量守恒。

## 实用建议
type: tips
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/03-deep-learning-core/06-optimizers/docs/en.md

- 先执行单批次过拟合（overfit-one-batch）验证，确认损失能顺利降到接近零。
- 在怀疑架构问题前，先尝试间隔 10 倍的 3 组不同学习率。
- 如果只能调一个超参数，优先调学习率。
- 调试期间在关键运算后打印张量形状。
- 检查各网络层的梯度量级是否大致处于同一尺度。
- 务必对模型与输入数据同时调用 `.to(device)`。
