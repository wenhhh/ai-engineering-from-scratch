# 模型演示界面  De função a aplicação compartilhável

> 模型演示只有一个契约:一次输入,一次调用,一次输出. 模型演示只有一个契约:一次输入,一次调用,一次输出. 模型演示只有一个契约:一次输入,一次调用,一次输出. 模型演示只有一个契约. 模型演示只有一个契约. 模型调用一次输入,一次调用,一次输出. 模型调用一次输出. 模型调用一次输入. 模型调用一次输出. 模型调用一个输入. 模型调用一个输入. 模型调用一个输入. 模型调用一个输入. 模型调用一个输入. 模型调用一个输入. 模型调用一个输出. 模型调用一个输入. 模型调用一个输入.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## Objectivo de aprendizagem

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- Utilize standard library construção contém uma única página HTML, um JSON 端点 e um service端推送事件 (SSE)端点的 HTTP 应用──
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的 JSON 错误──
- Utilização de um cartão de crédito de acordo com o cliente, limite máximo de uso diário e opção de cartão de crédito de proteção de exposição pública.
- 编写既不保留输入文本也记录客户端地址的请求日志──
- Em comparação com as duas versões do quadro, a demonstração deve ser atualizada para um produto oficial.

## 问题背景

O seu modelo no Notebook já pode funcionar. Agora o revisor quer tentar 10 entradas, o cliente quer ver um resultado no celular, mas ninguém vai abrir o seu Notebook.

Notebook 单元格既没有输入限制,也没有进度展示――它的报道是堆堆只有你看懂的堆跟踪,而且运行时直接使用你的凭证和预算――如果不改造就把单元格挂在公网URL后面,很快就会遇到以下这些故障:

- O usuário pegou um arquivo de 40.000 caracteres, o modelo de rede foi executado um minuto depois para receber uma série de receitas incomuns.
- Um guião em um minuto chega a 500 pedidos, cada vez que está a queimar o seu modelo de pagamento.
- ページ卡住八秒 没有任何提示,于是用户又连续点了四次提交按──
- O Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço de Serviço

O Python standards library primeiro utiliza Python standards library desde zero para implementar uma versão, deixando você ver cada um dos eixos; então, novamente, usa dois frameworks comuns para implementar a mesma demonstração, em comparação com as diferenças em comportamento padrão.

## 核心概念

### O espectáculo é um acordo.

Cada demonstração do modelo é composta por três partes: entrada é o conteúdo que o usuário permite enviar, modelo de conversão de entrada para saída, saída é o resultado que o usuário vê.

Antes de escrever a página, primeiro escreva claramente este contrato:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notebook para estas três partes não há nenhuma restrição; o serviço de demonstração é para cada parte definido limite superior, e para todos os clientes uni unificar a execução.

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

Todos os exames são executados a partir de baixo para alto custo. As solicitações ilegais são bloqueadas na primeira fase do exame não aprovado, quase não consomem recursos do serviço; o modelo é colocado no final, pois é o único passo de gastar dinheiro.

### Em modelos de execução

O navegador pode fazer um exame em primeiro lugar antes de enviar o pedido.`maxlength`和 `required`As características de rede sem necessidade de volta podem ser fornecidas ao usuário, mas essas verificações são válidas apenas para usuários reais.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`Pelicula, rejeite o conteúdo de exceção antes de ler o pedido.
2. 解析 JSON Request object, rejeitar não JSON object requisit object.
3. 校验字段, reje reje rejeição空文本、超长文本以及包含控制字符的输入──
4. Só para passar por todas as inspecções, o pedido consome uma única modelagem.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

A RFC 9110 define estes estados e seus padrões de nome.

A demonstração pode dizer ao usuário o que é o logístico da entrada, também pode fazer com que o revisor faça um teste fundamental. É melhor preparar uma demonstração positiva, negativa e média para cada categoria de saída.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. Se a página não tiver nenhuma resposta, o usuário não sabe se o modelo está lento ou se a página está pendurada.

A página deste curso oferece quatro opções:

- Peliculação de execução
- O mostrador já está consumido, não é atualizado a cada 100 milímetros.
- Recebeu o primeiro token mostrando o primeiro tempo.
- Por favor, termina o tempo.

Em aprendizagem[推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) é um indicador de terminal de serviço; enquanto a página de demonstração é medida no navegador e mostra o mesmo número ao usuário.

### Us flowstyle modo de envio, saída e saída

语言模型一次只生成一个代币――如果服务端等到最后一个代币 生成才返回,用户就等满满整段生成时间;如果服务端每就绪一个代币 就立即发发发,用户就在首字到达后就能开始阅读――

 a realização deste ponto de forma padrão é o tipo de conteúdo de serviço`text/event-stream`, cada evento por vários`event:`和 `data:`行组成,以空行結──WHATWG HTML 標準定義了這個套式──

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于 SSE 的 `EventSource` interface, mas só suporta enviar GET Petição. Get Petição vai colocar o input em URL, enquanto Web  servidor e agente todos vão colocar o URL em visitá-lo.`fetch()`和 `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 há um único problema que o JSON 响应 não vai encontrar: o serviço já enviou 200 código de estado antes de emitir o primeiro token, depois de o modelo não conseguir mudar o estado.`error`事件,再由页将其呈现为错误提示──

Em construção[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时, é um framework substituído por você através da SSE 发送代币; 本课则亲手实现这个协议,让你看清服务端发射的每一行数据.

###  escrever erros de usuário pode tomar a ação

错误消息有两个职责: dizer ao usuário o que aconteceu, bem como dizer ao usuário o próximo passo a fazer.

Cada erro desta demonstração é feito com a mesma estrutura JSON:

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

- `code`É um nome de identificação constante, o código do cliente e o teste são comparados ao tipo de erro.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`Para o usuário indicar um próximo passo de operação executável.
- `request_id`Colocar o relatório do usuário em um registro de registro específico.

RFC 9457 define como API HTTP o nome de Problem Details standard error format. Este espetáculo é feito com o objetivo de usar uma estrutura mais refinada para o ensino. Quando outras equipes querem usar sua API, use RFC 9457.

### Segurança compartilhar public links

Public Linkage irá mudar completamente quem pode enviar solicitações de serviço, necessitando de uma linha de defesa para cada tipo de risco:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

O número de requisições de um único cliente é de aproximadamente 1 bilhão de dólares por pedido.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

Para que o barril esteja em aberto, o serviço retorne.`429 Too Many Requests`RFC 6585  define 429  statuscode,并允许服务端附带 `Retry-After`响应头── Este espetáculo cada limite de fluxo é adicionado ao cabeçalho de resposta, dando uma distância de segundo do próximo ordenamento já disponível; página de leitura do valor será posteriormente desativado no tempo de resposta submetido em pressão──

Esta apresentação usa o endereço IP do cliente como chave do barril de instruções. Se o serviço for implantado em contra-direção do agente, todas as solicitações parecem ser de um endereço do agente, levando todos os usuários a compartilhar o mesmo barril.

Em aprendizagem[AI 网关](../../19-ai-gateways/)O sistema de distribuição de dados é um sistema de distribuição de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

O que é que se passa?`http.server`O processador padrão coloca o IP do cliente e o pedido completo no fluxo de erro padrão; se o ingresso estiver localizado no URL, ele vai entrar diretamente em um logário. Esta demonstração substituiu o logário padrão: cada pedido só escreve uma frase que inclui o caminho, o código de estado, o código de erro, o atraso e a duração da entrada.

Deixar a informação reservada para o usuário.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── Quando os seguintes sinais aparecem, é preciso explicar que a apresentação já está crescendo como um produto:

- Os membros externos da equipa estão a usá-lo todas as semanas.
- Alguém começou a perguntar sobre o uso de indicadores de uso (SLA), ou contra o serviço.
- Usuário requer registro de conta, resultados de conservação ou consulta de registros históricos.
- A taxa de utilização semanal de modelos tornou-se uma disposição independente do orçamento.
- 输入开始包含受合同或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

Quando vemos estes sinais, devemos transferir a demonstração para o nível de produção LLM  aplicação da classe construção de tecnologia de produção     onde possuem autenticidade de identidade  redução de modelos de reserva  rastreamento de cadeias e cálculo de custos de usuário  

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单文件中 `code/main.py`Não depende de qualquer terceiro grupo fora de qualquer banco de dados.

```bash
python3 code/main.py
npx tsx code/main.ts
```

Autorequisita baseada em teste de entrada, teste de entrada, caixa de cartas, formato de eventos e um completo local HTTP 往返: ele inicia o serviço em um portão vazio, envia três requisições, para que o serviço pare e sai de volta.

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

Em navegador aberta`http://127.0.0.1:8000`❖ Ctrl+C 即可停止服务──

### 第 1 步: modelo调用

O modelo aqui é um calculador de palavras-chave: ele marca o texto para positivo, negativo ou negativo, e em cada token produz um breve comentário.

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

接入真实模型时只需要换换 `generate`, o resto da parte é um pouco diferente. Em função interna, você pode usar API de distância ou modelo local, manter a assinatura de interface inalterável:

### Segundo passo: experiência e erro

Utilize a única classe de erro, armazenar o código de estado HTTP, o código de erro de segurança, o código de correção, o código de operação e o código de resposta.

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

O testador primeiro remove o primeiro caracteres em branco, portanto, apenas contém o texto em branco.`check_body_size`Com`parse_json_body`Adotar o mesmo modelo de tratamento 411、413、415 和 400  errores;`error_body`则把任意 `DemoError`转换为核心概念一节约定的 JSON 格式──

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

`take`放行请求时返回0.0,否则返回距离桶内足够令牌所需的秒数;服务端将该值上升取整后写入 `Retry-After`Responder ao assunto.

`RateLimiter`Utilização `OrderedDict`Para cada cliente, mantém um barril de armazenamento, e usa um código de segurança, porque`ThreadingHTTPServer`Será processado em linha independente cada pedido.`max_clients`时,限流器淘汰最久未发发请求的客户端条目 时被淘汰的客户端下次访问时将重新获得满桶令牌──请将`max_clients`设为高于预期活跃客户端数量的值──

限流器接收一个 `clock`参数,测试代码会传入 `FakeClock`Assim, sem a necessidade de esperar, podemos fazer o tempo passar rapidamente em 10 segundos.`UsageCap`Também adotou o mesmo modelo horário estatístico total diário: ele calcula o tempo fixo da janela de 86.400 segundos, e o cálculo atinge o limite máximo de tempo de volta à distância do restante de segundos da janela de abertura abaixo.

### 第 4 步:流式输出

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

`json.dumps`Vai mudar o significado do código interno.`\n`Dois caracteres, por isso, cada evento tem apenas uma linha.`data:`, não vai mudar de forma original.

O sistema de captura interna de modelos anormais e enviados`error`事件, porque o serviço já emitiu um HTTP  status line.`delay`Com`sleep`Os parâmetros são usados para desacelerar o fluxo de saída do navegador, enquanto o teste de unidade continua em funcionamento rápido.

### 第 5 步: requisito processador

`DemoHandler`继承自 `BaseHTTPRequestHandler`, dos quais POST 处理逻辑严格按照前文所述开销顺序执行检查:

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

`admit`负责校验访问令牌与令牌桶;`charge`O responsável por verificar o limite máximo diário e colocar o último em execução, assegurando que apenas o pedido legal consumirá o montante.`finally`块中写入一条日志记录──日志只记录 `route`E não é um caminho original, pois o caminho pode conter uma query string de texto útil.

Há quatro elementos importantes que podem ser esquecidos:

- Em configuração no processador`timeout = 10`Quando o cliente interrompe a envio de dados, o processo de envio de dados termina, ou o envio de dados termina, o envio de dados termina em 10 bits. O processador retorna com o ID de pedido de 408 JSON.
- 覆写 `log_message`且不输出任何内容: remove standard library itself带的包含客户端 IP 和请求行默认日志行──
- `drain`O RFC 1122 indica que, quando o servidor está no conjunto de dados ainda não lidos, o TCP vai enviar RST, o que pode levar ao cliente a receber até 413 erros de resposta.
- `send_stream` Captura `BrokenPipeError`Não fechar gerador: quando o usuário fecha a página de etiqueta do navegador, o modelo imediatamente cessa de gerar, não produz mais excesso de vendas.

`BaseHTTPRequestHandler`默认使用HTTP/1.0,因此服务端关闭连接即标志着流式响应体结束;支持HTTP/1.1的服务器则会改用分块传输编码(chunked transfer coding) para alcançar o mesmo efeito。

### 第 6 步:前端页面

`render_page`返回单个包含内联样式和内联脚本的HTML文档, não carrega nenhum script externo、字体或图片──页面脚本按以下方式读取事件流:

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

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `buffer`No meio, até que a separação acabe até que a re-resolução...

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `textContent`Não é`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`Elementos de atributos, que podem ser executados em usuários no navegador.

Serviço também vai enviar`Content-Security-Policy`响应头,设为 `default-src 'none'`, apenas em conformidade com SHA-256 哈希放行这一段内联脚本和这一段内联样式──浏览器会拒绝执行任何其他脚本,包括攻击者注入到页面的脚本──

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### # 7                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

Primeiro inicia o serviço, depois usa-o no segundo terminal.`curl`Para serviços de apenas início, enviar sete solicitações.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

Espera 10 segundos para que o cartão fique pronto.

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

Utilize关闭输出缓冲 `curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

Se necessário ativar o acesso, configuração prévia ao serviço de inicialização`DEMO_ACCESS_TOKEN`, página irá automaticamente roer para a correspondente de um cartão de entrada:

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

HTTP 测会在端口 0 上启动服务, distribuído automaticamente por um sistema operacional em um portão em branco;`tearDown`会停止服务并确认其工作线程已退出──

##  aplicativo real

Há dois Python framework que podem ser construídos com menos código: Gradio e Streamlit.`main.py`导入契约, portanto, a função de teste e modelo de entrada são totalmente iguais;运行 `main.py`Ou um teste único não precisa de instalar estes dois quadros.

###  Around single função 拼装组件

Gradio  A construção de funções Python  Interface Web: através de entrada e saída de componentes descrição de acordo, reutilizar a função geradora gradualmente para o resultado de saída.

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

- Cada vez .`yield`O valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor de saída do valor do valor de saída do valor de saída do valor do valor de saída do valor do valor de saída do valor do valor do valor de saída do valor do valor do valor do valor do valor de saída do valor do valor do valor do valor do valor do valor do valor de saída do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor do valor.

Public Share Link                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `flagging_mode` Modeiro de configuração em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato em formato de formato em formato em formato em formato em formato de formato em formato em formato de formato em formato em formato de formato em formato em formato de formato em formato de formato em formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato em formato de formato de formato em formato de formato de formato de formato em formato de formato de formato de formato em formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de formato de`"never"`É possível deslocar-se.

`queue(max_size=20)`Usado para limitar o número de solicitações de espera na fila. O limite de emissão é que cada evento é executado uma vez ao mesmo tempo, o que significa que o modelo lento só pode servir um usuário antes de um evento. Além disso, o Gradio também expõe automaticamente o API quando inicializado.

### Cada entrada vai ter um roteiro completo de página.

Cada vez que o usuário muda qualquer controle, o streamlit vai reexecutar um tempo todo o script do início ao fim; usando um único formulário, pode juntar o valor de vários controles, como o usuário clicar em submeter, em seguida, em enviar.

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

`st.write_stream`Pode receber diretamente o gerador e escrever em tempo real cada pedaço até chegar.`@st.cache_resource`Como cada submissão de um novo roteiro, o dispositivo de decoração pode garantir que todas as conversas compartilhem o mesmo modelo de exemplo

### Compartilhamento de comportamentos preferenciais dos diferentes programas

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

O maior poder do framework é na camada de página: examples, progresses e apresentações fluidas; enquanto no risco de lidar com links abertos, a parte inferior do framework ajuda muito menos. Não importa qual é o esquema, o flux, o custo e a privacidade dos logos, é preciso que você coloque os elementos em uma versão de código-fonte, para que você saiba quais são os locais de verificação após a entrada no framework.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` Enviar a descrição ou código da demonstração do modelo, ele irá dar resultados de avaliação de cada um dos casos de falha ou falha, e adicionar a correção específica para cada falha.

## 练习

1. - Não .`BUCKET_CAPACITY`- Não.`REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对──
2. Para pedir um novo aumento.`language`字段, apenas aceita `"en"`Introdução a qualquer outro valor quando retornar com o erro de 422  erro, e complemento de duas unidades de teste.
3. 找一句玩具模型会误判的句子(例如"A tela não é boa."), adicionar-se ao quarto exemplo, e adicionar um parágrafo explicando as limitações do modelo na página:
4. Em um plano de trabalho, a empresa está a desenvolver um novo modelo de gestão de recursos.`trust_proxy`选项,使其仅从代理地址信任并读取 `X-Forwarded-For`• Capacitação de um sistema de informação e comunicação;
5. - Não .`generate`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)O protocolo de segurança é o seguinte:
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)O processo de desenvolvimento de um sistema de gestão de dados`EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)O que é o caso?
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams)Como é que o que se passa?`fetch()`O que é que se passa?
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): Enviar JSON Pelicitações e tratamento HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)Com[MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After)O código de estado e seu conjunto de respostas
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP): 內聯脚本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `default-src`O que é que se passa?
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(incluem 413、415 与 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html):Details de problema, HTTP API's standard JSON 错误格式──
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)• a necessidade de comunicação, incluindo a existência de dados não leídos, quando o contacto é fechado,
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): compartilhar links, identificação, API, página e controle de fluxo.
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): utilizando função geradora implementar o processo de saída.
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)- Não .`examples`- Não.`flagging_mode`Com`concurrency_limit`参数说明。
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging): marcas de amostras em posição de armazenamento no disco.
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)O que é que eu quero dizer?
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)Com[Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching)O mecanismo de cache-de-conhecimento é o seguinte:
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): Conectar-se ao OpenID Connect  fornecedor de certificados de registro
