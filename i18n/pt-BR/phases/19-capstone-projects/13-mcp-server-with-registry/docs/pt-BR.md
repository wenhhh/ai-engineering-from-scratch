# 综合实践 13:带注册中心与治理的无状态 MCP 服务器(Servidor de MCP sem Estado com Registro e Governança)

> O MCP não é um processo de servidor, mas uma série de acordos: pode ser publicado dados em tempo real, descoberta, pedido de envelope, autorização, estratégia, auditoria e depósito de documentos.

**Type:** Capstone
**Languages:** Python 和 TypeScript 参考模型；生产实现可用任意语言
**Prerequisites:** 阶段 11、阶段 13、阶段 14、阶段 17 和阶段 18
**必修 MCP 深入课程（Required MCP deep dives）:** [第 28 课：工具契约](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)- Não.[第 29 课：可靠性](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)- Não.[第 30 课：注册中心供应链](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)- Não.[第 31 课：一致性运维](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)
**目标协议（Protocol target）:**MCP `2026-07-28`
**Time:** 约 25 小时

## Objectivos de aprendizagem)

- 实现无状态 MCP                                                                                                                                                                                                                                                            
- 将注册中心 (Rejistro)
- Construir determinação │ considerar a armazenagem de ferramentas de descoberta │
- Para cada instrumento, a utilização de estratégias de autorização e de autorização para os emissores, destinatários e destinatários.
- 部署不依赖会话亲和性 (Sessião Affinidade) 部署不依赖会话亲和性 (Sessião Affinidade) 部署不依赖会话亲和性 (Session Affinity) 部署不依赖会话亲和性 (Session Affinity) 部署不依赖会话亲和性 (Session Affinity) 部署不依赖会话亲和性 (Session Affinity) 部署不依赖会话亲和性 (Session Affinity) 部署不依赖会话亲和性 (Sessião Affinity) 部署不依赖会话亲和性 (Sessião Affinity) 的可流式 HTTP (Streamable HTTP) 
- Na prática de transferência, autorização, estratégia, centro de registro e audito de fronteiras de demonstração de comportamento.

## 必修 MCP 前置路径(Requerido MCP Pre-requisito Path)

Em将本综合实践视为生产就绪前, de acordo com a ordem de conclusão do enlace, quatro fases 13 课程:

1. [第 28 课](../../../13-tools-and-protocols/28-mcp-tool-contracts-and-content/docs/en.md)Definir o servidor deve expor ferramentas, padrões, conteúdo, páginas, complementos, rotas e erros.
2. [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)定義取消竞态、截止时间、等性(Idempotency)、背压(Backpressure)、重试与重连行为──
3. [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)定义命名空间、来源(Provenance)、准入固定信息(Admission Pin)、注册中心状态、漂移、台账与回滚证券──
4. [第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md)定义黄金与负例交互记录(Transcript) 严格版本时代划分、SDK 差分检查、代理证据、脱敏、健康状态与发布关卡。

Este conjunto de práticas integra essas entregas, em vez de substituí-las por um SDK de rotas normais.

## 问题(O problema)

A plataforma interna precisa apenas de ferramentas de leitura de dados e de pouca quantidade de ferramentas de mudança de estado. O desenvolvedor deve ser capaz de encontrar um servidor, entender o modo de conectar, verificar suas capacidades atuais e apenas adaptar as operações de obtenção de uso.

O problema não é a função de registro, mas manter seis diferentes fatos concordantes:

1. `server.json`Explicação do servidor pode ser instalado onde, ou através de onde visitar.
2. `server/discover`Explicar o que é que está acontecendo.
3. Cada pedido de declaração é utilizado para a revisão do protocolo e capacidade do cliente.
4. 授权(Authorization)将调用者绑定到正确签发者(Emitente)、资源与权限范围(Scope)。
5. 策略 (Politica) decidir se esta operação concreta poderá ser executada.
6. O certificado de auditoria registra o conteúdo transfronteiriço, e não divulga a chave ou carga sensível.

Qualquer deslocamento pode levar à lista de servidores inacessíveis, à aceitação de ordens de emissão de outro recurso ou à exposição de operações prejudiciais à plataforma.

## 两层发现 (As duas camadas de descoberta)

O centro de registro e o servidor MCP em tempo real respondem a diferentes perguntas.

| 层 | 契约 | 回答的问题 |
|---|---|---|
| 发布（Publication） | `server.json` 与注册中心 API | 这是什么服务器，其软件包或远程端点在哪里，如何配置？ |
| 运行时（Runtime） | `server/discover` | 此进程支持哪些协议版本、能力、扩展和服务器身份？ |

官方注册中心使用带版本的 `server.json`模式──远程条目 pode especificar Streamable HTTP URL:

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "com.example/internal-readonly",
  "title": "Internal Read-Only Tools",
  "description": "Read-only incident and data lookup tools.",
  "version": "1.0.0",
  "remotes": [
    {
      "type": "streamable-http",
      "url": "https://mcp.internal.example.com/readonly"
    }
  ]
}
```

Registrar um centro de modalidade de versão com MCP 协议修订版相互独立──不要为了彼此匹配而改写日期──根据各自契约验证文档──

模式有效不证明命名空间所有权──经验证拥有 `example.com`Of publisher using反向域名(Reverse-DNS)命名空间 `com.example/*`Ou seu filho nomea espaço. Registration center认证流程证明该所有权.

标准库模型中的 `validate_registry_document`É só para realizar parte da verificação de configuração remota.`name`- Não.`description`- Não.`version`字段,可选 `title`, nome e duração de um volume, formato de versão específica, bem como de cada um.`streamable-http`Ou `sse`远程条目的 HTTP(S) URL 格式──它还要求非空 `remotes`列表,因为本综合实践始终实时探测远程服务──`validate_publisher_namespace`单独检查名称是否匹配已验证发行者的域名,`validate_runtime_alignment`A publicação será nome e versão`serverInfo`Por exemplo, o modo oficial também suporta apenas o software pack record e mais distância.`mcp-publisher`验证整个文档; não considere este conjunto de não dependentes como um modelo completo de verificação.

Serviço deve ser implementado`server/discover`O cliente pode antes de outros métodos de manipulação.

```json
{
  "resultType": "complete",
  "supportedVersions": ["2026-07-28"],
  "capabilities": {
    "tools": {
      "listChanged": false
    }
  },
  "_meta": {
    "io.modelcontextprotocol/serverInfo": {
      "name": "com.example/internal-readonly",
      "version": "1.0.0"
    }
  },
  "ttlMs": 3600000,
  "cacheScope": "public"
}
```

Os registos privados podem indicar dados de propriedade extra, avaliação ou ciclo de vida, mas não devem ser criados automaticamente para MCP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               `server.json`根字段── 組織策略应存于发布记录旁── 需要公开自定义元数据时,使用注册中心 的 `_meta.io.modelcontextprotocol.registry/publisher-provided`扩展,并遵守 4 KB 上限──

## 无状态 MCP 核心(Core de MCP sem estado)

MCP 修订版 `2026-07-28`移除协议会话和 `initialize`- Não .`notifications/initialized`握手(Handshake), também移除了 `Mcp-Session-Id`- Não.

Cada pedido está em`params._meta`Na sequência, o texto é:

```json
{
  "io.modelcontextprotocol/protocolVersion": "2026-07-28",
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": {
    "name": "internal-platform-client",
    "version": "1.0.0"
  }
}
```

版本与能力是请求事实,而不是连接事实―― load balancer (Load Balancer) 版本与能力是请求事实,而不是连接事实―― load balancer (Load Balancer) 版本与能力是请求事实,而不是连接事实――负载均衡器 (Load Balancer) 版本与能力是请求事实,而不是连接事实――负载均衡器 (Load Balancer) 版本与能力是请求事实,而不是连接事实――负载均衡器 (Load Balancer) 版本与能力是请求事实,而不是连接事实――负载均衡器 (Load Balancer) 载负载均衡器 (Load Balancer) 版本与能力是连续请求的请求将连续请求发送到不同健康副本,因为任一副本都能根据消息本身验证请求――

Normal resultados contêm`resultType: "complete"` Servidor deve estar em cada resultado `_meta.io.modelcontextprotocol/serverInfo`中放入身份──协议版本缺失或不是字符串, pertence a sem efeito `-32602` Apenas quando fornecido não suportado caracteres quando usar erro `-32022`, os seus dados devem ser acertados`{"supported": ["2026-07-28"], "requested": "..."}`- Não.

### "Cachable Discovery"

 para o mesmo conjunto de ferramentas válidas,`tools/list`必須具有确定性── resultadosincluem:

- `ttlMs`, dar a informação mais recente do cliente;
- `cacheScope`,取值为 `public`Ou `private`O artigo 2.o
- 稳定的工具顺序, fazer a mesma lista de dados de dados de dados;
- `resultType: "complete"`E dados de identidade do servidor.

个用户授权  个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户授权 个用户 个用户授权 个用户授权 个用户 个用户 个用户 个用户授权 个用户授权 个用户 个权 个权 个权 个用户 个权 个用户 个权 个用户 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个权 个`cacheScope: "private"`Não coloque os instrumentos de uso exclusivo em caixa de dados pública compartilhada.

## 可流式 HTTP(Streamable HTTP)

网络服务器暴露一个接收 POST的 MCP端点──每条 JSON-RPC 请求或通知每个使用一次 POST──

对于请求,服务器返回一个JSON对象或仅限于请求的服务器发送事件(Server-Sent Events,SSE)流──长连接 `subscriptions/listen`Por favor, leve o aviso de mudança de inscrição.`Last-Event-ID`- Não.

Cada pedido contém:

- `MCP-Protocol-Version`, correspondência com os dados solicitados;
- `Mcp-Method`, correspondência com o método JSON-RPC;
- `Mcp-Name`, para uso`tools/call`- Não.`resources/read`和 `prompts/get`O artigo 2.o
- `Accept: application/json, text/event-stream`- Não .

 para os pedidos de imagem não correspondentes, uso regulamentar `-32020`错误拒绝――验证 `Origin`, vai ser local desenvolvimento servidor ligado ao ringback address , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

```mermaid
flowchart LR
  R[注册中心 API] --> J[server.json]
  J --> C[MCP 客户端]
  C --> D[server/discover]
  C --> L[tools/list]
  C --> G[授权与策略网关]
  G --> RO[只读 MCP 副本]
  G --> RW[状态变更 MCP 副本]
  RO --> A[审计接收端]
  RW --> H[审批记录]
  RW --> A
```

```figure
cf-mcp-gate
```

## 授权与策略(Autorização e Política)

传输元数据不是授权──每次调用都要验证授权──

对于远程服务器:

1. 发现受保护资源元数据 (Metatados de recursos protegidos)
2. Por que é que o recurso é o servidor de acesso?
3. 客户端注册优先采用客户端标识符元数据文档(Client ID Metadata Documents) ・・・将动态客户端注册(Dynamic Client Registration)视为兼容支持──
4. 授权时发送资源指示符 (Indicator de recursos)
5. De acordo com o registro no processo , o servidor autorizado verificou a devolução .`iss`Valores
6. 按签发者索引客户端凭据──绝不跨签发者复用注册数据──
7. MCP 服务器验证令牌签发者、受众(Audience) ou recursos、有效期和权限范围──
8. A execução de uma segunda estratégia de decisão sobre instrumentos e parâmetros específicos.

`readOnlyHint`和 `destructiveHint`等工具注解(Anotation) ajudar o cliente a apresentar o risco, mas não é um controle de autoridade.

### 审批是记录,不是神奇权限范围(A aprovação é um registro, não um escopo mágico)

status变更调用 需要审批记录,绑定行为主体 (Actor) 工具、规范化参数或摘要、目标环境、有效期,以及一次性或重复使用策略──单条聊天消息不构成审批证明──

Python  modelo para a chave já ordenada regulamentação JSON 求哈希, re-realizando resumo com o objeto do comando, nome do instrumento, URL do servidor, e válido período de ligação.

Se realmente puder reduzir a extensão do impacto do RADIO DE EXPLAUSÃO, o instrumento de risco elevado será colocado no intervalo de avaliação independente.

## 动手实现(Construir)

### 1. 建模发布元数据(Modelo de publicação Metadados)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `server.json`Não é um sistema de identificação de dados, mas é um sistema de identificação de dados.`repository`Ou `packages`O código de dados, bem como o código de dados, são dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

### 2. 实现实时发现 (implementar o Live Discovery)

Antes de qualquer função RPC  implementar `server/discover` Declaração de apoio à versão de protocolo, capacidade, expansão e servidor status.`-32022`A versão rejeita o caso.

### 3. 实现无状态封装 (implementar o Envelope dos apátridas)

Cada requisito requer a versão do protocolo e capacidade do cliente.`resultType`Compatível com o servidor status.

### 4. 构建工具接口(Construir a superfície da ferramenta)

De dois ferramentas de leitura e de um instrumento de mudança de estado, cada ferramenta fornece um esquema JSON definido, descrição precisa, definição de resultados e estrutura de dados.

### 5. 增加缓存感知列表(Adicionar listagem de cache-Aware)

E está em ordem.`ttlMs`Com`cacheScope`                                                                                                                                                                                                                                                                                                                                                           

### 6. 增加授权与策略(Adicionar Autorização e Política)

验证发发发商、受众、有效期和权限范围──每次工具调用都执行策略决策──将审批绑定到精确的高风险操作──在处理器执行前拒绝缺失或过期审批──

### 7. 分离注册中心与运行时验证(Registro separado e validação de tempo de execução)

Previo teste de estado`server.json`记录, reutilizar `server/discover`探测远程端点── quando o endereço de distância, a identidade, a versão ou a capacidade necessária não coincidem com o processo de operação, o relatório漂移──

### 8. 增加审计证据(Adicionar Evidências de Auditoria)

记录主体、发发发人、资源、工具、策略决定、请求标识符、轨迹上下文、延迟和结果──持久保存前对敏感参数和结果脱敏或求摘要──审计接收端(Audit Sink) é colocado fora do modelo visível na下文──

### 9. 演练水平扩展(Exercício Escalação Horizontal)

Embaixar pelo menos 100 requisições de e-mail, comprovando a autenticidade não dependendo da natureza e do estado.

### 10. 跨越真实传输边界(Crosso o fio real)

针对实际服务器二进制运行一致性检查(Conformance Check) ―― Capture request head with JSON request object, not just SDK to object──演练错误版本、 request head 不匹配、缺少权限范围、错误受众、参数格式错误、处理器失败、取消与缓存过期──

## necessária documentação (obligatória documentação)

 deve incluir todas as cinco categorias de provas, caso contrário não é completa:

| 证据 | 最低证明 | 来源课程 |
|---|---|---|
| 实际传输（Wire） | 黄金与负例的脱敏原始请求头和 JSON-RPC 请求体，涵盖元数据类型失败、请求头不匹配、不支持版本、缺失或未知 `resultType`、通知无响应，以及响应 ID 匹配 | [第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |
| 代理（Proxy） | 同一稳定案例直接运行和通过已部署中间层运行，附入口、源站、出口状态及请求体摘要；证明协议错误不被统一转换为普通 500 响应，流式传输不被缓冲 | [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md)和[第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |
| 准入（Admission） | 已验证发布者命名空间、不可变注册中心记录摘要、交付物或远程来源、实时 `server/discover` 身份与能力观测、描述符固定信息、当前注册中心状态和准入台账事件 | [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md) |
| 重试（Retry） | 取消与完成竞态、显式超时、安全读取重试、变更操作幂等键、重连后重新获取，以及请求取消不会静默变成持久任务取消的证明 | [第 29 课](../../../13-tools-and-protocols/29-mcp-reliability-cancellation-and-flow-control/docs/en.md) |
| 回滚（Rollback） | 精确的上一版本、准入与交付物摘要、描述符固定信息、有效注册中心状态、当前健康窗口、路由恢复结果和脱敏决策证据 | [第 30 课](../../../13-tools-and-protocols/30-mcp-registry-supply-chain-and-drift/docs/en.md)和[第 31 课](../../../13-tools-and-protocols/31-mcp-conformance-versioning-and-operations/docs/en.md) |

发布时保存脱敏证据包摘要──任何类型缺失就暂停发布──不要从进程内分发器推断代理行为,从注册中心存在记录推断准入,从新的JSON-RPC id 推断重试安全,或从一个部署推断回滚就绪──

## 本地参考模型(Modelos de referência locais)

Python 模型不打开网络套接字(Socket), demonstração de registro de centros de dados、反向域名發布者命名空间验证、发布与运行时身份检查、实时发现、确定性工具列表、逐请求元数据、可信签发发者/受众/有效期/权限范围检查、操作绑定审批、已说明边界的部分注册中心验证器、策略和审计:

```bash
cd phases/19-capstone-projects/13-mcp-server-with-registry
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover -s code/tests -v
```

TypeScript 项目不用 MCP SDK, através de estúdio 暴露无状态 JSON-RPC 结构──其`tools/call`路径强制执行 `tools/list` declaração do mesmo modo de entrada; retorno de parâmetros ineficazes de ferramentas conhecidas `isError: true`É um resultado completo, não é um executor:

```bash
cd phases/19-capstone-projects/13-mcp-server-with-registry/code/ts
npm install
npm run typecheck
npm test
npm run demo
```

Estes modelos comprovam a lógica do acordo, mas não comprovam o HTTP Requests head, OAuth, Exchange, Registration Center, OPA, Integration, Load Balance, Collector Receipt, etc.

## 实际传输示例(Wire Exemplo)

```http
POST /mcp HTTP/1.1
Host: mcp.internal.example.com
Content-Type: application/json
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: postgres.readonly
Authorization: Bearer REDACTED

{
  "jsonrpc": "2.0",
  "id": 42,
  "method": "tools/call",
  "params": {
    "name": "postgres.readonly",
    "arguments": {"sql": "SELECT 1"},
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientCapabilities": {},
      "io.modelcontextprotocol/clientInfo": {
        "name": "internal-platform-client",
        "version": "1.0.0"
      }
    }
  }
}
```

## 交付成果(Enviá-lo)

交付一个仓库,包含:

- 模式有效的 `server.json`O artigo 2.o
- Apenas leitura com o servidor de interface de estado;
- `server/discover`、 determinação `tools/list`E o controlo estratégico`tools/call`O artigo 2.o
- Tem duas cópias intercâmbios de HTTP 部署;
- 授权与审批集成;
- O editor do centro de inscrição ou o adaptador API do centro de inscrição privado;
- stratégia definição e operação de registro de aprovação;
- 脱敏审计输出与轨迹传播 (transmissão de dados);
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 准入、重试、健康与回滚证,附脱敏包摘要──

| 权重 | 标准 | 证据 |
|---:|---|---|
| 25 | 协议正确性 | 无状态请求元数据、发现、结果、请求头与负例 |
| 20 | 授权 | 签发者、受众、有效期、权限范围和操作绑定审批案例 |
| 15 | 注册中心完整性 | 有效 `server.json`、发布记录、实时发现探测与漂移报告 |
| 15 | 策略与安全 | 允许、拒绝、格式错误、过期审批和敏感数据案例 |
| 15 | 规模与可靠性 | 两个副本、不依赖亲和性、取消、超时和恢复 |
| 10 | 可审计性 | 接收端脱敏审计与轨迹证据 |

## 练习(Exercícios)

1. Modificar o URL de distância emitido, manter o servidor em tempo real inalterado.
2. Usando o mesmo tipo de entrada e envio.`tools/list`, prova ferramenta sequência 字节级稳定──随后使 `ttlMs`过期并刷新──
3. 发送有效请求体, mas usar diferente `MCP-Protocol-Version`Peço-lhe que volte.`-32020`Não se utiliza estratégia ou ferramenta.
4. Para apenas ler o servidor, enviar-o ao servidor de mudança de estado.
5. O processo de aprovação será vinculado a um resumo de parametros regulamentados.
6. Quando o fluxo de trabalho precisa ser perpetuado, substituir o processo oculto por um expressão de partilha de palavras.
7. 中断请求范围 SSE 连接, usando novo JSON-RPC 请求 ID 重试――验证没有使用 `Last-Event-ID`恢复路径──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 无状态 MCP（Stateless MCP） | “任何地方都没有状态” | 没有协议会话；跨调用状态显式存在，由服务器管理 |
| `server.json` | “工具清单” | 用于命名、打包、配置和传输的注册中心元数据 |
| `server/discover` | “握手” | 发现实时版本与能力的普通必需 RPC，不是会话初始化器 |
| 缓存范围（Cache Scope） | “能缓存吗？” | 可缓存结果是否适合共享或私有复用 |
| 策略决策（Policy Decision） | “令牌允许它” | 对主体、工具、目标、参数与上下文的独立决定 |
| 审批记录（Approval Record） | “人工点了是” | 在有效期策略下绑定一个主体与有实质影响操作的证据 |
| 显式句柄（Explicit Handle） | “会话 ID” | 为服务器管理的具名状态提供的普通应用数据，不是协议连接状态 |

## 延伸阅读(Ler mais)

- [MCP 2026-07-28 关键变更](https://modelcontextprotocol.io/specification/2026-07-28/changelog)
- [可流式 HTTP（Streamable HTTP）](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http)
- [服务器发现（Server Discovery）](https://modelcontextprotocol.io/specification/2026-07-28/server/discover)
- [MCP 授权](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization)
- [官方注册中心 server.json 要求](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/server-json/official-registry-requirements.md)
- [官方注册中心 OpenAPI 契约](https://registry.modelcontextprotocol.io/openapi.yaml)
