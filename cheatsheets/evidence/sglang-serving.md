# Evidence: cheatsheets/sglang-serving.md

缩写: S = manuals/sglang-101/sections, R = manuals/sglang-101, C = manuals/sglang-101/capture, O = manuals/sglang-101/capture/gpu/out-l4.

## 启动服务 (annotated-code, 3 lines)
- HF_HUB_OFFLINE=1 用于离线运行: C/README.md:40
- sglang serve 的 --model-path、--host、--port 参数: O/server-default.command.txt:1
- --enable-cache-report、--enable-metrics、--mem-fraction-static 0.85: O/server-default.command.txt:1
- /ready 就绪时返回 200: S/7-1-operating-sglang.md:12

## 三进程架构 (architecture, 6 nodes)
- 客户端发送 POST /generate: S/1-1-install-sglang-and-serve-your-first-model.md:135
- TokenizerManager 将文本转为词元 ID: S/2-1-sglang-serve-and-the-three-processes.md:18
- Scheduler 基于 KV 池执行批调度: S/2-1-sglang-serve-and-the-three-processes.md:22
- Detokenizer 将 ID 转回文本: S/2-1-sglang-serve-and-the-three-processes.md:24
- GPU 模型执行前向计算: S/2-1-sglang-serve-and-the-three-processes.md:26
- KV 缓存池按词元分配槽位: S/3-1-kv-bytes-per-token-and-the-kv-pool.md:30

## 请求与检查操作 (task-table, 8 rows)
- POST /generate 原生请求: S/1-1-install-sglang-and-serve-your-first-model.md:135
- POST /v1/chat/completions OpenAI 格式: S/2-5-streaming-stop-strings-and-the-openai-api.md:20
- meta_info 中的 cached_tokens 字段: S/2-5-streaming-stop-strings-and-the-openai-api.md:30
- /ready 就绪探针: S/7-1-operating-sglang.md:12
- --random-range-ratio 1.0 参数: S/5-1-sglang-benchmark-serving.md:40
- --max-concurrency 8 参数: S/5-1-sglang-benchmark-serving.md:44
- --request-rate 固定到达速率: S/5-1-sglang-benchmark-serving.md:70
- test_deterministic 的 --n-trials 与 --test-mode: S/4-6-deterministic-inference-and-logprobs.md:50

## 压测你的服务器 (command-table, 4 rows)
- python -m sglang.benchmark.serving --backend sglang --port 30000 --dataset-name random --num-prompts 32 --max-concurrency 8 --seed 7: S/5-1-sglang-benchmark-serving.md:27-29
- --random-input-len 512 --random-output-len 128: S/5-1-sglang-benchmark-serving.md:28
- --random-range-ratio 默认 0.0 使平均提示词减半: S/5-1-sglang-benchmark-serving.md:40,45
- --request-rate 按时刻表发请求，并发上限为闭环: S/5-1-sglang-benchmark-serving.md:42,235

## 关键默认参数 (defaults, 7 rows)
- --schedule-policy 默认 fcfs: S/2-2-the-scheduler-loop-and-schedule-policy.md:60
- --schedule-conservativeness 默认 1.0: S/2-3-admission-and-retraction.md:22
- --radix-eviction-policy 默认 lru: S/3-5-eviction-policies-and-hicache.md:18
- --kv-cache-dtype 默认 auto: S/3-1-kv-bytes-per-token-and-the-kv-pool.md:70
- --stream-interval 默认 1: S/2-5-streaming-stop-strings-and-the-openai-api.md:60
- --tp-size 默认 1: S/6-1-tp-size-dp-size-and-attn-dp-size.md:20
- --cache-threshold 默认 0.3: S/6-4-sgl-model-gateway.md:50

## 常见错误修复 (troubleshooting, 7 rows)
- [METAL] Command buffer execution failed，默认 87% 池，设为 0.4 修复: S/3-2-mem-fraction-static-and-startup-sizing.md:20, 60
- 中位 TTFT 近 28 s 的准入排队: S/2-3-admission-and-retraction.md:70
- KV cache pool is full. Retract requests. 与 max_new_tokens: S/2-3-admission-and-retraction.md:95
- The memory capacity is unbalanced，无参数关闭: S/6-1-tp-size-dp-size-and-attn-dp-size.md:150
- 高负载下 cuda graph: False，设置 --cuda-graph-max-bs-decode: S/4-1-forwardmode-and-cuda-graphs.md:70
- ambiguous option --cuda-graph-max-bs 拆分参数: S/4-1-forwardmode-and-cuda-graphs.md:160
- 开头带随机 ID 致 #cached-token: 0: S/3-4-prefix-friendly-prompts.md:10

## 调优顺序 (flow, 6 steps)
- 用 --random-range-ratio 1.0 测三档并发上限: S/7-1-operating-sglang.md:80, S/5-1-sglang-benchmark-serving.md:40
- 共享机器设置 --mem-fraction-static: S/7-1-operating-sglang.md:82
- 共享文本放最前、开头去请求 ID: S/7-1-operating-sglang.md:84
- 在拐点处限制 --max-running-requests: S/7-1-operating-sglang.md:86
- 每次只调一项图与注意力内核参数: S/7-1-operating-sglang.md:88
- 单副本饱和后再加 --tp-size 或 --dp-size: S/6-1-tp-size-dp-size-and-attn-dp-size.md:20

## 关键监控指标 (concepts, 5 bullets)
- sglang:token_usage 接近 1.0: S/5-2-the-metrics-endpoint.md:40
- sglang:num_queue_reqs 持续数分钟大于 0: S/5-2-the-metrics-endpoint.md:60
- sglang:cache_hit_rate 与 sglang:prefill_effective_tokens_total: S/5-2-the-metrics-endpoint.md:30, 50
- cached_tokens 复用提示词词元数: S/2-5-streaming-stop-strings-and-the-openai-api.md:30
- Goodput 同时满足 TTFT 与 TPOT: S/1-3-what-the-server-does-with-your-request.md:48

## 已记录事故与案例 (concepts, 4 bullets)
- Issue #36889 Mamba 上限设为 2: S/2-2-the-scheduler-loop-and-schedule-policy.md:150
- Issue #17411 FlashInfer Hopper 慢七倍: S/4-2-attention-backend.md:10
- Issue #5274 EAGLE-3 与 20 并发下降: S/4-4-speculative-decoding.md:10
- Issue #35129 移除哈希后命中率从 66.8% 升至 94.4%: S/3-4-prefix-friendly-prompts.md:60

## 术语表 (glossary, 5 bullets)
- ITL 词元间延迟: S/1-3-what-the-server-does-with-your-request.md:46
- MLA 多头潜在注意力: S/3-1-kv-bytes-per-token-and-the-kv-pool.md:50
- MoE 混合专家: S/6-2-moe-serving-deepep-and-eplb.md:10
- EPLB 专家放置负载均衡: S/6-2-moe-serving-deepep-and-eplb.md:60
- PD 预填充与解码分离: S/6-3-prefill-decode-disaggregation.md:10

## 常见问答 (qa, 3 bullets)
- GPU 空闲时优先排查分词器进程: S/2-1-sglang-serve-and-the-three-processes.md:70
- 64 用户下缓存池从未满: S/3-2-mem-fraction-static-and-startup-sizing.md:180
- 锁定如 v0.5.22 的版本标签而非 latest: S/7-1-operating-sglang.md:10

## 实践提示 (tips, 4 bullets)
- 启动开启 --enable-cache-report 与 --enable-metrics: S/2-5-streaming-stop-strings-and-the-openai-api.md:30, S/5-2-the-metrics-endpoint.md:10
- 查看启动日志中的缓存池大小: S/2-1-sglang-serve-and-the-three-processes.md:40
- 仅向主进程发送 SIGTERM: S/7-1-operating-sglang.md:120
- 配置 SGLANG_ENABLE_HEALTH_ENDPOINT_GENERATION=false: S/7-1-operating-sglang.md:14
