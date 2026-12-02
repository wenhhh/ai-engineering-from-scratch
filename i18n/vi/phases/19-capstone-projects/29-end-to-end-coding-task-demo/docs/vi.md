# 综合项目第 29 课:运行框架上端到端编码智能体(Capstone Lesson 29: End-to-End Coding Agent on the Harness)

> Đây là kết quả tổng hợp của A.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B.B

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 第 19 阶段第 25 课（验证关卡）、第 26 课（沙箱）、第 27 课（评估框架）、第 28 课（可观测性），第 14 阶段第 38 课（验证关卡）、第 41 课（真实仓库工作台）、第 42 课（智能体工作台综合项目）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Kết hợp các hệ thống kết nối, hộp đựng, khung đánh giá và các thiết bị xây dựng xuyên biên giới thành một vòng lặp của một cơ thể thông minh.
- 实现确定性策略, thông qua read_file、run_tests 和 write_file 修复具缺陷──
- Trong hoạt động kết thúc, thực hiện đầy đủ các bước ngân sách và quan sát từ ngân sách.
- Để hoàn toàn vận hành, xuất phát, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển, phát triển,
- 验证智能体使用不到12步解决具任务,合法工具不触发任何关卡拒绝──

## 问题(Vấn đề)

Nhiều bộ máy thông minh cho thấy các bộ máy có thể hoạt động độc lập: một hộp thanh riêng biệt, khung đánh giá, hệ thống phát ra, trông không có vấn đề gì, kết hợp lại phát hiện ra các vấn đề liên kết.

关卡链 trở lại LƯU ĐC, 沙箱却因关卡链未预期原因拒绝; 评估框架记录通过,OTel 跨度却显示智能体声称使用过的工具被关卡拒绝; Prometeus 计量器应增加一次,却增加两次;观察预算已经耗尽,智能体继续运行,因为预算在关卡链中跟踪, 沙箱不知情.

本课是整条路线的集成测试 (整条路的集成测试)                                                                                                                                                                                                                                                    

## 概念(The Concept)

```mermaid
flowchart TD
  Repo[仓库夹具 Repo Fixture<br/>有缺陷的 src/fizz.py<br/>tests/test_fizz.py] --> Harness
  Policy[策略 Policy<br/>模型的确定性替代实现] -->|工具调用| Harness
  Harness[运行框架 Harness<br/>关卡链 / 沙箱<br/>跨度构建器 / 观察账本] -->|观察| Policy
  Harness --> Out[EvalReport + JSONL<br/>+ Prometheus 暴露文本]
```

智能体策略是一个状态机,共五状态.

`SURVEY`:智能体读取项目文件列表,下一状态为 RUN_TESTS。

`RUN_TESTS`:智能体运行测试命令──通过则状态机成功停止,否则进入INSPECT──

`INSPECT`:智能体读取出错的源文件, 下一状态为 FIX──

`FIX`:智能体写入修正后的文件,下一状态为 VERIFY──

`VERIFY`:智能体再次运行测试命令──通过则成功停止,否则失败停止──

Mỗi trạng thái đối phó với một lần gọi công cụ, mỗi lần gọi đều qua chuỗi kết nối. Nếu gọi bị từ chối, cơ thể thông minh trong truy cập báo cáo từ chối và dừng lại.

具缺陷是 `fizz.py`Trung biên giới偏一错误 (Off-by-One Error)  Chiến lược xác định thông qua biểu hiện chính thức từ test failure消息 trong nhận dạng thiếu sót,并输出 sửa chữa sau các tài liệu.

```figure
cg-harness-weave
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  Policy -->|步骤| Dispatcher[StepDispatcher]
  Dispatcher --> Gate[GateChain.evaluate]
  Gate -->|ALLOW| Sandbox
  Gate -->|DENY| Refuse[拒绝说明]
  Sandbox --> Obs[观察 Observation<br/>追加到账本]
  Obs --> Span
  Refuse --> SpanErr[Span ERROR]
  Span --> Back[返回策略 Policy]
  SpanErr --> Back
  Back --> Policy
```

本课自含运行──在 `main.py`Trong khi đó, với quy mô tối thiểu tái thực hiện các thành phần cơ bản của vài lớp trước (关卡,沙箱,账本,跨度), không cần nhập các lớp lân cận.

## 构建内容(Những gì bạn sẽ xây dựng)

`main.py`提供:

1. Với thứ 2528 课同名的最小框架基础组件:`GateChain``Sandbox``ObservationLedger``SpanBuilder``MetricsRegistry`
2. `CodingAgentPolicy`类:五 trạng thái trạng thái机――
3. `Repo`辅助类: dùng kèm theo thiếu sót 具备临时工作目录
4. `AgentRun`类: Dòng động, thông qua khung phân派调用, quay lại `AgentRunReport`
5. 附带具`fixture_repo/`), bao gồm src/fizz.py、tests/test_fizz.py, cũng như các dự kiến/ 目录树
6. 演示:端到端运行策略,印逐步追踪,断言通过并印标志──

附带具与第27课任务结构相同: một文件缺陷和一个文件测试―― một文件测试失败信息包含足够的信息,确定性策略可根据此识别修复―― một LLM thực sự sẽ làm việc tương tự, tốc độ chậm hơn, phạm vi tìm kiếm kiến thức rộng hơn, nhưng khung pháp lý đối với yêu cầu của nó không thay đổi――

## Tại sao chiến lược không phải là LLM

Thực tế LLM  cần API 密钥、网络调用, cũng mang lại tính tự nhiên khó xác minh.

Lịch sử của chương trình này là: Read取仓库、观察失败测试、定位代码行、输出修复──Lịch trình này được thực hiện theo cùng một khuôn khổ, ghi chép hoàn toàn phù hợp.

## 演示断言什么(Điều mà bản demo khẳng định)

端到端演示在退出时断言五件事,测试套件以程序方式再次断言──

Chiến lược sử dụng ít hơn 12 bước để giải quyết các nhiệm vụ.

观察预算从未超出──

合法工具未触发任何关卡拒绝──(智能体从未编制被拒绝的工具名──)

Mỗi bước trên các dấu vết. Jsonl trong đó có đối tác vượt qua.

Prometheus 暴露结果包含 `tools_called_total{tool="read_file"}`条目和 `tool_latency_ms`Đúng là...

## 与路线 A 的其他部分组合(Làm thế nào điều này kết hợp với phần còn lại của Đường A)

Chương 25  Bài viết viết liên kết, Chương 26  Bài viết trong hộp, Chương 27  Bài viết trong khung đánh giá, Chương 28  Bài viết trong khung kiểm tra, Chương 29  Bài viết chứng minh chúng có thể được sử dụng như một hệ thống hợp tác. Từ đây mở rộng: sẽ định tính chiến lược thay đổi thành mô hình, sẽ kèm theo  thiết bị thay đổi thành nhiệm vụ kho thực, sẽ thay đổi JSONL 导出器 thành OTLP.

## 运行(Để chạy nó)

```bash
cd phases/19-capstone-projects/29-end-to-end-coding-task-demo
python3 code/main.py
npx tsx code/main.ts
python3 -m pytest code/tests/ -v
```

演示印逐步追踪、最终评估报告和 Prometheus 暴露文本,退出码为零──测试覆盖策略状态转换、合成工具调用触发关卡拒绝、附带设备端到端运行,以及步骤预算不变量(Invariant) 
