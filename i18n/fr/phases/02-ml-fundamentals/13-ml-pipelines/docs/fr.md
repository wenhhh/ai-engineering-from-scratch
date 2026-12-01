# 机器学习流水线(ML Pipelines)

> Le modèle n'est pas un produit, le flux d'eau est le seul. Le flux d'eau couvre tout, de la base de données à la prédiction de déploiement, chaque étape doit être réalisable.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## Objectifs d'apprentissage)

- De la conception de machines à apprendre à partir de zéro (ML Pipeline), le remplissage, l'agrandissement, le codage et le modèle de formation seront liés en un seul objet reproduisable
- Identifier les scénarios de fuite de données, expliquer comment les flux d'eau passent uniquement sur des transformateurs adaptés à l'entraînement des données pour prévenir la fuite
- Construire une colonneTransformer, fonctionnalité numérique et fonctionnalité de catégorie
- ¢ réaliser la séquencation des flux d'eau, prouvant que le même flux d'eau adapté produit les mêmes résultats dans l'environnement de formation et de production

## 问题(Le problème)

Vous avez un journal, il charge des données, utilise des nombres moyens pour remplir la valeur manquante, réduire les caractéristiques, imprimer le modèle et le taux de précision.

Un mois plus tard, quelqu'un a re-entraîné le modèle, mais il a obtenu des résultats différents. Le nombre moyen est calculé avec un ensemble de données complet contenant des données de test, provoquant une fuite de données; les paramètres réduits ne sont pas conservés, la théorie utilisant des statistiques différentes; le code de caractères d'ingénierie est copié entre le code de formation et le code de service, puis deux copies sont apparues; les catégories de l'environnement de production sont apparues aussi de nouvelles valeurs que le codeur n'a jamais vues auparavant.

Ce ne sont pas des hypothèses, mais les causes les plus courantes du défaut de la production du système d'apprentissage automatique.

## 核心概念 (Le concept)

### Qu'est-ce qu'un pipeline ?

Le flux d'eau est une série de transférences de données, la dernière à la suite du modèle.

```mermaid
flowchart LR
    A[原始数据] --> B[填补缺失值]
    B --> C[缩放数值特征]
    C --> D[编码类别特征]
    D --> E[训练模型]
    E --> F[预测]
```

Le référencement:
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 推理时应用相同转换
- L'ensemble des objets peut être classé en tant que déploiement de produits uniques
- L'utilisation de l'eau de circulation en ligne à chaque détour empêche la fuite cachée

### Les données ont été divulguées par le tueur silencieux.

Les fuites de données sont des fuites d'information de données de test ou de données futures.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

Les données de test, la valeur moyenne et la différence de référence contiennent des informations sur les échantillons de test, ce qui exagère l'estimation du taux d'exactitude.

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

Lorsque vous utilisez des lignes de courant, il n'est pas nécessaire de refaire attention à ce point, les lignes de courant seront traitées automatiquement.

### - Je suis en train de faire un tour.

Les produits de la boutique`Pipeline`串联转换器 (Transformateurs) et estimateur (Estimateur), fourni selon l'ordre de l'application de l'ensemble des étapes `.fit()`- Je suis là.`.predict()`et `.score()`Il y a une autre.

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
2. 模型对缩放后的X_train 调用 `fit`

调用 `pipe.predict(X_test)`时:
1. 缩放器对 X_test 调用 `transform`, et non pas adapté
2. 模型对缩放后的X_test 调用 `predict`

Le compteur n'a jamais vu de données de test pendant la préparation.

### 列转换器:不同列使用不同流水线(ColumnTransformer: Différents pipelines pour différentes colonnes)

Le vrai ensemble de données contient des rangées de valeurs et de catégories qui doivent être traitées de manière préalable,`ColumnTransformer`Je peux traiter cette situation.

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

UnHotEncoder 中的 `handle_unknown="ignore"`Il est essentiel pour l'environnement de production. Lorsqu'une nouvelle catégorie apparaît, par exemple dans une ville que le modèle n'a jamais vue, elle produit des émissions de zéro émetteur, et non des éruptions.

### 实验跟踪 (tracking de l'expérience)

流水线让训练可复现, mais vous devez également suivre ce qui s'est passé lors des expériences: quels sont les superparamètres utilisés, quelle est la version du dataset, combien d'indicateurs sont utilisés, et quelle est la version du code qui fonctionne.

**MLflow**C'est le plus courant des solutions ouvertes:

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

Chaque opération enregistre les paramètres, les indicateurs, les produits et le modèle complet. Vous pouvez comparer les opérations, répéter les expériences et déployer des versions de modèles.

**Weights & Biases（wandb）**通过托管仪表板提供相同功能:

```python
import wandb

wandb.init(project="my-pipeline")
wandb.config.update({"max_depth": 5, "n_estimators": 100})

pipe.fit(X_train, y_train)
accuracy = pipe.score(X_test, y_test)

wandb.log({"accuracy": accuracy})
```

### 模型版本管理(Model Versioning)

Après l'expérience, vous devez gérer la version du modèle. Quel modèle produit l'environnement ? Quel modèle est en cours de publication ? Quelle est la version de la semaine dernière ?

MLflow 的模型注册表(Model Registry) fournit:
- **版本跟踪（Version Tracking）：**Chaque modèle conservé obtient une version numéro
- **阶段迁移（Stage Transitions）：**预发布 "Stage"、生产 "Production"、归档 "Archivé"
- **审批流程（Approval Workflow）：**Le modèle doit être clairement amélioré à la phase de production
- **回滚（Rollback）：**立即切回之前的版本

### Utilisation de données avec DVC)

代码使用 git 管理版本, données devrait aussi, mais git 无法处理大文件──DVC(Data Version Control) a résolu ce problème──

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC conservera les données réelles dans le stockage à distance (S3、GCS、Azure), en gardant un enregistrement de petites données dans le git.`.dvc`文件──检出某 git 提交时,`dvc checkout`会原当时使用的确切数据.

Cela signifie que chaque git commette simultanément des codes et des données fixes, réalisant une réaction complète.

### 可复现实验(Expériences reproducibles)

La pratique réelle nécessite quatre conditions:

1. **固定随机种子：**Pour numpy、random 和 framework(torch、sklearn)
2. **固定依赖：**Dans les exigences.txt ou poésie.lock 中指定确切版本
3. **数据版本管理：**Utiliser DVC ou des outils similaires
4. **配置文件：**Mettez tous les superparamètres dans la configuration, ne pas de code dur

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

### De la note à la production de pipeline)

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

Le processus de développement:

1. **笔记本探索：**Rapidité de l'expérience, de la visualisation, de la conception
2. **提取函数：**Pré-traitement, caractéristiques, évaluation
3. **构建流水线：**Va être transformé en réseau de stockage ou en classe de définition
4. **配置管理：**Mettre tous les superparametres dans la configuration YAML/JSON
5. **实验跟踪：**加入 MLflow ou wandb 日志
6. **数据验证：**训练前检查数据模式(Schema) 、 répartition et défaut de valeur
7. **测试：**Pour le transformateur, pour la rédaction de tests intégrés
8. **部署：**序列化流水线, avec API(FastAPI、Flask)

### 常见流水线错误(Erres communs dans le pipeline)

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

## 动手实现(Cachez-le)

`code/pipeline.py`Le code de l'apprentissage de la machine à écrire est:

### 第 1 步: Transformateur personnalisé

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

### 第 2 步: de la voie du débit à partir de zéro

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

### 第 3 步:流水线与交叉验证(Validation croisée avec pipeline)

代码展示流水线中的交叉验证 如何防止数据泄漏: les agrandisseurs sont adaptés aux données de chaque fois qu'ils sont entraînés.

### 第 4 步: utiliser le boucherie 构建完整生产流水线(Completé du pipeline de production avec le boucherie)

Une section contient`ColumnTransformer`、 plusieurs articles de traitement préalable et de traitement complet du modèle, en utilisant les certificats de croisement et les journaux d'expérimentation appropriés pour effectuer des entraînements 、

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-ml-pipeline.md`: pour la construction et le contrôle des machines d'apprentissage des lignes de courant
- `code/pipeline.py`: de zéro à la réalisation de la ligne de production

## 练习(Les exercices)

1. Pour contenir 3 rangées numériques et 2 rangées de données, construire un flux de données.`ColumnTransformer`Pour les applications de rangées de valeurs, remplir le nombre de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de 5 de rangées de rangées de rangées de formation de rangées de 5 de cours de formation de formation de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de rangées de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de ranges de

2. En effet, l'introduction de fuites de données: avant la division, avec un ensemble de données complet, un agrandissement est prévu. Comparer les scores de fuites de fuites de fuites avec les scores de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites de fuites

3. Utilisation `joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. Pour créer deux lignes de valeur plus importantes, il faut ajouter un transformateur automatique.

5. Pour la configuration de l'écoulement de l'eau, suivez-le.`mlflow ui`) comparer le fonctionnement et choisir le meilleur modèle.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): référence officielle
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): expérience de suivi et modèle
- [DVC 文档](https://dvc.org/doc): données version gestion
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Le système d'apprentissage de machines
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml): la production de machines de formation
