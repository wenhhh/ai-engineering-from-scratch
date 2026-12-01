# 机器学习流水线(ML oleoductos)

> El modelo no es un producto, solo es un flujo de agua. El flujo de agua abarca desde los datos originales hasta las predicciones de implementación, cada paso debe ser replicado.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde el proyecto de simulación de la máquina de aprendizaje (ML Pipeline), se completará, se acumulará, codificará y entrenará el modelo en un solo objeto reproducible.
- Identificar las situaciones de fuga de datos, explicar cómo el flujo de agua pasa sólo en el transistor de entrenamiento de datos para prevenir la fuga
- Construir ColumnaTransformer, para el valor numérico características y características de la clase aplicaciones diferentes preprocesamiento
- 实现 flujo de la línea de secuenciación, demostrando que el mismo flujo de la línea de producción en el entorno de entrenamiento y producción producen los mismos resultados

## 问题(El problema)

Tienes un cuaderno de notas, que carga datos, usa un medio para llenar la falta de valor, acrecentar las características, entrenar el modelo y imprimir la tasa de precisión, funcionando normalmente, entonces lo has entregado.

Un mes después, alguien volvió a entrenar el modelo, pero obtuvo resultados diferentes. El promedio fue calculado con un conjunto completo de datos que contenía datos de prueba, causando fugas de datos; los parámetros reducidos no se guardaron, la hipótesis se utilizó diferentes estadísticas; el código de ingeniería de rasgos se copió entre el código de entrenamiento y el servicio, luego aparecieron dos copias, y las categorías de producción del entorno también aparecieron nuevos valores que el codificador nunca había visto.

Estos no son hipótesis, sino las causas más comunes de que los sistemas de aprendizaje automático fallen en la producción.

## 核心概念 (El concepto)

### ¿Qué es un oleoducto?

流水线 es una serie de datos de transformación ordenada, última siguiente modelo. Cada paso o paso más de salida para entrada, toda la línea de flujo de agua se adapta una vez en el entrenamiento de datos.

```mermaid
flowchart LR
    A[原始数据] --> B[填补缺失值]
    B --> C[缩放数值特征]
    C --> D[编码类别特征]
    D --> E[训练模型]
    E --> F[预测]
```

流水线保证:
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 推理时应用相同转换
-  Todo el objeto puede ser ordenado, como un único producto depósito
- 交叉验证 en cada giro de aplicación flujo de agua, evitar las fugas ocultas

### Las fuentes de datos de los asesinos silenciosos.

Las filtraciones de datos (en inglés: Data Leakage) son una serie de pruebas o datos futuros contaminados con información que pueden prevenir las filtraciones más comunes.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

缩放器见过测试数据,平均值和标准差包含测试样本的信息, esto exageraría la estimación de la tasa de precisión.

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

Cuando se usa la línea de flujo, no hay necesidad de volver a manejar esto, la línea de flujo se procesará automáticamente.

### sklearn 流水线(sklearn Pipeline)

de sklearn `Pipeline`串联转换器 (transformadores) y estimador (estimador), proporcionado según el orden de aplicación de todos los pasos `.fit()`¿Qué es esto?`.predict()`Y `.score()`¿Qué es eso?

```python
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("model", LogisticRegression()),
])

pipe.fit(X_train, y_train)
predictions = pipe.predict(X_test)
```

调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `pipe.fit(X_train, y_train)`时:
1. 缩放器对 X_train 调用 `fit_transform`
2. 模型对缩放后的 X_train 调用 `fit`

调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `pipe.predict(X_test)`时:
1. 缩放器对 X_test 调用 `transform`, y no se adapta
2. 模型对缩放后的 X_test 调用 `predict`

缩放器 nunca ha visto datos de prueba durante el proceso de preparación, esto es lo clave.

### 列转换器:不同列使用不同流水线(ColumnTransformer: Diferentes oleoductos para Diferentes Columnas)

El conjunto de datos real contiene diferentes categorías y números que necesitan ser procesados.`ColumnTransformer`Puedo tratar esta situación.

```python
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer

numeric_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="median")),
    ("scale", StandardScaler()),
])

categorical_pipe = Pipeline([
    ("impute", SimpleImputer(strategy="most_frequent")),
    ("encode", OneHotEncoder(handle_unknown="ignore")),
])

preprocessor = ColumnTransformer([
    ("num", numeric_pipe, ["age", "income", "score"]),
    ("cat", categorical_pipe, ["city", "gender", "plan"]),
])

full_pipeline = Pipeline([
    ("preprocess", preprocessor),
    ("model", GradientBoostingClassifier()),
])
```

OneHotEncoder 中的 `handle_unknown="ignore"`Para el medio ambiente de producción es esencial. Cuando surgen nuevas categorías, por ejemplo, cuando el modelo de una ciudad nunca se ha visto, se producirá un vector de cero, en lugar de un colapso.

### 实验跟踪 (Experimento de seguimiento)

流水线让训练可复现, pero también necesitas seguir lo que ocurrió en cada experimento: qué superparámetros usaron, qué versiones de datos de conjunto de datos, cuánto indicador fue utilizado y qué versión de código se ejecutó.

**MLflow**Es el esquema de código abierto más común:

```python
import mlflow

with mlflow.start_run():
    mlflow.log_param("max_depth", 5)
    mlflow.log_param("n_estimators", 100)
    mlflow.log_param("learning_rate", 0.1)

    pipe.fit(X_train, y_train)
    accuracy = pipe.score(X_test, y_test)

    mlflow.log_metric("accuracy", accuracy)
    mlflow.sklearn.log_model(pipe, "model")
```

Cada vez que se ejecuta se registran los parámetros, indicadores, productos y modelos completos. Puedes comparar las ejecuciones, repetir cualquier experimento y implementar cualquier versión del modelo.

**Weights & Biases（wandb）**通过托管仪表板提供相同功能:

```python
import wandb

wandb.init(project="my-pipeline")
wandb.config.update({"max_depth": 5, "n_estimators": 100})

pipe.fit(X_train, y_train)
accuracy = pipe.score(X_test, y_test)

wandb.log({"accuracy": accuracy})
```

### 模型版本管理(Modelo de versión)

Después de la experiencia, necesitas administrar la versión del modelo. ¿Qué modelo está produciendo el ambiente? ¿Cuál está en el ambiente de publicación previa? ¿Cuál es la versión de la semana anterior?

MLflow 的模型注册表(Registro de modelos) proporcionan:
- **版本跟踪（Version Tracking）：**Cada modelo conservado obtiene una versión número
- **阶段迁移（Stage Transitions）：**预发布 "Enscenamiento"、 producción "Producción"、归档 "Archiviado"
- **审批流程（Approval Workflow）：**El modelo debe ser claramente mejorado hasta la fase de producción.
- **回滚（Rollback）：**立即切回之前的版本

### Utiliza DVC 管理数据版本(Versión de datos con DVC)

代码使用 git 管理版本, datos también deberían ser así, pero git 无法处理大文件――DVC(Data Version Control) resuelve este problema―

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC almacenará datos reales en el almacenamiento de distantes (S3、GCS、Azure), en git mantener un registro de pequeños datos`.dvc`Cuando se envían documentos,`dvc checkout`会原当时使用的确切数据.

Esto significa que cada git comite al mismo tiempo fija el código y los datos, para lograr la recuperación completa.

### 可复现实验(Experimentos reproducibles)

La experiencia actual requiere cuatro condiciones:

1. **固定随机种子：**Para el numpy、random 和 framework(torch、sklearn)
2. **固定依赖：**En requisitos.txt o poetry.lock 中指定确切版本
3. **数据版本管理：**Utiliza DVC o herramientas similares
4. **配置文件：**Colocar todos los superparámetros en la configuración, no codificar duro

```python
import numpy as np
import random

def set_seed(seed=42):
    random.seed(seed)
    np.random.seed(seed)
    try:
        import torch
        torch.manual_seed(seed)
        torch.cuda.manual_seed_all(seed)
        torch.backends.cudnn.deterministic = True
    except ImportError:
        pass
```

### Desde el libro de notas hasta la producción de agua

```mermaid
flowchart TD
    A[Jupyter Notebook] --> B[提取函数]
    B --> C[构建流水线对象]
    C --> D[为超参数添加配置文件]
    D --> E[添加实验跟踪]
    E --> F[添加数据验证]
    F --> G[添加测试]
    G --> H[打包部署]

    style A fill:#fdd,stroke:#333
    style H fill:#dfd,stroke:#333
```

典型演进过程:

1. **笔记本探索：**快速实验、可视化、构思特征 快速实验、可视化、构思特征
2. **提取函数：**Preprocesamiento, características, evaluación transferido a los módulos
3. **构建流水线：**Se convertirá en el gasoducto de la tienda o en el tipo de auto-definido
4. **配置管理：**Se moverán todos los superparámetros a configuración YAML/JSON
5. **实验跟踪：**加入 MLflow o la banda 日志
6. **数据验证：**训练前检查数据模式(Schema) 、 distribución y falta de valor
7. **测试：**Para transformador redacción de unidad de prueba, para flujo completo de prueba de redacción de la integración
8. **部署：**序列化流水线, con API(FastAPI、Flask)封装,并容器化

### 常见流水线错误(Erro común de tubería)

| 错误 | 危害 | 修复 |
|---------|-------------|-----|
| 划分前在完整数据上拟合 | 数据泄漏 | 使用 Pipeline 配合 cross_val_score |
| 在流水线外进行特征工程 | 训练与服务转换不同 | 将全部转换放入 Pipeline |
| 不处理未知类别 | 生产环境出现新值时崩溃 | OneHotEncoder(handle_unknown="ignore") |
| 硬编码列名 | 数据模式变化时失效 | 从配置读取列名列表 |
| 没有数据验证 | 坏数据导致预测悄悄出错 | 预测前加入数据模式检查 |
| 训练与服务偏差（Training/Serving Skew） | 生产环境中的模型看到不同特征 | 两者使用同一 Pipeline 对象 |

```figure
f3-pipeline-flow
```

## 动手实现(Construirlo)

`code/pipeline.py`El código de la línea de aprendizaje de la máquina completa de la construcción de cero:

### Sección 1: Transformador personalizado

```python
class CustomTransformer:
    def __init__(self):
        self.means = None
        self.stds = None

    def fit(self, X):
        self.means = np.mean(X, axis=0)
        self.stds = np.std(X, axis=0)
        self.stds[self.stds == 0] = 1.0
        return self

    def transform(self, X):
        return (X - self.means) / self.stds

    def fit_transform(self, X):
        return self.fit(X).transform(X)
```

### Sección 2: desde el punto de vista de la producción de agua (pipelina desde cero)

```python
class PipelineFromScratch:
    def __init__(self, steps):
        self.steps = steps

    def fit(self, X, y=None):
        X_current = X.copy()
        for name, step in self.steps[:-1]:
            X_current = step.fit_transform(X_current)
        name, model = self.steps[-1]
        model.fit(X_current, y)
        return self

    def predict(self, X):
        X_current = X.copy()
        for name, step in self.steps[:-1]:
            X_current = step.transform(X_current)
        name, model = self.steps[-1]
        return model.predict(X_current)
```

### Sección 3: Flujo de agua y flujo de agua (transporte de agua)

代码展示流水线中的交叉验证 如何防止数据泄漏: los acreedores se adaptan a los datos de cada turno de entrenamiento.

### 第 4 步: utilizar sklearn 构建完整生产流水线(Pipeline de producción completa con sklearn)

Una sección contiene`ColumnTransformer`、Multi-Article Preprocessing Pathways y Models Complete Flow Waterline, con el uso de los certificados de intercambio y los registros de experimentación apropiados para realizar la formación―

## 交付成果(Envío)

本课产 出:
- `outputs/prompt-ml-pipeline.md`: para construir y modificar máquinas de aprendizaje flujo de agua
- `code/pipeline.py`Desde el cero hasta el cero                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

## 练习(Ejercicios)

1. Para contener 3 columnas de valores numéricos y 2 categorías de columnas de datos, construye un flujo de datos.`ColumnTransformer`Para la aplicación de la serie de valores en el medio de la aplicación de la clase de aplicaciones, el número de aplicaciones de la clase de aplicaciones se completa en el código de codificación exclusiva.

2. Por lo tanto, la introducción de la filtración de datos: antes de la división, con el conjunto completo de datos se ha adaptado a un acrecentador. ¿Cuál es la diferencia entre los resultados de la verificación de la filtración de datos con los resultados de la verificación de los resultados de la verificación de los resultados de la filtración de datos sin filtración en la línea fluvial?

3. Uso `joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. Para rutas de agua, se puede utilizar un transformador automático para crear dos caracteres polinómicos (¿Qué posición debería colocar en rutas de agua?)

5. Para la configuración de flujo de agua, utiliza diferentes superparámetros para operar 5 veces experimento, a través de MLflow 界面(`mlflow ui`) comparar el funcionamiento y seleccionar el mejor modelo.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 流水线（Pipeline） | “转换链加模型” | 已拟合转换器与模型组成的有序序列，作为一个整体应用以防止泄漏 |
| 数据泄漏（Data Leakage） | “测试信息泄漏进训练” | 利用训练集之外的信息构建模型，夸大性能估计 |
| 列转换器（ColumnTransformer） | “每列采用不同预处理” | 为不同列子集应用不同流水线，再合并结果 |
| 实验跟踪（Experiment Tracking） | “记录每次运行” | 为每次训练记录参数、指标、制品和代码版本 |
| MLflow | “跟踪和部署模型” | 用于实验跟踪、模型注册和部署的开源平台 |
| DVC | “数据的 Git” | 大型数据文件的版本控制系统，在 git 中存哈希，在远端存数据 |
| 模型注册表（Model Registry） | “模型版本目录” | 使用阶段标签（staging、production、archived）跟踪模型版本的系统 |
| 训练与服务偏差（Training/Serving Skew） | “笔记本里明明能用” | 训练与推理期间数据处理方式不同，导致隐蔽错误 |
| 可复现性（Reproducibility） | “相同代码，相同结果” | 使用相同代码、数据和配置得到完全相同结果的能力 |

## 延伸阅读(Lea más)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): oficial de flujo de agua
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): experimento seguimiento y modelo registro
- [DVC 文档](https://dvc.org/doc): datos versión gestión
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): La base de la complejidad del sistema de aprendizaje en máquinas
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml): producción de máquinas de aprendizaje
