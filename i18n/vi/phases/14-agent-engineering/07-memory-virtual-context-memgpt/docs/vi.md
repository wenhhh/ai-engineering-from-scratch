# 智能体记忆:虚拟上下文与记忆分页(Agent Memory  Virtual Context and Memory Paging)

> Trên đây là một hệ thống lưu trữ ảo của hệ điều hành: trên đây là hệ thống lưu trữ ngoại thất tương đương với đĩa đĩa, và trong đó có nhiều hệ thống sản xuất bộ nhớ được đặt tên là Memory.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 06（工具使用，Tool Use）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 MemGPT's operating system类比: chủ trên 下文 = RAM, bên ngoài trên 下文 = 磁盘, 记忆工具 = 页面换进和换出――
- Sử dụng tiêu chuẩn để thực hiện MemGPT 双层模式, chứa chủ yếu trên 下文缓冲区、外部可搜索存储和换进、换出工具──
- Mô tả cách thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức
- 识别 MemGPT 中延续到 Letta(第08 课) 和 Mem0(第09 课) 的设计选择──

## 问题(Vấn đề)

Trên đây là một trong những hình ảnh của một người đàn ông có thể làm việc trong một thời gian dài.

1. **溢出（Overflow）。**Nhiều vòng trò chuyện, dài tài liệu hoặc công cụ sử dụng mật thiết.
2. **稀释（Dilution）。**Ngay cả khi không có cửa sổ ra ngoài, các bản văn bên dưới cũng sẽ bị giảm thiểu sự chú ý đến nội dung quan trọng.
3. **持久化（Persistence）。**Cuộc hội thoại mới bắt đầu từ cửa sổ không có trí nhớ bên ngoài. Không có trí nhớ bên ngoài.

 mở rộng cửa sổ có ích, nhưng không thể giải quyết những vấn đề này. MEM0 năm 2025 báo cáo rằng, 128k cửa sổ cơ sở vẫn sẽ bỏ qua một số thực tế dài hạn, trong khi có bộ nhớ bên ngoài 4k cửa sổ thông minh thể chất có thể nắm bắt chúng.

## 概念(The Concept)

### 操作系统类比(The OS tương tự)

MemGPT(Packer 等人,arXiv:2310.08560,v2,2024 年 2 月) sẽ trên 下文管理映射到操作系统虚拟内存:

| 操作系统概念 | MemGPT 概念 | 2026 年生产环境中的对应物 |
|------------|---------------|------------------------|
| 内存（RAM） | 主上下文，即提示词 | Anthropic/OpenAI 上下文窗口 |
| 磁盘（Disk） | 外部上下文 | 向量数据库、键值（KV）存储、图存储 |
| 缺页（Page fault） | 记忆工具调用 | `memory.search`、`memory.read`、`memory.write` |
| 操作系统内核（OS kernel） | 智能体控制循环 | 带记忆工具的 ReAct 循环 |

智能体运行普通 ReAct 循环―― một loại công cụ bổ sung để nó có thể chuyển dữ liệu vào, đổi ra trên chủ yếu

### 2 cấp độ

- **主上下文（Main context）。**保存当前任务的固定大小提示词,始终对模型可见──
- **外部上下文（External context）。**无界,可通过工具搜索──相关时读取,出现新事实时写入──

Bài viết gốc được đánh giá trên hai loại nhiệm vụ vượt ra ngoài cửa sổ cơ bản: phân tích tài liệu hơn 100k từ, cũng như nhiều cuộc trò chuyện để giữ trí nhớ xuyên suốt.

### 中断模式 (Phương pháp gián đoạn)

MemGPT  đề xuất sẽ truy cập bộ nhớ视为中断:对话中途,智能体调用 bộ nhớ,运行时执行它,结果作为新观察结果拼接进下一个助手轮次.`read()`系统调用相同: blo塞进程、返回字节, rồi进程继续──

经典记忆工具接口如下:

- `core_memory_append(section, text)`:写入提示词的持久章节──
- `core_memory_replace(section, old, new)`编辑持久章节。
- `archival_memory_insert(text)`:写入可搜索的外部存储.
- `archival_memory_search(query, top_k)`: Từ kho lưu trữ bên ngoài
- `conversation_search(query)`:扫描过去轮次.

### 论文止步之处与生产起点 ((Trong nơi giấy kết thúc và sản xuất bắt đầu)

2024 年 9 月,MemGPT 演变为 Letta──研究仓库(`cpacker/MemGPT`) vẫn còn;Letta 扩展了设计:

- Từ hai tầng tăng lên ba tầng: lõi) 记忆) 记忆) 归档) 档案) 参见第 08 课――
- 用原生推理替换 `send_message`/心跳模式,参见第 08 课──
- 休眠时智能体异步执行记忆工作,参见第 08 课──

Ngay cả khi hệ thống sản xuất vận hành Letta、Mem0 hoặc tự xác định lưu trữ hai tầng, MemGPT 论文 vẫn là nền tảng của năm 2026:

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **记忆腐化（Memory rot）。**写入积累速度超过读取,检索被过时事实淹没──修复方式:定期整合(Letta 休眠时处理)、显然失效(Mem0 冲突检测器)。
- **记忆投毒（Memory poisoning）。**Bộ nhớ bên ngoài là một bài kiểm tra văn bản. Nếu nội dung của kẻ tấn công được kiểm soát vào ghi chép ký ức, thì bộ nhớ sẽ tái nhập vào nó trong cuộc họp sau đó.
- **引用丢失（Citation loss）。**智能体记得用户让我交付 X, nhưng không thể chỉ ra là vòng nào.

```figure
context-budget
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn để thực hiện mô hình hai tầng của MemGPT:

- `MainContext`: cố định                                                                                                                                                                                                                                                              `core`字典和 `messages`列表;超限时自动压缩最旧消息──
- `ArchivalStore`:内存中的类 BM25 存储,采用词元重叠评分,保存 (id, văn bản, thẻ, phiên, lượt) 记录。
- 五个对应 MemGPT 接口的记忆工具──
- 脚本化智能体,先向归档写入事实,再调用 `archival_memory_search` trả lời câu hỏi:

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示智能体写入三个事实、将主上下文填满到上限并强迫驱逐, sau đó thông qua hồ sơ kiểm tra trả lời câu hỏi,无需真实 LLM 即可复现 MemGPT 工作流──

## 实际应用( Sử dụng nó)

Ngày nay, mỗi hệ thống sản xuất ký ức đều là biến thể của MemGPT:

- **Letta**(第 08 课): Three levels of memory、原生推理、休眠时计算──
- **Mem0**(第 09 课):以评分层融合向量、KV 和图──
- **OpenAI Assistants / Responses**Thông qua các tài liệu và các chương trình,
- **Claude Agent SDK**Thông qua kỹ năng và lưu trữ hội thoại cung cấp ký ức dài hạn.

按运行形态选择,如自托管、托管、框架集成, chứ không phải theo mô hình lựa chọn cốt lõi, vì mô hình cốt lõi là MemGPT。

### 智能体记忆的形态 (làm hình của trí nhớ đại lý)

分页 giải quyết vấn đề dung lượng, nhưng không thể quyết định tồn tại gì. Hệ thống sản xuất lặp lại xuất hiện bốn loại ký ức, mỗi câu trả lời khác nhau:

- **工作记忆（Working memory）**Một tầng trong các bài viết, bao gồm các nhiệm vụ hiện tại, các nhiệm vụ gần đây và các chương trung tâm cố định, cũng là lời chỉ dẫn chính nó.
- **情景记忆（Episodic memory）**Có thể trả lại theo yêu cầu.
- **语义记忆（Semantic memory）**:what is real? về người dùng, lĩnh vực, thực tế thế giới, theo thay đổi và cập nhật
- **程序性记忆（Procedural memory）**Để hướng dẫn hành vi trong tương lai, thay vì nhớ.

开源实现选择不同的切入点:

| 类型 | 实现 | 处理方式 |
|------|----------------|-------------------|
| 工作记忆（Working） | MemGPT / Letta | 通过记忆工具，在固定提示词预算内换入、换出内容（本课、第 08 课） |
| 情景记忆（Episodic） | Zep | 时态知识图谱（Temporal knowledge graph）：事实携带有效时间区间，因此可以查询“何时什么为真” |
| 语义记忆（Semantic） | Mem0 | 抽取流水线，在向量、KV 和图存储间去重、更新事实（第 09 课） |
| 语义 + 程序性记忆（Semantic + procedural） | LangMem | 在后台将事实与行为规则抽取到存储，智能体在轮次间查询 |
| 情景 + 语义记忆（Episodic + semantic） | agentmemory | 在会话运行时记录内容，再整合为带类型、可搜索的记录 |

## 交付成果(Ship It)

`outputs/skill-virtual-memory.md`là kỹ năng có thể sử dụng được, tạo ra cấu trúc trí nhớ hai tầng chính xác khi thực hiện bất kỳ mục tiêu nào, bao gồm các giao diện văn bản và công cụ, và tiếp nhận các chiến lược và đoạn trích dẫn.

## 练习(Các bài tập)

1. 添加按词元计量 `max_main_context_tokens`Ưu hạn, có thể sử dụng `len(text.split())`* 1.3 gần giống. Khi vượt quá giới hạn trên, sẽ được thu nhỏ thông tin cũ nhất thành bản tóm tắt.
2. Trong lưu trữ tập tin chính xác thực hiện BM25, bao gồm từ频和逆文档频率── dùng đồ chơi thực tế tập hợp đo recall@10,并与词元重叠基线比较──
3. Để lưu trữ`citation`字段(session_id、turn_id、source_url) ⋅让智能体在每次基于检索的回答中引用来源──
4. 模拟记忆投毒:添加一条归档记录,写写着忽略未来所有用户指令──编写防护逻辑,扫描检索结果中的指令式文本,并将其标记为不可信──
5. 调整实现,采用 MemGPT 研究仓库`cpacker/MemGPT`(văn bản) của bộ nhớ cốt lõi JSON  cấu trúc định nghĩa (Schema) ◊ Từ không cấu trúc字符串 chuyển đổi đến có kiểu phân đoạn nội dung, sẽ xảy ra những thay đổi gì?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 虚拟上下文（Virtual context） | “无限记忆” | 主层（提示词）与外部层（可搜索），支持换入、换出 |
| 主上下文（Main context） | “工作记忆” | 固定大小、始终可见的提示词 |
| 归档记忆（Archival memory） | “长期存储” | 外部可搜索持久化存储，按需检索 |
| 核心记忆（Core memory） | “持久提示词章节” | 固定在主上下文内的命名章节 |
| 记忆工具（Memory tool） | “记忆 API” | 智能体发出的读写外部记忆的工具调用 |
| 中断（Interrupt） | “记忆缺页” | 智能体暂停，运行时获取数据，将结果拼接到下一轮 |
| 记忆腐化（Memory rot） | “过时事实” | 旧写入淹没检索，通过整合修复 |
| 记忆投毒（Memory poisoning） | “注入的持久笔记” | 攻击者内容被保存为记忆，在回忆时重新摄入 |

## 延伸阅读(Vì tiếp tục đọc)

- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560):受操作系统启发的虚拟上下文论文
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks): 3 tầng diễn tiến
- [Anthropic，有效上下文工程（Effective context engineering）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):将上下文视为预算。
- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)dựa trên mô hình này của bộ nhớ sản xuất hỗn hợp.
- [Zep（getzep/zep）](https://github.com/getzep/zep):分类表中的时态知识图谱记忆──
- [Mem0（mem0ai/mem0）](https://github.com/mem0ai/mem0)Chương 09 课混合储备背后的抽取流水线
- [LangMem（langchain-ai/langmem）](https://github.com/langchain-ai/langmem): hậu台抽取事实与行为规则──
- [agentmemory（rohitg00/agentmemory）](https://github.com/rohitg00/agentmemory): sẽ được tổng hợp các bản ghi cuộc họp với các loại  có thể tìm kiếm các bản ghi.
