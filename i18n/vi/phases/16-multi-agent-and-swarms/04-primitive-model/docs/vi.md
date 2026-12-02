# 多智能体原语模型 (Mô hình nguyên thủy đa đại lý)

> 只有四种原语(Primitive):智能体(Agent) 交接(Handoff) 共有状态(Share state) 和编排者(Orchestrator) ⋅ chúng được张成四维设计空间,2026年推出的主要多智能体框架(AutoGen、LangGraph、CrewAI、OpenAI Agents SDK、Microsoft Agent Framework) là một trong những điểm này.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）, Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(vấn đề)

Mỗi sáu tháng có một khung hình đa năng mới được phát hành: AutoGen năm 2023; CrewAI năm 2024; LangGraph năm 2024; và OpenAI Swarm năm 2025; Google ADK tháng 4 năm 2025; Microsoft Agent Framework RC tháng 2 năm 2026. Mỗi bản báo cáo đều tuyên bố mình là một bản tóm tắt chính xác.

个个学习会让你疲于奔命――API trông khác nhau, tài liệu về 智能体的定义也不一致―― một khung chia sẻ内存 được gọi là 黑板 (黑板) , một khác được gọi là 消息池 (消息池) , một thứ ba được gọi là  StateGraph── bạn bắt đầu nghi ngờ lĩnh vực này chỉ đơn giản là trong反复折──

Không phải vậy, dưới hình thức tiếp thị, bốn ngôn ngữ nguyên thủy là ổn định, học một lần, có thể sử dụng một đoạn văn để hiểu mỗi khung mới.

## 概念(Concept)

### 四种原语(Những người nguyên thủy)

1. **智能体（Agent）**: hệ thống提示词加工具列表──无状态; mỗi lần chạy từ hệ thống提示词和当前消息历史开始──
2. **交接（Handoff）**: quyền kiểm soát chuyển từ một cơ thể thông minh sang cơ thể khác về cơ chế, nó là trở lại các công cụ của cơ thể thông minh mới, hoặc theo điều kiện nhảy qua các đường vẽ.
3. **共享状态（Shared state）**: có thể đọc được các cấu trúc dữ liệu tùy chọn của nhiều cơ thể thông minh, chẳng hạn như thông tin, bảng màu, lưu trữ giá trị chính, lưu trữ khối lượng.
4. **编排者（Orchestrator）**:决定下一位发言人的一方──可选显式图(确定性)、LLM 发言人选择器(柔性)、上一位发言人交接调用(OpenAI Swarm),或队列调度器(群体架构)。

Đó là toàn bộ không gian thiết kế. Mỗi khung cho mỗi biểu tượng chọn giá trị cố định, còn lại chỉ là ngôn ngữ bề mặt.

### 2026 年框架如何映射到原语(Làm thế nào mỗi khung 2026 được lập bản đồ cho nó)

| 框架 | 智能体 | 交接 | 共享状态 | 编排者 |
|-----------|-------|---------|--------------|--------------|
| OpenAI Swarm / Agents SDK | `Agent(instructions, tools)` | 工具返回 Agent | 调用者负责 | LLM 的下一次交接调用 |
| AutoGen v0.4 / AG2 | `ConversableAgent` | GroupChat 中的发言者选择器 | 消息池 | 选择函数（LLM 或轮询） |
| CrewAI | `Agent(role, goal, backstory)` | `Process.Sequential / Hierarchical` | 串联 Task 输出 | 管理者 LLM 或静态顺序 |
| LangGraph | 节点函数 | 图边 + 条件 | `StateGraph` 归约器（Reducer） | 图本身，确定性 |
| Microsoft Agent Framework | 智能体 + 编排模式 | 依模式而定 | 线程 / 上下文 | 依模式而定 |
| Google ADK | 智能体 + A2A 卡片 | A2A 任务 | A2A 交付物 | 宿主决定 |

Sự khác biệt bề mặt trông rất lớn, nhưng tầng dưới cùng là cùng bốn điều chỉnh chiều kích.

### Tại sao điều này quan trọng)

Xem清原语后, framework so sánh就变成简短清单:

- 编排者信任 LLM 路由(Swarm), còn đang trong代码中固定路由(LangGraph)?
- 共享状态包含完整历史(GroupChat), hay投影视图(StateGraph 归约器)?
- 智能体能修改彼此提示词,还是只能交互?

Ba vấn đề này có thể giải quyết được khi 80% của phán quyết trong khung lựa chọn vấn đề. Bạn không còn tìm kiếm khung đa năng tốt nhất, mà bắt đầu xoay quanh thiết kế trục trục có ý nghĩa thực sự.

### 无状态的洞见 (Điều nhìn vô quốc gia)

Ngoài trạng thái chia sẻ, mỗi loại ngôn ngữ nguyên thủy đều không trạng thái.**系统中唯一有状态的事物就是共享状态。**Tất cả những thiếu sót đáng quan tâm đều ở đây: nhớ đến thuốc độc, thứ 15 课) 、消息排序、版本管理、写入争用──

藏共享状态的框架(Swarm) đưa vấn đề đến người dùng.

### 单个原语的剖析(Bản thân của một nguyên thủy duy nhất)

#### 智能体(Hành viên)

```
Agent = (system_prompt, tools, model, optional_name)
```

Không có ký ức, không có trạng thái. Có hai cơ thể thông minh có cùng từ ngữ và công cụ có thể trao đổi với nhau.

#### 交接(Handover)

```
Handoff = (from_agent, to_agent, reason, payload)
```

三种实现占主导:

- **函数返回（Function return）**工具返回下一个智能体──这是 OpenAI Swarm 模式,智能体在工具模式中携带路由──
- **图边（Graph edge）**:LangGraph──边是声明式的,LLM 产出一个值,条件根据此选择下一节点──
- **发言者选择（Speaker selection）**:AutoGen GroupChat。 chọn hàm(有时本身就是LLM 调用)读取消息池,选择下一位发言人。

#### 共享状态(Tất trạng chia sẻ)

```
SharedState = { messages: [], artifacts: {}, context: {} }
```

Ít nhất bao gồm danh sách tin nhắn, thường bao gồm cả giao hàng cấu trúc (structured delivery items) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 输出) (CrewAI Task 类型化上下文) (CrewAI Task 长图 归约器) (CrewGraph 归约器) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (CrewAI) (Crew) ), (CrewAI) (C) (C) (C) (C) (C) (C) (C) (C) (C) (C) (C) (C) (C)))))

Có hai loại:**完整消息池（Full pool）**, mỗi người thông minh nhìn thấy tất cả các tin tức;**投影（Projected）**, thông minh nhìn giới hạn phạm vi vai trò 视图―― toàn bộ thông tin đơn giản nhưng mở rộng tính khác nhau―― dự án thông tin có thể mở rộng, nhưng cần thiết kế trước mô hình――

#### 编排者(Đội nhạc)

```
Orchestrator = ({state, last_speaker}) -> next_agent
```

4 hình thức:

- **静态（Static）**:图在构建时固定(LangGraph 确定性模式、CrewAI Sequential)
- **LLM 选择（LLM-selected）**:LLM 读取消息池并选择下一位发言人(AutoGen、CrewAI Hierarchical)
- **交接驱动（Handoff-driven）**:当前智能体调用交接工具作出决定(Swarm) ⋅
- **队列驱动（Queue-driven）**: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从共享队列拉取任务,没有显然的下一位发言人: 工作者从群体结构,没有显而言的群体结构,没有显而言的群体结构,没有显而言的群体结构.

### 框架间的变化 (Những thay đổi giữa các khung)

Sau khi xác định, phần còn lại của quyết định thiết kế là:

- **记忆策略（Memory strategy）**: tình trạng tạm thời vẫn còn lâu dài kiểm tra điểm
- **安全边界（Safety boundary）**Ai có thể chấp thuận giao tiếp với người khác?
- **成本核算（Cost accounting）**: Mỗi bộ phận thông minh của từ:
- **可观测性（Observability）**: theo dõi liên kết, giữ trạng thái để tái phát

Tất cả những điều này đều được thực hiện trên ngôn ngữ nguyên thủy, không có một ngôn ngữ mới.

```figure
a5-primitive-radar
```

## 动手实现(Construit It)

`code/main.py`Sử dụng khoảng 150 行 Python 实现四种原语──没有真实LLM; mỗi bộ máy thông minh đều là chiến lược biên bản, để trọng tâm duy trì trong cấu trúc phối hợp──

文件导出:

- `Agent`:包含名称、系统提示词、工具、策略函数的数据类──
- `Handoff`: quay lại hàm của một cơ thể thông minh mới.
- `SharedState`Đường an toàn.
- `Orchestrator`: 三种变体,即 `StaticOrchestrator``HandoffOrchestrator``LLMSelectorOrchestrator`(模拟) 

演示用三种编排者运行同一条三智能体流水线(研究 → 写作 → 评审),最后印消息池──可以看,输出差异仅仅取决于*谁选择下一位*; mỗi lần运行的智能体与共享状态完全相同──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: 三次编排者运行, mỗi mô hình một lần, từng bản in cuối cùng消息池――交接驱动模式下,若研究员决定提前结束,就会触及更少智能体; đây là cúm tắt của LLM 路由权衡――

## 实际应用( Sử dụng nó)

`outputs/skill-primitive-mapper.md`là đọc bất kỳ thư viện mã thông minh đa năng hoặc tài liệu khung và quay lại kỹ năng biểu đồ ngôn ngữ bốn nguyên.

## 交付成果(Ship It)

采用新框架之前,写出它的原语映射──若写不出来,要么文档不完整,要么框架正在发明第五种原语(很少见,先检查是否只是未见的共享状态变体)──

Để phân tích được cố định trong các tài liệu cấu trúc.

## 练习(Các bài tập)

1. Sử dụng khác biệt thông minh`code/main.py`Trò chơi này được phát triển bởi các nhà quản lý.
2. 实现第四种编排者:智能体轮询共享状态领取工作的队列驱动模式――可能发生什么死锁,如何检测?
3. 将 LangGraph 快速入门(https://docs.langchain.com/oss/python/langgraph/workflows-agents）重写为四原语形式。哪些LangGraph 抽象一一对应, những gì là dễ dàng đóng gói?
4. 阅读 OpenAI Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents）。指出Swarm 让哪种原语最易用,哪种又推给调用者──
5. Trong biểu đồ tìm thấy một khung trạng thái chia sẻ hoàn toàn ẩn trong khuôn khổ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “带工具的 LLM” | `(system_prompt, tools, model)` 三元组，无状态。 |
| 交接（Handoff） | “控制权转移” | 指明下一智能体和可选有效载荷的结构化调用。三种实现：函数返回、图边、发言者选择。 |
| 共享状态（Shared state） | “记忆”/“上下文” | 多智能体系统唯一有状态的部分，即消息池或黑板。 |
| 编排者（Orchestrator） | “协调者” | 决定谁接着运行的一方：静态图、LLM 选择器、交接驱动或队列驱动。 |
| 原语（Primitive） | “抽象” | 每个框架参数化的四个维度之一，不是框架特性。 |
| 消息池（Message pool） | “共享聊天历史” | 保存完整历史的共享状态，易理解但扩展性差。 |
| 投影状态（Projected state） | “限定范围的视图” | 共享状态中面向特定角色的视图。可扩展，需要模式设计。 |
| 发言者选择（Speaker selection） | “谁接着说” | 由函数（通常为 LLM）从群组中选出下一智能体的编排模式。 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents — Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): giải thích rõ ràng nhất về việc kết nối
- [AutoGen 稳定版文档（AutoGen stable docs）](https://microsoft.github.io/autogen/stable/):GroupChat + 发言人选择是 LLM 选择式编排的参考
- [LangGraph 工作流与智能体（LangGraph workflows and agents）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): Chế độ phân phối và trạng thái chia sẻ dựa trên các trình phân phối
- [CrewAI 简介（CrewAI introduction）](https://docs.crewai.com/en/introduction):角色、目标、背景故事智能体,Tình tự / Hành trình cấp bậc
- [AG2，社区延续的 AutoGen（community AutoGen continuation）](https://github.com/ag2ai/ag2)Microsoft sẽ chuyển v0.4 vào bảo trì vẫn còn hoạt động AutoGen v0.2 dòng dõi
