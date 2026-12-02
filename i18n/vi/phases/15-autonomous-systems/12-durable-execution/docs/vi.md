# 长时间后台智能体:持久执行(Đội ngũ Hậu quả Lâu: Thực hiện lâu dài)

> Trong môi trường sinh sản, không phải chỉ một mình.`while True`循环持续运行. Mỗi lần LLM 调用都被封装为支持检查点、重试和重放活动 (活动) 活动. 活动. 暂时的 OpenAI Agents SDK 集成于 2026 年 3 月正式全面可用. ◎General availability,GA) ◎Claude Code Routines.`thread_id`Để kiểm tra điểm mới nhất của việc phục hồi. Những giao diện dễ dàng hơn này, là mô hình đã trưởng thành của việc sắp xếp dòng chảy làm việc.

**Type:** Learn
**Languages:** Python（标准库，最小持久执行状态机）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~60 分钟

## 问题(Vấn đề)

设想智能体运行四小时,调用三个工具,两次询问用户,发出四十次 LLM 调用,运行到一半,主机重启,会怎么样?

- 朴素 `while True`Trình lình: Tất cả bị mất, từ đầu khởi động lại. Có 3 tác dụng tác dụng thực sự.
- 持久执行(Durable execution): Từ gần đây kiểm tra điểm phục hồi.

Đây chính là mô hình mà công cụ lưu lượng lao động đã giao hàng trong thập kỷ qua.

本课始终围绕一个问题:任务持续越久,可靠性越低――METR 观察到35分钟退化现象,成功率随任务时间跨度近似按二次关系下降――持久执行让智能体能够运行更长时间,甚至超过其可靠性所能支的时间――这也带来了新的故障风险:

## 概念(The Concept)

### 活动、工作流与重放(Các hoạt động, dòng công việc và lặp lại)

- **工作流（Workflow）**: định tính sắp xếp mã, định nghĩa hoạt động thực hiện thứ tự, phân支 và điều kiện chờ đợi.
- **活动（Activity）**: không xác định, có thể thất bại các đơn vị làm việc, ví dụ như LLM 调用,工具调用,文件写入,HTTP yêu cầu, ghi lại mỗi hoạt động nhập và xuất sau khi hoàn thành.
- **事件日志（Event log）**: lưu trữ lâu dài, ghi lại mỗi hoạt động bắt đầu, hoàn thành, thất bại, thử lại và mỗi quyết định về dòng công việc.
- **重放（Replay）**:恢复时工作流代码从头重跑; đã hoàn thành hoạt động trực tiếp quay lại日志结果, không tái thực hiện; chỉ thực tế hoạt động chưa hoàn thành hoạt động。

Đây là một phần của các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ để tạo ra các công cụ.

### LLM 调用为何适配(Tại sao các cuộc gọi LLM phù hợp với mô hình)

LLM 调用 có những đặc điểm sau:
- Kết quả không chắc chắn: nhiệt độ > 0; ngay cả khi nhiệt độ là 0, kết quả khác nhau cũng có thể thay đổi)
- 成本高(既有费用,也有延迟) 』
- Có thể thất bại (có thể bị giới hạn tốc độ hoặc quá thời gian)
- Có thể có tác dụng phụ (︎).

Đây là đặc điểm của hoạt động. Mỗi LLM sẽ sử dụng gói để hoạt động, để có được chỉ số quay lại thử nghiệm, qua các điểm kiểm tra và có thể tái khởi động các quỹ đạo thử nghiệm.

### 以 `thread_id`为键的检查点(Chỉ điểm kiểm tra được khóa bằng thread_id)

LangGraph、Microsoft Agent Framework、Cloudflare Durable Objects、Claude Code Routines đều giống với cùng một dạng API:`thread_id`Hoặc như giá chỉ định cuộc họp, mỗi lần chuyển trạng thái kéo dài đến cuối cùng, mặc định PostgreSQL, phát triển sử dụng SQLite,缓存 sử dụng Redis), phục hồi đọc取最新检查点──

后端选择 rất quan trọng:

- **PostgreSQL**: hỗ trợ duy trì và truy vấn, tái triển khai dữ liệu vẫn được giữ lại; là lựa chọn mặc định của LangGraph.
- **SQLite**: chỉ được sử dụng để phát triển tại địa phương, di chuyển sang máy chủ khác khi bị mất dữ liệu trên máy chủ gốc.
- **Redis**:快速, nhưng không được định vị AOF/快照时是临时的──
- **Cloudflare Durable Objects**: transparent distributed, in unique key definition range, tồn tại từ 1 đến 2 tuần.

### 人工输入作为一等状态 (Con người nhập vào như một trạng thái hạng nhất)

Trước đề xuất sau khi nộp bài học thứ 15 课) cần phải kéo dài chờ đợi tình trạng của con người.

### 35 分钟退化 (đảm đạm trong 35 phút)

METR quan sát thấy, mỗi loại cơ thể thông minh được phép đo được trong quá trình hoạt động liên tục vượt quá ~ 35 phút, độ tin cậy sẽ giảm đi. Thời gian nhiệm vụ tăng gấp đôi, tỷ lệ thất bại tăng gấp bốn lần. Việc thực hiện không thể giải quyết được vấn đề này, chỉ để cho cơ thể thông minh có thể hoạt động đến độ tin cậy của nó không đủ để hỗ trợ thời gian.

### 何时持久执行不是正确答案 ((Khi thực hiện lâu dài là câu trả lời sai)

- Chỉ trong vài phút và không có đầu vào nhân tạo,
- 严格只读的信息检索──
- Định nghĩa yêu cầu trong cửa sổ trên đơn vị bên dưới kết thúc một nhiệm vụ, ví dụ như một số nhiệm vụ suy luận, một lần tạo.

```figure
memory-consolidation
```

## 实际应用( Sử dụng nó)

`code/main.py`Sử dụng Python 标准库实现最小持久执行引擎, hỗ trợ:

- `@activity`装饰器, sẽ nhập nhập xuất ghi lại đến JSON 事件日志。
- 串联活动工作流函数──
- `run_or_replay(workflow, event_log)`函数,重放已完成活动而不重执行──

驱动程序模拟三活动工作流,中途崩,展示(a) đơn giản重试重新执行全部活动,与(b) 重放只运行缺失活动的对比──

## 交付成果(Ship It)

`outputs/skill-durable-execution-review.md`审查 đề xuất dài thời gian Bộ Sản xuất Điện tử có đúng hình thức thực hiện: hoạt động, xác định, kiểm tra, nhập vào, phục hồi

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ quan sát sự khác biệt trong số lần thực hiện các hoạt động thử nghiệm và tái tạo, thay đổi điểm sụp đổ, thể hiện sự thay đổi tương ứng của số lần tái tạo.

2. 将玩具引擎改为明确使用 `thread_id`▽模拟共享引擎的两个发发会话,确认事件日志不冲突──

3. Một hoạt động trong động cơ chọn, đưa ra sự không chắc chắn, ví dụ trong các quyết định trong dòng công việc ⋅ trình bày về sự phân chia, giải thích cách xử lý các tác dụng phụ của động cơ thực tế ⋅ đăng ký ⋅`Workflow.now()`API) 

4. 阅读 LangChain sản xuất sâu sắc thông minh cơ thể đằng sau vận hành 文章, liệt kê từng trạng thái của vận hành kéo dài và các mô hình thất bại bao phủ 

5. Để 6 giờ tự lập nhiệm vụ thiết kế điểm kiểm tra chiến lược: Où sont les points de contrôle?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 工作流（Workflow） | “智能体脚本” | 确定性编排代码，可从事件日志重放 |
| 活动（Activity） | “一个步骤” | 非确定单元（LLM/工具调用），前后记录日志 |
| 事件日志（Event log） | “后端存储” | 每次状态转移的持久记录 |
| 重放（Replay） | “恢复” | 重跑工作流，已完成活动返回日志结果而不重执行 |
| 检查点（Checkpoint） | “存档点” | 以 thread_id 为键的持久状态，恢复取最新 |
| thread_id | “会话键” | 界定持久状态范围的标识符 |
| 35 分钟退化（35-minute degradation） | “可靠性衰减” | METR：成功率随时程近似二次下降 |
| 非确定性（Non-determinism） | “重放漂移” | 实际时钟、随机数、LLM 输出，必须注册为副作用 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop): ngân sách, vòng, phục hồi ngữ义,
- [Microsoft：Agent Framework 人在回路与检查点](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop):RequestInfoTình hình
- [LangChain：生产深度智能体背后的运行时](https://www.langchain.com/conceptual-guides/runtime-behind-production-deep-agents): cụ thể运行时要求──
- [OpenAI Agents SDK + Temporal 集成（Trigger.dev 公告）](https://trigger.dev):LLM 调用活动形态──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Ừm, tôi đã nói với anh.
