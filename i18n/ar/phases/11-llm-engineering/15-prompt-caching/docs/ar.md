# 提示词缓存与上下文缓存(التخزين السريع وتخزين السياق)

> لديك نظام تذكير الكلمات 4000 个词元(Token) ،检索增强生成(RAG) على نَحْوَ النَحْوِ 20,000 个词元── كلّ طلب يُرسل كلّ جزء منهما، وكلّ مرة يُدفع لهما. تذكير الكلمات缓存 يجعل المورد على محطة الخدمة تحتفظ بتخزين هذا الوضع، ويتمّ إعادة استخدامها في نَحْوِ 10% من المعدل الطبيعي.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## مشكلة (المشكلة)

وكيل برمجة ذكاء (Coding Agent) في كل دورة من المحادثات إلى كلود  إرسال نفس جزء من 15،000 كلمة  نظام نصيحة كلمة    حسب الإدخال لكل مليون كلمة 3  دولار  حسابية 20 دور فقط إدخال على تكلفة 0.90  دولار ، لا يوجد حساب للمستخدم المعلومات المنسخة فعليا ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ 

缩短提示词会损害质量;不发送也不行,因为模型每轮都需要它――唯一的方法,就是不再为供应商已经见过的前支付全价――

هذا هو الطريقة لتقديم كلمة التخزين (التخزين السريع)  أنثروباتي  أطلقت هذه الوظيفة في آب/أغسطس 2024 ، و في عام 2025 أطلقت وقت وجودها  TTL) تمتد إلى 1 ساعة من التغيرات ؛ OpenAI في وقت لاحق من عام 2024 ؛ Google  مع Gemini 1.5  أطلقت ظاهرا على  التخزين  اليوم  كل ثلاثة من المجموعات سوف يستخدمها كوظيفة أساسية للنموذج الأمامي 

## مفهوم (المفهوم)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**عندما يتناسب طلب قبل مع طلب في الأجل الأخير، يستخدم الموردون كيس القيمة المعدنية في عملية التشغيل السابقة (KV-Cache) ، بدلاً من إعادة ترميم الكلمات.

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**三者都只缓存前──如果 بين الطلبات هناك أي كلمة مختلفة، من أول كلمة مختلفة، بداية، المحتويات اللاحقة على كل غير مقصود── سوف* استقرار* الجزء يوضع على الطرف العلوي، سوف* يمكن تغيير* الجزء يوضع على الطرف السفلي──

### 适合缓存的布局(الوضع الصديق للتخزين)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

إذا كان خلاف هذا الترتيب، على سبيل المثال وضع رسالة المستخدم إلى نظام تلميح قبل، أو في نموذج نموذج بين اختراق المحتوى الحركي، فإن الامانة لن تكون في الحياة إلى الأبد.

### 亏平衡计算 (حساب التوازن)

25% من الانتروپي  كتابة溢价(5 دقيقة TTL) في أول وقت للقراءة هي قابلة للعودة، لأن الكاشوفة القراءة تحتاج فقط 0.1 مضاعفة تكاليفها.

```figure
prompt-cache-hit
```

## 动手构建(بنيها)

### 第 1 步: استخدام显式标记实现 انتروبية 提示词缓存(تخزين طلب انتروبية مع علامات صريحة)

```python
import anthropic

client = anthropic.Anthropic()

SYSTEM = [
    {
        "type": "text",
        "text": "You are a senior Python reviewer. Follow the rubric exactly.\n\n" + RUBRIC_15K_TOKENS,
        "cache_control": {"type": "ephemeral"},
    }
]

def review(code: str):
    return client.messages.create(
        model="claude-opus-4-7",
        max_tokens=1024,
        system=SYSTEM,
        messages=[{"role": "user", "content": code}],
    )
```

`cache_control`标记告诉安тропоic 将该块保存 5 分钟──在此窗内复用会命中; 在窗后复用时,缓存已过期,需要再次写入──

**响应中的用量字段：**

```python
response = review(code_a)
response.usage
# InputTokensUsage(
#     input_tokens=120,
#     cache_creation_input_tokens=15023,   # paid at 1.25x
#     cache_read_input_tokens=0,
#     output_tokens=340,
# )

response_b = review(code_b)
response_b.usage
# cache_creation_input_tokens=0
# cache_read_input_tokens=15023           # paid at 0.1x
```

في مسلسل集成 (CC) 中检查 these two字段──如果多个请求的`cache_read_input_tokens`始终为零,说明缓存键正在漂移──

### 第2 步:延长至一小时的TTL(ساعة واحدة تمدد TTL)

对于长时间运行的批处理作业,默认 5 分钟的缓存会在作业间隔期间过期──设置 `ttl`:

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

1 ساعات TTL الإدراجات المرتفعة هي 2 مرات الأصلية، أي 50% من المعدل الأساسي، وليس 25%؛ ولكن بالنسبة للكمية التي تزيد من 5 مرات الاستخدام السابق، فإنها سوف تكون قادرة على العودة إلى الكمية بسرعة.

### 第3 步:OpenAI 自动缓存(OpenAI التخزين الآلي)

أي شخص يتجاوز 1024 كلمة ويتوافق مع طلبات الأجل الأخير، سوف يستمتع تلقائياً بنسبة خصم بنسبة 50٪.

```python
from openai import OpenAI
client = OpenAI()

resp = client.chat.completions.create(
    model="gpt-5",
    messages=[
        {"role": "system", "content": SYSTEM_PROMPT},   # long and stable
        {"role": "user", "content": user_msg},
    ],
)
resp.usage.prompt_tokens_details.cached_tokens  # the discounted portion
```

كما تطبق القواعد الموضعية المذكورة أعلاه. هناك شيئين يفسدون سجلات OpenAI، ولكن لن يفسد سجلات Anthropic:更改 `user`字段(إنها جزء من كاششوري كيوت) ، فضلا عن ترتيب أدوات المعدات.

### 第 4 步: Gemini 显式上下文缓存( Gemini مخزن محفظة السياق الصريح)

جيمين سيتم تخزين كشكل من أشكال الاختبار والإسم

```python
from google import genai
from google.genai import types

client = genai.Client()

cache = client.caches.create(
    model="gemini-3.8-flash",
    config=types.CreateCachedContentConfig(
        display_name="rubric-v3",
        system_instruction=RUBRIC,
        contents=[FEW_SHOT_EXAMPLES],
        ttl="3600s",
    ),
)

resp = client.models.generate_content(
    model="gemini-3.8-flash",
    contents=["Review this code:\n" + code],
    config=types.GenerateContentConfig(cached_content=cache.name),
)
```

خلال فترة الحفاظ على الاحتفاظ، يتقاضى الجيمين 按元·小时收取存储费,读取按正常输入费率约25% 计费. عندما تستخدم نفس النقطة الضخمة في عدة جلسات خلال أيام، فإن هذا النوع من النوع يناسبك.

### 第 5 步:测量生产环境命中率 (قياس معدل الضربة في الإنتاج)

参见 `code/main.py`تم تحديد المعدلات من ثلاثة موردين، وهو يتتبع الكتابة والتقراءة وعدد غير المتوقع، ويحسب لكل 1K من الطلبات المختلطة. سيتم تحديد معدل الوصول المستهدف لتوزيعها.

## 2026 سنة ستظل تُؤدي إلى مشكلة الإنتاج

- **顶部出现动态时间戳。**ستعمل`"Current time: 2026-04-22 15:30:02"`وضع نظام تلقائي على رأسها، سيقود إلى كل طلب غير مقصود.
- **工具重排。**按稳定顺序序列化工具; 两次部署之间字典顺序的变化,会破坏所有命中──
- **自由文本近似重复。**你乐于助人──与你是个乐于助人的助手──只要一个字节不同,就会完全未命中──
- **块太小。**إنثروبيك  مطلوب على الأقل 1,024 词元, هايكو 为 2,048──更小的块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**سوف يتم تقسيم الكلمات الموردة إلى نوعين من المحتفظات وغير المحتفظة، وإلا سيتم تصور انخفاض التدفق بشكل خاطئ على المكاسب التي تأتي من المحتفظة.

## استخدامها)

تقنية الاحتفاظ بالخزانة 2026:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

في مستوى المستخدم المرتبطة باللغة الكامشورة، مرحلة 11 · 11):提示词缓存处理*词元完全相同*的复用,语义缓存处理*含义相同*的复用──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-prompt-caching-planner.md`:

```markdown
---
name: prompt-caching-planner
description: 设计适合缓存的提示词布局，并选择合适的供应商缓存模式。
version: 1.0.0
phase: 11
lesson: 15
tags: [llm-engineering, caching, cost]
---

给定提示词（系统 + 工具 + 少样本示例 + 检索 + 历史 + 用户）和使用特征（每小时请求数、所需 TTL、供应商），输出：

1. 布局（Layout）。重新排序各部分，并标出单一缓存断点；说明哪些部分稳定，哪些容易变化。
2. 供应商模式（Provider mode）。选择 Anthropic cache_control、OpenAI 自动缓存或 Gemini CachedContent。根据 TTL 和复用模式说明理由。
3. 盈亏平衡（Break-even）。计算 TTL 内每次写入预期对应的读取次数，以及相较于无缓存的净成本。
4. 验证方案（Verification plan）。在 CI 中断言第二个相同请求的 cache_read_input_tokens > 0；仪表盘区分已缓存与未缓存词元。
5. 故障模式（Failure modes）。列出此配置下最可能导致未命中的三个原因：动态时间戳、工具重排、近似重复文本，并说明如何逐一预防。

拒绝交付将动态字段放在断点上方的缓存方案。如果复用次数不足以抵消 2 倍写入溢价，就拒绝启用 1 小时 TTL。
```

## 练习(تمارين)

1. **简单。**استخدام 5000 词元系统提示词与克劳德 进行 10 轮对话──先不使用 `cache_control`运行,再启动它运行――分别报告输入词元账单――
2. **中等。**编写测试工具(Test Harness): given determination提示词模板和请求日志, حساب المتوقع الحد من النمو والإمداد للبرنامج لكل نوع من الموردين, بما في ذلك الأنثروبات 5 分钟、 الأنثروبات 1 小时、OpenAI自动和 Gemini 显式缓存──
3. **困难。**构建布局优化器:给定提示词和标记为 `stable=True/False`في الموقع الحقيقي للأنثروبوليكي، يُثبت أنّه من الممكن أن يكون هناك أيّ نقطة تخفيضية واحدة.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提示词缓存（Prompt caching） | “让长提示词变便宜” | 对匹配前缀复用供应商侧的 KV-cache；重复输入词元享受 50–90% 费用减免。 |
| `cache_control` | “Anthropic 的标记” | 声明“到这里为止都可缓存”的内容块属性；`{"type": "ephemeral"}`。 |
| 缓存写入（Cache write） | “支付溢价” | 首次填充缓存的请求；Anthropic 按约 1.25 倍输入费率计费，OpenAI 不收额外费用。 |
| 缓存读取（Cache read） | “折扣” | 后续匹配前缀的请求；Anthropic 按 10%、OpenAI 按 50%、Gemini 按约 25% 计费。 |
| 生存时间（TTL） | “能保留多久” | 缓存保持可用的秒数；Anthropic 默认 5 分钟，可延长至 1 小时；OpenAI 尽力保留最多 1 小时；Gemini 由用户设置。 |
| 延长 TTL（Extended TTL） | “Anthropic 的 1 小时缓存” | `{"type": "ephemeral", "ttl": "1h"}`；写入溢价翻倍，但批量复用时值得。 |
| 前缀匹配（Prefix match） | “缓存为什么没命中” | 只有从开头到断点的每个词元在字节层面完全相同，才会命中。 |
| 上下文缓存（Context caching，Gemini） | “显式的那个” | Google 的命名缓存对象，按存储计费；最适合多天复用大型语料库。 |

## 延伸阅读(تعالي القراءة)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching):`cache_control`、1 小时 TTL و  خسارة توازن表
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching):自动前匹配──
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching):`CachedContent`معدل التخزين
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching):包含延迟数据的最初发布文章──
- 阶段 11 · 05(上下文工程,Context Engineering): في أي مكان
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102):提示词缓存向用户暴露的KV-cache 内存模型;解释为什么重新读取缓存前比重新计算便宜约10倍──
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369):预填充(Prefill) هو النص المطلوب لخفض الحفاظ على المعدات المعدنية في المرحلة السابقة؛ 本文解释为什么缓存命中会大幅降低首词元时间(TTFT),但不影响每输出词元时间(TPOT)。
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192):提示词缓存与推测解码(تشفير المضاربة)、 فلاش انتباه、MQA/GQA 都是降低推理成本的手段;阅读本文以了解其他三者──
