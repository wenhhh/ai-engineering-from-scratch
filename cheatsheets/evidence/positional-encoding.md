# Evidence: cheatsheets/positional-encoding.md

缩写: PE = phases/07-transformers-deep-dive/04-positional-encoding, CE = phases/19-capstone-projects/32-token-positional-embeddings, OM = phases/10-llms-from-scratch/14-open-models-architecture-walkthroughs. d = docs/en.md, c = code/main.py.

## 位置编码方案对比 (comparison, 5 rows)
- 绝对正弦波外推差、免费，见于原始 Transformer 与早期 BERT，相加到嵌入层: PE/d:68, PE/d:39, CE/d:45
- 可学习绝对位置无外推、极小开销，见于 GPT-2、GPT-3 查表: PE/d:69, CE/d:25
- RoPE 缩放后外推良好、免费，见于 Llama 2/3/4、Qwen 2/3、Mistral、DeepSeek-V3、Kimi，旋转 Q 与 K: PE/d:70, PE/d:43
- RoPE + YaRN 外推极佳、需微调，见于 Qwen2-1M、Llama 3.1 128K: PE/d:71
- ALiBi 外推极佳、免费，见于 BLOOM、MPT、Baichuan，作用于注意力分数: PE/d:72, PE/d:56-59

## 各方案在计算图中的作用点 (architecture, 8 nodes, 7 edges)
- 词元 ID 形状 (B, T): CE/d:31, 35
- 词元嵌入形状 (B, T, D): CE/d:31, 51
- 注意力前叠加绝对位置（正弦波或可学习）: PE/d:39, CE/d:25, 79
- Q 与 K，由 RoPE 旋转: PE/d:43, 116
- 分数 q dot k 除以 sqrt d: PE/d:12, 59
- ALiBi 偏置减去 m_h 倍距离: PE/d:59, 62
- Softmax 后乘以 V: PE/d:12, 131
- RoPE 与 ALiBi 作用于注意力计算步骤: CE/d:106

## 三种位置编码的代码实现 (annotated-code, 12 lines)
- def sinusoidal_pe(n, d, base=10000.0): PE/c:11
- theta = pos / (base ** (2 * i / d)): PE/c:15
- pe[pos][2 * i] = math.sin(theta) 与 pe[pos][2 * i + 1] = math.cos(theta): PE/c:16-17
- def apply_rope(x, pos, base=10000.0) 作用于 Q 与 K: PE/c:21, PE/d:116
- c = math.cos(theta)、out[2 * i] 与 out[2 * i + 1] 二维旋转: PE/c:27, 31-32
- def alibi_slopes(n_heads) 与斜率公式: PE/c:40-41
- 因果掩码 j > i 填充 float("-inf"): PE/c:52-53
- row.append(-m * abs(i - j)): PE/c:55

## 代码中的核心任务 (task-table, 8)
- sinusoidal_pe(n, d, base=10000.0): PE/c:11
- apply_rope(x, pos, base=10000.0): PE/c:21
- alibi_bias(n_heads, seq_len, causal=True): PE/c:44
- LearnedPositionalEmbedding(max_context_length, d_model): CE/c:54-62, 214
- SinusoidalPositionalEmbedding(max_context_length, d_model) 缓冲区: CE/c:91, 103, 215
- EmbeddingComposer(token_emb, learned_pos): CE/c:217
- neighbour_cosine_curve(table, max_offset=8): CE/c:169
- python3 code/main.py: CE/c:11

## 验证 RoPE 相对位置性质 (flow, 6)
1. rng.gauss(0, 1) 生成 d = 16 向量: PE/c:73-75
2. 对 q 与 k 同调 apply_rope: PE/c:80-81, PE/d:116
3. 计算 (3, 5)、(7, 9)、(100, 102)、(1024, 1026) 的 dot(q_rot, k_rot): PE/c:77, 82
4. gap=2 位置对点积在浮点误差内一致: PE/c:84, PE/d:135
5. 在 pos=4096 与 4098 扫描 base 10000、100000、1_000_000: PE/c:95-97
6. 更大 base 旋转更慢且无相位回绕: PE/c:99

## 默认值与关键数值 (defaults, 8)
- base 10000.0: PE/c:11, 21
- rope_theta 500000.0 从 10k 放大: OM/d:173, 193
- causal True 屏蔽 j > i: PE/c:44, 52-53
- DEFAULT_INIT_STD 0.02: CE/c:23
- max_offset 8: CE/c:169
- max_context_length 128 来自 DemoConfig: CE/c:195, 198
- d_model 64，试设 32 观察频带: CE/c:197, CE/d:114
- GPT-2 可学习表 1024，1025 越界: OM/d:65

## 用 RoPE 扩展长上下文 (concepts, 6)
- 增大 base 频率缩放因子扩展上下文: PE/d:172
- NTK-aware 公式 base * (scale_factor)^(d/(d-2)) 用于 4K 至 16K+: PE/d:149
- YaRN 保持注意力熵用于 Llama 3.1 128K: PE/d:150, 174
- LongRoPE 进化搜索用于 Phi-3-Long: PE/d:151
- 位置插值微调 1–5B 词元: PE/d:152
- Llama 3 通过 RoPE 缩放从 8K 扩至 128K: PE/d:52, OM/d:67

## 需读取的模型配置字段 (command-table, 8)
- rope_theta 基础频率: OM/d:193
- max_position_embeddings 训练上下文长度: OM/d:192
- model.config.rope_scaling 类型 yarn 与倍数: PE/d:144
- "position": "rope-yarn" 对应 Qwen 2.5 72B: OM/c:87, 93
- "position": "rope-sliding" 对应 Gemma 2 9B 混合层: OM/c:55, 61, OM/d:75
- "position": "learned" 对应 GPT-2 Small 1024 位: OM/c:22, 26, 28
- sliding_window 最近 W 个词元: OM/d:185, OM/c:64
- layer_types 全注意力或滑动窗口层: OM/d:185, OM/c:63

## 故障排查 (troubleshooting, 8)
- seq_len 超出 max_context_length: CE/c:76-78, 119-121
- 正弦波要求 d_model 为偶数: CE/c:97-98
- 词元与位置嵌入必须共享 d_model: CE/c:147-148
- 无位置信号时打乱词元输出不变: PE/d:12, 16
- 可学习模型越界时表中无对应行: CE/d:59, OM/d:65-67
- 正弦波超出 max_len 失效: PE/d:39
- 需用同一函数同时旋转 Q 与 K: PE/d:116
- 调大 base 或用 YaRN 避免相位回绕: PE/d:172, PE/c:99, PE/d:150

## 各方案适用时机 (tips, 6)
- 新解码器选 RoPE（Llama、Mistral、Qwen、DeepSeek、Gemma）: OM/d:75, PE/d:22
- 扩窗且可微调时选 RoPE + YaRN: PE/d:71
- 强调外推且无需嵌入表选 ALiBi: PE/d:20, 171
- 正弦波无参数但属历史方案: CE/d:71, PE/d:22
- 可学习绝对位置仅限固定上下文（GPT-2）: CE/d:59, OM/d:65
- 在注意力投影步骤施加 RoPE 与 ALiBi: CE/d:106

## 常见问题 (qa, 6)
- 自注意力对顺序盲区（打乱行）: PE/d:12
- 点积中的 cos((m-n) theta_i) 因子: PE/d:116
- 相加保持 D 恒定: CE/d:45
- 可学习新增 max_context_length * D 参数，正弦波为零: CE/d:100
- RoPE 胜出因不改架构、相对编码且可调 base: PE/d:74
- 初始化时可学习近邻随机而正弦平滑衰减: CE/d:102
