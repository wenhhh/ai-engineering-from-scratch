# 函数调用分派器(Function Call Dispatcher)

> 分派器(Dispatcher) chịu trách nhiệm cho mỗi cam kết thực hiện:超时、重试、去重、错误映射,统一在这一层处理──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Để xử lý các hàm thêm vào các biến thể, trả về lỗi kiểu hóa, thay vì gắn vào vòng lặp.
- 实现带动 (Jitter) và số lần cố gắng lớn nhất (Exponential Backoff)
- Sử dụng 等键                                                                                                                                                                                                                                                            
- 将处理函数异常和传输故障映射到运行框架循环已理解的统一错误信封 (错误封) 
- Sử dụng并发上限约束并行分派, ngăn chặn bốn mươi công cụ调用扇出

```figure
cf-dispatch-retry
```

## 分派器所在的位置(Trong vị trí của người vận chuyển)

Nó nằm trong vòng vòng vòng hệ thống vận hành (Harmness Loop,第 20 课) với vòng đăng ký công cụ (Tool Registry,第 21 课) 之间──传输层 (传输层) 第 22 课) 

```mermaid
flowchart TD
    loop[运行框架循环]
    disp[分派器]
    reg[工具注册表]
    handler[处理函数]
    loop --> disp
    disp -->|获取 name| reg
    disp -->|校验 args| reg
    disp -->|asyncio.wait_for 处理函数 args timeout| handler
    handler -->|成功| disp
    handler -->|TimeoutError：重试或失败| disp
    handler -->|Exception：映射为错误码| disp
    disp -->|Ok 结果或 DispatchError| loop
```

Chỉ có phân phái viên biết kế hoạch, thử nghiệm lại và tương tự; vòng, đăng ký và xử lý đều không biết.

## 超时(Tất dụng thời gian)

Mỗi công cụ đều có thời gian qua, trong hồ sơ đăng ký.`timeout_ms`携带──如果框架为某次调用传入覆盖值,分派器就采用该值──我们使用 `asyncio.wait_for`△超时时, xử lý hàm nhiệm vụ được hủy bỏ, phân phái器 trở lại `DispatchError(kind="timeout")`

Đối với các công cụ không giống như vậy, quá thời gian không phải là lỗi có thể thử lại.`db.write`Có thể đã nộp, cũng có thể không; 重试可能重复写入──分派器遵循注册表记录中的 `idempotent`标志:等工具重试,非等工具不重试──

## 指数退避重试 (được rút tiền với số dư tăng trưởng)

Cố gắng nhiều nhất ba lần, quay lại tăng trưởng theo chỉ số và có động lực.

```text
第 1 次尝试 -> 延迟 0
第 2 次尝试 -> 延迟 0.1s * (1 + random[0..0.5])
第 3 次尝试 -> 延迟 0.4s * (1 + random[0..0.5])
```

Chỉ có`timeout`和 `transient`错误会重试――`schema``not_found`Hoặc`internal`错误不重试――模式错误是确定性的,重试不会改变结果, chỉ tiêu tốn ngân sách――

重试循环遵循框架传入的预算. Nếu số lần dùng của người dùng còn lại là 0, phân phối máy trong lần thử đầu tiên nhanh chóng thất bại, quay lại.`kind="budget_exceeded"`

## 等键去重(Deput key của quyền tự do)

Việc đầu tiên được thực hiện trong 4.9 giây, nhưng không vượt quá thời gian; khi đó hai yêu cầu cạnh tranh cùng một cuối. Nếu công cụ là`payments.charge`, sẽ trả hai lần.

分派器接受可选的 `idempotency_key`◊ Nếu调用 đến khi đến cùng với khóa调用 vẫn đang trong quá trình xử lý, phân phát máy chờ đợi đối tượng trong tương lai đã có (được xử lý trong tương lai) và quay lại kết quả.

键由调用者负责──框架根据规划器生成:`f"{step_id}:{tool_name}:{hash(args)}"`❖ phân派器 không tự tạo ra các chìa khóa, bởi vì chỉ bằng các tham số tạo ra các chìa khóa, sẽ làm cho hai ngôn ngữ khác nhau được调用 trông giống nhau.

## 错误信封 (trình lỗi)

分派失败统一返回以下结构──

```text
DispatchError
  kind        : "timeout" | "transient" | "schema" | "not_found" | "internal" | "budget_exceeded"
  message     : str
  attempts    : int
  jsonrpc_code: int   （-32601、-32602、-32603 之一）
```

框架循环将 `kind`映射到下一状态──`schema`Với`not_found` vào `on_error`并触发 tái lập kế hoạch;`timeout`Với`transient` vào `on_error`, liệu việc tái lập kế hoạch có phụ thuộc vào số lần thử;`budget_exceeded`触发 `on_budget_exceeded`

## 扇出的并发上限(Giới hạn tiền tệ trên fan-out)

`gather(*calls)`Đồng thời vận hành tất cả các quy trình.

分派器通过信号量(Semaphore)约束 `gather`,默认并发上限为八──每调用分派前获取信号量,完成后释放──调用者看的输出结构与 `gather`Một chiều, nhưng thực tế điều chỉnh có giới hạn trên.

## 单次调用流程(Triệu lượng cho một cuộc gọi)

```mermaid
flowchart TD
    start([调用者：dispatch name, args, opts])
    validate[registry.validate name, args]
    schema_err[DispatchError kind=schema]
    idem_check{命中幂等缓存？}
    in_flight[等待已有 future]
    cached[返回缓存结果]
    attempt[asyncio.wait_for handler args, timeout]
    success[缓存并返回结果]
    timeout_branch{TimeoutError 且 idempotent？}
    retry[退避后重试]
    fail[DispatchError]
    transient_branch{发生 TransientError？}
    other[将 Exception 映射为 kind，不重试]
    exhausted[DispatchError]

    start --> validate
    validate -->|错误| schema_err
    validate -->|通过| idem_check
    idem_check -->|命中处理中调用| in_flight
    idem_check -->|命中近期结果| cached
    idem_check -->|未命中| attempt
    attempt --> success
    attempt --> timeout_branch
    timeout_branch -->|是| retry
    timeout_branch -->|否| fail
    attempt --> transient_branch
    transient_branch -->|是，仍有尝试次数| retry
    transient_branch -->|次数耗尽| exhausted
    attempt --> other
    retry --> attempt
```

## 代码阅读指南(Làm thế nào để đọc mã)

`code/main.py`定义 `Dispatcher``DispatchError`和 `TransientError`❖ cấu trúc phân phát 时传入注册表,异步 `dispatch(name, args, ...)`Đó là lối vào duy nhất.`_run_with_retries`内直接使用 `asyncio.wait_for`Vì mỗi lần cố gắng đặt quá thời gian.`gather_bounded(calls)`按并发上限运行多个分派调用──

`code/tests/test_dispatcher.py`覆盖超时触发、瞬时错误重试、模式错误不重试、等重重(các hàm cùng chia sẻ được sử dụng để thực hiện hàm xử lý một lần), cũng như hạn chế được số lượng tín hiệu thực tế)

测试使用 `asyncio.sleep(0)`Và dựa trên`Counter`Các hàm xử lý xác định, do đó có thể kết thúc trong vài giây, không phụ thuộc vào thời gian thực.

## 进一步探索(Điều hơn nữa)

sinh sản phân phối máy thường tăng hai khả năng. Thứ nhất, trong mỗi trạng thái chuyển đổi, ghi lại cấu trúc日志: lưu lượng các sự kiện trong chu kỳ đã có những loại thông tin này, nhưng phân phối máy cũng nên gửi.`dispatch.attempt`和 `dispatch.retry`事件──第二,断器(Circuit Breaker): thời gian cửa sổ内失败 N 次后,工具进入冷却期,分派直接返回 `kind="circuit_open"`, không còn cố gắng xử lý hàm. Cả hai đều có thể được lắp đặt trên các bộ phân phối hiện tại.

Chương 24 课将分派器接入规划与执行 (Plan-and-Execute) 智能体,让你看四组件协同运转――
