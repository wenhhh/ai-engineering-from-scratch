# A2A: (موافقة الوكيل إلى الوكيل)

> أعلنت جوجل A2A في أبريل 2025؛ حتى أبريل 2026، فإن النظام التنفيذي يقع فيhttps://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A 是 MCP(第 13 课) 横向补充:MCP 是纵向(智能体  工具),A2A 是对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越多地结合MCP 与 A2A──Google Cloud 在 20252026年为 Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## مشكلة (المشكلة)

تحتاج جسمك الذكي إلى استخدام جسم ذكي في نظام آخر، كيف تفعل ذلك؟ يمكن أن تكشف HTTP 端点、 تحديد وضع JSON المخصص، وتوقع أن يفهم الآخر.

A2A هو المستخدم في هذا الاتفاقية العامة للاتصالات. المعيار اكتشاف المهام نموذج التوصيل والإرسال والمدفوعات. يشبه HTTP+REST، ولكن يعتبر الذكاء كالمواطن الأول.

## مفهوم

### أربعة عناصر

**智能体卡片（Agent Card）。**位于 `/.well-known/agent-card.json`من JSON 文档,描述名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本)、默认输入和输出媒体类型,以及认证要求(`securitySchemes`مع`securityRequirements`(──通过读取卡片完成发现──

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

**任务（Task）。**وحدة عمل، هي عبارة عن جسم متغير في دورة الحياة:`TASK_STATE_SUBMITTED``TASK_STATE_WORKING``TASK_STATE_COMPLETED`- لا ، لا`TASK_STATE_FAILED`- لا ، لا`TASK_STATE_CANCELED` العميل يرسل رسالة، الخادم يخلق المهمة، العميل يبحث عن جديد أو يشترك في تحديثها.

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品带类型:每个部分携带 `text`.`raw`.`url`أو`data`واحد،并可标明其`mediaType`, جعل الاختلافات متساوية

**不透明生命周期（Opaque lifecycle）。**A2A 不规定远程智能体*如何*解决任务──客户端看状态转换与交付物品,实现可自由使用任何框架──

### MCP/A2A 分工 ((انقسامات MCP/A2A)

- **MCP**(第 13 课): الذكاء  工具── الذكاء 通过 JSON-RPC对工具服务器读写,默认无状态──
- **A2A**: الذكاء  智能体── مقابل الاتفاقيات الأخرى، كلاهما لديه نفس التفكير الذكي‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

النظام الذكي المتعدد المنتج يستخدم اثنين في نفس الوقت.

### 发现流程(تدفق الاكتشاف)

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

هذه هي HTTP + JSON  طريق مقيد ، كل طلب يتم حملها `A2A-Version: 1.0`في حالة اعتماده`SendMessage`سوف يُعيق حتى تدخل المهمة في حالة نهاية أو توقف، لذلك يتم إعداد دورة استفسار العملاء`configuration.returnImmediately`"إلى اللحظة التي ستعود فيها المهمة"

يمكن أيضاً أن يتم معالجته:`POST /message:stream`返回服务器发送事件(الخادم-رسلت الأحداث،先返回 `task`, أعود مرة أخرى`statusUpdate`مع`artifactUpdate`事件) ، و `/tasks/{id}:subscribe`تستخدم لإعادة ربط المهام في النظام الأساسي. عندما تدخل المهام إلى النهاية`final`العلامة

### 认证(صاحب)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 أو غير شفاف令牌`httpAuthSecurityScheme`أو`oauth2SecurityScheme`(‬)
- **双向 TLS（mTLS）**: تنظيم بعضهم البعض`mtlsSecurityScheme`(‬)
- **API 密钥（API key）**: located requesthead、 استفسار العنصر أو المفاتيح داخل الكوكي`apiKeySecurityScheme`(‬)

认证要求在智能体卡片中声明:`securitySchemes`تسمية كل منهج`securityRequirements`إدّين المُشترك يجب أن يُوفّق أيّة خطّات.

### بحلول 2026 كانون الثاني / أبريل كانون الثاني كان هناك 150 منظمة

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen) 提供A2A 适配器──

### A2A 的优势(حيث A2A يفوز)

- **跨组织调用。**A 公司智能体调用 B 公司智能体──没有 A2A,每对都需要定制契约──
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都是一等公民──
- **长任务。**دورة حياة غير واضحة + المراجعة تجعل المهام التي تستغرق ساعات قليلة سهلة التعامل

### A2A 的困难场景 ((حيث A2A يكافح)

- **延迟敏感的微调用。**A2A  دورة الحياة هي متغيرة، لا تناسب  ملي ثانية الذكاء 
- **进程内紧耦合智能体。**في عملية Python، A2A HTTP 往返 过繁重.
- **小团队。**规范有实际开销,纯内部智能体不必需要如此正式.

### A2A ومع ACP ANP NLIP

في عام 20242026، ظهرت العديد من القواعد ذات الصلة:

- **ACP**(بمؤسسة IBM/Linux):A2A 前身,范围更狭
- **ANP**(بروتوكول شبكة العملاء): التركيز على الاكتشافات، والتركيز على الاولوية
- **NLIP**(إيكما الطبيعي اللغة交互协议,Natural Language Interaction Protocol,2025 年 12 月标准化): الطبيعي اللغة محتوى نوعها.

截至 2026 年 4 月,A2A هي الأكثر استخداما للاتفاقيات المتبادلة.

```figure
sw-agent-card-discovery
```

## 动手实现(بنيها)

`code/main.py`استخدام `http.server`و JSON، على أساس 1.0 HTTP + JSON  مقيدة لتحقيق أقصى A2A  الخادم ومحطة العملاء:

-  التعرض `/.well-known/agent-card.json`،
- 接收 `POST /message:send`،
- 管理任务状态،
-  من خلال `GET /tasks/{id}`返回交付物品──

客户端:

- 获取智能体卡片،
- 发送带 `returnImmediately`من الأخبار،
- "إلى أن ينتهي"
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──你会看到完整流程:发现、提交、轮询、交付物──

## 实际应用(استعمل ذلك)

`outputs/skill-a2a-integrator.md`设计 A2A 集成: ذكاء جسم كارتون محتوى 任务模式 认证选择 流式或轮询

## 交付成果(شحن ذلك)

检查清单:

- **固定规范版本。**A2A  مازال في التطور، كل `supportedInterfaces`条目都声明其 `protocolVersion`, العملاء إذا إرسال `A2A-Version: 1.0`.
- **幂等任务创建。**重复提交(网络重试) يجب أن تكون مهمة واحدة فقط.`messageId`-إلى الوزن
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网,应用标准网络安全措施──
- **失败任务进入死信。**随时间检查模式,识别反复出现故障类型──

## 练习(تمارين)

1. 运行 `code/main.py`، تأكد من أن الخادم الذي وجد العميل لم يتلق المبلغ الصحيح.
2. للمستخدمين زيادة المهارات الثانية (مثلاً: 概括) ، وتحديث بطاقة الذكاء، والكتابة حسب المهام، وتحديد المهارات المختارة.
3.  تحقيق `POST /message:stream`:以服务器发送事件(خدمة-رسلت الأحداث) 应答(先发送 `task`, إعادة إرسال`statusUpdate`事件) و دخول النهاية 关闭流.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. مقارنة أ2 أ كارتون العثور على مع MCP  `listTools`列举服务器能力──自我描述智能体与能力探测之间有什么权衡?

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/): المعايير
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`مع`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 年 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): في إطار تحقيق SDK
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1):MCP、ACP、A2A、ANP مقابل
