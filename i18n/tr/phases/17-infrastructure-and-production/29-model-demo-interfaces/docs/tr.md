# 模型演示界面  Fonksiyondan paylaşılabilir uygulamalara

> 模型演示只有一个契约:一次输入,一次调用,一次输出―― önce her bölüm için iyi bir sınır koyun.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## Öğrenme hedefi

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- Standard Library yapı kullanımı, tek bir HTML sayfasını içerir, bir JSON 端点 ve bir servis端推送事件 (SSE)端点'un HTTP  uygulamasıdır.
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的JSON 错误──
- Müşteri emirleri için kullanılır, günlük kullanım miktarı ve seçilebilir ziyaret emirleri için kullanılır.
- 编写既不保留输入文本也不记录客户端地址的请求日志──
- Standart Kütüp Sergisi ile iki çerçeve sürümüne kıyasla, sergisi resmi ürün olarak yükseltilmesi gerektiğine dikkat çekti.

## 问题背景

Notbuk modeliniz zaten çalışmaya başladı. Şimdi değerlendirmeciler 10 giriş denemek istiyor, müşteriler de telefonlarında bir sonuç görmek istiyor, ama hiç kimse notbukunu açmayacak.

Notbuk 单元格 ne giriş sınırları vardır ne de ilerleme gösterir. Bu notbuk sadece bir sürü farkında olduğunuz bir sürü takip eder. İşlem sırasında doğrudan sizin onay ve bütçeniz kullanılır.

- Kullanıcı bir 40.000 karakterlik dosya yapıştırdı, model bir dakika sonra bir sıra sıra dışı sonuçlar elde etti.
- Bir dakika içinde 500 tane istekle bir senaryo gönderilir. Her seferinde ödeme modelini kullanırsın.
- ページ卡住八秒 hiç ipucu yok, kullanıcı yine dört kez gönderme düğmesine devam etti.
- Servisin sonunda her giriş kaydedildi ve bu kayıtlarda bir müşteri hesabı bulunmuştu.

演示界面 çok az kodla bu hataları yaşayabilir. Bu ders önce Python 標準庫'u sıfırdan bir sürümü gerçekleştirmek için kullanır, böylece her bir bağlantıyı görmenizi sağlar.

## 核心概念

### Gösterim bir anlaşma.

Her model gösterisi üç bölümden oluşur: giriş kullanıcı tarafından gönderilmesine izin verilen içeriğe, model girişini çıkışa dönüştürmeye, çıkış kullanıcı tarafından görülen sonuçlara, hata bilgileri içerir.

Sayfa yazmadan önce, önce bu anlaşmayı açıkça yaz:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notbuk bu üç bölüm için herhangi bir kısıtlama yoktur; gösterim hizmetleri her bölüm için bir sınır belirler ve tüm müşteriye birleştirir.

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

Tüm kontroller düşük maliyetten yüksek maliyetlere kadar uygulanır. Yasadışı istekler, ilk geçmeyen kontrollerin neredeyse tüketici bir servise sahip olduğu şekilde durdurulur.

### Model çalışması için yapılan sınavlar

浏览器 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文域 发文`maxlength`和 `required`属性无需网络往返就能给用户反, ancak bu kontroller sadece gerçek kullanıcılar için geçerlidir.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`Lütfen, baştan başta, baştan başta, içerikleri reddet.
2. 解析 JSON request, rejecting not JSON object's request.
3. 校验字段,拒绝空文本、超长文本以及包含控制字符的输入──
4. Sadece tüm kontrollerin bir kez kullanılması için bir model kullanılır.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 bu durum kodlarını ve standart isimlerini tanımladı.

Örnek girişleri de giriş tasarımının bir parçasıdır. Örnek kullanıcıya mantıklı girişlerin nasıl olduğunu anlatabilir, ayrıca değerlendiriciyi bir anahtar test yaptırır.

### 让用户看到模型正在工作

Modelle调用可能需要几秒钟. Eğer sayfa hiç tersleşmezse, kullanıcı aslında modelin yavaş olduğunu ya da sayfa asılı olduğunu bilmiyor.

Bu dersin sayfası dört farklı yönde:

- Lütfen, başlatma sürecinde yasaklanın
- 显示已耗时,并每100毫秒更新一次──
- İlk simgeyi aldık.
- Lütfen bitirme zamanı göster.

 在学习[推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) bir servis bitki göstergesi; gösterim sayfası ise tarayıcıda aynı rakamları ölçerek kullanıcıya gösterir.

### Kullanılan yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla gönderilen yolla

语言模型一次只生成一个代币―― eğer servis端等到最后的代币 生成完才返回,用户就等满整段生成时间; eğer servis端每就绪一个代币 就立即发发发,用户就在首字到达后就能开始阅读――

Bu noktayı gerçekleştirmek için standart biçim ise servis端推送事件 (SSE) ⋅ cevap içerik türü olarak kullanılır.`text/event-stream`Her olay birkaç kez gerçekleşir .`event:`和 `data:`行组成,以空行結──WHATWG HTML 標準 define this suite format──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE 的 `EventSource`接口, ancak sadece göndermeyi destekler GET İstekler. Get İstekler URL'e girmeyi yaparken Web  sunucuları ve temsilcileri de URL'leri ziyaret günlüğüne yazar. Bu nedenle bu gösterim JSON İsteklerinin POST İstekleri ile değiştirilmiştir.`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 tek bir JSON 响应 sorunu yaşanmaz: servis端 ilk token göndermeden önce 200 状态码 göndermiş, sonra da model başarısız olmuştu ve durum değişimi yapamıyordu.`error`事件,再由页将其呈现为错提示──

Yapımında[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)Bu süreçte, SSE'den gönderilen token, servis servisinden gönderilen her bir veriyi görmenizi sağlayan bir protokol uygulaması yapılır.

###  write out user can take action error  kullanıcılar yapabilecekleri hatalar

错误消息有两个职责:用户发生了什么事,以及用户下一步怎么做? 错误消息有两个职责:用户发生了什么事,以及用户下一步怎么做? 错误消息有两个职责:用户发生了什么事,以及用户下一步怎么做.

Bu gösterinin her bir hata aynı JSON yapısını kullanıyor:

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

- `code`Bu nedenle, bu tür bir hata türü için geçerli değildir.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`Kullanıcı tarafından gerçekleştirilebilecek bir sonraki işlem belirlenmesi için.
- `request_id`Kullanıcı'nın haberini bir günlük kaydı ile bağlayın.

RFC 9457 olarak HTTP API'si, sorun detaylarının standart hata biçimi olarak tanımlanmıştır. Bu gösterim daha basit bir yapı kullanmak için öğretim amaçlı olarak yapılmıştır. Diğer ekipler API'ni kullanmak için RFC 9457'yi kullanın.

### Güvenli paylaşım açık bağlantı

İletişim, hizmet taleplerini yönlendirebilecekleri kişileri tamamen değiştirir.

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

Bu, iki sayısal değerden oluşur: kapasiteden oluşur. Kapasite, tek bir müşteri tarafından izin verilen en büyük başvuru sayısını temsil eder. Tamir hızından oluşur. Tamir hızından oluşur.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

Bilet boş olsun, servis dönsün.`429 Too Many Requests`RFC 6585 429  ştat kodunu tanımladı,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                `Retry-After`响应头──本演示每次限流都加上应应头,给出距离下一个令牌就绪的秒数;页读该值后会在应应时长内禁用提交按──

Bu gösterim, müşteri IP adresini bir paket bokunun anahtarı olarak kullanıyor. Eğer servis dağıtımı, ters yönlü bir temsilci sonrasında, tüm talepler, tüm kullanıcıların aynı paket paylaşmasına neden olan temsilci adresinden geliyorsa, bu durumda gerçek müşteri adresini temsilci tarafından ayarlanan bir istem başından okumalıyız, ancak kesinlikle temsilci olmayan kaynaklardan gelen benzer bir talep başından güvenmeyin, çünkü müşteri herhangi bir şekilde bunların değerini sahte yapabilir.

 在学习[AI 网关](../../19-ai-gateways/)Bu nedenle, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün, bir gün,

Günlük de giriş gibi dikkatli davranmak gerekir.`http.server`Bu gösterim, öntanımlı güncelleme çıkışını değiştirir: her istek sadece bir条 içerir, yol, durum kodu, hata kodu, gecikme ve giriş uzunluğu kayıtları içerir.

Bu, bir kullanıcıya açıkça bildirilen bir bilgiyi oluşturur.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── aşağıdaki sinyaller ortaya çıktığında, gösterinin ürün haline geldiğini açıklayın:

- Takımın dışındaki insanlar bunu her hafta kullanıyor.
- Bazıları kullanılabilirlik göstergesi (SLA) veya servisin karşısına çıkmaya başladı.
- Kullanıcılar kayıt hesabı, kaydetme sonuçları veya tarih kayıtlarını görmek istiyor.
- Haftalık model ücreti bütçenin bağımsız bir parçası haline geldi.
- 输入开始包含受合同或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

Bu sinyalleri gördüğümüzde, gösterimi üretim seviyesine aktarmalı ve üretim teknolojisinin                                                                                                                                                                                                                                                     

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件中 `code/main.py`İç, herhangi bir standart kitlesinden dışındaki üçüncü taraf paketlere bağlı değildir.

```bash
python3 code/main.py
npx tsx code/main.ts
```

Öz kontrolü, giriş testi, bir işaretleme testi, bir olay biçimi ve bir tam yerel HTTP dönüşü: boş bir limanda servis başlatır, üç soru gönderir, hizmetini durdurur ve geri döner.

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

Browser açıldı`http://127.0.0.1:8000`❖ Ctrl+C 即可停止服务──

### 第1 步:模型调用

Burada bir model bir oyuncak anahtar kelime hesaplayıcıdır: metni doğru, negatif veya orta olarak işaretler ve bir kısım kısa bir cevap olarak belirler.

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

Gerçek modeller sadece değiştirilmelidir.`generate`, kalan kısmı bir genel olarak hareket etmiyor. Fonksiyon içi uzak mesafeli API veya yerel model kullanmak için, giriş imzalamalarını sürdürmek için:

### İkinci adım: deneme ve hata tepkisi

Tüm hataları yüklemek için tek bir sıra dışı sınıf kullanın, HTTP  durum kodu, sabit hata kodu, mesaj, işlem önerisi ve seçilebilir cevap başlığı içeride saklayın.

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

校验器 öncelikle baş尾空白字符leri kaldırır, bu nedenle sadece空空的输入将被判定为空文本,并提示用户填写内容──`check_body_size`ile`parse_json_body` 411、413、415 和 400  hataları aynı şekilde işleme biçimi kullanmak;`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON biçimi──

### Üçüncü adım:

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

`take`放行请求时返回0.0,否则返回距离桶内足够令牌所需的秒数;服务端将该值上升取整后写入 `Retry-After`响应头――

`RateLimiter`Kullanım`OrderedDict`Her müşteri için bir paket bakımından, kilitli bir güvenlik defteri kullanmayın.`ThreadingHTTPServer`Bu süreçte her bir talebi ele alacağız.`max_clients`时,限流器淘汰最久未发发请求的客户端条目被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数的值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`Bu yüzden gerçek bir bekleme gereksiniminden sonra zamanı 10 saniyede hızlandırır.`UsageCap`Aynı saat modeli de kullanılır: Günlük toplam: 86.400 saniyelik sabit zaman penceresi hesaplamalarına göre, hesaplama yukarıdaki sınırına ulaşırken aşağıdaki pencereden açılan mesafeye geri döner.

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

`json.dumps`Çekilme biçimleri için bir kelime.`\n`İki karakter, bu yüzden her olayda sadece bir satır var.`data:`, 杂原始变行符破坏事件 biçimi

Çözüm cihazı içi yakalama modeli anormal并发送 `error`事件, çünkü servis de bundan önce HTTP durumunu yayınlamıştı.`delay`ile`sleep`参数, tarayıcı gösterisinde kullanılan 参数, 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数 参数

### 第5 步: request processor

`DemoHandler`继承自 `BaseHTTPRequestHandler`, POST 处理逻辑 sert olarak önceden anlatılanların açıklama sırasıyla yürütme kontrolü:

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

`admit`负责校验访问令牌与令牌桶;`charge`Günlük sınırları kontrol etmek ve son olarak yerine getirmek için, sadece yasal taleplerin tüketileceğini sağlamak için sorumlu.`finally`块中写入一条日志记录──日志只有记录 `route`Bu yollar, kullanışlı metinlerle birlikte sorgu satırı da içerebilir.

Ayrıca dört kolay kaybedilen önemli ayrıntı var:

- Çözümcü sınıfı üzerinde ayar `timeout = 10`: Eğer bir kullanıcı aracı aracılığıyla veri göndermeyi durdurursa, bağlantıyı kapatır, yoksa 100 字节 ancak 10 字节 gönderilir. Bu kullanıcılar bir hizmet hattını kalıcı olarak ele alacaklar. İşleyici, 408 JSON  hata ile bağlantıyı kapatır.
- 覆写 `log_message`且不输出任何内容: 删除标准库自带的包含客户端 IP 和请求行默认日志行──
- `drain`İzleme ve Kaybedilen En Çok 64 KiB İzlenen Bedenin Verileri: RFC 1122 belirttiği gibi, ev sahibi bir paketinde henüz okunmamış veriler olduğunda doğrudan bağlanmayı kapatırken, TCP RST gönderecek ve bu da müşteriye 413 hata yanıt vermeye neden olabilir.
- `send_stream`捕获 `BrokenPipeError`Yaptırılan oluşturma: Kullanıcı, tarayıcı etiket sayfasını kapattığında, model hemen üretmeyi durdurur ve fazladan satış üretmez.

`BaseHTTPRequestHandler`HTTP/1.0'u defalarca kullanırken, servis端关闭连接即标志着流式响应体结束; HTTP/1.1'ün sunucuları ise bölüklü aktarım kodunu değiştirir.

### 第6 步:前端页面

`render_page`返回单个包含内联样式和内联脚本的HTML文档,任何外部脚本、字体或图片都不加载──页面脚本如下方式读取事件流:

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

网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网络分片 网 网址 网址 网址 网址 网址 网址 网址 网址 网址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址 址`buffer`- Ne? - Bir kez daha.

页面使用 `textContent`Hayır.`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`属性元素, 属性就能在用户浏览器里执行恶意代码──

服务端还会发送 `Content-Security-Policy`响应头,设为 `default-src 'none'`SHA-256 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放行 哈希放放放放放放放放放放放放放放放 哈哈哈希放放放 哈希放放放放 哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈哈

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### # 7 adım: # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #

Önce servis başlatır, sonra ikinci terminal kullanır.`curl`Başlangıçta yapılan hizmet için yedi kez gönderilmiştir.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

10 saniye bekle, emrinden sonra gönder.

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

Kullanım kapatım çıkım kapatım`curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

Başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş izni verilirse, başlatma servisi için giriş giriş giriş izni verilirse, başlatma servisi için giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş giriş`DEMO_ACCESS_TOKEN`, sayfa otomatik olarak 染出对应的令牌输入框:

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

HTTP test, servisin açılışında port 0 üzerinde çalışır ve işletim sistemi tarafından otomatik olarak boşluklar dağıtılır.`tearDown`会停止服务并确认其工作线程已退出──

## 实际应用

İki Python çerçevesini daha az kodla aynı şekilde inşa edebilirsiniz: Gradio ve Streamlit.`main.py`导入契约, bu nedenle 输入校验器和模型函数完全一致;运行 `main.py`Ya da bu iki çerçeveyi kurmak zorunda değildir.

### 周围单个函数拼装组件

Python fonksiyonunun etrafında bir Python fonksiyonu oluşturmak Web arayüzü: giriş ve çıkış bileşenleri tanımlama anlaşması yoluyla, üreticinin fonksiyonunu bir daha kullanmak için adım adım çıkışın sonucu olarak kullanmak.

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

Her seferinde .`yield`Tüm şehir, mevcut çıkış değerini değiştirir, bu nedenle işlev her adım, mevcut toplamın tam geri dönüşüne kadar üretilmelidir.

Açık paylaşım bağlantısı Önceki açıklama`flagging_mode`◊默认模式会显示一个标记(旗) 按,用户点击后 Gradio 会把输入和输出写入服务端磁盘上的 CSV 文件;设为 `"never"`Çıkabilir.

`queue(max_size=20)`Bu, yavaş modelin, her olayın aynı anda bir kez çağrılmasını sağlamak için kullanılır. Bu, yavaş modelin, yalnızca bir kullanıcıya hizmet edebilmesi anlamına gelir. Ayrıca, Gradio'nun başlaması API'yi otomatik olarak açığa çıkarır.

### Her girişde tüm sayfaların eski yazılarını tekrar çalıştırır .

Kullanıcı herhangi bir kontrolü değiştirdiğinde, Akışlı bir şehir baştan sona tüm yazılarını tekrar yerine getirecektir; tek bir form kullanılarak birden fazla kontrolün değerini bir araya getirebilir, tıpkı kullanıcılar tarafından göndermeye tıklayın tıklayın sonra yeniden tamamlanmak için bir paket göndermek üzere.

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

`st.write_stream`Doğrudan bir jeneratörle alabilir ve her bölümde gerçek zaman yazılabilir.`@st.cache_resource`Her gönderilen her bir yazı yeniden çalıştırıldığı için, bu dekorasyon cihazı tüm konuşmaların aynı örnek modelini paylaştığını garanti edebilir.

### Programların belirlenmiş davranışları karşılaştırıldığında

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

Çerçeve yönetimi en çok sayfa katmanlarıdır: tablo, örnekler, gelişmiş gösterim ve akışlı sunum; halka açık bağlantı riskine karşı gelmek için ise, çerçeve size yardımcı olacak alt bölüm çok daha azdır. Hangi programı kullanırsanız kullanın, sınırlı akış, maliyet sınırları ve günlük gizlilik, bu kısımları birer birer ayırmak için, sadece çerçeveye girdikten sonra hangi yerleri kontrol etmeniz gerektiğini bilmenizi sağlamak için.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` Model gösterisinin açıklaması veya kodunu ona vererek, bu, anlaşmalara yönelik                                                                                                                                                                                                                                                     

## 练习

1. - Ne ?`BUCKET_CAPACITY`2 için 设为 2 ≠ `REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对──
2. Yeni bir tane istemek için.`language`字段, sadece kabul `"en"`;传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子 (örneğin "Ekrân iyi değil."), dördüncü örneğe ekleyip, sayfada bir bölüm ekleyerek modelin sınırlarını açıkla¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
4. Bu proje, yeni bir gelişme.`trust_proxy`Seçim, sadece temsilci adresinden`X-Forwarded-For`;编写测试证明客户端无法自行伪造流键的限制――
5. - Ben de .`generate`流式模型 API 调用,保留原始校验器、限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)Sınıf: Standards库 server类、HTTP/1.0 默认行为、默认日志行以及不适用于生产环境的官方警告──
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)Evlilik düzenlemesi biçimi ve `EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)Evren: olaylar biçimi örnekleri ve tarayıcı terminal API kullanımı
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)Nasıl bir parça okuyabilirsiniz?`fetch()`Bu bir cevap.
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): JSON göndermek HTTP 响应
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)ile[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After): sınırlı akış durum kodu ve onun eşyaları
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)İçerik:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `default-src`Önderlik detaylı
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(包含 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html):Problem Details,HTTP API'nın standartları JSON 错误格式──
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)Bu nedenle, bu durumun bir sonraki aşamasında, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak,
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): paylaşım bağlantısı, kimlik tanımı, API sayfası ve sınırlı akış kontrolü
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): user generator function实现流式部分输出──
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)- ...`examples`- Evet.`flagging_mode`ile`concurrency_limit`参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging)Etiket: Disk üzerinde depolama yeri
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)Bu da bir çok şey.
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)ile[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching):: 流式输出与让模型只加载一次的缓存机械──
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): OpenID Connect  sağlayıcıların giriş sertifikası
