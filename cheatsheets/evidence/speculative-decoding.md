# Evidence: cheatsheets/speculative-decoding.md

缩写: L16 = phases/07-transformers-deep-dive/16-speculative-decoding, L15 = phases/10-llms-from-scratch/15-speculative-decoding-eagle3, L18 = phases/10-llms-from-scratch/18-multi-token-prediction, L25 = phases/10-llms-from-scratch/25-speculative-decoding, P17 = phases/17-infrastructure-and-production/05-eagle3-speculative-decoding, C14 = phases/19-capstone-projects/14-speculative-decoding-server. d = docs/en.md, c = code/main.py.

## 草稿方案横向对比 (comparison, 7 rows)
- 草稿形式：独立小模型、额外 LM 头、多层特征融合 + TTT L15/d:67-71；MTP 1 块 + 投影 L18/d:106
- 训练时机：EAGLE-3 预训练后、MTP 预训练中 L18/d:104；Medusa 需 SFT L16/d:69；标准复用小模型 L15/d:67
- 训练成本：无、~1B SFT、~60–200B L15/d:67-71；MTP 慢约 10% L18/d:92
- α 范围：0.55–0.70、0.65–0.75、0.88–0.92 L15/d:67-71；MTP 深度 1 为 0.80+ L18/d:107
- 加速比：1.8–2.3×、2–3×、3.5–6.5× L15/d:67-71；MTP 1.8× L18/d:75, L18/d:96
- 第二模型：Medusa 无 L16/d:69；MTP 属主模型 L18/d:100；EAGLE-3 极小草稿头 L16/d:73
- 复用权重：EAGLE-3 可、MTP 需重训 L18/d:105；Medusa 需微调 L16/d:177

## 单步投机解码流程 (flow, 7 steps)
1. 草稿提出 N 个词元 p_1..p_N: L16/d:32
2. 验证器单次返回 q_1..q_{N+1}: L16/d:33
3. 从左到右以 min(1, q_i(d_i)/p_i(d_i)) 接受: L16/d:34
4. 残差 (q_j - p_j)_+ 归一化采样并丢弃后续: L16/d:35
5. 从 q_{N+1} 采样奖励词元: L16/d:36
6. KV 缓存回滚至已接受前缀: L16/d:79, L15/d:59
7. 与验证器分布完全同分布: L16/d:14, L15/d:23

## 代码中的投机循环 (annotated-code, 13 lines)
- spec_step 循环主体: L15/c:81-97
- ratio 与 min(1.0, ratio): L15/c:85-86
- 接受时 kv.extend(1): L15/c:88
- sample(residual(q, p), rng) 与 kv.truncate_to(prefix_len + len(emitted)): L15/c:90-92
- 返回 emitted, 1: L15/c:93
- bonus = sample(q, rng): L15/c:95-96

## 服务部署栈 (architecture, 8 nodes, 7 edges)
- 请求入口: C14/d:28
- vLLM 或 SGLang 服务，每卡一副本: C14/d:31, C14/d:23
- 草稿：EAGLE-3 头或 ngram 回退: C14/d:33
- 目标模型 FP8 或 INT4 量化: C14/d:34-35
- 验证前向批量校验 k 个草稿词元: C14/d:38
- 词元流输出已接受前缀并重采拒绝后缀: C14/d:40-42
- Prometheus 指标：接受率、排队等待、p50/p99 延迟: C14/d:45
- 按队列等待指标扩缩 HPA: C14/d:48, C14/d:23

## 常用命令 (command-table, 4)
- vllm serve 配置 method eagle 与 num_speculative_tokens 5: L16/d:162-163
- method draft_model 与 meta-llama/Llama-3.2-1B-Instruct: L16/d:166-167
- method eagle3 配置: L15/d:125-130
- python main.py --vocab 64 --alpha 0.75 --k 4 --samples 50000 演示三项性质: L25/c:22, L25/c:1-17

## 课程核心函数 (task-table, 8)
- residual(q, p): L16/c:25, L15/c:33
- spec_step(q, p, N, kv, rng): L15/c:61
- expected_tokens_per_verify(alpha, N): L15/c:148, L16/c:108
- wall_time_per_token(alpha, N, c): L15/c:156
- expected_speedup(p): P17/c:23
- tree_attention_mask(tree): L25/c:145
- chi_square(observed, expected): L16/c:80, L15/c:122
- m.acceptance_rate(k): C14/c:111, C14/c:178

## 加速比数学模型 (concepts, 8)
- E[accepted] 期望公式: L15/d:39-41
- α = 0.8, K = 4 得 3.36: L25/d:60
- (N * c + 1) / E[accepted]，c = cost(draft) / cost(verifier): L15/d:37, L15/d:43
- α 是最大单一杠杆: L15/d:45
- S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead): P17/d:64
- alpha_breakeven = verify_overhead / K 随并发上升: P17/d:64
- L_MTP = λ/D Σ L_k，lambda 0.3 后 0.1: L18/d:63-67

## 脚本默认参数 (defaults, 6)
- --vocab 默认 32，>= 2: L25/c:188-189
- --alpha 默认 0.75，位于 (0, 1]: L25/c:190-191
- --k 默认 4，>= 1: L25/c:192-193
- --samples 默认 20000: L25/c:194-195
- --seed 默认 0: L25/c:196
- simulate_tail n_tokens 默认 1000: P17/c:42

## 故障排查 (troubleshooting, 7)
- EAGLE-3 默认关闭，需设 speculative_config: P17/d:25
- 拒绝导致两趟前向拉高 P99，监控 P99 ITL: P17/d:56
- α < 0.55 时关闭或训练领域草稿: P17/d:37, P17/d:51
- 高温采样致 α 坍塌: L15/d:145, L25/d:111, L25/d:184
- 高并发批处理已打满 FLOPs: L25/d:112, P17/d:35, 盈亏平衡点升高 P17/d:64
- j-1 之后缓存错乱需截断回滚: L15/d:59, L15/d:110
- < 3B 小模型草稿省不下算力: L15/d:143

## 各草稿方案适用时机 (tips, 7)
- 标准草稿无需训练快速原型: L16/d:176
- Medusa 适合可微调验证器: L16/d:177
- EAGLE-2/3 生产环境最高速: L16/d:178
- Lookahead 无草稿无训练无额外参数 1.3–1.6×: L16/d:179
- MTP 掌控预训练且隐藏维 >= 4096: L18/d:160-162
- 对话延迟、代码与 JSON 及长文本生成: L15/d:137-139
- 低于 50 词元与 batch-1 离线跳过: P17/d:68-69

## 术语缩写 (glossary, 7)
- α 接受率: L16/d:204
- K 草稿长度通常 4–8: P17/d:99
- EAGLE 隐藏状态草稿: L16/d:208
- TTT 草稿消费自身输出: L15/d:173
- MTP 预测前瞻 k 位置: L18/d:189
- P99 ITL 而非 P50: P17/d:56
- HPA 按队列等待而非 CPU 扩缩: C14/d:23

## 常见问答 (qa, 5)
- 无质量折损、同分布: L15/d:23, L16/d:14
- 解码内存受限、算力闲置: L15/d:19, P17/d:19
- accepted_tokens_per_request 除以草稿长度: P17/d:50
- EAGLE-3 去掉特征预测损失改用 TTT: L15/d:55, L15/d:172
- 串行 MTP 保留因果链可作草稿: L18/d:73
