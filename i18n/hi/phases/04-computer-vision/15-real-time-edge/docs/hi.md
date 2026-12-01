# 实时视觉:边缘部署(रियल टाइम विजन  एज डिप्लोयमेंट)

> 边缘推理研究 कैसे 90% सटीकता दर को एक मॉडल पर बनाए रखें, जो केवल 2 जीबी के अंदर के उपकरणों पर प्रति सेकंड 30  पर चलती है।

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  मापें किसी भी PyTorch  मॉडल का अनुमान देरी  शिखर मूल्य स्मृति और संचलन, और अवयव बिंदु संचालन गणना  तत्व मात्रा और देरी का वजन समझें
- PyTorch का उपयोग करें  प्रशिक्षण के बाद मापने का विज़ुअल मॉडल INT8 के रूप में मापने का, तथा सत्यापन सटीकता दर हानि < 1%
- 导出为 ONNX,使用 ONNX Runtime或 TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 मोबाइलनेटV3、EfficientNet-Lite、ConvNeXt-Tiny या मोबाइलविट

## 问题(प्रश्न)

 प्रशिक्षण के समय विज़ुअल मॉडल में एक बड़ा खाता है: 100M 参数, प्रति बार अग्रिम दिशा में प्रसारित 10 GFLOPs, 2 GB 显存――手机、载车信息娱乐机、工业相机或无人机都容不下 इस तरह के खर्चा―― वितरण विज़ुअल सिस्टम का अर्थ है कि एक ही अनुमान को 100 गुना कम बजट में पूरा किया जाए――

तीन विन्यास परियोजनाएं अधिकांश कार्य संभालती हैंः मॉडल चयन, यानी समान प्रशिक्षण कार्यक्रम के साथ छोटे संरचना; माप, यानी INT8 के साथ FP32 के प्रतिस्थापन; सुझाव चलाने के दौरान, ONNX रनटाइम सहित TensorRT、 कोर ML、TFLite;; उन्हें चुनने के लिए, परिणाम कार्यस्थल पर प्रदर्शन है, या 30 डॉलर के लिए एक फोटो मॉडल पर वितरित किया जा सकता है के लिए उत्पादों का निर्धारण किया।

इस कक्षा में पहले माप के नियम का निर्माण किया गया है, क्योंकि माप करने में असमर्थता है, इसलिए इसे अनुकूलित नहीं किया जा सकता है, फिर से इन तीनों विनियमनों का परिचय दिया गया है।

## 概念(कन्सेप्ट)

### 三项预算 (तीन बजट)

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

- **延迟（Latency）**:p50、p95、p99── केवल रिपोर्ट p50(या औसत मूल्य) वास्तविक समय प्रणाली के महत्वपूर्ण अंत भाग के व्यवहार को कवर करेगा──
- **峰值内存（Peak memory）**उपकरण संचालन में उत्पन्न होने वाला अधिकतम मूल्य, तथा स्थिर औसत मूल्य नहीं है।
- **功率与能耗（Power / energy）**: पंप उपकरण प्रति अनुमानित खपत की मिलीजोर की संख्या── नियमित उपयोग CPU/GPU उपयोग दर *  समय के रूप में निकटतम संकेतकों──

边缘部署 निर्णय आधार मॉडल 延迟 内存 准确率 अनुपात                                                                                                                                                                                                                                                      

### 测量规范(माप अनुशासन)

प्रत्येक किनारे प्रदर्शन विश्लेषण में तीन नियमों का पालन किया जाना चाहिए:

1. 测量前,用 5-10 बार虚拟输入前向传播**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) से मूल संख्यात्मक प्रतिनिधित्व नहीं होता है──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `torch.cuda.synchronize()` **同步（Synchronise）**जीपीयू 工作负载──否则测到是内核分发,而不是内核执行──
3. होगा**输入尺寸固定（Fix input sizes）** उत्पादन संकल्प हेतु २२४×२२४ का विलंब ५१२×५१२ के विलंब के बराबर नहीं 

### उपयोग浮点运算量作近似指标(FLOPs एक प्रॉक्सी के रूप में)

浮点运算量 (FLOPs) का अर्थ है कि प्रत्येक विचार के लिए एक फ्लोटिंग-पॉइंट ऑपरेशन, जो कि कम लागत का है और उपकरण से संबंधित नहीं है, एक देरी निकटता संकेत है। यह वास्तुकला तुलना के लिए उपयुक्त है, लेकिन इसे वास्तविक समय की खपत के रूप में गलत समझा जाता है।

मूल: संरचना खोज FLOP का उपयोग, डिपॉजिशन निर्णय का उपयोग उपकरण实测延迟──

### 一段话理解量化 (एक पैराग्राफ में मात्रा)

32 बिट्स के लिए स्विच करें। (FP32) 8 बिट्स के लिए स्विच करें। (INT8) । मॉडल का आकार 4 गुना छोटा हो गया है,内存带宽 की मांग 4 गुना कम हुई है।

类型:

- **动态量化（Dynamic）**:权重量化为INT8,激活使用浮点计算――简单,但加速有限――
- **静态量化，训练后（Static, post-training）**: मात्रात्मक भार, तथा लघु परिमाणात्मक संचयन परिमाणात्मक सक्रिय दायरा
- **量化感知训练（Quantisation-Aware Training，QAT）**: प्रशिक्षण समय अनुकरण, अनुकरण अनुकरण, अनुकरण अनुकरण, अनुकरण अनुकरण, अनुकरण अनुकरण अनुकरण, अनुकरण अनुकरण अनुकरण अनुकरण, अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनुकरण अनु अनु अनुकरण अनुकरण अनुकरण अनु अनु अनु अनुकरण अनु अनु अनुकरण अनु अनुकरण अनु अनुकरण अनु अनु अनु अनुकरण अनु अनु अनुकरण अनु अनु अनुकरण अनु अनु अनु अनुकरण अनु अनु अनु अनुकरण अनु अनु अनु अनुकरण अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु अनु

 विजन, ट्रेनिंग के बाद स्टैटिओमोडिकेशन के लिए 5% के काम के साथ 95% का लाभ प्राप्त करना  केवल ट्रेनिंग के बाद क्वांटिओमोडिकेशन (PTQ) के सटीकता दर का नुकसान जब अस्वीकार्य हो, तभी QAT का उपयोग करना 

### 剪枝与蒸(प्रणण और डिस्टिलिशन)

- **剪枝（Pruning）**: हटाना महत्वपूर्ण नहीं है वजन, आकार मूल्य निर्णय, या हटाना मार्ग, अर्थात् संरचनात्मक शाखाएँ, जो कि पहले से ही तंग वास्तुकला के लिए उपयुक्त हैं।
- **蒸馏（Distillation）**: प्रशिक्षण लघु छात्र मॉडल बड़ी शिक्षक मॉडल के अविशिष्ट एकीकरण स्कोर की अनुकरण करना (अवशिष्ट) 

### 推理运行时(निष्कर्ष रनटाइम)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, केवल विकास हेतु प्रयोग किया जाता है
- **TorchScript**: पुराने कार्यक्रम, किया गया `torch.compile`导出取代――
- **ONNX Runtime**:中立运行时──CPU、CUDA、CoreML、TensorRT、OpenVINO सभी में ONNX 执行提供程序(प्रदाता) ∼ यहाँ से शुरू करें。
- **TensorRT**:NVIDIA 编译器, NVIDIA GPU,工作站与 Jetson 上延迟最佳──可与 ONNX रनटाइम 集成,也可独立使用──
- **Core ML**Apple के iOS/macOS 运行时,需要 `.mlmodel`या `.mlpackage`
- **TFLite**गूगल का एंड्रॉइड/एआरएम 运行时,需要 `.tflite`
- **OpenVINO**:Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) के运行时,需要 `.xml`+ `.bin`

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时――ONNX 是通用交换语言――

### 边缘架构选择(अंत वास्तुकला पिकर)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

यदि कोई स्पष्ट कारण नहीं है, तो पूरी मात्रा INT8 हो।

```figure
cnn-param-count
```

## 动手构建(इसे बनाएं)

### 第 1 步:正确测量延迟(चरण 1: सही ढंग से विलंबता मापें)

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

预热、同步,并使用 `time.perf_counter()`%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

### 第 2 步:参数与浮点运算量(चरण 2: पैरामीटर और FLOP गणना)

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

实际项目使用 `fvcore.nn.FlopCountAnalysis`या `ptflops`वे सभी प्रकार के मॉड्यूल को ठीक से संभाल सकते हैं।

### 第 3 步: प्रशिक्षण后静态量化(चरण 3: प्रशिक्षण के बाद स्थैतिक मात्रा)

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

तीन चरण: विन्यास, तैयारी, निरीक्षक में प्रवेश, वास्तविक डेटा का उपयोग करके परिचालन, रूपांतरण, संश्लेषण और परिमाणण`Conv -> BN -> ReLU`-> `ConvBnReLU`, से `torch.ao.quantization.fuse_modules`处理──

### 第 4 步:导出为 ONNX(चरण 4: ONNX को निर्यात)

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

`opset_version=17`यह 2026 के लिए एक आदर्श है।`dynamic_axes`允许以任意批量大小运行 ONNX 模型──

### 第5 步:基准测试与方案比较(चरण 5: बेंचमार्क और तुलना व्यवस्था)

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

`resnet50``efficientnet_v2_s``convnext_tiny`运行相同函数,即可获得部署决策所需的比率表

## 实际使用(इसे उपयोग करें)

उत्पादन तकनीक आमतौर पर तीन मार्गों में से एक में समाहित होती हैः

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX रनटाइम, CPU या CUDA का उपयोग करें 执行提供程序──最简单, बहुसंख्यक परिस्थितियों के लिए पर्याप्त──
- **NVIDIA 边缘端（Jetson、GPU 服务器）**:PyTorch -> ONNX -> TensorRT──延迟最佳,工程投入最大──
- **移动端（Mobile）**:PyTorch -> ONNX -> कोर ML(iOS) या TFLite(Android)

测量时,`torch-tb-profiler``nvprof`/`nsys`和 macOS Instruments  प्रदान करते हैं`benchmark_app`(OpenVINO) के साथ`trtexec`(TensorRT) प्रदान स्वतंत्र आदेश行测量结果──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-edge-deployment-planner.md`: लक्ष्य उपकरण और देरी सेवा स्तर समझौते के अनुसार, सेवा स्तर समझौते, SLA), मुख्य कार्यकर्ताओं का चयन करें, परिमाण रणनीति और परिचालन के समय सुझाव शब्द।
- `outputs/skill-latency-profiler.md`: पूर्ण延迟基准脚本 लिखने की कौशल, जिसमें पूर्व热、同步、百分位数 एवं内存跟踪 शामिल हैं

## 练习(अनुশীলन)

1. **（简单）**CPU पर 224x224 मापने `resnet18``mobilenet_v3_small``efficientnet_v2_s``convnext_tiny`प्रति मिलीसेकंड सटीकता दर पर प्रदर्शन करने के लिए सबसे अच्छा संरचना का पता लगाने के लिए।
2. **（中等）**`mobilenet_v3_small`应用 प्रशिक्षण के बाद स्थिरता माप;+ रिपोर्ट FP32 के साथ INT8 延迟, और छोड़ दिया CIFAR-10 या इसी तरह के डेटासॉसे पर रिपोर्ट सटीकता दर हानि
3. **（困难）**`convnext_tiny`导出为 ONNX,使用 `onnxruntime``CPUExecutionProvider`运行, तुलना इसकी देरी से PyTorch 即时执行基线──找出ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (संयुक्त पैमाने पर)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): h-swish के साथ-साथ挤压激励 (Squeeze-and-Excitation) के मोबाइल प्राथमिकता संरचना का उपयोग
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/)  如何在实际运行中达到论文所报告的吞吐量──
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): मापने, अनुकूलन, निष्पादन प्रदान करने के लिए प्रक्रिया चयन
