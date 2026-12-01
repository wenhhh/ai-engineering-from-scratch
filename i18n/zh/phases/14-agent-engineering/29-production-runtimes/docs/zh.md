# 生产运行时:队列、事件与定时任务(生产运行时间:队列,事件, Cron)

> 生产智能体运行在六种形式:请求响应,流式,持久执行,队列后台,事件驱动,定时运行,先选形态,再选框架,每种形式都不开观测性.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 13（LangGraph），第 14 阶段 · 22（语音）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 列出6种生产运行时形态,并为每种匹配框架或产品模式.
- 解释持久执行 (长图) 为什么长周期任务很重要?
- 描述事件驱动运行时及Claude管理代理的适用场景──
- 解释为什么可观测性是智能体不可缺少的多步骤基础.

## 问题问题问题

生产智能体会遇到木星 笔记本难以暴露故障:第37步网络超时"",用户在语音通话中途挂"",定时任务因机器重启而终止"",后台工作者内存耗尽"",运行时形态决定哪些失败可以恢复"",

## 概念:概念

### 要求响应

- 同步 HTTP,用户等待完成.
- 仅适用于短任务,<30秒.
- 技术:Agno(Python + FastAPI)、Mastra(TypeScript + Express/Hono/Fastify/Koa)。
- 可观测性:标准 HTTP 访问日志与OTel 跨度

### 流式(流流)

- 通过SSE或WebSocket逐步输出.
- 果版将扩展到语音和视频的WebRTC (第22课) 方面.
- 技术:任意支持流式输出框架,加上能处理SSE/WS的前端.
- 可观测性:逐块计时、首词元延迟、尾延迟──

### 持久执行 (持久执行)

- 通过检查,自动恢复.
- 参与者模型将失败分离到单个智能体 (第14课)
- 语言的核心差异化能力 (第13课)
- 步骤数量未知且恢复成本高时不可缺少――

### 队列式 / 后台 (基于队列 / 背景)

- 作业进入队列,工作者领取,通过Webhook或发布订阅返回结果.
- 根据人类计算机使用公告,每个任务可能有数十到数百步.
- 技术:Celery(Python)、BullMQ(Node)、SQS + Lambda(AWS)、自定义实现──
- 可观测性:队列深度,逐作业延迟分布,死信队列,DLQ大小.

### 事件驱动(事件驱动)

- 智能体订阅触发条件:新邮件、PR 创建、定时任务触发。
- 克劳德管理代理人 开箱即用地覆盖此场景 ((第17课)
- 工作流程的确定性.
- 可观测性:触发来源、事件到启动的延迟、智能体延迟──

### 定时运行 (计划)

- 周期运行的 Cron 式智能体──
- 让失败的夜间运行在下次触发时继续.
- 技术:Kubernetes CronJob + 持久框架;托管服务如Render cron、Vercel cron──

### 2026年部署模式 (部署模式)

- **CrewAI Flows**事件驱动生产
- **Agno**无状态: 快API 服务 Python 微服务。
- **Mastra**通过 Express、Hono、Fastify、Koa 服务器适配器嵌入式
- **Pipecat Cloud / LiveKit Cloud**其他类型: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语音: 语
- **Claude Managed Agents**长时间的工作.

### 可观测性是必要的基础 (可观测性是承载性的)

没有OpenTelemetry GenAI 跨度(第23课) 和Langfuse/Phoenix/Opik 后端(第24课),就无法调试在第40步失败的多步骤智能体――在生产中这不是可选项――它决定你是快速调试,还是增加日志后从头重放──

### 生产运行时的失效点 (生产运行时间失败的地方)

- **形态选择错误（Wrong shape choice）。**为5分钟任务选择请求响应.用户会断开连接,工作者不断积压,重试进一步加重负担.
- **没有死信队列（No DLQ）。**队列工作者没有死信机制,失败作业就消失了.
- **不透明的后台工作（Opaque background work）。**后台智能体运行却没有追踪,直到用户报告才知道失败.
- **跳过持久状态（Skipping durable state）。**任何超过30秒的运行成本都需要持续执行.

```figure
wb-runtime-shapes
```

## 动手实现(建立它)

`code/main.py`是标准库多形态演示:

- 请求响应端点,使用普通函数――
- 流式处理器,使用生成器──
- 带死信队列的队列式工作者──
- 事件触发器注册表
- 时间调度器

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出:五条追踪展示不同形式处理同一个任务的行为――同样的智能体逻辑,不同的外――第六种形式持久执行,特意放在第13课时 LangGraph 检查点讲解――

## 实际应用 (使用它)

- **请求响应（Request-response）**通过网络网络,
- **流式（Streaming）**逐步响应.
- **持久执行（Durable）**长周期任务.
- **队列（Queue）**批量,异步,长时间运行.
- **事件（Event）**智能体响应外部事件
- **定时任务（Cron）**维护工作,如记忆整合,评估,成本报告.

## 交付成果(发送它)

`outputs/skill-runtime-shape.md`为选择运行时形态,并接入所需可观测性.

## 练习(练习)

1. 在自己的技术中,将第01 课 ReAct 循环移植到全部六种形态.
2. 为队列演示增加死信队列──模拟10% 作业失败,展示死信队列大小──
3. 编写定时触发的评估智能体,每晚评估当天最重要的20条追踪.
4. 实现带背压 (反压) 的流式输出:客户端缓慢时暂停智能体――这将如何影响轮次预算?
5. 阅读Claude管理代理 文档.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 请求响应（Request-response） | “同步” | 用户等待，仅用于短任务 |
| 流式（Streaming） | “SSE / WS” | 逐步输出，改善体验，可按块观测延迟 |
| 持久执行（Durable execution） | “失败后恢复” | 对状态建立检查点，从最后一步重启 |
| 队列式（Queue-based） | “后台作业” | 生产者 / 工作者池 / 死信队列 |
| 事件驱动（Event-driven） | “基于触发器” | 智能体响应外部事件 |
| DLQ | “死信队列（Dead-letter queue）” | 暂存失败作业的位置 |
| Claude Managed Agents | “托管执行框架（Harness）” | Anthropic 托管的长时间异步工作，带缓存与压缩 |

## 延伸阅读(进一步阅读)

- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)持久执行细节
- [Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview)长时间异步
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)每个任务都需要几十到几百步.
- [AutoGen v0.4（Microsoft Research）](https://www.microsoft.com/en-us/research/articles/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/)参与者模型故障隔离
