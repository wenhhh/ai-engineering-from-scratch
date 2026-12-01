# 优化(Optimización)

> 訓練神經网络, no es más que buscar el punto más bajo del valle.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde零实现普通梯度下降 (Descenso Gradiente, GD) 带动量的随机梯度下降 (Descenso Gradiente, SGD) y Adán
- Comparar la situación de la recepción en la función Rosenbrock, explica Adam por qué cada peso se adapta a ajustar la tasa de aprendizaje
- 区分凸与非凸损失曲面, explicación 点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热), mejorar la estabilidad de la formación

## 问题(El problema)

Tu función tiene pérdida, te dice que el modelo está equivocado. Tienes gradiente, te dice en qué dirección aumentará la pérdida. Ahora, necesitas una estrategia de descenso.

El método más directo es simple: moverse en dirección opuesta a la escala, con un número de pasos reducidos de la tasa de aprendizaje, y luego repetir. Esto es la escala de baja, y es válido. Pero la tasa de aprendizaje es demasiado grande, va directamente a través del fondo del valle, rebote en ambos lados.

Cada optimizador del aprendizaje profundo está respondiendo a la misma pregunta: ¿cómo llegar más rápido, más confiable al fondo del valle?

## 概念(El concepto)

### 优化的含义(Qué significa optimización)

优化是寻找使函数最小化 (±最大化) 的输入值──在机器学习中, la función es pérdida, la输入 es el peso del modelo──训练就是优化──

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### Normal梯度下降 (vanilla))

Es el mejor optimizador más simple. El cálculo de la pérdida en relación con cada gradiente de peso, el peso se mueve en dirección opuesta a cada gradiente, y el ritmo de aprendizaje se reduce a un ritmo más largo.

```math
w = w - \text{lr} \cdot \text{gradient}
```

Es todo el algoritmo, sólo una línea.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### El índice de aprendizaje: el hiperparámetro más importante)

Rate de aprendizaje) control, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision, decision

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

没有公式能直接给出合适的学习率,需要通过实验寻找──常用起点是:Adam = 0.001,带动量的 SGD = 0.01──

### SGD、 lote y pequeño lote(SGD vs lote y mini lote)

Normal gradiente baja en cada actualización antes de calcular la gradiente de todo el conjunto de datos, llamado gradiente baja en lote (Batch Gradient Descent) ⋅ Es estable, pero la velocidad es lenta ⋅

随机梯度下降(SGD) se calcula en un solo ejemplar de随机梯度, luego se actualiza inmediatamente.

‧ 小批量梯度下降‧ (Mini lote Descenso Gradiente) 折中处理:在一小批样本‧ (32、64、128、256 个) 上计算梯度,再更新──这是实践中普遍使用的方法──

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

El ruido del entrenamiento SGD y de la pequeña cantidad no es deficiente.

### 动量:滚下山坡的球(Momento: la bola rodando hacia abajo)

Normalmente, la tendencia a bajar sólo se ve en la tendencia actual. Si la tendencia a bajar de la tendencia es muy frecuente en el valle estrecho, el progreso es lento.

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

Se puede comparar a una bola que se arrolla por la ladera: no se encuentra en cada levantamiento, se detiene y se reinicia, sino que se acumula en la misma dirección, mientras que disminuye la oscilación.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`(normalmente 0.9) control conserva mucho historia;;beta 越大,动量越强;; ruta越平滑, pero la respuesta a los cambios de dirección es cada vez más lenta;;

### Adam: rate de aprendizaje adaptativo)

No es necesario aprender a diferentes niveles. Es muy poco posible obtener un peso de gran escala, pero en el final de la vida debe darse un paso más grande.

Adam(autoadaptación, Estimación de Momento Adaptativo) para cada peso de seguimiento dos cantidades:

1. Un segundo,$m$): gradiente de movimiento medio
2. Segundo momento,$v$): gradiente cuadrado de la media de movimiento

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

关键在于                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `sqrt(v_hat)` Gran escala a la adaptación a grandes números, pequeña escala a la adaptación a pequeños números, cada peso obtiene su propio ritmo de aprendizaje.

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8` Estos valores de seguridad son eficaces para la mayoría de los problemas

### 學习率调度 (programas de tasas de aprendizaje)

固定学习率 (FCC) es una forma de desvio. En el entrenamiento inicial se espera que el paso principal sea rápido.

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸(convexa vs no convexa)

Función convexa) no tiene un local de valor mínimo: cada local de valor mínimo es el valor mínimo de todo el lugar.$f(x) = x^2$Esta segunda función es una función de forma que su valor mínimo es único.

La función de pérdida de la red neuronal no es de gran tamaño, contiene muchos puntos de la región.

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

En la práctica, la mínima de la red neuronal de alto nivel es muy poco problema de composición. La mayoría de las pérdidas de la mínima de la red neuronal se acercan a la mínima de la red.

### 损失曲面可视化 (perdida de visualización del paisaje)

损失是权重的函数――对于含有100万权重模型,损失曲面 (Loss Landscape) se encuentra en 1.000.000001 维空间―― en el espacio de peso elegimos las dos direcciones, en estas dos direcciones dibujamos la pérdida, obtenemos las dos dimensiones de la curvatura para realizar la visualización――

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

La capacidad de generalización de los valores extremos es inferior, la de los valores planos es mejor. Esta es una de las razones por las que el SGD de la carga de volumen es siempre superior a la de Adam en la tasa de precisión de los ensayos finales: su ruido evita que el optimizador se quede en los valores extremos.

```figure
gradient-descent
```

## 动手实现(Construirlo)

### 第 1 步: definición de la función de prueba (Etapón 1: Definición de una función de prueba)

La función Rosenbrock es la base de optimización clásica. Su valor mínimo se encuentra en (1, 1), está en un valle estrecho.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第 2 步:普通梯度下降(Pase 2: Descenso en el gradiente de la vainilla)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第 3 步:带动量的 SGD( Etapa 3: SGD con impulso)

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### Se trata de un proyecto de ley que se ha desarrollado en el campo de la salud.

```python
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

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第 5 步:运行并比较(Pase 5: ejecutar y comparar)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:Adam 收最快──带动量的 SGD 路径更平滑──普通 GD 沿狭窄山谷缓慢前进──

## 实际应用(Use It)

En la práctica, utilizan PyTorch o JAX 优化器── ellas son responsables de la configuración, la disminución de peso, la reducción de peso, la reducción de la velocidad y la aceleración de la unidad de procesamiento gráfico, la GPU.

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- Desde Adam (r=0.001) comenzó, la mayoría de los problemas no necesitan ser modificados en el trabajo.
-  Necesita la mejor tasa de precisión final y puede invertir más costos de modificación, cuando se cambie a SGD de la carga de carga lr=0.01, impulso=0.9) 
- Transformer utiliza AdamW(带解权重衰减的 Adam)
-  entrenamiento más de varias veces, siempre utilizando la frecuencia de aprendizaje 
-  entrenamiento inestable reduce la tasa de aprendizaje, entrenamiento lento mejora la tasa de aprendizaje―

## 交付成果(Envío)

Este curso ofrece una ayuda para elegir un dispositivo de optimización adecuada.`outputs/prompt-optimizer-guide.md`¿Qué es eso?

El tipo de optimizador construido en este se utilizará de nuevo en la fase 3 de la formación cero en la red neuronal.

## 练习(Ejercicios)

1. **学习率扫描。**Se utiliza la tasa de aprendizaje [0.0001, 0.0005, 0.001, 0.005, 0.01] en la función Rosenbrock para ejecutar la normal gradiente de baja.

2. **动量比较。**Se divide en valores de movimiento [0.0, 0.5, 0.9, 0.99] en la función Rosenbrock  ejecutar SGD ⋅ rastrear cada paso de pérdida ⋅ ¿cuál de los valores de movimiento recibe  más rápido? ¿cuál superará el objetivo?

3. **逃离鞍点。**定义函数   Función de definición$f(x, y) = x^2 - y^2$(original punto de referencia) ∼ desde (0.01, 0.01) 开始, comparar el normal GD、带动量的 SGD 和 Adam的行为──哪个能逃离点?

4. **实现学习率衰减。**Por la reducción de la tasa de descenso de los índices de descenso:`lr = lr_0 * 0.999^step` Comparar las condiciones de recepción en la función de Rosenbrock con las de no utilización de la disminución

### 提示(Intigo)

**练习 1。**Creo cada tasa de aprendizaje, para cada tasa de aprendizaje `GradientDescent(lr=...)`, y se transmitirá a`optimize`(配合 )`rosenbrock`Y `rosenbrock_gradient`)― las pérdidas de las operaciones de distribución se incrementan o se transforman en pérdidas`nan`; el valor mínimo se encuentra en $(1, 1)$, pérdida para 0:

**练习 2。**Para cada movimiento de valor creado`SGDMomentum(momentum=m)`,并记录每一步的损失──使用 `find_convergence_step`Comparar la velocidad de recepción, y observar si se produce una pérdida de carga para juzgar la situación de la carga.

**练习 3。**Escribir en la escala$(2x, -2y)$, desde (0.01, 0.01)  comenzó a operar tres tipos de optimizadores ⋅ por 100 pasos imprimir una vez $y$: capaz de escapar de los puntos de optimización$\lvert y \rvert$Se ha vuelto muy grande.

**练习 4。**En el`GradientDescent`中保存   Cómo se puede guardar`lr_0`Y el número de contadores, y en `step`¿ Qué es eso ?`lr = lr_0 * 0.999 ** step` Imprimir los 0 y 1000 pasos de la tasa de aprendizaje; debe ser`lr_0`Baja hasta el punto$0.37 \times \text{lr}_0$¿Qué es eso?

## 关键术语(Términos clave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(Lea más)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- ¡Más información sobre el mejorador!
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- Interacción visual y de movimiento
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- Adam 原始论文,简短易读
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)-  mostrar artículos de gran valor y de gran valor
