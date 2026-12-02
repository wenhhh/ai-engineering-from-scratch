# OpenTelemetry GenAI 语义约定(OpenTelemetry GenAI Công ước ngữ nghĩa)

> GenAI 特别兴趣小组 của OpenTelemetry (SIG, được thành lập vào tháng 4 năm 2024) đã thiết lập các quy tắc về dữ liệu thông minh cho các thiết bị thông minh.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 24（可观测性平台）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出 GenAI 跨度类别: mô hình/客户端、智能体、工具──
- 区分 `invoke_agent`của khách hàng và nội bộ 跨度, cũng như các tình huống thích hợp của riêng mình.
- 列出顶层 GenAI 属性:提供商名称、请求模型、数据源 ID──
- 解释内容采集契约: rõ ràng được sử dụng,`OTEL_SEMCONV_STABILITY_OPT_IN`, cũng như các đề xuất bên ngoài.

## 问题(Vấn đề)

Mỗi nhà sản xuất đều phát triển tên tuổi của mình, vận tải và đội hình cuối cùng phải xây dựng các thiết bị riêng biệt cho mỗi khung.

## 概念(The Concept)

### 跨度类别(Các loại hình)

1. **模型 / 客户端跨度（Model / client spans）。**覆盖原始 LLM 调用,由提供商 SDK(Anthropic、OpenAI、Bedrock) và framework模型适配器发发发.
2. **智能体跨度（Agent spans）。** `create_agent`Trong việc xây dựng một cơ thể thông minh,`invoke_agent`Trong vận hành 发出
3. **工具跨度（Tool spans）。**Mỗi lần dùng một công cụ, qua mối quan hệ con cái kết nối với thông minh.

### 智能体跨度命名(Tên gọi thời gian đại lý)

- 跨度名称: Nếu智能体名称, sử dụng `invoke_agent {gen_ai.agent.name}`, nếu không trở lại `invoke_agent`
- 跨度类型:
  - **CLIENT**: được sử dụng cho các dịch vụ điện tử từ xa, chẳng hạn như OpenAI Assistants API、Bedrock Agents。
  - **INTERNAL**: được sử dụng trong các quy trình trong các khung thông minh, ví dụ như LangChain、CrewAI、本地 ReAct。

### 关键属性(Key thuộc tính)

- `gen_ai.provider.name`- Có thể là:`anthropic``openai``aws.bedrock``google.vertex`
- `gen_ai.request.model`: Model ID:
- `gen_ai.response.model`: mô hình được giải quyết cuối cùng, có thể khác với mô hình yêu cầu bởi đường dẫn.
- `gen_ai.agent.name`: 智能体标识──
- `gen_ai.operation.name`- Có thể là:`chat``completion``invoke_agent``tool_call`
- `gen_ai.data_source.id`: đối với RAG, ID đã hỏi các kho lưu trữ hoặc kho lưu trữ ngôn ngữ nào.

Anthropic、Azure AI Inference、AWS Bedrock、OpenAI đều có quy định chuyên môn về kỹ thuật riêng của mình.

### 内容采集(Tình ảnh nội dung)

默认规则:插默认不应(SHOULD NOT) thu thập输入和输出──通过以下属性显式启用采集:

- `gen_ai.system_instructions`
- `gen_ai.input.messages`
- `gen_ai.output.messages`

                                                                                                                                                                                                                                                              

### 稳定性(Tình trạng ổn định)

截至 2026 年 3 月, hầu hết các dự định vẫn đang trong giai đoạn thử nghiệm.

```
OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental
```

Datadog v1.37+ sẽ GenAI 属性原生映射到其 LLM Observability 数据模式(Schema) ・・・其他后端(Grafana、Honeycomb、Jaeger) hỗ trợ thuộc tính nguyên thủy。

### 模式的失效点 ((Khi mô hình này sai)

- **在跨度中采集完整提示词（Capturing full prompts in spans）。**PII 钥匙 và dữ liệu khách hàng vào trong việc theo dõi người dùng có thể đọc được.
- **缺少 `gen_ai.provider.name`（No provider name）。**缺少归属信息会破坏多供应商仪表盘──
- **跨度没有父链接（Spans without parent links）。**工具跨度成为孤立记录──始终传播上下文──
- **未设置稳定性显式启用项（Not setting stability opt-in）。**后端升级可能重新命名你的属性──

```figure
ae-genai-span-tree
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn để thực hiện các bộ phát sóng độ dài theo quy định của GenAI:

- 遵循 GenAI 属性结构定义(Schema) 的`Span`
- 带 `start_span`Và nó được đặt trên các văn bản`Tracer`
- 脚本化智能体运行,发出 `create_agent``invoke_agent`(INTERNAL) 、 từng công cụ跨度, cũng như LLM 调用 `chat`跨度──
- 内容采集模式将提示词存储到外部,并在跨度中记录ID──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: bao gồm tất cả các cần thiết GenAI 属性的跨度树, cũng như hiển thị hiển nhiên bật nội dung引用的外部存储──

## 实际应用( Sử dụng nó)

- **Datadog LLM Observability**(v1.37+): nguyên sinh映射属性──
- **Langfuse / Phoenix / Opik**(第 24 课): đối với sinh thái tự động插──
- **Jaeger / Honeycomb / Grafana Tempo**: 原始 OTel 追踪; theo GenAI 属性构建仪表盘──
- **自托管（Self-hosted）**:运行带 GenAI 处理器的OTel Collector──

## 交付成果(Ship It)

`outputs/skill-otel-genai.md`Để tạo ra các hệ thống thông minh hiện có, cấu hình nội dung thu thập giá trị mặc định và lưu trữ tài liệu bên ngoài.

## 练习(Các bài tập)

1. 为第01 课 ReAct 循环加入 `invoke_agent`(INTERNAL) và từng công cụ跨度, sẽ được gửi đến Jaeger 实例.
2. 添加仅引用模式的内容采集:提示词存到SQLite,跨度属性只携带行 ID──
3. 阅读 `gen_ai.data_source.id`Quy tắc, sẽ kết nối nó với thứ 09 课的 Mem0 搜索.
4. 设置 `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`, bộ sưu tập chứng minh sẽ không đổi tên thuộc tính.
5. Chỉ dựa trên GenAI  thuộc tính xây dựng bảng thiết bị, trả lời  những lỗi công cụ nào với những mô hình nào liên quan ──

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

## 延伸阅读(Vì tiếp tục đọc)

- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/)Quy tắc:
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/):默认提供 GenAI 跨度
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/):内置 OTel 跨度
- [Claude Agent SDK](https://platform.claude.com/docs/en/agent-sdk/overview):W3C 追踪上下文传播
