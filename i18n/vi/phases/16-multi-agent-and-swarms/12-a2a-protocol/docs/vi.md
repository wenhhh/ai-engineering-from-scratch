# A2A: Smart体间协议 (Phòng giao thức giữa đại lý và đại lý)

> Google vào tháng 4 năm 2025 tuyên bố A2A; đến tháng 4 năm 2026, quy định nằm tronghttps://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A là MCP(第 13 课) 横向补充:MCP là纵向(智能体  工具),A2A là đối với những thứ khác(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越地结合MCP和A2A──Google Cloud vào năm 20252026 năm cho Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(vấn đề)

Bạn cần phải điều chỉnh các thiết bị thông minh trên hệ thống khác, làm thế nào để làm?

A2A là một giao thức truyền thông chung được sử dụng trong các cuộc gọi này.

## 概念(Concept)

### 四个要素 (Những yếu tố)

**智能体卡片（Agent Card）。**位于 `/.well-known/agent-card.json`của JSON 文档, mô tả名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本) 、默认输入和输出媒体类型,以及认证要求(`securitySchemes`Với`securityRequirements`(Trong bài viết này, bạn có thể đọc được bài viết này.)

```http
GET /.well-known/agent-card.json HTTP/1.1
Host: agent.example.com
```

```json
{
  "name": "code-review-agent",
  "description": "Reviews Python and TypeScript code.",
  "version": "1.0.0",
  "supportedInterfaces": [
    {
      "url": "https://agent.example.com",
      "protocolBinding": "HTTP+JSON",
      "protocolVersion": "1.0"
    }
  ],
  "capabilities": {"streaming": false, "pushNotifications": false},
  "securitySchemes": {
    "bearer": {"httpAuthSecurityScheme": {"scheme": "Bearer"}}
  },
  "securityRequirements": [{"schemes": {"bearer": {"list": []}}}],
  "defaultInputModes": ["text/plain", "application/json"],
  "defaultOutputModes": ["application/json"],
  "skills": [
    {
      "id": "review-python",
      "name": "Review Python",
      "description": "Reviews Python code.",
      "tags": ["code-review", "python"]
    },
    {
      "id": "review-typescript",
      "name": "Review TypeScript",
      "description": "Reviews TypeScript code.",
      "tags": ["code-review", "typescript"]
    }
  ]
}
```

**任务（Task）。**工作单位, là một đối tượng có trạng thái khác nhau trong chu kỳ đời sống:`TASK_STATE_SUBMITTED`→ `TASK_STATE_WORKING`→ `TASK_STATE_COMPLETED`- `TASK_STATE_FAILED`- `TASK_STATE_CANCELED` khách hàng gửi một tin nhắn, máy chủ tạo nhiệm vụ, khách hàng truy vấn lại hoặc đăng ký cập nhật 

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品带类型:每个部分携带 `text``raw``url`Hoặc`data`之一,并可标明其 `mediaType`, Make Different Mode Tous sont égaux citoyens.

**不透明生命周期（Opaque lifecycle）。**A2A 不规定远程智能体*如何*解决任务──客户端看状态转换与交付物品,实现可自由使用任何框架──

### MCP/A2A 分工 ((MCP/A2A chia)

- **MCP**(第 13 课): Smart body  工具──智能体通过 JSON-RPC对工具服务器读写,默认无状态──
- **A2A**Các giao ước khác nhau, cả hai đều có những suy nghĩ của chính mình.

Các hệ thống thông minh đa sản xuất cùng sử dụng hai. A2A đối với các đối tác khác trên một bên của mình điều chỉnh các công cụ MCP, phân工 làm cho hai quan tâm rõ ràng.

### 发现流程(Dòng phát hiện)

```mermaid
sequenceDiagram
    participant C as 客户端
    participant S as 智能体服务器
    C->>S: GET /.well-known/agent-card.json
    S-->>C: 智能体卡片 JSON
    C->>S: POST /message:send (returnImmediately)
    S-->>C: task, TASK_STATE_SUBMITTED
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_WORKING
    C->>S: GET /tasks/{id}
    S-->>C: TASK_STATE_COMPLETED, artifacts
```

Đây là HTTP + JSON  liên kết đường, mỗi lần yêu cầu đều mang theo `A2A-Version: 1.0`❖ Trong trường hợp cố tình,`SendMessage`Sẽ bị chặn cho đến khi nhiệm vụ vào trạng thái kết thúc hoặc gián đoạn, do đó, các cuộc họp khách hàng được thiết lập.`configuration.returnImmediately`以立即取回任务.

Cũng có thể xử lý:`POST /message:stream`返回服务器发送事件(Server-Send Events,先返回 `task`, quay lại `statusUpdate`Với`artifactUpdate`事件), và `/tasks/{id}:subscribe`Sử dụng để kết nối lại các nhiệm vụ trong hành trình. Khi nhiệm vụ vào trong thời gian kết thúc; không tồn tại.`final`标志──

### 认证(Auth)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 或不透明令牌(`httpAuthSecurityScheme`Hoặc`oauth2SecurityScheme`(■)
- **双向 TLS（mTLS）**Organization mutual proof of identity: tổ chức chứng minh tình trạng của nhau`mtlsSecurityScheme`(■)
- **API 密钥（API key）**: vị trí yêu cầu đầu ∞ truy vấn tham số hoặc khóa trong Cookie`apiKeySecurityScheme`(■)

认证要求在智能体卡片中声明:`securitySchemes`命名 các chương trình,`securityRequirements`Chỉ định khách hàng phải đáp ứng những quy trình nào.

### Đến tháng 4 năm 2026 đã có 150 tổ chức hơn (trong tháng 4 năm 2026)

企业采用推动A2A 扩展. 关键在于:A2A 成为企业智能体跨信任边界的方式. Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen) cung cấp A2A 适配器──

### A2A's优势(Trong khi A2A thắng)

- **跨组织调用。**A 公司智能体调用 B 公司智能体――没有 A2A,每对都需要定制契约――
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口。
- **类型化交付物。**视频结果、结构化 JSON、音频都 là công dân bình đẳng。
- **长任务。**Chu kỳ sống không rõ ràng + 轮询 làm cho các nhiệm vụ vài giờ dễ xử lý.

### A2A 的困难场景(Trong nơi A2A đấu tranh)

- **延迟敏感的微调用。**A2A 周期 đời là khác biệt, không phù hợp với 毫秒智能体间调调, nên trực tiếp sử dụng RPC.
- **进程内紧耦合智能体。**Trong quá trình Python, A2A HTTP trở lại quá nặng.
- **小团队。**规范 có thực tế, đơn thuần trong thông minh không cần thiết như vậy chính thức.

### A2A và ACP, ANP, NLIP

2024-2026 năm xuất hiện một số quy định liên quan:

- **ACP**(IBM/Linux Foundation):A2A 前身, phạm vi hơn窄──
- **ANP**(Nền tảng mạng đại lý): tập trung vào các phát hiện, tập trung ưu tiên.
- **NLIP**(Ecma 自然语言交互协议,Natural Language Interaction Protocol,2025 年 12 月标准化): tự nhiên语言内容类型──

截至 2026 年 4 月, A2A là hợp đồng tương đương được áp dụng nhiều nhất.

```figure
sw-agent-card-discovery
```

## 动手实现(Construit It)

`code/main.py`Sử dụng `http.server`和 JSON, dựa trên 1.0 HTTP+JSON 绑定实现最小A2A 服务器与客户端──服务器:

- 暴露 `/.well-known/agent-card.json`- Tôi không biết.
- 接收 `POST /message:send`- Tôi không biết.
- 管理任务状态,
-  Thông qua `GET /tasks/{id}`Trả lại hàng.

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`Tin tức,
- 轮询 cho đến khi hoàn thành,
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──你会看到完整流程:发现,提交,轮询,交付物品──

## 实际应用( Sử dụng nó)

`outputs/skill-a2a-integrator.md`设计 A2A 集成:智能体卡片内容、任务模式、认证选择、流式或轮询──

## 交付成果(Ship It)

检查清单:

- **固定规范版本。**A2A vẫn đang phát triển, mỗi người`supportedInterfaces`条目都声明其 `protocolVersion`, khách hàng 发送`A2A-Version: 1.0`
- **幂等任务创建。**重复提交(网络重试) chỉ nên tạo ra một nhiệm vụ.`messageId`Đi lại.
- **交付物模式。**声明智能体回形状,消费者应验证。
- **限流 + 认证。**A2A 面向公网, ứng dụng tiêu chuẩn Web an toàn các biện pháp.
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận khách hàng tìm thấy máy chủ đã nhận được giao hàng chính xác.
2. Để tăng kỹ năng thứ hai của máy chủ, như:  tổng hợp), cập nhật thẻ thông minh, viết theo các nhiệm vụ, các kỹ năng chọn lựa.
3. 实现 `POST /message:stream`:以服务器发送事件(Server-Send Events) 应答(先发送 `task`, tái gửi `statusUpdate`事件), và vào trong terminal 时关闭流.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. So sánh A2A card discovery với MCP `listTools`列举服务器能力── tự mô tả có cân bằng nào giữa các cơ thể thông minh và khả năng tìm kiếm?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| A2A | “智能体到智能体” | 跨系统调用其他智能体的对等协议，Google 2025。 |
| 智能体卡片（Agent Card） | “智能体名片” | `/.well-known/agent-card.json` 中描述技能、`supportedInterfaces`、认证的 JSON。 |
| 任务（Task） | “工作单位” | 有生命周期的异步有状态对象，完成后产出交付物。 |
| 交付物（Artifact） | “结果” | 类型化输出：文本、结构化 JSON、图像、视频、音频，媒体是一等公民。 |
| 不透明生命周期（Opaque lifecycle） | “如何解决归智能体管” | 客户端看到状态转换，服务器自由选择框架/工具。 |
| 发现（Discovery） | “找到智能体” | `GET /.well-known/agent-card.json` 返回卡片。 |
| MCP 与 A2A（MCP vs A2A） | “工具与对等方” | MCP 纵向智能体 ↔ 工具，A2A 横向智能体 ↔ 智能体。 |
| ACP / ANP / NLIP | “兄弟协议” | 相邻规范，2026 年 A2A 采用最多。 |

## 延伸阅读(Vì tiếp tục đọc)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/): tiêu chuẩn quy định
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`Với`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): để đạt được SDK
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1):MCP、ACP、A2A、ANP đối với
