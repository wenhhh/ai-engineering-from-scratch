# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI اتفاقيات معنوية)

> OpenTelemetry 特别兴趣小组(SIG، تأسست في 4 月 2024 سنة) لتنظيم نمط بيانات الذكاء بعيدة عن البيانات.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 學习目標 (تعليم أهداف)

- 列出 GenAI 跨度类别:模型/客户端、智能体、工具──
- 区分 `invoke_agent`و الوصول إلى المستخدمين و الوصول إلى المستخدمين
- 列出顶层 GenAI 属性:提供商名称、请求模型、数据源 ID──
- 解释内容采集契约: واضحاً فعالاً`OTEL_SEMCONV_STABILITY_OPT_IN`، وكذلك اقتباسات خارجية

## مشكلة (المشكلة)

كل شركة تصنع اسمها على التوالي، ويتعين على المجموعة أن تقوم في النهاية ببناء أجهزة للعمل بشكل منفصل في كل إطار.

## مفهوم (المفهوم)

### 跨度类别(فئات الإطار)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK(Anthropic、OpenAI、Bedrock) و框架模型适配器发发发出──
2. **智能体跨度（Agent spans）。** `create_agent`في بناء الذكاء عندما خرج`invoke_agent`في النشاطات
3. **工具跨度（Tool spans）。**كل مرة تستخدم واحدة، من خلال علاقة الأب والطفلة متصلة إلى الذكاء عبر.

### 智能体跨度命名(اسم فترة العميل)

- 跨度名称: 如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, وإلا عُد إلى`invoke_agent`.
- 跨度类型:
  - **CLIENT**: للمستخدمين في خدمات الذكاء البعيدين، مثل OpenAI Assistants API、Bedrock Agents。
  - **INTERNAL**: للاستخدام في إطار عمل الذكاء، مثل LangChain、CrewAI、本地 ReAct‬

### 关键属性(الخصائص الرئيسية)

- `gen_ai.provider.name`:`anthropic`.`openai`.`aws.bedrock`.`google.vertex`.
- `gen_ai.request.model`: نموذج الهوية
- `gen_ai.response.model`: النموذج الذي يتم تحديده النهائي، قد يكون مختلفا عن النموذج الذي تم طلبه
- `gen_ai.agent.name`: ذكاء جسم تعريف
- `gen_ai.operation.name`:`chat`.`completion`.`invoke_agent`.`tool_call`.
- `gen_ai.data_source.id`: لمراقبة RAG، تم تسجيل استفسارها عن أي مخزن أو مخزن للقراءة

الأنثروبيك آزور إيفيرنس أو إس بيدروك أوفن آي كل منها لديه تقنية خاصة

### 内容采集(التقاط المحتوى)

默认规则:插默认不应(SHOULD NOT)采集输入和输出──通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

نمط إنتاج: تخزين المحتوى في الخارج، مثل S3 أو مخزن التاريخ الخاص بك، في عبرة المذكرة، أي الهوية المؤشر، وليس الصفحة الصحيحة.

### 稳定性(استقرار)

截至 2026 年 3 月، فإن معظم التوقعات لا تزال في مرحلة تجربية.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

سيتم تحديد المعلومات في الموقع التالي.

### 模式的失效点 ((حيث يذهب هذا النمط خطأ)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**المعلومات المفتاحية والبيانات العملية تدخل في البحث عن المستخدمين المقرر القراءة.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**بعد ذلك قد يُعيد تسمية صفاتك

```figure
ae-genai-span-tree
```

## 动手实现(بنيها)

`code/main.py`استخدام المعايير لتحقيق تطابق جناي 约定的跨度发射器:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Span`.
- 带 `start_span`ووضعها على متن`Tracer`.
- 脚本化智能体运行,发出 `create_agent`.`invoke_agent`(داخل) 、 كل أداة عبرة، وكذلك LLM 调用 `chat`عبرة
- 内容采集模式将提示词存储到外部,并在跨度中记录 ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:包含全部必需 GenAI 属性跨度树,以及展示显然启用内容引用的外部存储──

## 实际应用(استعمل ذلك)

- **Datadog LLM Observability**(v1.37+): الصورة المميزة
- **Langfuse / Phoenix / Opik**(第 24 课): على النظام النووي
- **Jaeger / Honeycomb / Grafana Tempo**: original OTel  تتبع؛ وفقاً لـ GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**:运行带 GenAI 处理器的OTel Collector

## 交付成果(شحن ذلك)

`outputs/skill-otel-genai.md`إضافة إلى ذلك، فإن المعلومات التي يتم تحميلها من خلال الموقع والمعاملات المتاحة في الموقع، والتي تُستخدم في التوصيل إلى المواقع المتاحة، والتي تُستخدم في التوصيل إلى المواقع المتاحة.

## 练习(تمارين)

1. 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂 课堂`invoke_agent`(داخل) و في كل أداة عبر، سوف يرسل إلى Jaeger 实例──
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`规范،将它连接第09 课的 Mem0 搜索.
4.  إعداد `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`، لا يتم إعادة تسمية المكونات
5. فقط على أساس مجموعة من أدوات التكوين، قم بإجابة على أي أدوات خاطئة و أي نماذج مرتبطة.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/):规范
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 جناي 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C  تتبع على الانتشار
