# 实时视觉:边缘部署(بیننده زمان واقعی  افق افق)

> حدائق استدلال می کند که چگونه یک مدل با نرخ دقت 90٪، در دستگاه های دارای حافظه داخلی 2 GB به طور متوسط 30٪ در هر ثانیه اجرا می شود.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 学习目标 (هدف های یادگیری)

-  اندازه گیری هرچیزی از مدل PyTorch  نظریه تاخیر                                                                                                                                                                                                                                                       
- استفاده از PyTorch  آموزش بعد از اندازه گیری مدل تصویری به INT8 اندازه گیری می شود، و میزان دقت را از دست می دهد < 1٪
- 导出为 ONNX,使用 ONNX Runtime یا TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny یا MobileViT

## 问题(مشکل)

مدل ویدئویی در زمان آموزش:浮点计算大户:100M 参数، هر بار پیش به جلو گسترش 10 GFLOPs,2 GB 显存――手机、载信息娱乐机、工业相机或无人机都容不下

سه برنامه تنظیم کننده بیشتر کار را انجام می دهند: مدل انتخاب، یعنی همان برنامه آموزشی با ساختارهای کوچکتر؛ مقداری سازی، یعنی با استفاده از INT8  جایگزین FP32؛ پیشنهادات در زمان اجرا، از جمله ONNX Runtime、TensorRT、Core ML、TFLite.

در این درس ابتدا اصول اندازه گیری را ایجاد کنید، زیرا اندازه گیری نمی تواند بهینه سازی شود، سپس به طور تدریجی این سه تنظیم را معرفی کنید. هدف این نیست که در تمام حاشیه های کار یادگیری باشد، بلکه این است که بدانید چه وسیله ای وجود دارد و چگونه اثر واقعی هر وسیله را تأیید کنید.

## مفهوم

### 三项预算 (تین بودجه)

```mermaid
flowchart LR
    M["模型"] --> LAT["延迟<br/>每张图像的毫秒数"]
    M --> MEM["内存<br/>峰值 MB"]
    M --> PWR["能耗<br/>每次推理的毫焦耳数"]

    LAT --> SHIP["交付 / 不交付<br/>决策"]
    MEM --> SHIP
    PWR --> SHIP

    style LAT fill:#fecaca,stroke:#dc2626
    style MEM fill:#fef3c7,stroke:#d97706
    style PWR fill:#dbeafe,stroke:#2563eb
```

- **延迟（Latency）**:p50、p95、p99。 فقط گزارش p50(یا متوسط) می تواند به عملکردهای مهم سیستم زمان واقعی پرداخته شود。
- **峰值内存（Peak memory）**: حداکثر ارزش در جریان دستگاه، و نه متوسط پایدار.
- **功率与能耗（Power / energy）**: تعداد میلی焦耳 از مصرف دستگاه های باتری در هر زمان تخمین زده شده.

边缘部署 تصمیم گیری بر اساس مدل 延迟 内存 准确率                                                                                                                                                                                                                                                     

### 测量规范(تضابطه اندازه گیری)

هر تحلیل عملکرد حاشیه باید به سه قاعده عمل کند:

1. 测量前,用5-10 次虚拟输入前向传播**预热（Warm up）**مدل:::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
2. در زمان حسابداري`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到的是内核分发,而不是内核执行──
3. میخوام**输入尺寸固定（Fix input sizes）**برای تولید رزولوشن٬ ۲۲۴×۲۲۴ تاخیر با ۵۱۲×۵۱۲ تاخیر نیست٬

### استفاده از浮点运算量作近似指标(FLOPs به عنوان یک نماینده)

浮点运算量 (浮点运算量) (FLOPs) به معنای عملیات浮点 در هر فرضیه است، که هزینه پایین و با دستگاه های غیر مرتبط با تاخیر نزدیک است.

原则: معماری جستجو با استفاده از FLOPs,部署决策使用设备实测延迟──

### 一段话理解量化 ((بعد از حد یک پاراگراف)

برای این مدل، حجم و ظرفیت ظرفیت 32 بایت (FP32) را به 8 بایت کل عدد (INT8) تبدیل کنید. برای این مدل، حجم و ظرفیت 4 برابر کاهش می یابد. برای این مدل، نیاز به ظرفیت 4 برابر کاهش می یابد. برای این مدل، قیمت و قیمت تمام دستگاه های موبایل (System on Chip، SoC) و NVIDIA GPUs با Tensor Core کاهش می یابد.

类型:

- **动态量化（Dynamic）**: حق وزن گذاری برای INT8، فعال کردن استفاده از浮点计算―― ساده، اما سرعت محدود――
- **静态量化，训练后（Static, post-training）**: اندازه گیری وزن، و استفاده از کوچک
- **量化感知训练（Quantisation-Aware Training，QAT）**: آموزش زمان شبیه سازی، اجازه دهید مدل学会适应量化―― درست بودن نرخ بهترین است، اما نیاز به برچسب داده ها――

برای مشاهده، استفاده از ۵٪ از حجم کار، ۹۵٪ از سود حاصل می شود.

### 剪枝与蒸(پرنینگ و نشت کردن)

- **剪枝（Pruning）**: حذف وزن غیر مهم، بر اساس ارزش قضاوت، یا حذف مسیر، یعنی شاخه های ساختاری، مناسب برای مدل های دگرگون، برای نقش ساختاری که قبلاً نزدیک شده اند، کوچکتر است.
- **蒸馏（Distillation）**: آموزش مدل دانش آموزان کوچک شبیه سازی مدل معلم بزرگ نمره های غیرمنطقی شده (Logits)  معمولا می تواند بخش عمده ای از از دست دادن مدل کوچک را به دست آورد، این روش استاندارد مدل تولید است.

### 推理运行时(زمان اجرا نتیجه گیری)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, فقط برای توسعه استفاده می شود.
- **TorchScript**: old方案, already been`torch.compile`با اونکس 导出取代
- **ONNX Runtime**: 中立运行时──CPU、CUDA、CoreML、TensorRT、OpenVINO 都有ONNX 执行提供程序(Provider) ∼ از اینجا شروع کنید。
- **TensorRT**NVIDIA 编译器, در NVIDIA GPU, شامل工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**: اپل iOS / macOS 运行时,需要 `.mlmodel`یا`.mlpackage`
- **TFLite**: اندروید/آرم گوگل 运行时,需要 `.tflite`
- **OpenVINO**:Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) 运行时,需要 `.xml`+ `.bin`

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时。ONNX 是通用交换语言。

### 边缘架构选择(خزنده معماری کناری)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

جز اینکه دلیل مشخصی وجود داشته باشد، در غیر این صورت همه ی آن ها به عنوان INT8

```figure
cnn-param-count
```

## 动手构建(بنیاد آن)

### 第 1 步:正确测量延迟( مرحله 1: دقت در اندازه گیری تاخیر)

```python
import time
import torch

def measure_latency(model, input_shape, device="cpu", warmup=10, iters=50):
    model = model.to(device).eval()
    x = torch.randn(input_shape, device=device)
    with torch.no_grad():
        for _ in range(warmup):
            model(x)
        if device == "cuda":
            torch.cuda.synchronize()
        times = []
        for _ in range(iters):
            if device == "cuda":
                torch.cuda.synchronize()
            t0 = time.perf_counter()
            model(x)
            if device == "cuda":
                torch.cuda.synchronize()
            times.append((time.perf_counter() - t0) * 1000)
    times.sort()
    return {
        "p50_ms": times[len(times) // 2],
        "p95_ms": times[int(len(times) * 0.95)],
        "p99_ms": times[int(len(times) * 0.99)],
        "mean_ms": sum(times) / len(times),
    }
```

预热、同步,并使用 `time.perf_counter()` گزارش %位数، نه فقط متوسط

### 第2 步:参数与浮点运算量( مرحله 2: شمارش پارامتر و FLOP)

```python
def parameter_count(model):
    return sum(p.numel() for p in model.parameters())

def flops_estimate(model, input_shape):
    """
    Rough FLOP count for a conv/linear-only model. For production use `fvcore` or `ptflops`.
    """
    total = 0
    def conv_hook(m, inp, out):
        nonlocal total
        c_out, c_in, kh, kw = m.weight.shape
        h, w = out.shape[-2:]
        total += 2 * c_in * c_out * kh * kw * h * w
    def linear_hook(m, inp, out):
        nonlocal total
        total += 2 * m.in_features * m.out_features
    hooks = []
    for m in model.modules():
        if isinstance(m, torch.nn.Conv2d):
            hooks.append(m.register_forward_hook(conv_hook))
        elif isinstance(m, torch.nn.Linear):
            hooks.append(m.register_forward_hook(linear_hook))
    model.eval()
    with torch.no_grad():
        model(torch.randn(input_shape))
    for h in hooks:
        h.remove()
    return total
```

实际项目使用 `fvcore.nn.FlopCountAnalysis`یا`ptflops`، آنها می توانند به طور درست با هر نوع از ماژول ها کار کنند.

### 第3 步: آموزش后静态量化( مرحله 3: بعد از آموزش، اندازه گیری جامد)

```python
def quantise_ptq(model, calibration_loader, backend="x86"):
    import torch.ao.quantization as tq
    model = model.eval().cpu()
    model.qconfig = tq.get_default_qconfig(backend)
    tq.prepare(model, inplace=True)
    with torch.no_grad():
        for x, _ in calibration_loader:
            model(x)
    tq.convert(model, inplace=True)
    return model
```

سه مرحله:配置、 آماده شدن(插入观察器) 、 با استفاده از واقعی داده校准、转换(融合与量化)`Conv -> BN -> ReLU`-> `ConvBnReLU`، از`torch.ao.quantization.fuse_modules`处理♪

### 第4 步:导出为 ONNX( مرحله 4: صادرات به ONNX)

```python
def export_onnx(model, sample_input, path="model.onnx"):
    model = model.eval()
    torch.onnx.export(
        model,
        sample_input,
        path,
        input_names=["input"],
        output_names=["output"],
        dynamic_axes={"input": {0: "batch"}, "output": {0: "batch"}},
        opset_version=17,
    )
    return path
```

`opset_version=17`این ارزش ثابت سال 2026 است.`dynamic_axes`اجازه دادن به هر کليک از آن ها

### 第5 步:基准测试与方案比较 (پایۀ 5: سیستم های معیاری و مقایسه)

```python
import torch.nn as nn
from torchvision.models import mobilenet_v3_small

def compare_regimes():
    model = mobilenet_v3_small(weights=None, num_classes=10)
    params = parameter_count(model)
    flops = flops_estimate(model, (1, 3, 224, 224))
    lat_fp32 = measure_latency(model, (1, 3, 224, 224), device="cpu")
    print(f"FP32 MobileNetV3-Small: {params:,} params  {flops/1e9:.2f} GFLOPs  "
          f"p50={lat_fp32['p50_ms']:.2f}ms  p95={lat_fp32['p95_ms']:.2f}ms")
```

برای`resnet50``efficientnet_v2_s``convnext_tiny`运行相同函数,即可获得部署决策所需的对比表

## 实际使用(استفاده کنید)

تولید فناوری معمولا به سه روش تقسیم می شود:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, با استفاده از CPU یا CUDA 执行提供程序──最简单,对大多数情况已经足够──
- **NVIDIA 边缘端（Jetson、GPU 服务器）**:PyTorch -> ONNX -> TensorRT──延迟最佳,工程投入最大──
- **移动端（Mobile）**:PyTorch -> ONNX -> Core ML(iOS) یا TFLite(Android)

测量时`torch-tb-profiler``nvprof`-`nsys`و macOS Instruments  ارائه به صورت مشخص`benchmark_app`(OpenVINO) با`trtexec`(TensorRT) ارائه می دهد حکم مستقل و نتایج اندازه گیری

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-edge-deployment-planner.md`بر اساس توافقنامه سطح خدمات (SLA) ، انتخاب اصلی، استراتژی و راهبرد های اندازه گیری و راه اندازی
- `outputs/skill-latency-profiler.md`: مهارت های نوشتن کامل delay基准脚本, حاوی پیش بینی, همایش, درصد و ردیابی حافظه

## تمرینات

1. **（简单）**در CPU بالا با اندازه گیری 224x224 `resnet18``mobilenet_v3_small``efficientnet_v2_s``convnext_tiny`延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延迟 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误 延误
2. **（中等）**برای`mobilenet_v3_small`应用训练后静态量化―― گزارش FP32 با INT8 延迟، و در CIFAR-10 یا مشابه در مجموعه داده ها گزارش میزان دقت از دست دادن
3. **（困难）**.`convnext_tiny`导出为 ONNX,使用 `onnxruntime`با`CPUExecutionProvider`运行, مقایسه تاخیر آن با PyTorch 即时执行基线―― پیدا کردن ONNX Runtime 首次更快的层,并解释原因――

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 延迟（Latency） | “有多快” | 从输入到输出的时间，用 p50/p95/p99 百分位数而非均值表示 |
| 浮点运算量（FLOPs） | “模型大小” | 每次前向传播的浮点操作数，粗略反映计算成本 |
| INT8 量化（INT8 quantisation） | “8 位” | 用 8 位整数替换 FP32 权重与激活，约缩小 4 倍、加速 2-4 倍 |
| 训练后量化（Post-Training Quantisation，PTQ） | “训练完再量化” | 不重新训练，直接量化已训练模型，简单且通常足够 |
| 量化感知训练（Quantisation-Aware Training，QAT） | “训练时考虑量化” | 训练时模拟量化，准确率最佳，需要有标签数据 |
| 开放神经网络交换格式（Open Neural Network Exchange，ONNX） | “中立格式” | 所有主流推理运行时支持的模型交换格式 |
| TensorRT | “NVIDIA 编译器” | 将 ONNX 编译为针对 NVIDIA GPU 优化的引擎 |
| 蒸馏（Distillation） | “教师 -> 学生” | 训练小模型模仿大模型的未归一化得分，恢复大部分损失的准确率 |

## 延伸阅读( ادامه مطلب)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (توسع مقیاس مرکب)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): استفاده از h-swish و فشار تحریک (Squeeze-and-Excitation)
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/) چگونه در جریان عملیات به میزان تولید گزارشات مقالات برسید
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): اندازه گیری, بهینه سازی, اجرای ارائه انتخاب برنامه
