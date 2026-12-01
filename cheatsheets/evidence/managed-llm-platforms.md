# Evidence: cheatsheets/managed-llm-platforms.md

缩写: P17 = phases/17-infrastructure-and-production. L01 = P17/01-managed-llm-platforms, L02 = P17/02-inference-platform-economics, L10 = P17/10-cold-start-mitigation, L28 = P17/28-self-hosted-serving-selection. d = docs/en.md, c = code/main.py.

## 三大超大规模云厂商对比 (comparison)
- 策略（市场、OpenAI 独占、Gemini 优先）: L01/d:29, 31, 33
- 目录 Claude, Llama, Titan, Mistral, Cohere: L01/d:29. GPT, o 系列, DALL·E, Whisper: L01/d:31. Gemini 与 Model Garden: L01/d:33
- 中位 TTFT ~75 ms 按需，~50 ms 配 PTU: L01/d:75-76. Vertex 在 main.py 中 60 ms: L01/c:31
- Provisioned Throughput $21-$50/小时: L01/d:45. PTU 最高省 70%: L01/d:43, 79. 按 Gemini SKU: L01/d:47
- 盈亏平衡约峰值半数: L01/d:45. ~40-60% 持续利用率: L01/d:43, 78. 较少公开: L01/d:47
- Application Inference Profiles: L01/d:51. 作用域、标签与 PTU 预留: L01/d:55. 每团队项目与 BigQuery Billing Export: L01/d:53
- 合规行: L01/d:67-69

## 推理平台横向对比 (comparison)
- 优化重点（延迟、目录广度、企业完备度、Python 原生 DX）: L02/d:3
- 按 token、按分钟、按秒计费: L02/d:19, 59
- 费率 0.90, 0.88, 0.55, 0.48: L02/c:27-30
- 预留保底 1440 与 60: L02/c:29-30. 字段定义: L02/c:23
- 冷启动 1.5, 2.0, 5.0, 2.5 s: L02/c:27-30
- 批处理层 ~50%: L02/d:38. 200+ 模型: L02/d:45. Truss, SOC 2 Type II: L02/d:51, 53. @modal.function(gpu="A100"): L02/d:58

## 何时选用超大规模云厂商 (concepts)
- Bedrock 统一 API 与 IAM 权限面: L01/d:29
- 按团队、产品、功能分摊成本无需后处理: L01/d:51
- Azure 配合 PTU 实现 P99 TTFT < 100 ms: L01/d:39
- Vertex 1M-token Gemini 上下文与多模态: L01/d:33
- 双供应商最低要求: L01/d:63, 111
- 统一网关后配 Bedrock Claude 与 Azure GPT: L01/d:63

## 何时选用推理平台或自托管 (concepts)
- 语音智能体用 Groq: L02/d:29
- Fireworks 低延迟与微调按基座计价: L02/d:37, 39
- Together 数天内上线新模型: L02/d:45
- Baseten Truss、专用 GPU、SOC 2 Type II、HIPAA: L02/d:21, 51-53
- Modal Python 原生、按秒计费: L02/d:58-59
- Replicate 按次付费，图像视频音频模型: L02/d:64
- Anyscale 作为更大 Ray 图中的节点: L02/d:71
- 自托管适用场景: L28/d:85

## 选择自托管推理引擎 (flow)
1. CPU 用 llama.cpp: L28/d:37
2. AMD 用 vLLM ROCm，TRT-LLM 绑定 NVIDIA: L28/d:39
3. Blackwell 用 B200/GB200 上的 TRT-LLM: L28/d:43, L28/c:40
4. 1 用户用 Ollama: L28/d:49
5. 10-100 用户单卡用 vLLM: L28/d:51
6. 100-10k 用户用 production-stack 或 SGLang: L28/d:53
7. 智能体负载用 RadixAttention: L28/d:61
8. 流转链路及 GGUF 转 safetensors: L28/d:77

## 70B 模型冷启动耗时（秒） (comparison)
- 节点拉起 50.0, 50.0, 50.0, 0.5: L10/c:28
- 镜像拉取 180.0, 0.0, 180.0, 0.0: L10/c:29
- 权重载入 HBM 75.0, 75.0, 35.0, 0.0: L10/c:30
- 引擎初始化 20.0, 20.0, 20.0, 2.0: L10/c:31
- 首次前向 3.0, 3.0, 3.0, 0.5: L10/c:32
- 工具行（Bottlerocket 与 EC2NodeClass、Run:ai Model Streamer、Modal checkpoints）: L10/d:34, 40, 44
- 收益行，共 328s: L10/d:77. 省 2-4 分钟: L10/d:34. 提速 ~2x: L10/d:85. 提速 10x: L10/d:44

## 在代码中运行模型对比 (task-table)
- simulate(tokens_in_per_day, tokens_out_per_day, sla_ttft_ms, use_ptu): L01/c:35
- break_even_demo(): L01/c:65
- lock_in_cost(): L01/c:80
- cost_per_day(v, tokens_per_day, predictions_per_day): L02/c:36
- utilization_breakeven(): L02/c:74
- total_for_stack, pre_seeded, streamer: L10/c:36, 88
- warm_pool_break_even(gpu_hourly=4.50, cold_seconds=328, sla_tolerated_drops_per_day=5): L10/c:93
- pick_engine(hardware, scale, workload): L28/c:9

## 故障排查 (troubleshooting)
- TTFT < 100 ms 需用 PTU 或 Provisioned Throughput: L01/d:39
- 空闲仍计费，盈亏平衡 40-60%: L01/d:43
- Bedrock 账单暴涨 4 倍: L01/d:98. 配置档案: L01/d:51
- 标签源于资源组，改用 Application Insights 或网关头: L01/d:55
- 应对故障需双供应商最低冗余: L01/d:63
- 原始冷启动 3-8 分钟: L10/d:26. 叠加缓解措施: L10/d:12, 32-56
- 快照绑定 GPU 拓扑，需重建检查点: L10/d:44
- TGI 于 Dec 11, 2025 进入维护模式，改用 vLLM 或 SGLang: L28/d:71-73

## 常见问答 (qa)
- 慢 ~25 ms，共享 vs 专用: L01/d:13, 37
- 文档称 ~30%: L02/d:78. main.py 算出 ~60-70%: L02/c:113-114
- 70B+ 要求 TTFT P99 < 60s: L10/d:48
- 每月 3,600 GPU 小时: L10/d:26
- 输入仅 KB、KV 达 GB，重算更便宜: L10/d:56
- Ollama 慢 15-30%，生产负载下差 3x: L28/d:30, 92

## 术语表 (glossary)
- PTU: L01/d:108
- BAA: L01/d:112
- Application Inference Profile, CloudWatch: L01/d:51, 109
- Truss: L02/d:119
- FireAttention: L02/d:118
- RayTurbo: L02/d:123
- min_workers, min_workers=1: L10/d:3, 120
- GGUF K-quant 变体: L28/d:124
