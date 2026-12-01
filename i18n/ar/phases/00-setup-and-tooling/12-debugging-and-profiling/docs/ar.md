# 调试与性能分析(إعداد الخطأ والتحليل الشخصي)

> أسوأ عيّنات لا تؤدي إلى انهيارها.

**Type:** Build
**Language:**بايثون
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- في التدريب استخدام الظروف`breakpoint()`和 `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(ليس عدد,NaN)
- استخدام `cProfile`.`line_profiler`和 `tracemalloc`تحليل دورة التدريب، بحث عن زجاجة
- 检测常见 AI 缺陷: شكلها غير متطابق、NaN 损失、 Data leakage(Data Leakage) و حجم على جهاز الخطأ
- 配置 TensorBoard,可视化损失曲线、权重直方图(وزن هستوغرام) و التسعيد التوزيع(توزيع درجة)

## مشكلة (المشكلة)

طريقة فشل كود AI مختلفة عن الكود العادي.  تطبيق الويب يقدم الكثير من التتبعات.  تعقب التعبيرات؛ دورة التدريب الخطأ التخطيطية يمكن أن تعمل لمدة 8 ساعات، وتستهلك 200 دولار من الوقت الجيبو، النموذج الذي ينتج في النهاية فقط يتوقع متوسط قيمة كل إدخال.`.detach()`أو التسمية تتفشّل في الملامح

تحتاج إلى إختبار الأدوات، في هذه الصمت الفشل (صمت الفشل) ضاعة الوقت والحساب قبل أن تجدها.

## مفهوم (المفهوم)

تعتبر هذه المرحلة من الاختبار الثلاثة:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

أغلب الناس يقفزون مباشرة إلى الطبقة الثالثة، على لوح التنسور، ولكن 80% من خلوات الذكاء الاصطناعي تظهر في الطبقة الأولى أو الثانية.

```figure
s0-flame-hot
```

## 动手实现(بنيها)

### 第 1 部分:打印调试,确实有效(جزء 1: إزالة الخطأ في الطباعة (نعم، يعمل))

打印调试(Print Debugging) غالباً ما يتم الاهتمام به، ولكن لا ينبغي أن يكون كذلك. بالنسبة لـ张量代码، فإن الخطوط الطباعة المستهدفة أكثر فعالية من عملية تنفيذ خطوة واحدة من المعدات، لأنك تحتاج إلى رؤية الشكل والنوع البياني والمنطاق العدودي في نفس الوقت.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

في كل عملية مشبوهة بعد استخدامها، العثور على عيب بعد نقل الطباعة

### 第 2 部分:Python 调试器(الجزء الثاني: Python Debugger (pdb و breakpoint))

تم تقليل قيمة المعدلات الداخلية في عمل الذكاء الاصطناعي.`breakpoint()`,即可交互式检查张量──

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

بعد دخول المعدة، النظام التالي مفيد جدا:

- استخدام`p outputs.shape`检查形状
- استخدام`p loss.item()`查看 خسارة القيمة
- استخدام`p torch.isnan(outputs).sum()`统计 NaN 数量
- استخدام`p model.fc1.weight.grad`检查梯度(معدل)
- استخدام`c`继续,用 `q`退出

هذا هو الحل: إيقاف التشغيل فقط في حالة وجود حالة مشبوهة.

### 第 3 部分:بايتون 日志(الجزء 3:بايتون التسجيل)

调试不再只是快速检查时,用日志(登录)替代打印语句。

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

عندما تفشل في التدريب في الساعة الثالثة صباحاً، تحتاج إلى ملفات التاريخ، وليس إصدارات المحطة التي خرجت من الشاشة.

### 第 4 部分:测量代码片段耗时(جزء 4: أجزاء الرمز التوقيت)

تعرف الوقت الذي يقضيه هو الخطوة الأولى للتحسين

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

常见发现: تحميل البيانات يحتوي على 60% من وقت التدريب. الحل هو إعداد في DataLoader.`num_workers > 0`بدلاً من تحويل أسرع من GPU

### 第 5 部分:cProfile و line_profiiler(جزء 5: cProfile و line_profiiler)

الجهاز غير كافٍ

```bash
python -m cProfile -s cumtime train.py
```

يظهر كل وظائف المستخدمة حسب المكاسب المكتسبة.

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

### 第 6 部分:内存分析(جزء 6: تحديد الملفات الشخصية للذاكرة)

#### 用 tracemalloc  تحليل CPU 内存(CPU ذاكرة مع tracemalloc)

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

#### 用 memory_profile  تحليل CPU 内存(CPU Memory مع memory_profile)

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

运行 `python -m memory_profiler your_script.py`, انظر كل مرة في الكمية

#### 用 PyTorch  تحليل GPU 显存(GPU ذاكرة مع PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 ((من خارج الذاكرة، OOM)时:

1. 减小批量大小(批量大小),始终先尝试这一步
2. استخدام`torch.cuda.empty_cache()`释放缓存显存
3. للنتيجة الوسطى الكبيرة، أولاً`del tensor`, استعمل ثانية`torch.cuda.empty_cache()`
4. استخدامات المختلطة`torch.cuda.amp`), سيخفض استغلال الـ内存 إلى النصف
5. للنموذج العميق جدا استخدام التدابير المراقبة

### 第 7 部分:常见 AI 缺陷及检测方法(الجزء 7: حشرات الذكاء الاصطناعي الشائعة وكيفية القبض عليها)

#### 形状不匹配 (شكل غير مطابق)

هذا هو الأكثر شيوعاً من النقص: توقعات النموذج`[batch, channels, height, width]`, 张量形而是`[batch, features]`.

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

باستخدام مجموعة نموذجية واحدة، يمكن تحديد كل صيغة في النموذج تغير.

#### NaN 损失(NaN خسارة)

NaN 损失说明某处数值计算失控──常见原因:

- 學习率(تعلم معدل) 过高
- تعريف خسرة من خلال الفعلية
- على صفر أو سلبية
- 循环神经网络(تكرار الشبكة العصبية،RNN) 中发生梯度爆炸(تفجير درجة)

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

#### 数据泄漏 (فجوة البيانات)

الاختبار يصل إلى 99% من الدرجة الصحيحة، يبدو خطأ، ولكن هذا هو عيب.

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

أيضاً يجب أن تحقق التسريبات الزمنية:

#### 设备错误(جهاز خاطئ)

位于不同设备(CPU و GPU) حجم الحاسوب يؤدي إلى خطأ في التشغيل. ولكن في بعض الأحيان بعض الحاسوب  يبقى على CPU، والآخر على GPU، التدريب فقط يتباطأ، لا يذكر خطأ.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分: لعبة التنسور 基础(جزء 8: أساسيات لعبة التنسور)

تينسوربورد  عرض حالة التدريب الداخلي تغير مع الوقت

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

- **损失不下降**: معدلات التعلم منخفضة جداً، أو نموذج بنية مع مشكلة
- **损失剧烈振荡**: معدل التعلم مرتفع جدا
- **损失变为 NaN**:عدد القيمة غير مستقرة(لا استقرار عددي) ،参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(تجاوز المعدات)
- **权重直方图收缩到零附近**:梯度消失 ((انقراض درجة)
- **梯度直方图数值暴涨**: تحتاج إلى درجة قصة

### 第 9 部分:VS Code 调试器(الجزء 9: VS Code Debugger)

لتنفيذ التفاعل`launch.json`配置 VS رمز:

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

点击代码左边设置断点(Breakpoint) ――使用变量(variables)面板检查张量属性──调试控制台(Debug Console) يسمح لك في عملية التنفيذ بالعمل على أي Python expression──

هذا يناسب مع عملية التفتيش البيانات المتحركة (Data Preprocessing Pipeline) ،

## 实际应用(استعمل ذلك)

يمكن أن يكتشف معظم خلوات الذكاء الاصطناعي في التدريبات التالية:

1. **训练前**: مع نموذج المجموعات`check_shapes`، تأكيد أن حجم الدخول والصادرات يتوافق مع المتوقع.
2. **前 10 步**: للخسارة والخروج والاستخدام المتعدد`debug_print`, يُؤكد عدم وجود NaN, ويكون عدد القيمة منطقي
3. **训练期间**: سجل خسارة التعلم ومعدل درجة النمط (Gradient Norm) ، باستخدام TensorBoard 可视化──
4. **出现故障时**: في مقام معجزة`breakpoint()`,交互式检查张量──
5. **性能方面**:分别测量数据加载、前向传播(前行) و反向传播(后行) استهلاك الوقت.

## 交付成果(شحن ذلك)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(تمارين)

1. 运行 `debug_tools.py`, فصاعداً فصاعداً , أخرج , تعديل نموذج النموذج لتقديم NaN
2. استخدام`cProfile`تحليل دورة التدريب، والعثور على أبطأ وظيفة
3. استخدام`tracemalloc`找出数据加载流水线中分配内存最多代码行──
4. لتدريب بسيط لتصميم TensorBoard، تقرر ما إذا كان النموذج مناسباً.
5. في دورة التدريب`breakpoint()`, التدريب من المُحَاكِمِ تَحْذِيرِ التَحْذِيرِ

### 提示(معلومات)

**练习 1。**运行 `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`و قراءة كل تصدر من أداء الممثلات`demo_nan_detection`النموذج الوسط يسمح بإعادة تشغيل المخرجات التي ظهرت في حالة من الفصل إلى الصفر.`detect_nan`يجب أن يتم طباعة إشعار مع رقم خطوات

**练习 2。**استخدام `python -m cProfile -s cumtime your_script.py`运行循环، أو استخدام `cProfile.Profile()`-حزمة .`cumtime`الصف الأول من الصفوف، والذي ينتمي إلى رمزك الخاص، والذي يستغرق أكثر من أي وظيفة، هو بطيء.

**练习 3。**参照 `demo_memory_tracking`, في بيانات تحميل كود قبل استخدام `tracemalloc.start()`, في الحملة بعد التعبير`tracemalloc.take_snapshot()`‬ ‫الطباعة`snapshot.statistics("lineno")[:5]`؛ أول صفحة تظهر أكبر عدد من الملفات والرسائل في التسجيل الموزع.

**练习 4。**في كل عصر`SummaryWriter`سجل التدريب الخسارة والتحقق الخسارة، ثم تنفيذ `tensorboard --logdir=runs`إذا استمر انخفاض خسائر التدريب وتصاعد خسائر التحقق، فإن النموذج قد حدث بشكل غير ملائم.

**练习 5。**في الدائرة الداخلية`loss.backward()`بعد انضمامك`breakpoint()`و لا تعمل في الكتب`(Pdb)`提示符下打印 `x.shape`.`x.device`和 `next(model.parameters()).grad`ثمّ إدخال`c`استمر في تنفيذها إلى الخطوة التالية
