# 模型演示界面  De la fonction à l'application partagée

> 模型演示只有一个契约:一次输入,一次调用和一次输出.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** Phase 11 · 13（构建生产级 LLM 应用）、Phase 17 · 08（推理指标）、Phase 17 · 19（AI 网关）
**Time:** ~90 minutes

## Objectif de l'apprentissage

- 写出模型演示的输入、模型调用与输出契约,并为每部分设置上限──
- Utilisation de la base de données standard construite contenant une seule page HTML, un JSON et un service.
- 按开销从低到高的顺序校验输入,并返回能够告诉用户下一步动作的JSON 错误──
- Utilisation selon les commandes clientèle, limite de consommation quotidienne et sélection des commandes de visite pour protéger la présentation publique.
- 编写既不保留输入文本也记录客户端地址的请求日志──
- Par rapport à la présentation de la bibliothèque de normes et aux deux versions du cadre, il a souligné que la présentation devait être mise à niveau en tant que produit officiel.

## 问题背景

Votre modèle dans le Notebook est déjà en cours de fonctionnement. Maintenant, les critiques veulent essayer de faire 10 entrées, les clients veulent aussi voir un résultat sur leur téléphone, mais ils ne vont pas ouvrir votre Notebook.

Notebook 单元格 ne dispose ni de restrictions d'entrée ni de progression de démonstration. Son message est un tas de données que vous ne pouvez suivre, et il utilise directement votre permis et votre budget pour fonctionner. Si vous ne le modifiez pas, vous pouvez accrocher le module à l'URL du réseau public.

- L'utilisateur a collé un dossier de 40 000 caractères, le modèle a été utilisé une minute plus tard pour obtenir des résultats inhabituels.
- Un scénario en une minute, 500 requêtes, chaque fois que je brûle votre modèle de paiement.
- 页卡住八秒没有任何提示,于是用户又连续点了四次提交按──
- Le service a enregistré chaque entrée, qui contient le compte d'un client.

L'interface de présentation utilise très peu de code pour résoudre ces problèmes.

## 核心概念

### L'exposition est un accord.

Chaque présentation du modèle est composée de trois parties: l'entrée est le contenu que l'utilisateur permet d'envoyer, le modèle utilise l'entrée pour le transformer en sortie, et le sortie est le résultat que l'utilisateur voit.

Avant de rédiger la page, écrivez clairement ce contrat:

| 部分 | 需要回答的问题 | 本课的答案 |
|------|--------------------|-----------------------|
| 输入 | 什么类型、多大尺寸、允许哪些字符？ | 1 到 500 个字符的字符串，且不含控制字符 |
| 模型调用 | 单次调用耗时多久、成本多少？ | 毫秒内完成、零成本的玩具关键词模型 |
| 输出 | 成功和失败时用户分别看到什么？ | 标签、分数与回复内容，或带操作提示的 JSON 错误 |

Notebook n'a aucune restriction à ces trois parties; le service de démonstration a une limite de performance pour chaque partie et une mise en œuvre unique pour tous les clients.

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

Toutes les inspections sont effectuées à des frais de bas à des hauts. Les demandes illégales sont interrompues dans les inspections non passées de la première voie, ne consommant presque pas de ressources du service; le modèle est mis en dernière instance, car il s'agit de la seule étape de l'argent.

### Dans le modèle de la mise en œuvre

Le navigateur peut effectuer des vérifications dans le domaine de texte.`maxlength`et `required`Les requêtes de retour sans attribut peuvent être données à l'utilisateur, mais ces vérifications ne sont valides que pour les utilisateurs réels.

按开销顺序编排服务端检查:

1. 读取 `Content-Length`S'il vous plaît, refusez directement le contenu de l'excès avant de lire la requête.
2. 解析 JSON Requête, rejet non JSON objet requête
3. 校验字段, refus空文本、超长文本以及包含控制字符的输入──
4. Il suffit de passer par tous les contrôles pour demander une seule modification.

| 未通过的检查 | HTTP 状态码 | 错误码 |
|--------------|-------------|------------|
| 缺少 `Content-Length` 请求头 | 411 Length Required | `length_required` |
| `Content-Length` 不是数字 | 400 Bad Request | `bad_length` |
| 请求体超过 4,096 字节 | 413 Content Too Large | `body_too_large` |
| 请求体未读满 `Content-Length` 字节即中断 | 408 Request Timeout | `request_timeout` |
| 内容类型不是 JSON | 415 Unsupported Media Type | `unsupported_media_type` |
| 请求体不是 JSON 对象 | 400 Bad Request | `bad_json` |
| 文本缺失、为空、超长或含控制字符 | 422 Unprocessable Content | `missing_text`、`empty_text`、`text_too_long`、`control_characters` |

RFC 9110 définit ces codes d'état et leurs normes de nom.

L'exemple d'entrée fait également partie du design d'entrée. L'exemple peut dire à l'utilisateur ce qu'est une entrée raisonnable. Il peut également permettre à l'évaluateur de faire un test clé.

### 让用户看到模型正在工作

模型调用可能需要几秒钟. Si la page n'a pas de réaction, l'utilisateur n'est pas clair si la page est lente ou suspendue.

Les pages de ce cours offrent quatre types de réflexions:

- La demande d'exécution pendant le mandat de soumission
- 显示已耗时,并每100毫秒更新一次──
- 收到首个代币 时显示首字时间 TTFT) ⋅
- Je vous en prie, mettez-vous à l'écart.

Dans le cours [推理指标](../../08-inference-metrics-goodput/)时,首字时间(TTFT) est un indicateur de terminal de service; tandis que la page de présentation est mesurée et affichée dans le navigateur et affichée aux utilisateurs.

### Utilisation de la méthode de transmission

语言模型一次只生成一个代币――如果服务端等到最后一个代币 生成才返回,用户就等满整段生成时间;如果服务端每就绪一个代币 就立即发发发,用户就在首字到达后就能开始阅读――

La mise en œuvre de ce point est standard format de service端推送事件 (SSE) ⋅ Réponses de type de contenu`text/event-stream`, chaque événement par plusieurs`event:`et `data:`Le code HTML définit ce modèle.

```text
event: token
data: {"index":0,"text":"Label:"}

event: token
data: {"index":1,"text":" positive."}

event: done
data: {"label":"positive","score":1.0,"tokens":11}
```

浏览器内置用于SSE 的 `EventSource`interface, mais il ne prend en charge que l'envoi de GET Petitions. GET Petitions seraient insérées dans l'URL, tandis que le Web  serveur et l'agent tous seraient insérer l'URL dans le journal de visite. `fetch()`et `response.body.getReader()`读取响应并自行解析事件格式──

流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式响应 流式 流式响应 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流式 流`error`事件,再由页面将其呈现为错误提示──

Dans la construction[生产级 LLM 应用](../../../11-llm-engineering/13-production-app/)时, est un cadre pour vous envoyer des jetons via SSE; 本课则亲手实现这个协议,让你看清服务端发射的每一行数据──

###  écrivez les erreurs que l'utilisateur peut prendre

错误消息 (erreur de message) a deux fonctions: dire à l'utilisateur ce qui s'est passé et dire à l'utilisateur ce qu'il doit faire de l'étape suivante.

Chaque erreur de cette présentation a été utilisée avec la même structure JSON:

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

- `code`Il est stable et inchangé, le code clientèle et le test sont comparables à celui du type d'erreur.
- `message`陈述事实,并给出用户需要看到的具体数字──
- `hint`Pour l'utilisateur, il faut définir une opération à accomplir.
- `request_id`Rendre le journal de l'utilisateur en lien avec un journal spécifique.

RFC 9457 comme API HTTP a défini le nom de RFC 9457 comme étant le format standard d'erreur de détail de problème.

### Sécurité et partage public

Le lien public changera complètement qui peut envoyer des demandes de service, nécessitant une ligne de défense pour chaque type de risque:

| 风险 | 本演示的控制措施 | 面向更大受众的控制措施 |
|------|----------------------|-------------------------------|
| 单个客户端发送过多请求 | 按客户端令牌桶，超限返回 429 与 `Retry-After` | 登录后按用户配额限流 |
| 陌生人拿到链接直接访问 | 在 `Authorization` 请求头中校验可选访问令牌 | 接入身份提供商的单点登录（SSO） |
| 总成本无限制增长 | 每日用量上限，达限返回 503 与 `Retry-After` | 在模型提供商侧设置消费上限与告警 |
| 超大或异常字符输入 | 请求体大小限制、文本长度限制、控制字符检查 | 对输入与输出接入内容审核 |
| 日志中留存私密输入 | 仅记录输入长度与客户端地址的带密钥哈希 | 为日志配置保留期限与访问权限控制 |

La capacité de remplissage représente le nombre de demandes de remplissage maximal permis par un seul client, le taux de remplissage représente le taux de demande moyen à long terme.

```text
tokens = min(capacity, tokens + refill_rate * seconds_since_last_request)
accept the request if tokens >= 1, then subtract 1
```

Pour que le baril soit vide, le service est revenu.`429 Too Many Requests`RFC 6585 a défini 429 codes d'état, et permet le service terminal de l'accueil `Retry-After`响应头── Cette présentation chaque fois limite de flux est ajoutée à cette réponse, donnant la distance d'un second de la prochaine instruction.

Cette présentation utilise l'adresse IP du client comme clé de la barre de commandes. Si le service est déployé à l'envers du client, toutes les demandes semblent provenir de l'adresse du client, ce qui conduit tous les utilisateurs à partager le même baril.

Dans le cours [AI 网关](../../19-ai-gateways/)Le réseau de distribution est également limité par le nombre de clients, mais il est possible de réduire le nombre de clients à chaque jour.

Il faut aussi être prudent comme les entrées.`http.server`Le processeur par défaut met l'IP du client et la demande complète en flux standard err err err err err err err; si l'entrée est située dans l'URL, elle se retrouve directement dans le journal. Cette présentation a remplacé l'output du journal par défaut: chaque requête ne contient qu'une seule phrase contenant le chemin, le code d'état, le code d'erreur, le délai et la longueur de l'entrée.

Donner des informations de conservation à l'utilisateur.

### 演示何时演变为正式产品

演示面向熟人、在短会话中运行于单进程内── Lorsque les signaux suivants apparaissent, on explique que la présentation est devenue un produit:

- Les membres de l'équipe l'utilisent chaque semaine.
- Certains commencent à se demander si les indices de service sont disponibles ou non.
- Les utilisateurs ont besoin de faire une demande d'enregistrement de compte, de sauvegarde ou de vérification des archives historiques.
- Les frais de modélisation hebdomadaires sont devenus des articles indépendants du budget.
- 输入开始包含受合同或法律约束的数据──

| 属性 | 演示（Demo） | 产品（Product） |
|----------|------|---------|
| 用户群 | 熟人、短时试用 | 陌生用户、日常使用 |
| 状态存储 | 无 | 账号体系、历史记录、结果持久化 |
| 可用性 | 尽力而为、单进程 | 书面 SLA 目标、多副本、值班负责人 |
| 成本控制 | 单个每日用量上限 | 按用户配额与计费体系 |
| 可观测性 | 每请求一条日志 | 链路追踪、指标监控与告警 |

En voyant ces signaux, il faut transférer la présentation au niveau de production LLM  application  application  application  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation  formation   formation   formation   formation    formation      formation       formation             formation                                                                                                                                                                                                                                

```figure
demo-token-bucket
```

## 动手实现

核心代码集中在单个文件中 `code/main.py`En général, les tests sont effectués à l'aide de la méthode suivante:

```bash
python3 code/main.py
npx tsx code/main.ts
```

Autoservices de téléchargement et de téléchargement sont utilisés pour la téléchargement de données et les téléchargements de services.

```bash
python3 code/main.py --serve
npx tsx code/main.ts --serve
```

Dans le navigateur ouvrir`http://127.0.0.1:8000`❖ Ctrl+C 即可停止服务──

### 第 1 步: modèle调用

Le modèle est un jouet clé de mots: il marque le texte en face droite, négative ou neutre, et chaque symbole se forme en un bref récapitulatif.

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

Il faut juste remplacer le modèle.`generate`, le reste de la partie un peu déplacé. Dans la fonction interne, utilisez une API à distance ou un modèle local, gardez le nom de l'interface en place:

### Deuxième étape: expérience et erreur

Utilisez un seul type d'erreur, en conservant le code d'état HTTP, le code d'erreur stable, le message correct, les instructions d'opération et les réponses à choisir.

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

Le testateur supprime d'abord le premier caractère vide, donc il ne contient que des entrées vide.`check_body_size`Avec `parse_json_body`adopter le même mode de traitement 411、413、415 和 400 错误;`error_body`- Je veux.`DemoError`转换为核心概念一节约定的 JSON 格式──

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

`take` laisser la demande à 0,0, sinon revenir à la distance de la cuve  suffisamment de seconde nécessaire pour que la carte soit écrite; le serve-end va cette valeur à la hausse après avoir écrit `Retry-After`Je suis en train de vous dire:

`RateLimiter`Utilisation `OrderedDict`Pour chaque client, il y a un baril de protection à mettre en place.`ThreadingHTTPServer`Il sera possible de traiter chaque demande en ligne indépendante.`max_clients`时,限流器淘汰最久未发送请求的客户端条目 时,限流器淘汰最久未发送请求的客户端条目 时,限流器淘汰最久未发送请求的客户端条目 时,限流器淘汰最久未发送的客户端条目 时,限流器淘汰最久未发发送的客户端条目 时,限流器淘汰最久未发送的客户端条目 时,限流器淘汰最久未发送的客户端条目 时,限流器淘汰最久未发送的客户端条目 时,限流器淘汰最久未发送的客户端条目 时,限流令牌.`max_clients`设为高于预期活跃客户端数量值──

Un récepteur`clock`参数,测试代码会传入 `FakeClock`Il faut attendre pour que le temps passe rapidement en dix secondes.`UsageCap`Il utilise également le même modèle horaire statistique pour le total quotidien: il est calculé en fonction de la fenêtre de temps fixe de 86.400 secondes, et le calcul atteint la limite maximale de temps pour revenir à la distance restante de la fenêtre de l'ouverture de la fenêtre suivante.

### Section 4 - Résultats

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

`json.dumps`L'écriture interne de la transcription est transmise en`\n`Deux caractères, donc chaque événement n'a qu'une seule ligne.`data:`, ne sera pas modifié au format de la destruction.

Produite à l'intérieur du matériel de capture`error`事件, parce que le service a déjà émis un HTTP  état de marche.`delay`Avec `sleep`Les paramètres utilisés dans la présentation du navigateur sont de ralentir le flux de sortie et de faire en sorte que le test de l'unité continue à fonctionner très rapidement.

### 第5 步: traitement de requête

`DemoHandler`继承自 `BaseHTTPRequestHandler`, dont les POST  traitement logique strictement selon les procédures de mise en œuvre de la première partie:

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

`admit` responsable de l' épreuve de visite des billets de train et des billets de train;`charge`Il est responsable de vérifier chaque jour la limite supérieure et de la mettre en œuvre, de s'assurer que seule la demande légale ne consomme pas les quotas.`finally`块中写入一条日志记录──日志只有记录 `route`La méthode de recherche est un outil de recherche qui peut être utilisé par les utilisateurs.

Il y a aussi quatre détails clés faciles à oublier:

- Dans le traitement classé sur la configuration `timeout = 10`: lorsque le client interrompt l'envoi de données, le temps de fermeture de la connexion, sinon la déclaration 100 caractères mais seulement 10 caractères de clientèle sera en permanence occupé par un service ligne. Le processeur retournera avec l'id de la demande 408 JSON  erreur et fermeture de la connexion; le flux commence après si l'heure est trop longue, car l'état de la ligne a été émise, il suffit de fermer directement la connexion.
- 覆写 `log_message`且不输出任何内容: deleted standard library自带的包含客户端 IP 和请求行的默认日志行──
- `drain`RFC 1122 note que lorsque le serveur est connecté à un ensemble de données encore non lues, le TCP va envoyer RST, ce qui peut entraîner une réception de 413 erreurs de réponse.
- `send_stream` Capture `BrokenPipeError`Il est également utilisé pour la création de modèles de génération de fichiers.

`BaseHTTPRequestHandler`默认使用HTTP/1.0,因此服务端关闭连接即标志着流式响应体结束;支持HTTP/1.1的服务器则会改用分块传输编码(分块传输编码) pour obtenir le même effet:

### Section 6 步: page de l'étape précédente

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

Les parties du réseau sont très susceptibles d'être interrompues en un seul événement, de sorte que le lecteur peut laisser la partie non complète.`buffer`Je suis en train de faire une pause.

 pages utilisées `textContent`Il n'y a pas de`innerHTML`写入模型输出──模型输出属于不可信文本:假设页面把它当作HTML插入,而回复中恰好带带 `onerror`属性元素, cette propriété peut être exécutée dans le navigateur utilisateur.

服务端还会发送 `Content-Security-Policy`响应头,设为 `default-src 'none'`, selon SHA-256 哈希放行这一段内联脚本和这一段内联样式──浏览器会拒绝执行任何其他脚本,包括攻击者注入页面的脚本──

```python
def csp_hash(source):
    digest = hashlib.sha256(source.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode("ascii") + "'"
```

### Section 7 étape:

Première mise en service, réutilisée dans le second terminal.`curl`Pour le service qui est en cours de démarrage, sept demandes sont envoyées.

```bash
for i in 1 2 3 4 5 6 7; do
  curl -s -o /dev/null -w '%{http_code} ' -X POST http://127.0.0.1:8000/api/predict \
    -H 'Content-Type: application/json' -d '{"text": "ok"}'
done
```

```text
200 200 200 200 200 429 429
```

Attends 10 secondes pour que le mandat soit terminé.

```bash
curl -s -X POST http://127.0.0.1:8000/api/predict \
  -H 'Content-Type: application/json' -d '{"text": ""}'
```

```json
{"error": {"code": "empty_text", "message": "The text is empty.", "hint": "Type a sentence or pick an example.", "request_id": "e3e3599feaea"}}
```

Utilisation de l'émission`curl -N`实时观察事件流:

```bash
curl -N -X POST http://127.0.0.1:8000/api/stream \
  -H 'Content-Type: application/json' -d '{"text": "The screen is bright."}'
```

Si vous avez besoin de mettre en place un permis de visite, préconisez le service de mise en service.`DEMO_ACCESS_TOKEN`, page se rendra automatiquement à l'intérieur de la boîte de références:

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

HTTP 测会在端口 0 上启动服务, distribué automatiquement par le système d'exploitation sur les ports vides;`tearDown`会停止服务并确认其工作线程已退出──

##  application réelle

Il y a deux cadres Python qui peuvent être construits avec moins de code: Gradio et Streamlit.`main.py`导入契约, donc les fonctions de l'équipe de test et du modèle sont parfaitement conformes;运行 `main.py`Il n'est pas nécessaire d'installer ces deux cadres.

###  autour d'une seule fonction 拼装组件

Gradio  autour d'une fonction Python  Construire une interface Web: en utilisant des composants d'entrée et sortie description契约, réutiliser la fonction générateur étape par étape pour obtenir les résultats de la partie de sortie.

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

Chaque fois .`yield`La valeur de sortie actuelle est remplacée par la valeur totale du coefficient actuel, de sorte que chaque étape doit être produite jusqu'à la réintégration complète du coefficient actuel.

Public partage de liens `flagging_mode` Mode par défaut montrera un fichier CSV sur le disque de service;`"never"`Il peut être déplacé.

`queue(max_size=20)`Utilisé pour limiter le nombre de requêtes d'attente en file d'attente. La limite de mise en ligne par défaut est que chaque événement est exécuté une fois à la fois, ce qui signifie que le modèle lent ne peut servir qu'un utilisateur à la fois avant la mise en ligne.

### Chaque fois que vous entrez, vous allez refaire le scénario de la page.

Chaque fois que l'utilisateur modifie un contrôle, le flux se réeffectue à nouveau de la tête à la fin du script; en utilisant une seule forme, on peut regrouper plusieurs contrôles, comme le clic de l'utilisateur sur le commandeur, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, le clic de la commande, et le clic de la commande.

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

`st.write_stream`Vous pouvez recevoir directement le générateur et écrire chaque morceau jusqu'à ce que vous arriviez en temps réel.`@st.cache_resource` Parce que chaque fois que vous soumettez un nouveau script, cet appareil peut assurer que toutes les conversations partagent le même modèle de cas

### Comparatif des comportements par défaut des différents programmes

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

Le plus souvent, le cadre est le niveau de page: la présentation simple, l'exemple, la progression de la présentation et la présentation fluide; mais dans le risque de faire face aux liens publics, le cadre aide à la base de la partie est beaucoup moins nombreux. Peu importe quelles sont les stratégies, les limites de flux, les limites de coûts et la confidentialité du journal, il vous appartient de mettre ces éléments individuellement en place, juste pour vous faire savoir où vous devez vérifier ces points après avoir rejoint le cadre.

## 交付物

本课交付 `outputs/skill-demo-interface-checklist.md` Donner une description ou un code de la présentation du modèle, il donnera des résultats d'évaluation de l'échec ou de l'échec de chaque échec, et ajoutera des corrections spécifiques à chaque échec.

## 练习

1. Je ne sais pas .`BUCKET_CAPACITY`- Je suis en train de le faire.`REFILL_PER_SECOND`设为 1,先预测七连发请求循环的输出状态码,再实际运行并核对──
2. Pour demander un nouveau supplément`language`字段, seulement accepté `"en"`;传入其他任何值时返回带操作提示的 422 错误,并补充两个单元测试――
3. 找一句玩具模型会误判的句子(exemple "L'écran n'est pas bon."), le rajouter à la quatrième partie de l'exemple, et ajouter un paragraphe explicatif sur la page pour expliquer les limites du modèle。
4. Dans le cadre de la mise en œuvre de la présente loi, le nouveau`trust_proxy`选项, faire de lui seulement de l'agence`X-Forwarded-For`; édition de test prouvant que le clientèle ne peut pas falsifier lui-même les limites de la clé de démarrage.
5. Il va`generate`替换为流式模型 API 调用, conserver l'ancien émetteur de calcul 限流上限与事件格式, par rapport au temps de début de la page côté testé TTFT) et au délai dans le journal du service端.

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

- [Python `http.server` documentation](https://docs.python.org/3/library/http.server.html)Les données de référence sont les données de référence de la société de l'information.
- [WHATWG HTML Standard, server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html)Les événements:`EventSource`接口定义──
- [MDN, Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events): cas de figure de type exemple avec API utilisée par le navigateur
- [MDN, Using readable streams](https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams): comment se dérouler`fetch()`Le réacteur.
- [MDN, Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch): envoyer JSON Solicitation et traitement HTTP 响应。
- [MDN, 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)Avec [MDN, Retry-After](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After): limite de flux de code d'état et de son ensemble de réponse
- [MDN, Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP):内联脚本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `default-src`Pour le détail.
- [RFC 6585](https://www.rfc-editor.org/rfc/rfc6585.html):扩展 HTTP 状态码规范(包含 429) 』
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html):HTTP 语义标准(contenu 413、415 et 422)
- [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html): Détails du problème, API HTTP standard JSON 错误格式。
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html)La demande de communication principale, y compris les données non lues existant, est régie par la RST TCP.
- [Gradio, Sharing your app](https://gradio.app/guides/sharing-your-app): partager le lien, l'identité, l'API, la page et le contrôle des flux.
- [Gradio, Streaming outputs](https://gradio.app/guides/streaming-outputs): utiliser la fonction générateur pour réaliser le flux de la partie de sortie.
- [Gradio, Interface](https://gradio.app/docs/gradio/interface)- Le numéro de la liste:`examples`- Je suis là.`flagging_mode`Avec `concurrency_limit`参数说明:
- [Gradio, Using flagging](https://gradio.app/guides/using-flagging): marque de l'échantillon sur le disque de stockage
- [Streamlit, Basic concepts](https://docs.streamlit.io/get-started/fundamentals/main-concepts)Le modèle de données est le modèle de données.
- [Streamlit, st.write_stream](https://docs.streamlit.io/develop/api-reference/write-magic/st.write_stream)Avec [Streamlit, Caching](https://docs.streamlit.io/develop/concepts/architecture/caching): flux de sortie et de faire le modèle seulement charger une fois le mécanisme de stockage de la cache.
- [Streamlit, st.login](https://docs.streamlit.io/develop/api-reference/user/st.login): accéder à OpenID Connect  fournisseur de certificat d'accès
