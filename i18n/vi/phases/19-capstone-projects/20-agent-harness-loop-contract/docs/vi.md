# 智能体运行框架循环契约(Tương đồng vòng lặp vận động viên)

> 运行框架(Harness)就是智能体,模型是协处理器(Coprocessor)。本课固定循环契约,让你能连接任何模型──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 13 第 01–07 课，阶段 14 第 01 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Các cơ quan thông minh trong cơ thể có thể được chuyển đổi rõ ràng.
- 实现十个生命周期子 (子) chủ đề, để người điều hành tiếp cận chiến lược, đo lường và cơ chế phòng thủ.
- 定义两个拉取点(Pull Point), vòng lặp trong đó sẽ kiểm soát交调者,并凭新输入恢复.
- 强制执行 từng phiên ngân sách(轮次、工具调用、实际运行时间),超限时不泄露部分状态──
- 输出 chứa mười một loại kiểu biến thể hóa dòng, để làm cho các giao diện và theo dõi không cần phải kiểm tra trực tiếp vòng quay là có thể đăng ký:

```figure
cf-loop-contract
```

## 框架视角 (The Frame)

无人值守运行四十轮的编码智能体不是聊天循环,而是状态机: người vận hành có thể chặn các节点, kiểm tra các bên của nó.

Trong bài học này, các nhà nghiên cứu đã tạo ra một số nghiên cứu về các vấn đề liên quan đến việc tạo ra một hệ thống quản lý và quản lý.

## 状态(Các quốc gia)

Loop có 6 trạng thái: 5 trạng thái hoạt động, 1 trạng thái kết thúc.

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> PLANNING: run(goal)
    PLANNING --> EXECUTING: 计划已提交
    EXECUTING --> AWAITING_TOOL: 需要 tool_call
    AWAITING_TOOL --> REFLECTING: 结果
    EXECUTING --> REFLECTING: no_tool 步骤完成
    REFLECTING --> EXECUTING: 下一步
    REFLECTING --> PLANNING: 重新规划
    REFLECTING --> DONE: goal_met
    PLANNING --> DONE: no_plan
    DONE --> [*]
```

`IDLE`Là lối vào hợp pháp duy nhất,`DONE`Là xuất khẩu hợp pháp duy nhất,`AWAITING_TOOL`Đó là trạng thái duy nhất mà nó sẽ giao dịch ra điểm.`on_pause`Không trạng thái: Khi ngân sách hết hạn hoặc khi yêu cầu đánh giá, nó sẽ bắt đầu từ trạng thái hoạt động tùy ý.

状态机具有确定性──给定相同事件日志,框架将重新进入相同状态──这让你重新放话调试,而不必再调试模型──

## 子主题(The Hook Topics)

子是操作人员介入循环的接口──框架触发十个主题,每个主题接受任意数次订阅者,并按注册顺序调用──订阅者可以修改载荷、抛出异常停止本轮,或返回哨兵值(Sentinel) nhảy qua bước tiếp theo──

```text
before_plan         after_plan
before_tool_call    after_tool_call
before_step         after_step
on_error
on_pause
on_budget_exceeded
on_complete
```

Đây là một trong những cấu trúc được sử dụng cho các công nghệ và các công nghệ khác nhau.`rm -rf`子 đặt `before_tool_call`, gửi OpenTelemetry theo dõi các đoạn của c đặt `after_step`, khôi phục lại các trò chuyện tạm dừng được đặt `on_pause`

## 拉取点(The Pull Points)

Chuyện có hai điểm giao quyền kiểm soát:`AWAITING_TOOL`, không có kết quả sẽ không thể tiến lên; thứ hai là`on_pause`, ngân sách đã hết hoặc 子 rõ ràng yêu cầu đánh giá nhân tạo khi触发.

拉取点不是异常,而是回归──调用者检查框架状态,获取框架请求的内容,再调用 `resume(payload)`, khung từ dừng ở tiếp tục. Đây là hình dạng tương tự như Python 生成器 (Python)  Generator (Python) `tools/call`, hàng hàng trên là các cuộc hỏi về công việc.

## 事件流(The Event Stream)

循环在契约规定的位置向类型化流追加事件──流仅追加(Append-Only), người đăng ký có thể từ bất kỳ chuyển động chuyển đổi số lượng重放──十一种已实现事件类型是:

- `session.start`:调用 `run(goal)`时输出 một lần
- `plan.draft`:规划器回归计划草稿时输出
- `plan.commit`: thảo luận đệ trình cho kế hoạch hoạt động sau xuất phát
- `step.start`: mỗi bước thực hiện bắt đầu khi xuất
- `step.end`: mỗi bước thực hiện kết thúc khi xuất
- `tool.call`: cần công cụ của bước hướng dẫn người dùng giao quyền kiểm soát khi xuất
- `tool.result`: 携工具结果恢复时输出
- `tool.error`: mang lỗi phục hồi, hoặc 子 ngừng sử dụng khi xuất
- `budget.warn`: đạt được giới hạn ngân sách khi xuất khẩu
- `session.pause`: chu kỳ do ngân sách hoặc thời gian tạm dừng và cho phép thời gian xuất khẩu
- `session.complete`: vòng đến`DONE`时输出 một lần

事件不重复子载荷──子是命令式 (命令式) 的,负责修改或停止;事件是观察式 (事件是观察式) 的,负责记录或发送──应将两者视为正交职责──

## 预算边界(Bộ tài khoản ngân sách)

会话携带三项限制:轮次数、工具调用数、实际运行秒数──每轮将轮次数加一,每工具调用将调用数加一──每状态转换都检查实际运行时间──任何限制达到时,循环触发`on_budget_exceeded`, Xuất khẩu`budget.warn`, rồi trong một lần kéo tiếp theo chuyển thành`IDLE`, với ngân sách quá giới hạn

预算 không phải là khẩn cấp dừng lại, mà là để làm ra ng lợi nhuận.

## 本课不做什么(Điều bài học này không làm)

本课不调用模型、不注册真实工具、不实现传输, đây là nội dung của bốn lớp tiếp theo.

`main.py`Trung tâm định tính lập trình viên là thay thế, trở lại cứng lập trình ba bước, trong đó hai bước cần kết quả công cụ.

## 如何阅读代码(Làm thế nào để đọc mã)

`HarnessLoop`là chủ thể, lưu trữ trạng thái, xúc tác, phát hiện.`Budget` hạn chế theo dõi,`Event`là loại hóa bao bì trên dòng,`HookRegistry`                                                                                                                                                                                                                                                              `_transition`là hàm thay đổi trạng thái duy nhất, vì vậy trạng thái không thay đổi

Từ đầu đến cuối đọc `main.py`, tái đọc`code/tests/test_loop.py`测试 cố định từng chuyển đổi với từng lần xúc tác của từng phần.

## 进一步探索(Điều hơn nữa)

Các hệ thống sản xuất khó khăn nhất không phải là máy trạng thái, mà là để thỏa thuận có thể thực hiện. Nó phải chịu được các quy trình nóng tải (Hot Reload)`before_tool_call`抛出异常──本课试演练这些失败模式──运行、破坏这些试试,并增加案例──

Next Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next post: Next: Next post: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next: Next
