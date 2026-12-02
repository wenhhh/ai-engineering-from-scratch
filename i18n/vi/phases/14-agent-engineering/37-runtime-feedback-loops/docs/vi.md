# 运行时反循环(Runtime Feedback Loops)

> Xem không đến lệnh thực tế, các bộ phận thông minh chỉ có thể đoán. Các bộ phận điều hành sẽ chuẩn xuất, tiêu chuẩn sai lầm, rút mã và mất thời gian để ghi lại cấu trúc.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32（最小工作台），阶段 14 · 35（初始化脚本）
**Time:** 约 50 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分运行时反与可观测性遥测──
- 构建封装 shell 命令并持久化结构化记录的反运行器──
- 确定性地截断大型输出, để chu kỳ duy trì trong từ trong ngân sách.
- 缺少反时拒绝推进循环──

## 问题(Vấn đề)

智能体说现在运行测试,下一条消息说全部测试通过──实际上却没有运行任何测试──它可能想象出输出,也可能运行命令却没有读取结果,或读取后截断失败行──

反运行器(Feedback Runner) xóa bỏ sự thiếu hụt này. Mỗi lệnh đều qua các bộ vận hành. Mỗi ghi chép chứa lệnh, bắt được tiêu chuẩn xuất phát và tiêu chuẩn sai lầm, rút ra mã, thời gian thực tế, cũng như một dòng lưu trữ của một bộ máy thông minh.

## 概念(The Concept)

```mermaid
flowchart LR
  Agent[智能体循环] --> Runner[run_with_feedback.py]
  Runner --> Shell[subprocess]
  Shell --> Capture[stdout / stderr / exit / duration]
  Capture --> Record[feedback_record.jsonl]
  Record --> Agent
  Record --> Gate[验证关卡]
```

### 反记录包含什么 (Điều gì được ghi trong hồ sơ phản hồi)

| 字段 | 重要性 |
|-------|----------------|
| `command` | 确切的参数数组，避免 shell 展开带来的意外 |
| `stdout_tail` | 最后 N 行，确定性截断 |
| `stderr_tail` | 最后 N 行，与标准输出分开 |
| `exit_code` | 明确的成功信号 |
| `duration_ms` | 暴露缓慢探测与失控进程 |
| `started_at` | 用于回放的时间戳 |
| `agent_note` | 智能体记录预期结果的一行备注 |

### 截断是确定性的 (Truncation là xác định)

50 MB của日志会让循环无法正常运转.`...truncated N lines...`标记省略部分, đảm bảo cùng một kết quả luôn tạo ra cùng một ghi chép. Không sử dụng mẫu;智能体需要查看的最后条错误和最终摘要位于输出尾部.

### 反与遥测(Feedback so với điện đo)

遥测(Telemetry,阶段 14 · 23,OTel GenAI 约定)面向跨时间审查运行情况的人工操作员──反面向本次运行下一轮──两者共享字段,但保存在不同文件中,采用不同保留策略──

### 缺少反时拒推进(Khước từ tiến bộ mà không có phản hồi)

Nếu vận hành viên đang trong tình trạng bắt giữ và xuất hiện trước khi lỗi, ghi lại`exit_code: null`和 `error: <reason>` Khởi hành`null`时, vòng tròn thông minh phải từ chối tuyên bố thành công. Không có kết quả xuất phát, không thể tiến hành.

```figure
wb-feedback-loop
```

## 动手实现(Construit It)

`code/main.py`实现:

- `run_with_feedback(command, agent_note)`,封装 `subprocess.run`, bắt chuẩn xuất/ tiêu chuẩn sai/ rút mã/ mất thời gian, xác định tính cắt, thêm vào`feedback_record.jsonl`
- Để JSONL 流式 tải lên cho các bộ tải nhỏ của Python 列表.
- 运行三条命令(成功、失败、缓慢) 并打印各命令最后条记录的演示──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:向 `feedback_record.jsonl`追加三条反记录,并直接打印各命令的最后条记录――多次重跑时查看文件尾部,可观察循环记录的累积――

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

三种模式能强化运行器, làm cho nó đạt đến mức độ giao hàng.

**写入时脱敏（Redaction），而非读取时。**Bất kỳ liên quan đến tiêu chuẩn xuất hoặc tiêu chuẩn sai lệch ghi chép đều có thể tiết lộ bí mật.`^Bearer ``password=``api[_-]?key=``AKIA[0-9A-Z]{16}`(AWS)`xox[baprs]-`(Slack)                                                                                                                                                                                                                                                             

**使用轮转策略（Rotation Policy），不要只用单一文件。**sẽ`feedback_record.jsonl`限为每文件 1 MB;溢出后轮转为 `.1``.2`, bỏ rơi`.5` Chuyện viếng thông minh chỉ đọc các tập tin hiện tại, do đó chi phí vận hành có giới hạn.

**用父命令 ID 连接重试链（Retry Chains）。**Mỗi câu chuyện được ghi lại`command_id`; 重试携带指上一次尝试的 `parent_command_id` kiểm tra viên  thất bại cố gắng  danh sách (阶段 14 · 40) với kiểm tra chứng minh 关卡 审计都沿链追踪.

## 实际应用( Sử dụng nó)

生产模式:

- **Claude Code Bash 工具。**Công cụ này đã nắm bắt tiêu chuẩn xuất, tiêu chuẩn sai lầm, rút mã và mất thời gian.
- **LangGraph 节点（Nodes）。**Sử dụng bộ vận hành đóng gói bất kỳ vỏ 节点, để ghi chép được giữ lâu dài tồn tại ngoài trạng thái图.
- **CI 日志。**Để chuyển JSONL vào kho hàng hóa CI; kiểm tra viên không cần phải chạy lại cuộc họp đó là có thể trả lại bất kỳ lệnh nào.

运行器 chỉ là một gói mềm, nhưng vì nó có hình thức ghi chép, có thể tiếp tục sử dụng sau khi chuyển đổi trong mỗi khung.

## 交付成果(Ship It)

`outputs/skill-feedback-runner.md`生成项目专属的 `run_with_feedback.py`, định cấu hình thích hợp cắt giảm ngân sách, JSONL 写入台, cũng như tải mỗi vòng đọc của smart体

## 练习(Các bài tập)

1. Để mỗi bài đăng được thêm vào`cwd`字段,区分在不同目录运行的相同命令──
2. 添加 `redaction`步骤,移除匹配 `^Bearer `Hoặc`password=`                                                                                                                                                                                                                                                              
3. 通过轮转到 `.1``.2`文件,将 `feedback_record.jsonl`总大小限制为 1 MB.
4. 添加 `parent_command_id`,让重试链可见: lệnh nào tạo ra lệnh tiếp theo tiêu thụ nhập.
5. Để truyền JSONL vào giao diện người dùng cuối nhỏ (TUI), nêu ra kết quả không ngừng xuất hiện gần đây.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 反馈记录（Feedback Record） | “运行日志” | 包含命令、输出、退出码、耗时的结构化 JSONL 条目 |
| 尾部截断（Tail Truncation） | “裁剪日志” | 确定性地捕获头尾，让记录适配词元预算 |
| 空值即拒绝（Refuse-on-null） | “缺数据就阻止” | `exit_code` 为 null 时循环不得推进 |
| 智能体备注（Agent Note） | “预期标签” | 智能体读取结果前写下的一行预测 |
| 遥测分离（Telemetry Split） | “两个日志文件” | 反馈供下一轮使用，遥测供操作者使用 |

## 延伸阅读(Vì tiếp tục đọc)

- [OpenTelemetry GenAI 语义约定（Semantic Conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Guardrails AI x MLflow：确定性安全、个人身份信息与质量验证器（Deterministic Safety, PII, Quality Validators）](https://guardrailsai.com/blog/guardrails-mlflow) 将脱敏模式作为回归测试
- [Aport.io：2026 年最佳 AI 智能体护栏，行动前授权比较（Best AI Agent Guardrails 2026: Pre-Action Authorization Compared）](https://aport.io/blog/best-ai-agent-guardrails-2026-pre-action-authorization-compared/) 工具调用前后捕获
- [Andrii Furmanets：2026 年 AI 智能体，工具、记忆、评估与护栏的实用架构（AI Agents in 2026: Practical Architecture for Tools, Memory, Evals, Guardrails）](https://andriifurmanets.com/blogs/ai-agents-2026-practical-architecture-tools-memory-evals-guardrails) khả năng quan sát
- 阶段 14 · 23  遥测侧的 OTel GenAI 约定
- 阶段 14 · 24  智能体可观测性平台(Langfuse、Phoenix、Opik)
- 阶段 14 · 33  要求宣告完成前必须有反的规则
- 阶段 14 · 38  读取 JSONL 的验证关卡
