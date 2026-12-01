---
id: multi-agent-case-studies
title: 多智能体案例研究与评估农场
code: MF
subtitle: 三大 2026 参考系统、软件开发团队综合项目以及 Go 实现的可恢复栅栏式评估农场。
hue: 210
sources: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota, phases/19-capstone-projects/10-multi-agent-software-team, projects/distributed-eval-farm
source_hash: 27b038057ef345fe
---

## 三大参考案例对比
type: comparison
from: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/docs/en.md, phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/code/main.py

| 维度 | Anthropic Research | MetaGPT / ChatDev | OpenClaw / Moltbook |
|---|---|---|---|
| 拓扑结构 | 监督者-工作者 | SOP 角色拆解 | 群体规模底座 |
| 核心成果 | 较单智能体 Opus 4 提升 +90.2% | MacNet：通过 DAG 扩展至 >1000 智能体 | 数天内产生约 2.3M 智能体账号 |
| 成本信号 | 每次查询消耗 15 倍词元 | 按角色分配预算 | 按每次交互计费 |
| 可借鉴模式 | 全新上下文子智能体 | 结构化交付物交接 | 提示词注入威胁模型 |
| 验证机制 | 显式设立验证者角色 | QA 工程师 | 网络内验证节点 |
| 实现框架 | Claude Agent SDK 或 LangGraph | CrewAI 或 MetaGPT | 自定义底座 + MCP + A2A |
| 适用场景 | 研究与知识密集型任务 | 工程工具链协作 | 网络效应型社交产品 |

## 共性设计模式
type: concepts
from: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/docs/en.md

- **编排器 + 工作节点**: 每个案例都依赖监督者或网络效应。
- **交接契约**: 角色间传递的交付物均遵循严格模式定义。
- **显式验证**: 验证者在每个系统中都是一等公民角色。
- **扩展法则**: 靠拓扑与基础设施扩展，而非单纯堆砌智能体数量。
- **工作量分级**: 简单任务用 1 个智能体 3-10 次工具调用；复杂任务用 10+ 子智能体。
- **彩虹部署**: 为仍在运行中的智能体保留旧版运行时实例。
- **提示词注入防护**: 将智能体档案与跨智能体消息一律视为不可信输入。

## 将设计映射到参考案例
type: annotated-code
lang: python
from: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/code/main.py

```python
def map_to_case(d: Design) -> str:
    if d.task_type == "population" or d.user_facing_network:
        return "openclaw_moltbook"
    if d.task_type == "engineering" or d.roles_distinct:
        return "metagpt_chatdev"
    return "anthropic_research"        # 研究类及默认回退方案
print_case(case_key)                   # 打印模式、框架与引用来源
print_landscape()                      # 打印 FRAMEWORK_LANDSCAPE 概览表
```

## 软件团队构建流程
type: flow
from: phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md

1. **任务看板**: 基于文件存储的类型化 JSONL 消息流，智能体按标签订阅。
2. **架构师**: 发出包含子任务 DAG 与明确接口的 `plan_request`。
3. **编码员**: 各自在独立的 `git worktree add` 分支上认领一个子任务。
4. **合并协调器**: 将 N 个分支三方合并到暂存分支。
5. **审阅者**: 不能批准自己编写的 diff，将 `review_feedback` 发回给编码员。
6. **测试员**: 在干净沙箱中运行测试套件，失败则打回负责人修复。
7. **开销记账**: 每次跨角色边界消息记录一条包含负载大小与模型的 span。
8. **事后复盘**: 为每个失败议题生成交接失败直方图。

## 评估农场架构
type: architecture
from: projects/distributed-eval-farm/README.md, projects/distributed-eval-farm/API.md, projects/distributed-eval-farm/stages/02-fence-each-shard-lease/docs/en.md

```arch
node | cases | 1,1 | cases.json | id, prompt, expected | client
node | part | 2,1 | 分片划分 | FNV-1a 哈希分片 |
node | store | 3,1 | farm.json | 受 ledger.lock 保护 | store
node | run | 4,1 | run | 并行池，有界波次 | process
node | claim | 4,2 | ClaimShard | 加锁加载抢占落盘 | process
node | work | 3,2 | WorkShard | 锁外执行精确匹配 | process
node | done | 2,2 | CompleteShard | 加锁重载并提交 | process
node | rep | 1,2 | 报告 | 覆盖率与回执 | client
edge | cases | part |
edge | part | store | InitFarm
edge | store | run |
edge | run | claim | 工作进程
edge | claim | work | 用例集
edge | work | done | 结果
edge | done | rep |
```

## 评估农场命令
type: command-table
from: projects/distributed-eval-farm/README.md, projects/distributed-eval-farm/API.md, projects/distributed-eval-farm/stages/02-fence-each-shard-lease/docs/en.md

| 命令 | 作用 |
|---|---|
| `go build -o /tmp/eval-farm .` | 在 `solution` 目录中编译参考二进制程序 |
| `init --store DIR --input FILE --shards N` | 绑定数据集哈希与分片数量 |
| `run ... --shards N --workers W` | 启动有界并发工作进程波次 |
| `worker --store DIR --worker-id NAME` | 认领、评估并提交单个分片 |
| `status --store DIR` | 校验并输出当前运行快照 |
| `demo --input FILE` | 打印崩溃与恢复过程快照 |
| `--crash-after-claim` | 完成持久化认领后以退出码 86 模拟崩溃 |
| `--all --solution --strict` | 用 `project_test.py` 严格评测参考实现 |

## 评估农场核心契约
type: task-table
from: projects/distributed-eval-farm/solution/stage1.go, projects/distributed-eval-farm/solution/stage2.go, projects/distributed-eval-farm/solution/stage3.go, projects/distributed-eval-farm/solution/stage4.go, projects/distributed-eval-farm/solution/types.go

| 任务 | 代码 |
|---|---|
| 阶段 1，按 ID 稳定分片 | `Partition(ids []string, shards int)` |
| 计算 ID 哈希值 | `h := fnv.New32a()` |
| 阶段 2，加栅栏租约锁 | `Acquire(l, worker, now, ttl)` |
| 阶段 3，幂等接收结果 | `Submit(l, worker, version, now, result)` |
| 阶段 4，有界工作池 | `Parallel(ctx, ids, workers, run)` |
| 租约结构字段 | `Shard, Worker, Version, Until, Result, Done` |
| 错误类型 | `ErrInvalid`, `ErrConflict`, `ErrLimit` |

## 租约与回执校验规则
type: annotated-code
lang: go
from: projects/distributed-eval-farm/solution/stage2.go, projects/distributed-eval-farm/solution/stage3.go

```go
// Acquire：已完成或尚未过期的租约直接报冲突
if l.Done || (l.Worker != "" && now < l.Until) {
l.Until = now + ttl
l.Version++
// Submit：首先校验租约持有者与版本号
if l.Worker != worker || l.Version != version {
// 已完成的分片仅幂等接受完全相同的结果
if l.Result == result {
// 首次提交完成必须在租约到期前到达
if now >= l.Until {
```

## 默认值与上限
type: defaults
from: projects/distributed-eval-farm/solution/main.go, projects/distributed-eval-farm/API.md, projects/distributed-eval-farm/README.md, projects/distributed-eval-farm/stages/03-accept-idempotent-completion-receipts/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--shards` | 4 | 固定分片数量，范围 1..1024 |
| `--workers` | 2 | 并发进程数，范围 1..64 |
| `--lease-ms` | 30000 | 租约认领有效时长（毫秒） |
| `--now-ms` | -1 | 默认使用系统挂钟时间 |
| `--delay-ms` | 0 | 模拟处理延迟，范围 0..60000 |
| `--store` | farm-data | 同宿主机存储目录 |
| 快照大小上限 | 4 MiB | 整轮运行的快照文件限制 |
| 结果大小上限 | 1 MiB | 允许提交的最大单条结果 |

## 典型失效模式
type: troubleshooting
from: projects/distributed-eval-farm/README.md, projects/distributed-eval-farm/API.md, projects/distributed-eval-farm/stages/04-run-a-bounded-local-worker-pool/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md, phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 工作进程以 86 退出 | 认领分片后刻意触发的崩溃测试 | 待租约到期边界后再次运行 |
| 运行退出码 1 且 `complete:false` | 仍有租约处于被持有状态 | 待租约过期后重新执行 run |
| 旧工作进程收到栅栏报错 | 接替者已抢先提交新版本 | 属预期行为，快照保持不变 |
| 数据集变更后运行以 1 退出 | 数据集哈希与存储记录不一致 | 更换新的存储目录 |
| 子任务无法落地实现 | 规划文档过于模糊 | 规划模板中写明显式接口定义 |
| 审阅者放行了明显 Bug | 审阅者存在误批准倾向 | 用注入 Bug 探针检测并调优提示词 |
| 病毒式提示词在群内扩散 | 大规模提示词注入攻击 | 将所有跨智能体消息视为不可信输入 |
| 研究智能体频发幻觉 | 缺少显式的验证者角色 | 增设验证者，约占 20-30% 词元预算 |

## 关键量化数据
type: concepts
from: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md, projects/distributed-eval-farm/README.md

- **词元消耗**: 可解释 BrowseComp 评测中 80% 的性能方差。
- **MAST 统计**: 真实多智能体系统的失效率高达 41-86.7%。
- **OpenClaw**: 约 4 个月内在 GitHub 收获 247k 星标。
- **综合项目评测**: 在 50 个 SWE-bench Pro 议题上对比单模型 Sonnet 4.7 基线。
- **评分细则**: 25 分 pass@1、20 分加速比、20 分审阅质量、20 分词元效率、15 分协调能力。
- **评估农场样例**: 4 条记录得 3/4 分，两波次共启动 4 个进程。

## 常见问题
type: qa
from: phases/16-multi-agent-and-swarms/25-case-studies-2026-sota/docs/en.md, phases/19-capstone-projects/10-multi-agent-software-team/docs/en.md, projects/distributed-eval-farm/README.md, projects/distributed-eval-farm/stages/03-accept-idempotent-completion-receipts/docs/en.md

- **为什么多智能体研究能胜出？** 因为每个子智能体都拥有全新的独立上下文窗口。
- **该使用哪个基准测试？** SWE-bench Pro，因为 Verified 版本已被污染。
- **软件团队综合项目衡量的核心是什么？** 衡量多智能体在单位美元成本下是否胜出，而不仅是能否跑通。
- **迟到但结果正确的工作进程能覆盖结果吗？** 不能。当 new/v2 完成分片后，old/v1 会失败。
- **在时刻 109 执行恢复会强抢租约吗？** 不会。它会报告仍有待完成任务并以退出码 1 退出。
