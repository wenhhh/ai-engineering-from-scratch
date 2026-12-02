# 实时视觉:边缘部署(Tầm nhìn thời gian thực  Việc triển khai cạnh)

> 边缘推理研究如何让准确率为90%模型,运行在只有2GB内存设备上每秒30.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

-  đo bất kỳ PyTorch  mô hình của suy luận trì hoãn 峰值内存和吞吐量,并理解浮点运算量、参数与延迟的权衡
- Sử dụng PyTorch  luyện tập sau khi định lượng sẽ mô hình hình ảnh định lượng là INT8,并验证准确率损失 < 1%
- 导出为 ONNX, sử dụng ONNX Runtime hoặc TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny hoặc MobileViT

## 问题(Vấn đề)

Mô hình hình học tập là: 1M: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m: 1m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m:m

Ba điều chỉnh dự án chịu trách nhiệm phần lớn công việc: mô hình chọn, tức là cùng một chương trình đào tạo với cấu trúc nhỏ hơn; định lượng, tức là sử dụng INT8 thay thế FP32; suy nghĩ khi chạy, bao gồm ONNX Runtime、TensorRT、Core ML、TFLite;; đưa chúng vào lựa chọn, quyết định kết quả là trình bày trên trạm làm việc, hoặc có thể được giao trên một mô hình máy tính 30 USD.

Bài học này bắt đầu xây dựng quy tắc đo lường, vì không thể đo lường được không thể tối ưu hóa, tiếp tục giới thiệu ba quy tắc này một cách tiến bộ. Mục tiêu không phải là học được tất cả các hoạt động bên lề, mà là biết có những phương tiện, và làm thế nào để xác minh hiệu quả thực tế của mỗi phương tiện.

## 概念(The Concept)

### 三项预算 (Tri ngân sách)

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

- **延迟（Latency）**:p50、p95、p99── chỉ báo p50(hoặc giá trị trung bình) sẽ che giấu các hành vi cuối cùng quan trọng của hệ thống thực tế──
- **峰值内存（Peak memory）**: giá trị lớn nhất xuất hiện trong vận hành thiết bị, thay vì giá trị trung bình ổn định.
- **功率与能耗（Power / energy）**Số lượng điện tử sử dụng mỗi lần sử dụng:

边缘部署 dựa trên các quyết định của mô hình, độ trì hoãn, bộ nhớ, tỷ lệ tương đương chính xác.

### 测量规范(Phân tích đo lường)

Mỗi phân tích hiệu suất cạnh tranh đều phải tuân thủ ba quy tắc:

1. 测量前, dùng 5-10 lần ảo nhập trước**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) sẽ dẫn đến số không có đại diện chính thức──
2. Trong thời gian sử dụng`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到 là内核分发, chứ không phải là内核执行──
3. sẽ**输入尺寸固定（Fix input sizes）**Để sản xuất phân giải: 224x224 của độ chậm không bằng với 512x512 của độ chậm.

### Użu浮点运算量作近似指标(FLOPs như là một đại diện)

Phân tích vận hành điểm nổi (FLOPs) chỉ số vận hành điểm nổi mỗi lần được suy đoán, là chi phí thấp và không liên quan đến thiết bị chậm trễ gần như chỉ số. Nó phù hợp với so sánh cấu trúc, nhưng được coi là một sai lầm thực tế.

原则: cấu trúc tìm kiếm sử dụng FLOP,部署决策使用设备实测延迟──

### 一段话理解量化(Quantization trong một đoạn)

将 32 位浮点(FP32) trọng lượng và kích hoạt thay thế thành 8 位整数(INT8);; mô hình kích thước giảm 4 lần, nhu cầu lưu trữ giảm 4 lần, trong hỗ trợ phần cứng trong lõi của INT8 tính toán giảm 2-4 lần, bao gồm tất cả các hệ thống di động hiện đại trên Chip,SoC) và GPU NVIDIA của带 Tensor Core;;

类型:

- **动态量化（Dynamic）**: quyền trọng lượng hóa cho INT8, kích hoạt sử dụng浮点计算―― đơn giản, nhưng tăng tốc hạn chế――
- **静态量化，训练后（Static, post-training）**: định lượng trọng lượng,并 sử dụng các tập hợp định lượng nhỏ.
- **量化感知训练（Quantisation-Aware Training，QAT）**: training time模拟量化,让模型学会适应量化──准确率最好,但需要有标签数据──

Đối với hình ảnh, tập luyện sau tĩnh lượng hóa với 5% lượng công việc nhận được 95% lợi ích. Chỉ có tập luyện sau lượng hóa (PTQ) chỉ có thể sử dụng QAT khi mất tích tỷ lệ xác thực của Post-Training Quantization (PTQ) không thể chấp nhận được.

### 剪枝与蒸(Tạo và chưng cất)

- **剪枝（Pruning）**Đánh nặng không quan trọng, theo giá trị đánh giá, hoặc chuyển thông, tức là cấu trúc cắt ránh.
- **蒸馏（Distillation）**: trained小型学生模型模仿大型教师模型的未归化分分 (Logits) :trenning小型学生模型模仿大型教师模型的未归化分 (未归化分) :trenning小型学生模型模仿大型教师模型的未归化分 (未归化分) :trenning小型学生模型模型模仿大型教师模型的未归化分 (未归化分) :trenning小型学生模型模仿大型教师模型的未归化分 (未归化分) :Logits) :通常能恢复缩小模型损失的大部分准确率,是生产边缘模型的标准方法:

### 推理运行时(Các thời gian chạy suy luận)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, chỉ dùng để phát triển.
- **TorchScript**: Old方案, đã được `torch.compile`Với ONNX 导出取代:
- **ONNX Runtime**:中立运行时──CPU、CUDA、CoreML、TensorRT、OpenVINO 都有ONNX 执行提供程序(Provider)──从这里开始──
- **TensorRT**NVIDIA 编译器, trong NVIDIA GPU, bao gồm工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**: Apple của iOS / macOS 运行时, cần `.mlmodel`Hoặc`.mlpackage`
- **TFLite**Google Android/ARM 运行时, cần `.tflite`
- **OpenVINO**:Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) 的运行时,需要 `.xml`+ `.bin`

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时――ONNX 是通用交换语言――

### 边缘架构选择(Picker kiến trúc cạnh)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

Trừ khi có lý do rõ ràng, nếu không toàn bộ số lượng là INT8

```figure
cnn-param-count
```

## 动手构建(Xây dựng nó)

### 第 1 步:正确测量延迟(Bước 1: đo độ trễ đúng)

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

预热、同步,并使用 `time.perf_counter()` báo cáo tỷ lệ, không chỉ là giá trị trung bình

### 第 2 步:参数量与浮点运算量(Bước 2: Parameter và FLOP count)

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

 thực tế sử dụng`fvcore.nn.FlopCountAnalysis`Hoặc`ptflops`, chúng có thể xử lý đúng các loại mô-đun.

### 第 3 步: training后静态量化(Bước 3: Quantization tĩnh sau khi đào tạo)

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

三个步骤:配置、准备(插入观察器) 、用真实数据校准、转换(融合与量化) ⋅ yêu cầu trước tiên融合模型, tức là`Conv -> BN -> ReLU`-> `ConvBnReLU`, từ`torch.ao.quantization.fuse_modules`处理──

### 第 4 步:导出为 ONNX(Bước 4: Xuất khẩu sang ONNX)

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

`opset_version=17`là giá trị dự định ổn định năm 2026`dynamic_axes`允许以任意批量大小运行 ONNX 模型──

### 第5 步:基准测试与方案比较 (Phase 5: Đánh giá và so sánh chế độ)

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

Đối với`resnet50``efficientnet_v2_s``convnext_tiny`运行 cùng một hàm, tức có thể đạt được tỷ lệ cần thiết cho việc triển khai quyết định.

## 实际使用(Tận dụng nó)

生产技术 thường kết luận thành một trong ba đường:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, sử dụng CPU hoặc CUDA 执行提供程序──最简单, đối với hầu hết các tình huống đã đủ──
- **NVIDIA 边缘端（Jetson、GPU 服务器）**:PyTorch -> ONNX -> TensorRT──延迟最佳,工程投入最大──
- **移动端（Mobile）**:PyTorch -> ONNX -> Core ML(iOS) hoặc TFLite(Android)。导出前量化。

测量时,`torch-tb-profiler``nvprof`- `nsys`和 macOS Instruments  cung cấp từng cấp độ chi tiết`benchmark_app`(OpenVINO) với`trtexec`(TensorRT) cung cấp các kết quả đo lường độc lập.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-edge-deployment-planner.md`Theo mục tiêu thiết bị và độ trì hoãn dịch vụ cấp độ thỏa thuận (SLA), chọn chủ yếu làm việc, định lượng chiến lược và vận hành lời khuyên từ các từ ngữ.
- `outputs/skill-latency-profiler.md`: viết kỹ năng viết kịch bản delay 基准, bao gồm dự kiến, đồng bộ, tỷ lệ phần trăm và ghi nhớ theo dõi.

## 练习(Các bài tập)

1. **（简单）**Trong CPU trên với 224x224  đo `resnet18``mobilenet_v3_small``efficientnet_v2_s``convnext_tiny`Phân tích của các nhà nghiên cứu về các hoạt động của các nhà nghiên cứu về các công nghệ và công nghệ
2. **（中等）**Đối với`mobilenet_v3_small`应用训练后静态量化―― báo cáo FP32 với INT8 延迟, và CIFAR-10 hoặc các tập hợp dữ liệu tương tự báo cáo tỷ lệ xác định mất
3. **（困难）**sẽ`convnext_tiny`导出为 ONNX,使用 `onnxruntime`Với`CPUExecutionProvider`运行, so sánh sự chậm trễ của nó với PyTorch 即时执行基线── tìm ra ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放(Compound Scaling)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): Lấy h-swish và kích thích挤压 (Squeeze-and-Excitation)
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/) 如何在实际运行中达到论文所报告的吞吐量──
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): định lượng, hình ảnh tối ưu hóa, thực hiện cung cấp các lựa chọn quy trình
