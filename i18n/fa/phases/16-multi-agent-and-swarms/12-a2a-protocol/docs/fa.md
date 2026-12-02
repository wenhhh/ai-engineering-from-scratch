# A2A: قرارداد هوشیاری

> گوگل در ماه آوریل سال 2025 اعلام کرد A2A؛ تا ماه آوریل سال 2026، مقررات در حال اجرا استhttps://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A 是 MCP(第 13 课) 横向补充:MCP 是纵向(智能体  工具),A2A 是对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越多地结合MCP与A2A──Google Cloud در سال 20252026 برای Vertex AI Agent Builder 加入 A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(مشکل)

شما نیاز به استفاده از سیستم های هوشمند در سیستم دیگر، چگونه؟ می توانید HTTP 端点 ∞ تعریف تنظیم شده JSON 模式، و انتظار دارید که دیگران درک کنند.

A2A برای استفاده از این پروتکل انتقال عمومی است. استاندارد کشف، مدل وظایف، انتقال، تحویل اشیاء مانند HTTP+REST، اما به عنوان یک شهروند درجه اول.

## 概念(فکری)

### چهار عنصر (چاره عنصر)

**智能体卡片（Agent Card）。**位于 `/.well-known/agent-card.json`JSON 文档,描述名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本)、默认输入和输出媒体类型,以及认证要求(`securitySchemes`با`securityRequirements`)―通过读取卡片完成发现―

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

**任务（Task）。**工作单位، یک جسم دارای حالت متفاوت چرخه زندگی است:`TASK_STATE_SUBMITTED`→ `TASK_STATE_WORKING`→ `TASK_STATE_COMPLETED`-`TASK_STATE_FAILED`-`TASK_STATE_CANCELED` مشتری ارسال یک خبر، سرور ایجاد این کار، مشتری بازرسی یا اشتراک تازه¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物带类型:每个部分携带 `text``raw``url`یا`data`یکی،并可标明其`mediaType`, Make Differemodioddu یک شهروند برابر هستند

**不透明生命周期（Opaque lifecycle）。**A2A 不规定远程智能体*如何*解决任务――客户端看状态转换与交付物,实现可自由使用任何框架――

### تقسیم MCP/A2A

- **MCP**(第 13 课): هوشیار  工具── هوشیار از طریق JSON-RPC برای ابزار سرویس دهنده
- **A2A**: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت: ذهانت:

تولید سیستم های هوشمند متعدد در یک زمان استفاده از این دو سیستم. A2A برای دیگران در یک طرف خود استفاده از ابزار MCP.

### 发现流程 (در جریان کشف)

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

این ها HTTP + JSON هستند. هر درخواست را همراهی می کنند.`A2A-Version: 1.0`❖ بطور متذکر`SendMessage`به مدت زمان که ماموریت به حالت نهایی یا قطع شده وارد می شود، به همین دلیل، دورانی از مشتری ها تنظیم می شود.`configuration.returnImmediately`از اون موقع به سمتش برمي گردم

همچنین قابل پردازش:`POST /message:stream`返回服务器发送事件(سرور ارسال شده رویدادها،先返回 `task`، دوباره برگرد`statusUpdate`با`artifactUpdate`事件) و`/tasks/{id}:subscribe`برای دوباره اتصال به ماموریت در جریان استفاده می شود. وقتی که ماموریت وارد حالت نهایی می شود، زمان جریان را می بندد.`final`علامت:

### 认证(صدا)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 یا غیر شفاف令牌`httpAuthSecurityScheme`یا`oauth2SecurityScheme`)
- **双向 TLS（mTLS）**: سازمان به یکدیگر اثبات هویت`mtlsSecurityScheme`)
- **API 密钥（API key）**: در صفحه درخواست٬ صفحه سوال یا کلید در کوکی`apiKeySecurityScheme`)

认证要求在智能体卡片中声明:`securitySchemes`名称 هر برنامه`securityRequirements`مشخص کردن اینکه مشتری باید به چه برنامه هایی پاسخ دهد.

### تا سال 2026 تا آوریل سال 2026 بیش از 150 سازمان وجود دارد

企业采用推动 A2A 扩展. 关键在于: A2A 成为企业智能体跨信任边界的方式.

### A2A's优势 ((که A2A برنده می شود)

- **跨组织调用。**A  شرکت هوشمند调用 B 公司智能体――A2A,每对都需要定制契约――
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 پایتون 智能体,A2A 统一接口。
- **类型化交付物。**视频结果、结构化 JSON、音频都 یکسانی شهروندان。
- **长任务。**چرخه زندگی غیر شفاف + سوالات چند ساعته را آسان تر می کند.

### A2A 的困难场景 ((که A2A مبارزه می کند)

- **延迟敏感的微调用。**A2A  چرخه زندگی متفاوت است، مناسب نیست برای استفاده از یک دستگاه هوشمند در یک ثانیه، باید به طور مستقیم با RPC استفاده شود.
- **进程内紧耦合智能体。**两者同处在一个Python 进程时,A2A HTTP 往返过繁重.
- **小团队。**规范有实际开销,纯内部智能体不必需要如此正式――

### A2A با ACP ̇ANP ̇NLIP

در سال 2024 تا 2026 چند نوع مقررات مرتبط با آن مطرح شد:

- **ACP**(IBM/Linux Foundation):A2A پیش身, دامنه کوچکتر
- **ANP**(پروتوکول شبکه عامل): تمرکز بر یافتن، تمرکز بر تمرکز اولویت بندی
- **NLIP**(Ecma 自然语言交互协议,Natural Language Interaction Protocol,2025 年 12 月标准化): نوع محتوا زبان طبیعی

تا سال 2026، A2A بیشترین توافقنامه های مشابه را اتخاذ کرده است.

```figure
sw-agent-card-discovery
```

## 动手实现(بنیادش کنید)

`code/main.py`استفاده کنید`http.server`و JSON، بر اساس 1.0 HTTP+JSON 绑定实现最小A2A  سرور و کاسب:

- 暴露 `/.well-known/agent-card.json`،
- 接收 `POST /message:send`،
- 管理任务状态،
- از طریق`GET /tasks/{id}`返回交付物─

客户端:

- 获取智能体卡片
- 发送带 `returnImmediately`خبرها
- تا تمام شود
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──你会看到完整流程:发现,提交,轮询,交付物──

## 实际应用(استفاده کنید)

`outputs/skill-a2a-integrator.md` طراحی A2A 集成: هوشیار کاردی محتوا٬ مدل وظیفه٬ شناخت انتخاب٬ جریان یا سوال

## 交付成果(باده اش)

检查清单:

- **固定规范版本。**A2A  هنوز در حال توسعه، هر `supportedInterfaces`条目都声明其 `protocolVersion`,客户端则发送 `A2A-Version: 1.0`
- **幂等任务创建。**重复提交(网络重试) باید فقط یک وظیفه ایجاد شود.`messageId`-بهمون
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网,应用标准网安全措施──
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## تمرینات

1. 运行 `code/main.py`, تایید کنید که سرویس دهنده ی مشتری دریافت کرده و تحویل صحیح را دریافت کرده است.
2. برای سرویس دهنده افزایش مهارت های دوم (مانند:  خلاصه) ، تازه کردن کارت های هوشمند، نوشتن بر اساس مهارت های انتخاب وظیفه.
3. 实现 `POST /message:stream`:以服务器发送事件(سرور ارسال شده رویدادها)应答(先发送 `task`, دوباره ارسال`statusUpdate`事件) و وارد آخر حالت می شود.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. مقایسه A2A با MCP`listTools`列举服务器能力── خودوصف هوشیار و توانایی جستجو بین چیست؟

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)استاندارد:
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1): 本课遵循的带标签 `docs/specification.md`با`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 سال 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): به منظور تحقق و SDK
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1):MCP、ACP、A2A、ANP نسبت به
