# 调试与性能分析(डिबगिंग और प्रोफाइलिंग)

> सबसे खराब एआई  दोषों से कोई दुर्घटना नहीं होती है  वे  बिना आवाज के कचरे के साथ डेटा प्रशिक्षण करते हैं, लेकिन एक सुंदर हानि वक्र रिपोर्ट करते हैं 

**Type:** Build
**Language:**पायथन
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- प्रशिक्षण में उपयोग की शर्तें`breakpoint()`和 `debug_print`检查张量(टेन्सर) का आकार、数据类型(dtype)及非数值(न कोई संख्या,NaN)
- उपयोग `cProfile``line_profiler`和 `tracemalloc`分析训练循环,寻找瓶(瓶)
- 检测常见 AI 缺陷: आकार असंगत、NaN 损失、 डेटा लीक
- 配置 TensorBoard,可视化损失曲线、权重直方图(वजन हिस्टोग्राम) और梯度分布(ग्रेडिएंट वितरण)

## 问题(प्रश्न)

एआई कोड की विफलता सामान्य कोड से अलग है। वेब अनुप्रयोग दुर्घटना के समय एक ढेर का पता लगाना जारी करता है। स्टैक ट्रैस; विन्यास त्रुटि प्रशिक्षण चक्र 8 घंटे चल सकता है, $ 200 की जीपीयू समय की खपत, अंततः उत्पादित मॉडल केवल प्रत्येक प्रविष्टि के औसत मूल्य का पूर्वानुमान करेगा।`.detach()`, या लक्षणों में से एक के रूप में पता चला है

तुम को परीक्षण उपकरण की जरूरत है, इन चुपके विफलता में समय और गणना की क्षमता बर्बाद करने के लिए पहले इसे पता लगाने के लिए.

## 概念(कन्सेप्ट)

एआई 调试分为三层次:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

अधिकांश लोग सीधे तीसरे स्तर पर कूदते हैं, लेकिन 80% एआई की कमी 1 ̊2 स्तर पर होती है।

```figure
s0-flame-hot
```

## 动手实现(यह निर्माण)

### 第 1 部分:打印调试,确实有效(भाग 1: प्रिंट डिबगिंग (हाँ, यह काम करता है))

打印调试 (प्रिंट डिबगिंग) को अक्सर हल्के में लिया जाता है, लेकिन ऐसा नहीं होना चाहिए।

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

प्रत्येक संदिग्ध ऑपरेशन के बाद इसे अनुकूलित करें, त्रुटि को खोजने के बाद हटाएं मुद्रण है।

### 第 2 部分:पायथन 调试器(भाग 2: पायथन डिबगर (पीडीबी और ब्रेकपॉइंट))

इंटीरियर में एआई के काम में मूल्य कम हो गया है।`breakpoint()`,即可交互式检查张量──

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

进入调试器后, निम्नलिखित आदेश बहुत उपयोगी हैः

- उपयोग `p outputs.shape`检查形状
- उपयोग `p loss.item()`查看 हानि मूल्य
- उपयोग `p torch.isnan(outputs).sum()`统计 NaN 数量
- उपयोग `p model.fc1.weight.grad`检查梯度(ग्रेडिएंट)
- उपयोग `c`继续,用 `q`退出

यही स्थिति है:- केवल संदिग्ध स्थिति में ही रोकना महत्वपूर्ण है।

### 第 3 部分:पायथन 日志(भाग 3:पायथन लॉगिंग)

调试不再只是快速检查时,用日志(लॉगिंग)替代打印语句。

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

दिन志 समय प्रदान、 गंभीर स्तर और फ़ाइल आउटपुट── प्रशिक्षण सुबह 3 बजे विफल होने पर, आपको स्क्रीन पर समाप्त आउटपुट की बजाय, केवल दिनचर्या फ़ाइलों की आवश्यकता होती है──────────

### 第 4 部分:测量代码片段耗时(भाग 4: समय कोड अनुभाग)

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

常见发现: डेटा लोड प्रशिक्षण समय का 60% हिस्सा लेता है। समाधान डेटा लोडर में सेट किया गया है।`num_workers > 0`, बजाय एक तेजी से GPU के लिए एक बदलाव.

### 第 5 部分:cProfile 与 line_profiiler(भाग 5: cProfile and line_profiiler)

हाथ से चलने वाला समय यंत्र अपर्याप्त है

```bash
python -m cProfile -s cumtime train.py
```

यह कुल समय के अनुसार सभी कार्यों को प्रदर्शित करता है।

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

### 第 6 部分:内存分析(भाग 6: स्मृति प्रोफाइलिंग)

#### उपयोग tracemalloc  विश्लेषण CPU 内存(CPU मेमोरी के साथ tracemalloc)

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

#### उपयोग स्मृति_प्रोफाइलर  विश्लेषण CPU 内存(CPU स्मृति के साथ स्मृति_प्रोफाइलर)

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

运行 `python -m memory_profiler your_script.py`, चेक करें प्रत्येक में से एक में उपयोग की मात्रा

#### उपयोग PyTorch  विश्लेषण GPU 显存(PyTorch के साथ GPU मेमोरी)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 (स्मृति से बाहर)

1. 减小批量大小(Batch Size),始终先尝试这个步骤
2. उपयोग `torch.cuda.empty_cache()`释放缓存显存
3. बड़े मध्य परिणाम के लिए, पहले उपयोग करें`del tensor`, पुनः उपयोग `torch.cuda.empty_cache()`
4. प्रयोग混合精度(मिश्रित सटीकता)`torch.cuda.amp`),内存 अधिग्रहण आधे
5. बहुत गहरे मॉडल के लिए प्रयोग किया गया है

### 第 7 部分:常见AI 缺陷及检测方法(भाग 7: आम AI कीड़े और उन्हें कैसे पकड़ें)

#### 形形不匹配(आकार असंगत)

यह सबसे आम दोष हैः मॉडल अपेक्षाएँ`[batch, channels, height, width]`,张量形却是`[batch, features]`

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

एक नमूना बैच को एक बार चलाकर, मॉडल में प्रत्येक आकार में परिवर्तन को सूचीबद्ध किया जा सकता है।

#### NaN 损失(NaN हानि)

NaN 损失说明某处数值计算失控──常见原因:

- 学习率(शिक्षा दर) अति उच्च
- स्वनिर्धारित हानि फ़ंक्शन में से विभाजित करने के लिए शून्य
- शून्य या नकारात्मक संख्या के लिए
- 循环神经网络(आवर्ती तंत्रिका नेटवर्क,RNN) 中发生梯度爆炸(स्फोट ग्रेडिएंट)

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

#### डाटा लीक (Data Leakage)

模型在测试集上达到99% 准确率, यह गलत लगता है, लेकिन यह एक कमी है।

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

समय लीक (Temporal Leakage): उपयोग भविष्य डेटा पूर्वानुमान अतीत।

#### 设备错误(गलत डिवाइस)

                                                                                                                                                                                                                                                              

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:टेन्सरबोर्ड 基础(भाग 8:टेन्सरबोर्ड मूल बातें)

TensorBoard  प्रदर्शन प्रशिक्षण के भीतर स्थिति समय के साथ परिवर्तन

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

- **损失不下降**: सीखने की दर बहुत कम, या मॉडल संरचना में समस्याएं हैं
- **损失剧烈振荡**: सीखने की दर बहुत अधिक
- **损失变为 NaN**:数值不稳定(संख्यात्मक अस्थिरता),参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(ओवरफिटिंग)
- **权重直方图收缩到零附近**:梯度消失 (अदृश्य हो रहा है)
- **梯度直方图数值暴涨**: आवश्यक है梯度 कटौती

### 第 9 部分:VS Code 调试器(भाग 9: VS Code Debugger)

करने के लिए बातचीत करने के लिए, उपयोग करें`launch.json`配置 VS कोड:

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

点击代码左边设置断点(Breakpoint) ――使用变量(变量)面板检查张量属性──调试控制台(Debug Console) आपको निष्पादन प्रक्रिया में किसी भी Python अभिव्यक्ति में चलने की अनुमति देता है──

यह एक चरण के लिए उपयुक्त है डेटा पूर्व प्रसंस्करण प्रवाह (Data Preprocessing Pipeline), प्रत्येक परिवर्तन को एक-एक करके देखें।

## 实际应用(इसे उपयोग करें)

निम्नलिखित प्रसंस्करण प्रक्रिया में अधिकांश एआई त्रुटियों का पता लगाया जा सकता हैः

1. **训练前**: नमूना मात्रा में परिचालन`check_shapes`, अपेक्षित आय एवं निर्यात आयामों की पुष्टि करें।
2. **前 10 步**: हानि, उत्पादन और उपयोग के लिए`debug_print`, पुष्टि नहीं NaN, तथा संख्यात्मक मूल्य सीमा उचित है
3. **训练期间**: रिकॉर्ड हानि, सीखने की दर और डिग्री के स्तर पर संख्या, TensorBoard के साथ दृश्यता
4. **出现故障时**: 失败位置加入 `breakpoint()`,交互式检查张量──
5. **性能方面**:分别测量数据加载、前向传播(前进通过) और反向传播(后进通过) का खपत समय── यदि ओओएम के करीब हो, तो内存 खपत का विश्लेषण करें──

## 交付成果(जहाज यह)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt) 

## 练习(अनुশীলन)

1. 运行 `debug_tools.py`,逐段阅读输出──修改示范模型引入 NaN(提示:在前向传播中除以零),观察检测器如何发现它──
2. उपयोग `cProfile`分析 प्रशिक्षण चक्र, सबसे धीमी फ़ंक्शन को ढूंढें
3. उपयोग `tracemalloc`找出数据加载流水线中分布内存中最多代码行──
4. एक बार के लिए एक सरल प्रशिक्षण के लिए TensorBoard विन्यास, निर्णय मॉडल के लिए उपयुक्त है या नहीं
5. प्रशिक्षण चक्र में उपयोग`breakpoint()`, अभ्यास से调试器提示符检查张量形、设备和梯度值──

### 提示(सूझाव)

**练习 1。**运行 `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`और प्रत्येक प्रदर्शन समारोह के आउटपुट को पढ़ें.`demo_nan_detection`मध्य मॉडल ने इसके आउटपुट को शून्य से अलग होने की स्थिति में पुनः चालू करने में मदद की;`detect_nan`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

**练习 2。**उपयोग `python -m cProfile -s cumtime your_script.py`运行循环, या उपयोग `cProfile.Profile()`包裹它──查看 `cumtime`列 के पहले कुछ पंक्तियों में से; उनमें से आप अपने स्वयं के कोड में हैं और सबसे अधिक समय लेने वाली फ़ंक्शन सबसे धीमी बोतल है──

**练习 3。**参照 `demo_memory_tracking`, डेटा लोड कोड पूर्व调用 `tracemalloc.start()`, लोड होने के बाद इस्तेमाल किया`tracemalloc.take_snapshot()`打印 `snapshot.statistics("lineno")[:5]`; प्रथम पंक्ति में सबसे अधिक फाइलें एवं संख्याएँ प्रदर्शित की जाती हैं।

**练习 4。**प्रत्येक युग में उपयोग`SummaryWriter` रिकॉर्ड प्रशिक्षण हानि और सत्यापन हानि, फिर चलाने `tensorboard --logdir=runs` यदि प्रशिक्षण हानि लगातार घटती है और सत्यापन हानि उल्टा बढ़ जाती है, तो मॉडल अति अनुकूलित हुआ है

**练习 5。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `loss.backward()`后插入 `breakpoint()`और काम कर रहा था।`(Pdb)`提示符下打印 `x.shape``x.device`和 `next(model.parameters()).grad`, फिर इनपुट `c` अगले चरण तक निष्पादन जारी रखें
