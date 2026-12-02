# 仓库记忆与持久状态 (khả năng nhớ và trạng thái bền vững)

> 聊天历史易失,仓库持久──工作台将智能体状态存入版本化文件,使下次会话、下次智能体和下位审查员都从同一事实来源读取──

**Type:** Build
**Languages:** Python（标准库，可选 `jsonschema`）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 定义属于仓库记忆,属于聊天历史的什么?
- Vì vậy`agent_state.json`和 `task_board.json`编写 JSON 结构定义(JSON Schema)。
- 构建状态管理器,原子地加载、校验、修改和持久化状态──
- Sử dụng cấu trúc định nghĩa (Schema) từ chối sai lầm viết, tránh bị hư hỏng

## 问题(Vấn đề)

智能体结束会话,聊天关闭―― 下个会话开启,询问从哪里开始――模型说让我检查文件,读过时笔记,重复已完成工作――更糟的时候,它重写已完成文件,因为没有人告诉它文件已完成――

工作台的解决办法是仓库记忆:状态放在仓库 JSON 文件中,按结构定义 (Schema) 写入,原子持久化,在代码审查中便于比较差异──聊天是临时信息流,仓库才是权威记录系统──

## 概念(The Concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Manager[StateManager]
  Manager --> Schema[agent_state.schema.json]
  Schema --> Validate{有效?}
  Validate -- 是 --> Write[agent_state.json]
  Validate -- 否 --> Reject[拒绝并抛出异常]
  Write --> Manager
```

### 什么属于仓库记忆 (Điều thuộc về bộ nhớ repo)

| 应包含 | 不应包含 |
|---------|-----------------|
| 活跃任务 ID | 原始聊天记录 |
| 本会话改动文件 | 词元级推理追踪 |
| 智能体所作假设 | “用户似乎不耐烦” |
| 未解决阻塞 | 采样生成内容 |
| 下一步动作 | 厂商特定模型 ID |

判据是持久价值: 3 tháng sau CI 重跑时是否仍有用?

### 结构定义优先的状态(Sự hình thức-đầu tiên)

JSON  cấu trúc định nghĩa ((JSON Schema) là một hiệp ước. Không có nó, mỗi bộ máy thông minh sẽ tự mình thêm một đoạn mới, kiểm tra viên mỗi lần phải hiểu lại cấu trúc dữ liệu, và bản viết của nó cũng phải được viết cho phiên bản cũ.

结构定义涵盖:

- Phải cần thiết.
- 允许的 `status`Giá trị:
- 禁止值, ví dụ:数组 cannot为 `null`
- 模式约束, ví dụ: nhiệm vụ ID 匹配 `T-\d{3,}`
- 用于迁移的版本字段──

### Atom viết vào

状态写入必须能承受部分失败:先写临时文件,fsync,再命名覆盖目标――状态文件是事实来源,半写文件比没有文件更糟――

### 迁移(Vị di cư)

结构 định nghĩa thay đổi, nên được giao dịch chuyển hướng văn bản.`schema_version`字段;管理器拒绝加载无法迁移的版本──

```figure
wb-state-persist
```

## 动手实现(Construit It)

`code/main.py`实现:

- `agent_state.schema.json`和 `task_board.schema.json`
- 纯标准库验证器, hỗ trợ cấu trúc JSON 定义(JSON Schema) của các tập hợp: yêu cầu, kiểu, mô hình, mẫu, mục.
- `StateManager.load``StateManager.update``StateManager.commit`, sử dụng tài liệu tạm thời加重命名实现原子写入.
- 修改、持久化、重载状态并证明往返一致性演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本写入 `workdir/agent_state.json`和 `workdir/task_board.json`, trong hai vòng sửa đổi chúng, mỗi bước in thông qua trạng thái của trường học.

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

Sau đây là bốn thực hành để các chương trình tối thiểu của bài học này có thể được sử dụng cho kho kho đơn của sự hợp tác đa năng.

**临时文件加重命名的原子写入不是可选项。**2026 年 3 月 Hive 项目缺陷报告清楚记录此失效模式:通过 `write_text()`写入 `state.json`, bất thường bị bắt và lặng lẽ ăn đi. Phần viết dẫn đến cuộc họp từ tình trạng bị hư hỏng phục hồi, nhưng không có tín hiệu.`tempfile.mkstemp`, viết vào,`fsync`- Tôi không biết.`os.replace`, sau này được đặt tên lại trên POSIX và Windows.`atomic_write`Đúng vậy.

**每次非幂等工具调用都要有幂等键。**智能体在调用工具后、为结果建立检查点前崩,恢复就会重试调用──读取安全,邮件、数据库插入、文件上传危险──模式是:执行前把每个工具调用 ID 记录到`pending_calls.jsonl` Trong thử nghiệm lần nữa, có những kết quả kiểm tra và sử dụng lưu trữ.

**大型产物与状态分离。**Đừng lưu trữ CSV, ghi lại cuộc trò chuyện hoặc tạo file vào`agent_state.json` sẽ sản phẩm được lưu trữ đơn lẻ như một tập tin, hoặc trên truyền đến kho lưu trữ đối tượng, trạng thái chỉ giữ đường đi.

**事件溯源用于审计，快照用于恢复。**Mỗi lần sửa đổi thêm sự kiện日志(`state.events.jsonl`), thường xuyên快照到 `state.json` Khởi động hóa thời gian đọc 快照, tái tạo 快照 thời gian 后的事件──磁盘成本较高,但可原样重放智能体决策,对调试长期周期运行不可缺少──Postgres trong tầng lưu trữ sử dụng 预写式日志 (WAL) áp dụng cùng một 日志加检点思路, mặc dù so với các ứng dụng tầng các sự kiện là ở tầng thấp hơn──

**迁移结构定义（Schema），否则拒绝加载。**整数 `schema_version`是契约──管理器遇到未知版本文件就拒读──升级结构定义版本时,同时交交迁脚本,`tools/migrate_state.py`Mỗi lần khởi động, vận hành.

## 实际应用( Sử dụng nó)

生产中:

- **LangGraph 检查点存储器（Checkpointers）。**Tương tự như vậy, lưu trữ khác nhau. sẽ được định nghĩa là SQLite. Postgres hoặc tự định nghĩa.
- **Letta 记忆块（Memory blocks）。**遵循结构定义 (??  schema) 的持久记忆块 (?? 第14 阶段 · 08) ⋅
- **OpenAI Agents SDK 会话存储（Session store）。**Có thể được giải quyết và hỗ trợ cấu trúc được định nghĩa ((Schema) ở cuối.

## 交付成果(Ship It)

`outputs/skill-state-schema.md`Để tạo một dự án cho cấu trúc JSON (JSON Schema), phân biệt được sử dụng cho trạng thái và bảng nhiệm vụ, đồng thời tạo vào các nguyên tử viết vào Python.`StateManager`和迁移脚本骨架,避免下次结构定义升级破坏工作台──

## 练习(Các bài tập)

1. 添加 `last_human_touch`时间──人工编辑后五秒内拒绝智能体写入──
2. 扩展验证器支持 `oneOf`, để nhiệm vụ có thể là nhiệm vụ xây dựng hoặc kiểm tra các yếu tố cần thiết khác nhau.
3. 添加 `schema_version`,编写 v1 đến v2 迁移,将 `blockers`重命名为 `risks`
4. Để lưu trữ cuối từ các tập tin địa phương chuyển đến SQLite, giữ `StateManager`API không thay đổi.
5. 让两个智能体对同一状态文件产生50毫秒写入竞态――会出现什么问题,原子重命名如何保护你?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 仓库记忆（Repo memory） | “笔记文件” | 按结构定义（Schema）存储在仓库跟踪文件中的状态 |
| 结构定义优先（Schema-first） | “校验输入” | 先定义契约，再写入，拒绝漂移 |
| 原子写入（Atomic write） | “重命名就行” | 写临时文件、fsync、重命名，防止部分失败造成损坏 |
| 迁移（Migration） | “结构定义升级” | 将 vN 状态转换为 v(N+1) 状态的脚本 |
| 权威记录系统（System of record） | “事实来源” | 工作台视为权威的产物 |

## 延伸阅读(Vì tiếp tục đọc)

- [JSON 结构定义（JSON Schema）规范](https://json-schema.org/specification.html)
- [LangGraph 检查点存储器（Checkpointers）](https://langchain-ai.github.io/langgraph/concepts/persistence/)
- [Letta 记忆块（Memory blocks）](https://docs.letta.com/v1-sdk/memory/memory-blocks)
- [Fast.io《AI 智能体状态检查点实践指南》（AI Agent State Checkpointing: A Practical Guide）](https://fast.io/resources/ai-agent-state-checkpointing/): ưu tiên xác định cấu trúc, có tính chất kiểm tra
- [Fast.io《AI 智能体工作流状态持久化：2026 最佳实践》（AI Agent Workflow State Persistence: Best Practices 2026）](https://fast.io/resources/ai-agent-workflow-state-persistence/):并发控制、TTL、事件追溯源
- [Hive 问题 #6263：非原子 state.json 写入被静默忽略](https://github.com/aden-hive/hive/issues/6263): thực tế trong dự án
- [eunomia《检查点/恢复系统：演进、技术、应用》（Checkpoint/Restore Systems: Evolution, Techniques, Applications）](https://eunomia.dev/blog/2025/05/11/checkpointrestore-systems-evolution-techniques-and-applications-in-ai-agents/): sẽ hệ điều hành lịch sử điểm kiểm tra / phục hồi các cấu trúc cơ bản được sử dụng cho các thiết bị thông minh
- [Indium《2026 年长时间运行 AI 智能体的七种状态持久化策略》（7 State Persistence Strategies for Long-Running AI Agents in 2026）](https://www.indium.tech/blog/7-state-persistence-strategies-ai-agents-2026/)
- [Microsoft Agent Framework，压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction):厂商检查点管理器
- 第14 阶段 · 08: Memory块与休眠计算
- 第14阶段 · 32: 本课为编写结构定义的三文件最小方案
- 第14 阶段 · 40: Dựa trên cùng cấu trúc được định nghĩa
