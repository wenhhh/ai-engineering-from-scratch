# 预训数据流水线 (خطای لوله داده برای آموزش پیش)

> مدل یه آینه است، تو بهش داده ای میدی، اون میگه چی میگه؟

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 构建流式数据流水线(پایپ لاین جریان داده ها) ، برای TB 级文本分词、切块、打乱和组批,而无需全部加载到内存
- 实现真实预训(پیش از آموزش)流水线使用的数据质量过器,包括去重、语言检测和内容过
- 创建定长训练序列,正确设置注意力掩码(注意力面具)并处理文档边界
- 剖析流水线吞吐量,确保数据加载器 (DataLoader) با سرعت تمرین پردازنده گرافیک (GPU)

## 问题(مشکل)

تو قبلاً دستگاهي براي تکه زدن داشتي، حالا به اطلاعات نياز داري

نه یک مجموعه داده، نه یک فایل CSV، بلکه متن TB: تکمیل تمیز کردن، رفتن، کیفیت،分词为定长序列,再以随机批次提供, سرعت باید سریع باشد تا اجازه دهید 8-GPU 集群 از انتظار بعدی داده ها.

بسیاری از مردم فکر می کنند که آموزش مدل زبان بزرگ (Large Language Model,LLM) کلید اصلی معماری مدل است، در واقع اینطور نیست. Llama 3 از 15.6 میلیون کلمه استفاده کرده است.

مقاله Chinchilla در DeepMind به این موضوع توضیحات دقیق ارائه می دهد. در میان بودجه محاسبه، پارامترهای مدل و تعداد کلمات آموزش، نسبت بهتری وجود دارد. Chinchilla نشان می دهد که در سال 2022، آموزش اکثر مدل ها بسیار کم است. در مقایسه با حجم داده های دیده شده، پارامترها بیش از حد زیادی هستند.

نماد تصمیم گیری داده ها زبان یا صدا است.

## مفهوم

### 数据来自哪里(از کجا داده ها می آیند)

تمام مدل های بزرگ زبان از آموزش داده های مخلوط استفاده می کنند. اکثر آزمایشگاه ها به طور دقیق نسبت های خاص را رعایت می کنند، اما اطلاعات شناخته شده کافی است تا ما را به این دسته ها آگاه کند.

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

Llama 3  اطلاعات منتشر شده نسبت به داده ها حدود: 50%                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

مثال و کل حجم هم مهم است. ◄ داده های صفحه ی وب زیاد است، مدل فقط به شرح داده های Reddit بازمی گردد. کدهای بسیار کمی، برنامه ریزی نمی شوند. ریاضیات بسیار کمی، فرآیند استدلال می شود. ◄ استدلال می شود. ◄ تناسب این بخش یکی از سخت ترین بخش های آموزش زبان است.

### 数据清洗(تطهیر داده ها)

یک صفحه اصلی داده های بسیار ساده است.

- HTML 标签 و جاوا اسکریپت
- 模板化页眉、页脚、导航菜单
- صفحه 重复، شامل کامل重复 و نزدیک به تکرار
-  ماشین تولید مواد زباله
- 个人可识别信息( اطلاعات شناسایی شخصی،PII)
- 低质量文本,如关键词列表、搜索引擎优化(Search Engine Optimization,SEO) محتوای کثیف
- محتوای غیرمتن

清洗不是 یک مرحله انتخابی.                                                                                                                                                                                                                                                           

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

هر مرحله از حذف یک نوع صدا:

**去除 HTML：**حذف تمام نشانه ها، فقط متن قابل مشاهده را حفظ کنید`trafilatura`یا`readability`منتظر می شوم که از این موضوع استفاده کنم.

**语言检测（Language detection）：**استفاده از fastText 语言识别模型 lid.176.bin برای هر دسته بندی اسناد، تنها به زبان هدف نگاه دارید.

**质量过滤（Quality filtering）：**بخش جالب اینجاست: فالکن استفاده از RefinedWeb اعداد و شمار با استفاده از محرکات مبتنی بر مشکوک بودن: در ویکی پدیا آموزش مدل زبان کوچک، دوباره به هر یک از اسناد را به اشتراک بگذارید.

**去重（Deduplication）：**این بیشترین تاثیر را بر روی یک مرحله تمیز کردن دارد. در Common Crawl، صفحات زیادی تکرار شده است، مانند قانون رایگان اعلامیه، Cookie 提示 و خدمات条款.

**移除个人可识别信息（PII）：**شامل اسم، ایمیل، شماره تلفن، شماره امنیت اجتماعی، استفاده از سیستم های PII ساختاری، استفاده از سیستم های تشخیصی، استفاده از اسم در متن بالا و زیر

### استفاده از MinHash 去重(دوبلاژ کردن با MinHash)

精确去重很简单: برای هر مستند محاسبه哈希,删除重复项──但真正棘手的是近似重复── دو نسخه از یک مقاله اخبار,周围广告略有不同,就属于近似重复──内容 95% مشابه,但字节不一致──

آخرین بخش هاشینگ (MinHash)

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

فکر کنم:

1. **切片（Shingling）：**把每份文档转换成 n 元组(n-gram) مجموعه، مثلا单词或字符的 5 元组──"شخص سرخ سریع" 采用 3 词切片时变成 {"شخص قهوه ای سریع"، "شخص قهوه ای سریع"}──

2. **最小哈希（MinHash）：**برای هر مجموعه کاشی از اسناد محاسبه k 个哈希值. هر ارزشی حداقل هاشی از تمام کاشی ها تحت یک تابع مختلف哈希 است. از این رو به طور مشخص به عنوان یک علامت استفاده می شود. برای نزدیک به شباهت یاکار دو مستند (Jaccard شباهت) استفاده می شود.

3. **局部敏感哈希（LSH）：**根据 MinHash 签名的分带(Band) 将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**برای هر کاندید برای محاسبه دقیق شبیه سازی یاکار.

Llama 团队 گزارش، از طریق حذف مجدد در حدود 38٪ از داده های وب سایت.

### 序列打包(پاک کردن دنباله)

مدل نیاز به تعیین طول واردات در رده دارد، اما طول اسناد متفاوت است. برخی از آنها 50 کلمه هستند و برخی 50 هزار کلمه هستند.

یک روش ساده این است که هر سند را به حداکثر طول سری پر کنید، اما این کار در پر کردن کلمات بدون کمک به یادگیری هزینه های زیادی را می کشد.

بهترین شیوه این است که چندین سند را به یک سری بسته بندی کنید، با استفاده از یک سری کلمات به پایان می رسد. به عنوان مثال یک 2048 کلمه در یک سری ممکن است شامل سه سند کوتاه باشد.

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

توجه باید درست تنظیم شود. در همان دسته بندی بسته بندی، واژه های A در دسته بندی B، که نیاز به تقسیم بندی به گوشه ها دارد.

长文档会被截断,或在序列边界切块──切分位置很重要:在句子中间切开,会迫使模型看到不完整的意思──一些流水线会尽可能切分点对齐到段落或句子边界──

### قانون ترازو چینچیلا (Chinchilla Scaling Law)

 برای بودجه ی ثابت$C$,以浮点运算次数(عمليات نقطه شناور،FLOPs) اندازه گیری، بهترین مدل اندازه $N$و حجم مجموعه داده ها$D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

实际意义是, حجم مدل با حجم مجموعه داده باید تقریباً به همان نسبت گسترش یابد.

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

Llama 3 有意不遵循Chinchilla 定律. میتا دریافت که در بیشتر داده ها، بیش از اندازه محاسبه می شود، می توان به مدل های زیر فرضیه مناسبتر پرداخت کرد. هزینه های زیر فرضیه تنها یک بار پرداخت می شود، در حالی که هزینه های خدمات مدل های کوچک همیشه پایین تر است. این گاهی اوقات به عنوان بهترین روش زیر فرضیه (Inference-optimal) کاهش می شود. از سال 2024 به عنوان استاندارد صنعت تبدیل می شود.

```figure
l5-data-pipeline
```

## 动手实现(بنیادش کنید)

### 步骤 1:文本清洗( مرحله 1: پاکسازی متن)

حذف HTML٬ مقررات خالی٬ حذف جز محتوای متن٬ ما از متن در زمینه عمومی استفاده می کنیم پروژه گوتنبرگ  به عنوان یک ابزار کوچک٬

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

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特殊字符比例高) و过短的存存根页面──仅仅在这三个检查中,就能从网页抓取结果中删除大量垃圾──

### 步骤 2: MinHash 去重( مرحله 2: MinHash تخفیف)

از صفر تا实现 MinHash، بدون نیاز به مخزن خارجی، فقط استفاده کنید`hashlib`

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

`num_hashes=128`و`bands=16` کنترل دقت و تکرار (→ دقت و تکرار)                                                                                                                                                                                                                                                          

### 步骤 3:分词与序列打包( مرحله 3: نشان دادن و بسته بندی ردیف)

برای تمیز کردن                                                                                                                                                                                                                                                              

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

### 步骤 4: آموزش داده ها

تولید و تولید دسته بندی های خودمرزی، چرخه ی مصرف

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

### 步骤 5:数据集统计(پای 5: آمار مجموعه داده ها)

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

压缩比(压缩比)说明分词器在该语料上的效率――英文通常为每词元约3-4字符压缩.

序列利用率 (→ استفاده از ترتیب) نشان می دهد که در یک序列، نسبت واقعی داده ها با پر کردن داده ها کمتر از ۹۰ درصد است.

## 实际应用(استفاده کنید)

### با گپ کردن چهره مجموعه داده ها مقایسه کنید

通过 HuggingFace 库加载同语料,比较流水线速度──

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

HuggingFace 流水线底层使用 Rust 分词器,并行处理四个核心上并行处理──纯 پایتون 流水线会慢10-50倍──这是生产团队使用编译型分词器的原因:算法相同,区别是实现语言──

## 交付成果(باده اش)

本课产出一个用于验证和调试大语言模型训练流水线数据质量提示词(Prompt),见 `outputs/prompt-data-quality-checker.md`

## تمرینات

1. **简单：**استفاده از یک ابزار ساده برای تجزیه و تحلیل کلمات، برای پاک کردن جریان آب شامل کردن زبان بررسی کنید.
2. **中等：**به جز MinHash 近似去重外، دوباره با استفاده از SHA-256 哈希 实现精确去重── در صفحه در مقایسه با دو روش یافت شده در تعداد تکرار.
3. **困难：**构建基于困惑度的质量过器──在维基百科文本上训练小型二元语言模型 (Bigram language model) ),根据困惑度为各文档打分,删除质量最差的20%──比较使用过与未过数据训练时的模型输出质量──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  تغییر ما در درک ما از حجم داده
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- 如何将普通爬行 过成高质量数据
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- لامای 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- چرا وزن کردن مهم تر از آنچه تصور می کنی
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- اصلی MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)-- 15.6T 词元、数据混合比例、过流水线
