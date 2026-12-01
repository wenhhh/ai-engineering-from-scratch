---
id: pytorch-essentials
title: PyTorch 核心精要
code: PT
subtitle: 张量、自动求导、nn.Module、训练循环、DataLoader 与计算设备，源自课程实战讲解。
hue: 60
sources: phases/03-deep-learning-core/11-intro-to-pytorch, phases/03-deep-learning-core/13-debugging-neural-networks, phases/00-setup-and-tooling/03-gpu-setup-and-cloud, phases/00-setup-and-tooling/12-debugging-and-profiling
source_hash: 37c75e06555d8bf9
---

## 核心任务
type: task-table
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md

| 任务 | 代码 |
|---|---|
| 自动选择计算设备 | `device = torch.device("cuda" if torch.cuda.is_available() else "cpu")` |
| 在目标设备上创建张量 | `x = torch.randn(3, 4, device=device)` |
| 将模型与批次迁至设备 | `model = model.to(device)` |
| 统计可训练参数总数 | `sum(p.numel() for p in model.parameters())` |
| 保存模型权重字典 | `torch.save(model.state_dict(), "model.pt")` |
| 安全加载权重字典 | `model.load_state_dict(torch.load("model.pt", weights_only=True))` |
| 无计算图推理评估 | `model.eval()` then `with torch.no_grad():` |
| 查看显卡型号名称 | `torch.cuda.get_device_name(0)` |

## 单步训练流程
type: flow
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

1. **DataLoader**: 产出一个批次的输入特征与目标标签。
2. **设备迁移**: 执行 `inputs.to(device), targets.to(device)` 迁移批次数据。
3. **优化器清零**: 调用 `optimizer.zero_grad()` 清空历史残留梯度。
4. **模型前向**: `outputs = model(inputs)` 执行前向传播计算。
5. **损失计算**: `criterion(outputs, targets)` 计算出单个标量损失。
6. **自动求导**: `loss.backward()` 沿计算记录带反向回传梯度。
7. **参数更新**: `optimizer.step()` 根据梯度更新模型参数。

## 训练流水线架构
type: architecture
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

```arch
node | ds | 1,1 | Dataset | __len__, __getitem__
node | dl | 2,1 | DataLoader | 批次、洗牌、进程数
node | model | 3,1 | nn.Module | forward(), parameters()
node | loss | 3,2 | 损失函数 | logits 与目标标签
node | tape | 2,2 | 自动求导 | loss.backward()
node | opt | 1,2 | 优化器 | step(), zero_grad()
edge | ds | dl | 样本
edge | dl | model | 批次
edge | model | loss | 输出
edge | loss | tape | 反向
edge | tape | opt | 梯度
edge | opt | model | 更新
```

## 训练与评估模板
type: annotated-code
lang: python
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

```python
criterion = nn.CrossEntropyLoss()                 # 接收原始未归一化 logits
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)
for epoch in range(num_epochs):
    model.train()                                 # 启用 dropout 与批归一化统计更新
    for inputs, targets in train_loader:
        inputs, targets = inputs.to(device), targets.to(device)
        optimizer.zero_grad()                     # PyTorch 默认累加梯度，须先清零
        outputs = model(inputs)                   # 执行前向传播
        loss = criterion(outputs, targets)
        loss.backward()                           # 反向计算各参数梯度
        optimizer.step()                          # 更新模型权重
model.eval()                                      # 测试时切换至评估模式
with torch.no_grad():                             # 关闭求导图以节省显存
    outputs = model(images)
```

## 自定义数据集与混合精度
type: annotated-code
lang: python
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

```python
class MNISTDataset(Dataset):
    def __len__(self):
        return len(self.labels)                   # 返回数据集样本总数
    def __getitem__(self, idx):
        return self.images[idx], self.labels[idx] # 按索引返回单条样本
loader = DataLoader(dataset, batch_size=64, shuffle=True, num_workers=4)
scaler = GradScaler()                             # 来自 torch.amp 的梯度缩放器
for inputs, targets in loader:
    with autocast(device_type="cuda"):            # 在 float16 下执行前向计算
        outputs = model(inputs)
        loss = criterion(outputs, targets)
    scaler.scale(loss).backward()                 # 缩放损失后再反向传播
    scaler.step(optimizer)
    scaler.update()
    optimizer.zero_grad()
```

## 常用张量操作
type: command-table
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md

| 操作 | 作用 |
|---|---|
| `x.view(2, 12)` | 改变形状视图，要求张量内存连续 |
| `x.reshape(6, 4)` | 改变形状，内存不连续时也能正常工作 |
| `x.permute(2, 0, 1)` | 重新排列张量各维度顺序 |
| `x.unsqueeze(0)` | 在指定位置插入长度为 1 的维度，如 `(1, 2, 3, 4)` |
| `x.squeeze()` | 移除所有长度为 1 的冗余维度 |
| `x.to("cuda")` / `x.cpu()` | 在 GPU 与 CPU 设备间迁移张量 |
| `.detach()` | 将张量从自动求导计算图中剥离 |
| `labels.long()` | 将标签转为长整型以适配交叉熵损失 |

## 常用神经网络模块
type: command-table
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

| 模块 | 作用与参数量 |
|---|---|
| `nn.Linear(in, out)` | 计算 $Wx + b$，参数量为 in*out + out |
| `nn.Conv2d(in_ch, out_ch, k)` | 二维空间卷积层 |
| `nn.BatchNorm1d(features)` | 按批归一化激活值，参数量为 2 * features |
| `nn.LayerNorm(dim)` | 按单个样本特征归一化，参数量为 2 * dim |
| `nn.Dropout(p)` | 训练时随机置零，含 0 个可学习参数 |
| `nn.ReLU()` | 逐元素计算 $\max(0, x)$ |
| `nn.Embedding(vocab, dim)` | 词表嵌入查找表，参数量为 vocab * dim |
| `nn.Sequential(...)` | 按顺序串联执行多个子模块 |

## 默认值与关键数字
type: defaults
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md, phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/00-setup-and-tooling/03-gpu-setup-and-cloud/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| 张量默认精度 | float32 | 常规训练默认浮点精度 |
| 大语言模型训练精度 | bfloat16 | 保持 float32 动态范围，精度略降 |
| Adam 学习率 | 1e-3 | 通用初始学习率起点 |
| SGD 初始学习率 | 1e-2 | 调试课程中也常用 1e-1 |
| DataLoader batch_size | 64 | 课程示例训练加载器批大小 |
| num_workers | 4 | 并行读取数据的子进程数 |
| MNIST MLP 中的 Dropout | 0.2 | 接在每个隐藏层 ReLU 之后 |
| fp16 每参数字节数 | 2 | 估算显存时将 GPU 显存除以 2 并留出余量 |

## 核心概念
type: concepts
from: phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

- **张量（Tensor）**: 具备形状（shape）、数据类型（dtype）与设备（device）属性的多维数组。
- **同设备规则**: 任何运算涉及的所有张量必须位于同一个设备上。
- **自动求导（Autograd）**: 在前向记录带上记录运算，随后反向重放计算梯度。
- **叶子张量（Leaf tensor）**: 只有设置 `requires_grad=True` 的叶子节点才会累积 `.grad`。
- **梯度累积**: 梯度默认累加而非覆盖，因此每步必须调用 `zero_grad`。
- **参数注册**: 在 `__init__` 中赋值的模块与 `nn.Parameter` 才会被 `parameters()` 收集。
- **state_dict**: 名称到张量的映射字典，跨代码结构微调依然可移植。
- **混合精度**: 前向与反向用 float16 计算，同时维护一份 float32 主权重。

## 故障排查
type: troubleshooting
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `RuntimeError: expected CUDA tensor` | 模型与数据处于不同设备 | 对模型与数据同时调用 `.to(device)` |
| `RuntimeError: modified by in-place operation` | 原地操作破坏求导计算图 | 将 `x += 1` 替换为 `x = x + 1` |
| 损失剧烈震荡 | 缺少 `optimizer.zero_grad()` | 在 `loss.backward()` 前调用清零 |
| 每次测试准确率不一致 | 测试时未开启 `model.eval()` | 添加 `model.eval()` 与 `torch.no_grad()` |
| 显存溢出（OOM） | 历史计算图未释放 | 使用 `.detach()` 或 `torch.no_grad()` |
| 交叉熵报 dtype 错误 | 标签张量是 Float 类型 | 调用 `labels.long()` 转为整数型 |
| 无报错但梯度完全算错 | 把 softmax 概率传给了 `CrossEntropyLoss` | 直接传入原始未归一化的 logits |
| 损失骤然跳变为 NaN | 发生梯度爆炸 | 使用 `torch.nn.utils.clip_grad_norm_` 或调低学习率 |

## 调试探针代码
type: task-table
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/00-setup-and-tooling/12-debugging-and-profiling/docs/en.md

| 任务 | 代码 |
|---|---|
| 定位产生 NaN 的具体算子 | `with torch.autograd.detect_anomaly():` |
| 检查损失中是否含 NaN | `torch.isnan(loss)` |
| 读取全局梯度总范数 | `torch.nn.utils.clip_grad_norm_(model.parameters(), float("inf"))` |
| 读取当前已分配 GPU 显存 | `torch.cuda.memory_allocated() / 1e9` |

## 实用提示
type: tips
from: phases/03-deep-learning-core/13-debugging-neural-networks/docs/en.md, phases/03-deep-learning-core/11-intro-to-pytorch/docs/en.md

- 务必先跑通单批过拟合测试；若失败说明配置或代码有根本问题。
- 排查其他 Bug 前，先尝试间隔 10 倍的 3 个学习率。
- 在每次张量运算后打印形状，隐式广播常会掩盖维度错误。
- 将输入特征归一化到均值为 0、标准差为 1。
- 损失卡在 -log(1/num_classes) 说明模型在输出均匀概率。
- 磁盘 I/O 受限时增大 `num_workers`，数据加载速度往往可翻倍。
