# OpenAI Agents SDK:交接、护与追踪(Handffs, Guardrails, Tracing)

> OpenAI Agents SDK dựa trên các phản ứng API của một hệ thống đa năng lượng thông minh. Nó chứa 5 cấu trúc cơ bản:智能体 (Agent) 交接 (Handoff) 护 (Guardrail) 会话 (Session) 追踪 (Tracking) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接 (Special) 交接) 交接 (Special) 交接 (Special) 交接 (Special) 交接) 交接 (Special) 交接 (Special) 交接) 交接 (Special) 交接 (Special) 交接) 交接 (Special) 交接 (Special) 交接) 交接 (Special) 交接 (Special) 交接)`transfer_to_<agent>`                                                                                                                                                                                                                                                              

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 06（工具使用）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 列出 OpenAI Agents SDK's五种基本构件──
- 解释交接:为何将它建模为工具、模型看的名称形式,以及上下文如何转移──
- 区分输入护、输出护和工具护; giải thích `run_in_parallel`Với phương thức ngăn chặn.
- Sử dụng các tiêu chuẩn để thực hiện bao gồm giao tiếp,护 và跨度

## 问题(Vấn đề)

无法清晰委派工作的智能体,最终将所有内容塞进一个提示词――缺少护的智能体可能泄露个人身份信息――PII) ‧输出违反策略的内容,或陷入无限循环――OpenAI SDK sẽ làm cho nhiều công việc của智能体 trở nên có thể kiểm soát được ba cấu trúc cơ bản quy định――

## 概念(The Concept)

### 五种基本构件 (Trong năm nguyên thủy)

1. **智能体（Agent）。**Đại语言模型(LLM) + 指令 + 工具 + 交接。
2. **交接（Handoff）。**Để giao nhiệm vụ cho một cơ thể thông minh khác.`transfer_to_<agent_name>`
3. **护栏（Guardrail）。**校验输入 (仅次的智能体) 输出 (仅次的智能体) 输出 (仅次的智能体) 输出 (仅次的智能体) 或工具调用 (仅次的智能体) 工具调用 (仅次的智能体) 输出 (仅次的智能体) 输出 (仅次的智能体) 工具调用 (仅次的智能体) 工具调用 (仅次的智能体) 工具调用 (仅次于一个智能体) 工具调用 (仅次于一个智能体) 输出 (仅次于一个智能体) 工具调用 (仅次于一个智能体) 工具调用 (仅次于一个智能体) 工具) 工具
4. **会话（Session）。**tự động维护跨轮次的对话历史.
5. **追踪（Tracing）。**Để LLM sinh sản, công cụ sử dụng, giao tiếp và bảo vệ

### 作为工具的交接 (Giúp như là công cụ)

模型会在工具列表中看 `transfer_to_billing_agent`❖调用 nó sẽ thông báo vận hành khi thực hiện các hoạt động sau:

1. 复制对话上下文                                                                                                                                                                                                                                                            `nest_handoff_history`Để làm tròn lại.
2. Sử dụng mục tiêu thông minh để bắt đầu hướng dẫn cho cơ thể thông minh này.
3. Bởi mục tiêu của mình tiếp tục hoạt động.

Đây là sự thực hiện sản phẩm của chế độ giám sát viên.

### 护(Guardails)

三种类型:

- **输入护栏（Input guardrails）。**作用于第一智能体的输入── 在任何 LLM调用之前拒绝不安全或超越范围的请求──
- **输出护栏（Output guardrails）。**作用 vào đầu ra cuối cùng của một cơ thể thông minh. 捕获 PII 泄漏.
- **工具护栏（Tool guardrails）。**Đối với mỗi công cụ chức năng vận hành.

运行模式:

- **并行（Parallel）**(默认) 护 LLM 与主 LLM 同时运行,尾延迟更低. Nếu xảy ra sự chặn đứng, công việc của chủ LLM sẽ bị bỏ qua, gây ra sự lãng phí từ ngữ.
- **阻塞（Blocking）**(`run_in_parallel=False`(■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

触发拦截时会抛出 `InputGuardrailTripwireTriggered`- `OutputGuardrailTripwireTriggered`

### 追踪(Tác sát)

默认开启──每次 LLM 生成、工具调用、交接和护执行都发出一个跨度──设置`OPENAI_AGENTS_DISABLE_TRACING=1`Có thể bị chặn theo dõi.`add_trace_processor(processor)`Sẽ được trải qua cùng một lúc phát triển đến cuối của bạn và cuối của OpenAI.

### 会话(Hành trạm)

`Session`将对话历史存储在后端中(SQLite、Redis 或自定义后端)`Runner.run(agent, input, session=session)`会自动加载历史并添加新内容──

### 模式的失效点 ((Khi mô hình này sai)

- **交接漂移（Handoff drift）。**智能体 A 交给 B,B 又交回 A──应添加跳数计器──
- **护栏绕过（Guardrail bypass）。**工具护 chỉ cần đối với các công cụ hàm; 工具内置 (内置工具) 文件读取,网页获取) cần một chiến lược độc lập.
- **过度追踪（Over-tracing）。**跨度可能包含敏感内容──应结合 OTel GenAI 内容采集规则 (第 23 课), sẽ có nội dung lưu trữ bên ngoài, thông qua ID 引用──

```figure
ae-agent-handoff
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn库 thực hiện các hình thức cơ bản của SDK:

- `Agent``FunctionTool``Handoff`(具有转移语义的函数工具)
- 包含输入,输出及工具护,交接分派和跳数计器 `Runner`
- Được sử dụng để hiển thị các cấu trúc theo dõi đơn giản của các phát phát sóng băng thông.
- Theo yêu cầu của người dùng, giao dịch tài khoản hoặc hỗ trợ các hệ thống thông minh phân chia; một trong số đó là nhập vào sẽ kích hoạt sự chặn.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Kết quả theo dõi cho thấy hai cuộc giao tiếp thành công, một lần nhập cảnh và chặn, cũng như với SDK thực tế.

## 实际应用( Sử dụng nó)

- **OpenAI Agents SDK**: được sử dụng cho các sản phẩm chủ yếu của OpenAI
- **Claude Agent SDK**(第 17 课): được sử dụng cho sản phẩm chủ yếu của Claude
- **LangGraph**(第 13 课): dùng cho các trường hợp cần thiết cho sự phục hồi tình trạng rõ ràng và lâu dài.
- **自定义实现（Custom）**: dùng cho các tình huống cần kiểm soát chính xác, chẳng hạn như tiếng nói, đa nhà cung cấp và các bộ phận liên bang.

## 交付成果(Ship It)

`outputs/skill-agents-sdk-scaffold.md`Đối với các đại lý SDK  ứng dụng xây dựng cơ cấu, bao gồm phân诊智能体、交接、输入/输出/工具护、会话存储和追踪处理器──

## 练习(Các bài tập)

1. 添加交接跳数计器:转移 N 次后拒绝继续── 追踪这一行为──
2. sẽ`nest_handoff_history`实现为可选配置, 在转移之前把此前消息折叠为一条摘要──
3. 编写 một lệnh cản xuất 护── so sánh 触发拦截 và thông qua kiểm tra 提示词各自的延迟──
4. sẽ`add_trace_processor`接到 JSON 日志记录器── nó nhắm vào mỗi跨度输出 cấu trúc gì?
5. 阅读 SDK 文档──将标准库实验程序移植到 `openai-agents-python`◊ Những phần nào đã được xây dựng sai?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “LLM + 指令” | SDK 中的智能体类型，拥有工具和交接 |
| 交接（Handoff） | “转移” | 模型调用的工具，用于委派给另一个智能体 |
| 护栏（Guardrail） | “策略检查” | 对输入、输出或工具调用进行校验 |
| 触发线（Tripwire） | “护栏触发拦截” | 护栏拒绝时抛出的异常 |
| 会话（Session） | “历史存储” | 在运行之间持久保存的对话记忆 |
| 追踪（Tracing） | “跨度” | 对 LLM、工具、交接和护栏提供内置可观测性 |
| 阻塞式护栏（Blocking guardrail） | “顺序检查” | 先运行护栏；拦截时不浪费词元 |
| 并行式护栏（Parallel guardrail） | “并发检查” | 护栏同时运行；延迟更低，但拦截时会浪费词元 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI Agents SDK 文档](https://openai.github.io/openai-agents-python/): cơ bản cấu thành, giao tiếp, chăm sóc và theo dõi
- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview): Façavô Claude's đối phó với
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents):何时值得使用交接
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/):Công viên SDK 跨度所映射的标准
