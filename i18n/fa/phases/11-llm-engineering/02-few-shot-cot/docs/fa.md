# ✿ نماد ✿ فکر و فکر با درخت ✿ چند گلوله ✿ زنجیر فکر ✿ درخت فکر

> 告诉模型做什么,是编写提示词;向它展示如何思考,是工程设计;;同一模型、同一任务、同一数据,准确率从78%到91%差距,不是来自更好的模型,而是来自更好的推理策略 ((理性策略) ;;

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- 选择并格式化示范样例,实现少样本提示(چند بار پرتاب کردن) تا حد امکان افزایش دقت وظایف
- 运用思维链(سلسل فکر،CoT) پیشنهاد، افزایش سوالات کاربردی ریاضی و غیره
- 构建思维树( Tree of Thought)提示词,探索多条推理路径并选择最佳路径
- در استاندارد基准测试 (BENCHMARK) اندازه گیری صفر نمونه ٬ کم نمونه و افزایش میزان دقت COT

## 问题(مشکل)

شما یک برنامه راهنمای ریاضی ساختید. شما فکر می کنید که این کار به پایان رسیده است. در واقع، شما فکر نمی کنید که این کار به پایان رسیده است.

加上五个英文单词Let's think step by step(让我们逐步思考) ،准确率就跳升至91%──再加几个完整解题例,可达95%──模型相同,温度相同,API 成本相同──唯一区别是你给了模型草稿纸──

این یک شانس نیست، بلکه یک روش کار استدلال است. انسان با یک فکر پرتاب به حل چند مرحله ای نمی تواند، مثل یک ترانسفورم نیز باشد. وقتی شما یک مدل را مجبور به تولید کلمات میانگین کنید، این کلمات به عنوان کلمات بعدی تبدیل می شوند. هر مرحله از استدلال برای مرحله بعدی ارائه می شود.

اما فکر کردن به تدریج فقط یک نقطه آغاز است. اگر از طریق پنج ماده ی استدلال، دوباره اکثریت رای گیری شود؟ اگر یک مدل یک درخت احتمال را کشف کند، شاخه ها و شاخه ها را ارزیابی کند؟ اگر به طور متناوب از طریق استدلال و ابزار استفاده شود؟ اینها فرضیه ای نیستند، بلکه نتایج منتشر شده و تکنیک های مقداری بهبود یافته است.

## مفهوم

### 零样本与少样本:示例何时胜过指令(صفر-شوت مقابل چند-شوت: هنگامی که نمونه ها از دستورالعمل ها پیشی می گیرند)

零样本提示 (零射击提示) فقط به مدل وظیفه بدهید، دیگر مطالب ارائه نمی دهید.

وی و غیره) در سال 2022) بر اساس 8 پایه اندازه گیری انجام شد. برای وظایف ساده مانند احساساتی، تفاوت عملکرد نمر 0 و نمر کمتر در 2٪ در زیر است. برای کارهای پیچیده مانند چند مرحله ای ریاضی و استدلال نمر، میزان دقت نمر کمتر 10-25% افزایش یافته است.

直观理解是: نمونه ها یک دستور بعد از فشرده شدن است. شما مستقیماً نمایش فرمت تولید را نشان می دهید، نه فقط توصیف می کنید.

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

**少样本占优的场景：**اصطلاحات تخصصی در زمینه وظایف حساس به شکل، طبقه بندی، استخراج ساختاری، و همچنین هر گونه نیاز به مدل برای تطابق با الگوی خاص

**零样本占优的场景：**简单事实问题、示例会限制创意任务,以及寻找好示例比编写好命令更困难的任务――

### نمونه انتخاب:相似优于随机(نمونه انتخاب: ضربات مشابه تصادفی)

نمونه ها به همان اندازه موثر نیستند. در وظایف طبقه بندی، نمونه هایی که شبیه به هدف وارد می شوند، نسبت به نتایج انتخاب随机 5-15% بیشتر هستند.

1. **语义相似度（Semantic similarity）**:选择嵌入空间(Embedding space) 中最接近输入的示例
2. **标签多样性（Label diversity）**: نمونه应覆盖 تمام دسته بندی های تولید
3. **难度匹配（Difficulty matching）**: پیچیدگی مسائل مربوط به هدف

بهترین نمونه های چند وظیفه 3-5 تا است. کمتر از 3، مدل به اندازه کافی نماد جذب سیگنال ندارد. بیش از 5، درآمد شروع به کاهش می کند و به تلفات روی پنجره زیر می رسد.

### 思维链:给模型草稿纸(سلسل فکر: دادن مدل های کاغذ سکریچ)

فکر کردن ساده است: نه فقط از مدل برای پاسخ دادن، بلکه ابتدا از آن برای نشان دادن مراحل پیشنهادی.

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

از نظر مکانیسم، چرا این کارآمد است؟ هر کلمه ای که در یک ترانسفورم تولید می شود، به عنوان کلمه بعدی تبدیل می شود. بدون CoT، مدل باید تمام استدلال را به حالت پنهان یک بار به سمت جلو منتقل کند.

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

**关于推理模型（Reasoning models）。**مدل های o (o3、o4-mini) و DeepSeek-R1 و غیره از OpenAI، در پاسخ به راه اندازی در داخل به راه اندازی فکر چین می شوند. به مدل های پیشنهادی اضافه می شود. اجازه می دهد تا به تدریج فکر کنیم.

دو نوع COT وجود دارد:

**零样本 CoT（Zero-shot CoT）**در این جمله، فقط یک جمله می تواند میزان دقت در محاسبه، شناخت و فرضیه های کار را افزایش دهد.

**少样本 CoT（Few-shot CoT）**: ارائه نمونه هایی از مراحل استدلال دارد. این کار موثرتر از نمونه های صفر است. زیرا مدل می تواند شکل دقیق استدلال شما را ببیند.

**CoT 反而有害的场景**: simple facts recall (( فرانسه اولین چیزی است؟) 、 تک مرحله分类、 سرعت مهم تر از نرخ دقیق است٬٬ CoT برای هر سوال 50-200 کلمه ی استدلال را افزایش می دهد٬٬ برای کارهای با حجم بالا٬ کم پیچیدگی، این هزینه های ضایع شده است٬٬٬

### 自一致性:多次采样,一次投票(خودآمرگی: نمونه بسیاری, رای دادن یک بار)

وانگ 等(2023) خود توافق (خود همبستگی) ⋅核心洞见是:单条 CoT 路径可能包含推理错误,但如果采样 N 条独立推理路径(使用温度 > 0),再对最终答案进行多数投票,错误就会相互抵消──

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

در آزمایش اولیه PaLM 540B، خود سازگاری N=40 باعث شد که میزان دقت GSM8K از 56.5% (Cot) به 74.4% افزایش یابد. در GPT-5، بالا به 97% تا 98% افزایش یافته است.

代价是:N 个样本意味着N 倍 API 成本和延迟―― در عمل،N=5 就能获得大部分收益――N=3 是进行有意义的投票的最小数――对多数任务,N > 10 时收益递减――

### فکر کردن درختی: اکتشاف شاخه ای)

به عنوان مثال، در سال 2023، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به طور کامل به عنوان یک درخت فکر، به طور کامل به عنوان یک درخت فکر، به طور کامل به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به عنوان یک درخت فکر، به طور کامل، به طور کامل، به طور کامل، به طور کامل، به طور کامل، به طور کامل، به طور کامل، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور، به طور.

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

سه بخش داره:

1. **思路生成（Thought generation）**: تولید چند کاندید next step
2. **状态评估（State evaluation）**: برای هر کاندیدای评分( قابل استفاده LLM خود به عنوان ارزیابی کننده)
3. **搜索算法（Search algorithm）**: برای درخت انجام گسترده اولویت جستجو BFS) یا عمیق اولویت جستجو DFS) ، برش به پایین分分支

در بازی 24 امتیاز ((بازی 24، با استفاده از مجموعه 4 عدد بدست 24) ، با استفاده از استاندارد پیشنهاد GPT-4 می تواند 7.3% از مشکلات را حل کند。CoT برای 4.0% ((به دلیل فضای جستجو گسترده،CoT در اینجا در مقابل مضر) ،TT به 74% رسید。

برای هر بخش در درخت یک بار نیاز به یک برنامه LLM 调用 分支因子为3 深度为3 درخت بیشترین نیاز به 39 بار调用  فقط برای جستجوی فضای بزرگ اما قابل ارزیابی استفاده می شود: برنامه ریزی   带束的创造性问题求解

### ReAct: تفکر و عمل

یاو 等(2022)把推理轨迹(راه های استدلال) 与行动相结合――模型交替进行思考(生成推理) 和行动(调用工具、搜索、计算)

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

در وظایف دانش فشرده، ReAct از CoT خالص بهتر است، زیرا می تواند استدلال را بر اساس داده های واقعی انجام دهد. در HotpotQA (پاسخ های متعدد، پاسخ های چند تا) ، GPT-4 با ReAct به میزان دقیق تطابق 35.1٪ رسید، در حالی که CoT جداگانه به 29.4٪ رسید.

ReAct پایه ای از AI مدرن است. هر یک از این سیستم های هوشمند را در مرحله 14 ساخت می کنند.

### 结构化提示:XML 标签、分隔符与标题(Structured Prompting: برچسب های XML، محدودیتی، سرگوشن)

提示词变复杂时, ساختار می تواند از مدل ها جلوگیری کند.

**XML 标签（XML tags）**(در کلاود 上效果最佳, در سایر مدل ها قابل اعتماد است):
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

**Markdown 标题（Markdown headers）**(مصرفي):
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

**分隔符（Delimiters）**(ساده اما موثر):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(پشت زنجیری: تجزیه تسلسل)

بعضی از وظایف خیلی پیچیده هستند، تنها یک کلمه ی پیشنهاد ناممکن است.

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

1. **每一步更简单**مدل فقط یک وظیفه مشخص را انجام می دهد، نیازی نیست همه چیز را در یک زمان در نظر بگیرد
2. **中间输出可检查**: در مرحله بین تایید و اصلاح
3. **不同步骤可用不同模型**: با مدل ارزان استفاده کنید، با مدل گران قیمت استفاده کنید

### 性能比较 性能 مقایسه)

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

选择何种技术 بستگی به سه عامل دارد: نرخ دقیق تقاضا 延迟 بودجه و تحمل هزینه ها  برای اکثر سیستم های تولید، نمونه های کمی CoT و سه نمونه خود سازگاری پس از مکانیزم، می تواند پوشش دهد 90% از موارد استفاده 

```figure
few-shot-curve
```

## 动手实现(بنیادش کنید)

ما یک ماشین حل مسائل ریاضی خواهیم ساخت، چند نمونه از پیشنهادات، فکر و استدلال های خود را با همبستگی انتخاب خواهیم کرد و یک خط آب را به هم می آوریم، و برای مشکلات دیگر به درخت فکر می پردازیم.

完整实现 در واقع`code/advanced_prompting.py`以下是关键组件

### 第 1 步:少样本示例库( مرحله 1: چند عکس نمونه فروشگاه)

اولین بخش مدیریت نمونه های کمی، و برای تعیین مسائل انتخاب نمونه های مرتبط ترین:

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

هر نمونه سه بخش دارد: مسئله٬ زنجیره ی پیشنهاد و پاسخ نهایی٬ زنجیره ی پیشنهاد باعث می شود نمونه ی معمولی کوچک به نمونه ی کوچک تر تبدیل شود٬

### 第2 步:思维链提示词构建器( مرحله 2: سازنده خط فکر)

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

格式约束( پاسخ [عدد]،即答案是[数字]) بسیار مهم است.

### 第3 步:自一致性投票( مرحله 3: خود پیوستگی رای دادن)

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

温度设为0.7 很重要――在温度0.0 时,全部N个样本都会相同,失去采样意义――你需要足够随机性来产生不同的推理路径,但又不能高到使模型胡言乱语――

### 第4 步:思维树求解器 (پای 4: درخت فکر حل کننده)

برای مشکلات شکست استدلال های ارتباطی، برای کشف روش های مختلف، ارزیابی اینکه کدام مسیر امیدوار کننده است.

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

评估器 خود یک دوره LLM 调用也. 你问模型: 按0.0到1.0 评分, this 推理路径有多少希望解决问题?这是TT的关键洞见:模型评估自己的部分解──

### 第5 步:完整流水线( مرحله 5: خط لوله کامل)

流水线通过升级策略 (استراتژی نوسان)组合所有技术――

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

升级逻辑如下:先尝试成本较低单条思维链(CoT) ・单条确定性路径没有投票占比,因此通过答案一致性检查其质量:温度为0 时得到的答案必须与多条采样路径的多数答案相同.如果两条不一致,或自一致性信任率低于0.8 ((5次采样中不足4次答案一致),则升级到思维树 ((ToT) ;;这样可以平衡成本与准确率:多数问题以低成本解决,难题获得更多计算资源.

## 实际应用(استفاده کنید)

### 模板驱动的少样本提示词(تپش های چند گلوله ای با استفاده از قالب)

LangChain 内置提示词模板和输出解析支持,能简化少样本与CoT 模式:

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

لانگچین هم ارائه شده`ExampleSelector`类, برای استفاده بر اساس نمونه انتخاب

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(پیام های مرتب شده)

DSPy 把提示策略视为可优化模块──你无需手工设计 CoT提示词,只需定义签名(签名),让 DSPy 优化提示词:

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

DSPy `ChainOfThought`خود به خود اضافه کردن مسیر`dspy.majority`实现 خود همبستگی:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### نسبت: از零实现与框架 (مقارن: از سکریچ به فریم ورک)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(باده اش)

本课产 出两份交付物品 (نوع هنری)

**1. 推理链提示词（Reasoning Chain Prompt）**(`outputs/prompt-reasoning-chain.md`): نمونه های کمی برای تولید استفاده می شود CoT 提示词模板, حمایت از خود سازگاری.

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(`outputs/skill-cot-patterns.md`): بر اساس نوع وظایف٬ نیاز به نرخ دقیق و هزینه محدود انتخاب چارچوب تصمیم گیری مناسب برای تکنیک های تفکر٬

## تمرینات

1. **测量差距**: از 10 راه GSM8K 题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解,记录各自准确率──在你的模型上,哪种技术提升最大?

2. **示例选择实验**: برای 10 سوال مشابه، مقایسه نمونه های انتخاب تصادفی با نمونه های انتخاب دستی، تفاوت نرخ دقت اندازه گیری

3. **自一致性成本曲线**در 20 راه GSM8K در عنوان، با N=1、3、5、7、10 运行自一致性──绘制准确率与成本总词元数) رابطه图──曲线拐点在哪里?

4. **构建 ReAct 循环**: برای جریان آبی اضافه کنید ابزار محاسبه کننده. وقتی مدل تولید عبارت ریاضی، با استفاده از پایتون `eval()`در صندوق های خشک، تکرار تکرار نتایج، ارزیابی بر اساس نتیجه، آیا این که آیا این که اندازه گیری می شود بهتر از COT است،

5. **将 ToT 用于创意任务**:将将思维树求解器改用创意写作任务:写一个既有趣又悲伤的6词故事――使用LLM 作为评估器――分支探索是否产生更好的创意输出?

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读( ادامه مطلب)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903):Wei 等,2022──Google Brain در اصل مقاله CoT٬ مطالعه کنید
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171): وانگ 等,2023―自一致性论文―表 1 包含全部数据―
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601): بله 等,2023──T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_T_
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): بله 等,2022──现代 AI 智能体的基础──第 3 节解释思考行动观察循环──
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916):Kojima 等,2022── پیشنهاد让我们逐步思考的论文──方法虽然简单,效果却出乎意料──
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714):Khattab 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning): ارائه دهنده راهنمای، معرفی تفکر چگونه تبدیل به یک مدل داخلی از طریق قیمت گذاری و نه تکنیک های سطح کلمه
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050): مدل پاداش فرآیند در هر مرحله در زنجیره (PROCE) ، معرفی بعد از نتایج پاداش
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314): سیستم مطالعه CoT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); هنگامی که نرخ دقیق بیشتر از تاخیر مهم است، این توسعه بیشتر تفکر قدم به قدم است.
