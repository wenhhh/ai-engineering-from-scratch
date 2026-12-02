# 嵌入与向量表示(Embeddings & Vector Representations)

> 文本是离散的,数学是连续的──每次要求 LLM 查找相似文档、比较含义或进行超越关键词的搜索时,你都依赖于连接这两个世界的桥梁──这个桥梁就是嵌入 (嵌入) ─不理解嵌入,就不理解现代AI,只是在使用它──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11，第 01 课（提示词工程，Prompt Engineering）
**Time:** ~75 分钟
**相关课程（Related）:**阶段 5 · 22(深入嵌入模型,Embedding Models Deep Dive)介绍密、稀疏与多向量对比、套娃截断(Matryoshka truncation) 和各评估维度选模型──本课聚焦生产流水线(向量数据库、HNSW、相似度数学)──选择模型前请阅读阶段 5 · 22──

## 学习目标(Eğitim hedefleri)

- API  provider ve open source model kullanılarak metin yerleştirme,并计算嵌入 arasındaki余弦相似度 (Kosine benzerliği)
- 解释嵌入为什么能解决关键词搜索无法处理的词汇不匹配问题
- 构建按含义检索文档、而非按精确关键词匹配的语义搜索(Semantik arama)索引
- kullanın. • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

## 问题(Problem)

Sizde 10.000 张支持工单──客户写道我的付款没有成功──你需要搜索类似的历史工单──关键词搜索能找到含付款和没成功的工单,却漏掉交易失败扣款被拒和账单错误──这些工单完全不同的词描述同一个问题──

İşte sözcük eşleşmezliği ([[Vokabilyen eşleşme]] sorunu]]. İnsan dilinde aynı şeyi ifade etmek için onlarca yol kullanılabilir.

Bir matematik alanında, ödemelerimin başarısız olması ve işlemlerin reddedilmesi, aynı zamanda ödemelerimin zamanla hesaplara gönderilmesi, ortak bir payments  sözcüğü olmasına rağmen, gerektirir.

Bu şekilde ifade edilmek için yerleştirilmiştir.

## 概念(Konsep)

### 什么是嵌入(Bir yerleştirme nedir?)

嵌入是表示文本含义的浮点数密向量(Dense vektörü) 密很重要: her boyut, çoğunluktan farklı olarak, bilgi taşır.

猫 oturmuş 子上会变为类似 `[0.023, -0.041, 0.087, ..., 0.012]`Bu sayıların kodlama anlamı: 768 ila 3072 arasında bir dizi sayı vardır.

### Word2Vec'in aşması

2013 yılında, Google'dan Tomas Mikolov ve meslektaşları tarafından yayınlanan Word2Vec。核心洞见是:训练神经网络根据相邻词预测一个词(或根据一个词预测相邻词),隐藏层权重就会成为有意的向量表示──

著名的结果是:

```
king - man + woman = queen
```

词嵌上向量运算能够捕捉语义关系──从男(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

Word2Vec 300 维向量── whatever on down文 how, each word only one 向量──河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸) 河岸 (河岸) 河岸 (河岸) 岸) 河岸 (河岸) 岸 (河岸) 河岸) 岸 (河岸) 岸 (河岸) 岸) 河岸 (河岸) 岸 (河岸) 岸 (河岸) 岸 (河岸) 岸) 岸 (河岸) 岸 (河岸) 岸 (河岸) (河岸) (河岸) (河岸) (河岸) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang) (Hang)

### Sözcükten cümleye

词嵌表示单个词元――生产系统, tüm cümle,段落 veya dosya içine yerleştirilmelidir, bu nedenle dört yöntem ortaya çıktı:

**取平均（Averaging）**Bu nedenle, bu sözcükler, bir sözcük olarak kullanılır.

**CLS 词元（CLS token）**Transformer 模型(BERT,2018) 输出特殊 [CLS] 词元嵌入,用于表示整个输入──它优于取平均,但[CLS] 词元的训练目标是下一句预测,而不是相似度──

**对比学习（Contrastive learning）**Reimers ve Gurevych,2019) bu yöntemi modern yerleşim modelinin temeli haline getirerek kullanmıştır.

**指令微调嵌入（Instruction-tuned embeddings）**:最新方法──E5、GTE 等模型接收任务前(search_query:、search_document:),告诉模型应生成哪类嵌入,使一个模型可服务多项任务──

```mermaid
graph LR
    subgraph "2013: Word2Vec"
        W1["国王（king）"] --> V1["[0.2, -0.1, ...]"]
        W2["女王（queen）"] --> V2["[0.3, -0.2, ...]"]
    end

    subgraph "2019: Sentence-BERT"
        S1["如何重置密码？"] --> E1["[0.04, 0.12, ...]"]
        S2["我需要修改密码"] --> E2["[0.05, 0.11, ...]"]
    end

    subgraph "2024：指令微调（Instruction-Tuned）"
        I1["search_query: 密码重置"] --> T1["[0.08, 0.09, ...]"]
        I2["search_document: 要重置密码，请点击……"] --> T2["[0.07, 0.10, ...]"]
    end
```

### 现代嵌入模型 (Modern Embedding Models)

Pazarda birkaç üretim sınıfı seçimi oluştu.

| 模型 | 提供商 | 维度 | MTEB | 上下文 | 每 1M 词元成本 |
|-------|----------|-----------|------|---------|------------------|
| Gemini Embedding 2 | Google | 3072（套娃，Matryoshka） | 67.7（检索） | 8192 | $0.15 |
| embed-v4 | Cohere | 1024（套娃） | 65.2 | 128K | $0.12 |
| voyage-4 | Voyage AI | 1024/2048（套娃） | 66.8 | 32K | $0.12 |
| text-embedding-3-large | OpenAI | 3072（套娃） | 64.6 | 8192 | $0.13 |
| text-embedding-3-small | OpenAI | 1536（套娃） | 62.3 | 8192 | $0.02 |
| BGE-M3 | BAAI | 1024（稠密+稀疏+ColBERT） | 63.0 多语言 | 8192 | 开放权重 |
| Qwen3-Embedding | Alibaba | 4096（套娃） | 66.9 | 32K | 开放权重 |
| Nomic-embed-v2 | Nomic | 768（套娃） | 63.1 | 8192 | 开放权重 |

Büyük boyutlu文本嵌入基准(Massive Text Embedding Benchmark,MTEB) v2 覆盖检索、分类、聚类、重排序和摘要等 100+ 项任务,分数越高越好──截至2026年,开放权重模型(Qwen3-Embedding、BGE-M3) 在多数维度已经达到或超过闭源托管模型──Gemini Embedding 2 领先纯检索;Voyage/Cohere 在特定领域;;金融、法律、代码)领先──决定采用前,务必用自己的查询进行基准测试──

### 似度指标 (Böylelik Metrikleri)

Deli iki yerleşim boyutunu belirleyin, benzerliği ölçmek için üç yöntem kullanılabilir:

**余弦相似度（Cosine similarity）**Bu, %90 kullanma durumunun belirlenmiş seçimi olarak kullanılır.

```math
\mathop{\mathrm{cosine\_sim}}(a, b) = \frac{\mathop{\mathrm{dot}}(a, b)}{\lVert a \rVert \cdot \lVert b \rVert}
```

**点积（Dot product）**İki vektörün orijinal içeşiği.

```math
\mathop{\mathrm{dot}}(a, b) = \sum_i a_i b_i
```

**欧氏距离（Euclidean distance，L2）**: Görevi alanındaki düz çizgi mesafe, daha küçük, daha benzer, daha büyük farklara duyarlı, uzaydaki mutlak konum sadece yönde değil, önemli bir şekilde kullanılır.

```math
\mathop{\mathrm{L2}}(a, b) = \sqrt{\sum_i (a_i - b_i)^2}
```

Zamanı:

| 指标 | 适用情况 | 应避免的情况 |
|--------|----------|------------|
| 余弦相似度 | 比较不同长度文本；多数检索任务 | 模长携带信息 |
| 点积 | 嵌入已归一化；追求最大速度 | 向量模长不同 |
| 欧氏距离 | 聚类；空间最近邻问题 | 比较长度悬殊的文档 |

### 向量数据库与 HNSW (Vektor Veritabanları ve HNSW)

暴力相似度搜索 (Brut-force benzerlik arama) sorguyu her depo yönü ile karşılaştırır.

Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kısıtlama: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslıklıklık: Kıslık: Kıslık: Kıslıklıklık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslıklık: Kıslık: Kıslık: Kıslıklıklık: Kıslık: Kıslık: Kıslıklık: Kıslıklık: Kıslık: Kıslıklık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslık: Kıslıklıklık: Kıslık: Kıslık

1. Konstrüksiyonu ve yapısal yapı
2.                                                                                                                                                                                                                                                               
3. 密底层, komşu 量 arasında küçük bir parçacık bağlantı kurar
4. Arama üst düzeyden başlıyor, açgözlülük düşüyor ve yavaş yavaş ayrıntılılaşıyor.
5. E$O(\log n)$Hayır.$O(n)$                                                                                                                                                                                                                                                              

HNSW'nin düşük hassaslık kaybı (HNSW'nin geri dönüş oranı genellikle 95-99%) olarak, büyük bir hız artışına karşılık olarak kullanılır.

```mermaid
graph TD
    subgraph "HNSW 层级（HNSW Layers）"
        L2["第 2 层（稀疏）"] -->|"长距离跳转"| L1["第 1 层（中等密度）"]
        L1 -->|"较短距离跳转"| L0["第 0 层（稠密，全部向量）"]
    end

    Q["查询向量"] -->|"从顶层进入"| L2
    L0 -->|"最近邻"| R["Top-k 结果"]
```

生产环境选择:

| 数据库 | 类型 | 最适合 | 最大规模 |
|----------|------|----------|-----------|
| Pinecone | 托管 SaaS | 零运维生产 | 数十亿 |
| Weaviate | 开源 | 自托管、混合搜索 | 100M+ |
| Qdrant | 开源 | 高性能、过滤 | 100M+ |
| ChromaDB | 嵌入式 | 原型、本地开发 | 1M |
| pgvector | Postgres 扩展 | 已在使用 Postgres | 10M |
| FAISS | 库 | 进程内、研究 | 1B+ |

### 分块策略(Kürükleme Strategiları)

文档太长,不适合只用一个量嵌入──50页 PDF 涵盖数十个主题,其嵌入会变成所有内容的平均值,但不与任何具体内容相似──因此要把文档切成块(碎片),分别嵌入──

**固定大小分块（Fixed-size chunking）**Her N 个词元切分,保留 M 个词元重叠──简单、可预测,适合没有清晰结构的文档──512 词元块、50 词元重叠时,第1 块为词元 0-511,第2 块为 462-973──

**按句分块（Sentence-based chunking）**: cümle sınır kesiminde, cümle topluluğunu kelimenin üst sınırına kadar bırakın. Her bir parça en az bir tam cümle içerir.

**递归分块（Recursive chunking）**Eğer çok büyükse, tekrar sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı sınırı`RecursiveCharacterTextSplitter`,适合混合格式语料──

**语义分块（Semantic chunking）**İlk olarak her cümleyi yerleştirir, sonra da benzer bir dizi cümle kombinasyonuna yerleştirir.  değerinden düşük bir benzerlik yerleştirir.

| 策略 | 复杂度 | 质量 | 最适合 |
|----------|-----------|---------|----------|
| 固定大小 | 低 | 尚可 | 非结构化文本、日志 |
| 按句 | 低 | 良好 | 文章、邮件 |
| 递归 | 中 | 良好 | Markdown、HTML、混合文档 |
| 语义 | 高 | 最佳 | 检索质量至关重要的场景 |

Çoğu sistemin uygun aralığı: her blok 256-512 词元,重叠 50 词元。

### 双编码器与交叉编码器(Bi-Encoders vs. Cross-Encoders)

双编码器(Bi-encoder) 分别嵌入查询和文档,再比较向量──速度快:查询只嵌入一次,再与预计算的文档嵌入比较──它用于检索──

交叉编码器(Cross-encoder) sorgu ve dosyaları bir giriş, çıkış ilişkililik oranı olarak kullanacaktır.

生产模式是:双编码器检索 top-100 候选,交叉编码器将其重排列为 top-10──这是先检索后重排列(Retrieve-then-re rank)流水线──

```mermaid
graph LR
    Q["查询"] --> BE["双编码器：嵌入查询"]
    BE --> VS["向量搜索：前 100 项"]
    VS --> CE["交叉编码器：重排序"]
    CE --> R["前 10 项结果"]
```

Cohere Rerank 3.5( her 1000 kez sorgu $2) ✓ BGE-renker-v2(免费、开源) ✓ Jina Reranker v2(免费、开源) ✓

### 套娃嵌入 (Matryoshka Eklemleri)

传统嵌入只能完整使用──1536 维向量需要1536 个浮点数,不重训就无法截断为256 维──

套娃表示学习(Matryoshka Reprezentation Learning,Kusupati等,2022) bu sorunu çözdü. 套娃, 套娃 gibi, modelin önüne N 维 yakalanma en önemli bilgileri, 套娃 gibi, 套娃 gibi, 套娃 1536 维套娃 嵌入截截断至 256 维会损失一些精度,但仍可使用──

OpenAI'nin metin yerleştirme-3 küçük 和 metin yerleştirme-3 büyük 通過`dimensions`参数支持套娃截断──请求 256 维而不是 1536 维,可将存储降至六分之一, MTEB 基准上准确率约损失3-5%──

### 二值量化(Binar Kvantizasyon)

1536 维嵌入以 float32 存储需要 6,144 字节──乘以1000万份文档,仅向量占据61 GB──

二值量化 (二进制量化) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Binary quantization) (Bin numeration) (Bin numeration) (Bin numerical quantization)), (Bin numerical quantization) (Bin numerical quantization) (Bin numerical quantization) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical) (Bin numerical)), (Bin numerical) (Bin numerical) (C) (C) (C) (Bin numerical) (Bin numerical) (C) (C) (C)), (C) (C) (C) (C) (C) (C) (Bin numerical) (C) (Bin numerical) (Bin numerical) (C) (Bin numerical) (C) (C) (C) (C) (C) (B) (B) (B) (B) (

检索召回率 約損失 5-10%──常见模式: önce iki değerli ölçümle milyonlarca vektör üzerinde ilk kez arama yaparak, tüm doğruluk vektörünü üst 1000 重新评分─ için yeniden kullanarak, böylece üç binde birinde内存 ile, tam doğruluk %95+ doğruluk oranını elde etmektedir──

```figure
cosine-similarity
```

## 动手实现(Build It)

Biz, sıfırdan yapılandırma dili arama motoru kullanıyoruz.

### 第 1 步:文本分块(Adım 1: Metin Çıkartılması)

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


def chunk_by_sentences(text, max_chunk_tokens=200):
    sentences = text.replace("\n", " ").split(".")
    sentences = [s.strip() + "." for s in sentences if s.strip()]
    chunks = []
    current_chunk = []
    current_length = 0
    for sentence in sentences:
        sentence_length = len(sentence.split())
        if current_length + sentence_length > max_chunk_tokens and current_chunk:
            chunks.append(" ".join(current_chunk))
            current_chunk = []
            current_length = 0
        current_chunk.append(sentence)
        current_length += sentence_length
    if current_chunk:
        chunks.append(" ".join(current_chunk))
    return chunks
```

### 第 2 步: from零构建嵌入(Adım 2: İndirekinden Yapım İçerikler)

TF-IDF ve L2 ile basit gizli yerleşimleri gerçekleştirdik.

```python
import math
import numpy as np
from collections import Counter

class SimpleEmbedder:
    def __init__(self):
        self.vocab = []
        self.idf = []
        self.word_to_idx = {}

    def fit(self, documents):
        vocab_set = set()
        for doc in documents:
            vocab_set.update(doc.lower().split())
        self.vocab = sorted(vocab_set)
        self.word_to_idx = {w: i for i, w in enumerate(self.vocab)}
        n = len(documents)
        self.idf = np.zeros(len(self.vocab))
        for i, word in enumerate(self.vocab):
            doc_count = sum(1 for doc in documents if word in doc.lower().split())
            self.idf[i] = math.log((n + 1) / (doc_count + 1)) + 1

    def embed(self, text):
        words = text.lower().split()
        count = Counter(words)
        total = len(words) if words else 1
        vec = np.zeros(len(self.vocab))
        for word, freq in count.items():
            if word in self.word_to_idx:
                tf = freq / total
                vec[self.word_to_idx[word]] = tf * self.idf[self.word_to_idx[word]]
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec
```

### 第 3 步:相似度函数(Adım 3: Benzerlik Fonksiyonları)

```python
def cosine_similarity(a, b):
    dot = np.dot(a, b)
    norm_a = np.linalg.norm(a)
    norm_b = np.linalg.norm(b)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(dot / (norm_a * norm_b))


def dot_product(a, b):
    return float(np.dot(a, b))


def euclidean_distance(a, b):
    return float(np.linalg.norm(a - b))
```

### 第 4 步:支持暴力搜索的向量索引(Adım 4: Brut-Force Search ile Vektor Endeksi)

```python
class VectorIndex:
    def __init__(self):
        self.vectors = []
        self.texts = []
        self.metadata = []

    def add(self, vector, text, meta=None):
        self.vectors.append(vector)
        self.texts.append(text)
        self.metadata.append(meta or {})

    def search(self, query_vector, top_k=5, metric="cosine"):
        scores = []
        for i, vec in enumerate(self.vectors):
            if metric == "cosine":
                score = cosine_similarity(query_vector, vec)
            elif metric == "dot":
                score = dot_product(query_vector, vec)
            elif metric == "euclidean":
                score = -euclidean_distance(query_vector, vec)
            else:
                raise ValueError(f"Unknown metric: {metric}")
            scores.append((i, score))
        scores.sort(key=lambda x: x[1], reverse=True)
        results = []
        for idx, score in scores[:top_k]:
            results.append({
                "text": self.texts[idx],
                "score": score,
                "metadata": self.metadata[idx],
                "index": idx
            })
        return results

    def size(self):
        return len(self.vectors)
```

### 第 5 步:语义搜索引擎(Adım 5: Semantic Search Engine)

```python
class SemanticSearchEngine:
    def __init__(self, chunk_size=200, overlap=50):
        self.embedder = SimpleEmbedder()
        self.index = VectorIndex()
        self.chunk_size = chunk_size
        self.overlap = overlap

    def index_documents(self, documents, source_names=None):
        all_chunks = []
        all_sources = []
        for i, doc in enumerate(documents):
            chunks = chunk_text(doc, self.chunk_size, self.overlap)
            all_chunks.extend(chunks)
            name = source_names[i] if source_names else f"doc_{i}"
            all_sources.extend([name] * len(chunks))
        self.embedder.fit(all_chunks)
        for chunk, source in zip(all_chunks, all_sources):
            vec = self.embedder.embed(chunk)
            self.index.add(vec, chunk, {"source": source})
        return len(all_chunks)

    def search(self, query, top_k=5, metric="cosine"):
        query_vec = self.embedder.embed(query)
        return self.index.search(query_vec, top_k, metric)

    def search_with_scores(self, query, top_k=5):
        results = self.search(query, top_k)
        return [
            {
                "text": r["text"][:200],
                "source": r["metadata"].get("source", "unknown"),
                "score": round(r["score"], 4)
            }
            for r in results
        ]
```

### 第6 步:Biyeriş 類似度 göstergesi (Biyeriş  benzerlik ölçümlerini karşılaştırmak)

```python
def compare_metrics(engine, query, top_k=3):
    results = {}
    for metric in ["cosine", "dot", "euclidean"]:
        hits = engine.search(query, top_k=top_k, metric=metric)
        results[metric] = [
            {"score": round(h["score"], 4), "preview": h["text"][:80]}
            for h in hits
        ]
    return results
```

## 实际应用(Use It)

接入生产嵌入 API 时, yapı uyumlu kalır, sadece yerleşim cihazını değiştirmek gerekir:

```python
from openai import OpenAI

client = OpenAI()

def openai_embed(texts, model="text-embedding-3-small", dimensions=None):
    kwargs = {"model": model, "input": texts}
    if dimensions:
        kwargs["dimensions"] = dimensions
    response = client.embeddings.create(**kwargs)
    return [item.embedding for item in response.data]
```

OpenAI kullanılarak  biçim kesimi: aynı model, daha az boyut, daha az depolama:

```python
full = openai_embed(["semantic search query"], dimensions=1536)
compact = openai_embed(["semantic search query"], dimensions=256)
```

256 维向量的 depolama miktarı altı% biri olarak düştü. 10 GB'lık bir miktar, 61 GB'lık bir miktar.

Cohere kullanın 重排序:

```python
import cohere

co = cohere.ClientV2()

results = co.rerank(
    model="rerank-v3.5",
    query="What is the refund policy?",
    documents=["Full refund within 30 days...", "No refunds after 90 days..."],
    top_n=3
)
```

API'nin yerel yerleşimlerine bağlı değil:

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("BAAI/bge-small-en-v1.5")
embeddings = model.encode(["semantic search query", "another document"])
```

Biz oluşturduğumuz VectorIndex 类与这些方案均兼容.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-embedding-advisor.md`: belirli durumlara yönelik seçenekler:
- `outputs/skill-embedding-patterns.md`: Akıllı vücutların üretim ortamında etkin şekilde yerleştirilen becerileri kullanmayı öğretmek

## 练习(Eğitimler)

1. **指标比较**: ayrılığı, öykü benzerliği, nokta sayısı ve öykü mesafesi ile, örnek dosyaları için aynı 5 sorgulamayı gerçekleştirmek.

2. **块大小实验**Bölüm: 50、100、200、500 単語のブロック大小で例文档構築索引を図る. Her tür çalışmak için 5 sorgu, üst-1 benzerlik oranını kaydetmek.

3. **套娃模拟**Bu, gerçek bir eğitim tekniği gerektirir.

4. **二值量化**Arama motoru: = 1, = 0), = 0 , = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 , = 0 = 0 = 0 = 0 , = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = = = = = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = 0 = = = = 0 = 0 = 0 = = = = = = 0 = 0 = 0 = = = = = 0 = = = = = = = = = = = = 0 = 0

5. **按句分块**:用 `chunk_by_sentences`替换固定大小分块──运行 同样查询,比较检索分数──遵循句子边界是否改善结果?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 嵌入（Embedding） | “文本转数字” | 用几何邻近性编码语义相似度的稠密向量 |
| Word2Vec | “最早的经典嵌入” | 2013 年通过预测上下文词学习词向量的模型，证明向量运算可以编码含义 |
| 余弦相似度（Cosine similarity） | “两个向量有多相似” | 向量夹角的余弦；1 = 同向，0 = 正交，-1 = 反向 |
| HNSW | “快速向量搜索” | 分层可导航小世界图，多层结构支持 $O(\log n)$ 近似最近邻搜索 |
| 双编码器（Bi-encoder） | “分别嵌入，快速比较” | 分别将查询与文档编码为向量，支持预计算和快速检索 |
| 交叉编码器（Cross-encoder） | “慢但准确的重排序器” | 将查询—文档对联合送入完整模型处理，准确率更高，不支持预计算 |
| 套娃嵌入（Matryoshka embeddings） | “可截断向量” | 训练使前 N 维捕捉最重要信息的嵌入，支持可变大小存储 |
| 二值量化（Binary quantization） | “1 位嵌入” | 将浮点向量转为二值（仅符号位），配合汉明距离搜索，存储缩小 32 倍 |
| 分块（Chunking） | “切文档以便嵌入” | 将文档拆为 256-512 词元片段，使每段能独立嵌入和检索 |
| 向量数据库（Vector database） | “嵌入搜索引擎” | 为向量存储和大规模近似最近邻搜索优化的数据存储 |
| 对比学习（Contrastive learning） | “通过比较来训练” | 拉近相似对嵌入、推远不相似对嵌入的训练方法 |
| MTEB | “嵌入基准” | 大规模文本嵌入基准，覆盖 8 类任务的 56 个数据集，是比较嵌入模型的标准 |

## 延伸阅读(Daha Fazla Okumak)

- Mikolov 等,向量空间中词表示的高效估计(Vektor Uzayda Sözcük Temsillerinin Verimli Tahmini (2013):Word2Vec 论文,通过国王女王类比开启嵌入革命
- Reimers 与 Gurevych,Sentence-BERT:使用生 BERT 网络生成句子嵌入(Sentence-BERT: Sentense Embeddings using Siamese BERT-Networks,2019):介绍: কিভাবে অনুশীলন用于句子级相似度的双编码器,是现代嵌入模型的基础
- Kusupati 等,套娃表示学习(Matryoshka Reprezentation Learning,2022):可变维度嵌入后背的技术,OpenAI 已将其用于文本嵌入-3
- Malkov ve Yashunin, kullanarak ayrıntılı yönlendirici küçük dünya çizelgeleri,%1 üretim ve arama arşivinin algoritması
- OpenAI 嵌入指南(Embeddings Guide,platform.openai.com/docs/guides/embeddings):text-embedding-3 模型的实践参考,包括套娃降维
- MTEB 排行榜(Leaderboard,huggingface.co/spaces/mteb/leaderboard):跨任务、跨语言比较所有嵌入模型的实时基准
- [Muennighoff 等，《MTEB：大规模文本嵌入基准》（MTEB: Massive Text Embedding Benchmark，EACL 2023）](https://arxiv.org/abs/2210.07316): defin list list reports 8 类任务(分类、聚类、成对分类、重排序、检索、语义文本相似性 STS、摘要、双语文本挖掘); inan herhangi bir tek MTEB 分数前应先阅读──
- [Sentence Transformers 文档（Documentation）](https://www.sbert.net/)Bu ders, ikili kodlayıcı ve geçiş kodlayıcı 池化 stratejisi ve bu ders gerçekleştirilen depolama 切分嵌入 存储 RAG 流水线 权力参考.
