# 模型上下文协议(Model Context Protocol,MCP)

> MCP pour l'IA hôte (Host) fournir un protocole, pour la découverte et la mise en œuvre de l'outil, des ressources et des conseils.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 09（函数调用，Function Calling）、阶段 11 · 03（结构化输出，Structured Outputs）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- 区分 MCP 宿主、客户端(Client)、服务器(Serveur)、传输方式(Transport)和服务器原语(Serveur Primitif)。
- Construire contenant MCP 2026-07-28 requise de données de base JSON-RPC
- Utilisation `server/discover`检查版本、身份与能力──
- Les résultats de l'analyse des données sont les suivants:
- 解释现代无状态 MCP 如何与握手时代的服务器互操作──
- Pour le service sélectionner l'état de sécurité, la transmission et l'approbation de la frontière.

## 问题(Le problème)

Votre application nécessite des fonctionnalités de recherche de base de données, d'exploitation de calendrier et de lecture de fichiers.

MCP réduit cette matrice d'intégration. Le serveur émet des normes JSON-RPC. Les clients conformes au protocole peuvent trouver cette interface, la présenter au modèle ou à l'utilisateur, la modifier et expliquer le résultat, sans avoir besoin de rédiger un adaptateur spécifique pour un serveur.

Il y a une frontière importante qui est facilement négligée: le MCP est normalisé par la communication. Il ne détermine pas quel modèle doit être utilisé, ne fera pas de la sécurité du contenu incroyable, ni ne fera de la demande de non-état un état d'application durable. Ces décisions restent à votre hôte et serveur.

## 概念(Le concept)

![MCP 宿主、无状态请求与服务器原语](../assets/mcp-architecture.svg)

### 三种服务器原语(Les trois serveurs primitifs)

1. **工具（Tools）**Il est possible de modifier le processus.
2. **资源（Resources）**Il est également connu pour avoir accès à des sites Web et des services de téléphonie mobile.
3. **提示词（Prompts）**Il s'agit d'un modèle réutilisable que l'hôte peut présenter à l'utilisateur.

Le serveur est un serveur de communication entre un client MCP et un serveur.

### 无状态请求取代握手(Les demandes de non-état remplacent la poignée de main)

MCP 2026-07-28                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `initialize`et `notifications/initialized`, y a aussi été déplacé le protocole de la session.`params._meta`Dans le texte ci-dessous, on peut expliquer ce que cette demande demande demande:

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

协议版本和客户端能力是必需项, il est recommandé de fournir simultanément un statut de clientèle.`_meta`、缺少必需字段或必需字段类型错误,都属于格式错误,返回无效参数(Params invalide,`-32602`)──Formaison correcte mais le serveur ne prend pas en charge version `UnsupportedProtocolVersionError`(le secteur de l'énergie)`-32022`)── le serveur n'a pas besoin de récupérer les données de négociation précédentes, il peut traiter les demandes efficaces──

Le fait que l'application ne puisse jamais maintenir l'état ne signifie pas que l'état ne peut pas se cacher dans le MCP  connexion ou `Mcp-Session-Id`后面──如果工作流需要跨调用连续性,服务器就生成一个不透明句柄(Opaque Handle),客户端在后续调用中将其作为普通工具参数传递──每请求仍必须检查授权──

### 发现与版本选择(Descouverte et sélection de version)

Chaque serveur moderne est réalisé.`server/discover`, qui a été publié sous forme de version supportée, capacités et serveurs:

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

客户端 peut directement utiliser d'autres méthodes et traiter les erreurs de version, mais découvrir l'opération rend la capacité de démonstration et de sélection de version devient évidente.`-32022``UnsupportedProtocolVersionError`△ ses données contiennent serveur`supported`, ainsi que la version modifiée rejetée`requested`Il y a une autre.

Dans les normes de l'entrée et de l'entrée, l'utilisation du clientèle est compatible avec les deux générations.`server/discover`探测──发现结果,或可识别的现代错误(exemple `UnsupportedProtocolVersionError`), tout indique que c'est un serveur moderne. Pour les erreurs ou les sur-temps de réponse du protocole moderne, il est possible de revenir à 2025-11-25. `initialize`流程──la vieille version des comportements appartient au code兼容, mais pas au protocole moderne.

### 显式结果(Les résultats sont explicites)

2026-07-28 Chaque accord de base a des résultats .`resultType`- Le numéro de la liste:

- `complete`Précisez l'opération terminée.
- `input_required`Le serveur doit effectuer une fois de plus une demande de retour en plusieurs rounds.`tools/call`- Je suis là.`resources/read`Ou `prompts/get`Retournez-y.

Pour la province`resultType`Pour la première fois, le client doit être vu comme terminé.

 serveur devrait être dans chaque résultat `_meta`  `io.modelcontextprotocol/serverInfo` Cette identité est déclarée par le serveur, pour afficher, enregistrer et modifier les données, et non pour prendre des décisions de sécurité.

列表和读取结果还携带 `ttlMs`Avec `cacheScope` de la certitude`tools/list`排序配合新鲜度提示, permettre au clientèle de trouver des résultats de cache sûrs,并提高提示词缓存 (Prompt Cache) 稳定性.`cacheScope: public`允许共享缓存;`private`La réutilisation sera limitée à la réutilisation.

### 线上消息格式与传输(Le format et le transport du fil)

MCP  via stdio ou via HTTP                                                                                                                                                                                                                                                           

- La requête contient`jsonrpc`- Je suis là.`id`- Je suis là.`method`et `params`Il y a une autre.
- 响应包含匹配 `id`, ainsi que `result`Ou `error`Il y a une autre.
- 通知(Notification) aucune `id`Je ne m'attends pas à ce que tu réponds.

现代 Streamable HTTP 暴露一个接受 POST的端点──每条 JSON-RPC 消息各自使用一次 POST──请求 POST 收到一个 JSON对象,或一个限于该请求、以最终响应结束的服务器发送事件(Server-Sent Events,SSE)流──已接受通知 POST 收到没有响应的 HTTP 202;本核心修订版未定义通过 Streamable HTTP 发送的客户端到服务器通知──

2026-07-28 中没有独立的MCP GET 流、DELETE 会话端点、`Mcp-Session-Id`Ou `Last-Event-ID`Réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de réaction de la réaction de la réaction de réaction de la réaction de la réaction de réaction de la ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré ré`subscriptions/listen`POST, son réponse en tant que SSE 流保持开放──

### 无需服务器主动发起请求的客户端输入(Input du client sans requêtes initiées par le serveur)

旧修订版 permettre le serveur à travers le flux de transmission `sampling/createMessage`- Je suis là.`roots/list`Ou `elicitation/create`Étude de la rédaction de la lettre de référence de la section "Réduction des ressources"`resultType: input_required`,并至少包含 `inputRequests`Ou `requestState`L'un des éléments de la collecte des demandes de clients est l'entrée, l'utilisation de nouveaux JSON-RPC ID et la correspondance.`inputResponses`Réessayer le procédé original; si fourni `requestState`, alors que la valeur est de retour.`inputRequests`, réessayer en essayant`inputResponses`Il y a une autre.

根目录(roots)、采样(Sampling) 和日志(Logging) fonction est encore en usage, mais a été abandonnée, donc la nouvelle réalisation ne devrait pas les adopter──现有 Roots或 Sampling 请求在 MRTR 的 `inputRequests`Introduction, ne peut être utilisé comme un serveur indépendant dans le clientèle JSON-RPC

```figure
mcp-nxm-collapse
```

## 动手构建(Cachez-le)

### 第 1 步:注册服务器接口 (enregistrer une surface de serveur)

 malgré les modifications apportées au contrat de demande, l'enregistrement est toujours très simple:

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

随课程提供 `code/main.py`实现还注册了资源和提示词──它特意使用标准库,让你看到每个消息封装(封面), plutôt que de donner le traitement du protocole au SDK──

### 第 2 步: pour chaque requête 附加元数据 (attacher des métadonnées à chaque requête)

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

Ne pas simplement mettre cette partie de données dans un objet connecté. Le serveur l'examinera à chaque requête.

### 第 3 步:可在列举前执行发现 (en option, découvrir avant de le placer sur la liste)

调用 `server/discover`, choisir la version suivante, réutiliser `tools/list`Si vous avez une version déjà connue, vous pouvez la traiter.`-32022`, peut être directement réglé `tools/list`Il y a une autre.

演示按名称排序返回工具列表,并附加 `ttlMs`- Je suis là.`cacheScope`- Je suis là.`resultType`和服务器身份──工具调用返回已完成且不可缓存的结果,因为其输出可能依赖现状──

### 第 4 步:将同一请求映射到HTTP(map the same request to HTTP)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `tools/call`POST incluant avec JSON-RPC requête pour répondre à la requête:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: add
```

`MCP-Protocol-Version`La requête doit être accompagnée`_meta`Les versions sont conformes. Chaque requête doit contenir un JSON-RPC.`Mcp-Method`, et avec`method`Un seul.`tools/call`- Je suis là.`resources/read`et `prompts/get`需要 `Mcp-Name`, sa valeur doit être différenciée par le nom de l'outil de correspondance, URI de ressources ou nom de mot de passe.`-32020``HeaderMismatch`Il y a une autre.

### 第5 步: mettre en œuvre des mesures de sécurité en dehors de l'état de protocole

- Pour chaque requête HTTP, le public est autorisé à accéder à la requête.
- Le serveur local est lié à l'hôte local et est transmissible via HTTP.`Origin`Il y a une autre.
- Marqueur d'outils pour modifier l'état`destructiveHint: true`,并要求主批准──
- 显式传递目录和文件范围, non dépendant des racines abandonnées
- Les ressources et les outils de production sont considérés comme incroyables.
- Utilisation de l'équipe de recherche et de recherche

## Utilisez-le

Dans le cadre de la formation:

```bash
python3 code/main.py
npx tsx code/main.ts
cd code
python3 -m unittest discover tests -v
```

Première ligne du rapport`2026-07-28``demo-server`Puis, on le regarde.`MCPClient.request`Il sera reconstruit à chaque fois.`_meta`◊ Le déménagement de données de la demande, le serveur d'observation la rejette.

## 交付成果(Envoyez-le)

`outputs/skill-mcp-server-designer.md`La mise en œuvre de la stratégie de gestion des données est une étape importante dans la mise en œuvre de la stratégie de gestion des données.

## Continuez à plonger profondément dans le MCP

Le cours présentera le protocole de modèle.

1. [MCP 工具契约与内容（MCP Tool Contracts and Content）](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)Il comprend les modes d'entrée fermés, le contenu structuré, les données de base, l'insouciance, la complémentarité des autorisations, ainsi que les différences entre les erreurs de protocole et les erreurs dans le domaine des outils.
2. [MCP 可靠性、取消与流量控制（MCP Reliability, Cancellation, and Flow Control）](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)涵盖请求取消、持久任务取消、截止时间、等性(Idempotence)、背压(Backpressure)、代理缓冲和重连行为──
3. [MCP 注册表供应链、准入、漂移与回滚（MCP Registry Supply Chain, Admission, Drift, and Rollback）](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)涵盖命名空间证明、制品来源、不可变版本固定、运行时漂移、Registre 状态、准入证书和回滚──
4. [MCP 一致性工程（MCP Conformance Engineering）](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)Il s'agit d'une série de documents de référence, qui comprennent des échantillons d'or et des données de communication en cours, des versions de protocoles de distinction stricte, des tests de différences, des preuves de représentation, des détachements, des portes de santé et des éditions de référencement.

Lorsque le serveur va traverser la frontière de l'équipe ou de la confiance, s'il vous plaît apprendre ces cours en ordre. Ils vont ensemble viser à assurer la sécurité et la reconnaissance de la méthode de travail jusqu'à ce qu'elle soit mise en œuvre.

## 练习(Les exercices)

1. 添加 `subtract`工具, confirmer `tools/list`仍按字母顺序排列──
2. 移除协议版本键,验证返回无效参数(Params en cours de validité,`-32602`)¬Reenvoi de la version vraie mais non soutenue `2025-11-25`, vérifier retour `-32022`, confirmer `requested`Référence de la section "Référence des États-Unis"`supported`中选择版本──
3. Pour créer des opérations de génération de serveurs`draftId`, puis il faut demander une mise à jour de l'opération doit être porté avec le paramètre.
4. Retrouvez les outils de confirmation des besoins de l'utilisateur `input_required`◊ utiliser une nouvelle ID ∞`inputResponses`条目和原样 `requestState`重试原调用, ne pas construire automatiquement le serveur à l'adresse client JSON-RPC
5. 勾勒兼容两时代的studio 客户端──将结果或可识别的现代错误视为现代协议响应, ne peut être reconnu que lorsqu'une erreur ou une sur-temps indétectable est apparue.`initialize`Il y a une autre.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [MCP 2026-07-28 主要变更（key changes）](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [MCP 服务器发现（server discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [MCP 多轮往返请求（Multi Round-Trip Requests）](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr)
- [MCP 已弃用功能（deprecated features）](https://modelcontextprotocol.io/specification/2026-07-28/deprecated)
