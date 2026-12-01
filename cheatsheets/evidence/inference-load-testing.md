# Evidence: cheatsheets/inference-load-testing.md

缩写: P17 = phases/17-infrastructure-and-production, L08 = P17/08-inference-metrics-goodput, L22 = P17/22-load-testing-llm-apis, d = docs/en.md, c = code/main.py, RS = projects/retry-storm-lab, HR = projects/hedged-request-lab, RS1 = projects/retry-storm-lab/stages/01-deterministic-service/docs/en.md, RS2 = projects/retry-storm-lab/stages/02-bounded-jitter/docs/en.md, RS3 = projects/retry-storm-lab/stages/03-shared-budget/docs/en.md, RS4 = projects/retry-storm-lab/stages/04-local-http-replay/docs/en.md, HR1 = projects/hedged-request-lab/stages/01-measure-safe-reads/docs/en.md, HR2 = projects/hedged-request-lab/stages/02-schedule-duplicate/docs/en.md, HR3 = projects/hedged-request-lab/stages/03-validate-and-account/docs/en.md, HR4 = projects/hedged-request-lab/stages/04-export-tradeoffs/docs/en.md.

## 症状、根因与修复 (troubleshooting)
- 500 并发稳住而 200 崩溃，相同提示词全命中前缀缓存: L22/d:19-21. 修复参数: L22/d:3, 37
- GIL 陷阱，客户端分词积压，改用 LLM-Locust 或编译型工具: L22/d:29-31
- GenAI-Perf TPOT 6 ms 对比 LLMPerf 11 ms: L22/d:103. ITL 是否含 TTFT 差异: L08/d:78-79, 83
- 高吞吐低有效吞吐: L08/d:3, 55. 按有效吞吐门控: L08/d:113
- 平均 TPOT 9 ms 而 P99 达 65 ms，汇报三分位: L08/d:61-63
- 未开启分块预填充导致 TPOT 飙升至 50 ms: L08/d:37
- 同步指数等待，用 --jitter=true 随机分散与共享预算: RS/README.md:35, RS3:13
- 取消不能证明省下算力: HR/README.md:30, HR4:17

## 核心指标公式 (annotated-code)
- TTFT 公式与说明: L08/d:27, L08/d:29
- TPOT 公式，等同 ITL: L08/d:35, L08/d:33
- E2E 公式，超过 500 Token 由 TPOT 主导: L08/d:41, L08/d:43
- throughput 公式与集群效率: L08/d:47, L08/d:49
- goodput 公式: L08/d:53

## main.py 中的 SLO 档位配置 (comparison)
- TTFT ms：loose 800、target 500、tight 300: L08/c:105-107
- TPOT ms：loose 25、target 15、tight 10: L08/c:105-107
- E2E ms：loose 3000、target 2000、tight 1500: L08/c:105-107
- 裁决阈值 SHIPPABLE >= 0.99、DEGRADED >= 0.95、其余 FAILING: L08/c:113

## 四种常见负载模式 (comparison)
- 稳态恒定 RPS 30-60 分钟测基线退化: L22/d:41
- 斜坡 15 分钟从 0 爬升至目标测拐点与预热: L22/d:42
- 尖峰 2 分钟 3-10x 测扩缩容、队列与冷启动: L22/d:43
- 长稳 4-8 小时测泄漏与连接池漂移: L22/d:44

## 各压测工具适用场景 (concepts)
- LLMPerf: L22/d:13, 48
- GenAI-Perf: L22/d:50
- LLM-Locust: L22/d:52
- guidellm: L22/d:54
- k6 v2026.1.0: L22/d:56-59
- k6 Operator TestRun / PrivateLoadZone CRDs: L22/d:58
- Vegeta: L22/d:61
- 原版 Locust 2.43.3: L22/d:63

## 运行实验项目 (annotated-code)
- project_test.py --init 与 --all --solution --strict: RS/README.md:15, 17
- cd solution 下 jitter false 与 true 运行: RS/README.md:25-27
- --local-http 运行与 cli.ts 校验: RS/README.md:30-31
- hedged go run --samples 3 --delay-ms 10，主 80ms 副 5ms: HR/README.md:25-26, HR/README.md:30

## 实验标志位默认值 (defaults)
- --clients 20 并发客户端: RS/solution/main.go:251
- --budget 12 共享重试预算: RS/solution/main.go:252
- --base-ms 10 初始退避: RS/solution/main.go:255
- --max-ms 80 最大重试等待: RS/solution/main.go:256
- --attempts 4 单客户端最大尝试数: RS/solution/main.go:257
- --capacity 5 每毫秒模拟容量: RS/solution/main.go:259
- --delay-ms 10 对冲延迟: HR/solution/main.go:243
- --samples 3 每策略样本数: HR/solution/main.go:244
- 标志位拼写: RS/README.md:26-35, HR/README.md:26

## 实验错误提示 (command-table)
- invalid bounded policy: RS/solution/main.go:43-44
- non-retryable HTTP status（429/502/503/504）: RS/solution/main.go:174-175
- server delay exceeds policy cap: RS/solution/main.go:181-182
- retry attempts or shared budget exhausted: RS/solution/main.go:198
- winner requires HTTP 200: HR/solution/main.go:73
- body exceeds 64 KiB: HR/solution/main.go:75-76
- no valid response: HR/solution/main.go:166
- samples must be 1..100: HR/solution/main.go:216

## 单次对冲读请求流程 (flow)
1. 仅 GET 发起主请求与延迟定时器: HR2:13
2. 定时前主请求返回有效即阻止对冲: HR2:13
3. 最多一个副请求，延迟 0 到 1 秒: HR2:13, 25
4. HTTP 200 且非空 JSON 值: HR3:13
5. 取消并至多观察 100ms: HR3:13, HR/README.md:34
6. 记录迟到、未观察及胜出延迟: HR3:13, HR2:25, HR/README.md:34
7. 取消后夹具工作量统计: HR4:13

## 演算示例题 (qa)
- ITL = 700/99 = 7.07 ms 与 1200/100 = 12.00 ms: L08/d:81
- 20 客户端 4 次尝试预算 12 最多 32 次调用: RS3:17
- 10,20,25,25 退避序列: RS2:17
- 3 次对比 6 次调用，夹具记九次: HR4:17
- [2,4,10,20,80] P50=10、P95=80、最大=80: HR1:17
- 1ms 的 HTTP 500 败给 15ms 有效响应: HR3:17

## 参考基准与门控准则 (tips)
- 162 ms TTFT、7.33 ms TPOT: L08/d:65-68
- 面向用户 SLO 800 ms、25 ms、99%: L08/d:89-92
- 2 倍峰值并发、30-50 轮迭代: L08/d:99-100
- LLMPerf 参数 800/300/150: L08/d:98
- CI 门控 P50/P95 TTFT 与 5xx < 5%，超限阻断: L22/d:69-71
- 公布工具名与完整配置: L08/d:101
