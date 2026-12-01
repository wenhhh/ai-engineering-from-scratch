# La regularización

> El modelo alcanza el 99% en datos de entrenamiento, pero los datos de prueba solo el 60%.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el 0 de la realización con la contracción de la contracción de la carga de carga, el tiempo de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga de carga
- 测量训练与测试准确率差, mediante el diagnóstico de experimentación de forma normal 过拟合(Overfitting)
-  Explicar Transformer por qué utilizar LayerNorm y no BatchNorm, así como el moderno LLM por qué se tiende más a RMSNorm
- De acuerdo con la gravedad de la adaptación, la aplicación correcta de la normalización de la tecnología de la combinación

## 问题(El problema)

参数足够的神经网络可以记住任何数据集──这不是假设:Zhang 等人(2017) Usando la imagen de la red 训练标准网络 带随机标签, prueba esto──面对完全随机分配标签, la red todavía ha alcanzado casi cero de pérdida de entrenamiento── ellas recuerdan un millón de entradas y salidas de entrada y salida de forma aleatoria sin ninguna regla de aprendizaje── entrenamiento de pérdida es perfecto, la tasa de precisión de prueba es cero──

Esto es un problema demasiado adecuado, el modelo es más grande, el problema es más grave. GPT-3 tiene 1750 mil millones de parámetros, el entrenamiento tiene unos 5.000 millones de palabras.

La diferencia entre el rendimiento de entrenamiento y el rendimiento de prueba es la diferencia de adaptación. Cada técnica de esta clase reduce esta diferencia desde diferentes ángulos. La desactivación de la red no depende de ningún neurón individual, la pérdida de peso impide que un solo peso sea demasiado grande. La reducción de la carga de carga de la red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red

## 概念(El concepto)

### 过拟合谱系(El espectro de sobresposición)

Cada modelo está ubicado en un esquema de desajuste (de modo que no es fácil de captar) a desajuste (de forma compleja a un ruido que también capta).

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活 (Dropout)

La técnica de normalización más simple, pero con una explicación muy elegante, durante el entrenamiento, es probable.$p$随机将每个神经元的输出设为零.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$Cuando, cada vez que se propaga, la mitad de los nervios se colocan en cero. La red no puede predecir qué nervios están disponibles, por lo que se debe aprender a expresar redundantemente. Esto evita la co-adaptación.

集成(Ensemble) Explicar:$N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络, 应神经的每种组合开关或关闭. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部.$2^N$个子网络, cada uno utiliza diferentes pequeñas cantidades.$(1 - p)$, el valor esperado durante el entrenamiento de ajuste.$2^N$Previsión de la red, con un modelo se consigue una enorme integración.

实践中, en el entrenamiento y no en la prueba se realiza una reducción, llamada reverso a la vez que se pierde la vida:

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

Así es más simple, porque el código de prueba no tiene por qué saber que existe una forma de perder la vida.

默认比例:Transformer 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(Descendencia de peso (L2 Regularization))

A la pérdida de la propiedad se suma el cuadrado de la extensión de la propiedad:

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

El nivel de normalización es$\lambda w$ Por lo tanto, cada paso se reduce cada peso a cero, en proporción del peso a su amplitud.

Esto ayuda a la generalización, ya que los modelos sobreajustados suelen usar el gran peso para aumentar el ruido en los datos de entrenamiento. La disminución de peso permite que el peso se mantenga más pequeño, limita la capacidad efectiva del modelo, lo que lo obliga a depender de las características de estabilidad y generalización, en lugar de recordar detalles especiales.

超参数 $\lambda$控制强度, típico valor为:

- Transformer utiliza AdamW 时为 0.01
- CNN utiliza SGD 时为 1e-4
- 严重过拟合模型为 0.1

Como se ha descrito en el capítulo 6, la disminución del peso en el grupo de la L2 se regula en el precio medio de SGD, en el precio medio de Adam.

### 批归一化(Normalización de lote)

Para que el volumen de producción de cada capa se vuelva a transmitir a la siguiente capa, se debe integrar la dimensión de la pequeña cantidad.

Para un pequeño lote de un nivel de valor activado:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

Gamma y beta son parámetros que se pueden aprender, permitiendo que la red se desintegra cuando se requiere el mejor programa.

**训练与推理的区别：** entrenamiento 时,$\mu$Y $\sigma$Desde el actual pequeño lote; en el caso de la evaluación, el movimiento medio acumulado en el entrenamiento se utiliza:

BatchNorm por qué es válido todavía hay debate. El original artículo afirma que reduce cambios de variación interna de desplazamiento (Internal Covariate Shift) , es decir, cambios de distribución de entrada de los niveles iniciales en los últimos tiempos.

BatchNorm tiene una limitación fundamental: depende de la gran cantidad de datos. La gran cantidad de datos es de 1 时, el promedio y el tamaño de la cuadrícula no tienen sentido.

### 层归一化 (Normalización de capas)

 Clasificación de la dimensión de las características y no de la dimensión de la cantidad.

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$Es la razón de la variación de la longitud del secuencia, la cantidad suele ser muy pequeña (aunque la generación es de 1), mientras que el entrenamiento y la conjetura de cálculo se mantienen en armonía.

La capa central del transformador puede colocarse en cada uno de ellos.

### 均方根归一化 (RMSNorm)

No se reduce el valor medio de la norma de capa, presentada por Zhang y Sennrich (en 2019)

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

                                                                                                                                                                                                                                                              

LLAMA, LLAMA 2, LLAMA 3, Mistral y la mayoría de los modernos LLM con RMSNorm  sustituir LayerNorm, en la escala de miles de millones de parametros, muchos millones de palabras, ahorrar un 10% 意义重大,

### 归一化对比 (Comparación de normalización)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### Usar datos aumentados para realizar el correcto

No modificando el modelo, sino modificando los datos.

- 图像:随机剪转转转转转色动随机遮 (con el tiempo se puede cortar, cambiar, cambiar, cambiar de color)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频: tiempo拉伸、音高偏移、添加噪音

 efectos y normalización son los mismos: aumentar el tamaño efectivo del conjunto de entrenamiento, haciendo que el modelo sea más difícil de recordar un modelo específico. Solo se ha visto que cada imagen de forma original puede recordarlo.

### 早停 (Permanizar temprano)

El método más simple de regularización es: la pérdida de prueba comienza a subir cuando se detiene el entrenamiento, ahora el modelo no está preparado. En la práctica, cada ronda de seguimiento de la pérdida de prueba, conserva el mejor modelo, y continúa entrenando una  paciencia  ventana, normalmente de 5 a 20 ramas.

### 何时使用什么方法(Cuándo aplicar qué)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(Construirlo)

### Paso 1: Descanso (Modo de tren y Eval))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2: L2 权重衰减(Pase 2: L2 Desintegración del peso)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(Pase 3: Normalización del lote)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: Layer归一化(Pase 4: Normalización de la capa)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(Pase 5: RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### Paso 6: ¿Hay entrenamiento sin reglamentación contra la comparación?

```python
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


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用(Use It)

PyTorch ofrecerá métodos de integración y regularización de propiedad para los módulos:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`- ¿ Qué ?`model.eval()`切换至关重要── se abre o se cierra con el tiempo perdido, y dice BatchNorm Usando estadísticas de lote o de movimiento──推理前忘記 `model.eval()`Es uno de los errores más comunes en el aprendizaje profundo: el tiempo perdido sigue vigente, el BatchNorm sigue utilizando estadísticas de pequeñas cantidades, el índice de precisión de los ensayos va a funcionar con frecuencia.

Diferente modo de transformador:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

Utiliza LayerNorm y no BatchNorm, siempre que se pierda la vida para p=0.1 y no p=0.5― estas son las configuraciones predeterminadas de Transformer―

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-regularization-advisor.md`El diagnóstico de la enfermedad y la enfermedad

## 练习(Ejercicios)

1. Por otro lado, el sistema de datos es un sistema de datos de la red de datos de tamaño oculto.

2. La clasificación de las etiquetas de la clase 05 se combina con la clasificación de las etiquetas de la clase 05                                                                                                                                                                                                                                                   

3. En la red red de datos redonda, entre la capa oculta y la función activa, se añade la capa BatchNorm ∼ 0.01 ∼ 0.05 ∼ 0.1 de aprendizaje.

4. 实现早停: Percusión de pruebas de seguimiento por ronda, conservación de mejor peso, continuidad de 20 pruebas perdidas no mejoraron en la parada.

5. En la red de 4 niveles y no sólo de 2 niveles, comparar LayerNorm con RMSNorm, usando el mismo peso inicial. Entrenamiento 200 rutas, comparación de la tasa de precisión final, velocidad de entrenamiento, y la magnitud de la escala de primera capa.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(Lea más)

- Srivastava 等,随机失活:防止神经网络过拟合的简单方法(Dropout: Una forma simple de prevenir que las redes neuronales se sobreajusten)(2014):Dropout 原始论文,包含集成解释和大量实验
- Ioffe y Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(Batch Normalización: Acelerar el entrenamiento en redes profundas mediante la reducción del cambio de covariado interno) (2015): planteó BatchNorm  y su proceso de entrenamiento, es uno de los más citados artículos de aprendizaje profundo
- Zhang y Sennrich,均方根层归一化(Rot Mean Square Layer Normalization)(2019): indican que RMSNorm 以更少计算匹配 LayerNorm 准确率, ya ha sido adoptado por LLaMA 和 Mistral 采用
- Zhang等, comprender la profundidad del aprendizaje necesita re-pensar en la generalización(Comprender el aprendizaje profundo requiere de repensar la generalización)(2017): mostrar que la red neuronal puede recordar con el tiempo los rasgos de la etiqueta, desafiando el tradicional concepto de generalización
