# A2A:智能体间协议 (Agent-Agent Protokolü)

> Google 2025 Nisan ayında A2A'yı duyurdu; 2026 Nisan ayında, kural yer aldı.https://a2a-protocol.org/latest/specification/，已有150 多个组织支持──A2A:MCP(第 13 课) 横向补充:MCP:MCP:纵向(智能体  工具),A2A:对等(智能体  智能体) ⋅它定义智能体卡片(发现) 、带交付物件任务(文本、结构化数据、视频) 、不透明任务生命周期和认证──生产系统越来越地结合MCP与A2A──Google Cloud 20252026年为 Vertex AI Agent Builder 加入A2A 支持──

**Type:** Learn + Build
**Languages:** Python (stdlib, `http.server`, `json`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~75 分钟

## 问题(Sorun)

Bu nedenle, bu durumun bir diğer sistemdeki akıllı birimi nasıl yönlendireceğini belirlemek için, HTTP'yi nasıl kullanırız?

A2A, bu tür bir uygulama için kullanılan genel transmisyon protokolüdür. Standart keşif, görev modeli, transmisyon, teslimat nesneleridir. HTTP+REST'e benzer, ancak akıllı cisimleri birinci sınıf vatandaş olarak görüyoruz.

## 概念(Könce)

### 四个要素 (Dört unsur)

**智能体卡片（Agent Card）。**位于 `/.well-known/agent-card.json`JSON dosyası, tanımlama adı, becerileri,`supportedInterfaces`(端点 URL、协议绑定、协议版本)、默认输入与输出媒体类型,以及认证要求(`securitySchemes`ile`securityRequirements`)―通过读取卡片完成发现―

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

**任务（Task）。**工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作单位, 工作; 工作单位, 工作; 工作单位, 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; 工作; ; 工作; 工作; `TASK_STATE_SUBMITTED`→ `TASK_STATE_WORKING`→ `TASK_STATE_COMPLETED`- Ne ?`TASK_STATE_FAILED`- Ne ?`TASK_STATE_CANCELED` Müşteri gönderir bir mesaj, sunucu oluşturur bu görev, müşteri yeniden sorgu veya abonelik güncelleştirir.

**交付物（Artifact）。**任务产出的结果类型:文本、结构化 JSON、图像、视频、音频──交付物带类型:每个部分携带 `text`- Evet.`raw`- Evet.`url`Ya da`data`之一,并可标明其 `mediaType`, farklı biçimlerde herkes eşit vatandaş.

**不透明生命周期（Opaque lifecycle）。**A2A Not specified remote intelligent body* how* to solve tasks──客户端 see status transformation with delivery objects, realization可自由使用任何框架──

### MCP/A2A 分工 ((MCP/A2A bölümü)

- **MCP**(第 13 课): Akıllı vücut  工具── Akıllı vücut JSON-RPC üzerinden araç hizmetçisine okuyucu yazmak,默认无状态──
- **A2A**Bu nedenle, bu iki taraf da kendi görüşlerine sahip olan akıllı bedenlerdir.

Üretim çok akıllı sistem aynı anda iki kullanmak A2A diğer taraflar için kendi tarafında MCP  araçları kullanmak,分工使两个关注点清晰──

### 发现流程 (Körüşme akışı)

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

Bunlar HTTP + JSON  Bağlı yollar, her istek taşıyor `A2A-Version: 1.0`- Anlaşıldı,`SendMessage`Görev bitmiş veya kesilmiş bir duruma girene kadar, bu nedenle, askeri müşteri toplantısı ayarlandı.`configuration.returnImmediately`Hemen geri dön.

Ayrıca işlenebilir:`POST /message:stream`返回服务器发送事件(Server-Send Events,先返回 `task`, tekrar geri dön .`statusUpdate`ile`artifactUpdate`事件), ve `/tasks/{id}:subscribe`Operasyonda görev yeniden bağlanmak için kullanılır.`final`- Evet.

### 认证(Aut)

A2A 支持三种常见模式:

- **持有者令牌（Bearer token）**:OAuth2 或不透明令牌(`httpAuthSecurityScheme`Ya da`oauth2SecurityScheme`)。
- **双向 TLS（mTLS）**Birbirlerine kanıtlamalarını organize etmek`mtlsSecurityScheme`)。
- **API 密钥（API key）**: Location request head、 query parameter veya Cookie's key`apiKeySecurityScheme`)。

认证要求在智能体卡片中声明:`securitySchemes`名称各方案,`securityRequirements`Öneriler: Müşteri bulduğu ve takip ettiği yöntemi takip etmesi gerekir.

### 2026 yılına kadar 150 organizasyon daha var.

企业采用推动A2A 扩展──关键在于:A2A 成为企业智能体跨信任边界的方式──Google Cloud 为 Vertex AI Agent Builder 推出A2A 支持,Microsoft Agent Framework 也支持,多数主要框架(LangGraph、CrewAI、AutoGen)提供A2A 适配器──

### A2A'nın avantajları(A2A'nın kazandığı yer)

- **跨组织调用。**A  şirket akıllı vücut调用 B 公司智能体── A2A yok, her kişi için yapılandırma anlaşması gerekir──
- **异构框架。**LangGraph 智能体调用 CrewAI,再调用自定义 Python 智能体,A2A 统一接口──
- **类型化交付物。**视频结果、结构化 JSON、音频都是一等公民──
- **长任务。**Açıklama olmayan yaşam döngüsü + sorgular, birkaç saatlik görevleri kolaylaştırır.

### A2A'nın zorlukları (A2A'nın mücadele ettiği yer)

- **延迟敏感的微调用。**A2A  yaşam döngüsü değişik, milli saniye akıllı vücut arasında düzenlenmeye uygun değil, doğrudan RPC ile kullanılmalıdır.
- **进程内紧耦合智能体。**Python'un iki tarafında bir sürece A2A'nın HTTP dönüşü çok ağır.
- **小团队。**规范有实际开销,纯内部智能体不必如此正式的.

### A2A vs ACP, ANP, NLIP)

2024 2026 yıllarında çeşitli ilgili kurallar ortaya çıktı:

- **ACP**(IBM/Linux Vakfı):A2A 前身,范围更狭──
- **ANP**(Agent Network Protocol):侧重对等发现,去中心化优先
- **NLIP**(Ecma 自然言語交互协议,Natural Language Interaction Protocol,2025 年 12 月標準化): 自然语言内容类型──

截至 2026 年 4 月, A2A en çok karşılaştırma anlaşması kabul edilmiştir.

```figure
sw-agent-card-discovery
```

## 动手实现(Build It)

`code/main.py`Kullanım`http.server`和 JSON, 1.0 HTTP+JSON'a dayalı  minimum A2A  sunucu ve müşteri  sunucu:

-  exposition `/.well-known/agent-card.json`- Evet .
- 接收 `POST /message:send`- Evet .
- 管理任务状态,
- - Evet .`GET /tasks/{id}`Geri dönüş teslimatı.

客户端:

- 获取智能体卡片,
- 发送带 `returnImmediately`Haber,
- Sorgu tamamlanana kadar,
- 读取交付物──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在后台线程启动服务器,再运行客户端访问它──你会看到完整流程:发现、提交、轮询、交付物──

## 实际应用(Use It)

`outputs/skill-a2a-integrator.md`设计 A2A 集成:智能体卡片内容、任务模式、认证选择、流式或轮询──

## 交付成果(Gemiş Yap)

检查清单:

- **固定规范版本。**A2A                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `supportedInterfaces`条目都声明其  条目都声明其  条目都声明其`protocolVersion`,客户端则发送 `A2A-Version: 1.0`- Evet.
- **幂等任务创建。**重复提交(网络重试) Sadece bir görev oluşturulmalıdır.`messageId`- Evet.
- **交付物模式。**声明智能体回形状,消费者应验证──
- **限流 + 认证。**A2A 面向公网,应用标准Web安全措施──
- **失败任务进入死信。**随时检查模式,识别反复出现故障类型──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, müşteri bulma servisinin doğru teslimatı almadığını doğrula.
2. Çeviri: 1.0. Servisör ikinci beceri artırmak, yeni bir akıllı vücut kartı oluşturmak, görev biçiminde yazmak ve seçme becerileri geliştirmek.
3.  gerçekleştirmek `POST /message:stream`:以服务器发送事件(Server-Send Events) 应答(先发送 `task`, yeniden göndermek`statusUpdate`事件), ve final status'a girerken kapanır.
4. 阅读 A2A 规范(https://a2a-protocol.org/latest/specification/），指出规范要求但演示未实现的三项内容。
5. A2A kartı bulma ile MCP karşılaştır`listTools`列举服务器能力──自描述智能体与能力探测之间有什么权衡?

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

## 延伸阅读(Daha Fazla Okumak)

- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)Standards: standart kural
- [A2A v1.0.1 发布（release）](https://github.com/a2aproject/A2A/tree/v1.0.1)Bu derslerin bir parçası.`docs/specification.md`ile`specification/a2a.proto`
- [Google Developers Blog：A2A 公告（A2A announcement）](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/):2025 yıl 4 月发布文章
- [A2A GitHub 仓库（repo）](https://github.com/a2aproject/A2A): SDK ile gerçekleştirilmeye ilişkin
- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols）](https://arxiv.org/html/2505.02279v1):MCP、ACP、A2A、ANP karşılaştırma
