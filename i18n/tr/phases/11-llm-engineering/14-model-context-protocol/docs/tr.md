# 模型上下文协议(Model Kontext Protocol,MCP)

> MCP için AI 宿主(Host) 提供统一协议,用于发现和调用工具、资源与提示词──2026-07-28 修订版使该协议无状态(Stateless):能力与版本上下文随着每个请求传递,而不再依赖于绑定连接的握手(Handshake) 

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 区分 MCP 宿主、客户端(Müşteri)、服务器(Server)、传输方式(Transport)和服务器原语(Server Primitive)。
- MCP 2026-07-28'i içeren JSON-RPC'yi oluşturmak için gerekli olan veriyi oluşturmak
- Kullanım`server/discover`检查版本、身份与能力──
- Bu, bir araç, kaynak ve ipucu sözcüklerinin belirgin bir tür ve kaydedilen bilgi sonuçlarına dönüştürülmesidir.
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- Servislerin güvenliğini seçmek, aktarma ve onay sınırları.

## 问题(Problem)

Uygulamalarınız veritabanı sorguları, günlük işlemleri ve dosya okuma işlevlerine ihtiyaç duyar. Paylaşım anlaşması yoksa, her AI sunucusu aynı yeteneklere sahip olarak özel keşif, düzenleme, hata, aktarım ve yetki vererek kod yazmalıdır.

MCP, bu kapsamlı matçı küçültmüştür. Server yayınlama standartları olan JSON-RPC interfacesini. Protokolye uygun bir müşteri bu interfacesini bulabilir, model veya kullanıcıya gösterebilir, kullanır ve sonuçları açıklayabilir.

Önemli bir sınır kolaylıkla göz ardı edilir: MCP  Standartlaşımı iletişimdir. Bu, hangi araçları kullanılması gerektiğine karar vermez, inanılmaz içeriği güvenli hale getirmez ve durumsuz isteklerin kalıcı uygulama durumuna dönüşmesini de sağlamaz. Bu kararlar hala ev sahibi ve sunucu tarafından sorumludur.

## 概念(Konsep)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(Üç sunucu primitifi)

1. **工具（Tools）**Yapılacak hareketi kullanılabilir. Her bir araç adı vardır.
2. **资源（Resources）**URI'den ulaşılabilir ve kullanıcıya okunur.
3. **提示词（Prompts）**Host user display'ın tekrarlanabilir şablonu:

宿主就是 AI 应用――宿主 içindeki bir MCP 客户端 ve bir sunucu iletişimi――传输层在两者之间承载 JSON-RPC 消息――

### 无状态请求取代握手 (Halksiz istekler el sıkışmasını değiştirir)

MCP 2026-07-28 移除了 `initialize`和 `notifications/initialized`, ayrıca protokol sınıfı toplantısını kaldırdı.`params._meta`İçinde açıklama:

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

协议版和客户端能力是必需项, aynı zamanda müşteri olarak sunulmasını önermektedir.`_meta`、缺少必需字段或必需字段类型错误,都属于格式错误,返回无效参数(Büyük olmayan parametreler,`-32602`)── biçim doğru ama sunucu desteklemiyor versiyon 字符串会返回 `UnsupportedProtocolVersionError`(`-32022`)── servisör öncesini yeniden başlatmak için geçerli bir şekilde başvurmayı başarabilmektedir.

无状态, uygulamanın asla durumu koruyamayacağını anlamına gelmez, ancak durumun MCP'de saklanamayacağını söyler 连接或`Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄(Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每个请求仍必须检查授权──

### 发现与版本选择(Kahtaplama ve versiyon seçimi)

Her modern servisçi yerine getiriliyor.`server/discover`, sonuçları açıklanmış desteklenen sürüm,, yetenek ve sunucu olarak:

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

客户端 doğrudan diğer yöntemleri kullanabilir ve bir versiyon hatasını işleyebilir, ancak işlemlerin gösterme ve versiyon seçimi yeteneğini belirgin hale getirmesini sağlar.`-32022``UnsupportedProtocolVersionError`△其数据包含服务器修订版本数组 `supported`, ve reddedilen modified version `requested`- Evet.

Standartı giriş çıkış , studio)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `server/discover`探测──发现结果,或可识别的现代错误(例如 `UnsupportedProtocolVersionError`), tüm göstermektedir bu modern servisler.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `initialize`流程──旧版行为属于兼容代码,而非现代协议的默认路径──

### 显式结果( Sonuçlar açık)

2026-07-28 Kütle Anlaşmasının her bir sonucu var .`resultType`- ...

- `complete`İşlem tamamlandı.
- `input_required`%s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s %s`tools/call`- Evet.`resources/read`Ya da`prompts/get`Geri dön.

对于省略 `resultType`Bu, bir kullanıcı tarafından yapılması gereken bir işlemdir.

 server                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `_meta`İçeriyor`io.modelcontextprotocol/serverInfo` Bu kimlik, güvenlik kararları yerine gösterim, 日志 kayıt ve düzenleme için servisör tarafından kendiliğinden açıklanır.

列表和读取结果还携带 `ttlMs`ile`cacheScope`❖ Kesinlikle `tools/list`排序配合新鲜度提示,使客户端能够安全缓存发现结果,并提高提示词缓存 (Prompt Cache) 的稳定性.`cacheScope: public`允许共享缓存;`private`Yeniden kullanma kapsamı, aşağıdaki metinlerde sınırlı olacaktır.

### 线上消息格式与传输 (Böylesel ve taşıma biçimi)

MCP studio veya 可流式 HTTP Streamable HTTP)传输 JSON-RPC 2.0──

- Lütfen içeriyor`jsonrpc`- Evet.`id`- Evet.`method`和 `params`- Evet.
- 响应包含匹配                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `id`, ve `result`Ya da`error`- Evet.
- 通知(Bilgi) yok `id`Ve cevap beklemiyorum.

现代 Streamable HTTP 暴露一个接受 POST 的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON 对象,或一个限于该请求、以最终响应结束的服务器发送事件(Server-Sent Events,SSE) 流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立的MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`Ya da`Last-Event-ID`重放(Replay)。长时间持续的变更通知使用 `subscriptions/listen`POST, onun yanıtı olarak SSE 流 保持 open

### 无需服务器主动发起请求的客户端输入(Server tarafından başlatılan istekler olmadan müşteri girişleri)

Eski versiyon sunucuyu yollamaya izin veriyor.`sampling/createMessage`- Evet.`roots/list`Ya da`elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会回归`resultType: input_required`,并至少包含 `inputRequests`Ya da`requestState`之一──客户端收集所请求的输入, yeni JSON-RPC ID 和对应的使用`inputResponses`重试原方法; eğer sundu `requestState`Eğer yoksa, değerini geri ödeyecek.`inputRequests`, tekrar denemek için kayıp`inputResponses`- Evet.

根目录(根)、采样(サンプリング) 和日志(Logging) işlevi hala kullanılabilir, ancak artık kullanılmıyor, bu nedenle yeni gerçekleşme onları kullanmamalıdır。现有 Roots或 Sampling 请求在 MRTR 的 `inputRequests`İç aktarım, kesinlikle bağımsız bir sunucu olarak müşteriye JSON-RPC talep edilmez.

```figure
mcp-nxm-collapse
```

## 动手构建(Build It)

### 第 1 步:注册服务器接口 (server yüzeyini kaydetmek)

                                                                                                                                                                                                                                                              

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

随课程提供 `code/main.py`实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme Kapsamı) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme Kapsamı) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme Kapsamı) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme Kapsamı) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme Kapsamı) 实现还注册了资源和提示词――它特意使用标准库,让你看到每个消息封装 (Bildirme封面) 实现实现实现实现协议处理并交给SDK――

### 第 2 步: için her istek için fazladan veri (metadata) ekle)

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

Bu veriyi sadece bağlantılı nesne içinde saklama. Sunucu her istek üzerinde test edecektir.

### 第 3 步:可在列举前执行发现 (İşlese listeleme öncesi keşfedilebilir)

调用 `server/discover`,选择受支持的版本,再调用 `tools/list` Eğer biliyorsan,`-32022`, doğrudan ayarlayabilirsiniz `tools/list`- Evet.

演示按名称排序返回工具列表,并附加 `ttlMs`- Evet.`cacheScope`- Evet.`resultType`和服务器身份──工具调用返回已完成且不可缓存的结果, çünkü onun çıktısı mevcut durumuna bağlı olabilir──

### 第 4 步:将同一请求映射到HTTP(mapping the same request to HTTP)

远程 `tools/call`POST 包含与 JSON-RPC 请求体对应的请求头:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`Talepler ile birlikte`_meta`İçinde birleştirilmiş versiyon. Her bir JSON-RPC istek içermelidir.`Mcp-Method`, ve ile`method`Sadece bir şey.`tools/call`- Evet.`resources/read`和 `prompts/get`需要 `Mcp-Name`, değerleri birbirine uyumlu araç adı、 kaynak URI veya ipucu sözcüğü adı¬¬ı ayrıştırmalı, eksikliği gerekli istek başlığı veya değer uyumsuz olduğunda HTTP 400'e geri dönüp, hata kodı ile birlikte `-32020``HeaderMismatch`- Evet.

### 第5 步: 协议 durumunun dışında güvenlik önlemleri uygulamak

- Her HTTP Başvuruyu ve Seyirciyi
- Yerel sunucuyu yerel sunucuya bağlayın ve akışlı HTTP'yi test edin.`Origin`- Evet.
- Düzgünlük değişikliğinin araç işaretleri`destructiveHint: true`,并要求主批准──
- 显式传递目录和文件范围, 无依赖已废弃的根──
- Kaynak ve araç ihracatı güvenilmez bir veri olarak görülecektir.
- kullan stdio 时,将标准输出(stdout)专用于 JSON-RPC;诊断信息写入 stderr。

## 使用方法(Yap)

Bu ders defterinde çalışıyorum:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

İlk aşama rapor anlaşma sürümü bulundu`2026-07-28``demo-server`Sonra kontrol eder.`MCPClient.request`Her seferinde yeniden inşa edilecek .`_meta`❖ Bir istek için veriyi kaldırmak, gözlem sunucusu reddetmek.

## 交付成果(Gemiş Yap)

`outputs/skill-mcp-server-designer.md`İş alanını durumsuz MCP'ye dönüştürmek için tasarlanmıştır. Bu, sonuçları bulma gereksinimine sahiptir.

## MCP'ye derinlemesine girmeye devam edin.

Bu ders, bir protokol modeli için hazırlanmıştır.

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)Kapalı giriş biçimi, yapılandırılmış içerik, yollar, veri, şeffaflık, tamamlayıcılık, ayrıca protokol hataları ve araç alanındaki hataları kapsar.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(Idempotency)、背压(Backpressure)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、制品来源、不可变版本固定、运行时漂移、Registry 状态、准入证和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)Altın örnek ve örnek iletişim kayıtları, sıkı ayırt etme protokolü sürümü, SDK farklılık testi, temsilci kanıt, hassaslık, sağlık kapısı ve yayın dönüşümleri kapsamaktadır.

Hizmetçi bir ekip veya bir güven sınırı geçince, bu dersleri sırayla öğrenin.

## 练习(Eğitimler)

1. 添加 `subtract`工具,确认 `tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(Bükülmüş Params,`-32602`)¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬`2025-11-25`,验证返回 `-32022`, onaylamak `requested`Çıkışlar:`supported`Orta seçim versiyonu:
3. Oluşturma işlemleri ekle sunucu üretimi `draftId`Bu, bir uygulama durumu değil, bir protokol toplantısı neden olduğunu açıklamak için bir işlem getirmek zorunda.
4. Kullanıcı onaylamasından kaynaklı araçları geri gönder `input_required`Yeni kimlik kullan.`inputResponses`条目和原样 `requestState`重试原调用, kendiliğinden client'in JSON-RPC sunucusu oluşturma
5. 勾勒兼容两时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应, yalnızca tanınmaz hatalar veya aşırı zamanlarda ortaya çıktığında geri dönmeye izin verilir.`initialize`- Evet.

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

## 延伸阅读(Daha Fazla Okumak)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
