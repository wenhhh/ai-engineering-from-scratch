# Evidence: cheatsheets/async-disaggregated-inference.md

缩写: H = phases/10-llms-from-scratch/22-async-hogwild-inference, M = phases/17-infrastructure-and-production/11-multi-region-kv-locality, D = phases/17-infrastructure-and-production/17-disaggregated-prefill-decode, L = phases/17-infrastructure-and-production/18-vllm-production-stack-lmcache.

## 核心理念 (concepts)
- 预填充受计算限制: D/docs/en.md:29
- 解码受显存带宽限制且读取完整权重: D/docs/en.md:31
- Hogwild! N 个工作器共用一份缓存: H/docs/en.md:27, 35
- 无需微调的涌现协同: H/docs/en.md:50, 183
- RoPE 旋转保持共享缓存有效: H/docs/en.md:58, 60
- 分离式资源池与 KV 传输: D/docs/en.md:23
- 按前缀哈希匹配的缓存感知路由: M/docs/en.md:31, 114
- KV 卸载到 CPU DRAM 与磁盘: L/docs/en.md:3

## 四种优化方案横向对比 (comparison)
- 核心机制行: H/docs/en.md:27 (Hogwild!), D/docs/en.md:23 (分离式), M/docs/en.md:31 (路由), L/docs/en.md:112 (LMCache)
- 胜出场景行: H/docs/en.md:84, D/docs/en.md:105, M/docs/en.md:45, L/docs/en.md:59
- 失效场景行: H/docs/en.md:90, D/docs/en.md:86, M/docs/en.md:54, L/docs/en.md:71
- 实测数值行: H/docs/en.md:78 (1.8x), D/docs/en.md:102 (~6x), M/docs/en.md:85 (80 ms vs 800 ms), L/docs/en.md:57 (3-5% 开销)
- 当前状态行: H/docs/en.md:97 (2026 年 4 月研究), D/docs/en.md:56 (Dynamo 1.0 GA), D/docs/en.md:67 (llm-d 0.5), M/docs/en.md:33 (vLLM Router), M/docs/en.md:35 (llm-d router), L/docs/en.md:43 (0.11.0 异步)

## 分离式推理服务栈 (architecture)
- 客户端节点接收输入与输出词元: D/docs/en.md:39, 49
- 路由器节点感知缓存并消费 KV 事件: L/docs/en.md:31, M/docs/en.md:33
- 预填充池节点计算密集且仅接收提示词: D/docs/en.md:42, 45
- 解码池节点带宽密集且经 NIXL 接收 KV: D/docs/en.md:44-45
- LMCache 节点驻留 CPU DRAM + Ceph/S3 存放闲置 KV: L/docs/en.md:49, 76

## Hogwild! 单步执行流程 (flow)
- 1 共享提示词: H/docs/en.md:41
- 2 读取缓存: H/docs/en.md:35, 132
- 3 挑选不同子目标: H/docs/en.md:41, 133; H/code/main.py:61-63
- 4 写入一个词元: H/docs/en.md:35, 134
- 5 按写入到达排序，无工作器专属索引: H/docs/en.md:37
- 6 其他工作器立即可见: H/docs/en.md:27

## 代码中的代价模型 (annotated-code)
- expected_speedup: H/code/main.py:124-127
- 阿姆达尔定律加协同开销: H/docs/en.md:67-68
- ms_disaggregated: D/code/main.py:25-31
- 传输税 D/docs/en.md:52. 更快的解码池 D/code/main.py:13

## 运行模拟器 (task-table)
- run_hogwild n_workers=1: H/code/main.py:139-140
- run_hogwild n_workers=2: H/code/main.py:150-151
- 扫描协同权重: H/code/main.py:163
- 对比三种路由器: M/code/main.py:148
- ms_colocated: D/code/main.py:19, 46
- ms_disaggregated use_rdma=False: D/code/main.py:48
- 对比卸载配置: L/code/main.py:113

## 模拟器常量默认值 (defaults)
- CACHE_HIT_MS 80: M/code/main.py:21
- CACHE_MISS_MS 800: M/code/main.py:22
- REPLICAS_PER_REGION 4，共三区域: M/code/main.py:20, 19
- PREFILL_TOK_PER_MS 每 GPU 40.0: D/code/main.py:11
- KV_BYTES_PER_TOKEN_70B_FP8 125_000: D/code/main.py:14
- NIXL_RDMA_GB_S 100: D/code/main.py:15
- NIXL_TCP_GB_S 10: D/code/main.py:16
- KV_BLOCK_TOKENS 16: L/code/main.py:21

## 故障排查 (troubleshooting)
- 8% 命中率源于轮询 ALB M/docs/en.md:19. 改用缓存感知路由 M/docs/en.md:31
- 副本启动失败因缺分词器与量化配置 M/docs/en.md:23. 三文件容灾清单 M/docs/en.md:71-75
- 短提示词遇传输税: D/docs/en.md:52, 85
- 100% HBM 下相同 2K 提示重预填充 L/docs/en.md:19. 修复方案 L/docs/en.md:23, 47, 66
- 440 ms 往返耗时需坚持区域内路由: M/docs/en.md:54
- 数据驻留约束: M/docs/en.md:81
- 非推理模型无协同导致加速比低于 1: H/docs/en.md:146, 92
- 低于 1.3x 时退回单工作器: H/docs/en.md:156

## 技术选型建议 (tips)
- 托管在编排层之上选 Dynamo: D/docs/en.md:69
- Kubernetes 原生原语选 llm-d: D/docs/en.md:69
- 单引擎 HBM 受压用原生 CPU 卸载: L/docs/en.md:51
- 多引擎共享前缀用 LMCache: L/docs/en.md:51
- Hogwild! 仅限单节点，跨节点延迟灾难: H/docs/en.md:93
- 仅当双工作器超 1.5x 时扩至 N=4: H/docs/en.md:157

## 常见问题 (qa)
- 70B FP8 4K 提示 KV 传输耗时 20-80 ms: D/docs/en.md:52, 106
- 3x 投机解码乘 1.8x Hogwild! 得 5.4x: H/docs/en.md:159
- prefill_time + network_latency 与 440 ms 往返: M/docs/en.md:54
- 32% 容灾失败源于缺失分词器或量化配置: M/docs/en.md:64-67, 87
- 20-40% GPU 时间浪费: D/docs/en.md:21

## 术语表 (glossary)
- NIXL RDMA/InfiniBand 或 TCP 回退: D/docs/en.md:52, 133
- RTT 美欧 75 ms、美亚太 220 ms: M/docs/en.md:121
- p 可并行化比例: H/docs/en.md:185
- c 每工作器协同开销: H/docs/en.md:184
- UCCL llm-d 0.5 网络层: D/docs/en.md:139
