# 优化器(Optimizadores)

> La escala baja te dice hacia dónde vas, pero no te indica cómo te vas.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Usando Python desde cero para implementar SGD 带动量的 SGD 亚当 和亚当W 优化器
- 解释 Adam's偏差修正(Bias Corrección) cómo compensar entrenamiento temprano零 inicialización
- En la misma tarea, demuestra por qué AdamW es mejor que con L2
- Para transformador,CNN,GAN y micro调选合适的优化器与默认超参数

## 问题(El problema)

¿Has calculado la escala, sabes que el número 4,721 de peso debe ser reducido a 0,003 para reducir la pérdida? Pero ¿cuál es el número 0,003? ¿Cómo se puede acortar? ¿El número 1 y el número 1,000 deben moverse a la misma distancia?

Normal gradiente baja en cada paso a cada parámetro aplicado la misma tasa de aprendizaje:$w = w - \text{lr} \cdot \text{gradient}$ Esto trae tres problemas, haciendo difícil el entrenamiento real de las redes neuronales

La primera es la oscilación. La pérdida de curvatura es muy pequeña, como una taza plana, más como un valle estrecho. La gradiencia se dirige hacia la dirección transversal del valle, no a lo largo de la dirección de la oscilación. La disminución de la gradiencia se produce en una dimensión estrecha y rebote, pero se produce en una dirección útil.

En segundo lugar, todos los elementos con el mismo índice de aprendizaje no son razonables. Algunos tienen que actualizarse mucho.

El tercer es el punto de sellado. Hay una gran escala en la superficie de la curva de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de la superficie de

Adam  resolvió los tres problemas. Mantenía dos promedios móviles para cada parámetro: el promedio de gradiente (tempo de movimiento, movimiento de movimiento) y el promedio de gradiente cuadrado (tempo de aprendizaje de adaptación, tratamiento de diferentes dimensiones).

## 概念(El concepto)

### 随机梯度下降(Descenso de gradiente estocástico, SGD)

Última mejoría en la cantidad de mini-batches, en la dirección opuesta.

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 significa el uso de un conjunto de datos de la escala de estimación, no de todo el conjunto de datos. Este ruido es realmente beneficioso, puede ayudar a escapar del valor mínimo local de la punta, pero también puede causar oscilación.

La tasa de aprendizaje es el único parámetro de regulación. La tasa de aprendizaje es demasiado alta para hacer que las pérdidas se dispersen, y la tasa de aprendizaje es demasiado larga. La mejor calidad depende de la estructura, los datos, el tamaño del lote y la etapa de entrenamiento actual.

### 动量(Momento)

Aunque se usa con frecuencia, la metáfora de la pequeña bola de rolado es muy exacta.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

Beta (normalmente 0.9) control conserva mucho historial.$\beta = 0.9$时,动量大致对应 recientes 10 梯度的平均值$1 / (1 - 0.9) = 10$)。

Esto puede resolver la oscilación: la concentración de gradientes de la dirección, la concentración de gradientes de la dirección, la reducción de gradientes de la dirección, la reducción de la frecuencia de los cambios en los movimientos de la longitud y la velocidad de la longitud.

 Valor real: en el caso de pérdidas en condiciones malas, un SGD solo puede necesitar 10.000 pasos; en el mismo problema, la cantidad de SGD$\beta = 0.9$) normalmente sólo se necesitan 3.000-5.000 pasos. Esto no es una pequeña aceleración.

### 均方根传播 (RMSProp)

El primer método de aprendizaje de autoadaptación de parámetros realmente efectivo, propuesto por Hinton en el curso de Coursera, nunca ha sido publicado oficialmente.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均──梯度持续较大的参数除以较大的数,有效学习率较小;梯度较小的参数除以较小的数,有效学习率较大──

Esto resuelve el problema de que todos los parámetros de una tasa de aprendizaje.

Epsilon (normalmente 1e-8) para evitar que los parámetros no se hayan actualizado cuando se hayan eliminado a zero.

### Adam:动量加 RMSProp ((Adam: Momentum + RMSProp)

Adam 结结结了两种思想, para cada parámetro维护两个 índices de movimiento promedio:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**Es la mayoría de las explicaciones ignoradas.$m_1 = (1 - \beta_1) \cdot \text{gradient}$¿Qué es eso?$\beta_1 = 0.9$Sólo es que...$0.1 \cdot \text{gradient}$, , , , , , porque el promedio móvil aún no está previsto.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

El primer paso.$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100 步,$(1 - 0.9^{100})$约为1.0,修正作用消失──偏差修正在最初约10步很重要,约50步后便无关紧紧要──

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

Adán 默认值:$\text{lr} = 0.001$¿Qué es esto?$\beta_1 = 0.9$¿Qué es esto?$\beta_2 = 0.999$¿Qué es esto?$\epsilon = 10^{-8}$ Estos valores de seguridad se aplican al 80% de los problemas  no funciona, primero se modifica, luego se vuelve a modificar $\beta_2$, casi no hay necesidad de modificar$\beta_1$O $\epsilon$¿Qué es eso?

### AdamW: (Respeto de peso hecho bien)

L2 Normalmente se añade a la pérdida$\lambda w^2$ En el SGD ordinario, esto equivale a pérdida de peso (decaída de peso), es decir, a cada paso de la pérdida de peso.$\lambda w$Pero en Adán, esta relación de igualdad no existe.

Loshchilov y Hutter: Después de añadir L2 a la pérdida, cuando Adam trata de la gradiencia, la tasa de aprendizaje de autoadaptación también se reduce en la normalización. Los parámetros de la gradiencia de diferencia obtienen menos normalización, los parámetros de la diferencia de diferencia obtienen más. Esto no es lo que quieres, no necesitas depender de la normalización de la estadística de la gradiencia.

AdamW en Adam 更新 después de la aplicación directa de la pérdida de peso, resuelve este problema:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) no se ha reducido el factor de adaptación de Adán, cada elemento se ha reducido en la misma proporción.

Esto parece ser un pequeño detalle, en realidad no. En casi todas las tareas, AdamW urbanos recibe mejor solución que Adam + L2.

### 學习率: lo más importante 超参数(Taxa de aprendizaje: El hiperparámetro más importante)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

Solo ajustar un superparámetro, en la tasa de aprendizaje, la tasa de aprendizaje cambia 10 veces el impacto, más grande que cualquier decisión de estructura que tome.

- SGD:lr = 0,01 a 0,1
- Adam / AdamW:lr = 1e-4 hasta 3e-4
- 微调预训练模型:lr = 1e-5 hasta 5e-5
- Previo alquiler: entre el 1 y el 10% de los pasos del curso

### 优化器对比 (Optimizador de comparación)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### Cada optimizador gana)

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(Construirlo)

### 步骤 1: ordinario SGD(Pase 1: SGD de vainilla)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(Pase 2: SGD con Momentum)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:Adán(Pase 3: Adán)

```python
import math

class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4:AdánW(Pase 4:AdánW)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### Paso 5: Entrenamiento contra el otro

En el conjunto de datos de la clase 05 , se utiliza cuatro equipos de optimización para entrenar la misma red de dos niveles, comparando la situación de recepción.

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Use It)

PyTorch  optimizador de procesamiento de parametros 梯度剪和学习率调度:

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、(schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用调度器.step(),是隐藏错误的常见来源──

 Para CNN, muchos practicantes siguen prefiriendo llevar la cantidad de SGD ((lr=0.1、momentum=0.9、weight_decay=1e-4), junto a las escaleras o la regla de los cuerpos.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-optimizer-selector.md`: para la elección de arquitectura adecuada optimizador y la tasa de aprendizaje de la decisión

## 练习(Ejercicios)

1. 实现 Nesterov 动量, en la posición anterior$w - \text{lr} \cdot \beta v$) y no la actual posición de la escala de cálculo.

2. 实现 aprendizaje de la tasa de precalentamiento: el primer 10% de los pasos de entrenamiento de 0 线性升至 max_lr,再余弦衰退至0── en comparación con Adam con precalentamiento y con precalentamiento no, la medición en el conjunto de datos de forma redonda alcanza el 90% 准确率分别需要多少轮──

3. En el entrenamiento de Adam, el seguimiento de cada parámetro de la tasa de aprendizaje efectiva:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$¿Todos los parámetros se actualizan a la misma velocidad?

4. 实现 según la totalidad de las dimensiones de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación de la formación de la formación de la formación en la formación en la formación en la formación de la formación de la formación de la formación de la formación de la formación en la formación de la formación en la formación en la formación en la formación en la formación en la formación de la formación de la formación en la formación en la formación en la formación de la formación en la formación en la formación en la formación en la formación en la formación de la formación en la formación en la formación en la formación en la formación de la formación en la formación en la formación en la formación en la formación de la formación en la formación de la formación en la formación en la formación en la formación de la

5. En la red de gran peso comparado con AdamW── se iniciará el peso de propiedad en el [-5, 5] como un valor de ascenso, muy mayor que el alcance normal── establecer peso_descenso=0.1, entrenar 200 rutas── dibujar dos tipos de equipos de optimización.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Lea más)

- Kingma 与 Ba,Adam:一种随机优化方法 (Adán: Un método para la optimización estocástica) (2014):Adam 原始论文,包含收分析和偏差修正推导
- Loshchilov y Hutter,解权重衰减正则化(Descoupled Weight Decay Regularization)(2017): prueba L2正则化与权重衰减在亚当中不等价,并提出亚当W
- Smith, para el entrenamiento de la red neuronal de la tasa de aprendizaje de ciclo (Rate of Cyclical Learning for Training Neural Networks)(2017): propone la tasa de aprendizaje de la gama de pruebas y la red de ciclo, sin necesidad de volver a regular la tasa de aprendizaje fija
- Ruder,梯度下降优化算法概述(Una descripción general de los algoritmos de optimización de descenso gradual)(2016): abarca varios cambios en los mecanismos de optimización, incluye una clara comparación y una explicación directa
