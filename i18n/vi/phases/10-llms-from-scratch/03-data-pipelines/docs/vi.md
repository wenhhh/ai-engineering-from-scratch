# 预训数据流水线(Dòng ống dẫn dữ liệu cho việc đào tạo trước)

> Mô hình là một tấm gương, bạn cho nó những dữ liệu, nó sẽ chiếu vào những gì, nó sẽ chảy vào những thứ rác rác.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建流式数据流水线(Streaming data pipeline), đối với TB 级文本分词、切块、打乱和组批,而无需全部加载到内存
- 实现真实预训(Pre-training)流水线使用的数据质量过器, bao gồm:
- 创建定长训序列,正确设置注意力掩码(Attention mask)并处理文档边界
- 剖析流水线吞吐量, đảm bảo dữ liệu tải máy (DataLoader) theo dõi trên bộ xử lý hình ảnh (Graphics Processing Unit, GPU)

## 问题(Vấn đề)

Bạn đã có một phần tử từ, bây giờ cần dữ liệu.

Không phải là một tập dữ liệu, cũng không phải là một tập CSV, mà là văn bản TB: hoàn thành làm sạch, đi nặng, chất lượng qua,分词为定长序列,再以随机批次提供,速度快到让你的8GPU集群从不等待下一批数据――

Nhiều người nghĩ rằng bài tập về mô hình ngôn ngữ lớn (Large Language Model, LLM) là một phần quan trọng của mô hình, thực tế không phải vậy. Llama 3 sử dụng 15.6 tỷ từ (token), GPT-3 sử dụng 3.000 tỷ, DeepSeek-V2 sử dụng 8.1 tỷ.

Bài luận của Chinchilla của DeepMind cho thấy có tỷ lệ tốt nhất giữa ngân sách tính toán, số lượng mô hình và số lượng từ khóa. Chinchilla cho thấy, năm 2022 hầu hết các mô hình được đào tạo thiếu sót nghiêm trọng: so với số lượng dữ liệu mà chúng thấy, số liệu quá nhiều.

Các mô hình học tập được học là ngôn ngữ hay tiếng ồn.

## 概念(The Concept)

### 数据来自哪里(Trong đâu có dữ liệu đến từ)

Tất cả các mô hình ngôn ngữ lớn đều sử dụng các nguồn dữ liệu hỗn hợp để đào tạo. Hầu hết các phòng thí nghiệm đều tuân thủ chặt chẽ các quy định cụ thể, nhưng thông tin đã được biết đủ để chúng ta hiểu được các loại này.

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

Llama 3  Thông báo tỷ lệ chia sẻ dữ liệu khoảng: 50%  dữ liệu trang web 25% mã số  13%  sách và bài luận học  8% dữ liệu toán học  4% nhiều ngôn ngữ dữ liệu trang web ⋅ tổng cộng 15.6 tỷ từ, nguồn gốc văn bản gốc hơn 5 TB ⋅

Ví dụ và tổng số cũng quan trọng. Ưu điểm của mô hình chỉ có quá nhiều dữ liệu, mô hình chỉ có quá ít, không có quá nhiều lập trình.

### 数据清洗(Thiết Tính Dữ liệu)

Một thông số thông thường của Common Crawl 转储 chứa:

- HTML 标签 và JavaScript
- 模板化页面眉、页脚、导航菜单
- 重复页面, bao gồm hoàn toàn重复和近似重复
- 机器生成的垃圾内容
- 个人可识别信息(Dữ liệu nhận dạng cá nhân, PII)
- 低质量文本,如关键词列表、搜索引擎优化(Search Engine Optimization,SEO) nội dung rác
- Được mã hóa thành văn bản nội dung phi văn bản

清洗不是选项. Nó quyết định mô hình tạo ra là连贯段落, hoặc 杂货列表的HTML标签.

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

Mỗi bước loại bỏ một loại tiếng ồn:

**去除 HTML：**删除所有标记, chỉ giữ cho thấy văn bản.`trafilatura`Hoặc`readability`等库会提取文章正文,丢弃导航、广告和模板内容──

**语言检测（Language detection）：**Sử dụng mô hình nhận dạng ngôn ngữ FastText.176.bin đối với mỗi phân loại tài liệu, chỉ giữ mục tiêu ngôn ngữ.

**质量过滤（Quality filtering）：**Một phần có ý nghĩa là: Falcon sử dụng các bộ dữ liệu của RefinedWeb dựa trên sự bối rối (perplexity): trên Wikipedia trên đào tạo mô hình ngôn ngữ nhỏ, lại cho mỗi tài liệu chia sẻ.

**去重（Deduplication）：**Đây là một bước làm sạch lớn nhất. Common Crawl có rất nhiều trang lặp lại, ví dụ như luật miễn phí tuyên bố, Cookie 提示和服务条款.

**移除个人可识别信息（PII）：**Bao gồm tên, điện tử, điện thoại, bảo vệ xã hội.

### 使用 MinHash 去重(Deplication với MinHash)

精确去重很简单: đối với mỗi tài liệu计算哈希,删除重复项──但真正棘手的是近似重复──两副相同新闻文章,周围广告有点不同,就属于近似重复──内容 95%相同,但字节不一致──

最小哈希(MinHash)加局部敏感哈希(Local-Sensitive Hashing,LSH) có thể cao hiệu quả giải quyết vấn đề này。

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

Ý tưởng như:

1. **切片（Shingling）：**把每份文档转换成 n 元组(n-gram)集合,例如单词或字符的 5 元组──"cái cáo nâu nhanh" 采用 3 词切片时变成 {"cái cáo nâu nhanh", "cái cáo nâu nhanh"}──

2. **最小哈希（MinHash）：**Đối với mỗi tập hợp các đoạn văn, tính toán k 个哈希值. Mỗi giá trị là tối thiểu của tất cả các đoạn văn dưới một hàm哈希 khác nhau.

3. **局部敏感哈希（LSH）：**根据 MinHash 签名的分带(Band) 将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**Đối với mỗi ứng cử viên, tính toán chính xác của sự tương tự của Yakkal.

Theo báo cáo của nhóm Llama, thông qua việc xóa lại khoảng 38% dữ liệu trên trang web.

### 序列打包(Squence Packing)

Mô hình yêu cầu định dài dòng nhập, nhưng độ dài văn bản khác nhau.

Cách đơn giản là lấp đầy từng tài liệu đến chiều dài chuỗi tối đa, nhưng điều này sẽ làm mất rất nhiều tính toán trên các từ lấp đầy không giúp học.

Cách tốt hơn là đưa nhiều tài liệu vào một chuỗi, sử dụng chuỗi kết thúc từ từ phân chia. Ví dụ: một 2048 词元序列 có thể chứa ba đoạn văn, trung gian sử dụng [EOS] 词元连接──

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

注意力掩码 phải được thiết lập đúng. Trong cùng một chuỗi打包序列,文档 A 的词元不应关订档 B 的词元,这需要分块对角注意力掩码(Block-diagonal attention mask)

长文档 sẽ bị cắt, hoặc trong chuỗi biên giới cắt. Căn vị trí rất quan trọng: trong đoạn trung gian cắt, sẽ buộc mô hình nhìn thấy ý nghĩa không hoàn chỉnh.

### Chinchilla 缩放定律 (Chân luật quy mô Chinchilla)

 Đối với ngân sách tính toán cố định $C$,以浮点运算次数(FLOPs) đo, mô hình tốt nhất quy mô $N$Và quy mô tập hợp dữ liệu$D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

实际意义是, quy mô mô mô hình và quy mô tập hợp dữ liệu nên tăng tương đương.

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

Llama 3 có ý định không tuân theo quy luật Chinchilla. Meta phát hiện ra, trong nhiều dữ liệu, quá trình đào tạo quá mức, có thể đạt được tỷ lệ tối ưu nhất, có thể được phù hợp hơn với các mô hình của suy luận.

```figure
l5-data-pipeline
```

## 动手实现(Construit It)

### 步骤 1:文本清洗(Bước 1: Làm sạch văn bản)

☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐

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

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特殊字符比例高) 和过短的存储根页面── chỉ có ba lần kiểm tra, chúng ta có thể loại bỏ rất nhiều rác trong kết quả thu thập từ trang web──

### 步骤 2: MinHash 去重(Step 2: MinHash Deduplication)

Từ零实现 MinHash, không cần thư viện bên ngoài, chỉ sử dụng `hashlib`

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

`num_hashes=128`和 `bands=16`控制精确率和召回率 (确召回率) 权衡──哈希越多,相似度估计越准;分带越多,召回率越高,能找到更多重复项,但误报也更多──

### 步骤 3:分词与序列打包(Step 3: Đánh dấu và gói các chuỗi)

Đối với việc làm sạch, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện, tập luyện tập luyện, tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện tập luyện, tập luyện tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện tập luyện, tập luyện tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập luyện, tập luyện tập tập tập tập tập luyện, tập luyện, tập luyện, tập luyện tập luyện, tập tập tập tập tập luyện,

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

### 步骤 4: training数据加载器(Step 4: DataLoader cho đào tạo)

产出随机化打包序列批次,供训循环消费――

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

### 步骤 5: dữ liệu tập hợp thống kê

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

压缩比(Compression ratio)说明分词器在该语料上的效率──英文通常压缩为每词元约3-4字符──如果只有1.5字符,说明分词器拆过细;如果达到8以上,说明学到了高度领域化的合并──

序列利用率 (→ 序列利用率) cho thấy tỷ lệ dữ liệu thực trong chuỗi gói và phần chứa đầy.

## 实际应用( Sử dụng nó)

### 与 HuggingFace Datasets 比较(So sánh Với HuggingFace Datasets)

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

HuggingFace 流水线底层 sử dụng Rust 分词器, và được xử lý trên 4 个核心.

## 交付成果(Ship It)

本课产出一个用于验证和调试大语言模型训练流水线 数据质量提示词(Prompt),见 `outputs/prompt-data-quality-checker.md`

## 练习(Các bài tập)

1. **简单：**Sử dụng các chữ cái tập hợp phân tích phương pháp đơn giản này, để làm sạch dòng nước vào kiểm tra ngôn ngữ.
2. **中等：**Ngoài MinHash gần giống như để重外, sử dụng lại SHA-256 哈希 để thực hiện xác định để重.
3. **困难：**构建基于困惑度的质量过器──在Wikipedia 文本上训练小型二元语言模型 (Bìgram ngôn ngữ mô hình), theo困惑度 chia cho từng tài liệu, xóa 20% chất lượng kém nhất──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  thay đổi chúng ta nhận thức về quy mô dữ liệu
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- 如何将 Common Crawl 过成高质量数据
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- Llama 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- Tại sao trọng lượng quan trọng hơn bạn nghĩ
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- ban đầu của MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)-- 15.6T 词元、数据混合比例、过流水线
