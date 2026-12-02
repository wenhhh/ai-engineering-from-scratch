# 通过换行分隔的标准输入输出传输 JSON-RPC 2.0(JSON-RPC 2.0 Over Newline-Delimited Stdio)

> 模型客户端和工具服务器之间通过标准输入输出(Standard Input/Output,studio) 传输 JSON-RPC──亲手实现一次,就能理解每层分机制的代价──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 13 阶段第 01–07 课、第 14 阶段第 01 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Trong tiêu chuẩn nhập và tiêu chuẩn ra, sử dụng các đường chia JSON cho JSON-RPC 2.0 分──
- 映射五个标准错码(-32700、-32600、-32601、-32602、-32603),并按正确语义对外报告──
- 区分请求(Yêu cầu) 响应(Tự trả lời) 通知) 通知) 通知) 及批处理 (Batch),不发明新信封字段──
- Mỗi hành trình độc lập là hiểu phân tích sai lầm, không ảnh hưởng đến dòng chảy phần còn lại của nội dung.
- Sử dụng io.BytesIO  cấu trúc tự kết thúc trình diễn, không cần khởi động quá trình

```figure
cf-jsonrpc-frames
```

## Tại sao JSON-RPC vẫn là hiệp định chung (Why JSON-RPC remains the lingua franca)

2026 năm lập trình thông minh (Coding Agent) một lần gặp gỡ có thể kết nối 12 máy chủ công cụ, mỗi là một quá trình độc lập hoặc một điểm cuối từ xa. Các định dạng truyền tải không thay đổi kể từ năm 2013. Các quy định của JSON-RPC 2.0 chỉ có hai trang. Nó có thể tiếp tục cho đến nay, vì thay thế.

本课构建 stdio 版本, sử dụng换行分隔 JSON──每个请求一行,每个响应一行,传输边界是 `\n`

## 传输结构(Tình hình dây)

共有四种信封(封面) cấu trúc: khách户端发送两种,服务器发送两种。

```mermaid
sequenceDiagram
    participant Client as 客户端 Client
    participant Server as 服务器 Server
    Client->>Server: 请求 {jsonrpc:"2.0", id:7, method:"foo", params:{...}}
    Server-->>Client: 成功 {jsonrpc:"2.0", id:7, result:{...}}
    Client->>Server: 通知 {jsonrpc:"2.0", method:"bar", params:{...}}（无 id）
    Note over Server: 不响应通知
    Client->>Server: 失败的请求
    Server-->>Client: 错误 {jsonrpc:"2.0", id:7 or null, error:{code, message, data?}}
```

通知没有 `id`, máy chủ phải trả lời. Nếu máy chủ trả lời thông báo, khách hàng không thể kết nối nó đến vị trí điều chỉnh.

批处理 được thực hiện bởi các đơn vị JSON bao gồm yêu cầu hoặc thông báo.

## 五个错误码 ((Lên năm mã lỗi)

```text
-32700  解析错误（Parse error）      无法解析 JSON
-32600  无效请求（Invalid Request） 信封结构错误
-32601  未找到方法（Method not found）
-32602  无效参数（Invalid params）
-32603  内部错误（Internal error）
```

-32000 đến -32099 số lỗi lưu lại cho lỗi được xác định bởi máy chủ, phần còn lại được xác định bởi ứng dụng.`data.exception`Trong vào một loại khác thường.

解析错误有一个特殊规则:响应中的 `id`Vì vậy`null`, vì yêu cầu phân tích không thể được thực hiện cho đến khi lấy các bước của các thẻ nhận dạng.

## 换行分与 BytesIO 演示(Newline framing và BytesIO demo)

传输层一次读取一行, tức là cho đến khi并包含 `\n` Nếu một đoạn không thể giải quyết, hãy viết ra `id: null`của -32700 响应并继续──流不会因此失效,下一行会重新独立解析──

本课将对 `io.BytesIO`包装为标准输入与标准输出──服务器读取请求直到文件结束(End of File,EOF), từng người viết出响应后返回,客户端再读回响应──不启动进程,也无需超时──由于 Python 的`io`接口提供相同 `.readline()`Với`.write()`契约,其传输行为与真实子进程管道一致.

## 方法分派(Phương pháp gửi)

传输层 không biết có phương pháp nào, mà giao cho các khung vận hành (Hành dụng) cung cấp các đối tượng có thể điều chỉnh `handler(method, params)`◊ xử lý hàm trả lại kết quả hoặc bỏ ra bất thường.

```text
MethodNotFound -> -32601
InvalidParams  -> -32602
其他异常       -> -32603，并在 data 中包含异常名称
```

传输层从不接触工具注册表,注册表位于处理函数后. 这正是所需的分层:传输层负责 JSON-RPC,注册表负责工具结构,分派器,分派器, 发送器,第 23 课) 将两者连接――

## 出错时的流行为(Stream behavior on errors)

```text
客户端写入                 服务器读取               服务器写入
---------------            -----------              -------------
{...有效请求...}            解析成功                 {...响应，id 匹配...}
{...损坏的 json...          解析失败                 {id:null, error: -32700}
{...有效请求...}            解析成功                 {...响应，id 匹配...}
{...缺少 method...}         信封无效                 {id:X, error: -32600}
```

损坏 của JSON 行、 mất tích `method`字段和处理函数异常都不会终结循环──传输层持续读取,直到 EOF──

## 通知与非对称流程 (Báo cáo và dòng chảy không đối xứng)

通知采用发送后不等回复(Fire-and-Forget) 方式──框架用它传递进度事件、取消信号和日志行──长时间运行工具通过通知流式发送状态更新,无需每条更新都往返确认──

本课实现一个出站通知辅助函数 `write_notification` máy chủ trong xử lý yêu cầu sử dụng nó để gửi tiến độ.

## 代码阅读指南(Làm thế nào để đọc mã)

`code/main.py`定义 `StdioTransport`、解析辅助函数(`parse_request`(■三写入辅助函数)`write_response``write_error``write_notification`) và phân đoạn`serve`                                                                                                                                                                                                                                                              

`code/tests/test_transport.py`覆盖五个错误码、通知(不写响应) 批处理(数组输入输出,跳过通知) 损坏的 JSON(报告解析错误后继续),以及处理函数在调用中写入通知的非对称流程──

## 进一步探索(Điều hơn nữa)

Lớp truyền tải này đã đủ hỗ trợ các khóa học tiếp theo. Lớp truyền tải sản xuất cũng sẽ tăng thêm ba khả năng: chuyển phát sau vẫn còn giữ liên kết ID liên quan;`id`已有作用, nhưng trong mạng cũng cần các nhãn theo dõi bên ngoài; 取消通道 (ví dụ: mang theo các nhãn trong xử lý) `$/cancelRequest`通知); nội dung loại thảo luận tay tay, để cùng một bộ kết nối có thể hỗ trợ JSON-RPC và có thể lưu chuyển HTTP (Streamable HTTP) 👇
