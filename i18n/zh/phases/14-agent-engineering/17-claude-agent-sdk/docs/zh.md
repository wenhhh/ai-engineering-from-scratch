# 库形式的执行框架:子智能体与会话存储

> 可以像库一样导入的执行框架 (如: 运用),提供内置工具,用于上下文隔离的子智能体,子,W3C 追踪传播和会话持久化.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 10（技能库）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 解释人类客户端SDK(原始API) 与Claude AgentSDK(执行框架形式) 的区别.
- 描述子智能体 () 的并行化与上下文隔离作用以及何时使用它们.
- 列出 Python SDK 的会话存储接口`append`,我知道.`load`,我知道.`list_sessions`,我知道.`delete`,我知道.`list_subkeys`说明`--session-mirror`作用的作用.
- 使用标准库实现一个执行框架,包含内置工具,具有隔离下文的子智能体创建,生命周期子和会话存储.

## 问题问题问题

原始LLM API只提供一轮请求和响应――生产智能体还需要工具执行――MCP 服务器、生命周期子、子智能体创建、会话持久化和追踪传播――Claude Agent SDK将这个结构作为库交付:它与Claude Code使用相同的执行框架 () ),并对自定义智能体开放――

## 概念:概念

### 客户端 SDK 与智能体 SDK(客户端 SDK 与代理 SDK)

- **客户端 SDK（Client SDK，`anthropic`）。**原始消息API──循环、工具和状态由你负责──
- **智能体 SDK（Agent SDK，`claude-agent-sdk`）。**内置工具执行、MCP 连接、子、子智能体创建和会话存储──它是克劳德代码循环库的形式──

### 内置工具 (内置工具)

开箱即用地提供10种多种工具,包括文件读写,Shell,grep,glob,网页获取等.

### 子智能体(子)

人类文档说明了两种用途:

1. **并行化（Parallelization）。**并发行独立工作. 为这20个模块,一个一个找出测试文件可分成20个并行智能体任务.
2. **上下文隔离（Context isolation）。**子智能体使用各自的上下文窗口,结果只返回编排器,保留编排器的上下文预算.

 Python SDK 近期增加了`list_subagents()`,我知道.`get_subagent_messages()`为了读取智能体的对话记录.

### 会话存储 (会话存储)

协议与TypeScript对齐:

- `append(session_id, message)`加入一轮消息.
- `load(session_id)`恢复对话.
- `list_sessions()`现在,我会说.
- `delete(session_id)`删除会话,并级联删除子智能体会话.
- `list_subkeys(session_id)`列出子智能体键子

`--session-mirror`通过CLI标志,在对话记录流式中产生时将其镜像转移到外部文件中,以便调试.

### 子(子)

可注册的生命周期子:

- `PreToolUse`,我知道.`PostToolUse`关或审计工具调用.
- `SessionStart`,我知道.`SessionEnd`始化与清理
- `UserPromptSubmit`模型看到用户输入之前处理该输入.
- `PreCompact`经历:在上下文缩写之前运行.
- `Stop`智能体退出时清理.
- `Notification`通过旁路发送通知.

通过子添加横切行为,

### 追踪上下文

调用方当前活跃的OTel 跨度通过W3C 追踪上下文头传播到CLI 子进程――整个多进程执行过程在后端呈现为同一条追踪――

### 克劳德管理代理

托管替代方案 测试版请求头`managed-agents-2026-04-01`支持长时间的不同工作,内置提示词缓存和内置压缩,以部分控制权换取托管基础设施.

### 模式的失效点 (如果这个模式出现错误)

- **子智能体过量创建（Subagent over-spawn）。**为100个小任务创建100个智能体,开销占据主导.应转换为批量处理.
- **钩子膨胀（Hook creep）。**每个团队都增加子,启动时间随着激增.
- **会话膨胀（Session bloat）。**总体积积增长,总体积积增长.`list_sessions`与过期策略.

```figure
ae-subagent-isolation
```

## 动手实现(建立它)

`code/main.py`使用标准库实现了SDK的基本形式:

- `Tool`,我知道.`ToolRegistry`内置`read_file`,我知道.`write_file`,我知道.`list_dir`,我知道.
- `Subagent`现在,我们已经开始了.
- `SessionStore`列出,删除,列出子键.
- `Hooks`其他:`pre_tool_use`,我知道.`post_tool_use`,我知道.`session_start`,我知道.`session_end`,我知道.
- 演示:主智能体并行创建3个相互隔离的子智能体,汇总结果并持久化会话――

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪展示子智能体的上下文隔离(编排器上下文大小保持有界) 子执行和会话持久化――

## 实际应用 (使用它)

- **Claude Agent SDK**适合克劳德的目的,希望采用克劳德法规执行框架的形式.
- **Claude Managed Agents**适合托管的长时间异步工作.
- **OpenAI Agents SDK**面向OpenAI的主人的同类产品.
- **LangGraph + 自定义工具**适合更希望采用图式状态机的情况.

## 交付成果(发送它)

`outputs/skill-claude-agent-scaffold.md`为Claude Agent SDK 应用构建骨架,包含子智能体、子、会话存储、MCP 服务器挂载和W3C 追踪传播──

## 练习(练习)

1. 添加子智能体创建器,将 20 个任务分批处理,每批并行运行 5 个子智能体――与每个任务创建一个子智能体相比,测量编排器上下文大小――
2. 实现`PreToolUse`子,对`write_file`调用限速:每会话每分钟 5 次.
3. 接入`list_subkeys`染子智能体树.深层嵌套是什么样子?
4. 将实验程序移植到真实.`claude-agent-sdk`字符串 包――工具注册有什么变化?
5. 阅读Claude管理代理 文档. 在什么情况下会从自托管转换到托管?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体 SDK（Agent SDK） | “库形式的 Claude Code” | 执行框架（Harness）的组成：工具、MCP、钩子、子智能体和会话存储 |
| 子智能体（Subagent） | “子代理” | 独立上下文、独立预算；结果逐层返回 |
| 会话存储（Session store） | “对话数据库” | 持久化、加载、列出、删除对话轮次，并级联处理子智能体 |
| 钩子（Hook） | “生命周期回调” | 覆盖工具前后、会话、提示词提交、压缩及停止 |
| W3C 追踪上下文（W3C trace context） | “跨进程追踪” | 父跨度传播到 CLI 子进程 |
| Managed Agents | “托管执行框架（Harness）” | 由 Anthropic 托管的长时间异步工作 |
| `--session-mirror` | “对话记录镜像” | 将流式产生的会话轮次写入外部文件 |
| MCP 服务器（MCP server） | “工具接口” | 挂载到智能体的外部工具或资源来源 |

## 延伸阅读(进一步阅读)

- [Claude Agent SDK 概览](https://platform.claude.com/docs/en/agent-sdk/overview)克劳德代码的库形式
- [Anthropic《使用 Claude Agent SDK 构建智能体》（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk)生产模式
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)托管替代方案
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)应对方案
