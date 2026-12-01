---
id: nn-debugging
title: 神经网络训练调试与性能剖析
code: DN
subtitle: 从症状定位静默训练 Bug；涵盖检查项、阈值、权重初始化、梯度裁剪与 AMP 顺序及剖析器。
hue: 12
sources: phases/03-deep-learning-core/08-weight-initialization, phases/03-deep-learning-core/13-debugging-neural-networks, phases/00-setup-and-tooling/12-debugging-and-profiling, phases/19-capstone-projects/45-gradient-clipping-amp
source_hash: 573cc7520f7c1064
---

## 现象、原因与首查修复
type: troubleshooting
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 损失卡在 -log(1/num_classes) | 模型输出接近均匀分布 | 检查数据流水线与标签映射 |
| 训练几步后损失变为 NaN | 学习率过高 | 将学习率降低 10 倍 |
| 损失在第一步就变为 NaN | 出现 log(0) 或除以零 | 为对数与除法添加 epsilon |
| 损失剧烈震荡 | 学习率过高或批大小过小 | 降低学习率并增大批大小 |
| 损失下降后早早进入平台期 | 微调阶段学习率仍过高 | 加入余弦退火或阶梯衰减调度 |
| 训练准确率高而测试极低 | 模型发生过拟合 | 添加 dropout、权重衰减或更多数据 |
| 训练与测试准确率均为随机水平 | 模型完全未学到任何信号 | 运行单批过拟合测试（overfit-one-batch） |
| 所有梯度全为零 | 出现死 ReLU 或计算图断开 | 改用 LeakyReLU 并检查 `.requires_grad` |

## 常见 PyTorch 编码错误
type: troubleshooting
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 损失震荡、梯度持续累积 | 漏掉 `optimizer.zero_grad()` | 在 `loss.backward()` 之前调用 |
| 每次测试准确率都在波动 | 测试时未切换 `model.eval()` | 加上 `model.eval()` 与 `torch.no_grad()` |
| 无报错但计算结果错误 | 张量形状发生静默广播 | 在每步运算后打印张量形状 |
| `RuntimeError: expected CUDA tensor` | 模型与数据不在同一设备 | 对模型与数据同时调用 `.to(device)` |
| 计算图无限增长导致 OOM | 未及时截断历史张量 | 使用 `.detach()` 或 `with torch.no_grad()` |
| `RuntimeError: modified by in-place operation` | 原地操作破坏自动求导图 | 将 `x += 1` 改为 `x = x + 1` |
| 损失始终停留在随机猜测水平 | 输入特征未归一化 | 将输入归一化至 mean=0、std=1 |
| 交叉熵期望 `Long` 却收到 `Float` | 标签数据类型错误 | 转换标签类型：`labels.long()` |

## 损失不下降时的排查顺序
type: flow
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

1. **学习率检查**: 过高会导致震荡或爆炸，过低则损失几乎不动。
2. **量级扫描**: 尝试相差 10 倍的 3 个学习率，例如 1e-2、1e-3、1e-4。
3. **零梯度排查**: 梯度全零说明存在死 ReLU 或梯度消失。
4. **数值溢出排查**: 梯度出现 NaN 或 Inf 说明发生梯度爆炸。
5. **数据核查**: 打乱错位的标签会导致随机猜测级别的准确率。
6. **预处理核查**: 预处理逻辑出错会让模型只能拟合噪声。
7. **网络结构**: 容量过小会欠拟合，网络过深则难以优化。

## 诊断辅助函数
type: task-table
from: phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py, phases/03-deep-learning-core/13-debugging-neural-networks/code/debug_neural_nets.py

| 任务 | 代码 |
|---|---|
| 打印张量形状、dtype、设备与 NaN | `debug_print(name, tensor)` |
| 检查模型各层输入输出形状 | `check_shapes(model, sample_input)` |
| 检测 NaN 或 Inf 梯度 | `detect_nan(model, loss, step)` |
| 排查处于不同设备的张量 | `check_devices(model, *tensors)` |
| 检查总范数、过大或全零梯度 | `check_gradient_health(model)` |
| 验证训练循环具备学习能力 | `overfit_one_batch(model, x_batch, y_batch, criterion)` |
| 扫描寻找合适学习率 | `find_learning_rate(model, x_data, y_data, criterion)` |
| 用有限差分校验反向传播 | `gradient_check(model, x, y, criterion, eps=1e-4)` |

## 在模型上挂载调试器
type: annotated-code
lang: python
from: phases/03-deep-learning-core/13-debugging-neural-networks/code/debug_neural_nets.py, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

```python
debugger1 = NetworkDebugger(model1)        # 挂载到 Linear、Conv2d、ReLU、LeakyReLU
debugger1.record_loss(loss.item())          # 每个训练步调用一次
debugger1.print_report()                    # 输出损失、激活与梯度检查报告
debugger1.remove_hooks()
with torch.autograd.detect_anomaly():       # 启用内置 NaN 与 Inf 异常追踪
    loss.backward()
```

## 诊断检查阈值
type: defaults
from: phases/03-deep-learning-core/13-debugging-neural-networks/code/debug_neural_nets.py, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py

| 检查项 | 默认阈值 | 说明 |
|---|---|---|
| `fraction_zero` | > 0.5 | 神经元失活，改用 LeakyReLU 或调低学习率 |
| 激活值 `std` | < 1e-6 | 激活分布发生坍缩 |
| 梯度 `abs_mean` | < 1e-7 | 该层出现梯度消失 |
| 梯度 `abs_mean` | > 100 | 该层出现梯度爆炸 |
| 首尾层梯度比 | > 100 | 梯度跨层传播严重衰减 |
| `rel_diff` | < 1e-5 | 梯度检查通过；大于 1e-3 说明实现有误 |
| 单批过拟合 `final_loss` | > 0.1 | 失败：模型或训练循环存在缺陷 |
| `start_lr` | 1e-7 | 学习率扫描器向上扫描至 `end_lr=10` |

## 按激活函数选择权重初始化
type: concepts
from: phases/03-deep-learning-core/08-weight-initialization/docs/en.md, phases/03-deep-learning-core/08-weight-initialization/code/main.py

- **全零初始化**: 所有神经元完全对称，无论多宽都退化为单一有效神经元。
- **方差传播律**: $\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)$
- **Xavier 初始化**: $\mathrm{Var}(w) = 2/(\text{fan}_{\text{in}} + \text{fan}_{\text{out}})$，适用于 Sigmoid 与 Tanh。
- **Kaiming 初始化**: $\mathrm{Var}(w) = 2/\text{fan}_{\text{in}}$，适用于 ReLU、Leaky ReLU、GELU 与 Swish。
- **残差缩放**: 对含 $N$ 层的残差支路按 $1/\sqrt{2N}$ 缩放。
- **标准正态陷阱**: N(0,1) 在第 5 层即爆炸；N(0,0.01) 到第 10 层便消失。
- **健康区间检查**: 各层激活值幅度应稳定维持在 0.5 到 2.0 之间。
- **PyTorch 默认行为**: `nn.Linear(512, 256)` 默认采用 Kaiming 均匀分布初始化。

## 梯度裁剪与缩放执行顺序
type: architecture
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md

```arch
node | fwd | 1,1 | autocast 前向 | FP32 计算损失 | process
node | fin | 2,1 | 损失有限? | 否则跳过该步 | process
node | bwd | 3,1 | scale(loss).backward | FP16 梯度 | gpu
node | uns | 4,1 | unscale_ 优化器 | 还原真实梯度 | process
node | nan | 4,2 | 梯度含 NaN/Inf? | 是则跳过并减半 | process
node | clip | 3,2 | clip_grad_norm_ | max_norm 1.0 | process
node | step | 2,2 | scaler.step | 更新参数 | process
node | upd | 1,2 | scaler.update | 缩放倍增或减半 | store
edge | fwd | fin |
edge | fin | bwd | 有限
edge | bwd | uns |
edge | uns | nan |
edge | nan | clip | 正常
edge | clip | step |
edge | step | upd |
```

## 单步 AMP 混合精度训练
type: annotated-code
lang: python
from: phases/19-capstone-projects/45-gradient-clipping-amp/code/main.py, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md

```python
self.optimizer.zero_grad(set_to_none=True)
with torch.amp.autocast(device_type=self.device_type, dtype=self.amp_dtype):
    loss = self._loss_fn(self.model(inputs), targets)
if not torch.isfinite(loss).all().item():   # 跳过，不调用 scaler.update()
    ...
self.scaler.scale(loss).backward()
self.scaler.unscale_(self.optimizer)        # 必须在梯度裁剪之前反缩放
if has_non_finite_grad(self.model.parameters()):
    self.scaler.update()                    # 发现溢出时将缩放因子减半
pre_clip, post_clip = clip_global_l2_norm(list(self.model.parameters()), self.max_norm)
self.scaler.step(self.optimizer)
self.scaler.update()                        # 每步结束更新缩放因子
scale = self.scaler.get_scale()             # 与学习率、梯度范数一同记录
```

## 性能剖析与检查工具
type: command-table
from: phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md, phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md

| 命令 | 作用 |
|---|---|
| `python -m cProfile -s cumtime train.py` | 统计每次函数调用并按累计耗时排序 |
| `kernprof -l -v train.py` | 为带 `@profile` 的函数输出逐行耗时 |
| `python -m memory_profiler your_script.py` | 输出逐行内存占用变化 |
| `tracemalloc.take_snapshot()` | 在 `tracemalloc.start()` 后按行抓拍 CPU 内存快照 |
| `torch.cuda.memory_summary()` | 打印 GPU 已分配与已缓存显存详情 |
| `tensorboard --logdir=runs` | 查看损失曲线、权重与梯度直方图 |
| `breakpoint()` | 在 pdb 中中断，`p outputs.shape` 查看、`c` 继续、`q` 退出 |
| `python3 code/main.py` | 运行梯度裁剪与 AMP 演示，至少包含一行 `SKIP` |

## 关键监控指标问答
type: qa
from: phases/19-capstone-projects/45-gradient-clipping-amp/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

- **健康的 GradScaler 缩放因子会怎么变化？** 它会按 2 的幂次攀升至接近 `2^17` 或 `2^18`。
- **跳过率达到多少需要告警？** 在 1,000 步滚动窗口内超过 5% 即应告警。
- **为什么缩放因子始终不变？** 跳过分支遗漏了调用 `scaler.update()`。
- **数据加载占用了 60% 时间怎么办？** 在 DataLoader 中设置 `num_workers > 0`。
- **遇到显存溢出（OOM）怎么处理？** 首先减小批大小，然后再考虑 `torch.cuda.empty_cache()`。
- **测试准确率高达 99% 正常吗？** 应排查数据泄露，务必先划分数据集再做预处理。
- **训练损失下降但验证损失上升说明什么？** 说明模型已经开始过拟合。

## 正式训练前检查清单
type: tips
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

- 先跑通单批过拟合测试，不通过则立即停下来排查。
- 打印模型结构摘要，核对总参数量是否符合预期。
- 用随机张量跑一次前向传播，检查各处输出形状。
- 试训 5 个 epoch，确认训练损失呈下降趋势。
- 检查各层激活统计量与梯度流动情况。
- 随机打印 5 条训练样本及其对应标签进行人工核对。
- 训练全程记录损失、学习率与梯度范数。
