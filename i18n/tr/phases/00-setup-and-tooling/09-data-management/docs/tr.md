# 数据管理 (Bilgi Yönetimi)

> Veriler yakıt. Yönetim yönteminin daha hızlı yürüyebileceğinizi belirlediği.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- Üstünü kucaklayan bir yüz kullan `datasets`库加载、流式读取(Ağlama) ve缓存(Cache)
- CSV、JSON、Parquet ve Arrow  biçimi arasında dönüşüm, ve kendi çıkarlarını açıklamak
- İstifadesi sabit随机种子(Random Seed) oluşturmak
- Kullanım`.gitignore`、Git LFS veya DVC 管理大型模型和数据集文件

## 问题(Problem)

Her AI projesi veriden başlıyor. Verileri aramak ve indirmek, biçim değiştirmek, eğitim ve değerlendirme verilerini ayırmak ve deneylerin tekrarlanabilirliğini sağlamak için sürüm yönetimi yapmak gerekir.

## 概念(Konsep)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

Sarılan Yüz`datasets`Kütü, AI'de verilerin yüklenmesinin standart biçimidir.

```figure
s0-data-pipeline
```

## 动手实现(Build It)

### 第 1 步:安装数据集库(Adım 1: Data sets library'i yükle)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(Adım 2: Veriler topluluğunu yükle)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

Bu yayın IMDB'den indirildi.`~/.cache/huggingface/datasets/`Bu kadar çok şey var.

### 第 3 步:流式读取大型数据集(Adım 3: Büyük veri kümelerini akışlat)

Bazı veri kümeleri çok büyüktür, disk de yüklenmiyor.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset`❖ Veriler ulaştıkça işlenebilir, ne kadar büyük bir veri kümesi olursa olsun, kayda sahiplik sürekli olarak kalır.

### 第 4 步:数据集格式(Adım 4: Veritabeler biçimleri)

`datasets`库底层 Apache Arrow kullanın.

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

AI 工作 için, Parquet en iyi depolama biçimidir. Arrow, CSV ve JSON'ı veri değişimi için kullanmak için.

### 第 5 步:数据划分(Adım 5: Veriler bölünüyor)

Her bir makine öğrenimi projesi üç farklı bölüme ihtiyaç duyar:

- **训练集（Train）**Model: model from middle learning (genellikle %80'dir)
- **验证集（Validation）**Bu sürece, eğitim sürecinde %10'luk bir gelişme görülüyor.
- **测试集（Test）**Eğitim tamamlandıktan sonra son değerlendirme için kullanılır.

Bazı veri kümeleri önceden iyi bir ayrım yapmıştır; hiçbir söz kendiliğinden ayrım yapmamıştır:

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

### 第 6 步:下载与缓存模型(Adım 6: İndirme ve önbelleğe kaydetme modelleri)

Model dosya çok büyük.`huggingface_hub`库负责下载和缓存──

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

Modell Kaşarıya Kadar`~/.cache/huggingface/hub/`下载完成后,后续运行即可直接加载

### 第 7 步: büyük dosyaları işlemek

Model ağırlığı ve büyük veri kümesi git içine bırakılmamalıdır.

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

Git LFS in magazede 中存储指针 ({{PINTER}}), gerçek dosyaların bağımsız bir sunucu üzerinde olması. GitHub 1 GB 免费空间提供──

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据――数据本身存在 S3、GCS或其他远程存储后端 (Storage Backend) 中──

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`Yeterince yeter. Farklı makinelerde doğru bir deney yaptırmak için DVC'yi tekrar kullanmak gerekir.

### 第 8 步: depolama modeli(Adım 8: Depolama kalıpları)

**本地存储（Local Storage）**  HF 缓存会自动处理──

**云存储（Cloud Storage）** Daha büyük verilere uygundur veya daha fazla makinede paylaşılan verilere ihtiyaç duyulur:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC direkt olarak S3 ve GCS'ye dönüştürülebilir:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

Bu ders kendi depo kullanmak için kullanılabilir. Uzaktan GPU'lar örneğinde ince ayarlama yaparken, sadece cloud depo ihtiyacı olacaktır.

## 本课程使用的数据集(Bu Kursda Kullanılan Veritalar)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

Şimdi tümünü indirmek zorunda değilsiniz.

## 实际应用(Use It)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

Küçük bir veri kümesi indirir, biçimi değiştirir, ayrıştırır ve özet basır.

## 交付成果(Gemiş Yap)

本课产 出:
- `code/data_utils.py`: Geri dönüştürülebilir veri yükleme ve depolama aracı
- `outputs/prompt-data-helper.md`: için kullanılır görevi bulmak için uygun bir bilgi kümesi

## 练习(Eğitimler)

1. Kullanım`mrpc`配置加载 `glue`Görevi toplama, gör 5 örnek
2. 流式读取 `c4`Veriler, istatistik 10 saniye içinde kaç numuneyi işleyebilir
3. Veriler paketini Parket olarak çevirir ve CSV dosyaları ile karşılaştırır
4. 70/15/15 划分训练集、验证集和测试集,并核实各部分大小

### 提示(İşaretler)

**练习 1。**调用 `code/data_utils.py`Orta `load_and_inspect("glue", "mrpc")`, veya doğrudan düzenlenir `load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]`❖ Her örnek de içermektedir.`sentence1`- Evet.`sentence2`和 `label`- Evet.

**练习 2。**- Evet .`stream_dataset`Bu da bir şey.`streaming=True`Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretim: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üretir: Üret`time.time()`超开始时间加 10秒时停止──打印读取计数; lütfen iki kez devam et, çünkü ilk kez bağlantı kurmanın başlatma süresi vardır──

**练习 3。**参照 `convert_format`, `to_csv`和 `to_parquet`Save the same data set, then use `ls -lh`Ya da`os.path.getsize`Dosyaların büyüklüğüne göre.`load_from_parquet`Parket'i tekrar incelemek için, kontrol yapma sayısı değişmedi.

**练习 4。** 使用固定`seed`调用两次 `train_test_split`İlk kez %30'u ayırır, ikinci kez %30'u ayırır. Üç bölünmenin uzunluğu ve uzunluğu orijinal veri kümesi uzunluğuna eşit olmalıdır.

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
