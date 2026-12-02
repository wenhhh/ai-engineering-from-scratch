# 模型上下文协议(Model Context Protocol,MCP)

> MCP cho AI  chủ nhà (Host) cung cấp một hiệp định, để tìm thấy và sử dụng các công cụ, tài nguyên và lời khuyên.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分 MCP 宿主、客户端(Client)、服务器(Server)、传输方式(Transport)和服务器原语(Server Primitive)。
-  cấu trúc chứa MCP 2026-07-28 yêu cầu dữ liệu JSON-RPC
- Sử dụng `server/discover`检查版本、身份与能力──
- Từ các công cụ, nguồn lực và lời khuyên từ trở lại với các kết quả có loại và lưu trữ thông tin rõ ràng.
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- Để chọn tình trạng an toàn của máy chủ, biên giới truyền tải và phê duyệt.

## 问题(Vấn đề)

Các ứng dụng của bạn cần các tính năng truy vấn cơ sở dữ liệu, hoạt động lịch sử và đọc tài liệu. Nếu không có thỏa thuận chia sẻ, mỗi máy chủ AI phải viết các mã hóa được xác định cho các khả năng này.

MCP đã thu nhỏ lại mô hình kết hợp này. Các máy chủ phát hành tiêu chuẩn giao diện JSON-RPC. Các khách hàng phù hợp với giao thức có thể tìm thấy giao diện này, hiển thị nó cho mô hình hoặc người dùng, sử dụng nó và giải thích kết quả, nhưng không cần phải viết bộ điều chỉnh cho một máy chủ cụ thể.

Có một ranh giới quan trọng dễ bị bỏ qua: MCP  tiêu chuẩn hóa là giao tiếp. Nó không quyết định mô hình nên sử dụng các công cụ nào, sẽ không làm cho nội dung không đáng tin cậy trở nên an toàn, cũng không sẽ biến yêu cầu không trạng thái thành trạng thái ứng dụng lâu dài. Những quyết định này vẫn thuộc về chủ nhà và máy chủ của bạn.

## 概念(The Concept)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(Ba bộ máy chủ nguyên thủy)

1. **工具（Tools）**Đây là động tác có thể được调用. Mỗi công cụ đều có tên gọi, mô tả, quy trình JSON.
2. **资源（Resources）**                                                                                                                                                                                                                                                              
3. **提示词（Prompts）**là một mẫu có thể sử dụng được của chủ nhà có thể hiển thị cho người dùng.

宿主就是 AI 应用―― một MCP 客户端 trong host host và một máy chủ通信――传输层 giữa hai người mang theo JSON-RPC 消息――

### 无状态请求取代握手(Các yêu cầu không có quốc tịch thay thế cú tay)

MCP 2026-07-28 移除了 `initialize`和 `notifications/initialized`, cũng chuyển giao giao ước cấp lớp hội thoại (Session) ⋅ mỗi yêu cầu đều ở `params._meta`Trong bài viết này, bạn có thể giải thích:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {
        "name": "lesson-client",
        "version": "1.0.0"
      }
    }
  }
}
```

协议版本和客户端能力是必需项, đề nghị đồng thời cung cấp danh tính khách hàng.`_meta`、缺少必需字段或必需字段类型错误,都属于格式错误,返回无效参数(Invalid Params,`-32602`││ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │`UnsupportedProtocolVersionError`(`-32022`(■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■

Không trạng thái không có nghĩa là ứng dụng không thể duy trì trạng thái, mà nói rằng trạng thái không thể ẩn trong MCP  kết nối hoặc `Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄 (Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每个请求仍必须检查授权──

### 发现与版本选择(Khám phá và lựa chọn phiên bản)

Mỗi máy chủ hiện đại đều được thực hiện.`server/discover`, kết quả công bố được hỗ trợ phiên bản, năng lực và chức năng máy chủ:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {},
      "resources": {},
      "prompts": {}
    },
    "ttlMs": 3600000,
    "cacheScope": "public",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "demo-server",
        "version": "1.0.0"
      }
    }
  }
}
```

客户端 có thể trực tiếp sử dụng các phương pháp khác và xử lý lỗi phiên bản, nhưng phát hiện ra rằng các hoạt động làm cho khả năng hiển thị và lựa chọn phiên bản trở nên rõ ràng.`-32022`của `UnsupportedProtocolVersionError`△其数据包含服务器修订版本数组 `supported`, và phiên bản sửa đổi bị từ chối`requested`

Trong tiêu chuẩn输入输出(studio)传输上,兼容两个时代的客户端使用 `server/discover`探测──发现结果,或可识别的现代错误(例如 `UnsupportedProtocolVersionError`), tất cả cho thấy đây là máy chủ hiện đại. Đối với những lỗi không thể nhận ra được về phản ứng của các giao thức hiện đại, cho phép quay trở lại vào năm 2025-11-25 của `initialize`流程──旧版行为属于兼容代码,而非现代协议的默认路径──

### 显式结果(Phản ứng rõ ràng)

2026-07-28 Mỗi kết quả của hiệp định cốt lõi đều có .`resultType`- Có thể là:

- `complete`表示操作已完成.
- `input_required`表示服务器需要通过多轮往返请求(Multi Round-Trip Requests)模式进行一次往返──核心服务器只能从`tools/call``resources/read`Hoặc`prompts/get`Trở lại nó.

对于省略 `resultType`Kết quả của phiên bản cũ, khách hàng phải xem như đã hoàn thành.

 máy chủ nên trong mỗi kết quả `_meta`Trong chứa`io.modelcontextprotocol/serverInfo` Sự xác định này được khai báo bởi máy chủ, được sử dụng để hiển thị, ghi chép và kiểm tra, chứ không phải là quyết định an ninh.

列表和读取结果还携带 `ttlMs`Với`cacheScope`❖ Định nghĩa`tools/list`排序配合新鲜度提示, giúp khách hàng có thể tìm thấy kết quả an toàn,并提高提示词缓存(Prompt Cache) 稳定性.`cacheScope: public`允许共享缓存;`private`Sẽ sử dụng phạm vi hạn chế trong việc sử dụng trên văn bản bên dưới.

### 线上消息格式与传输 (Phương thức và vận chuyển)

MCP  thông qua stdio hoặc có thể流式 HTTP(Streamable HTTP)传输 JSON-RPC 2.0。

- Xin chứa`jsonrpc``id``method`和 `params`
- 响应包含匹配 `id`, và`result`Hoặc`error`
- 通知(Sự thông báo) không có `id`, cũng không mong đợi phản ứng.

现代 Streamable HTTP 暴露一个接受 POST的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON对象,或一个限于该请求、以最终响应结束的服务器发送事件(Server-Sent Events,SSE)流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立的MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`Hoặc`Last-Event-ID`重放(Replay)。长时间持续的变更通知使用 `subscriptions/listen`POST,được đáp ứng như SSE 流 giữ mở.

### 无需服务器主动发起请求的客户端输入(Client input mà không cần các yêu cầu do máy chủ khởi động)

旧修订版允许服务器通过流发送 `sampling/createMessage``roots/list`Hoặc`elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会回归`resultType: input_required`,并至少包含`inputRequests`Hoặc`requestState`Một trong số đó:                                                                                                                                                                                                                                                                                                                         `inputResponses`重试原方法; nếu cung cấp `requestState`,则原样回传其值──如果没有`inputRequests`, thử lại khi còn `inputResponses`

根目录(roots)、采样(Sampling) 和日志(Logging) chức năng vẫn còn được sử dụng, nhưng đã bị bỏ qua, vì vậy mới thực hiện không nên sử dụng chúng──现有 Roots或 Sampling 请求在 MRTR 的 `inputRequests`Trong khi đó, các nhà cung cấp dịch vụ đã được đưa ra để phân phối các dịch vụ và các dịch vụ khác nhau.

```figure
mcp-nxm-collapse
```

## 动手构建(Xây dựng nó)

### 第 1 步:注册服务器接口(đăng ký một bề mặt máy chủ)

Mặc dù yêu cầu hợp đồng đã thay đổi, đăng ký vẫn rất đơn giản:

```python
server = MCPServer("demo-server")

@server.tool(
    "add",
    "Add two integers.",
    {
        "type": "object",
        "properties": {
            "a": {"type": "integer"},
            "b": {"type": "integer"}
        },
        "required": ["a", "b"]
    }
)
def add(a: int, b: int) -> dict:
    return {"sum": a + b}
```

随课程 cung cấp `code/main.py`实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (封面), thay vì chuyển giao giao thức xử lý cho SDK――

### 第 2 步:为每个请求附加元数据(chính kèm metadata với mỗi yêu cầu)

```python
def request(method, params=None):
    body_params = dict(params or {})
    body_params["_meta"] = {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
            "name": "demo-client",
            "version": "1.0.0"
        }
    }
    return {
        "jsonrpc": "2.0",
        "id": 1,
        "method": method,
        "params": body_params
    }
```

Đừng chỉ đặt dữ liệu này trong các đối tượng kết nối.

### 第 3 步:可在列举前执行发现 (có thể chọn lựa khám phá trước khi đưa vào danh sách)

调用 `server/discover`, chọn được hỗ trợ phiên bản, tái sử dụng `tools/list` Nếu bạn đã biết phiên bản并能处理 `-32022`, cũng có thể trực tiếp điều chỉnh `tools/list`

演示按名称排序返回工具列表,并附加 `ttlMs``cacheScope``resultType`和服务器身份──工具调回已完成且不可缓存的结果, vì sản xuất của nó có thể phụ thuộc vào trạng thái hiện tại──

### 第 4 步:将同一请求映射到HTTP(map cùng một yêu cầu đến HTTP)

远程 `tools/call`POST 包含与 JSON-RPC 请求体对应的请求头:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`Các yêu cầu phải được thực hiện`_meta`Trong phiên bản phù hợp. Mỗi JSON-RPC yêu cầu đều phải chứa.`Mcp-Method`, và với`method`Một致―― chỉ có `tools/call``resources/read`和 `prompts/get`需要 `Mcp-Name`, giá trị của nó phải phân biệt tên gọi công cụ phù hợp, nguồn URI hoặc lời khuyên từ danh hiệu.`-32020`của `HeaderMismatch`

### 第5 步: Trong tình trạng giao ước thực hiện các biện pháp an ninh

- Đối với mỗi HTTP yêu cầu học tập quyền và khán giả (khán giả)
- Để kết nối máy chủ địa phương với máy chủ địa phương, và được phát trực tuyến HTTP trên các trường học `Origin`
- Để sửa đổi trạng thái của công cụ đánh dấu `destructiveHint: true`,并 yêu cầu chủ nhà phê duyệt.
- 显式传递目录和文件范围, không phụ thuộc vào Roots đã bị bỏ qua
- Việc xuất khẩu tài nguyên và công cụ được coi là dữ liệu không thể tin cậy.
- Sử dụng stdio 时,将标准输出(stdout) chuyên dùng cho JSON-RPC;

## 使用方法( Sử dụng nó)

Trong sổ sách học tập:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

Đầu tiên, báo cáo đã phát hiện ra phiên bản thỏa thuận`2026-07-28`của `demo-server` rồi kiểm tra `MCPClient.request`Nó sẽ được xây dựng lại mỗi lần.`_meta`❖ Di chuyển dữ liệu của một yêu cầu, máy chủ quan sát từ chối nó.

## 交付成果(Ship It)

`outputs/skill-mcp-server-designer.md`Chuyển đổi lĩnh vực kinh doanh thành MCP không trạng thái 设计;; Its acceptance requirements have detected results; theo yêu cầu của dữ liệu chiến lược; theo thứ tự xác định và chứa danh sách thông tin lưu trữ; rõ ràng trạng thái câu lệnh; chuyển giao yêu cầu đầu; ủy quyền và phê duyệt quy tắc;.

## Continue deep into MCP(Continue the MCP Deep Dive)

本课介绍协议模型――阶段 13 sẽ phân chia bốn biên giới sản xuất thành các khóa học xây dựng và kiểm tra độc lập:

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)Bao gồm các mô hình nhập khẩu đóng, nội dung cấu trúc, đường dẫn dữ liệu, không minh bạch phân trang, bổ sung quyền, cũng như sự khác biệt giữa các sai lầm trong lĩnh vực giao thức và công cụ.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(Idepotency)、背压(Backpressure)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、产品来源、不可变版本固定、运行时漂移、Registry 状态、准入证据和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)涵盖黄金样本与反例通信记录"",严格区分协议版本时代"",SDK 差异测试"",代理证"",脱敏"",健康门和发布回滚"",

Khi máy chủ sẽ vượt qua nhóm hoặc giới hạn tin tưởng, vui lòng theo thứ tự học các khóa học này. Chúng sẽ cùng nhau đạt mục tiêu từ cách thức để có thể tiến bộ công việc đến thỏa thuận để giữ an toàn và có thể chẩn đoán trong suốt quá trình triển khai.

## 练习(Các bài tập)

1. 添加 `subtract`工具, xác nhận `tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(Params không hiệu quả,`-32602`(■) Chuyển lại hình thức chính xác nhưng không được hỗ trợ phiên bản `2025-11-25`,验证 trở lại `-32022`, xác nhận `requested`回传该修订版本,并从 `supported`中选择版本──
3. Để tạo thêm các máy chủ tạo `draftId`, sau đó yêu cầu cập nhật hoạt động phải mang theo các tham số này. Giải thích tại sao đây là trạng thái ứng dụng, chứ không phải là thỏa thuận.
4. Từ cần xác nhận người dùng của công cụ trở lại `input_required`❖ Sử dụng ID mới ∞`inputResponses`条目和原样 `requestState`重试原调用, đừng tự tạo máy chủ đến khách hàng của JSON-RPC 
5. 勾勒兼容两个时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应, chỉ cho phép quay trở lại khi có lỗi không thể nhận ra hoặc quá thời gian `initialize`

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 模型上下文协议（MCP） | “LLM 的工具协议” | 用于服务器发现、工具、资源、提示词和扩展的 JSON-RPC 协议 |
| 宿主（Host） | “AI 应用” | 拥有模型和 UI，并挂载一个或多个 MCP 客户端 |
| 客户端（Client） | “连接器” | 代表宿主使用 MCP 与一个服务器通信 |
| 无状态 MCP（Stateless MCP） | “没有会话” | 每个请求携带版本和能力；协议状态不以连接为键保存 |
| `server/discover` | “能力探测” | 公布版本、能力和身份的必需服务器方法 |
| `resultType` | “结果状态” | 将结果标记为 `complete` 或 `input_required` |
| 状态句柄（State handle） | “工作流 ID” | 服务器生成、作为普通参数传递的应用标识符 |
| 可流式 HTTP（Streamable HTTP） | “远程传输” | 一个 POST 端点，返回 JSON 或限定于请求的 SSE 响应 |
| 多轮往返请求（MRTR） | “询问并重试” | 将输入请求嵌入结果，然后重试原操作 |

## 延伸阅读(Vì tiếp tục đọc)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
