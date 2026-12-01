# 开放式电气通讯 (genAI 语义约定(开放式电气通讯 (genAI语义约定)

> 开通通信的GenAI 特别兴趣小组(SIG,成立于2024年4月) 为智能体遥测制定标准数据模式(Schema) ◎跨度名称、属性和内容采集规则在厂商之间趋于统一,使智能体追踪在数据狗、Grafana、Jaeger 和蜂蜜中具有相同的含义──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 列出GenAI 跨度类别:模型/客户端、智能体、工具──
- 区分 `invoke_agent`客户和内部跨度以及各自的适用情况
- 列出顶层GenAI属性:提供商名称请求模型数据源ID──
- 解释内容采集契约:显然启用`OTEL_SEMCONV_STABILITY_OPT_IN`其他建议

## 问题问题问题

每个厂商都发明了自己的跨度名称,运维团队最终不得不为每个框架分别构建仪表盘.

## 概念:概念

### 跨度类别(跨类别)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK (人类化,开放式AI,床) 和框架模型适配器发发出.
2. **智能体跨度（Agent spans）。** `create_agent`在构建智能体时发出,`invoke_agent`在运行时发出.
3. **工具跨度（Tool spans）。**每次调用一个工具,通过父子关系连接到智能体跨度.

### 智能体跨度命名(代理跨度命名)

- 跨度名称:如果智能体名称,使用 `invoke_agent {gen_ai.agent.name}`否则回归`invoke_agent`,我知道.
- 跨度类型:
  - **CLIENT**:用于远程智能体服务,如OpenAI助理API、Bedrock代理
  - **INTERNAL**作为一个智能体框架,例如LangChain、CrewAI、本地 ReAct──

### 关键属性 (关键属性)

- `gen_ai.provider.name`其他:`anthropic`,我知道.`openai`,我知道.`aws.bedrock`,我知道.`google.vertex`,我知道.
- `gen_ai.request.model`模型身份证
- `gen_ai.response.model`终结的模型可能因路由而不同于请求模型.
- `gen_ai.agent.name`智能体标识:
- `gen_ai.operation.name`其他:`chat`,我知道.`completion`,我知道.`invoke_agent`,我知道.`tool_call`,我知道.
- `gen_ai.data_source.id`针对RAG,标识查询了哪些语料库或存储库.

它们都有各自的技术专用约定.

### 内容采集(内容捕获)

默认规则:插默认不应(不应)采集输入和输出――通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

推的生产模式:将内容存储在外部,如S3或你的日志存储,在跨度中记录引用,即指针ID,而不是正文.

### 稳定性 (稳定性)

截至2026年3月,大多数约定仍处于实验阶段.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

数据库 v1.37+ 将 GenAI 属性原生映射到其LLM可观测 数据模式(Schema) ・・・其他后端(Grafana、Honeycomb、Jaeger) 支持原始属性。

### 模式的失效点 (如果这个模式出现错误)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**信息密钥和客户数据进入运营人员可读的追踪.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘――
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**后端升级可能重新命名你的属性.

```figure
ae-genai-span-tree
```

## 动手实现(建立它)

`code/main.py`使用标准库实现符合GENAI约定的跨度发射器:

- 按照GENAI 属性结构定义的规划`Span`,我知道.
- 带`start_span`和嵌套上下文的`Tracer`,我知道.
- 脚本化智能体运行,发出 `create_agent`,我知道.`invoke_agent`跨度,以及LLM调用`chat`跨度.
- 内容采集模式将提示词存储到外部,并跨度记录ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:包含所有必需的GenAI属性的跨度树,以及显示显然启用内容引用的外部存储──

## 实际应用 (使用它)

- **Datadog LLM Observability**其他类型: 产品类型:
- **Langfuse / Phoenix / Opik**对于生态自动插──
- **Jaeger / Honeycomb / Grafana Tempo**根据GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**运行带GenAI处理器的OTel收藏器──

## 交付成果(发送它)

`outputs/skill-otel-genai.md`通过将OTel GenAI 跨度连接到现有智能体,配置内容采集默认值和外部引用存储.

## 练习(练习)

1. 为第01 课 反应循环加入`invoke_agent`通过网络网络,将其发送到Jaeger 实例.
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`规范,将它连接到第09课的备忘录.
4. 设置`OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`验证收集器不会重新命名属性.
5. 根据GenAI 属性构建仪表盘,回答哪些工具错误与哪些模型相关

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)规范
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/)跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview)追踪上下文传播
