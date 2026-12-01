# Número de datos administrados

> Los datos son combustible. El modo de manejar lo determina.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Uso de cara abrazada`datasets`库加载、流式读取(Streaming) y缓存(Cache) Datos de la colección
- En CSV、JSON、Parquet y Arrow format entre los cambios, y explicar sus respectivos cambios
- Usar semillas fijas y aleatorias (Random Seed) Crea un conjunto de entrenamientos, pruebas y pruebas
- Uso `.gitignore`、Git LFS o DVC 管理大型模型和数据集文件

## 问题(El problema)

Cada proyecto de IA se inicia con datos. Necesitas buscar y descargar conjuntos de datos, transformar formatos, dividir entrenamiento y evaluar datos, y realizar la gestión de versiones para garantizar la repetibilidad de los experimentos. Cada vez que se realiza estos trabajos, es lento y fácil de hacer errores. Necesitas un conjunto de procesos de trabajo que se pueden repetir.

## 概念(El concepto)

```mermaid
graph TD
    A["Hugging Face Hub"] --> B["datasets 库"]
    B --> C["加载 / 流式读取（Streaming）"]
    C --> D["本地缓存（Local Cache）<br/>~/.cache/huggingface/"]
    B --> E["格式转换（Format Conversion）<br/>CSV、JSON、Parquet、Arrow"]
    E --> F["数据划分（Data Splits）<br/>train / val / test"]
    F --> G["你的训练流水线（Training Pipeline）"]
```

Un rostro abrazador .`datasets`库是 AI 工作中加载数据的标准方式,开箱即用地处理下载,缓存,形式转换和流式读取.

```figure
s0-data-pipeline
```

## 动手实现(Construirlo)

### 第 1 步:安装 datasets 库(Pase 1: Instalar la biblioteca de los conjuntos de datos)

```bash
pip install datasets huggingface_hub
```

### Paso 2: Cargar un conjunto de datos)

```python
from datasets import load_dataset

dataset = load_dataset("stanfordnlp/imdb")
print(dataset)
print(dataset["train"][0])
```

Esta será la primera descarga en IMDB.`~/.cache/huggingface/datasets/`De los archivos de carga.

### 第 3 步:流式读取大型数据集( Paso 3: Transmitir grandes conjuntos de datos)

Algunos datos son demasiado grandes, el disco también se incrusta.

```python
dataset = load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)

for i, example in enumerate(dataset):
    print(example["title"])
    if i >= 4:
        break
```

流式读取返回                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `IterableDataset` La data line es procesable hasta la llegada, sin importar la cantidad de datos que haya, la ocupación de memoria se mantiene constante.

### 第 4 步: datos集格式(Pase 4: Formatos de conjunto de datos)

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

Para la IA, Parquet es el mejor formato de almacenamiento.

### 第 5 步: datos划分(Pase 5: División de datos)

Cada uno de los proyectos de aprendizaje automático necesita tres divisiones:

- **训练集（Train）**El modelo de aprendizaje (normalmente 80%)
- **验证集（Validation）**: uso de la prueba de progreso en el proceso de entrenamiento (normalmente representa el 10%)
- **测试集（Test）**: después de la finalización del entrenamiento para la evaluación final (normalmente un 10%)

Algunos conjuntos de datos previamente se han hecho bien la división; sin palabras se divide por sí mismo:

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

### 第 6 步:下载与缓存模型(Pase 6: Modelos de descarga y caché)

El modelo de documentos es muy grande.`huggingface_hub`库负责下载和缓存──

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

模型缓存到                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `~/.cache/huggingface/hub/`下载完成后,后续运行即可直接加载

### 第 7 步: procesar grandes archivos (Etaposo 7: manejar archivos grandes)

模型权重 (Peso de modelo) y grandes datos no deben ser introducidos en la lista.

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

Git LFS en el almacenamiento en el almacenamiento de datos, el punto de referencia, los documentos reales se mantienen en un servidor independiente.

**方案 C：DVC（数据版本控制，Data Version Control）**

```bash
pip install dvc
dvc init
dvc add data/training_set.parquet
git add data/training_set.parquet.dvc data/.gitignore
git commit -m "Track training data with DVC"
```

DVC 创建小型 `.dvc`文件来指向数据──数据本身存在 S3、GCS或其他远程存储后端 (后端存储后端) ]]

| 方法 | 复杂度 | 最适合的场景 |
|----------|-----------|----------|
| .gitignore | 低 | 个人项目、可以重新获取的已下载数据 |
| Git LFS | 中 | 团队通过 git 共享模型权重 |
| DVC | 高 | 可复现实验、大型数据集、团队协作 |

本课程使用 `.gitignore`Ya es suficiente. Necesita reutilizar DVC en diferentes máquinas.

### 第 8 步: modo de almacenamiento

**本地存储（Local Storage）** Aplicable para un conjunto de datos de aproximadamente 10 GB. HF 缓存会自动处理──

**云存储（Cloud Storage）** Aplicable para datos más grandes, o que requiere ser compartido entre varios equipos:

```python
import os

local_path = os.path.expanduser("~/.cache/huggingface/datasets/")

# s3_path = "s3://my-bucket/datasets/"
# gcs_path = "gs://my-bucket/datasets/"
```

DVC puede integrarse directamente en S3 y GCS:

```bash
dvc remote add -d myremote s3://my-bucket/dvc-store
dvc push
```

Cuando se realizan pequeños ajustes en el ejemplo de GPU remoto, solo se necesitará almacenamiento.

## 本课程使用的数据集(Configuraciones de datos utilizadas en este curso)

| 数据集 | 课程主题 | 大小 | 学习内容 |
|---------|---------|------|----------------|
| IMDB | 分词（Tokenization）、分类 | 84 MB | 文本分类基础 |
| WikiText | 语言建模（Language Modeling） | 181 MB | 下一词元预测（Next-token Prediction） |
| SQuAD | 问答系统（Question Answering，QA） | 35 MB | 问答、文本跨度（Span） |
| Common Crawl（子集） | 嵌入（Embedding） | 不固定 | 大规模文本处理 |
| MNIST | 视觉基础 | 21 MB | 图像分类基础 |
| COCO（子集） | 多模态（Multimodal） | 不固定 | 图像与文本配对 |

Ahora no es necesario descargarlo todo. Cada clase explicará qué datos necesita.

## 实际应用(Use It)

运行工具脚本,验证一切正常:

```bash
python code/data_utils.py
```

Se descarga un pequeño conjunto de datos, se transforma en formato, se divide los datos, y se imprime un resumen.

## 交付成果(Envío)

本课产 出:
- `code/data_utils.py`: herramienta de carga y almacenamiento de datos de uso repetible
- `outputs/prompt-data-helper.md`: para utilizarlo para tareas de búsqueda de datos

## 练习(Ejercicios)

1. Uso `mrpc`配置加载 `glue`Número de datos, ver 5 muestras
2. 流式读取                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `c4`Datos, estadísticas en 10 segundos
3. Convirtiendo el conjunto de datos en Parquet, compararlo con el tamaño de los archivos de CSV
4. Utiliza semillas fijas según el 70/15/15 划分训练集、验证集和测试集,并核实各部分大小

### 提示(Intigo)

**练习 1。**调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/data_utils.py`En el centro`load_and_inspect("glue", "mrpc")`, o directamente调用 `load_dataset("glue", "mrpc")`,并打印 `ds["train"][:5]`                                                                                                                                                                                                                                                              `sentence1`¿Qué es esto?`sentence2`Y `label`¿Qué es eso?

**练习 2。**¿ Qué ?`stream_dataset`Así que entremos.`streaming=True`Cargar datos y leer ejemplos en el ciclo, cuando`time.time()`超开始时间加 10秒时停止──打印读取计数; por favor, sigue funcionando dos veces, ya que la primera contiene el tiempo de inicio de la conexión──

**练习 3。** referente `convert_format`, usar `to_csv`Y `to_parquet`Guardar la misma parte de los datos, y luego usar `ls -lh`O `os.path.getsize`En comparación con los documentos en tamaño.`load_from_parquet`Cuando el parque se encuentra en la zona, el número de parques no ha cambiado.

**练习 4。**Uso fijo `seed`调用两次                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `train_test_split`La primera separación es del 30%, la segunda separación es del 30%, la segunda separación es del 30%.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据集划分（Dataset Split） | “训练数据” | 在 ML 生命周期不同阶段使用的具名子集（train/val/test） |
| 流式读取（Streaming） | “惰性加载” | 从远程来源逐行处理数据，而不下载完整数据集 |
| Parquet | “压缩版 CSV” | 为分析查询和存储效率优化的列式文件格式（Columnar File Format） |
| Arrow | “快速数据帧” | datasets 库内部用于零拷贝（Zero-copy）读取的内存列式格式 |
| Git LFS | “大文件版 Git” | 将大型文件存储在 git 仓库之外，同时将指针保留在版本控制中的扩展 |
| DVC | “数据版 Git” | 与云存储集成、用于数据集和模型的版本控制系统 |
| 缓存（Cache） | “已经下载过了” | 先前获取数据的本地副本，默认保存在 ~/.cache/huggingface/ |
