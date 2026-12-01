---
id: inference-load-testing
title: 推理指标与压力测试
code: IM
subtitle: 找出压测数据失真的根源。涵盖 TTFT、TPOT、有效吞吐、P99、真实提示词分布、重试风暴与对冲读请求。
hue: 352
sources: phases/17-infrastructure-and-production/08-inference-metrics-goodput, phases/17-infrastructure-and-production/22-load-testing-llm-apis, projects/retry-storm-lab, projects/hedged-request-lab
source_hash: f0ed8d276f93bcc7
---

## 症状、根因与修复
type: troubleshooting
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput, phases/17-infrastructure-and-production/22-load-testing-llm-apis, projects/retry-storm-lab, projects/hedged-request-lab

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 压测撑住 500 并发，线上 200 就崩溃 | 完全相同的提示词全命中前缀缓存 | 传 `--mean-input-tokens` 与 `--stddev-input-tokens` |
| Locust 显示 ITL 极高，但服务端很空闲 | GIL 陷阱：客户端分词排队积压 | 改用 LLM-Locust 或编译型压测工具 |
| GenAI-Perf 测 TPOT 6 ms，LLMPerf 11 ms | GenAI-Perf 的 ITL 不含 TTFT | 汇报指标时必须写明工具与口径定义 |
| 总吞吐量很高但用户纷纷流失 | 有效吞吐低，尾延迟击穿 SLO | 改用有效吞吐（goodput）卡住发布门控 |
| 平均 TPOT 仅 9 ms，但用户频频投诉 | 分布严重右偏，P99 TPOT 达 65 ms | 同时汇报 P50、P90 与 P99 |
| TPOT 突然飙升到 50 ms | 同批邻居请求的长预填充阻塞解码 | 开启分块预填充（chunked prefill） |
| 所有客户端在同一时刻集体重试 | 同步的指数退避等待时间 | 启用 `--jitter=true` 与共享 `--budget` |
| 对冲请求表面看似乎免费 | 取消客户端连接并未停止服务端工作 | 汇报延迟时同时统计夹具服务端工作量 |

## 核心指标公式
type: annotated-code
lang: text
span: 2
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput/docs/en.md

```text
TTFT = queue_time + network_request + prefill_time  # 流式输出首个 Token 前的总等待
TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced  # 口径等同 ITL
E2E = TTFT + TPOT * output_tokens + network_response  # 超过 500 Token 后由 TPOT 主导
throughput = total_output_tokens / elapsed_time  # 仅反映集群整体效率
goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)
```

## main.py 中的 SLO 档位配置
type: comparison
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput

| 指标 | loose | target | tight |
|---|---|---|---|
| TTFT ms | 800 | 500 | 300 |
| TPOT ms | 25 | 15 | 10 |
| E2E ms | 3000 | 2000 | 1500 |
| 达标裁决 | 99% 即 SHIPPABLE | 95% 为 DEGRADED | 低于 95% 即 FAILING |

## 四种常见负载模式
type: comparison
span: 2
from: phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md

| 维度 | 稳态压测（Steady-state） | 斜坡加压（Ramp） | 尖峰冲击（Spike） | 长稳浸泡（Soak） |
|---|---|---|---|---|
| 流量形态 | 恒定 RPS | 从 0 爬升至目标 RPS | 突发 3-10 倍 RPS 后回落 | 长时间恒定 RPS |
| 持续时长 | 30-60 分钟 | 15 分钟 | 2 分钟 | 4-8 小时 |
| 捕捉问题 | 基线性能退化 | 容量拐点与预热异常 | 扩缩容延迟、队列打满、冷启动 | 内存泄漏与连接池漂移 |

## 各压测工具适用场景
type: concepts
from: phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md

- **LLMPerf**: 跑推理基准测试，具备 Rust 加速分词与均值/方差随机提示词。
- **GenAI-Perf**: 需要对齐 NVIDIA 官方参考数据时选用（其 ITL 不含 TTFT）。
- **LLM-Locust**: 团队已重度使用 Locust 时选用，可消除 Python GIL 陷阱。
- **guidellm**: 大规模合成流量基准压测。
- **k6 v2026.1.0**: CI/CD 门控与 SLA 验收测试，原生感知流式且无 GIL。
- **k6 Operator**: 通过 TestRun / PrivateLoadZone CRD 运行分布式压测。
- **Vegeta**: 以恒定速率压测网关或限流策略的饱和阈值。
- **原版 Locust 2.43.3**: 切勿单独用来压测 LLM，存在严重的 GIL 陷阱。

## 运行实验项目
type: annotated-code
lang: bash
span: 2
from: projects/retry-storm-lab/README.md, projects/hedged-request-lab/README.md

```bash
python3 scripts/project_test.py retry-storm-lab --init /tmp/retry-storm-lab-work
python3 scripts/project_test.py retry-storm-lab --all --solution --strict
cd projects/retry-storm-lab/solution
go run . --clients 20 --budget 60 --jitter=false --out /tmp/synchronized.json  # 同步集体等待
go run . --clients 20 --budget 60 --jitter=true --seed 7 --out /tmp/jittered.json  # 带随机种子的抖动分散
go run . --local-http --clients 20 --budget 12 --out /tmp/retry-wire.json  # 真实本地回环 HTTP 流量
node --experimental-strip-types cli.ts /tmp/retry-wire.json  # 校验各类计数器
cd projects/hedged-request-lab/solution
go run . --samples 3 --delay-ms 10 --out /tmp/hedge-report.json  # 主请求 80ms，副请求 5ms
```

## 实验标志位默认值
type: defaults
from: projects/retry-storm-lab/solution/main.go, projects/retry-storm-lab/README.md, projects/hedged-request-lab/solution/main.go, projects/hedged-request-lab/README.md

| 设置 | 默认值 | 说明 |
|---|---|---|
| `--clients` | 20 | 并发客户端数量 |
| `--budget` | 12 | 全局共享重试次数预算 |
| `--base-ms` | 10 | 初始退避等待时间（毫秒） |
| `--max-ms` | 80 | 单次重试等待上限（毫秒） |
| `--attempts` | 4 | 单个客户端最大尝试次数 |
| `--capacity` | 5 | 模拟服务每毫秒的精确处理容量 |
| `--delay-ms` | 10 | 触发对冲请求的等待延迟 |
| `--samples` | 3 | 每种策略采样的请求样本数 |

## 实验错误提示
type: command-table
from: projects/retry-storm-lab/solution/main.go, projects/hedged-request-lab/solution/main.go

| 错误字符串 | 触发条件 |
|---|---|
| `invalid bounded policy` | base 小于 1、cap 小于 base，或 attempts 超过 10 |
| `non-retryable HTTP status` | 状态码不属于 429、502、503 或 504 |
| `server delay exceeds policy cap` | 服务端返回的 Retry-After 超过策略上限 |
| `retry attempts or shared budget exhausted` | 单客户端次数或全局共享预算耗尽 |
| `winner requires HTTP 200` | 快速返回的错误响应不能赢得对冲竞速 |
| `body exceeds 64 KiB` | 响应体超过 64 KiB 读取上限 |
| `no valid response` | 主请求与对冲副请求均失败 |
| `samples must be 1..100` | 样本数量超出允许范围 |

## 单次对冲读请求流程
type: flow
from: projects/hedged-request-lab/stages, projects/hedged-request-lab/README.md

1. **客户端**: 发起主 GET 请求并同时启动延迟定时器。
2. **客户端**: 若定时器触发前主请求已返回有效响应，则取消对冲。
3. **客户端**: 否则最多发起一次副请求（延迟限 0 到 1 秒）。
4. **校验器**: 只有返回 HTTP 200 且带有非空 JSON 值的响应才能胜出。
5. **客户端**: 取消落败请求，并在至多 100ms 内观察其收尾。
6. **回执记录**: 记录迟到响应、未观察到结果的尝试以及胜出延迟。
7. **测试夹具**: 统计在取消信号发出后服务端仍在继续执行的额外工作量。

## 演算示例题
type: qa
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput, projects/retry-storm-lab/stages, projects/hedged-request-lab/stages

- **TTFT 500 ms，100 个 Token 解码耗时 700 ms？** GenAI-Perf 算 `ITL = 700/99 = 7.07 ms`，LLMPerf 算 `ITL = 1200/100 = 12.00 ms`。
- **20 个客户端、最多 4 次尝试、共享预算 12？** 总调用次数至多为 32 次。
- **Base 10、上限 25、无抖动？** 各次退避等待分别为 10、20、25、25。
- **3 条基线样本与 3 条对冲样本？** 客户端发起 3 次对 6 次请求，服务端夹具共记录 9 次工作。
- **样本延迟为 [2,4,10,20,80]？** P50=10，P95=80，最大值=80。
- **主请求 1ms 报 HTTP 500，副请求 15ms 返回有效结果？** 副请求胜出，快速失败的错误不能赢。

## 参考基准与门控准则
type: tips
from: phases/17-infrastructure-and-production/08-inference-metrics-goodput/docs/en.md, phases/17-infrastructure-and-production/22-load-testing-llm-apis/docs/en.md

- TensorRT-LLM 运行 Llama-3.1-8B-Instruct：平均 TTFT 162 ms，平均 TPOT 7.33 ms。
- 面向用户的 70B SLO：TTFT P99 <= 800 ms，TPOT P99 <= 25 ms，goodput >= 99%。
- 按峰值并发的 2 倍施加压力，每个并发点运行 30-50 轮迭代。
- 使用 `--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`。
- CI 门控检查 P50/P95 TTFT、5xx < 5% 与 TPOT 达标，不达标即阻断构建。
- 公布数据时必须附带工具名称、版本、模型、硬件、并发度与提示词分布。
