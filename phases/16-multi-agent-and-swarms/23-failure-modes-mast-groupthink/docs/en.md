# 失败模式：MAST、群体思维、单一化与级联错误（Failure Modes — MAST, Groupthink, Monoculture, Cascading Errors）

> 2026 年的参考分类体系是 **MAST**（Cemri 等，NeurIPS 2025，arXiv:2503.13657）。它源于 7 个最先进开源多智能体系统（MAS）的 1642 条执行轨迹，测得 **41–86.7% 的失败率**。三个根本类别：**规范问题（Specification Problems）**（41.77%），包括角色歧义、任务定义不清；**协调失败（Coordination Failures）**（36.94%），包括通信故障、状态失步；**验证缺口（Verification Gaps）**（21.30%），包括缺少验证、缺少质量检查。**群体思维（Groupthink）**家族（arXiv:2508.05687）进一步包括：单一化坍塌（相同基础模型 → 相关失败）、从众偏差（智能体强化彼此错误）、心智理论不足、混合动机动态、级联可靠性失败。级联案例：支付失败触发订单重试，订单重试触发库存重试，最终压垮库存服务的重试风暴（数秒内负载变为 10 倍，需要熔断器）。记忆投毒：某个智能体的幻觉进入共享记忆，下游智能体将其当作事实；准确率逐渐下降，使根因诊断困难。**STRATUS**（NeurIPS 2025）报告，使用专门的检测 / 诊断 / 验证智能体，可将缓解成功率提高到 1.5 倍。本课将失败模式作为一等工程目标。

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 13 共享记忆（Shared Memory）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）, Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）
**Time:** ~75 分钟

## 问题（Problem）

多智能体系统在真实任务上的失败率为 41–86.7%（Cemri 等在 2025 年对 7 个开源 MAS 测得）。这无法靠“再加几个智能体”调试解决。失败具有结构性原因。MAST 分类体系提供类别。本课将各类别映射到具体检测、诊断和缓解模式，让这些数字不再显得任意。

2026 年的生产实践，是把失败模式作为设计输入。除非你能针对每个 MAST 类别，指出已部署的缓解措施，否则架构还不算“足够好”。

## 概念（Concept）

### MAST 类别（MAST categories）

**规范问题（Specification Problems，占失败的 41.77%）。**智能体任务定义不够严密。例如：

- 角色歧义：两个智能体都认为自己是审查者。
- 任务规定不足：只说“总结这个”，而用户想要特定角度。
- 成功标准隐含：智能体无法判断自己是否成功。

缓解措施：
- 编写显式角色契约。每个智能体的提示说明它做什么，*以及不做什么*。
- 为每项任务设验收测试。智能体开始前，定义“完成应当呈现 X”。
- 执行前规范检查：调度前，由独立智能体审查任务定义。

**协调失败（Coordination Failures，36.94%）。**通信或状态故障。

例如：
- 两个智能体未同步就更新共享状态。
- 智能体之间消息丢失（队列失败、超时）。
- 状态漂移：智能体 A 认为任务完成，智能体 B 仍在执行。

缓解措施：
- 具有乐观并发控制的版本化共享状态。
- 关键消息采用显式确认（持续重试，直到收到确认）。
- 定期进行状态同步检查点，提前检测漂移。

**验证缺口（Verification Gaps，21.30%）。**没有对输出进行独立检查。

例如：
- 一个智能体声称成功，却无人验证。
- 智能体链中的每一环都信任前一环的输出。
- 涌现的组合行为缺少测试覆盖。

缓解措施：
- 独立验证智能体（第 13 课）。只读、独立访问来源。
- 显式交接契约：“B 开始前，A 的输出必须通过检查器 C。”
- 记录结果，以便事后分析。

### 群体思维家族（Groupthink family，arXiv:2508.05687）

智能体同质化或互相模仿时，出现五种相关失败：

**单一化坍塌（Monoculture collapse）。**相同基础模型或训练数据 → 相关错误。三个智能体共用一个 LLM 时，也共享其幻觉。

**从众偏差（Conformity bias）。**智能体向声音最大或最自信的同伴靠拢，即使对方是错的。

**心智理论不足（Deficient ToM）。**智能体无法为彼此信念建模，协调瓦解（第 18 课）。

**混合动机动态（Mixed-motive dynamics）。**激励部分对齐的智能体趋向折中中间结果，却无法满足任何一方。

**级联可靠性失败（Cascading reliability failures）。**一个组件的错误模式触发依赖组件的错误模式。

### 级联案例：重试风暴（Cascading example — the retry storm）

典型的 2026 年事故模式：

```
支付服务有 10% 的请求失败
   ↓
订单智能体重试支付（采用指数退避，但做法简单）
   ↓
每次重试都进行新的订单库存检查
   ↓
库存服务承受正常值 2 倍的负载
   ↓
库存服务开始超时
   ↓
每个订单都重试库存检查
   ↓
库存服务承受正常值 10 倍的负载
   ↓
集群宕机
```

修复方式很经典：**熔断器（circuit breakers）**。下游错误率超过阈值时，通过缓存或默认结果短路返回。再为每个请求设置重试预算上限。

熔断器是少数可直接从分布式系统借用、无需修改的多智能体失败缓解措施之一。

### 再谈记忆投毒（Memory poisoning, revisited）

回顾第 13 课：一个智能体的幻觉变成共享记忆中的事实，下游智能体基于受污染事实推理。用 MAST 术语说，这是共享记忆层的验证缺口。

症状是准确率逐渐下降。不会崩溃，而是出现难以定位根因的缓慢漂移。

缓解措施：仅追加日志、来源追踪、不可被写入的验证者。第 13 课已介绍。

### STRATUS：用于失败检测的专门智能体（specialized agents for failure detection）

STRATUS（NeurIPS 2025）报告，部署以下角色可使缓解成功率提高到 1.5 倍：

- **检测智能体（Detection agent）。**观察症状模式（高分歧、重试突增、准确率漂移）。
- **诊断智能体（Diagnosis agent）。**根据症状，从 MAST 分类体系推断可能根因。
- **验证智能体（Validation agent）。**实施缓解措施后，检查症状是否消除。

这是将 SRE 风格的事故响应应用于智能体系统。三个角色都可以是具有专门提示的 LLM 智能体。

### 失败模式审计（The failure-mode audit）

2026 年的一项最佳实践是每季度（以及每次重大版本发布）开展失败模式审计：

1. **轨迹样本（Trace sample）。**收集约 1000 条真实执行轨迹。
2. **分类（Categorize）。**将每条轨迹中的失败映射到 MAST + 群体思维类别。
3. **计算分类失败率（Compute failure-by-category rate）。**哪些类别主导你的系统？
4. **排序缓解措施（Rank mitigations）。**哪项修复能消除最多失败？
5. **选择 2–3 项缓解措施（Pick 2-3 mitigations）。**实施，并在下季度重新审计。

持续执行这一规范，比具体选择更重要。没有审计，失败会混入噪声，永远得不到系统性处理。

### 系统静默失败时（When systems fail silently）

最危险的失败类别是静默正确性失败。显式失败（崩溃、异常、告警）的系统可以监控。产生看似合理但错误输出的系统，无法通过异常日志检测。因此，虽然验证缺口按数量只占 21.30%，但其单次失败成本最高。

应投入：
- 基于抽样的人工审查。
- 黄金数据集回归测试。
- 对重要输出进行跨智能体交叉检查。

### 失败与缓慢失败（Failure vs slow failure）

一些失败立即发生，另一些缓慢发生。立即失败（超时、模式不匹配、认证错误）检测成本低。缓慢失败（记忆投毒、单一化漂移、角色歧义）检测与预防成本高。

2026 年的工程做法：为缓慢失败的代理指标埋点，在漂移成为可见错误前捕捉它。一致率、重试率、输出长度分布、相邻智能体版本间的编辑距离，都是有用的代理指标。

```figure
a5-retry-cascade
```

## 动手构建（Build It）

`code/main.py` 实现了：

- `FailureTaxonomy`：将模拟事故归入 MAST + 群体思维类别。
- `CircuitBreaker`：经典模式；错误率超过阈值时断开。
- `RetryStormSimulator`：展示级联失败；可开启 / 关闭熔断器。
- `DetectionAgent`：脚本化的 STRATUS 风格症状匹配器。

运行：

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出：
- 无熔断器的重试风暴：库存错误暴增（模拟）。
- 有熔断器：在阈值处封顶，提供降级模式响应。
- 检测智能体标记该模式，并指出 MAST 类别。

## 实际使用（Use It）

`outputs/skill-mast-auditor.md` 对多智能体系统执行 MAST 风格失败模式审计。轨迹 → 分类 → 缓解措施排序。

## 交付上线（Ship It）

生产环境的失败模式规范：

- **每季度进行 MAST 审计（MAST audit per quarter）。**不要只做年度审计。系统增长时，类别分布会变化。
- **处处部署熔断器（Circuit breakers everywhere）。**每个发往依赖服务的出站调用都要有。默认断开阈值设为 5–10% 错误率。
- **黄金数据集（Golden datasets）。**小型、高质量、人工审计。每周用它们进行回归测试。
- **STRATUS 三角色（STRATUS trio）。**检测 + 诊断 + 验证智能体监控生产。从检测智能体开始；症状噪声较多时增加诊断。
- **失败预算（Failure budget）。**为分类失败率明确设置 SLO。超出预算时，触发暂停交付的讨论。

## 练习（Exercises）

1. 运行 `code/main.py`。确认熔断器限制了重试风暴。改变失败阈值并观察权衡。
2. 实现一个**缓慢失败代理指标（slow-failure proxy）**：三个并行智能体的一致率。一致率骤降时触发告警。逐渐提高智能体输出相关性，模拟单一化漂移。
3. 阅读 Cemri 等（arXiv:2503.13657）。选其 7 个 MAS 系统中的一个，映射前三大失败类别。这些与 MAST 的预测相比如何？
4. 阅读群体思维论文（arXiv:2508.05687）。指出五种模式中，哪种最难在生产环境检测。提出一个代理指标。
5. 为你了解的某个多智能体系统设计 STRATUS 风格的检测、诊断、验证三角色。检测关注哪些症状？诊断推荐什么缓解措施？验证如何确认它们有效？

## 关键术语（Key Terms）

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MAST | “2026 年分类体系” | Cemri 2025；3 个根本类别 + 14 种失败子类型。 |
| 规范问题（Specification Problem） | “角色歧义” | 任务或角色定义不足，智能体不知道该做什么。 |
| 协调失败（Coordination Failure） | “状态漂移” | 智能体之间通信或同步故障。 |
| 验证缺口（Verification Gap） | “无人检查” | 未经独立验证就接受输出。 |
| 群体思维家族（Groupthink family） | “同质化失败” | 单一化、从众、ToM 不足、混合动机、级联。 |
| 单一化坍塌（Monoculture collapse） | “相同模型，相同幻觉” | 共享基础模型或训练数据导致的相关错误。 |
| 重试风暴（Retry storm） | “级联错误放大” | 一次失败触发重试，放大下游负载。 |
| 熔断器（Circuit breaker） | “按错误率快速失败” | 错误率超过阈值时断开，以默认结果短路返回。 |
| STRATUS | “事故响应三角色” | 检测 + 诊断 + 验证智能体。缓解成功率提高到 1.5 倍。 |
| 记忆投毒（Memory poisoning） | “幻觉传播” | 共享记忆事实被污染，下游智能体据此推理。 |

## 延伸阅读（Further Reading）

- [Cemri 等：多智能体 LLM 系统为何失败？（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)：MAST 分类体系，NeurIPS 2025。
- [多智能体 LLM 中的群体思维失败（Groupthink failures in multi-agent LLMs）](https://arxiv.org/abs/2508.05687)：单一化、从众及五类分类体系。
- [STRATUS：用于 MAS 事故响应的专门智能体（specialized agents for MAS incident response）](https://neurips.cc/)：NeurIPS 2025 论文集条目（检测 + 诊断 + 验证）。
- [Release It!：稳定性模式（stability patterns，Nygard）](https://pragprog.com/titles/mnee2/release-it-second-edition/)：经典熔断器参考资料。
- [Anthropic：多智能体研究系统（Multi-agent research system）](https://www.anthropic.com/engineering/multi-agent-research-system)：生产失败模式笔记。
