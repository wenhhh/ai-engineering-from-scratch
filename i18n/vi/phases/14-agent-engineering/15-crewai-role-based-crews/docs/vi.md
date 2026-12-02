# 基于角色的智能体团队:角色、任务、执行过程(Role-Based Agent Teams  Roles, Tasks, Processes)

> Có bốn yếu tố cơ bản:智能体 (智能体) ‧Agent (任务) ‧团队 (任务) ‧团队 (Crew) ‧执行过程 (过程) ‧两种顶层形态:团队 (团队) ‧团队 (团队) ‧团队 (团队) ‧团队 (团队) ‧自主 (自主) ‧基于角色的协作) ‧流程 (流程) ‧流动 (流动) ‧事件驱动 (事件驱动) ‧确定性) ‧CrewAI là một sự thực hiện tham chiếu năm 2026, 文档直言: bất kỳ ứng dụng nào sẵn sàng vào sản xuất, đều nên bắt đầu từ Flow ∼

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói về bốn yếu tố cơ bản của CrewAI: Trưởng lý, nhiệm vụ, nhân viên, quy trình, và trách nhiệm của riêng mình.
- 区分顺序式 () 分层式 () )  ()  ()  ()  ()  ()  ()  () )  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()
- 区分自主, dựa trên vai trò, Crew và sự kiện, động cơ, xác định, dòng chảy, giải thích trong tài liệu đề xuất sản xuất.
-  Thông qua `@tool`装饰器和 `BaseTool`                                                                                                                                                                                                                                                              
- Nói về bốn loại trí nhớ của CrewAI, và khi nào chúng đáng sử dụng.
- Sử dụng Python để thực hiện các nhà nghiên cứu, viết tác giả, biên tập thành lập nhóm 3 người thông minh, tạo báo chí.
- 识别 CrewAI's四种故障模式:提示词膨胀、管理者 LLM 额外成本、脆弱交接、将 Crew 直接用于生产。

## 问题(Vấn đề)

 Nhóm nhóm sử dụng khung đa năng lực gặp phải những trở ngại tương tự. Hợp tác tự chủ nghe có vẻ không đúng trong buổi trình diễn, nhưng sau đó báo cáo khách hàng bị thiếu sót, bạn cần xác định trở lại; câu hỏi tài chính được hỏi bởi nhóm của LLM 路由的团队每次运行花多少钱; nhân viên cần biết 3 giờ sáng điểm nào của các bộ phận thông minh bị đình trệ.

Tội ngũ của LLM không thể trả lời rõ ràng những câu hỏi này.

Sự phân chia của CrewAI thể hiện rõ trọng lượng này: Crouw sử dụng để tìm kiếm công việc dựa trên sự hợp tác vai trò; Flow sử dụng cho các sự kiện thúc đẩy, quy trình sản xuất được kiểm soát và kiểm toán bởi mã.

## 概念(The Concept)

### 四个基本元素 (Tứ nguyên tố)

Chuyến bay của CrewAI không lớn.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`△背景故事 (Hãy sử) ⇒至关重要, sẽ ảnh hưởng đến语气、判断以及何时停止──工具是智能体调用的函数,下文详述──
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`❖ có thể sử dụng đơn vị làm việc`expected_output`Đó là một thỏa thuận.`context`列出输出见见传入的上游任务──`output_pydantic`强制结构化形态──
- **团队（Crew）。**容器, chịu trách nhiệm `agents`列表,`tasks`列表,`process`, và có thể chọn`memory`+ `verbose`+ `manager_llm`设置──
- **执行过程（Process）。**执行策略,包含 Sequential、Hierarchical、Consensus(计划中), quyết định运行形态──

智能体不能直接见到彼此──任务引用智能体, Crew 为任务排序, Quá trình quyết định bởi ai chọn nhiệm vụ tiếp theo──完整心智模型就是如此──

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。New version可能重命名或合并执行过程类型;依赖特定形态前,请检查 [CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes)

### 顺序式、分层式与共识式(Sequential vs Hierarchical vs Consensus)

- **顺序式（Sequential）。**任务按声明顺序运行──任务 N 的输出可作为 `context`供任务 N+1 使用──成本最低、最可预测,适用于顺序固定的情况──
- **分层式（Hierarchical）。**管理者智能体通过额外 LLM 调用在专门智能体之间路由──CrewAI 根据你的 `manager_llm`配置或默认设置创建管理者──管理者每轮选择下一个任务,并可拒绝或重新路由──适用于四个或更多专门智能体──且顺序确实取决于前输的情况──
- **共识式（Consensus）。**Trong quá trình lập kế hoạch, API công khai chưa được thực hiện.

Trong một giai đoạn, mỗi giai đoạn có thể tăng lên đến 3 lần, chỉ cần phải trả tiền cho nó.

### 团队与流程(Công đoàn vs dòng chảy)

Đây là một khuôn khổ biểu diễn được áp dụng ưu tiên trong năm 2026 .

- **团队（Crew）。**LLM tự chủ, khung hình chọn lựa khi vận hành, phù hợp với nghiên cứu, đầu tư, cũng như đường lối là một phần của câu trả lời.
- **流程（Flow）。**Được điều khiển bởi sự kiện mà bạn kiểm soát.`@start`标记入口――`@listen(topic)`标记另一步发发发这个主题时触发的步骤── mỗi bước đều là Python bình thường, có thể điều chỉnh bên trong Crew── phù hợp với sản xuất, có thể quan sát, có thể kiểm tra, xác định──

文档在 2026年的生产建议是: từ dòng chảy 开始――自主性值其成本时,在 dòng chảy 步骤内部以`Crew.kickoff()`调用接入 机组――流 提供审计轨迹,机组提供探索能力――应组合,而不是二选一――

### 工具集成(Tích hợp công cụ)

给代理 提供工具有三种方式―― chọn cách đơn giản nhất để sử dụng――

1. **`@tool` 装饰器。**将纯函数变为工具──函数签名充当结构定义(Schema),文档字符串则是 LLM 见的描述,最适合一次性辅助函数──

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**基于类型工具,具有显式参数结构定义 (Schema),并支持异步执行和重试――当工具需要保存客户端、缓存等状态,或需要结构化参数时使用──

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**Đội ngũ nhân viên  cung cấp bộ dụng cụ đầu tiên:`SerperDevTool``FileReadTool``DirectoryReadTool``CodeInterpreterTool``RagTool``WebsiteSearchTool` Một lần nhập khẩu

结构化输出使用 Pydantic──在 任务 上传入 `output_pydantic=MyModel`CrewAI 根据模型验证 LLM 响应,再执行强制转换或重试――配合明确的 `expected_output`字符串使用──自由文本输出适合草稿,结构化输出才能供下游 Flow 消费──

### 记忆子(cái móc ký ức)

CrewAI  mở hộp ngay lập tức sử dụng để cung cấp bốn loại ký ức. Chúng có thể được tập hợp, một Crew có thể kích hoạt tất cả bốn loại cùng một lúc.

> **核验版本（Validated against）**:CrewAI 0.86(2026-05)。 gần đây `Memory`Hệ thống đường dẫn tất cả nội dung, hệ thống bao gồm bốn loại lưu trữ. mô hình khái niệm sau vẫn còn tồn tại, nhưng phiên bản mới của các giao diện mở có thể được nhận được như một`Memory`入口;当前 API 请查阅 [CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory)

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存入向量数据库,默认 Chroma,可替换──按当前任务的相似性检查──
- **实体记忆（Entity）。**Mỗi thực thể thực tế, ví dụ: 客户 X 使用企业套餐 ──按实体而非相似度索引,跨运行保留──
- **上下文记忆（Contextual）。**Trong quá trình cáp nhập, đại lý cần phải có những ký ức liên quan, chứ không phải là tải trước.

Qua phi hành đoàn lên của `memory=True`Hoặc theo loại cấu hình được bật. tầng dưới sử dụng các nhà cung cấp cài đặt bạn đã configure, mặc định OpenAI, có thể thay thế cho địa phương.

### 基于角色的团队何时适用 (Khi các nhóm dựa trên vai trò phù hợp)

- Có ba đến sáu thể thông minh, có vai trò và hệ thống làm việc hợp tác, chẳng hạn như lập trình, đánh giá, lập kế hoạch, đầu óc.
- LLM cho các quyết định bước tiếp theo tự có giá trị, phù hợp với Đường bậc.
- 团队更愿意阅读 `role + goal + backstory`, chứ không phải là một hình ảnh được xác định.

### 何时不适用 (Khi họ không có)

- 严格排序的确定性 DAG──使用 LangGraph(第 13 课)──图形态才是合适抽象,CrewAI's role expression will increase resistance──
- 亚秒级延迟预算──Trang bậc 增加往返, ngay cả các trình tự cũng cần được sắp xếp bao gồm câu chuyện bối cảnh và các lời khuyên trước đây.
- 单智能体循环──跳过框架,智能体循环(第 1 课)加工具注册表更短──

第 28 课(编排模式,Orchestration Patterns)并列比较这些拓──简言之,CrewAI 位于协作式、基于角色这个类──

###  tùy thuộc hình dạng

 độc lập với LangChain, hỗ trợ Python 3.10 đến 3.13, sử dụng `uv`△ số lượng 星标参见 [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI),快照截至2026-05──AWS Bedrock 集成有文档;厂商基准报告, trong việc tải về câu hỏi trả lời, có sự gia tăng rõ ràng so với LangGraph, nhưng phương pháp, bao gồm tập dữ liệu, phần cứng, chỉ số đánh giá, không công khai, do đó số nhà sản xuất khung chỉ có thể làm ví dụ hướng dẫn.

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**Trong 5 nhóm, mỗi nhóm có 2000 từ ngữ, sẽ sử dụng trước khi sử dụng hết số tài liệu sau đó.
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**Các nhóm nhiệm vụ có 10 lần thay vì 5 lần, các nhiệm vụ quản lý cũng mang theo danh sách nhiệm vụ hoàn chỉnh và đầu ra.
- **脆弱交接（Brittle handoffs）。**任务 N của `expected_output`                                                                                                                                                                                                                                                              `context`读取, cố gắng giải quyết ba chương, nhưng LLM sinh thành bốn, 下游 Agent chỉ tốt tức khắc ứng phó.`output_pydantic`,使任务 N+1 读取带类型对象, chứ không phải tự do文本。
- **将 Crew 直接用于生产（Crew-as-prod）。**Freedom Form Thuỷ thủ không có dòng chảy  đóng gói trên giao hàng sản xuất,输出变动大、无法回放, nhân viên giá trị không thể đối phó với sự khác biệt giữa thất bại và thành công trong hoạt động.

```figure
ae-crew-vs-flow
```

## 动手实现(Construit It)

`code/main.py`实现两种形式的普通Python 版本,以及三智能体团队――唯一依赖于标准库以外的是用于模拟相似性的 numpy――

结构如下:

- Chuyến đi của các nhân viên`Agent``Task`Số liệu:
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为 `context`串联传递──
- `HierarchicalCrew.kickoff(topic)`添加管理员 代理, mỗi vòng chọn một 智能体, đến done 时停止.
- `Flow`包含 `@start``@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 CrewAI của `@tool`hình dạng:
- `Memory`包含 `short_term``long_term``entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串──无网络,确定性运行──

具体演示:研究者、写作者、编辑组成团队,生成关于2026年智能体工程的简报──研究者拉取模拟来源,写作者起草,编辑精简──同一团队通过流动 运行,展示确定性形态──

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过 `context`串联输出;分层团队由管理者选择研究员、写作者、编辑,最后完成;流程以明显主题 `researched``drafted``edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

Thuyền đoàn 轨迹可变, quản lý về nguyên tắc có thể được sắp xếp lại; dòng chảy 轨迹 cố định.

## 实际应用( Sử dụng nó)

- **CrewAI Flow**Được sử dụng để sản xuất. Ngay cả khi dòng chảy chỉ có một bước, điều chỉnh.`Crew.kickoff()`, nó vẫn cung cấp biên giới kiểm toán.
- **CrewAI Crew（Sequential）**Sử dụng để làm việc hợp tác trong trật tự, đặc biệt là vòng vòng sơ bộ và đánh giá.
- **CrewAI Crew（Hierarchical）**Sử dụng các đường dẫn phụ thuộc vào đầu ra và có bốn hoặc nhiều cơ thể thông minh đặc biệt.
- **LangGraph**(第 13 课) được sử dụng để hiển nhiên trạng thái机"", kéo dài phục hồi"", nghiêm ngặt排序。
- **AutoGen v0.4**(第 14 课) dùng cho mô hình người tham gia并发和故障隔离.
- **OpenAI Agents SDK**(Bản học 16) Được sử dụng để chủ yếu là OpenAI, cần kết nối và các cơ chế phòng thủ.
- **Claude Agent SDK**(第17 课) được sử dụng để lưu trữ các sản phẩm có thể được sử dụng như một sản phẩm của Claude.

## 交付成果(Ship It)

`outputs/skill-crew-or-flow.md`Để lựa chọn nhiệm vụ Crew hoặc Flow,并搭建最小实现── nghiêm ngặt từ chối không có bối cảnh câu chuyện Crew、 không có chủ đề rõ ràng Flow, cũng như ít hơn ba đặc biệt trí tuệ Đường bậc.

## 陷(Thân thủng)

- **将背景故事视为装饰（Backstory as flavor）。**Nó ảnh hưởng đến đầu ra. Mỗi bộ thông minh test 3 biến thể, sự khác biệt thực sự tồn tại.
- **跳过 `expected_output`。**Nếu mỗi nhiệm vụ không có thỏa thuận rõ ràng, các công ty chỉ có thể nhận được nội dung của LLM 随意生成.
- **记忆始终开启（Memory always-on）。**长期记忆每次运行都写入,向量数据库增长,检索噪声增大―― chỉ trong thực tế có nhiệm vụ lâu dài――
- **管理者提示词偏移（Manager prompt drift）。**Các quản lý của bậc bậc quản lý lời nói là ẩn trong.
- **Crew 中的工具副作用（Tool side effects in Crews）。**Số lượng nhân viên điều khiển công cụ có thể vượt quá dự kiến.

## 练习(Các bài tập)

1. Để chuyển 团队 theo trình tự thành dòng chảy, thống kê các phần nào trở nên dễ đoán hơn, và ghi lại khả năng đọc của các phần nào đã giảm.
2. Để nhóm thêm ký ức thực thể, để khách hàng thực tế xuyên qua khởi động lưu giữ.
3. 实现 Hierarchical 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑――追踪重试――
4. Để mô tả trang tìm kiếm kết nối`BaseTool`子类, với`@tool`装饰器版本比较轨迹形态──
5. Để chỉnh sửa nhiệm vụ`output_pydantic=Brief`, trong số đó `Brief`包含 `title``summary``sections`❖ Hãy để tác giả nhiệm vụ xuất một lần định dạng sai lầm JSON, trong quỹ đạo kiểm tra hành vi thử nghiệm lại của CrewAI.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实 `crewai`API: Bản Standard Library đã bỏ qua những gì đảm bảo?
7. Vì thực sự vận hành kết nối với AgentOps hoặc Langfuse (đọc 24 lớp) ―― Standard Library phiên bản đã bỏ qua những quỹ đạo nào?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(Vì tiếp tục đọc)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction): khái niệm và cách sản xuất
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows): sự kiện động thái`@start``@listen`
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)- Có thể là:`@tool``BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory): ngắn hạn, dài hạn, thực thể, trên, dưới, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong, trong,
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): 多智能体何时有帮助,何时没有──
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): trạng thái机替方案
