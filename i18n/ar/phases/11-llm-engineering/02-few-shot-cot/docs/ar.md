# نوع من التفكير والفكر والفكر

> 告诉模型做什么,是编写提示词;向它展示如何思考,是工程设计.                                                                                                                                                                                                                                                    

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## 學习目標 (تعليم أهداف)

- 选择并格式化示范样例,实现少样本提示(قليل من إطلاق النار) ، بقدر الإمكان تحسين معدلات تحديد المهام
- 运用思维链(سلسلة التفكير،CoT) التفكير، تحسين تطبيق المشكلة الرياضية وغيرها من الخطوات
- 构建思维树(شجرة التفكير)提示词,探索多条推理路径并选择最佳路径
- في دراسة المعدل المحدد (BENCHMARK) ، يتم قياس صفر نموذج

## مشكلة (المشكلة)

أنت بنيت تطبيقًا تدريجيًا في الرياضيات. تُقال:  حل هذه التطبيقات.  في المهارات الرياضية القياسية، يصل نسبة الوصول إلى GPT-5 إلى 94%.

加上五个英文单词 دعونا نفكر خطوة بخطوة(دعونا نفكر خطوة بخطوة) ، فإن معدل الادقة يرتفع إلى 91%──إضافة عدة أمثلة حل كاملة، يمكن الوصول إليها 95%──模型相同,温度相同,API 成本相同──الفرق الوحيد هو أنك أعطيت ورقة النموذج المخطوطة──

هذا ليس مجرد فرصة، بل هو طريقة عمل التفكير. البشر لن يحلوا مشكلة متعددة الخطوات بفكر واحد، كما هو الحال مع Transformer. عندما تضطر النموذج إلى إنتاج الكلمات المتوسطة.

ولكن التفكير بالتدريج هو مجرد نقطة البدء. إذا كان هناك طريقة للتفكير في الخمسة أشكال، فستجري التصويت الأغلبية مرة أخرى. إذا كان هناك نموذج يبحث عن شجرة إمكانات، ويقيم التفريق وقطع الأغصان. إذا كان هناك تغيير في استخدام الأدوات والتفكير.

## مفهوم (المفهوم)

### 零样本与少样本:示例何时胜过指令(صفر إطلاق ضد عدد قليل من إطلاق: عندما تغلب الأمثلة على التعليمات)

零样本提示(零射击提示) فقط أعط النموذج المهمة، لا تقدم محتوى آخر.

وذلك في عام 2022) على 8 أساسيات تم إجراء القياسات. بالنسبة للمهمات البسيطة مثل فئات العاطفة، فإن الفجوة بين أداء الصيغة الصفحة والنموذج القليل هي 2% من خلال. بالنسبة للمهمات المعقدة مثل الحسابات والرموزات المتعددة الخطوات، فإن معدل التأكد من العينة القليل هو 10-25%.

فهم 直观是: النموذج هو إرشاد بعد الضغط. أنت مباشرة عرض النموذج المخرج، وليس مجرد وصف. مباشرة إرشاد عملية التفكير، وليس مجرد تفسير.

```mermaid
graph TD
    subgraph Comparison["零样本与少样本（Zero-Shot vs Few-Shot）"]
        direction LR
        Z["零样本（Zero-Shot）\n‘为这条评论分类’\n模型猜测格式\nGSM8K 准确率 78%"]
        F["少样本（Few-Shot）\n‘以下是 3 个示例……\n现在为这条评论分类’\n模型匹配模式\nGSM8K 准确率 85%"]
    end

    Z ~~~ F

    style Z fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

**少样本占优的场景：**المفاهيم الخاصة في مجال المهام الحساسة للشكل، والفئات، والإجراءات المنسيقية، ومع أي مهام تتطلب أن تكون مطابقة للنموذج المحدد.

**零样本占优的场景：** simple fact problems ‬مثلة تقيد المهام الإبداعية الإبداعية، وكذلك البحث عن أمثلة جيدة من المهام التي تكون أكثر صعوبة من كتابة تعليمات جيدة‬‬‬

### نموذج اختيار:相似优于随机(مثال اختيار: ضربات مشابهة عشوائية)

المثال ليس فعالاً بنفس الطريقة. في المهام المفصلة، هناك ثلاثة مبادئ:

1. **语义相似度（Semantic similarity）**:选择嵌入空间(مجال الإدمج) 中最接近输入的示例
2. **标签多样性（Label diversity）**: مثال يجب تغطية جميع النفذات
3. **难度匹配（Difficulty matching）**: مدى تعقيدات مشكلة تطابق الهدف

أفضل أمثلة لعدد المهام هي 3-5 ∼ 3 ∼، أقل من 3 ∼، النموذج ليس لديه نموذج إرسال إشارات كاف؛ أكثر من 5 ∼، والإيرادات تبدأ في الانخفاض، والإضاعة على النوافذ التالية.

### 思维链:给模型草稿纸(سلسلة التفكير: إعطاء نماذج ورقة شرائح)

فكرتها بسيطة جدا: لا تطلب فقط النموذج للرد، بل أولاً تطلب من ذلك أن يظهر الخطوات التفكيرية.

```mermaid
graph LR
    subgraph Standard["标准提示（Standard Prompting）"]
        Q1["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> A1["答：11"]
    end

    subgraph CoT["思维链提示（Chain-of-Thought Prompting）"]
        Q2["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> R2["Roger 原有 5 个。\n2 罐各 3 个 = 6。\n5 + 6 = 11."] --> A2["答：11"]
    end

    style Q1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style A2 fill:#1a1a2e,stroke:#51cf66,color:#fff
```

من الآلية على وجه الخصوص، لماذا هذا فعال؟ المتحول ينجز كل كلمة في الكلمة التالية على النحو التالي. بدون كوت، يجب أن يضغط النموذج كله على التفكير إلى حالة مخفية من المنتقل إلى الأمام والانتشار إلى الأمام.

**GSM8K 基准（小学数学，8.5K 道题）：**

| 模型 | 零样本（Zero-Shot） | 零样本 CoT | 少样本 CoT |
|-------|-----------|---------------|--------------|
| GPT-4o | 78% | 91% | 95% |
| GPT-5 | 94% | 97% | 98% |
| o4-mini（推理，Reasoning） | 97% | — | — |
| Claude Opus 4.7 | 93% | 97% | 98% |
| Gemini 3 Pro | 92% | 96% | 98% |
| Llama 4 70B | 80% | 89% | 94% |
| DeepSeek-V3.1 | 89% | 94% | 96% |

**关于推理模型（Reasoning models）。**أوبن إي أوتو (أو أوتو) و ديب سيك-ر1 وما إلى ذلك، سوف يكون في النتائج المخرجة قبل أن تعمل في الخليط التفكير.

هناك نوعان من الـ "كوت":

**零样本 CoT（Zero-shot CoT）**في المقالة الأخيرة، أضف: دعونا نفكر خطوة بخطوة، لا حاجة إلى أمثلة.

**少样本 CoT（Few-shot CoT）**: توفير مثالات تتضمن خطوات التفكير. انها أكثر فعالية من صفر نموذج CoT، لأن النموذج يمكن أن ترى ما تتوقعه بشكل صحيح.

**CoT 反而有害的场景**: simple facts recouvoir (( فانسياً هي الأولى من كل شيء؟) 、 ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ 

### 自一致性:多次采样,一次投票(توافق الذاتي: عينة العديد, التصويت مرة واحدة)

وانغ 等(2023) طرحت از همّة نفسها) ――التنسيق الذاتي) البحث الأساسي هو: واحد 条 CoT 路径可能包含推理错误, ولكن إذا تمثل N 条独立推理路径(استخدام درجة حرارة > 0), وإعادة التصويت على الإجابة النهائية، فإن الخطأ في اجتماع التنازل المتبادل‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

```mermaid
graph TD
    P["问题：‘商店有 48 个苹果。\n周一卖出 1/3，\n周二卖出剩余的 1/4。\n还剩多少个？’"]

    P --> Path1["路径 1：48 - 16 = 32\n32 - 8 = 24\n答案：24"]
    P --> Path2["路径 2：48 的 1/3 = 16\n剩余：32\n32 的 1/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path3["路径 3：卖出 48/3 = 16\n48 - 16 = 32\n卖出 32/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path4["路径 4：卖出 1/3：48 - 12 = 36\n卖出 1/4：36 - 9 = 27\n答案：27"]
    P --> Path5["路径 5：周一：48 * 2/3 = 32\n周二：32 * 3/4 = 24\n答案：24"]

    Path1 --> V["多数投票（Majority Vote）\n24：4 票\n27：1 票\n最终：24"]
    Path2 --> V
    Path3 --> V
    Path4 --> V
    Path5 --> V

    style P fill:#1a1a2e,stroke:#ffa500,color:#fff
    style Path1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path4 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Path5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style V fill:#1a1a2e,stroke:#51cf66,color:#fff
```

في تجربة PaLM 540B الاولية، جعلت التوافق الذاتي من N=40 GSM8K 准确率 ارتفاع من 56.5%  单次 CoT) إلى 74.4%  在 GPT-5 上提升较小 97% 至 98%), لأن معدلات التوافق الأساسية قد اقتربت和.

代价是:N 个样本意味着N 倍 API 成本和延迟――在实践中,N=5 就能获得大部分收益――N=3 是进行最少有意义的投票――对大多数任务,N > 10 时收益递减――

### 思维树:分支探索 (شجرة التفكير: استكشاف الفرع)

ياو 等(2023) طرحت فكرة شجرة التفكير، لت) CoT 沿单条线性推理路径前进,而T 探索多个分支,先评估哪些有最希望,再继续──

```mermaid
graph TD
    Root["问题"] --> B1["思路 1a"]
    Root --> B2["思路 1b"]
    Root --> B3["思路 1c"]

    B1 --> E1["评估：0.8"]
    B2 --> E2["评估：0.3"]
    B3 --> E3["评估：0.9"]

    E1 -->|继续| B1a["思路 2a"]
    E1 -->|继续| B1b["思路 2b"]
    E3 -->|继续| B3a["思路 2a"]
    E3 -->|继续| B3b["思路 2b"]

    E2 -->|剪枝| X["X"]

    B1a --> E4["评估：0.7"]
    B3a --> E5["评估：0.95"]

    E5 -->|最佳路径| Final["解答"]

    style Root fill:#1a1a2e,stroke:#ffa500,color:#fff
    style E2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style X fill:#1a1a2e,stroke:#e94560,color:#fff
    style E5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Final fill:#1a1a2e,stroke:#51cf66,color:#fff
    style B1 fill:#1a1a2e,stroke:#808080,color:#fff
    style B2 fill:#1a1a2e,stroke:#808080,color:#fff
    style B3 fill:#1a1a2e,stroke:#808080,color:#fff
    style B1a fill:#1a1a2e,stroke:#808080,color:#fff
    style B1b fill:#1a1a2e,stroke:#808080,color:#fff
    style B3a fill:#1a1a2e,stroke:#808080,color:#fff
    style B3b fill:#1a1a2e,stroke:#808080,color:#fff
    style E1 fill:#1a1a2e,stroke:#808080,color:#fff
    style E3 fill:#1a1a2e,stroke:#808080,color:#fff
    style E4 fill:#1a1a2e,stroke:#808080,color:#fff
```

هناك ثلاثة أجزاء:

1. **思路生成（Thought generation）**: توليد多个候选人
2. **状态评估（State evaluation）**: للجميع المترشحين
3. **搜索算法（Search algorithm）**: على الأشجار إجراء بحثٍ مُفضّلٍ على الوسع (BFS) أو بحثٍ مُفضّلٍ على الدرجة العميقة (DFS) ، قصّ إلى أسفل

في 24 نقطة لعبة ((لعبة من 24 ، باستخدام الحسابات والتنظيمات 4 个数得到 24) ، باستخدام النص القياسي GPT-4 能解决 7.3% من المشاكل.

لت 成本高── trees كل قطاع في الشجرة تحتاج مرة واحدة لـ LLM 调用──分支因子为 3、深度为 3 الأشجار الأكثر تحتاج إلى 39 مرة لل调用── فقط سوف تستخدم في البحث عن مساحة كبيرة ولكن يمكن تقييمها: التخطيط、 التفريغ、 التعبيرات

### رد فعل: التفكير والعمل

ياو 等(2022)把推理轨迹(تبعات التفكير) مع عمل相结合──模型交替进行思考(生成推理) و行动(调用工具、搜索、计算)

```mermaid
graph LR
    Q["问题：\n埃菲尔铁塔\n所在国家的\n人口是多少？"]
    T1["思考：需要先\n找到埃菲尔铁塔\n位于哪个国家"]
    A1["行动：搜索\n‘埃菲尔铁塔位置’"]
    O1["观察：\n法国巴黎"]
    T2["思考：现在需要\n法国的人口"]
    A2["行动：搜索\n‘法国人口 2024’"]
    O2["观察：\n6,840 万"]
    T3["思考：已得到\n答案"]
    F["答案：\n6,840 万"]

    Q --> T1 --> A1 --> O1 --> T2 --> A2 --> O2 --> T3 --> F

    style Q fill:#1a1a2e,stroke:#ffa500,color:#fff
    style T1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#808080,color:#fff
    style T2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#808080,color:#fff
    style T3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

في المهام المكثفة المعرفة ، تتفوق ReAct على CoT النقي ، لأنه يمكنه جعل التفكير مبني على بيانات حقيقية. في HotpotQA ((多跳问答,多跳问答,多hop سؤال الرد) ، يصل GPT-4 配合 ReAct إلى 35.1% من المكاسب الدقيقة ، بينما CoT الفردي هو 29.4%  الميزة الحقيقية تكمن في إصلاح النتائج من التفكير الخطأ: يمكن أن يقوم النموذج بتحديث الخطط أثناء عملية التنفيذ.

ReAct هو أساس الذكاء الذكي الحديث 智能体(وكيل)  كل إطار ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذكي ذ

### 结构化提示:XML 标签、分隔符与标题(إرسال هيكلي: علامات XML، حددات، رؤوس)

عندما يتغير الكلمات المعقدة، يمكن أن تمنع النموذج من الاختلاط في كل جزء.

**XML 标签（XML tags）**(في كلود أعلى التأثير الأفضل، في النماذج الأخرى أيضا موثوق):
```
<context>
你正在审查一个拉取请求（Pull request）。
代码库使用 TypeScript 和 React。
</context>

<task>
审查以下差异，查找缺陷、安全问题和风格违规。
</task>

<diff>
{diff_content}
</diff>

<output_format>
逐条列出问题，包含：文件、行号、严重程度（critical/warning/info）、描述。
</output_format>
```

**Markdown 标题（Markdown headers）**(مستخدم):
```
## 角色（Role）
金融科技公司的资深安全工程师。

## 任务（Task）
分析此 API 端点的漏洞。

## 输入（Input）
{api_code}

## 规则（Rules）
- 聚焦 OWASP Top 10
- 为每项发现评级：critical、high、medium、low
- 包含修复步骤
```

**分隔符（Delimiters）**(بسيطة ولكن فعالة):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(سلاسل سريعة: تخلق تسلسل)

بعض المهام معقدة جدا، وحدة النص المفردة لا يمكن أن تفوز بها.

```mermaid
graph LR
    I["原始输入"] --> P1["提示词 1：\n提取\n关键事实"]
    P1 --> O1["事实"]
    O1 --> P2["提示词 2：\n分析\n事实"]
    P2 --> O2["分析"]
    O2 --> P3["提示词 3：\n生成\n建议"]
    P3 --> F["最终输出"]

    style I fill:#1a1a2e,stroke:#808080,color:#fff
    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

串联优于单一提示词有三个原因:

1. **每一步更简单**النموذج يدير مهمة محددة فقط، لا يجب أن يكون في نفس الوقت مع كل شيء
2. **中间输出可检查**: يمكن بين الخطوات التحقق والتصحيح
3. **不同步骤可用不同模型**: مع نموذج رخيص، مع نموذج مكلف

### 性能比较(مقارنة الأداء)

| 技术 | 最适合 | GSM8K 准确率（GPT-5） | API 调用次数 | 词元开销 | 复杂度 |
|-----------|----------|------------------------|-----------|----------------|------------|
| 零样本 | 简单任务 | 94% | 1 | 无 | 极低 |
| 少样本 | 格式匹配 | 96% | 1 | 200-500 词元 | 低 |
| 零样本 CoT | 快速提升推理 | 97% | 1 | 50-200 词元 | 极低 |
| 少样本 CoT | 最大化单次调用准确率 | 98% | 1 | 300-600 词元 | 低 |
| 自一致性（N=5） | 高影响推理任务 | 98.5% | 5 | 5 倍词元成本 | 中 |
| 推理模型（o4-mini） | 直接替代 CoT | 97% | 1 | 隐藏（内部 2-10 倍） | 极低 |
| 思维树 | 搜索/规划问题 | N/A（24 点游戏为 74%） | 10-40+ | 10-40 倍词元成本 | 高 |
| ReAct | 有知识依据的推理 | N/A（HotpotQA 为 35.1%） | 3-10+ | 不固定 | 高 |
| 提示词串联 | 复杂多步骤任务 | 96%（流水线） | 2-5 | 2-5 倍词元成本 | 中 |

选择何种技术取决于三个因素: 准确率要求、延迟预算和成本承受能力── بالنسبة لمعظم الأنظمة الإنتاجية، فإن عدد قليل من النماذج CoT بالإضافة إلى 3 أنظمة توازن الذاتي، يمكن تغطية 90% من المواقف الاستخدامية──

```figure
few-shot-curve
```

## 动手实现(بنيها)

سنقوم ببناء محطة تحليل المشاكل الرياضية، ونقوم بتشكيل القليل من النصائح والتفكير والحكم والاتفاقية، ونقوم بتجميع خط سير، ونقوم بإعادة المشكلة إلى شجرة التفكير.

完整实现位于 `code/advanced_prompting.py`以下是关键组件

### 第 1 步:少样本示例库(خطوة 1: عدد قليل من اللقطات مثال المخزن)

الأول: إدارة المكونات من نموذج أقل، ومُعطى نموذجًا محددًا للمسألة.

```python
GSM8K_EXAMPLES = [
    {
        "question": "Janet's ducks lay 16 eggs per day. She eats three for breakfast every morning and bakes muffins for her friends every day with four. She sells every egg at the farmers' market for $2. How much does she make every day at the farmers' market?",
        "reasoning": "Janet's ducks lay 16 eggs per day. She eats 3 and bakes 4, using 3 + 4 = 7 eggs. So she has 16 - 7 = 9 eggs left. She sells each for $2, so she makes 9 * 2 = $18 per day.",
        "answer": "18"
    },
    ...
]
```

كل مثال لديه ثلاثة أجزاء: السؤال  سلسلة التوصيات والجواب النهائي

### 第 2 步:思维链提示词构建器(خطوة 2: بناء السلسلة من الفكر)

提示词构建器把系统消息、带推理链的少样本示例和目标问题组装成一个提示词──

```python
def build_cot_prompt(question, examples, num_examples=3):
    system = (
        "You are a math problem solver. "
        "For each problem, show your step-by-step reasoning, "
        "then give the final numerical answer on the last line "
        "in the format: 'The answer is [number]'."
    )

    example_text = ""
    for ex in examples[:num_examples]:
        example_text += f"Q: {ex['question']}\n"
        example_text += f"A: {ex['reasoning']} The answer is {ex['answer']}.\n\n"

    user = f"{example_text}Q: {question}\nA:"
    return system, user
```

格式约束(الرد هو [عدد]،即答案是[数字]) جداً مهمة.

### 第3 步:自一致性投票(الخطوة 3: التصويت المتوافق مع الذات)

采样 N 条推理路径,取多数答案──

```python
def self_consistency_solve(question, examples, client, model, n_samples=5):
    system, user = build_cot_prompt(question, examples)

    answers = []
    reasonings = []
    for _ in range(n_samples):
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user}
            ],
            temperature=0.7
        )
        text = response.choices[0].message.content
        reasonings.append(text)
        answer = extract_answer(text)
        if answer is not None:
            answers.append(answer)

    vote_counts = Counter(answers)
    best_answer = vote_counts.most_common(1)[0][0] if vote_counts else None
    confidence = vote_counts[best_answer] / len(answers) if best_answer else 0

    return best_answer, confidence, reasonings, vote_counts
```

温度设为0.7 很重要──在温度 0.0 时,全部N 个样本都会相同,失去采样意义──你需要足够的随机性来产生不同的推理路径,但又不能高到使模型胡言乱语──

### 第4 步: فكري في الشجرة

على مشاكل الفشل في التفكير الإلكتروني، استكشاف العديد من الطرق، وتقييم أي اتجاه هو أكثر أملاً.

```python
def tree_of_thought_solve(question, client, model, breadth=3, depth=3):
    thoughts = generate_initial_thoughts(question, client, model, breadth)
    scored = [(t, evaluate_thought(t, question, client, model)) for t in thoughts]
    scored.sort(key=lambda x: x[1], reverse=True)

    for current_depth in range(1, depth):
        next_thoughts = []
        for thought, score in scored[:2]:
            extensions = extend_thought(thought, question, client, model, breadth)
            for ext in extensions:
                ext_score = evaluate_thought(ext, question, client, model)
                next_thoughts.append((ext, ext_score))
        scored = sorted(next_thoughts, key=lambda x: x[1], reverse=True)

    best_thought = scored[0][0] if scored else ""
    return extract_answer(best_thought), best_thought
```

评估器本身也是一次 LLM 调用──你问模型:按0.0到1.0 评分, this 推理路径有多少希望解决问题?这是T的关键洞见:模型评估自己部分解──

### 第5 步:完整流水线(خطوة 5: خط أنابيب كاملة)

流水线通过升级策略(استراتيجية التصعيد)组合所有技术──

```python
def solve_with_escalation(question, examples, client, model):
    single_answer, _ = few_shot_cot_solve(question, examples, client, model)

    sc_answer, confidence, _, _ = self_consistency_solve(
        question, examples, client, model, n_samples=5
    )

    if confidence >= 0.8 and single_answer == sc_answer:
        return sc_answer, "self_consistency", confidence

    tot_answer, _ = tree_of_thought_solve(question, client, model)
    return tot_answer, "tree_of_thought", None
```

منطق الترقية هي: أولاً محاولة تكلفة أقل من سلسلة التفكير الوحيدة ((CoT)  طريق التأكد الواحد لا يمثل حصة التصويت ، لذلك من خلال إجابة التوافق تحقق جودة: يجب أن تكون الإجابة التي يتم الحصول عليها عند درجة حرارة 0 نفس الجواب مع غالبية إجراءات الطرق متعددة التجارة. إذا كان الاثنان غير متوافقين ، أو اعتقادا في التوافق أقل من 0.8 ((5 مرات من الاستعراض غير متوافقة 4 مرات من الإجابة) ، فيمكن الترقية إلى شجرة التفكير ((ToT)  هكذا يمكن توازن التكلفة مع معدل التوصل: معظم المشاكل تكون أقل تكلفة لحل ، يصعب الحصول على المزيد من الموارد الحسابية.

## 实际应用(استعمل ذلك)

### 模板驱动的少样本提示词(مخططات القليل من اللقطات التي تعمل على العلامات)

LangChain داخلية النصوص كلمة المجموعة والخروج الحل دعم، يمكن أن تبسيط أقل نموذج مع CoT 模式:

```python
from langchain_core.prompts import FewShotPromptTemplate, PromptTemplate
from langchain_openai import ChatOpenAI

example_prompt = PromptTemplate(
    input_variables=["question", "reasoning", "answer"],
    template="Q: {question}\nA: {reasoning} The answer is {answer}."
)

few_shot_prompt = FewShotPromptTemplate(
    examples=examples,
    example_prompt=example_prompt,
    suffix="Q: {input}\nA: Let's think step by step.",
    input_variables=["input"]
)

llm = ChatOpenAI(model="gpt-4o", temperature=0.7)
chain = few_shot_prompt | llm
result = chain.invoke({"input": "If a train travels 120 km in 2 hours..."})
```

إضافة إلى إمدادات`ExampleSelector`类، للمستخدمة حسب مثالات اختيار التشابه:

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(تجميع الإشارات)

DSPy 把提示策略视为可优化模块──你无需手工设计 CoT 提示词,只需定义签名(签名),让 DSPy 优化提示词:

```python
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-4o", temperature=0.7))

class MathSolver(dspy.Module):
    def __init__(self):
        self.solve = dspy.ChainOfThought("question -> answer")

    def forward(self, question):
        return self.solve(question=question)

solver = MathSolver()
result = solver(question="Janet's ducks lay 16 eggs per day...")
```

ديسبي `ChainOfThought`التشغيل الذاتي`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### للمقارنة: من التنفيذ إلى الإطار (مقارنة: من الخردة إلى الإطار)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(شحن ذلك)

本课产出两份交付物品 (نوع اليدوي)

**1. 推理链提示词（Reasoning Chain Prompt）**(`outputs/prompt-reasoning-chain.md`): يمكن استخدامها في الإنتاج كمية صغيرة من النماذج

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(`outputs/skill-cot-patterns.md`): حسب نوع المهام ‬تطلبات معدل التأكد وتكلفة الحزمة اختيار إطار اتخاذ القرارات الملائم للتقنية‬

## 练习(تمارين)

1. **测量差距**: خذ 10 طرق GSM8K 题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解,记录各自准确率──在你的模型上,哪种技术提升最大?

2. **示例选择实验**: للمسألة ذات الصلة من 10 طرق، مقارنة النماذج المختارة العشوائية مع النماذج المختارة اليدوية، وتقييم اختلافات في معدلات الدقة.

3. **自一致性成本曲线**: على 20 طريق GSM8K على مسألة، N=1、3、5、7、10 运行自一致性── رسم معدل التأصل مع التكلفة

4. **构建 ReAct 循环**:为流水线添加计算器工具──当模型生成数学表达式时,使用Python的 `eval()`في الصندوق، يتم تنفيذ نتائج مرة أخرى.

5. **将 ToT 用于创意任务**:将将思维树求解器改用创意写作任务:写一个既有趣又伤伤的6词故事──使用LLM 作为评估器──分支探索是否产生更好的创意输出比单次生成?

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(تعالي القراءة)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903): ويه 等,2022──Google Brain original CoT 论文──阅读第 2-3 节了解核心结果──
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171): وانغ 等,2023―自一致性论文―表 1 包含所需的全部数据―
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601): نعم 等,2023── إلى 论文──第 4 节 24 نقطة النتيجة هي نقطة الوهم──
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): نعم 等,2022── الأساس الحديث للذكاء الذكي.
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916): كوجيما 等,2022── يقدم دعونا نفكر في مقالاته
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714): ختاب 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning): مُقدّم التوجيهات، تعريف الحوارات الفكرية، كيف أصبحت النموذج الداخلي للاستفادة من المعلومات، وليس المُقدّمة من المُقدّمة.
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050): نموذج مكافأة العملية لكل خطوة في سلسلة التقييمات (موديل مكافأة العملية، PRM) ، تعريف بعد فقط نتائج مكافأة بعد التقييمات الإشرافات الإشارة
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314): نظام دراسة المجموعة 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); عندما يكون معدل التأكد أهم من التأخير، فهذا هو التطور المضي قدما في التفكير.
