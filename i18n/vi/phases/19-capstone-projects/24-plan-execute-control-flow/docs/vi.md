# 规划与执行控制流(Kế hoạch-Hành hành Quản lý dòng chảy)

> 无法应对失败的计划只是脚本――能够重新规划的脚本才是智能体――先构建重新规划器――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- sẽ biểu thị kế hoạch cho một danh sách các bước phân loại, để các nhà thực hiện có thể đánh giá tiến độ và kết quả.
- 按顺序执行步骤, và thất bại khi bị kiểm soát sẽ xử lý quyền trao trả lập trình viên.
- Từ hiện tại游标 (Cursor) tái lập kế hoạch, sẽ đặt lỗi trên, để phiên bản kế hoạch có cơ sở có thể dựa trên.
- Mỗi lần sửa đổi đều phát hành kế hoạch khác nhau, để làm thay đổi kế hoạch cho người dùng.
- 强制执行两项硬预算:步骤上限和重新规划次数上限.

```figure
cg-plan-replan
```

## 规划与执行,而非思维链(Kế hoạch và thực hiện, không phải chuỗi suy nghĩ)

思维链(Tói đầu tư) 智能体输出词元(Token),让循环猜测工具调用在哪里结束──规划和执行──规划和执行──规划和执行──计划是个运行框架──计划是运行框架──利用的数据;执行则是个框架将这些数据交给分派器处理──

Hệ thống được tạo thành từ hai phần: lập kế hoạch và thực hiện kế hoạch.

```text
1. 中止（Abort）   （返回失败，报告错误）
2. 跳过（Skip）    （将步骤标记为失败，继续执行其余步骤）
3. 重新规划（Replan）（将错误交给规划器，从游标位置获取新计划）
```

重新规划让脚本成为智能体──

## Bước 结构(Phương dạng Bước)

```text
Step
  id              : int           （在同一计划修订版内单调递增）
  tool_name       : str
  args            : dict
  expected_outcome: str           （规划器声明的成功条件）
  result          : Any | None
  error           : str | None
```

`expected_outcome`Một câu ngắn gọn mô tả, trình thực không bắt buộc kiểm tra. Nó có hai mục đích: tái lập trình viên sửa đổi kế hoạch đọc nó; sự kiện gửi nó, để trình theo dõi hiển thị.

## 规划器结构 (Phương pháp lập kế hoạch)

```python
def planner(goal: str, history: list[Step], last_error: str | None) -> list[Step]:
    ...
```

Đây là một hàm đơn giản.`goal`là mục tiêu người dùng;`history`là các bước đã được thực hiện, có kết quả và sai lầm;`last_error`首次调用时为 None,后续每次调用时为最近失败消息──规划器回归从当前游标开始的下一份计划──

规划器不知道执行器、重试或超时――它 chỉ chịu trách nhiệm tạo kế hoạch――

## 执行器(Đại hành)

执行器 là một cơ chế trạng thái nhỏ (State Machine) ⋅ mỗi bước thông qua phân phối máy vận hành, kết quả phân chia thành ba loại: thành công ⋅ tái lập kế hoạch thất bại ⋅ chết người ⋅ tái lập kế hoạch thất bại ⋅ tái lập kế hoạch thất bại ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập kế hoạch ⋅ tái lập`FAILED`Kết quả cuộc họp.

```mermaid
stateDiagram-v2
    [*] --> EXEC
    EXEC --> NEXT: 成功
    NEXT --> EXEC: n+1 < len(plan)
    NEXT --> DONE: n+1 == len(plan)
    EXEC --> REPLAN: 失败
    REPLAN --> EXEC: 新计划，replans_used < max_replans
    REPLAN --> FAILED: replans_used >= max_replans
    FAILED --> [*]
    DONE --> [*]
```

## 修订时的计划差异(Kế hoạch khác nhau về sửa đổi)

Sau thất bại, lập trình viên quay lại kế hoạch mới, trình thực hành được phát hành có chứa ba đoạn.`plan.diff`Sự kiện

```text
removed: 旧计划中存在、新计划中不存在的步骤标识列表
added  : 新计划中存在、旧计划中不存在的步骤标识列表
revised: tool_name 或 args 已改变的步骤标识列表
```

追踪器 hoặc user interface có thể cho xóa các bước thêm xóa đường, highlight新增步骤── trọng tâm không phải là khác biệt định dạng, mà là sửa đổi là sự kiện có thể nhìn thấy, không phải là viết lại lặng lẽ──

## 两项硬预算 ((Hai ngân sách, cả hai đều khó khăn)

`max_steps` giới hạn số lần thực hiện các bước tổng thể trong toàn bộ cuộc họp, bao gồm cả việc thực hiện sau khi tái lập kế hoạch, mặc định 12 lần, thử thất bại cũng được tính vào trong số đó. Một trong 5 bước kế hoạch thất bại cuối cùng đã tiêu tốn 5 lần thực hiện; nếu mỗi lần tái lập kế hoạch đều thử lại bước đó và tăng thêm 3 bước, và bước cuối cùng của phiên bản sửa đổi đầu tiên lại thất bại, số lượng sẽ đến lần thứ chín, phiên bản sửa đổi thứ hai cũng cần chạy lại 4 bước, tổng cộng 13 lần.`step_budget`Vì sao trả lại thất bại.

`max_replans`限制第一次计划后调调规划器的次数,默认五次. Đây là một hạn chế quan trọng hơn.

## 本课的确定性规划器 (Đối tượng định nghĩa trong bài học này)

本课不调用模型,而是提供一个根据`last_error`选择计划的确定性规划器 (Deterministic Planner)

```text
last_error is None    -> 输出四步计划
last_error 匹配 X     -> 输出绕过 X 的三步计划
last_error 匹配 Y     -> 输出有序放弃的两步计划
其他情况              -> 返回 []（表示无可重新规划的内容）
```

Đây là đủ để làm cho mỗi bài chuyển đổi của máy thi hành: thành công, tái lập kế hoạch một lần, tái lập kế hoạch hai lần, tái lập kế hoạch ngân sách hết và kế hoạch ngân sách hết.

## 结果结构(Phương thức kết quả)

```text
SessionResult
  status      : "completed" | "failed"
  reason      : str     ("goal_met" | "step_budget" | "replan_budget" | "no_plan")
  history     : list[Step]
  revisions   : list[PlanDiff]
  events      : list[Event]
```

Các vòng lặp khung của lớp 20 có thể trực tiếp đọc kết quả này. Các bộ phân phối của lớp 23 thực hiện từng bước, các tham số của các bước đăng ký của lớp 21, các tầng truyền của lớp 22 có thể thông qua JSON-RPC để phơi bày toàn bộ quy trình cho khách hàng mô hình.

## 代码阅读指南(Làm thế nào để đọc mã)

`code/main.py`定义 `PlanExecuteAgent``Step``PlanDiff``SessionResult`及确定性规划器──执行器是单个 `run(goal)`方法, trở lại `SessionResult`◊ kế hoạch khác nhau thông qua các bước đánh giá và`(tool_name, args)`元组计算。

`code/tests/test_agent.py`覆盖线性成功、 kế hoạch trong quá trình thất bại sau khi tái lập kế hoạch một lần、 tái lập kế hoạch ngân sách mất hết và trả lại `failed:replan_budget`、 bước ngân sách hết, cũng như hình thức khác nhau trong kế hoạch

## 进一步探索(Điều hơn nữa)

接入真实模型后,你可能需要两项扩展──第一,部分计划缓存──部分计划缓存──部分计划缓存──:六步计划的前三步成功后才失败时,不应重新执行前三步──执行器已经保留历史,规划器只需读取──第二,并行分支(:当前执行器严格顺序执行;若规划器输出独立分支(使用`gather_step`Không`next_step`), có thể thông qua phân phát máy và phát hành hai công cụ调用.

Hai việc mở rộng sẽ làm tăng sự phức tạp thực tế. Việc thêm vào sau khi xác định hành vi của các trình thực hiện trực tuyến sẽ dễ dàng hơn.
