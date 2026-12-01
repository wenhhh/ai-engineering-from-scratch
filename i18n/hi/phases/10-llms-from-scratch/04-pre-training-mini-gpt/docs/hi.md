# 预训迷你 GPT:124M 参数(मिनी GPT (124M पैरामीटर) का पूर्व-प्रशिक्षण

> GPT-2 Small में 1.24 बिलियन पैरामीटर हैं, जिनमें 12 लेयर ट्रांसफार्मर शामिल हैं ✓ 12 ध्यान हेड और 768 维嵌入. आप इसे शून्य से प्रशिक्षण के लिए कुछ घंटों के साथ एक ही GPU पर उपयोग कर सकते हैं ✓ अधिकांश लोग इसे कभी नहीं करते हैं, बल्कि पूर्व-प्रशिक्षण जांच बिंदु का उपयोग करते हैं ✓ लेकिन यदि आपने व्यक्तिगत रूप से प्रशिक्षण नहीं किया है, तो आप वास्तव में नहीं समझते हैं कि अपने निर्भर मॉडल के अंदर क्या होता है ✓

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से पूर्ण जीपीटी-2 架构, जिसमें 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头 शामिल हैं
- प्रयोग下一词元预测(Next-token भविष्यवाणी)和交叉损失(क्रॉस-एन्ट्रोपी हानि),在文本语料上训练 GPT 模型
- 实现带温度采样 (उष्णता नमूना)及 शीर्ष-क/शीर्ष-पी 过的自归 (स्वतः स्वत)
- 监控训练损失曲线,验证模型是否学会连贯的语言模式

## 问题(प्रश्न)

आप जानते हैं कि ट्रांसफार्मर क्या है, इसके चित्रों को देख, ध्यान देने योग्य है कि आपको क्या चाहिए, और यह भी एक चौड़ाई पर चित्रित किया जा सकता है।

ये सब आपको यह समझने की अनुमति नहीं देते कि मॉडल के निर्माण के दौरान क्या हुआ।

权重绑定 (权重绑定) 重绑定) के GPT-2 Small में 124,438,272 参数 हैं। प्रत्येक घटक प्रशिक्षण चक्र के माध्यम से निर्धारित किया गया हैः前向传播、计算损失、反向传播、更新权重──12 块 ट्रांसफॉर्मर 块, प्रत्येक ब्लॉक 12 个注意力头,768 维嵌入空间,50,257 个词元的词表── प्रत्येक मॉडल एक शब्द उत्पन्न करता है, सभी 1.24 अरब घटक एक रक्शांक गुणांक श्रृंखला में भाग लेते हैं, शब्द आईडी 序列 को निम्न में परिवर्तित करेंगे एक शब्द元 का संभाव्यता वितरण──

यदि आपने कभी भी इसे बनाया है, तो आप एक ब्लैक बॉक्स का सामना कर सकते हैं। आप एपीआई को अनुकूलित कर सकते हैं, इसे ठीक कर सकते हैं। लेकिन एक बार जब मॉडल का एक भ्रम प्रकट होता है, तो आप निर्देशों का पालन करने से इनकार करते हैं।

इस वर्ग में शून्य से निर्माण GPT-2 छोटा, PyTorch की आवश्यकता नहीं है, बल्कि numpy के साथ।

## 概念(कन्सेप्ट)

### GPT 架构(GPT वास्तुकला)

जीपीटी एक स्व-घटनीय भाषा मॉडल है। इसका अर्थ है कि प्रत्येक बार एक शब्द उत्पन्न होता है, और इसके बाद सभी शब्दों की स्थिति होती है।

शब्द से शब्द की पहचान तक निम्न शब्द की संभावना के पूर्ण गणना चित्र (Computation Graph) इस प्रकार हैः

1. 输入词元 ID,形状为 (बैच_साइज, seq_len)
2. 查找词元嵌入(टोकन एम्बेडिंग), प्रत्येक आईडी 映射为 768 维向量,形状为 (बच_साइज, seq_len, 768)
3. 查找位置嵌入, प्रत्येक स्थान (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. शब्द को स्थान में सम्मिलित करना
5. 12 ट्रान्सफॉर्मर ब्लॉक से गुजर चुके हैं।
6. 执行最终层归一化 (अंतिम स्तर पर पुनः प्राप्ति)
7. 线性投影至词表大小,形状为 (बैच_साइज, सेक्_लेन, वोकैब_साइज)
8. प्रयोग सॉफ्टमैक्स  प्राप्त概率──

यह संपूर्ण मॉडल है। इसमें कोई गुच्छा नहीं है, कोई चक्र नहीं है, केवल सम्मिलित, ध्यान, पूर्ववर्ती नेटवर्क और परतों का एकीकरण है, 12 बार संकलित है।

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### ट्रांसफार्मर 块(ट्रांसफार्मर ब्लॉक)

12 个块都遵循相同模式,采用前置归归归归化(Pre-norm) संरचना。GPT-2 使用前置归归归化, बजाय मूल ट्रांसफॉर्मर के बाद置归归归归归化(Post-norm):

1. 层归一化(LayerNorm)
2. 多头自注意力 (बहु-मुख्य स्व-ध्यान)
3. शेष अंतर कनेक्शन)
4. 层归一化(LayerNorm)
5. 前网络(फीड-फॉर्वार्ड नेटवर्क,FFN),即多层感知机(मल्टीलेयर पर्सेप्ट्रॉन,MLP)
6. शेष कनेक्शन, इनपुट जोड़ें और वापस आओ

शेष अंतर कनेक्ट करना महत्वपूर्ण है। इसके बिना, विपरीत प्रसारण (Backpropagation) का स्तर 1 ब्लॉक तक पहुंचता है तो गायब हो जाएगा; इसके साथ, स्तर पार कर सकता है।

### ध्यान: कोर तंत्र

स्व ध्यान (स्व ध्यान) प्रत्येक शब्द को पहले सभी शब्द देखने दें,并决定对各词关注多少──数学过程如下──

प्रत्येक शब्द की स्थिति के लिए, इनपुट से गणना तीन स्तंभों सेः
- **查询（Query，Q）**मैं क्या खोज रहा हूँ?
- **键（Key，K）**मैं क्या शामिल है?
- **值（Value，V）**मैं क्या सूचना ले कर आया हूँ?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

कारणों का कारण है कि GPT को स्व-प्रतिगमन की प्रकृति है। स्थिति 5 में 0-5 की स्थिति पर ध्यान दिया जा सकता है, लेकिन 6、7、8 आदि की स्थिति पर ध्यान नहीं दिया जा सकता है।

**多头注意力（Multi-head attention）**768 维空间 को 12 头, प्रति头 64 维── में विभाजित करना प्रत्येक सिर को अलग ध्यान मोड सीखने की अनुमति देता हैः एक सिर मुख्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी और अन्य शब्द समानार्थी या अन्य शब्द के समान रूप से अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग अलग

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

$\sqrt{d_k}$,即 $\sqrt{64} = 8$, है संकुचित ऑपरेशन. . . इसके बिना, उच्च आयामी विणकीय मात्रा में अंक जमा होगा, इसे नरम अधिकतम ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर ढ़लकर 

### 键值缓存:推理为何更快(KV कैशः क्यों तर्क तेजी से है)

訓練時一次處理全序列,推理(उल्लेखना) 时每次生成一个词元──若不优化,生成第 $N$个词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N-1$个词元的注意, प्रत्येक उत्पन्न शब्द के जटिलता为 $O(N^2)$,长度 $N$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(N^3)$

键值缓存(Key-Value Cache,KV Cache) इस समस्या को हल किया गया है──计算每个词元的 K 和 V 后,将它们保存──生成第 $N+1$个词元时, बस नए शब्द के Q को गणना करने की आवश्यकता है,并查找前列所有的词元缓存的 K、V──K、V 计算的每词元成本从 $O(N)$降至 $O(1)$ ध्यान $O(N)$, क्योंकि अभी भी सभी पूर्व स्थानों पर ध्यान देना है, लेकिन इनपुट पर दोहराव矩阵 गुणा को बचाने के लिए।

GPT-2 में 12 層、12 个头,KV 缓存每词元保存 2 (K + V) x 12 परतें x 12 हेड x 64 डिम्स = 18,432 个值。1024 词元序列 उपयोग 32 位浮点数(32-बिट फ्लोटिंग पॉइंट,FP32) समय लगभग 75MB──128-स्तर के Llama 3 405B के साथ, एकल क्रम KV 缓存 10GB से अधिक हो सकता है。 यही कारण है कि यह 10GB से अधिक है。

### 预填充与解码:推理的两个阶段(पूर्व पूर्ति बनाम डिकोडिंगः दो चरणों का तर्क)

                                                                                                                                                                                                                                                              

**预填充（Prefill）**और पूरे प्रस्ताव शब्द को संसाधित करने की प्रक्रिया करें। सभी शब्द ज्ञात हैं, इसलिए मॉडल सभी स्थानों का ध्यान एक साथ गणना कर सकता है। इस चरण में गणना की सीमा है, जीपीयू को पूर्ण吞吐量 से एक रैंक गुणा करने की आवश्यकता है।

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元──此阶段受内存限制,瓶是从 GPU 内存读取模型权重和KV 缓存,而不是矩阵运算本身──GPU 计算核心大多空,等待内存读取──对GPT-2而言,无论矩阵乘法需要多少浮点运算次数(浮点运算,FLOPs),每个解码步骤耗时不多,因为限制因素是内存带宽──

यह अंतर उत्पादन प्रणाली के लिए महत्वपूर्ण है। GPU के साथ पूर्व-भरण संचय क्षमता में वृद्धि, FLOPS में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि, पूर्व-भरण में वृद्धि।

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环 (प्रशिक्षण लूप)

大语言模型训练就是下一词元预测──给定词元 [0, 1, 2, ..., N-1],预测 [1, 2, 3, ..., N]──损失函数是模型预测概率分布与真实下一词元之间的交叉──

एक प्रशिक्षण चरण में शामिल हैंः

1. **前向传播（Forward pass）**: सभी 12 ब्लॉक को गुज़रने दो, प्रत्येक स्थान के लिए लॉजिक मान प्राप्त करो, अर्थात् सॉफ्टमैक्स पूर्व का अंश संख्या।
2. **计算损失**: गणना तर्क मूल्य और लक्ष्य शब्द के बीच के पार, लक्ष्य है में प्रवेश करने के लिए बाद में स्थानांतरित करने वाला एक।
3. **反向传播（Backward pass）**: विपरीत दिशा में संचरण के माध्यम से गणना की गई 124M 参数 की डिग्री
4. **优化器步骤（Optimizer step）**:更新权重──GPT-2 使用 आदम,并结合学习率预热(शिक्षा दर गर्म) 和余弦衰减(कोसाइन गिरावट)。

सीखने की दर को समायोजित करना आपके अनुमान से अधिक महत्वपूर्ण है। जीपीटी-2 में पहले 2,000 चरणों में 0 से पूर्व गर्मी से लेकर शिखर मूल्य तक सीखने की दर, फिर शेष स्ट्रिंग वक्र रेखा में गिरावट आती है।

### GPT-2 छोटा 的数字(GPT-2 छोटा: संख्याएँ)

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, अर्थात् तार्किक मूल्य, के साथ शब्द सम्मिलित矩阵 साझा भार। इसे भार बंधन कहा जाता है, 38M 参数 को कम किया जा सकता है, यह प्रदर्शन को भी बढ़ा सकता है, क्योंकि यह इनपुट और आउटपुट के लिए एक ही अभिव्यक्ति अंतरिक्ष का उपयोग करने के लिए मजबूर मॉडल है।

## 动手实现(यह निर्माण)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(चरण 1: सम्मिलित परत)

词元嵌将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置的信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

प्रारंभिककरण मानक अंतर 0.02 GPT-2 से 论文── बहुत बड़ा, प्रारंभिक प्रारंभिक प्रसारण के लिए एक चरम मूल्य उत्पन्न होता है, प्रशिक्षण अस्थिर बनाता है; बहुत छोटा, सभी इनपुट के प्रारंभिक आउटपुट लगभग समान होते हैं, प्रारंभिक स्तर के संकेतों पर कोई उपयोग नहीं होता है──

### 步骤 2:带因果掩码的自注意力(步骤 2: कारणात्मक मुखौटा के साथ आत्म-ध्यान)

पहले एक-एक ध्यान प्राप्त करें। इसके कारण छिपा हुआ साफ्टमैक्स में भविष्य की स्थिति को नकारात्मक रूप से निर्धारित करें, सुनिश्चित करें कि प्रत्येक स्थिति केवल स्वयं और पहले की स्थिति पर ध्यान केंद्रित कर सके।

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减去最大值,否则 exp(large_number) 会溢出为无穷―― इस प्रकार के अंक स्थिरता तकनीक का आउटपुट नहीं बदलेगा, क्योंकि किसी भी सामान्य संख्या के लिए $c$, सब कुछ है $\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$

### 步骤 3:多头注意力(चरण 3: मल्टी हेड ध्यान)

768 维输入分为12 头,每头64 维──各头独立计算注意力,再拼拼结果,投影回 768 维──

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:(बैच, seq_len, 768) 张量变成 (बैच, seq_len, 12, 64),再变成 (बैच, 12, seq_len, 64) 👍 इस प्रकार 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力──计算后反向操作:(बैच, 12, seq_len, 64) 变成 (बैच, seq_len, 12, 64),最后变成 (बैच, seq_len, 768) 👍

### 步骤 4:ट्रांसफॉर्मर 块(चरण 4:ट्रांसफॉर्मर ब्लॉक)

完整变形器 块包含: परत归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

पहले 768 维输入 को 3,072 维, यानी 4 गुना तक विस्तारित किया गया, अतिरिक्त अ线性, पुनःप्रक्षेपण वापस 768 维. इस प्रकार के पहले विस्तार के बाद संकुचन का मॉडल, प्रत्येक स्थान के लिए अधिक व्यापक आंतरिक अभिव्यक्ति प्रदान करता है।

### 步骤 5:完整 GPT 模型(चरण 5: पूर्ण GPT मॉडल)

堆叠 12 个 ट्रांसफार्मर 块,前面加入嵌入层,后面加入输出投影──

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

ध्यान权重绑定:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵── यह न केवल पैरामीटर को बचाने का अर्थ है, बल्कि मॉडल में समझने वाले शब्दों, यानी嵌入,和预测词元, यानी आउटपुट, का उपयोग करते समय एक ही आयाम अंतरिक्ष──

### 步骤 6: प्रशिक्षण चक्र

वास्तविक प्रशिक्षण 124M 参数 आवश्यकता GPU और PyTorch  यहाँ प्रशिक्षण चक्र शुद्ध numpy के साथ छोटा मॉडल प्रदर्शन तंत्र  के लिए गणना करने के लिए, 4 स्तर  4                                                                                                                                                                                                                                          

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

损失初始值接近 ln(vocab_size) ⋅ 256 词元的字节级词表,就是 ln(256) = 5.55──随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的"th"、句号后的空格,损失便会下降──

生产中应使用亚当 优化器,结合梯度累积(梯度积累) 、学习率预热和梯度剪裁(梯度剪裁) ⋅前向传播、损失、反向传播、更新的循环相同,只是优化器更完善──

### 步骤 7:文本生成(चरण 7: पाठ पीढ़ी)

जीवन के दौरान उपयोग प्रशिक्षण के बाद के मॉडल, प्रत्येक पूर्वानुमान एक शब्द है।

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度(तापमान) नियंत्रण随机性。 1.0 使用原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(贪心解码),始终选择概率最高的词元。

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2为 1024── एक बार बाहर निकल जाने पर, सबसे पहले के शब्दों को त्यागना पड़ता है── यही सब कहते हैं 上下文窗口

```figure
sampling-decoder
```

## 实际应用(इसे उपयोग करें)

### 完整训练与生成演示(पूर्ण प्रशिक्षण और पीढ़ी डेमो)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

छोटे भाषाई सामग्री और छोटे मॉडल, उत्पन्न पाठ का अधिकांश भाग केवल गणना भाग连贯── यह प्रशिक्षण पाठ से कुछ वर्णमाला स्तर के मॉडल तक सीखता है, लेकिन 40GB  प्रशिक्षण डेटा और पूर्ण 124M 参数 संरचना के GPT-2 उस तरह से पंचांग नहीं है।

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`, इस टिप्पणियाँ शब्द का विश्लेषण कर सकते हैं किसी भी GPT 风格模型的架构选择――输入模型卡 (Model card) या तकनीकी रिपोर्ट, यह तत्वों के वितरण, ध्यान डिजाइन और संकुचित निर्णयों को तोड़ देगा――

## 练习(अनुশীলन)

1. 12 परतों से 12 परतों तक के मॉडल को 24 परतों तक 16 परतों तक बदलना, सांख्यिकीय पैरामीटरों में गहराई में गुना और चौड़ाई में अंतर क्या है?

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, प्रतिस्थापन पूर्व नेटवर्क में ReLU──分別訓練 500 步,比较最终损失──

3. केवी 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 缓存 में शामिल हों 

4. 实现 टॉप-के 采样, केवल उच्चतम के 个词元 की संभावना को ध्यान में रखें; तथा टॉप-पी 采样,即核采样,核采样), 考虑累计概率超过 p के न्यूनतम के 词元集合──在温度 0.8下比较 टॉप-के=50与 टॉप-पी=0.95 के आउटपुट质量──

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随步数变化的曲线──识别三个阶段:初期快速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读( आगे पढ़ना)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M से 1.5B 参数系列 के GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  प्रस्तावित संकुचित बिंदु जमा ध्यान और बहु-उद्देश्य के मूल ट्रांसफार्मर 论文
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- मेटा  कैसे 16K 张 GPU का उपयोग करने के लिए GPT 架构 विस्तार करने के लिए 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- पूर्व भरण, विघटन और KV  कैश स्टोरेज विश्लेषण औपचारिक रूप से कार्यवाही
