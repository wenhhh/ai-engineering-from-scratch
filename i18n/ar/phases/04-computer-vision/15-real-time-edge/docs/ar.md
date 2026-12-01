# 实时视觉:边缘部署(رؤية في الوقت الحقيقي  نشر الحافة)

>  كيفية تحقيق المعدل الدقيق إلى 90%، على أجهزة ذاكرة إحتفظية 2 جيجابايت فقط، وتعمل على 30  في الثانية.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- قياس أي PyTorch  نموذج التفكير التأخير  القيمة القصوى الاحتياطي والإنتشال، ومعرفة وزن حركة النقاط  العنصر والالتأخير
- استخدام PyTorch  التدريب بعد تقييم سيُقيّم النموذج البصري إلى INT8,并验证准确率损失 < 1%
- 导出为 ONNX,使用 ONNX Runtime 或 TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny أو MobileViT

## مشكلة (المشكلة)

النموذج البصري في التدريب هو浮点计算大户:100M 参数، في كل مرة إلى الأمام على الانتشار 10 GFLOPs,2GB 显存――手机、载车信息娱乐机、工业相机或无人机都容不下

ثلاثة مشاريع تدريبية تحمل معظم العمل: نموذج اختيار، أي نفس المخطط التدريب مع بنية أصغر؛ قياس، أي باستخدام INT8 بدل FP32; إقتراحات عملية، بما في ذلك ONNX Runtime、TensorRT、Core ML、TFLite。 إختيارها، تحدد النتائج هي عرض على محطة العمل، أو يمكن تسليمها على 30 دولار في محمولات الأجهزة.

هذا الدروس يبدأ في إنشاء قواعد القياس، لأن القياس غير ممكن، لا يمكن تحسينه، ثم يعرض كل منهما مرة أخرى.

## مفهوم (المفهوم)

### 三项预算 (الموازنة الثلاثة)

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

- **延迟（Latency）**:p50、p95、p99── فقط تقرير p50(أو متوسط القيمة) سوف تغطي على النظام الحقيقي
- **峰值内存（Peak memory）**: أكبر قيمة تظهر في عملية التشغيل، وليس متوسط مستقر.
- **功率与能耗（Power / energy）**: كمية الميزات المستخدمة في استخدام الكهرباء / جنرال إلكتروني

يعتمد قرارات التنفيذ على النموذج والتأخير والذاكرة والعدد الدقيق في النسب. يجب قياس كل وحدة على جهاز الهدف وليس على محطة العمل.

### 测量规范(تدريب القياس)

يجب أن يتبع كل تحليل للقواعد الثلاثة:

1. 测量前,用 5-10 مرات افتراضية**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) سيقود إلى عدم تمثيل الأرقام الأولية──
2. في حسابات المكونات`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到是内核分发,而不是内核执行──
3. سوف**输入尺寸固定（Fix input sizes）**لإنتاج التوصل إلى التوصل إلى التأجيل 224 × 224 ليس يساوي تأجيل 512 × 512

### استخدام浮点运算量作近似指标(FLOPs كوكب)

浮点运算量 (浮点运算量) ((FLOPs) يشار إلى عدد عمليات浮点 في كل محاولة من التفكير ، وهو منخفض في التكلفة و لا علاقة له بالمعدات مؤشر التأخير القريب.

原则:架构搜索使用FLOPs,部署决策使用设备实测延迟──

### 一段话理解量化 ((تعريف في فقرة واحدة)

将 32 位浮点(FP32) الوزن والتحريك استبدال ل 8 位整数(INT8)。模型大小缩小4倍,内存带宽需求减少4倍, في دعم INT8 内核硬件计算开销减少 2-4 倍,包括所有现代移动片系统(系统在芯片,SoC) مع带 Tensor Core NVIDIA GPU──训练后静态化在视觉任务上的准确率损失通常为0.1-1 百分点──

类型:

- **动态量化（Dynamic）**: حق الوزن لـ INT8, تحريك استخدام浮点计算──简单,但加速有限──
- **静态量化，训练后（Static, post-training）**: قياس الوزن، ومستخدمة مجموعة صغيرة من المهارات
- **量化感知训练（Quantisation-Aware Training，QAT）**: التدريب عند تقييم الموديل، دعم دراسة الموديل تتكيف مع تقييم الموديل.

بالنسبة للنظر، الحصول على 95% من المكاسب من 5٪ من حجم العمل بعد التدريب.

### 剪枝与蒸(القطع والتحلية)

- **剪枝（Pruning）**: تحويل الوزن غير المهم، وفقاً للقيمة الحكمية، أو تحويل الممرات، أي التنفيذات المهيكلية.
- **蒸馏（Distillation）**: تدريب نموذج الطلاب الصغار المثلي على نموذج المعلم الكبير غير المحدد النتائج ((لوجيتس)  عادة ما يمكن استعادة معظم خسائر نموذج التخفيض، هو الطريقة القياسية للإنتاج على الحافة نموذج‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 推理运行时(أوقات تشغيل الاستنتاج)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, فقط للاستخدام في التطوير
- **TorchScript**: الخطة القديمة، تم`torch.compile`مع ONNX 导出取代。
- **ONNX Runtime**: 中立运行时──CPU、CUDA、CoreML、TensorRT、OpenVINO 都有ONNX 执行提供程序(Provider) ∼从这里开始──
- **TensorRT**:NVIDIA 编译器,在NVIDIA GPU,包括工作站与Jetson 上延迟最佳──可与ONNX Runtime 集成,也可独立使用──
- **Core ML**: أبل iOS / macOS 运行时,需要 `.mlmodel`أو`.mlpackage`.
- **TFLite**:Google Android/ARM 运行时,需要 `.tflite`.
- **OpenVINO**:Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU)`.xml`+ `.bin`.

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时。ONNX 是通用交换语言。

### 边缘架构选择(متقطب معمارة الحافة)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

إلا إذا كان هناك سبب واضح، وإلا فإن الكمية كلها تُعدّل إلى INT8

```figure
cnn-param-count
```

## 动手构建(بنيها)

### 第 1 步:正确测量延迟(خطوة 1: قياس التأخير بشكل صحيح)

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

预热、同步,并使用 `time.perf_counter()` تقرير %位数، وليس مجرد متوسط القيمة

### 第2 步:参数与浮点运算量(خطوة 2: حسابات المعلمات و FLOP)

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

实际项目使用 `fvcore.nn.FlopCountAnalysis`أو`ptflops`، يمكنها أن تتعامل بشكل صحيح مع كل أنواع الطواقم.

### 第3 步: training后静态量化(الخطوة 3: كمية ثابتة بعد التدريب)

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

ثلاث خطوات: التكوين  التجهيز  استخدام المعلومات الحقيقية  تحويل  التكامل والقياس `Conv -> BN -> ReLU`-> `ConvBnReLU`، من`torch.ao.quantization.fuse_modules`处理‬

### 第 4 步:导出为 ONNX(خطوة 4: تصدير إلى ONNX)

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

`opset_version=17`هو 2026 سنة مستقرة المفروضة.`dynamic_axes`يسمح بجميع الكميات الكبيرة للعمل على النظام

### 第5 步:基准测试与方案比较 (الخطوة 5: تحديد النظام المقياسي ومقارنة)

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

على`resnet50`.`efficientnet_v2_s`.`convnext_tiny`运行相同函数,即可获得部署决策所需的比率表

## 实际使用(استعمل ذلك)

تكنولوجيا النمو عادة ما يتم اختصارها إلى ثلاثة طرق:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, استخدام CPU أو CUDA 执行提供程序──最简单, للعملية الأكثر كفاية──
- **NVIDIA 边缘端（Jetson、GPU 服务器）**:PyTorch -> ONNX -> TensorRT──延迟最佳,工程投入最大──
- **移动端（Mobile）**:PyTorch -> ONNX -> Core ML(iOS) أو TFLite(Android)

测量时،`torch-tb-profiler`.`nvprof`- لا ، لا`nsys`و أدوات macOS  تقدم طبقة تلقائية`benchmark_app`(OpenVINO) مع `trtexec`(تنسور ريت) تقدم نتائج قياس مستقلة

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-edge-deployment-planner.md`: وفقاً للاتفاقية المتعلقة بالجهاز المستهدف والخدمة المتأخرة (SLA) ، اختيار المخططات الرئيسية والحجم والحذرات في الوقت الذي يتم فيه التنفيذ.
- `outputs/skill-latency-profiler.md`: كتابة مهارات الكتب الكاملة, تتضمن التوقيت, التواصل, المئة, النسبة, وتتبع الذاكرة

## 练习(تمارين)

1. **（简单）**في CPU على 224x224  قياس `resnet18`.`mobilenet_v3_small`.`efficientnet_v2_s`.`convnext_tiny`تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب: تعقب:
2. **（中等）**على`mobilenet_v3_small`التطبيقات التدريبات بعد الحد الحالي: تقرير FP32 مع INT8 تأخير، وتخفيضات CIFAR-10 أو تقريرات مشابهة على مجموعة البيانات
3. **（困难）**ستعمل`convnext_tiny`导出为 ONNX,使用 `onnxruntime`مع`CPUExecutionProvider`运行, مقارنة تأخيرها مع PyTorch 即时执行基线──找出 ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (توسيع المكونات)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): استخدام h-سويش مع التحفيزات الضغط
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/) كيفية تحقيق حجم الإحصاءات في النشاط العملي
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): قياسات التطبيقات التطبيقات التطبيقات
