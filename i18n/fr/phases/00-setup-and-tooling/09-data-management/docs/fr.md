# Gestion des données)

> Les données sont le carburant. La façon dont vous gérez décide de la façon dont vous pouvez marcher plus vite.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Utilisez le visage en train de s' embrasser`datasets`库加载、流式读取(Streaming) et缓存(Cache)
- Transfert entre le format CSV、JSON、Parquet et Arrow, et expliquer leurs propres prises
- Utiliser des semences fixes au hasard (Random Seed) Créer des séries d'entraînement réalisables, séries d'essais et séries de tests
- Utilisation `.gitignore`、Git LFS ou DVC 管理大型模型和数据集文件

## 问题(Le problème)

Chaque projet d'IA commence par des données. Vous devez rechercher et télécharger des ensembles de données, transformer des formats, diviser des formats et évaluer des données, et effectuer une gestion de version pour assurer la répétitivité de l'expérience. Chaque fois que vous effectuez ces tâches, elles sont aussi lentes et faciles à faire.

## 概念(Le concept)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

Une face en train de s' embrasser`datasets`库是 AI 工作中加载数据的标准方式,开箱即用地处理下载、缓存、形式转换和流式读取──

```figure
s0-data-pipeline
```

## 动手实现(Cachez-le)

### 第 1 步:安装 datasets 库(Étapes 1: Installez la bibliothèque des ensembles de données)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(Étapes 2: Charger un ensemble de données)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

Ceci sera téléchargé sur IMDB 影评数据集.`~/.cache/huggingface/datasets/`Le débit de ces données est de 5 000 $.

### 第 3 步:流式读取大型数据集(Étapes 3: Diffuser de grands ensembles de données)

Certains données sont trop grandes, le disque est également imprimé.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset` La mise en œuvre des données est possible après leur arrivée, quelle que soit la taille des données, la prise en charge de la mémoire reste constante.

### 第 4 步: données集格式(Étapes 4: Formats de l'ensemble de données)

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

Pour l'IA, le Parquet est le meilleur format de stockage.

### 第 5 步: données划分(Étapes 5: Divisions de données)

Chaque machine à apprendre doit être divisée en trois parties:

- **训练集（Train）**: modèle de l'apprentissage (habituellement 80%)
- **验证集（Validation）**: utilisez-le dans le processus de formation pour vérifier les progrès (habituellement 10%)
- **测试集（Test）**: après la fin de la formation, utilisation pour l'évaluation finale (habituellement 10%)

Certains ensembles de données ont déjà fait une bonne répartition; il n'y a pas de mot pour la répartition automatique:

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

### 第 6 步:下载与缓存模型(Étape 6: Modèles de téléchargement et de mise en cache)

Le modèle est très grand.`huggingface_hub`库负责下载和缓存──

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

### 第 7 步: traitement de gros fichiers (étape 7: manipulation de grands fichiers)

模型权重 (Pouvoir de modèle) et de grands ensembles de données ne doivent pas être mis en jeu.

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

Git LFS dans le stockage dans le stockage indice ({{pointer}}), les documents réels sont présents sur un serveur indépendant. GitHub fournit 1 Go de libre-service.

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据──数据本身存在 S3、GCS或其他远程存储后端(Storage Backend) 中──

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`Il faut réutiliser le DVC pour effectuer des expériences réelles sur différents appareils.

### 第 8 步: mode de stockage(Étapes 8: Modèles de stockage)

**本地存储（Local Storage）** Appliqué à un ensemble de données de 10 Go.

**云存储（Cloud Storage）** adapté à des données plus grandes ou à des données partagées sur plusieurs appareils:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC pouvant être directement intégré S3 et GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

Ce cours utilise le stockage local. Lorsque vous effectuez des modulations sur l'exemple de GPU à distance, vous aurez besoin de stockage cloud.

## 本课程使用的数据集(Datosets utilisés dans ce cours)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

现在不必全部下载――每个课都说明需要哪些数据集――

## 实际应用(Utilisez-le)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

Il télécharge un petit ensemble de données, transforme le format, partage les données et imprime le résumé.

## 交付成果(Envoyez-le)

Le programme de formation
- `code/data_utils.py`: outil de chargement et de stockage de données réutilisable
- `outputs/prompt-data-helper.md`: pour être utilisé pour des tâches de recherche

## 练习(Les exercices)

1. Utilisation `mrpc`配置加载 `glue`Les données, voir 5 échantillons
2. 流式读取 `c4`Les données, statistiques peuvent traiter combien d'échantillons en 10 secondes
3. Convertir le fichier en parquet, le comparer à CSV
4. Utilisation de la semence fixe selon les règles du 15/07

### 提示(Des conseils)

**练习 1。**调用 `code/data_utils.py`Le centre`load_and_inspect("glue", "mrpc")`, ou directement调用 `load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]`                                                                                                                                                                                                                                                              `sentence1`- Je suis là.`sentence2`et `label`Je suis en train de vous dire:

**练习 2。**像 `stream_dataset`Ça va arriver.`streaming=True`Lire le modèle en cycle, en cliquant sur le tableau suivant:`time.time()`超开始时间加 10秒时停止──打印读取计数; 求连续运行两次,因为第一次包含建立连接的启动时间──

**练习 3。** voir `convert_format`, utilisez `to_csv`et `to_parquet`Savez la même collection de données, puis utilisez `ls -lh`Ou `os.path.getsize`Pour le plus grand des documents.`load_from_parquet`Pour le parc, le nombre de pages de contrôle n'a pas changé.

**练习 4。**Utilisation fixe `seed`调用两次 `train_test_split`La première fois, on décompose 30%, la seconde, on décompose 30%. La longueur des trois fractions doit être égale à la longueur du premier ensemble de données, et la première ligne de chaque fraction doit être parfaitement cohérente avec la même séquence de données.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
