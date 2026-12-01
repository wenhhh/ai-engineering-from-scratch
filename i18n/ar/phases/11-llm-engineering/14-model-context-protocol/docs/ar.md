# 模型上下文协议(موديل بروتوكول السياق،MCP)

> MCP للضيف الذكي (مضيف) يوفر اتفاقية واحدة، للاكتشاف والتحديد الأدوات الموارد والنصائح الكلمات.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- 区分 MCP 宿主、客户端(عميل)、服务器(خادم)、传输方式(نقل) و服务器原语(خادم بدائي)。
- 构建包含MCP 2026-07-28 مطلوبة من البيانات JSON-RPC
- استخدام `server/discover`检查版本、身份与能力──
- من الأدوات والموارد والنصائح تعود إلى نتائج ذات نوع محدد ومعلومات تخزينها.
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- لخدمة اختيار حالة الأمن، الحدود الإرسال والإصدار.

## مشكلة (المشكلة)

تطبيقك يحتاج إلى وظيفة استفسار قاعدة البيانات  عمليات التاريخ والقراءة الملفات

MCP 缩小了这个集成矩阵──服务器发布标准的 JSON-RPC 接口──符合协议的客户端可以发现该接口、将其展示给模型或用户、调用它并解释结果,而无需针对特定服务器编写适配器 (适配器) 

هناك حدة مهمة يمكن تجاهلها بسهولة: إن MCP  قياسية هي الاتصالات ‬، لا يقرر النموذج الذي يجب استخدامه، لن يجعله غير مؤمنا، ولا سيصبح الطلبات دون حالة حالة حالة تطبيق دائمة ‬، ومازال هذه القرارات مسؤولة عن مضيفك وخادمك‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## مفهوم (المفهوم)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(الأطراف الأولى للخدم الثلاثة)

1. **工具（Tools）**يـُمكن تدوينها. كل أداة تُسمى بـ:
2. **资源（Resources）**يُعرف بـ URI 寻址且可供客户端读取的内容──
3. **提示词（Prompts）**هو المضيف يمكن أن يظهر للمستخدمة نماذج قابلة للاستعادة.

المضيف هو AI  تطبيق ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 无状态请求取代握手(طلبات غير رسمية تحل محل ضغط اليد)

المملكة المتحدة 2026-07-28 移除了 `initialize`和 `notifications/initialized`, أيضاً نقلت من المحادثة`params._meta`معنى هذا الطلب:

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

协议版本和客户端能力是必需项,建议同时提供客户端身份──缺少 `_meta`、缺少必需字段或必需字段类型错误,都属于格式错误,返回无效参数(غير صالحة`-32602`)── الصيغة صحيحة لكن الخادم لا يدعم الإصدار `UnsupportedProtocolVersionError`(`-32022`(■) الخادم لا يحتاج إلى استعادة سجلات المفاوضات السابقة، على أن يعالج طلبات فعالة■

لا يعني عدم وجود حالة أن التطبيق لا يمكن أن يحافظ على حالة، بل يقول أن حالة لا يمكن أن تختبئ في MCP  اتصال أو `Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄(Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每个请求仍必须检查授权──

### 发现与版本选择(اكتشاف واختيار الإصدار)

كلّ خدمة حديثة تمّ تحقيقها`server/discover`, ونتيجةً لها أعلن عن الإصدار المدعوم والقدرة والصحة الخادم:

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

يمكن للمستخدم استخدام الطرق الأخرى مباشرة ومعالجة إصدار الخطأ ، ولكن اكتشاف التشغيل يجعل القدرة على عرض والإصدار اختيار تصبح واضحة.`-32022``UnsupportedProtocolVersionError`△ها البيانات تحتوي على الخادم`supported`، و إصدار مُعدل رفض`requested`.

في معيار输入输出(استديو)传输上,兼容两个时代的客户端使用 `server/discover`探测──发现结果,或可识别的现代错误(例如 `UnsupportedProtocolVersionError`), كل ما يظهر أنه هو الخادم الحديث.`initialize`流程── النسخة القديمة من السلوكيات تنتمي إلى ضمنية المفروضات، وليس إلى طريق الاختيار في الاتفاق الحديث──

### 显式结果(النتائج واضحة)

2026-07-28 كل نتيجة للاتفاقية الأساسية`resultType`:

- `complete`تعبر عن أن عملية الإنجاز قد تم
- `input_required`تعبر عن أن الخادم يحتاج إلى عدة مرات للعودة إلى الطلبات (Multi Round-Trip Requests)`tools/call`.`resources/read`أو`prompts/get`عودوا إليها

对于省略 `resultType`نتيجة النسخة القديمة، يجب أن ينظر إلى المستخدم على أنه قد تم.

 الخادم يجب أن يكون في كل نتيجة `_meta`中包含 `io.modelcontextprotocol/serverInfo` إعلان عن هذا الهوية من قبل الخادم، لا يستخدم في إظهار ‬ ‬ ‬ ‬ ‬ سجلات وتحقيقات، وليس في اتخاذ قرارات أمنية‬

列表和读取结果 `ttlMs`مع`cacheScope` التأكد`tools/list`排序配合新鲜度提示,使客户端能够安全缓存发现结果,并提高提示词缓存(Prompt Cache) 的稳定性──`cacheScope: public`允许共享缓存`private`سوف يستخدم المدى المحدد في المستخدمين

### 线上消息格式与传输 (شكل السلك والنقل)

MCP 通過 ستديو أو可流式 HTTP(Streamable HTTP)传输 JSON-RPC 2.0。

- رجاءً`jsonrpc`.`id`.`method`和 `params`.
- 响应包含匹配 `id`، و`result`أو`error`.
- 通知(إعلان)没有 `id`، ولا تتوقع الإجابة

现代 Streamable HTTP 暴露一个接受 POST 的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON 对象,或一个限于该请求、以最终响应结束的服务器发送事件(服务器发送事件,SSE) 流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立 MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`أو`Last-Event-ID`重放(Replay)。长时间持续的变更通知使用 `subscriptions/listen`POST, its response as SSE 流保持開啟──

### 无需服务器主动发起请求的客户端输入(دخول العميل دون طلبات من الخادم)

旧修订版允许服务器通过流发送 `sampling/createMessage`.`roots/list`أو`elicitation/create`等请求──当前协议改用多轮往返请求──符合条件的工具调用、资源读取或提示词获取会回归`resultType: input_required`,并至少包含 `inputRequests`أو`requestState`واحد. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .`inputResponses`重试原方法; إذا تم تقديمها `requestState`, إذا كان هناك`inputRequests`, حاولت مرة أخرى`inputResponses`.

根目录(根)、采样(样本) 和日志(Logging) وظيفة لا تزال قابلة للاستخدام، ولكن تم التخلي عنها، لذلك فإن الوصول الجديد لا ينبغي أن يستخدمها.`inputRequests`داخل传递,绝不能作为独立的服务器到客户端 JSON-RPC 请求;;优先使用显式文件或目录参数、资源URI、服务器配置,以及与模型供应商直接集成;;studio 诊断使用标准错误(stderr),生产遥测(Telemetry) 使用OpenTelemetry。

```figure
mcp-nxm-collapse
```

## 动手构建(بنيها)

### 第 1 步:注册服务器接口(سجل سطح الخادم)

على الرغم من التغييرات التي حدثت في طلب العقد، فإن التسجيل لا يزال بسيطًا:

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

随课程提供的 `code/main.py`实现还注册了资源和提示词──它特意使用标准库,让你看到每个消息封装(封装),而不是把协议处理交给SDK──

### 第2 步: للطلب كل بيانات إضافية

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

لا تترك هذه البيانات فقط لتكون موجودة في كائن متصل. الخادم سوف يختبرها في كل طلب.

### 第 3 步:可在列举前执行发现 (بإختيار اكتشاف قبل إدراجها)

调用 `server/discover`, اختيار مقبولة النسخة , إعادة استخدام `tools/list` إذا كنت تعرف النسخة并能处理 `-32022`، ويمكن أيضاً التدوين مباشرة`tools/list`.

演示按名称排序返回工具列表,并附加 `ttlMs`.`cacheScope`.`resultType`ووصف الخادم. أداة استخدام العودة قد تمت وتحتمي نتائج تخزينها، لأن إصدارها قد يعتمد على الحالة الحالية.

### 第 4 步:将同一请求映射到HTTP(خريطة نفس الطلب إلى HTTP)

远程 `tools/call`POST 包含 مع JSON-RPC طلبات للمساعدة:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`الطلب يجب أن يتوافق مع`_meta`中的版本一致── كل JSON-RPC الطلبات يجب أن تتضمن `Mcp-Method`, و مع`method`واحد فقط`tools/call`.`resources/read`和 `prompts/get`需要 `Mcp-Name`, يجب أن تكون قيمتها متطابقة جداً باسم الأداة,, URI المورد أو اسم كلمة النص.`-32020``HeaderMismatch`.

### 第5 步: تنفيذ تدابير أمنية خارج حالة الاتفاقية

- لكل HTTP طلبات ومرحلة
- لنشر الخادم المحلي إلى المضيف المحلي ، و لنشر HTTP`Origin`.
- لتحديد حالة الوسائل`destructiveHint: true`,并要求 المضيف الموافقة
- 显式传递目录和文件范围,不依赖已废弃的根――
- إصدار الموارد والأدوات يعتبر بيانات لا يمكن الاعتماد عليها.
- استخدام ستديو 时,将标准输出(stdout) خصيصاً لـ JSON-RPC;

## استخدامها)

في دراسة:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

أول صفحة تقرير قد وجدت النسخة الاتفاقية`2026-07-28``demo-server`‬ ‫ثم تحقق`MCPClient.request`: سوف يكون لتنظيم إعادة بناء`_meta` تحويل البيانات من طلب، ورفض الخادم الملاحظ ذلك.

## 交付成果(شحن ذلك)

`outputs/skill-mcp-server-designer.md`تحويل مجال الأعمال إلى MCP بدون حالة 设计── its acceptance  requirements have detecting results、 per request元 data strategy、 sequence determination and containing list of cache information、 صريحة الحالة الحكم、 نقل طلبات رأس٬ تمكين والتصديق قواعد‬

## 继续深入 MCP(استمر في الغوص العميق في MCP)

هذا الدور تعريف النموذج الميثاق. المرحلة 13 سوف تقسيم أربع حدود إنتاج إلى برنامج مستقل لإنشاء وتجربة:

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)يشمل وضع المدخل المغلق، والمحتوى المهيكلي، والحصول على البيانات، والشفافية، والإمكانيات المكتملة، فضلا عن التمييز بين خطأ في الاتفاقية والخطأ في مجال الأدوات.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(إعفاء)、背压(压力)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、制品来源、不可变版本固定、运行时漂移、登录状态、准入证书和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)涵盖黄金样本与反例通信记录、严格区分协议版本时代、SDK 差异测试、代理证据、脱敏、健康门和发布回滚──

عندما يتحرك الخادم عبر الفريق أو الحدود، يرجى تعلم هذه الدورات حسب الترتيب.

## 练习(تمارين)

1. إضافة`subtract`工具,确认 `tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(الفقود غير صالحة،`-32602`)¬ إعادة إرسال إصدار صحيح ولكن غير مدعوم`2025-11-25`, تجربة عودة`-32022`, تأكد`requested`回传该修订版本,并从 `supported`中选择版本──
3. لإنشاء عمليات إضافة الخادم المنتجة `draftId`ثم يجب أن تطلب عملية جديدة يجب أن تحمل هذه العنصرة.
4. من حاجة للمستخدم تأكيد الادوات العودة `input_required`استخدام هوية جديدة`inputResponses`条目和原样 `requestState`重试原调用، لا تقوم بتصميم الخادم على حدة إلى خادم العملاء JSON-RPC
5. 勾勒兼容两个时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应,只允许回归到出现无法识别的错误或超时时`initialize`.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
