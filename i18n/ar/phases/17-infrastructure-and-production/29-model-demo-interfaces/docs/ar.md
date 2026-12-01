# 模型演示界面  من وظيفة إلى تطبيق قابل للمشاركة

> عرض النموذج هو اتفاق واحد فقط: مرة واحدة إدخال، مرة واحدة طلب النموذج، مرة واحدة إخراج.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## 學习目标

- كتابة إدخال عرض النموذج، وتطبيق النموذج مع اتفاقية الخروج، ومحدد لكل جزء من إعداداتها.
- استخدام القاعدة المعيارية بناء يحتوي على صفحة HTML واحدة، نقطة JSON 端点 و نقطة خدمة 推送事件(SSE)端点的 HTTP 应用──
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的JSON 错误――
- استخدام حسب طرد الأوامر للعملاء، الحد الأقصى للكميات اليومية والحظر المتاحة للحفاظ على الأوامر العامة.
- 编写既不保留输入文本也不记录客户端地址的请求日志──
- وبالنسبة إلى إصدارات المقدمة المعتمدة والإصدارات الإطارية، أشار إلى أن الإصدارات يجب تحسينها إلى منتجات رسمية.

## 问题背景

لقد تمكن نموذجك من التشغيل في المذكرة. الآن المراجعة تريد أن تحاول إدخال 10 مقالات، والعملاء يريدون أيضاً أن يشاهدوا نتيجة على الهاتف، لكن لا أحد يفتح المذكرة.

المذكرة 单元格既没有输入限制,也没有进度展示. إن إشعاره هو مجموعة من المعلومات التي يمكنك فهمها فقط, وتستخدم مباشرة خلال التشغيل هو شهادةك وميزانيةك. إذا لم يتم إعادة صياغةها فلن يجدوا هذه الأخطاء في ما يلي:

- المستخدم قام بتلويح ملف 40 ألف حرف، وبدأ النموذج في التطبيق بعد دقيقة
- كتاب واحد في الدقيقة يصل إلى 500 طلب كل مرة أنا أحرقك
- لا يوجد أي إشارة لذلك المستخدم يصل مرة أخرى إلى 4 مرات
- يحتفظ كل مدخل في المكتب، وهو يحتوي على حساب عميل واحد

‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

## مفهوم الأساسي

### العرض هو اتفاق

كل عرض نموذجي يتكون من ثلاثة أجزاء: الإدخال هو المحتوى الذي يسمح للمستخدم بإرساله، والنموذج يستخدم إدخال تحويل إلى إصدار، والإصدار هو النتيجة التي يراه المستخدم.

قبل كتابة الصفحة، أولاً، أكتب هذه الصفقة بوضوح:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

المذكرة لا توجد أي قيود على هذه الأجزاء الثلاثة ؛ خدمة العرض تعيين حدود أعلى لكل جزء ، وتقوم بتنفيذها على جميع المستخدمين.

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

جميع المراقبة على التكلفة من القليل إلى القليل يتم تنفيذها. يتم إيقاف الطلبات غير المشروعة في المراقبة الأولى التي لم تمر بها، ولا تستهلك تقريبا موارد الخدمة. يتم وضع نموذج التطبيق في النهاية، لأنه هو الخطوة الوحيدة التي تنفق المال.

### في نموذج النشاط قبل إنجاز الاختبار

يمكن للمصفح أن يقوم بالتحقق من قبل الطلب`maxlength`和 `required`لا توجد أي نوع من الوصول إلى الشبكة، ولكن هذه التفتيشات لا تطبق إلا على المستخدم الحقيقي.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`رجاءً، قبل أن تقرأ طلبك، رفض مباشرة المحتويات المفروضة
2. حل طلبات JSON، رفض ليس طلبات JSON لموضوعها
3. 校验字段,拒绝空文本、超长文本以及包含控制字符的输入──
4. فقط للاستفادة من كل التحقق من طلب استهلاك واحد نموذج التدريب.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 حدد هذه الحالات والمعايير المعيارية

مثال الإدخال هو أيضا جزء من تصميم الإدخال. مثال يمكن أن يخبر المستخدم الإدخال المنطقي.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. إذا لم يكن هناك أي رد، فإن المستخدم لا يزال واضحاً إذا كان الموديل بطيء أو المستخدم معلق على الصفحة.

صفحة هذا المرحلة تقدم أربعة أنواع:

- الطلبات المطبقة
- يظهر أنه قد استغرق الوقت،并每100毫秒更新一次──
- 收到首个代币 时显示首字时间(TTFT) ⋅
- رجاءً أن تنتهي

في تعلم [推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) هو مؤشر في نهاية الخدمة؛ بينما يتم قياس الصفحة في المتصفح وتعرض نفس الرقم للمستخدم.

### طريقة إرسال وإصدار

语言模型一次只生成一个代币――如果服务端等到最后代币 生成完才回来,用户就等满整段生成时间;如果服务端每就绪一个代币 就立即发发,用户在首字到达后就能开始阅读――

 تطبيق النموذج المحدد لهذا النقطة هو نوع المحتوى للخدمات`text/event-stream`كل حدث من عدة`event:`和 `data:`行组成,以空行结束──WHATWG HTML 标准定义了这个套式──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE 的 `EventSource`接口, لكنه يدعم فقط إرسال GET طلبات.GET طلبات سوف تضع إدخال داخل URL, بينما Web  خادم ووكيل كل يكتب URL  في تاريخ الزيارة.`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式 流式响应 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式`error`حدث، مرة أخرى الصفحة سوف تظهر على أنها خطأ

في البناء[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时,由框架替你通过SSE 发送代币;本课则亲手实现这个协议,让你看清服务端发送的每一行数据.

### كتابة خطأ يمكن للمستخدم أن يتخذ إجراء

错误消息有两个职责: إخبار المستخدم ما حدث، وكذلك إخبار المستخدم الخطوة التالية للقيام بذلك.

كل خطأ في هذا العرض يستخدم نفس هيكل JSON:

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

- `code`هو اسم التعرف المستمر، وبرنامج التعليمات والتحققات على هذا النحو مقارنة مع النوع الخطأ.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`للمستخدم تحديد الخطوة التالية التي يمكن تنفيذها.
- `request_id`ضع رسالة المستخدم على الموقع

RFC 9457 على سبيل المثال، تعريف API HTTP باسم المشكلة التفاصيل النموذجية للخطأ.

### أمنة مشاركة الشبكة العامة

التواصل العام سيتغير بشكل كبير من يستطيع أن يطلب خدمة، يحتاج إلى إعداد خطة دفاعية لكل خطر:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

تم تحديد القيمة العددية من قبل اثنين: القدرة (القدرة) تمثل أكبر عدد من الطلبات التي يسمح بها أحد المستخدمين ، وتكمل السرعة (السرعة) تمثل متوسط السرعة الطلب على المدى الطويل.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

جعل البطارية فارغة ، خدمة端 عودة `429 Too Many Requests`RFC 6585  حدد 429  حالة كود،并允许服务端附带 `Retry-After`响应头── هذا العرض كل حد من التدفقات يضاف إلى هذا الرد فعل، إعطاء مسافة من عدد الثواني من التوصل إلى المرتبة التالية؛ الصفحة قراءة هذا القيمة بعد ذلك سوف يتم إيقافها في وقت الرد فعل.

هذا العرض يستخدم عنوان IP المستخدم كفتاح لـ "مراقبة البريد الالكتروني". إذا تم نشر الخدمة بعد الانتقال إلى الموكل، فإن جميع الطلبات تبدو من عنوان الموكل، مما يؤدي إلى مشاركة جميع المستخدمين في نفس القمامة.

في تعلم [AI 网关](../../19-ai-gateways/)عندما يتم إضافة الحدود إلى المستأجر، فإن خدمة التمثيل تتطلب أيضاً قيادة صغيرة. الحدود يمكن أن تملك كل مصدر، ولكن لا تملك الحدود الكاملة للعملاء، حتى لو كان هناك مئة عملاء يتبعون القواعد، ويمكن أن يستهلكون الميزانية الكاملة.

اليومي أيضاً يحتاج إلى احتياط مثل الإدخال`http.server`يعطي المعالج الافتراضي IP ومركز الطلب الكامل الخروج إلى ضارب الخطأ القياسي؛ إذا كان الإدخال في URL ، فإنه سوف يقع مباشرة في日志.

ضع معلومات المحافظة على المستخدم بصدق.

### 演示何时演变为正式产品

عندما تظهر الإشارات التالية، فان العرض قد أصبح منتجاً:

- كل أسبوع يستخدمها من خارج الفريق
- بدأ البعض يسأل عن المستخدمين (SLA) أو ضد الخدمة (SLA).
- مستخدم طلب تسجيل الحساب أو تحفظ النتائج أو مشاهدة سجلات التاريخ.
- أصبح تكاليف تطبيق النموذج الأسبوعي مقياسًا مستقلًا في الميزانية.
- المعلومات التي تم إدخالها تحتوي على بيانات تحت العقد أو القانون.

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

عندما نرى هذه الإشارات، يجب أن ننتقل العرض إلى مستوى الإنتاج LLM تطبيق ذلك القسم من التكنولوجيا الإنتاجية التي يُبني عليها حيث يكون هناك شهادة هوية حقيقية، وتخفيض النموذج الاحتياطي، وتتبع الشبكة، وتحليل تكاليف المستخدمين.

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件 `code/main.py`في المقابل، لا تعتمد على أي مجموعة ثالثة خارج المقاييس.

```bash
python3 code/main.py
npx tsx code/main.ts
```

تتبع التحقق من إدخال المختبرات، ومركبات الأوراق، وتقنية الأحداث، ومرة كاملة من HTTP المحلية: فإنه يقوم بإطلاق الخدمة في البوابة الفارغة، وإرسال ثلاثة طلبات، وإيقاف الخدمة وإخراجها.

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

في براؤزر مفتوح`http://127.0.0.1:8000`按Ctrl+C 即可停止服务‬

### 第1 步:模型调用

النموذج هنا هو جهاز حاسبة الكلمات الرئيسية: فإنه يضع علامة على النص على الصورة الصالحة أو السلبية أو الوسطى، ويعتبر رمزًا على حدة.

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

接入真实模型时只需要更换 `generate`, بقية الجزء                                                                                                                                                                                                                                                             

### الثاني: تجربة وخطأ

استخدام واحد غير عادي نوع تحمل جميع الأخطاء، المحفوظة داخليا HTTP  حالة كود 稳定错误码、消息正文、操作提示及可选响应头──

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

الاختبار الأول إزالة أول إصدار الفارغ، لذلك فقط تحتوي على إدخال الفارغ يتم تحكم على الفارغ،并提示用户填写内容──`check_body_size`مع`parse_json_body`استخدام نفس النموذج لمعالجة 411、413、415 和 400  خطأ`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 格式──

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

`take`放行请求时返回0.0,否则返回距离桶内足够令牌所需的秒数;服务端将该值上升取整体后写入 `Retry-After`响应头――

`RateLimiter`استخدام `OrderedDict`كل عميل يحافظ على بطاقة واحدة، و لا يستخدمون كلمات الحماية القفل، لأن`ThreadingHTTPServer`سوف نتعامل مع كل طلب في خط مستقل`max_clients`时,限流器淘汰最久未发发请求的客户端条目被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数量的值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`وذلك بدون أن يكون هناك حاجة إلى الانتظار`UsageCap`كما تستخدم نفس النمط الساعات الإحصائي اليومي الإجمالي: فإنه يحتسب على 86,400 ثانية من نافذة الوقت الثابت، والحساب يصل إلى الحد الأقصى عندما يعود بعد فترة الباقي من فتح نافذة التالية.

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

`json.dumps`سوف تغير الصفحة من الداخل`\n`حرفين، لذا كل حدث واحد فقط`data:`, لن تغير أصل الصورة

生成器内部捕获模型异常并发送 `error`حدث، لأن الخدمة قد أصدرت بالفعل حالة HTTP`delay`مع`sleep`العناصر المستخدمة في عرض المتصفح لتباطؤ التدفقات الإخراجية، في حين أن جعل الوحدة الاختبارية للحفاظ على سريعة النشاط.

### 第5 步: طلب المعالج

`DemoHandler`继承自 `BaseHTTPRequestHandler`، من بينها POST 处理逻辑严格按照前文所述开销顺序执行检查:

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

`admit`المسؤول عن الاختبار في زيارة رم牌 و رم牌桶`charge`المسؤول عن التحقق من الحد الأقصى يومياً، ووضعها في نهاية الإجراء، لضمان أن الطلب الشرعي فقط سوف يستهلك المبلغ.`finally`块中写入一条日志记录──日志 فقط记录 `route`و غير مسار أصلي، لأن المسار قد يتضمن حروف استفسارات من نص المستخدم المفيد.

هناك أربعة تفاصيل رئيسية سهلة التركيز:

- في صف المعاملة على الإعداد`timeout = 10`: عندما يتوقف العميل في طريق إرسال البيانات ويقفل الاتصال ، وإلا يعلن 100 حرف ولكن يطلق فقط 10 حرف العميل سوف يستمر بشكل دائم في استيلاء على خط خدمة.
- 覆写 `log_message`且不输出任何内容: حذف المرجوعات المخصصة التي تحتوي على IP المستخدم وطلباتها.
- `drain`سوف يقرأ ويضيع أقصى 64 كيبل من البيانات المطلوبة: RFC 1122 يذكر أنه عندما يكون لدى المضيف في مجموعة الاتصال بيانات غير مكتوبة، سيتم إغلاق الاتصال مباشرة، وTCP سوف ترسل RST، وهذا قد يؤدي إلى استلام المستخدم إلى 413  خطأ الاستجابة.
- `send_stream` القبض `BrokenPipeError`ووقف المولد: عندما يغلق المستخدم صفحة علامات المتصفح، يتوقف النموذج على الفور عن إنتاج، لا يوجد المزيد من الإنتاج.

`BaseHTTPRequestHandler`默认使用HTTP/1.0,因此服务端关闭连接即标志着流式响应体结束; دعم HTTP/1.1 من الخادم则会改用分块传输编码(分块传输编码) لتحقيق نفس التأثير.

### 第6 步: الصفحة السابقة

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

‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬`buffer`في وسط، حتى تمر إلى الحل المُباشر

 الصفحة استخدام `textContent`و لا`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它作为HTML插入,而回复中恰好带带 `onerror`عنصر الصفات، يمكن أن تنفيذ الصفات المزيفة في المتصفح المستخدم.

 خدمة端 أيضاً`Content-Security-Policy`响应头,设为 `default-src 'none'`، فقط وفقاً لـ SHA-256 哈希放行 هذا المقطع من النصوص والطريقة من النصوص.

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #

أولاً، إبدأ الخدمة، ثم إستخدمها في المحطة الثانية`curl`على خدمة بدأت للتو إرسال استمرار 7 مرات.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

إنتظر 10 ثانية حتى تعود المذكرة

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

استخدام关闭输出缓冲的 `curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

إذا كان هناك حاجة لتمكين عملية التسجيل ، في إعداد الخدمة قبل تشغيلها`DEMO_ACCESS_TOKEN`, الصفحة سوف تتم إصدارها تلقائياً على الصفحة المذكورة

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

سيتم تشغيل خدمة HTTP 测会在端口 0 上، من قبل النظام التشغيلي لتوزيع المرفق الفارغ تلقائياً.`tearDown`会停止服务并确认其工作线程已退出──

##  التطبيقات الحقيقية

هناك إطار Python  يمكن استخدام كود أقل لبناء نفس العرض: Gradio 和 Streamlit.`main.py`导入契约، لذلك فإن وظيفة الإدخال والنموذج متطابقة تماما.`main.py`أو لا تحتاج إلى تركيب الإطارين

### حول وظيفة واحدة

درجة حول وظيفة Python بناء واجهة الويب: من خلال إدخال ومصدرات تصفيحات الصيغة، إعادة استخدام وظيفة المولّد بشكل تدريجي نتيجة الناتج الجزء.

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

كل مرة`yield`يتم استبدال القيمة المخرجة الحالية في المجموعة الكلية ، لذلك يجب أن تنتج الوظيفة في كل خطوة حتى الانتخابات الكاملة للمجموعة الحالية.

علـى مشاركة الـ Link `flagging_mode` الوضع الاختياري يعرض علامة على القرص الخدمة ؛`"never"`即可移除该按──

`queue(max_size=20)`يستخدم لتحديد عدد الطلبات المتوقعة في الصف. الممثول الإصدار المحدد هو كل حدث يعمل مرة واحدة في الموعد، وهذا يعني أن النموذج السريع في الموعد المحدد الإصدار قبل كل مرة فقط يمكن أن يخدم المستخدم.

### كل إدخال سيكون كامل نص الصفحة

كلما قام المستخدم بتغيير أي جهاز تحكم، سيتم إعادة تنفيذ المخطط من الصف إلى الصف؛ باستخدام شكل واحد، يمكن وضع قيمة العديد من المراقبات معا، مثل المستخدم انقر فوق المقدم بعد إعادة إصدار المجموعة.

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

`st.write_stream`يمكن أن تتلقى المولد مباشرة و تكتب كل جزء حتى تصل في الوقت الحقيقي.`@st.cache_resource`لأنه في كل مرة يتم فيها تقديم النص المكرر، فإن هذا الجهاز يمكن أن يضمن جميع المحادثات المشتركة نفس النموذج المثالية‬

### التصرفات المتخلفة للبرامج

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

إن قوة الإطار هي الأكثر في مستوى الصفحة: العرض و نموذج و تقدم العرض و تقديم التدفق؛ في حين أن في مواجهة خطر الروابط العامة، فإن الجزء الأساسي من الإطار يساعدك على التكيف هو أقل بكثير. بغض النظر عن أي نوع من الإجراءات، والحدود، والحد الأقصى من التكلفة و خصوصية المجلة، يجب عليك أن تقوم بنفسك بتوزيع إصدارات المكتبة المعيارية على حدة، فقط لجعلك تعرف أين يجب عليك التركيز على التحقق من هذه المكونات بعد الدخول إلى الإطار.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` إعطاء بيان أو رمز لعرض النموذج، فإنه سوف يحدد على الصفقة                                                                                                                                                                                                                                                   

## التدريب

1. - لا .`BUCKET_CAPACITY`设为 2 、把 `REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对――
2. لمطالبة شخص جديد`language`字段, فقط اقبل `"en"`؛传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子 ((مثلا "المنظور ليس جيداً. ") ، ورفعها إلى المثال الرابع، ورفعها إلى الصفحة لتفسير حدود النموذج.
4. في المجال المتجه نحو الوكيل`trust_proxy`选项,使其仅从代理地址信任并读取 `X-Forwarded-For`؛ إعداد اختبار إثبات أن المستخدم لا يستطيع أن يزعم نفسه
5. ستعمل`generate`بدل في النموذج التدريجي API 调用, الحفاظ على الاختبار الأصلي 限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html): ستاندردكوز سيرفيسيرس كلاس 、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境的官方警告──
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html): حدث流规范格式与 `EventSource`接口定义。
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events): حدث流格式示例与浏览器端 API استخدامات
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)كيف تتعلمين`fetch()`رد فعل الجسم
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): إرسال JSON طلبات مع معالجة HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)مع[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After): الحدود الحكومية والإجراءات
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP): 內聯脚本 哈希与 `default-src`إرشاد تفاصيل
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(包含 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html):تفاصيل المشكلة، معيار API HTTP JSON  خطأ في النمط
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): احتياجات الاتصالات الرئيسية، بما في ذلك وجود البيانات غير المقررة في الوقت الحالي، والتي تم إغلاق الاتصال على متن نظام الاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة بالاتصالات المتصلة.
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): مشاركة الروابط、身份认证、API 页面与限流控制──
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): استخدام تابع المولد实现流式部分输出。
- [Gradio, Interface](https://gradio.app/docs/gradio/interface):`examples`.`flagging_mode`مع`concurrency_limit`参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging):标记样本在磁盘上的存储位置──
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts):脚本重跑(rerun)
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)مع[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): تدفق الناتج والجعل النموذج يحمل مرة واحدة فقط آلية الحفاظ على الاحتفاظ
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): دخول OpenID Connect  مقدم الدخول الاعتراف
