---
id: sglang-serving
title: 使用 SGLang 部署大模型服务
code: LS
subtitle: 启动、评估容量、压测并排查 SGLang 推理服务器问题。适用 SGLang 0.5.22。
hue: 200
sources: manuals/sglang-101
source_hash: d4057aba62df5165
---

## 启动服务
type: annotated-code
lang: bash
from: manuals/sglang-101/capture/gpu/out-l4/server-default.command.txt, manuals/sglang-101/capture/README.md, manuals/sglang-101/sections/1-1-install-sglang-and-serve-your-first-model.md

```bash
export HF_HUB_OFFLINE=1   # 模型已缓存后禁止联网访问 Hub
sglang serve --model-path <model> --host 127.0.0.1 --port 30000 --enable-cache-report --enable-metrics --mem-fraction-static 0.85   # L4 推荐启动参数
curl http://127.0.0.1:30000/ready   # 就绪并接收请求时返回 200
```

## 三进程架构
type: architecture
from: manuals/sglang-101/sections/2-1-sglang-serve-and-the-three-processes.md, manuals/sglang-101/sections/3-1-kv-bytes-per-token-and-the-kv-pool.md

```arch
node | client | 1,1 | 客户端 | POST /generate | client
node | tok | 2,1 | TokenizerManager | 文本转词元 ID | process
node | sched | 3,1 | Scheduler | 批调度与 KV 池 | process
node | detok | 4,1 | Detokenizer | ID 转回文本 | process
node | gpu | 3,2 | GPU 模型 | 前向计算 | model
node | kv | 3,3 | KV 缓存池 | 按词元槽位 | store
edge | client | tok | HTTP
edge | tok | sched | ZMQ
edge | sched | gpu | 批次
edge | sched | kv | 槽位
edge | sched | detok | IDs
edge | detok | client | 文本
```

## 请求与检查操作
type: task-table
from: manuals/sglang-101/sections/1-1-install-sglang-and-serve-your-first-model.md, manuals/sglang-101/sections/2-5-streaming-stop-strings-and-the-openai-api.md, manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md, manuals/sglang-101/sections/4-6-deterministic-inference-and-logprobs.md, manuals/sglang-101/sections/7-1-operating-sglang.md

| 任务 | 代码 |
|---|---|
| 发送原生生成请求 | `POST /generate` |
| 使用 OpenAI 对话格式请求 | `POST /v1/chat/completions` |
| 读取单次请求的缓存命中数 | `meta_info` 字段 `cached_tokens` |
| 探测服务就绪状态 | `/ready` |
| 固定基准测试请求长度分布 | `--random-range-ratio 1.0` |
| 扫描单个并发上限 | `--max-concurrency 8` |
| 按固定到达速率压测 | `--request-rate <rate>` |
| 测试输出确定性 | `python3 -m sglang.test.test_deterministic --n-trials 50 --test-mode single` |

## 压测你的服务器
type: command-table
from: manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md

| 命令 | 作用 |
|---|---|
| `python -m sglang.benchmark.serving --backend sglang --port 30000 --dataset-name random --num-prompts 32 --max-concurrency 8 --seed 7` | 以最多 8 并发发送 32 条随机提示词并打印报告 |
| `--random-input-len 512 --random-output-len 128` | 指定提示词与生成答案长度 |
| `--random-range-ratio 1.0` | 严格保持指定长度；默认 0.0 时平均长度减半 |
| `--request-rate <rate>` | 按时间表发送请求，模拟真实流量下服务器排队积压 |

## 关键默认参数
type: defaults
from: manuals/sglang-101/sections/r-1-flags-and-defaults.md, manuals/sglang-101/sections/2-2-the-scheduler-loop-and-schedule-policy.md, manuals/sglang-101/sections/2-3-admission-and-retraction.md, manuals/sglang-101/sections/3-5-eviction-policies-and-hicache.md, manuals/sglang-101/sections/6-4-sgl-model-gateway.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `--schedule-policy` | `fcfs` | 论文中的 `lpm` 策略并非默认值 |
| `--schedule-conservativeness` | 1.0 | 日志出现请求回撤时调高此值 |
| `--radix-eviction-policy` | `lru` | 实测命中率后再决定是否修改 |
| `--kv-cache-dtype` | `auto` | 保持与模型权重相同的数据类型 |
| `--stream-interval` | 1 | 每生成一个步长即流式返回 |
| `--tp-size` | 1 | 单卡即可放下权重时用单卡 |
| `--cache-threshold` | 0.3 | 网关判定前缀亲和路由的匹配率阈值 |

## 常见错误修复
type: troubleshooting
from: manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md, manuals/sglang-101/sections/2-3-admission-and-retraction.md, manuals/sglang-101/sections/6-1-tp-size-dp-size-and-attn-dp-size.md, manuals/sglang-101/sections/4-1-forwardmode-and-cuda-graphs.md, manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 32 并发下报 `RuntimeError: [METAL] Command buffer execution failed` | 缓存池按可用显存 87% 分配过大 | 传入 `--mem-fraction-static 0.4` 并重启 |
| GPU 仍有空余显存但中位 TTFT 近 28 秒 | 准入控制因池满将请求留在队列 | 调高 `--schedule-conservativeness` 或降低 `--max-running-requests` |
| 循环打印 `KV cache pool is full. Retract requests.` | 显存预估过于激进 | 调高 `--schedule-conservativeness` 并发送真实的 `max_new_tokens` |
| `RuntimeError: The memory capacity is unbalanced` | TP 中某张卡与其他 Pod 共享显存 | 清理占用另一张卡的进程后重启，无参数可关闭该检查 |
| 高负载下日志显示 `cuda graph: False` | 解码批大小超出图捕获上限 | 将 `--cuda-graph-max-bs-decode` 设为峰值并发数 |
| `ambiguous option: --cuda-graph-max-bs` | v0.5.22 已将该参数拆分 | 改用 `--cuda-graph-max-bs-decode` 或 `--cuda-graph-max-bs-prefill` |
| 重复请求 `#cached-token: 0` | 系统提示词开头夹带了随机 ID | 将随机 ID 移到末尾或直接去掉 |

## 调优顺序
type: flow
from: manuals/sglang-101/sections/7-1-operating-sglang.md, manuals/sglang-101/sections/5-1-sglang-benchmark-serving.md, manuals/sglang-101/sections/6-1-tp-size-dp-size-and-attn-dp-size.md

1. **Measure**: 用 `sglang.benchmark.serving` 加 `--random-range-ratio 1.0` 测试三组并发上限。
2. **Memory**: 在任何共享机器上显式设置 `--mem-fraction-static`。
3. **Prompts**: 共享文本放最前，避免在开头插入请求 ID。
4. **Cap**: 将 `--max-running-requests` 设在实测吞吐拐点处。
5. **Kernels**: 每次仅调整一项 CUDA 图或注意力后端参数。
6. **Parallelism**: 仅当单副本饱和时再增加 `--tp-size` 或 `--dp-size`。

## 关键监控指标
type: concepts
from: manuals/sglang-101/sections/5-2-the-metrics-endpoint.md, manuals/sglang-101/sections/1-3-what-the-server-does-with-your-request.md, manuals/sglang-101/sections/2-5-streaming-stop-strings-and-the-openai-api.md

- **sglang:token_usage**: 接近 1.0 说明 KV 缓存池已满。
- **sglang:num_queue_reqs**: 连续数分钟大于 0 说明服务已越过性能拐点。
- **sglang:cache_hit_rate**: 仅反映单周期瞬时值，真实命中率应基于 `sglang:prefill_effective_tokens_total` 计算。
- **cached_tokens**: 本次请求从前缀缓存中复用的提示词词元数。
- **Goodput**: 同时满足 TTFT 与 TPOT 目标的每秒请求数。

## 已记录事故与案例
type: concepts
from: manuals/sglang-101/sections/2-2-the-scheduler-loop-and-schedule-policy.md, manuals/sglang-101/sections/4-2-attention-backend.md, manuals/sglang-101/sections/4-4-speculative-decoding.md, manuals/sglang-101/sections/3-4-prefix-friendly-prompts.md

- **Issue #36889**: Mamba 上限把最大请求数限制为 2，且仅在一条 info 日志中提示。
- **Issue #17411**: FlashInfer 某次升级导致 Hopper 架构解码变慢七倍。
- **Issue #5274**: EAGLE-3 使 batch-1 速度翻倍，但 20 并发吞吐下降四分之一。
- **Issue #35129**: 移除按会话生成的前缀哈希后，缓存命中率从 66.8% 跃升至 94.4%。

## 术语表
type: glossary
from: manuals/sglang-101/sections/1-3-what-the-server-does-with-your-request.md, manuals/sglang-101/sections/3-1-kv-bytes-per-token-and-the-kv-pool.md, manuals/sglang-101/sections/6-2-moe-serving-deepep-and-eplb.md, manuals/sglang-101/sections/6-3-prefill-decode-disaggregation.md

- **ITL**: 词元间延迟（Inter-token Latency），相邻生成词元的时间间隔。
- **MLA**: 多头潜在注意力（Multi-Head Latent Attention），DeepSeek 采用的紧凑 KV 布局。
- **MoE**: 混合专家（Mixture of Experts），每个词元仅激活少数专家子网络。
- **EPLB**: 跨 GPU 的专家放置负载均衡（Expert Placement Load Balancing）。
- **PD**: 预填充与解码分离（Prefill-Decode Disaggregation），两阶段由独立服务器承担。

## 常见问答
type: qa
from: manuals/sglang-101/sections/2-1-sglang-serve-and-the-three-processes.md, manuals/sglang-101/sections/3-2-mem-fraction-static-and-startup-sizing.md, manuals/sglang-101/sections/7-1-operating-sglang.md

- **TTFT 很高但 GPU 却空闲，该排查哪里？** 先检查分词器进程，再去排查内核。
- **为什么调大缓存池后吞吐没有提升？** 在实测 64 用户并发下，缓存池从未装满。
- **生产环境可以直接部署 `latest` 标签吗？** 不要，应锁定具体版本标签（如 `v0.5.22`）。

## 实践提示
type: tips
from: manuals/sglang-101/sections/2-5-streaming-stop-strings-and-the-openai-api.md, manuals/sglang-101/sections/2-1-sglang-serve-and-the-three-processes.md, manuals/sglang-101/sections/5-2-the-metrics-endpoint.md, manuals/sglang-101/sections/7-1-operating-sglang.md

- 启动服务时务必开启 `--enable-cache-report` 与 `--enable-metrics`。
- 为客户端配置并发前，先查看启动日志中打印的缓存池总容量。
- 停止服务时只向主进程发送 SIGTERM。
- 存活探针请配置 `SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION=false`。
