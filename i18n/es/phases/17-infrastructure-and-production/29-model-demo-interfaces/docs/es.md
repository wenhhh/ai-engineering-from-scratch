# 模型演示界面  Desde la función hasta la aplicación compartible

> 模型演示只有一个契约:一次输入,一次调用和一次输出.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## El objetivo del aprendizaje

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- Utiliza la base de datos estándar que contiene una sola página HTML, un punto de JSON y un punto de servicio.
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的 JSON 错误──
- Utilizado según el cliente de la tarjeta de registro, límite máximo de uso diario y de acceso a la tarjeta de registro de protección pública demostración.
- 编写既不保留输入文本也记录客户端地址的请求日志──
- En comparación con las dos versiones de los modelos de base, señaló que los modelos deben ser mejorados para ser productos oficiales.

## 问题背景

Tu modelo en el cuaderno ya ha podido correr. Ahora los revisores quieren intentar 10 entradas, los clientes también quieren ver un resultado en el móvil, pero no todos abren tu cuaderno.

El libro de notas 单元格 ya no tiene restricciones de entrada, ni progreso de demostración. Su informe es un montón de sólo usted sabe que el conjunto de seguimiento, y en el funcionamiento directamente utiliza su certificado y presupuesto. Si no se modifica, en el fondo de la URL de la red pública, pronto se encontrará con los siguientes fallos:

- El usuario se unió a un archivo de 40.000 caracteres, el modelo se ejecutó un minuto después para obtener un montón de extraños.
- Un guión en un minuto envía 500 solicitudes, cada vez que estás quemando tu modelo de pago.
- 页面卡住八秒没有任何提示,于是用户又连续点了四次提交按──
-  Servicio de registro de cada entrada se conserva, que contiene la cuenta de un cliente.

 Interfaz de demostración con muy poco código en el que se pueden superar estos fallos―: Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de Python Beneficiar de cada una versión Beneficiar de cada una de las dos estructuras de demostración, en comparación con las diferencias en el comportamiento de Python 

## 核心概念 核心概念 核心概念 核心概念

### El espectáculo es un trato

Cada modelo presenta tres partes: la entrada es el contenido que el usuario permite enviar, el modelo utiliza la entrada para convertirla en salida, y la salida es el resultado que el usuario ve.

Antes de escribir la página, primero escriba claramente este tratado:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notebook no tiene ninguna limitación a estas tres partes; el servicio de demostración tiene un límite para cada parte, y se ejecuta en todos los clientes.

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

Todas las inspecciones se ejecutan a bajo costo de bajo a alto. Las solicitudes ilegales se interrumpen en la primera inspección que no se ha aprobado, casi sin consumir los recursos del servicio; el modelo se coloca en el último puesto, ya que es el único paso de gastar dinero.

### En el modelo de ejecución

浏览器可以在发请求前先做检查── en el dominio de texto `maxlength`Y `required`属性无需网络往返就能给用户反, pero estas verificaciones solo son válidas para los usuarios reales.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`Por favor, rechace el contenido de la solicitud antes de leerla.
2. 解析 JSON Requerimiento, rechazar no es JSON objeto de la solicitud de objeto.
3. 校验字段, rechazar空文本、超长文本以及包含控制字符的输入──
4. Sólo se puede utilizar un modelo para la solicitud de todo el examen.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 define estos estados y sus normas de nombre.

Ejemplos de entrada también son parte del diseño de entrada. Ejemplos pueden decir al usuario lo que es un ingreso razonable. También pueden hacer que el revisor haga un ensayo clave.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. Si la página no tiene ningún problema, el usuario está completamente desorientado sobre el modelo lento o la página está en suspenso.

La página de este curso ofrece cuatro tipos de comentarios:

- Solicitud de ejecución durante el período de prohibición de envío
- 显示已耗时,并每100毫秒更新一次──
- Recibí el primer token mostrando el primer tiempo.
- Por favor, termina en el tiempo total.

En el aprendizaje[推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) es un indicador de terminal de servicio; mientras que la página de demostración mide y muestra el mismo número en el navegador para el usuario.

### Usadas de forma fluida

语言模型 una vez sólo genera un token. Si el servicio termina esperando hasta el último token, el usuario termina y regresa, el usuario termina esperando todo el tiempo de generación; si el servicio termina por un token, se emite inmediatamente, el usuario puede empezar a leer después de llegar.

 El formato estándar de este punto es el tipo de contenido de los servicios que se envían.`text/event-stream`, cada evento por varios`event:`Y `data:`行组成,以空行結──WHATWG HTML 标准 define este conjunto de formatos──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE 的 `EventSource`接口, pero sólo soporta enviar GET Peticiones. GET Peticiones se inserta en la URL, mientras que Web  servidor y agente todos se inserta en el registro de visita.`fetch()`Y `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 tiene un único problema JSON 响应 no se encontrará: el servidor termina en el momento de emitir el primer token  previamente ya ha enviado 200 状态码, después de que el modelo fracasa tampoco puede cambiar el estado .`error`事件,再由页将其呈现为错误提示──

En la construcción[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时, es un marco para enviar un token a través de SSE; este curso es el mismo que realiza este conjunto de protocolos, que te permite ver cada línea de datos emitida por el servicio.

###  escribir errores que el usuario puede tomar

 err err err err err messages tiene dos funciones: decir al usuario lo que ha pasado y decirle al usuario lo que debe hacer el siguiente paso.

Cada error de esta demostración utiliza la misma estructura JSON:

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

- `code`Es un nombre de identificación constante, el código de cliente y el test están en comparación con el tipo de error.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`Para el usuario, se puede determinar el siguiente paso de la operación.
- `request_id`Colocar el mensaje del usuario en un registro de un diario específico.

RFC 9457 define como API HTTP el formato estándar de error de detalles de problemas. Este ejemplo se basa en la estructura de instrucción más refinada; cuando otros equipos quieren utilizar tu API, por favor, utiliza RFC 9457.

### Seguridad compartiendo enlaces públicos

Public Linking cambiará radicalmente a quien pueda enviar peticiones de servicio, y necesitará una línea de defensa para cada tipo de riesgo:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

El volumen de la carga se determina por dos valores: capacidad (capacidad) representa el número máximo de solicitudes de desarrollo permitido por un solo cliente, velocidad de reabastecimiento (velocidad de reabastecimiento) representa la velocidad de solicitud media a largo plazo.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

Que el cubo esté vacío, el servicio regrese.`429 Too Many Requests`RFC 6585  define 429  estado código,并允许端服务附带 `Retry-After`响应头── Este presentativo cada vez más limitado se suma a la respuesta, dando un número de segundos de distancia de la siguiente orden de la lista; página de lectura de este valor se desactivará en el tiempo de respuesta en el tiempo de presentación de la respuesta ──

Esta presentación utiliza el IP del cliente como clave de un bucle de orden. Si el servicio se implementa después de un agente reverso, todas las solicitudes parecen provenir de un agente, lo que lleva a todos los usuarios a compartir el mismo bucle.

En el aprendizaje[AI 网关](../../19-ai-gateways/)Cuando los clientes de Internet se limitan a los servicios de alquiler, el servicio de demostración también requiere un control de clase similar a pequeña escala. Los clientes de Internet se limitan a cada fuente, pero no se limitan a la totalidad de los clientes, aunque cada uno de ellos cumpla con sus propias reglas.

También necesita ser tan cauteloso como la entrada.`http.server`El procesador por defecto emite la IP del cliente y la solicitud completa en un error estándar; si la entrada se encuentra en la URL, se encuentra directamente en un registro de datos. Esta demostración reemplaza la salida del registro por defecto: cada solicitud sólo escribe una frase que contiene un código de estado, un código de error, un retraso y un registro de la longitud de entrada.

La página de presentación de la página de presentación del servicio sólo registra la longitud del texto, desde no guardar el texto en sí mismo.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── Cuando aparecen las siguientes señales, se explica que la demostración ya ha crecido en un producto:

- Los miembros externos del equipo lo usan cada semana.
- Alguien comenzó a preguntar sobre la utilización de los indicadores de seguridad (SLA), o contra la
- El usuario necesita registrarse en su cuenta, guardar resultados o ver historias.
- El gasto de la semana en el modelo se ha convertido en un artículo independiente del presupuesto.
- 输入开始包含受合同或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

Cuando vemos estas señales, debemos transferir la demostración a la producción de nivel LLM  aplicación de la sección de construcción de la tecnología de producción      donde tenga una identificación real                                                                                                                                                                                                                                        

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件 `code/main.py`En el caso de los Estados Unidos, el número de personas que han sido sometidas a la prueba de auto-examen es el número de personas que han sido sometidas a prueba de auto-examen.

```bash
python3 code/main.py
npx tsx code/main.ts
```

Autorecensura se basa en la verificación de un dispositivo de entrada, un bucle de cartas, un formato de eventos y una vez completa HTTP local: se inicia el servicio en un puerto vacío, se envía tres peticiones, se detiene el servicio y se retira. Sólo cuando se necesita una interacción en el navegador, se reinicia el servicio permanente:

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

En el navegador abre`http://127.0.0.1:8000`❖ en Ctrl+C 即可停止服务──

### Paso 1: Modelo de uso

El modelo de este es un calculador de palabras clave: se etiqueta el texto como positivo, negativo o medio, y se produce un breve resumen.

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

接入真实模型时只需换取 `generate`, el resto de la parte de una función se utiliza en el interior de una API de distancia o un modelo local, mantener la firma de la interfaz en constante:

### Segundo paso: experimentación y respuesta errónea

Utiliza un único tipo de error, almacenar todos los errores, almacenar los errores de HTTP en el código de estado, establecer los errores de código, enviar mensajes, hacer las preguntas y responder a las preguntas.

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

El cursor primero elimina los caracteres de la letra, por lo que sólo contiene los datos de entrada de la letra, y luego le pide a los usuarios que los rellenen.`check_body_size`Con`parse_json_body` Adoptar el mismo modelo de tratamiento 411、413、415 y 400  errores;`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 格式──

### Paso 3: Empalme de la mano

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

`take`放行请求时返回0.0,否则返回距离桶内足令牌所需的秒数;服务端将该值上升取整后写入 `Retry-After`¿Qué es eso?

`RateLimiter`Uso `OrderedDict`Para cada cliente mantenemos un bucle de orden, y no usamos un código de protección de bloqueo, porque`ThreadingHTTPServer`Cada solicitud será tratada en un proceso independiente.`max_clients`时,限流器淘汰最久未发送请求的客户端条目被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数量的值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`Así que sin necesidad de esperar, podemos hacer que el tiempo se vuelva rápido en diez segundos.`UsageCap`También adopta el mismo modelo de estadística del reloj total diaria: se calcula según el número de ventanas de tiempo fijo de 86.400 segundos, y el número de segundos restantes de apertura de la ventana inferior vuelve a la distancia de la cantidad máxima de tiempo alcanzada.

### Sección 4: Flujo de salida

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

`json.dumps`Me gustaría que me cambiara el nombre de la letra.`\n`Dos caracteres, por lo que cada evento sólo tiene una línea.`data:`, no se puede cambiar de forma original.

Productor interno captura modelo anormal并发送 `error`事件, porque el servicio ha emitido un estado de HTTP 行.`delay`Con`sleep`Los parámetros se utilizan en la demostración del navegador para retardar el flujo de salida y el ritmo, mientras que los parámetros de prueba se mantienen en funcionamiento rápido.

### Sección 5 步: Request Processor

`DemoHandler`继承自 `BaseHTTPRequestHandler`, entre los cuales POST 处理逻辑严格按照前文所述开销顺序执行检查:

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

`admit` responsable de la inspección de la tarjeta de registro y la tarjeta de registro;`charge` responsable de revisar los límites máximos diarios y de ponerlos en ejecución, asegurándose de que sólo se consumen las cuotas las solicitudes legales`finally`块中写入一条日志记录──日志只有记录 `route`En cambio, no es un camino original, ya que el camino puede contener una cadena de consulta de texto útil.

Hay cuatro detalles clave que se pueden olvidar fácilmente:

- En el procesador de clase de configuración `timeout = 10`Cuando el cliente se detiene en el medio del camino de envío de datos, el usuario puede cerrar la conexión, o bien declarará que 100 bytes, pero sólo enviará 10 bytes. El procesador regresará con el 408 JSON  error de la solicitud de ID de la conexión; el proceso comienza después de que se produzca una superatiempo, ya que el estado de la línea ha sido emitido, sólo se necesita cerrar directamente la conexión.
- 覆写 `log_message`且不输出任何内容: eliminar los datos de la biblioteca estándar que contienen IP del cliente y los datos de la solicitud.
- `drain`Las operaciones de intercambio de datos de los clientes se han reducido a un máximo de 64 KiB.
- `send_stream` Captura `BrokenPipeError`Y cierra el generador: cuando el usuario cierra la página de etiquetas del navegador, el modelo inmediatamente deja de generar, ya no genera más excedentes de venta.

`BaseHTTPRequestHandler`默认使用HTTP/1.0, por lo tanto el servidor se cierra de la conexión; el servidor de HTTP/1.1 se modifica con un código de transferencia fragmentado para lograr el mismo efecto.

### Seis pasos: página de la primera línea

`render_page` Retorno de un único contenido de HTML documentos de estilo interno y de guiones interno, sin cargar ningún guión externo 字体或图片── página guión según el siguiente modo de leer el flujo de eventos:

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `buffer`En el medio, hasta que se separa el espacio hasta que se resuelve.

 página de uso `textContent`Y no`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`Elementos de la propiedad, que pueden ejecutarse en el navegador del usuario.

 servicio端还会发送 `Content-Security-Policy`响应头,设为 `default-src 'none'`, sólo según SHA-256 哈希放行这一段内联脚本和这一段内联样式──浏览器会拒绝执行任何其他脚本,包括攻击者注入页面的脚本──

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### Paso 7: ¿Cómo lo haces?

Primero inicia servicio, luego en el segundo terminal.`curl`Para el servicio recién iniciado, se envían siete solicitudes.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

Espera 10 segundos para que la carta vuelva a llenar, envía un texto en blanco:

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

Usando el código de acceso`curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

Si se necesita activar la visita de instrucciones, en el servicio de inicio de sesión`DEMO_ACCESS_TOKEN`, la página se roza automáticamente en el cuadro de entrada de las órdenes de respuesta:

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

HTTP 测会在端口 0 上启动服务, distribuido automáticamente por el sistema operativo por el puerto en blanco;`tearDown`会停止服务并确认其工作线程已退出.

##  aplicación real

Hay dos Python  framework que se pueden construir con menos código de la misma manera: Gradio y Streamlit.`main.py`导入契约, por lo tanto, la función de prueba y modelo de entrada está totalmente coincidente;运行 `main.py`O un solo ensayo no necesita instalar estos dos marcos.

###  alrededor de una sola función 拼装组件

Gradio  alrededor de una función Python  Construir la interfaz Web: a través de la entrada y salida de componentes descripción de acuerdo, reutilizar la función generador paso a paso de la salida de los resultados.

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

Cada vez que`yield`La ciudad entera reemplaza el valor de salida actual, por lo que la función debe producirse cada paso hasta que el acumulo actual sea completo.

Public Share Link                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `flagging_mode` Modeo de descarga en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en formato en.`"never"`¡Me puedo mover!

`queue(max_size=20)`Usado para limitar el número de solicitudes de espera en la fila. El límite de espera por defecto es que cada evento se ejecuta una sola vez, lo que significa que el modelo lento solo puede servir a un usuario antes de la escala. Además, el inicio de la radio también expone automáticamente los puntos de terminación de la API, el guión puede pasar por la página de red directamente, por lo que su mecanismo de límite también debe cubrir estos puntos de terminación.

### Cada entrada será un guión de página completa

Cada vez que el usuario cambia cualquier control, Streamlit se ejecuta de nuevo una vez por todas el guión de la página; usando un formulario único, puede juntar el valor de varios controles, como el usuario hace clic en enviar, luego de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de enviar, después de ejecutar, después de ejecutar, de ejecutar, de nuevo, de nuevo, de nuevo, de nuevo, de nuevo, de nuevo, de nuevo.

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

`st.write_stream`Puede recibir directamente el generador y escribir en tiempo real cada fragmento hasta que llegue.`@st.cache_resource`Debido a que cada vez que se presenta el guión se vuelve a correr, el dispositivo de decoración puede garantizar que todas las reuniones comparten el mismo modelo de ejemplos

### Comparativa de comportamientos preferentes de los diferentes programas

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

La mayor parte de la fuerza del marco es la capa de página: muestra, ejemplos, progreso de la exposición y la presentación de la corriente; mientras que en el riesgo de hacer frente a los enlaces abiertos, el marco ayuda a la parte inferior es mucho menor. No importa qué tipo de esquema, límite de corriente, límite de costos y privacidad de un diario se debe poner en su propio sitio.

## 交付物  entrega

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-demo-interface-checklist.md` Enviar a la muestra del modelo una descripción o código, que se dirige a los errores y los controles de enlace público, cada uno de ellos dará un resultado de evaluación que pasa o falla, y se adjuntará a cada error para una corrección específica.

##  ejercicios

1. ¿ Qué ?`BUCKET_CAPACITY`设为 2 ≠ `REFILL_PER_SECOND`设为 1,先预测 7连发请求循环的输出状态码,再实际运行并核对──
2. Para pedir un nuevo aumento `language`字段, sólo aceptado `"en"`Introducción de cualquier otro valor en el que regrese con la prueba de error de 422 y complementa dos unidades de prueba.
3. 找一句玩具模型会误判的句子(por ejemplo "La pantalla no es buena."), lo añadirá al cuarto ejemplo, y añadirá un apartado en la página explicando las limitaciones del modelo―
4. En el proceso de desarrollo de la tecnología, el desarrollo de la tecnología se ha desarrollado de forma innovadora.`trust_proxy`选项, hacer que sólo de su nombre de representación`X-Forwarded-For`• redactar pruebas de prueba que el cliente no puede falsificar la información de su propio usuario.
5. ¿ Qué ?`generate`替换为流式模型 API 调用,保留原有的校验器、限流上限与事件格式,对比页面侧测得的首字时间(TTFT) 与服务端日志中的延迟──

## 关键术语: "El hombre es un hombre"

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)El sistema de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de la red de datos de datos de datos de datos de la red de datos de datos de datos de datos de datos de la red de datos de datos de datos de datos de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de Internet de (corribería de internet de Internet de Internet de Internet de (corriendo de internet de de internet de Internet de Internet de de de de Internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre internet de entre en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en en
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)El caso de los casos de la`EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events): event流格式例与浏览器端 API Uses法──
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)¿Cómo se puede aprender ?`fetch()`De la respuesta.
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): Enviar JSON Solicitudes y procesamiento de HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)Con[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After):Limitrrr estado código y su complemento
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP):内联脚本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `default-src`Indicación de detalle:
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(contiene 413、415 y 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html): Detalles del problema, estándar de JSON  error format
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)Las necesidades de comunicación principal, incluidas las necesidades de comunicación de datos no publicados, se pueden realizar en el marco de la RST TCP.
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): compartir enlaces, identificación, API página y control de flujo limitado.
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): utiliza la función generadora implementar el proceso de salida de la parte.
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)¿Qué es esto ?`examples`¿Qué es esto?`flagging_mode`Con`concurrency_limit`参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging): marcado muestreo en el disco de almacenamiento.
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)El libro es un libro de historia.
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)Con[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): flujo de salida y hacer que el modelo sólo cargue un mecanismo de caché de almacenamiento una vez.
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): Conectar a OpenID Connect  proveedor de registro de certificados
