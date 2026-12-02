# 模型演示界面  از تابع تا قابل اشتراک گذاری

> 模型演示 تنها یک سازش است: یک بار وارد کردن، یک بار调用 و یک بار خروج.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## هدف یادگیری

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限
- استفاده از ساختار استاندارد شامل یک صفحه HTML ٬ یک JSON 端点 و یک سرویس端推送事件 (SSE) 端点 HTTP 应用
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的 JSON 错误――
- استفاده از بر اساس کازوینم دستورات، حداکثر میزان مصرف روزانه و گزینه های بازدید دستورات حفاظت عمومی نمایش
- 编写既不保留输入文本也不记录客户端地址的请求日志。
- در مقایسه با دو نسخه چارچوبی از نمایشگاه استاندارد، اشاره کرد که نمایشگاه ها باید به عنوان محصول رسمی ارتقا یابد.

## 问题背景

مدل شما در نوت بوک 里 در حال اجرا است. حالا معاینان می خواهند 10 مطلب وارد کنند، مشتریان می خواهند یک نتیجه را در تلفن همراه ببینند، اما همه آنها نوت بوک شما را باز نمی کنند.

نوت بوک 单元格既没有输入限制,也没有进步展示. گزارش های آن تنها مجموعه ای از اطلاعات شما هستند که شما می توانید درک کنید. و در زمان اجرا، مستقیماً از گواهینامه و بودجه شما استفاده می شود.

- کاربر یک مقاله ۴۰ هزار تا را به اشتراک گذاشت، مدل استفاده یک دقیقه بعد به صورت غیر معمول منتشر شد.
- يه اسکنر در يک دقيقه 500 درخواست ميده هر بار ميخوام که با شما حرف بزنم
- صفحه 卡住八秒 بدون هیچ اشاره ای، پس کاربر دوباره ادامه پیدا کرد
- 服务端日志 هر بار وارد شدن را زیر پا می گذارد، که در واقع شامل حساب یک مشتری است.

 نمایش رابط با استفاده از تعداد کمی از کد ها در حال حاضر می تواند 住 این اشکال است. 本课首先 با استفاده از پایتون 标准库 از صفر برای اجرای یک نسخه، اجازه دهید شما ببینید هر یک از环节؛ سپس با استفاده از دو چارچوب معمول برای اجرای یک نمایش، در مقایسه با آنها در رفتار متذکر تفاوت است.

## 核心概念

### نمایش یه قراردادیه

هر نمایش مدل از سه بخش تشکیل شده است: وارد کردن محتوای ارسال شده توسط کاربر، وارد کردن وارد کردن به صورت تبدیل به خروجی، خروجی نتایج مشاهده شده توسط کاربر است.

قبل از اينکه صفحه رو بنويسيد، اول اين پيمان رو روشن کنيد:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

نوت بوک هیچ محدودیتی برای این سه بخش ندارد؛ ارائه خدمات برای هر بخش محدودیتی تعیین شده و برای تمام مشتریان یکپارچه اجرا می شود.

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

تمام چک ها به صورت هزینه از پایین تا بالا اجرا می شوند. درخواست های غیرقانونی در اولین چک که به تصویب نرسیده است، متوقف می شوند، تقریباً منابع سرویس را مصرف نمی کنند.

### در مدل运行前完成校验

浏览器可以在发请求前先做检查──在文本域上 `maxlength`و`required`属性无需网络往返就能给用户反,但这些检查只适用于实际用户. هر مشتری می تواند از طریق صفحه مستقیماً درخواست ارسال کند. بنابراین، سرویس دهنده باید هر آزمایش را تکرار کند.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`لطفاً، قبل از خواندن درخواست، مستقیماً محتوای فوق حد را رد کنید.
2. 解析 JSON درخواست ها، رد کردن درخواست ها JSON برای اشیاء نیست
3. 校验字段,拒绝空文本、超长文本以及包含控制字符的输入──
4. فقط برای درخواست از تمام بررسی ها یک بار استفاده می شود.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 این کد های حالت و نام استاندارد را تعریف کرده است.

نمونه ورودی نیز بخشی از طراحی ورودی است. نمونه می تواند به کاربر توضیح دهد که ورودی منطقی چیست و می تواند به بازرس اجازه دهد یک آزمایش کلیدی انجام دهد. بهترین برای هر نوع نمونه ورودی است.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. اگر صفحه بدون هیچ تضاد باشد، کاربر اساساً متوجه نمی شود که مدل کند است یا صفحه به طور مداوم به طور مداوم به طور مداوم به طور مداوم به طور مداوم به طور مداوم به طور مداوم به طور مداوم به صورت یک کاربر کلیک می کند.

صفحه این کلاس چهار نوع عکس را ارائه می دهد:

- درخواست اجرا در دوران ممنوع استفاده ارسال بر اساس
- 显示 شده است زمان مصرف شده،并每100毫秒一次更新──
- 收到首个代币 时显示首字时间 TTFT) ⋅
- لطفاً تمام مدت زمان را به پایان برسانيد

در یادگیری[推理指标](../../08-inference-metrics-goodput/)时,首字时间 (TTFT) یک شاخص端服务 است؛ در حالی که صفحه نمایش در مرورگر اندازه گیری و نشان دادن اعداد مشابه به کاربر است.

### استفاده از روش ارسال و انتقال

语言模型 یک بار فقط یک توکن تولید می کند. اگر سرویس端 منتظر تا آخرین توکن باشد، کاربر باید منتظر تمام مدت تولید باشد. اگر سرویس端 هر لحظه یک توکن باشد، کاربر می تواند بلافاصله از آن شروع به خواندن کند.

                                                                                                                                                                                                                                                                                          `text/event-stream`، هر اتفاقي از چند تا`event:`و`data:`行组成,以空行结束──WHATWG HTML 标准 تعریف این مجموعه شکل──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE `EventSource`接口, اما فقط پشتیبانی می کند ارسال GET درخواست. GET درخواست می کند وارد وارد URL, و Web  سرور و代理都 می کند URL  نوشته شده در日志 بازدید. بنابراین این نمایش تغییر استفاده با JSON درخواست POST درخواست, صفحه عبور.`fetch()`و`response.body.getReader()`读取响应并自行解析事件格式──

流式响应 یک مشکل JSON 响应 نمی تواند با آن مواجه شود: سرویس端 در جریان ارسال اولین توکن  پیش از ارسال 200  حالت کد، پس از آن به محض شکست مدل نیز نمی تواند تغییر حالت عمل. بنابراین سرویس端 در جریان ارسال یک.`error`事件,再由页将其呈现为错误提示──

در ساخت[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时, توسط framework برای ارسال توکن از طریق SSE; 本课则亲手实现这个协议,让你看清服务端发送的每一行数据.

###  نوشتن اشتباهات کاربر می تواند اقدام کند

错误消息 دارای دو وظیفه است: به کاربران بگویید چه اتفاقی افتاده و به کاربران بگویید که باید چه کاری را انجام دهند.

هر خطا در این نمایش از ساختار JSON مشابه استفاده می شود:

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

- `code`در حال حاضر، کد و تست های مشتری با توجه به نوع خطا، ثابت است.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`برای کاربر مشخص کردن یک عمل بعدی قابل اجرا
- `request_id`به یک گزارش مربوطه مربوط شوید

RFC 9457 به عنوان API HTTP تعریف شده است با نام Details of Problem Standard Error Format。 این نمایش به منظور استفاده از ساختار ساده تر برای اهداف آموزشی است؛ هنگامی که تیم های دیگر می خواهند API خود را调用، لطفا RFC 9457。

### امنیت اشتراک گذاری روابط عمومی

لینک عمومی به طور کامل تغییر می کند که می تواند به درخواست های خدمات ارسال کند، نیاز به آماده سازی یک خط دفاع برای هر ریسک:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

اجازه دهید بطری از دو مقدار تعیین شود: ظرفیت (قدرت) نشان دهنده حداکثر تعداد درخواست های فوری که توسط یک مشتری مجاز است، سرعت تکمیل (درست پر کردن) نشان دهنده متوسط درخواست های طولانی مدت.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا تا`429 Too Many Requests`RFC 6585  429  حالت کد تعریف شده است،并允许服务端附带 `Retry-After`响应头── این نمایش هر جریان محدود به این پاسخ اضافه می شود، فاصله را از یک دستور آماده در چند ثانیه می دهد؛ صفحه خواندن این ارزش بعد از آن در زمان پاسخ در زمان توقف ارسال می شود.

در این نمایش، آدرس IP مشتری به عنوان کلید یک سطل است. اگر سرویس بعد از ارسال به طرف نماینده، تمام درخواست ها به نظر می رسد از آدرس نمایندگی است، به این دلیل که همه کاربران به اشتراک گذاری یک سطل است. در این زمان باید از عنوان درخواست خود را از عنوان درخواست که توسط نماینده تنظیم شده است، آدرس واقعی مشتری را بخواند، اما هرگز به عنوان یک عنوان درخواست مشابه از منبع غیر نماینده اعتماد نکنید، زیرا مشتری می تواند هر گونه ارزش آن را جعل کند.

در یادگیری[AI 网关](../../19-ai-gateways/)در این زمان، شبکه ها به طور کلی به طور محدود به اجاره ها و محدودیت های اجاره ای نیاز دارند. خدمات نمایش نیز به اندازه ی کوچک به طور محدود به کنترل های مشابه نیاز دارند.

روزي هم بايد مثل واردات مراقب باشه`http.server`پردازنده پیش فرض IP و درخواست کامل را به جریان خطا استاندارد خارج می کند؛ اگر واردات در URL قرار گیرد، مستقیماً وارد日志 می شود. این نمایش به جای خروجی日志 پیش فرض جایگزین می شود: هر درخواست فقط یک条 را شامل مسیر، کد وضعیت، کد خطا، تاخیر و طول واردات می نویسد.

به صورت واضح به کاربران اطلاع دهید. صفحه نمایش توضیحات واضح به سرویس دهنده فقط طول متن را ثبت می کند. از خود متن را حفظ نمی کند.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内──当以下信号出现时,就说明演示已经成长成产品:

- افراد خارج از تیم هر هفته از آن استفاده می کنند.
- بعضی ها شروع به سوال کردن درباره SLA می کنند یا ضد خدمات
- کاربران درخواست ثبت حساب ٬ ذخیره نتایج یا مشاهده تاریخچه ٬
- هزینه های استفاده از مدل های هفتگی به یک ماده مستقل در بودجه تبدیل شده است.
- 输入开始包含受合约或法律约束的数据――

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

وقتی این نشانه ها را می بینیم، باید نمایش را به سطح تولید انتقال دهیم LLM  برنامه های کاربردی  برنامه های ساختاری  فناوری تولید                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件中 `code/main.py`در میان، بدون وابستگی به هر استاندارد دیگری،

```bash
python3 code/main.py
npx tsx code/main.ts
```

خود چک会 به صورت زیرکالی واردات واردات، دستگاه آزمایش، دستگاه چک، شکل جریان و یک بار کامل HTTP داخلی: این در یک پورت خالی خدمات را شروع می کند، ارسال سه درخواست، توقف خدمات و بازمی گردد.

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

در مرورگر باز`http://127.0.0.1:8000`❖ به صورت Ctrl+C 即可停止服务。

### 第1 步: مدل调用

این مدل یک ماشین حساب کلیدی برای بازی است: آن متن را به صورت مثبت، منفی یا متوسط نشان می دهد و به صورت جداگانه نشان می دهد.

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

接入真实模型时只需要换换 `generate`, بقيه بخش یک概不动── در داخل تابع调用远程API یا本地模型,保持接口签名不变:输入字符串,产出符号流──校验器、各类限流上限与前端页面全部继续沿用──

### مرحله دوم: آزمون و اشتباه

استفاده از یک نوع غیر معمول حمل تمام خطاهای، ذخیره داخلی HTTP  حالت کد٬ ثابت خطا کد٬ پیام درست٬ دستورات عملیاتی و پاسخ های قابل انتخاب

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

校验器 ابتدا اولین کاراکتر خالی خالی را حذف می کند، بنابراین فقط شامل ورودی خالی می شود که به عنوان متن خالی تعیین می شود،并提示 کاربر به پر کردن محتوا.`check_body_size`با`parse_json_body`استفاده از روش مشابه برای پردازش 411、413、415 و 400 خطا`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 格式――

### 第3 步:令牌桶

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

`take` اجازه دهید در زمان درخواست به 0.0 برگردید، وگرنه به فاصله کافی در سطل برگردید؛`Retry-After`响应头――

`RateLimiter`استفاده کنید`OrderedDict`برای هر کسنت نگه داشتن یک تکه ی رمز و اکران، و استفاده از قفل حفاظت از لغت، چون`ThreadingHTTPServer`در یک مسیر مستقل هر درخواست را پردازش می کنیم.`max_clients`时,限流器淘汰最久未发送请求的客户端条目被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数量的 ارزش

حدود دستگاه دریافت یک `clock`参数,测试代码会传入 `FakeClock`، پس بدون نیاز به انتظار واقعی می تونیم زمان رو به سرعت به 10 ثانیه برگردانیم`UsageCap`همچنین از همان مدل ساعت استفاده می شود: کل روز: آن را بر اساس 86,400 ثانیه حساب پنجره زمان ثابت، و محاسبه به حداکثر زمانی که فاصله بازگشت از پنجره زیر باز شده است.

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

`json.dumps`به معنای تغییر کلمه در داخل کلمه است`\n`دو تا حرف، پس هر اتفاق فقط یک خط`data:`, نمی شود در قالب تغییر شکل و تغییر شکل

生成器内部捕获模型异常并发送 `error`事件, چون سرویس در حال حاضر قبلاً حالت HTTP را منتشر کرده است.`delay`با`sleep`参数 برای استفاده در نمایش مرورگر به سرعت در حال اجرا است و در عین حال اجازه می دهد تا آزمایش واحد به سرعت انجام شود.

### 第5 步: درخواست پردازنده

`DemoHandler`继承自`BaseHTTPRequestHandler`، از جمله POST 处理逻辑 به طور دقیق مطابق با ترتیب اجرا بررسی های پیش از ذکر شده:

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

`admit` مسئول بررسی令牌与令牌桶`charge`مسئول بررسی هر روز و انجام آن در آخر، اطمینان حاصل کنید که فقط درخواست قانونی صرفاً مقدار مصرف می شود.`finally`块中写入一条日志记录――日志 فقط记录 `route`و راه های غیر اصلی، زیرا راه های ممکن است شامل با استفاده از متن مفید است.

چهار نکته مهم که به راحتی از دست میدن:

- در طبقه پردازنده تنظیم شده است`timeout = 10`: وقتی که مشتری در میان مسیر ارسال داده ها متوقف شود، زمان و زمان اتصال را قطع کند، در غیر این صورت اعلام می شود که 100 بیت اما فقط 10 بیت از مشتری به طور دائمی در یک خط خدمات قرار می گیرد.
- 覆写 `log_message`且不输出任何内容: حذف استاندارد库自带包含客户端IP和请求行的默认日志行──
- `drain`会读取并丢弃最多64 KiB 被拒请求体的数据:RFC 1122 指出,当主机在套接字中还有未读数据时直接关闭连接,TCP会发送RST,这可能导致客户端收不到413 错误响应.
- `send_stream` گرفتن `BrokenPipeError`و بسته شدن ژنراتور: وقتی کاربر صفحه برچسب مرورگر را ببندد، مدل بلافاصله متوقف می شود و تولید بیشتر نمی شود.

`BaseHTTPRequestHandler`默认 با استفاده از HTTP/1.0, بنابراین سرویس端关闭连接即标志着流式响应体结束; پشتیبانی از HTTP/1.1 سرور则会改用分块传输编码(分块传输编码) برای رسیدن به همان نتیجه.

### 第6 步: صفحه نخست

`render_page`返回单个包含内联样式和内联脚本的HTML文档,不加载任何外部脚本、字体或图片──页面脚本按以下方式读取事件流:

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

این قسمت های شبکه ممکن است در نیمه قطع یک رویداد واحد باشد، بنابراین خواننده بخش های غیرمسلح را باقی می گذارد `buffer`تا وقتي که دوباره حلش ميکني

 صفحه استفاده `textContent`و نه`innerHTML`写入模型输出――模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`属性元素, 属性就能在用户浏览器里执行恶意代码──

 سرویس端 نیز خواهد شد ارسال `Content-Security-Policy`响应头,设为 `default-src 'none'`در این بخش، فقط بر اساس SHA-256 哈希放行 این بخش درونی نوشته شده و این بخش درونی نوشته شده است.

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### 第7 步:运行并试打穿它

اول شروع به کار کردن، دوباره در آخر کار استفاده کن`curl`برای سرویس تازه راه اندازی شده به طور مداوم هفت بار درخواست ارسال می شود.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

منتظر باش تا 10 ثانیه بعد از اینکه حکم باز بشه، ارسال یک متن خالی

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

استفاده از关闭输出缓冲 `curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

اگر نیاز به فعال کردن دستورات تحصیلی باشد، در تنظیمات قبل از شروع خدمات`DEMO_ACCESS_TOKEN`, صفحه به طور خودکار رنگ می شود در باکس ورودی:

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

HTTP 测会在端口 0 上启动服务, توسط سیستم عامل به طور خودکار توزیع خالی 端口;`tearDown`会停止服务并确认 مسیر کارش به عقب افتاده.

##  کاربرد واقعی

دو چارچوب پایتون وجود دارد که می توان با استفاده از کد کمتر شبیه به آن ساخت: Gradio و Streamlit.`main.py`导入契约، بنابراین ,输入校验器和模型函数 کاملاً متفق است;运行 `main.py`یا تنها تست نیازی به نصب این دو چارچوب ندارد.

###  گرد یک تابع 拼装组件

در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حاضر، در حال حال حال حال حال حال حال حال حال حال حال حال حال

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

هر بار`yield`کل مدینه جایگزین ارزش خروجی فعلی می شود، بنابراین تابع باید هر مرحله را به طور کامل به صورت کامل از جمع آوری فعلی تولید کند.

                                                                                                                                                                                                                                                              `flagging_mode`◊默认模式会显示一个标记(旗) 按,用户点击后 Gradio 会把输入和输出写入服务端磁盘上的 CSV 文件;设为 `"never"`即可移除该按──

`queue(max_size=20)`استفاده می شود برای محدود کردن تعداد درخواست های انتظار در صف. محدودیت های پیش فرض و اجرا شده در هر رویداد یک بار اجرا می شوند. این بدان معنی است که مدل کند در هر زمان اجرا شده فقط می تواند به یک کاربر خدمت کند. علاوه بر این، در هنگام راه اندازی رادیو، API نیز به طور خودکار نشان داده می شود.

### هر بار وارد شدن تمام صفحه رو دوباره اجرا ميکنه

هر زمان که کاربر هر کنترلی را تغییر دهد،Streamlit از سر تا آخر دوباره یکپارچه از اسکرپتون اجرا می کند؛ با استفاده از表单(form) می توان ارزش چندین کنترلی را با هم جمع کرد، مانند کاربر کلیک کنید ارسال کنید فشار بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا بیا.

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

`st.write_stream`می تونم به طور مستقیم به ژنراتور بگیره و هر قسمت رو تا زمان رسيدن به زمان واقعی بنویسم.`@st.cache_resource`چون هر بار ارسال می شود، این دستگاه می تواند اطمینان حاصل کند که تمام جلسات با هم به عنوان نمونه ای از مدل ها مشترک هستند.

### نسبت به رفتار متذکرانه ی هر برنامه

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

框架省力 بیشتر در سطوح صفحه:表单、示例、 پیشرفت نمایش و جریان ارائه است؛ در حالی که در مقابله با ریسک لینک های عمومی، بخش پایین چارچوب کمک شما بسیار کمتر است.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` ارائه توضیحات یا کد نمایش مدل به آن، آن را به عنوان یک بررسی از موفقیت یا شکست داده و برای هر شکست، اصلاحات خاص را به عنوان یک برنامه ای با توجه به توافق و مخالفان، اشتباهات و کنترل ارتباط عمومی ارائه می دهد.

## تمرین

1. .`BUCKET_CAPACITY`设为 2 、把 `REFILL_PER_SECOND`设为1,先预测七连发请求循环的输出状态码,再实际运行并核对――
2. برای درخواست یک نفر جدید`language`字段, فقط قبول کن`"en"`;传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子 ((مثلا " صفحه نمایش خوب نیست. ") ، آن را به عنوان مثال چهارم اضافه کنید و یک段说明 را در صفحه اضافه کنید تا محدودیت های این مدل را توضیح دهید.
4. در حال انجام این نمایش، جدیدتر`trust_proxy`选项, make it only from the acting address信任并读取 `X-Forwarded-For`؛编写测试证明客户端无法自行伪造流键.
5. .`generate`替换为流式模型 API 调用,保留原有的校验器、限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html): استاندارد库服务器类、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境的官方警告──
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html): واقعیت جریان قواعد و مقررات`EventSource`接口定义。
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events):事件流格式例与浏览器端 API استفاده شده
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams): چگونه به طور جداگانه مطالعه کنید`fetch()`پاسخ دادن
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): ارسال JSON درخواست ها و پردازش HTTP  پاسخ ها
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)با[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After): محدود جریان حالت کد و معاونت پاسخ
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP):内联脚本  `default-src`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(包含 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html): جزئیات مشکل، استاندارد API HTTP JSON 错误格式――
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): نیاز به ارتباطات اصلی، از جمله وجود داده های ناشناخته در زمان قطع ارتباط با TCP RST
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): اشتراک گذاری لینک, هویت, API صفحه با کنترل محدود جریان
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): استفاده از تابع تولید کننده实现流式部分输出。
- [Gradio, Interface](https://gradio.app/docs/gradio/interface):`examples``flagging_mode`با`concurrency_limit`参数说明:
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging):标记样本在磁盘上的存储位置――
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts):脚本重跑(Run) داده流模型。
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)با[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): جریان خروجی و اجازه دادن به مدل فقط یک بار بار بارگذاری مکانیزم ذخیره سازی
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): پیوستن به OpenID Connect  ارائه دهنده ثبت گواهینامه
