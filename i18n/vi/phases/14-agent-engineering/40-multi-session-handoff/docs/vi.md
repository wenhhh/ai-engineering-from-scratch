# 多会话交接(Multi-Sessions Handoff)

> Cuộc họp sắp kết thúc, công việc sẽ không kết thúc. Cuộc họp sắp kết thúc.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 识别每份交接包必需的七段――
- Từ thợ sản phẩm tạo vật liệu giao tiếp, không viết bằng tay
- Sẽ cắt một bản tóm tắt lớn để phù hợp với các kết nối.
- Hãy để lần tiếp theo của cuộc họp động tác đầu tiên có tính xác định.

## 问题(Vấn đề)

Cuộc nói chuyện kết thúc. Người thông minh nói: "Được rồi, chúng ta đã tiến bộ". Cuộc nói chuyện tiếp theo mở ra, người thông minh hỏi: "Điều gì đã được làm lần sau?"

糟糕交互成本, sẽ trả lại trong mỗi cuộc họp trong nhiệm vụ tồn tại. Giải pháp là tự động tạo gói giao tiếp khi cuộc họp kết thúc: thay đổi gì, làm gì thay đổi gì, cố gắng gì, thất bại gì, còn gì, làm gì lần sau đó.

## 概念(The Concept)

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### Mỗi giao tiếp chứa bảy đoạn (bảy trường mỗi giao dịch mang theo)

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`才是关键字段──其他内容都有但缺少`next_action`Trong tài liệu, là báo cáo trạng thái, không liên lạc.

### 交接通过生成,而非手写(Tác phẩm được tạo ra, không phải viết)

Văn bản giao tiếp dễ bị bỏ qua khi bận rộn. Người tạo đọc sản phẩm và xuất ra.

### 两种形式:人类可读与机器可读 (Hai hình thức: người đọc và máy đọc)

Nhân công `handoff.md`, Next một bộ máy thông minh tải `handoff.json` Cả hai đều đến từ cùng một nguồn sản phẩm若不一致,以 JSON 为准

### 反日志裁剪(Feedback log trimming)

完整的 `feedback_record.jsonl`Có thể có hàng trăm bài đăng. Chuyến đi chỉ giữ lại K 条 cuối cùng, cũng như tất cả các bài viết không phải là Zero退出.

### 留下干净状态 (để không bị làm sạch)

交接描述工作,干净状态使工作恢复, hai thứ không giống nhau. Nếu cuộc gặp tiếp theo chỉ áp dụng một nửa sự khác biệt, tài liệu tạm thời bị quên xóa, nhiều phân đoạn còn lại, cũng như chưa được thực hiện về việc kiểm tra sai lầm, thì hoàn hảo.`handoff.md`Cũng không có giá trị. Những phút đầu tiên của một bộ máy thông minh tiếp theo sẽ được sử dụng thay vì một bộ máy thu thập dư thừa tiếp theo, chứ không phải xây dựng; chi phí này tích lũy trong mỗi cuộc họp trong thời gian nhiệm vụ tồn tại.

Vì vậy, cuộc họp không kết thúc khi có chức năng, nhưng kết thúc khi máy phát triển có thể nói chung, cuộc họp tiếp theo có thể tin tưởng được kết thúc.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

清理阶段输出列有阻塞项 的 `clean_state.json`;空列表是交接生成器写包前断言的前置条件――基于脏工作树的交接只是转交混乱――两类产品组合:

```figure
wb-handoff-packet
```

## 动手实现(Construit It)

`code/main.py`实现:

-                                                                                                                                                                                                                                                               `WorkbenchSnapshot`
- `generate_handoff(snapshot) -> (markdown, payload)`函数。
- 选器,选取最后 K 条反以及所有非零退出条例──
- 演示运行, 在脚本旁写入 `handoff.md`和 `handoff.json`

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 打印的交接正文, cũng như hai tài liệu trên đĩa.

## 实际生产中的模式(Phương pháp sản xuất trong tự nhiên)

Codex CLI、Claude Code 和 OpenCode sử dụng các phương pháp nén khác nhau; cấu trúc kết nối được xây dựng trên ba người.

**压缩策略各异，交接包的结构定义（Schema）不变。**POST /v1/câu trả lời/công cục  quay lại dịch vụ端不透明 AES 数据块(OpenAI 模型的快速路径); 返回方案是将本地交接摘要作为`_summary`Người dùng đóng vai trò thêm.Code Claude đạt 95% khi thực hiện 5 giai đoạn dần thu nhỏ.OpenCode 根据时间隐藏消息,并生成包含五个标题的 LLM 摘要.

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开下一个── Hermes Issue #20372(2026 年 4 月) 陈述是正确的: khi sưng đất nguyên thủy bắt đầu giảm chất lượng,智能体应写精简交接、结束会话,再在全新上下文中恢复──交接包让转换成本降低──误做法是持续压缩直到质量崩;解决办法是预留预算,尽早妥交交――

**每个分支和主题只保留一份当前交接。**Nhiều hệ thống thông minh phối hợp do tình trạng sụp đổ qua thời gian kết nối, hơn là do mô hình xấu xuất nhiều hơn.`branch``last_known_good_commit`和取值为 `active | superseded | archived`của `status`过时交接归档; chỉ có hiện tại交接驱动下一次会话.

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**Cáo cáo, trong văn bản dưới đây ngân sách 5075%  khi kết thúc cuộc họp, hiệu quả tốt hơn so với 95% .

## 实际应用( Sử dụng nó)

生产模式:

- **会话结束钩子（Session-end Hook）。**Người dùng đóng cửa, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động, hoạt động`outputs/handoff/<session_id>/`
- **PR 模板。**Tỷ lệ của máy phát triển cũng có thể được sử dụng như một văn bản PR chính thức.
- **跨智能体交接（Cross-agent Handoff）。**Sử dụng một sản phẩm (Claude Code) xây dựng, sử dụng lại một sản phẩm khác (Codex) tiếp tục.

交接包体积小、结构规整、生产成本低──节省成本随每次会议累积──

## 交付成果(Ship It)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器、运行它的会议结束子,以及下一个智能体在启动时读取的 `handoff.json`结构定义(Schema)。

## 练习(Các bài tập)

1. 添加 `assumptions_to_validate`字段,列出构建者记录过但审查者评分不高于 1 的每项假设──
2. Đối với thất bại và thông qua vận hành sử dụng các cách cắt cắt khác nhau phản摘要剪裁方式──解释这种不对称──
3. 加入给人工问题列表问题进入交接包而不是聊天消息的门是什么?
4. 让生成器等:运行两次生成相同交接包──哪些内容必须稳定才能成立?
5. 添加 下一次会话前置条件部分,逐一列出行动前必须加载的产品──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/ phản hồi/compact 与本地回退
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) CLAUDE.md + HANDOVER.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) phân bố hệ thống quan điểm
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499) Codex CLI 中面向交接的提示词
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
