# 检索增强生成(पुनर्प्राप्त-वृद्धि पीढ़ी,RAG)

> LLM  जानता है कि प्रशिक्षण की समाप्ति तिथि से पहले सब कुछ, लेकिन आपकी कंपनी के दस्तावेज  कोड पुस्तकालय या पिछले सप्ताह की बैठक रिकॉर्ड को नहीं जानता है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-05 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 5 · 23(RAG 分块策略,Chunking Strategies for RAG) 介绍六种分块算法及各自优势场景──阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive) 介绍嵌入器选择──阶段 11 · 07(高级 RAG,Advanced RAG) 介绍混合搜索、重排序和查询变换──

## 学习目标 (शिक्षा उद्देश्य)

- 构建完整RAG 流水线:文档加载、分块、嵌入、向量存储、检索和生成
- उपयोग सही ढंग से स्थापित करें सूचकांक के द्रव्यमान डेटाबेस (ChromaDB、FAISS या Pinecone)
-  ज्ञान आधारित अनुप्रयोगों का वर्णन करें कि आरएजी का उपयोग क्यों करना है, न कि लघु विनियमन (cost, time efficiency, source attribution)
- प्रयोग जाँच सूचक (असत्यता)  सटीकता दर (असत्यता)  पुनरावृत्ति दर (असत्यता)  आदान-प्रदान सूचक (आधार)  प्रासंगिकता (सटीकता)  प्रासंगिकता (सटीकता)  आदान-प्रदान सूचक (सटीकता)  आदान-प्रदान सूचक (सटीकता)  प्रासंगिकता (सटीकता)  आदान-प्रदान सूचक (सटीकता)  प्रासंगिकता (सटीकता)  आदान-प्रदान सूचक (सटीकता)  आदान-प्रदान सूचक) 

## 问题(प्रश्न)

आप के लिए कंपनी निर्माण चैट मशीनों. ग्राहक प्रश्न  उद्यम पैकेज की वापसी नीति क्या है?LLM  उत्तर दिया है कि विशिष्ट SaaS  वापसी नीति की सामान्य स्थिति  वास्तविक नीति 200 पृष्ठों के अंदर एक विकि में मौजूद है, जो बताता है कि उद्यम ग्राहक 60 दिन खिड़की है, अनुपात पर वापसी कर सकते हैं LLM इस दस्तावेज़ को नहीं देखा है, प्रशिक्षण में नहीं है कि क्या पता नहीं है 

微调(फाइन-ट्यूनिंग) एक प्रकार का एक कार्यक्रम हैः आंतरिक दस्तावेज प्रशिक्षण LLM, पुनः तैनाती अद्यतन मॉडल── यह प्रभावी है, लेकिन समस्या गंभीर हैः गणना लागत की आवश्यकता है हजारों डॉलर; दस्तावेज एक परिवर्तन, मॉडल बस समय पर है; आप नहीं जानते मॉडल किस स्रोत का हवाला दिया है;

➡️ एक और उपाय RAG है। मॉडल को अपरिवर्तित रखें, जब समस्या आती है, तो दस्तावेज़ संग्रह में संबंधित खंडों को खोजें, टिप्पणियों में दिए गए प्रश्नों को चिपकाएं, इससे पहले कि मॉडल इन खंडों का उपयोग करके निम्नलिखित उत्तर दें।

## 概念(कन्सेप्ट)

### RAG 模式(RAG पैटर्न)

 संपूर्ण मोड को चार चरणों में बान्धया जा सकता हैः

```mermaid
graph LR
    Q["用户查询"] --> R["检索"]
    R --> A["增强提示词"]
    A --> G["生成"]
    G --> Ans["答案"]

    subgraph "检索（Retrieve）"
        R --> Embed["嵌入查询"]
        Embed --> Search["搜索向量存储"]
        Search --> TopK["返回 top-k 块"]
    end

    subgraph "增强（Augment）"
        TopK --> Format["将块格式化为提示词"]
        Format --> Combine["与用户问题组合"]
    end

    subgraph "生成（Generate）"
        Combine --> LLM["LLM 生成答案"]
        LLM --> Cite["答案以检索文档为依据"]
    end
```

查询 -> 检索 -> 增强提示词 -> 生成── प्रत्येक RAG 系统都遵循此模式──生产 RAG 系统的区别在各步细节:如何分块、如何嵌入、如何搜索,以及如何构建提示词──

### RAG क्यों优于微调(क्यों RAG बेहतर है ठीक-ट्यूनिंग)

| 考量 | 微调（Fine-tuning） | RAG |
|---------|------------|-----|
| 成本 | 每次训练 $1,000-$100,000+ | 每次查询 $0.01-$0.10（嵌入 + LLM） |
| 时效性 | 重新训练前一直过时 | 文档重建索引，几分钟即可更新 |
| 可审计性 | 无法追溯答案来源 | 可展示精确检索段落 |
| 幻觉（Hallucination） | 仍可随意产生幻觉 | 以检索文档为依据 |
| 数据隐私 | 训练数据固化进权重 | 文档留在你的向量存储中 |

微调永久改变模型权重,RAG 临时改变模型上下文──大多数应用需要是临时上下文──

微调占优 की एक स्थिति यह है कि मॉडल को केवल टिप्पणियों पर ही अपनाया जाना चाहिए, जो कि विशिष्ट शैली, भाषा या विचार के लिए संभव नहीं हैं।

### 嵌入模型(इम्बेडिंग मॉडल)

嵌入(Embedding) मॉडल पाठ को 密向量 में परिवर्तित करेगा──相似文本在高维空间中产生相近向量──如何重置密码?和我需要修改密码虽然共有词较少,但向量几乎相同──猫坐在子上则产生很不同的向量──

常见嵌入模型(2026年阵容,完整分析见阶段 5 · 22):

| 模型 | 维度 | 提供商 | 说明 |
|-------|-----------|----------|-------|
| text-embedding-3-small | 1536（套娃，Matryoshka） | OpenAI | 多数场景中性价比最佳 |
| text-embedding-3-large | 3072（套娃） | OpenAI | 准确率更高，可截断至 256/512/1024 |
| Gemini Embedding 2 | 3072（套娃） | Google | MTEB 检索领先；8K 上下文 |
| voyage-4 | 1024/2048（套娃） | Voyage AI | 领域变体（代码、金融、法律） |
| Cohere embed-v4 | 1024（套娃） | Cohere | 多语言能力强，128K 上下文 |
| BGE-M3 | 1024（稠密 + 稀疏 + ColBERT） | BAAI（开放权重） | 一个模型提供三种视图 |
| Qwen3-Embedding | 4096（套娃） | Alibaba（开放权重） | 开放权重模型检索分数领先 |
| all-MiniLM-L6-v2 | 384 | 开放权重（Sentence Transformers） | 原型基线 |

यह इसलिए नहीं है क्योंकि उत्पादन प्रणाली TF-IDF का उपयोग करती है, बल्कि अवधारणा को विशिष्ट बनाने के लिएः इनपुट पाठ, आउटपुट पाठ, समान पाठ उत्पन्न करने के लिए समान पाठ।

### 向量相似度 (वेक्टर समानता)

 दो आयामों को निर्धारित करने के लिए, समानता का माप कैसे करें?

**余弦相似度（Cosine similarity）**: 两向量角的余弦,范围从 -1(相反) to 1(相同) ・忽略模长,只关注方向,是RAG 默认选择。

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**:原始内积──模长更大的向量得分更高──模长携带信息时有用(更长文档可能更相关) ⋅

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**L2 欧氏距离（Euclidean distance）**: द्रव्यमान अंतरिक्ष में सीधी रेखा दूरी── दूरी से अधिक से अधिक समान, आकार के अंतर के प्रति संवेदनशील──

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

余弦相似度 एक मानक विधि है। यह एकीकरण के अनुसार है, इसलिए विभिन्न लंबाई के दस्तावेजों को अच्छी तरह से संभाल सकता है।

### 分块策略(चक्रण रणनीतियाँ)

文档太长,不适合嵌入单向量为50页 PDF可能因为包含数十个主题而产生糟糕嵌入――因此应将文档分块,分别嵌入――

**固定大小分块（Fixed-size chunking）**: प्रत्येक N 词元切分,简单且可预测──512 词元块、50 词元重叠 का अर्थ है 1 块为词元 0-511, 2 块为词元 0-511, 2 块为 462-973,以此类推──重叠确保不会在不合适边界截断句子──

**语义分块（Semantic chunking）**: प्राकृतिक सीमा में सेगमेंट, जैसे कि段落、章節 या मार्कडाउन 标题── प्रत्येक खंड एक से अधिक जटिल है, लेकिन परिणाम बेहतर है──

**递归分块（Recursive chunking）**:先尝试最大边界(章节标题) ・章节仍太大时,按段落边界切分;段落仍太大时,按句子边界切分── यह LangChain RecursiveCharacterTextSplitter का तरीका है, अभ्यास में अच्छा असर है。

块大小 लोगों की कल्पना से अधिक महत्वपूर्ण हैः

- 太小(64-128 词元): प्रति ब्लॉक कमी上下文──它上季度增长 15%若不知它指什么,就没有意义──
- 太大(2048+ 词元): प्रत्येक खंड में कई विषय शामिल हैं, दुर्लभ释相关性── खोज राजस्व डेटा, लेकिन केवल 10% 讲营收、90% 讲人数块──
- 适宜范围(256-512 词元):上下文足够自足,内容也足够聚焦、相关。

多数生产 RAG 系统使用 256-512 词元块、50 词元重叠── नृवंशविज्ञान के RAG 指南推此范围──

### 向量数据库(वेक्टर डेटाबेस)

 प्राप्त करने के बाद, भंडारण और खोज करने की आवश्यकता है उन्हें जहां  विकल्पः

| 数据库 | 类型 | 最适合 |
|----------|------|----------|
| FAISS | 库（进程内） | 原型、中小数据集 |
| Chroma | 轻量数据库 | 本地开发、小规模部署 |
| Pinecone | 托管服务 | 无运维负担的生产环境 |
| Weaviate | 开源数据库 | 自托管生产 |
| pgvector | Postgres 扩展 | 已使用 Postgres |
| Qdrant | 开源数据库 | 高性能自托管 |

इस कक्षा में एक सरल इनमेज वेक्टर स्टोरेज का निर्माण किया गया है, वेक्टर को सूची में रखा गया है, एक हिंसक वाइर्ड समानता खोज की गई है। यह FAISS के 平 सूचकांक के बराबर है, संभवतः 100,000 वेक्टरों तक के लिए धीमा होने लग सकता है।

### 完整流水线(पूरी पाइपलाइन)

```mermaid
graph TD
    subgraph "索引构建（Indexing，离线）"
        D["文档"] --> C["分块"]
        C --> E["嵌入每个块"]
        E --> S["存储向量 + 文本"]
    end

    subgraph "查询（Querying，在线）"
        Q["用户查询"] --> QE["嵌入查询"]
        QE --> VS["向量搜索（top-k）"]
        VS --> P["用块构建提示词"]
        P --> LLM["LLM 生成答案"]
    end

    S -.->|"同一向量空间"| VS
```

अनुक्रमणिका चरण प्रति दस्तावेज़ एक बार चलती है, प्रत्येक उपयोगकर्ता अनुरोध पर एक प्रश्न चरण चलती है। उत्पादन में, अनुक्रमणिका को लाखों दस्तावेजों को संसाधित करने के लिए कुछ घंटों की आवश्यकता हो सकती है, प्रश्न को एक सेकंड में जवाब देना चाहिए।

### 实际数值(असली संख्याएँ)

多数生产 RAG 系统 इन तत्वों का उपयोग करते हुएः

- हर बार पूछताछ जांच**k = 5 至 10**个块
- **块大小 = 256 至 512 词元**,重叠 50 词元
- **上下文预算**: प्रति प्रश्न प्रश्न प्रश्न सामग्री 2,500-5,000 词元 है
- **完整提示词**: लगभग 8,000-16,000 词元(系统提示词 + 检索块 + 对话历史 + 用户查询)
- **嵌入维度**:  मॉडल व त ् ा ा ा ा ा ा ा ा ा ा 384-3072
- **索引吞吐量**: एपीआई का उपयोग 嵌入时, प्रति सेकंड 100-1,000 份文档
- **查询延迟**: 50-200ms का परीक्षण, 500-3000ms का उत्पादन

```figure
rag-chunking
```

## 动手实现(यह निर्माण)

### 第 1 步:文档分块(चरण 1: दस्तावेज़ चकनाचूर)

```python
def chunk_text(text, chunk_size=200, overlap=50):
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks
```

### 第 2 步:TF-IDF 嵌入(चरण 2:TF-IDF एम्बेडमेंट)

हम सरल सम्मिलित फ़ंक्शनों का निर्माण करते हैं। शब्द-अधिकतर शब्द-अंतर-संकेत आवृत्ति (TF-IDF) न कि तंत्रिका सम्मिलित होते हैं, लेकिन पाठ को महत्वपूर्ण शब्दों की मात्रा में परिवर्तित कर सकते हैं।

```python
import math
from collections import Counter

def build_vocabulary(documents):
    vocab = set()
    for doc in documents:
        vocab.update(doc.lower().split())
    return sorted(vocab)

def compute_tf(text, vocab):
    words = text.lower().split()
    count = Counter(words)
    total = len(words)
    return [count.get(word, 0) / total for word in vocab]

def compute_idf(documents, vocab):
    n = len(documents)
    idf = []
    for word in vocab:
        doc_count = sum(1 for doc in documents if word in doc.lower().split())
        idf.append(math.log((n + 1) / (doc_count + 1)) + 1)
    return idf

def tfidf_embed(text, vocab, idf):
    tf = compute_tf(text, vocab)
    return [t * i for t, i in zip(tf, idf)]
```

### 第 3 步:余弦相似度搜索(चरण 3: कॉसिन समानता खोज)

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)

def search(query_embedding, stored_embeddings, top_k=5):
    scores = []
    for i, emb in enumerate(stored_embeddings):
        sim = cosine_similarity(query_embedding, emb)
        scores.append((i, sim))
    scores.sort(key=lambda x: x[1], reverse=True)
    return scores[:top_k]
```

### 第 4 步:提示词构建(चरण 4: शीघ्र निर्माण)

आरएजी में  प्रवर्धन  इस पर होता है                                                                                                                                                                                                                                                       

```python
def build_rag_prompt(query, retrieved_chunks):
    context = "\n\n---\n\n".join(
        f"[Source {i+1}]\n{chunk}"
        for i, chunk in enumerate(retrieved_chunks)
    )
    return f"""Answer the question based ONLY on the following context.
If the context doesn't contain enough information, say "I don't have enough information to answer that."

Context:
{context}

Question: {query}

Answer:"""
```

### 第 5 步:完整RAG 流水线(चरण 5: पूर्ण RAG पाइपलाइन)

```python
class RAGPipeline:
    def __init__(self):
        self.chunks = []
        self.embeddings = []
        self.vocab = []
        self.idf = []

    def index(self, documents):
        all_chunks = []
        for doc in documents:
            all_chunks.extend(chunk_text(doc))
        self.chunks = all_chunks
        self.vocab = build_vocabulary(all_chunks)
        self.idf = compute_idf(all_chunks, self.vocab)
        self.embeddings = [
            tfidf_embed(chunk, self.vocab, self.idf)
            for chunk in all_chunks
        ]

    def query(self, question, top_k=5):
        query_emb = tfidf_embed(question, self.vocab, self.idf)
        results = search(query_emb, self.embeddings, top_k)
        retrieved = [(self.chunks[i], score) for i, score in results]
        prompt = build_rag_prompt(
            question, [chunk for chunk, _ in retrieved]
        )
        return prompt, retrieved
```

### 第 6 步:生成(模拟)

उत्पादन वातावरण में, यहाँ LLM API को प्रयोग किया जाता है।

```python
def simple_generate(prompt, retrieved_chunks):
    query_words = set(prompt.lower().split("question:")[-1].split())
    best_sentence = ""
    best_score = 0
    for chunk in retrieved_chunks:
        for sentence in chunk.split("."):
            sentence = sentence.strip()
            if not sentence:
                continue
            words = set(sentence.lower().split())
            overlap = len(query_words & words)
            if overlap > best_score:
                best_score = overlap
                best_sentence = sentence
    return best_sentence if best_sentence else "I don't have enough information."
```

## 实际应用(इसे उपयोग करें)

接入真实嵌入模型和LLM, कोड लगभग अपरिवर्तितः

```python
from openai import OpenAI

client = OpenAI()

def embed(text):
    response = client.embeddings.create(
        model="text-embedding-3-small",
        input=text
    )
    return response.data[0].embedding

def generate(prompt):
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )
    return response.choices[0].message.content
```

या प्रयोग मानवः

```python
import anthropic

client = anthropic.Anthropic()

def generate(prompt):
    response = client.messages.create(
        model="claude-sonnet-5",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}]
    )
    return response.content[0].text
```

流水线相同, बस बस एम्बेड फ़ंक्शन और जनरेशन फ़ंक्शन को बदलना है── चाहे कोई भी मॉडल, जांच तर्क、分块和提示词构建都一致──

ढ़ेर मात्रा भंडारण की आवश्यकता होने पर, औपचारिक मात्रा डेटाबेस के साथ बदला हिंसा खोजः

```python
import chromadb

client = chromadb.Client()
collection = client.create_collection("my_docs")

collection.add(
    documents=chunks,
    ids=[f"chunk_{i}" for i in range(len(chunks))]
)

results = collection.query(
    query_texts=["What is the refund policy?"],
    n_results=5
)
```

Chroma में आंतरिक प्रसंस्करण में एम्बेड किया गया है, सभी MiniLM-L6-v2 के साथ डिफ़ॉल्ट रूप से, यह अपने स्वयं के डेटाबेस में भंडारण करेगा।

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-rag-architect.md`: विशिष्ट उपयोग के लिए दृश्य डिजाइन RAG 系统的提示词
- `outputs/skill-rag-pipeline.md`: आरएजी 流水线 के कौशल को सिखाने और तैनात करने के लिए

## 练习(अनुশীলन)

1.                                                                                                                                                                                                                                                               

2. 块大小实验: एक ही दस्तावेज़ संग्रह में 50、100、200、500 शब्द प्रयास करें। प्रत्येक बड़े काम में एक ही 5 प्रश्न पूछे जाते हैं, आंकड़े में शीर्ष 3 में से कितने बार संबंधित खंडों को वापस लौटाएं, जांच गुणवत्ता का सर्वोत्तम दायरा खोजें।

3.  प्रत्येक खंड में डेटा जोड़ा गया है  स्रोत文档名称、块位置)  संशोधन提示词模板,加入来源归属,使 LLM 引用来源──

4. 实现简单评估:给定10个问题答对,将每一个问题送进RAG流水线,测量检索块中含答案的百分比――这是前 k项检索召回率――

5. 构建对话感知 RAG 流水线:保留近期 3次交互历史,与检索块一起放进提示词──使用追问测试,例如问价后继续问企业版?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| RAG | “读你文档的 AI” | 检索相关文档，粘贴进提示词，并以这些文档为依据生成答案 |
| 嵌入（Embedding） | “文本转数字” | 文本的稠密向量表示，相似含义产生相似向量 |
| 向量数据库（Vector database） | “AI 搜索引擎” | 为向量存储和按相似度查找最近邻优化的数据存储 |
| 分块（Chunking） | “把文档切碎” | 将文档分为较小片段（通常 256-512 词元），使每段可独立嵌入与检索 |
| 余弦相似度（Cosine similarity） | “两个向量有多像” | 两向量夹角的余弦；1 = 同向，0 = 正交，-1 = 反向 |
| Top-k 检索（Top-k retrieval） | “取 k 个最佳匹配” | 从向量存储返回与查询最相似的 k 个块 |
| 上下文窗口（Context window） | “LLM 能看到多少文本” | LLM 单次请求可处理的最大词元数；检索块必须能容纳于其中 |
| 增强生成（Augmented generation） | “用给定上下文回答” | 以检索文档为上下文生成回答，而不只依赖训练知识 |
| TF-IDF | “词重要性评分” | 词频乘以逆文档频率，按词在语料中的区分度赋权 |
| 索引构建（Indexing） | “让文档可供搜索” | 对文档分块、嵌入和存储的离线过程，使其可在查询时搜索 |

## 延伸阅读( आगे पढ़ना)

- लुईस 等,面向知识密集型 NLP 任务的检索增强生成(ज्ञान-गहन NLP कार्यों के लिए पुनर्प्राप्त-उन्नत पीढ़ी,2020):Facebook AI अनुसंधान के मूल RAG 论文,将先检索后生成模式形式化
- मानविकी के आरएजी 文档(docs.anthropic.com):块大小、提示词构建和评估的实践指南
- पाइनकोन शिक्षण केन्द्र,क्या है RAG?(RAG क्या है?): स्पष्ट रूप से दिखाएं RAG 流水线,并讨论生产考量
- वाक्य-BERT:Reimers 与 Gurevych(2019):all-MiniLM 嵌入模型背后的论文, दिखाएं कि कैसे दोहरे编码器 के लिए प्रशिक्षण के लिए प्रयोग किया जाता है
- [Karpukhin 等，《开放领域问答的稠密段落检索》（Dense Passage Retrieval for Open-Domain Question Answering，EMNLP 2020）](https://arxiv.org/abs/2004.04906): डीपीआर 论文,证明开放领域问答中密双编码器检索优于BM25,奠定现代RAG 检索器的模式──
- [LlamaIndex 高层概念（High-Level Concepts）](https://docs.llamaindex.ai/en/stable/getting_started/concepts.html): RAG 流水线 का निर्माण करना मुख्य अवधारणाओं को अपनाना चाहिए: डेटा लोडर,节点解析器, सूचकांक, जांचकर्ता, उत्तर संश्लेषक,
- [LangChain RAG 教程（RAG tutorial）](https://python.langchain.com/docs/tutorials/rag/): एक अन्य प्रकार का एडिटर, एक संचालित इकाई श्रृंखला के दृष्टिकोण के साथ एक ही पूर्व-अनुसंधान और बाद के उत्पादन मोड को प्राप्त करने के लिए।
