# 智能体框架权衡:图、角色与参与者编排(Tradeoffs Quadro Trưởng  Chữ đồ, Vai trò và dàn nhạc diễn viên)

> Mỗi khung đều thể hiện một mô hình trình bày giống nhau: nghiên cứu báo cáo sản xuất các cơ thể thông minh, cũng ẩn chứa một vấn đề giống nhau: trạng thái mô hình và sắp xếp tầng xung đột với nhau.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 16（LangGraph）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Bạn có một nhiệm vụ cần nhiều lần để điều chỉnh LLM. Nó có thể là một trợ lý nghiên cứu về quy trình: lập kế hoạch, tìm kiếm, tóm tắt, trích dẫn; cũng có thể là một trợ lý nhiều vòng về việc đặt hàng, viết thư và gửi đơn hàng.

Ba ngày sau, bạn phát hiện ra rằng trừu tượng của khung có sự rò rỉ (Leaky Abstraction)  CrewAI  cung cấp vai trò, nhưng  nghiên cứu viên  cần đưa ra kế hoạch cấu trúc cho tác giả  Khi tập hợp trừu tượng này sẽ cản trở bạn  AutoGen  cung cấp các cuộc trò chuyện trong các cơ thể thông minh, nhưng không có trạng thái tương đương, vì vậy điểm kiểm tra của bạn chỉ đơn giản là thông qua một chuỗi các nhật ký đối thoại  LongGraph  cung cấp hình ảnh trạng thái, yêu cầu bạn biết những gì các cơ thể thông minh làm trước khi được đặt tên cho mỗi chuyển đổi  Không cung cấp trừu tượng của một cơ thể thông minh, nhưng bạn cố gắng để xuất hiện  Fanout  Khi các tập hợp được phát hành bởi ba người, tập hợp trừu tượng này rất khó để thích ứng 

Giải pháp không phải là chọn ra khung tốt nhất, mà là làm cho các bản chất của khung hợp nhất với cấu trúc vấn đề.

## 概念(The Concept)

![智能体框架矩阵：核心抽象与问题结构](../assets/framework-matrix.svg)

Bốn khung chủ yếu là bản thảo năm 2026, nhưng các bản phác thảo cốt lõi của chúng không giống nhau.

| 框架 | 核心抽象 | 最适合 | 最不适合 |
|-----------|------------------|----------|-----------|
| **LangGraph** | `StateGraph`：类型化状态、节点、条件边、检查点保存器（Checkpointer）。 | 具有显式状态和人类在环（Human-in-the-loop）中断的工作流；需要时间旅行（Time-travel）调试的生产智能体。 | 拓扑未知、松散且由角色驱动的头脑风暴。 |
| **CrewAI** | `Crew`：角色（目标、背景故事）、任务、流程（顺序或层级）。 | 具有简短线性或层级计划的角色扮演、人格驱动工作流。 | 超出团队轮次历史的状态需求；复杂分支。 |
| **AutoGen** | 成对的 `ConversableAgent`：两个或更多智能体轮流发言，直到满足退出条件。 | 思考从聊天中涌现的多智能体*对话*，例如教师与学生、提案者与批评者、执行者与审查者。 | 已知有向无环图（DAG）的确定性工作流；任何需要跨重启持久状态的场景。 |
| **Agno** | `Agent`：单个 LLM + 工具 + 记忆，可组合成团队。 | 快速构建单智能体和轻量团队；多模态能力强，且内置存储驱动。 | 具有自定义归约器（Reducer）、深层显式分支的图。 |

### 抽象的实际含义(Điều gì "trách trừu tượng" thực sự có nghĩa là)

Chữ trừu tượng cốt lõi của framework là bạn giải thích cấu trúc khi vẽ trên tấm trắng.

- **LangGraph**→ Bạn vẽ một张图――节点是步骤,边是转移, mỗi vị trí của trạng thái đối tượng có một loại――其心智模型是状态机 (State Machine) ――
- **CrewAI**→ Bạn vẽ cấu trúc tổ chức. Mỗi vai trò có một mô tả, được phân phối bởi các nhà quản lý.
- **AutoGen**→ Bạn vẽ một đoạn Slack 私信── hai bộ phận thông minh gửi tin cho nhau, cần chủ nhân khi gia nhập lại phần ba──
- **Agno**→ Bạn vẽ một khung hình treo bên cạnh các công cụ. Bạn sẽ đặt nhiều khung hình trên một nhóm.

### 状态问题 (vấn đề quốc gia)

Hầu hết các khuôn khổ lựa chọn không hiệu quả trong môi trường sản xuất, tất cả đều xảy ra trong quản lý trạng thái.

- **LangGraph。**类型化 trạng thái`TypedDict`hoặc Pydantic 模型) 、逐字段归约器,以及一等检查点保存器(SQLite、Postgres、Redis) ⋅恢复、中断和时间旅行能力自然具备──*参见阶段 11 · 16──*
- **CrewAI。** trạng thái qua `context`字段以字符串形式在任务之间流动,或通过 `output_pydantic`结构 hóa truyền tải. Không có hộp sẵn dùng để lưu trữ lâu dài cho mỗi nhóm; nếu nhóm phải phục hồi sau khi khởi động lại, bạn sẽ tự thêm vào.
- **AutoGen。** trạng thái là chat lịch sử và người dùng định nghĩa `context`                                                                                                                                                                                                                                                              
- **Agno。** Thông qua `storage=`将内置存储驱动(SQLite、Postgres、Mongo、Redis、DynamoDB) được thêm vào`Agent`, cuộc hội thoại và bộ nhớ người dùng sẽ tự động được kéo dài. Đây là bộ nhớ cuộc hội thoại, chứ không phải là bộ nhớ điểm kiểm tra hình ảnh hoàn chỉnh.

### 分支问题(Hỏi về phân nhánh)

Mỗi bộ phận trí tuệ phức tạp sẽ được phân chia bởi ai quyết định phân chia rất quan trọng.

- **LangGraph**Bạn thông qua điều kiện bên quyết định. Đường dẫn là có tên phân tử của Python hàm.
- **CrewAI**Các mô hình cấp độ được quyết định bởi quản lý, mô hình thứ tự được quyết định bởi bạn trong xây dựng.
- **AutoGen**:智能体通过聊天决定──分支从下一位发言人的选择中涌现──`GroupChatManager`选择下一位发言人; bạn có thể viết tay `speaker_selection_method`Nhưng được phép làm theo bằng LLM.
- **Agno**Thông qua việc chọn lựa một công cụ cần sử dụng quyết định. Nhóm có người điều phối, người điều khiển, người đồng tác giả mô hình, vượt ra ngoài mô hình này phân chia bởi nhà phát triển chịu trách nhiệm.

### 可观测性问题 (The observability question)

- **LangGraph**Thông qua LangSmith hoặc bất kỳ OTel 导出器 sử dụng OpenTelemetry。 mỗi lần chuyển động các node là một track跨度(Trace Span), kiểm tra điểm cũng兼作可重放追踪。
- **CrewAI**Từ cuối năm 2025 bắt đầu OpenTelemetry như một khả năng,并集成 với Langfuse、Phoenix、Opik、AgentOps
- **AutoGen**: qua `autogen-core`集成 OpenTelemetry;AgentOps 和 Opik 提供连接器──追踪粒度是每条智能体消息,而不是每节点──
- **Agno**:内置 `monitoring=True`标记和 OpenTelemetry 导出器;与 Langfuse 紧密集成提供会话追踪──

### 成本与延迟(Phần chi phí và thời gian trễ)

Các framework đều tăng thêm các lần gọi chi phí, bao gồm logic, học tập và chuỗi hóa framework.`GroupChatManager`Cũng vậy. LongGraph chỉ cần bạn viết.`llm.invoke`Trong khi đó, các nhà sản xuất của Agno đã có nhiều sản phẩm khác nhau.

Khi chi phí vận hành đơn rất quan trọng, ưu tiên sử dụng đường lộn rõ ràng (Explicit Routing), ví dụ như LangGraph và AutoGen.`speaker_selection_method`, thay vì bởi LLM 选择路由──

### 互操作性(Tương tác)

- **LangGraph** **LangChain**Các công cụ, kiểm tra và LLM.
- **CrewAI** 工具继承 `BaseTool`; LongChain、LlamaIndex 和 MCP 工具都可以适配接入──通过 `allow_delegation=True`实现团队间委派 (Delegation)
- **AutoGen**→ `FunctionTool`包装任意 Python 可调用对象; có MCP 适配器──其智能体间交互模式与 AG2 生态紧密合──
- **Agno**→ `@tool`装饰器或BaseTool 子类;MCP 适配器; dụng cụ có thể được chia sẻ giữa các nhóm và các nhóm.

## 技能(The Skill)

> Bạn có thể giải thích bằng một câu, tại sao một khung hình nào đó phù hợp với một vấn đề về một thể thông minh nào đó.

构建前检查清单:

1. **画出结构。**Đây là hình ảnh (图) 类型化状态 (图) 命名转移 (图) 角色扮演 (图) 专家交接工作 (专家交接工作) 聊天 (聊天) 智能体 (智能体) 聊到完成 (聊到完成) ), còn là một 带工具的智能体 (带工具的智能体)?
2. **决定谁选择分支。**开发者决定 → LangGraph;经理智能体决定 → CrewAI 层级模式;聊天中涌现 → AutoGen;工具调用决定 → Agno。
3. **检查状态需求。**Có cần thiết từ điểm kiểm tra phục hồi 时间旅行 运行中人工中断? Nếu cần, chọn默认 LangGraph;Agno 会话覆盖对话范围的状态──
4. **检查成本预算。**LLM  chọn đường sẽ sử dụng các phương tiện khác nhau trong mỗi vòng. Nếu một cơ thể thông minh chạy hàng ngàn lần mỗi ngày, ưu tiên là sử dụng các phương tiện rõ ràng.
5. **计入框架开销。**Mỗi khung là một phụ thuộc phụ. Nếu nhiệm vụ chỉ là hai lần LLM 调用 và một công cụ, viết 30 行纯 Python 就行; không khung hơn không sử dụng khung rẻ hơn.

Trước khi có thể vẽ hình ảnh, cấu trúc tổ chức, trò chuyện hoặc khung hình cơ thể thông minh, đừng vội vàng sử dụng khung hình. Đừng chọn một khung hình sẽ buộc bạn phải đối đầu với mô hình trạng thái của nó, để thực hiện nhu cầu thực tế.

## 决策矩阵 (The Decision Matrix)

| 问题结构 | 首选框架 | 原因 |
|---------------|---------------------|-----|
| 具有类型化状态、人工审批且长时间运行的工作流 DAG | LangGraph | 一等状态、检查点保存器、中断和时间旅行。 |
| 角色分工明确的研究或写作流水线 | CrewAI 顺序模式，或 LangGraph 子图 | CrewAI 中按任务分配角色很容易表达；分支复杂后用 LangGraph 扩展。 |
| 提案者与批评者，或教师与学生对话 | AutoGen | 双智能体聊天是其原生结构。 |
| 具有工具、会话和记忆的单智能体 | Agno | 配置最精简，内置存储和记忆。 |
| 带归约器的数千路并行扇出 | LangGraph + `Send` | 四者中唯一提供一等并行分派 API 的框架。 |
| 快速原型，不想绑定框架 | 纯 Python + 供应商 SDK | 不使用框架就是最快的框架。 |

```figure
l5-framework-fit
```

## 练习(Các bài tập)

1. **简单。**针对 cùng một nhiệm vụ nghiên cứu Anthropic 总部, viết một 200 词简报并引用来源,分别使用 LangGraph (chế hoạch, tìm kiếm, viết, trích dẫn bốn节点) và CrewAI (研究员,作者,编辑三个角色) 实现.
2. **中等。**Sử dụng AutoGen( nghiên cứu viên và tác giả, biên tập thông qua `GroupChat`加入) 和 Agno(具有 `search_tools``write_tools`和会话存储的单智能体) thực hiện cùng một nhiệm vụ.
3. **困难。**构建决策树脚本 `pick_framework.py`,接收简短问题描述, JSON 为 `{has_typed_state, has_roles, has_dialogue, has_parallel_fanout, needs_resume}`, trả lời lời đề xuất và một câu lý do.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编排（Orchestration） | “智能体如何协调” | 决定下一个运行哪个节点、角色或智能体的层。 |
| 持久状态（Durable state） | “重启后恢复” | 在进程终止后仍保留的状态，附着于检查点或会话存储。 |
| LLM 选择路由（LLM-selected routing） | “让模型决定” | 规划器 LLM 每轮选择下一步；灵活，但每次决策都消耗词元。 |
| 显式路由（Explicit routing） | “开发者决定” | Python 函数或静态边选择下一步；成本低且可审计。 |
| 团队（Crew） | “CrewAI 团队” | 将角色、任务和流程（顺序或层级）绑定成单个可运行对象。 |
| 群聊（GroupChat） | “AutoGen 的多智能体聊天” | 具有发言者选择器、由 N 个智能体参与的受管理对话。 |
| 团队（Team，Agno） | “多智能体 Agno” | 在一组智能体上采用路由、协调或协作模式。 |
| 状态图（StateGraph） | “LangGraph 的图” | 类型化状态、节点、条件边和检查点保存器的抽象。 |

## 延伸阅读(Vì tiếp tục đọc)

- [LangGraph 文档（documentation）](https://langchain-ai.github.io/langgraph/)StateGraph, kiểm tra điểm lưu trữ, Trung断 và thời gian đi lại.
- [CrewAI 文档（documentation）](https://docs.crewai.com/):团队(Công đoàn) 流(Triều) 智能体 (Thiên viên) 任务 (Tác vụ) và流程 (Thiên tục) 
- [AutoGen 文档（documentation）](https://microsoft.github.io/autogen/):ConversableAgent、GroupChat、团队和工具──
- [Agno 文档（documentation）](https://docs.agno.com/):Đội ngũ, dòng chảy công việc, lưu trữ và ghi nhớ.
- [Anthropic：构建有效智能体（Building effective agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents): không phụ thuộc vào khung của các bộ sưu tập mô hình, bao gồm các từ gợi ý, đường dẫn, kết hợp, tổ chức và người làm việc, đánh giá và tối ưu hóa.
- [Yao 等，《ReAct：协同推理与行动》（ReAct: Synergizing Reasoning and Acting，ICLR 2023）](https://arxiv.org/abs/2210.03629): Mỗi khung bao bì vòng lặp
- [Wu 等，《AutoGen：通过多智能体对话实现下一代 LLM 应用》（AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation，2023）](https://arxiv.org/abs/2308.08155): AutoGen's design论文──
- [Park 等，《生成式智能体：人类行为的交互式模拟》（Generative Agents: Interactive Simulacra of Human Behavior，UIST 2023）](https://arxiv.org/abs/2304.03442):CrewAI 风格人格技术所依赖的角色扮演基础──
- 阶段 11 · 16 ((LangGraph): 本课用于比较的基准框架。
- 阶段 11 · 19(Tình ảnh):能自然映射到 LangGraph、但较难映射到 CrewAI 的模式──
- 阶段 11 · 22(生产可观测性, sản xuất khả năng quan sát): bất kể chọn哪个框架,如何为其添加观测埋点──
