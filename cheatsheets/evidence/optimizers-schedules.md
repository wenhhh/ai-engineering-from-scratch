# Evidence: cheatsheets/optimizers-schedules.md

缩写: L06 = phases/03-deep-learning-core/06-optimizers, L09 = phases/03-deep-learning-core/09-learning-rate-schedules, L44 = phases/19-capstone-projects/44-cosine-lr-warmup, L45 = phases/19-capstone-projects/45-gradient-clipping-amp, L46 = phases/19-capstone-projects/46-gradient-accumulation. d = docs/en.md, c = code/main.py.

## 优化器横向对比 (defaults, 5 rows)
- SGD lr=0.01，统一学习率易在峡谷震荡: L06/c:6, L06/d:21-25
- SGDMomentum lr=0.01, beta=0.9，约保留最近 10 步梯度，3,000-5,000 步对比 10,000 步: L06/c:15, L06/d:56, 60
- RMSProp 除以滑动 RMS，epsilon 1e-8: L06/d:77, 452, L06/c:29
- Adam lr=0.001, beta1=0.9, beta2=0.999，动量加 RMSProp 加偏差校正: L06/c:29, L06/d:453
- AdamW weight_decay=0.01，衰减不乘自适应因子: L06/c:56, L06/d:121

## 参数更新公式 (concepts, 7)
- SGD 更新式: L06/d:37-38
- 动量法更新式: L06/d:49-54
- RMSProp 更新式: L06/d:66-71
- Adam 一二阶矩: L06/d:83-88
- 偏差校正对前 ~10 步关键: L06/d:92-99
- Adam 更新步: L06/d:103-105
- AdamW 更新步: L06/d:115-121

## 优化器选用场景 (tips, 6)
- AdamW 用于 Transformer lr=1e-4, wd=0.01-0.1: L06/d:168
- SGD + Momentum 用于 CNN lr=0.1, momentum=0.9, weight_decay=1e-4: L06/d:169, 426
- Adam 用于 GAN lr=2e-4, beta1=0.5: L06/d:170
- AdamW 微调 lr=2e-5, wd=0.01: L06/d:171
- 未知配置时默认 AdamW lr=3e-4, wd=0.01: L06/d:172
- 先调 lr 再调 beta2: L06/d:107

## 调度器对比 (command-table, 8)
- constant_schedule 适合小模型与调试: L09/c:5, L09/d:37
- step_decay_schedule 突降可能引发损失尖峰: L09/c:9, L09/d:49
- cosine_schedule 中等预算安全默认值: L09/c:13, L09/d:136
- warmup_cosine_schedule 适合大预算: L09/c:19, L09/d:134
- one_cycle_schedule 从 lr/25 到 lr/10000 适合小预算: L09/c:28-34, L09/d:98-99, 135
- CosineWithWarmup 末端钳位在 lr_min: L44/c:40-52, L44/d:53
- InverseSqrtWarmup 按 lr_max * sqrt(warmup_steps / step): L44/c:270-273
- LinearWarmupConstant 消融基线: L44/c:242-247

## 调度策略选择流程 (flow, 5)
1. 未知总步数用恒定学习率加手动衰减: L09/d:129-132
2. 大预算用预热加余弦，预热 1-5%: L09/d:134, 138
3. 中等预算用余弦，lr_min = lr_max / 10: L09/d:136, 140
4. 小预算用 1cycle 与学习率范围测试: L09/d:135, 139
5. Llama 与 GPT 微调用 get_cosine_schedule_with_warmup 与 3-5% 预热: L09/d:380-392

## 带线性预热的余弦退火 (annotated-code, 11 lines)
- lr 方法实现体: L44/c:68-78
- 第 0 步精确为 0 且超过 total_steps 钳位: L44/c:43-46, L44/d:53

## 单步梯度裁剪与缩放 (annotated-code, 13 lines)
- zero_grad(set_to_none=True): L45/c:207
- autocast 代码块与损失计算: L45/c:209-211
- 损失有限性检查失败时不调用 update(): L45/c:213-221
- scaler.scale(loss).backward(): L45/c:224
- scaler.unscale_ 后执行裁剪: L45/c:227, L45/d:23
- has_non_finite_grad 触发 scaler.update() 减半: L45/c:229-231, L45/d:93
- clip_global_l2_norm: L45/c:255
- scaler.step 与 scaler.update 倍增或减半: L45/c:257-258, L45/d:93

## 梯度累积 (annotated-code, 7 lines)
- accumulation_steps 计算公式: L46/d:115
- 分块循环先除以 n 再反向传播、最后 opt.step 一次: L46/d:54-57, 38-39
- 梯度累加进 param.grad: L46/d:38
- 非末微批次使用 no_sync_context: L46/c:114-118

## 必知默认数值 (defaults, 8)
- Adam/AdamW lr 1e-4 to 3e-4，微调 1e-5 to 5e-5: L06/d:145-146
- 预热 1-5%，第 44 课 1-3%: L09/d:75, L44/d:100
- lr_min 为 lr_max 的 10 percent，设为零会导致训练未完: L44/d:101
- 阶梯衰减 gamma 0.1 与 step_size = 30: L09/d:47
- 语言模型默认 max_norm 1.0: L45/d:89
- 缩放因子稳定于 2^17 或 2^18: L45/d:59
- 1,000 步滚动窗口跳过率告警阈值 5 percent: L45/d:87
- max_abs_diff < 1e-4: L46/d:88

## 故障排查 (8)
- lr > 0.01 导致爆炸与 NaN，降低 lr 并加预热: L06/d:129, 133, L09/d:69
- lr < 0.00001 导致下降慢，优先扫描 lr_max: L06/d:131, 135, L44/d:99
- 恒定学习率在极小值震荡，改用余弦或阶梯衰减: L09/d:19, 37, L06/d:139
- 单批损失陡升源于范数尖峰，裁剪至 1.0: L45/d:19
- 缩放因子不变因跳过分支漏掉 update(): L45/d:93
- 步长放大 16 倍需除以 accum_steps: L46/d:21, 38
- scheduler.step() 先于 optimizer.step() 调用: L06/d:424
- 绝对步数预热无法随规模缩放: L44/d:100

## 常见问题 (qa, 6)
- Adam 矩估计初始化为零故需预热: L09/d:67-69
- AdamW 等比例收缩所有权重: L06/d:121
- SGD 更易找到平坦极小值: L06/d:426
- 1cycle 需提前指定总步数: L09/d:102
- accum_steps 翻倍使单步耗时翻倍: L46/d:76
- CPU autocast 默认采用 BF16 无需损失缩放: L45/d:51
