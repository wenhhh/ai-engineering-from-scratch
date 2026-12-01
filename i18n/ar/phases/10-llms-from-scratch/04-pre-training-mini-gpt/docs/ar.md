# 预训练迷你 GPT:124M 参数(تدريب سابق لـ GPT ميني (124M پیرامترات))

> GPT-2 Small لديه 1.24 مليار عنصر، بما في ذلك 12 مستوى من المحولات، 12 رأس الاهتمام و 768 درجة التثبيت. يمكنك استخدامها في مجال GPU واحد لمدة ساعات قليلة من التدريب الصفر. معظم الناس لا يفعلون ذلك، ولكن باستخدام نقاط التدريب المسبقة. ولكن إذا لم تتدرب شخصيا، فلن تفهم حقا ما يحدث داخل النموذج الذي يعتمد عليه.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## 學习目標 (تعليم أهداف)

- من صفر تحقيق كامل GPT-2 架构,含 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- استخدام下一词元预测(توقعات الوسائل التالية) و交叉损失(خسارة الانتروبيا المتقاطعة) ، در文本语料上训练 GPT 模型
- 实现带温度采样(اختبار درجة الحرارة)及 top-k/top-p 过的自归(Autoregressive)文本生成
-  مراقبة تدريب خسرة منحنى، تثبيت نموذج هل تعلم连贯的语言模式

## مشكلة (المشكلة)

تعرف ما هو المتحول، نظرة على رسوماته، يمكن أن تظهر الاهتمام هو كل ما تحتاج إليه، ويمكن أيضاً رسم علامات على اللوحة البيضاء على مربع من الاهتمام.

كل هذا لا يمثل فهمك لما حدث عندما تمت إعداد النموذج

采用权重绑定(重量绑定) GPT-2 Small 有 124,438,272 个参数── كل参数 تم تحديدها من خلال دورة تدريبية: 前向传播、计算损失、反向传播、更新权重── 12 个变压器块,每块 12 个注意力头,768 维嵌入空间,50,257 个词元的词表──每个模型生成一个词元,全部 1.24 亿参数都会参与一条矩阵乘链,将词元 ID 序列转换成下一个词元的概率分布──

إذا لم يتم بناءه من قبل ، فإن المواجهة هي مربع أسود. يمكنك تدوين API ، يمكنك التدوين الدقيق ، ولكن بمجرد ظهور نموذج الخيالية (الوهلوسة) ، تعيد تكرار نفسه أو رفض اتباع التعليمات ، فإنك لم تفسر نموذج التعرف له * السبب *.

هذا الدرس من الصفر بناء GPT-2 صغير، لا تحتاج إلى بيتورش، ولكن مع النمبي.

## مفهوم (المفهوم)

### GPT 架构(عماريات GPT)

GPT هو نموذج لغوي ذاتية الوصول. تعني كل مرة يتم إنتاج كلمة واحدة، وتتكون من تعديلات.

من كلمة元 ID إلى down一词元概率的完整计算图 (图)

1. 输入词元 ID,形状为 (حجم البطاقة, seq_len)
2. 查找词元嵌入(توقن إضافة) ، كل ID 映射为 768 维向量,形状为 (بث_size, seq_len, 768)
3. 查找位置嵌入 (وضع مدمج) ، كل موقع (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. ستقوم بإدخال الكلمات إلى الموقع
5. لقد مر 12 قطعة من المحولات
6. 执行最终层归一化 (تطبيع الطبقة)
7. 线性投影至词表大小,形状为 (حجم المجموعة, seq_len, vocab_size)
8. استخدام Softmax  الحصول على احتمال

هذا هو النموذج بأكمله. لا يوجد مجلد، لا يوجد دورة، فقط إدخال، الاهتمام، والشبكة والطبقة التجميع، المكونة 12 مرة.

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

### صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صانع صان

12 个块都遵循相同模式,采用前置归归归化(Pre-norm)架构──GPT-2 使用前置归归化,而不是原始变压器的后置归归归归化(Post-norm):

1. 层归一化(طبقةNorm)
2. 多头自注意力 ((رأس متعددة الاهتمام الذاتي)
3. بقية اتصال) ، إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة إضافة
4. 层归一化(طبقةNorm)
5. 前网络(شبكة تغذية إلى الأمام، FFN) ،即多层感知机(Multilayer Perceptron،MLP)
6. إضافة الإدخال إلى الإتصال

بعدم وجوده، فإنّه من الضروريّ أن يُمكن أن يُجمع 12،32 حتى 96 كتلاً، وذلك بفضل GPT-4 استخدام 120 ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 注意力: الجهاز الأساسي

خود注意力(خود انتباه) دع كل كلمة 查看之前所有词元,并决定对各词元关注多少──数学过程如下──

لكل كلمة من المواقع، من النخط الحساب ثلاثة محور:
- **查询（Query，Q）**ماذا أبحث عن؟
- **键（Key，K）**ماذا يوجد في هذا؟
- **值（Value，V）**ما المعلومات التي أحملها؟

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

بسبب الغطاء (سببية) جعل GPT ذات طبيعة عودة ذاتية.

**多头注意力（Multi-head attention）**تفرق 768 维空间 إلى 12 رأسًا ، لكل رأس 64 维── كل رأس يتعلم نمطًا مختلفًا للانتباه: واحد من الرؤوس قد يلاحظ الرئيسية و التوافقات و التوافقات ، والآخر يلاحظ المفاوضات و التوافقات ، و هناك أيضاً واحد يلاحظ الجوارة و التوافقات و التوافقات و التوافقات .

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

إضافة إلى$\sqrt{d_k}$,即 $\sqrt{64} = 8$، هو التوسع العملية. بدونها، ارتفاع حجم الجهاز المتردد يتغير، وضع اللطف أقصى إلى التدريج قرب من منطقة صفر.

### 键值缓存:推理为何更快(KV Cache: لماذا التأثير سريع)

التدريب في وقت واحد معالجة المجموعة بأكملها، التفكير في المعلومات)$N$个词元 يجب أن أعيد حسابها$N-1$الاهتمام بالكلمات، كل كلمة تولد تعقيدات$O(N^2)$,长度 $N$الإجراءات المُتكّنة$O(N^3)$.

键值缓存(Key-Value Cache,KV Cache) حل هذه المشكلة.$N+1$个词元时,只需计算新词元的Q,并查找前所有词元缓存的K、V、K、V 计算的每词元成本从 $O(N)$降至 $O(1)$ الاهتمام$O(N)$، لأنّه لا يزال يجب أن يراقب كلّ المواقع السابقة، ولكنّه يجب أن يتجنب تعدد المُقدّم على الإدخال

GPT-2 لديها 12 طبقة、12 个头,KV 缓存每词元保存 2 (K + V) x 12 طبقة x 12 رؤوس x 64 ضخم = 18,432 个值。1024 词元序列使用 32 位浮点数(32 بتة نقطة عائمة,FP32) 时占约75MB。具有 128 طبقة Llama 3 405B,单序列 KV 缓存可超过 10GB。这就是原因为内存限制.

### 预填充与解码:推理的两个阶段(الاضطراب مقابل التشريح: مراحل إستنتاج)

إلى نموذج لغة كبيرة إرسال عرضة كلمة (((فوري) ، التفكير مقسم إلى مرحلتين مختلفتين.

**预填充（Prefill）**ويعمل كل كلمة على كل الموقع، لذا يمكن أن يحسب النموذج في نفس الوقت كل التركيز على كل الموقع.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. 此阶段受内存限制,瓶是从 GPU 内存读取模型权重和KV 缓存,而不是矩阵运算本身. GPU 计算核心大多空,等内存读取. 对 GPT-2而言,无论矩阵乘法需要多少浮点运算次数(浮点运算,FLOPs), 每个解码步骤耗时都不多,因为限制因素是内存带宽.

هذا الفرق مهم جداً في نظام الإنتاج. فالتعبئة المسبقة مع زيادة قوة الحساب، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبقة مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة، والفلوكس المسبوق مع زيادة.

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

### 训练循环 ((حلقة التدريب)

تدريب نموذج لغة كبيرة هو:

خطوة تدريبية تشمل:

1. **前向传播（Forward pass）**: دع الحزمة تمر عبر كل 12 قطعة، الحصول على قيمة منطقية لكل موقع (Logits) ، أي الرفع الأقصى عدد من النقاط
2. **计算损失**: حسابات التقاطع بين القيمة المنطقية والكلمات المستهدفة، والغاية هي النقل إلى المتحركات اللاحقة.
3. **反向传播（Backward pass）**: من خلال التوسع المضاد الحسابات الكاملة 124M 参数的梯度──
4. **优化器步骤（Optimizer step）**:更新权重──GPT-2 使用 آدم,并结合学习率预热(تدفئة معدل التعلم)和余弦衰减(سقوط الساق)。

تعديل معدل التعلم أكثر أهمية مما تتوقعه. GPT-2 في 2000 خطوة من 0 预热到峰值学习率, ثم على طول منحنى السطر المتبقية انخفاض.

### GPT-2 صغير 的数字(GPT-2 صغير: الأرقام)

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

输出投影,即逻辑值头,与词元嵌入矩阵共享权重. هذا يسمى الوزن مقيد، يمكن تقليل 38M 参数، يمكن أيضاً تحسين الأداء، لأنه يضطر النموذج إلى استخدام نفس المساحة الإشارية للمدخل والخروج.

## 动手实现(بنيها)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(خطوة 1: إضافة الطبقة)

词元嵌入将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置的信息,两者相加──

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

التفريق المبدئي 0.02 من مقال GPT-2 文文──太大,初始前向传播会产生极端值,使训练不稳定;太小,所有输入的初始输出几乎一样,早期梯度信号就没有用──

### الخطوة الثانية: التأثيرات الذاتية

أولاً تحقيق الاهتمام الوحيد. في الواقع، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأساس، في الأخير والآخر.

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

سوف ينفذ هذا التكنولوجيا الثابتة العددية لن تغير الخروج ، لأن مع أي عدد دائم$c$، كل شيء$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$.

### 步骤 3:多头注意力(خطوة 3: الاهتمام متعدد الرأس)

سوف تتميز 768 维输入 إلى 12 头, لكل رأس 64 维──各头独立计算注意力,再拼拼结果,投投影回 768 维──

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

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:((بارتش، seq_len، 768) 张量变成 (بارتش، seq_len، 12, 64),再变成 (بارتش، 12, seq_len، 64) 👍

### 步骤 4:تضارب 块(خطوة 4:تضارب بلاك)

完整 Transformer 块包含: طبقة التوحيد 带残差的多头注意力 层归归归归、带残差的前网络。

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

تمتد شبكة تكوين 768 维 إدخال إلى 3,072 维، أي 4 مرات، إضافة غير حيوية، إعادة إلقاء الضوء على 768 维.

### 步骤 5: كامل GPT 模型(خطوة 5: نموذج GPT كامل)

堆叠 12 个 变压器块,前面加入嵌入层,后面加入输出投影──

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

انتباه:`logits = x @ self.embedding.token_embed.T` النتائج الإضافة إلى النتائج التي تظهر في المجموعة. هذا لا يعني فقط الحفاظ على العناصر، بل يعني أيضا أن النموذج يتفهم الكلمات، أي الوضع، والتنبؤ الكلمات، أي النتائج، عند استخدام نفس المجال.

### الخطوة 6: حلقة التدريب

تدريب حقيقي 124M 参数需要 GPU 和 PyTorch── هنا دورة تدريبية باستخدام مجرد نومبي 小模型演示机制── لجعلها حاسوبية، تبني 4 طبقات、4 个头、128 维的微型模型──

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

损失初始值接近 ln(vocable_size) ◦ بالنسبة ل 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的"th"、句号后的空格,损失便会下降──

生产中应使用亚当 优化器,结合梯度累积(渐进积累) 学习率预热和梯度剪切(梯度剪切)  前向传播、损失、反向传播、更新的循环相同,只是优化器更完善──

### 步骤 7:文本生成(خطوة 7: توليد النص)

نموذج التنبؤات بعد التدريب، كل توقعات كلمة واحدة.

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

温度(طقس) التحكم随机性── 1.0 استخدام التوزيع الأصلي، 0.5 使分布更尖、输出更确定,模型更常选择最高分项; 1.5 使分布更平坦、更随机,低概率词元机会更大── 0.0 表示贪心解码(贪心解码),始终选择概率最高的词元──

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2 为 1024──一旦 تجاوزت، يجب التخلص من أقدم الكلمات──这是大家所说的上下文窗口(Context Window)──

```figure
sampling-decoder
```

## 实际应用(استعمل ذلك)

### 完整训练与生成演示(التدريب الكامل والجيل التجريبي)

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

小语料加小模型,生成文本最多只能算部分连贯──它从训练文本学到一些字节级模式,但不能像拥有40GB 训练数据和完整 124M 参数架构的GPT-2那样泛化──重点不是输出质量,而是能够追踪每一步:嵌入查找、注意计算、前变化、逻辑投影、软max、样样──每一个操作都清晰可见──

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-gpt-architecture-analyzer.md`، هذا النص يمكن تحليل أي GPT 风格模型的架构选择――输入模型卡 (模型卡) أو التقرير التقني، فإنه سوف تفكيك التوزيع العاملات、 التصميم الاهتمام وتقليل القرارات。

## 练习(تمارين)

1. تحويل النموذج من 12 طبقة إلى 24 طبقة إلى 16 طبقة، معدل الإحصائي، ما الفرق بين عمق مضاعفة والشفافة، أي الوضع في الامتعد، مضاعفة؟

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$,بدلًا من قبل  في شبكة ReLU‬ , تمرّب على التفريق 500 خطوة, مقارنة مع الخسارة النهائية‬

3. في عمل التوليد إضافة KV 缓存── للمرة الأولى إلى الانتشار بعد حفظ كل طبقة K、V 张量,后续词元复用──分别在有缓存、无缓存时生成200 词元,比实际耗时,测量加速比──

4. 实现 top-k 采样, فقط النظر في احتمالية أعلى من k 个词元; فضلا عن top-p 采样,即核采样, 核采样), النظر في احتمالية الإجمالية تتجاوز p من الحد الأدنى من الكلمات مجموعة.

5. 构建训练损失曲线绘图器──训练1000步,绘画损失随步数变化的曲线──识别三个阶段:初速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M إلى 1.5B 参数系列 GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  عرضت تحليل النقطة تركيز وتركيز
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  كيفية استخدام 16K 张 GPU  تحويل GPT 架构 扩展到405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- سوف تحصل على مقالات رسمية
