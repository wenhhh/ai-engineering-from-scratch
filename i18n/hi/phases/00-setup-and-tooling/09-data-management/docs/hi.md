# 数据管理(डेटा प्रबंधन)

> डेटा ही ईंधन है। प्रबंधन का तरीका तय करता है कि आप अधिक तेजी से चल सकते हैं।

**Type:** Build
**Language:**पायथन
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग गले लगाना चेहरा `datasets`库加载、流式读取(स्ट्रीमिंग) और缓存(कैश) डेटा संग्रह
- CSV、JSON、Parquet और Arrow  प्रारूप के बीच में परिवर्तित, और अपने स्वयं के लिए व्याख्या
- प्रयोग फिक्स्ड随机种子(रैंडम बीज) Create可复现的训练集、验证集和测试集划分
- उपयोग `.gitignore`、Git LFS या DVC 管理大型模型和数据集文件

## 问题(प्रश्न)

प्रत्येक एआई परियोजना डेटा से शुरू होती है। आपको डेटा सेट ढूंढने और डाउनलोड करने, स्वरूपों को बदलने, प्रशिक्षण और मूल्यांकन डेटा को विभाजित करने, और प्रयोग को दोहराए जाने की गारंटी देने के लिए संस्करण प्रबंधन करने की आवश्यकता होती है। प्रत्येक हाथ में इन कार्यों को पूरा करने के लिए एक धीमी और आसान है। आपको एक दोहराए जाने योग्य कार्यप्रणाली की आवश्यकता होती है।

## 概念(कन्सेप्ट)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

गले लगाते हुए चेहरा `datasets`库是AI 工作中数据 लोड करने का मानक तरीका, ओपन बॉक्स即用地处理 डाउनलोड, कैश, स्वरूप रूपांतरण और प्रवाह पढ़ने हेतु।

```figure
s0-data-pipeline
```

## 动手实现(यह निर्माण)

### 第 1 步:安装 डेटासेट 库(चरण 1: डेटासेट लाइब्रेरी स्थापित करें)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(चरण 2: एक डेटा सेट लोड करें)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

यह आईएमडीबी 影评数据集.`~/.cache/huggingface/datasets/`का काश जमा होता है

### 第 3 步:流式读取大型数据集(चरण 3: बड़े डेटासेट स्ट्रीम करें)

कुछ डेटा संग्रह बहुत बड़े हैं, डिस्क भी नहीं है।

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset` डाटा लाइन के आने के बाद ही प्रसंस्करण योग्य है, चाहे डेटा सेट कितना बड़ा हो, मेमोरी का उपयोग निरंतर रहता है

### 第 4 步:数据集格式(चरण 4: डेटासेट प्रारूप)

`datasets`库底层使用Apache Arrow── आप प्रवाह水线需求 के अनुसार इसे अन्य प्रारूपों में परिवर्तित कर सकते हैं──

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

 AI 工作 के लिए, Parquet सबसे अच्छा भंडारण प्रारूप है।

### 第 5 步:数据划分(चरण 5: डेटा विभाजन)

प्रत्येक मशीन सीखने के लिए तीन अलग-अलग परियोजनाओं की आवश्यकता होती हैः

- **训练集（Train）**: मॉडल से मध्य सीखने (आमतौर पर 80%)
- **验证集（Validation）**प्रशिक्षण प्रक्रिया में इसका प्रयोग करके जांच प्रगति (आमतौर पर 10%)
- **测试集（Test）**प्रशिक्षण पूरा होने के बाद अंतिम मूल्यांकन के लिए उपयोग किया जाता है (आमतौर पर 10%)

कुछ डेटा संग्रह पहले से अच्छी तरह से विभाजित हैं; कोई शब्द नहीं है स्वयं विभाजन परः

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")

split = dataset.train_test_split(test_size=0.2, seed=42)
train_val = split["train"].train_test_split(test_size=0.125, seed=42)

train_ds = train_val["train"]
val_ds = train_val["test"]
test_ds = split["test"]

print(f"Train: {len(train_ds)}, Val: {len(val_ds)}, Test: {len(test_ds)}")
```

始终设置随机种子以保证可复现性 (पुनर्जनशीलता) 

### 第 6 步:下载与缓存模型(चरण 6: डाउनलोड और कैश मॉडल)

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

模型缓存到 `~/.cache/huggingface/hub/`下载完成后,后续运行即可直接加载

### 第 7 步: बड़े फ़ाइलों को संभालने

模型权重 (आकार वजन) तथा बड़े डेटा संग्रह को इसमें नहीं रखा जाना चाहिए।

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

Git LFS में भंडारण में भंडारण सूचक ({{PINTER}}), वास्तविक फ़ाइलें स्वतंत्र सर्वर पर मौजूद हैं। GitHub  1 GB  मुफ्त अंतरिक्ष प्रदान करता है।

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

डीवीसी 创建小型 `.dvc`文件来指向数据――数据本身存在 S3、GCS或其他远程存储后端 (Storage Backend) 中──

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`पर्याप्त है। विभिन्न मशीनों पर सटीक रूप से दोहराए जाने वाले प्रयोगों के दौरान, डीवीसी का पुनः उपयोग करना आवश्यक है।

### 第 8 步: भंडारण मोड(चरण 8: भंडारण पैटर्न)

**本地存储（Local Storage）** लघु से 10 GB के डेटा संग्रह के लिए उपयुक्त है──HF 缓存会自动处理──

**云存储（Cloud Storage）** बड़े डेटा के लिए उपयुक्त, या कई मशीनों के बीच साझा किए जाने वाले डेटा की आवश्यकताः

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

डीवीसी को सीधे एकीकृत किया जा सकता है S3 और GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

इस कोर्स में स्थानीय भंडारण का उपयोग किया जा सकता है। जब आप दूरस्थ GPU के उदाहरण पर सूक्ष्म समायोजन करते हैं, तो आपको बादल भंडारण की आवश्यकता होगी।

## 本课程使用的数据集(इस कोर्स में इस्तेमाल किए गए डेटासेट)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

现在不必全部下载―― प्रत्येक वर्ग में कौन से डेटासेट की आवश्यकता होती है।

## 实际应用(इसे उपयोग करें)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

यह एक छोटा सा डेटा सेट डाउनलोड करता है, स्वरूप में परिवर्तित करता है, डेटा को विभाजित करता है, और एक विवरण मुद्रित करता है।

## 交付成果(जहाज यह)

本课产出:
- `code/data_utils.py`: पुनः प्रयोज्य डेटा लोड और कैशिंग उपकरण
- `outputs/prompt-data-helper.md`: प्रयोग के लिए कार्य खोज के लिए उपयुक्त डेटा संग्रह के सुझाव शब्द(Prompt)

## 练习(अनुশীলन)

1. उपयोग `mrpc`配置加载 `glue`आंकड़े, देखें पहले 5 个样本
2. 流式读取 `c4`आंकड़े, सांख्यिकी 10 सेकंड के भीतर संभाल सकते हैं कितने नमूने
3. डेटाबेस को पार्केट में परिवर्तित करें, इसे CSV के फ़ाइल आकार के साथ तुलना करें
4. प्रयोग स्थिर बीज के अनुसार 70/15/15 划分训练集、验证集和测试集,并核实各部分大小

### 提示(सूझाव)

**练习 1。**调用 `code/data_utils.py`मध्य `load_and_inspect("glue", "mrpc")`, या सीधे调用 `load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]` प्रत्येक नमूना में शामिल होना चाहिए `sentence1``sentence2`和 `label`字段──

**练习 2。**像 `stream_dataset`उस तरह से प्रवेश`streaming=True`डेटा संग्रह लोड करें, और चक्र में नमूना पढ़ें, जब `time.time()`超开始时间加 10秒时停止──打印读取计数; कृपया दो बार连续运行, क्योंकि पहली बार कनेक्शन स्थापित करने की प्रारंभ समय शामिल है──

**练习 3。**参照 `convert_format`, उपयोग `to_csv`和 `to_parquet`संरक्षण एक ही डेटाबेस, और फिर उपयोग `ls -lh`या `os.path.getsize`फ़ाइलों के आकार के तुलना में।`load_from_parquet`पार्केट 文件读回,检查总行数没有发生变化──

**练习 4。**उपयोग फिक्स्ड `seed`调用两次 `train_test_split`पहली बार 30%, दूसरी बार इसे 30% तक विभाजित करें। तीन विभाजन की लंबाई और मूल डेटासेट की लंबाई के बराबर होना चाहिए, और प्रत्येक विभाजन की पहली पंक्ति को उसी बीज के साथ फिर से लागू करने पर पूरी तरह से संगत होना चाहिए।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
