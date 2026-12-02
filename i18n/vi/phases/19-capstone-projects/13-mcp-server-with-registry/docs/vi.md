# 综合实践 13:带注册中心与治理的无状态 MCP 服务器(Stateless MCP Server với đăng ký và quản lý)

> Mô hình Context Protocol (MCP) không phải là một quá trình máy chủ, mà là một chuỗi các thỏa thuận: có thể phát hành dữ liệu, thực hiện phát hiện, không trạng thái yêu cầu đóng gói, ủy quyền, chiến lược, kiểm toán, và chứng chỉ triển khai.

**Type:** Capstone
**Languages:** Python 和 TypeScript 参考模型；生产实现可用任意语言
**Prerequisites:** 阶段 11、阶段 13、阶段 14、阶段 17 和阶段 18
**必修 MCP 深入课程（Required MCP deep dives）:** [第 28 课：工具契约](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)[第 29 课：可靠性](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)[第 30 课：注册中心供应链](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)[第 31 课：一致性运维](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)
**目标协议（Protocol target）:**MCP `2026-07-28`
**Time:** 约 25 小时

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现无状态 MCP 请求与结果封装 封装 封面)
- 将注册中心 (注册中心) 元数据与实时协议发现分离──
- 构建确定性、考虑缓存的工具发现──
- Đối với mỗi công cụ, sử dụng các chiến lược chấp thuận và hạn chế quyền lực của người phát hành bắt buộc.
- 部署不依赖会话亲和性 (Sessions Affinity) của có thể chạy HTTP (Streamable HTTP)
- Trong thực tế truyền tải, ủy quyền, chiến lược, trung tâm đăng ký và kiểm toán biên giới chứng minh hành vi.

## 必修 MCP 前置路径(Mục thiết MCP Đường dẫn bắt buộc)

Trong việc thực hành tổng thể này xem như sản xuất đã sẵn sàng trước, theo thứ tự hoàn thành liên kết trong bốn giai đoạn 13  Khóa học:

1. [第 28 课](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)定义 máy chủ phải được lộ ra các công cụ, mô hình, nội dung, phân trang, bổ sung, đường dẫn và sai lầm.
2. [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)定义取消竞态、截止时间、等性(Tự do)、背压(các áp lực)、重试与重连行为──
3. [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)定义命名空间、来源(Provenance)、准入固定信息(Admission Pin)、注册中心状态、漂移、台账与回滚证券。
4. [第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)定义黄金与负例交互记录(Transcript) 严格版本时代划分、SDK 差分检查、代理证据、脱敏、健康状与发布关卡──

本综合实践集成这些交付物, thay vì sử dụng một SDK theo một cách bình thường 测试替代它们──

## 问题(Vấn đề)

Ứng dụng trong nền tảng cần chỉ đọc các công cụ dữ liệu và một số ít các công cụ thay đổi trạng thái. Người phát triển phải có thể tìm thấy máy chủ, hiểu cách kết nối, kiểm tra khả năng hiện tại của nó, và chỉ sử dụng các hoạt động được phép sử dụng.

难点不是注册函数,而是保持六种不同事实一致:

1. `server.json`Nói rõ máy chủ có thể được cài đặt ở đâu, hoặc qua đâu truy cập.
2. `server/discover`Nói rõ hiện tại vận hành quy trình hỗ trợ gì.
3. Mỗi yêu cầu tuyên bố được sử dụng giao thức sửa đổi phiên bản và khả năng khách hàng.
4. 授权(Vì quyền) 将调用者绑定到正确签发者(发行者)、资源与权限范围(Scope)。
5. 策略 (Politics) quyết định liệu hoạt động cụ thể này có thể được thực hiện hay không.
6. 审计 chứng chỉ ghi lại nội dung xuyên biên giới, và không tiết lộ chìa khóa hoặc tải trọng nhạy cảm.

Bất kỳ chuyển động nào cũng có thể dẫn đến nền tảng được liệt kê các máy chủ không thể truy cập, không phù hợp với khách hàng, chấp nhận lệnh phát hành cho một nguồn khác, hoặc không được dự đoán kiểm tra và phát hiện các hoạt động phá hoại.

## 两层发现 (Hai lớp khám phá)

Trung tâm đăng ký và máy chủ MCP trả lời các câu hỏi khác nhau.

| 层 | 契约 | 回答的问题 |
|---|---|---|
| 发布（Publication） | `server.json` 与注册中心 API | 这是什么服务器，其软件包或远程端点在哪里，如何配置？ |
| 运行时（Runtime） | `server/discover` | 此进程支持哪些协议版本、能力、扩展和服务器身份？ |

官方注册中心使用带版本的 `server.json`模式──远程条目 có thể xác định Streamable HTTP URL:

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/internal-readonly",
  "title": "Internal Read-Only Tools",
  "description": "Read-only incident and data lookup tools.",
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://mcp.internal.example.com/readonly"
    }
  ]
}
```

Đăng ký Trung tâm phương thức phiên bản với MCP 协议 sửa đổi phiên bản độc lập với nhau. Không để phù hợp với nhau mà thay đổi ngày viết.

模式有效不证明命名空间所有权──经验证拥有 `example.com`của nhà phát hành sử dụng ngược tên miền`com.example/*`或其子命名空间──注册中心认证流程证明该所有权──域名标签保持通常顺序会指向另一个命名空间──

标准库模型中的 `validate_registry_document`Có ý chỉ thực hiện một phần của việc kiểm tra thiết bị từ xa.`name``description``version`字段,可选 `title`, tên và độ dài đã được phát hành, hình thức phiên bản cụ thể, cũng như mỗi `streamable-http`Hoặc`sse`远程条目的 HTTP(S) URL 格式──它还要求非空 `remotes`列表,因为本综合实践始终实时探测远程服务──`validate_publisher_namespace`单独检查名称是否匹配已验证发行人域名,`validate_runtime_alignment`Sẽ phát hành tên và phiên bản với thời gian thực`serverInfo`比较──官方模式也支持仅软件包记录及更多远程字段── trước khi phát hành, phải sử dụng phiên bản cố định của Sơ đồ JSON chính thức hoặc `mcp-publisher`验证 toàn bộ tài liệu; đừng gọi tập hợp không phụ thuộc này là mô hình hoàn chỉnh 验证。

服务器 phải được thực hiện `server/discover`; khách hàng có thể trước các phương pháp khác điều chỉnh nó.

```json
{
  "resultType": "complete",
  "supportedVersions": ["2026-07-28"],
  "capabilities": {
    "tools": {
      "listChanged": false
    }
  },
  "_meta": {
    "io.modelcontextprotocol/serverInfo": {
      "name": "com.example/internal-readonly",
      "version": "1.0.0"
    }
  },
  "ttlMs": 3600000,
  "cacheScope": "public"
}
```

Các danh mục riêng có thể chỉ số quyền sở hữu, đánh giá hoặc dữ liệu chu kỳ đời, nhưng không thể tự tạo ra dữ liệu này cho MCP  truyền tải`server.json`根字段── tổ chức chiến lược nên tồn tại trên đăng ký bên cạnh.`_meta.io.modelcontextprotocol.registry/publisher-provided`扩展,并遵守 4 KB 上限──

## 无状态 MCP 核心(Stateless MCP Core)

MCP 修订版 `2026-07-28`移除协议会话和 `initialize`- `notifications/initialized`握手(Handshake), cũng chuyển除了 `Mcp-Session-Id`

Mỗi yêu cầu đều ở trong`params._meta`Trung携带协议上下文:

```json
{
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": {
    "name": "internal-platform-client",
    "version": "1.0.0"
  }
}
```

版本与能力是请求事实,而不是连接事实―― tải trọng cân bằng器 (Load Balancer) có thể sẽ liên tục yêu cầu được gửi đến các bản khác nhau, vì任一副本都能根据消息本身验证请求――

Kết quả thường bao gồm`resultType: "complete"` máy chủ nên trong mỗi kết quả `_meta.io.modelcontextprotocol/serverInfo`中放入身份──协议版本缺失或不是字符串, thuộc về không hiệu quả参数 `-32602` Chỉ khi cung cấp các chữ cái không được hỗ trợ khi sử dụng sai lầm `-32022`, dữ liệu của nó phải được thực hiện`{"supported": ["2026-07-28"], "requested": "..."}`

### 可缓存发现(Cachable Discovery)

 Đối với cùng một tập hợp dụng cụ,`tools/list`必须具有确定性──结果包含:

- `ttlMs`, cho khách hàng mới mẻ của các thông tin;
- `cacheScope`,取值为`public`Hoặc`private`-
- 稳定的工具顺序, làm cho cùng danh sách có thể sử dụng lại提示词缓存;
- `resultType: "complete"`和 máy chủ danh tính dữ liệu:

个用户授权 thường nên được tạo ra `cacheScope: "private"`Không nên đưa các công cụ độc quyền của người dùng vào lưu trữ công cộng chung.

## 可流式 HTTP(Streamable HTTP)

网络服务器暴露一个接收 POST 的 MCP端点──每条 JSON-RPC 请求或通知每个使用一次 POST──

对于请求,服务器返回一个JSON对象或仅限于请求的服务器发送事件(Server-Send Events,SSE)流──长连接 `subscriptions/listen`Xin hãy mang theo thông báo thay đổi của đăng ký chủ động.`Last-Event-ID`Trả lại

Mỗi yêu cầu bao gồm:

- `MCP-Protocol-Version`, phù hợp với dữ liệu yêu cầu;
- `Mcp-Method`, phù hợp với phương pháp JSON-RPC;
- `Mcp-Name`, dùng để `tools/call``resources/read`和 `prompts/get`-
- `Accept: application/json, text/event-stream`- Tôi không biết.

Đối với các yêu cầu hình ảnh không phù hợp, sử dụng quy định`-32020`错误拒绝――验证 `Origin`,将本地开发服务器绑定到环回地址 (Loopback),认证远程客户端,并将请求范围 SSE 响应的关闭视为取消――

```mermaid
flowchart LR
  R[注册中心 API] --> J[server.json]
  J --> C[MCP 客户端]
  C --> D[server/discover]
  C --> L[tools/list]
  C --> G[授权与策略网关]
  G --> RO[只读 MCP 副本]
  G --> RW[状态变更 MCP 副本]
  RO --> A[审计接收端]
  RW --> H[审批记录]
  RW --> A
```

```figure
cf-mcp-gate
```

## 授权与策略(Tình quyền và Chính sách)

传输元数据 không được cấp phép.

 Đối với máy chủ từ xa:

1. 发现受保护资源元数据 (Phần dữ liệu Metadata nguồn được bảo vệ)
2. 为该资源选择授权服务器──
3. 客户端注册优先采用客户端标识符元数据文档(Client ID Metadata Documents) 』将动态客户端注册(Dynamic Client Registration)视为兼容支持──
4. 授权时发送资源指示符(Tầm chỉ số nguồn lực)
5. 根据流程中记录的授权服务器验证回归的 `iss`Giá trị:
6. 按签发者索引客户端凭据──绝不跨签发者复用注册数据──
7. MCP 服务器验证令牌签发者、受众(Public) hoặc nguồn lực、有效期和权限范围──
8. Các công cụ cụ và tham số thực hiện các quyết định chiến lược thứ hai.

`readOnlyHint`和 `destructiveHint`等工具注解(Annotation) giúp khách hàng trình bày风险, nhưng không có quyền kiểm soát可信.

### 审批是记录,不是神奇权限范围(Tính chấp là một bản ghi, không phải là một phạm vi phép thuật)

状态变更调用需要审批记录,绑定行为主体(Actor) 工具、规范化参数或摘要、目标环境、有效期,以及一次性或重复使用策略──单条聊天消息不构成审批证明──

Phương pháp Python về các quy định của khóa đã được sắp xếp JSON 求哈希, tái định nghĩa bản tóm tắt với mục tiêu lệnh, tên công cụ, URL máy chủ và thời gian hợp lệ buộc.

Nếu thực sự có thể thu nhỏ phạm vi ảnh hưởng của Blast Radius, thì các công cụ cao风险 sẽ được đặt trong phạm vi giao tiếp của đánh giá độc lập. Chỉ có bằng chứng, chiến lược, vị trí triển khai và kiểm toán được kiểm soát khi được chia sẻ, phân biệt có giá trị.

## 动手实现(Construit It)

### 1. 建模发布元数据(Mô hình Xuất bản Metadata)

创建 `server.json`并验证模式──在发行者已认证命名空间内使用稳定名称,附版本、描述、适用时的官方 `repository`Hoặc`packages`元数据,以及远程或工作室传输――密钥 chỉ tuyên bố cho môi trường chuyển đổi nhập,绝不写入字面值――

### 2. 实现实时发现 (Dạy trình phát hiện trực tiếp)

Trước hết bất kỳ chức năng nào RPC  thực hiện `server/discover` tuyên bố hỗ trợ phiên bản giao thức, năng lực, mở rộng và chức năng máy chủ.`-32022`版本拒绝案例:

### 3. 实现无状态封装 (Làm việc thực hiện gói bưu kiện người vô quốc tịch)

Mỗi yêu cầu yêu cầu phiên bản giao thức và khả năng khách hàng.`resultType`Với tình trạng máy chủ.                                                                                                                                                                                                                                                            

### 4. 构建工具接口(Xây dựng bề mặt công cụ)

Từ hai công cụ chỉ đọc và một công cụ thay đổi trạng thái bắt đầu. Mỗi công cụ cung cấp có giới hạn JSON Schema, mô tả chính xác, kết quả xác định cấu trúc như thực sự ghi chú.

### 5. 增加缓存感知列表(T thêm Cache-Aware Listing)

以稳定顺序返回工具,带 `ttlMs`Với`cacheScope`❖ phân biệt các hoạt động lưu trữ và hành vi thông báo thay đổi danh sách

### 6. 增加授权与策略(Tổ thêm Quyền và Chính sách)

验证发发发商、受众、有效期与权限范围──每次调用都执行策略决策──将审批绑定到精确的高风险操作──在处理器执行前拒绝缺失或过期审批──

### 7. 分离注册中心与运行时验证(Tài đăng ký riêng biệt và xác thực thời gian chạy)

先验证静态 `server.json`记录, tái sử dụng `server/discover`探测远程端点──发布的远程地址、身份、版本或必需能力与运行进程不一致时,报告漂移──

### 8. 增加审计证据(T thêm bằng chứng kiểm toán)

记录主体、发发发人、资源、工具、策略决定、请求标识符、轨迹上下文、延迟和结果──持久保存前对敏感参数和结果脱敏或求摘要──审计接收端(审计 Sink) nằm bên ngoài mô hình可见上下文──

### 9. 演练水平扩展(Cách tập quy mô ngang)

Đặt hai bản sao không trạng thái sau khi tải trọng cân bằng. Đưa ít nhất 100 yêu cầu và phát hành, chứng minh sự chính xác không phụ thuộc vào tình yêu thương. Nếu cần phải xuyên qua trạng thái điều chỉnh, hãy gửi một cụm từ không minh bạch rõ ràng.

### 10. 跨越真实传输边界(Tao qua dây thật)

针对实际服务器二进制运行一致性检查(Conformance Check) ―― bắt đầu yêu cầu với JSON yêu cầu, chứ không chỉ là SDK đối tượng──演练错误版本、请求头不匹配、缺少权限范围、错误受众、参数格式错误、处理器失败、取消与缓存过期──

## 必需证据包 (Điều kiện chứng minh cần thiết)

提交 phải bao gồm tất cả 5 loại chứng cứ, nếu không không hoàn chỉnh:

| 证据 | 最低证明 | 来源课程 |
|---|---|---|
| 实际传输（Wire） | 黄金与负例的脱敏原始请求头和 JSON-RPC 请求体，涵盖元数据类型失败、请求头不匹配、不支持版本、缺失或未知 `resultType`、通知无响应，以及响应 ID 匹配 | [第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |
| 代理（Proxy） | 同一稳定案例直接运行和通过已部署中间层运行，附入口、源站、出口状态及请求体摘要；证明协议错误不被统一转换为普通 500 响应，流式传输不被缓冲 | [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)和[第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |
| 准入（Admission） | 已验证发布者命名空间、不可变注册中心记录摘要、交付物或远程来源、实时 `server/discover` 身份与能力观测、描述符固定信息、当前注册中心状态和准入台账事件 | [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md) |
| 重试（Retry） | 取消与完成竞态、显式超时、安全读取重试、变更操作幂等键、重连后重新获取，以及请求取消不会静默变成持久任务取消的证明 | [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md) |
| 回滚（Rollback） | 精确的上一版本、准入与交付物摘要、描述符固定信息、有效注册中心状态、当前健康窗口、路由恢复结果和脱敏决策证据 | [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)和[第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |

发布时保存脱敏证据包摘要──任何类缺失就暂停发布──不要从进程内分发器推断代理行为,从注册中心存在记录推断准入,从新的JSON-RPC id 推断重试安全,或从上部署推断回滚就绪──

## 本地参考模型(Tình mẫu tham chiếu địa phương)

Python 模型不开网套接字(Socket),演示注册中心元数据、反向域名发行者命名空间验证、发布与运行时身份检查、实时发现、确定性工具列表、单请求元数据、可信签发者/受众/有效期/权限范围检查、操作绑定审批、已说明边界部分注册中心验证器、策略和审计:

```bash
cd phases/19-capstone-projects/13-mcp-server-with-registry
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

TypeScript 项目不用 MCP SDK, thông qua studio 暴露无状态 JSON-RPC 结构。其`tools/call`路径强制执行 `tools/list`声明 có cùng một giới hạn nhập mode; đã biết các công cụ không hiệu quả tham số trở lại带 `isError: true`: : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : :     : : :                                                        

```bash
cd phases/19-capstone-projects/13-mcp-server-with-registry/code/ts
npm install
npm run typecheck
npm test
npm run demo
```

Những mô hình này chứng minh logic giao ước địa phương, nhưng không chứng minh HTTP yêu cầu đầu, OAuth  trao đổi, đăng ký trung tâm phát hành, OPA  tập hợp, cân bằng tải hoặc thu thập máy thu thập.

## 实际传输示例(Wire Ví dụ)

```http
POST /mcp HTTP/1.1
Host: mcp.internal.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: postgres.readonly
Authorization: Bearer REDACTED

{
  "jsonrpc": "2.0",
  "id": 42,
  "method": "tools/call",
  "params": {
    "name": "postgres.readonly",
    "arguments": {"sql": "SELECT 1"},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {
        "name": "internal-platform-client",
        "version": "1.0.0"
      }
    }
  }
}
```

## 交付成果(Ship It)

交付一个仓库,包含:

- 模式有效的 `server.json`-
- Chỉ đọc với trạng thái chuyển đổi giao diện máy chủ;
- `server/discover`、 xác định `tools/list`Và chiến lược kiểm soát `tools/call`-
- 具有两个可互换副本的流动 HTTP 部署;
- 授权与审批集成;
- Các nhà phát hành trung tâm đăng ký hoặc API 适配器 trung tâm đăng ký tư nhân;
- 策略定义和操作绑定审批记录;
- 脱敏审计输出与轨迹传播(Trace Propagation);
-  Thực tế truyền tải và chứng minh thất bại của đại lý;
- 准入、重试、健康与回滚证据,附脱敏包摘要──

| 权重 | 标准 | 证据 |
|---:|---|---|
| 25 | 协议正确性 | 无状态请求元数据、发现、结果、请求头与负例 |
| 20 | 授权 | 签发者、受众、有效期、权限范围和操作绑定审批案例 |
| 15 | 注册中心完整性 | 有效 `server.json`、发布记录、实时发现探测与漂移报告 |
| 15 | 策略与安全 | 允许、拒绝、格式错误、过期审批和敏感数据案例 |
| 15 | 规模与可靠性 | 两个副本、不依赖亲和性、取消、超时和恢复 |
| 10 | 可审计性 | 接收端脱敏审计与轨迹证据 |

## 练习(Các bài tập)

1.  sửa đổi URL từ xa được phát hành, giữ thực thời gian máy chủ không thay đổi.
2. Sử dụng cùng một nhập và gửi hai lần `tools/list`, chứng minh các công cụ顺序字节级稳定──随后使 `ttlMs`过期并刷新──
3. 发送有效请求体, nhưng sử dụng khác nhau `MCP-Protocol-Version`Xin hãy quay lại`-32020`, không sử dụng chiến lược hoặc công cụ.
4. Để chỉ đọc máy chủ ký lệnh, gửi nó đến máy chủ thay đổi trạng thái.
5. Sẽ được kết hợp với một bản tóm tắt quy định các tham số.
6. Sẽ tiếp tục được sử dụng để thay đổi các đường từ các phiên bản khác nhau.
7. Trung断请求范围 SSE 连接, dùng mới JSON-RPC 请求 ID 重试――验证没有使用 `Last-Event-ID`恢复路径。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 无状态 MCP（Stateless MCP） | “任何地方都没有状态” | 没有协议会话；跨调用状态显式存在，由服务器管理 |
| `server.json` | “工具清单” | 用于命名、打包、配置和传输的注册中心元数据 |
| `server/discover` | “握手” | 发现实时版本与能力的普通必需 RPC，不是会话初始化器 |
| 缓存范围（Cache Scope） | “能缓存吗？” | 可缓存结果是否适合共享或私有复用 |
| 策略决策（Policy Decision） | “令牌允许它” | 对主体、工具、目标、参数与上下文的独立决定 |
| 审批记录（Approval Record） | “人工点了是” | 在有效期策略下绑定一个主体与有实质影响操作的证据 |
| 显式句柄（Explicit Handle） | “会话 ID” | 为服务器管理的具名状态提供的普通应用数据，不是协议连接状态 |

## 延伸阅读(Vì tiếp tục đọc)

- [MCP 2026-07-28 关键变更](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [服务器发现（Server Discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 授权](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [官方注册中心 server.json 要求](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/server-json/official-registry-requirements.md)
- [官方注册中心 OpenAPI 契约](https://registry.modelcontextprotocol.io/openapi.yaml)
