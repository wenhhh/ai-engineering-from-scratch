# 数据管理(إدارة البيانات)

> البيانات هي الوقود. طريقة الإدارة تعتبر أنك تستطيع السير بسرعة.

**Type:** Build
**Language:**بايثون
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 學习目標 (تعليم أهداف)

- استخدام معنى الوجه المُقبض`datasets`库加载、流式读取(التيار) و缓存(Cache)
- في تحويل بين CSV、JSON、Parquet و Arrow 格式, ومفسرة التصرفات الخاصة بهم
- استخدام ثابت随机种子(راديوم بذور) إنشاء قابل للرد التدريبات مجموعة
- استخدام `.gitignore`、Git LFS أو DVC 管理大型模型和数据集文件

## مشكلة (المشكلة)

كل مشروع AI يبدأ من البيانات. تحتاج إلى البحث والتحميل لمجموعة بيانات. تحويل الشكل. تقسيم التدريبات والتقييم البيانات. وتجري إدارة الإصدارات لضمان إمكانية إعادة التجربة. كل عملية يدوية لإنجاز هذه الأعمال هي بطيئة وسهلة للخطاء. تحتاج إلى مجموعة من عمليات العمل التي يمكن إعادة تنفيذها.

## مفهوم (المفهوم)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

العناق في الوجه`datasets`库是 AI 工作中加载数据的标准方式,开箱即用地处理下载、缓存、格式转换和流式读取──

```figure
s0-data-pipeline
```

## 动手实现(بنيها)

### 第 1 步:安装 datasets 库(خطوة 1: قم بتثبيت مكتبة مجموعات البيانات)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(خطوة 2: تحميل مجموعة بيانات)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

هذا سوف تنزيل IMDB 影评数据集──`~/.cache/huggingface/datasets/`-أجل، لا بأس

### 第 3 步:流式读取大型数据集(خطوة 3: تحريك مجموعات بيانات كبيرة)

بعض المجموعات البيانية كبيرة جدا، والقرص أيضا لا يحتوي على القراءة.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset` يمكن معالجة المعلومات بعد وصولها، بغض النظر عن حجم المجموعة، فإن استغلال الاحتياطي يبقى ثابتًا.

### 第4 步:数据集格式(خطوة 4: تنسيقات مجموعة البيانات)

`datasets`库底层使用Apache Arrow──你可以根据流水线需求转换为其他格式──

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")

dataset.to_csv("imdb_train.csv")
dataset.to_json("imdb_train.json")
dataset.to_parquet("imdb_train.parquet")
```

格式对比:

| 格式 | 大小 | 读取速度 | 最适合的场景 |
|--------|------|-----------|----------|
| CSV | 大 | 慢 | 人工阅读、电子表格 |
| JSON | 大 | 慢 | API、嵌套数据 |
| Parquet | 小 | 快 | 分析、列式查询（Columnar Query） |
| Arrow | 小 | 最快 | 内存处理（`datasets` 内部使用的格式） |

对于 AI 工作,Parquet是最佳存储格式──内存中使用 Arrow,CSV 和 JSON 为了交换数据──

### 第5 步:数据划分(خطوة 5: تقسيم البيانات)

كل عملية تعلم الآلة (المحركات) تحتاج إلى ثلاثة قسمات:

- **训练集（Train）**:模型从中学习 (معظمها 80%)
- **验证集（Validation）**: تستخدم في عملية التدريب للتحقق من تقدمها (عادة ما يمثل 10%)
- **测试集（Test）**: التدريب بعد الانتهاء يستخدم في التقييم النهائي

بعض المجموعات البيانية تمت تحديدها مسبقاً، لا يوجد أي كلمة عن التقسيم الذاتي:

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")

split = dataset.train_test_split(test_size=0.2, seed=42)
train_val = split["train"].train_test_split(test_size=0.125, seed=42)

train_ds = train_val["train"]
val_ds = train_val["test"]
test_ds = split["test"]

print(f"Train: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")
```

始终设随机种子以保证可复现性 (可复现性)                                                                                                                                                                                                                                                     

### 第 6 步:下载与缓存模型(خطوة 6: النماذج التنزيل والخزنة)

الملفات كبيرة جداً`huggingface_hub`库负责下载和缓存──

```python
from huggingface_hub import hf_hub_download, snapshot_download

model_path = hf_hub_download(
    repo_id="sentence-transformers/all-MiniLM-L6-v2",
    filename="config.json"
)
print(f"Cached at: {model_path}")

model_dir = snapshot_download("sentence-transformers/all-MiniLM-L6-v2")
print(f"Full model at: {model_dir}")
```

模型缓存到 `~/.cache/huggingface/hub/`下载完成后,后续运行即可直接加载

### 第7 步: إدارة الملفات الكبيرة

模型权重 (مثل الوزن) و مجموعة بيانات كبيرة لا ينبغي أن تضعها في المجموعة.

**方案 A：.gitignore（最简单）**

```text
*.bin
*.safetensors
*.pt
*.onnx
data/*.parquet
data/*.csv
models/
```

**方案 B：Git LFS（在 git 中跟踪大型文件）**

```bash
git lfs install
git lfs track "*.bin"
git lfs track "*.safetensors"
git add .gitattributes
```

Git LFS في مخزن مخزنات الإشارة) ، الملفات الحقيقية الحفاظ على وجود مستقل على الخادم.

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据──数据本身存在 S3、GCS أو آخرون بعيدة المدى الخزنة الخلفية (Storage Backend) 中──

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`على ما يكفي. تحتاج إلى تجربة دقيقة على مختلف الآلات، إعادة استخدام DVC.

### 第8 步: وضع تخزين

**本地存储（Local Storage）**适用于小于大约10GB的数据集──HF 缓存会自动处理──

**云存储（Cloud Storage）** تطبق على بيانات أكبر، أو تحتاج إلى المشاركة في العديد من الجهازات:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC يمكن أن يتم تجميعها مباشرة S3 و GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

عندما تقوم بتحديثات صغيرة على مثالات GPUات بعيدة المدى ، سوف تحتاج إلى تخزينات صغيرة.

## 本课程使用的数据集(مجموعات بيانات تستخدم في هذا الدورة)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

现在不必全部下载――每课都说明需要哪些数据集――

## 实际应用(استعمل ذلك)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

سوف تنقل مجموعة بيانات صغيرة، وتحويل شكل، وتقسيم البيانات، وتطبيق المعلومات.

## 交付成果(شحن ذلك)

本课产出:
- `code/data_utils.py`: إدارة البيانات والخزائن
- `outputs/prompt-data-helper.md`: للمستخدمة في البحث عن المهام

## 练习(تمارين)

1. استخدام `mrpc`配置加载 `glue`أرقام، انظر 5 نماذج
2. 流式读取 `c4`مجموعة بيانات، إحصائيات 10 ثانية
3. تحويل المجموعة البيانية إلى Parquet، مقارنة مع CSV
4. استخدام النباتات الثابتة حسب 70/15/15 划分训练集、验证集和测试集,并核实各部分大小

### 提示(معلومات)

**练习 1。**调用 `code/data_utils.py`وسط`load_and_inspect("glue", "mrpc")`أو مباشرة`load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]`كل نموذج يجب أن يحتوي عليه`sentence1`.`sentence2`和 `label`字段。

**练习 2。**像 `stream_dataset`ذلك النقل`streaming=True`قم بتحميل مجموعة بيانات وتقديم النموذج في الدورة`time.time()`超开始时间加 10秒时停止──打印读取计数;请连续运行两次,因为第一次包含建立连接的启动时间──

**练习 3。**参照 `convert_format`, استخدام`to_csv`和 `to_parquet`حفظ نفس المجموعة البيانية ، ثم استخدامها`ls -lh`أو`os.path.getsize`مقارنة بالملفات الكبيرة.`load_from_parquet`ضعوا في الحافلة، لا تغير عدد المراقبين

**练习 4。**استخدام ثابت `seed`调用两次 `train_test_split`: أول فصل 30٪، الثاني وضع هذا 30٪ 平分── ثلاث تقسيمات طولها و يجب أن تكون مساوية إلى طول المجموعة البيانية الأصلية، و يجب أن تكون كاملة التوافق مع كل تقسيمات أول صف مع نفس النباتات مرة أخرى.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
