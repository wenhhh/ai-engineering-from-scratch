# 智能体的参与者模型:异步消息与带类型运行时(代理人演员模型 异步消息和类型运行时间)

> 将智能体视为参与者 (将智能体视为参与者) 演员:异步消息交换、事件驱动处理器、故障隔离和自然并发──AutoGen v0.4 ((微软研究,2025年1月) 围绕这个模型重新设计智能体编排;该框架现处于维护模式,微软代理框架,2025年10月公开预览) 是其生产继任者──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 12（工作流模式，Workflow Patterns）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 描述参与者模型 (演员模型):智能体即参与者,消息是唯一的进程间通信 (IPC) 方式,每个参与者单独隔离故障――
- 描述AutoGen v0.4的三个API层:核心,代理聊天,扩展以及各自的用途.
- 解释为什么将信息传递与处理解,可以提供故障隔离和自然并发.
- 使用Python 标准库实现参与者运行时,并将双智能体代码评审流程迁移到它上.

## 问题问题问题

大多数智能体框架是同步的:一个智能体生产,另一个消费,都在调用中.

根据AutoGen v0.4的答案,参与者模型――每个智能体都是拥有私有收件箱的参与者――信息是唯一的交互方式,运行时将交付与处理解――故障隔离到单个参与者,并发是原生能力,分布式部署只是一种转载方式――

## 概念:概念

### 参与者(演员)

参与者拥有:

- 没有任何直接访问的外部.
- 收件箱,即消息队列.
- 处理器:`receive(message) -> effects`效果可以是回复发送给其他参与者创建新参与者更新状态停止自动──

两个参与者不能共享内存,只能发送消息.

### 三个API层 (三层API)

机器人将接口分为三层:

1. **Core。**底层参与者框架,包含`AgentRuntime`,我知道.`Agent`,我知道.`Message`,我知道.`Topic`异步消息交换,事件驱动.
2. **AgentChat。**任务驱动的高层API,替代 v0.2 的可交谈的代理.`AssistantAgent`,我知道.`UserProxyAgent`,我知道.`RoundRobinGroupChat`,我知道.`SelectorGroupChat`,我知道.
3. **Extensions。**集成层,包括OpenAI、人类、蓝色、工具和记忆──

### 为什么解重要?

在 v0.2 模型中调用`agent_a.chat(agent_b)`在4.0中,`send(agent_b, msg)`运行后将消息放入代理_b的收件箱后立即返回,运行后发送.

- **故障隔离（Fault isolation）。**智能体B 崩不会使智能体A 崩;运行时捕获B 处理器的失败,再决定如何处理,如记录、重试、送入死信队列──
- **自然并发（Natural concurrency）。**其他参与者也开始处理各自的收件箱.
- **适合分布式（Distribution-ready）。**不管参与者在同一过程中还是在另一台主机上,收件箱+传输都是相同的抽象.

### 拓(拓)

- **RoundRobinGroupChat。**智能体按固定顺序轮流执行.
- **SelectorGroupChat。**选择器智能体根据对话上下文决定下一位执行者──
- **Magentic-One。**面向网页浏览 代码执行 文件处理参考多智能体团队,建立在 AgentChat 之上.

### 可观测性 (可观测性)

内置 支持. 每条消息输出一个跨度,工具调用按照2026年 OTel GenAI 语义约定(第 23 课) 携带`gen_ai.*`属性

### 状态:维护模式(状态:维护模式)

2026年初,AutoGen v0.7.x 已经稳定,可用于研究和原型――微软将重点转向生产后产品的开发. 微软代理框架――后者于2025年10月1日公开预览,1.0正式发布. GA原计划在2026年第一季度末――AutoGen模式可直接转移到后产品,参与者模型是能够长期沿用的核心思想――

```figure
actor-mailbox
```

## 动手实现(建立它)

`code/main.py`实现标准库参与者运行时:

- `Message`带类型载荷,包含`sender`,我知道.`recipient`,我知道.`topic`,我知道.`body`,我知道.
- `Actor`带`receive(message, runtime)`抽象类型
- `Runtime`包含共享队列,递交,故障隔离事件循环.
- 双参与者演示:`ReviewerAgent`评审代码,`ChecklistAgent`运行检查清单;两者交换消息直到达成共识.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示消息传递,一个参与者出现模拟故障,另一个不崩,以及双方收到共同结论.

## 实际应用 (使用它)

- **AutoGen v0.4/v0.7**基本的研究,原型和多智能体模式.
- **Microsoft Agent Framework**产业管理者,2025年10月公开预览; 在更新的API中使用相同参与者模型思想──
- **LangGraph 群体拓扑（Swarm topology）**通过共享工具交接实现类似模式.
- **自定义参与者运行时（Custom actor runtime）**需要特定传输时,如NATS、RabbitMQ、gRPC──

## 交付成果(发送它)

`outputs/skill-actor-runtime.md`为确定多智能任务,生成最小参与者运行时和团队模板,可选的圆或选择器.

## 练习(练习)

1. 添加死信队列(死字母队列,DLQ):处理器抛出异常时,将失败消息暂存,供人工检查.玩具示例中命中DLQ的频率是多少?
2. 实现`SelectorGroupChat`根据对话状态选择谁处理下一条消息──
3. 添加分布式传输:使用JSON-over-HTTP 服务器替换进程内队列,使参与者可以在不同的进程中运行.
4. 为每条消息接入 OTel 跨度,或无操作替代实现.`gen_ai.agent.name`,我知道.`gen_ai.operation.name`,我知道.
5. 阅读AutoGen v0.4 架构文章.将玩具实现迁移到真实.`autogen_core`您忽略了生产重要内容中的哪些内容?

## 关键术语(关键条款)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 参与者（Actor） | “智能体” | 私有状态 + 收件箱 + 处理器，没有共享内存 |
| 消息（Message） | “事件” | 带类型载荷，是参与者唯一交互方式 |
| 收件箱（Inbox） | “邮箱” | 每参与者的待处理消息队列 |
| 运行时（Runtime） | “智能体宿主” | 路由消息并隔离故障的事件循环 |
| 主题（Topic） | “通道” | 参与者间命名的发布订阅路由 |
| 故障隔离（Fault isolation） | “让它崩溃” | 单个参与者失败不会使其他参与者崩溃 |
| RoundRobinGroupChat | “固定轮转团队” | 智能体按顺序轮流执行 |
| SelectorGroupChat | “上下文路由团队” | 选择器决定下一位执行者 |
| Magentic-One | “参考团队” | 面向网页、代码、文件的多智能体团队 |

## 延伸阅读(进一步阅读)

- [AutoGen v0.4，Microsoft Research](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/)设计新设计文章
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)图形态的替代方案
- [OpenTelemetry GenAI 语义约定（Semantic conventions）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)汽车输出跨度
