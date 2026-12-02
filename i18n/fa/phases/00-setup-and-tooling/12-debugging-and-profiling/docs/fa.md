# 调试与性能分析 (دوبگ کردن و پروفایل کردن)

> بدترین نقص هوش مصنوعی منجر به سقوط نمی شود. آنها بدون صدا با آموزش داده های کثیف، گزارش یک منحنی زیان زیبا (Loss Curve) را گزارش می دهند.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- در تمرین شرایط استفاده`breakpoint()`و`debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(Not a Number,NaN)
- استفاده کنید`cProfile``line_profiler`و`tracemalloc`分析训练循环,寻找瓶(بازنورد)
- 检测常见 AI 缺陷: شکل نابر、NaN 损失、数据泄漏(Data Leakage) و حجم روی دستگاه های اشتباه قرار دارد
- 配置 TensorBoard,可视化损失曲线,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重直方图,权重分布,权重分布,权重分布,权重直方图,权重分布,权重分布,权重分布,权重直方图,权重分布,权重分布,权重直方图,权重分布,权重分布,权重分布,权重分布,权重直方图,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重分布,权重权重分布,权重分布,权重权重分布,权重,权重分布,权重分布,权重,权重权重分布,权重,权重分布,权重,权重分布,权重,权重分布,权重,权重,权重,权重分布,权重,权重分布,权重,权重,权重,权重,权重,权重分布,权重,权重,权重,权重,权重,权重,权重,权重分布,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权重,权,权重,权重,权重,权重,权重,权重,权重,权,权重,权重,权重,权重,权重,权

## 问题(مشکل)

روش شکست کد AI با کد معمولی متفاوت است. وقتی که برنامه های کاربردی وب خراب می شوند، تعداد زیادی ردیابی می کنند. چرخه آموزش اشتباهات تعدیل می تواند 8 ساعت اجرا شود. زمان GPU 200 دلار مصرف می کند. مدل نهایی تنها میانگین هر ورودی را پیش بینی می کند.`.detach()`، یا برچسب ها در خصوصیت ها نفوذ کرده اند

تو نیاز به ابزار آزمایشی داری، در این خاموشی شکست می خورم

## مفهوم

AI 调试分为三个层次:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

اکثر مردم به طور مستقیم به سطح سوم میپرند، اما ۸۰ درصد از نقص هوش مصنوعی در سطح اول و دوم قرار دارند.

```figure
s0-flame-hot
```

## 动手实现(بنیادش کنید)

### 第 1 部分:打印调试,确实有效(جزء 1: چاپ کردن خطای غلط (بله، کار می کند))

打印调试(Print Debugging) معمولاً مورد توجه قرار می گیرد، اما نباید چنین باشد. برای کدهای حجم، یک عبارت چاپی با هدفمند بودن موثرتر از یک مرحله اجرا از یک دستگاه ترابتر است، زیرا شما نیاز به دیدن شکل، نوع داده و دامنه ارقام دارید.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

پس از هر کار مشکوک، از آن استفاده کنید، پس از نقص پیدا کنید و بعد از آن، چاپ را حذف کنید.

### 第 2 部分:Python 调试器(قسمت 2: Debugger پایتون (pdb و breakpoint))

ارزش دستگاه های تنظیم شده در AI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `breakpoint()`,即可交互式检查张量──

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

进入调试器后, فرمان زیر خیلی مفید است:

- استفاده کن`p outputs.shape`检查形状
- استفاده کن`p loss.item()`查看 ارزش گمشده
- استفاده کن`p torch.isnan(outputs).sum()`统计 NaN 数量
- استفاده کن`p model.fc1.weight.grad`检查梯度(درجات)
- استفاده کن`c`ادامه بده`q`退出

این شرایط را تنظیم می کند: این نکته برای تمرین 10،000 قدم مهم است.

### 第 3 部分:پایتون 日志(قسمت 3: ثبت نام پایتون)

调试不再只是快速检查时,用日志(لاگینگ)替代打印语句。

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

روزى زمانى فراهم مى کند٬ درجه ى جدی و ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق ورق را در ورق را در ورق را در ورق را در ورق را در ورق را در ورق را در ورق را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در را در

### 第 4 部分:测量代码片段耗时(قسمت 4: بخش های کد زمان بندی)

知道时间花在哪里, اولین قدم بهبود است.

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

常见发现: داده بارگیری 60٪ از زمان تمرین را تشکیل می دهد. راه حل در DataLoader تنظیم شده است.`num_workers > 0`، نه اينکه يه گپيوتر سريع تر رو عوض کني

### 第 5 部分:cProfile و line_profiiler(جزء 5: cProfile و line_profiiler)

زمان سنجش دست کم:

```bash
python -m cProfile -s cumtime train.py
```

این به صورت کل مصرف زمان نشان می دهد تمام عملکردها را调用.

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

### 第 6 部分:内存分析(جزء 6: پروفایل حافظه)

#### استفاده از tracemalloc  تجزیه و تحلیل CPU 内存(CPU حافظه با tracemalloc)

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

#### 用 memory_profile  تجزیه و تحلیل CPU 内存(CPU Memory با memory_profile)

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

运行 `python -m memory_profiler your_script.py`، به اندازه ي ذخيره ي هر دو نگاه کن

#### 用 PyTorch  تجزیه و تحلیل GPU 显存(GPU حافظه با PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 (((خارج از حافظه،OOM)时:

1. 减小批量大小(批量大小),始终先尝试这个步骤
2. استفاده کن`torch.cuda.empty_cache()`释放缓存显存
3. برای نتایج متوسط بزرگ، اول استفاده کنید`del tensor`، دوباره استفاده کن`torch.cuda.empty_cache()`
4. استفاده از ترکیب دقیق`torch.cuda.amp`), خواهد بود در مورد استفاده از حافظه
5. برای مدل های بسیار عمیق استفاده از تراژدی چک نکات

### 第7 部分:常见AI 缺陷及检测方法(قسمت 7: اشکال رایج AI و چگونگی گرفتن آنها)

#### 形状不匹配 (شکل مطابقت ندارد)

این رایج ترین نقص است: انتظارات مدل`[batch, channels, height, width]`، شکل شکل داره`[batch, features]`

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

با استفاده از یک نمونه از دسته ها یک بار، می توان هر شکل در مدل را تغییر داد.

#### NaN 损失(NaN خسارت)

NaN 损失说明某处数值计算失控――常见原因:

- 學习率(درآمدی یادگیری) بیش از حد بالا
- خود تعریف از دست دادن تابع در میان تقسیم به صفر
- برای صفر یا منفی عدد
- 循环神经网络(بازدید شبکه عصبی،RNN) 中发生梯度爆炸(فجر شدن درجه)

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

#### 数据泄漏 (خربش اطلاعات)

مدل در مجموعه آزمون به 99 درصد دقت رسیده، به نظر می رسد اشتباه است، اما این یک نقص است.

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

همچنین باید زمان را بررسی کنیم: با استفاده از آینده داده پیش بینی گذشته.

#### 设备错误(جهاز اشتباه)

 در دستگاه های مختلف واقع شده است                                                                                                                                                                                                                                                           

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:TensorBoard 基础(جزء 8: اصول TensorBoard)

TensorBoard  نمایش وضعیت داخلی تمرین با تغییر زمان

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

شروع:

```bash
tensorboard --logdir=runs
```

需要关注现象:

- **损失不下降**: نرخ یادگیری بسیار پایین است، یا ساختار مدل مشکل دارد
- **损失剧烈振荡**: نرخ یادگیری خیلی بالا
- **损失变为 NaN**:数值不稳定(عدد ناپایداری) ،参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(تجاوز ساز)
- **权重直方图收缩到零附近**:梯度消失 ((گراديانت ناپدید شدن)
- **梯度直方图数值暴涨**: نیاز به ترازیدن درجه

### 第 9 部分:VS Code 调试器(قسمت 9: VS Code Debugger)

برای انجام تعاملات، استفاده کنید`launch.json`配置 VS کد:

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

点击代码左边设置断点(Breakpoint) ――使用变量(variables)面板检查张量属性──调试控制台(Debug Console) اجازه می دهد تا شما در فرآیند اجرا هر Python اظهار شده باشد。

این مناسب برای یک مرحله بررسی داده پیش پردازش جریان آب است، به صورت مرحله ای به هر تغییر نگاه کنید.

## 实际应用(استفاده کنید)

در زیر می توان اکثر نقص های هوش مصنوعی را کشف کرد:

1. **训练前**: با نمونه دسته بندی`check_shapes`, تایید واردات و صادرات در طول انتظار می رود.
2. **前 10 步**: برای از دست دادن، تولید و استفاده در سطح`debug_print`, تایید نمی کند NaN, و مقدار محدوده منطقی.
3. **训练期间**: ثبت خسارت ⁄ شرح یادگیری و درجه فانوم
4. **出现故障时**: در موقعیت شکست خورده`breakpoint()`,交互式检查张量──
5. **性能方面**:分别测量数据加载、前向传播(前向 گذر) و反向传播(پسدید گذر) مصرف زمان.

## 交付成果(باده اش)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## تمرینات

1. 运行 `debug_tools.py`,逐段阅读输出──修改示例模型以引入 NaN提示:在前向传播中除以零),观察检测器如何发现它──
2. استفاده کن`cProfile`分析 تمرین چرخه، پیدا کردن آهسته ترین تابع
3. استفاده کن`tracemalloc`找出数据加载流水线中分布内存最大的代码行──
4. برای یک تمرین ساده تنظیم TensorBoard، قضاوت کنید که آیا مدل مناسب است یا نه.
5. در چرخه آموزش استفاده`breakpoint()`, تمرین از调试器提示符检查张量形、设备和梯度值──

### 提示(مسلحات)

**练习 1。**运行 `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`و خواندن هر محصول عملکرد نمایش. سپس تغییر`demo_nan_detection`مدل وسط باعث می شود که حالت خارج از صفر ظاهر شود و دوباره اجرا شود.`detect_nan`باید با شماره شماره ی قدم های موجود هشدار نامه ای چاپ کنیم

**练习 2。**استفاده کنید`python -m cProfile -s cumtime your_script.py`运行循环, یا استفاده`cProfile.Profile()`بسته بندیش رو چک کن`cumtime`چند خط اول از صف ها؛ از جمله خود شما کد و زمان بیشتری مصرف می کند، عمل کندترین بطری است.

**练习 3。**参照 `demo_memory_tracking`, در داده ها بارگذاری کد قبل از استفاده`tracemalloc.start()`, در زمان بارگیری , بعد از بارگیری`tracemalloc.take_snapshot()`✿ چاپ`snapshot.statistics("lineno")[:5]`اولین خط به نمایش می گذارد بیشترین پرونده و شماره های توزیع شده در حافظه.

**练习 4。**در هر دوران استفاده می کنم`SummaryWriter` ثبت کردن و ثبت کردن و ثبت کردن و سپس اجرا کردن `tensorboard --logdir=runs`اگر خسارت تمرین ادامه دارد و خسارت اثبات برعکس افزایش یابد، نشان می دهد که مدل بیش از حد مناسب است

**练习 5。**در دایره ی درون`loss.backward()`بعدش وارد شد`breakpoint()`و در حال اجرا بودن`(Pdb)`提示符下打印 `x.shape``x.device`و`next(model.parameters()).grad`، بعد واردش کن`c`ادامه اجرا تا مرحله بعد
