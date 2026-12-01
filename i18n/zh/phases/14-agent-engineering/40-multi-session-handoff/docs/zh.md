# 多会话交接(多次会议交换)

> 会议即将结束,工作却不会. 交接包把智能体工作一个小时,变成了下一次会议的第一分钟,就能产生.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 34（仓库记忆），阶段 14 · 38（验证），阶段 14 · 39（审查者）
**Time:** 约 50 分钟

## 学习目标 (学习目标)

- 识别每份交接包必需的七段段.
- 从工作台产品生成交接材料,不手写说明.
- 为了适合交往的摘要,将大型反日志剪切.
- 让下一次会话的第一个动作具有确定性.

## 问题问题问题

会话结束了.智能体说好,我们取得了进展. 下一次会话开启,下一次智能体问下次做了什么? 前一个智能体的回答已经消失了.

糟糕的交互成本,会在任务持续期间每次会议中重复支付.解决方案是交互包自动生成的,在会议结束时:改变了什么,为什么改变了什么,尝试了什么,失败了什么,还剩什么,下次做什么.

## 概念:概念

```mermaid
flowchart LR
  State[agent_state.json] --> Generator[generate_handoff.py]
  Verdict[verification_report.json] --> Generator
  Review[review_report.json] --> Generator
  Feedback[feedback_record.jsonl] --> Generator
  Generator --> Handoff[handoff.md + handoff.json]
  Handoff --> Next[下一次会话]
```

### 每份交接包含七个字段 ((每张交付都带有七个字段)

| 字段 | 回答的问题 |
|-------|---------------------|
| `summary` | 用一段话说明完成了什么 |
| `changed_files` | 一眼看清差异 |
| `commands_run` | 实际执行了什么 |
| `failed_attempts` | 尝试过什么，为什么没成功 |
| `open_risks` | 下次会话可能遇到什么问题，严重度如何 |
| `next_action` | 下一次会话的第一个具体步骤 |
| `verdict_pointer` | 验证与审查报告的路径 |

`next_action`才是关键字段.`next_action`没有交互.

### 交接通过生成,而非手写(交付生成,不是写)

手写交互在忙碌时容易跳过. 生成器读取工作台产品并输出交互包. 智能体的职责是把工作台留在生成器能够概括的状态,而不是编写摘要.

### 两种形式:人类可读与机器可读 (两种形式:人可读和机器可读)

人工读取`handoff.md`接下来一个智能体加载`handoff.json`△两者来自相同来源的产品.

### 反日志裁剪(反日志剪裁)

完整的`feedback_record.jsonl`可能有数百条记录. 交接包只保留最后的K条,以及所有非零退出条款.

### 留下干净状态 (离开一个干净状态)

交接描述工作,干净状态使工作恢复,两者不同.如果下一次会面只应用一半的差异,智能体忘记清理临时文件,多余分支以及未运行的报错测试,再完美.`handoff.md`另外,下一个智能体的前10分钟将用于取代上一个收拾残留局,而不是构建;这成本在任务持续期间的每次会议中积累.

因此,会议不是在功能可用时结束,而是在工作台处于生成器能够概括的状态下结束. 下一次会议可以信任的状态下结束.清理是独立阶段,在交互前运行;它是一种检查,而不是习惯,因为习惯在忙碌时就会被省略.

| 检查 | 干净意味着 | 不干净会阻止交接的原因 |
|-------|-------------|----------------------|
| 工作树 | 每项变更都已提交，或明确储藏并附备注 | 半应用的差异在下一个智能体看来像有意保留的工作 |
| 临时产物 | 没有遗留 `*.tmp`、草稿目录、调试打印或注释掉的代码块 | 多余文件污染差异和下一个智能体的理解 |
| 测试 | 全绿，或已在 `open_risks` 中点明失败的红色测试 | 未说明的失败会成为下一次会话踩中的陷阱 |
| 功能看板 | `feature_list.json` 状态反映现实（阶段 14 · 36） | 过时看板会引导下一次会话去做已完成工作 |
| 分支 | 位于预期分支，没有分离 HEAD，没有孤立分支 | 错误分支会让下一次会话的首个提交落错位置 |

清理阶段输出列有阻项`clean_state.json`空列表是交接生成器写包前断言的前置条件. 基于脏工作树的交接只是交换混乱.

```figure
wb-handoff-packet
```

## 动手实现(建立它)

`code/main.py`实现:

- 运载器将状态,判断,审查和反汇总到一个`WorkbenchSnapshot`,我知道.
- `generate_handoff(snapshot) -> (markdown, payload)`函数――
- 选器,选取最后的K条反以及所有非零退出条条.
- 演示运行,在脚本旁写入`handoff.md`和 `handoff.json`,我知道.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:印的交接正文,以及磁盘上的两个文件.

## 实际生产中的模式 (自然生产模式)

编程CLI、Claude Code 和 OpenCode 各种采用不同的压缩方式;结构化交接包建立在三者之上.

**压缩策略各异，交接包的结构定义（Schema）不变。**复返方案是将本地交接摘要作为`_summary`用户角色消息追加. Claude Code 在上下文中达到95% 时执行五阶段渐进缩缩. 开放代码 根据时间隐藏消息,并生成包含五个标题的 LLM摘要.

**新会话交接不是压缩（Compaction）。**压缩延长会话;交接妥善关闭当前会话并开下一个──赫尔梅斯号#20372(2026年4月) 的表述是正确的:原地压缩开始降质量时,智能体应写精简交接、结束会话,再在全新上下文中恢复──交接包让转换成本降低──错误做法是持续压缩直到质量崩;解决办法是预留预算,尽早妥善交接──

**每个分支和主题只保留一份当前交接。**多智能体协调因过往交互而崩的情况而比糟糕模型输出更多――总包含`branch`,我知道.`last_known_good_commit`和取值为`active | superseded | archived`的`status`过时交接归档;只有当前交接驱动下一次会话.

**在上下文预算达到 50–75% 前收尾，而非耗尽时。**报告显示,在上下文预算5075% 结束会话时,效果比95% 更好.

## 实际应用 (使用它)

生产模式:

- **会话结束钩子（Session-end Hook）。**用户关闭聊天时,运行时触发器.`outputs/handoff/<session_id>/`,我知道.
- **PR 模板。**审查员无需再打开五份文件即可阅读.
- **跨智能体交接（Cross-agent Handoff）。**用一个产品 (Claude Code) 构建,再用另一个 (Codex) 继续――交接包是通用语言――

交接包体积小、结构规整、生产成本低――节省成本随每次会议积累――

## 交付成果(发送它)

`outputs/skill-handoff-generator.md`产出适应项目产品路径的生成器,运行它的会议结束子,以及下一个智能体在启动时读取的`handoff.json`结构定义 (结构定义)

## 练习(练习)

1. 添加`assumptions_to_validate`字段,列出构建者记录过,但审查者评分不高于1个假设.
2. 对于失败与通过运行采用不同的反摘要剪裁方式.
3. 加入给人工问题列表 问题进入交往包而不是聊天消息门是什么?
4. 让生成器等:运行两次生成相同交接包.
5. 添加 下一次会话前置条件部分,逐一列出行动前必须加载的产品

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 交接包（Handoff Packet） | “会话摘要” | 包含七个字段、同时具备 Markdown 与 JSON 形式的生成产物 |
| 下一步动作（Next Action） | “先做什么” | 启动下一次会话的一个具体步骤 |
| 反馈裁剪（Feedback Trim） | “日志摘要” | 最后 K 条记录，以及所有非零退出记录 |
| 状态报告（Status Report） | “我们做了什么” | 缺少 `next_action` 的文档；有用，但不是交接 |
| 判定指针（Verdict Pointer） | “凭据” | 指向验证与审查报告的路径，用于追溯 |

## 延伸阅读(进一步阅读)

- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [OpenAI Agents SDK 交接（Handoffs）](https://openai.github.io/openai-agents-python/handoffs/)
- [Codex Blog：Codex CLI 上下文压缩：架构、配置与长会话管理（Codex CLI Context Compaction: Architecture, Configuration, Managing Long Sessions）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/) POST /v1/回复/复合与本地回退
- [Justin3go：卸下沉重记忆，Codex、Claude Code、OpenCode 中的上下文压缩（Shedding Heavy Memories: Context Compaction in Codex, Claude Code, OpenCode）](https://justin3go.com/en/posts/2026/04/09-context-compaction-in-codex-claude-code-and-opencode) 三家产品压缩方式比较
- [JD Hodges：Claude 交接提示词，如何跨会话保留上下文（Claude Handoff Prompt: How to Keep Context Across Sessions，2026）](https://www.jdhodges.com/blog/ai-session-handoffs-keep-context-across-conversations/) 云端.md + 汉德沃尔.md,5075% 上下文预算
- [Mervin Praison：管理多智能体编程会话交接，在新上下文中保持连续性（Managing Handoffs in Multi-Agent Coding Sessions: Fresh Context Without Losing Continuity）](https://mer.vin/2026/04/managing-handoffs-in-multi-agent-coding-sessions-fresh-context-without-losing-continuity/) 分布式系统视角
- [Hermes Issue #20372：压缩变得危险时自动交接到新会话（Automatic Fresh-session Handoff）](https://github.com/NousResearch/hermes-agent/issues/20372)
- [Hermes Issue #499：上下文压缩质量改进（Context Compaction Quality Overhaul）](https://github.com/NousResearch/hermes-agent/issues/499)                                                                                                                                                                                                                                                              
- [Microsoft Agent Framework：压缩（Compaction）](https://learn.microsoft.com/en-us/agent-framework/agents/conversations/compaction)
- [OpenCode：上下文管理与压缩（Context Management and Compaction）](https://deepwiki.com/sst/opencode/2.4-context-management-and-compaction)
- [LangChain：智能体上下文工程（Context Engineering for Agents）](https://www.langchain.com/blog/context-engineering-for-agents)
- 阶段 14 · 34  生成器读取的状态文件
- 阶段 14 · 38  交接包指向的验证判定
- 阶段 14 · 39  纳入交接包的审查报告
