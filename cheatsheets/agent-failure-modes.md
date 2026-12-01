---
id: agent-failure-modes
title: 智能体为什么会失败
code: WA
subtitle: 识别失效模式、在追踪中定位并设门禁拦截：检测器、MAST 分类、重试风暴、PVE 与追踪调试器。
hue: 0
sources: phases/14-agent-engineering/25-multi-agent-debate, phases/14-agent-engineering/26-failure-modes-agentic, phases/14-agent-engineering/27-prompt-injection-defense, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink, projects/agent-trace-debugger
source_hash: 3b50958ccf2fa0fd
---

## 症状、原因与修复
type: troubleshooting
span: 2
from: phases/14-agent-engineering/26-failure-modes-agentic/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 返回 400 错误却声称成功 | 成功幻觉 | 重新探测真实状态，核实文件是否真的创建 |
| 一次错误调用引发连环四次 API 调用 | 级联错误 | 在每一步设置自动化验证门禁 |
| 下游负载飙升至 10 倍 | 重试风暴 | 引入熔断器并限制单次请求的重试预算 |
| 准确率缓慢退化且无报错崩溃 | 记忆投毒 | 采用只追加日志、来源溯源与不可写验证器 |
| 三个智能体给出相同的错误答案 | 单一文化坍缩 | 使用多样化的提示词和/或异构模型 |
| 两个智能体都以为自己是评审者 | 角色歧义 | 为每个任务定义明确的角色契约与验收测试 |
| 智能体 A 认为已完成而 B 仍在运行 | 状态漂移 | 使用带版本号的共享状态与状态同步检查点 |
| 检索到的网页覆盖了开发者提示词 | 间接提示词注入 | 将所有检索内容视为不可信输入，并加入 PVE |

## 五类常见模式与检测器
type: command-table
from: phases/14-agent-engineering/26-failure-modes-agentic/code/main.py, phases/14-agent-engineering/26-failure-modes-agentic/docs/en.md

| 命令 | 作用 |
|---|---|
| `detect_hallucinated_action` | 检测工具名是否不在 `KNOWN_TOOLS` 中 |
| `detect_scope_creep` | 请求无写入意图时出现 `write_file` 调用 |
| `detect_cascading_errors` | 发生错误后紧跟 2 次及以上工具调用 |
| `detect_context_loss` | 工具参数中出现了否定词 "do not" 标记 |
| `detect_tool_misuse` | 缺少工具模式规定的必填参数 |
| `detect_success_hallucination` | 声称成功且有写入意图，但状态未变化 |
| `tag(trace)` | 运行全部 `DETECTORS` 并返回标签 |
| `python3 code/main.py` | 输出每条轨迹标签及汇总分布 |

## MAST 根因分类
type: concepts
from: phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py, phases/14-agent-engineering/26-failure-modes-agentic/docs/en.md

- **数据来源**: 1,642 条执行轨迹、7 个开源多智能体系统，失败率 41-86.7%。
- **规范定义问题 (41.77%)**: 角色歧义、任务不明确、隐式成功标准。
- **协同失败 (36.94%)**: 消息丢失、共享状态未同步、状态漂移。
- **验证缺失 (21.30%)**: 一个智能体声称成功但无人验证。
- **代价**: 验证缺失的单次失效成本最高，因为它会静默失败。
- **代码实现**: `categorize_incident(symptoms)` 返回 `spec`、`coord`、`verify` 或 `unknown`。

## 群体思维失效家族
type: glossary
from: phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py

- **单一文化坍缩**: 同一基座模型产生高度相关的错误；信号 `correlated_errors`。
- **从众偏见**: 智能体向嗓门最大的同伴看齐；信号 `agreement_rate_spike`。
- **心智理论缺失**: 智能体无法相互建模预期；信号 `coordination_drop_long_horizon`。
- **混合动机博弈**: 折中妥协的中间方案令各方都不满意；信号 `compromise_outputs`。
- **级联可靠性失效**: 单一错误模式触发其他失败放大；信号 `retry_amplification`。
- **STRATUS**: 检测、诊断与验证三类智能体协同，缓解成功率提升 1.5 倍。

## 重试风暴
type: flow
from: phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md

1. **支付服务**: 10% 的请求发生失败。
2. **订单智能体**: 每次重试都会触发新的订单-库存检查。
3. **库存服务**: 承受 2 倍正常负载并开始超时。
4. **所有订单**: 齐齐重试，库存服务负载达到 10 倍，集群崩溃。
5. **修复**: 熔断器使用缓存或默认值直接短路降级。

## 熔断器与风暴模拟器
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py

```python
breaker = CircuitBreaker()           # 初始状态为 BreakerState.CLOSED
breaker.allow()                      # OPEN 状态且在冷却期内返回 False
breaker.record(ok)                   # 当错误率 > 阈值时打开熔断
# HALF_OPEN 状态：成功一次关闭，失败一次重新打开
service = DownstreamService()        # base_failure_rate 为 0.1
effective_rate = self.base_failure_rate + (self.load * 0.02)
while attempts_for_req < 4:          # 单次请求的重试预算
    ...
simulate_retry_storm(200, use_breaker=True, seed=0)
# 返回 total_calls、successes 与 short_circuits
```

## 默认值与关键数字
type: defaults
span: 1
from: phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/code/main.py, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, phases/14-agent-engineering/26-failure-modes-agentic/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `failure_threshold` | 0.5 | 触发熔断器打开的错误率阈值 |
| `window_size` | 20 | 计算错误率的最近请求窗口大小 |
| `open_cooldown_s` | 0.5 | 进入 HALF_OPEN 前的冷却时长 |
| 生产环境熔断阈值 | 5–10% | 每次出站调用的错误率阈值 |
| CI 轨迹门禁 | >=5% | 课程练习：轨迹命中失效模式时阻断构建 |
| 审计轨迹抽样量 | 约 1000 | 每次失效模式审计抽检的真实轨迹数 |
| 辩论参数 N, R | N=3、R=2 | 受限于开销的原始实验设定 |

## PVE：提示词-验证器-执行器
type: architecture
from: phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/code/main.py

```arch
node | user | 1,1 | 用户消息 | 来源 user_message | client
node | ret | 1,2 | 检索内容 | 网页、记忆、工具输出 | store
node | main | 2,1 | 主模型 | 提出 ToolCall | model
node | val | 3,1 | 验证器 | 白名单与标记扫描 | process
node | exec | 4,1 | 执行器 | 执行已批准调用 | process
node | ref | 3,2 | 拒绝响应 | 尝试其他方案 |
edge | user | main | 意图
edge | ret | val | 扫描
edge | main | val | 候选调用
edge | val | exec | 放行
edge | val | ref | 拒绝
edge | ref | main | 重试
```

## 辩论拓扑对比
type: comparison
from: phases/14-agent-engineering/25-multi-agent-debate/docs/en.md, phases/14-agent-engineering/25-multi-agent-debate/code/main.py

| 维度 | 全连接网格 | 稀疏星形 |
|---|---|---|
| 互读范围 | 每位辩手读取所有同伴发言 | 边缘节点仅读取中心节点 |
| N=5, R=3 提案数 | 15 | 15 |
| N=5, R=3 互评次数 | 60 | 12 |
| 失效风险 | 收敛坍缩 | 中心节点单点失效 |
| 缓解措施 | 强制分歧轮次 | 轮换中心或设置多中心 |
| 代码实现 | `full_mesh_round` | `sparse_star_round` |

## Agent Trace Debugger 实战项目
type: task-table
span: 2
from: projects/agent-trace-debugger/README.md, projects/agent-trace-debugger/API.md, projects/agent-trace-debugger/solution/cli.ts

| 任务 | 代码 |
|---|---|
| 初始化工作区 | `python3 scripts/project_test.py agent-trace-debugger --init learning-artifacts/agent-trace-debugger` |
| 严格评分单个阶段 | `python3 scripts/project_test.py agent-trace-debugger --stage 1 --path learning-artifacts/agent-trace-debugger --strict` |
| 与基线对比 | `node cli.ts --input samples/trace.jsonl --baseline samples/before.jsonl --output trace.html --json trace.json` |
| 导入 OTLP JSON | `node cli.ts --format otlp --input samples/otlp.json --output otlp-trace.html --json otlp-trace.json` |
| 公共 API | `parseTrace`、`validateTree`、`unionDuration`、`analyze`、`render` |
| 回归对比字段 | `wall_time_delta_ms`、`token_delta`、`error_delta` |

## 追踪调试器错误排查
type: troubleshooting
span: 1
from: projects/agent-trace-debugger/solution/main.ts, projects/agent-trace-debugger/solution/cli.ts, projects/agent-trace-debugger/stages/01-parse/docs/en.md, projects/agent-trace-debugger/README.md

| 症状 | 原因 | 修复 |
|---|---|---|
| `invalid JSON line <n>` | 该行不是合法 JSON | 修复第 n 行，空行也会计入行号 |
| `invalid span line <n>` | 字段错误、`end < start` 或负 Token 数 | 输出 `ok`/`error` 状态与有限时间戳 |
| `duplicate span id` | 两个 Span 共用了同一 ID | 确保 Span ID 全局唯一 |
| `span cycle` | 祖先链存在环形引用 | 修正父节点 ID |
| `missing parent` | 父 ID 不在当前追踪中 | 导出对应的父 Span |
| `child outside parent` | 子区间超出父区间范围 | 校准跨机器时钟 |
| `format must be jsonl or otlp` | `--format` 参数值无效 | 传入 `jsonl` 或 `otlp` |

## 常见问题
type: qa
from: phases/14-agent-engineering/26-failure-modes-agentic/docs/en.md, phases/14-agent-engineering/27-prompt-injection-defense/docs/en.md, phases/16-multi-agent-and-swarms/23-failure-modes-mast-groupthink/docs/en.md, projects/agent-trace-debugger/project.json, projects/agent-trace-debugger/README.md

- **为什么只标记崩溃远远不够？** 大多数智能体失效都会产生看似正常的合法输出。
- **为什么不能只在末尾加护栏？** 走到末尾时模型往往已经对外部世界产生了实际副作用。
- **哪些指标能充当慢失效代理信号？** 一致率、重试率以及输出长度分布。
- **为什么要减去子区间的并集时长？** 并行子 Span 存在时间重叠，直接求和会重复计算。
- **为什么不能只看墙钟耗时，还要对比 Token 与错误数？** 样本墙钟耗时可能仍保持 100 ms，但 Token 消耗却暴增了 200。
