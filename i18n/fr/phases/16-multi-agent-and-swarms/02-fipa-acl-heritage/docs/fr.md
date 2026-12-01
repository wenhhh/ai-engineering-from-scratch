# FIPA-ACL et le fait de parler

> Avant le MCP et l'A2A, il y avait déjà FIPA-ACL. En 2000, le FIPA, devenu le Comité standard de l'IEEE en 2005, a approuvé un langage de communication intelligent, comprenant vingt types de types de communication intelligentes, ainsi que des protocoles de communication, ainsi que des protocoles de communication, de réseaux, de consultation, de notifications et de demandes de conditions. Il est en effet un secteur de la distribution de l'Internet, mais les projets de LLM ont été réintroduits dans la même optique, mais sans aucun sens de forme: le JSON est un nouveau type de type de communication, un nouveau langage est un nouveau type de type.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(Problem)

Le secteur des protocoles intelligents de 2026 est très occupé: MCP orienté vers les outils, A2A orienté vers les intelligents, ACP orienté vers l'audit des entreprises, ANP orienté vers la décentralisation de la confiance, NLIP orienté vers le contenu des langues naturelles, ainsi que CA-MCP et plus de vingt propositions de recherche.

La plupart d'entre eux ont été réintroduits dans la théorie du comportement des mots de Austin (1962) et Searle (1969) (la théorie du comportement des mots) proposée en 1993 et transformée en un protocole de transmission en ligne (FIPA-ACL) en 2000 (la ratification de 2000) a réalisé une normalisation de référence: 20 types de types de contenu, SL0/SL1, ainsi que des protocoles de communication et de communication de messages.

Quand vous regardez MCP `tools/call`、Le cycle de vie des missions d'A2A ou CA-MCP, est un ensemble de décisions de FIPA plus large 、 JSON original version 、 comprenant ce passage peut vous dire deux choses: quelles sont les nouvelles innovations  réellement réinventées, et quelles sont les nouvelles normes qui rencontreront à nouveau les vieux défauts ‖

## 概念(Concept)

### Un passage pour comprendre un comportement de parole

Austin note que certaines phrases ne décrivent pas le monde, mais changent le monde. Il appelle cela pour créer des paroles. Searle le formalize en cinq catégories: déclarations, instructions, promesses, émissions et déclarations.

### Les vingt performances de la FIPA)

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

完整列表见 `fipa00037.pdf`(FIPA ACL 消息结构) ∼ Le point est non pas de le rappeler, mais de reconnaître que chacun d'eux est un nouveau membre de la communauté des initiés de la formation professionnelle (LLM) ‒ protocole final (Primitive) ∼

### 标准 FIPA-ACL 消息(Message canonique FIPA-ACL)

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

七个字段承载协议信封 (enveloppe), un seul passage`content`Le reste des sections sont les contenus de chaque reprise de l'essai du protocole JSON.

### 两个传统平台(Les deux plateformes héritées)

**JADE**(Java Agent Development Framework, 19992020 年代) a été le plus utilisé FIPA 兼容运行时时――智能体继承基类、交换 ACL 消息、在容器内运行,并通过行为(Conduct) 协调──交互协议库提供契约网、订阅通知、条件请求和提议接受协议──

**JACK**(Software orienté aux agents, produits commerciaux) en FIPA 消息之上强调信念-愿望-意图(Crédition-Desei-Intentation, BDI)

Le Web 技术接管多智能体使用例后, les deux sont allés à la déclin.

### FIPA 为何衰落 ((Pourquoi la FIPA s'est évanouie)

- **本体开销（Ontology overhead）。**FIPA 要求使用共享本体解析 `content` On arrive à une consensus en interne qui prend plusieurs années à établir des normes, tandis que le Web utilise directement HTTP + JSON
- **无人采用的形式语义（Formal semantics）。**La langue sémantique (SL) donne des conditions de vraie valeur strictes, mais la plupart des systèmes de production utilisent un contenu libre, négligeant une forme de règlement.
- **工具锁定（Tooling lock-in）。**JADE 仅支持Java;JACK is a commercial product──多语言团队绕开了两者──
- **互联网技术栈胜出。**REST, puis JSON-RPC et gRPC, remplacé le mode de transmission de l'ACL.

### LLM 复兴是轻量版 FIPA(Le renouveau du LLM est FIPA-lite)

Comparé à la FIPA `request`Avec le MCP `tools/call`- Le numéro de la liste:

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

Les deux sont liés par un même code de référence, un même code de référence, un même code de référence, un même code de référence, un même code de référence.

Liu et d'autres ont souligné clairement ce schéma: MCP à l'utilisation des outils de langage, A2A à l'utilisation des outils de langage, ACP à l'audit des trajets de langage, ANP à l'expansion de la identité de la gestion.

### 直说这种权衡 ((La compensation, déclaré clairement)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义:可以证明 `inform`Il faut que l'expéditeur croie au contenu du message.
- 标准施为类目录: Ne pas avoir à débattre encore sur la question de savoir s'il devrait y avoir`cancel`- Je suis désolé.
- Les relations entre les deux pays sont d'une grande importance pour la coopération et la coopération.

**现代规范提供而 FIPA 没有的内容：**

- JSON original et compatible avec tous les outils modernes
- LLM 无需手工编码本体即可理解的自然语言内容──
- Le réseau 技术传输方式 (HTTP、SSE、WebSocket)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `server/discover`Avec une carte d'agent, vous pouvez trouver le bon.

Avec plus de libéralisme, on peut changer de plus de facilité.

### 值得移植的交互协议(Protocols d'interaction qui valent la peine d'être portés)

La FIPA a fourni environ 15 types de protocoles de communication.

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发发出 `cfp`(征集提案);`propose`响应;管理者接受或拒绝──这是标准任务市场模式 (阶段 16 · 16 协商)
2. **订阅/通知（Subscribe/Notify）。**订阅者发送 `subscribe`; éditeur en changement de thème `inform`◊ Tous les événements de l'année 2026 ont été adoptés de cette façon.
3. **条件请求（Request-When）。** condition Y 成立时执行 X──即带前置条件的延迟行动──2026 年对应是持久工作流引擎中的延后任务(阶段 16 · 22 生产扩展)

Chaque type de message peut être naturellement cartographié à la file d'attente moderne, HTTP + 轮询 ou SSE 流式传输.

### Qu'est-ce qui se brise quand on laisse tomber l'ontologie ?

没有共享本体时,智能体从自然语言内容推断含义──2026年已有记录的故障模式是**语义漂移（Semantic drift）**: Deux intelligentes corps avec le même mot`"customer"`Il est possible de trouver des informations sur les différents types de données, mais les données ne sont pas disponibles.

Ne pas utiliser les mesures de réduction de la dépression:

- Pour`content`Utilisation du schéma JSON: dans le cadre de la mise en ligne, le système de mise en ligne est désactivé.
- 类型化交付物品 (Artefacts de type,A2A): refusée
- Dans le livre de la lettre, il est écrit:

### 2026 年规范与言语行为传统的映射(Les spécifications de 2026, mappées au patrimoine de la parole et de l'acte)

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

De haut en bas, la règle est: conserver la structure originale, abandonner la formealisation, faire LLM 弥合歧义。

```figure
sw-contract-net
```

## 动手实现(Cachez-le)

`code/main.py`实现了仅使用标准库的FIPA-ACL 转换器──它编码和编码标准ACL 信封, démontrant comment chaque type de MCP / A2A 消息形状 se résume à la même façon en sept phases──演示会:

- À titre d'information, le Comité a adopté une décision concernant la mise en œuvre de la politique de l'emploi.
- La FIPA-ACL est une société de l'économie de marché.
- Utilisation `cfp`- Je suis là.`propose`- Je suis là.`accept-proposal`- Je suis là.`reject-proposal`, un accord de simplification de la conduite entre un administrateur et trois candidats, négocié.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹显示每条现代消息的2026年JSON形式与FIPA-ACL形式, puis afficher une fois契约网竞标的往返转换―― le même protocole original de la langue originale peut être conservé dans le courant, uniquement par une langue différente―

## 实际应用(Utilisez-le)

`outputs/skill-fipa-mapper.md`Il est un savoir-faire, il peut être lu à partir de la norme du protocole intelligent et générer des cartes FIPA-ACL.`inform`- Je suis désolé.

## 交付成果(Envoyez-le)

Il n'est pas nécessaire de revoir la FIPA-ACL, et il faut la reprendre:

- Chaque message est un message.
- Sont-ils associés à la demande de réponse et de suppression?
- Est-ce que cela signifie que les données sont fournies en ligne ?
- Le traité d'accords est-il un accord de citoyens égaux ou êtes-vous en train de mettre en œuvre le traité ?
- Quand deux êtres intelligents ont des différences de signification du contenu, que se passe-t-il ?

Avant que tout nouveau protocole entre dans le milieu de production, tous doivent enregistrer les réponses à ces cinq questions.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, observer往返编码── point `tools/call`- Je suis là.`resources/read`Et les A2A  tas de créer chaque type de FIPA 施为类型.
2. Pour une augmentation de la performance`cancel`施为类型,让管理员在竞标期间撤回任务──`cancel` résoudre quelles sont les situations de défaillance qui ne peuvent être résolues par une seule tentative de réessayer ?
3. 阅读 FIPA ACL 消息结构(http://www.fipa.org/specs/fipa00037/）第4.1 4.3 节── choisir un type de construction non couvert, décrire son JSON-RPC moderne pour les objets.
4. 阅读 Liu等人的 arXiv:2505.02279──分别列出 MCP、A2A、ACP、ANP 保留和舍弃的FIPA 施为类型族──
5. Pour votre propre système.`request`施为类型 `content`字段设计最小 JSON-Schema── par rapport au langage pur naturel, ce modèle offre quoi, et en revanche, quel coût ?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1):将现代规范与FIPA 传统相联系的2025年权威综述
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)Le formulaire de la réception de l'année 2000
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/): complet施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): 当前无状态工具中使用 `request`- Je suis là.`query-ref`De la résistance
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)Moderne intelligent pour les autres interactions
