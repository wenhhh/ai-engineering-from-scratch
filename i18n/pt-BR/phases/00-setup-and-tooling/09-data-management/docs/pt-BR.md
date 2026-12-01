# Gestão de dados

> Os dados são combustível. A forma como se administra determina se pode andar mais rápido.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Uso de cara abraçada .`datasets`库加载、流式读取(Streaming) e缓存(Cache)
- Em CSV、JSON、Parquet e Arrow format entre transformar, e explicar os seus respectivos arranjos
- Use fixed随机种子(Random Seed) criar capacitação repetível
- Utilização `.gitignore`、Git LFS ou DVC  管理大型模型和数据集文件

## 问题(O problema)

Cada projeto de IA começa com dados. Você precisa procurar e baixar conjuntos de dados, transformar formatos, dividir treinamento e avaliar dados, e realizar gerenciamento de versões para garantir a repetição do experimento.

## 概念(O conceito)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

Abraçando o rosto`datasets`库是 AI 工作中加载数据的标准方式,开箱即用地处理下载、缓存、形式转换和流式读取──

```figure
s0-data-pipeline
```

## 动手实现(Construir)

### 第 1 步:安装 datasets 库(Passo 1: Instalar a biblioteca de datasets)

```bash
pip install datasets huggingface_hub
```

### 第 2 步:加载数据集(Passo 2: Carregar um conjunto de dados)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

Esta será a primeira download da IMDB.`~/.cache/huggingface/datasets/`De um arquivo de carga.

### 第 3 步:流式读取大型数据集(Passo 3: Estreia grandes conjuntos de dados)

Alguns conjuntos de dados são muito grandes, o disco também não está em baixo.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回 `IterableDataset` A data line é processável após a chegada, independentemente da quantidade de dados, a ocupação de memória permanece constante.

### 第 4 步:数据集格式(Passo 4: Formatos de conjuntos de dados)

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

Para o trabalho da IA, o Parquet é o melhor formato de armazenamento.

### 第 5 步: dados划分(Passo 5: Divisões de dados)

Cada aprendizado de máquina (Machine Learning, ML) requer três divisões:

- **训练集（Train）**Modelo de aprendizagem (normalmente 80%)
- **验证集（Validation）**O processo de treinamento é de 10% (normalmente 10%).
- **测试集（Test）**O treinamento é utilizado para avaliação final (normalmente 10%).

Alguns conjuntos de dados previamente fazem uma boa divisão; sem palavras, se dividem automaticamente:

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

### 第 6 步:下载与缓存模型(Passo 6: Modelos de download e cache)

O modelo de documentos é muito grande.`huggingface_hub`库负责下载和缓存──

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

### 第 7 步: processar grandes documentos(Passo 7: Manusear arquivos grandes)

模型权重 (Peso de modelo) 和大型数据集不应放进 git── pode ser escolhido de três formas:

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

Git LFS em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazém em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armazem em armaz

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据──数据本身存在 S3、GCS或其他远程存储后端 (Storage Backend) 中──

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`É suficiente. Quando se precisa de repetir o experimento em diferentes máquinas, reutilizar o DVC.

### 第 8 步: modo de armazenamento(Passo 8: padrões de armazenamento)

**本地存储（Local Storage）** Aplica-se a um conjunto de dados de aproximadamente 10 GB. HF 缓存会自动处理──

**云存储（Cloud Storage）** Aplica-se a dados maiores, ou necessitam de dados compartilhados em várias máquinas:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC pode ser integrado directamente em S3 e GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

Este curso usa armazenamento local. Quando você faz micro-ajustes em um exemplo de GPU remoto, você precisará de armazenamento.

## 本课程使用的数据集(Datossetes Usados neste curso)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

Agora não é necessário fazer downloads completos.

## 实际应用(Use It)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

Ele vai baixar um pequeno conjunto de dados, transformar formato, dividir dados, e imprimir resumo.

## 交付成果(Enviá-lo)

本课产出:
- `code/data_utils.py`: ferramenta de carga e armazenamento de dados de recorrente
- `outputs/prompt-data-helper.md`: para uso em busca de dados

## 练习(Exercícios)

1. Utilização `mrpc`配置加载 `glue`Número de dados, ver 5 amostras
2. 流式读取 `c4`Database, Statistics 10 segundos para processar muitas amostras
3. Convertir o conjunto de dados em Parquet, compará-lo com o CSV
4. Utilize sementes fixas em 70/15/15  divide treinamento, teste e teste,并核实各部分大小

### 提示(Pensas)

**练习 1。**调用 `code/data_utils.py`Em meio`load_and_inspect("glue", "mrpc")`, ou de modo direto`load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]`                                                                                                                                                                                                                                                              `sentence1`- Não.`sentence2`和 `label`- Não.

**练习 2。**- Como ?`stream_dataset`Então, entra.`streaming=True`Carregar o conjunto de dados e ler o modelo no ciclo.`time.time()`超开始时间加 10秒时停止──打印读取计数; por favor, continue executando duas vezes, pois a primeira vez contém o tempo de inicialização do estabelecimento da ligação──

**练习 3。**参照 `convert_format`, usá-lo`to_csv`和 `to_parquet`Salvar o mesmo conjunto de dados, e depois usar.`ls -lh`Ou `os.path.getsize`Comparado com o papel, grande.`load_from_parquet`Não há mudanças no número de vagas.

**练习 4。**Utilização fixa `seed`调用两次 `train_test_split`A primeira separação é de 30%, a segunda separação é de 30%.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
