# 数据管理(Quản lý dữ liệu)

> Số liệu là nhiên liệu. Cách quản lý quyết định bạn có thể đi nhanh hơn.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng khuôn mặt ôm `datasets`库加载、流式读取(Streaming) và缓存(Cache) tập dữ liệu
- Trong CSV、JSON、Parquet và Arrow format chuyển đổi, và giải thích các thay đổi của riêng mình
- Sử dụng cố định随机种子(Random Seed) tạo ra có thể lặp lại tập tập luyện, kiểm tra tập hợp và kiểm tra tập hợp phân chia
- Sử dụng `.gitignore`GIT LFS hoặc DVC  quản lý các mô hình lớn và tập tin dữ liệu

## 问题(Vấn đề)

Mỗi dự án AI đều bắt đầu từ dữ liệu. Bạn cần tìm kiếm và tải về tập dữ liệu, chuyển đổi định dạng, phân chia đào tạo và đánh giá dữ liệu, và thực hiện quản lý phiên bản để đảm bảo thí nghiệm có thể thực hiện. Mỗi lần làm việc này đều chậm và dễ dàng. Bạn cần một bộ quy trình làm việc có thể thực hiện lại.

## 概念(The Concept)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

Nhìn khuôn mặt `datasets`库 là cách chuẩn để tải dữ liệu trong AI 工作, mở hộp là sử dụng địa phương xử lý tải xuống, lưu trữ, chuyển đổi hình thức và đọc dòng.

```figure
s0-data-pipeline
```

## 动手实现(Construit It)

### 第 1 步:安装 datasets 库(Bước 1: Lắp đặt thư viện dữ liệu)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(Bước 2: Lắp đặt một bộ dữ liệu)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

Đây sẽ là một phần của bộ dữ liệu của IMDB.`~/.cache/huggingface/datasets/`n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n

### 第 3 步:流式读取大型数据集(Bước 3: Xu hướng tập hợp dữ liệu lớn)

Một số tập dữ liệu quá lớn, đĩa cũng không chứa xuống.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset` Dữ liệu có thể được xử lý sau khi đến, bất kể tập hợp dữ liệu có bao nhiêu, lưu trữ chiếm giữ đều duy trì ổn định.

### 第 4 步:数据集格式(Step 4: Các định dạng tập dữ liệu)

`datasets`库底层 sử dụng Apache Arrow. Bạn có thể chuyển đổi theo nhu cầu dòng nước thành các định dạng khác.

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

Đối với AI, Parquet là hình thức lưu trữ tốt nhất.

### 第 5 步:数据划分(Step 5: dữ liệu chia)

Mỗi máy học (Machine Learning, ML) đều cần 3 phân chia:

- **训练集（Train）**:模型从中学习 (đường chiếm 80%)
- **验证集（Validation）**: trong quá trình đào tạo sử dụng nó kiểm tra tiến bộ thường chiếm 10%)
- **测试集（Test）**: Training completed after used for final assessment (trường chiếm 10%)

Một số tập dữ liệu đã được phân chia trước; không có lời tự phân chia:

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

### 第 6 步:下载与缓存模型(Bước 6: Tải xuống và bộ nhớ cache mô hình)

模型文件很大──`huggingface_hub`库负责下载和缓存──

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

模型缓存到 `~/.cache/huggingface/hub/` 下载完成后,后续运行即可直接加载

### 第 7 步: xử lý các tập tin lớn (Phase 7: xử lý các tập tin lớn)

模型权重 (Mô hình trọng lượng) và tập hợp dữ liệu lớn không nên được đưa vào git.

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

Git LFS trong kho chứa trong kho chỉ dẫn (pointer), thực tế tài liệu bảo tồn tồn trên máy chủ độc lập. GitHub cung cấp 1 GB không gian miễn phí.

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据――数据本身存在 S3、GCS或其他远程存储后端 (Storage Backend) 中――

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`Như vậy là đủ. Khi cần thực hiện thực hiện thực hiện trên máy khác nhau, sử dụng lại DVC.

### 第 8 步: lưu trữ模式(Step 8: Chất lưu trữ)

**本地存储（Local Storage）**适用于 nhỏ hơn 10 GB tập dữ liệu. HF 缓存会自动处理.

**云存储（Cloud Storage）** phù hợp với dữ liệu lớn hơn, hoặc cần được chia sẻ trên nhiều máy tính:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC có thể trực tiếp tập hợp S3 và GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

Trong bài học này, bạn có thể sử dụng kho lưu trữ địa phương.

## 本课程使用的数据集(Datosets được sử dụng trong Khóa học này)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

Bây giờ không cần phải tải tất cả. Mỗi lớp sẽ giải thích những dữ liệu cần.

## 实际应用( Sử dụng nó)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

Nó sẽ tải xuống một tập dữ liệu nhỏ, chuyển đổi hình thức, phân chia dữ liệu, và in tổng quát.

## 交付成果(Ship It)

本课产 出:
- `code/data_utils.py`: Công cụ tải dữ liệu và lưu trữ có thể sử dụng lại
- `outputs/prompt-data-helper.md`: dùng để tìm kiếm các tập dữ liệu phù hợp

## 练习(Các bài tập)

1. Sử dụng `mrpc`配置加载 `glue`Số liệu tập hợp, xem trước 5 个样本
2. 流式读取 `c4`Số liệu, thống kê 10 giây có thể xử lý bao nhiêu mẫu
3. Chuyển tập dữ liệu thành Parquet, so sánh nó với CSV file size
4. Sử dụng hạt cố định theo 70/15/15  phân chia tập tập luyện, kiểm tra tập và kiểm tra tập,并核实各部分大小

### 提示(Công cớ)

**练习 1。**调用 `code/data_utils.py`Trung `load_and_inspect("glue", "mrpc")`, hoặc trực tiếp调用 `load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]` Mỗi mẫu đều phải bao gồm `sentence1``sentence2`和 `label`字段。

**练习 2。**像 `stream_dataset`Đó là truyền vào`streaming=True`Lên tập dữ liệu, và đọc trong vòng tròn, khi`time.time()`超开始时间加 10秒时停止;; 打印读取计数; xin tiếp tục chạy hai lần, vì lần đầu tiên bao gồm xây dựng kết nối của thời gian khởi động;;

**练习 3。**参照 `convert_format`, dùng`to_csv`和 `to_parquet`Save the same dataset, then use `ls -lh`Hoặc`os.path.getsize`Đối với các tài liệu lớn hơn.`load_from_parquet`Để xem, tổng số hành trình không thay đổi.

**练习 4。**使用 cố định `seed`调用两次 `train_test_split`Lần đầu tiên tách ra 30%, lần thứ hai tách ra 30% này.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
