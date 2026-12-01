# 生产智能体运行时:快速实例化与类型化工作流(生产代理运行时间 快速实例化和类型工作流程)

> 生产智能体运行时优化原型框架忽略问题:实例化成本、类型化工作流接口和可直接提供服务的后端──2026年两种选择:Agno(Python) 追求微秒级智能体实例化和无状态 快API 后端;Mastra 基于Vercel AI SDK 提供智能体、工具、工作流、统一模型路由和组合存储──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 13（LangGraph）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 识别Agro的性能目标及其适用场景――
- 列出Mastra的三种基本构件:智能体 (智能体) 工具 (工具) 工作流 (工作流) 工作流 (工作流),以及支持的服务器适配器.
- 解释为什么Agn 推在生产中采用按会话组织的无状态 快API 后端――
- 根据技术选择Agnō或Mastra:以Python为主,还是以TypeScript为主.

## 问题问题问题

长图,自动生成,机组AI依赖于较重的框架.希望在运行过程中,只要一个快速智能体循环的团队选择Agno (Python) 或Mastra (TypeScript) 则,他们都会放弃部分框架的自带构件,以换取执行速度和与周边技术的更紧密适应.

## 概念:概念

### 果果

- 字符串运行时,前身为 Phi-data.
- 没有图,链或复杂模式,只有纯 Python.
- 文件给出的性能目标:智能体实例化约2微秒,每个智能体约占3.75KB内存,支持约23个模型提供商.
- 生产路径:按会话组织无状态 快API后端.
- 原生支持多模态 (文本,图像,音频,视频,文件) 和智能体式检索增强生成 (Agentic RAG) ⋅

当每秒有数千个短生命周期智能体时,这些速度目标是重要的,例如聊天请求汇聚或评估流线.

### 士士

- 基于Vercel AI SDK的TypeScript.
- 三种基本构件:**智能体（Agents）**,我知道.**工具（Tools）**(由Zod定义类型)**工作流（Workflows）**,我知道.
- 统一模型路由器(统一模型路由器):涵盖 94 家提供商的 3,300 多个模型(2026 年 3 月) 👇
- 组合存储:记忆,工作流和可观测性可用不同后端;大规模可观测性场景推 ClickHouse。
- 使用Apache 2.0许可证,但`ee/`目前采用可见的企业许可证.
- 提供快速化服务器适配器;对Next.js 和 Astro提供一等集成支持.
- 提供用于调试的Mastra Studio(本地主持人:4111)。
- 版本发布时(2026年1月),GitHub 星标超过22,000,每周下载量超过300,000.

### 定位 位置

两者都不打算成为LangGraph.

- **语言适配（Language fit）。**博面向Python的主人团队;Mastra面向TypeScript的主人团队.
- **运行时易用性（Runtime ergonomics）。** 追求接近零开销;  融入Vercel 生态──
- **可观测性（Observability）。**两者都集成 兰格斯/尼克斯/奥皮克 (第24课),但Mastra Studio 是官方自带工具.

### 各自适用条件 (当选择每一个)

- **Agno**图:后端,大量短生命周期智能体,严格性能要求,采用FastAPI的团队.
- **Mastra**类型:TypeScript 后端、Next.js / Vercel 部署、统一的多供应商模型路由、Zod 类型化工具──
- **LangGraph**长期状态和显而易见图像推理比纯粹速度更重要.
- **OpenAI / Claude Agent SDK**其他类型的产品:

### 模式的失效点 (如果这个模式出现错误)

- **为性能而性能（Perf-for-perf's-sake）。**每次请求只有一次缓慢的智能调调,但因为2微秒听起来不错,选择了Agno.
- **生态锁定（Ecosystem lock-in）。**士的集成在Vercel上是优点,在其他环境中则是缺点.
- **企业许可证混淆（Enterprise license confusion）。**马斯特拉的`ee/`目录只是源码可见,并非Apache 2.0.

```figure
wb-runtime-spawn
```

## 动手实现(建立它)

本课程主要以比较为基础,单个代码产品无法充分体现两个框架.`code/main.py`中的并排实验:同一套最小流程运行智能体、流式输出、持久化会话实现两次,一次采用Agno 式结构,一次采用Mastra 式结构──

运行:

```
python3 code/main.py
```

得到两条不同结构的功能同价追踪.

## 实际应用 (使用它)

- **Agno**需要速度和快API 结构的Python后端.
- **Mastra**需要多个供应商和工作流的基本构件.
- 两者都提供官方可观测性子,也都集成了长子.

## 交付成果(发送它)

`outputs/skill-runtime-picker.md`根据技术、延迟预算和运维形态,在Agno、Mastra、LangGraph或供应商SDK之间进行选择.

## 练习(练习)

1. 阅读Agno 文档――将标准库 ReAct 循环(第01课) 移植到Agno――哪些部分消失了?哪些保留下来?
2. 阅读Mastra 文档――将同一个循环移植到Mastra――工具类型定义有什么变化:使用Zod与没有类型定义有什么区别?
3. 基准测试:在你的技术中测量智能体实例化延迟――阿格诺的2微秒对你的工作负载有什么重要意义?
4. 设计迁移:如果此前在Python中运行CrewAI,迁移到Agno会破坏什么?
5. 阅读 师父的`ee/`许可条款. 什么限制会影响开源分支版本?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Agno | “快速 Python 智能体” | 按会话组织的无状态智能体运行时 |
| Mastra | “Vercel AI SDK 上的 TypeScript 智能体” | 智能体 + 工具 + 工作流 + 模型路由器 |
| 统一模型路由器（Unified Model Router） | “多提供商访问” | 通过单个客户端访问 94 家提供商的 3,300 多个模型 |
| 组合存储（Composite storage） | “多个后端” | 记忆、工作流、可观测性分别写入不同存储 |
| Mastra Studio | “本地调试器” | 在 localhost:4111 提供用于检查智能体内部状态的界面 |
| 源码可见（Source-available） | “不是开源软件” | 许可证允许阅读源码，但限制商业使用 |

## 延伸阅读(进一步阅读)

- [Agno Agent Framework 文档](https://www.agno.com/agent-framework)性能目标 快速API 集成
- [Mastra 文档](https://mastra.ai/docs)基本构件,服务器适配器,模型路由器
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview)现状图替代方案
- [Comet Opik](https://www.comet.com/site/products/opik/)士 集成所引用的可观测性比较
