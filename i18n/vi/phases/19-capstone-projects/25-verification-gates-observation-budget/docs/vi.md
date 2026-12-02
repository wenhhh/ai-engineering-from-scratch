# 综合项目第 25 课:验证关卡与观察预算(Capstone Lesson 25: Các cổng xác minh và ngân sách quan sát)

> Không có hệ thống vận hành của cơ thể thông minh được chứng minh. Không có hệ thống vận hành của cơ thể thông minh được chứng minh. Không có hệ thống vận hành của cơ thể thông minh được chứng minh.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 20–24 课（路线 A1：智能体循环、工具注册表、消息存储、提示词构建器、模型路由器），第 14 阶段第 33 课（指令作为约束）、第 36 课（范围契约）、第 38 课（验证关卡）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

-  xây dựng `VerificationGate`协议, cung cấp xác định `evaluate(call)`Cách nào?
- Để phân tích các kết quả của các công trình này, bạn có thể tìm thấy các kết quả của các công trình này.
- Sử dụng theo công cụ và vòng chỉ dẫn `ObservationLedger`Theo dõi mỗi lần quan sát.
- 累计观察预算 sẽ được vượt quá, từ chối công cụ调用.
- 输出下游可观测性(Observability) hệ thống có thể lấy được cấu trúc `GateDecision`记录──

## 问题(Vấn đề)

Khi hệ thống vận hành cho phép mô hình tự do sử dụng công cụ, trong vòng một giờ sử dụng thực tế sẽ xuất hiện ba loại vấn đề:

Đầu tiên là quan sát vô biên (Unlimited Observation) ⋅ thực hiện một lần thực hiện vào kho hàng 200.000, đưa 500.000 từ trong đầu ra vào vòng tiếp theo.

Thứ hai là thời gian hiệu quả không hiệu quả (Stale Recency) ⋅长任务积累了五十次工具调用,模型却把第三轮第一次读_file的结果作为实时状态重读──第四十七轮的修改始终没有出现,因为提示词构建器优先序列化了最早的观察──

Thứ ba là quyền hạn lan rộng (Privalege Creep)`web_search`开始,却莫名执行起 `shell`Có người xem hồ sơ theo dõi khi, /tmp đã xuất hiện trong các tệp rác, quét cũng đã truy cập vào API tư nhân.

验证关卡(Verification Gate) là một phần trong khuôn khổ chịu trách nhiệm từ chối.`(call, history, ledger)`原因将写入日志并告知模型,随后循环继续或停止──

## 概念(The Concept)

```mermaid
flowchart LR
  Call[tool_call] --> Chain[关卡链 Gate Chain]
  Chain -->|ALLOW| Dispatch[分派工具]
  Chain -->|DENY| Reason[原因]
  Reason --> Store[追加至消息存储]
  Reason --> Refusal[递增 refusal_count]
  Reason --> Loop[循环继续<br/>或达到阈值后中止]
```

Bất cứ điều gì có`evaluate(call, ctx) -> GateDecision`Các thành phần của phương pháp có thể được xem như các hệ thống.

本课提供四关卡:

- `WhitelistGate` allowed tool name is manifestation collection, collection outside a law rejection                                                                                                                                                                                                                                                       
- `RegexGate` Sử dụng biểu hiện chính thức (Regular Expression)`rm -rf`của shell 调用, hoặc truy cập nội bộ IP của HTTP 调用── nó chỉ phụ thuộc vào tải trọng调用, là hàm đơn giản──
- `RecencyGate`◊ mô hình chỉ nhìn thấy quan sát gần đây của N 轮, quan sát sớm hơn bị chặn lại.
- `BudgetGate` Mô hình trong toàn bộ cuộc họp có giới hạn số lượng từ tích lũy được đọc.

观察账本负责记账―― mỗi lần thành công của công cụ调用写入一行:工具名、轮次、输出词元数、累计值――账本回答两个问题:模型总共看了多少内容,以及看了多少工具 X的内容――预算关卡读取前者;作为练习编写的工具单个工具预算关卡读取后者――

```figure
cg-gate-chain
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  Harness[AgentHarness<br/>第 20–24 课] --> Chain[GateChain<br/>WhitelistGate / RegexGate<br/>RecencyGate / BudgetGate]
  Chain -->|ALLOW| Dispatch[tool_dispatch]
  Dispatch --> Result[工具结果]
  Result -->|写入| Ledger[ObservationLedger<br/>逐工具计数<br/>累计值]
  Ledger -->|记录| Store[MessageStore]
```

框架 hỏi chuỗi điện thoại, chuỗi điện thoại để chạy hoặc từ chối;;

## 构建内容(Những gì bạn sẽ xây dựng)

实现包含一个 `main.py`及测试──

1. `Observation`Với`ToolCall`数据类(Dataclass) định nghĩa truyền tải cấu trúc。
2. `ObservationLedger`记录 `(turn, tool, tokens)`行, ủng hộ `cumulative()`Với`per_tool(name)`查询:
3. `GateDecision`携带 `(allow, reason, gate_name)`
4. `VerificationGate`                                                                                                                                                                                                                                                              `evaluate(call, ctx)`
5. `GateChain`封装有序列表,依次调用关卡并返回首次拒绝;全部通过才返回允许──
6. 演示运行一个三轮的小型合成智能体循环――第三轮触发预算关卡,循环报告明确的拒绝,且拒绝计数非零――

词元计计器刻意采用简单的 `len(text) // 4`启发式估算──本课重点是关卡的连接机制,而不是分词器 (tōkenizer)──生产环境应替换为真实分词器──

## Tại sao quan trọng (Why the chain order matters)

Ưu điểm của việc từ chối thấp hơn việc bỏ đi.`WhitelistGate`执行 $O(1)$哈希查询;`RegexGate`$O(\text{pattern} \cdot \text{argv})$-`RecencyGate`读取消息存储的一小段;`BudgetGate`读取整个账本――按成本增排, có thể được sử dụng ngắn gọn trước khi thực hiện công việc tốn kém.

Ngoài ra, theo phạm vi của ảnh hưởng xếp hạng. Bắt buộc mạnh nhất của danh sách trắng: công cụ không trong hiệp ước; chính则关卡其次:参数 không trong hiệp ước;时效性随后:调用结构合法,但框架仍需关注其时效;预算最后,因为按定义,只有其他关卡都通过后才触发.

## 与路线 A 的其他部分组合(Làm thế nào điều này kết hợp với phần còn lại của Đường A)

Các khóa học trước đã cung cấp vòng lặp, sổ đăng ký công cụ, lưu trữ thông tin, lời khuyên từ xây dựng và phương tiện di chuyển mô hình.

## 运行(Để chạy nó)

```bash
cd phases/19-capstone-projects/25-verification-gates-observation-budget
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示按轮印追踪信息,包含每次关卡决策,并以退出码零结束――测试覆盖账本、各关卡的独立行为、关卡链短路,以及合成循环的端到端流程――
