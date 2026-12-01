# 实时视觉:边缘部署(Visão em tempo real  Deployment Edge)

> Research on how to make accuracy rate 90% on models, running on only 2 GB of in-memory devices at 30  per second―                                                                                                                                                                                                                                              

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Measuramento de qualquer PyTorch  modelo de sugestão de atraso 峰值内存与吞吐量,并理解浮点运算量、参数与延迟的权衡
- Utilize PyTorch  treino posterior quantificação O modelo visual quantificado para INT8, e verificação Precursão Rate de Perda < 1%
- 导出为 ONNX,使用 ONNX Runtime或 TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny ou MobileViT

## 问题(O problema)

O modelo visual do treinamento é de floating point calculação: 1M parâmetros, por volta de 10 GFLOPs, 2 GB de armazenamento, por via de projeção, por via de um sistema de distribuição de 100 milhões de dados, por meio de um orçamento reduzido de 100 vezes para completar o mesmo previsão.

Três projectos de regulação assumem a maior parte do trabalho: modelo seleção, ou seja, o mesmo programa de treinamento com mais pequenas estruturas; quantização, ou seja, com INT8  substituir FP32; sugestão de execução, incluindo ONNX Runtime、TensorRT、Core ML、TFLite;; colocá-los em escolha, determinando o resultado é a apresentação na estação de trabalho, ou pode ser entregue em 30 USD em módulos de câmara de câmara de câmara.

Esta aula estabelece primeiro as normas de medição, pois não é possível a medição, não é possível a otimização, e introduz-se de novo as três regras.

## 概念(O conceito)

### 三项预算 (Os três orçamentos)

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

- **延迟（Latency）**O relatório p50 (p50 ̊p95 ̊p99¬) apenas oculta os comportamentos finais importantes do sistema real-time.
- **峰值内存（Peak memory）**O valor máximo, e não o valor médio estável, que surge no funcionamento do dispositivo.
- **功率与能耗（Power / energy）**A taxa de utilização de CPU/GPU é estimada em cerca de um milhão de unidades por mês.

A decisão da implementação de bordas é baseada no modelo, na demora, na memória, na taxa de precisão. Cada unidade deve ser medida no dispositivo-alvo, e não na estação de trabalho.

### 测量规范(Disciplina de medição)

Cada análise de desempenho de margem deve seguir três regras:

1. 测量前, usando 5-10 vezes**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) irá levar à representação inicial de números não representativos──
2. Em blocos de cálculo`torch.cuda.synchronize()` **同步（Synchronise）**GPU 工作负载──否则测到是内核分发,而不是内核执行──
3. O que é que vai acontecer ?**输入尺寸固定（Fix input sizes）**Por produção de resolução: 224x224 de atraso não é igual a 512x512 de atraso:

### Use浮点运算量作近似指标(FLOPs como um proxy)

浮点运算量 (浮点运算量) é um modelo de operação de ponto flutuante (FLOP) que é de baixo custo e não tem relação com o dispositivo.

Origem: Arquitetura busca usando FLOPs, deployment decision use equipment实测延迟──

### 一段话理解量化 (Quantização em um parágrafo)

A redução de custos de cálculo em hardware de núcleo interno do INT8 foi de 2 a 4 vezes, incluindo todos os sistemas modernos de dispositivos móveis (System on Chip, SoC) e NVIDIA GPU com Tensor Core.

Tipo:

- **动态量化（Dynamic）**O poder de pesagem é INT8, ativar o uso de浮点计算―― simples, mas acelerado limitado――
- **静态量化，训练后（Static, post-training）**O que é o que acontece com o peso do peso?
- **量化感知训练（Quantisation-Aware Training，QAT）**O que é melhor, mas precisa de dados de etiquetação.

Para a visão, a quantificação estática após o treino com 5% do volume de trabalho obtém 95% de benefícios.

### 剪枝与蒸(Prunagem e destilação)

- **剪枝（Pruning）**O método de deslocamento é: deslocamento de peso não importante, de valor de medida, ou deslocamento de passagem, ou seja, de uma estruturação de ramos.
- **蒸馏（Distillation）**O modelo de formação de pequenos alunos é o modelo de formação de professores de grande porte.

### 推理运行时(Os tempos de execução da inferência)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, apenas para desenvolvimento.
- **TorchScript**O programa já foi aprovado.`torch.compile`Com ONNX 导出取代──
- **ONNX Runtime**O sistema operacional é o principal sistema operacional de computadores.
- **TensorRT**NVIDIA 编译器, em NVIDIA GPU, incluindo工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**:Apple iOS / macOS 运行时,需要 `.mlmodel`Ou `.mlpackage`- Não.
- **TFLite**Google Android / ARM 运行时,需要 `.tflite`- Não.
- **OpenVINO**Intel 面向 CPU / 视觉处理单元(Vision Processing Unit, VPU) 运行时,需要 `.xml`+ `.bin`- Não.

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时――ONNX 是通用交换语言――

### 边缘架构选择(Picker de arquitetura de borda)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

A não ser que haja razões claras, a quantificação total seja INT8

```figure
cnn-param-count
```

## 动手构建(Construir)

### 第 1 步:正确测量延迟(Passo 1: Medir a latência corretamente)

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

### 第 2 步:参数量与浮点运算量(Passo 2: Parâmetro e contagem de FLOP)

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

实际项目使用 `fvcore.nn.FlopCountAnalysis`Ou `ptflops`Elas podem tratar de forma correta todos os tipos de módulos.

### 第 3 步: training后静态量化(Passo 3: Quantização estática pós-treino)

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

Três etapas: configuração, preparação, inserção em observadores, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação, transformação.`Conv -> BN -> ReLU`-> `ConvBnReLU`, por`torch.ao.quantization.fuse_modules`Tratamento.

### 第 4 步:导出为 ONNX(Passo 4: Exportação para ONNX)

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

`opset_version=17`É o valor de 2026`dynamic_axes`Permitir o transporte de qualquer lote.

### 第 5 步:基准测试与方案比较(Passo 5: Indicar e comparar regimes)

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

Para o`resnet50`- Não.`efficientnet_v2_s`- Não.`convnext_tiny`运行相同函数,即可得到部署决策所需的比率表──

## 实际使用(Use It)

O processo de produção é normalmente dividido em três vias:

- **网页 / 无服务器（Web / serverless）**O processo de execução é o mais simples, já é suficiente para a maioria das situações.
- **NVIDIA 边缘端（Jetson、GPU 服务器）**- O que é que é? - Não.
- **移动端（Mobile）**O que é o "PyTorch" (em inglês)

测量时,`torch-tb-profiler`- Não.`nvprof`- Não .`nsys`E os instrumentos macOS  fornecem detalhes por nível.`benchmark_app`(OpenVINO)`trtexec`(TensorRT) fornecer resultados de medição de ordens independentes.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-edge-deployment-planner.md`De acordo com o acordo de nível de serviço (SLA), escolha de estratégias e dicas de execução.
- `outputs/skill-latency-profiler.md`A técnica de escrita é a seguinte:

## 练习(Exercícios)

1. **（简单）**Em CPU de cima com 224x224  medida `resnet18`- Não.`mobilenet_v3_small`- Não.`efficientnet_v2_s`- Não.`convnext_tiny`O relatório apresenta um melhor desempenho de cada milímetro de precisão.
2. **（中等）**Para o`mobilenet_v3_small` aplicação de formação posterior à quantificação estática.  Relatório FP32 e INT8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
3. **（困难）**- Não .`convnext_tiny`导出为 ONNX,使用 `onnxruntime`Com`CPUExecutionProvider`运行, comparar seu atraso com PyTorch 即时执行基线──找出 ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (concentração de componentes)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244)• Adotar a estrutura de prioridade móvel de h-swish e de estímulo de extrusão
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/)  Como alcançar a produção de relatórios de trabalhos em execução real
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/)A quantificação, a optimização, a execução, a selecção dos procedimentos
