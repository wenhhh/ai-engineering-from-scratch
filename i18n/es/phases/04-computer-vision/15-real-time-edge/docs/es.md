# 实时视觉:边缘部署 实时视觉  Edge Deployment)

> Researching how to make accuracy rate 90% en un modelo que se ejecuta en 30 segundos por segundo en dispositivos de sólo 2 GB de memoria interna.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- medir cualquier PyTorch  modelo de la hipótesis de la demora ∞ peak value memoria y la capacidad de desglose, y entender el peso de la carga de los puntos ∞ parametros y la demora
- Utiliza PyTorch  entrenamiento después de la medición del modelo visual se medición a INT8, y la medición de la tasa de precisión de pérdida < 1%
- 导出为 ONNX, utilizar ONNX Runtime o TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny o MobileViT

## 问题(El problema)

El modelo de visión durante el entrenamiento es un gran número de puntos de cálculo: 100M parámetros, por primera vez en la transmisión 10 GFLOPs, 2 GB de almacenamiento.

Tres proyectos de ajuste asumen la mayor parte del trabajo: modelo seleccion, es decir, el mismo programa de entrenamiento con una estructura más pequeña; cuantía, es decir, con INT8  sustitución de FP32; sugerir la ejecución, incluido ONNX Runtime、TensorRT、Core ML、TFLite;; los seleccionar, decidir el resultado es la demostración en la estación de trabajo, o puede ser entregado en un módulo de 30 USD de cámara.

En esta clase, primero se establece la norma de medición, ya que no se puede medir, no se puede optimizar, y luego se introducen estos tres regímenes.

## 概念(El concepto)

### 三项预算 (Los tres presupuestos)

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

- **延迟（Latency）**El informe p50 (p50 ̊p95 ̊p99¬) sólo se basa en el hecho de que el sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
- **峰值内存（Peak memory）**El valor máximo, y no el valor medio estable, que aparece en el funcionamiento de los dispositivos.
- **功率与能耗（Power / energy）**El tiempo de uso de los equipos de la batería como indicador de aproximación

La decisión de la implementación de bordes se basa en el modelo, la demora, la memoria, la tasa de precisión, la comparación entre los elementos.

### 测量规范(Disciplina de medición)

Cada análisis de rendimiento de la margen debe seguir tres reglas:

1. 测量前, con 5-10 veces de entrada y transmisión**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) conducirá a la representación inicial de los números.
2. En el tiempo de la historia de los bloques`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到 es la distribución de energía, y no la ejecución de energía.
3. ¿Qué es eso ?**输入尺寸固定（Fix input sizes）**Por la resolución de producción: 224x224 de la demora no es igual a 512x512 de la demora:

### Utilize浮点运算量作近似指标(FLOPs como un proxy)

浮点运算量 (浮点运算量, FLOPs) es un indicador de operación de floating point de cada raciocinio, que es bajo en costo y no tiene relación con el dispositivo.

Originario: Arquitectura búsqueda utilizando FLOPs, deposición de decisiones utilizando dispositivos

### 一段话理解量化 (Cuantificación en un párrafo)

La capacidad de carga y activación se reemplazan por 8 puntos de carga. La capacidad de carga y activación se reducen en 4 veces, la demanda de memoria se reduce en 4 veces, la tasa de pérdida de precisión en las tareas visuales se reduce en 2 a 4 veces, incluidos los sistemas modernos de movilidad en chips, SoC y NVIDIA con tensión.

类型:

- **动态量化（Dynamic）**: el peso de la carga se calcula en INT8, activar el uso de flote.
- **静态量化，训练后（Static, post-training）**El peso de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación en la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación en la formación en la formación en la formación de la formación en la formación de la formación en la formación de la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en la formación en
- **量化感知训练（Quantisation-Aware Training，QAT）**La tasa de precisión es la mejor, pero necesita tener datos de etiquetado.

 Con el 5% de la cantidad de trabajo obtenida en el ejercicio, la evaluación de la situación post-entrenamiento obtiene un beneficio del 95%.

### 剪枝与蒸(Pruning y destilación)

- **剪枝（Pruning）**El movimiento de un eje de construcción es un proceso de construcción de un eje de construcción que se adapta a un modelo de construcción ya estrecho.
- **蒸馏（Distillation）**Los logitos (Logits) ⋅ normalmente pueden recuperar la mayor parte de la precisión de la pérdida del modelo reducido, es el método estándar de producción del modelo marginal ⋅

### 推理运行时(Los tiempos de ejecución de la inferencia)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, sólo para el desarrollo.
- **TorchScript**El viejo programa, ya se ha aprobado`torch.compile`Con ONNX 导出取代──
- **ONNX Runtime**En el caso de los sistemas operativos, el sistema operativo tiene un sistema operativo de control de datos (CPU, CUDA, CoreML, TensorRT, OpenVINO) que puede ser utilizado para ejecutar el programa.
- **TensorRT**NVIDIA 编译器, en NVIDIA GPU, incluyendo工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**:Apple iOS / macOS 运行时,需要 `.mlmodel`O `.mlpackage`¿Qué es eso?
- **TFLite**Google Android / ARM 运行时,需要 `.tflite`¿Qué es eso?
- **OpenVINO**Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) de la operación, necesita `.xml`¿ Qué es eso ?`.bin`¿Qué es eso?

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时。ONNX 是通用交换语言。

### 边缘架构选择(Picker de arquitectura de borde)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

A menos que haya razones claras, la totalidad se calificará como INT8

```figure
cnn-param-count
```

## 动手构建(Construirlo)

### 第 1 步:正确测量延迟(Pase 1: Medir la latencia correctamente)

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

预热、同步,并使用 `time.perf_counter()`                                                                                                                                                                                                                                                              

### Paso 2: Parámetro y FLOP contados)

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

实际项目使用  proyectos reales`fvcore.nn.FlopCountAnalysis`O `ptflops`, pueden procesar correctamente todo tipo de módulos.

### Paso 3: Cuantización estática post-entrenamiento)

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

Tres pasos: configuración, preparación, inserción en el observador, con datos reales, preparación, transformación, integración y cuantificación,`Conv -> BN -> ReLU`- ¿ Qué ?`ConvBnReLU`, por`torch.ao.quantization.fuse_modules`处理──

### Sección 4: Exportación a ONNX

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

`opset_version=17`Es el valor garantizado para el año 2026:`dynamic_axes`允许以任意批量大小运行 ONNX 模型──

### Paso 5: Comparar y comparar regímenes de referencia)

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

¿ Qué ?`resnet50`¿Qué es esto?`efficientnet_v2_s`¿Qué es esto?`convnext_tiny`运行相同函数,即可获得部署决策所需的比率表──

## 实际使用(Use It)

La producción de tecnología se puede resumir en tres formas:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, utilizar CPU o CUDA  ejecutar un programa.
- **NVIDIA 边缘端（Jetson、GPU 服务器）**En el caso de las máquinas de la industria de la energía, el sistema de energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía de la energía.
- **移动端（Mobile）**El programa de trabajo de la empresa es un proyecto de investigación de la Universidad de California, San Diego.

测量时,`torch-tb-profiler`¿Qué es esto?`nvprof`- ¿ Qué ?`nsys`Y macOS Instruments  proporcionar cada uno de los niveles de detalles`benchmark_app`(OpenVINO)`trtexec`(TensorRT) proporcionar resultados de medición de orden independiente.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-edge-deployment-planner.md`Según el acuerdo de nivel de servicio (SLA), seleccionar la estrategia de cuantificación y la sugerencia de la ejecución.
- `outputs/skill-latency-profiler.md`: redacción de la capacidad de un guión de guión completo, que incluye el pre-热、同步、百分位数和内存跟踪──

## 练习(Ejercicios)

1. **（简单）**En la CPU en la medida de 224x224 `resnet18`¿Qué es esto?`mobilenet_v3_small`¿Qué es esto?`efficientnet_v2_s`¿Qué es esto?`convnext_tiny`El informe presenta un índice de precisión de cada mil segundo en el que se encuentre la mejor estructura.
2. **（中等）**¿ Qué ?`mobilenet_v3_small` aplicación de la formación posterior a la estadística de la cuantificación.  Informe FP32 con INT8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
3. **（困难）**¿ Qué ?`convnext_tiny`导出为 ONNX,使用 `onnxruntime`Con`CPUExecutionProvider`运行, comparar su tardanza con PyTorch 即时执行基线──找出 ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (escalación de compuestos)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244)La aplicación de la estructura de prioridad móvil de h-swish y de expresión de la excitación
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/)  Cómo alcanzar la capacidad de producción de los informes de los trabajos en el transcurso de la ejecución real.
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): cuantificación, optimización, ejecución, selección de procedimientos
