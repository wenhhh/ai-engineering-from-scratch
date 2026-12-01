---
id: managed-llm-platforms
title: 托管平台与自托管对比
code: MN
subtitle: 选择超大规模云厂商、推理平台或自托管引擎。计算成本、评估容量并缩短冷启动时间。
hue: 28
sources: phases/17-infrastructure-and-production/01-managed-llm-platforms, phases/17-infrastructure-and-production/02-inference-platform-economics, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/28-self-hosted-serving-selection
source_hash: 77ae36ec5381f559
---

## 三大超大规模云厂商对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/01-managed-llm-platforms

| 维度 | Bedrock | Azure OpenAI | Vertex AI |
|---|---|---|---|
| 策略 | 多模型市场 | OpenAI 模型独占 | Gemini 优先 |
| 模型目录 | Claude、Llama、Titan、Mistral、Cohere | GPT、o 系列、DALL·E、Whisper | Gemini 加上 Model Garden |
| 中位 TTFT | 按需约 75 ms | 使用 PTU 约 50 ms | `main.py` 中设为 60 ms |
| 专用容量 | Provisioned Throughput，$21-$50/小时 | PTU，最高可省 70% | 按 Gemini SKU 划分 |
| 盈亏平衡点 | 约为峰值利用率的半数 | ~40-60% 持续利用率 | 较少公开标注 |
| 成本归因 | Application Inference Profiles | 作用域、标签、PTU 预留 | 每团队独立项目，导出 BigQuery |
| 合规保障 | BAA、VPC 端点、护栏 | HIPAA、SOC 2、ISO 27001 | HIPAA、GDPR、按区域驻留 |

## 推理平台横向对比
type: comparison
span: 2
from: phases/17-infrastructure-and-production/02-inference-platform-economics

| 维度 | Fireworks | Together | Baseten | Modal |
|---|---|---|---|---|
| 优化重点 | 低延迟 | 模型目录广度 | 企业级完备度 | Python 原生开发体验 |
| 计费方式 | 按 token | 按 token | 按分钟 | 按秒 |
| `main.py` 费率 | $0.90/百万输出 | $0.88/百万输出 | $0.55/分钟 | $0.48/分钟 |
| 预留保底 | 无 | 无 | 1440 分钟/天 | 60 分钟/天 |
| `main.py` 冷启动 | 1.5 s | 2.0 s | 5.0 s | 2.5 s |
| 关键特性 | 批处理层约为按量价 50% | 200+ 个模型 | Truss，SOC 2 Type II | `@modal.function(gpu="A100")` |

## 何时选用超大规模云厂商
type: concepts
from: phases/17-infrastructure-and-production/01-managed-llm-platforms

- **Bedrock**: 需要在单一 API 与同一套 IAM 权限面背后调用 Claude、Llama 等多种模型。
- **Bedrock**: 需要按团队、产品或功能分摊成本且无需事后拆账处理。
- **Azure OpenAI**: 需要 GPT 模型且借助 PTU 将 P99 TTFT 压在 100 ms 以下。
- **Vertex AI**: 需要 1M-token Gemini 长上下文或多模态输入能力。
- **双供应商策略**: 所有产品关键调用都在两家超大规模云厂商上同时运行。
- **常见组合**: Bedrock 调 Claude，Azure OpenAI 调 GPT，前置统一网关。

## 何时选用推理平台或自托管
type: concepts
from: phases/17-infrastructure-and-production/02-inference-platform-economics, phases/17-infrastructure-and-production/28-self-hosted-serving-selection

- **专用芯片**: 延迟决定成败时使用；语音智能体首选 Groq。
- **Fireworks**: 需要低延迟，并希望以基座模型单价运行 LoRA 微调模型。
- **Together**: 需要在新开源模型发布数天内即刻接入使用。
- **Baseten**: 需要托管微调模型、专用 GPU 及 SOC 2 / HIPAA 合规。
- **Modal**: 团队以 Python 为主力，并希望按秒计费。
- **Replicate**: 按单次预测计费运行图像、视频与音频模型。
- **Anyscale**: 推理只是大型 Ray 计算图中的一个节点。
- **自托管**: 因数据驻留、定制微调、规模降本或无可用托管模型而自行部署。

## 选择自托管推理引擎
type: flow
from: phases/17-infrastructure-and-production/28-self-hosted-serving-selection

1. **CPU 硬件**: 选用 llama.cpp，CPU 场景下没有其他引擎具备竞争力。
2. **AMD 硬件**: 选用搭配 ROCm 的 vLLM；TRT-LLM 绑定 NVIDIA。
3. **Blackwell 硬件**: B200/GB200 上 TRT-LLM 领先，vLLM 与 SGLang 紧随其后。
4. **1 用户规模**: 选用 Ollama，一条命令即可在数秒内吐出首个 token。
5. **10-100 用户规模**: 在单张 GPU 上部署 vLLM。
6. **100-10k 用户规模**: 使用 vLLM production-stack 或 SGLang。
7. **智能体或长前缀负载**: 选用支持 RadixAttention 的 SGLang。
8. **流转链路**: 开发用 Ollama、预发用 llama.cpp、生产用 vLLM；将 GGUF 转为 safetensors。

## 70B 模型冷启动耗时（秒）
type: comparison
span: 2
from: phases/17-infrastructure-and-production/10-cold-start-mitigation

| 阶段 | 原始冷启动 | 预制镜像 | 模型流式加载 | GPU 快照 |
|---|---|---|---|---|
| 节点拉起 | 50.0 | 50.0 | 50.0 | 0.5 |
| 镜像拉取 | 180.0 | 0.0 | 180.0 | 0.0 |
| 权重载入 HBM | 75.0 | 75.0 | 35.0 | 0.0 |
| 引擎初始化 | 20.0 | 20.0 | 20.0 | 2.0 |
| 首次前向推理 | 3.0 | 3.0 | 3.0 | 0.5 |
| 工具 | 无 | Bottlerocket、`EC2NodeClass` | Run:ai Model Streamer | Modal checkpoints |
| 收益 | 共 328s | 节省 2-4 分钟 | 权重加载提速 ~2x | 重启提速 10x |

## 在代码中运行模型对比
type: task-table
span: 2
from: phases/17-infrastructure-and-production/01-managed-llm-platforms/code/main.py, phases/17-infrastructure-and-production/02-inference-platform-economics/code/main.py, phases/17-infrastructure-and-production/10-cold-start-mitigation/code/main.py, phases/17-infrastructure-and-production/28-self-hosted-serving-selection/code/main.py

| 任务 | 代码 |
|---|---|
| 计算各云厂商成本与 TTFT | `simulate(tokens_in_per_day, tokens_out_per_day, sla_ttft_ms, use_ptu)` |
| Azure PTU 盈亏平衡扫描 | `break_even_demo()` |
| 双供应商最低锁定成本 | `lock_in_cost()` |
| 单一平台每日成本 | `cost_per_day(v, tokens_per_day, predictions_per_day)` |
| 按 token 与按分钟盈亏平衡扫描 | `utilization_breakeven()` |
| 组合优化方案的冷启动耗时 | `total_for_stack({"pre_seeded", "streamer"})` |
| 温热池（Warm pool）盈亏平衡 | `warm_pool_break_even(gpu_hourly=4.50, cold_seconds=328, sla_tolerated_drops_per_day=5)` |
| 按硬件/规模/负载选引擎 | `pick_engine(hardware, scale, workload)` |

## 故障排查
type: troubleshooting
from: phases/17-infrastructure-and-production/01-managed-llm-platforms, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/28-self-hosted-serving-selection

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 按需模式下 P99 TTFT 无法满足 100 ms | 共享容量与其他租户流量竞争 | 购买 PTU 或 Provisioned Throughput |
| 低流量时 PTU 账单过高 | 空闲时段仍需为预留容量付费 | 仅在持续利用率达到 ~40-60% 时预留 |
| 相同流量下 Bedrock 账单暴涨 4 倍 | 缺少按功能维度的成本归因 | 通过 Application Inference Profiles 路由调用 |
| Azure 无法统计单次请求成本 | 标签仅作用于资源组级别 | 使用 Application Insights 自定义指标或网关请求头 |
| 某厂商故障导致产品全线宕机 | 单一供应商锁定 | 在统一网关后配置双供应商最低冗余 |
| 缩容至零后首字耗时达 3-8 分钟 | 70B 模型的原始冷启动开销 | 叠加预制镜像、流式加载与 GPU 快照 |
| 新节点恢复快照失败 | GPU 快照与特定 GPU 拓扑绑定 | 在新 SKU 上重新生成检查点 |
| 新项目仍选用 TGI | 已于 2025 年 12 月 11 日进入维护模式 | 默认选用 vLLM 或 SGLang |

## 常见问答
type: qa
from: phases/17-infrastructure-and-production/01-managed-llm-platforms, phases/17-infrastructure-and-production/02-inference-platform-economics, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/28-self-hosted-serving-selection

- **为什么 Bedrock 慢约 25 ms？** 因为采用共享按需容量，而 Azure PTU 为当前租户预留专用 GPU。
- **何时按分钟计费优于按 token 计费？** 文档指出持续利用率超过 ~30%；`main.py` 在按预留分钟计费模型下算出约为 ~60-70%。
- **何时必须维持温热池（warm pool）？** 70B+ 模型要求 TTFT P99 < 60s 时通常不可或缺。
- **维持温热池的成本有多高？** 五条产品线各保留一个温热副本，每月就会消耗 3,600 GPU 小时。
- **为什么在线迁移只搬运 token 而不搬 KV？** 输入文本仅几 KB，而 KV 缓存高达数 GB，重算成本更低。
- **为什么生产环境不推荐 Ollama？** 它比 llama.cpp 慢 15-30%，高并发生产负载下差距可达 3 倍。

## 术语表
type: glossary
from: phases/17-infrastructure-and-production/01-managed-llm-platforms, phases/17-infrastructure-and-production/02-inference-platform-economics, phases/17-infrastructure-and-production/10-cold-start-mitigation, phases/17-infrastructure-and-production/28-self-hosted-serving-selection

- **PTU**: 预置吞吐量单元（Provisioned Throughput Unit），按小时计费的预留推理 GPU。
- **BAA**: 商业伙伴协议（Business Associate Agreement），处理受保护健康信息（PHI）所必需，三家云厂商均提供。
- **Application Inference Profile**: 带标签的 Bedrock 配置档案，可在 CloudWatch 中按档案统计成本。
- **Truss**: Baseten 的模型声明清单，用于定义依赖、密钥与服务配置。
- **FireAttention**: Fireworks 自研的高性能注意力内核。
- **RayTurbo**: Anyscale 在 Ray 之上构建的专有推理引擎。
- **min_workers**: 无服务器平台保活实例数；`min_workers=1` 即相当于温热池。
- **GGUF**: llama.cpp 的权重文件格式，内置多种 K-quant 量化变体。
