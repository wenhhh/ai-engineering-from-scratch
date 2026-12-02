# FIPA-ACL 与言语行为的传承(Luôn di sản của FIPA-ACL và các đạo luật ngôn ngữ)

> Trước MCP và A2A, đã có FIPA-ACL. Năm 2000, FIPA, năm 2005 trở thành Ủy ban tiêu chuẩn của IEEE 计算机学会) đã phê duyệt một ngôn ngữ giao tiếp thông minh, bao gồm 20 loại hình giao tiếp thông minh, gồm hai loại ngôn ngữ nội dung, và một hiệp ước kết nối như: WEB Nó là do ngành công nghiệp Internet phát triển và phát triển, nhưng nhiều bộ phận thông minh mang lại LLM đang tái tạo cùng một ý tưởng, chỉ không có ý nghĩa hình thức: JSON hiệp ước thay thế thời tiết mới cho các loại hình giao tiếp, ngôn ngữ tự nhiên thay thế thể chất.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 01 为什么使用多智能体（Why Multi-Agent）
**Time:** ~60 分钟

## 问题(vấn đề)

Các lĩnh vực giao ước về cơ thể thông minh năm 2026 rất bận rộn: MCP hướng đến các công cụ, A2A hướng đến cơ thể thông minh, ACP hướng đến kiểm toán doanh nghiệp, ANP hướng đến sự trung tâm hóa của tin tưởng, NLP hướng đến nội dung ngôn ngữ tự nhiên, còn có CA-MCP 及多个研究提案── mỗi quy định đều tuyên bố có vị trí cơ bản.

Nói thẳng thắn, phần lớn trong số đó đã được tái phát hiện một cây quyết định cụ thể đã có hai mươi năm trước đây. Theo lý thuyết hành vi ngôn ngữ của Austin (được đưa ra năm 1962) và Searle (được đưa ra năm 1969) đề xuất thuyết ngôn ngữ-phản ứng (được đưa ra năm 1993) sẽ trở thành giao thức truyền tải trên mạng (Internet Transfer Protocol).

Khi bạn xem MCP của `tools/call`Khi lưu trữ các bản lưu trữ trên chia sẻ của A2A hoặc CA-MCP, bạn sẽ thấy một ràng buộc của quyết định FIPA 宽松 hơn  JSON bản gốc.

## 概念(Concept)

### 一段话理解言语行为 (trong một đoạn)

Austin lưu ý, một số câu không mô tả thế giới, mà là thay đổi thế giới. 我承诺──我请求──我宣布──他称之为施为话语.

### Hai mươi loại hình của FIPA, phần danh sách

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

完整列表见 `fipa00037.pdf`(FIPA ACL 消息结构)  Cần chú trọng không phải là ghi nhớ, mà là nhận ra rằng mỗi một trong số đó đều đối phó với LLM 协议最终会重新加入一种原语 (Primitive) 

### 标准 FIPA-ACL 消息(Canonical FIPA-ACL message)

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

七个字段承载协议信封 (một đoạn)`content`(Bài phần còn lại chính là nội dung được phát triển lại mỗi lần để bổ sung lại cho JSON  giao thức,

### 两个传统平台(Hai nền tảng di sản)

**JADE**(Java Agent Development Framework, 19992020 年代) từng là thời gian sử dụng nhiều nhất FIPA 兼容运行.

**JACK**(Agent Oriented Software, Commercial Products) 消息之上强调信念-愿望-意图(Tình thức-Tình thức-Thiên tâm, BDI) 推理──形式化程度更高,采用者更少──

Sau khi sử dụng nhiều công nghệ thông minh, cả hai đều đi đến suy giảm.

### FIPA 为何衰落 (Tại sao FIPA bị mất mát)

- **本体开销（Ontology overhead）。**FIPA 要求使用共享本体解析 `content`                                                                                                                                                                                                                                                              
- **无人采用的形式语义（Formal semantics）。**语义语言 (Semantic Language,SL) đã đưa ra các điều kiện giá trị thực nghiêm ngặt, nhưng hầu hết các hệ thống sản xuất sử dụng nội dung theo hình thức tự do, bỏ qua quy định hình thức.
- **工具锁定（Tooling lock-in）。**JADE  chỉ hỗ trợ Java; Jack là sản phẩm thương mại.
- **互联网技术栈胜出。**REST, sau đó là JSON-RPC và gRPC, thay thế phương thức truyền ACL.

### LLM 复兴是轻量版 FIPA(Lời hồi sinh của LLM là FIPA-lite)

So sánh FIPA `request`Với MCP `tools/call`- Có thể là:

```
(request                                {
  :sender  agent1                         "jsonrpc": "2.0",
  :receiver tool-server                   "method":  "tools/call",
  :content "(lookup stock IBM)"           "params":  {"name":"lookup_stock",
  :ontology finance                                   "arguments":{"symbol":"IBM"}},
  :conversation-id c42                    "id": 42
)                                        }
```

Hình ảnh tương tự, ngôn ngữ khác nhau. Cả hai đều mang theo: người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát xuất, người phát, người phát xuất, người phát, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người phát hành, người đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi, người đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi, người đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi đi

Liu 等人 2025                                                                                                                                                                                                                                                             

### 直说这种权衡 ((The trade-off, nói rõ ràng)

**FIPA 提供而现代规范舍弃的内容：**

- 形式语义: có thể chứng minh`inform`Ý nghĩa là người gửi tin tin tin.
- 标准施为类目录: không cần phải tranh luận lại liệu có nên có `cancel`? ──
- Các mô hình giao dịch đã tích lũy trong nhiều thập kỷ, như契约网, đăng ký thông báo, đề nghị được chấp nhận, và có tính chất chính xác được biết đến.

**现代规范提供而 FIPA 没有的内容：**

- Với tất cả các công cụ hiện đại兼容 JSON 原生有效载荷──
- LLM 无需手工编码本体即可理解的自然语言内容──
- Web 技术传输方式(HTTP、SSE、WebSocket)
- 通过实时 MCP `server/discover`Và A2A 智能体卡片(Tài thẻ đại lý)

Sử dụng ý nghĩa lỏng lẻo hơn để thay đổi thành hiện thực dễ dàng hơn.

### 值得移植的交互协议(Các giao thức tương tác đáng được chuyển giao)

FIPA đã cung cấp khoảng 15 loại giao dịch giao dịch. Trong đó ba loại giá trị được sử dụng cho LLM 多智能体系统:

1. **契约网协议（Contract Net Protocol，CNP）。**管理者发出 `cfp`(征集提案);竞标者以`propose`响应; quản lý viên chấp nhận hoặc từ chối.
2. **订阅/通知（Subscribe/Notify）。**订阅者发送 `subscribe`; nhà phát hành trong chủ đề thay đổi `inform`◊ Mỗi sự kiện của năm 2026 đều được áp dụng theo cách này.
3. **条件请求（Request-When）。** điều kiện Y 成立时执行 X──即带前置条件的延迟行动──2026 年对应是持久工作流引擎中的延后任务(阶段 16 · 22 生产扩展)

Mỗi loại đều có thể tự nhiên được hiển thị đến các dòng tin tức hiện đại, HTTP + 轮询 hoặc SSE 流式传输.

### 舍弃本体会破坏什么(Điều gì bị phá vỡ khi bạn bỏ ra ontology)

没有共享本体时,智能体从自然语言内容推断含义──2026年已有记录的故障模式是**语义漂移（Semantic drift）**: 2 người dùng cùng một từ`"customer"`(văn số 1 của bản thân FIPA) sẽ từ chối thông điệp này trong giai đoạn phân tích.

Không sử dụng các biện pháp giảm bớt toàn bộ cơ thể:

- Vì vậy`content`Sử dụng JSON Schema: 在线路边界拒绝结构错误
- 类型化交付物品 (A2A): từ chối sai lầm模态。
- Trong信封中明确施为类型: Ngay cả khi nội dung là ngôn ngữ tự nhiên,意图也不会含糊.

### 2026 年规范与言语行为传统的映射(Các thông số kỹ thuật năm 2026, được lập bản đồ theo di sản nói chuyện-giá trị)

| 现代规范 | FIPA 对应物 | 保留内容 | 舍弃内容 |
|---|---|---|---|
| MCP `tools/call` | `request` | 显式意图、关联标识符 | 形式语义、本体 |
| MCP `resources/read` | `query-ref` | 显式意图、关联标识符 | 形式语义 |
| A2A 任务生命周期 | 契约网 + 条件请求 | 异步生命周期、状态转换 | 形式完备性保证 |
| A2A 流式事件 | 订阅/通知 | 异步推送 | 类型化谓词订阅 |
| CA-MCP 共享上下文 | 黑板（Blackboard，Hayes-Roth 1985） | 多写入者共享内存 | 逻辑一致性模型 |
| NLIP | 自然语言内容 | LLM 原生 | 模式（Schema） |

Từ trên xuống đọc bài viết này, quy tắc là: giữ lại cấu trúc nguyên ngữ, bỏ qua hình thức hóa ràng buộc, để LLM 弥合歧义。

```figure
sw-contract-net
```

## 动手实现(Construit It)

`code/main.py`实现了仅使用标准库的FIPA-ACL 转换器──它编码和编码标准ACL 信封,展示每种MCP / A2A 消息形状如何归结为同样七段──演示会:

- 将五条 MCP 风格和 A2A 风格消息编码为 FIPA-ACL.
- Để FIPA-ACL 解码回现代等价形式.
- Sử dụng `cfp``propose``accept-proposal``reject-proposal`, giữa một quản lý và ba nhà đấu thầu đàm phán thỏa thuận đơn giản hóa hoạt động.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出以并排轨迹显示每条现代消息的2026年 JSON形式与FIPA-ACL形式,然后显示一次契约网竞标的往返转换――同样协议原语在往返中保留,只有语法不同――

## 实际应用( Sử dụng nó)

`outputs/skill-fipa-mapper.md`là một kỹ năng, có thể đọc được bất kỳ quy định của giao thức thông minh và tạo ra FIPA-ACL 映射── trước khi áp dụng giao thức mới, sử dụng nó trả lời:`inform`?

## 交付成果(Ship It)

Không cần phải复兴 FIPA-ACL, mà nên mang lại kiểm tra nó:

- Mỗi câu tin tức của bạn là gì?
- Ứng dụng đáp ứng và hủy có liên kết đối ứng không?
- Có phải xác định nội dung ngôn ngữ(JSON-RPC、 văn bản thuần túy、 cấu trúc hóa kiểu giao hàng)?
- 交互协议 là công dân bình đẳng hay bạn đang bắt đầu thực hiện 契约网?
- Khi hai người thông minh có sự khác biệt về ý nghĩa nội dung, điều gì sẽ xảy ra?

Trước khi bất kỳ thỏa thuận mới nào vào môi trường sản xuất, tất cả các câu hỏi này nên được ghi lại.

## 练习(Các bài tập)

1. 运行 `code/main.py`, quan sát quay trở lại 编码.`tools/call``resources/read`Và A2A  nhiệm vụ tạo ra các đối tác nào của FIPA 施为类型──
2. Vì vậy, sự tăng trưởng của`cancel`施为类型,让管理员撤回任务在竞标期间.`cancel`Giải quyết những tình huống cố định mà không thể giải quyết được bằng cách cố gắng lại?
3. 阅读 FIPA ACL 消息结构(http://www.fipa.org/specs/fipa00037/）第4.14.3 节── chọn một loại 施为类型, mô tả JSON-RPC hiện đại của nó đối với đối tượng──
4. 阅读 Liu等人的 arXiv:2505.02279──分别列出 MCP、A2A、ACP、ANP 保留和舍弃的FIPA 施为类型族──
5. Trong hệ thống của riêng mình`request`施为类型 `content`字段设计最小 JSON-Schema── So với ngôn ngữ tự nhiên, mô hình này cung cấp gì, còn trả giá gì?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Liu 等：智能体互操作协议综述（A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, ANP）](https://arxiv.org/html/2505.02279v1):将现代规范与FIPA 传统相联系的 2025 年权威综述
- [FIPA ACL 消息结构规范（FIPA ACL Message Structure Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/)Khung cấp:
- [FIPA 通信行为库规范（FIPA Communicative Act Library Specification，fipa00037）](http://www.fipa.org/specs/fipa00037/):完整施为类型目录
- [MCP 规范（MCP specification）2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): 当前无状态工具使用中 `request`- Không.`query-ref`của đối tác
- [A2A 规范（A2A specification）](https://a2a-protocol.org/latest/specification/):现代智能体对等交互中契约网和订阅通知的对应物
