# Evidence: cheatsheets/deep-learning-training.md

缩写: L03 = phases/03-deep-learning-core/03-backpropagation/docs/en.md, L06 = phases/03-deep-learning-core/06-optimizers/docs/en.md, L07 = phases/03-deep-learning-core/07-regularization/docs/en.md, L08 = phases/03-deep-learning-core/08-weight-initialization/docs/en.md, L09 = phases/03-deep-learning-core/09-learning-rate-schedules/docs/en.md, L13 = phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md.

## 单步 AdamW 更新 (architecture, 8 nodes)
- Loss 节点，前向传播输出: L06:417
- loss.backward() 节点: L06:418
- clip_grad_norm_ max_norm=1.0: L06:419, L06:458
- 一阶矩 m_t，均值，beta1 0.9: L06:85, L06:107
- 二阶矩 v_t，方差，beta2 0.999: L06:86, L06:107
- 偏差修正 1 - beta^t: L06:92-95, L06:455
- Adam 更新 lr · m̂ / (√v̂ + ε): L06:103-104
- 解耦衰减 lr · λ · w，边 AdamW: L06:115-120

## 标准训练步流程 (flow, 7)
- 1 zero_grad: L06:415
- 2 forward: L06:416
- 3 loss: L06:417
- 4 backward: L06:418
- 5 clip，可选: L06:419, L06:424
- 6 step: L06:420
- 7 scheduler.step() 放在 optimizer.step() 之后: L06:421, L06:424

## AdamW 与余弦退火训练循环 (annotated-code, 13 lines)
- AdamW lr=3e-4 weight_decay=0.01: L06:410
- CosineAnnealingLR T_max=100: L06:412
- 循环体 zero_grad、forward、cross_entropy、backward、clip、step、scheduler.step: L06:414-421
- get_cosine_schedule_with_warmup num_warmup_steps=2000 num_training_steps=100000，HuggingFace: L09:380-389 (参数合并至同一行)

## 核心数学公式 (concepts, 8)
- 链式法则: L03:29
- Adam 矩估计: L06:85-86
- 偏差修正: L06:94-95
- AdamW 更新律: L06:118
- 余弦衰减: L09:56
- 线性预热: L09:72
- Kaiming 与 Xavier 方差: L08:62, L08:86
- 训练期反向缩放 dropout: L07:58

## 按场景选型 (command-table, 8)
- Transformer AdamW lr=1e-4 wd=0.01-0.1: L06:168
- CNN SGD + Momentum lr=0.1 momentum=0.9: L06:169
- GAN Adam lr=2e-4 beta1=0.5: L06:170
- Fine-tuning AdamW lr=2e-5 wd=0.01: L06:171
- 暂不确定 AdamW lr=3e-4 wd=0.01: L06:172
- sigmoid 或 tanh 选 Xavier: L08:153
- ReLU、GELU、Swish 选 Kaiming: L08:154-155
- Transformer 残差层按 1/sqrt(2N) 缩放: L08:156

## 初始化、归一化与正则化代码速查 (task-table, 8)
- kaiming_normal_: L08:337
- xavier_uniform_: L08:333
- BatchNorm1d(256): L07:458
- LayerNorm(d_model): L07:484
- Dropout(0.3): L07:460
- CosineAnnealingLR T_max=1000 eta_min=1e-5: L09:373
- detect_anomaly: L13:610
- clip_grad_norm_ 传入 float("inf") 以测范数: L13:632

## 优化器默认参数 (defaults, 8)
- Adam lr 0.001，优先调 lr: L06:107
- beta1 0.9，几乎不改: L06:107
- beta2 0.999，其次再改: L06:107
- epsilon 1e-8: L06:107 (10^{-8}), L06:216 (epsilon=1e-8)
- AdamW weight_decay 0.01，不受自适应率缩放: L06:121, L06:246
- SGD momentum 0.9，约近期 10 次梯度: L06:56, L06:426
- CNN 上 SGD weight decay 1e-4，搭配 step 或 cosine: L06:426
- 裁剪 max_norm 1.0: L06:419

## 正则化与调度默认参数 (defaults, 8)
- dropout transformers 0.1: L07:65, L07:501
- dropout MLPs 0.5: L07:50, L07:65
- BatchNorm momentum 0.1，90% 旧值 10% 新值: L07:104, L07:258
- BatchNorm eps 1e-5: L07:258
- 预热占比 3-5%: L09:392
- 余弦下限 eta_min 1e-5: L09:373
- 阶梯衰减系数 0.1: L09:419
- 对数钳位 eps 1e-7: L13:81

## 故障排查 (8)
- 损失卡在 -log(1/num_classes): L13:199
- 数步后出现 NaN，学习率降 10 倍: L13:200
- 立刻出现 NaN，log(0)，钳位至 [eps, 1-eps]: L13:81, L13:201
- 损失震荡，反向传播前调用 zero_grad: L13:186
- 测试准确率波动，使用 model.eval() 与 torch.no_grad(): L13:187
- 训高测低，过拟合: L13:204
- 梯度全零，LeakyReLU 与 .requires_grad: L13:207
- 浅层停训，sigmoid 导数上限 0.25: L03:87, L03:91; 改用 ReLU/GELU 加 Kaiming: L08:154-155

## 术语表 (8)
- SGD: L06:450
- AdamW: L06:454
- BatchNorm 跨小批量归一化: L07:95, L07:104
- LayerNorm 逐样本归一化: L07:123
- RMSNorm: L07:129 (省去均值减法的 LayerNorm)
- 1cycle: L09:420
- SGDR: L09:407
- LR range test: L09:421

## 常见问答 (5)
- AdamW 与 Adam 加 L2 对比: L06:111-121
- 学习率预热作用: L09:66-69
- 偏差修正 0.1 倍梯度: L06:90
- Transformer 中的 LayerNorm: L07:123
- ReLU 搭配 Kaiming，方差 2/fan_in: L08:372, L08:154

## 实用建议 (6)
- 单批过拟合测试，损失接近零: L13:151
- 间隔 10 倍试跑 3 组学习率: L13:57
- 优先调节学习率: L06:142
- 每次操作后打印张量形状: L13:188
- 检查各层梯度量级相当: L13:131
- 对模型与数据调用 .to(device): L13:189
