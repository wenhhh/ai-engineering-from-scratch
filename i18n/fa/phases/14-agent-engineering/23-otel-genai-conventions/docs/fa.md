# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI کنوانسیون های معنوی)

> GenAI 特别兴趣小组 (SIG) در سال 2024 تاسیس شد) برای بررسی و بررسی داده های هوشمند طراحی شده است.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 学习目标 (هدف های یادگیری)

- 列出 GenAI 跨度类别:模型/客户端、智能体、工具──
- 区分 `invoke_agent`跨度 و شرایط مناسب خود را
- 列出顶层 GenAI 属性:提供商名称、请求模型、数据源 ID──
- توضیح محتوا: آشکارا فعال شدن`OTEL_SEMCONV_STABILITY_OPT_IN`, و همچنین توصیه های خارجی

## 问题(مشکل)

هر سازنده نام خود را ایجاد کرد، و در نهایت باید برای هر چارچوب جداگانه دستگاه های ساخت را ایجاد کند.

## مفهوم

### 跨度类别(فئارهای اسپان)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK ((Anthropic、OpenAI、Bedrock) و چارچوب模型适配器发发发.
2. **智能体跨度（Agent spans）。** `create_agent`در ساخت بدن هوشمند`invoke_agent`در زمان اجرا اجرا شد
3. **工具跨度（Tool spans）。**هر بار ابزار به یک، از طریق رابطه پدر و پسر به قلمرو هوشمند متصل می شود.

### 智能体跨度命名(نام گذاری زمان عامل)

- 跨度名称: اگر智能体名称,使用 `invoke_agent {gen_ai.agent.name}`،否则 برگشت به`invoke_agent`
- 跨度类型:
  - **CLIENT**: برای استفاده از خدمات هوشمند دور، مانند OpenAI Assistants API٬Bedrock Agents
  - **INTERNAL**: برای استفاده از چارچوب های هوشمند در فرآیند، مانند LangChain、CrewAI、本地 ReAct。

### 关键属性(صفت های کلیدی)

- `gen_ai.provider.name`:`anthropic``openai``aws.bedrock``google.vertex`
- `gen_ai.request.model`: مدل شناسه
- `gen_ai.response.model`: مدل نهایی حل شده، ممکن است به دلیل مسیر متفاوت از مدل درخواست باشد.
- `gen_ai.agent.name`: هوشیار شناسه
- `gen_ai.operation.name`:`chat``completion``invoke_agent``tool_call`
- `gen_ai.data_source.id`: در مورد RAG، شناسایی پرسشی کرد که کدام مخزن مواد و یا مخزن است.

انترروپک آزور AI انفرنس AWS Bedrock OpenAI دارای الگوهای تخصصی فنی هستند

### 内容采集(بازگیری محتوا)

默认规则:插默认不应(SHOULD NOT)采集输入和输出――通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性 (ثبات)

تا سال 2026، اکثر توافق ها هنوز در مرحله آزمایش هستند.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

DataDog v1.37+ 将 GenAI 属性原生映射到其 LLM مشاهده 数据模式(Schema) ・其他后端(Grafana、Honeycomb、Jaeger) حمایت از属性原始──

### 模式的失效点 ((که این الگوی اشتباه می شود)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**PII ٬ کلید و داده های مشتری وارد ردیابی قابل خواندن کارکنان می شوند٬ باید به خارج ذخیره شود٬
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**بعد از اون بالا رفتن ممکنه اسمش رو دوباره عوض کني

```figure
ae-genai-span-tree
```

## 动手实现(بنیادش کنید)

`code/main.py`استفاده از استاندارد برای اجرای متوافق با GenAI 约定的跨度发射器:

-  دنبال کردن GenAI 属性结构 تعریف (Schema) `Span`
- 带 `start_span`و زیرنویس`Tracer`
- 脚本化智能体运行,发出 `create_agent``invoke_agent`(داخلی) 、 هر ابزار در طول، و همچنین LLM 调用 `chat`跨度♪
- 内容采集模式将提示词存储到外部,并跨度中记录ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: شامل تمام ضروری GenAI 属性跨度树, و همچنین نشان دادن آشکار فعال کردن محتوا引用的外部存储──

## 实际应用(استفاده کنید)

- **Datadog LLM Observability**(v1.37+): اصیلات نمایش
- **Langfuse / Phoenix / Opik**(第 24 课):对生态自动插──
- **Jaeger / Honeycomb / Grafana Tempo**:原始 OTel 追踪; بر اساس GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**:运行带 GenAI 处理器的 اوتل کلکتور

## 交付成果(باده اش)

`outputs/skill-otel-genai.md`برای استفاده از OTel GenAI 跨度 متصل به دستگاه های هوشمند موجود، جمع آوری محتوای محور و ذخیره سازی منابع خارجی

## تمرینات

1. برای اولین کلاس ReAct 循环加入 `invoke_agent`(داخلی) و از هر ابزار عبور، خواهد شد ارسال به Jaeger 实例
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`规范،将它连接到第09 课的 Mem0 搜索
4.  تنظیم `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, جمع کننده تاییدیه ها به عنوان مجدد نامگذاری نمی شوند.
5.  فقط بر اساس GenAI  ویژگی های ساخت ابزار盘، پاسخ چه ابزار اشتباه با چه مدل مرتبط

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| GenAI SIG | “OpenTelemetry GenAI 小组” | 制定数据模式（Schema）的 OTel 工作组 |
| invoke_agent | “智能体跨度” | 表示智能体运行的跨度名称 |
| CLIENT 跨度 | “远程调用” | 调用远程智能体服务的跨度 |
| INTERNAL 跨度 | “进程内” | 进程内智能体运行的跨度 |
| gen_ai.provider.name | “提供商” | anthropic / openai / aws.bedrock / google.vertex |
| gen_ai.data_source.id | “RAG 来源” | 检索命中了哪个语料库或存储 |
| 内容采集（Content capture） | “提示词日志” | 显式启用消息采集；生产环境存到外部 |
| 稳定性显式启用（Stability opt-in） | “预览模式” | 用于固定实验约定的环境变量 |

## 延伸阅读( ادامه مطلب)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)قوانین
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C 追踪上下文传播
