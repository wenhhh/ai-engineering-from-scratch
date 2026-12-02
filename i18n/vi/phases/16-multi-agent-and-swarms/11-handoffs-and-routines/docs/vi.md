# 交接与例程:无状态编排(Handoffs và Routines  Orchestration không có quốc tịch)

> OpenAI Swarm(2024 年 10 月) sẽ多智能体编排提炼为两种原语:**例程（Routine）**,即作为系统提示词的指令 + 工具;**交接（Handoff）**, tức là trở lại một công cụ của một đại lý khác. Không có trạng thái机 hoặc phân ngành trong lĩnh vực cụ thể của ngôn ngữ. , LLM 调用正确交接工具来路由. OpenAI Agents SDK (OpenAI Agents SDK) là sản xuất kế nhiệm.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(vấn đề)

Mỗi khung hình đa năng thông minh đều yêu cầu học DSL của nó: LongGraph 节点和边、CrewAI 团队和任务、AutoGen GroupChat 和管理者──DSL là một sự trừu tượng thực sự, nhưng để mọi thứ trở nên nặng hơn nhu cầu thực tế──

Swarm phản đối cách khác đi, sử dụng khả năng调用 dụng cụ hiện có của mô hình.

## 概念(Concept)

### 两种原语(Hai nguyên thủy)

**例程（Routine）。**定义智能体角色和可用工具的系统提示词,可视为一组有限范围的指令:你是分流智能体;若用户询问退款,交接给退款智能体──

**交接（Handoff）。**智能体可调调、返回新代理 对象的工具──Swarm 运行时检测 检测代理 返回值,将下一轮活动智能体换为它──

Đó là tất cả những sự trừu tượng.

```
def transfer_to_refunds():
    return refund_agent  # Swarm sees Agent return → switch active agent

triage_agent = Agent(
    name="triage",
    instructions="Route the user to the right specialist.",
    functions=[transfer_to_refunds, transfer_to_sales, transfer_to_support],
)
```

分流智能体系统提示词让它根据用户消息选择正确交接──LLM 工具调用负责路由──

### 为何流行(Tại sao nó lại lan truyền)

- **小型 API。**Chỉ cần học hai khái niệm.
- **复用模型已有能力。**Việc sử dụng các công cụ của các nhà cung cấp dịch vụ đã đạt đến giai đoạn sản xuất.
- **没有状态机负担。**Không cần phải mô tả hình ảnh; 智能体提示词 mô tả交接给谁──

### 无状态权衡 (Trade without state)

Swarm 明确在运行间无状态――框架运行中保存消息历史,但不持久化任何内容――记忆、连续性、长任务都由调用者负责──

Một trong những thay đổi chính của OpenAI Agents SDK (ngày 3 tháng 3 năm 2025) là: duy trì giao tiếp với ngôn ngữ gốc, đồng thời tăng cường nội dung quản lý, cơ chế bảo vệ và theo dõi.

### Swarm/交接何时适合 ((Khi Swarm/handoffs phù hợp)

- **分流模式（Triage patterns）。**Một dòng điện tử thông minh chuyển hướng người dùng sang một hệ thống điện tử thông minh chuyên nghiệp.
- **基于技能的交接。** nhiệm vụ cần code để tuyển dụng người biên tập, cần nghiên cứu để tuyển dụng nhà nghiên cứu.
- **短而有界的对话。**客服、常见问题到工单、简单工作流──

### Swarm 的困难场景(Khi Swarm đấu tranh)

- **有共享记忆的长会话。**交接将对话状态重设为新智能体提示词加历史──没有调用者管理的记忆,就没有跨智能体持久状态──
- **并行执行。**交接每次只换一个活动智能体――并行需要调用者编排多次 Swarm 运行――
- **审计与重放。**Không trạng thái vận hành khó xác định tái định;

### OpenAI Agents SDK(2025 年 3 月 / March 2025)

生产继任者增加:

- **会话状态（Session state）。**跨运行持久对话线程──
- **防护机制（Guardrails）。**输入输出验证子。
- **追踪（Tracing）。**记录 mỗi lần dùng và giao tiếp.
- **交接过滤器（Handoff filters）。**控制交接转移哪些上下文──

交接原语 được giữ lại, xung quanh đã tăng cường chức năng dễ sử dụng sản xuất.

### Swarm 与 GroupChat(Swarm vs GroupChat)

两者都用 LLM 驱动路由, nhưng**谁选下一位**Không khác nhau:

- GroupChat: bên ngoài chọn器 (函数或 LLM) chọn下一发言人──
- Swarm: 当前智能体通过交接工具选择继任者──

Swarm là 智能体决定下一步,GroupChat là 管理者决定下一步──Swarm 决策位于活动智能体的工具调用,GroupChat 决策位于 `GroupChatManager`

```figure
sw-handoff-routing
```

## 动手实现(Construit It)

`code/main.py`Từ zero thực hiện Swarm:Agent 数据类、交接机制(工具返回 Agent) 检测智能体切换的运行循环──

演示:分流智能体路由给退款、销售或支持专职智能体──各自拥有工具,运行循环打印每次交接──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用( Sử dụng nó)

`outputs/skill-handoff-designer.md`Để xác định nhiệm vụ thiết kế giao tiếp: có những gì thông minh, mỗi người có thể điều chỉnh những gì giao tiếp, chuyển chuyển những gì trên dưới đây.

## 交付成果(Ship It)

检查清单:

- **交接日志。**Mỗi lần liên lạc viết bao gồm nguồn thông minh, mục tiêu thông minh, trên các bài viết nhanh chóng.
- **上下文转移规则。**quyết định chuyển toàn bộ lịch sử, hoặc trích đoạn.
- **交接防护机制。**Đối với các quyền khác nhau, giao tiếp chuyên nghiệp phải được chứng nhận, nếu không thì lời khuyên có thể được áp dụng mạnh mẽ để tạo giao tiếp không dự kiến.
- **循环检测。**Hai cơ thể thông minh quay lại giao tiếp là lỗi thường gặp; sử dụng đơn giản gần đây K lần thứ hai kiểm tra kiểm tra kiểm tra.
- **兜底智能体。**目标不存在时, quay lại an toàn默认智能体.

## 练习(Các bài tập)

1. 运行 `code/main.py`, phân phát đến thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán thanh toán
2. 增加循环检测规则:同两智能体连续交互 3次就强制退出,设计底行为──
3. 阅读 OpenAI Agents SDK 交接过器文档──实现交接时摘要:移交方先把上下文压缩为要点摘要,再让接收方接管──
4. So sánh Swarm 交接与 GroupChatManager 选择器──哪种模式使提示词注入更严重,为什么?
5. 阅读 Swarm示例指南(https://developers.openai.com/cookbook/examples/orchestrating_agents），指出OpenAI Agents SDK  thay đổi hoặc giữ lại một cái xác định Swarm  thiết kế quyết định.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 例程（Routine） | “智能体提示词” | 系统提示词 + 工具列表，定义角色和可用交接。 |
| 交接（Handoff） | “转给另一个智能体” | 活动智能体可调用、返回新 Agent 的工具，运行时切换活动智能体。 |
| 无状态（Stateless） | “运行间没有记忆” | Swarm 不持久化任何内容，记忆由调用者负责。 |
| 活动智能体（Active agent） | “现在谁在说” | 当前持有对话的智能体，交接改变它。 |
| 上下文转移（Context transfer） | “交接带走什么” | 接收智能体可见历史的策略：完整、最近 N 条或摘要。 |
| 交接循环（Handoff loop） | “智能体来回推” | 两个智能体不断交回彼此的故障模式。 |
| OpenAI Agents SDK | “生产级 Swarm” | 2025 年 3 月继任者，在交接原语之上增加会话、防护、追踪。 |
| 交接过滤器（Handoff filter） | “转移关卡” | SDK 在交接边界检查和修改上下文的功能。 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI 示例指南：编排智能体，例程与交接（Orchestrating Agents: Routines and Handoffs）](https://developers.openai.com/cookbook/examples/orchestrating_agents): tham khảo giải thích
- [OpenAI Swarm 仓库（repo）](https://github.com/openai/swarm): giữ giữ quan niệm参考的原始实现
- [OpenAI Agents SDK 文档（docs）](https://openai.github.io/openai-agents-python/): cung cấp cuộc họp và theo dõi các nhà sản xuất
- [Anthropic Claude 交接说明（handoff-in-Claude notes）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 子智能体如何通过 `Task`Sử dụng mô hình tương tự
