# 上下文工程:窗口、预算、记忆与检索(هندسة السياق: Windows, Budgets, Memory, and Retrieval)

> 提示词工程只是子集,上下文工程(Context Engineering)才是全局──提示词是你输入的字符串,上下文则是进入模型窗口的全部内容:系统指令、检索文档、工具定义、对话历史、少样本示例和提示词本身──2026年最优秀的AI 工程师也是上下文工程师──他们决定放进什么、排除什么,以及如何排序──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10（从零构建大语言模型，LLMs from Scratch），阶段 11 第 01-02 课
**Time:** ~90 分钟
**相关课程（Related）:**阶段 11 · 15(提示词缓存,Prompt Caching):缓存友好布局是上下文工程的扩展──阶段 5 · 28(长上下文评估,长文评估,长文评估)讲解如何使用NIAH/RULER 测量中间信息丢失──

## 學习目標 (تعليم أهداف)

- 计算上下文窗口各组件的词元预算(توكن الميزانية): نظام提示词、工具、历史、检索文档和生成余量
- 实现上下文 النافذة الإدارة استراتيجية: حوار تاريخ قطع 摘要和滑动 النافذة(فندوق الزرقة)
- لتحديد التركيزات المرتبة الأولوية، حتى يتمكن النموذج من الاهتمام بأكثر المعلومات ذات الصلة
-  بناء على النوع من الاستفسارات و المتاحة النوافذ الفضاء حركة التوزيع الكلمات

## مشكلة (المشكلة)

كلود أوبوس 4.7 لديه 200K 词元窗口(测试版 1M) ، جي بي تي -5 لديه 400K ، جيمين 3 برو لديه 2M ، لاما 4 宣称 10M.

أسفل هو تحليل حقيقي للمساعد في البرمجة: نظام提示词500 词元; تعريف 50 工具的定义 8,000 词元;检索文档 4,000 词元;对话历史(10轮) 6,000 词元; حالي مستخدم استفسار 200 词元; توليد الميزانية(最大输出) 4,000 词元── 22,700 词元, فقط تشكل 128K 窗口 18%──

ولكن الاهتمام (التأثير) التكلفة لا تتزامن مع النمو التشريعي للصيغة التالية.$O(n^2)$على الرغم من أن معظم النماذج الإنتاجية تستخدم متغيرات الاهتمام عالية الكفاءة. ولكن الأهم من ذلك هو أن معدل الوصول إلى المعلومات الوسطى ينخفض إلى 10-20٪.

實踐结论是:有200K可用词元,不意味着使用满200K就有效──精心选的10K 词元上下文,往往胜过直接堆入的100K 上下文──上下文工程研究如何最大化窗口内的信噪比(信号到噪声比)──

كل كلمة في النافذة، كل شيء يحتل مكاناً أكثر مُتعلقاً بالمعلومات التي يمكن تحملها. كل شيء غير مرتبط مع المعلومات، كل شيء غير مرتبط مع المعلومات، كل شيء غير قادر على الإجابة على المشكلة، كل شيء يُسمح للنموذج بتغيرات بسيطة في أداء المهمة.

## مفهوم (المفهوم)

### 上下文窗口是稀缺资源 (إن نافذة السياق هي مصدر نادر)

سوف تكون النوافذ على النحو السفلي كمخزن ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة، وليس ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذاكرة ذا

```mermaid
graph TD
    subgraph Window["上下文窗口（128K 词元）"]
        direction TB
        S["系统提示词\n约 500 词元"] --> T["工具定义\n约 2K-8K 词元"]
        T --> R["检索上下文\n约 2K-10K 词元"]
        R --> H["对话历史\n约 2K-20K 词元"]
        H --> F["少样本示例\n约 1K-3K 词元"]
        F --> Q["用户查询\n约 100-500 词元"]
        Q --> G["生成预算\n约 2K-8K 词元"]
    end

    style S fill:#1a1a2e,stroke:#e94560,color:#fff
    style T fill:#1a1a2e,stroke:#0f3460,color:#fff
    style R fill:#1a1a2e,stroke:#ffa500,color:#fff
    style H fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#9b59b6,color:#fff
    style Q fill:#1a1a2e,stroke:#e94560,color:#fff
    style G fill:#1a1a2e,stroke:#0f3460,color:#fff
```

كل مكونات تنافس مساحة. إضافة المزيد من المعدات تعريف يعني ترك مساحة أقل للتاريخ للحوار. إضافة المزيد من البحث على النص يعني أقل مساحة نموذج مثالي.

### 中间信息丢失 (المتخلفة في الوسط)

هذا هو أهم إثبات عملي في مجال الأعلى والنوافذ. النموذج أكثر اهتماماً بالمعلومات التي تبدأ في الأصل والتي تنتهي.

وقد أجرى ليو 等(2023) اختبار نظامي. قاموا بتحديد المستندات ذات الصلة في 20 موقع مختلف في المستندات غير ذات الصلة، وقاسوا معدل الرد على المستندات ذات الصلة في المرتبة الأولى أو الأخيرة، حيث كان معدل الصلة 85-90%؛ وعندما كان في المرتبة الوسطى ((20 موقع) ، انخفض معدل الصلة إلى 60-70%.

هذا يؤثر بشكل مباشر على التصميم المهني:

- ضع المعلومات المهمة في الموقع الأول
- وضع المعلومات الحالية والأكثر ارتباطا على النص التالي في آخر
- إعتبار الصف الوسطى على أنه منطقة ذات الأولوية الأدنى
- يجب أن يضع المعلومات في الوسط، في النهاية

```mermaid
graph LR
    subgraph Attention["上下文中的注意力分布（Attention Distribution Across Context）"]
        direction LR
        P1["位置 0-20%\n高注意力\n（系统提示词）"]
        P2["位置 20-40%\n中等"]
        P3["位置 40-70%\n低注意力\n（中间信息丢失）"]
        P4["位置 70-90%\n中等"]
        P5["位置 90-100%\n高注意力\n（当前查询）"]
    end

    style P1 fill:#51cf66,color:#000
    style P2 fill:#ffa500,color:#000
    style P3 fill:#ff6b6b,color:#fff
    style P4 fill:#ffa500,color:#000
    style P5 fill:#51cf66,color:#000
```

### 上下文组件(مكونات السياق)

**系统提示词（System prompt）**: وضع الدورات والتقييمات والقواعد السلوكية. تقع في الأوائل، عبر الجوانب الحفاظ على التغيرات. كود كود النظامية تعني حوالي 6000 كلمة، بما في ذلك تعريف الأدوات وصلاحيات السلوك. يجب أن يتم تحديدها، لأن كل كلمة في كلمات النظامية تعني في كل مرة استخدامها في API.

**工具定义（Tool definitions）**: كل أداة تزيد 50-200 كلمة (اسم، وصف، وحدة)  50 أداة  كل 150 كلمة، قبل بدء المحادثة تمتلك 7500 كلمة  اختيار أداة متحركة (تحتوي فقط على أدوات ذات صلة بالتحقيقات الحالية) يمكن تقليلها 60-80%‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**检索上下文（Retrieved context）**: من المستندات والنتائج والملفات من قاعدة بيانات الكمومات. المواد والحصول على النتائج والملفات.

**对话历史（Conversation history）**: قبل كل条用户消息和助手回答,随对话长度线性增长. 50 دورة حوار, 200 كلمة في كل دور,就是 10,000 كلمة, معظمها لا علاقة لها بالتحقيقات الحالية.

**少样本示例（Few-shot examples）**: عرض النشاطات اللازمة للدخول/خروج على.

**生成预算（Generation budget）**: للنموذج الإجابة على الكلمات المتبقية. بعد أن تملأ النافذة، لم يكن هناك أي مساحة للإجابة على النموذج.

### 上下文 ضغط استراتيجيات ضغط السياق)

**历史摘要（History summarization）**:定期总结对话, بدلا من الحفاظ على كل دورة من قبل. باستخدام 100 كلمة كلمة في الحلقة، ناقشنا X، قررنا Y، المستخدم يرغب في Z، واستبدل ذلك لتكون 10 دورات من 2,000 كلمة في الحلقة.

**相关性过滤（Relevance filtering）**: وفقاً للمسألة الحالية، يتم تقييم كل مسألة، يتم التخلي عن المستندات التي تقل قيمتها عن .‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**工具裁剪（Tool pruning）**: 分类用户查询意图,只包含相关工具──代码问题不需要日历工具,日程问题不需要文件系统工具──这样可以将工具定义从8,000 词元减少到1,000──

**递归摘要（Recursive summarization）**: للفصلات المختلفة للصفحة الأولى، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة للصفحة الثانية، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة، والفصل المختلفة.

### 记忆系统(أنظمة الذاكرة)

أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أعلى أع أع

**短期记忆（Short-term memory）**: الحوار الحالي، مباشرة على النافذة التالية، كل دورة النمو، من خلال الموجات والقطع الإدارة

**长期记忆（Long-term memory）**: عبر الحفاظ على الحوار حقائق وتفضيلاتها. على سبيل المثال المستخدم المفضل TypeScript المشاريع باستخدام PostgreSQL── تخزين إلى قاعدة البيانات، في بداية الاجتماع.

**情景记忆（Episodic memory）**: قد تكون ذات صلة بتفاعل تاريخي محدد. على سبيل المثال، قمنا بتجربة مشاكل مماثلة في وحدات التأمين.

```mermaid
graph TD
    subgraph Memory["记忆架构（Memory Architecture）"]
        direction TB
        STM["短期记忆（Short-term Memory）\n（当前对话）\n直接放入上下文窗口"]
        LTM["长期记忆（Long-term Memory）\n（事实、偏好）\n数据库 -> 会话开始时检索"]
        EM["情景记忆（Episodic Memory）\n（历史交互）\n嵌入 -> 按相似度检索"]
    end

    Q["当前查询"] --> STM
    Q --> LTM
    Q --> EM

    STM --> CW["上下文窗口"]
    LTM --> CW
    EM --> CW

    style STM fill:#1a1a2e,stroke:#51cf66,color:#fff
    style LTM fill:#1a1a2e,stroke:#0f3460,color:#fff
    style EM fill:#1a1a2e,stroke:#e94560,color:#fff
    style CW fill:#1a1a2e,stroke:#ffa500,color:#fff
```

### 动态上下文组装(جمعية السياق الديناميكي)

关键洞见是:不同查询需要不同上下文──静态系统提示词 + 静态工具 + 静态历史会造成浪费──最好的系统按查询动态组装上下文──

1.                                                                                                                                                                                                                                                               
2. 选择相关工具( ليست كلها أدوات)
3. 检索相关文档(不是固定集合)
4. 包含相关历史轮次(不是全部历史)
5. 添加匹配任务类型的少样本示例
6.  حسب أهمية ترتيب كامل المحتوى:

هذا هو الفارق بين تطبيق الذكاء الاصطناعي الجيد والتطبيقات الفائقة.

```figure
lost-in-the-middle
```

## 动手实现(بنيها)

### 第 1 步:词元计数器(خطوة 1: معداد الرمز)

无法测量就无法制定预算. 构建简单词元计计器.

```python
import json
import numpy as np
from collections import OrderedDict

def count_tokens(text):
    if not text:
        return 0
    return int(len(text.split()) * 1.3)

def count_tokens_json(obj):
    return count_tokens(json.dumps(obj))
```

### 第2 步:上下文预算管理器(خطوة 2: مدير الميزانية السياقي)

هذا هو الاختصار الأساسي.

```python
class ContextBudget:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.max_tokens = max_tokens
        self.generation_reserve = generation_reserve
        self.available = max_tokens - generation_reserve
        self.allocations = OrderedDict()

    def allocate(self, component, content, max_tokens=None):
        tokens = count_tokens(content)
        if max_tokens and tokens > max_tokens:
            words = content.split()
            target_words = int(max_tokens / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        used = sum(self.allocations.values())
        if used + tokens > self.available:
            allowed = self.available - used
            if allowed <= 0:
                return None, 0
            words = content.split()
            target_words = int(allowed / 1.3)
            content = " ".join(words[:target_words])
            tokens = count_tokens(content)

        self.allocations[component] = tokens
        return content, tokens

    def remaining(self):
        used = sum(self.allocations.values())
        return self.available - used

    def utilization(self):
        used = sum(self.allocations.values())
        return used / self.max_tokens

    def report(self):
        total_used = sum(self.allocations.values())
        lines = []
        lines.append(f"Context Budget Report ({self.max_tokens:,} token window)")
        lines.append("-" * 50)
        for component, tokens in self.allocations.items():
            pct = tokens / self.max_tokens * 100
            bar = "#" * int(pct / 2)
            lines.append(f"  {component:<25} {tokens:>6} tokens ({pct:>5.1f}%) {bar}")
        lines.append("-" * 50)
        lines.append(f"  {'Used':<25} {total_used:>6} tokens ({total_used/self.max_tokens*100:.1f}%)")
        lines.append(f"  {'Generation reserve':<25} {self.generation_reserve:>6} tokens")
        lines.append(f"  {'Remaining':<25} {self.remaining():>6} tokens")
        return "\n".join(lines)
```

### 第3 步:针对中间信息丢失的重排(خطوة 3: فقدان في منتصف إعادة ترتيب)

实现重排策略: أهم المواد في الاولى والاخيرة، والأهم غير المهم في الوسط.

```python
def reorder_lost_in_middle(items, scores):
    paired = sorted(zip(scores, items), reverse=True)
    sorted_items = [item for _, item in paired]

    if len(sorted_items) <= 2:
        return sorted_items

    first_half = sorted_items[::2]
    second_half = sorted_items[1::2]
    second_half.reverse()

    return first_half + second_half

def score_relevance(query, documents):
    query_words = set(query.lower().split())
    scores = []
    for doc in documents:
        doc_words = set(doc.lower().split())
        if not query_words:
            scores.append(0.0)
            continue
        overlap = len(query_words & doc_words) / len(query_words)
        scores.append(round(overlap, 3))
    return scores
```

### 第 4 步: حوار تاريخ المضغوطات

总结旧对话轮次,释放词元预算。

```python
class ConversationManager:
    def __init__(self, max_history_tokens=5000):
        self.turns = []
        self.summaries = []
        self.max_history_tokens = max_history_tokens

    def add_turn(self, role, content):
        self.turns.append({"role": role, "content": content})
        self._compress_if_needed()

    def _compress_if_needed(self):
        total = sum(count_tokens(t["content"]) for t in self.turns)
        if total <= self.max_history_tokens:
            return

        while total > self.max_history_tokens and len(self.turns) > 4:
            old_turns = self.turns[:2]
            summary = self._summarize_turns(old_turns)
            self.summaries.append(summary)
            self.turns = self.turns[2:]
            total = sum(count_tokens(t["content"]) for t in self.turns)

    def _summarize_turns(self, turns):
        parts = []
        for t in turns:
            content = t["content"]
            if len(content) > 100:
                content = content[:100] + "..."
            parts.append(f"{t['role']}: {content}")
        return "Previous: " + " | ".join(parts)

    def get_context(self):
        parts = []
        if self.summaries:
            parts.append("[Conversation Summary]")
            for s in self.summaries:
                parts.append(s)
        parts.append("[Recent Conversation]")
        for t in self.turns:
            parts.append(f"{t['role']}: {t['content']}")
        return "\n".join(parts)

    def token_count(self):
        return count_tokens(self.get_context())
```

### 第5 步:动态工具选择器(خطوة 5: منتخب الأدوات الديناميكية)

فقط يتضمن أدوات ذات صلة بالتحقيقات الحالية.

```python
TOOL_REGISTRY = {
    "read_file": {
        "description": "Read contents of a file",
        "tokens": 120,
        "categories": ["code", "files"],
    },
    "write_file": {
        "description": "Write content to a file",
        "tokens": 150,
        "categories": ["code", "files"],
    },
    "search_code": {
        "description": "Search for patterns in codebase",
        "tokens": 130,
        "categories": ["code"],
    },
    "run_command": {
        "description": "Execute a shell command",
        "tokens": 140,
        "categories": ["code", "system"],
    },
    "create_calendar_event": {
        "description": "Create a new calendar event",
        "tokens": 180,
        "categories": ["calendar"],
    },
    "list_emails": {
        "description": "List recent emails",
        "tokens": 160,
        "categories": ["email"],
    },
    "send_email": {
        "description": "Send an email message",
        "tokens": 200,
        "categories": ["email"],
    },
    "web_search": {
        "description": "Search the web for information",
        "tokens": 140,
        "categories": ["research"],
    },
    "query_database": {
        "description": "Run a SQL query on the database",
        "tokens": 170,
        "categories": ["code", "data"],
    },
    "generate_chart": {
        "description": "Generate a chart from data",
        "tokens": 190,
        "categories": ["data", "visualization"],
    },
}

def classify_intent(query):
    query_lower = query.lower()

    intent_keywords = {
        "code": ["code", "function", "bug", "error", "file", "implement", "refactor", "debug", "test"],
        "calendar": ["meeting", "schedule", "calendar", "appointment", "event"],
        "email": ["email", "mail", "send", "inbox", "message"],
        "research": ["search", "find", "what is", "how does", "explain", "look up"],
        "data": ["data", "query", "database", "chart", "graph", "analytics", "sql"],
    }

    scores = {}
    for intent, keywords in intent_keywords.items():
        score = sum(1 for kw in keywords if kw in query_lower)
        if score > 0:
            scores[intent] = score

    if not scores:
        return ["code"]

    max_score = max(scores.values())
    return [intent for intent, score in scores.items() if score >= max_score * 0.5]

def select_tools(query, token_budget=2000):
    intents = classify_intent(query)
    relevant = {}
    total_tokens = 0

    for name, tool in TOOL_REGISTRY.items():
        if any(cat in intents for cat in tool["categories"]):
            if total_tokens + tool["tokens"] <= token_budget:
                relevant[name] = tool
                total_tokens += tool["tokens"]

    return relevant, total_tokens
```

### 第 6 步:完整上下文组装流水线(الخطوة 6: خط أنابيب تجميع السياق الكامل)

连接所有组件──给定查询,动态组装最佳上下文──

```python
class ContextEngine:
    def __init__(self, max_tokens=128000, generation_reserve=4000):
        self.budget = ContextBudget(max_tokens, generation_reserve)
        self.conversation = ConversationManager(max_history_tokens=5000)
        self.system_prompt = (
            "You are a helpful AI assistant. You have access to tools for "
            "code editing, file management, web search, and data analysis. "
            "Use the appropriate tools for each task. Be concise and accurate."
        )
        self.knowledge_base = [
            "Python 3.12 introduced type parameter syntax for generic classes using bracket notation.",
            "The project uses PostgreSQL 16 with pgvector for embedding storage.",
            "Authentication is handled by Supabase Auth with JWT tokens.",
            "The frontend is built with Next.js 15 using the App Router.",
            "API rate limits are set to 100 requests per minute per user.",
            "The deployment pipeline uses GitHub Actions with Docker multi-stage builds.",
            "Test coverage must be above 80% for all new modules.",
            "The codebase follows the repository pattern for data access.",
        ]

    def assemble(self, query):
        self.budget = ContextBudget(self.budget.max_tokens, self.budget.generation_reserve)

        system_content, _ = self.budget.allocate("system_prompt", self.system_prompt, max_tokens=1000)

        tools, tool_tokens = select_tools(query, token_budget=2000)
        tool_text = json.dumps(list(tools.keys()))
        tool_content, _ = self.budget.allocate("tools", tool_text, max_tokens=2000)

        relevance = score_relevance(query, self.knowledge_base)
        threshold = 0.1
        relevant_docs = [
            doc for doc, score in zip(self.knowledge_base, relevance)
            if score >= threshold
        ]

        if relevant_docs:
            doc_scores = [s for s in relevance if s >= threshold]
            reordered = reorder_lost_in_middle(relevant_docs, doc_scores)
            doc_text = "\n".join(reordered)
            doc_content, _ = self.budget.allocate("retrieved_context", doc_text, max_tokens=3000)

        history_text = self.conversation.get_context()
        if history_text.strip():
            history_content, _ = self.budget.allocate("conversation_history", history_text, max_tokens=5000)

        query_content, _ = self.budget.allocate("user_query", query, max_tokens=500)

        return self.budget

    def chat(self, query):
        self.conversation.add_turn("user", query)
        budget = self.assemble(query)
        response = f"[Response to: {query[:50]}...]"
        self.conversation.add_turn("assistant", response)
        return budget


def run_demo():
    print("=" * 60)
    print("  Context Engineering Pipeline Demo")
    print("=" * 60)

    engine = ContextEngine(max_tokens=128000, generation_reserve=4000)

    print("\n--- Query 1: Code task ---")
    budget = engine.chat("Fix the bug in the authentication module where JWT tokens expire too early")
    print(budget.report())

    print("\n--- Query 2: Research task ---")
    budget = engine.chat("What is the best approach for implementing vector search in PostgreSQL?")
    print(budget.report())

    print("\n--- Query 3: After conversation history builds up ---")
    for i in range(8):
        engine.conversation.add_turn("user", f"Follow-up question number {i+1} about the implementation details of the system")
        engine.conversation.add_turn("assistant", f"Here is the response to follow-up {i+1} with technical details about the architecture")

    budget = engine.chat("Now implement the changes we discussed")
    print(budget.report())

    print("\n--- Tool Selection Examples ---")
    test_queries = [
        "Fix the bug in auth.py",
        "Schedule a meeting with the team for Tuesday",
        "Show me the database query performance stats",
        "Search for best practices on error handling",
    ]

    for q in test_queries:
        tools, tokens = select_tools(q)
        intents = classify_intent(q)
        print(f"\n  Query: {q}")
        print(f"  Intents: {intents}")
        print(f"  Tools: {list(tools.keys())} ({tokens} tokens)")

    print("\n--- Lost-in-the-Middle Reordering ---")
    docs = ["Doc A (most relevant)", "Doc B (somewhat relevant)", "Doc C (least relevant)",
            "Doc D (relevant)", "Doc E (moderately relevant)"]
    scores = [0.95, 0.60, 0.20, 0.80, 0.50]
    reordered = reorder_lost_in_middle(docs, scores)
    print(f"  Original order: {docs}")
    print(f"  Scores:         {scores}")
    print(f"  Reordered:      {reordered}")
    print(f"  (Most relevant at start and end, least relevant in middle)")
```

## 实际应用(استعمل ذلك)

### 运行框架管理的上下文(استغلال السياق المدار)

كود كود 分层管理上下文──系统提示词包含行为规则和工具定义(约6K 词元)──打开文件时,其内容被注入上下文;搜索时,结果被加入;旧对话轮次被总结──CLAUDE.md 提供跨会话持久保存的长期记忆──

القرارات الرئيسية في مجال المهنية هي: لا يضع كلود كود كود كامل في المخطوطة، بل في الملفات المتعلقة بالبحث على الاحتياجات.

### 动态上下文加载(حملة السياق الديناميكي)

يقوم cursor بتوليد إصدارات داخل المجموعة الكودية بأكملها. بعد استفسار الدخول، يستخدم السيطرة على التشابه لتحقيق الملفات والبلوكات الأكثر ارتباطاً، إلا أن هذه المقطع تدخل النافذة التالية.

模式是: إدخال كل المحتوى، حسب الحاجة، فقط إدخال المحتوى المهم.

### 助手长期记忆 (مساعد في الذاكرة طويلة الأجل)

يتيح ChatGPT تحديد تفضيلات المستخدم والحقيقة للاستمرار في الذاكرة. عند بدء كل حوار، يتم تحليل الذاكرة المتعلقة بإدخالها إلى النظام.

### 作为上下文工程的RAG(RAG كمهندسية السياق)

检索增强生成(Retrieval-Augmented Generation,RAG) هو على النظامية 下文工程──不把知识塞进模型权重(训练) أو نظام提示词(静态上下文), ولكن في الاستفسار عند检索相关文档,注入上下文窗口──整个RAG 流水线(分块、嵌入、检索、重排) كلها لحل مشكلة وتوجد: وضع المعلومات الصحيحة في النافذة 下文──

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-context-optimizer.md`: قابل الاستعمال نصيحة كلمة، لاستخدامها في المراجعة على أسس التجميع استراتيجية ومقترح التحسين.

سوف تخرج`outputs/skill-context-engineering.md`: حسب نوع المهام  فوق النص النوافذ الحجم والتأخير الميزانية تصميم على

## 练习(تمارين)

1. للمراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المراجعة: المرجوع: المرجوع: المرجوعة: المرجوعة: المرجوعة: المرجوعة:

2. لتحقيق تعبيرات الملفات المذكورة في المقالة التالية: إذا كان شباهة الملفات المذكورة تتجاوز 80% (على النحو التالي) ، فيمكن الاحتفاظ بالجزء الأكبر من العدد.

3. 构建上下文回放) 工具──给定对话记录,通过 ContextEngine 回放, عرض كيفية تخصيص الميزانية بالتغييرات التدريجية── رسم كل مكونات الكلمات استخدامها مع انحناء الوقت، ومعرفة كيفية بدء الضغط على دورات下文──

4. تطبيقات الاختيارات الأداة القائمة على الأولوية. ليس فقط عملية اختيار الاختيارات الثانية، ولكن أيضاً تحديد عدد المهام التي تمتد على كل أداة مع الاستفسارات الحالية.

5. 构建多策略上下文压缩机.实现三种压缩策略. 截断,摘要,关键句抽取) ، إجراء اختبار أساسي على 20 مستندة.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 上下文窗口（Context window） | “模型能读多少” | 模型单次前向传播处理的最大词元数（输入 + 输出）；GPT-5 为 400K，Claude Opus 4.7 为 200K（测试版 1M），Gemini 3 Pro 为 2M |
| 上下文工程（Context engineering） | “高级提示词工程” | 决定上下文窗口放什么、按什么顺序和优先级放置的学科，涵盖检索、压缩、工具选择和记忆管理 |
| 中间信息丢失（Lost-in-the-middle） | “模型忘记中间的内容” | 实证发现：LLM 更关注上下文开头和结尾，中部信息的准确率下降 10-20% |
| 词元预算（Token budget） | “还剩多少词元” | 在组件（系统提示词、工具、历史、检索、生成）间明确分配窗口容量，并设置组件上限 |
| 动态上下文（Dynamic context） | “即时加载内容” | 根据意图分类、相关工具选择和检索结果，为每个查询以不同方式组装上下文窗口 |
| 历史摘要（History summarization） | “压缩对话” | 用简洁摘要替换旧对话原文，在保留关键信息的同时减少词元成本 |
| 工具裁剪（Tool pruning） | “只放相关工具” | 分类查询意图，仅包含匹配的工具定义，降低 60-80% 工具词元成本 |
| 长期记忆（Long-term memory） | “跨会话记住” | 存入数据库、在会话开始时检索的事实和偏好，如 CLAUDE.md、ChatGPT Memory 及类似系统 |
| 情景记忆（Episodic memory） | “记住特定历史事件” | 将历史交互存为嵌入，在当前查询与过去对话相似时检索 |
| 生成预算（Generation budget） | “留给答案的空间” | 为模型输出预留的词元；上下文占满窗口后，模型就没有回答空间 |

## 延伸阅读(تعالي القراءة)

- [Liu 等，2023：《迷失在中间：语言模型如何使用长上下文》（Lost in the Middle: How Language Models Use Long Contexts）](https://arxiv.org/abs/2307.03172): حول دراسة السلطة على التركيز على الموقع، تظهر أن النموذج صعب معالجة المعلومات على الصفحة الوسطى
- [Anthropic 上下文检索博文（Contextual Retrieval）](https://www.anthropic.com/news/contextual-retrieval): كيفية إجراء عملية تحليل الكتل المعرفية على الإنسانية، سوف تقلل فشل التفتيش بنسبة 49%
- [Simon Willison 的《上下文工程》（Context Engineering）](https://simonwillison.net/2025/Jun/27/context-engineering/): لسم هذا المجال و تمييزه مع النص
- [LangChain 的 RAG 文档（Documentation on RAG）](https://python.langchain.com/docs/tutorials/rag/): سوف تحصل على تحسينات في الناتج كطبيعة على النمط التجاري
- [Greg Kamradt 的大海捞针测试（Needle in a Haystack test）](https://github.com/gkamradt/LLMTest_NeedleInAHaystack): كشف جميع النماذج الرئيسية وجود الموقع يعتمد على الاختبار الفشل
- [Pope 等：《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102): 上下文长度为何推高内存和延迟، وكذلك كيفية تغيير الحسابات الميزانية
- [Agrawal 等：《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369): المرحلتين من التفكير يجعل كلمة长提示词在首词元时间(TTFT) على مكلف 在每输出词元时间(TPOT) على便宜، هذا هو الجهاز الفعلي خلف الوضع.
- [Ainslie 等：《GQA：从多头检查点训练广义多查询 Transformer 模型》（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints，EMNLP 2023）](https://arxiv.org/abs/2305.13245):分组查询注意力 ((مجموعة-سأل الاهتمام) مقال، في حالة عدم فقدان الجودة سوف تنتج الكوترات الكهربائية في الجهاز خفضت الاحتفاظ بها 8 مرات.
