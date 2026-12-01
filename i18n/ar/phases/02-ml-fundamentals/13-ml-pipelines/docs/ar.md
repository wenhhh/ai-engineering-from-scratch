# 机器学习流水线(ML خطوط الأنابيب)

> النموذج ليس منتجًا ، فهي مجرد... فهي تغطي كل شيء من البيانات الأصلية إلى التوقعات التنفيذية ، يجب أن يتم إعادة تنفيذ كل خطوة.

**Type:** Build
**Language:**بايثون
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## 學习目標 (تعليم أهداف)

- من صفر بناء الآلات للتعلم تدفق المياه ((ML Pipeline) ، سوف تملأ وتكثيف التعدد وتعدد وتدريب النموذج مرتبطة إلى كائن واحد يمكن إعادة التنفيذ
- 识别数据泄漏场景,解释流水线如何通过仅在训练数据上适合转换器来防止泄漏
- إنشاء العمودTransformer، لخصائص قيمة عددية وخصائص الفئة تطبيق مختلفة
- تحقيق تسلسل التدفقات المائية ، إثبات نفس التدفقات المائية المعدة في بيئة التدريب والإنتاج تنتج نفس النتيجة

## مشكلة (المشكلة)

لديك دفتر مذكرات ((كتاب ملاحظات) ، فإنه يحمل البيانات، يستخدم الوسطى لملء الخسائر، وتقليل الخصائص، وتطبيق نموذج التدريب ومعدل الادقة.

بعد شهر، قام أحد بإعادة تدريب النموذج، ولكن حصل على نتائج مختلفة. تم تحليل المعدلات الوسطى باستخدام مجموعة بيانات كاملة تحتوي على بيانات الاختبار، مما أدى إلى تسرب البيانات. تم تخفيض العناصر دون حفظ، واستخدام إحصائيات مختلفة عند التفكير. تم وضع رموز هندسة خصائص على رموز التدريب والخدمة بين النسخة، ثم ظهرت اختلافات في النسخين. ظهرت أيضا قيمة جديدة لم يسبق لها أن رأى الكودرتر.

هذه ليست فرضية، ولكن السبب الأكثر شيوعا للفشل في الإنتاج.

## 核心概念 (المفهوم)

### ماذا هو خط الأنبوب

流水线 هو سلسلة من تحويلات البيانات المتسلسلة ، الأخيرة إلى النموذج التالي.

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
- يمكن أن يتم ترتيب كل الكائن كمنشأة واحدة
- 交叉验证 في كل جولة من التطبيقات تدفق على خطوط المياه، لمنع التسريبات المخفية

### إفشاح بيانات: مخفيّة من المُهدمين

تسرب البيانات (بالإنجليزية: Data Leakage) هو التلوث المعلومات في مجموعات اختبار أو بيانات مستقبلية.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

缩放器见过测试数据,平均值和标准差包含测试样本的信息,这会夸大准确率估算――

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

لا داعي لإعادة التدريب على هذا، سيتم معالجة التدفقات تلقائياً

### التسجيلات (تسجيلات)

التسجيلات`Pipeline`串联转换器(Transformers) و تقييم آلة ((مقياس) ، تقديم حسب التنظيم تطبيق جميع الخطوات `.fit()`.`.predict()`和 `.score()`.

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
1. 缩放器对 X_test 调用 `transform`، وليس مناسب_تحويل
2. 模型对缩放后的X_test 调用 `predict`

لم يسبق لهما أن رأى بيانات اختبارية خلال فترة التخطيط، وهذا هو المفتاح

### 列转换器:不同列使用不同流水线(عمودالمتحول: خطوط أنابيب مختلفة لعمود مختلفة)

المجموعة البيانية الحقيقية تحتوي على صفوف قيمة مختلفة وتصفيقات مختلفة تحتاج إلى معالجة سابقة،`ColumnTransformer`يمكن أن تتعامل مع هذه الحالة.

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

OneHotEncoder 中的 `handle_unknown="ignore"`عندما تظهر فئات جديدة، مثل المدن التي لم يسبق لها أن أُتيت، فإنها ستنتج محركات صفر، وليس انهيارها.

### 实验跟踪 (تتتبع التجربة)

流水线让训练可复现, ولكن عليك أيضاً أن تتبع ما حدث في كل تجربة: ما هي الخيارات العالية التي استخدمتها, ما هي إصدارات مجموعة البيانات, كم هو عدد المؤشرات, وكيف تعمل الإصدارات الكودية.

**MLflow**هو أكثر الخيارات المفتوحة شيوعاً:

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

كل عملية تسجل العناصر والمعايير والمنتجات والنموذج الكامل. يمكنك مقارنة عمليات التجربة، وإرسال أي نسخة من النموذج.

**Weights & Biases（wandb）**通过托管仪表板提供相同功能:

```python
import wandb

wandb.init(project="my-pipeline")
wandb.config.update({"max_depth": 5, "n_estimators": 100})

pipe.fit(X_train, y_train)
accuracy = pipe.score(X_test, y_test)

wandb.log({"accuracy": accuracy})
```

### 模型版本管理(موديل الإصدار)

بعد التتبع التجريبي، تحتاج إلى إدارة نسخة النموذج. أي نموذج ينتج بيئة؟ أي من النماذج التي تم إصدارها؟

MLflow 的模型注册表(موديل السجل)提供:
- **版本跟踪（Version Tracking）：**كل نموذج محفوظ يحصل على نسخة رقم
- **阶段迁移（Stage Transitions）：**预发布 "مشاهدة"、生产 "إنتاج"、归档 "مؤلف"
- **审批流程（Approval Workflow）：**يجب أن يتم تحسين النموذج إلى مرحلة الإنتاج
- **回滚（Rollback）：**立即切回之前版本

### استخدام DVC 管理数据版本(إصدار البيانات مع DVC)

代码使用 git 管理版本,数据也应该如此,但 git 无法处理大文件──DVC(Data Version Control) حل هذه المشكلة──

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC سوف تخزن البيانات الحقيقية في مخزن بعيد (S3、GCS、Azure) ، تحتفظ في Git بسجل صغير`.dvc`الملفات:`dvc checkout`سأعيد المعلومات التي استخدمتها

هذا يعني كل متسابق يقدم في نفس الوقت ثابتة كود والبيانات، لتحقيق إعادة التنفيذ الكامل.

### 可复现实验(تجارب قابلة للتكرار)

لا يمكن أن يكون هناك أي شيء آخر

1. **固定随机种子：**لـ numpy、random 和 framework(torch、sklearn) إعداد النباتات
2. **固定依赖：**في المتطلبات.txt أو poetry.lock 中指定确切版本
3. **数据版本管理：**استخدام DVC أو أدوات مماثلة
4. **配置文件：**ضع كل العوامل فوق البنود في التكوين، لا ترميز القاسية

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

### من笔记本 إلى生产流水线 ((من المذكرة إلى خط الأنابيب الإنتاجية)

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

العملية النموذجية:

1. **笔记本探索：**التجربة السريعة
2. **提取函数：**سيتم التحكم في المكونات
3. **构建流水线：**سيتم تحويل串联 إلى مخزن سلكار أو طراز تعريف ذاتي
4. **配置管理：**ستحرك جميع المعايير فوق القانون إلى تكوين YAML / JSON
5. **实验跟踪：**加入 MLflow أو wandb 日志
6. **数据验证：**訓練前检查数据模式(الخطة) 、 التوزيع والشكل من النقاط
7. **测试：**لتحويلات تحرير وحدات اختبار، لمتكاملات تدفقات تصميمات اختبار
8. **部署：**序列化流水线, باستخدام API(FastAPI、Flask)封装,并容器化

### 常见流水线错误(خطأ خط الأنابيب المشترك)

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

## 动手实现(بنيها)

`code/pipeline.py`وسط الكود من الصفر بناء كامل الآلة تعلم تدفق:

### 第 1 步:自定义转换器(متحول مرضي)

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

### 第2 步: من零实现流水线 ((خط الأنابيب من الصفر)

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

### 第 3 步:流水线与交叉验证 (تأمين مع خط الأنابيب)

代码展示流水线中的交叉验证 如何防止数据泄漏: المكثفات تتناسب بشكل منفصل على بيانات التدريب في كل فترة

### 第 4 步: استخدام السكور 构建完整生产流水线(مجموعة الإنتاج المكتملة مع السكور)

条包含 `ColumnTransformer`、多条 التدريبات على طرق ومعايير التدريب المكملة للموديل، باستخدام التحقق الملائم من التقاطع والإجراءات التجريبية

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-ml-pipeline.md`: لتصميم وتحديث الآلات تعلم تدفق المياه
- `code/pipeline.py`: من الصفر إلى التمركز

## 练习(تمارين)

1. يحتوي على 3 صفوف قيمة عددية و 2 صفوف صفوف بيانات`ColumnTransformer`للاستخدامات المتوسطة للفئة التطبيقات المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة المعدة

2. لذلك، إدخال تسرب البيانات: قبل التقسيم، مع مجموعة كاملة من البيانات المعدلة المكثفة.

3. استخدام `joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. إلى流水线加入一个自定义转换器,为最重要的两个数值列创建 2 次多项式特征 (多项式特征) .

5. ل流水线配置MLflow 跟踪──使用不同超参数运行 5 次实验,通过MLflow 界面(`mlflow ui`) مقارنة النشاطات ومحاولة اختيار أفضل النموذج

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): رسميات النقل
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): تجربة تتبع مع نموذج المرجس
- [DVC 文档](https://dvc.org/doc): بيانات إصدار إدارة
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): الآلة التعلم النظام المعقدة
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml): توليد آلات تعلم
