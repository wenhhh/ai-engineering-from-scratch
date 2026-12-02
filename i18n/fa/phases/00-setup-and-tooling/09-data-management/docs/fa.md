# 数据管理 (دارس گذاری اطلاعات)

> داده ها سوخت هستند. روش مدیریت شما را به سرعت تر می کند.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- استفاده از صورت بوسه`datasets`库加载、流式读取(Streaming) و缓存(Cache)
- در CSV、JSON、پارکت و شکل تیر 之间转换,并解释各自的取舍
- استفاده از ثابت随机种子(Random Seed) ایجاد قابل تکرار آموزش مجموعه٬验证集和测试集划分
- استفاده کنید`.gitignore`、Git LFS یا DVC 管理大型模型和数据集文件

## 问题(مشکل)

هر پروژه هوش مصنوعی از داده شروع می شود. شما باید مجموعه داده ها را پیدا کنید و آن را دانلود کنید. شما باید قالب های تغییر، آموزش و ارزیابی داده ها را تقسیم کنید و مدیریت نسخه را انجام دهید تا آزمایش ها قابل تکرار باشند.

## مفهوم

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

چهره ای بوسه میگیرم`datasets`库是 AI 工作中数据加载的标准方式,开箱即用地处理下载,缓存,格式转换和流式读取.

```figure
s0-data-pipeline
```

## 动手实现(بنیادش کنید)

### 第 1 步:安装 datasets 库( مرحله 1: کتابخانه مجموعه داده ها را نصب کنید)

```bash
pip install datasets huggingface_hub
```

### 第2 步:加载数据集( مرحله 2: بارگذاری مجموعه داده ها)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

این می تواند دانلود IMDB 影评数据集──`~/.cache/huggingface/datasets/`           

### 第 3 步:流式读取大型数据集( مرحله 3: جریان مجموعه داده های بزرگ)

برخی از داده ها بسیار بزرگ هستند، دیسک نیز نمی شود پایین آورد.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset`در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال.

### 第4 步:数据集格式( مرحله 4: فرمت های مجموعه داده ها)

`datasets`库底层 با استفاده از Apache Arrow. شما می توانید بر اساس نیاز流水线 تبدیل به دیگر قالب ها.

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

برای AI 工作,Parquet بهترین فرمت ذخیره سازی است.

### 第5 步:数据划分( مرحله 5: تقسیم داده ها)

هر یک از برنامه های یادگیری ماشین باید سه بخش باشد:

- **训练集（Train）**: مدل از وسط یادگیری (معمولا 80%)
- **验证集（Validation）**: در فرآیند آموزش، از آن استفاده کنید تا پیشرفت را بررسی کنید (معمولا 10٪)
- **测试集（Test）**: آموزش پس از اتمام برای ارزیابی نهایی (معمولا 10٪)

برخی از مجموعه داده ها قبلاً به خوبی تقسیم شده اند؛ بدون کلمات خود به خود تقسیم شده اند:

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")

split = dataset.train_test_split(test_size=0.2, seed=42)
train_val = split["train"].train_test_split(test_size=0.125, seed=42)

train_ds = train_val["train"]
val_ds = train_val["test"]
test_ds = split["test"]

print(f"Train: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")
```

始终设置随机种子以保证可复现性 ():

### 第 6 步:下载与缓存模型( مرحله 6: مدل های دانلود و کش)

模型文件 خیلی بزرگ بود`huggingface_hub`库 مسئول دانلود و缓存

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

### 第7 步:处理大型文件( مرحله 7: اداره فایل های بزرگ)

模型权重 (نمونه وزن) و مجموعه داده های بزرگ نباید وارد آن شوند.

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

Git LFS در انبار در انبار ذخیره سازی است، اشاره، در واقع فایل ها در یک سرویس مستقل وجود دارد. GitHub 1 جی بی فضای رایگان را ارائه می دهد.

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据――数据本身存在 S3、GCS 或其他远程存储后端 (Storage Backend) 中――

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用`.gitignore`به اندازه کافی است. نیاز به استفاده مجدد از DVC در آزمایشات دقیق در دستگاه های مختلف.

### 第8 步: storage mode (( مرحله 8: الگوهای ذخیره سازی)

**本地存储（Local Storage）**适用于小于约10GB 数据集──HF 缓存会自动处理──

**云存储（Cloud Storage）** برای داده های بزرگتر یا نیاز به اشتراک گذاری در چندین دستگاه:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC قابل به طور مستقیم به S3 و GCS متصل شود:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

در این دوره، شما می توانید از ذخیره سازی محلی استفاده کنید. وقتی شما در مثال GPU های دور استفاده می کنید، نیاز به ذخیره سازی می باشد.

## 本课程使用的数据集(داده بندی های مورد استفاده در این دوره)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

现在不必全部下载―― هر کلاس می گوید چه مجموعه داده ای نیاز دارد――

## 实际应用(استفاده کنید)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

این یک مجموعه داده کوچک را دانلود می کند، شکل را تغییر می دهد، داده های تقسیم می کند و خلاصه ای را چاپ می کند.

## 交付成果(باده اش)

本课产 出:
- `code/data_utils.py`: ابزار بارگیری و ذخیره سازی داده های قابل استفاده
- `outputs/prompt-data-helper.md`: برای استفاده در جستجوی مناسب

## تمرینات

1. استفاده کنید`mrpc`配置加载 `glue`اعداد و ارقام، چکش 5 نمونه قبل
2. 流式读取 `c4`اعداد و ارقام، آمار 10 ثانیه در پردازش چند نمونه
3. به پارکت تبدیل کنید، آن را با CSV فایل اندازه کنید
4. استفاده از دانه های ثابت بر اساس 70/15/15  تقسیم بندی تمرینات٬ آزمون ها و آزمون ها٬并核实各部分大小

### 提示(مسلحات)

**练习 1。**调用 `code/data_utils.py`در وسط`load_and_inspect("glue", "mrpc")`, یا مستقیم调用`load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]` هر نمونه باید شامل باشد`sentence1``sentence2`و`label`字段。

**练习 2。**像 `stream_dataset`اونطوره که وارد شده`streaming=True`جمع داده ها را بارگذاری کنید و در چرخه نمونه را بخوانید.`time.time()`超开始时间加 10秒时停止――打印读取计数;请连续运行两次,因为第一次包含建立连接的启动时间――

**练习 3。**参照 `convert_format`، استفاده`to_csv`و`to_parquet` ذخیره کردن همان مجموعه داده ها و سپس استفاده کردن `ls -lh`یا`os.path.getsize`برای مقایسه با فایل های بزرگ...`load_from_parquet`به نظرم تعداد تمام بازي ها عوض نشده

**练习 4。**استفاده ثابت`seed`调用两次 `train_test_split`: اولین بار 30 درصد را جدا کنید، دومین بار 30 درصد را جدا کنید. طول سه بخش باید برابر با طول مجموعه داده های اصلی باشد و با همان گونه دوباره اجرا شود.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
