---
id: serving-engines-compared
title: 推理服务引擎对比
code: SN
subtitle: 并排对比 vLLM、SGLang、TRT-LLM 与 llama.cpp：调度器、KV 复用、精度、卸载及选型策略。
hue: 262
sources: phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache, phases/17-infrastructure-and-production/28-self-hosted-serving-selection
source_hash: 10f3cd426efa2a3c
---

## 引擎横向对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/28-self-hosted-serving-selection

| 维度 | vLLM | SGLang | TRT-LLM | llama.cpp |
|---|---|---|---|---|
| 核心机制 | PagedAttention、连续批处理、分块预填充 | RadixAttention、缓存感知调度器 | NVFP4 权重、FP8 KV、MTP | CPU 端最快、支持模型最广 |
| 调度策略 | V1 调度器，FCFS | 深度优先派发，分支级 LRU | 预填充/解码分离部署 | 线程调度完全可控 |
| 硬件支持 | NVIDIA、AMD ROCm | NVIDIA、AMD | 仅 NVIDIA（Blackwell） | CPU、Apple Silicon Metal |
| 标杆性能 | H100 70B FP8 达 2,200–2,400 tok/s | 8B 约 16,200 vs ~12,500 tok/s | GB200 NVL72 每百万词元 $0.012 | Ollama 慢 15–30% |
| 权重格式 | HF safetensors | HF safetensors | 按 GPU SKU 预编译 | GGUF |
| 明显短板 | 重前缀复用负载较弱 | 无共享前缀时退回 vLLM 水平 | 不支持 AMD、Intel 与 ARM | 非生产主力推理管线 |

## 各引擎适用场景
type: concepts
from: phases/17-infrastructure-and-production/28-self-hosted-serving-selection, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache

- **vLLM**: 通用对话、百人以上并发、AMD GPU 或混合硬件环境。
- **SGLang**: 共享长前缀的智能体、RAG 与多轮对话。
- **TRT-LLM**: 纯 NVIDIA 基础设施且在 Blackwell 上对成本极度敏感的负载。
- **llama.cpp**: CPU、边缘端或 Apple Silicon 本地设备。
- **Ollama**: 开发者个人笔记本单用户使用，不宜作为多人共享生产服务。
- **TGI**: 仅限存量部署维护，自 2025 年 12 月 11 日起已进入维护模式。
- **原生 CPU 卸载**: 单个推理引擎出现 HBM 显存压力时使用。
- **LMCache**: 多引擎共享前缀缓存，或发生频繁抢占时使用。

## vLLM 调度器主循环
type: annotated-code
lang: python
from: phases/17-infrastructure-and-production/04-vllm-serving-internals/docs/en.md

```python
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)  # 释放已完成序列的 KV 块
    while WAITING and have_free_blocks_for(WAITING[0]):  # 有空闲 KV 块时准入等待队列
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))  # 例如每次 512 词元
        else:
            batch.append(decode_one_token(s))  # 解码阶段每次 1 词元
    run_forward(batch)  # 合并为单次 GPU 前向调用
```

## 基数树中的单次请求路径
type: flow
from: phases/17-infrastructure-and-production/06-sglang-radixattention/docs/en.md

1. **Request**: 传入系统提示词 + `"Context: <doc A>"` + `"Question: Carol"`。
2. **Scheduler**: 遍历基数树，命中系统提示词前缀，直接复用 124 个块。
3. **Scheduler**: 继续匹配文档 A 分支，再复用 31 个块。
4. **Allocator**: 仅需为 `"Question: Carol"` 分配 4 个新块。
5. **Result**: 只需预填充 4 块而非 160 块，预填充计算量减少约 40 倍。
6. **Eviction**: 当缓存满时，从最久未使用的叶子节点逐条淘汰整条分支。

## 生产级推理架构栈
type: architecture
from: phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/docs/en.md

```arch
node | client | 1,1 | 客户端 | 推理请求 | client
node | router | 2,1 | 路由层 | 缓存感知, KV 事件 | process
node | eng | 3,1 | vLLM 引擎 | 每卡或 TP/PP 组 | gpu
node | conn | 3,2 | Connector API | v0.9.0+, 0.11 异步 | process
node | lmc | 2,2 | LMCache 服务 | 共享 CPU 内存 | store
node | ceph | 1,2 | Ceph/S3 层 | 内存之下落盘层 | store
node | obs | 3,3 | 可观测性 | Prometheus/OTel | process
edge | client | router | HTTP
edge | router | eng | 路由
edge | eng | conn | 卸载
edge | conn | lmc | 存储
edge | lmc | ceph | 溢出
edge | eng | obs | 采集
```

## main.py 中的精度与栈经济性
type: comparison
span: 2
from: phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell

| 维度 | H100 + BF16 + vLLM | H100 + FP8 + vLLM | B200 + NVFP4 + FP8 + TRT-LLM | GB200 NVL72 + TRT-LLM + Dyn |
|---|---|---|---|---|
| 单卡 HBM (GB) | 80 | 80 | 192 | 192 |
| HBM 带宽 (TB/s) | 3.35 | 3.35 | 8.00 | 8.00 |
| 权重位数 | 16 | 8 | 4 | 4 |
| KV 缓存位数 | 16 | 8 | 8 | 8 |
| MTP 倍率 | 1.0 | 1.0 | 1.8 | 1.8 |
| 分离部署倍率 | 1.0 | 1.0 | 1.6 | 2.5 |
| 每 GPU 小时单价 | 2.50 | 2.50 | 4.80 | 6.20 |

## 运行模拟器
type: task-table
from: phases/17-infrastructure-and-production/04-vllm-serving-internals/code/main.py, phases/17-infrastructure-and-production/06-sglang-radixattention/code/main.py, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell/code/main.py, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache/code/main.py, phases/17-infrastructure-and-production/28-self-hosted-serving-selection/code/main.py

| 任务 | 代码 |
|---|---|
| 静态批处理模拟 | `simulate_static(reqs, batch=16)` |
| 连续批处理加分块 | `simulate_continuous(reqs, chunked=True)` |
| 缓存感知基数树调度 | `simulate(requests, "CACHE_AWARE")` |
| 乱序前缀工作负载 | `workload_scrambled(n=80, docs=4)` |
| 各部署栈 HBM 占用 | `hbm_footprint_gb(params_b, active_b, seq_len, stack)` |
| 每百万词元推理成本 | `cost_per_million_tokens(active_b, stack)` |
| HBM 压力下的 LMCache | `simulate("LMCACHE", reqs)` |
| 按约束选择引擎 | `pick_engine(hardware, scale, workload)` |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 长提示词到达时解码卡顿 | 预填充阻塞解码步骤 | 开启分块预填充，P99 ITL 从 ~50 ms 降至 ~15 ms |
| 共享提示词命中率仅 7% | 动态内容放在了前缀开头 | 将不可变前缀置于最前，命中率从 7% 升至 74% |
| 6.4 倍前缀加速消失 | 每次请求模板拼接顺序变化 | 固定各模板组件的拼接顺序 |
| HBM 100% 满载且重复预填充 | 抢占不断驱逐 KV 缓存 | 启用原生 CPU 卸载或 LMCache |
| 开启 LMCache 后慢了 3–5% | 当前 HBM 压力很低 | 关闭 LMCache 以省去搬运开销 |
| NVFP4 后推理准确率下降 | 推理任务对 FP4 权重敏感 | 改用 FP8 权重搭配 FP4 激活 |
| FP4 KV 缓存下注意力崩溃 | KV 需要更高的动态范围 | 保持 KV 缓存使用 FP8 精度 |
| 多特性组合运行时报错 | 当前组合不在支持矩阵中 | 核对对应版本的特性兼容矩阵 |

## 常见问答
type: qa
from: phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache

- **为什么 FCFS 不适合前缀复用负载？** 它会为了准入一个短前缀新请求而驱逐热门前缀分支。
- **分块预填充主要保护哪项指标？** 保护 TTFT 尾延迟与 ITL，而不是平均吞吐量。
- **TRT-LLM 的 7 倍差距从何而来？** 源自 HBM 带宽、NVFP4 权重、MTP 与预填充/解码分离。
- **低于 1K 词元的提示词适合用 LMCache 吗？** 不适合，跨内存搬运耗时大于直接重新预填充。
- **需要手动开启 PagedAttention 吗？** 无需参数，它是 vLLM 唯一的默认块分配器。
- **vLLM 也能复用前缀吗？** 可以，开启 `--enable-prefix-caching`；而 SGLang 原生基数树优先。

## 术语表
type: glossary
from: phases/17-infrastructure-and-production/04-vllm-serving-internals, phases/17-infrastructure-and-production/06-sglang-radixattention, phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache

- **ITL**: 词元间延迟（Inter-token Latency），相邻两个解码词元的时间间隔。
- **TTFT**: 首词元延迟（Time to First Token），包含预填充、排队与网络传输。
- **FCFS**: 先来先服务（First-Come First-Served），容易破坏前缀局部性。
- **NVFP4**: NVIDIA 面向权重与激活的 4-bit 微缩放格式。
- **MTP**: 多词元预测（Multi-Token Prediction），TRT-LLM 内置草稿加速机制。
- **MXFP8**: Blackwell Tensor Core 支持的微缩放 FP8 变体。
- **Connector API**: vLLM 0.9.0+ 引入的可插拔 KV 存储接口。
- **Preemption**: 当 HBM 耗尽时将部分请求 KV 缓存换出的抢占操作。
