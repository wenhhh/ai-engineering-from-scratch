# 调试与性能分析 (Debugging and Profiling)

> 最糟糕的AI 缺陷不会导致崩.它们无声地使用垃圾数据训练,

**Type:** Build
**Language:**字符串
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 在训练中使用条件式`breakpoint()`和 `debug_print`检查张量(ensor) 的形状、数据类型(d类型)及非数值(不是一个数字,NaN)
- 使用 `cProfile`,我知道.`line_profiler`和 `tracemalloc`分析训练循环,寻找瓶(瓶)
- 检测常见AI 缺陷:形状不匹配、NaN 损失、数据泄漏(数据泄漏) 和位于错误设备上的张量
- 配置度板,可视化损失曲线,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重分布,权重分布,权重等级分布,权重直方图分布,权重分布,权重直方图分布,权重分布,权重分布等级分布

## 问题问题问题

配置错误的训练循环可能运行8小时,耗耗费200美元的GPU时间,最终产生的模型只会预测每个输入的平均值――代码从未报错――缺陷可能是放出设备的张量、忘记调用`.detach()`标签泄漏到特征中.

你需要调试工具,在这些沉默失败中,浪费时间和算力,

## 概念:概念

试验分为三个层次:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

大多数人直接跳到第三层,着器板看.

```figure
s0-flame-hot
```

## 动手实现(建立它)

### 第1部分:打印调试,确实有效(第一部分:打印卸载 (是的,它工作))

打印调试 (打印调试) 经常被轻视,但不应该如此.对于张量代码,有针对性的打印语句比调试器单步执行更有效,因为你需要同时看到形状,数据类型和数值范围.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

在每一个可疑操作后调用它,找到缺陷后移动印即可.

### 第2部分:Python调试器(第二部分:Python 调试器 (pdb 和破点))

内部调试器在人工智能工作中的价值被低估了.`breakpoint()`查看张量――

```python
def training_step(model, batch, criterion, optimizer):
    inputs, labels = batch
    outputs = model(inputs)
    loss = criterion(outputs, labels)

    if loss.item() > 100 or torch.isnan(loss):
        breakpoint()

    loss.backward()
    optimizer.step()
```

进入调试器后,以下命令很有用:

- 用`p outputs.shape`检查形状
- 用`p loss.item()`查看损失值
- 用`p torch.isnan(outputs).sum()`统计 NaN 数量
- 用`p model.fc1.weight.grad`检查梯度(渐进)
- 用`c`继续使用`q`退出

这就是条件调试:只在出现可疑情况暂停.

### 第3部分:Python 日志(第三部分:Python登录)

调试不再只是快速检查时,用日志 (登录) 替代打印语句.

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("training.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

logger.info("Starting training: lr=%.4f, batch_size=%d", lr, batch_size)
logger.warning("Loss spike detected: %.4f at step %d", loss.item(), step)
logger.error("NaN loss at step %d, stopping", step)
```

志提供时间、严重级别和文件输出――训练在凌晨3点失败时,你需要日志文件,而不是已经滚出屏幕的终端输出――

### 第4部分:测量代码片段耗时(部分4:时间代码部分)

知道时间花在哪里,是优化的第一步.

```python
import time

class Timer:
    def __init__(self, name=""):
        self.name = name

    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, *args):
        elapsed = time.perf_counter() - self.start
        print(f"[{self.name}] {elapsed:.4f}s")

with Timer("data loading"):
    batch = next(dataloader_iter)

with Timer("forward pass"):
    outputs = model(batch)

with Timer("backward pass"):
    loss.backward()
```

常见发现:数据加载占训练时间的60%.`num_workers > 0`而不是更快的GPU.

### 第5部分:cProfile与线_个人资料片 第5部分:cProfile与线_个人资料片)

手动计时器不够使用时:

```bash
python -m cProfile -s cumtime train.py
```

它按累计耗时显示所有调用函数.

```bash
pip install line_profiler
```

```python
@profile
def train_step(model, data, target):
    output = model(data)
    loss = F.cross_entropy(output, target)
    loss.backward()
    return loss

# Run with: kernprof -l -v train.py
```

### 第6部分:内存分析(第6部分:记忆配置)

#### 用tracemalloc 分析CPU内存(CPU内存与tracemalloc)

```python
import tracemalloc

tracemalloc.start()

# your code here
model = build_model()
data = load_dataset()

snapshot = tracemalloc.take_snapshot()
top_stats = snapshot.statistics("lineno")
for stat in top_stats[:10]:
    print(stat)
```

#### 用存储_配置文件分析 CPU 内存(CPU存储器与存储_配置文件)

```bash
pip install memory_profiler
```

```python
from memory_profiler import profile

@profile
def load_data():
    raw = read_csv("data.csv")       # watch memory jump here
    processed = preprocess(raw)       # and here
    return processed
```

运行`python -m memory_profiler your_script.py`查看每行内存量.

#### 用PyTorch 分析GPU 显存(GPU内存与PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足:

1. 减小批量大小(批量大小),始终先尝试这个步骤
2. 用`torch.cuda.empty_cache()`释放缓存显存
3. 对于大型中期结果,首先使用`del tensor`再使用`torch.cuda.empty_cache()`
4. 使用混合精度(混合精度)`torch.cuda.amp`),将内存占用减半
5. 对非常深的模型使用梯度检查点 (Gradient Checkpointing)

### 第7部分:常见人工智能缺陷及检测方法 ((第7部分:常见人工智能错误和如何捕获它们)

#### 形状不匹配 (形状不匹配)

这是最常见的缺陷:模型期望`[batch, channels, height, width]`张量形状却是`[batch, features]`,我知道.

```python
def check_shapes(model, sample_input):
    print(f"Input: {sample_input.shape}")
    hooks = []

    def make_hook(name):
        def hook(module, inp, out):
            in_shape = inp[0].shape if isinstance(inp, tuple) else inp.shape
            out_shape = out.shape if hasattr(out, "shape") else type(out)
            print(f"  {name}: {in_shape} -> {out_shape}")
        return hook

    for name, module in model.named_modules():
        hooks.append(module.register_forward_hook(make_hook(name)))

    with torch.no_grad():
        model(sample_input)

    for h in hooks:
        h.remove()
```

用一个样本批次运行一次,就能列出模型中的每一个形状变化.

#### 损失 (损)

 损失说明某处数值计算失控――常见原因:

- 学习率 (学习率) 过高
- 自定义损失函数中除以零
- 对零或负数取对数
- 循环神经网络 (RNN) 中发生梯度爆炸 (RNN)

```python
def detect_nan(model, loss, step):
    if torch.isnan(loss):
        print(f"NaN loss at step {step}")
        for name, param in model.named_parameters():
            if param.grad is not None:
                if torch.isnan(param.grad).any():
                    print(f"  NaN gradient in {name}")
                if torch.isinf(param.grad).any():
                    print(f"  Inf gradient in {name}")
        return True
    return False
```

#### 数据泄漏 (数据泄漏)

模型在测试集中达到99%的准确率,听起来不错,但这是一个缺陷.

```python
def check_data_leakage(train_set, test_set, id_column="id"):
    train_ids = set(train_set[id_column].tolist())
    test_ids = set(test_set[id_column].tolist())
    overlap = train_ids & test_ids
    if overlap:
        print(f"DATA LEAKAGE: {len(overlap)} samples in both train and test")
        return True
    return False
```

时间泄漏:使用未来数据预测过去.

#### 设备错误(错误的设备)

位于不同设备的 CPU 和 GPU 量会导致运行时的错误.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第8部分:压板基础 第8部分:压板基础)

子板 展示训练内部情况随着时间的变化.

```bash
pip install tensorboard
```

```python
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("runs/experiment_1")

for step in range(num_steps):
    loss = train_step(model, batch)

    writer.add_scalar("loss/train", loss.item(), step)
    writer.add_scalar("lr", optimizer.param_groups[0]["lr"], step)

    if step % 100 == 0:
        for name, param in model.named_parameters():
            writer.add_histogram(f"weights/{name}", param, step)
            if param.grad is not None:
                writer.add_histogram(f"grads/{name}", param.grad, step)

writer.close()
```

启动:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**学习率太低,或模型架构有问题
- **损失剧烈振荡**学习率太高
- **损失变为 NaN**數值不穩定 (數值不穩定) 數量不穩定 (數量不穩定),参见上方 NaN 小节
- **训练损失下降、验证损失上升**过拟合 (过拟合)
- **权重直方图收缩到零附近**升级消失 (升级)
- **梯度直方图数值暴涨**需要梯度剪切 (缩)

### 第9部分:VS代码调试器(第9部分:VS代码调试器)

为了进行交互调试,用`launch.json`配置 VS 代码:

```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Debug Training",
            "type": "debugpy",
            "request": "launch",
            "program": "${file}",
            "console": "integratedTerminal",
            "justMyCode": false
        }
    ]
}
```

点击代码左边设置断点(Breakpoint) ――使用变量(变量) 面板检查张量属性――调试控制台(Debug Console) 允许您在执行过程中运行任意的 Python 表达式――

这适合单步检查数据预处理流水线 (数据预处理管道),逐步查看每个变化.

## 实际应用 (使用它)

下面调试流程可以发现大多数人工智能缺陷:

1. **训练前**运行: 用样本批次运行`check_shapes`确认输出量符合预期.
2. **前 10 步**损失,输出和梯度使用`debug_print`确认没有NaN,且数值范围合理.
3. **训练期间**记录损失,学习率和梯度范数,使用子板可视化.
4. **出现故障时**加入:在失败位置`breakpoint()`交互式检查张量――
5. **性能方面**分析内存用量──如果接近OOM.

## 交付成果(发送它)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断AI特有缺陷的提示词(立即)。

## 练习(练习)

1. 运行`debug_tools.py`提示:在前向传播中除以零),观察检测器如何发现它.
2. 用`cProfile`分析训练循环,找出最慢的函数――
3. 用`tracemalloc`找出数据加载流水线中分配内存最多的代码行.
4. 为了一个简单的训练配置 TensorBoard,判断模型是否过于合适.
5. 在训练循环中使用`breakpoint()`调试器提示符检查张量形状、设备和梯度值──

### 提示(提示)

**练习 1。**运行`python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`并阅读每个演示函数的输出. 然后修改.`demo_nan_detection`中型模型使其输出出现除零的情况并重新运行;`detect_nan`必须印出带有步数编号的NAN警告.

**练习 2。**使用 `python -m cProfile -s cumtime your_script.py`运行循环,或用`cProfile.Profile()`包裹它.`cumtime`列的前几行;其中属于你自己的代码,最耗时的函数是最慢的瓶──

**练习 3。**参照`demo_memory_tracking`编码前调用`tracemalloc.start()`随着装载结束调用`tracemalloc.take_snapshot()`打印`snapshot.statistics("lineno")[:5]`首行会显示分布内存最多的文件和行号.

**练习 4。**在每一个时代中`SummaryWriter`记录训练损失和验证损失,然后运行`tensorboard --logdir=runs`,如果训练损失持续下降,验证损失反过上升,说明模型发生过了适应.

**练习 5。**在内部循环中`loss.backward()`后插入`breakpoint()`没有运行脚本.`(Pdb)`提示符下打印`x.shape`,我知道.`x.device`和 `next(model.parameters()).grad`然后输入`c`继续执行到下一步.
