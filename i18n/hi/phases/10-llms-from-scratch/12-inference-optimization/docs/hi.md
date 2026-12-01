# 推理优化(उत्पादन अनुकूलन)

> 大语言模型推理由两个阶段组成──预填充(Prefill)并行处理提示词,受计算限制;解码(Decode) एक बार एक शब्द उत्पन्न,受内存限制── प्रत्येक अनुकूलन उनमें से एक या दो चरणों के लिए है──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-08 课（Transformer 架构、注意力）
**Time:** ~120 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 实现键值缓存(की-मूल्य कैश,KV कैश), से मुक्ति प्राप्त करें
- 解释大语言模型推理的预填充和解码阶段,以及两者有不同的瓶 (计算限制和内存限制)
- 实现连续批处理 (लगातार बैचिंग) और分页注意力 (PagedAttention) के अवधारणा, में并发请求下最大化GPU उपयोग दर
- तुलना करें अनुमानित अनुकूलन तकनीक (बैकअप) और उसके व्यय और देरी के वजन

## 问题(प्रश्न)

आप 4 张 A100 GPU 上部署 Llama 3 70B── एकल उपयोगकर्ता प्रति सेकंड लगभग 50 शब्द प्राप्त करता है, यह बहुत तेजी से दिखता है── इसके बाद 100 उपयोगकर्ता एक ही समय में एक ही टर्मिनल का उपयोग करते हैं, प्रत्येक उपयोगकर्ता के लिए प्रति सेकंड 3 शब्द कम होते हैं── आप प्रति माह 25,000 डॉलर की GPU  शुल्क का भुगतान करते हैं, जवाब देने की गति भी धीमी होती है──

1 उपयोगकर्ता से 100 उपयोगकर्ता तक, मॉडल स्वयं में कोई परिवर्तन नहीं हुआः वजन, संरचना और गणितीय संचालन समान हैं। परिवर्तन काम अनुसूची विधि है। साधारण अनुशंसा में 90% से अधिक के लिए उपयोग करने योग्य GPU गणितीय शक्ति का व्यय किया जाता है। 47 वें शब्द का उपयोग करने वाले उपयोगकर्ता ने पूरे बैच स्थान पर कब्जा कर लिया है, जबकि GPU में कुल भंडारण रेखा रैकडाउन गुणांक के बीच स्थित है। साथ ही, नए उपयोगकर्ता के 2,000 शब्द का उपयोग कर सकते हैं।

यह विस्तार की समस्या नहीं है, बल्कि विनियमन की समस्या है। इस कक्षा में प्रस्तुत की गई किट वैल्यू कैशिंग, निरंतर बैट प्रसंस्करण, पेजड ध्यान, सुझाव निकालने और पूर्व कीट कैशिंग तकनीक, यह निर्धारित करती है कि सेवा के समान प्रवाह के दौरान, आपके मासिक अनुशंसा खाते में क्या है।$25k 还是 $5k

vLLM में 4 张 A100-80GB 上部署 Llama 3 70B,低并发时每用户每秒约获得50个词元;通过连续批处理与PagedAttention,在100 个并发请求下仍能维持每用户每秒15-25个词元( टोकन प्रति सेकंड,TPS) ⋅没有这些优化,同样的硬件在该并发量下只能提供每用户5个TPS──同样的GPU、同样的模型,吞吐量却差4倍──

## 概念(कन्सेप्ट)

### 预填充与解码(प्रिफिल बनाम डिकोड)

प्रत्येक भाषा के विचार के दो चरण होते हैं।

**预填充（Prefill）**处理完整输入提示词――所有词元都已知,因此可以在整个序列上并行计算注意力――这是大型矩阵乘法,GPU 核心保持忙碌――瓶是计算:硬件每秒能提供多少浮点运算(浮点运算每秒,FLOPS) ・A100 का BF16 算力为 312 TFLOPS――在单张A100上,70B 模型处理 4,096 词元提示词的预充需要400ms――

**解码（Decode）**एक बार एक आउटपुट वज़न उत्पन्न करें। प्रत्येक नए वज़न पर सभी पूर्ववर्ती वज़न का ध्यान रखा जाता है, लेकिन प्रत्येक बार प्रसारित होने पर केवल एक वज़न उत्पन्न होता है। वज़न रैंकों का आकार और पूर्व भरने के समय समान होता है, केवल वर्तमान में एकल रैंकों के साथ गुणा किया जाता है, न कि रैंकों के साथ गुणा किया जाता है। GPU 核心 को माइक्रोसेकंड में गणना पूरी करने के लिए, फिर अगले वज़न का बैच को स्मृति से प्रेषित करने का इंतजार करना है। बोतल  है स्मृति का ब्यान्डबैंडः मॉडल का वजन उच्च ब्यान्डविथ स्मृति से गणना इकाई की गति तक संचरण किया जाएगा। A100  ब्यान्डबैंड 2 TB / s, FP16 70B मॉडल 140 GB, पूर्ण पढ़ने के लिए 70ms की आवश्यकता होती है, यह एक एकल कोड चरण का समय सीमा है।

```mermaid
graph LR
    subgraph "预填充（Prefill，计算受限）"
        P1["全部提示词词元"] --> P2["并行注意力"]
        P2 --> P3["充分利用矩阵乘法"]
    end

    subgraph "解码（Decode，内存受限）"
        D1["一次一个词元"] --> D2["串行生成"]
        D2 --> D3["等待内存读取"]
    end

    P3 --> D1
```

**运算字节比（Ops:byte Ratio）**यह भी कहा जाता है गणितीय तीव्रता, यह प्रत्येक भाग में कितनी बार संचालित होता है।

```
ops:byte ratio = FLOPs per token / bytes read from memory
```

预填一批 4,096 个词元时,每载入一个权重,约执行 4,096次乘加运算,比例高,因此受计算限制──批大小为 1 的解码中,每载入一个权重,约执行 1次运算,比例低,因此受内存限制──

核心认识是:*解码受内存限制, क्योंकि उत्पन्न करने के लिए एक एकल शब्द को पूरा मॉडल पढ़ना चाहिए*──以下 प्रत्येक सुधार, या तो पढ़ने की मात्रा को कम करना, या प्रत्येक पढ़ने के लिए संसाधित शब्दों की मात्रा को बढ़ाना, या पूरी तरह से पढ़ने से बचना चाहिए──

### 键值缓存(KV कैश)

ध्यान गणना में, प्रत्येक शब्द का प्रश्न(क्वेरी) ध्यान दें सभी पूर्ववर्ती शब्द के कुंजी(की) और मूल्य) के लिए मात्रा。 कोई भंडारण नहीं, उत्पन्न N 个词的关键值投影, पुनः गणना करने की आवश्यकता N-1 个词的关键值投影.

键值缓存保存所有前词元的键值投投影──生成第 N 个词元时,只计算第 N 个词元的键和值,再与第 1 到 N-1 个词元的缓存 K/V 拼接──

```mermaid
graph TD
    subgraph "不使用键值缓存（KV Cache）"
        A1["词元 5：重算词元 1-4 的 K,V"]
        A2["词元 6：重算词元 1-5 的 K,V"]
        A3["词元 7：重算词元 1-6 的 K,V"]
    end

    subgraph "使用键值缓存（KV Cache）"
        B1["词元 5：计算 K5,V5，从缓存读取 K1-4,V1-4"]
        B2["词元 6：计算 K6,V6，从缓存读取 K1-5,V1-5"]
        B3["词元 7：计算 K7,V7，从缓存读取 K1-6,V1-6"]
    end
```

**键值缓存的内存公式（Memory Formula for KV Cache）：**

```
KV cache size = 2 * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_param
```

对于Llama 3 70B(80 层,采用分组查询注意力 GQA 的 8 个键值头,head_dim=128,BF16):

```
每词元（Per Token）: 2 * 80 * 8 * 128 * 2 bytes = 327,680 bytes = 320 KB
4,096 词元时: 320 KB * 4,096 = 1.28 GB
128K 词元时: 320 KB * 131,072 = 40 GB
```

Llama 3 70B का एकल 128K पर नीचे दिए गए संवाद पर खपत पर 40 GB की कुंजी मूल्य कैश, एक A100 में भंडारण का आधा हिस्सा है।

### 连续批处理(अंतरिक बैचिंग)

静态批处理(static Batching) N 个请求到齐等待,再一起处理,并*全部*完成后才接收新请求―― यदि एक अनुरोध को 500 个词元, दूसरा केवल 10 个词元 की आवश्यकता होती है, तो短请求完成后, इसके槽位还需要置490 个解码步骤――

连续批处理也称代级批处理(Iteration-level Batching),任一请求完成后立即将新请求插入批中──每解码步骤都将重新评估批次──生成 10个词元后完成的请求会立即被等待中的请求替换──

```mermaid
sequenceDiagram
    participant GPU
    participant R1 as 请求 1（50 词元）
    participant R2 as 请求 2（10 词元）
    participant R3 as 请求 3（30 词元）
    participant R4 as 请求 4（等待中）

    Note over GPU: 静态批处理（Static Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    Note over R2: 浪费 40 步……
    Note over R3: R3 在第 30 步完成
    Note over R3: 浪费 20 步……
    GPU->>R4: 第 50 步终于开始 R4

    Note over GPU: 连续批处理（Continuous Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    GPU->>R4: 第 11 步插入 R4
    Note over R3: R3 在第 30 步完成
```

吞吐量 में सुधार आउटपुट लंबाई अंतर पर निर्भर करता है ️ लंबाई संगत होने पर, निरंतर थोक प्रसंस्करण स्थिर थोक प्रसंस्करण के बराबर होता है ️ लंबाई भिन्न होने पर यह सामान्य स्थिति है ️), निरंतर थोक प्रसंस्करण 2-5 गुना टन उत्पन्न कर सकता है, क्योंकि GPU स्लॉट स्थान ️ नहीं होगा ️

### 分页注意力(पृष्ठ ध्यान)

प्रत्येक अनुरोध का कीवर्ड कैश एक ब्लॉक निरंतर内存 है। अनुरोध के आने और समाप्त होने के साथ, स्मृति को टुकड़े टुकड़े होने लगते हैं, जैसे ऑपरेटिंग सिस्टम में रैम 碎片। 4K शब्द के अनुरोध को निरंतर 1.28 GB की आवश्यकता होती है।

vLLM के पेजएटेंशन ने ऑपरेटिंग सिस्टम के वर्चुअल内存 को वर्चुअल मेमोरी में लागू किया है। यह प्रत्येक अनुरोध के लिए एक निरंतर ब्लॉक का वितरण नहीं करता है। यह प्रत्येक अनुरोध के लिए एक निश्चित आकार का एक निश्चित खंड है।

```mermaid
graph TD
    subgraph "连续分配（Contiguous Allocation）"
        C1["请求 A：2GB 块"]
        C2["[空闲：0.5GB]"]
        C3["请求 B：1GB 块"]
        C4["[空闲：1.5GB，但已碎片化]"]
    end

    subgraph "PagedAttention"
        P1["页池：256 页，每页 16 个词元"]
        P2["请求 A：页 3,7,12,45,88..."]
        P3["请求 B：页 1,4,9,22,67..."]
        P4["无碎片、无浪费"]
    end
```

पृष्ठबद्ध ध्यान और साझा करने का समर्थन**写时复制（Copy-on-write）** यदि 50 अनुरोध साझा करते हैं एक ही सिस्टम संदेश, इस संदेश के कीवर्ड का संग्रहण पृष्ठ केवल एक बार रहता है, सभी 50 अनुरोधों द्वारा उद्धृत किया जाता है  केवल अनुरोध में मतभेद होते हैं, अर्थात् उपयोगकर्ता संदेश अलग होते हैं, तो ही अपने पृष्ठ प्राप्त होते हैं  यह साझाकरण प्रणाली संदेश के अनुप्रयोग के内存 के उपयोग को काफी कम करता है

vLLM  रिपोर्ट में कहा गया है,पेज्डअटेंशन में भंडारण की लागत लगभग शून्य, लगभग 4% है, जबकि साधारण वितरण लगभग 60-80% है।

### 推测解码(विश्लेषणात्मक डिकोडिंग)

解码慢是因为它串行执行:生成一个词元,反进去,再生成下一个――但如果能低成本猜出后续五个词元,再一次性验证它们?

推测解码用小而快的**草稿模型（Draft Model）**生成 K 个候选词元,再由大型**目标模型（Target Model）**एक बार पूर्ववर्ती प्रसारण में सभी K 个候选人 को संसाधित करना, यह एक पूर्वभरण के समान हैः并行、计算受限且高效── यदि लक्ष्य मॉडल स्वीकृत मसौदा पूर्वानुमान, तो एक बार लक्ष्य मॉडल पूर्ववर्ती प्रसारण के समय के भीतर सभी K 个词元 को स्वीकार करें── यदि स्थिति j असंगत है, तो 1 से j-1 个词元 को स्वीकार करें, शेष शब्द元 को त्याग दें──

```mermaid
graph LR
    D["草稿模型（Draft Model，1B）"] -->|"生成 5 个词元<br/>~5ms"| C["候选词元： the cat sat on the"]
    C --> T["目标模型（Target Model，70B）"]
    T -->|"一次验证全部 5 个<br/>~70ms"| V{"匹配？"}
    V -->|"5 个中 4 个匹配"| A["75ms 接受 4 个词元<br/>串行需 280ms"]
    V -->|"第 5 个位置不匹配"| R["拒绝词元 5<br/>从目标模型重新采样"]
```

加速取决于**接受率（Acceptance Rate）**, अर्थात् मसौदा पूर्वानुमान लक्ष्य मॉडल के अनुरूप आवृत्ति ∙ लामा 3 8B लामा 3 70B 生成 मसौदा के दौरान, प्राकृतिक भाषा के कार्यों की आम स्वीकृति दर 70-85% है, उत्तर के लिए 2-3 गुना अपघटन त्वरण ∙

推测解码的三种方法:

| 方法 | 草稿来源 | 接受率 | 开销 |
|--------|-------------|-----------------|----------|
| 草稿与目标（Draft-target，Leviathan 等） | 独立小模型 | 70-85% | 草稿模型内存 |
| EAGLE（Li 等） | 目标模型上的轻量头 | 75-90% | 约 1% 额外参数 |
| n 元语法查找（N-gram Lookup） | 词元 n 元语法表 | 40-60% | 可忽略 |

**EAGLE**एक छोटे से स्व-घटन प्रमुख को प्रशिक्षित करने के लिए, लक्ष्य मॉडल का उपयोग करना आवश्यक है।

**n 元语法推测解码（N-gram Speculative Decoding）**维护一张来自当前上下文或预建语料的 n 元语法续接表―― यदि मसौदा एक ही वार्तालाप से पहले उत्पन्न सामग्री के अनुरूप है, जैसे कि दोहराव ढाँचा, कोड या संरचनात्मक आउटपुट, तो यह शून्य तंत्रिका नेटवर्क में उपलब्ध होगा।

推测解码在*数学精确*, आउटपुट वितरण लक्ष्य मॉडल वितरण के साथ पूरी तरह से समान है, निकट नहीं है।

### 前缓存(पूर्ववर्ती कैशिंग)

很多 अनुरोध साझा करना एक ही पूर्व, जैसे कि Chatting机器人系统提示词、检索增强生成(RAG) के ऊपर नीचे वाले文块、少样本示例集──没有前缓存时, प्रत्येक अनुरोध को शून्य से पुनः गणना करनी होगी इन साझा शब्दों के कीवर्ड缓存──

पूर्व कैश संग्रहण सामान्य पूर्व के कुंजी मूल्य कैश संग्रहण,并跨请求复用──带有已知前 के नए अनुरोध के आगमन पर, सिस्टम प्रतिकृति या उद्धृत पूर्व के कुंजी मूल्य अनुच्छेद, केवल गणना अद्वितीय बाद के कुंजी मूल्य──

यदि सभी अनुरोध साझा 2,000 词元 के सिस्टम提示词, पूर्व缓存 प्रत्येक अनुरोध के लिए लगभग 400ms 预充充可── प्रति सेकंड 100 请求时, प्रति सेकंड 40 सेकंड GPU 计算节省, एक GPU के काम के आकार से अधिक──

SGLang का RadixAttention उपयोग基数树(Radix Tree, भी कहा जाता है Trie) को पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से पहले से मौजूद कीवर्ड का उपयोग करके पहले से पहले से पहले से पहले से ही मौजूद कीवर्ड का उपयोग करके पहले से ही ही ही मौजूद कीवर्ड का उपयोग करके, यदि एक शब्द का उपयोग करके, पहले से पहले से पहले से पहले से पहले से पहले से ही है, पहले से पहले से पहले से ही है, पहले से पहले से पहले से पहले से पहले से ही, पहले से पहले से ही, पहले से ही, पहले से पहले से पहले से पहले से ही, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से, पहले से

### 推理引擎(उल्लेख इंजन)

उत्पादन का मुख्य रूप से तीन प्रकार के इंजनों द्वारा संचालित होता हैः

| 引擎 | 关键创新 | 最适合 |
|--------|---------------|----------|
| vLLM | PagedAttention、连续批处理 | 通用服务、最高兼容性 |
| SGLang | RadixAttention（前缀缓存）、结构化生成 | 多轮聊天机器人、约束解码 |
| TensorRT-LLM | NVIDIA 内核融合、FP8 量化 | NVIDIA 硬件上的最大单 GPU 吞吐量 |

**vLLM**यह सभी निर्माताओं के GPUs पर काम करता है, NVIDIA, AMD, इंटेल), PagedAttention के माध्यम से और लगातार थोक संसाधित करने के लिए मजबूत संसाधित करने के लिए।

**SGLang**vLLM के समान आधार पर, पहले से उपयोग किए जाने वाले रडिक्स ध्यान में वृद्धि, साथ ही साथ संरचनात्मक बड़े भाषा मॉडल प्रोग्राम के क्षेत्र में विशेष भाषाओं में उपयोग करने के लिए।

**TensorRT-LLM**इसे एकीकृत करने के लिए, ध्यान, रैखिक परिवर्तन और सक्रियण को एक आंतरिक नाभिक में रखा गया, एच 100 पर एफपी 8 का उपयोग किया गया, और उत्पादन तैनाती के लिए एनवीआईडीए ट्राइटन इन्फरेंस सर्वर को एकीकृत किया गया। यह एनवीआईडीए हार्डवेयर पर उच्चतम एकल जीपीयू संपीड़न को प्राप्त करता है, लेकिन कॉन्फ़िगरेशन काम अधिक है, और केवल एनवीआईडीए जीपीयू में उपयोग किया जा सकता है।

Llama 3 70B का वास्तविक संख्यात्मक मूल्य ((4 张 A100-80GB,BF16):

| 指标 | vLLM | SGLang | TensorRT-LLM |
|--------|------|--------|---------------|
| 吞吐量（1 个用户） | ~50 TPS | ~55 TPS | ~65 TPS |
| 吞吐量（100 个用户） | 总计 ~2,500 TPS | 总计 ~3,200 TPS | 总计 ~3,000 TPS |
| 首词元时间 | ~400ms | ~300ms（前缀命中） | ~350ms |
| 最大上下文 | 128K | 128K | 128K |

### 运算字节比框架(ऑप्सःबाइट फ्रेमवर्क)

 कोई माप नहीं,  कोई अनुकूलन नहीं है                                                                                                                                                                                                                                                        

```
计算上限（Compute Roof）：GPU 峰值 FLOPS
内存上限（Memory Roof）：peak bandwidth * ops:byte ratio
```

运算字节比较低 (解码、小批次) 时,会触及内存带宽上限. 运算能力增加,例如提高频率或核心数量,没有帮助. 运算字节比较低 (运算字节比较低) 解码、小批次) 时,会触及内存带宽上限. 运算能力增加,例如提高频率或核心数量,没有帮助.

运算字节比较高 (预填充、大批次) 时,会触及计算上限──优化内存带宽无助──你需要更快的GPU、内核融合 (内核融合) 或降低精度,以获得更多的FLOPS──

| 场景 | ops:byte | 瓶颈 | 优化手段 |
|----------|----------|-------|---------------|
| 预填充，batch=1 | ~4,096 | 计算 | 内核融合、FP8 |
| 解码，batch=1 | ~1 | 内存 | 量化、键值压缩 |
| 解码，batch=32 | ~32 | 内存 | 更大批次、连续批处理 |
| 解码，batch=256 | ~256 | 过渡中 | 两者都重要 |
| 解码，batch=1024 | ~1,024 | 计算 | 内核融合、张量并行（Tensor Parallelism） |

A100 का交叉点约为 ops:byte = 156(312 TFLOPS / 2 TB/s) ⋅ से कम 156 时受内存限制,高于 156 时受计算限制──连续批处理通过每次代装入更多词元,使解码接近这个交叉点──

```figure
context-window-slide
```

## 动手实现(यह निर्माण)

### 第 1 步: from零实现键值缓存(चरण 1: KV से स्क्रैच कैश)

构建多头键值缓存,按层、按头储存键值投影,并展示内存增长规律──

```python
import numpy as np

class KVCache:
    def __init__(self, num_layers, num_heads, head_dim, max_seq_len, dtype=np.float16):
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.dtype = dtype

        self.k_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.v_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.seq_len = 0

    def update(self, layer_idx, new_keys, new_values):
        num_new = new_keys.shape[1]
        end = self.seq_len + num_new
        self.k_cache[layer_idx, :, self.seq_len:end, :] = new_keys
        self.v_cache[layer_idx, :, self.seq_len:end, :] = new_values
        return (
            self.k_cache[layer_idx, :, :end, :],
            self.v_cache[layer_idx, :, :end, :]
        )

    def advance(self, num_tokens):
        self.seq_len += num_tokens

    def memory_bytes(self):
        return self.k_cache.nbytes + self.v_cache.nbytes

    def used_bytes(self):
        per_token = 2 * self.num_layers * self.num_heads * self.head_dim * np.dtype(self.dtype).itemsize
        return per_token * self.seq_len
```

### 第 2 步:带键值缓存的注意力(चरण 2: केवी कैश के साथ ध्यान)

एक सरलीकृत बहु-उद्देश्य ध्यान, में उपयोग कुंजी मूल्य का कैशिंग

```python
def scaled_dot_product_attention(query, keys, values):
    head_dim = query.shape[-1]
    scores = np.matmul(query, keys.transpose(0, 1, 3, 2)) / np.sqrt(head_dim)
    seq_len_q = scores.shape[-2]
    seq_len_k = scores.shape[-1]
    if seq_len_q > 1:
        mask = np.triu(np.ones((seq_len_q, seq_len_k), dtype=np.float32), k=seq_len_k - seq_len_q + 1)
        scores = scores + mask * (-1e9)
    max_scores = np.max(scores, axis=-1, keepdims=True)
    exp_scores = np.exp(scores - max_scores)
    attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return np.matmul(attn_weights, values)


class MultiHeadAttention:
    def __init__(self, d_model, num_heads):
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        scale = np.sqrt(2.0 / d_model)
        self.W_q = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_k = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_v = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_o = np.random.randn(d_model, d_model).astype(np.float32) * scale

    def forward(self, x, kv_cache=None, layer_idx=0):
        batch, seq_len, d_model = x.shape
        Q = np.matmul(x, self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = np.matmul(x, self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = np.matmul(x, self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        if kv_cache is not None:
            K_full, V_full = kv_cache.update(layer_idx, K[0], V[0])
            K = K_full[np.newaxis, :, :, :]
            V = V_full[np.newaxis, :, :, :]
            if seq_len == 1:
                kv_cache.advance(1)

        attn_out = scaled_dot_product_attention(Q, K, V)
        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, -1, d_model)
        return np.matmul(attn_out, self.W_o)
```

### 第 3 步:连续批处理模拟器(चरण 3: निरंतर बैचिंग सिम्युलेटर)

模拟静态批处理与连续批处理的调度差异──

```python
import heapq

class Request:
    def __init__(self, request_id, prompt_tokens, output_tokens, arrival_step):
        self.request_id = request_id
        self.prompt_tokens = prompt_tokens
        self.output_tokens = output_tokens
        self.arrival_step = arrival_step
        self.tokens_generated = 0
        self.start_step = None
        self.end_step = None

    def is_done(self):
        return self.tokens_generated >= self.output_tokens


def simulate_static_batching(requests, batch_size):
    step = 0
    completed = []
    queue = list(requests)
    queue.sort(key=lambda r: r.arrival_step)

    while queue:
        batch = []
        while queue and len(batch) < batch_size:
            r = queue.pop(0)
            r.start_step = max(step, r.arrival_step)
            batch.append(r)

        if batch:
            step = max(step, max(r.start_step for r in batch))
            max_output = max(r.output_tokens for r in batch)
            for r in batch:
                r.tokens_generated = r.output_tokens
                r.end_step = step + max_output
            step += max_output
            completed.extend(batch)

    return completed


def simulate_continuous_batching(requests, batch_size):
    step = 0
    completed = []
    queue = sorted(requests, key=lambda r: r.arrival_step)
    queue_idx = 0
    active = []
    waiting = []

    while queue_idx < len(queue) or active or waiting:
        while queue_idx < len(queue) and queue[queue_idx].arrival_step <= step:
            waiting.append(queue[queue_idx])
            queue_idx += 1

        while waiting and len(active) < batch_size:
            r = waiting.pop(0)
            r.start_step = step
            active.append(r)

        if not active:
            if waiting:
                step += 1
                continue
            elif queue_idx < len(queue):
                step = queue[queue_idx].arrival_step
                continue
            else:
                break

        for r in active:
            r.tokens_generated += 1

        done = [r for r in active if r.is_done()]
        for r in done:
            r.end_step = step + 1
            completed.append(r)
        active = [r for r in active if not r.is_done()]

        step += 1

    return completed


def batching_stats(completed):
    latencies = [r.end_step - r.arrival_step for r in completed]
    total_time = max(r.end_step for r in completed) - min(r.arrival_step for r in completed)
    total_tokens = sum(r.output_tokens for r in completed)
    return {
        "avg_latency": np.mean(latencies),
        "p50_latency": np.median(latencies),
        "p99_latency": np.percentile(latencies, 99),
        "total_time": total_time,
        "throughput": total_tokens / total_time if total_time > 0 else 0,
    }
```

### 第 4 步:前缓存(चरण 4: पूर्वावलोकन कैश)

基于字典树 (字典树) Trie) के पूर्व缓存, लिए साझा पूर्व भंडारण कीट मूल्य条目──

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.kv_data = None
        self.hit_count = 0


class PrefixCache:
    def __init__(self, max_entries=1000):
        self.root = TrieNode()
        self.max_entries = max_entries
        self.total_entries = 0
        self.hits = 0
        self.misses = 0

    def _walk(self, token_ids):
        node = self.root
        depth = 0
        for tid in token_ids:
            if tid not in node.children:
                break
            node = node.children[tid]
            depth += 1
        return node, depth

    def lookup(self, token_ids):
        node, depth = self._walk(token_ids)
        if depth > 0:
            self.hits += 1
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                current.hit_count += 1
            kv_entries = []
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                if current.kv_data is not None:
                    kv_entries.append(current.kv_data)
            return depth, kv_entries
        self.misses += 1
        return 0, []

    def insert(self, token_ids, kv_per_token):
        node = self.root
        for i, tid in enumerate(token_ids):
            if tid not in node.children:
                if self.total_entries >= self.max_entries:
                    return i
                node.children[tid] = TrieNode()
                self.total_entries += 1
            node = node.children[tid]
            if i < len(kv_per_token):
                node.kv_data = kv_per_token[i]
        return len(token_ids)

    def hit_rate(self):
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
```

### 第 5 步:推测解码模拟器(चरण 5: अनुमानात्मक डिकोडिंग सिम्युलेटर)

इसको अनुकूलन स्वीकार्यता दर模拟草稿与目标模型的推测解码

```python
class DraftModel:
    def __init__(self, vocab_size, acceptance_rate=0.8):
        self.vocab_size = vocab_size
        self.acceptance_rate = acceptance_rate

    def generate(self, context, num_tokens):
        tokens = np.random.randint(0, self.vocab_size, size=num_tokens)
        return tokens

    def get_probs(self, context, token):
        probs = np.random.dirichlet(np.ones(self.vocab_size))
        return probs


class TargetModel:
    def __init__(self, vocab_size):
        self.vocab_size = vocab_size

    def get_probs(self, context, tokens=None):
        if tokens is not None:
            return [np.random.dirichlet(np.ones(self.vocab_size)) for _ in tokens]
        return np.random.dirichlet(np.ones(self.vocab_size))


def speculative_decode(draft_model, target_model, context, num_speculative=5,
                       draft_cost=1.0, target_cost=10.0, verify_cost=12.0):
    total_tokens = 0
    total_cost = 0.0
    accepted_counts = []
    context = list(context)

    max_tokens = 100

    while total_tokens < max_tokens:
        draft_tokens = draft_model.generate(context, num_speculative)
        total_cost += draft_cost * num_speculative

        target_probs = target_model.get_probs(context, draft_tokens)
        total_cost += verify_cost

        accepted = 0
        for i, token in enumerate(draft_tokens):
            draft_p = draft_model.get_probs(context + list(draft_tokens[:i]), token)
            target_p = target_probs[i]

            r = np.random.random()
            acceptance_prob = min(1.0, target_p[token] / (draft_p[token] + 1e-10))

            if r < draft_model.acceptance_rate:
                accepted += 1
                context.append(token)
                total_tokens += 1
            else:
                new_token = np.random.choice(draft_model.vocab_size, p=target_p)
                context.append(new_token)
                total_tokens += 1
                break

        accepted_counts.append(accepted)

        if accepted == num_speculative:
            bonus_probs = target_model.get_probs(context)
            bonus_token = np.random.choice(draft_model.vocab_size, p=bonus_probs)
            context.append(bonus_token)
            total_tokens += 1

    sequential_cost = total_tokens * target_cost
    return {
        "total_tokens": total_tokens,
        "speculative_cost": total_cost,
        "sequential_cost": sequential_cost,
        "speedup": sequential_cost / total_cost if total_cost > 0 else 1.0,
        "avg_accepted": np.mean(accepted_counts),
        "acceptance_rate": np.mean(accepted_counts) / num_speculative,
    }


def compare_speculation_strategies(vocab_size=1000, num_trials=20):
    results = {}

    for name, acceptance_rate, spec_tokens in [
        ("Draft-target (8B->70B)", 0.78, 5),
        ("EAGLE", 0.85, 6),
        ("N-gram", 0.50, 4),
        ("No speculation", 0.0, 0),
    ]:
        if spec_tokens == 0:
            results[name] = {
                "speedup": 1.0,
                "acceptance_rate": 0.0,
                "avg_accepted": 0.0,
            }
            continue

        trial_results = []
        for _ in range(num_trials):
            draft = DraftModel(vocab_size, acceptance_rate=acceptance_rate)
            target = TargetModel(vocab_size)
            context = list(np.random.randint(0, vocab_size, size=10))
            result = speculative_decode(draft, target, context, num_speculative=spec_tokens)
            trial_results.append(result)

        results[name] = {
            "speedup": np.mean([r["speedup"] for r in trial_results]),
            "acceptance_rate": np.mean([r["acceptance_rate"] for r in trial_results]),
            "avg_accepted": np.mean([r["avg_accepted"] for r in trial_results]),
        }

    return results
```

### 第 6 步: कीट मूल्य缓存内存分析器(चरण 6: KV कैश मेमोरी प्रोफाइलर)

计算真实模型配置的关键值缓存内存需求──

```python
MODEL_CONFIGS = {
    "Llama-3-8B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 8, "gqa": True,
    },
    "Llama-3-70B": {
        "num_layers": 80, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 70, "gqa": True,
    },
    "Llama-3-405B": {
        "num_layers": 126, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 405, "gqa": True,
    },
    "Mistral-7B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 7, "gqa": True,
    },
    "GPT-4-est": {
        "num_layers": 120, "num_kv_heads": 96, "head_dim": 128,
        "model_params_b": 1800, "gqa": False,
    },
}


def kv_cache_memory(config, seq_len, dtype_bytes=2):
    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * dtype_bytes
    total = per_token * seq_len
    return {
        "per_token_bytes": per_token,
        "per_token_kb": per_token / 1024,
        "total_bytes": total,
        "total_mb": total / (1024 ** 2),
        "total_gb": total / (1024 ** 3),
    }


def memory_budget(config, gpu_memory_gb, model_dtype_bytes=2, kv_dtype_bytes=2):
    model_memory_gb = config["model_params_b"] * 1e9 * model_dtype_bytes / (1024 ** 3)
    overhead_gb = gpu_memory_gb * 0.1
    available_for_kv = gpu_memory_gb - model_memory_gb - overhead_gb

    if available_for_kv <= 0:
        return {"error": "Model does not fit in GPU memory", "model_memory_gb": model_memory_gb}

    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * kv_dtype_bytes
    max_tokens = int(available_for_kv * (1024 ** 3) / per_token)

    return {
        "gpu_memory_gb": gpu_memory_gb,
        "model_memory_gb": round(model_memory_gb, 1),
        "overhead_gb": round(overhead_gb, 1),
        "available_for_kv_gb": round(available_for_kv, 1),
        "max_total_tokens": max_tokens,
        "max_users_at_2k": max_tokens // 2048,
        "max_users_at_4k": max_tokens // 4096,
        "max_users_at_32k": max_tokens // 32768,
    }
```

## 实际应用(इसे उपयोग करें)

प्रयोग vLLM:

```python
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3-70B-Instruct",
    tensor_parallel_size=4,
    enable_prefix_caching=True,
    max_model_len=8192,
    gpu_memory_utilization=0.9,
)

params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(["Explain inference optimization in one paragraph."], params)
```

उपयोग SGLang 实现前缓存与结构化输出:

```python
import sglang as sgl

@sgl.function
def classify(s, text):
    s += sgl.system("You are a classifier. Output JSON only.")
    s += sgl.user(f"Classify this text: {text}")
    s += sgl.assistant(sgl.gen("result", regex=r'\{"label": "(positive|negative|neutral)"\}'))

runtime = sgl.Runtime(model_path="meta-llama/Meta-Llama-3-70B-Instruct", tp_size=4)
sgl.set_default_backend(runtime)

results = classify.run_batch([
    {"text": "This product is amazing!"},
    {"text": "Terrible experience."},
    {"text": "It was okay I guess."},
])
```

प्रयोग TensorRT-LLM:

```python
import tensorrt_llm
from tensorrt_llm.runtime import ModelRunner

runner = ModelRunner.from_dir("./llama-70b-trt-engine/", rank=0)

outputs = runner.generate(
    batch_input_ids=[tokenizer.encode("Explain KV caching.")],
    max_new_tokens=256,
    temperature=0.7,
)
```

## 交付成果(जहाज यह)

本课产出:
- `outputs/skill-inference-optimization.md`: निदान और अनुकूलन के लिए प्रयोग किया जाता है

## 练习(अनुশীলन)

1. 修改键值缓存分析器, तुलना FP16、FP8 和 INT4 键值缓存量化──针对 4K 上下面的Llama 3 70B,计算三种精度在 4张 A100-80GB 上最大发发用户数──INT4 键值化应大致增加用户容量至4倍──

2. 扩展连续批处理模拟器,跟踪GPU利用率,即每步已填充批槽位的比例──使用输出长度服从帕累托分布,帕雷托分布,shape=1.5、scale=20) के 50 个请求,绘制静态和连续批处理的利用率随时间变曲线──连续批处理应保持80% से अधिक के उपयोग率──

3. 实现分组查询注意力(ग्रुप-क्वेरी Attention,GQA) संस्करण के कीवर्ड का संग्रहण,`num_kv_heads < num_query_heads`❖ लामा 3 70B में 64 प्रश्न प्रमुख हैं, लेकिन केवल 8 प्रश्न प्रमुख हैं ❖ गणना पूर्ण बहु-विषयक ध्यान की स्मृति बचत की तुलना में, प्रश्न प्रमुख का संग्रहण आकार में आठ प्रतिशत में कम होना चाहिए ❖

4. 构建使用最近最少使用(Last Recently Used,LRU) 淘汰的前缓存──将最大_entries 设为500,生成 1,000 个请求,其中 60% 共享 5 个常见前之一──测量命中率,并与无限缓存比较──良好的淘汰策略应任务中率保持在 55%以上──

5. 扩展推测解码模拟器,实现 EAGLE-2 风格的树式推测──不再生成 K 个草稿词元的单链,而是生成候选树,例如 3 层、每层 2 个分支,共 8 叶候选──比较每轮验证接受总词元数与线性推测的差异──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 预填充（Prefill） | “处理提示词” | 并行计算所有输入词元的注意力；完整矩阵乘法使 GPU 核心忙碌，因此受计算限制 |
| 解码（Decode） | “生成词元” | 每次前向传播产生一个词元，每次读取完整模型权重；计算先于下一批权重到达而结束，因此受内存限制 |
| 键值缓存（KV Cache） | “缓存注意力状态” | 存储所有先前词元的键值投影，避免每个解码步骤重算，以内存换计算 |
| 连续批处理（Continuous Batching） | “动态批处理” | 任一请求完成后立即向运行批中插入新请求，每次解码迭代评估，而不等待整批完成 |
| 分页注意力（PagedAttention） | “键值缓存的虚拟内存” | 以固定大小页而非连续块分配键值缓存，消除内存碎片，并支持共享前缀的写时复制 |
| 推测解码（Speculative Decoding） | “起草并验证” | 快速草稿模型提出多个词元，再由目标模型一次前向传播验证；数学精确，可提速 2-3 倍 |
| EAGLE | “自推测解码” | 在目标模型自身隐藏状态上训练轻量头的推测解码变体，接受率高于独立草稿模型 |
| 前缀缓存（Prefix Caching） | “复用系统提示词键值” | 保存常见前缀（系统提示词、少样本示例）的已算键值条目，跨请求复用以跳过冗余预填充 |
| 运算字节比（Ops:byte Ratio） | “算术强度” | 计算运算数与内存读取字节数之比，决定工作负载受计算限制（高比值）还是内存限制（低比值） |
| 首词元时间（Time to First Token，TTFT） | “TTFT” | 从接收请求到产生首个输出词元的延迟，长提示词时主要由预填充时间决定 |

## 延伸阅读( आगे पढ़ना)

- Kwon 等, उपयोग PagedAttention 高效管理大语言模型服务的内存(2023):vLLM 论文,引入分页键值缓存管理,如今已成为推理服务的行业标准
- लेवीयथन आदि,通过推测解码实现变压器 快速推理(2023):奠基论文,证明草稿和验证推测能在获得2-3倍加速的同时,保持精确的目标模型分布
- Li 等,एग्लः推测采样需要重新思考特征不确定性(2024): लक्ष्य मॉडल स्वयं के लक्षणों पर प्रशिक्षण सिर, बजाय स्वतंत्र ड्राफ्ट मॉडल का उपयोग, ताकि स्वीकृति दर में वृद्धि हो
- Zheng 等,SGLang:高效执行结构化语言模型程序(2024): पहले से मौजूद रजिस्टर के लिए रेडिक्स ध्यान, साथ ही कई बार बड़े भाषा मॉडल के लिए एक प्रोग्रामिंग मॉडल का परिचय
- विलियम्स इ. ,  छत रेखाः बहुआयामी संरचनाओं के लिए प्रत्यक्ष दृश्यमान प्रदर्शन मॉडल(2009): प्रारंभिक छत लाइन मॉडल परिकल्पना, जो कि परिचालन के लिए एक ढांचा है।
