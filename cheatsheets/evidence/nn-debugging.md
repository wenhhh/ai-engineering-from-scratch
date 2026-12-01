# Evidence: cheatsheets/nn-debugging.md

缩写: L08 = phases/03-deep-learning-core/08-weight-initialization, L13 = phases/03-deep-learning-core/13-debugging-neural-networks, P12 = phases/00-setup-and-tooling/12-debugging-and-profiling, L45 = phases/19-capstone-projects/45-gradient-clipping-amp. d = docs/en.md. L13/c = L13/code/debug_neural_nets.py. P12/c = P12/code/debug_tools.py. L45/c = L45/code/main.py.

## 现象、原因与首查修复 (troubleshooting, 8)
- 损失卡在 -log(1/num_classes)，均匀分布，检查流水线与标签: L13/d:199
- 几步后损失 NaN，学习率过高，降低 10 倍: L13/d:200
- 损失立即 NaN，log(0) 或除零，添加 epsilon: L13/d:201
- 损失剧烈震荡，学习率过高或批太小: L13/d:202
- 损失下降后进入平台期，加余弦或阶梯衰减: L13/d:203
- 训练准确率高测试低，过拟合，加 dropout、权重衰减与数据: L13/d:204
- 训练与测试均等于随机猜测，跑单批过拟合测试: L13/d:205
- 梯度全零，死 ReLU 或图断开，换 LeakyReLU 并查 `.requires_grad`: L13/d:207

## 常见 PyTorch 编码错误 (troubleshooting, 8)
- `loss.backward()` 前漏掉 `optimizer.zero_grad()`: L13/d:186
- 漏掉 `model.eval()`，补上 `torch.no_grad()`: L13/d:187
- 静默广播，打印张量形状: L13/d:188
- `RuntimeError: expected CUDA tensor`，模型与数据同时 `.to(device)`: L13/d:189
- 未截断图导致 OOM，使用 `.detach()` 或 `with torch.no_grad()`: L13/d:190
- `RuntimeError: modified by in-place operation`，改为 `x = x + 1`: L13/d:191
- 数据未归一化导致随机猜测损失，归一化至 mean=0、std=1: L13/d:192
- 期望 `Long` 却收到 `Float`，转换 `labels.long()`: L13/d:193

## 损失不下降时的排查顺序 (flow, 7)
1. 学习率过高震荡或爆炸，过低几乎不动: L13/d:39-42, 57
2. 相差 10 倍的 3 个学习率 1e-2、1e-3、1e-4: L13/d:57
3. 梯度全零说明死 ReLU 或梯度消失: L13/d:43
4. NaN/Inf 说明梯度爆炸: L13/d:44
5. 标签打乱导致随机猜测准确率: L13/d:46
6. 预处理出错导致拟合噪声: L13/d:47
7. 过小欠拟合，过深难优化: L13/d:48-50

## 诊断辅助函数 (task-table, 8)
- `debug_print(name, tensor)` 打印形状、dtype、设备与 NaN: P12/c:20, P12/d:47-52
- `check_shapes(model, sample_input)`: P12/c:42
- `detect_nan(model, loss, step)` 打印 NaN 与 Inf 梯度: P12/c:64, P12/d:261-271
- `check_devices(model, *tensors)`: P12/c:77
- `check_gradient_health(model)` 总范数、> 100 过大、== 0 归零: P12/c:85-97
- `overfit_one_batch(model, x_batch, y_batch, criterion, ...)`: L13/c:140
- `find_learning_rate(model, x_data, y_data, criterion, ...)`: L13/c:174-176
- `gradient_check(model, x, y, criterion, eps=1e-4)`: L13/c:235

## 在模型上挂载调试器 (annotated-code, 6 lines)
- `debugger1 = NetworkDebugger(model1)` 挂载 Linear、Conv2d、ReLU、LeakyReLU: L13/c:307, 18
- 每步调用 `debugger1.record_loss(loss.item())`: L13/c:313
- `debugger1.print_report()` 输出损失、激活与梯度检查: L13/c:316, 109-133
- `debugger1.remove_hooks()`: L13/c:317
- `with torch.autograd.detect_anomaly():` 包裹 `loss.backward()`: L13/d:610-613, 711

## 诊断检查阈值 (defaults, 8)
- `fraction_zero` > 0.5 改用 LeakyReLU 或降学习率: L13/c:73, L13/d:59
- `std` < 1e-6 激活坍缩: L13/c:81-83
- `abs_mean` < 1e-7 梯度消失: L13/c:92-94
- `abs_mean` > 100 梯度爆炸: L13/c:96-98
- 首尾层梯度比 > 100: L13/c:103-105
- `rel_diff` < 1e-5 通过、> 1e-3 存在 Bug: L13/d:103, L13/c:288-293
- `final_loss` > 0.1 判定失败: L13/c:164
- `start_lr=1e-7`, `end_lr=10`: L13/c:175

## 按激活函数选择权重初始化 (concepts, 8)
- 全零初始化导致对称退化为 1 个有效神经元: L08/d:19, 112-114
- Var(z) = fan_in Var(w) Var(x): L08/d:48
- Xavier 2/(fan_in + fan_out) 适用 sigmoid 与 tanh: L08/d:62, 153
- Kaiming 2/fan_in 适用 ReLU、Leaky ReLU、GELU、Swish: L08/d:86, 154-155
- 残差缩放 1/sqrt(2N): L08/d:105, 156
- N(0,1) 第 5 层爆炸、N(0,0.01) 第 10 层消失: L08/d:140-141
- 激活幅度维持在 0.5 至 2.0 之间: L08/d:158
- `nn.Linear(512, 256)` 默认采用 Kaiming 均匀初始化: L08/d:342

## 梯度裁剪与缩放执行顺序 (architecture, 8 nodes, 7 edges)
- autocast 前向，FP32 计算损失: L45/d:29
- 反向传播前检查 isfinite loss，否则跳过: L45/d:55
- scaler.scale 损失并反向得 FP16 梯度: L45/d:30-31, 23
- scaler.unscale_ 反缩放优化器: L45/d:32, 23
- NaN/Inf 检查，跳过并减半缩放因子: L45/d:34-35
- clip_grad_norm_ 裁剪至 max_norm 1.0: L45/d:23, 36, 89
- scaler.step 执行优化器步: L45/d:37
- scaler.update 倍增或减半缩放因子: L45/d:38

## 单步 AMP 混合精度训练 (annotated-code, 13 lines)
- `zero_grad(set_to_none=True)`: L45/c:207
- autocast 传入 device_type 与 amp_dtype: L45/c:209
- `torch.isfinite(loss).all().item()` 跳过且不调用 update: L45/c:213-215
- `scaler.scale(loss).backward()`: L45/c:224
- 裁剪前先 `scaler.unscale_(self.optimizer)`: L45/c:227, L45/d:23
- `has_non_finite_grad` 后调用 `scaler.update()` 减半: L45/c:229-231, L45/d:93
- `clip_global_l2_norm(...)`: L45/c:255
- 每步调用 `scaler.step` 与 `scaler.update()`: L45/c:257-258, L45/d:93
- `get_scale()` 与学习率、范数一同记录: L45/c:267, L45/d:59

## 性能剖析与检查工具 (command-table, 8)
- `python -m cProfile -s cumtime train.py`: P12/d:144-147
- `kernprof -l -v train.py` 配合 `@profile`: P12/d:154, 161
- `python -m memory_profiler your_script.py`: P12/d:199
- `tracemalloc.start()` 后调用 `tracemalloc.take_snapshot()`: P12/d:171-177, 405
- `torch.cuda.memory_summary()`: P12/d:207
- `tensorboard --logdir=runs`: P12/d:335
- `breakpoint()`、`p outputs.shape`、`c`、`q`: P12/d:59, 76, 80
- `python3 code/main.py` 至少含一行 `SKIP`: L45/d:78, 81

## 关键监控指标问答 (qa, 7)
- 缩放因子按 2 的幂次升至 2^17 或 2^18: L45/d:59
- 1,000 步滚动窗口跳过率超 5% 告警: L45/d:87
- 缩放因子不变因跳过路径漏掉 update: L45/d:93
- 数据加载占 60% 时设置 `num_workers > 0`: P12/d:137
- OOM 时先减批大小再用 `torch.cuda.empty_cache()`: P12/d:215-216
- 99% 测试准确率属数据泄露，应先划分后预处理: P12/d:276, L13/d:71
- 训练损失降、验证损失升为过拟合: P12/d:343

## 正式训练前检查清单 (tips, 7)
- 单批过拟合测试失败即停: L13/d:659
- 打印模型摘要核对参数量: L13/d:660
- 随机输入跑前向检查输出形状: L13/d:661
- 试训 5 个 epoch 确认损失下降: L13/d:662
- 检查激活统计量与梯度流: L13/d:663-664
- 打印 5 条带标签随机样本: L13/d:665
- 记录损失、学习率与梯度范数: P12/d:377
