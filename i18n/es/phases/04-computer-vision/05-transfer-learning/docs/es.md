# 迁移学习与微调(Transfer Learning & Fine-Tuning)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物件部件──自己训练前,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分特征提取与微调, en función de la escala del conjunto de datos, la distancia en el ámbito y el presupuesto de cálculo seleccionar métodos adecuados
- Cargar pre-training base de red  sustituir las categorías de cabezas, utilizar menos de 20 行 código sólo entrenar las tareas de cabezas, obtener base disponible
- Utiliza la diferencia química de aprendizaje de la tasa de desintegración gradual, haciendo que la actualización de las características generales tempranas sea menor que la característica especial de las tareas posteriores
-  Diagnosis                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

## 问题(El problema)

En la formación de la Red de imágenes, la Red de Reservas 50 requiere de 2.000 GPU por hora. Pocos equipos pueden gastar este presupuesto para cada misión de entrega.

No es un camino a la raíz. Cualquier módulo de recorrido que se haya entrenado en ImageNet, como CNN, su primer módulo de recorrido, aprenderá bordes y similares a Gabor. Los siguientes módulos de aprendizaje de estructuras y patrones simples, los módulos intermedios de aprendizaje de componentes de objetos, el último módulo de aprendizaje, se acercará gradualmente a la combinación de 1.000 categorías de ImageNet. El 90% de esta estructura de nivel puede ser transferido a la imagen médica, la inspección industrial, los datos satélites y otras tareas visuales, ya que los bordes y estructuras de la naturaleza son limitados. El último 10% es sólo parte de tu entrenamiento real.

Hay tres tipos de errores que te esperan en el proceso de migración: la tasa de aprendizaje demasiado alta para destruir las características del entrenamiento previo, la excesiva cantidad de datos que hace que el modelo no pueda obtener suficiente información, y el desvío de la estadística de funcionamiento de BatchNorm hacia un conjunto de datos pequeños que el resto de la red nunca ha aprendido.

## 概念(El concepto)

### Features提取与微调的区别(Extracción de características vs ajuste fino)

 dos formas de entrenamiento, dependiendo del grado de confianza en las características del entrenamiento previo, así como de la cantidad de datos en mano

```mermaid
flowchart TB
    subgraph FE["特征提取：骨干冻结"]
        FE1["预训练骨干<br/>（无梯度）"] --> FE2["新任务头<br/>（参与训练）"]
    end
    subgraph FT["微调：端到端"]
        FT1["预训练骨干<br/>（极小学习率）"] --> FT2["新任务头<br/>（正常学习率）"]
    end

    style FE1 fill:#e5e7eb,stroke:#6b7280
    style FE2 fill:#dcfce7,stroke:#16a34a
    style FT1 fill:#fef3c7,stroke:#d97706
    style FT2 fill:#dcfce7,stroke:#16a34a
```

经验规则:

| 数据集规模 | 领域距离 | 配方 |
|--------------|-----------------|--------|
| < 1 千张图像 | 接近 ImageNet | 冻结骨干，仅训练任务头 |
| 1 千至 1 万 | 近 | 冻结前 2–3 个阶段，微调其余部分 |
| 1 万至 10 万 | 任意 | 使用差异化学习率端到端微调 |
| 10 万以上 | 远 | 微调全部参数；若领域足够远，考虑从零训练 |

 acercarse a la imagen de la red 大致指包含物体内容的自然RGB 照片──医学CT 扫描、俯视卫星图像和微图像属于远领域: las características siguen siendo útiles, pero necesitan hacer más capa de adaptación──

### 结为何有效(Por qué el congelamiento funciona en absoluto)

Las características de ImageNet que ha aprendido CNN no se centran en los 1.000 categorías de diseño, sino en las características estadísticas de las imágenes naturales: bordes, texturas, patrones de comparación y formas básicas de una dirección específica. Estas características estadísticas son muy estables en casi todos los ámbitos visuales que se pueden decir. Por lo tanto, el modelo de entrenamiento de ImageNet solo añade una nueva línea de características, no se ajusta a la estructura, y la evaluación de la muestra en CIFAR-10 puede alcanzar un 80% de precisión. La principal tarea es aprender: cómo debe hacerse con las características ya expuestas.

### 差异化学习率 (tasa de aprendizaje discriminatorio)

解时, las primeras fases deben ser más lentas que las últimas. La codificación de primer nivel es la característica general que se necesita para mantener, la codificación de segundo nivel es la estructura especial de tareas que se necesita para ajustar considerablemente.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

En PyTorch, esto es sólo transmitir a la lista de parámetros del optimizador. Un modelo, cinco tipos de aprendizaje, sin necesidad de código adicional.

### El problema del BatchNorm (en inglés)

BN 层保存在ImageNet上计算的 `running_mean`Y `running_var`缓冲区── Si la distribución de imágenes de la tarea es diferente, por ejemplo, la luz, el sensor o el espacio de colores son diferentes, estas zonas de缓冲 se encuentran incorrectas── en orden de prioridad hay tres opciones:

1. **让 BN 保持训练模式进行微调。**BN junto con otros sectores actualiza la estadística de las tareas.
2. **将 BN 冻结在评估模式。**保存 ImageNet 统计量, 仅训权重──当数据集小到 BN 移动平均会产生噪音时,这是正确的选择──
3. **用组归一化（GroupNorm）替换 BN。**Completamente eliminar el problema de la media móvil                                                                                                                                                                                                                                                         

处理错误会使准确率下降 515%──

### 任务头设计 (Diseño de la cabeza)

La división de los títulos está formada por 13 个线性层和可选的随机失活组成── cada torchvision 骨干都带有可替代的默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

Para los pequeños conjuntos de datos, una capa lineal suele ser suficiente. Cuando la distribución de tareas y la formación de los troncos se distribuyen a distancia, aumentar la capa oculta (Linear -> ReLU -> Dropout -> Linear) ayudará.

### 逐层学习率衰减 (la capa de aprendizaje en la capa de aprendizaje)

现代微调 (BEiT, DINOv2, ViT-B 微调) es una forma de diferenciación más suave de la química que se utiliza en el aprendizaje.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

Cuando la descomposición = 0,75 L = 12  Transformer 模块时, el primer módulo de aprendizaje es el primer módulo de la tarea `0.75^11 ≈ 0.04x`◊ Esto es más importante para Transformer que para CNN; CNN normalmente tiene un nivel de aprendizaje de nivel de formación por fase.

### 评估什么(Qué evaluar)

迁移学习需要跟踪两个 valores que no se registran en el entrenamiento desde cero:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**La tasa de precisión de la misión es la baja.
- **微调后准确率（Fine-tuned accuracy）**El mismo modelo de extremo a extremo de entrenamiento.

Si el tiempo de aprendizaje es inferior al de los resultados de la práctica previa, se puede indicar que el nivel de aprendizaje o el nivel de aprendizaje es inferior a los resultados de la práctica previa.

```figure
transfer-learning
```

## 动手实现(Construirlo)

### 第 1 步:加载并检查预训练骨干(Pase 1: Cargue una columna vertebral preentrenada y inspeccione)

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

backbone = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
print(backbone)
print()
print("classifier head:", backbone.fc)
print("feature dim:", backbone.fc.in_features)
```

`ResNet18`Hay cuatro fases.`layer1..layer4`), otras entradas y`fc`任务头―― cada torchvision 分类骨干 tiene una estructura similar―

### Paso 2: Extracción de características  congelar todo, reemplazar la cabeza)

```python
def make_feature_extractor(num_classes=10):
    model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    for p in model.parameters():
        p.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model

model = make_feature_extractor(num_classes=10)
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
frozen = sum(p.numel() for p in model.parameters() if not p.requires_grad)
print(f"trainable: {trainable:>10,}")
print(f"frozen:    {frozen:>10,}")
```

Sólo .`model.fc`Es un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, un cuerpo de formación, etc.

### Paso 3: ajuste discriminatorio)

Construir una función de herramientas de los parámetros de la tasa de aprendizaje especial de la etapa 

```python
def discriminative_param_groups(model, base_lr=1e-3, decay=0.3):
    stages = [
        ["conv1", "bn1"],
        ["layer1"],
        ["layer2"],
        ["layer3"],
        ["layer4"],
        ["fc"],
    ]
    groups = []
    for i, names in enumerate(stages):
        lr = base_lr * (decay ** (len(stages) - 1 - i))
        params = [p for n, p in model.named_parameters()
                  if any(n.startswith(k) for k in names)]
        if params:
            groups.append({"params": params, "lr": lr, "name": "_".join(names)})
    return groups

model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 10)
for p in model.parameters():
    p.requires_grad = True

groups = discriminative_param_groups(model)
for g in groups:
    print(f"{g['name']:>10s}  lr={g['lr']:.2e}  params={sum(p.numel() for p in g['params']):>8,}")
```

`decay=0.3`Indicar que la tasa de aprendizaje de cada etapa es del 30% de la siguiente etapa.`fc`Uso `base_lr`¿ Qué ?`layer4`Uso `0.3 * base_lr`¿ Qué ?`conv1`Uso `0.3^5 * base_lr ≈ 0.00243 * base_lr`♪ Parece muy bueno, la experiencia es efectiva♪♪

### Paso 4: Manejo de los lotes (Norm)

结 BN 运行统计量而不结其权重的辅助函数──

```python
def freeze_bn_stats(model):
    for m in model.modules():
        if isinstance(m, (nn.BatchNorm1d, nn.BatchNorm2d, nn.BatchNorm3d)):
            m.eval()
            for p in m.parameters():
                p.requires_grad = False
    return model
```

Cada turno empieza a ponerse.`model.train()`Después de usarlo.`model.train()`会将所有模块切换到训练模式, esta función sólo se aplica a la capa BN 逆向切换.

### 第 5 步: minima端到端微调循环(Pase 5: Un ciclo de ajuste fino mínimo de extremo a extremo)

```python
from torch.optim import SGD
from torch.utils.data import DataLoader
from torch.optim.lr_scheduler import CosineAnnealingLR
import torch.nn.functional as F

def fine_tune(model, train_loader, val_loader, device, epochs=5, base_lr=1e-3, freeze_bn=False):
    model = model.to(device)
    groups = discriminative_param_groups(model, base_lr=base_lr)
    optimizer = SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)

    for epoch in range(epochs):
        model.train()
        if freeze_bn:
            freeze_bn_stats(model)
        tr_loss, tr_correct, tr_total = 0.0, 0, 0
        for x, y in train_loader:
            x, y = x.to(device), y.to(device)
            logits = model(x)
            loss = F.cross_entropy(logits, y, label_smoothing=0.1)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            tr_loss += loss.item() * x.size(0)
            tr_total += x.size(0)
            tr_correct += (logits.argmax(-1) == y).sum().item()
        scheduler.step()

        model.eval()
        va_total, va_correct = 0, 0
        with torch.no_grad():
            for x, y in val_loader:
                x, y = x.to(device), y.to(device)
                pred = model(x).argmax(-1)
                va_total += x.size(0)
                va_correct += (pred == y).sum().item()
        print(f"epoch {epoch}  train {tr_loss/tr_total:.3f}/{tr_correct/tr_total:.3f}  "
              f"val {va_correct/va_total:.3f}")
    return model
```

En CIFAR-10 se pueden realizar cinco sesiones de entrenamiento de la preparación, según lo mencionado anteriormente.`ResNet18-IMAGENET1K_V1`De aproximadamente el 70% de la tasa de precisión de detección de muestras lineales aumentó a aproximadamente el 93% de la tasa de precisión de micro-modular. Si siempre no toca el piezo, solo entrenar la cabeza de la tarea, la tasa de precisión estará en aproximadamente el 86% en el período de entrada a la plataforma.

### 第 6 步:逐步解(Pase 6: Descongelamiento progresivo)

Desde el pasado, cada ronda se ha desarrollado de forma regular a una etapa.

```python
def progressive_unfreeze_schedule(model):
    stages = ["layer4", "layer3", "layer2", "layer1"]
    yielded = set()

    def start():
        for p in model.parameters():
            p.requires_grad = False
        for p in model.fc.parameters():
            p.requires_grad = True

    def unfreeze(epoch):
        if epoch < len(stages):
            name = stages[epoch]
            yielded.add(name)
            for n, p in model.named_parameters():
                if n.startswith(name):
                    p.requires_grad = True
            return name
        return None

    return start, unfreeze
```

首个轮次前调用 una vez `start()`, cada turno empieza a utilizarse`unfreeze(epoch)` Puede entrenar el conjunto de parámetros cada vez que se modifica, debe reconstruirse el optimizador, de lo contrario 结参数 todavía se mantiene de modo que la memoria de la rectitud se interfiera con ella 

## 实际应用(Use It)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `torchvision.models`Cuando se encuentran problemas de configuración de memoria que no se pueden resolver, es importante el mecanismo más complejo mencionado.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

Otras dos categorías de producción:

- `timm` proporcionar alrededor de 800 预训视觉骨干, la adopción de API uniforme`timm.create_model("resnet50", pretrained=True, num_classes=10)`)──supra de torchvision 模型库范围的微调, usualmente todos lo usan──
- Para el Transformer,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-fine-tune-planner.md`En base a la escala del conjunto de datos, la distancia del ámbito y el presupuesto de cálculo, se seleccionan entre las características de la obtención y la obtención de la información.
- `outputs/skill-freeze-inspector.md`: Dado PyTorch  modelo, informe qué parámetros pueden ser entrenados, qué BatchNorm está en el modo de evaluación, y si el optimizador realmente recibe parámetros entrenados habilidades.

## 练习(Ejercicios)

1. **（简单）**En el mismo conjunto de datos CIFAR, se`ResNet18`Se trata de un sistema de detección de diferencias entre los diferentes tipos de datos y los diferentes tipos de datos.
2. **（中等）**Por lo tanto, se puede decir que`base_lr = 1e-1`Se pone en la etapa de la huella, no en la de la misión.`discriminative_param_groups`辅助函数恢复──记录每阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集, por ejemplo CheXpert-small、PatchCamelyon 或 HAM10000, comparar tres formas: a) ImageNet 预训结骨干加线性头; b) ImageNet 预训后端到微调; c) Desde zero训报告各自准确率和计算成本──数据集达到多大时,从零训开始具有竞争力?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 特征提取（Feature extraction） | “冻结骨干，训练任务头” | 骨干参数冻结，只有新的分类头接收梯度 |
| 微调（Fine-tuning） | “端到端重训” | 全部参数可训练，学习率通常远低于从零训练 |
| 差异化学习率（Discriminative LR） | “早期层用小学习率” | 优化器参数组中，早期阶段学习率是后期阶段的一部分 |
| 逐层学习率衰减（Layer-wise LR decay） | “平滑的学习率梯度” | 各层学习率乘以 decay^(L - k)，常用于 Transformer 微调 |
| 灾难性遗忘（Catastrophic forgetting） | “模型忘了 ImageNet” | 学习率过高，在学到新任务信号之前就覆盖预训练特征 |
| BN 统计量漂移（BN statistics drift） | “运行均值错了” | BatchNorm 的 running_mean/var 在不同于当前任务的分布上计算，悄悄损害准确率 |
| 线性探测（Linear probe） | “冻结骨干加线性头” | 对预训练特征的评估，即冻结表征之上最佳线性分类器的准确率 |
| 灾难性崩溃（Catastrophic collapse） | “所有输入都预测成同一类” | 微调学习率高到在任务头梯度稳定前就破坏特征时发生 |

## 延伸阅读(Lea más)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): Cuantificación de diferentes niveles de características de la migración
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)Diferencias entre la tasa de aprendizaje y la forma original de la comprensión gradual, el pensamiento puede ser transferido directamente a la visión
- [timm 文档](https://huggingface.co/docs/timm): Moderno de la visión y su formación en el tiempo de la formación
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)Por qué es importante la precisión de la investigación y cómo se puede informar correctamente
