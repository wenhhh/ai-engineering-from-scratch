---
id: llm-routing-gateways
title: LLM 路由与 AI 网关横向对比
code: LR
subtitle: 选型 AI 网关、配置模型别名与回退链、在廉价与前沿模型间路由，以及对冲慢速安全读请求。
hue: 28
sources: phases/13-tools-and-protocols/21-llm-routing-layer, phases/17-infrastructure-and-production/16-model-routing, phases/17-infrastructure-and-production/19-ai-gateways, projects/hedged-request-lab
source_hash: 22d6c4487a13b5d5
---

## 主流 AI 网关横向对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/19-ai-gateways/docs/en.md, phases/13-tools-and-protocols/21-llm-routing-layer/docs/en.md, phases/17-infrastructure-and-production/19-ai-gateways/outputs/skill-gateway-picker.md

| 维度 | LiteLLM | Portkey | Kong AI Gateway | Cloudflare / Vercel |
|---|---|---|---|---|
| 实现与协议 | MIT 开源，Python | 2026 年 3 月起 Apache 2.0 开源 | 基于 Kong 网关构建 | 全托管、零运维 |
| 网关延迟 | 5-15 ms | 20-40 ms | 3-8 ms | 边缘节点 1-3 ms |
| 扩展能力 | 约 2000 RPS、8 GB 处触顶 | 统一控制平面 | 比 Portkey 快 228% | 边缘网络分布式优势 |
| 限流算法 | 令牌桶 | 分级限流 | 滑动窗口 | 能力有限 |
| 安全护栏 | 可选配置 | 内置强观点护栏与 PII 脱敏 | 内置强观点护栏 | 能力有限 |
| 费用模式 | 开源免费 | 生产版 $49/月 | $100/模型/月（Plus 限 5 个） | 仅托管按量计费 |
| 最佳场景 | Python 栈、<500 RPS、开发期 | 强合规监管行业 | 已用 Kong 且 >1000 RPS | 边缘 JavaScript 应用 |

## 各自适用时机
type: concepts
from: phases/13-tools-and-protocols/21-llm-routing-layer/docs/en.md, phases/17-infrastructure-and-production/19-ai-gateways/docs/en.md, phases/17-infrastructure-and-production/19-ai-gateways/outputs/skill-gateway-picker.md, phases/13-tools-and-protocols/21-llm-routing-layer/outputs/skill-routing-config-designer.md

- **LiteLLM**: 拥有 SRE 团队、重视数据主权且并发低于 500 RPS。
- **OpenRouter**: 托管 SaaS、接入 300+ 服务商、按额度计费，无需自建运维。
- **Portkey**: 需要开箱即用的安全护栏与合规审计。
- **Kong AI Gateway**: 已有 Kong 基础设施且需要支撑超过 1000 RPS。
- **Cloudflare / Vercel**: 在边缘节点服务 JavaScript 应用且追求零运维。
- **自托管部署**: 受数据驻留法规强制要求时（医疗与金融默认自托管）。
- **无需网关**: 单模型原型验证阶段，直接调用原生 API 更简单。

## 路由模式对比
type: comparison
from: phases/17-infrastructure-and-production/16-model-routing/docs/en.md, phases/17-infrastructure-and-production/16-model-routing/code/main.py

| 维度 | 前置路由（Pre-route） | 级联路由（Cascade） | 集成路由（Ensemble） |
|---|---|---|---|
| 工作方式 | 前置分类器直接分流 | 先调廉价模型，不足再升级 | 廉价与前沿模型并行调用 |
| 延迟开销 | 仅增 ~5-10ms，整体最快 | 中位数 ~1.2x，升级时 ~2x | 并行运行耗时取决于慢者 |
| 回答质量 | 高度依赖分类器准确率 | 能守住最佳质量下限 | 整体质量最高 |
| 调用成本 | 仅简单请求省钱 | 升级请求叠加前沿模型费用 | 总体成本最高 |
| 适用场景 | 分类器足够精准时 | 对质量下限有硬要求时 | 仅限关键 A/B 对比场景 |

## 网关请求处理路径
type: architecture
from: phases/17-infrastructure-and-production/19-ai-gateways/code/main.ts

```arch
node | client | 1,1 | 客户端 | 携带 API 密钥 | client
node | auth | 2,1 | AuthService | 401 无效密钥 | process
node | limit | 3,1 | TokenBucketLimiter | 429 触发限流 | process
node | fb | 3,2 | callWithFallback | 按顺序尝试链路 | process
node | retry | 2,2 | callWithRetry | 对可重试错误退避 | process
node | prov | 1,2 | 模型服务商 | openai、anthropic、自托管 | model
edge | client | auth | 处理
edge | auth | limit | 租户
edge | limit | fb | 放行
edge | fb | retry | 逐个服务商
edge | retry | prov | 调用
```

## 单次请求流程：route()
type: flow
from: phases/13-tools-and-protocols/21-llm-routing-layer/code/main.py

1. **redact_pii**: 将 SSN 与 16 位银行卡号替换为 `[REDACTED]`。
2. **route**: 通过 `ROUTES.get(alias, [alias])` 获取回退模型链。
3. **provider_call**: 当模型位于 `OUTAGE` 集合中时，模拟抛出 5xx 异常。
4. **route**: 捕获 `RuntimeError` 后自动尝试回退链中的下一个模型。
5. **计算费用**: `prompt_tokens` 乘 `in_rate` 加 `completion_tokens` 乘 `out_rate`，再除以 `1_000_000`。
6. **route**: 当链上所有模型全部失败时，`error` 记为 "all providers failed"。

## 代码中的别名路由网关
type: annotated-code
lang: python
from: phases/13-tools-and-protocols/21-llm-routing-layer/code/main.py

```python
ROUTES = {"smart": [...], "fast": [...]}  # 模型别名映射到回退链
PRICES = {"openai/gpt-4o": (5.0, 15.0)}   # 每百万输入/输出 Token 单价
inv = route("smart", [{"role": "user", "content": "<prompt>"}])
inv.chosen_model                          # 首个成功响应的模型
inv.attempts                              # 按顺序记录的所有尝试模型
inv.input_tokens, inv.output_tokens       # 来自用量统计字段
inv.cost_usd                              # Token 数乘以 PRICES 单价
inv.redacted                              # 命中 PII 脱敏时为 True
inv.error                                 # 全部失败时为 "all providers failed"
OUTAGE.add("openai/gpt-4o")               # 模拟主模型突发故障下线
```

## 代码中的任务
type: task-table
from: phases/13-tools-and-protocols/21-llm-routing-layer/code/main.py, phases/17-infrastructure-and-production/16-model-routing/code/main.py, phases/17-infrastructure-and-production/16-model-routing/code/main.ts, phases/17-infrastructure-and-production/19-ai-gateways/code/main.py, phases/17-infrastructure-and-production/19-ai-gateways/code/main.ts, projects/hedged-request-lab/solution/main.go

| 任务 | 代码 |
|---|---|
| 按别名路由请求 | `route(alias, messages)` |
| 分发前擦除敏感 PII | `redact_pii(text)` |
| 对比不同路由模式 | `simulate("CASCADE", reqs)` |
| 按策略挑选目标模型 | `router.pick(c.signals, c.policy)` |
| 网关回退可用性模拟 | `simulate_fallback(gateway, n=1000, seed=7)` |
| 单服务商退避重试 | `callWithRetry(provider, prompt, cfg)` |
| 按链顺序尝试多服务商 | `callWithFallback(chain, prompt, cfg)` |
| 发起对冲安全读请求 | `Hedged(ctx, client, endpoints, delay)` |

## 运行实验与课程代码
type: command-table
span: 2
from: phases/13-tools-and-protocols/21-llm-routing-layer/code/main.py, projects/hedged-request-lab/README.md, projects/hedged-request-lab/solution/main.go

| 命令 | 作用 |
|---|---|
| `python code/main.py` | 路由网关演示：正常、主模型故障、PII 与全挂场景 |
| `python3 scripts/project_test.py hedged-request-lab --init <dir>` | 创建工作区，未实现前测试会失败 |
| `python3 scripts/project_test.py hedged-request-lab --stage 1 --path <dir> --strict` | 评测单个阶段 |
| `python3 scripts/project_test.py hedged-request-lab --all --solution --strict` | 严格检验参考解答 |
| `go run . --samples 3 --delay-ms 10 --out /tmp/hedge-report.json` | 在 `solution` 中对比基线与本地回环对冲 |
| `go run . --primary <url> --secondary <url>` | 对你自己的两个安全读端点执行对冲测试 |
| `python3 scripts/project_test.py hedged-request-lab --all --path <dir> --strict --report <file>` | 生成并写出完成证明文件 |

## 默认值与限制
type: defaults
from: phases/17-infrastructure-and-production/16-model-routing/code/main.ts, phases/17-infrastructure-and-production/19-ai-gateways/code/main.ts, projects/hedged-request-lab/README.md, projects/hedged-request-lab/solution/main.go

| 设置 | 默认值 | 说明 |
|---|---|---|
| `hardSetThreshold` | 0.88 | 达到或高于此难度分直接锁定前沿模型 |
| `maxAttempts` | 2 | 演示中每个服务商的最大重试预算 |
| 免费档令牌桶 | `capacity: 2` | `refillPerSec: 0.5`，第 3 次连续调用返回 429 |
| `--delay-ms` | 10 | 对冲延迟，允许范围 0 到 1 秒 |
| `--samples` | 3 | 每种策略采样数，范围 1 到 100 |
| `--out` | `/tmp/aiefs-hedge-report.json` | 默认回执输出文件路径 |
| GET 尝试次数 | 2 | 响应体限 64KiB、总限 2 秒、取消后宽限 100ms |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/19-ai-gateways/docs/en.md, phases/17-infrastructure-and-production/19-ai-gateways/outputs/skill-gateway-picker.md, phases/17-infrastructure-and-production/16-model-routing/docs/en.md, phases/13-tools-and-protocols/21-llm-routing-layer/outputs/skill-routing-config-designer.md, projects/hedged-request-lab/README.md, projects/hedged-request-lab/project.json, projects/hedged-request-lab/solution/main.go

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 接近 2000 RPS 时发生级联雪崩 | LiteLLM 触及性能天花板 | 提前迁移到 Kong AI Gateway |
| TTFT P99 突破 100 ms SLA | Portkey 自身引入 20-40 ms 延迟 | 改用 Kong 或 Cloudflare |
| 级联升级比例超过 30% | 过多难题被误路由到廉价模型 | 收紧阈值，减少发往廉价模型的流量 |
| 回答质量悄然下降却无告警 | 廉价模型发生静默漂移 | 依据在线质量指标动态门控路由 |
| 单点故障拖垮整个模型别名 | 回退链里只有一家服务商 | 接入第二家独立的故障域服务商 |
| 回退叠加重试导致费用飙升 | 重试未纳入全局预算控制 | 把全部重试次数计入同一共享预算 |
| 快速失败的报错赢了对冲竞速 | 未校验胜出响应的有效性 | 强制要求 HTTP 200 且 `value` 非空 |
| 取消后未省下服务端算力 | 服务端已启动的工作仍继续执行 | 结合 `fixtureWork` 计数评估开销 |

## 核心数据与常见问题
type: qa
from: phases/17-infrastructure-and-production/19-ai-gateways/code/main.py, phases/17-infrastructure-and-production/16-model-routing/docs/en.md, phases/13-tools-and-protocols/21-llm-routing-layer/docs/en.md, phases/17-infrastructure-and-production/19-ai-gateways/outputs/skill-gateway-picker.md, phases/13-tools-and-protocols/21-llm-routing-layer/outputs/skill-routing-config-designer.md

- **多级回退能换来多高可用性？** 单服务商 3% 错误率对应 97% 可用，两家可达 99.94%，三家可达 99.997%。
- **模型路由能省多少钱？** 在保持同等质量的案例研究中，可节省 20%-60% 成本。
- **70/30 分流策略效果如何？** 在同等产品体验下，账单大约下降 65%。
- **语义缓存能省多少？** 在重复性高的智能体循环中可节省 30% 至 60%。
- **哪些在线门控能及时捕捉质量漂移？** 分路由点踩率、5% 抽样 LLM 裁判、升级率与拒答率。
- **应该最先对哪个指标设告警？** 首要盯回退触发率，其次盯网关自身 P99 延迟。
