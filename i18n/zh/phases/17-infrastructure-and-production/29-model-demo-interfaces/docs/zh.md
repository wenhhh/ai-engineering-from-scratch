# 模型演示界面  从函数到可共享应用

> 模型演示只有一个契约:一次输入,一次调用和一次输出. 在分享链接之前,先为每个部分设定好上限.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## 学习目标

- 写出模型演示的输入,模型调用与输出契约,并为每个部分设置上限.
- 使用标准库构建包含单个HTML页面,一个JSON端点和一个服务端推送事件,
- 按开销从低到高的顺序输入,并返回能够告诉用户下一步的动作的JSON 错误.
- 根据客户端令牌桶,每日使用量上限和可选访问令牌保护公开演示.
- 编写既不保留输入文本也不记录客户端地址的请求日志──
- 与两个框架版本的标准库演示相比,并指出演示何时必须升级为正式产品.

## 问题背景

你的模型已经在笔记本上运行了.现在评审员想试10条输入,客户也想在手机上看一个结果,但他们都不会打开笔记本.

单元格既没有输入限制,也没有进步显示. 它的报道是你看懂的堆跟踪,而且运行时直接使用你的凭证和预算.

- 用户贴上了4万字符的文档,调用模型跑了一分钟后收到大量的异常收费.
- 一分钟内发出了500个请求,每次都在烧你付费模型调用.
- 页面卡住八秒没有任何提示,因此用户再次连续点击四次提交按.
- 服务端日志把每条输入都存储下来,其中恰恰包含一个客户的账户.

演示界面使用很少的代码就能住这些故障. 本课首先使用Python 标准库从零实现一个版本,让你看清每个环节;然后再使用两个常用的框架实现相同的演示,对比它们在默认行为上的差异.

## 核心概念

### 演示就是一份契约

每个模型演示由三个部分组成:输入是用户允许发送的内容,模型调用输入转换为输出,输出是用户看到的结果其中包括错误信息.

在写页面之前,先把这份契约写清楚:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

笔记本没有任何限制对这三个部分;演示服务则为每个部分设定上限,并对所有客户端统一执行.

```mermaid
flowchart LR
  Page[HTML form] --> Size[Body size check]
  Size --> Token[Access token check]
  Token --> Bucket[Token bucket per client]
  Bucket --> Valid[Input validation]
  Valid --> Cap[Daily usage cap]
  Cap --> Model[Model call]
  Model --> Reply[JSON reply or token events]
  Size -.->|413| Err[JSON error with a hint]
  Token -.->|401| Err
  Bucket -.->|429| Err
  Valid -.->|422| Err
  Cap -.->|503| Err
```

所有检查按费用从低到高的次执行.非法请求将在第一条未经过检查处被拦截,几乎不消耗服务端资源;模型调用放在最后,因为它是唯一花钱的步骤.

### 在模型运行前完成校验

浏览器可以在发请求前先做检查.`maxlength`和 `required`属性无需网络往返就能给用户反,但这些检查仅适用于实际用户.

按开销顺序编排服务端检查:

1. 读取`Content-Length`请先直接拒绝超限内容.
2. 解析 JSON 请求体,拒绝不是 JSON 对象的请求体.
3. 校验字段,拒绝空文本、超长文本以及包含控制字符的输入.
4. 只有通过全部检查的请求消耗一次调用模型.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

标准名称.

样本输入也属于输入设计的一部分. 样本能告诉用户合理的输入长什么样,也能让评审员进行一键测试. 对于每个输出类别,最好为每种输出类别选择一个样本.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. 如果页面没有反,用户根本分不清是模型慢还是页面挂着.

本课页面提供四种反:

- 要求执行期间禁用提交按──
- 显示已耗时,并每100毫秒更新一次.
- 收到首个代币 时显示首字时间
- 请结束时显示总耗时.

在学习中[推理指标](../../08-inference-metrics-goodput/)时,首字时间 (TTFT) 是服务端指标;而演示页面则在浏览器中测量并将相同数字显示给用户.

### 用流式方式发送输出

语言模型一次只生成一个代币. 如果服务端等到最后一个代币 生成完才回来,用户就等到整个生成时间;如果服务端每一个代币就立即发行,用户在首字到达后就能开始阅读.

实现这一点的标准形式是服务端推送事件 (SSE) ⋅响应内容类型为`text/event-stream`事件中的每一个事件`event:`和 `data:`行组成,以空行结束.

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于SSE的`EventSource`接口,但它只支持发送 GET 请求.GET 请求将输入塞进URL,而Web 服务器和代理都将 URL 写进访问日志.因此本演示改用JSON 请求体的 POST 请求,页面通过.`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应有一个单次的JSON响应不会遇到的问题:服务端在发发出第一个代币之前已经发送了200个状态码,然后即便模型失败也无法改变状态行.`error`事件,再由页面将呈现为错误提示.

在构建中[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时,由框架替你通过SSE发送代币;本课则亲自实现这个协议,让你看清服务端发送的每一行数据.

### 写出用户可以采取行动的错误

错误消息有两个职责:告诉用户发生了什么,以及告诉用户下一步该怎么做.

在本演示中,每个条错误都采用相同的JSON结构:

```json
{
  "error": {
    "code": "text_too_long",
    "message": "The text has 812 characters. The limit is 500.",
    "hint": "Shorten the text to 500 characters or fewer.",
    "request_id": "a8f3c2b435e3"
  }
}
```

- `code`是稳定不变的标识名称,客户端代码和测试都比较对错误类型.
- `message`陈述事实,并给出用户需要看到的具体数字.
- `hint`为用户指明可执行的下一步操作.
- `request_id`把用户的报错反关联到一个具体日志记录.

RFC 9457 为HTTP API 定义了名为问题细节的标准错误格式. 本演示是为了教学目的使用更精简的结构;当其他团队要调用你的API时,请采用RFC 9457。

### 安全地分享公开链接

需要为每种风险做好防线:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

令牌桶由两个数值决定:容量 (容量) 代表单个客户端允许的最大突发请求数量,补充速度 (补充速度) 代表长期平均请求速度.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

让牌桶为空时,服务端回来`429 Too Many Requests`△RFC 6585 定义了 429 状态码,并允许服务端附带`Retry-After`响应头.本演示每次的限制流都加上了响应头,给出了距离下一个令牌的预备数秒;页面读取该值后将在应对时间内禁用提交按.

本演示将客户端IP地址作为令牌桶的键. 如果服务部署后反向代理,所有请求都看起来来自代理地址,导致所有用户共享相同的桶.

在学习中[AI 网关](../../19-ai-gateways/)网关会按租户施施加限流;演示服务也需要小规模的同类控制.单个客户端限流能够管理每个来源,但不管不住整个总量,甚至一百个客户端各自遵守规则,合起来仍然可能耗尽全部预算.

现在,我们需要谨慎待待.`http.server`默认处理器将客户端IP和完整请求行输出到标准错误流;如果输入位于URL中,它就会直接落日志. 本演示取代了默认日志输出:每个请求只写一个条包含路由,状态码,错误码,延迟和输入长度的记录.

保存的信息坦诚告知用户. 演示页面 说明服务端只记录文本长度,从不保存文本本身.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单个过程中──当下信号出现时,就说明演示已经成长为产品:

- 团队外员每周都在使用它.
- 有人开始询问可用性标志 (SLA),或反服务机.
- 用户要求登录账号,保存结果或查看历史记录.
- 每周的模型调用费用成为预算中的独立条款.
- 输入开始包含受合同或法律约束的数据.

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

看到这些信号时,应该把演示转移到生产级的LLM应用程序, 构建的生产技术上,

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件中`code/main.py`中,不依赖任何标准库以外的第三方包――先运行自检测试:

```bash
python3 code/main.py
npx tsx code/main.ts
```

自检会依次验证输入验证器、令牌桶、流式事件格式以及一次完整的本地 HTTP 往返:它在空端口上升服务、发送三条请求、停止服务并退出.只有当你需要通过浏览器交互时,重新启动常驻服务:

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

在浏览器打开`http://127.0.0.1:8000`△按Ctrl+C即可停止服务──

### 第1步:模型调用

这里的模型是一个玩具关键词计数器:它将文本标记为正面,负面或中性,并个别标记 生成一段简短回复.

```python
def classify(text):
    words = WORD_RE.findall(text.lower())
    positive = sum(1 for word in words if word in POSITIVE)
    negative = sum(1 for word in words if word in NEGATIVE)
    score = (positive - negative) / max(1, positive + negative)
    if score > 0:
        label = "positive"
    elif score < 0:
        label = "negative"
    else:
        label = "neutral"
    return {"label": label, "score": round(score, 3), "positive_cues": positive,
            "negative_cues": negative, "words": len(words)}


def generate(text):
    result = classify(text)
    reply = (
        f"Label: {result['label']}. Positive cues: {result['positive_cues']}. "
        f"Negative cues: {result['negative_cues']}. Words read: {result['words']}."
    )
    parts = reply.split(" ")
    yield parts[0]
    for part in parts[1:]:
        yield " " + part
```

接入真实模型时只需要更换`generate`其他部分一概不动──在函数内部调用远程API或本地模型,保持接口签名不变:输入字符串,产出代币流──校验器、各类限流上限和前端页面全部继续沿用──

### 第2步:校验与错误响应

使用单一异常类型承载所有错误,内部保存HTTP状态码,稳定错误码,消息正文,操作提示及可选响应头.

```python
class DemoError(Exception):
    def __init__(self, status, code, message, hint, headers=None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.hint = hint
        self.headers = dict(headers or {})


def validate_text(payload, max_chars=MAX_CHARS):
    if "text" not in payload:
        raise DemoError(422, "missing_text", 'The field "text" is missing.', 'Add a "text" field with your input.')
    text = payload["text"]
    if not isinstance(text, str):
        raise DemoError(422, "text_not_string", 'The field "text" is not a string.', "Send the input as a string.")
    text = text.strip()
    if not text:
        raise DemoError(422, "empty_text", "The text is empty.", "Type a sentence or pick an example.")
    if len(text) > max_chars:
        raise DemoError(422, "text_too_long", f"The text has {len(text)} characters. The limit is {max_chars}.",
                        f"Shorten the text to {max_chars} characters or fewer.")
    if CONTROL_RE.search(text):
        raise DemoError(422, "control_characters", "The text contains control characters.",
                        "Remove the hidden characters, then send the text again.")
    return text
```

校验器首先删除首尾空白字符,因此只包含空格的输入将被判定为空文本,并提示用户填写内容.`check_body_size`与`parse_json_body`采用同样的模式处理411、413、415 和 400 错误;`error_body`则把任意`DemoError`转换为核心概念一节约定的JSON格式――

### 第3步:令牌桶

```python
class TokenBucket:
    def __init__(self, capacity, refill_per_second, now):
        if capacity < 1:
            raise ValueError("capacity must be at least 1")
        if refill_per_second <= 0:
            raise ValueError("refill_per_second must be positive")
        self.capacity = float(capacity)
        self.refill_per_second = float(refill_per_second)
        self.tokens = float(capacity)
        self.updated = now

    def take(self, now, cost=1.0):
        elapsed = max(0.0, now - self.updated)
        self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_per_second)
        self.updated = now
        if self.tokens >= cost:
            self.tokens -= cost
            return 0.0
        return (cost - self.tokens) / self.refill_per_second
```

`take`放行请求时返回0.0,否则返回距离桶内足以令牌所需的秒数;服务端将该值升高后写入 `Retry-After`响应头

`RateLimiter`使用 `OrderedDict`为了每个客户端维护一个令牌桶,并使用锁保护字典,因为`ThreadingHTTPServer`通过独立的路线处理每一个请求.`max_clients`时,限流器淘汰最长未发送的客户端条目 被淘汰的客户端下一次访问时将重新获得满桶令牌.`max_clients`设为高于预期活跃客户端数量的值──

限流器接收一个`clock`参数,测试代码会传入 `FakeClock`没有必要真正等待,就能把时间快速进十秒.`UsageCap`也采用相同的时钟模式统计每天总量:它按86,400秒的固定时间窗口计数,并在计数达到上限时返回下一个窗口开放的剩余秒数.

### 第四步:流式输出

```python
def sse_event(event, data):
    payload = json.dumps(data, separators=(",", ":"), ensure_ascii=False)
    return f"event: {event}\ndata: {payload}\n\n".encode("utf-8")


def stream_events(text, generate_fn=generate, delay=0.0, sleep=time.sleep):
    count = 0
    try:
        for token in generate_fn(text):
            yield sse_event("token", {"index": count, "text": token})
            count += 1
            if delay:
                sleep(delay)
    except Exception:
        yield sse_event("error", MODEL_ERROR)
        return
    result = classify(text)
    yield sse_event("done", {"label": result["label"], "score": result["score"], "tokens": count})
```

`json.dumps`会把字符内部的变行符转义为`\n`两个字符,所以每个事件只有一行`data:`没有任何变化.

生成器内部捕获模型异常并发送 `error`事件,因为服务端之前已经发出了HTTP状态行.`delay`与`sleep`参数用于在浏览器演示中放慢流式输出节奏,同时让单元测试保持极快运行.

### 第五步:请求处理器

`DemoHandler`继承自`BaseHTTPRequestHandler`根据前文所述的开销顺序执行检查:

```python
def do_POST(self):
    app = self.server.app
    request_id = uuid.uuid4().hex[:12]
    client_id = self.client_address[0]
    started = time.perf_counter()
    route = self.path if self.path in self.routes else "other"
    status, code, chars = 200, None, 0
    try:
        declared = self.headers.get("Content-Length")
        try:
            if route == "other":
                raise DemoError(404, "not_found", "This endpoint does not exist.",
                                "Send requests to /api/predict or /api/stream.")
            size = check_body_size(declared, app.config.max_body_bytes)
        except DemoError:
            self.drain(int(declared) if declared and declared.isdigit() else 0)
            raise
        try:
            body = self.rfile.read(size)
        except TimeoutError:
            self.close_connection = True
            raise DemoError(408, "request_timeout", "The request body did not arrive in time.",
                            "Send the request again with the full body.") from None
        app.admit(client_id, self.headers.get("Authorization"))
        text = app.read_text(self.headers.get("Content-Type"), body)
        chars = len(text)
        app.charge()
        if route == "/api/predict":
            self.send_json(200, predict(text), request_id)
        else:
            code = self.send_stream(text, request_id)
    except DemoError as err:
        status, code = err.status, err.code
        self.send_error_json(err, request_id)
    except TimeoutError:
        status, code = 408, "request_timeout"
        self.close_connection = True
    except Exception:
        status, code = 500, "internal_error"
        self.send_error_json(DemoError(500, "internal_error", "The server failed on this request.",
                                       "Try again. Quote the request id if you report the problem."), request_id)
    finally:
        latency_ms = (time.perf_counter() - started) * 1000
        app.log.record(request_id, route, client_id, status, chars, latency_ms, code)
```

`admit`负责校验访问令牌与令牌桶;`charge`负责检查每天的上限,并将其最后执行,确保只有合法请求才会消耗配额.`finally`块中写入一条日志记录――日志只记录 `route`而非原始路径,因为路径中可能包含带有有用户文本的查询字符串.

其他四个容易遗漏的关键细节:

- 在处理器类上设置`timeout = 10`:当客户端中途停止发送数据时及时关闭连接时,否则声明100字节,但只发出10字节的客户端将永久占用一个服务线程.处理器将带回请求 id的408 JSON 错误并关闭连接;流开始后如果发生超时,由于状态行已经发出,只需直接关闭连接即可.
- 覆写`log_message`且不输出任何内容:删除包含客户端IP和请求的标准库自带的默认日志行.
- `drain`会读取并丢弃最多64 KiB被拒绝的数据:RFC 1122 指出,当主机在接入套中还没有读取数据时直接关闭连接,TCP会发送RST,这可能导致客户端收到413 错误响应.
- `send_stream`捕获`BrokenPipeError`并关闭生成器:当用户关闭浏览器标签页面时,模型立即停止继续生成,不再产生多余开销.

`BaseHTTPRequestHandler`默认使用HTTP/1.0,因此服务端关闭连接即标志着流式响应体结束;支持HTTP/1.1的服务器则会改用分块传输编码 (分块传输编码) 实现同样的效果.

### 第6步:前端页面

`render_page`返回单个包含内联样式和内联脚本的HTML文档,不加载任何外部脚本、字体或图片──页面脚本如下方式阅读事件流:

```javascript
const reader = response.body.getReader();
const decoder = new TextDecoder();
let buffer = "";
while (true) {
  const chunk = await reader.read();
  if (chunk.done) { break; }
  buffer += decoder.decode(chunk.value, { stream: true });
  let cut = buffer.indexOf("\n\n");
  while (cut >= 0) {
    const frame = parseFrame(buffer.slice(0, cut));
    buffer = buffer.slice(cut + 2);
    cut = buffer.indexOf("\n\n");
    if (frame.event === "token") { output.textContent += frame.data.text; }
  }
}
```

网络分片很可能在单个事件中被截断,因此读者将未完成的部分留下.`buffer`在中,直到分隔空行到再解析.

页面使用`textContent`而不是`innerHTML`写入模型输出.模型输出属于不可信文本:假设页面把它作为HTML插入,而回复中恰好带带`onerror`属性元素,该属性可以在用户浏览器中执行恶意代码.

服务端还会发送`Content-Security-Policy`响应头,设为`default-src 'none'`浏览器会拒绝执行任何其他脚本,包括攻击者注入页面的脚本.

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### 第7步:运行并试图穿过它

首先启动服务,然后再在第二端使用.`curl`发送7次请求. 令牌桶容量为5桶,每2秒补充1个新令牌:

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

等待10秒让令牌满后发送一条空文本:

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

使用关闭输出缓冲的 `curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

设置在启动服务前`DEMO_ACCESS_TOKEN`页面将自动染出应对令牌输入框:

```bash
export DEMO_ACCESS_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(24))')"
echo "$DEMO_ACCESS_TOKEN"
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

运行单元测试:

```bash
python3 -m unittest discover -s code/tests -v
```

 HTTP 测试会在端口 0 上启动服务,由操作系统自动分配空端口;`tearDown`会停止服务并确认其工作线程已退出.

## 实际应用

有两个Python框架可以使用更少的代码构建类似的演示:Gradio 和 Streamlit. 下面的两个例子均直接从`main.py`导入契约,因此输入校验器和模型函数完全一致;运行`main.py`或单元测试不需要安装这两个框架.

### 围绕单个函数拼装组件

通过输入和输出组件描述契约,再使用生成器函数逐步输出部分结果.

```python
import os

import gradio as gr

from main import EXAMPLES, MAX_CHARS, DemoError, classify, generate, validate_text


def label_text(text):
    try:
        clean = validate_text({"text": text})
    except DemoError as err:
        raise gr.Error(f"{err.message} {err.hint}")
    label = classify(clean)["label"]
    reply = ""
    for token in generate(clean):
        reply += token
        yield reply, label


demo = gr.Interface(
    fn=label_text,
    inputs=gr.Textbox(label="Text to label", lines=5, max_length=MAX_CHARS),
    outputs=[gr.Textbox(label="Reply"), gr.Textbox(label="Label")],
    examples=list(EXAMPLES),
    flagging_mode="never",
)

if __name__ == "__main__":
    demo.queue(max_size=20).launch(auth=("demo", os.environ["DEMO_PASSWORD"]))
```

每次`yield`整个城市将替换当前输出值,因此函数每一步都必须产生到当前累积的完整回复.

公共分享链接 首先请务必显式设置 `flagging_mode`△默认模式会显示一个标记 (标签) 按,用户点击后 Gradio 会把输入和输出写入服务端磁盘上的CSV文件;设为 `"never"`即可移除该按──

`queue(max_size=20)`默认发射上限是每个事件同时运行一次调用,这意味着慢模型在调高发发发前每次只能服务一个用户.

### 每次输入都会整页重写脚本

每当用户改变任意控制件时,Streamlit将从头到尾重新执行整个脚本;使用单表 (单表) 形式可以将多个控制件的值在一起,等用户点击提交按后再成批发出.

```python
import streamlit as st

from main import EXAMPLES, MAX_CHARS, DemoError, classify, generate, validate_text

st.title("Toy sentiment demo")
st.caption("Do not paste private data.")

example = st.selectbox("Start from an example", ["", *EXAMPLES])
with st.form("demo"):
    text = st.text_area("Text to label", value=example, max_chars=MAX_CHARS)
    submitted = st.form_submit_button("Run model")

if submitted:
    try:
        clean = validate_text({"text": text})
    except DemoError as err:
        st.error(f"{err.message} {err.hint}")
    else:
        st.write_stream(generate(clean))
        st.write(f"Label: {classify(clean)['label']}")
```

`st.write_stream`可以直接接收生成器,并写出每分片,`@st.cache_resource`由于每次提交都会重写脚本,这个装饰器能保证所有会话都共享相同的模型实例.

### 方案的默认行为对比

| 需求 | 标准库（本课实现） | Gradio | Streamlit |
|------|--------------------------------|--------|-----------|
| 表单、示例与结果区 | 自行编写 HTML | `Interface` 根据组件与 `examples` 自动生成 | 通过 `st.text_area`、`st.selectbox` 等控件组合 |
| 输入长度上限 | 页面 `maxlength` 与服务端校验 | `Textbox` 的 `max_length` | `st.text_area` 的 `max_chars` |
| 分段流式输出 | 手写 SSE 与流式读取器 | 生成器函数，每次 `yield` 替换输出 | 将块生成器传给 `st.write_stream` |
| 进度展示 | 手写计时器 | 由 `show_progress` 控制输出区进度条 | `st.write_stream` 随块到达即时显示 |
| 面向用户的错误 | 包含 `code`、`message`、`hint`、`request_id` 的 JSON | `raise gr.Error(...)` 展示错误提示 | `st.error(...)` 展示错误提示 |
| 并发模型 | 每请求一个线程，无上限 | 请求队列，默认每事件并发 1 | 每个会话每次交互重跑一次脚本 |
| 公开分享链接 | 自行部署服务端与域名 | `launch(share=True)` 生成一周过期的链接 | 自行部署应用到服务器 |
| 登录鉴权 | Bearer 访问令牌校验 | `launch(auth=...)` 用户名密码认证 | `st.login()` 接入 OpenID Connect 提供商 |
| 限流与费用上限 | 令牌桶与每日用量上限 | 自行编写，从请求中提取客户端地址 | 自行编写 |
| 框架落盘的输入 | 日志只记输入长度 | 标记样本写入 CSV（除非设置 `flagging_mode="never"`） | 由你的代码决定 |

框架省力最多是页面层:表单,示例,进步展示和流式呈现;而在应对公开链接风险上,框架帮助你底部分很少. 不管采用哪种方案,流量限制,成本上限和日志隐私,你必须自己把这些部分分开,正是为了让你知道在进入框架后重点检查哪些地方.

## 交付物品

本课交付 `outputs/skill-demo-interface-checklist.md`△将模型演示说明或代码交给它,它将针对契约,反,错误和公开链接控制的每个项目通过或失败的评审结果,并附加每个失败的具体修复方案.

## 练习

1. 让我`BUCKET_CAPACITY`设为2 个`REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对.
2. 为要求新增一个`language`字段,仅接受`"en"`传入其他任何值时返回带操作提示的422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子 (例如"屏幕不好"),将其添加到第四条例中,并在页面上添加一段说明解释该模型的局限性.
4. 在本机反向代理后面运行该演示,新增`trust_proxy`选项,使其仅从代理地址信任并读取`X-Forwarded-For`编写测试证明客户端无法自行伪造流量限制键.
5. 将`generate`替换为流式模型API调用,保留原有的校验器、限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

## 关键术语

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 演示契约（Demo contract） | “前端界面” | 输入限制、模型调用以及包含错误在内的完整输出格式约定 |
| 令牌桶（Token bucket） | “限流器” | 按固定速率补充、上限为容量的按客户端计数器，每次请求消耗 1 个令牌 |
| Retry-After | “稍后再试” | 响应头，告知客户端多少秒后（或具体日期之后）可以重新发起请求 |
| 服务端推送事件（SSE） | “流式输出” | `text/event-stream` 格式响应，由 `event:` 与 data: 行及事件后的空行组成 |
| 首字时间（TTFT） | “响应延迟” | 从发起请求到用户屏幕上出现第一个 token 所经过的时间 |
| 用量上限（Usage cap） | “预算限制” | 针对全部客户端在单个时间窗口内模型调用总次数的硬性上限 |
| 带密钥哈希（Keyed hash） | “匿名 ID” | 使用秘密盐值对客户端地址计算的 HMAC；它只是假名，拿到盐值的人仍可验证已知地址 |
| 内容安全策略（CSP） | “CSP 头” | 告诉浏览器页面允许加载或执行哪些脚本、样式与连接的响应头 |

## 延伸阅读

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)标准库服务器类型、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境的官方警告.
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)事件流规范格式与`EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)事件流格式示例与浏览器端API使用法──
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)如何逐块读取`fetch()`答应的体.
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)发送JSON 请求体与处理HTTP响应
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)与[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)限制流状态码及其配套响应头
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)        `default-src`命令详解:
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html)扩展 HTTP 状态码规范(包含 429) 。
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)包含413、415 与422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)问题详细,HTTP API 的标准 JSON 错误格式――
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)关闭连接发 TCP RST 的规定
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app)链接分享,身份认证,API页面与流量控制.
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs)通过生成器函数实现流式部分输出.
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)其他:`examples`,我知道.`flagging_mode`与`concurrency_limit`参数说明
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging)标记样本在磁盘上的存储位置.
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)现在,我已经开始了.
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)与[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching)流式输出与让模型只加载一次缓存机制
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login)接入OpenID连接 提供商登录认证
