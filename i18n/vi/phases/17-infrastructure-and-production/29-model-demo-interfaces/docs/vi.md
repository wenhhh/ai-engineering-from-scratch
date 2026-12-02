# 模型演示界面  Từ hàm đến ứng dụng chia sẻ

> 模型演示 chỉ có một chợ: một lần nhập, một lần调用 mô hình và một lần xuất.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## Học mục tiêu

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- Sử dụng cấu trúc standard library bao gồm một trang HTML đơn lẻ, một kết cục JSON và một kết cục dịch vụ.
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的 JSON 错误――
- Sử dụng theo các đơn hàng khách hàng, giới hạn hàng ngày và tùy chọn truy cập đơn để bảo vệ biểu diễn công cộng.
- 编写既不保留输入文本也不记录客户端地址的请求日志──
- Đối với các phiên bản của các bản trình bày chuẩn và hai bản khung, ông chỉ ra rằng trình bày khi nào phải được nâng cấp thành sản phẩm chính thức.

## 问题背景

Mô hình của bạn trên sổ ghi chép đã được chạy qua. Bây giờ các nhà đánh giá muốn thử 10 bài đăng nhập, khách hàng cũng muốn xem một kết quả trên điện thoại, nhưng họ không mở sổ ghi chép của bạn.

Notebook 单元格既没有输入限制,也没有进度展示――它的报道是堆堆只你看懂的堆跟踪,而且运行时直接使用的是你的凭证和预算――如果不改造就把单元格挂在公网URL后面,很快就会遇到以下这些故障:

- Người dùng dán một tài liệu 40.000 chữ cái, mô hình được sử dụng chạy một phút sau đó để thu thập được một số thứ khác nhau.
- Một kịch bản xuất hiện trong một phút và có 500 yêu cầu, mỗi lần tôi đang đốt cháy mô hình trả tiền của bạn.
- 页面卡住八秒没有任何提示,于是用户又连续点了四次提交按──
- 服务端日志把每条输入都存下来,其中恰恰包含一个客户的账户.

演示界面使用很少的代码就能住这些故障――本课先使用Python 标准库从零实现一版本,让你看清每环节; sau đó sử dụng hai khung thường dùng để实现 cùng một演示, so với sự khác biệt trong hành vi mặc định của chúng――

## 核心概念

### 演示就是一份契约

Mỗi mô hình mô hình được tạo thành từ ba phần: nhập là nội dung mà người dùng cho phép gửi, mô hình调用把输入转换为输出,输出 là kết quả mà người dùng nhìn thấy.

Trước khi viết trang, hãy viết rõ ràng bản hợp đồng này:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notebook không có bất kỳ hạn chế nào đối với ba phần này; dịch vụ trình bày chỉ định giới hạn trên mỗi phần, và thực hiện trên tất cả các khách hàng.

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

Tất cả các kiểm tra theo chi phí từ thấp đến cao theo thời gian thực hiện. Các yêu cầu bất hợp pháp sẽ bị chặn ở các kiểm tra không qua lần đầu tiên, hầu như không tiêu thụ các nguồn lực của dịch vụ; mô hình được đặt vào cuối cùng, vì nó là bước duy nhất của chi tiêu tiền.

### Trong mô hình vận hành trước hoàn thành

浏览器 có thể kiểm tra trước khi gửi yêu cầu `maxlength`和 `required`Các kiểm tra này chỉ có hiệu lực đối với người dùng thực tế. Bất kỳ khách hàng nào cũng có thể mở trang trực tiếp, vì vậy, các máy chủ phải lặp lại từng lần kiểm tra.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`Xin hãy từ chối nội dung quá giới hạn trước khi đọc vào yêu cầu.
2. 解析 JSON yêu cầu, từ chối không phải JSON đối tượng yêu cầu.
3. 校验字段, từ chối空文本、超长文本以及包含控制字符的输入──
4. Chỉ cần sử dụng một mô hình để yêu cầu thông qua tất cả các kiểm tra.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 đã xác định các trạng thái này và các tiêu chuẩn của nó.

Ví dụ nhập cũng thuộc về thiết kế nhập. Ví dụ có thể cho người dùng biết nhập hợp lý là gì, cũng có thể để các nhà đánh giá kiểm tra một cái.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. Nếu trang không phản, người dùng根本分不清是模型慢还是页面挂.

Trang của bài học này cung cấp bốn loại phản ứng:

- Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng: Ứng dụng:
- 显示 đã mất thời gian,并 mỗi 100 毫秒 cập nhật một lần.
- 收到首个代币 时显示首字时间(TTFT) 』
- Xin hãy kết thúc khi hiển thị tổng tiêu tốn thời gian.

Trong học tập[推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) là một chỉ số kết nối dịch vụ; trong khi trình bày trang web được đo trong trình duyệt và hiển thị cùng một số cho người dùng.

### Sử dụng phương thức truyền tải

语言模型一次只生成一个代币――如果服务端等到最后一个代币 生成完才返回,用户就等满整段生成时间;如果服务端每就绪一个代币 就立即发发发,用户就在首字到达后就能开始阅读――

 Thực hiện điều này theo quy định là dịch vụ kết nối tiếp xúc (SSE) `text/event-stream`, mỗi sự kiện bởi một số`event:`和 `data:`行组成,以空行结束──WHATWG HTML 标准 đã định nghĩa bộ dạng này──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE `EventSource`接口, nhưng nó chỉ hỗ trợ gửi GET yêu cầu. GET yêu cầu sẽ đưa vào vào URL, trong khi Web  máy chủ và đại lý đều đưa URL vào lịch truy cập. Vì vậy, chương trình này được thay đổi với JSON yêu cầu của POST yêu cầu, trang thông qua.`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 có một vấn đề duy nhất JSON 响应 sẽ không gặp phải:端服务端发发第一代币 之前已经发送200 状态码,之后即便模型失败也无法改变状态行.`error`事件,再由页面将其呈现为错误提示──

Trong xây dựng[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)Trong khi đó, nó được thực hiện bởi framework thay vì bạn thông qua SSE  gửi token; 本课则亲手实现这个协议,让你看清服务端发送的每一行数据.

###  viết ra user có thể hành động của lỗi

错误消息 có hai nhiệm vụ: nói cho người dùng biết chuyện gì đã xảy ra, và nói cho người dùng biết bước tiếp theo phải làm gì.

Mỗi lỗi trong bài thuyết trình này đều sử dụng cấu trúc JSON giống nhau:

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

- `code`Có thể là một danh hiệu không thay đổi, mã khách hàng và kiểm tra đều so với loại lỗi.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`Để người dùng xác định một bước tiếp theo có thể thực hiện.
- `request_id`Đưa báo cáo của người dùng ngược 关联到一个具体日志记录.

RFC 9457 là một API HTTP được định nghĩa là Standard Error Format of Problem Details.

### An toàn chia sẻ công khai

Open Link sẽ thay đổi hoàn toàn những người có thể gửi yêu cầu dịch vụ, cần phải chuẩn bị một đường phòng thủ cho mỗi rủi ro:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

Làm cho các đơn hàng được quyết định bởi hai số liệu: dung lượng (capacity) đại diện cho số lượng yêu cầu lớn nhất được cho phép bởi một khách hàng, tốc độ bổ sung (recharge rate) đại diện cho tốc độ yêu cầu trung bình dài hạn (recharge rate)

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

Làm cho cái hộp trống, dịch vụ quay lại `429 Too Many Requests`RFC 6585 đã định nghĩa 429 mã trạng thái,并允许服务端附带`Retry-After`响应头── bài trình bày này mỗi lần giới hạn dòng chảy đều được thêm vào 响应头, cho khoảng cách từ một lệnh lệnh sẵn sàng trong vài giây; trang đọc 值 sẽ được đóng cửa trong thời gian đối ứng 提交按──

Bài trình bày này sử dụng địa chỉ IP của khách hàng như một khóa của một cái hộp. Nếu dịch vụ được triển khai sau khi ngược lại với đại lý, tất cả các yêu cầu trông đều đến từ địa chỉ đại lý, dẫn đến tất cả người dùng chia sẻ cùng một cái hộp.

Trong học tập[AI 网关](../../19-ai-gateways/)Trong khi đó, các mạng sẽ được sử dụng theo giới hạn thuê bao; dịch vụ thể hiện cũng cần có quy mô nhỏ của các loại kiểm soát.

Ngày nay cũng cần phải cẩn thận như nhập.`http.server`Các bộ xử lý mặc định sẽ đưa IP của khách hàng và toàn bộ yêu cầu ra ngoài vào dòng lỗi tiêu chuẩn; nếu nhập nằm trong URL, nó sẽ trực tiếp vào日志.

Để giữ lại thông tin thẳng thắn cho người dùng.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── Khi các tín hiệu sau đây xuất hiện, hãy giải thích rằng演示已经长成产品:

- Những người bên ngoài đội ngũ đều sử dụng nó mỗi tuần.
- Người ta bắt đầu hỏi về SLA, hoặc phản  dịch 机.
- Người dùng yêu cầu đăng nhập tài khoản, lưu kết quả hoặc xem lịch sử.
- Chi phí điều chỉnh mô hình hàng tuần trở thành một điều khoản độc lập trong ngân sách.
- 输入开始包含受合约或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

Khi thấy những tín hiệu này, chúng ta nên chuyển trình chuyển sang cấp sản xuất LLM  ứng dụng đó phần xây dựng của công nghệ sản xuất  trên  nơi có chứng nhận thực sự, dự trữ mô hình hạ cấp, theo dõi đường dây và phân chia chi phí người dùng tính toán.

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件中 `code/main.py`Trung, không phụ thuộc vào bất kỳ bộ phận thứ ba bên ngoài các tiêu chuẩn.

```bash
python3 code/main.py
npx tsx code/main.ts
```

Bản kiểm tra sẽ được kiểm tra theo quy trình của các biến cố và các biến cố địa phương HTTP: nó sẽ khởi động dịch vụ tại các cổng trống, gửi 3 yêu cầu, dừng dịch vụ và quay lại. Chỉ khi bạn cần thông qua các giao tiếp trình duyệt, bạn có thể khởi động lại dịch vụ thường trú:

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

Trong trình duyệt mở `http://127.0.0.1:8000`❖ Ctrl + C 即可停止服务──

### 第 1 步:模型调用

Mô hình này là một máy tính tính từ chính: nó sẽ đánh dấu văn bản cho mặt chính, tiêu cực hoặc trung tính, và từng token tạo thành một đoạn ngắn gọn.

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

接入真实模型时只需换换 `generate`, phần còn lại của một概不动── trong hàm trong调调远程API hoặc本地模型, giữ giao tiếp ký hiệu không thay đổi:输入字符串,产出代币流──校验器、各类限流上限与前端页面全部继续沿用──

### Bước 2: Trải nghiệm và phản ứng sai lầm

Sử dụng một loại khác thường để tải tất cả các lỗi, lưu trữ nội bộ HTTP  trạng thái mã, ổn định lỗi mã, tin nhắn chính xác, các gợi ý hoạt động và có thể chọn trả lời.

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

校验器 trước tiên loại bỏ các ký tự trống, vì vậy chỉ chứa các chữ nhập trống sẽ được đánh giá là văn bản trống,并提示用户填写内容──`check_body_size`Với`parse_json_body`采用同样模式处理 411、413、415 和 400 错误;`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 格式──

### 第 3 步:令牌桶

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

`take`放行请求时返回0.0,否则返回距离桶内足够令牌所需的秒数;服务端将该值上升取整后写入 `Retry-After`响应头.

`RateLimiter`Sử dụng `OrderedDict`Vì mỗi khách hàng duy trì một cái hộp, và không sử dụng khóa bảo vệ chữ cái, vì `ThreadingHTTPServer`会在独立线中处理每个请求.`max_clients`Khi, giới hạn dòng thanh toán                                                                                                                                                                                                                                                            `max_clients`设为高于预期活跃客户端数量的值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`Vì vậy, không cần phải chờ đợi thực sự để có thể nhanh chóng đưa thời gian vào 10 giây.`UsageCap`Cũng sử dụng mô hình đồng hồ thống kê tổng số hàng ngày: nó theo 86,400 giây tính toán cửa sổ thời gian cố định, và tính toán đạt đến giới hạn trở lại khoảng cách từ cửa sổ sau đó mở còn lại số giây.

### 第4 步:流式输出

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

`json.dumps`会把字符内部的变行符转义为`\n`Hai chữ, vì vậy mỗi sự kiện chỉ có một dòng.`data:`, sẽ không 杂原始变行符破坏事件形式──

生成器内部捕获模型异常并发送 `error`事件, vì các dịch vụ đã phát hành HTTP  trạng thái hành trình trước đó.`delay`Với`sleep`Các tham số được sử dụng trong trình diễn trình duyệt để làm chậm dòng chảy và tốc độ phát ra, đồng thời để đơn vị kiểm tra duy trì vận hành rất nhanh.

### 第5 步: yêu cầu xử lý

`DemoHandler`继承自`BaseHTTPRequestHandler`, trong đó POST  xử lý logic nghiêm ngặt theo các tiêu đề trước đã được mô tả trong quá trình kiểm tra:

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

`admit`负责校验访问令牌与令牌桶;`charge` trách nhiệm kiểm tra hàng ngày giới hạn, và đặt cuối cùng thực hiện, đảm bảo chỉ có yêu cầu hợp pháp sẽ tiêu thụ số lượng.`finally`块中写入一条日志记录──日志只记录 `route`Và không phải là đường dẫn nguyên thủy, vì đường dẫn có thể chứa các chuỗi truy vấn trong văn bản hữu ích.

Còn có bốn yếu tố quan trọng dễ bị bỏ qua:

- Trong bộ xử lý class `timeout = 10`Khi khách hàng trong thời gian ngừng gửi dữ liệu, không thì tuyên bố 100 chữ cái nhưng chỉ phát ra 10 chữ cái khách hàng sẽ chiếm đóng vĩnh viễn một tuyến dịch vụ. Bộ xử lý sẽ quay lại với 408 JSON ID yêu cầu  lỗi và đóng kết nối; dòng bắt đầu sau khi quá thời gian xảy ra, vì trạng thái đã được phát hành, chỉ cần đóng kết nối trực tiếp.
- 覆写 `log_message`且不输出任何内容: bỏ standard库自带的包含客户端 IP 和请求行的默认日志行
- `drain`会读取并丢弃最多64 KiB 被拒请求体的数据:RFC 1122 指出, khi chủ机 trong bộ kết nối vẫn còn chưa đọc dữ liệu, TCP sẽ gửi RST, điều này có thể dẫn đến khách hàng nhận không đến 413 错误响应.
- `send_stream` bắt giữ `BrokenPipeError`并关闭生成器: Khi người dùng đóng cửa trang thẻ trình duyệt, mô hình ngay lập tức ngừng tiếp tục tạo ra, không còn tạo ra thêm lượng truy cập nữa.

`BaseHTTPRequestHandler`默认使用 HTTP/1.0, vì vậy các dịch vụ kết nối kết thúc; hỗ trợ các dịch vụ của HTTP/1.1 sẽ được thay đổi bằng cách sử dụng phân khối truyền tải mã hóa (chunked transfer coding) để đạt được cùng hiệu quả.

### 第 6 步: 前端页面

`render_page` quay lại đơn gồm kiểu nội kết và văn bản nội kết HTML 文档, không tải bất kỳ văn bản bên ngoài 字体或图片──页面脚本按以下方式读取事件流:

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

网络分片 rất có thể được cắt ngang trong một sự kiện đơn lẻ, vì vậy người đọc sẽ để lại phần chưa được kết hợp `buffer`Trong khi đó, cho đến khi phân chia không gian đi đến phân tích lại.

页面使用 `textContent`Không`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带`onerror`属性元素, thuộc tính này có thể thực hiện mã độc trong trình duyệt người dùng.

服务端还会发送 `Content-Security-Policy`响应头,设为 `default-src 'none'`, chỉ theo SHA-256 哈希放行这一段内联脚本和这一段内联样式.

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### Bước 7: Đi và cố gắng vượt qua nó

Đầu tiên khởi động dịch vụ, sau đó sử dụng ở cuối thứ hai.`curl`Để tiếp tục gửi 7 lần yêu cầu cho dịch vụ mới khởi động.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

Wait 10 seconds để lệnh quay lại, gửi một bài viết trống:

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

Sử dụng关闭输出缓冲的 `curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

Nếu cần kích hoạt truy cập lệnh, đặt trước khi khởi động dịch vụ`DEMO_ACCESS_TOKEN`, trang sẽ tự động tỏa ra đối ứng lệnh thẻ nhập hộp:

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

HTTP 测会在端口 0 上启动服务, được phân phối tự động bởi hệ điều hành vào các端口空;`tearDown`会停止服务并确认线程工作已退出.

##  thực tế ứng dụng

Có hai Python framework có thể sử dụng ít hơn mã để xây dựng mô hình tương tự: Gradio và Streamlit.`main.py`导入契约, do đó, các hàm và mô hình nhập nhập hoàn toàn phù hợp;运行 `main.py`Hoặc đơn vị test không cần phải cài đặt hai khung này.

### 围绕单个函数拼装组件

Gradio  xung quanh một Python  hàm xây dựng Web  giao diện: thông qua nhập và ra ngoài mô tả các thành phần, tái sử dụng các hàm máy phát triển từng bước输出部分结果──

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

Mỗi lần`yield`Thành phố hoàn toàn thay thế giá trị đầu ra hiện tại, do đó hàm mỗi bước phải được sản xuất cho đến khi tích lũy hiện tại hoàn toàn trở lại.

Public Share Link trước `flagging_mode`默认模式会显示一个标记(vạch) 按,用户点击后 Gradio 会把输入和输出写入服务端磁盘上的 CSV文件;设为 `"never"`即可移除该按──

`queue(max_size=20)`Sử dụng để hạn chế số lượng yêu cầu chờ đợi trong hàng. Biên giới mặc định là mỗi sự kiện chạy một lần được调用, điều này có nghĩa là mô hình chậm chỉ có thể phục vụ một người dùng mỗi lần trước khi调高并发. Ngoài ra, khi khởi động Gradio cũng sẽ tự động lộ API điểm cuối, kịch bản có thể đi qua các trang web trực tiếp được调用, vì vậy cơ chế giới hạn của bạn cũng phải bao gồm những điểm cuối này.

### Mỗi lần nhập đều có toàn bộ trang quay lại kịch bản

Mỗi khi người dùng thay đổi bất kỳ điều khiển nào, Streamlit sẽ thực hiện lại toàn bộ phần kịch bản từ đầu đến cuối; sử dụng biểu đơn (form) có thể đưa giá trị của nhiều điều khiển cùng nhau, ví dụ người dùng nhấp vào gửi bấm sau đó hoàn thành lại.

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

`st.write_stream`Bạn có thể trực tiếp nhận máy phát và viết ra mỗi phần trong thời gian thực.`@st.cache_resource`Vì mỗi lần gửi đều sẽ chạy lại kịch bản, thiết bị này có thể đảm bảo tất cả các cuộc họp đều có cùng một mô hình thí dụ.

### Hành vi cố định của các chương trình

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

框架省力 là nhiều nhất là trang cấp: biểu đơn, ví dụ, tiến bộ hiển thị và trình bày theo quy trình; trong khi đối phó với rủi ro của các liên kết công khai, khung giúp bạn phần dưới cùng rất ít hơn. Không cần áp dụng bất kỳ chương trình nào, giới hạn dòng chảy, chi phí lên hạn và quyền riêng tư của nhật ký, bạn phải tự chia sẻ các phần này một cách riêng biệt, để bạn biết những nơi nào bạn sẽ kiểm tra trọng tâm sau khi tham gia vào framework.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` Đưa ra mô hình trình bày hoặc mã hóa cho nó, nó sẽ hướng tới các thỏa thuận, phản ứng, sai lầm và kiểm soát liên kết công khai để đưa ra kết quả đánh giá qua hoặc thất bại, và kèm theo các sửa chữa cụ thể cho mỗi thất bại.

## 练习

1. - Đưa đi.`BUCKET_CAPACITY`设为 2 ≠ `REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对――
2. Để yêu cầu một người mới `language`字段, chỉ chấp nhận `"en"`;传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子 ((ví dụ: "Màn hình không tốt"), sẽ thêm nó vào ví dụ thứ tư, và trên trang thêm một đoạn giải thích giải thích về giới hạn của mô hình này。
4. Trong cơ quan phản đối đại lý`trust_proxy`选项, làm cho nó chỉ từ địa chỉ trung ương`X-Forwarded-For`;编写测试证明客户端 không thể tự tạo ra các khóa giới hạn.
5. sẽ`generate`替换为流式模型 API 调用,保留原有的校验器、限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html): standard库服务器类、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境的官方警告──
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html): sự kiện流规范格式与 `EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events): event流格式示例与浏览器端 API 用法──
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams): làm thế nào để từng phần đọc `fetch()`                                                                                                                                                                                                                                                              
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): gửi JSON 请求体与处理 HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)Với[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After): giới hạn dòng trạng thái và các bộ phận đáp ứng đầu
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP):内联脚本 哈希与 `default-src`Chỉ thị chi tiết:
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429)。
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(包含 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html):Details of problem,HTTP API's standard JSON 错误格式──
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)Các quy định của RST TCP:
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): chia sẻ liên kết, nhận dạng, API trang với giới hạn lưu lượng kiểm soát.
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): sử dụng hàm tạo trình实现流式部分输出。
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)- Có thể là:`examples``flagging_mode`Với`concurrency_limit`参数说明:
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging):标记样本在磁盘上的存储位置──
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts):脚本重跑(run) dữ liệu流模型──
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)Với[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): dòng xuất và để mô hình chỉ tải một lần cơ chế lưu trữ
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): kết nối OpenID Connect  nhà cung cấp đăng ký chứng nhận.
