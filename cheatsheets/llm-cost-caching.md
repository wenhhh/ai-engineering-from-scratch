---
id: llm-cost-caching
title: LLM 成本控制、缓存与批处理 API
code: LC
subtitle: 核算单次调用成本、缓存提示词前缀与语义、批量处理离线任务并限制预算。课程 Python 与 Rust 实现。
hue: 40
sources: phases/11-llm-engineering/11-caching-cost, phases/11-llm-engineering/15-prompt-caching, phases/17-infrastructure-and-production/14-prompt-semantic-caching, phases/17-infrastructure-and-production/15-batch-apis, phases/17-infrastructure-and-production/27-finops-llms, projects/token-counter-and-cost-meter, projects/agent-budget-planner
source_hash: 379e5b3c4af278f4
---

## 常用任务
type: task-table
span: 2
from: phases/11-llm-engineering/11-caching-cost/docs/en.md, phases/11-llm-engineering/11-caching-cost/code/caching_cost.py, phases/11-llm-engineering/15-prompt-caching/docs/en.md

| 任务 | 代码 |
|---|---|
| 计算单次调用成本 | `calculate_cost(model, input_tokens, output_tokens, cached_input_tokens=0)` |
| 标记可缓存文本块 | `"cache_control": {"type": "ephemeral"}` |
| 将缓存保留一小时 | `"cache_control": {"type": "ephemeral", "ttl": "1h"}` |
| 读取 Anthropic 缓存命中量 | `response.usage.cache_read_input_tokens` |
| 读取 OpenAI 缓存命中量 | `resp.usage.prompt_tokens_details.cached_tokens` |
| 创建 Gemini 显式缓存 | `client.caches.create(model=<model>, config=...)` |
| 使用 Gemini 缓存对象 | `config=types.GenerateContentConfig(cached_content=cache.name)` |
| 将查询路由至最省模型 | `route_model(query, tier="pro")` |

## 缓存稳定前缀
type: annotated-code
lang: python
from: phases/11-llm-engineering/15-prompt-caching/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md

```python
SYSTEM = [{
    "type": "text",
    "text": RUBRIC,  # 稳定不变的文本放在最前面
    "cache_control": {"type": "ephemeral"},  # 默认 5 分钟 TTL
}]
response = client.messages.create(
    model="<model>", max_tokens=1024,
    system=SYSTEM,
    messages=[{"role": "user", "content": code}],  # 动态变化的文本放在最后
)
response.usage.cache_creation_input_tokens  # 按 1.25 倍基准价计费
response.usage.cache_read_input_tokens  # 按 0.1 倍基准价计费
```

## 关键省钱数字
type: concepts
from: phases/11-llm-engineering/15-prompt-caching/docs/en.md, phases/17-infrastructure-and-production/14-prompt-semantic-caching/docs/en.md, phases/17-infrastructure-and-production/15-batch-apis/docs/en.md, phases/17-infrastructure-and-production/27-finops-llms/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md

- **缓存写入**: 5 分钟 TTL 为基准价 1.25 倍，1 小时 TTL 为 2 倍。
- **缓存读取**: 每百万 $0.30 对比直接输入 $3.00，便宜 10 倍。
- **回本平衡**: 1 写 1 读成本为 0.675 倍；1 写 10 读降至 0.205 倍。
- **复用准则**: 仅对 TTL 内预计被读取 3 次及以上的文本块开启缓存。
- **批处理 API**: 输入与输出统一半价，24 小时内保底完成（通常 2-6 小时）。
- **批处理叠加缓存**: 总账单可降至同步无缓存方案的约 10%。
- **模型路由**: 可节省 40% 至 70% 的模型调用费用。
- **全手段叠加**: 综合成本可降至朴素基线的约 5% 至 10%。

## 按顺序触发的预算护栏
type: flow
from: phases/17-infrastructure-and-production/27-finops-llms/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md, phases/11-llm-engineering/11-caching-cost/code/caching_cost.py

1. **速率限制**: 按租户设预计峰值 2-3 倍上限，超限返回 429 与 `Retry-After`。
2. **每日消费上限**: 设为合约日均上限的 1.5-3 倍，触发时收紧限流并告警。
3. **熔断开关**: 消费较租户基线的 z-score 超过 4 时，自动暂停并呼叫值班人。
4. **达到 70% 预算**: `CostTracker` 发出预警提示。
5. **达到 85% 预算**: 开始限流，强制仅路由到低价模型。
6. **达到 95% 预算**: 停止调用新推理，仅返回已缓存响应。

## 两级缓存架构
type: architecture
from: phases/17-infrastructure-and-production/14-prompt-semantic-caching/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md

```arch
node | query | 1,1 | 用户查询 | | client
node | l1 | 2,1 | L1 语义缓存 | 向量嵌入，余弦 0.95+ | store
node | l2 | 3,1 | L2 前缀缓存 | 服务商复用 KV | store
node | llm | 4,1 | 大模型 | 未命中时全价推理 | model
node | hit | 2,2 | 缓存响应 | 不调用大模型 |
node | track | 4,2 | 成本追踪器 | Token、费用、user_id | process
edge | query | l1 | 嵌入向量
edge | l1 | hit | 命中
edge | l1 | l2 | 未命中
edge | l2 | llm | 前缀
edge | llm | track | 用量
```

## 三大服务商提示词缓存对比
type: comparison
from: phases/11-llm-engineering/15-prompt-caching/docs/en.md

| 维度 | Anthropic | OpenAI | Gemini |
|---|---|---|---|
| API 风格 | 显式 `cache_control` 标记 | 全自动前缀匹配 | `CachedContent` 独立资源 API |
| 命中折扣 | 输入享 1 折（降 90%） | 输入享 5 折 | 约为常规价格的 25% |
| 写入开销 | 额外加收 25% | 无额外写入费 | 按每 Token·小时计存储费 |
| 默认 TTL | 5 分钟，可选 1 小时 | 最长 1 小时 | 用户自定，默认 1 小时 |
| 最小前缀 | 1,024 Token（Haiku 2,048） | 1,024 Token | Flash 4,096，Pro 32,768 |
| 适用场景 | 1 万字以上稳定多轮提示 | 无服务化、免运维改造 | 跨多天反复查询同一语料库 |

## 代码默认值
type: defaults
from: phases/11-llm-engineering/11-caching-cost/code/caching_cost.py, phases/17-infrastructure-and-production/27-finops-llms/code/main.py, phases/11-llm-engineering/15-prompt-caching/docs/en.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `similarity_threshold` | 0.85 | `SemanticCache` 默认值；演示用 0.75 |
| `ttl_seconds` | 3600 | 精确缓存与语义缓存生存期 |
| `max_size` | 1000 | `ExactCache` 容量，满时淘汰最旧条目 |
| `temperature` | 0.0 | 高于 0 时跳过精确缓存 |
| `monthly_budget` | 1000.0 | `CostTracker` 月度告警基线 |
| `spend_cap_multiplier` | 2.0 | 消费上限等于合同基线乘以此倍数 |
| `kill_z_score` | 4.0 | 超过此 z-score 自动暂停租户 |
| Anthropic 默认 TTL | 5 min | 设为 `"ttl": "1h"` 可延至一小时 |

## 提交批处理任务
type: annotated-code
lang: python
from: phases/11-llm-engineering/11-caching-cost/docs/en.md

```python
requests.append({
    "custom_id": f"request-{i}",  # 用于把返回结果匹配回原输入
    "method": "POST", "url": "/v1/chat/completions",
    "body": {"model": "<model>", "messages": [{"role": "user", "content": query}]},
})
batch_file = client.files.create(file=open("batch_input.jsonl", "rb"), purpose="batch")
batch = client.batches.create(
    input_file_id=batch_file.id,
    endpoint="/v1/chat/completions",
    completion_window="24h",  # 半价计费，24 小时内交付结果
)
```

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/14-prompt-semantic-caching/docs/en.md, phases/11-llm-engineering/15-prompt-caching/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md, projects/token-counter-and-cost-meter/solution

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 缓存命中率只有约 7% | 前缀中混入了时间戳或请求 ID | 将所有动态文本移到缓存边界之后 |
| 并发请求触发了 N 次写入 | 后续请求抢在首次写入前发出 | 先单独发送第 1 个请求预热，再并发 |
| `cache_read_input_tokens` 始终为 0 | 缓存键发生漂移 | 在 CI 中同时断言读写两个用量字段 |
| 标记后依然无法触发缓存 | 低于 1,024 Token（Haiku 2,048） | 扩充待缓存前缀块体积达到下限 |
| 每次发版 OpenAI 缓存就失效 | 工具顺序变动或新增 `user` 字段 | 按固定顺序序列化工具列表 |
| 报错 `cached exceeds input` | 误把缓存计数当成输入之外的增量 | 缓存 Token 是总输入 Token 的子集 |

## 运行项目与课程代码
type: command-table
span: 2
from: phases/11-llm-engineering/15-prompt-caching/code/main.py, projects/token-counter-and-cost-meter/README.md, projects/agent-budget-planner/README.md, projects/agent-budget-planner/solution/cli.py

| 命令 | 作用 |
|---|---|
| `python main.py` | 运行 `code/` 中的课程缓存模拟器 |
| `python3 scripts/project_test.py <project> --stage 1 --path <workspace>` | 评测单个阶段 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 严格校验参考解答 |
| `python3 <workspace>/usage.py <usage-file> --out usage-ledger.json` | 将用量记录回放生成计量账本 |
| `python3 cli.py samples/input.json --mode execute --output budget.json` | 执行预算规划器作业 |

## 实践项目计量账本规则
type: concepts
span: 2
from: projects/token-counter-and-cost-meter/solution, projects/token-counter-and-cost-meter/README.md, projects/agent-budget-planner/solution/main.py, projects/agent-budget-planner/solution/cli.py, projects/agent-budget-planner/README.md

- **费率单位**: 每 Token 整数纳美元（nano-dollar），使用夹具输入而非服务商牌价。
- **estimate**: `text.chars().count()` 除以 `chars_per_token` 后向上取整，比例为 0 报错。
- **cost**: `usage.input - usage.cached` 按输入价计费，再加缓存价与输出价，全程用 `checked_mul`。
- **reserve**: `spent + sum(holds) + amount > limit` 时抛出 `budget exceeded`。
- **settle**: 实际消耗高于预留冻结金额时抛出 `actual cost exceeds reservation`。
- **任务状态**: `completed`、`rejected`、`needs_reconciliation`。
- **示例运行**: 100 单位预算下总需求 190 单位，前两个作业通过，最终结算 95 单位。

## 问答
type: qa
from: phases/11-llm-engineering/15-prompt-caching/docs/en.md, phases/11-llm-engineering/11-caching-cost/docs/en.md, phases/17-infrastructure-and-production/14-prompt-semantic-caching/docs/en.md, phases/17-infrastructure-and-production/15-batch-apis/docs/en.md, phases/17-infrastructure-and-production/27-finops-llms/docs/en.md

- **提示词缓存和语义缓存有什么区别？** 提示词缓存匹配完全相同的 Token 前缀；语义缓存匹配语义相近的不同问法。
- **语义缓存阈值设多少合适？** 设为 0.92 到 0.95；降到 0.85 时会频繁返回张冠李戴的错误答案。
- **FinOps 最该盯哪个单位指标？** 盯「每个已解决查询的成本」，而不是「每百万 Token 单价」。

## 实用技巧
type: tips
from: phases/17-infrastructure-and-production/27-finops-llms/docs/en.md, phases/11-llm-engineering/15-prompt-caching/docs/en.md

- 每次调用都打上 `user_id`、`task_id`、`route` 与 `tenant_id` 标签。
- 分层拆解 Token 消耗：提示词、工具定义、记忆上下文与模型回复。
- 在发布门控中要求缓存读取占比达到 80% 以上。
