# 什么是机器学习 (¿Qué es el aprendizaje automático?)

> 机器学习 (机器学习,ML) permite que el ordenador encuentre el modelo de datos, en lugar de las reglas de redacción de las manos de los humanos.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 1：数学基础（Math Foundations）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释监督学习、无监督学习与强化学习的区别,并判断给定问题适合哪种学习方式的学习
- Desde零实现 más reciente质心分类器(Clasificador de centróides más cercano),并与随机基线比较评估结果
- 区分分类与归归任务, para cada tarea elegir la función de pérdida apropiada
- ¿Judicar si un problema de negocio es adecuado para el aprendizaje automático o si es mejor resolverlo con reglas de determinación?

## 问题(El problema)

Tu quieres construir un filtro de correo basura. La práctica tradicional es sentarte y escribir cientos de reglas. Si el correo contiene  dinero gratis, marca como correo basura. Si el número de sus comentarios supera los 3, marca como correo basura.

El aprendizaje automático hace que este proceso sea invertido. Deje de escribir reglas, sino que le dé a un ordenador miles de mensajes con etiquetas, y deje que se encuentre a sí mismo con reglas.

Desde las reglas de redacción hasta las reglas de aprendizaje en el medio de datos, el aprendizaje es el núcleo del aprendizaje en máquinas.

## 概念(El concepto)

### Desde datos y no normas (en inglés)

La tradicional programación y el aprendizaje automático se oponen a la dirección contraria de la solución de problemas.

```mermaid
flowchart LR
    subgraph Traditional["传统编程（Traditional Programming）"]
        direction LR
        R[规则] --> P1[程序]
        D1[数据] --> P1
        P1 --> O1[输出]
    end

    subgraph ML["机器学习（Machine Learning）"]
        direction LR
        D2[数据] --> P2[学习算法]
        O2[预期输出] --> P2
        P2 --> M[模型 / 规则]
    end
```

传统编程:你编写规则,程序将规则应用于数据,产生输出──

机器学习:你提供数据和预期输出, algoritmo de descubrimiento de reglas.

 Modelo entrenado en sí mismo es una regla, sólo que se codifican como números权重参数..

### 机器学习的三种类型(Los tres tipos de aprendizaje automático)

```mermaid
flowchart TD
    ML[机器学习] --> SL[监督学习]
    ML --> UL[无监督学习]
    ML --> RL[强化学习]

    SL --> C[分类]
    SL --> R[回归]

    UL --> CL[聚类]
    UL --> DR[降维]

    RL --> PO[策略优化]
    RL --> VL[价值学习]
```

**监督学习（Supervised Learning）**: tienes datos de entrada y salida, modelo de aprendizaje de entrada a salida de la proyección.
-  Aquí hay 10.000 张 marcado para fotos de gatos o perros, aprender a distinguirlos
-  Aquí hay características y precios de vivienda, 

**无监督学习（Unsupervised Learning）**Sólo tienes entrada, no tienes etiqueta, el modelo encuentra la estructura.
-  Aquí hay 10.000 puestos de clientes de los registros de compra, encontrar la forma natural de la división
-  Aquí hay 1000 puntos de datos de dimensiones, mientras que en la estructura de conservación se reducirán a 2 dimensiones.

**强化学习（Reinforcement Learning，RL）**El agente (agent) actúa en el ambiente, y obtiene recompensa o castigo.
- Juega este juego, gana +1, pierde -1, se piensa en la estrategia.
- Controlando el brazo mecánico, agarrando el objeto +1, por cada segundo de gasto -0.01―

En el trabajo real, la mayor parte de los sistemas que construye utiliza el control de aprendizaje.

### 三大类型之外 (más allá de los Tres Grandes)

Los tres tipos de límites anteriores se conocen, pero en la realidad el aprendizaje automático siempre se combina con varias formas de pensar.

**半监督学习（Semi-supervised Learning）**Utiliza una pequeña cantidad de datos con etiquetas y una gran cantidad de datos sin etiquetas. Por ejemplo, es posible que tenga 100 imágenes médicas con etiquetas, así como 100.000 imágenes sin etiquetas.

- **标签传播（Label Propagation）：**Construir una conexión similar a los puntos de datos  Marcaje a lo largo de la imagen desde un punto de marcas propagado a un punto de marcas sin vecinos 
- **伪标签（Pseudo-labeling）：**Primero se utiliza un modelo de entrenamiento de datos con etiquetas, luego se utiliza el modelo de predicción de datos sin etiquetas, y finalmente se vuelve a entrenar con todos los datos.
- **一致性正则化（Consistency Regularization）：**El modelo debe dar la misma predicción a la misma entrada y su versión de menor perturbación.

**自监督学习（Self-supervised Learning）**Desde los datos en sí mismos construyen la vigilancia de señales, completamente no necesita etiquetado artificial.

- **掩码语言建模（Masked Language Modeling，BERT）：**藏句中 15% 的词,训练模型预测缺失词──标签来自原始文本──
- **对比学习（Contrastive Learning，SimCLR）：**Para generar dos versiones de una imagen, el modelo de entrenamiento las identifica de la misma imagen, al mismo tiempo que las distingue de las otras versiones de la imagen.
- **下一词元预测（Next-token Prediction，GPT）：**Según el prefacio de todos los términos de la palabra, cada uno de los textos puede ser un ejemplo de entrenamiento.

Estos no son independientes de tres tipos de nuevas categorías, sino que se combinan con la estrategia de la supervisión y el pensamiento sin supervisión. Desde un punto de vista técnico, el aprendizaje de auto-supervisión pertenece al aprendizaje de supervisión.

### 分类与归归 (clasificación frente a regresión)

Es la principal tarea de la supervisión de aprendizaje.

| 维度 | 分类（Classification） | 回归（Regression） |
|--------|---------------|------------|
| 输出 | 离散类别 | 连续数值 |
| 示例 | “这封邮件是垃圾邮件吗？” | “这套房子的价格会是多少？” |
| 输出空间 | {猫, 狗, 鸟} | 任意实数 |
| 损失函数 | 交叉熵（Cross-entropy）、准确率（Accuracy） | 均方误差（Mean Squared Error，MSE）、平均绝对误差（Mean Absolute Error，MAE） |
| 决策 | 类别之间的边界 | 拟合数据的曲线 |

¿Qué clase de respuesta pertenece? ¿Cuánto?

Algunos problemas pueden ser planteados desde un punto de vista diferente.

### 机器学习工作流(El flujo de trabajo de ML)

No importa el tipo de algoritmo que se adopte, cada proyecto de aprendizaje de máquina sigue el mismo flujo de agua (pipelina)

```mermaid
flowchart LR
    A[收集数据] --> B[清洗与探索]
    B --> C[特征工程]
    C --> D[划分数据]
    D --> E[训练模型]
    E --> F[评估]
    F -->|尚未达标| C
    F -->|达到要求| G[部署]
    G --> H[监控]
    H -->|性能下降| A
```

**收集数据（Collect Data）**Recolectar datos originales. Más datos suelen ser mejores, pero la calidad es más importante que la cantidad.

**清洗与探索（Clean & Explore）**El proceso de gestión de la falta de valor, el despegue, la visibilidad y la distribución de las anomalías.

**特征工程（Feature Engineering）**Por ejemplo, se puede convertir el día en días, en la clasificación de la serie de valores, en la codificación de las variaciones de clases, en las características de los modelos.

**划分数据（Split Data）**Los datos se dividen en grupos de entrenamiento, grupos de pruebas y grupos de pruebas.

**训练模型（Train Model）**:将训练数据输入算法,算法调整内部参数,使损失函数 (Función de pérdida) minimización.

**评估（Evaluate）**Si el rendimiento no cumple con los requisitos, vuelva a la parte anterior, e intenta diferentes características, algoritmos o superparámetros.

**部署（Deploy）**El modelo se introducirá en el entorno de producción, haciendo que haga predicciones sobre los nuevos datos.

**监控（Monitor）**El modelo también se deteriora. Cuando el rendimiento baja, se necesita reentrenar.

### 训练集、验证集与测试集划分(Capacitación, validación y pruebas)

Es el concepto más fácil de entender para los principiantes, y también el más importante. Hay que evaluarlo con un modelo de datos que nunca se han visto en el entrenamiento, de lo contrario se mide la capacidad de memoria, no la capacidad de aprendizaje.

```mermaid
flowchart LR
    subgraph Dataset["完整数据集（100%）"]
        direction LR
        TR["训练集（70%）"]
        VA["验证集（15%）"]
        TE["测试集（15%）"]
    end

    TR -->|训练模型| M[模型]
    M -->|调整超参数| VA
    VA -->|最终评估| TE
```

| 数据划分 | 用途 | 使用时机 | 常见比例 |
|-------|---------|-----------|-------------|
| 训练集（Training） | 模型从这些数据中学习 | 训练期间 | 60–80% |
| 验证集（Validation） | 调整超参数、比较模型 | 每次训练结束后 | 10–20% |
| 测试集（Test） | 最终的无偏性能估计 | 全部工作结束时，仅一次 | 10–20% |

测试集必须严格隔离,只需最后一次查看―― Si continuas basándote en el modelo de ajuste de rendimiento del test, de hecho, estás entrenando en el test集, los números reportados también han perdido sentido―

对于小数据集,可以使用 k 折交叉验证(k-fold Cross-validation):将数据分成 $k$份,用 $k-1$份训练,剩下一个验证,轮换各部角色,最后对结果取平均――

### 过拟合与欠拟合(Overfitting vs Underfitting)

```mermaid
flowchart LR
    subgraph UF["欠拟合（Underfitting）"]
        U1["模型过于简单"]
        U2["高偏差"]
        U3["遗漏模式"]
    end

    subgraph GF["良好拟合（Good Fit）"]
        G1["复杂度合适"]
        G2["达到平衡"]
        G3["泛化良好"]
    end

    subgraph OF["过拟合（Overfitting）"]
        O1["模型过于复杂"]
        O2["高方差"]
        O3["记住噪声"]
    end

    UF -->|提高复杂度| GF
    GF -->|复杂度过高| OF
```

**欠拟合（Underfitting）**Modelo: Modelo demasiado simple, imposible de captar en el datos, por ejemplo, con relación de línea directa, de forma conjunta, de forma muy simple, de forma muy fácil de captar.

**过拟合（Overfitting）**El modelo es demasiado complejo, se acuerda de los datos de entrenamiento, incluyendo el ruido de los mismos. Por ejemplo, una curva de curvatura a través de cada punto de entrenamiento, pero no puede ser adaptada a los nuevos datos.

**良好拟合（Good Fit）**El modelo captura el modelo real sin recordar el ruido.

过拟合的迹象:
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Modelo que se desempeña bien en datos de entrenamiento, que se desempeña mal en nuevos datos
- 增加训练数据能提升性能 (más adelante se trata de memoria, en lugar de aprendizaje)

 resolver sobre la solución de los problemas:
-  obtener más datos de entrenamiento
- 降低模型复杂度 (reduce los parámetros, simplifica la estructura)
- La regularización: para exceso de poder
- 随机失活(Dropout): entrenamiento 时随机将神经元输出置零
- Previo detenerse: el error de prueba comienza a subir cuando se detiene el entrenamiento

 resolver de manera adecuada:
- Uso de modelos más complejos
- 增加特征
- 减弱正则化 (debilidad de la normalización)
- 延长训练时间 El tiempo de entrenamiento

### 偏差与方差的权衡 (La diferencia de variación de la diferencia)

Es el marco matemático que explica lo que es adecuado y lo que no es.

**偏差（Bias）**Cuando las relaciones reales son inlineares, el modelo lineal tiene un alto prejuicio.

**方差（Variance）**El modelo de alto diferencial puede generar una gran diferencia en la predicción de la sensibilidad de los datos de entrenamiento a las pequeñas ondas de movimiento.

| 模型复杂度 | 偏差 | 方差 | 结果 |
|-----------------|------|----------|--------|
| 过低（用线性模型拟合曲线数据） | 高 | 低 | 欠拟合 |
| 恰当 | 中 | 中 | 泛化良好 |
| 过高（用 20 次多项式拟合 10 个点） | 低 | 高 | 过拟合 |

总误差分解为:$\text{Total error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible noise}$

No hay ruido irreducible) proviene de la naturaleza de los datos, no se puede eliminar.$\text{bias}^2 + \text{variance}$La última posición.

### 没有免费午餐定理(No Free Lunch Teorema)

No existe un solo algoritmo que sea el mejor para todos los problemas. En un tipo de problema, los algoritmos que funcionan bien pueden funcionar mal en otro. Por lo tanto, los científicos de datos experimentan varios tipos de algoritmos y comparan resultados.

实际选择取决于:
- ¿Tienes muchos datos?
- Hay muchos rasgos
- La relación es línea o no línea
- ¿Necesita explicación?
- ¿Puedes soportar cuánto calcular la venta?

### 何时不应使用机器学习 (cuando no se debe usar el aprendizaje automático)

El aprendizaje automático es muy fuerte, pero no siempre es un instrumento adecuado. Antes de elegir un modelo, primero pregúntate si realmente lo necesitas.

**以下情况不要使用机器学习：**

- **规则简单而明确。**Por ejemplo, el cálculo de la cantidad de impuestos, el algoritmo de ordenamiento, la unidad de cambio de cálculo, etc. Si algunos términos se pueden escribir de forma lógica, la introducción de un modelo sólo aumenta la complejidad, no se obtiene ningún beneficio.
- **没有数据或数据极少。**El aprendizaje automático necesita aprender de la muestra. Sólo hay 10 puntos de datos, no se puede entrenar para un modelo significativo.
- **出错代价灾难性，而且必须保证正确。**Por ejemplo, el cálculo de la dosis de medicamentos, el control de reactores nucleares, el código de prueba, el modelo de aprendizaje automático, tiene probabilidades de que se produzcan errores en ocasiones.
- **查找表或启发式规则就能解决。**Si el valor simple o el formulario ya cubre el 99%, el aprendizaje automático adicional sólo aumentará el costo de mantenimiento, no traerá mejoras significativas.
- **必须解释决策，但模型无法解释。**En el ámbito de la financiación, la seguridad, la justicia penal, etc., a veces se puede explicar completamente cada decisión. Algunos modelos pueden explicarse, por ejemplo, el regreso lineal, el pequeño árbol de decisión; la mayoría de los modelos no tienen esta explicabilidad.
- **问题变化速度超过重新训练速度。**Si las reglas cambian cada día, y la reeducación requiere una semana, el modelo está siempre atrasado.

Utiliza la siguiente gráfica de procesos de decisión:

```mermaid
flowchart TD
    A["有数据吗？"] -->|没有| B["先收集数据或使用规则"]
    A -->|有| C["能明确写出规则吗？"]
    C -->|"能，而且规则简单"| D["使用规则，不用机器学习"]
    C -->|"不能，或规则太复杂"| E["能接受出错的代价吗？"]
    E -->|"不能，必须保证正确"| F["使用确定性方法"]
    E -->|能| G["需要可解释性吗？"]
    G -->|"有严格要求"| H["只使用可解释模型"]
    G -->|"不需要，或只需部分解释"| I["使用机器学习"]
    I --> J["有足够的带标签数据吗？"]
    J -->|有| K["监督学习"]
    J -->|"只有部分标签"| L["半监督学习"]
    J -->|"没有标签"| M["无监督或自监督学习"]
```

```figure
f3-learning-boundary
```

## 动手实现(Construirlo)

`code/ml_intro.py`Desde el principio de la realidad de la última clasificación de calidad, es el algoritmo de aprendizaje automático más simple.

### 第 1 步: desde零实现最近质心分类器(Pase 1: Clasificador de centróides más cercano desde cero)

Recientemente, cada nuevo punto se distribuirá al centro a distancia de su clase más cercana.

```python
class NearestCentroid:
    def fit(self, X, y):
        self.classes = np.unique(y)
        self.centroids = np.array([
            X[y == c].mean(axis=0) for c in self.classes
        ])

    def predict(self, X):
        distances = np.array([
            np.sqrt(((X - c) ** 2).sum(axis=1))
            for c in self.centroids
        ])
        return self.classes[distances.argmin(axis=0)]
```

Esto es todo el algoritmo. Se trata de un algoritmo que se utiliza para calcular dos valores medios, un cálculo de distancia.

### Paso 2: Entrenamiento en Datos Sintéticos)

Hemos generado un conjunto de datos de clases de dos dimensiones, que contiene dos clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de clases de

```python
rng = np.random.RandomState(42)
X_class0 = rng.randn(100, 2) + np.array([1.0, 1.0])
X_class1 = rng.randn(100, 2) + np.array([-1.0, -1.0])
X = np.vstack([X_class0, X_class1])
y = np.array([0] * 100 + [1] * 100)
```

### Paso 3: Compare con un nivel de referencia)

Cada modelo de aprendizaje automático debe compararse con el modelo de base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la línea de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base de la base

```python
baseline_preds = rng.choice([0, 1], size=len(y_test))
baseline_acc = np.mean(baseline_preds == y_test)
```

En este conjunto de datos, la precisión del clasificador de calidad debe alcanzar aproximadamente el 90% o más, mientras que la base de datos debe alcanzar aproximadamente el 50%.

### ¿Por qué esto es importante?

La última calidad de la clasificación es muy simple, no tiene superparámetros, no tiene 代, ni gradiente de baja, pero es una muestra del modelo básico de aprendizaje automático:

1. Desde el entrenamiento**学习**Una especie de calidad
2. Este es el modo de expresar los nuevos datos**预测**(A distancia)
3. Comparado con la línea de base**评估**(随机猜测)

Desde la lógica regresa a Transformer, cada tipo de algoritmo de aprendizaje de máquina sigue estos tres pasos.

### Paso 4: Lo que el Clasificador Centroid no puede hacer)

Se supone que cada clase forma un conjunto de datos separado, y se traza un límite de toma de decisiones lineales.

- Un tipo de texto puede contener varios tipos de texto (por ejemplo, el número 1 puede tener varios tipos de texto)
-  decisión límite no lineal (por ejemplo, una categoría envuelve otra categoría)
- Diferencias de dimensiones muy grandes (de distancia a la mayor característica dominada)

Estos límites son los que usted aprende otros algoritmos. K. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C. C.

## 实际应用(Use It)

¿ Qué es lo que se hace ?`NearestCentroid`Y generador de datos sintéticos:

```python
from sklearn.neighbors import NearestCentroid
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=500, n_features=2, n_redundant=0,
    n_clusters_per_class=1, random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

clf = NearestCentroid()
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.3f}")
```

## 交付成果(Envío)

本课产 出  `outputs/prompt-ml-problem-framer.md`, es un problema de negocio que se transformará en una tarea de aprendizaje automático específica. Proporciona una descripción de un problema, por ejemplo, queremos reducir la pérdida de clientes o la demanda del próximo trimestre, se trata de identificar el tipo de aprendizaje, definir los objetivos de predicción, establecer características de candidato, seleccionar indicadores de éxito, establecer una base, y señalar las fugas de datos o las desigualdades de clases, etc.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型（Model） | “那个 AI” | 一个带可学习参数的数学函数，将输入映射为输出 |
| 训练（Training） | “教 AI” | 运行优化算法调整模型参数，使预测匹配已知输出 |
| 特征（Feature） | “一个输入列” | 数据中可度量的属性，模型利用它进行预测 |
| 标签（Label） | “答案” | 训练样本的已知输出，用于计算误差信号 |
| 超参数（Hyperparameter） | “你要调整的设置” | 训练前设置、用于控制学习过程的参数，例如学习率、层数 |
| 损失函数（Loss Function） | “模型错得有多离谱” | 衡量预测输出与实际输出差距的函数，训练的目标是将其最小化 |
| 过拟合（Overfitting） | “它把考题背下来了” | 模型学到了训练数据特有的噪声，而不是一般模式，因此在新数据上失效 |
| 欠拟合（Underfitting） | “它什么也没学会” | 模型太简单，无法捕捉数据中的真实模式 |
| 泛化（Generalization） | “它在新数据上也能用” | 模型对未参与训练的数据作出准确预测的能力 |
| 交叉验证（Cross-validation） | “换几块数据测试” | 反复将数据划分为训练折与测试折并对结果取平均，获得更稳健的性能估计 |
| 正则化（Regularization） | “让权重小一些” | 在损失函数中添加惩罚项，抑制过于复杂的模型 |
| 数据漂移（Data Drift） | “世界变了” | 新输入数据的统计分布随时间变化，导致模型性能下降 |

## 练习(Ejercicios)

1. 任選一集数据集,如Iris或Titanic,按70/15/15 划分为训练集、验证集和测试集──解释为什么不应调整超参数在测试集──
2. 列出三个现实问题──逐一判断它属于分类、归归还是聚类,以及应采用监督还是无监督学习──
3. Un modelo tiene un 99% de precisión en los datos de entrenamiento, pero sólo un 60% en los datos de prueba.

## 延伸阅读(Lea más)

- [统计学习导论（An Introduction to Statistical Learning）](https://www.statlearning.com/): gratis material de enseñanza, ejemplos de práctica
- [Google 机器学习速成课程（Machine Learning Crash Course）](https://developers.google.com/machine-learning/crash-course)En el método de visualización simplificado, se presenta el concepto de aprendizaje automático.
- [Scikit-learn 用户指南（User Guide）](https://scikit-learn.org/stable/user_guide.html): referencia práctica de implementar el aprendizaje automático en Python
