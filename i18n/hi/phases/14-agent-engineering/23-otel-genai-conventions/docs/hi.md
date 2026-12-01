# ओपनटेलीमेट्री GenAI 语义约定(OpenTelemetry GenAI सेमेन्टिक सम्मेलन)

> OpenTelemetry के GenAI 特别兴趣小组(SIG, स्थापित 2024 साल 4 月) के लिए स्मार्ट बॉडी दूर परीक्षण मानक डेटा मॉडल (SSM) ￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼￼

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 列出 GenAI 跨度类别:模型/客户端、智能体、工具──
- 区分 `invoke_agent`跨度, तथा उनके अनुकूल परिस्थितियों में
- 列出顶层 GenAI 属性: प्रदाता名称、 अनुरोध मॉडल、 डेटा स्रोत आईडी──
- 解释内容采集契约: स्पष्ट रूप से सक्षम`OTEL_SEMCONV_STABILITY_OPT_IN`, तथा बाहरी संदर्भ सुझावों

## 问题(प्रश्न)

प्रत्येक निर्माता ने अपना स्वयं का नाम विकसित किया, परिचालन टीम को अंततः प्रत्येक ढांचे के लिए अलग-अलग उपकरण बनाने की आवश्यकता होती है।

## 概念(कन्सेप्ट)

### 跨度类别(स्पेन श्रेणियाँ)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK(Anthropic、OpenAI、Bedrock) तथा फ्रेमवर्क模型适配器发发出──
2. **智能体跨度（Agent spans）。** `create_agent`जब बुद्धिजीवी का निर्माण होता है,`invoke_agent`运行时发出──
3. **工具跨度（Tool spans）。**प्रत्येक उपकरण एक से जुड़ता है, पिता के साथ संबंध के माध्यम से, एक से एक के माध्यम से।

### 智能体跨度命名(एजेंट स्पैन नामकरण)

- 跨度名称: यदि智能体名称,使用 `invoke_agent {gen_ai.agent.name}`, अन्यथा वापस लौट `invoke_agent`
- 跨度类型:
  - **CLIENT**: दूरस्थ बुद्धिमान सेवाओं के लिए, जैसे ओपनएआई असिस्टेंट्स एपीआई, बेडरोक एजेंट्स
  - **INTERNAL**: प्रक्रम में प्रयोग किया जाता है, जैसे लैंगचेन, क्रूएआई, रीएक्ट।

### 关键属性(की विशेषताएं)

- `gen_ai.provider.name`:`anthropic``openai``aws.bedrock``google.vertex`
- `gen_ai.request.model`: मॉडल आईडी
- `gen_ai.response.model`: अंतिम रूप से हल किया गया मॉडल, अनुरोधित मॉडल से मार्ग के कारण भिन्न हो सकता है।
- `gen_ai.agent.name`:智能体标识──
- `gen_ai.operation.name`:`chat``completion``invoke_agent``tool_call`
- `gen_ai.data_source.id`: आरएजी के लिए, पहचान पूछताछ की गई कि कौन सा सामग्री भंडार या भंडारण है।

मानव विज्ञान, Azure AI इन्फरेंस, AWS बेडरोक, ओपनएआई में अपनी-अपनी तकनीक के लिए विशिष्ट नियम हैं।

### 内容采集(सामग्री कैप्चर)

默认规则:插默认不应(SHOULD NOT)采集输入和输出──通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

 के उत्पादन मोडः सामग्री को बाहरी रूप से संग्रहीत करना, जैसे S3 या आपका日志 भंडार, में跨度 में रिकॉर्ड्स का संदर्भ, यानी इंग्लिश आईडी, और न कि सही लेखन।

### 稳定性 (स्थिरता)

截至2026年3月, अधिकांश अनुबंध अभी भी प्रयोगात्मक चरण में हैं।

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

डाटाडॉग v1.37+ GenAI 属性原生映射到其LLM Observability 数据模式(Schema) ・其他后端(Grafana、Honeycomb、Jaeger) समर्थन原始属性──

### 模式的失效点(जब यह पैटर्न गलत हो जाता है)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**पीआईआई, कुंजी और ग्राहक डेटा को परिवहन के लिए उपलब्ध ट्रैकिंग में प्रवेश किया जाना चाहिए।
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**后端升级可能重新命名你的属性──

```figure
ae-genai-span-tree
```

## 动手实现(यह निर्माण)

`code/main.py`उपयोग मानक库 को पूरा करने के लिए GenAI 约定的跨度发射器:

-  अनुपालन GenAI 属性结构定义(Schema) के `Span`
- 带 `start_span`और नीचे के लिए एक सेट पर `Tracer`
- 脚本化智能体运行,发出 `create_agent``invoke_agent`(INTERNAL) 、 प्रत्येक उपकरण, तथा LLM 调用 `chat`跨度──
- 内容采集模式将提示词存储到外部, और跨度中记录 ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: समाहित सभी आवश्यक GenAI 属性跨度树, तथा स्पष्ट रूप से सक्षम सामग्री के संदर्भ के  बाहरी भंडारण ──

## 实际应用(इसे उपयोग करें)

- **Datadog LLM Observability**(v1.37+): मूल जीवन का दृश्य
- **Langfuse / Phoenix / Opik**(第 24 课): 对生态自动插──
- **Jaeger / Honeycomb / Grafana Tempo**:原始 OTel 追踪; according GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**:运行带 GenAI 处理器 का ओटेल कलेक्टर。

## 交付成果(जहाज यह)

`outputs/skill-otel-genai.md`ओटीएल जनरल एआई को मौजूदा बुद्धिमान निकायों से पार-पार कनेक्ट करना, कॉन्फ़िगरेशन सामग्री इकट्ठा करना, डिफ़ॉल्ट वैल्यू और बाहरी संदर्भ भंडारण करना।

## 练习(अनुশীলन)

1. 第01 课 ReAct 循环加入 `invoke_agent`(INTERNAL) और प्रत्येक उपकरण पार, इसे Jaeger को भेजेगा 实例──
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`规范, इसे अनुच्छेद 09 课的 Mem0 搜索 में जोड़ देंगे
4.  सेटिंग `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, सत्यापन संग्रहक को पुनः नामित नहीं किया जाएगा गुणों
5.  केवल GenAI  विशेषता निर्माण उपकरण की सूची के आधार पर, उत्तर कौन से उपकरण त्रुटियां हैं और कौन से मॉडल संबंधित हैं──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)नियम
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 ओटीएल 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C 追踪上下文传播
