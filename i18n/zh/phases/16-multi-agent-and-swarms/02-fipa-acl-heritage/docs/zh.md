# 国际语法与言语行为传承 (FIFA-ACL和言语行为遗产)

> 在MCP和A2A之前,已经有FIPA-ACL.2000年,智能物理智能体基金会 (FIPA,2005年成为IEEE计算机学会标准委员会) 批准了一种智能体通信语言,包含二十种施用类型的性能语言,以及契约网,订阅/通知请求等互动协议.它是由于本体的网络开销过重和淡淡的行业,但LLM带来的多种智能体正在重现同样的思想,只是没有形式语义:JSON契约代替新潮流施用类型,自然语言代替体体.本课程认真阅读FIPA-ACL,帮助你识别2026年协议决策中哪些问题是真正的发展,以及什么是真正的复兴以及哪些地方将再次遇到解决方案在2000年来.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(问题)

2026年智能体协议领域非常繁忙:MCP面向工具,A2A面向智能体,ACP面向企业审计,ANP面向去中心化信任,NLIP面向自然语言内容,还有CA-MCP及二十多项研究建议.

坦率地说,其中大部分都在重新发现一个二十年前已经存在的具体决策树. 奥斯 (1962年) 和塞尔 (1969年) 的言语行为理论提出了言语行为理论.

当你查看MCP 的`tools/call`、A2A任务生命周期或CA-MCP的共享下文存储时,看到的是FIPA决策的束更宽松, JSON原始翻译版.

## 概念(概念)

### 一段话理解言语行为

奥斯指出,一些句子不是描述世界,而是改变世界――我承诺――我请求――我宣布――他称之为施为话语 (语) 表演演讲――尔将其形式化为五类:断言,命令,承诺,表达和宣告――KQML (Finin等,1993) 将其应用于软件智能体:一条消息由施为类型 (行动) 和内容行动针对的事物) 组成――FIPA-ACL弥补了KQML的缺陷,并围绕二十种施为类型进行标准化.

### 国际金融协会的二十种施为类型,部分列表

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

完整列表见`fipa00037.pdf`首先,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要了解,我们需要什么.

### 标准FIPA-ACL 消息(可нони化FIPA-ACL消息)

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

七个字段承载协议信封 (封面),一个字段 (封面),一个字段 (封面)`content`其他字段正是每次为JSON协议补充重试的内容,会话串联和本体时会重新发明的内容.

### 两个传统平台 (两个传统平台)

**JADE**(Java Agent Development Framework,19992020年代) 曾经使用最多的FIPA兼容运行时.

**JACK**根据国际金融协会 (FIPA) 消息之上强调信念愿意意图 (BDI) 推理――形式化程度更高,采用者更少――

网络技术接管多智能体使用后,两者都朝着衰退而走.

### 国际金融基金会为何衰落?

- **本体开销（Ontology overhead）。**国际金融协会要求使用共享本体解析`content`△本体达成一致是花费数年的标准制定过程,而Web则直接使用HTTP+JSON──
- **无人采用的形式语义（Formal semantics）。**语义语言 (语义语言) 提供了严格的真价值条件,但大多数生产系统使用自由形式的内容,忽略了形式化规定.
- **工具锁定（Tooling lock-in）。**简单支持Java;杰克是商业产品.
- **互联网技术栈胜出。**后者是JSON-RPC和gRPC,取代了ACL的传输方式.

### 复兴是轻量版FIPA (法学院)

与FIPA相比`request`与MCP的`tools/call`其他:

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

相似的信封,不同的语法──两者都携带:谁发发发发发发给谁、意图、有效载荷、关联标识符(关联标识符) ─彼此都不谈上革命,但是相同设计中的不同权衡──

等人2025年综述(智能体互操作协议综述:MCP、ACP、A2A、ANP,arXiv:2505.02279) 明确指出这一谱系:MCP对应工具使用语音行为,A2A对应智能体对等语音行为,ACP对应审计轨迹言语行为,ANP对应去中心化身份扩展――新规范是采用JSON语法和更宽松语义的ACL后代.

### 直说这种权衡(交易,明确表示)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义:可以证明`inform`意思是发送者相信消息内容.
- 标准施为类型目录:不必再争论是否应该有`cancel`──────
- 几十年积累的互联协议模式,如契约网,订阅通知,提议接受,且具有已知的正确性质.

**现代规范提供而 FIPA 没有的内容：**

- 随着所有现代工具兼容的 JSON 原生有效载荷.
- 无需手工编码本体即可理解的自然语言内容.
- 网络技术传输方式 (http、SSE、WebSocket)
- 通过实时MCP`server/discover`和A2A 智能体卡片

用更宽松的意图语义换取更容易实现的.

### 值得移植的交互协议 (值得移植的交互协议)

国际理工会 (FIPA) 提供了约15种互动协议.其中三个值用于LLM多智能体系统:

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发出`cfp`竞标者以`propose`响应;管理者接受或拒绝.
2. **订阅/通知（Subscribe/Notify）。**订阅者发送`subscribe`发送 发行者在主题变化时发送`inform`△2026年每次事件都以这个方式进行.
3. **条件请求（Request-When）。**条件 Y 成立时执行 X──即带前置条件的延迟行动──2026年对应是持久工作流引擎中的延后任务(阶段 16 · 22 生产扩展) ⋅

每种都能自然映射到现代消息队列,HTTP+轮询或SSE流式传输.

### 舍弃本体会破坏什么?

没有共享本体时,智能体从自然语言内容推断含义──2026年已有记录的故障模式是**语义漂移（Semantic drift）**两个智能体用同一个词`"customer"`收件者根据误解行动,而模式校验器无法发现.

没有采用完整的缓解措施:

- 为`content`使用JSON方案:在线路边界拒绝结构错误
- 类型化交付物品:拒绝错误模态.
- 在信封中明确施为类型:即使内容是自然语言,意图也不会含糊.

### 2026年规范与言语行为传统的映射 (图)

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

从上到下阅读此表,规律是:保留原语结构,舍弃形式化约束,让LLM弥合歧义──

```figure
sw-contract-net
```

## 动手实现(建立它)

`code/main.py`实现了仅使用标准库的FIPA-ACL转换器──它编码和编码标准ACL信封,展示每种MCP/A2A消息形状如何归结为同样七段──演示会:

- 将五条 MCP 风格和 A2A 风格消息编码为FIPA-ACL.
- 将FIPA-ACL 解码回现代等价形式
- 使用 `cfp`,我知道.`propose`,我知道.`accept-proposal`,我知道.`reject-proposal`经过一个管理者和三个竞标者之间的经营简化协议协商.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹显示每条现代消息的2026年JSON形式与FIPA-ACL形式,然后显示一次契约网竞标的往返转换――同样的协议原语在往返中可以保留,只有不同语法――

## 实际应用 (使用它)

`outputs/skill-fipa-mapper.md`是一个技能,可读取任意智能体协议规范并生成FIPA-ACL映射.`inform`

## 交付成果(发送它)

必须复兴FIPA-ACL,而应带回它的检查清单:

- 每条消息的意图原语施为类型) 是什么?
- 应对与取消的请求是否有应对的关联标识符?
- 是否明确内容语言(JSON-RPC、纯文本、结构化类型交付物)?
- 交互协议是平等公民吗?
- 两个智能体对内容含义存在分歧,会发生什么?

在任何新协议进入生产环境之前,都应记录这些五个问题的答案.

## 练习(练习)

1. 运行`code/main.py`观察往返编码.`tools/call`,我知道.`resources/read`和 A2A 任务创建各应对哪种FIPA 施为类型──
2. 为契约网演示增加`cancel`施为类型,让管理员在竞标期间撤回任务.`cancel`解决了哪些单独重复试无法解决的故障情况?
3. 阅读FIPA ACL消息结构http://www.fipa.org/specs/fipa00037/）第4.14.3 节──选择一个本课未覆盖的施为类型,描述其现代 JSON-RPC 对应物──
4. 阅读 ?? 等人的档案:2505.02279──分别列出MCP、A2A、ACP、ANP 保留和弃弃的FIPA 施为类型族──
5. 为了自己的系统`request`施为类型的`content`字段设计最小的JSON-Schema──相比纯自然语言,这个模式提供了什么,又付出了什么代价?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1)现代规范与FIPA 传统相连的2025年权威综述
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)两千年批准的信封格式
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)完整施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28)现在无状态工具中使用`request`现在,我们要去.`query-ref`的应对物
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/)现代智能体对等交互中契约网和订阅通知的对应物
