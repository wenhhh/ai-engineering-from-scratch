# 简单优于复杂的工作流模式:简单优于复杂的工作流程模式:简单超复杂)

> 施伦茨和张 (Anthropic,2024年12月) 区分工作流 (工作流,预定义路径) 与智能体 (智能体) 操作工具使用 (Agent,动态工具使用) 五种工作流模式覆盖大多数情况.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）
**Time:** ~60 分钟

## 学习目标 (学习目标)

- 说出人类的五种工作流模式:提示词链(即时链接) 路由) 路由) 并行化) 并行化) 编排器-执行器) 评级器-优化器 (Evaluator-optimizer) 
- 解释智能体与工作流的区别以及各自的工程成本.
- 识别何时应选工作流而非智能体以及相反的情况
- 通过编写的LLM,以标准库实现全部五种模式.

## 问题问题问题

部分问题只需要一次调用函数,团队选择多智能体框架. 价格实际存在:框架增加层次,遮蔽提示词、隐藏控制流,并引入过早的复杂性.

## 概念:概念

### 工作流与智能体 (工作流与代理)

- **工作流（Workflow）。**通过预定义代码路径编排LLM与工具――工程师掌握图――
- **智能体（Agent）。**动态指挥自己的工具,自行决定步骤――模型掌握图――

两者都有适用场景――工作流更便宜,更快,更容易调试――智能体能够解决开放式问题,但故障模式更难推断――

### 增强型法定律师 (增强型法定律师)

五种模式的基础是:一个 LLM 接入三项能力,搜索 检索 工具 行动 记忆 持久化 任何API 调用都可以使用它们.

### 五种模式 (五种模式)

1. **提示词链（Prompt chaining）。**调用1的输出是调用2的输入.适用于清晰线性分解的任务.

2. **路由（Routing）。**分类器 LLM 选择调用哪个下游 LLM 或工具――适用于不同类型的输入需要不同的处理情况,如一线支持、退款、缺陷、销售――

3. **并行化（Parallelization）。**并发运行 N 次 LLM 调用,再聚合结果──两种形态:分块,不同片段) 和投票(投票,同一提示词运行 N 次,再按多数或综合结果汇总)

4. **编排器-执行器（Orchestrator-workers）。**编排器 LLM 动态决定运行哪些执行器,执行器也是 LLM,再综合其输出――类似于智能体循环,但编排器不会无限循环――

5. **评估器-优化器（Evaluator-optimizer）。**一个法师提出答案,另一个法师评估它.

### 工作流何时优于智能体(工作流击败代理人的地方)

- **可预测任务（Predictable tasks）。**如果能列出步骤,就应该列出.
- **成本受限任务（Cost-bound tasks）。**工作流的步骤数量有界限,智能体可能失控增长.
- **合规受限任务（Compliance-bound tasks）。**审计人员希望直接阅读图片,而不是从轨迹推断它.

### 智能体何时优于工作流(在哪里代理人比工作流量更好)

- **开放式研究（Open-ended research）。**下一步取决于下一步的内容.
- **长度可变任务（Variable-length tasks）。**工作可能持续几分钟到几小时,步骤数量未知.
- **新领域（Novel domains）。**尚不清楚正确的工作流时,先探索,后固化.

### 配套的上下文工程 (文本工程的伴侣)

面向AI 智能体的有效上下文工程(对AI代理人进行有效的文本工程,人类,2025) 将相邻学科形式化:200k 窗口是预算,不是容器.需要决定放进什么、何时缩减、何时允许上下文增长.

```figure
workflow-chain
```

## 动手实现(建立它)

`code/main.py`使用 `ScriptedLLM`实现全部五种工作流模式:

- `prompt_chain(input, steps)`顺序执行.
- `route(input, classifier, handlers)`类+分派──
- `parallel_vote(prompt, n, aggregator)`运行 N 次并聚聚¬¬¬¬¬¬¬¬¬¬
- `orchestrator_workers(task, workers)`编排器选择执行器──
- `evaluator_optimizer(task, proposer, evaluator, max_iter)`循环直到通过.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

每个模式都印出了自己的轨迹. 每个模式约有10-15行代码,而框架的成本是数千行计.

## 实际应用 (使用它)

- 大多数任务直接使用API调用.
- 只有模式确实需要持久状态 (长图) 参与者模型并发 (自动生成 v0.4) 或角色模板 (机组人员AI) 时才使用框架.
- 希望重复使用Claude Code的执行框架 (Harness) 不自行重建时,选择Claude Agent SDK──

## 交付成果(发送它)

`outputs/skill-workflow-picker.md`根据任务描述选择合适模式,包含决策依据,以及工作流不足时重构智能体的路径.

## 练习(练习)

1. 实现带着信心值的路径――低于值 -> 升级给人工――一线支持场景中的值应设置在哪里?
2. 为`parallel_vote`增加超时. 调用时会怎么起?缺少部分票时如何聚?
3. 将`evaluator_optimizer`改为多臂老虎机:跨代保留前2个输出,避免后期的好结果被后期的坏结果覆盖.
4. 组合提示词链与路由:路由器从三条链中选择一条──与单个大提示词方案比较词元成本──
5. 选择一个你的生产功能,画出工作流图并统计步骤――这里使用智能体真的更好吗?

## 关键术语(关键条款)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作流（Workflow） | “预定义流程” | 工程师掌控的 LLM 与工具调用图 |
| 智能体（Agent） | “自主 AI” | 模型掌控图，动态指挥工具 |
| 增强型 LLM（Augmented LLM） | “带工具的 LLM” | LLM + 搜索 + 工具 + 记忆，是基本单元 |
| 提示词链（Prompt chaining） | “顺序调用” | 调用 N 的输出是调用 N+1 的输入 |
| 路由（Routing） | “分类器分派” | 选择由哪条链或哪个模型处理输入 |
| 并行化（Parallelization） | “扇出” | N 次并发调用，通过分块或投票聚合 |
| 编排器-执行器（Orchestrator-workers） | “分派智能体” | 编排器 LLM 动态选择专门 LLM |
| 评估器-优化器（Evaluator-optimizer） | “提议者 + 裁判” | 迭代直到评估器通过，是 Self-Refine 的推广 |

## 延伸阅读(进一步阅读)

- [Anthropic，构建有效智能体（Building Effective Agents，2024 年 12 月）](https://www.anthropic.com/research/building-effective-agents)工作流模式:五种工作流模式:
- [Anthropic，面向 AI 智能体的有效上下文工程（Effective context engineering for AI agents）](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)学生的学习
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)需要支付的成本有何时
- [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/)产品化编排器-执行器模式
