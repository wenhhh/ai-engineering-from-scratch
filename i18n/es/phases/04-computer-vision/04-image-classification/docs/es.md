# 图像分类(Clasificación de imágenes)

> El módulo de clasificación es una función que proyecta la imagen como distribución de la probabilidad de clasificación. El resto de la parte es responsable de conectar el proceso.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- En CIFAR-10 en construcción de extremo a extremo imágenes de tipo flujo de agua: Datos de conjunto, aumento, modelo, ciclo de entrenamiento y evaluación
-  Explicar el papel de los componentes DATALOADER, LOSS, OUTIMINATOR, REDUER, PLUSTRANCE, y predecir cómo cambiará la curva de los componentes en el error de tiempo
- Desde el punto de vista de la mejora mixta, el desembocadero y la etiqueta se plantean, indicando cuándo vale la pena añadirlos
- 阅读混矩阵和单类精确率/召回率表, diagnóstico general precisión tasa no puede revelar los problemas de los conjuntos de datos y modelos

## 问题(El problema)

Cada tarea visual de entrega real, en algún nivel, puede ser reducida a una clase de imágenes. Se puede analizar la clasificación de la región, dividir la clasificación de la imagen, analizar la clasificación de similitud con la clasificación de la clase. Se puede completar correctamente el ciclo de los conjuntos de datos en la clasificación, mejorar la estrategia, perder y evaluar, y puede ser transferida a toda otra tarea en esta etapa.

La mayoría de los errores de clase no están dentro del modelo, sino en la línea fluida: la reducción de errores de entrenamiento no se ha alterado, la mejora de los efectos de etiquetas, la verificación de los errores de entrenamiento, o la tasa de aprendizaje en las 30 primeras filas de entrenamiento, lo que provoca la difusión.

Este curso manual se conecta con la línea de flujo completo, para que cada parte pueda ser revisada.`torchvision.datasets`Se puede ocultar el problema de la estructura.

## 概念(El concepto)

### 分类流水线(La línea de clasificación)

```mermaid
flowchart LR
    A["数据集<br/>（图像 + 标签）"] --> B["增强<br/>（随机变换）"]
    B --> C["归一化<br/>（均值/标准差）"]
    C --> D["数据加载器<br/>（分批 + 打乱）"]
    D --> E["模型<br/>(CNN)"]
    E --> F["逻辑值<br/>(N, C)"]
    F --> G["交叉熵损失"]
    F --> H["评估时<br/>取最大值索引"]
    G --> I["反向传播"]
    I --> J["优化器更新"]
    J --> K["调度器更新"]
    K --> E

    style A fill:#dbeafe,stroke:#2563eb
    style E fill:#fef3c7,stroke:#d97706
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#dcfce7,stroke:#16a34a
```

Cada línea del ciclo puede tener errores.`model(x).softmax()`, todo se calcula un error de gradiente. La potencia sólo se aplica a la entrada, no a la etiqueta, la combinación se aplica a la mezcla.`optimizer.zero_grad()`El salto de la misma se acumula, parece que el ritmo de aprendizaje es muy inestable.

### 交叉、逻辑值与 softmax(Entropia cruzada, logits y softmax)

Por ejemplo , el tipo de imagen que se muestra en la imagen es el tipo de imagen que se muestra en la imagen .`C`个数值, denominado lóg辑值 (logits) ◦ aplican softmax 后, se convierten en distribución de la probabilidad:

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(Cross-entropy) Medir el número negativo de probabilidades de tipo correcto:

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

En el lado derecho forma tiene un valor numérico estable, es decir, a la cantidad de índices y Log-sum-exp)`nn.CrossEntropyLoss`La probabilidad de logro negativo (NLL) se fusiona en una operación, recibiendo directamente el valor lógico original.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, una cantidad sin sentido.

### ¿Por qué funciona el aumento?

CNN tiene un poder de compartir y tiene que ver con el desplazamiento de la imagen, pero no con el corte, el cambio, el color, el movimiento o la ocultación de la imagen. La única forma de mostrar estas variaciones es mostrar las imágenes.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

                                                                                                                                                                                                                                                              

### 混合增强与区域混合(Mixup y corte mezcla)

Normalmente aumenta el cambio de imagen, pero conserva las etiquetas exclusivas.**混合增强（Mixup）**Y**区域混合（Cutmix）**通过同时插值输入和标签, romper esta práctica.

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

Su función es: el modelo no recuerda más los objetivos exclusivos de la memoria, sino que aprende a incrementar los niveles de pérdida de entrenamiento, la tasa de precisión de los exámenes, y también a incrementar los costes de mejoras individuales.

### 标签平滑(Lisquidad de etiqueta)

Es la mezcla de la cercanía.`[0, 0, 1, 0, 0]`Por el objetivo, sino con más pequeño.`eps`(por ejemplo, 0,1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`Por lo tanto, el total sigue siendo de 1)──, lo que impide que el modelo genere un valor lógico arbitrario, casi sin aumentar el costo en cuanto a mejorar la calificación──, ya que PyTorch 1.10 ha sido implementado en `nn.CrossEntropyLoss(label_smoothing=0.1)`¿Qué es eso?

### 准确率之外的评估(Evaluación más allá de la precisión)

总体准确率会掩盖类别不平衡――En las tareas de clase de 9010 de las tasas de clase de dos, siempre se puede prever la mayoría de las clases también 90%―― los siguientes instrumentos para revelar la situación real:

- **逐类别准确率（Per-class accuracy）**: por cada clase de valores numéricos, inmediatamente expuestas de mal desempeño de las categorías.
- **混淆矩阵（Confusion matrix）**¿Qué es esto ?$C \times C$网格,第 $i$¡ ¡ ¡ Qué tan grande !$j$列表示真实类别                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $i$被预测为类别 $j$La cantidad de datos que se pueden obtener en el sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
- **首选 / 前五准确率（Top-1 / Top-5）**: ¿Se encuentra correctamente en el primer 1 o en el primer 5 个预测; Top-5 para ImageNet 很重要, ya que es difícil distinguir entre este tipo de información 诺里奇梗和诺福克梗.
- **校准与期望校准误差（Expected Calibration Error，ECE）**¿Hay un 80% de verdad en la predicción de la confianza en la temperatura de 0,8?

```figure
receptive-field
```

## 动手实现(Construirlo)

### Se trata de un conjunto de datos sintéticos deterministas.

CIFAR-10  almacenado en disco. Para hacer que este curso pueda ser reproducido y ejecutado rápidamente, construimos un conjunto de datos de composición similar a CIFAR: 32x32 imágenes RGB, que contienen modelos que deben aprender.

```python
import numpy as np
import torch
from torch.utils.data import Dataset


def synthetic_cifar(num_per_class=1000, num_classes=10, seed=0):
    rng = np.random.default_rng(seed)
    X = []
    Y = []
    for c in range(num_classes):
        centre = rng.uniform(0, 1, (3,))
        freq = 2 + c
        for _ in range(num_per_class):
            yy, xx = np.meshgrid(np.linspace(0, 1, 32), np.linspace(0, 1, 32), indexing="ij")
            r = np.sin(xx * freq) * 0.5 + centre[0]
            g = np.cos(yy * freq) * 0.5 + centre[1]
            b = (xx + yy) * 0.5 * centre[2]
            img = np.stack([r, g, b], axis=-1)
            img += rng.normal(0, 0.08, img.shape)
            img = np.clip(img, 0, 1)
            X.append(img.astype(np.float32))
            Y.append(c)
    X = np.stack(X)
    Y = np.array(Y)
    idx = rng.permutation(len(X))
    return X[idx], Y[idx]


class ArrayDataset(Dataset):
    def __init__(self, X, Y, transform=None):
        self.X = X
        self.Y = Y
        self.transform = transform

    def __len__(self):
        return len(self.X)

    def __getitem__(self, i):
        img = self.X[i]
        if self.transform is not None:
            img = self.transform(img)
        img = torch.from_numpy(img).permute(2, 0, 1)
        return img, int(self.Y[i])
```

Cada clase tiene su propio patrón de color y frecuencia, reincorporando ruido alto, obligando a los modelos a aprender señales y no a la memoria.

### Paso 2: Normalización y aumento)

Cada línea de flujo de imágenes tiene estas dos variaciones.

```python
def standardize(mean, std):
    mean = np.array(mean, dtype=np.float32)
    std = np.array(std, dtype=np.float32)
    def _fn(img):
        return (img - mean) / std
    return _fn


def random_hflip(p=0.5):
    def _fn(img):
        if np.random.random() < p:
            return img[:, ::-1, :].copy()
        return img
    return _fn


def random_crop(pad=4):
    def _fn(img):
        h, w = img.shape[:2]
        padded = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode="reflect")
        y = np.random.randint(0, 2 * pad)
        x = np.random.randint(0, 2 * pad)
        return padded[y:y + h, x:x + w, :]
    return _fn


def compose(*fns):
    def _fn(img):
        for fn in fns:
            img = fn(img)
        return img
    return _fn
```

剪切前使用反射填充,而不是补零, porque el borde negro es una forma de hacer que el modelo aprenda de manera inútil a ignorar sus señales.

### 第 3 步:混合增强(Etap 3: mezcla)

En el entrenamiento, se mezclan dos imágenes y dos etiquetas en el interior.

```python
def mixup_batch(x, y, num_classes, alpha=0.2):
    if alpha <= 0:
        return x, torch.nn.functional.one_hot(y, num_classes).float()
    lam = float(np.random.beta(alpha, alpha))
    idx = torch.randperm(x.size(0), device=x.device)
    x_mixed = lam * x + (1 - lam) * x[idx]
    y_onehot = torch.nn.functional.one_hot(y, num_classes).float()
    y_mixed = lam * y_onehot + (1 - lam) * y_onehot[idx]
    return x_mixed, y_mixed


def soft_cross_entropy(logits, soft_targets):
    log_probs = torch.log_softmax(logits, dim=-1)
    return -(soft_targets * log_probs).sum(dim=-1).mean()
```

`soft_cross_entropy`Es un cruce de distribución de etiquetas en el software. Cuando el objetivo es un etiquetas exclusivas, se descompone en el tipo de etiquetas exclusivas habitual.

### 第 4 步: entrenamiento ciclo

Completamente combinado: recorriendo un montón de datos, cada lote calcula una escala, cada turno actualiza una reguladora.

```python
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.optim import SGD
from torch.optim.lr_scheduler import CosineAnnealingLR

def train_one_epoch(model, loader, optimizer, device, num_classes, use_mixup=True):
    model.train()
    total, correct, loss_sum = 0, 0, 0.0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        if use_mixup:
            x_m, y_soft = mixup_batch(x, y, num_classes)
            logits = model(x_m)
            loss = soft_cross_entropy(logits, y_soft)
        else:
            logits = model(x)
            loss = nn.functional.cross_entropy(logits, y, label_smoothing=0.1)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        # Training accuracy vs the un-mixed labels `y` is only an approximation
        # when mixup is on (the model saw soft targets, not y). Treat it as a
        # rough progress signal; rely on val accuracy for real performance.
        with torch.no_grad():
            pred = logits.argmax(dim=-1)
            correct += (pred == y).sum().item()
    return loss_sum / total, correct / total


@torch.no_grad()
def evaluate(model, loader, device, num_classes):
    model.eval()
    total, correct = 0, 0
    loss_sum = 0.0
    cm = torch.zeros(num_classes, num_classes, dtype=torch.long)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss = nn.functional.cross_entropy(logits, y)
        pred = logits.argmax(dim=-1)
        for t, p in zip(y.cpu(), pred.cpu()):
            cm[t, p] += 1
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        correct += (pred == y).sum().item()
    return loss_sum / total, correct / total, cm
```

Cada ciclo de entrenamiento de redacción, debe comprobar cinco variables:

1. 训练前调用  entrenamiento`model.train()`, evaluar pre调用 `model.eval()`, cambio de vida y de agresión de los grupos.
2. En el`.backward()`之前调用 `.zero_grad()`¿Qué es eso?
3. 累计指标时使用 `.item()`, evitar que cualquier objeto continúe conservando el cálculo.
4. 评估时使用  evaluación`@torch.no_grad()`, ahorrar memoria y tiempo, evitar accidentes ocultas.
5. Para el valor lógico original y no para la suavidad, la máxima indicación de valor se extrae, el resultado es el mismo, menos una vez la operación.

### Paso 5: ¡Ponga todo en pie!

Uso de la primera clase `TinyResNet`, entrenamiento de varias rondas de evaluación posterior.

```python
from main import synthetic_cifar, ArrayDataset
from main import standardize, random_hflip, random_crop, compose
from main import mixup_batch, soft_cross_entropy
from main import train_one_epoch, evaluate
# TinyResNet comes from the previous lesson (03-cnns-lenet-to-resnet).
# Adjust the import path to wherever you stored the previous lesson's code.
from cnns_lenet_to_resnet import TinyResNet  # example placeholder

X, Y = synthetic_cifar(num_per_class=500)
split = int(0.9 * len(X))
X_train, Y_train = X[:split], Y[:split]
X_val, Y_val = X[split:], Y[split:]

mean = [0.5, 0.5, 0.5]
std = [0.25, 0.25, 0.25]
train_tf = compose(random_hflip(), random_crop(pad=4), standardize(mean, std))
eval_tf = standardize(mean, std)

train_ds = ArrayDataset(X_train, Y_train, transform=train_tf)
val_ds = ArrayDataset(X_val, Y_val, transform=eval_tf)

train_loader = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=0)
val_loader = DataLoader(val_ds, batch_size=256, shuffle=False, num_workers=0)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = TinyResNet(num_classes=10).to(device)
optimizer = SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)
scheduler = CosineAnnealingLR(optimizer, T_max=10)

for epoch in range(10):
    tr_loss, tr_acc = train_one_epoch(model, train_loader, optimizer, device, 10, use_mixup=True)
    va_loss, va_acc, _ = evaluate(model, val_loader, device, 10)
    scheduler.step()
    print(f"epoch {epoch:2d}  lr {scheduler.get_last_lr()[0]:.4f}  "
          f"train {tr_loss:.3f}/{tr_acc:.3f}  val {va_loss:.3f}/{va_acc:.3f}")
```

En el conjunto de datos sintetizados, en cinco ciclos se puede alcanzar una tasa de precisión de verificación casi perfecta, que es exactamente el objetivo: demostrar que el flujo de agua es correcto, el modelo puede aprender a aprender el contenido.

### Paso 6: Lea la matriz de confusión)

Sólo mira la tasa de precisión nunca se sabe dónde está el modelo equivocado, con la matriz puede.

```python
def print_confusion(cm, labels=None):
    c = cm.shape[0]
    labels = labels or [str(i) for i in range(c)]
    print(f"{'':>6}" + "".join(f"{l:>5}" for l in labels))
    for i in range(c):
        row = cm[i].tolist()
        print(f"{labels[i]:>6}" + "".join(f"{v:>5}" for v in row))
    print()
    tp = cm.diag().float()
    fp = cm.sum(dim=0).float() - tp
    fn = cm.sum(dim=1).float() - tp
    prec = tp / (tp + fp).clamp_min(1)
    rec = tp / (tp + fn).clamp_min(1)
    f1 = 2 * prec * rec / (prec + rec).clamp_min(1e-9)
    for i in range(c):
        print(f"{labels[i]:>6}  prec {prec[i]:.3f}  rec {rec[i]:.3f}  f1 {f1[i]:.3f}")

_, _, cm = evaluate(model, val_loader, device, 10)
print_confusion(cm)
```

行是真类,列是预测类. Número de no-contradictores entre las categorías 3 y 5, que explican que el modelo mezcla estas dos categorías, proporcionando un punto de partida para la recopilación de datos específicos o la mejora de las categorías.

## 实际应用(Use It)

`torchvision`Para el verdadero CIFAR-10, el flujo completo de agua sólo necesita cuatro pasos más para un ciclo de entrenamiento.

```python
from torchvision.datasets import CIFAR10
from torchvision.transforms import Compose, RandomCrop, RandomHorizontalFlip, ToTensor, Normalize

mean = (0.4914, 0.4822, 0.4465)
std = (0.2470, 0.2435, 0.2616)
train_tf = Compose([
    RandomCrop(32, padding=4, padding_mode="reflect"),
    RandomHorizontalFlip(),
    ToTensor(),
    Normalize(mean, std),
])
eval_tf = Compose([ToTensor(), Normalize(mean, std)])

train_ds = CIFAR10(root="./data", train=True,  download=True, transform=train_tf)
val_ds   = CIFAR10(root="./data", train=False, download=True, transform=eval_tf)
```

Nota dos puntos: el valor medio y el estándar**数据集专用的**, en el CIFAR-10  entrenamiento conjunto y no en ImageNet 上计算; Reflexión de relleno es la estrategia de corte de la comunidad de forma predeterminada.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-classifier-pipeline-auditor.md`Según el manual de entrenamiento de auditoría de la cantidad de cambios mencionado anteriormente, señaló que los primeros proyectos de infracción fueron:
- `outputs/skill-classification-diagnostics.md`: la lista de nombres de clases y de clases, el resumen de cada clase de problemas, y propone una de las habilidades de la revisión de sugerencias que más afectan.

## 练习(Ejercicios)

1. **（简单）**En el conjunto de datos de síntesis, entre activar y desactivar Mixup, entrenar el mismo modelo en cinco ramas.
2. **（中等）**实现 Cutout: en cada imagen de entrenamiento, elegir de forma arbitraria un cuadrado de 8x8 置零;; realizar un proceso de descomposición Comparación: no aumentar; 水平翻转加剪剪; 水平翻转加剪;  Cutout; 水平翻转加剪加 Mixup;; Reporte de cada configuración de la verificación de la precisión de la tasa de
3. **（困难）**Construir CIFAR-100 流水线(100 类, igual tamaño de entrada), repetir una vez ResNet-34 训练, controlará la tasa de precisión y la diferencia de resultados públicos en 1% 以内;; expansión:扫描三种学习率和两种权重衰减,记录到本地CSV,生成最终混矩阵中最常见混的汇总表;;

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 逻辑值（Logits） | “原始输出” | 每张图像在 softmax 前的 C 维向量；交叉熵需要它，而不是经过 softmax 的值 |
| 交叉熵（Cross-entropy） | “损失” | 正确类别概率的负对数；将 log-softmax 和 NLL 合并为一次稳定运算 |
| 数据加载器（DataLoader） | “批次生成器” | 为数据集封装打乱、分批和可选的多进程加载；半数训练错误常被归咎于它 |
| 数据增强（Augmentation） | “随机变换” | 训练时保持标签不变的任意像素级变换，教会 CNN 本来不具备的不变性 |
| 混合增强 / 区域混合（Mixup / Cutmix） | “混合两张图像” | 同时混合输入和标签，让分类器学习平滑插值而非硬边界 |
| 标签平滑（Label smoothing） | “更软的目标” | 用 (1-eps+eps/C, eps/C, ...) 替代独热标签，改善校准并略微提高准确率 |
| 前 k 准确率（Top-k accuracy） | “Top-5” | 正确类别在概率最高的 k 个预测中；用于存在真正模糊类别的数据集 |
| 混淆矩阵（Confusion matrix） | “错误所在” | C x C 表，(i, j) 统计真实类别 i 被预测为 j 的图像数；对角线正确，非对角线指出应修复什么 |

## 延伸阅读(Lea más)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/)El curso de formación de la línea de agua es el más claro
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)Estos pequeños trucos pueden mejorar la precisión de ResNet en ImageNet en un 34%
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412):Mixup Original Essay, 3 páginas Teoría más experimentos convincentes
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599): demostrar moderno la calificación de la red no es buena, y no con un parámetro de la escala resolver el problema
