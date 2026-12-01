# FIPA-ACL 与言语行为的传承(O legado das leis FIPA-ACL e do discurso)

> Antes do MCP e do A2A, já havia FIPA-ACL. Em 2000, a FIPA, que se tornou o Comité Estandardizado da IEEE Computer Society em 2005, ratificou uma linguagem inteligente de comunicação, que incluiva vinte tipos de tipos de "performativo" e duas formas de "content language", bem como um protocolo de intercâmbio entre empresas de "ontopologia" e "ontopologia". Em sua essência, a exposição à Internet foi muito pesada e desgastante, mas a LLM trouxe vários tipos de inteligência que estão a reaparecer da mesma ideia, apenas sem um significado formal: JSON para substituir novas tendências de tipo, linguagem natural para substituir os corpos.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problema)

O âmbito do protocolo de inteligência para o ano de 2026 é muito ocupado: MCP orientado para ferramentas, A2A orientado para inteligência, ACP orientado para auditoria empresarial, ANP orientado para descentralização de confiança, NLP orientado para conteúdo de linguagem natural, além de CA-MCP e mais de vinte propostas de estudo.

Francamente, a maior parte deles está em redescoberta de um árvore de decisões específicas já existente há vinte anos. Os estudos de Austin (1962) e Searle (1969) apresentaram a teoria do comportamento de palavras (talk-act theory) e a teoria do discurso (talk-act theory) propôs que o termo fosse transformado em um protocolo de transferência de dados (linear transmission protocol) (FIPA-ACL) (aprovada em 2000).

Quando você vê MCP `tools/call`、A2A's mission lifecycle ou CA-MCP's shared on downstream storage, vê-se um conjunto de decisões da FIPA mais flexível、 JSON original.

## 概念(Concept)

### 一段话理解言语行为 (Atos de fala, em um parágrafo)

Austin observou que algumas frases não descrevem o mundo, mas são para mudar o mundo. O seu pedido e a sua declaração foram definidos como "um discurso de construção". Searle classificou-o como um discurso de construção e de formação em cinco categorias: afirmações, instruções, promessas, expressões e declarações.

### Os vinte performativos da FIPA)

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

完整列表见 `fipa00037.pdf`(FIPA ACL 消息结构) ∼ O foco não é a leitura, mas sim reconhecer que cada um deles é um protocolo LLM 协议最终会重新加入一种原语 (Primitivo) ∼

### 标准 FIPA-ACL 消息(Mensagem canônica FIPA-ACL)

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

七个字段承载协议信封 (envelope), um`content`O restante é o conteúdo de cada re-invenção do protocolo JSON.

### 两个传统平台(As duas plataformas legacies)

**JADE**(Java Agent Development Framework, 19992020 年代) foi a maior utilização de FIPA 兼容运行时――智能体继承基类、交换 ACL 消息、在容器内运行,并通过行为(Conducção) 协调──交互协议库提供契约网、订阅通知、条件请求和提议接受协议──

**JACK**(Software orientado para agentes, produtos comerciais) em FIPA 消息之上强调信念-愿望-意图(Crédito-Desire-Intentation, BDI)推理──形式化程度更高,采用者更少──

O uso de tecnologia de internet em vários dispositivos inteligentes, por exemplo, está em declínio.

### FIPA 为何衰落 ((Por que a FIPA desapareceu)

- **本体开销（Ontology overhead）。**FIPA 要求使用共享本体解析 `content`                                                                                                                                                                                                                                                              
- **无人采用的形式语义（Formal semantics）。**语义语言 (Semantic Language, SL) dá condições de valor real rigorosas, mas a maioria dos sistemas de produção usa o conteúdo em formato livre, ignorando a formalização.
- **工具锁定（Tooling lock-in）。**JADE 仅支持Java;JACK 是商业产品──多语言团队绕开了两者──
- **互联网技术栈胜出。**REST, em seguida, JSON-RPC e gRPC, substituíram o método de transmissão do ACL.

### LLM 复兴是轻量版 FIPA(O revival do LLM é FIPA-lite)

Comparado com a FIPA `request`Com o MCP `tools/call`- Não .

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

O mesmo é o mesmo que o outro, mas não é o mesmo.

Liu 等人 2025                                                                                                                                                                                                                                                             

### 直说这种权衡 ((A troca, declarado claramente)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义: posso provar`inform`Significa que o enviador acredita no que está escrito.
- 标准施为类目录: não há necessidade de discutir novamente se deveria haver`cancel`- Não, não.
- o modelo de acordo de intercâmbio acumulado durante décadas, como 契约网, 订阅通知, 提议接受,且具有已知正确性质──

**现代规范提供而 FIPA 没有的内容：**

- Com todas as ferramentas modernas e compatíveis com JSON
- LLM 无需手工编码本体即可理解的自然语言内容──
- Web 技术传输方式(HTTP、SSE、WebSocket)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `server/discover`E o A2A 智能体卡片 (Agent Card)

Usar mais libertinho significa traduzir em mais fácil realização.

### 值得移植的交互协议 (protocolos de interação que vale a pena ser portados)

A FIPA forneceu cerca de 15 tipos de acordos de intercâmbio.

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发发出 `cfp`(征集提案);`propose`响应;管理者接受或拒绝──这是标准任务市场模式 (→ "o que é um mercado de tarefas")
2. **订阅/通知（Subscribe/Notify）。**订阅者发送 `subscribe`; editor in tema mudação `inform`◊ Todos os eventos do ano de 2026 são adotados por esse método.
3. **条件请求（Request-When）。** condicion Y 成立时执行 X──即带前置条件的延迟行动──2026 年对应是持久工作流引擎中的延后任务(阶段 16 · 22 生产扩展) ⋅

Cada tipo de informação pode ser naturalmente mapeado para a linha de notícias moderna, HTTP + 轮询 ou SSE 流式传输.

### O que se rompe quando você deixa cair a ontologia)

没有共享本体时,智能体从自然语言内容推断含义──2026 已有记录的故障模式是**语义漂移（Semantic drift）**: dois inteligentes usando o mesmo termo`"customer"`O processo de análise da informação foi realizado em uma fase de análise, em que o destinatário não conseguiu encontrar o seu próprio requerimento.

Não adotar medidas de alívio de todo o corpo:

- Por`content`Utilize JSON Schema:在线路边界拒绝结构错误――
- 类型化交付物物(Artefactos de tipo,A2A): rejeitar erro模态。
- Em信封中明确施为类型: Mesmo que o conteúdo seja natural, o propósito não será contido.

### 2026 年规范与言语行为传统的映射(As especificações de 2026, mapeadas para o patrimônio do discurso-ato)

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

De cima para baixo, a lei é: manter a estrutura original, abandonar a formalização de um conjunto, fazer LLM 弥合歧义。

```figure
sw-contract-net
```

## 动手实现(Construir)

`code/main.py`实现了仅使用标准库的FIPA-ACL 转换器──它编码和编码标准ACL 信封, demonstrando cada tipo de MCP / A2A 消息形状如何归结为同样七段──演示会:

- O sistema de gestão de dados é o sistema de gestão de dados.
- O FIPA-ACL 解码回现代等价形式.
- Utilização `cfp`- Não.`propose`- Não.`accept-proposal`- Não.`reject-proposal`, entre um administrador e três concorrentes, negociação de um acordo para simplificar a operação.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹显示每条现代消息的2026年 JSON形式与FIPA-ACL形式,然后显示一次契约网竞标的往返转换――同样协议原语在往返中可以保留,只有语法不同――

## 实际应用(Use It)

`outputs/skill-fipa-mapper.md`É uma habilidade, pode ser lida qualquer protocolo inteligente e gerar FIPA-ACL 映射── antes de adotar o novo protocolo, use-o para responder:`inform`- Não .

## 交付成果(Enviá-lo)

Não é necessário reinstalar a FIPA-ACL, e deve levar de volta a sua lista de inspecção:

- Cada um dos seus números é um tipo de "qualquer coisa".
- Requisito de resposta e de eliminação Existe um identificador associado de resposta?
- É ou não é definido o conteúdo linguístico ((JSON-RPC、 puro texto、 tipo de entrega estruturada)?
- O acordo de intercâmbio é um cidadão igual ou está a começar a implementar o acordo?
- Quando dois seres inteligentes têm diferenças no significado do conteúdo, o que acontece?

Antes de qualquer novo acordo entrar no ambiente de produção, todos devem registar as respostas a estas cinco questões.

## 练习(Exercícios)

1. 运行 `code/main.py`, observar 往返编码──指出 `tools/call`- Não.`resources/read`E A2A 任务创建各应对哪种FIPA 施为类型──
2. Para o aumento da exposição`cancel`施为类型,让管理者在竞标期间撤回任务──`cancel`Resolver quais são as falhas que não podem ser resolvidas por meio de um único teste?
3. 阅读 FIPA ACL 消息结构(http://www.fipa.org/specs/fipa00037/）第4.14.3 节──select a本课未覆盖的施为类型, descrever seu moderno JSON-RPC para objetos.
4. 阅读 Liu等人的 arXiv:2505.02279──分别列列出 MCP、A2A、ACP、ANP 保留和舍弃的FIPA 施为类型族──
5. Para o teu próprio sistema.`request`施为类型 `content`字段设计最小 JSON-Schema── em comparação com a pura linguagem natural, este modelo oferece o que, mais o que custa?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1):将现代规范与FIPA 传统相联系的 2025 年权威综述
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)Formulário de inscrição aprovado
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/):完整施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): 当前无状态工具 中 中`request`- Não .`query-ref`de um objeto
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)Moderno Inteligência em relação a outros
