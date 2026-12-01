# Evidence: cheatsheets/inference-optimization.md

缩写: P07 = phases/07-transformers-deep-dive/12-kv-cache-flash-attention, P10 = phases/10-llms-from-scratch/12-inference-optimization, Q11 = phases/10-llms-from-scratch/11-quantization, P04 = phases/17-infrastructure-and-production/04-vllm-serving-internals, P08 = phases/17-infrastructure-and-production/08-inference-metrics-goodput, c = code/main.py.

## 推理流水线 (architecture, 6 nodes, 6 edges)
- 请求排队与到达: P04/c:125
- PrefixCache 共享前缀树: P10/c:184-190
- 准入空闲 KV 块: P04/c:134
- KVCache 按 Token 存 K 与 V: P10/c:5-19, 21-29
- 分块提示词预填充: P04/c:150
- 每步解码一个 Token: P10/c:150-151

## 单步解码流程 (flow, 4 steps)
1. 写入新的 K 与 V: P10/c:73
2. 读取截至当前长度的缓存切片: P10/c:21-29
3. 在已缓存前缀上计算注意力: P10/c:79
4. 单 Token 解码推进长度: P10/c:76-77

## 在线 Softmax 核心更新 (annotated-code, 3 facts)
- 维护滑动最大值: P07/c:46
- 重缩放旧累加和: P07/c:47-50
- 更新累加和: P07/c:51-52

## 常用任务速查 (task-table, 6)
- kv_cache_bytes 签名: P07/c:100
- tiled_softmax_dot 签名: P07/c:35
- simulate_continuous_batching 签名: P10/c:122
- PrefixCache max_entries: P10/c:185
- speculative_decode 签名: P10/c:260
- memory_budget 签名: P10/c:347

## 默认值 (defaults, 8)
- kv_cache_bytes 中 dtype=2: P07/c:100
- tile=4: P07/c:35
- max_entries=1000: P10/c:185
- num_speculative=5: P10/c:260
- acceptance_rate=0.8: P10/c:239
- CHUNK_SIZE = 512: P04/c:25
- KV_BLOCK_SIZE = 16: P04/c:26
- KV_BLOCKS_AVAILABLE = 1800: P04/c:27

## 核心公式 (concepts, 5)
- KV 缓存字节数: P07/c:100-102
- 单 Token KV 大小: P10/c:38-39
- 在线最大值 Softmax: P07/c:46-52
- 块数向上取整: P04/c:52
- 量化缩放因子: Q11/c:88

## 故障排查 (troubleshooting, 6)
- 前缀查找未命中: P10/c:202-218
- 前缀树停止插入: P10/c:224-225
- 静态批处理槽位闲置: P10/c:112-116
- 未分块预填充阻塞: P04/c:150
- 低接收率下投机采样变慢: P10/c:282-290, 305
- 模型装不下显存: P10/c:352-353

## 术语表 (glossary, 5)
- KV 缓存: P10/c:5-19
- 预填充: P04/c:80
- 解码: P04/c:89-91
- TTFT: P04/c:87
- ITL: P04/c:93

## 常见问题 (qa, 4)
- 为什么要存 K 和 V: P10/c:73
- 静态批处理的浪费: P10/c:112
- 为什么要分块预填充: P04/c:150
- 压测工具对 TPOT 口径分歧: P08/c:30-38

## 实用技巧 (tips, 4)
- P99 与每请求的三个上限: P08/c:85-91
- 由调度器常数推导分块大小与块数: P04/c:25-27
- 保持共享提示词前缀一致: P10/c:202-203
- 按预算核验 KV 显存: P10/c:347-358
