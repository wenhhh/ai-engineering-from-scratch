# 预训练数据流水线(خطوط أنابيب البيانات للتدريب المسبق)

> النموذج هو مرآة، أنت تعطيه ما هو البيانات، فإنه يظهر ما هو.

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 10，第 01-02 课（分词器、构建分词器）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 构建流式数据流水线(مدخن البيانات التدفقية) ، على نطاق التبغ 文本分词、切块、打乱和组批,而无需全部加载到内存
- 实现真实预训练(مقبل التدريب) 流水线使用的数据质量过器,包括去重、语言检测和内容过
- 创建定长训练序列,正确设置注意力掩码(عناية قناع)并处理文档边界
- 剖析流水线吞吐量, ضمان بياناتحميل (DataLoader) تتبع على المعالج الرسمي (GPU)

## مشكلة (المشكلة)

لديك بالفعل جهاز تعريف المعلومات، الآن تحتاج إلى بيانات

ليس مجموعة بيانات، ولا هي ملف CSV، بل هي مقالة طبقة TB: أنهى التنظيف، والثقل، والجودة، والفصلات لترتيبات طويلة، والإرسال مرة أخرى، والسرعة التي يجب أن تكون سريعة حتى تتيح لك مجموعة بيانات 8 جي بي يو من عدم الانتظار للكتلة التالية.

العديد من الناس يعتقدون أن المفتاح في تدريب نموذج اللغة الكبيرة (LLM) هو نموذج النموذج، في الواقع لم يكن كذلك.

ورقة Chinchilla في DeepMind قدمت وصفًا دقيقًا لهذا. يوجد نسبة أفضل بين ميزانية الحساب المحددة، والمعايير النموذجية وعدد الكلمات التدريبية. تشينشيلا أظهرت أن تدريب معظم النماذج في عام 2022 غير مكتسب بشكل كبير: مقارنة مع حجم البيانات التي يراهما، فإن العناصر هي الكثير.

نموذج تعلّم هو اللغة أم الضوضاء.

## مفهوم (المفهوم)

### 数据来自哪里(من أين تأتي البيانات)

جميع النماذج الكبرى اللغوية تستخدم تدريبات بيانات مختلطة. معظم المختبرات تحافظ على التقسيمات المحددة، ولكن المعلومات المعروفة كافية لتعريف هذه الفئات.

| 来源 | 规模 | 质量 | 使用模型 |
|--------|------|---------|---------|
| Common Crawl | 原始数据 ~250 TB | 低，需要大量过滤 | GPT-3、Llama、多数开放模型 |
| Wikipedia | ~20 GB | 高 | 所有主流大语言模型 |
| GitHub 代码 | ~1 TB+ | 中，重复和无用代码很多 | StarCoder, CodeLlama, DeepSeek-Coder |
| 图书（BookCorpus、Pile） | ~100 GB | 高 | GPT-2、GPT-3、早期模型 |
| 学术论文（arXiv、S2ORC） | ~100 GB | 科学、技术、工程、数学（Science, Technology, Engineering, Mathematics，STEM）领域质量高 | Llama, Galactica |
| StackOverflow、Reddit | ~100 GB | 中 | Llama, Falcon |
| 精选网页（C4、RefinedWeb） | ~5 TB | 中高，已预过滤 | T5, Falcon |

إلاما 3  الإفصاح عن بيانات النسبة حوالي: 50%  صفحات البيانات  25%  رمز  13%  كتب وتقرير علمي  8%  اعداد و شمار  4%                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

مثال ومجموعة مهمة أيضا ً. النسخة البيانات كثيرة جداً، والنموذج يتعلق فقط بالردود؛ والرقم قليل جداً، لا يتم البرمجة؛ والرياضيات قليل جداً، عملية التفكير.

### 数据清洗(نظافة البيانات)

البيانات الصفحة المبدئية هي:

- HTML 标签 و JavaScript
- 模板化页眉、页脚、导航菜单
- 重复页面، بما في ذلك كامل重复 و تقريب重复
- المحتوى القمامة التي يولدها الجهاز
- 个人可识别信息(المعلومات الشخصية المحددة، PII)
- 低质量文本,如关键词列表、搜索引擎优化(搜索引擎优化,SEO)
- تم ترميمها إلى محتوى غير مكتوب

清洗不是 خيار الخطوات. انها تحدد النموذج الذي ينتجها هو连贯段落, أو 杂商品列表的HTML 标签.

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

كل خطوة لتخلص من نوع من الضجيج:

**去除 HTML：**删除所有标记, فقط الاحتفاظ可见文本──`trafilatura`أو`readability`等库会提取文章正文,丢弃导航、广告和模板内容──

**语言检测（Language detection）：**استخدام fastText 语言识别模型 lid.176.bin لكل فئة من المستندات، فقط الحفاظ على لغة المقصودة.

**质量过滤（Quality filtering）：**هناك جزء مفيد من الفلكون استخدام RafinedWeb اعدادوشم تتخذ على أساس حيرة: في ويكيبيديا على تدريب نموذج لغة صغيرة، وإعادة إعطاء كل ملف على الفصل.

**去重（Deduplication）：**هذا هو أكبر تأثير على خطوات التنظيف الوحيدة. التصفح المشترك لديه الكثير من الصفحات المتكررة، مثل قانون الحرية الإعلانات.

**移除个人可识别信息（PII）：**تشمل اسم اسمك، إلكترونية البريد الإلكتروني، رقم الهاتف، رقم ضمان الاجتماع، على PII المهيكلة استخدام الاختبار العادي، على اسم اسم في الصفحة التالية استخدام اسم الكيانات التعرف على اسم الكيان، NER) نموذج.

### استخدام MinHash 去重(تكرار مع MinHash)

精确去重很简单: للنقطة الواحدة من المستندات حسابها哈希, حذف重复项── ولكن الصعب الحقيقي هو تقارب重复── النسخين من نفس المقالة الإخبارية، والإعلانات المحيطة بها مختلفة قليلاً، فإنها تنتمي إلى تقارب重复── المحتوى 95% مماثلة، ولكن الفقرات الفردية لا تتوافق──

最小哈希(MinHash)加局部敏感哈希(حساسة المحلية الهاشين،LSH) يمكن أن يكون高效 حل هذه المشكلة.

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

فكرت:

1. **切片（Shingling）：**把每份文档转换成 n 元组(n-gram)集合,例如单词或字符的 5 元组──"الربوس البني السريع" 采用 3 词切片时变成 {"الربوس البني السريع"، "الربوس البني السريع"}──

2. **最小哈希（MinHash）：**لجميع مجموعات الملفات من الملفات الحساب k 个哈希值. كل قيمة هي الحد الأدنى من جميع الملفات تحت وظيفة مختلفة. من هنا تحصل على توقيع طويلا، للاستخدام على نحو شبه شباهة أي من الملفات من جاكارد شباهة)

3. **局部敏感哈希（LSH）：**根据 MinHash 签名的分带(Band) 将文档分桶──同桶文档是候选近似重复项──这样无需比较所有文档对,只比较候选项──

4. **验证：**لكل مرشح على حسابات دقيقة مثل الـ Yakkal                                                                                                                                                                                                                                                         

في تقرير لاما، تم حذف حوالي 38٪ من بيانات الصفحات عبر الإنترنت من خلال إعادة التنظيم.

### 序列打包(تسلسل إغلاظ)

模型要求定长输入序列, ولكن طول الملفات يختلف.

الممارسة البسيطة هي ملء كل مستند إلى أقصى طول تسلسل، ولكن هذا سوف يضيع الكثير من الحسابات على تعبئة الكلمات التي لا تساعد على التعلم.

أفضل ممارسة هي وضع العديد من الملفات في سلسلة واحدة، باستخدام سلسلة نهاية الكلمات من الفصل. على سبيل المثال، 2048 词元序列可能包含三份短文档, وسط باستخدام [EOS] 词元连接──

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

يجب أن يتم وضع الكلمات في نفس صف التعبئة، في المقال A، والكلمات في المقال B، وهذا يتطلب تقسيم الكلمات في الحافة.

长文档会被截断,或在序列边界切块──切分位置很重要:在句子中切开,会迫使模型看到不完整的意思──一些流水线会尽可能切分点对齐到段落或句子边界──

### تشينشيلا 缩放定律 ((قانون تراكم تشينشيلا)

 لـ الميزانية المحددة$C$،以浮点运算次数 ((عمليات نقطة عائمة،FLOPs) قياس،$N$و حجم المجموعة$D$满足:

```math
\begin{aligned}
N_{\text{opt}} &\sim C^{0.5} \\
D_{\text{opt}} &\sim C^{0.5}
\end{aligned}
```

المقصود الحقيقي هو أن حجم النموذج يتراوح مع حجم المجموعة البيانية تقريباً بنسبة توسيعها.

| 模型 | 参数量 | 训练词元数 | 是否符合 Chinchilla 最优配置？ |
|-------|-----------|----------------|-------------------|
| GPT-3 | 175B | 300B | 否，训练量不足 3-4 倍 |
| Chinchilla | 70B | 1.4T | 是，按此设计 |
| Llama 2 | 70B | 2T | 有意超额训练 |
| Llama 3 | 70B | 15T | 大幅超额训练 |

لا يلتزم مع قانون تشينشيلا. اكتشف الميثا أن أفضل نسبة من التدريبات المفرطة على المزيد من البيانات، يمكن الحصول على نموذج أكثر ملاءمة للتدريب.

```figure
l5-data-pipeline
```

## 动手实现(بنيها)

### 步骤 1:文本清洗(خطوة 1: تنظيف النص)

إزالة HTML 规范空白 删除除非文本内容──我们使用公共领域文本项目 Gutenberg 作为小型语料──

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

质量过器会捕获SEO 垃圾内容(全大写) 机器生成噪音(特征字符比例高) و过短的存储根页面──

### 步骤 2: MinHash 去重(خطوة 2: منخفضة مقياسات منخفضة)

من التحقق من MinHash، لا حاجة إلى مخزن خارجي، فقط استخدام `hashlib`.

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

`num_hashes=128`和 `bands=16`控制精确率和召回率(Precision-recall) الوزن.

### 步骤 3:分词与序列打包(خطوة 3: تعريف وتعبئة التسلسلات)

لتنظيف  بعد الوزن , إعادة التعبئة لتربية المطلوبة للتدريب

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

### الخطوة 4: تدريب البيانات

產出隨機化打包序列批次,供训循环消费──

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

### الخطوة 5: اعداد و شمار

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

压缩比(压缩比率)说明分词器在该语料上的效率──英文通常压缩为每词元约3-4字符──如果只有1.5字符,说明分词器拆过细;如果达到8以上,说明学到了高度领域化的合并──

序列利用率 (استخدام الترتيب) يعبر عن مدى استخدام البيانات الحقيقية في الترتيبات مع الملفات المملوءة. أقل من 90٪

## 实际应用(استعمل ذلك)

### مع مجموعات بيانات HuggingFace تقارير

通過 HuggingFace المجموعات البيانية 库 load the same语料,比较流水线速度──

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

HuggingFace 流水线底层使用Rust 分词器,并行处理四个核心上并行处理──纯 پایتون 流水线会慢10-50倍──这就是生产团队使用编译型分词器的原因:算法相同,区别是实现语言──

## 交付成果(شحن ذلك)

هذا المقال يقدم لك كتابة لتجربة وتجربة النموذج التدريبية لللغة`outputs/prompt-data-quality-checker.md`.

## 练习(تمارين)

1. **简单：**استخدام الكلمات المجمعة تحليل هذه الطريقة البسيطة، للنظافة التدفقات المياه加入语言检测── فقط الحفاظ على المستندات الإنجليزية،统计删除多少文档──
2. **中等：**إضافة إلى MinHash 近似去重外، إعادة استخدام SHA-256 哈希 لتحقيق الرداد الدقيق.
3. **困难：**构建基于困惑度的质量过器──在维基百科文本上训练小型二元语言模型 (Bigram language model) ، حسب困惑度 للفقرات المختلفة، حذف 20% من أسوأ الجودة── مقارنة باستخدام过 و未过

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Hoffmann 等，2022：《训练计算最优的大语言模型》（Chinchilla）](https://arxiv.org/abs/2203.15556)--  تغيير فهمنا لدرجة البيانات
- [Penedo 等，2023：《面向 Falcon 大语言模型的 RefinedWeb 数据集》](https://arxiv.org/abs/2306.01116)-- كيف يمكن لـ "Commons Crawl" أن يصبح "高质量数据"
- [Touvron 等，2023：《Llama 2：开放基础模型与微调聊天模型》](https://arxiv.org/abs/2307.09288)-- إلاما 2 数据流水线细节
- [Lee 等，2022：《训练数据去重让语言模型更好》](https://arxiv.org/abs/2107.06499)- لماذا الوزن أكثر أهمية مما تتخيل
- [Broder，1997：《论文档的相似性与包含关系》](https://ieeexplore.ieee.org/document/666900)-- الأصلي من MinHash 论文
- [Meta，2024：《Llama 3 技术报告》](https://arxiv.org/abs/2407.21783)-- 15.6T 词元、数据混合比例、过流水线
