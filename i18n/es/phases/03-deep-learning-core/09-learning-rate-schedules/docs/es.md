# 学习率调度与预热(Templas de aprendizaje y calentamiento)

> El único superparámetro más importante es la tasa de aprendizaje. No es la estructura, no el conjunto de datos, ni la función activa.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers），第 03.08 课（权重初始化，Weight Initialization）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la realización de la cero恒定、cada de la disminución de las escaleras、余弦退火、预热加余弦以及单周期(1 ciclo)
- 演示学习率选择的三种失效模式:发散 (过高) 停滞 (过低) y振荡 (不衰减)
- 解释基于亚当的优化器为什么需要预热(Warmup),以及预热如何稳定早期训练
- En comparación con las cinco modalidades de la misma tarea, el presupuesto de entrenamiento se adapta a un programa determinado.

## 问题(El problema)

El índice de aprendizaje se establece en 0.1, el entrenamiento se disemina, los 3 pasos se incrementan hasta infinidad. Se establece en 0.0001, el entrenamiento se ralentiza, el modelo de los 100 turnos sigue casi parado en un estado de alquiler. Se establece en 0.01, los primeros 50 turnos se entrenan normalmente, y los siguientes pasos se desplazan por el mínimo que nunca se puede alcanzar.

La tasa de aprendizaje óptima no es una constante, sino que cambia con el entrenamiento. La primera fase requiere un gran paso rápido de exploración, la segunda etapa requiere un pequeño paso para alcanzar el mínimo de punta. La tasa de precisión del 90% y el 95% del modelo, la diferencia suele estar en la moderación.

过去三年发表的每个主要模型都使用学习率调度──Llama 3 使用峰值 lr=3e-4、2000步预热,再余弦衰减至3e-5──GPT-3 使用 lr=6e-4,在前3.75亿词元上预热──

Necesitas entender la modulación, ya que el valor predeterminado no siempre se adapta a tu problema.

## 概念(El concepto)

### 恒定学习率(Rata de aprendizaje constante)

El método más simple: escoger un número, cada paso lo usamos.

```math
\text{lr}(t) = \text{lr}_0
```

Es muy poco lo mejor: o en el entrenamiento posterior es demasiado alto, o en el entrenamiento temprano es demasiado bajo, o bien es demasiado pequeño, pero para un entrenamiento superior a una hora, es muy malo.

### 阶梯衰减 (Paseo de descomposición)

El método tradicional de ResNet 时代, en la proporción de las rotas fijas, reduce la tasa de aprendizaje, generalmente a 10 veces menor.

```math
\text{lr}(t) = \text{lr}_0 \cdot \gamma^{\lfloor \text{epoch} / \text{step\_size} \rfloor}
```

$\gamma = 0.1$、step_size = 30 significa que cada 30 vueltas se reducirá a la 1/10 original.

 El problema es el mejor tiempo de desaceleración dependiendo del conjunto de datos y la estructura otro problema es la necesidad de reajustar cuándo baja  cambio es repentina, el cambio de la tasa de aprendizaje puede provocar pérdidas de punta

### 余弦退火(Cosine Anning)

沿余弦曲线 de la mayor tasa de aprendizaje de la tasa de desaceleración a la mínima:

```math
\text{lr}(t) = \text{lr}_{\min} + 0.5 \cdot (\text{lr}_{\max} - \text{lr}_{\min}) \cdot \left(1 + \cos\left(\frac{\pi t}{T}\right)\right)
```

Entre ellos $t$Para el número de pasos,$T$Por el número de pasos.

$t=0$时,余弦项为 1, por lo tanto $\text{lr} = \text{lr} _{\max}$El artículo 1$t=T$时,余弦项为 -1, por lo tanto $\text{lr} = \text{lr} _{\min}$: en el principio la disminución se acelera, en el medio se acelera, en el final se acelera de nuevo.

Este es el programa de la mayoría de las tareas de entrenamiento moderno.$\text{lr} _{\max}$Y $\text{lr} _{\min}$Exterior, no hay necesidad de superparámetro de ajuste.

### 预热: ¿Por qué empiezas pequeño?

Adam y otros sistemas de optimización de adaptación. La media y la diferencia de escala en movimiento. En los pasos 0 estos cálculos se inician en cero, y las primeras actualizaciones de escala son de carácter estadístico.

预热解决了这一点. 首先使用很小的学习率,通常为lr_max / warmup_steps,甚至为零,再在前 $N$步线性升至 $\text{lr}_{\max}$ Cuando se alcanza la tasa de aprendizaje completa, la estadística de Adam ya está estable

```math
\text{lr}(t) = \text{lr}_{\max} \cdot \frac{t}{\text{warmup\_steps}} \quad \text{for } t < \text{warmup\_steps}
```

典型预热时长为总训练步数的 1-5%──Llama 3 utilizó aproximadamente 1.8 millones de palabras en el entrenamiento,预热 2000 步──GPT-3 在前3.75亿词元上预热──

### 线性预热加余弦衰减(Calentamiento lineal + desintegración cosínica)

现代默认方案:先线性升高,再余弦衰减:

```
if t < warmup_steps:
    lr(t) = lr_max * (t / warmup_steps)
else:
    progress = (t - warmup_steps) / (total_steps - warmup_steps)
    lr(t) = lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))
```

Llama、GPT、PaLM 和多数现代 Transformer 都使用它──预热防止早期不稳定,余弦衰减使模型落在良好的最小值──

### 单周期策略(1 ciclo Política)

Leslie Smith en 2018 descubrió: la primera mitad del entrenamiento aumentará la tasa de aprendizaje de bajo a alto, la segunda mitad volverá a bajar.

理论是: alta tasa de aprendizaje hacia optimización de la trayectoria de la industria del ruido, hasta la regularización regularidad.

```
阶段 1（0 到 T/2）：学习率从 lr_max/25 升至 lr_max
阶段 2（T/2 到 T）：学习率从 lr_max 降至 lr_max/10000
```

固定计算预算下,1 ciclo 往往比余弦退火训练更快──代价是必须提前知道总步数──

### 调度形状(Formas de horario)

```mermaid
graph LR
    subgraph "恒定（Constant）"
        C1["lr"] --- C2["lr"] --- C3["lr"]
    end

    subgraph "阶梯衰减（Step Decay）"
        S1["0.1"] --- S2["0.1"] --- S3["0.01"] --- S4["0.001"]
    end

    subgraph "余弦退火（Cosine Annealing）"
        CS1["lr_max"] --> CS2["缓慢"] --> CS3["陡峭"] --> CS4["lr_min"]
    end

    subgraph "预热加余弦（Warmup + Cosine）"
        WC1["0"] --> WC2["lr_max"] --> WC3["余弦"] --> WC4["lr_min"]
    end
```

### 决策流程图(Cáplos de flujo de decisiones)

```mermaid
flowchart TD
    Start["选择学习率调度"] --> Know{"知道训练<br/>总步数吗？"}

    Know -->|"是"| Budget{"计算预算？"}
    Know -->|"否"| Constant["使用恒定学习率<br/>配合手动衰减"]

    Budget -->|"大（数天/数周）"| WarmCos["预热加余弦衰减<br/>（Llama/GPT 默认）"]
    Budget -->|"小（数小时）"| OneCycle["单周期策略（1cycle）<br/>（收敛最快）"]
    Budget -->|"中等"| Cosine["余弦退火<br/>（稳妥默认）"]

    WarmCos --> Warmup["预热 = 步数的 1-5%"]
    OneCycle --> FindLR["通过学习率范围测试找 lr_max"]
    Cosine --> MinLR["设置 lr_min = lr_max / 10"]
```

### 已发表模型的实际数值(Números reales de modelos publicados)

```mermaid
graph TD
    subgraph "已发表的学习率配置"
        L3["Llama 3 (405B)<br/>峰值：3e-4<br/>预热：2000 步<br/>调度：余弦衰减至 3e-5"]
        G3["GPT-3 (175B)<br/>峰值：6e-4<br/>预热：375M 词元<br/>调度：余弦衰减至 0"]
        R50["ResNet-50<br/>峰值：0.1<br/>无预热<br/>调度：第 30、60、90 轮阶梯衰减 x0.1"]
        B["BERT (340M)<br/>峰值：1e-4<br/>预热：10K 步<br/>调度：线性衰减"]
    end
```

```figure
lr-schedule
```

## 动手实现(Construirlo)

### 步骤 1:调度函数(Pase 1: Funciones de horario)

Cada función recibe el número de pasos anteriores, regresa a la tasa de aprendizaje de ese paso.

```python
import math


def constant_schedule(step, lr=0.01, **kwargs):
    return lr


def step_decay_schedule(step, lr=0.1, step_size=100, gamma=0.1, **kwargs):
    return lr * (gamma ** (step // step_size))


def cosine_schedule(step, lr=0.01, total_steps=1000, lr_min=1e-5, **kwargs):
    if step >= total_steps:
        return lr_min
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * step / total_steps))


def warmup_cosine_schedule(step, lr=0.01, total_steps=1000, warmup_steps=100, lr_min=1e-5, **kwargs):
    if total_steps <= warmup_steps:
        return lr * (step / max(warmup_steps, 1))
    if step < warmup_steps:
        return lr * step / warmup_steps
    progress = (step - warmup_steps) / (total_steps - warmup_steps)
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * progress))


def one_cycle_schedule(step, lr=0.01, total_steps=1000, **kwargs):
    mid = max(total_steps // 2, 1)
    if step < mid:
        return (lr / 25) + (lr - lr / 25) * step / mid
    else:
        progress = (step - mid) / max(total_steps - mid, 1)
        return lr * (1 - progress) + (lr / 10000) * progress
```

### 步骤 2:可视化全部调度(Pase 2: Visualizar todas las agendas)

Imprimir el texto, mostrar cómo las diferentes modalidades cambian con el entrenamiento.

```python
def visualize_schedule(name, schedule_fn, total_steps=500, **kwargs):
    steps = list(range(0, total_steps, total_steps // 20))
    if total_steps - 1 not in steps:
        steps.append(total_steps - 1)

    lrs = [schedule_fn(s, total_steps=total_steps, **kwargs) for s in steps]
    max_lr = max(lrs) if max(lrs) > 0 else 1.0

    print(f"\n{name}:")
    for s, lr_val in zip(steps, lrs):
        bar_len = int(lr_val / max_lr * 40)
        bar = "#" * bar_len
        print(f"  Step {s:4d}: lr={lr_val:.6f} {bar}")
```

### 步骤 3: training网络(Pase 3: Red de capacitación)

Utiliza la misma red simple de dos niveles y un conjunto de datos redondo que las clases anteriores, pero ahora cambia de formación.

```python
import random


def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def relu(x):
    return max(0.0, x)


def relu_deriv(x):
    return 1.0 if x > 0 else 0.0


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


def train_with_schedule(schedule_fn, schedule_name, data, epochs=300, base_lr=0.05, **kwargs):
    random.seed(0)
    hidden_size = 8
    total_steps = epochs * len(data)

    std = math.sqrt(2.0 / 2)
    w1 = [[random.gauss(0, std) for _ in range(2)] for _ in range(hidden_size)]
    b1 = [0.0] * hidden_size
    w2 = [random.gauss(0, std) for _ in range(hidden_size)]
    b2 = 0.0

    step = 0
    epoch_losses = []

    for epoch in range(epochs):
        total_loss = 0
        correct = 0

        for x, target in data:
            lr = schedule_fn(step, lr=base_lr, total_steps=total_steps, **kwargs)

            z1 = []
            h = []
            for i in range(hidden_size):
                z = w1[i][0] * x[0] + w1[i][1] * x[1] + b1[i]
                z1.append(z)
                h.append(relu(z))

            z2 = sum(w2[i] * h[i] for i in range(hidden_size)) + b2
            out = sigmoid(z2)

            error = out - target
            d_out = error * out * (1 - out)

            for i in range(hidden_size):
                d_h = d_out * w2[i] * relu_deriv(z1[i])
                w2[i] -= lr * d_out * h[i]
                for j in range(2):
                    w1[i][j] -= lr * d_h * x[j]
                b1[i] -= lr * d_h
            b2 -= lr * d_out

            total_loss += (out - target) ** 2
            if (out >= 0.5) == (target >= 0.5):
                correct += 1
            step += 1

        avg_loss = total_loss / len(data)
        accuracy = correct / len(data) * 100
        epoch_losses.append(avg_loss)

    return epoch_losses
```

### 步骤 4: Compare todas las agendas)

Utiliza la misma red para cada tipo de entrenamiento de regulación, comparando los comportamientos de pérdida y recepción.

```python
def compare_schedules(data):
    configs = [
        ("Constant", constant_schedule, {}),
        ("Step Decay", step_decay_schedule, {"step_size": 15000, "gamma": 0.1}),
        ("Cosine", cosine_schedule, {"lr_min": 1e-5}),
        ("Warmup+Cosine", warmup_cosine_schedule, {"warmup_steps": 3000, "lr_min": 1e-5}),
        ("1cycle", one_cycle_schedule, {}),
    ]

    print(f"\n{'Schedule':<20} {'Start Loss':>12} {'Mid Loss':>12} {'End Loss':>12} {'Best Loss':>12}")
    print("-" * 70)

    for name, schedule_fn, extra_kwargs in configs:
        losses = train_with_schedule(schedule_fn, name, data, epochs=300, base_lr=0.05, **extra_kwargs)
        mid_idx = len(losses) // 2
        best = min(losses)
        print(f"{name:<20} {losses[0]:>12.6f} {losses[mid_idx]:>12.6f} {losses[-1]:>12.6f} {best:>12.6f}")
```

### Paso 5: tasa de aprendizaje demasiado alta o demasiado baja (Pase 5: LR demasiado alta o demasiado baja)

演示三种情况:过高(发散)、过低(缓慢爬行)以及恰当──

```python
def lr_sensitivity(data):
    learning_rates = [1.0, 0.1, 0.01, 0.001, 0.0001]

    print("\nLR Sensitivity (constant schedule, 100 epochs):")
    print(f"  {'LR':>10} {'Start Loss':>12} {'End Loss':>12} {'Status':>15}")
    print("  " + "-" * 52)

    for lr in learning_rates:
        losses = train_with_schedule(constant_schedule, f"lr={lr}", data, epochs=100, base_lr=lr)
        start = losses[0]
        end = losses[-1]

        if end > start or math.isnan(end) or end > 1.0:
            status = "DIVERGED"
        elif end > start * 0.9:
            status = "BARELY MOVED"
        elif end < 0.15:
            status = "CONVERGED"
        else:
            status = "LEARNING"

        end_str = f"{end:.6f}" if not math.isnan(end) else "NaN"
        print(f"  {lr:>10.4f} {start:>12.6f} {end_str:>12} {status:>15}")
```

## 实际应用(Use It)

PyTorch está en`torch.optim.lr_scheduler`En el centro de la ciudad

```python
import torch
import torch.optim as optim
from torch.optim.lr_scheduler import CosineAnnealingLR, OneCycleLR, StepLR

model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1))
optimizer = optim.Adam(model.parameters(), lr=3e-4)

scheduler = CosineAnnealingLR(optimizer, T_max=1000, eta_min=1e-5)

for step in range(1000):
    loss = train_step(model, optimizer)
    scheduler.step()
```

预热加余弦 puede usar lambda 调度器, o HuggingFace 的 `get_cosine_schedule_with_warmup`¿Qué es esto ?

```python
from transformers import get_cosine_schedule_with_warmup

scheduler = get_cosine_schedule_with_warmup(
    optimizer,
    num_warmup_steps=2000,
    num_training_steps=100000,
)
```

La función HuggingFace ∞ es utilizada en muchos casos. Cuando se utiliza un precalentamiento de la cuerdas, el precalentamiento ocupa el 3-5% del total de las cuerdas, se aplica a casi todas las situaciones.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-lr-schedule-advisor.md`Según el entrenamiento de la configuración de recomendación de la tasa de aprendizaje adecuada de la modulación y las superparámetros de la palabra

## 练习(Ejercicios)

1. 实现 índice de decadencia exponencial:$\text{lr}(t) = \text{lr}_0 \cdot \gamma^t$, entre ellos $\gamma = 0.999$                                                                                                                                                                                                                                                              

2. 实现学习率范围测试(LR Range Test, Leslie Smith): entrenar en cientos de pasos, al mismo tiempo que el ritmo de aprendizaje aumentará de 1e-7 índices de grado a 1― dibujar la relación entre el ritmo de aprendizaje y el ritmo de aprendizaje―.

3. Usar el entrenamiento precalentado, por lo que se puede hacer que el entrenamiento precalentado ocupara el 0% de la cantidad total de pasos, el 1% ∼ 5% ∼ 10% ∼ 20%, para encontrar el entrenamiento más estable y adecuado.

4. 实现带热重启的余弦退火(SGDR): cada uno de los dos años$T$步将学习率 Reemplazar para $\text{lr}_{\max}$, otra vez disminuye. En las tareas de entrenamiento más largas, comparación con el estándar de yúnsor.

5. Construir  ajuste de la regulación , controlar el entrenamiento de la pérdida, en la pérdida estable automáticamente de precalentamiento a la interrupción de la cuerda, y en el período de plataforma se prolongó demasiado tiempo para reducir la r r.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “模型学得多快” | 乘以梯度以确定参数更新大小的标量 |
| 调度（Schedule） | “随时间改变学习率” | 将训练步数映射到学习率、旨在优化收敛的函数 |
| 预热（Warmup） | “从小学习率开始” | 前 $N$ 步将学习率从接近零线性升至目标值，以稳定优化器统计 |
| 余弦退火（Cosine Annealing） | “平滑衰减学习率” | 训练期间沿余弦曲线将学习率从 $\text{lr} _{\max}$ 降至 $\text{lr} _{\min}$ |
| 阶梯衰减（Step Decay） | “在里程碑降低学习率” | 每隔固定轮次将学习率乘以一个因子，通常为 0.1 |
| 单周期策略（1cycle Policy） | “先升后降” | Leslie Smith 提出的学习率单周期升降方法，用于更快收敛 |
| 学习率范围测试（LR Range Test） | “找出最佳学习率” | 短暂训练并不断提高学习率，找出损失开始发散的值 |
| 带热重启的余弦调度（Cosine with Warm Restarts） | “重置再重复” | 定期将学习率重置为 $\text{lr} _{\max}$，然后再次衰减（SGDR） |
| 最小学习率（Eta Min） | “学习率下限” | 调度衰减到的最小学习率 |
| 峰值学习率（Peak Learning Rate） | “最大学习率” | 训练期间达到的最高学习率，通常在预热结束时达到 |

## 延伸阅读(Lea más)

- Loshchilov y Hutter,SGDR:带热重启的随机梯度下降(SGDR: Descenso de grado estocástico con reinicios cálidos)(2017): planteó余弦退火和热重启
- Smith,超级收:使用大学习率快速训练神经网络(Super-Convergencia: Entrenamiento muy rápido de redes neuronales utilizando grandes tasas de aprendizaje)(2018):1 ciclo 策略论文
- Touvron 等,Llama 2: open base模型与微调聊天模型(Llama 2: Open Foundation and Fine-Tuned Chat Models) (2023):记录大规模训练使用的预热加余弦调度
- Goyal 等,精确 大批量 SGD:一小时训练 ImageNet(Precisos, Minibatch SGD: Entrenamiento ImageNet en 1 hora)(2017):
