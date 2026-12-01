# 智能体工作台工程:有能力的模型为什么仍然失败(代理工作台工程:为什么有能力的模型仍然失败)

> 只有一个强有能力的模型还不够.可靠的智能体需要工作台.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 26（失效模式）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 区分模型能力与执行可靠性.
- 列出决定智能体能否交付的七项工作台支能力
- 在小型仓库任务上,对比仅提示词运行与工作台引导运行.
- 产出失效模式报告将每项缺失的支能力映射到它造成的症状.

## 问题问题问题

你将前沿模型放进真实仓库,要求增加入口验证. 它打开了四个文件,写出看似合理的代码,宣告成功并停止. 你运行测试,两个失败. 它还动了一个与校验无关的文件.

模型不是不懂字符,而是不懂这个工作. 它不知道什么算完成.

这不是模型缺陷,而是工作台缺陷.

## 概念:概念

工作台是模型执行任务时处的操作环境,具有七支能力:

| 支撑能力 | 承载内容 | 缺失时的失败 |
|---------|-----------------|----------------------|
| 指令（Instructions） | 启动规则、禁止动作、完成定义 | 智能体猜测交付意味着什么 |
| 状态（State） | 当前任务、改动文件、阻塞、下一步动作 | 每个会话从零开始 |
| 范围（Scope） | 允许文件、禁止文件、验收标准 | 修改蔓延到无关代码 |
| 反馈（Feedback） | 将真实命令输出送回循环 | 智能体收到 400 仍宣告成功 |
| 验证（Verification） | 测试、代码检查、冒烟运行、范围检查 | “看起来不错”就进入 main |
| 审查（Review） | 不同角色的第二轮检查 | 构建者自己评判工作是否合格 |
| 交接（Handoff） | 改了什么、为什么、还剩什么 | 下个会话重新发现一切 |

工作台独立于模型. 你可以改变模型并保留这些支能力,但不能随意改变支能力也保持可靠性.

```mermaid
flowchart LR
  Task[任务] --> Scope[范围契约]
  Scope --> State[仓库记忆]
  State --> Agent[智能体循环]
  Agent --> Feedback[运行时反馈]
  Feedback --> Verify[验证关卡]
  Verify --> Review[审查者]
  Review --> Handoff[交接]
  Handoff --> State
```

整个循环通过状态文件接,不依赖聊天历史聊天记录可能丢失,仓库才是权威记录系统

### 工作台与提示词工程(工作台与快速工程)

提示词告诉模型本轮要什么,工作台告诉模型如何跨轮次、跨会话做工作──大多数被称为提示词工程问题的智能体失败,实际是工作台失败──

### 工作台与框架 (工作台与框架)

框架提供运行时,如LangGraph、AutoGen、Agents SDK──工作台在运行时给智能体提供工作场所──两者都需要──本小专题讨论后者──

### 从基本构件推理而非厂商分类 (从原始的推理,而不是从供应商的分类)

当前关于执行框架工程 (?? 运用工程) 的文章很多──阿迪奥斯曼,OpenAI,人类,长链,马丁·福勒,蒙戈DB,人层,增长代码,思维工作,行程实验室 精选列表,以及持续出现的中等和黑客新闻文章,都在讨论它──它们对执行框架的边界,范围和词汇都有看法──我们不必选择边缘──七个支能力是用户体验层;每个工作台底下,都是支可靠后端的同一组分布式系统的基本构建──

暂时取消智能体标签――智能体运行是跨时间,进程和机器的计算――要使其可靠,就需要任何生产系统所需的基本组成部分――

| 基本构件 | 它是什么 | 为智能体承载什么 |
|-----------|------------|------------------------------|
| 函数（Function） | 带类型的处理程序，尽可能保持纯函数，拥有自身输入与输出 | 工具调用、规则检查、验证步骤、模型调用 |
| 工作者（Worker） | 拥有一个或多个函数及生命周期的长期进程 | 构建者、审查者、验证者、MCP 服务器 |
| 触发器（Trigger） | 调用函数的事件源 | 智能体循环节拍、HTTP 请求、队列消息、定时任务、文件变化、钩子 |
| 运行时（Runtime） | 决定什么在哪里运行，以及超时和资源限制的边界 | Claude Code 进程、LangGraph 运行时、工作者容器 |
| HTTP / RPC | 调用方与工作者之间的通信线路 | 工具调用协议、MCP 请求、模型 API |
| 队列（Queue） | 触发器与工作者之间的持久缓冲，提供背压、重试、幂等性 | 任务板、反馈日志、审查收件箱 |
| 会话持久化（Session persistence） | 在崩溃、重启、模型切换后保留的状态 | `agent_state.json`、检查点、键值存储、仓库本身 |
| 授权策略（Authorization policy） | 谁能在何种范围内调用什么函数 | 允许/禁止文件、审批边界、MCP 能力列表 |

现在将将七项工作台支能力 (工作台表面) 映射到这些基本构件中.

- **指令**规则是检查函数――路由器`AGENTS.md`) 是运行时启动的策略.
- **状态**文件、键值存储或数据库都可以;重要的是持久化语义,而不是存储后端.
- **范围**允许/禁止的通配模式是访问控制列表 (ACL),需要审批构建权限格 (Permission lattice) 👇
- **反馈**写入队列调用日志. 每次调用都是持久的记录.
- **验证**对于输入具有确定性.任务关闭时触发.失败时拒绝放行.
- **审查**独立工作者,仅有阅读权,仅有写入权,仅有审查报告权.
- **交接**会议结束触发器发射持久记录,下个会议启动触发器阅读它.

智能体循环本身就是工作者:消费用户消息、工具结果、计时器节拍等事件,调用模型及模型中选中的工具等函数,写入状态和反记录,发出验证、审查、交接触发送信号──它的结构与普通作业处理器相同.

### 将流行模式译回基本构件 (图案流通,转换为原始)

每种流行执行框架模式都归结为以下八种基本构件.

| 厂商或社区模式 | 实际是什么 |
|------------------------------|--------------------|
| Ralph Loop（Claude Code、Codex、agentic_harness 书籍）：智能体尝试提前停止时，将原始意图重新注入新上下文窗口 | 将任务以干净上下文重新入队的触发器；会话持久化将目标向前传递 |
| 计划 / 执行 / 验证（PEV） | 三个工作者各担任一个角色，通过状态与阶段间队列通信 |
| 执行框架与计算分离（OpenAI Agents SDK，2026 年 4 月）：分离控制平面与执行平面 | 重述控制平面 / 数据平面；该概念比智能体标签早几十年 |
| Open Agent Passport（OAP，2026 年 3 月）：执行前按声明式策略签名并审计每次工具调用 | 动作前工作者执行授权策略，并附带签名审计队列 |
| 指引与传感器（Guides and Sensors，Birgitta Böckeler / Thoughtworks）：前馈规则与反馈可观测性 | 授权策略、验证函数、可观测性追踪 |
| 五阶段渐进压缩（Claude Code 逆向工程，2026 年 4 月） | 像定时任务一样作用于会话持久化的状态管理工作者，使其保持在预算内 |
| 钩子 / 中间件（LangChain、Claude Code）：拦截模型和工具调用 | 包裹运行时调用路径的触发器与函数 |
| 渐进披露的 Markdown 技能（Anthropic、Flue） | 函数注册表，函数元数据按需及时加载到上下文 |
| 沙箱智能体（Codex、Sandcastle、Vercel Sandbox） | 计算平面：文件系统、网络、生命周期隔离的运行时 |
| MCP 服务器 | 通过稳定 RPC 暴露函数的工作者，以能力列表作为授权 |

标签是已知名的分布式系统基本构件,重新赋予新的名称.

### 证据究竟说明什么?

执行框架重于模型的主张如今有数字支持.值得了解,因为这也是反对更聪明的模型的唯一诚实论据.

- 终端台2.0:同一个模型,仅改变执行框架,就使编码智能体从前30名之外升至第5名(长链,智能体执行框架剖析,机器人运用器的解剖) ⋅
- 翻译:删除智能体80%的工具,成功率从80%升至100%
- 哈维:仅优化执行框架,法律智能体准确率就翻倍以上
- 88%的企业AI智能体项目未能进入生产.
- 根据下文条件,WebAgent从4050%下降到10%以下,主要由无限循环和目标丢失造成.

结论不是执行框架永远胜出──模型确实随着时间的吸收而成的执行框架技巧──结论是,今天承担关键作用的工程在模型周围,而不是模型内部;承担这些作用的基本组成部分,就是所有生产系统总是需要的那些──

### 厂商文章止步于何处(供应商写作停留在哪里)

这部分不必是客气.

- 长链智能体执行框架剖析(代理运用器的解剖) 理核心执行框架组件:提示词,工具,子,沙箱,编排,记忆,技能,子智能体以及运行时循环──但没有指出队列,作为部署单元工作者,触发语义,作为独立关注点的会话持久化或授权策略. 它将执行框架视为配置对象,而不是部署的系统──
- 艾迪奥斯曼尼智能体执行框架工程(代理器工程) 给出`Agent = Model + Harness`和棘轮模式,但没有说明执行框架由什么构成.
- 关于这些支能力的讨论最深入,但仍在自身运行时内.
- 机器人_harness 书籍将执行框架视为配置对象(Jaymin West智能体工程,Agentic Engineering,第6章),其中最有力的句子之一是执行框架是智能体系统的主要安全边界;;这只是一种说法重述授权策略;;
- 黑客新闻 讨论不断回到同一点.2026年4月智能体执行框架应该在沙箱外(代理带属于沙箱外) 主张,执行框架应更像置于一切之外.根据上下文和用户授权访问的虚拟机监控器──这仍然将授权策略作为独立平面.

无需反对任何文章,也能看到缺点:它们在写一个既有系统的用户体验描述,我们则在构建系统.`AGENTS.md`也没有缺失队列.

因此,在其他地方听到执行框架工程时,应将其转化为基本构件.提示词和规则是策略和函数,脚手架是运行时,护是授权加验证,子是触发器,记忆是会话持久化,拉尔夫环是重新加入队伍,子智能体是工作者,沙箱是计算平面.词汇会面变化,工程不会工作.台面向智能体的用户体验;能够接受下一轮的厂商概念重塑的执行框架,则是正确连接的函数,工作者,触发器,运行时间,队列,持久化和策略.

```figure
wb-seven-surfaces
```

## 动手实现(建立它)

`code/main.py`对于同一微型仓库任务运行两次:先仅用提示词,再连接七支能力――同一模型、同一任务――脚本统计失败运行中缺失支能力,并打印失效模式报告――

仓库任务刻意保持小规模:为单文件快速API 式处理器添加输入试验,并写一个通过试验.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:两次运行的并排日志、汇总仅提示词运行的 `failure_modes.json`工作台运行的判定结果.

智能体是微型规则,重点在于支能力而不是模型. 在本小专题的余课中,你将每项支能力重建成真正可重复的产品.

## 实际应用 (使用它)

现实中已经有工作台支能力的三个地方,即使没有人这样称呼:

- **Claude Code、Codex、Cursor。** `AGENTS.md`和 `CLAUDE.md`是指令支能力;斜命令是范围;子是验证.
- **LangGraph、OpenAI Agents SDK。**检查点和会话存储是状态支能力,交接就是交接支能力──
- **真实仓库的 CI。**测试、代码检查和类型检查是验证;PR 模板是交接;CODEOWNERS是审查──

工作台工程就是明确这些支能力,并使其可重复使用,而不是让每个团队重新发现它们.

## 交付成果(发送它)

`outputs/skill-workbench-audit.md`是可移植技能,审计现有仓库的七个工作台支能力,报告缺失,部分具备或健康状态.

## 练习(练习)

1. 选择已运行的智能体的仓库,为7支能力从0(缺失) 到2(健康) 评分.
2. 扩展`main.py`让仅仅提示词运行也产生虚假的成功宣传.
3. 为了增加自己的产品的第八支能力,说明为什么它不能归纳到现有七支.
4. 另一个会见的智能体,重新运行脚本.
5. 将第14阶段 · 26个行业常见失效模式映射到七支能力.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台（Workbench） | “配置环境” | 模型周围经过工程设计、使工作可靠的支撑能力 |
| 支撑能力（Surface） | “文档”或“脚本” | 智能体每轮读写的、具名且机器可读的输入 |
| 权威记录系统（System of record） | “笔记” | 聊天历史消失后，智能体视为事实来源的文件 |
| 完成定义（Definition of done） | “验收” | 有文件依据、客观且智能体无法伪造的清单 |
| 工作台审计（Workbench audit） | “仓库就绪检查” | 工作开始前检查七项支撑能力，标记缺失部分 |

## 延伸阅读(进一步阅读)

在使用之前,将每个概念转化为基本组成部分:函数,工作者,触发器,运行时,HTTP/RPC,队列,持久化,策略.

厂商视角:

- [Addy Osmani《智能体执行框架工程》（Agent Harness Engineering）](https://addyosmani.com/blog/agent-harness-engineering/)其他:`Agent = Model + Harness`与棘轮模式,基础设施论述较薄
- [LangChain《智能体执行框架剖析》（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/)核心执行框架组件 提示词,工具,子,编排,沙箱,记忆,技能,子智能体,运行时;遗漏队列,部署和授权
- [OpenAI《执行框架工程：在智能体优先世界中利用 Codex》（Harness engineering: leveraging Codex in an agent-first world）](https://openai.com/index/harness-engineering/)团队对运行时周围支能力的看法
- [OpenAI《展开 Codex 智能体循环》（Unrolling the Codex agent loop）](https://openai.com/index/unrolling-the-codex-agent-loop/)将智能体循环归结为围绕函数调用`while`
- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)特定运行时中的长周期支能力
- [Anthropic《长时间应用开发的执行框架设计》（Harness design for long-running application development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)应用设计笔记
- [LangChain Deep Agents 执行框架能力](https://docs.langchain.com/oss/python/deepagents/harness)运行时配置接口

含可用细节的实践文章:

- [Martin Fowler / Birgitta Böckeler《编码智能体用户的执行框架工程》（Harness engineering for coding agent users）](https://martinfowler.com/articles/harness-engineering.html)导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演: 导演:
- [HumanLayer《技能问题：编码智能体执行框架工程》（Skill Issue: Harness Engineering for Coding Agents）](https://www.humanlayer.dev/blog/skill-issue-harness-engineering-for-coding-agents)没有模型问题,而是配置问题
- [MongoDB《智能体执行框架：为什么 LLM 是智能体系统中最小的部分》（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system)证据包括Vercel从80%到100%的哈维准确率翻倍 终端位从前30名外到前5名
- [Augment Code《AI 编码智能体的执行框架工程》（Harness Engineering for AI Coding Agents）](https://www.augmentcode.com/guides/harness-engineering-ai-coding-agents)首要的讲解
- [Sequoia 播客，Harrison Chase 谈长周期智能体上下文工程（Context Engineering Long-Horizon Agents）](https://sequoiacap.com/podcast/context-engineering-our-way-to-long-horizon-agents-langchains-harrison-chase/)运行时问题重重模型问题

书籍、论文和参考实现:

- [Jaymin West《智能体工程》第 6 章：执行框架（Agentic Engineering — Chapter 6: Harnesses）](https://www.jayminwest.com/agentic-engineering-book/6-harnesses)书籍级讨论将执行框架视为主要安全边界
- [preprints.org《语言智能体执行框架工程》（Harness Engineering for Language Agents，2026 年 3 月）](https://www.preprints.org/manuscript/202603.1756)控制,自主性,运行时的学术表述
- [walkinglabs/awesome-harness-engineering](https://github.com/walkinglabs/awesome-harness-engineering)包含下文,评估,可观测性,编排的精选阅读列表
- [ai-boost/awesome-harness-engineering](https://github.com/ai-boost/awesome-harness-engineering)其他精选列表,包括工具,评估,记忆,MCP,权限
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness)个人智能体的开放执行框架

值得阅读分歧而非共识的黑客新闻 讨论:

- [HN：长时间运行智能体的有效执行框架（Effective harnesses for long-running agents）](https://news.ycombinator.com/item?id=46081704)
- [HN：一下午改善 15 个 LLM 的编码表现，只改变执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596)
- [HN：智能体执行框架应在沙箱之外（The agent harness belongs outside the sandbox）](https://news.ycombinator.com/item?id=47990675)的主张将授权作为独立平面

本课程内部交叉引用:

- 第14阶段 · 23:开放电气技术 约定,传感器文献指向可观测性层
- 第14阶段 · 26: 七项支能力设计用于解决失效模式目录
- 第14阶段 · 27: 授权策略基本构件上的提示词注入防御
- 第14阶段 · 29:生产运行时(队列、事件、定时任务),即本课程的基本组成部分在部署中的落点
