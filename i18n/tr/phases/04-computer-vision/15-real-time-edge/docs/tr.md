# 实时视觉:边缘部署 实时视觉  边缘部署)

> 边缘推理研究如何使准确率为90%的模型,在只有2GB内存的设备上运行每秒30――每百分点的准确率应与毫秒级延迟进行权衡――

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

-  Ölçüm istekli PyTorch  modelinin düşüncesi 延迟、峰值内存与吞吐量,并理解浮点运算量、参数与延迟的权衡
- PyTorch kullanın  eğitim sonrası ölçüm görsel model ölçüm INT8,并验证准确率损失 < 1%
- 导出为 ONNX,使用 ONNX Runtime 或 TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny veya MobileViT

## 问题(Problem)

訓練時の視モデルは浮点計算大户:100M 参数, her seferinde ileriye doğru yayılan 10 GFLOP,2 GB 显存――手机、载信息娱乐机、工业相机、无人机都容不下

Üç düzenleme projesi büyük bir kısmını üstlenir: modell selection, yani aynı eğitim programı daha küçük yapılara; quantization, yani INT8 ile FP32 yerine; düşünce çalışması sırasında, ONNX Runtime ≠ TensorRT ≠ Core ML ≠ TFLite ⋅ onları seçmek, sonuçları çalışma istasyonunda gösterim olarak belirledi, ya da 30 $ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ ¢ 

Bu ders önce ölçüm kurallarını oluşturur, çünkü ölçüm yapamamak, optimize edilmez, bu üç düzenlemeyi bir kenara bir kenara tekrar tanıtır.

## 概念(Konsep)

### Üç bütçe)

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

- **延迟（Latency）**Bu, gerçek zaman sisteminin önemli son bölümlerini örtbas edecek.
- **峰值内存（Peak memory）**: cihaz çalışmasında ortaya çıkan en büyük değer, sabit olmayan ortalama değer.
- **功率与能耗（Power / energy）**Batarya cihazlarının her bir kullanımına düşen tüketim sayısı.

边缘部署 kararlılığı, model 延迟 内存 准确率 karşılaştırma çizgisine dayanmaktadır.

### 测量规范( Ölçme disiplini)

Her kenar performans analizi üç kural izlenmelidir:

1. 测量前,用 5-10 次虚拟输入前向传播**预热（Warm up）**Model: Cold缓存与即时编译: Just-in-Time Compilation, JIT) başlangıçtaki sayısal temsilsizin oluşmasına neden olur.
2. Zamanlama kodları blokları ön ve sonrası kullanımı`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到内核分发, değil内核执行──
3. - Evet .**输入尺寸固定（Fix input sizes）**Çözüm hızı için: 224x224'in gecikmesi 512x512'in gecikmesi ile eşit değildir.

### UZ浮点运算量作近似指标(FLOPs bir vekil olarak)

浮点运算量 (浮点运算量, FLOPs) , düşük maliyetli ve cihazlarla bağlantılı olmayan bir gecikme yaklaşım göstergesi olan her bir düşünceye göre bir浮点 işlemini gösterir. Yapılara göre uygun, ancak gerçekte kullanımı zamanlı bir yanıltıcı olarak kabul edilir.

原则:架构搜索使用FLOPs,部署决策使用设备实测延迟──

### Bir paragrafda ölçüm)

32 siteden yüklenme noktasını değiştirmek için, 8 siteden yüklenme ve etkinleştirme için yükleme ve yükleme işlemleri 4 katına azaltılır.

类型:

- **动态量化（Dynamic）**:权重量化为INT8,激活使用浮点计算――简单,但加速有限――
- **静态量化，训练后（Static, post-training）**: Ölçekleme ağırlığı, ve küçük kurum kurum kurumları ile kurum kurum etkinlik aralığı.
- **量化感知训练（Quantisation-Aware Training，QAT）**Bu nedenle, bu yöntemin kullanımı ve kullanımı, bir şekilde, bir şekilde ve bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde ve bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde,

% 5'lik çalışma gücü ile görsel, eğitim sonrası duruşsal ölçüm için % 95'lik kazanç elde edilmiştir.

### 剪枝与蒸(Pruning ve destillation)

- **剪枝（Pruning）**: Değiştirilmez ağırlık, boyut değerine göre yargı, veya Değiştirilmez yol, yani yapısal kesim.
- **蒸馏（Distillation）**Küçük öğrenci modellerini örnek alan büyük öğretmen modellerinin yeniden yapılandırılmamış puanları (Logits) ◊ genellikle küçük modellerin kayıplarının büyük bir kısmını yeniden sağlayabilmektedir.

### 推理运行时(Konuşma çalışma zamanları)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, sadece geliştirmek için kullanılır.
- **TorchScript**Eski program, kabul edildi`torch.compile`ÜnNX 导出取代。
- **ONNX Runtime**:中立运行时──CPU、CUDA、CoreML、TensorRT、OpenVINO 都有ONNX 执行提供程序(Provider)──从这里开始──
- **TensorRT**NVIDIA 编译器, NVIDIA GPU,包括工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**Apple'ın iOS/macOS 运行时,需要 `.mlmodel`Ya da`.mlpackage`- Evet.
- **TFLite**Google'ın Android/ARM 运行时,需要 `.tflite`- Evet.
- **OpenVINO**Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) 运行时,需要 `.xml`+ `.bin`- Evet.

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时。ONNX 是通用交换语言。

### 边缘架构选择(Kön mimarisi seçicisi)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

Açık bir neden yoksa tüm oranlar INT8 olarak ölçülür.

```figure
cnn-param-count
```

## 动手构建(Build It)

### 第 1 步:正确测量延迟(Adım 1: Geçmişi doğru ölç)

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

预热、同步,并使用 `time.perf_counter()`% % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %

### 第 2 步:参数与浮点运算量 (Adım 2: Parametr ve FLOP sayıları)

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

实际项目使用 `fvcore.nn.FlopCountAnalysis`Ya da`ptflops`Bu, her türlü modülü doğru şekilde işleyebilmeleri için geçerlidir.

### 第 3 步: training后静态量化(Adım 3: Eğitim sonrası statik miktarlandırma)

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

Üç adım: yapılandırma, hazırlık, gözlemciye sokma, gerçek verileri kullanarak yapılandırma, dönüşüm, birleşim ve ölçüm.`Conv -> BN -> ReLU`-> `ConvBnReLU`, `torch.ao.quantization.fuse_modules`İşleme.

### 第 4 步:导出为 ONNX(Adım 4: ONNX'e ihracat)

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

`opset_version=17`2026 yılında da geçerli bir standart var.`dynamic_axes`允许以任意批量大小运行 ONNX 模型──

### 第5 aşama:基准测试与方案比较(Adım 5: Benchmark ve karşılaştırma rejimleri)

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

- Evet .`resnet50`- Evet.`efficientnet_v2_s`- Evet.`convnext_tiny`Aynı işlevi yürütmek, yani kararların dağıtılanında gerekli oranları elde etmek.

## 实际使用(Yapın)

生产技术 genellikle üç yoldan biri olarak çevrilmiştir:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, CPU veya CUDA kullanın  执行提供程序──最简单,大多数情况已经足够──
- **NVIDIA 边缘端（Jetson、GPU 服务器）**-PyTorch -> ONNX -> TensorRT──延迟最佳,工程投入最大──
- **移动端（Mobile）**:PyTorch -> ONNX -> Core ML(iOS) veya TFLite(Android)。导出前量化。

测量时,`torch-tb-profiler`- Evet.`nvprof`- Ne ?`nsys`Ve macOS Instruments                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `benchmark_app`(OpenVINO)`trtexec`(TensorRT) provide independent order行测量结果──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-edge-deployment-planner.md`Görevi Cihaz ve Gecikmiş Hizmet Sınıf Sözleşmesi (SLA) ile ilgili olarak, başlıklı strateji ve uygulama önerileri seçilir.
- `outputs/skill-latency-profiler.md`Bu bilgiyi, önceden hazırlanmış, aynı zamanda %s bitimi ve hafıza takipü içerir.

## 练习(Eğitimler)

1. **（简单）**CPU'da 224x224 ölçüm`resnet18`- Evet.`mobilenet_v3_small`- Evet.`efficientnet_v2_s`- Evet.`convnext_tiny`Raporlama biçimi, en iyi yapı biçimini bul.
2. **（中等）**- Evet .`mobilenet_v3_small`应用训练后静态量化―― rapor FP32 ile INT8 延迟, ve terk edilen CIFAR-10 veya benzer bir veri kümesi üzerinde rapor doğruluk oranı kaybı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
3. **（困难）**- Ben de .`convnext_tiny`导出为 ONNX,使用 `onnxruntime`ile`CPUExecutionProvider`运行,comparing its delay with PyTorch 即时执行基线──找出 ONNX Runtime 首次更快的层,并解释原因──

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

## 延伸阅读(Daha Fazla Okumak)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (Yüklü Aralıklı Ölçekleme)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): H-Swish ve Squeeze-and-Excitation'ın hareketli öncelikli yapılarını kullanmak
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/)  nasıl gerçek çalışmalar sırasında çalışma raporlarının toplama oranına ulaşılır.
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): Ölçümlendirme, Yapım, Yapım, Program Seçimi
