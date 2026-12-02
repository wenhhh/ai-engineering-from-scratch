# 机器学习流水线(ML đường ống dẫn)

> Mô hình không phải là sản phẩm, dòng nước chỉ là. dòng nước bao gồm mọi thứ từ dữ liệu ban đầu đến dự đoán triển khai, mỗi bước đều phải được thực hiện.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 12 课：超参数调优（Hyperparameter Tuning）
**Time:** 约 120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零构建机器学习流水线 (ML Pipeline), sẽ được lấp đầy, thu nhỏ, mã hóa và mô hình đào tạo liên kết thành một đối tượng có thể thực hiện
- 识别数据泄漏场景, giải thích dòng chảy nước qua chỉ trên đào tạo dữ liệu phù hợp chuyển đổi để ngăn chặn rò rỉ
- Construct ColumnTransformer, đối với các tính năng và các tính năng phân loại ứng dụng khác nhau
- Thực hiện dòng chảy trình tự hóa, chứng minh rằng cùng một dòng chảy đã được thiết kế sẽ tạo ra kết quả tương tự trong môi trường đào tạo và sản xuất

## 问题(Vấn đề)

Bạn có một sổ ghi chép (Notebook), nó tải dữ liệu, sử dụng số trung bình để lấp đầy thiếu giá trị, giảm đặc điểm, tập trung mô hình và in tỷ lệ chính xác.

Một tháng sau, một người đã đào tạo lại mô hình, nhưng có kết quả khác nhau. Trung bình được tính bằng tập hợp dữ liệu đầy đủ chứa dữ liệu thử nghiệm, gây ra rò rỉ dữ liệu; các tham số thu nhỏ không được lưu trữ, sử dụng số liệu thống kê khác nhau khi đưa ra lý luận; mã kỹ thuật đặc điểm được dán trong tập luyện và mã dịch vụ, sau đó hai bản xuất hiện sự phân chia; các phân loại môi trường sản xuất cũng xuất hiện giá trị mới mà bộ lập trình chưa bao giờ thấy.

Những điều này không phải giả thuyết, mà là nguyên nhân phổ biến nhất của hệ thống máy học thất bại trong sản xuất.

## 核心概念 (Phái niệm)

### 什么是流水线 ((What a Pipeline Is)

流水线 là một loạt các chuyển đổi dữ liệu có thứ tự, cuối cùng là mô hình tiếp theo. Mỗi bước trên bước đầu ra để nhập, toàn bộ dòng chảy được phù hợp với dữ liệu trong bài tập.

```mermaid
flowchart LR
    A[原始数据] --> B[填补缺失值]
    B --> C[缩放数值特征]
    C --> D[编码类别特征]
    D --> E[训练模型]
    E --> F[预测]
```

流水线保证:
- Chuyển đổi chỉ phù hợp với dữ liệu đào tạo, không xảy ra rò rỉ
- 推理时应用相同转换
-  toàn bộ đối tượng có thể được sắp xếp, như một đơn vị đơn hàng
- 交叉验证 trong mỗi vòng sử dụng dòng nước, ngăn chặn rò rỉ ẩn

### 数据泄漏:隐蔽的破坏者 (Điều rò rỉ dữ liệu: Killer im lặng)

Data Leakage) là một tập hợp dữ liệu trong quá trình thử nghiệm hoặc trong quá trình tiếp cận.

**存在泄漏的错误做法：**
```python
X = df.drop("target", axis=1)
y = df["target"]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test = X_scaled[:800], X_scaled[800:]
y_train, y_test = y[:800], y[800:]
```

缩放器见过测试数据,平均值和标准差包含测试样本的信息, điều này sẽ làm tăng cường ước tính tỷ lệ chính xác.

**正确做法：**
```python
X_train, X_test = X[:800], X[800:]

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)
```

Sử dụng dòng nước, không cần phải làm việc lại, dòng nước sẽ tự động xử lý.

### sklearn 流水线(sklearn đường ống dẫn)

sklearn của `Pipeline`串联转换器 (Tình biến) và ước tính (Stimator) 提供按顺序应用全部步骤`.fit()``.predict()`和 `.score()`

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
1. 缩放器对 X_test 调用 `transform`, thay vì fit_transform
2. 模型对缩放后的 X_test 调用 `predict`

缩放器 chưa bao giờ thấy dữ liệu thử nghiệm trong quá trình chuẩn bị, đây chính là điều quan trọng.

### 列转换器:不同列使用不同流水线(ColumnTransformer: Các đường ống khác nhau cho các cột khác nhau)

Real dataset chứa các hàng số và hàng loại cần xử lý trước,`ColumnTransformer`Tôi có thể xử lý tình huống này.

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

OneHotEncoder 中的 `handle_unknown="ignore"`Quan trọng đối với môi trường sản xuất. Khi các loại mới xuất hiện, ví dụ như các mô hình thành phố chưa từng thấy, nó sẽ phát ra không quang lượng, chứ không phải sụp đổ.

### 实验跟踪 (Phác nghiệm theo dõi)

流水线让训练可复现, nhưng bạn cũng cần phải theo dõi từng thí nghiệm xảy ra: sử dụng những siêu số nào, phiên bản tập dữ liệu nào, chỉ số nào, và phiên bản mã nào đang chạy.

**MLflow**là các giải pháp nguồn mở phổ biến nhất:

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

Mỗi lần chạy đều ghi lại các tham số, chỉ số, sản phẩm và mô hình hoàn chỉnh. Bạn có thể so sánh chạy, lặp lại bất kỳ thí nghiệm nào, và triển khai bất kỳ phiên bản mô hình nào.

**Weights & Biases（wandb）**Thông qua bảng quản lý cung cấp các chức năng tương tự:

```python
import wandb

wandb.init(project="my-pipeline")
wandb.config.update({"max_depth": 5, "n_estimators": 100})

pipe.fit(X_train, y_train)
accuracy = pipe.score(X_test, y_test)

wandb.log({"accuracy": accuracy})
```

### 模型版本管理(Model Versioning)

Sau khi thử nghiệm theo dõi, bạn cần quản lý phiên bản mô hình.

MLflow 的模型注册表(Model Registry) cung cấp:
- **版本跟踪（Version Tracking）：**Mỗi mô hình được lưu giữ được một phiên bản số
- **阶段迁移（Stage Transitions）：**预发布 "Stageing"、生产 "Production"、归档 "Archived"
- **审批流程（Approval Workflow）：**Mô hình phải được xác định nâng lên giai đoạn sản xuất
- **回滚（Rollback）：**立即切回之前的版本

### 使用 DVC 管理数据版本(Data Versioning với DVC)

代码 sử dụng git 管理版本, dữ liệu cũng nên như vậy, nhưng git 无法处理大文件――DVC(Data Version Control) đã giải quyết vấn đề này――

```
dvc init
dvc add data/training.csv
git add data/training.csv.dvc data/.gitignore
git commit -m "Track training data"
dvc push
```

DVC sẽ lưu trữ dữ liệu thực tế trong lưu trữ ở phía xa (S3、GCS、Azure), trong git lưu giữ một ghi chép nhỏ của hash`.dvc`文件──检出某 git 提交时,`dvc checkout`会原当时使用的确切数据.

Điều này có nghĩa là mỗi git 提交 cùng lúc cố định mã và dữ liệu, thực hiện hoàn toàn tái hiện.

### 可复现实验(Các thí nghiệm có thể tái tạo)

Có thể thực hiện thử nghiệm cần bốn điều kiện:

1. **固定随机种子：**Vì vậy, không cần phải làm gì.
2. **固定依赖：**Trong yêu cầu.txt hoặc poetry.lock 中指定确切版本
3. **数据版本管理：**Sử dụng DVC hoặc các công cụ tương tự
4. **配置文件：**Đặt tất cả các siêu số vào cấu hình, không cần mã hóa cứng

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

### Từ笔记本 đến生产流水线 ((Từ sổ ghi chép đến đường ống sản xuất)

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

1. **笔记本探索：**快速实验"",可视化"", hình dung đặc điểm
2. **提取函数：**Để dự kiến xử lý, đặc điểm, đánh giá chuyển vào các mô-đun
3. **构建流水线：**将转换串联为 sklearn Pipeline 或自定义类
4. **配置管理：**将 tất cả các siêu参数 chuyển vào cấu hình YAML / JSON
5. **实验跟踪：**加入 MLflow 或 wandb 日志
6. **数据验证：**训练前检查数据模式(Schema) 、 phân bố và mất giá trị
7. **测试：**Để chuyển đổi máy viết đơn vị test, để hoàn chỉnh dòng chảy dòng viết tập hợp test
8. **部署：**序列化流水线, sử dụng API(FastAPI、Flask) 封装,并容器化

### 常见流水线错误(Thầm lẫn đường ống thông thông thường)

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

## 动手实现(Construit It)

`code/pipeline.py`Trung 代码 từ零构建完整机器学习流水线:

### 第 1 步: tự定义转换器(Custom Transformer)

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

### 第 2 步: Từ零实现流水线 (trường ống từ đầu)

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

### 第 3 步:流水线与交叉验证 (Tạm dịch: Chuyển chứng thực bằng đường ống)

代码展示流水线中的交叉验证如何防止数据泄漏:缩缩器分别适应在每折训练数据上――

### 第 4 步: sử dụng sklearn 构建完整生产流水线(Tổng Lầu Sản xuất với sklearn)

Một条包含`ColumnTransformer`、 nhiều bài báo về các phương pháp xử lý trước và dòng chảy hoàn chỉnh của mô hình, sử dụng chứng nhận giao thông và nhật ký thử nghiệm thích hợp để thực hiện đào tạo.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-ml-pipeline.md`: Để xây dựng và điều chỉnh máy học dòng nước
- `code/pipeline.py`Từ zero thực hiện đến sklearn 实现的完整流水线

## 练习(Các bài tập)

1. Bao gồm 3 chuỗi số và 2 nhóm chuỗi dữ liệu xây dựng dòng chảy.`ColumnTransformer`Để ứng dụng các thứ hạng số, sử dụng 5 lần đào tạo kiểm tra giao thông.

2. Vì vậy, ý định giới thiệu rò rỉ dữ liệu: trước khi phân chia, sử dụng bộ dữ liệu hoàn chỉnh để chuẩn bị cho bộ cục缩缩.

3. Sử dụng `joblib.dump`序列化流水线──在单独脚本中加载并预测,验证预测完全一致──

4. 向流水线加入一个自定义转换器,为最重要的两个数值列创建 2 次多项式特征 (多项式特征) ⋅ nó nên đặt trên流水线 ở vị trí nào?

5. Để cấu hình dòng nước, sử dụng các siêu số vận hành 5 lần thử nghiệm, thông qua dòng chảy ML 界面(`mlflow ui`(Tương tự: )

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

## 延伸阅读(Vì tiếp tục đọc)

- [scikit-learn 流水线文档（Pipeline Docs）](https://scikit-learn.org/stable/modules/compose.html): chính thức dòng chảy dẫn
- [MLflow 文档](https://mlflow.org/docs/latest/index.html): thực nghiệm theo dõi và mô hình đăng ký
- [DVC 文档](https://dvc.org/doc): dữ liệu phiên bản quản lý
- [Sculley 等：机器学习系统中隐藏的技术债（Hidden Technical Debt in Machine Learning Systems，2015）](https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html): cơ sở của hệ thống học máy phức tạp
- [Google 机器学习最佳实践：机器学习规则（Rules of ML）](https://developers.google.com/machine-learning/guides/rules-of-ml): sản xuất máy học
