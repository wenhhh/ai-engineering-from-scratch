# 实时视觉:边缘部署(Vision en temps réel  Déploiement de bord)

> Récherche de la logique de bord sur la façon de rendre le taux de précision de 90% sur un modèle qui fonctionne à 30  par seconde sur un appareil de 2 Go de stockage interne.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 10 第 11 课（量化）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- méter les hypothèses du modèle PyTorch                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
- Utilisation PyTorch  entraînement après quantification le modèle visuel quantifié pour INT8,并验证准确率损失 < 1%
- 导出为 ONNX, utiliser ONNX Runtime ou TensorRT 编译;列举三类最常见的导出失败及修复方法
- 解释在何种边缘约束下选择 MobileNetV3、EfficientNet-Lite、ConvNeXt-Tiny ou MobileViT

## 问题(Le problème)

Le modèle visuel de formation est de calcul de gros points: 100 M parametres, diffusés par coup 10 GFLOPs, 2 GB de stockage.

Les trois projets de réglage assument la majeure partie du travail: modèle sélection, c'est-à-dire le même programme de formation avec de plus petites structures; quantification, c'est-à-dire en utilisant INT8 en remplacement de FP32; propositions en cours de fonctionnement, y compris ONNX Runtime、TensorRT、Core ML、TFLite;; les choisir, décider si le résultat est une présentation sur la station de travail, ou peut être livré sur un module de 30 $ de caméra.

Ce cours commence par établir des normes de mesure, car l'impossibilité de mesurer est impossible à optimiser, puis il présente ces trois régulations progressivement.

## 概念(Le concept)

### 三项预算 (Les trois budgets)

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

- **延迟（Latency）**Le rapport p50 (ou la valeur moyenne) couvre les comportements des derniers éléments importants du système réel.
- **峰值内存（Peak memory）**Le déficit de mémoire sur les objectifs de mise en place est un problème mortel, donc cet indicateur est important.
- **功率与能耗（Power / energy）**Le nombre de milliers de débit de l'appareil électrique par seconde.

La décision de la mise en place de bord est basée sur le modèle, la latence, la mémoire, le taux de précision.

### 测量规范(Discipline de mesure)

Chaque analyse de performance de bord doit être suivie par trois règles:

1. 测量前, avec 5-10 fois de l'entrée avant de se propager**预热（Warm up）**模型──冷缓存与即时编译(Just-in-Time Compilation,JIT) entraînera une représentation numérique initiale──
2. Dans le temps, les blocs de code sont utilisés.`torch.cuda.synchronize()` **同步（Synchronise）**Le GPU 工作负载──否则测到 est une mise en charge de la charge interne, et non une mise en œuvre interne.
3. Il va**输入尺寸固定（Fix input sizes）**Pour la production de résolution: 224x224 de retard n'est pas égal à 512x512 de retard:

### Utiliser des fichiers de calcul de référence comme un proxy)

Le calcul de floatage est un indicateur de latence relativement faible et sans rapport avec l'équipement. Il convient à la comparaison architecturale, mais il est considéré comme un faux guide. Le calcul de floatage de plus de 10% du temps est en pratique possible de 2 fois plus vite, car il est facile de compiler un volume de 7x7 par exemple.

Origines: recherche de l'architecture à l'aide de FLOP, déploiement de la décision à l'aide de l'équipement

### Une section compréhension quantification dans un paragraphe)

Le poids et l'activation sont remplacés par un poids total de 8 points (INT8) ⋅ Modèle en taille réduite de 4 fois, la demande de bande passante de 4 fois, en calculant les coûts de vente sur le matériel interne du support INT8 de 2 à 4 fois, y compris tous les systèmes mobiles modernes ⋅ Système sur puce, SoC) et avec le GPU NVIDIA du Ténseur Core ⋅ Entraînement post-statique la perte de précision sur les tâches visuelles est généralement de 0,1-1 ⋅ cent points ⋅

类型:

- **动态量化（Dynamic）**: le pouvoir de pesation est INT8, activation utilisation de flotage calcul.
- **静态量化，训练后（Static, post-training）**: la quantité de poids, et le nombre de fois de fois de fois de fois de fois de temps en temps
- **量化感知训练（Quantisation-Aware Training，QAT）**Le taux de précision est le meilleur, mais il faut avoir des données de marque.

Pour la visualisation, la quantification de la situation post-entraînement avec 5% du travail obtient 95% des bénéfices.

### 剪枝与蒸(Pruning et distillation)

- **剪枝（Pruning）**Le déménagement de poids non important, le jugement de la valeur de la longueur, ou le déménagement du chemin, c'est-à-dire la structure des branches.
- **蒸馏（Distillation）**Le modèle de formation de petit élève imite le modèle de grand professeur. Il peut généralement récupérer la majeure partie de la perte du modèle réduit.

### 推理运行时(Les délais d'exécution des inférences)

- **PyTorch 即时执行（Eager）**:慢,不适合部署, uniquement utilisé pour le développement.
- **TorchScript**Le programme est déjà en cours.`torch.compile`Avec ONNX 导出取代──
- **ONNX Runtime**Le système de gestion de la gestion des données est en cours de développement.
- **TensorRT**:NVIDIA 编译器, dans le GPU NVIDIA, incluant工作站与 Jetson 上延迟最佳──可与 ONNX Runtime 集成,也可独立使用──
- **Core ML**:Apple iOS/macOS 运行时, besoin `.mlmodel`Ou `.mlpackage`Il y a une autre.
- **TFLite**Google Android/ARM 运行时,需要 `.tflite`Il y a une autre.
- **OpenVINO**:Intel 面向 CPU / 视觉处理单元(Vision Processing Unit,VPU) 运行时,需要 `.xml`+ `.bin`Il y a une autre.

实际路径:从 PyTorch 导出 -> ONNX -> 为目标选择运行时。ONNX 是通用交换语言。

### 边缘架构选择(Picker d'architecture de bord)

| 预算 | 模型 | 原因 |
|--------|-------|-----|
| < 3M 参数 | MobileNetV3-Small | 可编译到各类平台，是良好基线 |
| 3-10M | EfficientNet-Lite-B0 | TFLite 上单位参数准确率最高 |
| 10-20M | ConvNeXt-Tiny | 单位参数准确率最高，CPU 友好 |
| 20-30M | MobileViT-S 或 EfficientViT | 具有 ImageNet 准确率表现的 Transformer |
| 30-80M | Swin-V2-Tiny | 技术栈支持窗口注意力时使用 |

À moins qu'il n'y ait une raison précise, sinon la totalité des quantités est constituée de INT8

```figure
cnn-param-count
```

## 动手构建(Cachez-le)

### 第 1 步:正确测量延迟(Étapes 1: Mesurer correctement la latence)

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

### 第 2 步:参数与浮点运算量(Étapes 2: Le nombre de paramètres et de FLOP)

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

实际项目使用 `fvcore.nn.FlopCountAnalysis`Ou `ptflops`Ils peuvent traiter correctement tous les types de modules.

### 第 3 步: entraînement 后静态量化( Étape 3: Quantification statique après l'entraînement)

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

Trois étapes: configuration, préparation, insertion dans l'observateur, utilisation de données réelles,`Conv -> BN -> ReLU`- Je suis là.`ConvBnReLU`, par`torch.ao.quantization.fuse_modules`- Je suis désolé.

### 第 4 步:导出为 ONNX(Étapes 4: Export à ONNX)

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

`opset_version=17`C'est la valeur garantie de l'année 2026`dynamic_axes`允许以任意批量大小运行 ONNX 模型──

### 第5 étape:基准测试与方案比较(Étape 5: Indiquer et comparer les régimes)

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

Pour le`resnet50`- Je suis là.`efficientnet_v2_s`- Je suis là.`convnext_tiny`运行相同函数,即可获得部署决策所需的比率表──

## 实际使用(Use It)

La technique de production se résume généralement à trois voies:

- **网页 / 无服务器（Web / serverless）**:PyTorch -> ONNX -> ONNX Runtime, utilisez la CPU ou la CUDA  pour exécuter un programme.
- **NVIDIA 边缘端（Jetson、GPU 服务器）**Le plus rapide est le plus rapide.
- **移动端（Mobile）**Le système d'exploitation de la technologie de pointe est un système d'exploitation de la technologie de pointe.

测量时,`torch-tb-profiler`- Je suis là.`nvprof`- Je suis là .`nsys`Et les outils macOS  fournir des détails spécifiques.`benchmark_app`(OpenVINO) avec`trtexec`(TensorRT) fournir des résultats de mesure indépendants.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-edge-deployment-planner.md`Selon le contrat de niveau de service (SLA), choisir le principal outil de mise en œuvre de la stratégie et de la mise en œuvre de la stratégie.
- `outputs/skill-latency-profiler.md`: rédaction de compétences de l'écriture complète de la base de données, contenant préchauffement, synchronisation, chiffre de pourcentage et suivi de mémoire

## 练习(Les exercices)

1. **（简单）**La CPU est en mesure de mesurer 224x224`resnet18`- Je suis là.`mobilenet_v3_small`- Je suis là.`efficientnet_v2_s`- Je suis là.`convnext_tiny`Le rapport de la Commission a été publié en décembre 2006 et a été publié en décembre 2007.
2. **（中等）**Pour le`mobilenet_v3_small`應用訓練后静态量化── rapport FP32 avec INT8 延迟, et CIFAR-10 ou similar sur les données de la série report accuracy rate loss──
3. **（困难）**Il va`convnext_tiny`导出为 ONNX,使用 `onnxruntime`Avec `CPUExecutionProvider`运行, comparer son retard avec PyTorch 即时执行基线──找出 ONNX Runtime 首次更快的层,并解释原因──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [EfficientNet（Tan 与 Le，2019）](https://arxiv.org/abs/1905.11946):高效架构的复合缩放 (en anglais seulement)
- [MobileNetV3（Howard 等，2019）](https://arxiv.org/abs/1905.02244): adoption de l'architecture mobile prioritaire de h-swish et de l'expression des motivations
- [NVIDIA：使用 Torch-TensorRT 将 PyTorch 推理最高加速 6 倍（Accelerating Inference Up to 6x Faster in PyTorch with Torch-TensorRT）](https://developer.nvidia.com/blog/accelerating-inference-up-to-6x-faster-in-pytorch-with-torch-tensorrt/) Comment atteindre la résolution du rapport du thèse dans le cadre de la mise en œuvre réelle 
- [ONNX Runtime 文档](https://onnxruntime.ai/docs/): quantification, optimisation, exécution, sélection de processus
