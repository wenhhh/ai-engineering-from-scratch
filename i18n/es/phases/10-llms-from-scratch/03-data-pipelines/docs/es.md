# 预训练数据流水线(Pipeline de datos para la Pre-Formación)

> El modelo es un espejo, le das lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que quieres, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea, lo que sea.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建流式数据流水线(Streaming data pipeline), para TB 级文本分词、切块、打乱和组批,而无需全部加载到内存
- 实现真实预训练 (Pre-entrenamiento) 流水线的数据质量过器, incluyendo el despecho, la prueba de lenguaje y el contenido过
- 创建定长训序列,正确设置注意力掩码(Máscara de atención)并处理文档边界
- 剖析流水线吞吐量, asegurar la velocidad de entrenamiento del procesador de gráficos, GPU)

## 问题(El problema)

Ya tienes un separador de palabras, ahora necesitas datos.

No es un conjunto de datos, ni un archivo CSV, sino un texto de tipo TB: completando la limpieza, el despejo, la calidad, la secuencia de datos, la entrega de los datos, la velocidad de los 8 GPU.

La mayoría de las personas piensan que entrenar un modelo de lenguaje grande (LLM) es clave para el modelo de lenguaje, pero en realidad no es así.

El artículo de Chinchilla de DeepMind describe esto con precisión. En el presupuesto de cálculo, los parámetros de modelos y el número de palabras de entrenamiento existen la mejor proporción. En el estudio de Chinchilla se muestra que la mayoría de los modelos de entrenamiento de 2022 están gravemente insuficientes: en comparación con la cantidad de datos que ven, los parámetros son demasiado numerosos. En el estudio de 70B, el modelo de parámetros de 14 mil millones de palabras, que se adapta a la mejor configuración de Chinchilla, superó al modelo 280B de Gopher, que se ha entrenado en 3.000 mil millones de palabras.

El modelo de decisión de los datos fluidos es el lenguaje o el ruido.

## 概念(El concepto)

### 数据来自哪里(De dónde vienen los datos)

Todos los grandes modelos de lenguaje utilizan entrenamientos de datos de origen mixto. La mayoría de los laboratorios mantienen una relación específica, pero la información conocida es suficiente para que comprendamos estas categorías.

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

Llama 3  División de datos de la declaración es de aproximadamente: 50%                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

Por ejemplo y el volumen total es igualmente importante. Muchos datos de páginas web, el modelo sólo revisará Reddit; el código es demasiado pequeño, no programará; matemáticas son demasiado pequeñas, el proceso de cálculo (Rasonamiento) es un fracaso.

### Número de datos de limpieza

Una página original de datos es muy interesante.

- HTML 标签 y JavaScript
- 模板化页眉、页脚、导航菜单
- Página de repetición completa y de repetición aproximada
- 机器生成的垃圾内容
- 个人可识别信息 (Información personal identificable, PII)
- 低质量文本,如关键词列表、搜索引擎优化(Search Engine Optimization,SEO) contenido basura
- Está codificado en contenido no-textual

清洗不是 una opción de pasos. El modelo que determina la generación es el 连贯段落, o 杂货列表的 HTML 标签.

```mermaid
graph TD
    A[原始文本] --> B[去除 HTML]
    B --> C[语言检测]
    C --> D[质量过滤]
    D --> E[去重]
    E --> F[移除 PII]
    F --> G[干净文本]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style C fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#e94560,color:#fff
```

Cada paso elimina un tipo de ruido:

**去除 HTML：**删除所有标记, sólo conservar visible文本──`trafilatura`O `readability`Esperamos que el texto original se haga en línea, y luego se deje llevar.

**语言检测（Language detection）：**Utiliza el modelo de reconocimiento de idiomas de FastText.176.bin para cada categoría de archivos, sólo conserva la lenguaje objetivo.

**质量过滤（Quality filtering）：**Hay un poco de interés en la información de Falcon sobre el uso de datos de RefinedWeb basados en la confusión: en Wikipedia, el modelo de lenguaje pequeño se vuelve a dar a cada archivo.

**去重（Deduplication）：**Este es el mayor impacto en los pasos de limpieza individuales. El rastreo común tiene una gran cantidad de páginas repetidas, por ejemplo, la ley de libre responsabilidad, las reglas de cookie y los términos de servicio.

**移除个人可识别信息（PII）：**Incluye el nombre de usuario, correo electrónico, teléfono, número de seguridad social, PII estructurado, uso de la expresión de la prueba, uso de nombres en el siguiente texto, identificación de entidades, NER, modelo.

### Utiliza MinHash 去重(Deduplicación con MinHash)

精确去重很简单: para cada documento calcular哈希, eliminar重复项──但真正棘手是近似重复──但真正棘手是近似重复──但真正棘手是近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近似重复──但近字节不一致──

Localidad-Sensible Hashing, LSH) puede resolver este problema de manera eficaz.

```mermaid
graph LR
    A[文档] --> B[切片]
    B --> C[MinHash 签名]
    C --> D[LSH 分桶]
    D --> E[候选对]
    E --> F[雅卡尔相似度]
    F --> G[去重后的集合]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style C fill:#1a1a2e,stroke:#e94560,color:#fff
    style D fill:#1a1a2e,stroke:#e94560,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#e94560,color:#fff
```

Y ahora me lo digo.

1. **切片（Shingling）：**Añade cada documento a un grupo de 5 elementos, por ejemplo, un grupo de 5 elementos, como un grupo de palabras o un grupo de letras.

2. **最小哈希（MinHash）：**Para cada archivo, el conjunto de fragmentos calcula k 个哈希值. Cada valor es el mínimo哈希 de todos los fragmentos bajo una función diferente de哈希. De este modo se obtiene la firma de la longitud, para usar la similitud de jacard de cualquier archivo.

3. **局部敏感哈希（LSH）：**Según MinHash  firma de分带(Band)将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**Para cada candidato a calcular la similitud exacta de Yakkal, sobre el valor, normalmente de 0.8, se elimina una copia de ella.

El informe de Llama 团队, mediante la de-re-eliminación de aproximadamente el 38% de los datos de las páginas web, no es un pequeño número: el rastreo común  más de tres por ciento de su contenido es completamente repetido o casi repetido.

### 序列打包(Secuencia de empaque)

El modelo requiere una duración determinada de la secuencia de entrada, pero la longitud del archivo varía.

La práctica simple es llenar cada documento hasta la mayor longitud de secuencia, pero esto desperdicia una gran cantidad de cálculos en la carga de palabras sin ayuda para el aprendizaje.

Una mejor práctica es incluir varios documentos en una serie, con los que la serie termina con los términos separados. Por ejemplo, un 2048 puede contener tres documentos cortos, con los términos intermedios [EOS] conectados.

```mermaid
graph TD
    subgraph Naive["简单打包"]
        A1["文档 A (200 个词元)"] --> P1["[PAD] x 1848"]
        A2["文档 B (500 个词元)"] --> P2["[PAD] x 1548"]
        A3["文档 C (100 个词元)"] --> P3["[PAD] x 1948"]
    end

    subgraph Efficient["高效打包"]
        B1["文档 A (200) | 文档 B (500) | 文档 C (100) | 文档 D (400) | 文档 E (848)"]
    end

    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style P1 fill:#333,stroke:#666,color:#999
    style P2 fill:#333,stroke:#666,color:#999
    style P3 fill:#333,stroke:#666,color:#999
    style B1 fill:#1a1a2e,stroke:#16c784,color:#fff
```

En el mismo orden de pacotes, los términos de un arquivado A no deben ser los términos de un arquivado B, esto requiere un bloque de pacotes de pacotes de pacotes.

长文档会被截断,或在序列边界切块──切分位置很重要:在句子中切开,会迫使模型看到不完整的意思──一些流水线会尽可能切分点对齐到段落或句子边界──

### Chinchilla 缩放定律 (la ley de escalación de Chinchilla)

 para el presupuesto fijo $C$,以浮点运算次数(operaciones de punto flotante, FLOPs) Medir, mejor tamaño del modelo $N$Y el tamaño de los datos $D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

 El significado real es que el tamaño del modelo y el tamaño del conjunto de datos deben ampliarse en gran medida en la misma proporción.

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

Llama 3 tiene intención de no seguir la ley de Chinchilla. Meta encontró que, en más datos, el exceso de entrenamiento, la proporción más óptima de cálculo, puede obtenerse más adecuado para el modelo de la inferencia. El costo de entrenamiento adicional solo se paga una vez, mientras que el costo de servicio del modelo pequeño después siempre es más bajo.

```figure
l5-data-pipeline
```

## 动手实现(Construirlo)

### 步骤 1:文本清洗(Paseo 1: Limpiar el texto)

Eliminar HTML, normas y contenido de texto. Usamos el texto del proyecto Gutenberg en el ámbito público como un pequeño lenguaje.

```python
import re

def clean_text(text):
    text = re.sub(r"<[^>]+>", "", text)
    text = re.sub(r"http\S+", "", text)
    text = re.sub(r"[^\x20-\x7E\n]", "", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r" {2,}", " ", text)
    return text.strip()

def quality_filter(text, min_words=50, max_ratio_caps=0.3, max_ratio_special=0.1):
    words = text.split()
    if len(words) < min_words:
        return False
    caps_ratio = sum(1 for w in words if w.isupper()) / len(words)
    if caps_ratio > max_ratio_caps:
        return False
    special_chars = sum(1 for c in text if not c.isalnum() and not c.isspace())
    if special_chars / max(len(text), 1) > max_ratio_special:
        return False
    return True
```

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特殊字符比例高) 和过短的存储根页面── solo estos tres controles, se puede eliminar una gran cantidad de basura de la página web capturar resultados──

### 步骤 2: MinHash 去重(Pase 2: Desduplicación de MinHash)

Desde el punto de vista de MinHash, no se necesita una biblioteca externa, sólo se utiliza `hashlib`¿Qué es eso?

```python
import hashlib
from collections import defaultdict

def get_shingles(text, k=5):
    words = text.lower().split()
    if len(words) < k:
        return set()
    return {" ".join(words[i:i+k]) for i in range(len(words) - k + 1)}

def minhash_signature(shingles, num_hashes=128):
    signature = []
    for i in range(num_hashes):
        min_hash = float("inf")
        for shingle in shingles:
            h = int(hashlib.sha256(f"{i}:{shingle}".encode()).hexdigest(), 16)
            min_hash = min(min_hash, h)
        signature.append(min_hash)
    return signature

def lsh_buckets(signature, bands=16):
    rows_per_band = len(signature) // bands
    buckets = []
    for b in range(bands):
        start = b * rows_per_band
        band_data = tuple(signature[start:start + rows_per_band])
        bucket_hash = hashlib.md5(str(band_data).encode()).hexdigest()
        buckets.append((b, bucket_hash))
    return buckets

def deduplicate(documents, threshold=0.8, num_hashes=128, bands=16):
    signatures = []
    shingle_sets = []
    for doc in documents:
        shingles = get_shingles(doc)
        shingle_sets.append(shingles)
        signatures.append(minhash_signature(shingles, num_hashes))

    bucket_map = defaultdict(list)
    for doc_idx, sig in enumerate(signatures):
        for band_id, bucket_hash in lsh_buckets(sig, bands):
            bucket_map[(band_id, bucket_hash)].append(doc_idx)

    duplicate_pairs = set()
    for bucket_docs in bucket_map.values():
        if len(bucket_docs) < 2:
            continue
        for i in range(len(bucket_docs)):
            for j in range(i + 1, len(bucket_docs)):
                duplicate_pairs.add((bucket_docs[i], bucket_docs[j]))

    removed = set()
    for i, j in duplicate_pairs:
        if i in removed or j in removed:
            continue
        s1, s2 = shingle_sets[i], shingle_sets[j]
        if not s1 or not s2:
            continue
        jaccard = len(s1 & s2) / len(s1 | s2)
        if jaccard >= threshold:
            removed.add(j)

    return [doc for idx, doc in enumerate(documents) if idx not in removed], len(removed)
```

`num_hashes=128`Y `bands=16`控制精确率和召回率 (→ exacto-recall) 权衡──哈希越多,相似度估计越准;分带越多,召回率越高,能找到更多重复项,但误报也更多──

### 步骤 3:分词与序列打包(Pase 3: Tokenize y Pack Sequencias)

Para la limpieza, el re-embolso de la secuencia de tiempo necesario para el entrenamiento.

```python
def tokenize_corpus(documents, tokenizer):
    all_tokens = []
    for doc in documents:
        tokens = tokenizer.encode(doc)
        all_tokens.extend(tokens)
        all_tokens.append(tokenizer.eos_id)
    return all_tokens

def pack_sequences(token_ids, seq_length, pad_id=0):
    sequences = []
    attention_masks = []
    for i in range(0, len(token_ids), seq_length):
        seq = token_ids[i:i + seq_length]
        mask = [1] * len(seq)
        if len(seq) < seq_length:
            pad_count = seq_length - len(seq)
            seq = seq + [pad_id] * pad_count
            mask = mask + [0] * pad_count
        sequences.append(seq)
        attention_masks.append(mask)
    return sequences, attention_masks
```

### 步骤 4: training数据加载器(Pase 4: DataLoader para el entrenamiento)

Producción de productos de producción de producción de productos de producción de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de productos de producción de producción de productos de producción de productos de producción de producción de productos de producción de productos de producción de producción de productos de producción de producción de productos de producción de producción de producción de productos de producción de producción de producción de productos de producción de producción de producción de producción de productos de producción de producción de producción de producción de productos de producción de producción de producción de producción de producción de productos de producción de producción de producción de producción de producción de producción de producción de productos de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción de producción

```python
import random

class PreTrainingDataLoader:
    def __init__(self, sequences, attention_masks, batch_size, shuffle=True):
        self.sequences = sequences
        self.attention_masks = attention_masks
        self.batch_size = batch_size
        self.shuffle = shuffle

    def __len__(self):
        return (len(self.sequences) + self.batch_size - 1) // self.batch_size

    def __iter__(self):
        indices = list(range(len(self.sequences)))
        if self.shuffle:
            random.shuffle(indices)
        for start in range(0, len(indices), self.batch_size):
            batch_idx = indices[start:start + self.batch_size]
            batch_seqs = [self.sequences[i] for i in batch_idx]
            batch_masks = [self.attention_masks[i] for i in batch_idx]
            yield batch_seqs, batch_masks
```

### 步骤 5: datos de la base de datos

计算关键数字:词元总数、不同词元数、压缩比、文档长度分布──

```python
from collections import Counter

def compute_statistics(documents, token_ids, sequences, tokenizer_vocab_size):
    total_chars = sum(len(d) for d in documents)
    total_tokens = len(token_ids)
    unique_tokens = len(set(token_ids))
    compression_ratio = total_chars / total_tokens

    doc_lengths = [len(d.split()) for d in documents]
    avg_doc_length = sum(doc_lengths) / max(len(doc_lengths), 1)
    max_doc_length = max(doc_lengths) if doc_lengths else 0
    min_doc_length = min(doc_lengths) if doc_lengths else 0

    token_counts = Counter(token_ids)
    top_tokens = token_counts.most_common(10)

    non_pad_tokens = sum(sum(1 for t in seq if t != 0) for seq in sequences)
    total_positions = sum(len(seq) for seq in sequences)
    utilization = non_pad_tokens / max(total_positions, 1)

    stats = {
        "total_documents": len(documents),
        "total_characters": total_chars,
        "total_tokens": total_tokens,
        "unique_tokens": unique_tokens,
        "vocab_utilization": unique_tokens / tokenizer_vocab_size,
        "compression_ratio": compression_ratio,
        "avg_doc_length_words": avg_doc_length,
        "max_doc_length_words": max_doc_length,
        "min_doc_length_words": min_doc_length,
        "num_sequences": len(sequences),
        "sequence_utilization": utilization,
        "top_10_tokens": top_tokens,
    }
    return stats
```

压缩比(Compression ratio) indica la eficiencia de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los componentes de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de los cuyo de

序列利用率 (secuencia de utilización) es la proporción de datos reales y datos de relleno en la secuencia de relleno.

## 实际应用(Use It)

### Compare con los conjuntos de datos HuggingFace)

通过 HuggingFace's datasets 库加载同语料,比较流水线速度──

```python
from datasets import load_dataset
from transformers import AutoTokenizer

ds = load_dataset("wikitext", "wikitext-2-raw-v1", split="train")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Meta-Llama-3-8B")

import time

start = time.time()
tokenized = ds.map(
    lambda x: tokenizer(x["text"], truncation=True, max_length=2048),
    batched=True,
    num_proc=4,
)
hf_time = time.time() - start
total_tokens = sum(len(t) for t in tokenized["input_ids"])
print(f"HuggingFace: {total_tokens:,} tokens in {hf_time:.2f}s ({total_tokens/hf_time:,.0f} tokens/sec)")
```

HuggingFace 流水线底层使用Rust 分词器,并行处理四个核心上并行处理──纯字thon 流水线会慢10-50倍──这就是生产团队使用编译型分词器的原因:算法相同,区别是实现语言──

## 交付成果(Envío)

Este curso se ha desarrollado para la prueba y la prueba de un modelo de lenguaje.`outputs/prompt-data-quality-checker.md`¿Qué es eso?

## 练习(Ejercicios)

1. **简单：**Usar el método de análisis de caracteres, para limpiar el flujo de agua, para hacer un análisis de lenguaje.
2. **中等：**Además de MinHash 近似去重外, reutilice SHA-256 哈希 哈希 实现精确去重── en la página web para obtener el contenido en la página web.
3. **困难：**Construir un filtro de calidad basado en la confusión. En Wikipedia 文本上训练小型二元语言模型 (en inglés 文本上训练小型二元语言模型) Bigram language model (en inglés 文本模型), según la confusión, se divide en cada documento, se elimina el 20% de la calidad más mala.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| Common Crawl | “互联网” | 每月抓取网页的非营利组织，原始数据约 250TB，是多数大语言模型训练数据的起点 |
| 最小哈希（MinHash） | “某种哈希技巧” | 用定长签名估计集合间雅卡尔相似度的技术，支持大规模近似重复检测 |
| 局部敏感哈希（Locality-Sensitive Hashing，LSH） | “局部敏感哈希” | 将相似项放进同一桶的方法，把两两比较从 $O(n^2)$ 降到近线性 |
| 序列打包（Sequence packing） | “拼接文档” | 将多份文档装入定长序列并正确设置注意力掩码，消除填充浪费 |
| Chinchilla 缩放（Chinchilla scaling） | “用更多数据训练” | 固定计算预算下，最优性能要求模型规模和训练词元数大致同比例扩展 |
| 词元繁殖率（Fertility） | “每词词元数” | 每个词的平均词元数，GPT-4 的英文为 1.3，非拉丁文字更高 |
| 数据混合（Data mixing） | “选择训练数据” | 代码、文本、数学、多语言数据之间的比例，没有公式，需实验确定 |
| 困惑度过滤器（Perplexity filter） | “质量打分” | 用小型语言模型给文档打分，高困惑度表示文本不像干净的参考数据 |
| 去重（Deduplication） | “删除副本” | 消除完全重复和近似重复文档，通常删除原始网页数据的 30-40% |
| 注意力掩码（Attention mask） | “关注哪些词元” | 防止打包序列跨文档边界计算注意力的二值掩码 |

## 延伸阅读(Lea más)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  Cambiar nuestro conocimiento de la escala de datos
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- 如何将 Common Crawl 过成高质量数据
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Llama 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- ¿Por qué es más importante que lo que imaginas ?
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- original MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)-- 15.6T 词元、数据混合比例、过流水线
