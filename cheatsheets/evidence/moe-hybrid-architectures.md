# Evidence: cheatsheets/moe-hybrid-architectures.md

缩写: L11 = phases/07-transformers-deep-dive/11-mixture-of-experts, L14 = phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs, L20 = phases/10-llms-from-scratch/20-deepseek-v3-walkthrough, L21 = phases/10-llms-from-scratch/21-jamba-hybrid-ssm-transformer. d = docs/en.md, c = code/main.py.

## 单层 MoE 结构 (architecture, 8 nodes, 8 edges)
- 注意力与归一化后的词元隐状态: L11/d:34-35, L14/d:120
- 路由器单线性层计算 (N_tokens, E) 分数: L11/d:35, L11/d:42
- scores + bias 仅用于选择: L11/d:52, L11/d:110
- 每词元从 E 个专家中选 Top-k: L11/d:36, L14/d:121
- 共享专家处理每个词元: L11/d:56
- 第一个路由专家为 SwiGLU FFN: L11/d:42
- 第二个路由专家为 SwiGLU FFN: L11/d:42
- 按原始分数门控加权求和: L11/d:52, L14/d:125

## 无辅助损失负载均衡循环 (flow, 7 steps)
1. 初始化 bias = [0.0] * n_experts 与目标使用量: L11/c:113-114
2. 按加偏置分数选择专家: L11/c:43-44
3. 对所选专家的原始分数做 softmax: L11/c:45-49
4. run_epoch 统计激活次数: L11/c:75-81
5. 超目标减 gamma，低于目标加 gamma: L11/c:65-72
6. 第 1 至 10 轮设置 gamma=0.15: L11/c:122-123
7. 熵值与均匀最大熵 ln(n_experts) 对比及收敛性: L11/c:84-89, L11/c:126; L11/d:114

## 路由器代码实现 (annotated-code, 11 lines)
- route 函数体实现: L11/c:35-50
- 偏置仅影响选择而不改变门控权重: L11/c:38-39, L11/d:110

## 课程计算器函数 (task-table, 8)
- print_report(name, cfg, ctx=131_072): L20/c:212, L20/c:235
- update_bias(bias, usage, target, gamma=0.15): L11/c:65, L11/c:123
- entropy(counts): L11/c:84
- analyze(name, config): L14/c:212
- attention_scheme(config): L14/c:127
- compute_totals(cfg, ctx=None): L20/c:141
- ssm_state_bytes(cfg, bytes_per_elem): L21/c:38
- kv_cache_bytes(cfg, ctx, bytes_per_elem): L21/c:33

## 核心计算公式 (concepts, 8)
- 总参数 E x FFN 规模，激活参数 k x FFN 规模: L11/d:14
- 稀疏度 37/671 ≈ 5.5%: L11/d:162
- binom(256, 8) ≈ 400 万亿组合: L11/d:62
- KV 缓存计算公式: L14/d:214
- MLA 缓存计算公式: L20/d:36
- SSM 递推与恒定显存: L21/d:35-36, L21/d:40
- SwiGLU ff_dim = (2/3) * 4 * hidden = 8/3 * hidden: L14/d:85
- 配比参数 l = 8, e = 2: L21/d:50-51

## DeepSeek-V3 配置 (annotated-code, 11 lines)
- hidden_size 7168 嵌入维度: L20/d:75, L20/d:95
- intermediate_size 18432 前 3 层稠密 MLP: L20/d:76, L20/d:97
- moe_intermediate_size 2048: L20/d:77, L20/d:102
- num_hidden_layers 61 含 58 层 MoE: L20/d:78, L20/d:97
- first_k_dense_layers 3 保障稳定性: L20/d:79, L20/d:179
- num_attention_heads 128 个查询头: L20/d:80, L20/d:98
- kv_lora_rank 512 潜向量维度: L20/d:83, L20/d:31
- num_experts 256 个路由专家: L20/d:84
- num_experts_per_tok 8 即 Top-8: L20/d:85
- shared_experts 1 个常驻稠密专家: L20/d:86, L20/d:101
- mtp_module 1 预测 t+2 占 14B: L20/d:90, L20/d:64, L20/d:183

## 主流模型对比 (comparison, 5 rows)
- 架构家族：Llama 3 70B 稠密，Mixtral 与 DeepSeek 为 MoE，Jamba 混合 Transformer、Mamba 与 MoE: L14/d:149, L14/d:152, L14/d:156. L21/d:12
- 总参数与激活参数：70B/70B、47B/13B、671B/37B、52B/12B: L14/d:149, 152, 156. L21/d:23
- 专家配置：Mixtral 8 选 2、DeepSeek 256 选 8 加 1 共享、Jamba 隔层 MoE: L14/d:152, L14/d:156. L11/d:56. L21/d:51
- 注意力配置：GQA (64/8)、GQA、MLA、每 7 层 Mamba 配 1 层注意力: L14/d:149, 152, 156. L21/d:50
- 上下文长度：128k、32k、128k、单张 80GB GPU 支持 256k: L14/d:149, 152, 156. L21/d:23

## 显存占用数值 (concepts, 6)
- Llama 3 8B 128k 上下文 KV 17.2 GB，权重 16 GB: L14/d:218-220
- MLA 7.6 GB 对比 GQA 30.5 GB: L20/d:38, L20/d:45
- 32 层 256k 全量 MHA 128 GB，Jamba 1:7 仅缓存 4 层占 16 GB: L21/d:83, L21/d:80, L21/d:83
- SSM 状态固定 3.7 MB: L21/d:81
- 671B FP16 约需 1.3 TB 显存，专家常驻 GPU: L11/d:79
- MTP 模块 14B 占 2.1%: L20/d:64

## 计算器默认值 (defaults, 6)
- kv_lora_rank 默认 512: L14/c:149
- activation 默认 "gelu"，swiglu/geglu 使用 2*h*ff: L14/c:188-193, L14/c:200
- norms_per_layer 默认 2，区分 RMSNorm 与 LayerNorm: L14/c:204-209
- head_dim 默认 hidden_size // num_attention_heads，Gemma 2 9B 为 256: L14/c:139-140, L14/d:183
- layer_types 默认全部为 full_attention: L14/c:161-165, L14/d:222
- rope_theta 默认 10k，Llama 3 为 500k: L14/d:193

## 故障排查 (troubleshooting, 8)
- 90% 词元集中于单专家时在损失外更新偏置: L11/d:46, L11/d:50
- 容量溢出丢弃词元损害质量: L11/d:49
- 辅助损失略微损害主任务性能，改用无辅助损失方案: L20/d:54, L20/d:56
- 偏置不得影响门控权重: L11/d:52, L11/d:110
- All-to-All 通信主导延迟，不适合延迟敏感单用户服务: L11/d:79, L11/d:138
- 大规模全量 MHA 导致 KV 缓存灾难，改用 GQA 或 MLA: L14/d:104, L14/d:220
- 注意力层过少（1:15）导致检索失败，改用 1:7 或 1:8: L21/d:67-68
- 未绑定 LM 头少算 525M 参数: L14/d:184

## 各类设计的选用时机 (tips, 7)
- 追求前沿质量并降低推理成本时用 MoE: L11/d:132
- 具备充足显存与专家并行基础设施时用 MoE: L11/d:133
- 端侧、单用户低延迟或 7B 以下不用 MoE: L11/d:137-139
- 64k+ 上下文或单卡预算用混合架构: L21/d:105, L21/d:107
- 16k 以下或全位置注意力场景不用混合架构: L21/d:111-112
- ~13B 以上使用 GQA 或 MLA: L14/d:104
- 先核对全注意力层与滑动窗口层的比例: L14/d:229

## 缩写词表 (glossary, 7)
- MoE 混合专家: L14/d:296
- GQA 分组查询注意力: L14/d:93, L14/d:294
- MQA 多查询注意力: L14/d:91
- MLA 多头潜在注意力: L14/d:95, L20/d:177
- MTP 预测 t+2 的投机解码草稿: L20/d:183
- SSM 固定状态空间模型: L21/d:173
- MIMO 矩阵值投影: L21/d:180

## 常见问题 (qa, 5)
- 偏置仅纠偏负载均衡而不引导预测: L11/d:110
- 共享专家捕获通用知识，路由专家专注特化: L11/d:56
- 前 k 层稠密层跳过路由保证稳定: L20/d:179
- Transformer 层精确召回，Mamba 层低成本处理主体: L21/d:70
- 万亿规模下纯 Transformer + MLA + MoE 胜出: L21/d:113
