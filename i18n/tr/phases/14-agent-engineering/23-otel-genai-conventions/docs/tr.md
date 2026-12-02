# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI Semantik Sözleşmeleri)

> OpenTelemetry'nin GenAI 特别兴趣小组(SIG, 2024 yılının 4 月'ında kuruldu) akıllı vücutların uzaklaştırılması için standart veri modeli (standard data model) oluşturmak için.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 列出 GenAI 跨度类别:模型/客户端、智能体、工具──
- 区分 `invoke_agent`KLIENT ve iç 跨度, ve kendi uygun durumları
- 列出顶层 GenAI 属性:提供商名称、请求模型、数据源 ID──
- Açıkça etkinleştirilmiştir`OTEL_SEMCONV_STABILITY_OPT_IN`, ve dış öneriler.

## 问题(Problem)

Her bir üreticinin kendi çaplı adını geliştirmesi, ekiplerin son olarak her çerçeve için ayrı bir cihaz döngüsü oluşturması gerektiği belirtilmiştir. OpenTelemetry'nin GenAI SIG'si tüm ekosistemin ortak olarak takip ettiği standartları tanımlayarak bu sorunu çözmek zorunda kalmıştır.

## 概念(Konsep)

### 跨度类别(Span kategorileri)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK(Anthropic、OpenAI、Bedrock)
2. **智能体跨度（Agent spans）。** `create_agent`Akıllı beden oluştururken,`invoke_agent`Geçiş zamanı yayıldı.
3. **工具跨度（Tool spans）。**Her zaman bir araç kullanır, bir aile ile bir aile arasındaki ilişkiyi akıllı bedenin üzerinden geçirir.

### 智能体跨度命名(Agent span naming)

- 跨度名称: 如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, yoksa geri döner `invoke_agent`- Evet.
- 跨度类型:
  - **CLIENT**: OpenAI Asistanları API、Bedrock Ajanları gibi uzaktan akıllı hizmetler için kullanılır
  - **INTERNAL**: LangChain gibi süreç içi akıllı beden çerçevesinde kullanılır、CrewAI、本地 ReAct。

### 关键属性(Key attributlar)

- `gen_ai.provider.name`- ...`anthropic`- Evet.`openai`- Evet.`aws.bedrock`- Evet.`google.vertex`- Evet.
- `gen_ai.request.model`Model Kimliği:
- `gen_ai.response.model`: son çözülmüş model, belki de yolla birlikte istekli modelden farklıdır.
- `gen_ai.agent.name`: Zekiyeş İzleme
- `gen_ai.operation.name`- ...`chat`- Evet.`completion`- Evet.`invoke_agent`- Evet.`tool_call`- Evet.
- `gen_ai.data_source.id`RAG'a göre, hangi dil kütlesini veya depoyu sorgulamayı başlattı.

Anthropic、Azure AI Inference、AWS Bedrock、OpenAI'nin kendi teknikleri vardır.

### 内容采集(Meydif yakalama)

默认规则:插默认不应(SHOULD NOT)采集输入和输出──通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性 (stabilite)

截至2026年 3月, çoğu anlaşma hala deneysel aşamada bulunmaktadır.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

DataDog v1.37+ GenAI 属性原生映射到其LLM Observability 数据模式(Schema) ・・・其他后端(Grafana、Honeycomb、Jaeger) support原始属性──

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**PII, anahtar ve müşteri verileri, taşımacıların okunur takiplerine girmelidir.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**Son derece yükseltilmiş olabilir.

```figure
ae-genai-span-tree
```

## 动手实现(Build It)

`code/main.py`GenAI 约定的跨度发射器:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Span`- Evet.
- 带 `start_span`Ve bir de bir de bir de bir de bir.`Tracer`- Evet.
- 脚本化智能体运行,发出 `create_agent`- Evet.`invoke_agent`(İNTERNAL) 、 her araç boyunca, ve LLM 调用 `chat`跨度──
- İçerik toplama modeli, kelimeleri dışarıda saklayıp, çapraz bir şekilde kaydetir.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: GenAI 属性跨度树, 外部存储的显然启用内容引用的外部存储的展示包含.

## 实际应用(Use It)

- **Datadog LLM Observability**(v1.37+):原生映射属性──
- **Langfuse / Phoenix / Opik**(第 24 课):对生态自动插──
- **Jaeger / Honeycomb / Grafana Tempo**: 原始 OTel 追踪; GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**GenAI 处理器'ın OTel Collector'u kullanıyor.

## 交付成果(Gemiş Yap)

`outputs/skill-otel-genai.md`OTel GenAI'yi mevcut akıllı cihazlara, konut içeriğini toplamak için kullanmak ve dış kaynak depolama.

## 练习(Eğitimler)

1. Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Çeviri: Çeviri: Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç`invoke_agent`(INTERNAL) ve her bir araç boyunca, Jaeger'e göndermek için.
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. Okuyucu`gen_ai.data_source.id`规范,将它连接第09 课的 Mem0 搜索.
4.  ayar `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, verification collector'ın yeniden adlandırılması mümkün değil.
5. GenAI'nin özellikleri ile ilgili bir yapılama aracının bulgularına göre, hangi araç hataları ve hangi modellerle ilgili hataları cevaplayın.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)Şart:
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)GenAI 跨度:
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C  追踪上下文传播
