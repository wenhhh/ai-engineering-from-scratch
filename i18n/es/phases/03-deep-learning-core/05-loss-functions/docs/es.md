# 损失函数(Pérdida de funciones)

> 网络做出预测, pero el valor real no se reconoce. ¿Qué tanto puede ser erróneo?

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el 0 de la realización de la media de error (MSE) 、二元交叉、类别交叉和对比损失 (InfoNCE) y su gradiente
- 演示对一切预测 0.5的失效模式, explica por qué MSE no es adecuado para la clasificación
- Por lo tanto, el uso de la etiqueta de etiqueta de suavizamiento es muy importante para prevenir la confidencialidad.
- Para regresar, las dos clases, las dos clases y las dos clases pueden ser seleccionadas.

## 问题(El problema)

En el modelo de MSE minimizado en los problemas de clasificación, se prevé que todas las entradas sean de 0,5...

损失函数 es el único objeto de la optimización real del modelo. No es la tasa de precisión, no es el F1 分数, ni es cualquier indicador que usted informe al gerente. 优化器计算损失函数的梯度,调整权重让这个数小.

举个具体例──你有一个二元分类任务,两类各占50%──后使用MSE,模型对每输入都预测0.5,平均MSE为0.25,这是不实际学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测向0或1,因为 -log(0.5) =0.693是很差的损失,而 -log(0.99) =0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习,还钻标的空子──

情况还可能更糟. En el aprendizaje auto supervisado (SELF-Supervised Learning), usted ni siquiera tiene etiquetas. 对于比损失完全定义学习信号:什么算相似,什么算不同,模型应多用力将分开它们. 对于比损失设计不当,嵌入就会塌 (嵌入就会塌) 进入一个点,所有输入都映射到同一向量. 对于比损失为零,但完全无用.

## 概念(El concepto)

### 均方误差 (error medio cuadrado, MSE)

Regreso a la tarea de la elección por defecto.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

平方为什么重要: se utiliza para castigar grandes errores de segunda manera. El precio de 2 errores es 4x de 1 de errores, el error de 10 es 100x. Por lo tanto, el MSE es sensible a los valores de separación.

Usar el valor real: modelo predicción de precios, mayoría de casas$10,000，但一栋豪宅误差为 $200.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000

MSE para la gradiencia del valor de pronóstico:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差差呈线性关系──误差越来越大,梯度越大── esto es el reto de la respuesta positiva (la respuesta negativa de la confianza en la clase es la respuesta negativa de la clase).

### 交叉损失(Perdida de entropía cruzada)

Utilizando la función de pérdida de la clase, basada en la teoría de la información, se mide la diferencia entre la distribución de probabilidad de pronóstico y la distribución real.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

Entre ellos $y$Por el contrario, el precio de la compra es de 0,0 o 1,$p$Por lo tanto, no hay ninguna duda.

$-\log(p)$¿Por qué es válido?$p = 0.99$时, pérdida por $-\log(0.99) = 0.01$¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡$p = 0.01$时, pérdida por $-\log(0.01) = 4.6$ La diferencia de 460x es la razón por la cual es eficaz: es un castigo duro para la falsedad de la confianza, y la falsedad de la confianza casi no es un castigo

La escala también expresa la misma regla:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

Cuando$y = 1$且 $p$接近零时,梯度为 $-1/p$, tendencia negativa infinita. El modelo recibe una señal muy fuerte para corregir el error.$p$接近 1 时梯度很小,因为已经正确,无需修改.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

Usado para la adopción de tareas de la mayoría de las clases de codificación única.

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

 sólo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $y_i$Si tiene 10 clases, la probabilidad de que haya 10 es de 0.1$-\log(0.1) = 2.3$• la probabilidad de pérdida es de 0,9 时,$-\log(0.9) = 0.105$◊ el modelo de aprendizaje se centrará en la probabilidad de la respuesta correcta.

### MSE 为什么不适合分类(Por qué MSE no clasifica)

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测 aproximado a 0 o 1 时, la gradiencia de la EMS se compensa con el Sigmoide 和而变平──交叉梯度能补偿这个效果:$-\log$抵消 Sigmoid's flat zone, en la posición más necesaria proporcionar una fuerte gradiente―

### 标签平滑(Lisquidad de etiqueta)

标准独热标签表示100% 属于类3,其他类别都是 0%──这是一个很强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$且有10个类别时,目标由 [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], modelo con 0.91 y no 1.0 como objetivo.

Por eso es eficaz, porque si el modelo quiere pasar por Softmax 精确输出 1.0,就必须将Logit 推向无穷大── esto conducirá a una exceso de confianza, dañar generalización, y hacer que el modelo sea difícil de hacer frente a la distribución desviada.$\alpha = 0.1$时), para que Logit  mantenerse en un alcance razonable. GPT y la mayoría de los modelos modernos utilizan etiquetas de平滑或等效方法.

### Por lo que se refiere a la pérdida de la capacidad de producción, el valor de la pérdida de la capacidad de producción se calcula en el caso de la pérdida de la capacidad de producción.

No hay etiquetas, no hay categorías, sólo se compone con entradas, así como una pregunta: ¿Son similares o diferentes?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像, crear dos aumentos de vista (剪剪,旋转,颜色动) ⋅ ellas forman un modelo correcto para un par positivo (), deben tener emplazamientos similares.

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

Entre ellos $\text{sim}()$Por el contrario, el valor de la diferencia de diferencia entre los valores de la diferencia de diferencia entre los valores de diferencia de diferencia entre los valores de diferencia de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre los valores de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia de diferencia entre las variables de diferencia de diferencia de diferencia de diferencia entre las variables de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de diferencia de entre entre entre entre el par.$z_i$Y $z_j$Por ejemplo, el modelo de la empresa es el modelo de la empresa.$\tau$(temperatura, temperatura) control de la distribución tiene más punta.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\tau = 0.07$(SimCLR 默认值) ◊ Loss se ve como para la similitud ejecutar Softmax, espera que la similitud de la muestra real a la similitud en todos los 256 opciones más alto ◊

**三元组损失（Triplet Loss）：**

接收三个输入: 点(Ancón) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(Margen, normalmente de 0.2-1.0) Forza muestras de negativo positivo a distancia de al menos una cierta diferencia de valor. Muestras negativas ya están lo suficientemente lejos, pérdida es de cero, no hay gradiente, ni actualización.

### 焦点损失(Pérdida focal)

Usando un conjunto de datos desequilibrado. Se trata de una muestra de todas las clases de datos, pero la pérdida de foco reduce el peso de la muestra simple:

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

Entre ellos $p_t$Por el hecho de que el tipo de probabilidad de pronóstico,$\gamma$Control de concentración.$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值) 时:

- 简单样本($p_t = 0.9$): peso $= (0.1)^2 = 0.01$, en realidad se ha pasado por alto.
- 困难样本 (en inglés)$p_t = 0.1$): peso $= (0.9)^2 = 0.81$, mantener el nivel de señal suficiente.

Lin  et al. propusieron un análisis de objetivo de pérdida de foco, de los cuales el 99% de las áreas candidatas son de contexto.

### 损失函数决策树(Pérdida de la función Árbol de decisión)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面(Pérdida de paisaje)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(Construirlo)

### 步骤 1:MSE 及其梯度(Pase 1: MSE y su gradiente)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2: 二元交叉(Pase 2: Entropia binaria cruzada)

log(0) 确实是个问题―― si el modelo predice que el modelo real es 0,$\log(0) = -\infty$❖ El corte puede prevenir esta situación―

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### Paso 3: 结合 Softmax 的类别交叉(Pase 3: Categorical Cross-Entropy con Softmax)

Softmax se convertirá en probabilidad, luego comparamos con el objetivo de cálculo.

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

Softmax加交叉的梯度可以漂亮地化简简:真实类别为(预测概率 - 1),其余类别为(预测概率) ⋅

### 步骤 4: 标签平滑(Pase 4: Limpiación de etiqueta)

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### Paso 5: Perdida de contraste (InfoNCE simplificado))

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### Paso 6: MSE en la clasificación y la entropiedad cruzada en la clasificación)

Se puede utilizar la misma red de la clase 4 de la misma red de la misma clase de la misma red de la misma clase de la misma clase de la misma red de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la misma clase de la clase de la misma clase de la clase de la clase de la clase de la que se utiliza la misma clase de la misma clase de la clase de la clase de la clase de la que se utiliza la misma clase de la misma clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la clase de la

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


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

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

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Use It)

PyTorch  proporciona todas las funciones de pérdida estándar, y se instala en el procesamiento de la estabilidad de valores:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

Uso `F.cross_entropy`, en lugar de`F.nll_loss`Además, el software de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la de la aplicación de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de

En comparación con el aprendizaje, la mayoría de los equipos utilizan la autodefinición de realización o`lightly`¿Qué es esto?`pytorch-metric-learning`El ciclo central siempre es el mismo: calcularse a la similitud, a la muestranza negativa construyendo Softmax, re-re-transmitirse a la transmisión.

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-loss-function-selector.md`: seleccionar la función de la pérdida de la opción de la opción de la función de la pérdida de la opción de la opción de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la función de la
- `outputs/prompt-loss-debugger.md`: perdidos de la línea de la forma en que se utiliza

## 练习(Ejercicios)

1. 实现 Huber 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测 $y = \sin(x)$La respuesta de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de la red de pruebas de pruebas de la red de pruebas de la red de pruebas de pruebas de la red de pruebas de pruebas de la red de pruebas de pruebas de la red de pruebas de pruebas de pruebas de la red de pruebas de pruebas de pruebas de pruebas de pruebas de la red de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de pruebas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas

2. Para el ciclo de entrenamiento de las categorías II añadir pérdida de foco.$\gamma = 2$) de la minoría de personas que se reúnen en el sector de la información.

3. 实现带带半困难负样本挖掘(Semi-Hard Negative Mining) de los tres grupos de pérdidas.

4. 运行 MSE与交叉对比, y en el entrenamiento rastrear cada nivel de gradiente amplitud, dibujar cada ronda de gradiente promedio, verificar el modelo más incierto en las primeras rondas,交叉 generar mayor gradiente

5. 实现 KL 散度(KL Divergencia) pérdida,验证真实分布为独热分布时,最小化 $\mathrm{KL}(\text{true} \Vert \text{predicted})$Se trata de un método de aprendizaje de la lengua, que consiste en la distribución de la información y la información.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(Lea más)

- Lin 等,密集目标检测的焦点损失(Focal Loss for Dense Object Detection)(2017): planteó焦点损失,处理目标检测(RetinaNet)
- Chen 等,视觉表示对比学习的简单框架 (un marco simple para el aprendizaje contrastivo de las representaciones visuales)
- Szegedy 等,重新思考 Inception 架构(Respensando la arquitectura de la Incepción)(2016): propuso etiquetar esta normalización técnica, que hoy se ha convertido en la configuración estándar de la mayoría de los modelos grandes
- Hinton 等,蒸神经网络中的知识 (Destillación del conocimiento en una red neuronal) (2015): usar soft目标和 KL 散度进行知识蒸,是模型压缩的基础
