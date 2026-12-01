# 预训练数据流水线 (पूर्व प्रशिक्षण के लिए डेटा पाइपलाइन)

> 模型 एक आरेख है, आप उसे क्या डेटा देते हैं, यह क्या पर चित्रण करता है, यह कचरे में, यह कचरे को वापस करने के लिए बहता है।

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 构建流式数据流水线(स्ट्रीमिंग डेटा पाइपलाइन), TB 级文本分词、切块、打乱和组批,而无需全部载入内存
- 实现真实预训练 (पूर्व प्रशिक्षण) 流水线使用的数据质量过器,包括去重、语言检测和内容过
- 创建定长训练序列,正确设置注意力掩码(注意力掩码)并处理文档边界
- 剖析流水线吞吐量, डेटा लोडर सुनिश्चित करें (DataLoader) ग्राफिक प्रोसेसिंग यूनिट,GPU) के प्रशिक्षण गति के साथ

## 问题(प्रश्न)

आप पहले से ही एक分词器 है, अब डेटा की जरूरत है।

न तो एक डेटासेट, न ही एक CSV फ़ाइल, बल्कि टीबी स्तरीय ग्रंथः पूरा सफाई, वजन, गुणवत्ता, क्रमबद्ध क्रम के लिए分词, फिर से क्रमशः मात्रा प्रदान करने के लिए, गति को जल्दी से अपने 8-जीपीयू 集群 से अगले डेटा के बैच का इंतजार नहीं करते हैं।

बहुत से लोग सोचते हैं कि प्रशिक्षण बड़े भाषा मॉडल (Large Language Model,LLM) की कुंजी मॉडल संरचना है, वास्तव में ऐसा नहीं है।

डीपमाइंड के चिंचिला 论文 में इस पर सटीक विवरण दिया गया है। निर्धारित गणना बजट, मॉडल पैरामीटर और प्रशिक्षण की संख्या के बीच सबसे अच्छा अनुपात है। चिंचिला ने दिखाया है कि 2022 में अधिकांश मॉडल की प्रशिक्षण गंभीर रूप से कम हैः उनके द्वारा देखे गए डेटा की मात्रा के मुकाबले, पैरामीटर बहुत अधिक हैं।

डेटा प्रवाह निर्धारण मॉडल सीखना भाषा या शोर है।

## 概念(कन्सेप्ट)

### डाटा कहाँ से आया है)

सभी बड़े भाषा मॉडल मिश्रित स्रोतों के डेटा प्रशिक्षण का उपयोग करते हैं। अधिकांश प्रयोगशालाएं विशिष्ट अनुपात को सख्ती से मानती हैं, लेकिन ज्ञात जानकारी हमें इन श्रेणियों को समझने के लिए पर्याप्त है।

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

Llama 3  प्रकटीकरण के डेटा का अनुपात लगभग हैः 50% 网页数据、25% 代码、13% 书籍 एवं学术论文、8% 数学数据、4% 多语言网页数据── कुल 15.6 बिलियन शब्द, स्रोत मूल ग्रंथ 5 TB से अधिक है──

उदाहरण और कुल मात्रा भी महत्वपूर्ण है। उदाहरण के लिए, मॉडल केवल Reddit को दोहराएगा; कोड बहुत कम है, प्रोग्राम नहीं करेगा; गणित बहुत कम है, तर्क प्रक्रिया है। तर्क) विफल होगा।

### 数据清洗(डेटा सफाई)

मूल वेबपृष्ठ डाटा बहुत ही कठिन है।

- HTML 标签 और जावास्क्रिप्ट
- 模板化页面眉、页脚、导航菜单
- 重复 पृष्ठ, पूर्ण重复 तथा निकटवर्ती重复 सहित
- 机器生成的垃圾内容
- 个人可识别信息(व्यक्तिगत रूप से पहचान योग्य जानकारी,PII)
- 低质量文本,如关键词列表、搜索引擎优化(搜索引擎优化,SEO) कचरा सामग्री
- कोड किया गया है

清洗不是可选步骤──它决定模型生成的是连贯段落,还是杂货列表的HTML标签──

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

हर कदम से शोर को दूर करनाः

**去除 HTML：**删除所有标记,只保留可见文本──`trafilatura`या `readability`等库会提取文章正文,丢弃导航、广告和模板内容──

**语言检测（Language detection）：**उपयोग फास्टटेक्स्ट के भाषा पहचान मॉडल lid.176.bin प्रति दस्तावेज़ वर्ग के लिए, केवल लक्ष्य भाषा को बनाए रखें।

**质量过滤（Quality filtering）：**फ़लकन उपयोग की गई रिफाइन वेब डेटासेट में उलझन के आधार पर प्रयोग किया गया हैः विकिपीडिया पर प्रशिक्षण लघु भाषा मॉडल, पुनः प्रत्येक दस्तावेज़ को विभाजित करना।

**去重（Deduplication）：**यह सबसे बड़ा प्रभाव एकल सफाई चरणों में से एक है। कॉमन क्रॉल में कई दोहराव पृष्ठ हैं, जैसे कानून निः शुल्क घोषणा, कुकी टिप्स और सेवा अनुच्छेद।

**移除个人可识别信息（PII）：**समाहित姓名、电子邮箱、电话号码、社会保障号码──对结构化 PII 使用正则表达式检测,对上下文中的姓名使用命名实体识别(Name Entity Recognition,NER) मॉडल──

### उपयोग MinHash 去重(MinHash के साथ दुरुपयोग)

精确去重很简单: प्रत्येक दस्तावेज़ पर गणना哈希,删除重复项──但真正棘手是近似重复──同一新闻文章的两个副本,周围广告略有不同,就属于近似重复──内容 95% समान,但字节不一致──

最小哈希(MinHash)加局部敏感哈希(स्थानीयता-संवेदनशील हैशिंग,LSH) यह समस्या को उच्च प्रभाव से हल कर सकता है──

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

सोचो जैसेः

1. **切片（Shingling）：**把每份文档转换成 n 元组(n-gram)集合,例如单词或字符的 5 元组──"त्वरित ब्राउन फॉक्स" 采用 3 词切片时变成 {"त्वरित ब्राउन", "त्वरित ब्राउन फॉक्स"}──

2. **最小哈希（MinHash）：**प्रत्येक दस्तावेज़ के टुकड़े के संग्रह के लिए गणना k 个哈希值── प्रत्येक मूल्य किसी अलग哈希 फ़ंक्शन के तहत सभी टुकड़ों का न्यूनतम哈希── इससे तय किया गया है  हस्ताक्षर, जो किसी भी दस्तावेज़ के किसी भी दो टुकड़ों की जैकार्ड समानता के लिए उपयोग किया जाता है) 

3. **局部敏感哈希（LSH）：**根据MinHash 签名的分带(Band) 将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**प्रत्येक उम्मीदवार के लिए गणना सटीक याकल समानता  से अधिक, आमतौर पर 0.8, एक प्रति को हटा दिया जाता है 

लामा 团队 रिपोर्ट में, लगभग 38% वेब पेज डेटा को पुनः हटा दिया गया है।

### 序列打包(अनुक्रम पैकिंग)

模型 requires fixed length input sequence, लेकिन दस्तावेज़ की लंबाई अलग-अलग है।

 सरल प्रथा यह है कि प्रत्येक दस्तावेज़ को अधिकतम क्रम लंबाई तक भरा जाए, लेकिन यह सीखने के लिए असहाय शब्द भरने वाले वॉल्यूम पर भारी मात्रा में गणना की बर्बादी होगी

बेहतर तरीका यह है कि कई दस्तावेजों को एक क्रम में पैक करके क्रम में समाप्त शब्दों के विभाजन में रखा जाए। उदाहरण के लिए, एक 2048 शब्द की क्रम में तीन लघु दस्तावेज हो सकते हैं, मध्य में [EOS] शब्द के कनेक्शन में।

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

ध्यान ध्यान ध्यान को सही ढंग से सेट करना चाहिए। एक ही打包序列 में,文档 A के शब्द元不应关订档 B के शब्द元, यह अलग-अलग खंडों के लिए आवश्यक है।

长文档会被截断,或在序列边界切块──切分位置很重要:句子中切开,会迫使模型看到不完整的意思── कुछ धारावाहिकों में यथासंभव 切分点对齐到段落或句子边界──

### चिंचिला 缩放定律 (चिंचिला स्केलिंग कानून)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $C$,以浮点运算次数(फ्लोटिंग-पॉइंट ऑपरेशंस,FLOPs) मापने, सर्वोत्तम मॉडल आकार $N$और डेटा संग्रह आकार $D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

实际意义是, मॉडल आकार डेटा संग्रह के आकार के अनुपात में बड़े पैमाने पर विस्तार करना चाहिए।

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

Llama 3 有意不遵循Chinchilla 定律── Meta 发现,在更多数据上超额训练,远超计算最佳比例,可以得到更适合推理 (उल्लेख) के मॉडल──额外训练成本只支付一次,而小模型后的服务成本始终低── इसे कभी-कभी 推理最佳推理 (उल्लेख) -उत्तम) संकुचन विधि कहा जाता है, जो 2024 से उद्योग मानक बन जाएगा──

```figure
l5-data-pipeline
```

## 动手实现(यह निर्माण)

### 步骤 1:文本清洗(चरण 1: पाठ सफाई)

हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट हट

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

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特殊字符比例高) और过短的存储根页面── केवल इन तीनों जांचों से, वेब पेज से निकाले जाने वाले परिणामों में बड़ी मात्रा में कचरा―

### 步骤 2: MinHash 去重(चरण 2: MinHash घटाव)

शून्य से प्राप्त MinHash, कोई बाहरी भंडार की आवश्यकता नहीं, केवल उपयोग `hashlib`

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

`num_hashes=128`和 `bands=16`控制精确率和召回率 (→ सटीक-召回率) का वजन──哈希越多,相似度估计越准;分带越多,召回率越高,能找到更多重复项,但误报也更多──

### 步骤 3:分词与序列打包(चरण 3: टोकन और पैक अनुक्रम)

शुद्धीकरण के बाद के पाठ分词, पुनः打包 प्रशिक्षण के लिए आवश्यक निश्चित क्रम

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

### 步骤 4: प्रशिक्षण डेटा लोडर (Step 4: Training DataLoader)

产出随机化打包序列批次,供训练循环消费──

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

### 步骤 5: डेटा集统计(स्टेप 5: डेटासेट सांख्यिकी)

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

压缩比(压缩比率) वर्णन分词器在该语料上的效率──英文通常为每词元约3-4字符缩写──如果只有1.5字符,说明分词器拆过细;如果达到8以上,说明学到了高度领域化的合并──

序列利用率 (序列利用率) का अर्थ है कि क्रम में वास्तविक डेटा और भरने का अनुपात 序列 में भरा हुआ डेटा का अनुपात  से कम 90% है।

## 实际应用(इसे उपयोग करें)

### तुलना करें (HuggingFace डेटासेट के साथ तुलना करें)

通过 HuggingFace के डेटासेट 库加载同语料,比较流水线速度──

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

HuggingFace 流水线底层 उपयोग Rust 分词器, और 4 个核心上并行处理──纯 Python 流水线会慢10-50倍── यही कारण है कि उत्पादन टीम का उपयोग编译型分词器: एल्गोरिदम समान है, अंतर है भाषा को लागू करना──

## 交付成果(जहाज यह)

इस कोर्स में एक प्रयोगात्मक भाषा मॉडल का प्रयोग किया गया है।`outputs/prompt-data-quality-checker.md`

## 练习(अनुশীলन)

1. **简单：**इस सरल प्रवर्तन विधि का प्रयोग करें, भाषा परीक्षण में शामिल हों।
2. **中等：**मिन्हश के अलावा, SHA-256 का पुनः उपयोग करके सटीक पुनः प्राप्ति करें।
3. **困难：**                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  परिवर्तन हमारे डेटा आकार के बारे में समझ के बारे में लेख
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- 如何将普通爬行 过成高质量数据
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- लामा 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- क्यों वजन आप कल्पना से अधिक महत्वपूर्ण है
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- मूल MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)-- 15.6T 词元、数据混合比例、过流水线
