# 机器学习流水线(ML Boru hattı)

> 模型不是产品,流水线才是──流水线涵盖从原始数据到部署预测的一切,每个步骤都必须可复现──

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## 学习目标(Eğitim hedefleri)

- Zero yapı makinesi öğrenme akımı (ML Pipeline), doldurulacak, küçültülecek, kodlanacak ve model eğitimi bir tek tekrarlanabilir nesneye bağlanacak.
- 识别数据泄漏场景,解释流水线如何通过仅在训练数据上适合转换器以防止泄漏
- Construct ColumnTransformer, numeric value characteristics and class characteristics application
- 实现流水线序列化, 证明同一个已拟合流水线在训练和生产环境中产生相同结果

## 问题(Problem)

Bir not defteri var, verileri yüklüyor, ortalama değerlerle eksikleri dolduruyor, eksikleri azaltıyor, eğitim modelini basıyor, doğruluk oranını basıyor.

Bir ay sonra, birisi yeniden eğitilen model, farklı sonuçlar elde etti. Ortalama, test verilerini içeren tam bir veri kümesi ile hesaplanmıştır, bu da veri sızdırmasına neden olur; küçültme parametreleri kaydedilmez, düşünce sırasında farklı istatistikler kullanılır; özellikler mühendisliği kodu eğitim ve hizmet kodları arasında kopyalandı yapıştırılır, ardından iki kopyası ayrılığa neden olur; üretim ortamı sınıfları da kodlayıcıların hiç görmediği yeni değerler ortaya çıkar.

Bunlar varsayım değil, ancak üretimde başarısızlığın en yaygın nedenleri. Su akımı her dönüşüm adımını tek bir işletilebilir nesneye kaplayacak, bu sorunları çözecek.

## 核心概念(Köncept)

### Pipeline nedir?

流水線, bir dizi düzenli veri dönüşümü, son bir model, sonraki bir model, her adımdan bir adımdan bir adımdan daha fazla giriş için çıkış, tüm 流水線, eğitim verilerine bir kez uyarlanır.

```mermaid
flowchart LR
    A[原始数据] --> B[填补缺失值]
    B --> C[缩放数值特征]
    C --> D[编码类别特征]
    D --> E[训练模型]
    E --> F[预测]
```

流水线保证:
- 转换只适合训练数据,没有泄漏
- 推理时应用相同转换
- Tüm nesneler, tek bir ürün deploymesi olarak sıralanılabilir.
- 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交叉验证 交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交交

### Data Leakage: The Silent Killer)

Veri sızması) test kümesi veya gelecek verilerin bilgi kirlenmesi eğitimi.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

缩放器见过测试数据,平均值和标准差包含测试样本的信息,这会夸大准确率估计──

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

Su akışı kullanıldığında, bu konuda bir daha çalışmak zorunda kalmayın, su akışı otomatik olarak işlenir.

### (Skalarn 流水线(Skalarn boru hattı)

Sklern'in `Pipeline`串联转换器 (Transformers) 和估计器 (Estimator) ), 提供按顺序应用全部步骤的 `.fit()`- Evet.`.predict()`和 `.score()`- Evet.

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
2. 模型对缩放后的 X_train 调用 `fit`

调用 `pipe.predict(X_test)`时:
1. 缩放器对 X_test 调用 `transform`, ve fit_transform değil
2. 模型对缩放后的 X_test 调用 `predict`

Bu, bir çok önemli bir şey.

### 列转换器:不同列使用不同流水线(ColumnTransformer: Farklı sütunlar için farklı boru hattları)

Gerçek veri kümesi farklı ön işlemler gerektiren sayısal değerler ve sınıflar içerir,`ColumnTransformer`Bu durumu halledebilirim.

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

OneHotEncoder 中的 `handle_unknown="ignore"`Üretim ortamı için çok önemlidir. Örneğin, model hiç görülmemiş bir şehir gibi yeni sınıflar ortaya çıktığında, çöküş yerine sıfır yönlü bir enerji üretir.

### 实验跟踪 (Deneyim Takip)

流水线使训练可复现, ama her deneyin ne olduğunu takip etmek gerekir: hangi süperparametreyi kullandınız, hangi veri kümesi sürümü, hangi göstergeyi kullandınız ve hangi kodun çalışması.

**MLflow**En yaygın açık kaynaklı çözüm:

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

Her çalışmanın bir parçası olarak, parametre, gösterge, ürün ve tam model kaydedilmiştir.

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

Deneyim takipinden sonra, model sürümünü yönetmek gerekir. Hangi model çevreyi üretmektedir? Hangi çevreyi yayımlıyor? Hangi sürüm son hafta?

MLflow'un model kayıtları (Model Registry)
- **版本跟踪（Version Tracking）：**Her bir model bir sürüm elde eder.
- **阶段迁移（Stage Transitions）：**预发布 "Stage"、生产 "Production"、归档 "Arşivlenmiş"
- **审批流程（Approval Workflow）：**Modellerin üretim aşamasına doğru yükseltilmesi gerekir.
- **回滚（Rollback）：**立即切回之前的版本

### kullanın DVC 管理数据版本(DVC ile Versiyon versiyonu)

代码使用 git 管理版本,数据也应该如此,但 git 无法处理大文件──DVC(Data Version Control) bu sorunu çözdü──

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC gerçek verileri uzak uç depolarda deposuyor, git'te küçük bir kayıt tutmaktadır.`.dvc`Dosyaları kontrol ederken,`dvc checkout`Zamanında kullanılan gerçek veriler.

Bu, her git'in aynı anda kod ve verileri sabitlemesini ve tam bir geri dönüşü gerçekleştirmesini anlamına gelir.

### 可复现实验(Yüklenebilir deneyler)

Çekilme deneyi dört şart gerektirir:

1. **固定随机种子：**Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç
2. **固定依赖：**On requirements.txt veya poetry.lock 中指定确切版本
3. **数据版本管理：**DVC veya benzer araç kullanın
4. **配置文件：**Tüm süper parametreyi yapılandırma, sert kodlama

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

### Not defterinden üretim borusuna)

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

Tipik bir süreç:

1. **笔记本探索：**快速实验、可视化、构思特征
2. **提取函数：**Preprocessing, characteristics engineering, evaluation modülüne aktarılmak
3. **构建流水线：**Bu bağlantıyı bir kılavuz veya kendi kendini tanımlayan bir kılavuz olarak değiştirir.
4. **配置管理：**Tüm süper parametre YAML / JSON yapılandırmasına aktarılacak
5. **实验跟踪：**加入 MLflow 或 wandb 日志
6. **数据验证：**訓練前检查数据模式(Skeması) 、 dağılım ve eksik değer modeli
7. **测试：**Tek birim testini, bütün su akımını düzenlemek için birim testini düzenlemek için
8. **部署：**序列化流水线, API ile 序列化流水线, API ile 序列化流水线,并容器化

### 常见流水线错误(Başka boru hattı hataları)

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

## 动手实现(Build It)

`code/pipeline.py`İçeri kod:

### 第 1 步:自定义转换器(Kustom Transformer)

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

### 第 2 步: From零实现流水线 (Sırfından boru hattı)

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

### 第 3 步:流水线与交叉验证 (Hadisap ile çapraz onaylama)

代码展示流水线中的交叉验证 如何防止数据泄漏:缩放器分别在每折的训练数据上配合──

### 第 4 步: kullanmak 构建完整生产流水线(Skularn ile tam üretim boru hattı)

Bir bölüm içerir`ColumnTransformer`、多条预处理路径和模型的完整流水线, uygun geçiş testi ve deney günlüğü kullanılarak eğitim yapılması için

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-ml-pipeline.md`: Makinelerin inşa edilmesi ve düzenlenmesi için akış su hattı öğrenme becerileri
- `code/pipeline.py`Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çölden Çöl Çölden Çöl Çöl Çölden Çölden Çölden Çöl Çöl Çölden Çölden Çöl Çölden Çöl Çöl Çölden Çöl Çöl Çölden Çöl Çölden Çöl Çöl Ç Çölden Ç Ç Ç Ç Çöl

## 练习(Eğitimler)

1. 3 sayısal değer dizileri ve 2 sınıf dizileri içeren bir veri kümesi oluşturmak                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `ColumnTransformer`Aralıklı bir dizi uygulama için, sınıflardaki bir dizi uygulama için, özel bir kod doldurmak için, 5 defa birleştirme testi eğitimi kullanmak için.

2. Bu nedenle, veri sızıntılarını başlatmak: ayrım öncesi, tam veri kümesi ile uyumlu bir küçültücü kullanmak. Sızıntılı veri veri verileme puanları ile akış su hattında sızmayan veri verileme puanları arasında ne kadar büyük bir fark var?

3. Kullanım`joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. 流水线加入一个自定义转换器,为最重要的两个数值列创建 2 次多项式特征 (多项式特征) .

5. Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç`mlflow ui`) en iyi modeli seçmek için kullanılır.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): resmi 流水线参考
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): deney takip ve model kayıt defteri
- [DVC 文档](https://dvc.org/doc): Datasebük yönetimi
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): Machine Learning System Complexity'nin temelini oluşturan makale
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml):生产机器学习的实践建议
