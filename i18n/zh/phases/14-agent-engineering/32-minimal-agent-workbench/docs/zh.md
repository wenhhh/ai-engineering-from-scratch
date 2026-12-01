# 最小智能体工作台 ((最小代理工作台)

> 最小有用工作台由三个文件组成:根指令路由器,状态文件,任务板.其他所有东西都叠加在上面.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 31（有能力的模型为什么仍然失败）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 定义构成可行工作台的最小三文件.
- 解释简短根路由器为什么优于冗长单体`AGENTS.md`,我知道.
- 构建智能体每轮可读,结束时可写的状态文件.
- 构建不依赖聊天历史,可跨会话保留工作的任务板.

## 问题问题问题

团队的数量在3000行`AGENTS.md`建工作台,并宣告完成――模型加载后忽略无法概括的部分,过去缺失的工作台支能力 (工作台表面) 仍未补充,失败也照旧发生――

你需要反过来做. 小根文件只在相关时将智能体路由到深层文件.

文件,各个职位. 每个都足够机器可读,以便后发展成真实系统.

## 概念:概念

```mermaid
flowchart LR
  Agent[智能体循环] --> Router[AGENTS.md]
  Router --> State[agent_state.json]
  Router --> Board[task_board.json]
  State --> Agent
  Board --> Agent
```

### 作为一个路由器,不是手册(AGENTS.md是一个路由器,不是手册)

很好`AGENTS.md`很短,将智能体指向:

- 状态文件:你在哪里
- 任务板:还剩什么
- 深层规则:位于`docs/agent-rules.md`,我知道.
- 验证命令:如何知道工作有效.

长手册会被忽视,短路由器会被遵循.

### 代理_状态.json 是权威记录系统(代理_状态.json 是记录系统)

状态包含活跃任务 ID、改动文件、所作假设、阻塞和下一步动作──智能体每轮阅读它,下次会话也阅读它,而不是重置聊天──

状态文件,因为聊天历史不可靠. 会话会结束,对话会被切断,状态文件会保留.

### 任务板.json 是队列(任务板.json 是队列)

任务板承载所有任务,状态为 `todo | in_progress | done | blocked`◎状态为空时,智能体从这个队列中拉取工作;你想知道智能体是否按计划推进时,也查看这个队列.

任务板中的任务有ID、目标、负责人(`builder`,我知道.`reviewer`或`human`任务板的设计是小规模的:超过一屏时,是规划出问题,不是任务板出问题.

### 三个文件是下限,不是上限(三个文件是地板,不是天花板)

后续课程增加了契约的范围,反运营器,验证门禁,审查员清单和交接包.

```figure
wb-three-files
```

## 动手实现(建立它)

`code/main.py`将最小工作台写入空仓库,演示智能体单轮执行:

1. 读取`agent_state.json`,我知道.
2. 状态为空时,从 `task_board.json`领取下个任务.
3. 修改范围内的文件.
4. 写回更新状态.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本在自己旁边创建`workdir/`写入三个文件,运行一轮并打印差异.

## 实际应用 (使用它)

产品中,同样出现了三个文件,名称不同:

- **Claude Code：** `AGENTS.md`或`CLAUDE.md`作为路由器,`.claude/state.json`式存储保存状态,子承担任务板作用──
- **Codex / Cursor：**工作区规则作为路由器,会话记忆作为状态,聊天侧的排队任务作为任务板――
- **自定义 Python 智能体：**这就是你刚写的文件.

名称会变,结构不变――

## 真实生产模式 (在野外的生产模式)

在最小工作台上叠加了三种模式,才能适应真实单体仓库――它们彼此独立,只选择仓库实际需要――

**嵌套 `AGENTS.md`，最近者优先。**开放AI主要仓库分布在88个`AGENTS.md`文件,每个子组件,一个――Codex、Cursor、Claude Code、Copilot 都从工作文件到仓库根目录遍历,拼接沿途找到的每一个 文件`AGENTS.md`△子目录文件扩展根文件──Codex 增加 `AGENTS.override.md`为了替代而不是扩展;该覆盖机制仅限于Codex,跨工具工作应避免──增量代码的测量最值得关注:最好的`AGENTS.md`带来相当于从海库升级到Opus的质量升级;最差的则比完全没有文件更糟.

**看似覆盖全面也必须拒绝的反模式。**冲突指令将让智能体静默地从交互模式转向贪心模式(ICLR 2026 AMBIG-SWE:解决率从48.8% 降至28%);应编号定义优先级,而不是平铺堆叠――没有执行命令的不可验证风格规则,如遵循谷歌Python风格指南,将让智能体编制合规结论;每条风格规则都应配准确的检查命令――先讲风格而不是命令,将埋没验证路径;命令优先,风格最后――面向人而不是智能体写作浪费下文预算;会简洁本身就是功能――

**跨工具符号链接。**单个根文件加符号链接(`ln -s AGENTS.md CLAUDE.md`,我知道.`ln -s AGENTS.md .github/copilot-instructions.md`,我知道.`ln -s AGENTS.md .cursorrules`让每个编码智能体使用相同的事实来源.`nx ai-setup`从一个自动配置为Claude Code、Cursor、Copilot、Gemini、Code、OpenCode 完成此设置──

## 交付成果(发送它)

`outputs/skill-minimal-workbench.md`为任意新仓库生成三文件工作台:适配项目目的`AGENTS.md`路由器带正确键的`agent_state.json`及由目前待办事项初始化`task_board.json`,我知道.

## 练习(练习)

1. 为`agent_state.json`添加`last_run`时间──如果文件超过24小时,除非运维人员确认,否则拒绝运行──
2. 为任务板添加`priority`字段,修改领取器,始终选择最高优先级的`todo`,我知道.
3. 将`task_board.json`迁移到JSON 线条,每个任务一行,使版本控制差异清晰――
4. 编写`lint_workbench.py`现在`AGENTS.md`超过80行或引用不存在文件时失败.
5. 判断失去了三个文件中最大的伤害,并论证.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 路由器（Router） | `AGENTS.md` | 将智能体指向深层文档和文件的简短根文件 |
| 状态文件（State file） | “笔记” | 机器可读的当前位置记录，每轮写入 |
| 任务板（Task board） | “待办清单” | 带状态、负责人、验收标准的 JSON 工作队列 |
| 权威记录系统（System of record） | “事实来源” | 聊天消失后，工作台视为权威的文件 |

## 延伸阅读(进一步阅读)

- [agents.md：开放规范（The open spec）](https://agents.md/)通过Cursor,Codex,Claude Code,Copilot,Gemini,OpenCode,
- [Augment Code《好的 AGENTS.md 相当于模型升级，坏的比没有文档还糟》（A good AGENTS.md is a model upgrade. A bad one is worse than no docs at all）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files)质量提升测量
- [Blake Crosley《AGENTS.md 模式：什么真正改变智能体行为》（AGENTS.md Patterns: What Actually Changes Agent Behavior）](https://blakecrosley.com/blog/agents-md-patterns)实证中什么有效什么无效
- [Datadog Frontend《用 AGENTS.md 引导单体仓库中的 AI 智能体》（Steering AI Agents in Monorepos with AGENTS.md）](https://dev.to/datadog-frontend-dev/steering-ai-agents-in-monorepos-with-agentsmd-13g0)首要的实践
- [Nx 博客《教 AI 智能体如何在单体仓库中工作》（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills)单个来源为6种工具生成配置
- [The Prompt Shelf《AGENTS.md 最佳实践：结构、范围和真实示例》（AGENTS.md Best Practices: Structure, Scope, and Real Examples）](https://thepromptshelf.dev/blog/agents-md-best-practices/)经过审查的章节排序
- [Anthropic，Claude Code 子智能体（Subagents）](https://code.claude.com/docs/en/sub-agents)
- 第14阶段 · 31: 最小方案的解脱失效模式
- 第14阶段 · 34:本课预先介绍的持久状态结构定义(方案)
