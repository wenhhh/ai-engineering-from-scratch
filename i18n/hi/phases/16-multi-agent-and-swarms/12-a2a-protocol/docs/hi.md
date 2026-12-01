# A2A:智能体间协议 (एजेंट-टू-एजेंट प्रोटोकॉल)

> गूगल ने ए 2 ए की घोषणा 2025 में की थी।https://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A 是 MCP(第 13 课) 的横向补充:MCP 是纵向(智能体  工具),A2A 是对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越地结合MCP和A2A──Google Cloud में 20252026 साल में वर्टेक्स एआई एजेंट बिल्डर के लिए A2A 支持加入──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(प्रश्न)

आपके स्मार्ट बॉडी को दूसरे सिस्टम पर स्मार्ट बॉडी को तैनात करने की आवश्यकता है, कैसे करें? HTTP 端点 को उजागर कर सकते हैं, अनुकूलित JSON 模式 को परिभाषित कर सकते हैं, और दूसरे को समझने की उम्मीद कर सकते हैं।

ए 2 ए इस प्रकार के सामान्य संचरण प्रोटोकॉल के लिए उपयोग किया जाता है। मानक खोज, कार्य मॉडल, संचरण, वितरण वस्तुएं। यह HTTP+REST की तरह है, लेकिन बुद्धिमान को प्रथम श्रेणी के नागरिक के रूप में मानें।

## 概念(कन्सेप्ट)

### चार तत्व (चार तत्व)

**智能体卡片（Agent Card）。**位于 `/.well-known/agent-card.json`JSON 文档,描述名称、技能、`supportedInterfaces`(端点 URL、协议绑定、协议版本) 、默认输入和输出媒体类型,以及认证要求(`securitySchemes``securityRequirements`)―通过读取卡片完成发现―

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

**任务（Task）。**工作单位, है जीवन चक्र के विभेदक अवस्था वाले वस्तुः`TASK_STATE_SUBMITTED`→ `TASK_STATE_WORKING`→ `TASK_STATE_COMPLETED`/`TASK_STATE_FAILED`/`TASK_STATE_CANCELED` ग्राहक संदेश भेजता है, सर्वर इस कार्य का निर्माण करता है, ग्राहक पुनः परामर्श या सदस्यता अद्यतन करता है।

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物品带类型:每个部分携带 `text``raw``url`या `data`之一,并可标明其 `mediaType`, विभिन्न प्रकार के सभी समान नागरिकों को बनाना

**不透明生命周期（Opaque lifecycle）。**A2A 不规范远程智能体*如何*解决任务──客户端看状态转换与交付物,实现可自由使用任何框架──

### MCP/A2A 分工(MCP/A2A विभाजन)

- **MCP**(第 13 课): बुद्धिमान शरीर  工具──智能体通过 JSON-RPC对工具服务器读写,默认无状态──
- **A2A**: बुद्धिमान शरीर  बुद्धिमान शरीर  अन्य सभी पक्षों में विचारधारा है।

उत्पादन बहु-बुद्धिमान प्रणाली दोनों का उपयोग करते हुए A2A के लिए अन्य पक्षों के लिए MCP  औजारों का उपयोग करना,分工使两个关注点清晰──

### 发现流程(आखिरकार प्रवाह)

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

ये HTTP + JSON  बंधन मार्ग हैं, प्रत्येक अनुरोध के साथ `A2A-Version: 1.0`❖ संज्ञानात्मक स्थिति में,`SendMessage`कार्य समाप्ति या विराम स्थिति में प्रवेश करने तक बाधा होगी, इसलिए ग्राहक सेवा की स्थापना होगी।`configuration.returnImmediately`तत्काल पुनः प्राप्ति हेतु।

भी प्रयासरत संसाधित किया जा सकता हैः`POST /message:stream`返回服务器发送事件(सर्वर-संदर्भित घटनाएँ,先返回 `task`, पुनः वापसी `statusUpdate``artifactUpdate`事件), तथा `/tasks/{id}:subscribe`उपयोग किया जाता है पुनः कनेक्ट करने के लिए ऑपरेशन में कार्य।`final`标志──

### 认证(लेखक)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 या अस्पष्ट令牌(`httpAuthSecurityScheme`या `oauth2SecurityScheme`)。
- **双向 TLS（mTLS）**: संगठन एक दूसरे की पहचान`mtlsSecurityScheme`)。
- **API 密钥（API key）**: स्थित अनुरोध शीर्षक, पूछताछ पैरामीटर या कुकी में कुंजी`apiKeySecurityScheme`)。

认证要求在智能体卡片中声明:`securitySchemes`नाम विविध योजना,`securityRequirements`यह निर्धारित करना कि ग्राहक को किस योजना को पूरा करना होगा।

### 2026 तक अप्रैल तक 150 से अधिक संगठन होंगे।

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen) provideA2A 适配器──

### A2A के फायदे(जहां A2A जीतता है)

- **跨组织调用。**A 公司智能体调用 B 公司智能体──无 A2A,每对都需要定制契约──
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都是一等公民──
- **长任务。**अस्पष्ट जीवन चक्र + 轮询 से कुछ घंटे का कार्य आसान होता है।

### A2A का मुश्किल परिदृश्य(जहां A2A संघर्ष करता है)

- **延迟敏感的微调用。**A2A जीवन चक्र भिन्न है, अयोग्यता है  मिमी सेकंड में बुद्धिजीवी शरीर में अनुकूलित, सीधे RPC के साथ प्रयोग किया जाना चाहिए
- **进程内紧耦合智能体。**两者同处一个Python 进程时,A2A का HTTP 往返过于繁重──
- **小团队。**规范有实际开销, शुद्ध आंतरिक智能体不必如此正式的.

### A2A vs ACP, ANP, NLIP)

20242026 में कई प्रकार के संबंधित नियम सामने आए हैंः

- **ACP**(IBM/Linux Foundation):A2A 前身, दायरा更狭──
- **ANP**(एजेंट नेटवर्क प्रोटोकॉल): फोकस पर अन्य खोज, विकेंद्रीकरण प्राथमिकता
- **NLIP**(इकमा प्राकृतिक भाषा交互协议, प्राकृतिक भाषा बातचीत प्रोटोकॉल,2025 साल 12 月标准化): प्राकृतिक भाषा सामग्री类型──

截至2026年4月,A2A सबसे अधिक उपयोग किए जाने वाले समकक्ष समझौते हैं।

```figure
sw-agent-card-discovery
```

## 动手实现(यह निर्माण)

`code/main.py`उपयोग `http.server`और JSON, 1.0 HTTP + JSON पर आधारित  बाध्य न्यूनतम A2A  सर्वर और ग्राहक  सर्वर को लागू करने के लिएः

- 暴露 `/.well-known/agent-card.json`,
- 接收 `POST /message:send`,
- 管理任务 स्थिति,
-    के माध्यम से `GET /tasks/{id}`返回交付物──

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`की खबर,
- जब तक यह पूरा नहीं हो जाता,
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──आपको पूरा प्रक्रिया दिखाई देगी: खोज, प्रस्तुत,轮询, वितरण

## 实际应用(इसे उपयोग करें)

`outputs/skill-a2a-integrator.md`设计 A2A 集成:智能体卡片内容、任务模式、认证选择、流式或轮询──

## 交付成果(जहाज यह)

检查清单:

- **固定规范版本。**A2A अभी भी विकसित हो रहा है, प्रत्येक `supportedInterfaces`条目都声明其 `protocolVersion`, ग्राहक तिलक `A2A-Version: 1.0`
- **幂等任务创建。**पुनः प्रस्तुत करना (,) नेटवर्क पुनः परीक्षण करना (), केवल एक कार्य उत्पन्न करना चाहिए।`messageId`जा कर फिर से
- **交付物模式。**声明智能体返回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网, लागू मानक वेब सुरक्षा उपायों
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(अनुশীলन)

1. 运行 `code/main.py`, ग्राहक की पुष्टि करें कि सर्वर ने सही वितरण प्राप्त नहीं किया है।
2.                                                                                                                                                                                                                                                               
3. 实现 `POST /message:stream`:以服务器发送事件(सर्वर-संदर्भित घटनाएं)应答(先发送 `task`, पुनः भेज `statusUpdate`事件), और अंतिम स्थिति में प्रवेश करते समय बंद प्रवाह. ग्राहक को कैसे बदलना चाहिए?
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. A2A कार्ड डिस्कवरी और MCP के माध्यम से तुलना करें`listTools`列举服务器能力── स्व-वर्णन बुद्धिमान शरीर और क्षमता खोज के बीच क्या संतुलन है?

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)मानक नियम
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1):本课遵循的带标签 `docs/specification.md``specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 साल 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): एसडीके के साथ कार्यान्वयन के संदर्भ में
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1):MCP、ACP、A2A、ANP के लिए
