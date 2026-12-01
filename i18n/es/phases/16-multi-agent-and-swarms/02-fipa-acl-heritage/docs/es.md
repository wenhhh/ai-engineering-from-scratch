# FIPA-ACL y la transmisión de la palabra y el discurso

> Antes de MCP y A2A, ya había FIPA-ACL. En 2000, FIPA, en 2005 se convirtió en el Comité Estándar de la IEEE Computer Academy) aprobó una lengua inteligente de comunicación, que contiene 20 tipos de tipos de comunicación, así como un protocolo de intercambio de redes, suscripciones/notificaciones, solicitudes de condiciones, etc. En su propia industria, la ONTOLOGIA se ha vuelto a vender en la Web, pero el LLM ha traído a muchos cuerpos inteligentes que están repitiendo la misma idea, simplemente sin ningún significado de forma: el protocolo JSON sustituye a la nueva tendencia de tipos de construcción, el lenguaje natural sustituye a los cuerpos.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problema)

El 2026 es un año de gran actividad en el ámbito del protocolo de inteligencia: MCP orientado a herramientas, A2A orientado a inteligentes, ACP orientado a auditoría empresarial, ANP orientado a la descentralización de la confianza, NLP orientado a contenido de lenguaje natural, así como CA-MCP y más de veinte propuestas de investigación.

Francamente, la mayor parte de ellos están en la redescubrimiento de un árbol de decisiones concretas ya existente hace veinte años. La teoría del comportamiento de palabras de Austin (1962) y Searle (1969) propuso la teoría del discurso-acto (KQML) 1993 para convertirlo en un protocolo de transmisión en línea (FIPA-ACL) y finalizó la estandarización de sentido referente: 20 tipos de tipos de contenido, SL0/SL1, así como la protocolo de comunicación de información y suscripción (JADE y JACK) es una plataforma de referencia de Java.

Cuando usted vea MCP de `tools/call`Cuando se guarda el archivo de misiones de A2A o CA-MCP, se ve que una de las restricciones de la decisión de FIPA es más flexible, la versión original de JSON.

## 概念(Concepto)

### 一段话理解言语行为 (actos de habla, en un párrafo)

Austin observa que algunas frases no describen el mundo, sino que cambian el mundo. Su petición es que se haga un llamado a esto. Searle lo formalizó en cinco categorías: afirmaciones, órdenes, compromisos, expresiones y anuncios.

### Las veinte actuaciones de la FIPA)

| 施为类型（Performative） | 意图 |
|---|---|
| `inform` | “我告诉你 P 为真” |
| `request` | “我请求你执行 X” |
| `query-if` | “P 为真吗？” |
| `query-ref` | “X 的值是什么？” |
| `propose` | “我提议我们执行 X” |
| `accept-proposal` | “我接受该提案” |
| `reject-proposal` | “我拒绝该提案” |
| `agree` | “我同意执行 X” |
| `refuse` | “我拒绝执行 X” |
| `confirm` | “我确认 P 为真” |
| `disconfirm` | “我否认 P” |
| `not-understood` | “你的消息无法解析” |
| `cfp` | “征集关于 X 的提案” |
| `subscribe` | “X 变化时通知我” |
| `cancel` | “取消正在进行的 X” |
| `failure` | “我尝试了 X，但失败了” |

完整列表见 `fipa00037.pdf`(FIPA ACL 消息结构) ∼ El objetivo no es recordar, sino reconocer que cada uno de ellos se encuentra en la situación de un acuerdo LLM 协议最终会重新加入一种原语 (Primitivo) ∼

### 标准 FIPA-ACL 消息(Mensaje canónico FIPA-ACL)

```
(inform
  :sender       agent1@platform
  :receiver     agent2@platform
  :content      "((price IBM 83))"
  :language     SL0
  :ontology     finance
  :protocol     fipa-request
  :conversation-id   conv-42
  :reply-with   msg-17
)
```

七个字段承载协议信封 (envelope), una字段 (envelope), una字段 (envelope), una字段 (en el envelope)`content`) Cargar carga efectiva (Payload) ⋅ Restos de los segmentos son el contenido de cada re-inventado en el protocolo JSON ⋅

### 两个传统平台(Las dos plataformas heredadas)

**JADE**(Java Agent Development Framework, 19992020 年代) fue el más utilizado FIPA 兼容运行时时――智能体继承基类、交换 ACL 消息、在容器内运行,并通过行为(Conduct) 协调──交互协议库提供契约网、订阅通知、条件请求和提议接受协议──

**JACK**(Software orientado a agentes, productos comerciales) en FIPA 消息之上强调信念-愿望-意图(Creencia-Deseo-Intención, BDI)推理──形式化程度更高,采用者更少──

Después de la utilización de la tecnología web, ambos están en decadencia.

### FIPA 为何衰落 (por qué FIPA se desvaneció)

- **本体开销（Ontology overhead）。**FIPA 要求使用共享本体解析 `content` El acuerdo de forma básica es un proceso de elaboración de estándares que lleva años, mientras que la Web utiliza directamente HTTP + JSON.
- **无人采用的形式语义（Formal semantics）。**语义语言 (Semantic Language, SL) da condiciones de verdadera valor estrictas, pero la mayoría de los sistemas de producción utilizan contenido de forma libre, ignorando la formalización de la normativa.
- **工具锁定（Tooling lock-in）。**JADE 仅支持Java;JACK 是商业产品──多语言团队绕开了两者──
- **互联网技术栈胜出。**REST, posteriormente JSON-RPC y gRPC, sustituyó el método de transmisión de ACL.

### LLM 复兴是轻量版 FIPA(El revivio del LLM es FIPA-lite)

Comparado con la FIPA `request`Con el MCP `tools/call`¿Qué es esto ?

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

Los dos son diferentes: quien emite, quien emite, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, quien realiza, y quien realiza, en su obra, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, lo que realiza, y lo que realiza, lo que realiza, lo que realiza, y lo que se realiza, lo que se realiza, en su obra de la misma, y lo que se realiza, en función de la misma, en función de la misma, en función de la misma, en función de la misma, en función de la misma, de la misma, en función de la misma, de la misma, de la misma, de la, de la misma, de la, de la, de la, de la, de la, de la, de la, de la, de la que se realización de la, de la, de la, de la, de la, de la que se realización de la, de la, de la, de la, de la, de la, de la, de la que se realización de la, de la, de la, de la, de la, de la, de la que se

Liu 等人 2025                                                                                                                                                                                                                                                             

### 直说这种权衡 ((La compensación, declarado claramente)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义: puedo probar `inform`Significa que el enviador cree en el contenido del mensaje.
- 标准施为类目录: no hay necesidad de discutir otra vez si debería haber`cancel`¿Qué es eso?
-  los modelos de acuerdos de intercambio acumulados durante décadas, como 契约网, suscripción de notificaciones, propuesta aceptada y con una naturaleza correcta conocida¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

**现代规范提供而 FIPA 没有的内容：**

- Con todos los instrumentos modernos y compatibles con JSON
- LLM 无需手工编码本体即可理解的自然语言内容──
- Web 技术传输方式(HTTP、SSE、WebSocket)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `server/discover`Y A2A 智能体卡片(Carta de agente) capacidad de descubrimiento。

Con más libertad de expresión, se puede cambiar por una realización más fácil.

### 值得移植的交互协议 (protócolos de interacción que vale la pena llevar)

La FIPA ha ofrecido aproximadamente 15 tipos de acuerdos de intercambio. Tres de ellos son los que se utilizan en el sistema de LLM:

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发发出 `cfp`(征集提案);`propose`响应;管理者接受或拒绝──这是标准任务市场模式 (en inglés) 阶段 16 · 16 协商) ‖
2. **订阅/通知（Subscribe/Notify）。**订阅者发送   suscriptores`subscribe`; editor en el tema cambio en el envío `inform`◊ Todos los eventos del año 2026 han adoptado esta idea.
3. **条件请求（Request-When）。** condiciones Y 成立时执行 X──即带前置条件的延迟行动──2026 年对应是持久工作流引擎中的延后任务(阶段 16 · 22 生产扩展)

Cada uno de ellos puede ser naturalmente mapeado hasta la línea de noticias moderna, HTTP + 轮询 o SSE 流式传输.

### ¿Qué se rompe cuando dejas caer la ontología?

没有共享本体时,智能体从自然语言内容推断含义──2026 años ya se han registrado fallas de los modelos de**语义漂移（Semantic drift）**: Dos cuerpos inteligentes usando el mismo palabra(`"customer"`El método de evaluación de los datos de la FIPA es el mismo que el método de evaluación de los datos de la FIPA.

No se adoptan medidas de alivio del cuerpo completo:

- Por lo tanto ,`content`Utiliza JSON Schema: 在线路边界拒绝结构错误──
- 类型化交付物品 (Artefactos de tipo, A2A): rechazo error模态。
- En信封中明确施为类型: incluso si el contenido es natural, el propósito tampoco se entenderá.

### 2026 年规范与言语行为传统的映射(Las especificaciones de 2026, mapeadas en el patrimonio del habla-acto)

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

Desde arriba hasta abajo leer este gráfico, la regla es: conservar la estructura original, abandonar la formalización de la unión, hacer LLM 弥合歧义。

```figure
sw-contract-net
```

## 动手实现(Construirlo)

`code/main.py`实现 solo utilizar la base de normas FIPA-ACL 转换器──它编码和编码标准ACL 信封, mostrar cómo se puede reducir cada tipo de MCP / A2A 消息形状为同样七段──演示会:

- Generalized MCP 风格和 A2A 风格消息编码为 FIPA-ACL.
- La FIPA-ACL se ha convertido en un sistema de comparación de precios.
- Uso `cfp`¿Qué es esto?`propose`¿Qué es esto?`accept-proposal`¿Qué es esto?`reject-proposal`, entre un administrador y tres concesionarios, para negociar un convenio de simplificación de la operación.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹展示每条现代消息的2026年 JSON形式与FIPA-ACL形式,然后展示一次契约网竞标的往返转换―― igual protocolo original puede conservarse en el往返, sólo con diferentes gramaticaciones―

## 实际应用(Use It)

`outputs/skill-fipa-mapper.md`Es una habilidad, se puede leer cualquier protocolo inteligente y generar FIPA-ACL 映射── adopción del nuevo protocolo, antes de responder con él:`inform`¿Qué es eso ?

## 交付成果(Envío)

No es necesario volver a la FIPA-ACL, y debe llevarse a cabo su examen:

- ¿Qué es todo esto?
- ¿Existe un identificador de relación de respuesta y de eliminación?
- ¿Es cierto que el contenido de la lenguaje JSON-RPC  puro texto  estructurado tipo de entrega?
- ¿El acuerdo de intercambio es un acuerdo de igualdad de ciudadanos o estás en el proceso de implementación?
- Cuando dos cuerpos inteligentes tienen diferencias en el significado del contenido, ¿qué pasa?

Antes de que cualquier nuevo acuerdo entre en el entorno de producción, todos deben registrar las respuestas a estos cinco problemas.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, observar hacia atrás 编码.`tools/call`¿Qué es esto?`resources/read`Y A2A 任务创建各应对哪种FIPA 施为类型──
2. Por lo tanto, el número de personas que se encuentran en el mercado de trabajo en el mercado de trabajo se ha incrementado.`cancel`施为类型,让管理员在竞标期间撤回任务──`cancel`¿Solvió qué tipo de fallas que no se pueden resolver por medio de un solo intento?
3. 阅读 FIPA ACL 消息结构(http://www.fipa.org/specs/fipa00037/）第4.14.3 节── seleccionar un tipo de construcción que no cubra la clase, describir su moderno JSON-RPC a los objetos.
4. 阅读 Liu等人的 arXiv:2505.02279──分别列列出 MCP、A2A、ACP、ANP 保留和舍弃的FIPA 施为类型族──
5. Por tu propio sistema.`request`施为类型 `content`字段设计最小 JSON-Schema── en comparación con el lenguaje natural puro, ¿qué ofrece este modelo, y qué cuesta?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 言语行为（Speech act） | “做事的话语” | Austin/Searle：话语就是行动。ACL 的理论源头。 |
| FIPA | “那个老 XML 东西” | 智能物理智能体基金会（Foundation for Intelligent Physical Agents）。2000 年将 ACL 标准化；2005 年成为 IEEE 计算机学会标准委员会。 |
| 智能体通信语言（Agent Communication Language，ACL） | “智能体通信语言” | FIPA 的信封格式：施为类型 + 内容 + 元数据。 |
| 施为类型（Performative） | “动词” | 消息的意图类别：`inform`、`request`、`propose`、`cfp` 等。 |
| 知识查询与操作语言（Knowledge Query and Manipulation Language，KQML） | “FIPA 的前身” | 1993 年提出，更简单，范围更窄。 |
| 本体（Ontology） | “共享词汇表” | 对内容语言所涉及概念的形式化定义。 |
| SL0 / SL1 | “FIPA 内容语言” | 语义语言（Semantic Language）第 0 与第 1 级，形式化内容语言族。 |
| 契约网（Contract Net） | “任务市场” | 管理者发出 cfp，竞标者提议，管理者接受。标准交互协议。 |
| 交互协议（Interaction protocol） | “消息模式” | 具有已知正确性的施为类型序列，如条件请求、订阅通知等。 |

## 延伸阅读(Lea más)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1):将现代规范与FIPA 传统相联系的 2025 年权威综述
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)El formulario de la aprobación de la Comisión
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/):完整施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): 当前无状态工具中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `request`- ¿ Qué ?`query-ref`de las cosas
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)Moderno: Inteligencia moderna en el mundo de la información
