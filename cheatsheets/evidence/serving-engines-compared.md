# Evidence: cheatsheets/serving-engines-compared.md

缩写: P17 = phases/17-infrastructure-and-production. L04 = P17/04-vllm-serving-internals, L06 = P17/06-sglang-radixattention, L07 = P17/07-tensorrt-llm-blackwell, L18 = P17/18-vllm-production-stack-lmcache, L28 = P17/28-self-hosted-serving-selection. d = docs/en.md, c = code/main.py.

## 引擎横向对比 (comparison)
- 核心机制：vLLM 三大默认特性 L04/d:3；SGLang RadixAttention 与缓存感知调度 L06/d:3, 113-115；TRT-LLM NVFP4/FP8/MTP L07/d:3, 35-37；llama.cpp CPU 最快且支持最广 L28/d:3, 29
- 调度策略：V1 调度器 L04/d:45；FCFS L06/d:3；深度优先与分支级 LRU L06/d:48-49；分离部署 L07/d:44；线程可控 L28/d:3
- 硬件支持：vLLM AMD ROCm L28/d:39；SGLang 支持 AMD L28/d:39；TRT-LLM 仅 NVIDIA L28/d:123, L07/d:65；Apple Silicon Metal L28/d:45
- 标杆性能：2,200–2,400 tok/s L04/d:65；~16,200 vs ~12,500 L06/d:55；GB200 NVL72 $0.012/M L07/d:51；Ollama 慢 15–30% L28/d:30
- 权重格式：HF safetensors 与 GGUF L28/d:77；按 GPU SKU 编译 L07/d:65
- 短板：重前缀默认选 SGLang L06/d:87；唯一提示词退回 vLLM 水平 L06/d:77-79；不支持 AMD/Intel/ARM L07/d:65；生产主流是 vLLM L28/d:77

## 各引擎适用场景 (concepts)
- vLLM 通用对话百人并发 L28/d:32, 59；AMD 或混合硬件 L28/d:39, L07/d:65
- SGLang 智能体、RAG 与长系统提示词: L06/d:71-74, L28/d:61-63
- TRT-LLM 仅 NVIDIA、Blackwell 成本主导: L07/d:65, 69
- llama.cpp CPU、边缘端、Apple Silicon: L28/d:29, 37, 45
- Ollama 开发笔记本，非共享生产: L28/d:30, 81
- TGI 于 2025 年 12 月 11 日进入维护模式: L28/d:71-73
- 原生 CPU 卸载适用单引擎 HBM 压力: L18/d:51
- LMCache 适用多引擎共享前缀与频繁抢占: L18/d:51, L18/d:66

## vLLM 调度器主循环 (annotated-code)
- 循环代码行（略去 L04/d:83 空行与整行注释）: L04/d:74-91
- 512 词元、1 词元与单次融合 GPU 调用注释: L04/d:87, 89, 91

## 基数树中的单次请求路径 (flow)
1. 系统提示词 + doc A + Question: Carol: L06/d:42
2. 复用 124 个块: L06/d:42
3. 复用 31 个块: L06/d:42
4. 为 Question: Carol 分配 4 个新块: L06/d:42
5. 共 160 块，节省约 40 倍: L06/d:42
6. 从最久未用叶子淘汰整条分支: L06/d:49

## 生产级推理架构栈 (architecture, 7 nodes, 6 edges)
- 客户端发送请求进入服务栈: L18/d:3
- 缓存感知路由器与 KV 事件: L18/d:31
- 每 GPU 或 TP/PP 组部署引擎: L18/d:32
- Connector API v0.9.0+，0.11.0 支持异步: L18/d:41, 43
- LMCache 服务端与共享 CPU DRAM: L18/d:49
- Ceph/S3 磁盘层位于 DRAM 之下: L18/d:49, 116
- Prometheus、Grafana、OTel 可观测性: L18/d:34

## main.py 中的精度与栈经济性 (comparison)
- 每卡 HBM GB 行 (80, 80, 192, 192): L07/c:22, 32-36
- HBM 带宽 TB/s 行 (3.35, 3.35, 8.00, 8.00): L07/c:23, 32-36
- 权重位数行 (16, 8, 4, 4): L07/c:24, 32-36
- KV 缓存位数行 (16, 8, 8, 8): L07/c:25, 32-36
- MTP 倍率行 (1.0, 1.0, 1.8, 1.8): L07/c:26, 32-36
- 分离部署倍率行 (1.0, 1.0, 1.6, 2.5): L07/c:27, 32-36
- 每 GPU 小时价格行 (2.50, 2.50, 4.80, 6.20): L07/c:28, 32-36

## 运行模拟器 (task-table)
- simulate_static(reqs, batch=16): L04/c:98
- simulate_continuous(reqs, chunked: bool): L04/c:124
- simulate(requests, scheduler) 与 CACHE_AWARE: L06/c:87, 90
- workload_scrambled(n=80, docs=4): L06/c:132
- hbm_footprint_gb(params_b, active_b, seq_len, stack): L07/c:40
- cost_per_million_tokens(active_b, stack): L07/c:60
- simulate(config, reqs) 与 LMCACHE: L18/c:41, 69
- pick_engine(hardware, scale, workload): L28/c:9

## 故障排查 (troubleshooting)
- 长提示词冻结解码，分块预填充使 P99 ITL ~50 降至 ~15 ms: L04/d:49-51, 69
- 移除前缀开头动态内容使命中率 7% 升至 74%: L06/d:65-67, L06/c:170
- 保持模板顺序一致获得 6.4x 收益: L06/d:63
- HBM 100% 抢占导致重复预填充，用原生卸载或 LMCache: L18/d:19, L18/d:47-51
- 低负载开启约 3–5% 额外开销，应关闭: L18/d:57, 70, 83
- FP4 权重损伤推理，改用 FP8 权重配 FP4 激活: L07/d:59
- KV 降到 FP4 破坏注意力，保持 FP8 KV: L07/d:29, 37
- 按版本核对特性兼容矩阵: L04/d:61

## 常见问答 (qa)
- FCFS 驱逐长前缀热门分支: L06/d:25, 51
- 分块预填充保护 TTFT 尾延迟: L04/d:14, 47
- 7x 差距来自带宽、NVFP4、MTP 与分离部署: L07/c:93-97
- 低于 1K 词元传输耗时大于重算: L18/d:71
- 无需标志位，唯一默认分配器: L04/d:33
- vLLM 需 --enable-prefix-caching，SGLang 基数树优先: L06/d:87

## 术语表 (glossary)
- ITL 词条: L04/d:132
- TTFT 词条: L04/d:131
- FCFS 词条: L06/d:117
- NVFP4 词条: L07/d:100
- MTP 词条: L07/d:103
- MXFP8 词条: L07/d:101
- Connector API 词条: L18/d:110
- Preemption 词条: L18/d:114
