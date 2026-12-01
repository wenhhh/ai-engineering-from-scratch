# 机器学习流水线(ML Pipelines)

> O modelo não é um produto, a linha de fluxo é apenas o fluxo de água.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## Objectivos de aprendizagem)

- A partir do zero construção de máquinas de aprendizagem fluido de água (ML Pipeline), será preenchido, enrolado, codificado e treinado modelo ligado a um único objeto replicável
- Identificar cenários de vazamento de dados, explicar como o fluxo de água passa apenas em dados de treinamento adaptado para transformador para prevenir a fuga
- Construir ColunaTransformer, para características numéricas e características de classe aplicações diferentes
- 实现流水线序列化, provando que o mesmo fluxo de água já preparado produz os mesmos resultados no ambiente de treinamento e produção

## 问题(O problema)

Você tem um notebook (Nótulo), ele carrega dados, usa um número médio para preencher o valor perdido, reduzir os traços, treinar o modelo e imprimir a taxa de precisão, e então você o entrega.

Um mês depois, alguém re-treinou o modelo, mas obteve resultados diferentes. O número médio foi calculado com um conjunto completo de dados que continha dados de teste, causando vazamentos de dados; o parâmetro de redução não foi guardado, a hipótese foi feita usando diferentes estatísticas; o código de engenharia de características foi copiado entre o código de treinamento e o serviço, e os dois cópias apareceram em divisões; a classificação do ambiente de produção também apareceu um novo valor que o codificador nunca tinha visto.

Estas não são hipóteses, mas são as causas mais comuns de falhas de sistemas de aprendizagem de máquina na produção.

## 核心概念 (O conceito)

### O que é um oleoduto?

流水线 é uma série de transformações de dados ordenadas, última a seguinte modelo.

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
-  O objeto inteiro pode ser ordenado, como um único produto
- O processo de verificação de transferência de água em cada rotação é aplicado para evitar a fuga oculta

### Data Leakage: O assassino silencioso)

Data Leakage) é uma contaminação de dados de um conjunto de testes ou de dados futuros.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

O envelhecimento de dados de teste, valores médios e diferença de padrão contém informações sobre as amostras de teste, o que exagerará a estimativa da taxa de precisão.

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

Quando usamos a corrente, não há necessidade de reaprender a tratá-la.

### sklearn 流水线(sklearn Pipeline)

sklearn `Pipeline`串联转换器 (transformadores) 和估算器 (estimator), fornecer por ordem aplicadas todos os passos `.fit()`- Não.`.predict()`和 `.score()`- Não.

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

调用 `pipe.fit(X_train, y_train)`时:
1. 缩放器对 X_train 调用 `fit_transform`
2. Modelo para a redução de volume do X_train 调用 `fit`

调用 `pipe.predict(X_test)`时:
1. 缩放器对 X_test 调用 `transform`, e não fit_transform
2. 模型对缩放后的 X_test 调用 `predict`

O envelope nunca viu dados de teste durante a preparação, isso é o que é importante.

### 列转换器:不同列使用不同流水线(ColumnTransformer: Diferentes oleodutos para Diferentes Colunas)

O conjunto de dados real contém diferentes cadeias de valores e categorias que precisam de tratamento prévio,`ColumnTransformer`Pode tratar esta situação.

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

OneHotEncoder 中的 `handle_unknown="ignore"`É essencial para o ambiente de produção. Quando surgem novas categorias, como cidades que nunca foram vistas, elas produzem zero-vector, em vez de desmoronar.

### 实验跟踪 (Experimento de rastreamento)

流水线让训练可复现, mas você também precisa acompanhar o que aconteceu em cada experiência: quais superparâmetros foram usados, quais versões de conjuntos de dados, quanto é o indicador e qual é a versão do código que funciona.

**MLflow**É o mais comum:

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

Cada execução registra os parâmetros, indicadores, produtos e modelos completos. Você pode comparar a execução, repetir qualquer experiência e implementar qualquer versão do modelo.

**Weights & Biases（wandb）**通过托管仪表板提供相同功能:

```python
import wandb

wandb.init(project="my-pipeline")
wandb.config.update({"max_depth": 5, "n_estimators": 100})

pipe.fit(X_train, y_train)
accuracy = pipe.score(X_test, y_test)

wandb.log({"accuracy": accuracy})
```

### 模型版本管理(Modelo Versão)

Depois do experimento, você precisa gerenciar a versão do modelo. Qual modelo está produzindo ambiente? Qual está em pré-posição ambiente? Qual é a versão da semana passada?

MLflow 的模型注册表(Model Registry) fornecer:
- **版本跟踪（Version Tracking）：**Cada modelo de conservação obtém uma versão número
- **阶段迁移（Stage Transitions）：**预发布 "Stageing"、生产 "Production"、归档 "Archivizado"
- **审批流程（Approval Workflow）：**O modelo deve ser claramente submetido à fase de produção.
- **回滚（Rollback）：**立即切回之前的版本

### Utilize DVC 管理数据版本(Data Versioning com DVC)

代码使用 git 管理版本, dados também deveria ser, mas git 无法处理大文件――DVC(Data Version Control) resolveu este problema――

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC irá armazenar dados reais em armazenamento remoto ((S3、GCS、Azure), em git manter um registro de hash em miniatura`.dvc`文件──检出某 git 提交时,`dvc checkout`会原当时使用的确切数据.

Isso significa que cada um dos dados é enviado para a mesma hora e que o código e dados são fixados, para que o resultado seja completo.

### 可复现实验(Experimentos Reprodutíveis)

A experiência actual requer quatro condições:

1. **固定随机种子：**Para numpy、random 和 framework(torch、sklearn) configuração de sementes
2. **固定依赖：**Em requisitos.txt ou poetry.lock 中指定确切版本
3. **数据版本管理：**Utilize DVC ou ferramentas similares
4. **配置文件：**Colocar todos os superparâmetros em configuração, não codificar duro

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

### De笔记本到生产流水线 ((De Notesbook para Pipeline de Produção)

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

1. **笔记本探索：**快速实验、可视化、构思特征
2. **提取函数：**Preprocessamento, características, avaliação transferência para o módulo
3. **构建流水线：**将转换串联为 sklearn Pipeline 或自定义类
4. **配置管理：**Vai transferir todos os superparametros para configuração YAML/JSON
5. **实验跟踪：**加入 MLflow 或 wandb 日志
6. **数据验证：**訓練前检查数据模式(Schema) 、 distribuição e falta de valor
7. **测试：**Para transformador de redação de testes unitários, para fluxo completo de água de redação de testes integrados
8. **部署：**序列化流水线, usando API(FastAPI、Flask)封装,并容器化

### 常见流水线错误(Erros comuns de oleoduto)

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

## 动手实现(Construir)

`code/pipeline.py`Codificação de código de zero construção de máquina completa

### 第 1 步: auto-definir transformador (Custom Transformer)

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

### 第 2 步: desde zero实现流水线 (pipelina a partir do zero)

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

### 第 3 步:流水线与交叉验证 (Cross-Validation com o gasoduto)

Como prevenir a fuga de dados: O envelopeiro se adapta aos dados de cada frota de treinamento.

### 第 4 步: usar sklearn 构建完整生产流水线(Pulseiro de produção completo com sklearn)

Uma secção contém`ColumnTransformer`、多条预处理路径和模型的完整流水线, utilizando o apropriado teste de transição e diário de experimentação para realizar treinamento──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-ml-pipeline.md`: para a construção e o controle de máquinas de aprendizagem de fluxo de água
- `code/pipeline.py`: do zero realizado até o sklearn 实现的完整流水线

## 练习(Exercícios)

1. Para conter 3 linhas de valores numéricos e 2 categorias de linhas de dados construção de fluxos de água.`ColumnTransformer`Para a aplicação de cadeias de valores, preencher o número de aplicações, preencher o número de aplicações de categorias, preencher o código de codificação exclusivo, utilizar o treino de verificação de 5 vezes.

2. Por isso, introduzir vazamentos de dados: antes de dividir, com um conjunto de dados completo, é necessário um envelhecedor.

3. Utilização `joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. Para fluid line join a self-definition converter, para a mais importante de duas linhas de valores criar 2 times more-owned features (polimônios)

5. Para fluir em linha de configuração de fluxo de luz e acompanhamento.`mlflow ui`) comparar o funcionamento e escolher o melhor modelo.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): oficial fluxo de água
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): experiência acompanhamento e modelo registro
- [DVC 文档](https://dvc.org/doc): dados edição gestão
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html)O que é um sistema de aprendizagem de máquina?
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml): produção de máquinas de aprendizagem
