# 模型演示界面 —— 从函数到可分享应用

> 模型演示只有一个契约：一次输入、一次模型调用和一次输出。在分享链接之前，先为每一部分设好上限。

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## 学习目标

- 写出模型演示的输入、模型调用与输出契约，并为每一部分设置上限。
- 使用标准库构建包含单个 HTML 页面、一个 JSON 端点与一个服务端推送事件（SSE）端点的 HTTP 应用。
- 按开销从低到高的顺序校验输入，并返回能够告诉用户下一步动作的 JSON 错误。
- 用按客户端令牌桶、每日用量上限和可选访问令牌保护公开演示。
- 编写既不保留输入文本也不记录客户端地址的请求日志。
- 对比标准库演示与两个框架版本，并指出演示何时必须升级为正式产品。

## 问题背景

你的模型在 Notebook 里已经能跑通了。现在评审人想试十条输入，客户也想在手机上看一条结果，但他们谁都不会打开你的 Notebook。

Notebook 单元格既没有输入限制，也没有进度展示。它的报错是一堆只有你看得懂的堆栈跟踪，而且运行时直接用的是你的凭证和预算。如果不加改造就把单元格挂到公网 URL 后面，很快就会遇到下面这些故障：

- 用户粘贴了一篇 40,000 字符的文档，模型调用跑了一分钟后以堆栈异常收场。
- 某个脚本一分钟内发来 500 个请求，每一次都在烧你的付费模型调用。
- 页面卡住八秒没有任何提示，于是用户又连续点了四次提交按钮。
- 服务端日志把每条输入都存了下来，其中恰好包含一位客户的账号。

演示界面用很少的代码就能挡住这些故障。本课先用 Python 标准库从零实现一个版本，让你看清每一个环节；然后再用两个常用框架实现同一个演示，对比它们在默认行为上的差异。

## 核心概念

### 演示就是一份契约

每个模型演示都由三部分组成：输入是用户允许发送的内容，模型调用把输入转换为输出，输出是用户看到的结果——其中也包括错误信息。

在写页面之前，先把这份契约写清楚：

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notebook 对这三部分没有任何限制；演示服务则为每一部分设定上限，并对所有客户端统一执行。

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

所有检查按开销从低到高依次执行。非法请求会在第一道未通过的检查处被拦下，几乎不消耗服务端资源；模型调用放在最后，因为它是唯一花钱的步骤。

### 在模型运行前完成校验

浏览器可以在发请求前先做检查。文本域上的 `maxlength` 和 `required` 属性无需网络往返就能给用户反馈，但这些检查只对老实用户有效。任何客户端都可以绕开页面直接发请求，因此服务端必须重复每一项校验。

按开销顺序编排服务端检查：

1. 读取 `Content-Length` 请求头，在读入请求体之前直接拒绝超限内容。
2. 解析 JSON 请求体，拒绝不是 JSON 对象的请求体。
3. 校验字段，拒绝空文本、超长文本以及包含控制字符的输入。
4. 只为通过全部检查的请求消耗一次模型调用。

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 定义了这些状态码及其标准名称。

示例输入同样属于输入设计的一部分。示例能告诉用户合理的输入长什么样，也能让评审人一键测试。最好为每种输出类别各选一条示例——本演示准备了一条正面、一条负面和一条中性示例。

### 让用户看见模型正在工作

模型调用可能需要好几秒。如果页面毫无反馈，用户根本分不清是模型慢还是页面挂了。看不到变化的用户往往会再次点击，于是服务端就平白多了一次付费请求。

本课的页面提供四种反馈：

- 请求执行期间禁用提交按钮。
- 显示已用耗时，并每 100 毫秒更新一次。
- 收到首个 token 时显示首字时间（TTFT）。
- 请求结束时显示总耗时。

在学习 [推理指标](../../08-inference-metrics-goodput/) 时，首字时间（TTFT）是一个服务端指标；而演示页面则在浏览器中测量并把同样的数字展示给用户。

### 用流式方式发送输出

语言模型一次只生成一个 token。如果服务端等到最后一个 token 生成完才返回，用户就得等满整段生成时间；如果服务端每就绪一个 token 就立刻发出，用户在首字到达后就能开始阅读。

实现这一点的标准格式是服务端推送事件（SSE）。响应的内容类型为 `text/event-stream`，每个事件由若干 `event:` 和 `data:` 行组成，以空行结束。WHATWG HTML 标准定义了这套格式。

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置了用于 SSE 的 `EventSource` 接口，但它只支持发送 GET 请求。GET 请求会把输入塞进 URL，而 Web 服务器和代理都会把 URL 写入访问日志。因此本演示改用带 JSON 请求体的 POST 请求，页面通过 `fetch()` 和 `response.body.getReader()` 读取响应并自行解析事件格式。

流式响应有一个单次 JSON 响应不会遇到的问题：服务端在发出第一个 token 之前就已经发送了 200 状态码，之后即便模型失败也无法更改状态行。因此服务端会在流中发送一个 `error` 事件，再由页面将其呈现为错误提示。

在构建 [生产级 LLM 应用](../../../11-llm-engineering/13-production-app/) 时，是由框架替你通过 SSE 发送 token；本课则亲手实现这套协议，让你看清服务端发出的每一行数据。

### 写出用户可以采取行动的错误

错误消息有两个职责：告诉用户发生了什么，以及告诉用户下一步该怎么做。堆栈跟踪对外部用户而言这两点都做不到。

本演示的每一条错误都采用相同的 JSON 结构：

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

- `code` 是稳定不变的标识名，客户端代码与测试都据此比对错误类型。
- `message` 陈述事实，并给出用户需要看到的具体数字。
- `hint` 为用户指明一个可执行的下一步操作。
- `request_id` 把用户的报错反馈关联到一条具体的日志记录。

RFC 9457 为 HTTP API 定义了名为 Problem Details 的标准错误格式。本演示出于教学目的使用了更精简的结构；当其他团队要调用你的 API 时，请采用 RFC 9457。

### 安全地分享公开链接

公开链接会彻底改变谁能向服务发请求，需要为每种风险准备一道防线：

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

令牌桶由两个数值决定：容量（capacity）代表单个客户端允许的最大突发请求数，补充速率（refill rate）代表长期平均请求速率。每次请求消耗 1 个令牌，桶内令牌按时间连续补充直至达到容量上限：

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

令牌桶为空时，服务端返回 `429 Too Many Requests`。RFC 6585 定义了 429 状态码，并允许服务端附带 `Retry-After` 响应头。本演示每次限流都会加上该响应头，给出距离下一个令牌就绪的秒数；页面读取该值后会在对应时长内禁用提交按钮。

本演示以客户端 IP 地址作为令牌桶的键。如果服务部署在反向代理之后，所有请求看起来都来自代理地址，导致所有用户共享同一个桶。此时应从代理自身设置的请求头中读取真实客户端地址，但绝不要信任来自非代理来源的同类请求头，因为客户端可以任意伪造其中的值。

在学习 [AI 网关](../../19-ai-gateways/) 时，网关会按租户施加限流；演示服务同样需要小规模的同类控制。单客户端限流能管住每个来源，却管不住全局总量——哪怕一百个客户端各自都守规矩，合起来依然可能耗尽全部预算。每日用量上限会统计全天的模型调用总次数，达到固定阈值后直接拒绝新调用。

日志也需要像输入一样谨慎对待。`http.server` 的默认处理器会把客户端 IP 和完整请求行输出到标准错误流；如果输入位于 URL 中，它就会直接落入日志。本演示替换了默认日志输出：每条请求只写一条包含路由、状态码、错误码、延迟与输入长度的记录。客户端地址则会做带密钥哈希（keyed hash），从而在不保存真实 IP 的前提下按客户端统计请求。

把保留的信息坦诚告知用户。演示页面明确说明服务端只记录文本长度，从不保存文本本身。

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内。当以下信号出现时，就说明演示已经长成了产品：

- 团队外部的人员每周都在使用它。
- 有人开始询问可用性指标（SLA），或反馈服务宕机。
- 用户要求登录账号、保存结果或查看历史记录。
- 每周的模型调用费用变成了预算中的独立条目。
- 输入开始包含受合同或法律约束的数据。

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

看到这些信号时，就应该把演示迁移到生产级 LLM 应用那节课构建的生产技术栈上——那里具备真正的身份认证、备用模型降级、链路追踪以及分用户成本核算。

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件 `code/main.py` 中，不依赖任何标准库之外的第三方包。先运行自检测试：

```bash
python3 code/main.py
npx tsx code/main.ts
```

自检会依次验证输入校验器、令牌桶、流式事件格式以及一次完整的本地 HTTP 往返：它在空闲端口拉起服务、发送三条请求、停止服务并退出。只有当你需要通过浏览器交互时，再手动启动常驻服务：

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

在浏览器打开 `http://127.0.0.1:8000`。按 Ctrl+C 即可停止服务。

### 第 1 步：模型调用

这里的模型是一个玩具关键词计数器：它将文本标注为正面、负面或中性，并逐个 token 生成一段简短回复。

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

接入真实模型时只需替换 `generate`，其余部分一概不动。在函数内部调用远程 API 或本地模型，保持接口签名不变：输入字符串，产出 token 流。校验器、各类限流上限与前端页面全部继续沿用。

### 第 2 步：校验与错误响应

使用单一异常类承载所有错误，内部保存 HTTP 状态码、稳定错误码、消息正文、操作提示及可选响应头。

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

校验器首先去除首尾空白字符，因此只包含空格的输入会被判为空文本，并提示用户填写内容。`check_body_size` 与 `parse_json_body` 采用同样模式处理 411、413、415 和 400 错误；`error_body` 则把任意 `DemoError` 转换为核心概念一节约定的 JSON 格式。

### 第 3 步：令牌桶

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

`take` 放行请求时返回 0.0，否则返回距离桶内凑够令牌所需的秒数；服务端将该值向上取整后写入 `Retry-After` 响应头。

`RateLimiter` 使用 `OrderedDict` 为每个客户端维护一个令牌桶，并用锁保护字典，因为 `ThreadingHTTPServer` 会在独立线程中处理每个请求。当记录数超过 `max_clients` 时，限流器淘汰最久未发请求的客户端条目——被淘汰的客户端下次来访时会重新获得满桶令牌。请将 `max_clients` 设为高于预期活跃客户端数量的值。

限流器接收一个 `clock` 参数，测试代码会传入 `FakeClock`，从而无需真实等待就能把时间快进十秒。`UsageCap` 也采用相同的时钟模式统计每日总量：它按 86,400 秒的固定时间窗口计数，并在计数达到上限时返回距离下一窗口开启的剩余秒数。

### 第 4 步：流式输出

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

`json.dumps` 会把字符串内部的换行符转义为 `\n` 两个字符，因此每个事件只有一行 `data:`，不会掺杂原始换行符破坏事件格式。

生成器内部捕获模型异常并发送 `error` 事件，因为服务端在此之前已经发出了 HTTP 状态行。`delay` 与 `sleep` 参数用于在浏览器演示时放慢流式输出节奏，同时让单元测试保持极快运行。

### 第 5 步：请求处理器

`DemoHandler` 继承自 `BaseHTTPRequestHandler`，其中的 POST 处理逻辑严格按照前文所述的开销顺序执行检查：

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

`admit` 负责校验访问令牌与令牌桶；`charge` 负责检查每日上限，且放在最后执行，确保只有合法请求才会消耗配额。无论请求放行还是被拒，都会在 `finally` 块中写入一条日志记录。日志只记录 `route` 而非原始路径，因为路径中可能包含带有用户文本的查询字符串。

还有四个容易遗漏的关键细节：

- 在处理器类上设置 `timeout = 10`：当客户端中途停止发送数据时及时关闭连接，否则声明 100 字节却只发 10 字节的客户端会永久占住一个服务线程。处理器会返回带 request id 的 408 JSON 错误并关闭连接；流开始后若发生超时，由于状态行已发出，只需直接关闭连接即可。
- 覆写 `log_message` 且不输出任何内容：去掉标准库自带的包含客户端 IP 和请求行的默认日志行。
- `drain` 会读取并丢弃最多 64 KiB 被拒请求体的数据：RFC 1122 指出，当主机在套接字尚有未读数据时直接关闭连接，TCP 会发送 RST，这可能导致客户端收不到 413 错误响应。
- `send_stream` 捕获 `BrokenPipeError` 并关闭生成器：当用户关掉浏览器标签页时，模型立刻停止继续生成，不再产生多余开销。

`BaseHTTPRequestHandler` 默认使用 HTTP/1.0，因此服务端关闭连接即标志着流式响应体结束；支持 HTTP/1.1 的服务器则会改用分块传输编码（chunked transfer coding）达到同样效果。

### 第 6 步：前端页面

`render_page` 返回单个包含内联样式和内联脚本的 HTML 文档，不加载任何外部脚本、字体或图片。页面脚本按如下方式读取事件流：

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

网络分片很可能在单个事件的半截断开，因此读取器会把尚未收齐的部分留在 `buffer` 中，直到分隔空行到达再解析。

页面使用 `textContent` 而非 `innerHTML` 写入模型输出。模型输出属于不可信文本：假设页面把它当作 HTML 插入，而回复中恰好夹带了带 `onerror` 属性的元素，该属性就能在用户浏览器里执行恶意代码。

服务端还会发送 `Content-Security-Policy` 响应头，设为 `default-src 'none'`，仅按 SHA-256 哈希放行这一段内联脚本和这一段内联样式。浏览器会拒绝执行其他任何脚本，包括攻击者注入到页面里的脚本。

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### 第 7 步：运行并尝试击穿它

先启动服务，再在第二个终端里用 `curl` 对刚启动的服务连续发送七次请求。令牌桶容量为 5，每两秒补充 1 个新令牌：

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

等待十秒让令牌回满后，发送一条空文本：

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

使用关闭输出缓冲的 `curl -N` 实时观察事件流：

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

如需启用访问令牌校验，在启动服务前设置 `DEMO_ACCESS_TOKEN`，页面会自动渲染出对应的令牌输入框：

```bash
export DEMO_ACCESS_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(24))')"
echo "$DEMO_ACCESS_TOKEN"
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

运行单元测试：

```bash
python3 -m unittest discover -s code/tests -v
```

HTTP 测试会在端口 0 上启动服务，由操作系统自动分配空闲端口；`tearDown` 会停止服务并确认其工作线程已退出。

## 实际应用

有两个 Python 框架可以用更少的代码搭建同样的演示：Gradio 和 Streamlit。下面两段示例均直接从 `main.py` 导入契约，因此输入校验器和模型函数完全一致；运行 `main.py` 或单元测试并不需要安装这两个框架。

### 围绕单个函数拼装组件

Gradio 围绕一个 Python 函数构建 Web 界面：通过输入与输出组件描述契约，再用生成器函数逐步输出部分结果。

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

每次 `yield` 都会整体替换当前的输出值，因此函数每一步都要产出截至当前累积的完整回复。

公开分享链接前请务必显式设置 `flagging_mode`。默认模式会展示一个标记（flag）按钮，用户点击后 Gradio 会把输入和输出写入服务端磁盘上的 CSV 文件；设为 `"never"` 即可移除该按钮。

`queue(max_size=20)` 用于限制排队等待的请求数。默认并发上限是每个事件同时运行一次调用，这意味着慢模型在调高并发前每次只能服务一名用户。此外，Gradio 启动时还会自动暴露 API 端点，脚本可以绕过网页直接调用，因此你的限流机制也必须覆盖这些端点。

### 每次输入都会整页重跑的脚本

每当用户改动任意控件，Streamlit 都会从头到尾重新执行一遍整份脚本；使用表单（form）可以把多个控件的值攒在一起，等用户点击提交按钮后再成批发出。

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

`st.write_stream` 可以直接接收生成器并在每个分片到达时实时写出。加载真实模型时请加上 `@st.cache_resource`——因为每次提交都会重跑脚本，该装饰器能保证所有会话共用同一份模型实例。

### 各方案的默认行为对比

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

框架省力最多的是页面层：表单、示例、进度展示与流式呈现；而在应对公开链接的风险上，框架帮你兜底的部分就少得多。无论采用哪种方案，限流、成本上限与日志隐私都得靠你自己把关——标准库版本把这些部件逐一摊开，正是为了让你知道接入框架后该重点检查哪些地方。

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md`。把模型演示的说明或代码交给它，它会针对契约、反馈、错误与公开链接控制逐项给出通过或失败的评审结果，并为每项失败附上具体修复方案。

## 练习

1. 把 `BUCKET_CAPACITY` 设为 2、把 `REFILL_PER_SECOND` 设为 1，先预测七连发请求循环的输出状态码，再实际运行并核对。
2. 为请求体新增一个 `language` 字段，仅接受 `"en"`；传入其他任何值时返回带操作提示的 422 错误，并补充两个单元测试。
3. 找一句玩具模型会误判的句子（例如 "The screen is not good."），将其添加为第四条示例，并在页面上加一段说明解释该模型的局限。
4. 在本机反向代理后面运行该演示，新增 `trust_proxy` 选项，使其仅从代理地址信任并读取 `X-Forwarded-For`；编写测试证明客户端无法自行伪造限流键。
5. 将 `generate` 替换为流式模型 API 调用，保留原有校验器、限流上限与事件格式，对比页面侧测得的首字时间（TTFT）与服务端日志中的延迟。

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)：标准库服务器类、HTTP/1.0 默认行为、默认日志行以及“不适用于生产环境”的官方警告。
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)：事件流规范格式与 `EventSource` 接口定义。
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)：事件流格式示例与浏览器端 API 用法。
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)：如何逐块读取 `fetch()` 的响应体。
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)：发送 JSON 请求体与处理 HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429) 与 [MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)：限流状态码及其配套响应头。
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)：内联脚本哈希与 `default-src` 指令详解。
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html)：扩展 HTTP 状态码规范（包含 429）。
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html)：HTTP 语义标准（包含 413、415 与 422）。
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)：Problem Details，HTTP API 的标准 JSON 错误格式。
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)：主机通信需求，包括存在未读数据时关闭连接触发 TCP RST 的规定（第 4.2.2.13 节）。
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app)：分享链接、身份认证、API 页面与限流控制。
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs)：使用生成器函数实现流式部分输出。
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)：`examples`、`flagging_mode` 与 `concurrency_limit` 参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging)：标记样本在磁盘上的存储位置。
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)：脚本重跑（rerun）数据流模型。
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream) 与 [Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching)：流式输出与让模型只加载一次的缓存机制。
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login)：接入 OpenID Connect 提供商的登录认证。
