# 预训迷你 GPT:124M 参数(پیش از آموزش یک GPT مینی (124M پارامتر))

> GPT-2 Small دارای 1.24 میلیارد پارامتر است، از جمله 12 سطر ترانسفورمتر٬ 12 تمرکز سر و 768 维 امبده شده٬ شما می توانید در یک GPU از صفر به چند ساعت آموزش آن استفاده کنید٬ بیشتر مردم هرگز این کار را نمی کنند، بلکه با استفاده از نقطه بررسی پیش آموزش می کنند٬ اما اگر شما به طور شخصی آموزش داده نشده اید، شما واقعا نمی دانید که چه اتفاقی در داخل مدل وابسته خود می افتد٬

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## 学习目标 (هدف های یادگیری)

- از صفر به طور کامل GPT-2 架构 را به دست آورد، شامل 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- استفاده下一词元预测(پیش بینی بعدی) و交叉损失(نقصان عبور از آنترپی) ، در文本语料上训练 GPT 模型
- 实现带温度采样 (→ درجه حرارت نمونه گیری)及 top-k/top-p 过的自归 (→ خود بازگشت)  Autoregressive) 文本生成
-  نظارت تمرینات خستگی منحنی، آزمایش مدل آیا学会连贯的语言模式

## 问题(مشکل)

شما می دانید که ترانسفورمور چیست، به تصویرش نگاه کنید، می توانید توجه به همه چیز که نیاز دارید را نشان دهید، و می توانید روی صفحه سفید نشان دهنده ی مربع توجه های مختلف را نشان دهید.

این همه به معنای درک شما از آنچه که در زمان تولید متن اتفاق افتاده است نیست.

GPT-2 کوچک دارای 124,438,272 参数 است. هر参数 از طریق چرخه تمرین تعیین شده است: پیش به گسترش، کاهش محاسبه، باز به گسترش، و اضافه کردن وزن. 12 块 ترانسفارمر، هر بلاک 12 个注意力头,768 维嵌入空间,50,257 个词元的词表―― هر مدل یک کلمه تولید می کند، تمامی 1.24 میلیارد参数 در یک زنجیره ی矩阵 شرکت می کنند، و کلمات ID 序列 را به توزیع احتمال یک کلمه تبدیل می کنند.

اگر تا به حال به دست ساخته نشده، شما در مقابل یک جعبه سیاه هستید. شما می توانید از API استفاده کنید، می توانید تنظیمات را تنظیم کنید، اما هنگامی که یک مدل به نظر می رسد، تکرار خود را یا عدم پیروی از دستورالعمل، شما نمی توانید مدل های شناخت را توضیح دهید.

این درس از صفر ساخت GPT-2 کوچک، بدون استفاده از PyTorch، بلکه با استفاده از numpy.

## مفهوم

### GPT 架构(عمارت GPT)

GPT یک مدل زبان خود بازگشت است. به معنای هر بار تولید یک کلمه است.

از کلمه ID تا کلمه بعدی احتمال کلمه بعدی

1. 输入词元 ID,形状为 (بچ_size, seq_len)
2. 查找词元嵌入(تکین های گنجانده شده) ، هر ID 映射为 768 维向量,形状为 (بچ_size, seq_len, 768)
3. 查找位置嵌入 (در هر موقعیت (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. به عبارت دیگر، کلمه ی "موقع" را به صورت "موقع" اضافه کنید.
5. 12 تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا
6. 执行最终层归一化 (درست نرمال سازی)
7. 线性投影至词表大小,形状为 (بچ_size, seq_len, vocab_size)
8. استفاده از نرمترین  بدست آوردن احتمال

این است که کل مدل. هیچ پیچ و جوی و هیچ چرخه ای نیست. تنها یکپارچه سازی و جمع آوری شبکه و لایه ها.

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

### بلاک ترانسفورماتور

12 个块都遵循相同模式,采用前置归归归归归化(Pre-norm) 架构。GPT-2 使用前置归归归化,而不是原始变压器的后置归归归归归归化(Post-norm):

1. 层归一化 (طبق نورم)
2. 多头自注意力 ((مجموعه ی توجه به خود)
3. باقی مانده اتصال) ، 输入加回来
4. 层归一化 (طبق نورم)
5. پیش网络(فید-فرورند شبکه،FFN)
6. بعد از اتصال، واردات رو اضافه کن

باقی تفاوت ارتباط ضروری است. بدون آن، در مقابل گسترش، تراژدی از تراژدی به بلوک 1 می رسد و از بین می رود. اگر وجود داشته باشد، تراژدی از طریق آن می تواند از طریق تخلف به طور مستقیم به هر لایه ای حرکت کند. بنابراین می توان 12٬32 تا 96 بلوک را جمع آوری کرد.

### توجه: مکانیسم اصلی)

خود注意力 (خود توجه) بگذارید هر کلمه را ببینید قبل از همه کلمات را ببینید،并 تصمیم به توجه به هر کلمه را ببینید.

برای هر موقعیت کلمه، از input محاسبه سه قطر:
- **查询（Query，Q）**من دنبال چه چیزی هستم؟
- **键（Key，K）**من چه چيزي رو دربر دارم؟
- **值（Value，V）**چه چيزي را با خودم ميارم؟

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

因果掩码(سبب ماسک) اجازه دهید GPT 具有自归性质──位置 5 می تواند به موقعیت 0-5 توجه کند، اما نمی تواند به موقعیت آینده توجه کند 6、7、8 等، جلوگیری از مدل در تمرین دوران دزدی در آینده

**多头注意力（Multi-head attention）**به ترتیب 768 维空间 را به 12 头, هر头 64 维── هر头学习不同注意模式: یک头可能追踪主谓一致等句法关系,另一个追踪同义词等语义相似性,还有一个追踪相邻词等位置接近性──12 头的输出拼接起来,再投影回 768 维──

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

از$\sqrt{d_k}$،即 $\sqrt{64} = 8$,                                                                                                                                                                                                                                                               

### 键值缓存:推理为何更快(KV Cache: چرا زیرنویس سریع است)

训练时一次处理整个序列,推理(Inference) 时每次生成一个词元――若不优化,生成第 $N$个词元 باید دوباره محاسبه شود$N-1$توجه به هر کلمه، پیچیدگی هر کلمه$O(N^2)$,长度 $N$                             $O(N^3)$

键值缓存(Key-Value Cache,KV Cache) حل این مشکل بود.$N+1$个词元时, فقط نیاز به محاسبه Q از کلمات جدید,并查找此前所有的词元缓存的 K、V、K、V 计算的每个词元成本从 $O(N)$降至$O(1)$ توجه به تعداد هنوز هم نیاز دارد$O(N)$، چون هنوز هم باید به تمام موقعیت های قبلی توجه کند اما از تکرار ضربات در ورودی اجتناب کند.

GPT-2 دارای 12 لایه、12 个头,KV 缓存每词元保存 2 (K + V) x 12 لایه x 12 سر x 64 dims = 18,432 个值。1024 词元序列使用 32 位浮点数(32 بیت Floating Point,FP32) 时占约75MB。 دارای 128 لایه Llama 3 405B,单序列 KV 缓存可超过10GB。这是长上下文推理受内存限制的原因──

### 预填充与解码:推理的两个阶段(پیش بینی در مقابل رمزگذاری: دو مرحله از فرض)

به عنوان مثال، در این مقاله، ما به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان یک مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال، به عنوان مثال

**预填充（Prefill）**و در حال پردازش کل کلمات. تمام کلمات شناخته شده است، بنابراین مدل می تواند همزمان تمام توجه مکان محاسبه. در این مرحله محدود محاسبه شده است. GPU با استفاده از کامل吞吐量 را به طور کامل در A100 بالا، 1000 کلمه کلمه به عنوان کلمات.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. 此阶段受内存限制,瓶是从 GPU 内存读取模型权重和 KV缓存,而不是矩阵运算本身. GPU 计算核心大多空,等内存读取. 对于 GPT-2而言,无论矩阵乘法需要多少浮点运算次数(浮点运算,FLOPs),每个解码步骤耗时不大,因为限制因素是内存带宽.

این تفاوت برای سیستم تولید مهم است. √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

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

### 训练循环(حلق آموزش)

آموزش مدل زبان است که در میان دو کلمه ی واقعی و دو کلمه ی واقعی تقسیم بندی و تقسیم بندی می شود.

یک مرحله آموزش شامل:

1. **前向传播（Forward pass）**: اجازه دهید که دسته ها از طریق تمام 12 تا بلوک، به دست آوردن هر مکان ارزش منطقی (logits) ، یعنی نرم حداکثر پیش از تقسیم.
2. **计算损失**: محاسبه منطق ارز و هدف کلمات بین صفت, هدف است در حال ورود به بعد انتقال یک.
3. **反向传播（Backward pass）**: از طریق برعکس پخش محاسبه تمام 124M 参数 در درجه
4. **优化器步骤（Optimizer step）**:更新权重──GPT-2 使用 آدم,并结合学习率预热(درگیری در درجه حرارت)和余弦衰减(سوال کوسین)。

تغییر نرخ یادگیری مهم تر از آنچه شما انتظار دارید است. GPT-2 در 2000 مرحله اول از 0 预热到峰值学习率، سپس در طول منحنیات余弦 کاهش می یابد.

### GPT-2 کوچک 的数字(GPT-2 کوچک: اعداد)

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

输出投影، یعنی ارزش منطقی، با کلمات در矩阵 اشتراک وزن. این به عنوان وزن بسته، می تواند 38M 参数 را کاهش دهد، همچنین می تواند عملکرد را افزایش دهد، زیرا آن را مجبور می کند مدل برای واردات و خروج با استفاده از فضای نمایش یکسان است.

## 动手实现(بنیادش کنید)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层( مرحله 1: ورق گذاری لایه)

词元嵌入将 50,257 个可能词元各自映射为 768 维向量――位置嵌入加入词元在序列中处位置的信息,两者相加――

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

ابتداء استاندارد تفاوت 0.02 از GPT-2 论文。 خیلی بزرگ، ابتداء پیش به گسترش خواهد بود تا حداکثر ارزش تولید کند، باعث می شود تمرین غیر مستحکم؛ خیلی کوچک، تمام ورودی ها تقریباً مانند، اولین درجه اشعارات وجود ندارد。

### 步骤 2:带因果掩码的自注意力(步骤 2: خود توجه با ماسک علت)

پیش از این، تمرکز یکگانه را تحقق بخشید.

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

نرم حداکثر 实现 در 取指数前先减最大值,否则 exp(large_number) 会溢出为无穷―― این تکنیک ثبات عددی نمی تواند محصول را تغییر دهد، زیرا با هر عدد ثابت $c$، همه چیز رو دارم$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$

### 步骤 3:多头注意力(پای 3: توجه چند سر)

به ترتیب 768 维输入 به 12 头, هر头 64 维──各头独立计算注意力,再拼拼结果,投影回 768 维──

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

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:((بچ، seq_len، 768) 张量变成 (بچ، seq_len، 12, 64),再变成 (بچ، 12, seq_len، 64) 👍这样 12 个头各有自己的 (seq_len، 64) 矩阵来计算注意力──计算后反向操作:(بچ، 12, seq_len, 64) 变成 (بچ، seq_len, 12, 64),最后变成 (بچ، seq_len, 768) 👍

### 步骤 4:ترانسفارمر 块( مرحله 4:ترانسفارمر بلاک)

完整变压器 块包含:层归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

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

پیش شبکه把 768 维输入扩展到 3,072 维,即 4 倍,施加非线性,再投影回 768 维. این مدل پس از گسترش، برای هر موقعیت، نمایش داخلی بیشتری ارائه می دهد. GPT-2 با استفاده از واحد خط خطی اشتباهات بلند (GELU) فعال می شود.

### 步骤 5: کامل GPT 模型( مرحله 5: مدل کامل GPT)

堆叠 12 个 块 变压器,前面加入嵌入层,后面加入输出投影──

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

توجه کنید:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵―― این نه تنها به صرفه جویی در پارامنت ها، بلکه به معنای این است که مدل در درک کلمات، یعنی嵌入، و پیش بینی کلمات، یعنی输出، زمانی که با استفاده از همان در فضای استوالی٬٬

### مرحله 6: چرخه آموزش

واقعا آموزش 124M 参数 نیاز به GPU و PyTorch。 در اینجا چرخه آموزش با استفاده از خالص numpy 小模型演示机制── برای انجام محاسبه قابل اجرا، با استفاده از 4 لایه、4 个头、128 维的微型模型──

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

损失初始值接近 ln(vocab_size) ―― برای 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的 "th"、句号后的空格,损失便会下降──

生产中应使用 آدم 优化器,结合梯度累积(درجات تجمع) 学习率预热和梯度剪切 (درجات برش)                                                                                                                                                                                                                                            

### 步骤 7:文本生成(پای مرحله 7: تولید متن)

از طریق استفاده از الگوی پس از تمرین، هر پیش بینی یک کلمه است. از طریق استفاده از الگوی در میان توزیع، می توان از هر پیش بینی، همچنین می توان به طور کامل انتخاب کرد.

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

温度(温度) کنترل随机性。1.0 使用原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(贪心解码),始终选择概率最高的词元──

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2为 1024―― یک بار خارج شد,就必须丢弃最早的词元――这是大家说的上下文窗口 (上下文窗口) 

```figure
sampling-decoder
```

## 实际应用(استفاده کنید)

### 完整训练与生成演示(مکمل آموزش و نسل نمایش)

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

کوچک语料加小模型,生成文本最多只能算部分连贯──它从训练文本学到一些字节级模式,但不能像拥有40GB 训练数据和完整的124M 参数架构的GPT-2那样泛化──重点不是输出质量,而是能够追踪每一步:嵌入查找、注意计算、前变化、逻辑投影、软max、样样──每个操作都清晰可见──

## 交付成果(باده اش)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`, این بخش کلمه می تواند هر GPT 风格模型的架构选择――输入模型卡 (نمونه کارت) یا گزارش فنی را تجزیه کند، تقسیم بندی پارامترها٬ توجه طراحی و تصمیم گیری های کوچک را تجزیه می کند٬

## تمرینات

1. مدل را از 12 سطر ٬ 12 سطر به 24 سطر ٬ 16 سطر تغییر دهید٬ آمارها٬ عمق دوبرابر و عرض، یعنی ابعاد داخل، دوبرابر چه تفاوت دارد؟

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$,بدل با ReLU  در شبکه  , آموزش 500 قدم ,مقایسه با خسارت نهایی 

3. در تابع تولید شامل KV 缓存。 اولین پیش به گسترش بعد از ذخیره هر لایه K、V 张量,后续词元复用。分别在有缓存、无缓存时生成 200 词元,比实际耗时,测量加速比。

4. 实现 top-k 采样, فقط به احتمال بالا k 个词元 را در نظر بگیرید; و همچنین top-p 采样,即核采样, 核采样),考虑累计概率超过 p 的最小词元集合──在温度 0.8 下比较 top-k=50 با top-p=0.95 的输出质量──

5. 构建训练损失曲线绘图器――训练1000步,绘画损失随数变化的曲线――识别三个阶段:初期快速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合――不管训练128维模型还是GPT-4,曲线形状都相同――

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M تا 1.5B 参数系列 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  پیشنهاد شده است 论文 اصلی ترانسفارمر تمرکز و توجه
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  چگونه از 16K 张 GPU استفاده کنیم GPT 架构 را به 405B 参数 گسترش دهیم
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- به پیش از پر کردن، حل کردن و KV 缓存分析 رساله های رسمی
