# 调试与性能分析(Debugging và Profiling)

> Những lỗ hổng AI tồi tệ nhất sẽ không dẫn đến sự sụp đổ. Chúng không có tiếng nói được tập luyện với dữ liệu rác, nhưng lại báo cáo một đường cong mất mát đẹp.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong tập luyện sử dụng điều kiện`breakpoint()`和 `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(Không phải là một Số,NaN)
- Sử dụng `cProfile``line_profiler`和 `tracemalloc`分析训练循环, tìm kiếm chai(Bottleneck)
- 检测常见 AI 缺陷: hình dạng không phù hợp, NaN 损失, data leakage, Data Leakage, và lượng trên thiết bị sai
- 配置 TensorBoard,可视化损失曲线、权重直方图(Tánh histogram) và 梯度分布(Gradient Distribution)

## 问题(Vấn đề)

Cách thất bại của mã AI khác với mã thông thường. Khi ứng dụng web sụp đổ sẽ cung cấp rất nhiều theo dõi. Stack Trace; vòng đào tạo lỗi cấu hình có thể chạy 8 giờ, tiêu tốn 200 đô la thời gian GPU, mô hình cuối cùng sẽ chỉ dự đoán giá trị trung bình của mỗi đầu vào.`.detach()`, hoặc nhãn phát ra trong các đặc điểm.

Bạn cần phải thử dụng cụ, trong những sự yên tĩnh thất bại này, lãng phí thời gian và tính toán trước khi phát hiện ra nó.

## 概念(The Concept)

AI 调试分为三个层次:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

Hầu hết mọi người nhảy thẳng lên tầng 3, trên TensorBoard nhìn. Nhưng 80% AI bị thiếu sót xuất hiện ở tầng 1.

```figure
s0-flame-hot
```

## 动手实现(Construit It)

### 第 1 部分:打印调试,确实有效(Phần 1: Chế độ gỡ lỗi in (Có, nó hoạt động))

打印调试(Print Debugging) thường bị coi thường, nhưng không nên như vậy. Đối với 张量代码, có mục tiêu ấn định语句 hiệu quả hơn so với việc thực hiện đơn bước của máy调试器, bởi vì bạn cần nhìn thấy cùng một lúc hình dạng, kiểu dữ liệu và phạm vi số lượng.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

Trong mỗi hoạt động đáng ngờ sau khi điều chỉnh nó, tìm ra lỗi sau khi di chuyển in ấn即可.

### 第 2 部分:Python 调试器(Phần 2: Python Debugger (pdb và breakpoint))

Giá trị trong công việc AI được đánh giá thấp.`breakpoint()`,即可交互式检查张量──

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

进入调试器后, lệnh sau rất hữu ích:

- 用 `p outputs.shape`检查形状
- 用 `p loss.item()`Xem giá trị mất mát
- 用 `p torch.isnan(outputs).sum()`统计 NaN số lượng
- 用 `p model.fc1.weight.grad`检查梯度(Gradient)
- 用 `c`继续,用 `q`退出

Đây là điều kiện điều kiện: Điều kiện Debugging: chỉ có thể tạm dừng khi có tình huống đáng ngờ.

### 第 3 部分:Python 日志(Phần 3: Python Logging)

调试不再只是快速检查时,用日志(Logging) thay thế là印语句。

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

Ngày hôm nay, bạn cần phải có một tập tin ngày hôm nay, chứ không phải là một tập tin đã được phát ra trên màn hình.

### 第 4 部分:测量代码片段耗时(Phân 4: Các phần mã thời gian)

知道时间花在哪里, là bước đầu tiên để cải thiện.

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

常见发现: tải dữ liệu chiếm 60% thời gian tập luyện.`num_workers > 0`, thay vì thay đổi GPU nhanh hơn.

### 第 5 部分:cProfile 与 line_profiiler(Phần 5: cProfile và line_profiiler)

Máy tính thời gian:

```bash
python -m cProfile -s cumtime train.py
```

Nó theo thời gian tích lũy cho thấy tất cả các hàm được điều chỉnh. Nếu cần tiến hành phân tích hiệu suất một cách từng bước:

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

### 第 6 部分:内存分析(Phần 6: Tự hình bộ nhớ)

#### 用 tracemalloc  phân tích CPU 内存(CPU Memory với tracemalloc)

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

#### 用 memory_profile  phân tích CPU 内存(CPU Memory với memory_profile)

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

运行 `python -m memory_profiler your_script.py`, xem từng dòng trong sử dụng lượng.

#### 用 PyTorch  phân tích GPU 显存(GPU Memory với PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 (từ trí nhớ, OOM)时:

1. 减小批量大小(Batch Size),始终先尝试这个步骤
2. 用 `torch.cuda.empty_cache()`释放缓存显存
3. Đối với kết quả trung bình lớn, đầu tiên sử dụng`del tensor`, tái sử dụng`torch.cuda.empty_cache()`
4. 使用混合精度(Sự chính xác hỗn hợp)`torch.cuda.amp`), sẽ chiếm trữ lượng giảm một nửa
5. Đối với mô hình rất sâu sử dụng độ kiểm tra điểm

### 第 7 部分:常见AI 缺陷及检测方法(Phần 7: Các lỗi thông thường của AI và cách bắt được chúng)

#### 形状不匹配 (Tình dạng không phù hợp)

Đây là những thiếu sót phổ biến nhất:`[batch, channels, height, width]`, 张量形却是`[batch, features]`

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

Sử dụng một mẫu tập hợp chạy một lần, bạn có thể liệt kê mỗi hình dạng trong mô hình thay đổi.

#### NaN 损失(NaN Loss)

NaN 损失说明 một số giá trị được tính toán mất kiểm soát.

- Học tập tỷ lệ học tập (Tỷ lệ học tập) quá cao
- tự định nghĩa hàm mất từ 0
- đối với số 0 hoặc số âm đối với số
- 循环神经网络(Recurrent Neural Network,RNN) 中发生梯度爆炸(Exploding Gradient)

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

#### 数据泄漏(Dữ liệu rò rỉ)

Mô hình đạt 99% độ chính xác trên tập hợp thử nghiệm, nghe có vẻ không đúng, nhưng đó là một thiếu sót.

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

Ngoài ra cần kiểm tra thời gian rò rỉ: Using futur data prediction past―划分前先按时间排序―

#### 设备错误(Phạm thiết bị)

位于不同设备的张量 (CPU và GPU) sẽ dẫn đến lỗi trong quá trình chạy. Nhưng đôi khi một số lượng 张量 vẫn còn trên CPU, phần còn lại đều trên GPU, tập luyện chỉ chậm lại, không báo cáo lỗi.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:TensorBoard 基础(Phần 8: Tăng Băng cơ bản)

TensorBoard  hiển thị tình hình trong tập luyện thay đổi theo thời gian.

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

 khởi động:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**: tỷ lệ học quá thấp, hoặc có vấn đề về cấu trúc mô hình
- **损失剧烈振荡**: tỷ lệ học tập quá cao
- **损失变为 NaN**:数值不稳定(Numeral Instability),参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(Trong quá)
- **权重直方图收缩到零附近**:梯度消失 (đáng biến mất)
- **梯度直方图数值暴涨**: cần phải cắt tỉa

### 第 9 部分:VS Code 调试器(Phần 9: VS Code Debugger)

Để tiến hành giao tiếp, dùng`launch.json`配置 VS Code:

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

点击代码左边设置断点(Breakpoint) ――使用变量(Variables)面板检查张量属性──调试控制台(Debug Console) cho phép bạn chạy bất kỳ Python nào trong quá trình thực hiện

Đây là một ứng dụng cho một bước kiểm tra dữ liệu dự kiến xử lý dòng nước, từng bước xem mỗi thay đổi.

## 实际应用( Sử dụng nó)

Sau đây là các quy trình kiểm tra có thể tìm thấy hầu hết các thiếu sót AI:

1. **训练前**: dùng mẫu hàng vận hành `check_shapes`, xác nhận nhập khẩu và xuất khẩu có độ phù hợp với dự kiến.
2. **前 10 步**: đối với tổn thất, xuất khẩu và sử dụng thang`debug_print`, xác nhận không có NaN, và số lượng giá trị phạm vi hợp lý.
3. **训练期间**: ghi mất tích, tỷ lệ học tập và tỷ lệ học tập (Gradient Norm), sử dụng TensorBoard 可视化──
4. **出现故障时**: 在失败位置加入 `breakpoint()`,交互式检查张量──
5. **性能方面**:分别测量数据加载、前向传播(Forward Pass) và反向传播(Backward Pass) của tiêu tốn thời gian. Nếu gần OOM, phân tích lượng sử dụng trong lưu trữ.

## 交付成果(Ship It)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(Các bài tập)

1. 运行 `debug_tools.py`, từng đoạn đọc输出── sửa đổi mô hình mẫu để giới thiệu NaN(提示:在前向传播中除以零),观察检测器如何发现它──
2. 用 `cProfile`Phân tích vòng tròn tập luyện, tìm ra hàm chậm nhất.
3. 用 `tracemalloc`Tìm ra các mã số lớn nhất trong dòng lưu trữ phân phối trong dòng chảy tải dữ liệu.
4. Để một lần đơn giản tập luyện cấu hình TensorBoard, hãy quyết định mô hình có phù hợp hay không.
5. Trong vòng tập luyện sử dụng`breakpoint()`, tập từ调试器提示符检查张量形状、设备和梯度值──

### 提示(Công cớ)

**练习 1。**运行 `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`并阅读输出 của mỗi hàm biểu diễn.`demo_nan_detection`Mô hình trung gian giúp các kết quả xuất hiện và tái hoạt động trong tình huống chia cho không;`detect_nan`必须印出带有步数编号的 NaN 警告.

**练习 2。**Sử dụng `python -m cProfile -s cumtime your_script.py`Chuyển vòng, hoặc sử dụng`cProfile.Profile()`包裹它.`cumtime`Các dòng trước của hàng; trong đó thuộc về mã của bạn và mất thời gian nhiều nhất là hàm chậm nhất.

**练习 3。**参照 `demo_memory_tracking`, trong dữ liệu tải code trước调用 `tracemalloc.start()`, trong tải kết thúc调用 `tracemalloc.take_snapshot()`打印 `snapshot.statistics("lineno")[:5]`; 1行会显示 phân phối trong lưu trữ nhiều nhất các tài liệu và số bài.

**练习 4。**Trong mỗi thời đại sử dụng`SummaryWriter` ghi lại training loss và chứng nhận mất mát, rồi chạy `tensorboard --logdir=runs`Nếu mất tập luyện tiếp tục giảm và mất kiểm tra ngược lại tăng lên, mô hình đã xảy ra quá phù hợp.

**练习 5。**Trong vòng tròn bên trong`loss.backward()`后插入 `breakpoint()`Và không chạy bộ.`(Pdb)`提示符下打印 `x.shape``x.device`和 `next(model.parameters()).grad`, rồi nhập vào`c`继续执行到下一步──
