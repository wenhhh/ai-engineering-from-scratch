# 实时视觉:边缘部署 (实时视觉)

> 边缘推理研究如何使准确率为90%的模型,在只有2GB内存设备上运行每秒30――每百分点的准确率都应与毫秒级延迟进行权衡――

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 测量任意Pytorch 模型的推理延迟、峰值内存和吞吐量,并理解浮点运算量、参数和延迟的权衡
- 使用 PyTorch 训练后量化将视觉模型量化为INT8,并验证准确率损失 < 1%
- 导出为 ONNX,使用 ONNX 运行时间或 TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择移动网V3、EfficientNet-Lite、ConvNeXt-Tiny 或移动ViT

## 问题问题问题

训练时的视觉模型是浮点计算大户:100M参数,每次前向传播10GFLOP,2GB显存储――手机、车载信息娱乐机、工业机或无人机都容不下这样的开销――交付视觉系统意味着在缩小的预算中完成相同的预测――

三个调节项目承担大部分工作:模型选择,即同样的训练方案配更小架构;量化,即使用INT8 替代FP32;推理运行时,包括ONNX运行时间、TensorRT、Core ML、TFLite──把它们选用,决定结果是工作站上的演示,还是可以在30美元相机模组上交付的产品──

本课程首先建立测量规范,因为无法测量就无法优化,再逐步介绍这三个调节.

## 概念:概念

### 三项预算 (三项预算)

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

- **延迟（Latency）**仅报告 p50(或平均值) 将掩盖对实时系统的重要尾部行为.
- **峰值内存（Peak memory）**设备运行中出现的最大值,而不是稳定的平均值.
- **功率与能耗（Power / energy）**电池设备每次推理消耗的毫焦耳数量.

边缘部署决策是基于模型,延迟,内存,准确率的比率表.

### 测量规范(测量纪律)

每次边缘性能分析都应遵循三条规则:

1. 测量前,用5-10次虚拟输入前向传播**预热（Warm up）**模型──冷缓存与即时编译──JIT) 将导致最初的数字不具代表性──
2. 在计时代码块前后使用`torch.cuda.synchronize()` **同步（Synchronise）**工作负载.否则测到是内核分发,而不是内核执行.
3. 们**输入尺寸固定（Fix input sizes）**为生产分辨率──224x224 的延迟不等于512x512 的延迟──

### 用浮点运算量作近似指标 (FLOP作为代理)

浮点运算量 (浮点运算量) 指每次推理的浮点运算数,是成本低且与设备无关的延迟近似指标. 它适合架构比较,但将其视为实际耗时会误导.

原则:架构搜索使用FLOP,部署决策使用设备实测延迟──

### 一段话理解量化 (在一段落中量化)

将32位浮点(FP32)权重与激活替换为8位整数(INT8);;模型大小缩小4倍,内存带宽需求减少4倍,在支持INT8内核硬件上的计算开销减少2~4倍,包括所有现代移动片系统(系统在芯片,SoC) 和带光芯的NVIDIA GPU──训练后静态化在视觉任务上的准确率损失通常为0.1-1百分点──

类型:

- **动态量化（Dynamic）**权重量化为INT8,激活使用浮点计算――简单,但加速有限――
- **静态量化，训练后（Static, post-training）**量化权重,并使用小型校准集校准激活范围.
- **量化感知训练（Quantisation-Aware Training，QAT）**模型学会适应量化――准确率最好,但需要有标签数据――

对于视觉,训练后静态量化使用5%的工作量获得95%的收益.

### 剪枝与蒸 (造和蒸)

- **剪枝（Pruning）**移除不重要的权重,按幅值判断,或移除通道,即结构化剪枝.
- **蒸馏（Distillation）**训练小学生模型模仿大师模型的未归化分数 (Logits) :通常可以恢复缩小模型损失的大部分准确率,是生产边缘模型的标准方法.

### 推理运行时(推理运行时间)

- **PyTorch 即时执行（Eager）**慢,不适合部署,仅用于开发.
- **TorchScript**旧方案已被批准`torch.compile`导出取代:
- **ONNX Runtime**通过网络运行,我们可以通过网络运行,并将其运行.
- **TensorRT**编译器,在NVIDIA GPU,包括工作站与Jetson 上延迟最佳──可与ONNX运行时间集成,也可独立使用──
- **Core ML**果的iOS/macOS运行时,需要`.mlmodel`或`.mlpackage`,我知道.
- **TFLite**谷歌的Android/ARM运行时,需要`.tflite`,我知道.
- **OpenVINO**智能 面向 CPU / 视觉处理单元`.xml`其他`.bin`,我知道.

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时――ONNX 是通用交换语言――

### 边缘架构选择 (Edge建筑选手)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

除非有明确理由,否则全部量化为INT8──

```figure
cnn-param-count
```

## 动手构建(建造它)

### 第1步:正确测量延迟(第一步:正确测量延迟)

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

预热、同步,并使用 `time.perf_counter()`〇报告百分位数,而不是仅仅平均值.

### 第2步:参数与浮点运算量 (第2步:参数和FLOP计数)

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

实际项目使用`fvcore.nn.FlopCountAnalysis`或`ptflops`它们可以正确处理各种模块.

### 第3步:训练后静态量化(步骤3:训练后的静态量化)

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

三步:配置、准备(插入观察器) 、用真实数据校准、转换(融合与量化) 要求先融合模型,即`Conv -> BN -> ReLU`其他`ConvBnReLU`通过`torch.ao.quantization.fuse_modules`处理.

### 第4步:导出为ONNX(第四步:出口到ONNX)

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

`opset_version=17`据了解,`dynamic_axes`允许随量运行 ONNX 模型──

### 第5步:基准测试与方案比较 (第5步:基准测试与方案比较)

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

对于`resnet50`,我知道.`efficientnet_v2_s`,我知道.`convnext_tiny`运行相同的函数,即可获得部署决策所需的比率表.

## 实际使用(使用它)

生产技术通常归结为三条路径之一:

- **网页 / 无服务器（Web / serverless）**操作时间,使用CPU或CUDA 执行提供程序.
- **NVIDIA 边缘端（Jetson、GPU 服务器）**电器:PyTorch -> ONNX -> 电压RT──延迟最佳,工程投入最大──
- **移动端（Mobile）**果版:PyTorch -> ONNX -> 核心ML(iOS) 或 TFLite(Android) ⋅导出前量化──

测量时,`torch-tb-profiler`,我知道.`nvprof`现在,`nsys`和 macOS 工具 提供各层明细.`benchmark_app`酒`trtexec`测量结果提供独立命令行测量结果.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-edge-deployment-planner.md`根据目标设备与延迟服务级别协议 (SLA),选择主干,量化策略和运行时的提示词.
- `outputs/skill-latency-profiler.md`编写完整延迟基准脚本的技能,包含预热、同步、百分位数和内存跟踪.

## 练习(练习)

1. **（简单）**在CPU上以224x224测量`resnet18`,我知道.`mobilenet_v3_small`,我知道.`efficientnet_v2_s`,我知道.`convnext_tiny`报告表格,找出每毫秒准确率表现最佳架构.
2. **（中等）**对于`mobilenet_v3_small`应用训练后静态量化――报告FP32与INT8 延迟,并留下的CIFAR-10或类似数据集报告准确率损失――
3. **（困难）**将`convnext_tiny`导出为 ONNX,使用 `onnxruntime`与`CPUExecutionProvider`运行,比较其延迟与 PyTorch 即时执行基线――找出ONNX运行时间 首次更快的层,并解释原因――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946)复合缩放 (高效架构的复合缩放)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244)采用h-swish与挤压激励的移动优先构
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/) 如何在实际运行中达到论文所报告的吞吐量
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/)量化图优化执行提供程序选择
