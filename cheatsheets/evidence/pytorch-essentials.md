# Evidence: cheatsheets/pytorch-essentials.md

缩写: P = phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, D = phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, G = phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md, X = phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md.

## 核心任务 (task-table, 8)
- device = torch.device("cuda" if ... else "cpu"): P:67, 245, G:94
- torch.randn(3, 4, device=device): P:68
- model = model.to(device) 递归迁移: P:246, 249
- sum(p.numel() for p in model.parameters()): P:429
- torch.save(model.state_dict(), "model.pt"): P:475
- model.load_state_dict(torch.load("model.pt", weights_only=True)): P:478
- model.eval() 配合 torch.no_grad(): P:385-390, 402
- torch.cuda.get_device_name(0): G:66, 86

## 单步训练流程 (flow, 7)
1. DataLoader 产出一个批次: P:192, 206
2. inputs.to(device), targets.to(device): P:207
3. optimizer.zero_grad(): P:208
4. outputs = model(inputs): P:209
5. criterion(outputs, targets): P:210
6. loss.backward() 反向重放记录带: P:103, 211
7. optimizer.step(): P:212

## 训练流水线架构 (architecture, 6 nodes)
- Dataset __len__, __getitem__: P:219
- DataLoader 批次、洗牌与工作进程: P:219, 235
- nn.Module forward(), parameters(): P:27, 121, 140
- 损失函数接收 logits 与目标标签: P:164, 194
- Autograd loss.backward(): P:88, 103, 195
- Optimizer step(), zero_grad(): P:196-197
- 数据流向连线顺序: P:186-198

## 训练与评估模板 (annotated-code, 14 lines)
- nn.CrossEntropyLoss() 接收原始 logits: P:426, 169
- torch.optim.Adam(model.parameters(), lr=1e-3): P:427
- 训练循环主体代码: P:204-212
- model.eval() / torch.no_grad() / outputs = model(images): P:386, 390, 393
- train 模式开启 dropout 与 batch norm: D:187

## 自定义数据集与混合精度 (annotated-code, 14 lines)
- MNISTDataset __len__ / __getitem__: P:224-233
- DataLoader(dataset, batch_size=64, shuffle=True, num_workers=4): P:235
- GradScaler、autocast(device_type="cuda")、scaler.scale/step/update 与 zero_grad: P:258-268
- float16 前向计算: P:255

## 常用张量操作 (command-table, 8)
- x.view(2, 12) 要求连续: P:79
- x.reshape(6, 4) 通用变形: P:80
- x.permute(2, 0, 1): P:81
- x.unsqueeze(0) 扩维 (1, 2, 3, 4): P:82
- x.squeeze() 移除长度为 1 的维度: P:83
- x.to("cuda") / x.cpu(): P:69-70
- .detach(): D:190
- labels.long(): D:193

## 常用神经网络模块 (command-table, 8)
- nn.Linear(in, out) 计算 Wx + b，参数量 in*out + out: P:146
- nn.Conv2d(in_ch, out_ch, k) 二维卷积: P:147
- nn.BatchNorm1d(features) 参数量 2 * features: P:148
- nn.LayerNorm(dim) 参数量 2 * dim: P:153
- nn.Dropout(p) 0 参数: P:149
- nn.ReLU(): P:150
- nn.Embedding(vocab, dim) 参数量 vocab * dim: P:152
- nn.Sequential 按序执行模块: P:343-351, 462

## 默认值与关键数字 (defaults, 8)
- float32 默认训练精度: P:59
- bfloat16 LLM 训练精度与 float32 范围: P:61
- Adam 1e-3: P:176, D:57
- SGD 1e-2 或 1e-1: D:57
- batch_size 64: P:235, 419
- num_workers 4: P:235, 238
- Dropout 0.2: P:346, 349
- fp16 每参数 2 字节及余量: G:139

## 核心概念 (concepts, 8)
- 张量形状、dtype、设备三要素: P:43
- 同设备计算规则: P:73
- Autograd 记录带: P:88, 103
- requires_grad=True 叶子张量: P:115
- 梯度累加需 zero_grad: P:116
- 在 __init__ 注册 nn.Parameter 与 parameters(): P:140
- 可移植的 state_dict: P:482, 523
- 混合精度 float16 配合 float32 主权重: P:255, 527

## 故障排查 (troubleshooting, 8)
- RuntimeError: expected CUDA tensor 需双方 .to(device): D:189
- RuntimeError: modified by in-place operation 改用 x = x + 1: D:191
- 漏掉 zero_grad 导致损失震荡: D:186
- 漏掉 model.eval() 导致测试准确率波动: D:187
- OOM 源于未释放图，使用 detach 或 no_grad: D:190, 208
- Float 标签传给交叉熵需改用 labels.long(): D:193
- softmax 输出传入 CrossEntropyLoss 静默算错梯度: P:169
- 梯度爆炸 NaN 需 clip_grad_norm_ 或降学习率: D:63

## 调试探针代码 (task-table, 4)
- torch.autograd.detect_anomaly(): D:610
- torch.isnan(loss): X:67, 262
- clip_grad_norm_(model.parameters(), float("inf")) 读取梯度范数: D:632
- torch.cuda.memory_allocated() / 1e9: X:209

## 实用提示 (tips, 6)
- 优先跑通单批过拟合测试: D:659, 700
- 相差 10 倍的 3 个学习率: D:57
- 打印张量形状防静默广播: D:188
- 归一化均值 0 标准差 1: D:192
- 损失卡在 -log(1/num_classes) 表示均匀预测: D:199
- 磁盘受限数据使用 num_workers 可提速翻倍: P:238
