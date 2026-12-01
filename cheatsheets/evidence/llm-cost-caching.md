# Evidence: cheatsheets/llm-cost-caching.md

缩写: L11 = phases/11-llm-engineering/11-caching-cost, L15 = phases/11-llm-engineering/15-prompt-caching, L14 = phases/17-infrastructure-and-production/14-prompt-semantic-caching, B15 = phases/17-infrastructure-and-production/15-batch-apis, F27 = phases/17-infrastructure-and-production/27-finops-llms, TC = projects/token-counter-and-cost-meter, BP = projects/agent-budget-planner. d = docs/en.md.

## 常用任务 (task-table, 8 rows)
- calculate_cost(model, input_tokens, output_tokens, cached_input_tokens=0): L11/code/caching_cost.py:25, L11/d:239
- "cache_control": {"type": "ephemeral"}: L15/d:68
- "cache_control": {"type": "ephemeral", "ttl": "1h"}: L15/d:108
- response.usage.cache_read_input_tokens: L11/d:779
- resp.usage.prompt_tokens_details.cached_tokens: L15/d:128
- client.caches.create(model=..., config=...): L15/d:143-150
- config=types.GenerateContentConfig(cached_content=cache.name): L15/d:156
- route_model(query, tier="pro"): L11/code/caching_cost.py:320, L11/d:559

## 缓存稳定前缀 (annotated-code, 12 lines)
- SYSTEM 列表含 "type": "text"、"text"、"cache_control": {"type": "ephemeral"}: L15/d:64-70
- 5 分钟 TTL: L15/d:81
- client.messages.create 设 max_tokens=1024、system=SYSTEM、messages 用户内容: L15/d:73-78
- 稳定放前，动态放后: L15/d:32
- response.usage.cache_creation_input_tokens 与 cache_read_input_tokens: L11/d:778-779
- 按 1.25 倍与 0.1 倍计费: L15/d:90, L15/d:98

## 两级缓存架构 (architecture, 6 nodes, 5 edges)
- 用户查询: L14/d:43
- L1 语义缓存，向量嵌入与余弦 0.95+: L14/d:43
- L2 前缀缓存，服务商 KV 复用: L14/d:31
- 模型未命中时全价调用: L14/d:43 (未命中调用 LLM)
- 缓存响应不调模型: L14/d:43 (命中直接返回缓存)
- 成本追踪器记录 Token、费用、user_id: L11/d:137-147, L11/d:470

## 三大服务商提示词缓存对比 (comparison, 6 rows)
- API 风格行: L15/d:28-30
- 命中价格行: L15/d:28-30
- 写入开销行: L15/d:28-30
- 默认 TTL 行: L15/d:28-30
- 最小前缀行: L15/d:28-30
- 适用场景行: L15/d:180, 182, 183

## 代码默认值 (defaults, 8 rows)
- similarity_threshold 0.85，演示用 0.75: L11/code/caching_cost.py:116, 368
- 两种缓存 ttl_seconds 均为 3600: L11/code/caching_cost.py:47, 116
- ExactCache max_size 1000，按最旧时间戳淘汰: L11/code/caching_cost.py:46-47, L11/d:295-297
- temperature 0.0，大于 0 时跳过: L11/code/caching_cost.py:58, L11/d:277-280
- monthly_budget 1000.0: L11/code/caching_cost.py:231
- spend_cap_multiplier 2.0，上限为合同额乘以此值: F27/code/main.py:20, 49
- kill_z_score 4.0 触发暂停: F27/code/main.py:21, 57-58
- Anthropic TTL 5 min 与 "ttl": "1h": L15/d:28, 108

## 提交批处理任务 (annotated-code, 10 lines)
- requests.append 含 custom_id、method POST、url /v1/chat/completions 与 body: L11/d:815-824
- client.files.create(file=open("batch_input.jsonl", "rb"), purpose="batch"): L11/d:830
- client.batches.create(input_file_id=batch_file.id, endpoint=..., completion_window="24h"): L11/d:831
- 享 5 折，24 小时内交付: L11/d:835

## 关键省钱数字 (concepts, 8)
- 写入 5 分钟 1.25x，1 小时 2x: L14/d:92
- 读取 $0.30/M 对比 $3.00/M 便宜十倍: L14/d:33, 91
- 回本 0.675x 与 0.205x: L15/d:49
- TTL 内至少复用 3 次: L15/d:49
- 批处理输入输出 5 折，24h 保底、2-6h 常见: B15/d:77-78
- 批处理加缓存约 10%: B15/d:79
- 路由省 40-70%: L11/d:133
- 全部叠加降至基线 5-10%: F27/d:106

## 按顺序触发的预算护栏 (flow, 6 steps)
1. 速率限制峰值 2-3x，429 带 Retry-After: F27/d:52
2. 日上限 1.5-3x，收紧限流并告警: F27/d:54
3. z-score > 4 熔断暂停并通知值班: F27/d:56
4. 70% 发出预警: L11/d:168, L11/code/caching_cost.py:260-261
5. 85% 降级限流至低价模型: L11/d:169, L11/code/caching_cost.py:258
6. 95% 停止推理仅服务缓存: L11/d:170, L11/code/caching_cost.py:256

## 故障排查 (troubleshooting, 6 rows)
- 前缀含时间与请求 ID 致命中率仅 7%，动态文本移到边界后: L14/d:21, 71, 81
- 并发请求抢在首写前致 N 次写入，先单发首请求: L14/d:56, 58
- cache_read_input_tokens 始终为 0，键漂移，在 CI 检查: L15/d:101
- 低于 1,024（Haiku 2,048）不缓存: L15/d:171
- OpenAI user 字段与工具重排，固定序列化顺序: L15/d:131, 169
- "cached exceeds input"，缓存为输入的子集: TC/solution/stage2.rs:15, TC/solution/stage3.rs:4, TC/project.json:65

## 运行项目与课程代码 (command-table, 5 rows)
- python main.py: L15/code/main.py:11
- --stage 1 --path <workspace>: TC/README.md:15, BP/README.md:13
- --all --solution --strict: BP/README.md:31, TC/README.md:40
- usage.py <file> --out usage-ledger.json: TC/README.md:30
- python3 cli.py samples/input.json --mode execute --output budget.json: BP/README.md:21, 33

## 实践项目计量账本规则 (concepts, 7)
- 费率单位为每 Token 整数纳美元，夹具输入: TC/README.md:37
- estimate 按 text.chars().count() 除以 chars_per_token 上取整，0 报错: TC/solution/stage1.rs:2-7
- cost 按 usage.input - usage.cached 算输入费加缓存与输出，checked_mul: TC/solution/stage3.rs:6-13
- reserve 在 spent + sum(holds) + amount > limit 时报 "budget exceeded": BP/solution/main.py:26-27
- settle 超预留报 "actual cost exceeds reservation": BP/solution/main.py:39-40
- 状态 completed、rejected、needs_reconciliation: BP/solution/cli.py:25, 40, 50, BP/API.md:7
- 示例运行 100 限额对 190 需求，2 个作业通过、结算 95: BP/README.md:38

## 问答 (qa, 3)
- 提示词缓存同 Token 前缀，语义缓存同语义: L15/d:186
- 阈值 0.92-0.95 (L11/d:81)，0.85 会出错 (L14/d:115)
- 按已解决查询计成本而非 $/M Token: F27/d:113

## 实用技巧 (tips, 3)
- 标注 user_id、task_id、route、tenant_id: F27/d:31-37
- 拆分提示词、工具、记忆与回复四层 Token: F27/d:41-48
- 发布门控要求缓存读占比超 80%: L15/d:164
