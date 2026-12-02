# 共享记忆与黑板模式(Tình hình nhớ và bảng màu chung)

> 2026 năm nhiều hệ thống thông minh tồn tại hai cách:**消息池（Message pool）**, như AutoGen GroupChat, MetaGPT, người dùng thấy thông tin của người dùng;**带订阅的黑板（Blackboard with subscription）**, như Context-Aware MCP、Matrix, Smart Body**记忆投毒（Memory poisoning）**Một cơ thể thông minh có thể nhận ra sự thật, các cơ thể thông minh khác có thể nhận ra sự thật đã được chứng minh, tỷ lệ xác thực dần giảm, khó hơn so với sự sụp đổ ngay lập tức.

**Type:** Learn + Build
**Languages:** Python (stdlib, `threading`), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(vấn đề)

Nhiều cơ thể thông minh cần chia sẻ thực tế vị trí. Thông điệp toàn diện là một chương trình trực tiếp, nhưng lại phát triển lại trạng thái chia sẻ với bản sao bổ sung.

Một người thông minh đã viết ảo ảnh vào trạng thái chia sẻ, tất cả những người đọc nó sẽ viết ảo ảnh thực tế. Khi con người phát hiện ra, chuỗi suy luận đã đi sâu vào năm bước, vì đó là thứ ba được viết sớm nhất.

Đây là một trong những kỷ niệm khác về các gia đình bị cố tật, và cũng là cấu trúc: thiếu nguồn gốc theo dõi và bất kỳ thiết kế ký ức chia sẻ nào của những người chứng minh không thể viết, cuối cùng cũng sẽ xuất hiện.

## 概念(Concept)

### 两种主要拓(Hai topology chính)

**完整消息池（Full message pool）。**Mỗi thiết bị thông minh đọc toàn bộ tin tức, AutoGen GroupChat 和 MetaGPT sử dụng cách này.

```
agent-A ──写入──▶ ┌────────────────┐ ◀──读取── agent-D
                  │ 消息池         │
agent-B ──写入──▶ │                │ ◀──读取── agent-E
                  │（全局日志）    │
agent-C ──写入──▶ └────────────────┘ ◀──读取── agent-F
```

**带订阅的黑板（Blackboard with subscription）。**智能体声明感兴趣 主题, tầng dưới chỉ đường từ các thông tin liên quan. CA-MCP(arXiv:2601.11595) 和 Matrix 去中心化框架(arXiv:2511.21686) áp dụng nó.

```
                  ┌─ 主题: prices ───┐
agent-A ──发布──▶ │                  │ ──▶ agent-D（已订阅）
                  ├─ 主题: orders ───┤
agent-B ──发布──▶ │                  │ ──▶ agent-E（已订阅）
                  ├─ 主题: alerts ───┤
agent-C ──发布──▶ │                  │ ──▶ agent-F（已订阅）
                  └──────────────────┘
```

### 各自何时占优 (Khi mỗi người thắng)

- 智能体少 ((< 10) 、异构、对话时域短时,**完整消息池**占优――所有人看到一切时,分析谁说什么很简单――
- 智能体很多、角色同质但实例众多(群体) 、对话长时间运行时,**黑板**占优──路由节省词元成本、减少上下文污染──

生产系统常混用: tầng trên lập kế hoạch tầng với bể nhỏ hoàn chỉnh, tầng dưới nhân viên tầng với tấm đen.

### Một ghi nhớ đầu độc trong một kịch bản)

三个智能体研究任务: A là người kiểm tra, B là người rút ngắn, C là người phân tích.

1. A 获取页面,写入共享状态:研究报告准确率提升 42%──
2. 页面 thực tế nói 提升 4.2% ──A 幻觉出小数点错误──
3. B 读取共享状态后写: báo cáo准确率 tăng đáng kể 42%
4. C 读取共享状态后写:建议采用,42% 提升具有变性──
5. Báo cáo cuối cùng trích dẫn 42% số chưa từng có.

Không có sự sụp đổ của một thể thông minh, không có thất bại trong các bài kiểm tra, hệ thống đã làm việc.

### Tại sao là vấn đề cấu trúc (Why is this structural)

没有共享状态,A 的幻觉留在A 上下文中,下游重新获取或推导,可能发现错误――朴素共享状态让A 的上下文成为所有者的上下文,把幻觉变成事实――

 vấn đề không phải là trạng thái chia sẻ, mà là**没有来源追踪、没有独立验证者的共享状态**❖ Ba biện pháp có thể giảm thiểu:

1. **每次写入记录来源（Provenance）。**Mỗi bài ghi nhớ giữ lại ai đã viết, khi nào đã viết, trong những lời khuyên nào đã viết, cũng như khi sử dụng để trích dẫn nguồn gốc.
2. **写入版本化并仅追加。**纠正 là thay thế các mục mới của hồ sơ cũ, chứ không phải là bản cập nhật, các quỹ đạo kiểm toán có thể được giữ lại.
3. **至少保留一个不能写共享状态的智能体。**Chỉ đọc kiểm chứng viên rút ra mục tiêu, lấy lại nguồn gốc, ghi nhận không nhất trí. Nó vẫn sẽ đọc thông tin, do đó có thể bị sai lầm mục tiêu, nhưng nó sẽ đối phó với nguồn gốc gốc gốc kiểm chứng và không thể viết vào, do đó nó quyết định sẽ không bao giờ đưa thực tế bị ma túy ngược lại trạng thái chia sẻ.

### 黑板先例(Tội lệ bảng đen, Hayes-Roth 1985)

黑板模式比 LLM 智能体早四十年──Hayes-Roth(1985,控制的黑板架构)描述专职知识源(Knowledge Source)观察全局黑板、贡献局部解并触发其他知识源──2026年黑板(CA-MCP、Matrix)

### 投影与完整视图(Tình chiếu so với toàn bộ hình ảnh)

纯黑板给每个订阅者同样的主题范围投影.**逐智能体投影（Per-agent projection）**: 为角色定制视图──LangGraph 状态归约器是2026年典型实现, hàm归约将全局状态折叠成角色切片──

逐智能体投影扩展更远, nhưng cần mô hình, nếu không thì mỗi智能体提示词都在重新拼临时投影──

### 写争用模式(Tài-đối tượng mô hình)

Nhiều người cùng lúc viết là vấn đề phát triển, không chỉ là vấn đề LLM. Có ba mô hình hiệu quả:

- **串行写入者（Sequential writer，单生产者）。**Tất cả các bài viết được viết qua một bộ kết hợp thông minh, đơn giản nhưng có chai.
- **带版本的乐观并发（Optimistic concurrency）。**Mỗi bài đăng có phiên bản, phiên bản không viết thất bại并重试, là kỹ thuật cơ sở dữ liệu cổ điển.
- **主题分区（Topic partitioning）。**Không có chủ đề khác nhau, không có tranh chấp chủ đề khác nhau, nhưng cần thiết kế phân vùng biên giới.

Nhiều người trong số 2026 năm khung tình nguyện, vì LLM 调用足够慢, tranh chấp hiếm gặp, không có tác động rõ ràng.

### Không viết chứng minh người (The unwritable verifier)

Các biện pháp giảm thiểu quan trọng nhất là chỉ cho người đọc chứng minh.

- 验证人与团队共享状态,读取黑板或消息池──
- 验证人 không có trạng thái chia sẻ viết句柄, chỉ có thể viết độc lập 验证通道。
- 验证者独立获取写入引用的来源,标记分歧──
- 验证人输出路由给人类或独立决策智能体,绝不反回池.

没有隔离,验证输遇成为池中新条目,受污染的池污染验证人,验证人再污染验证结果──

```figure
swarm-blackboard
```

## 动手实现(Construit It)

`code/main.py`Sử dụng Python để thực hiện hai loại phát triển, đơn giản hóa tấn công ma túy và ba loại giảm thiểu.

- `MessagePool`:可完整读取的线程安全仅添日志──
- `Blackboard`: chủ đề: Key control phát hành/đơn vị, hỗ trợ cho mỗi người
- `ProvenanceEntry`Mỗi lần viết vào ghi chép (tác giả, dấu thời gian, prompt_hash, nguồn_uri)
- `PoisoningScenario`: 三智能体研究任务,A 幻觉出小数点错误,印最终报告──
- `Verifier`: tái nhận nguồn gốc ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓   ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓  ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓     ✓ ✓ ✓

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- 运行 1(无验证者): 42% 幻觉传播到最终报告──
- 运行 2(有验证人): 验证人标记不一致,池标为旗,最终报告包含撤回声明。

## 实际应用( Sử dụng nó)

`outputs/skill-memory-auditor.md`审计多智能体共享记忆设计的来源追踪、版本管理、验证者隔离──新架构投产前运行──

## 交付成果(Ship It)

任何共享记忆设计都应:

- Mỗi lần viết vào tài liệu nguồn:`(writer, timestamp, prompt_hash, tool_calls_cited, source_uri)`
- 日志仅追加──纠正是引用被取代记录的新条目──
- Ít nhất triển khai một cơ thể thông minh có nguồn truy cập độc lập có khả năng chỉ được chứng minh.
- 验证输出走独立通道, không quay lại chia sẻ池.
- 记录替代性写入占比,上升是幻觉模式的早期证据──

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận运行 1 传播幻觉,运行 2 发现它.
2. 增加第二幻觉:B 编编数据集大小──验证者应发现两者,无需专门为任何一个调校──
3. Sẽ hoàn chỉnh được thay đổi theo`prices``summaries``analyses`Chủ đề phân vùng của Blackboard. Chủ đề phân vùng làm cho những gì gây ra ma túy khó khăn hơn, những gì không giúp?
4. 阅读 Hayes-Roth(1985,控制的黑板架构), tìm ra hai loại không được thảo luận  Hệ thống năm 2026 có thể được hưởng lợi từ chế độ kiểm soát
5. 阅读 CA-MCP(arXiv:2601.11595),把共享上下文存储映射到 `code/main.py`Trong MessagePool hoặc Blackboard 类──CA-MCP 额外增加哪些原语?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 消息池（Message pool） | “共享聊天历史” | 所有智能体读取的仅追加日志，完全透明，扩展差。 |
| 黑板（Blackboard） | “共享工作区” | 主题键控发布/订阅，订阅相关主题，扩展更远。 |
| 来源追踪（Provenance） | “谁写了什么” | 每次写入的元数据：写者、时间戳、提示词、来源。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 一个错误进入共享状态，下游当成事实。 |
| 仅追加（Append-only） | “不原地更新” | 纠正用新条目取代旧条目，保留审计轨迹。 |
| 不可写验证者（Unwritable verifier） | “独立审计员” | 重新获取来源并标记不一致的只读智能体。 |
| 投影（Projection） | “限域视图” | 从全局状态计算的逐智能体视图，LangGraph 归约器是典型。 |
| 知识源（Knowledge Source） | “专职智能体” | Hayes-Roth 1985 年对黑板参与者的称呼。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, kỷ niệm gây nghiện là sự cố cố nhất trí
- [CA-MCP：上下文感知多服务器 MCP（Context-Aware Multi-Server MCP）](https://arxiv.org/abs/2601.11595): coord MCP 服务器的共享上下文存储
- [Matrix：去中心化多智能体框架（decentralized multi-agent framework）](https://arxiv.org/abs/2511.21686): không trung tâm biên tập viên
- [LangGraph 状态与归约器（state and reducers）](https://docs.langchain.com/oss/python/langgraph/workflows-agents): sản xuất trong mỗi thể năng
- [Anthropic：如何构建多智能体研究系统（How we built our multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system): nguồn gốc và chứng chỉ của Bộ sản xuất
