# Evidence: cheatsheets/scaling-laws-pretraining.md

缩写: L13 = phases/07-transformers-deep-dive/13-scaling-laws, L03 = phases/10-llms-from-scratch/03-data-pipelines, L04 = phases/10-llms-from-scratch/04-pre-training-mini-gpt. d = docs/en.md, c = code/main.py.

## 数据流水线 (architecture, 8 nodes, 7 edges)
- 原始文本，Common Crawl 约 250 TB 原始语料: L03/d:37, L03/d:65
- 剥离 HTML，仅保留可见文本: L03/d:66, L03/d:83
- 语种识别，lid.176.bin，0.8 置信度: L03/d:67, L03/d:85
- 质量过滤，基于困惑度或启发式规则: L03/d:68, L03/d:87, L03/d:218
- 去重，MinHash + LSH: L03/d:69, L03/d:97
- 隐私清除（PII removal），正则与 NER: L03/d:70, L03/d:91
- 分词与打包，文档间插入 EOS: L03/d:135, L03/d:296-302
- DataLoader 随机批次；生成序列与掩码: L03/d:321, L03/d:326-344

## 核心公式 (concepts, 8)
- C ≈ 6 × N × D 计算量: L13/d:17, L13/d:148
- L(N, D) = A/N^α + B/D^β + E 公式: L13/d:33-35
- α ≈ 0.34, β ≈ 0.28, E ≈ 1.69, A ≈ 406, B ≈ 411 常数: L13/d:39-41
- N_opt ~ C^0.5, D_opt ~ C^0.5: L03/d:166-171. D/N ≈ 20: L13/d:49, L13/d:53
- Jaccard 阈值 0.8: L03/d:125, L03/d:282-283
- 压缩比每词元 3–4 个字符: L03/d:389
- 初始损失 ln(256) = 5.55: L04/d:435
- sqrt(64) = 8 注意力缩放: L04/d:144

## 与 Chinchilla 基准对比 (comparison, 5 rows)
- GPT-3 175B @ ~300B，每参数约 1.7 词元: L13/d:19
- Chinchilla 70B @ 1.4T，算力最优: L13/d:21, L03/d:178. 每参数 20 词元: L13/d:21
- Llama 3 8B @ 15T，每参数 1,875 词元，超出 94×: L13/d:23
- GPT-3 训练不足: L03/d:177, L13/d:21
- Kaplan 定律推大 N: L13/d:19. Chinchilla 最小化单位 FLOP 损失: L13/d:57, L13/d:149. 小模型更便宜: L13/d:23, L03/d:182

## 算力最优与过训练对比 (comparison, 6 rows)
- 最小化单位训练 FLOP 损失 vs 推理主导总成本: L13/d:57-59
- 每参数 20 词元 vs 100–500 词元: L13/d:53, L13/d:65
- 训练一次付费 vs 推理持续付费，过训练多花预训练 FLOPs: L13/d:57, L13/d:150
- 推理成本随 N 增大: L13/c:89, L13/c:70
- compute_optimal(C) 与 chinchilla_loss(N_under, D_over): L13/c:62-65
- Chinchilla 70B @ 1.4T，Llama 3 8B @ 15T: L13/d:21, L13/d:59

## 运行数据流水线 (annotated-code, 10 lines)
- generate_sample_corpus 调用: L03/c:338
- clean_text 剥离 HTML/URL 与合并空格: L03/c:342, L03/c:8-14
- quality_filter 检查长度、大写与符号: L03/c:346, L03/d:218
- deduplicate(filtered_docs, threshold=0.8) 去重: L03/c:353
- SimpleTokenizer 与 train_bpe(all_text, num_merges=100): L03/c:360-362
- tokenize_corpus 附加 tokenizer.eos_id: L03/c:367, L03/c:163
- pack_sequences(token_ids, seq_length, pad_id=0)，seq_length = 128: L03/c:372-373
- PreTrainingDataLoader(sequences, masks, batch_size)，batch_size = 4，默认 shuffle=True: L03/c:377-378, L03/c:183
- compute_statistics(...) 统计: L03/c:395

## 单步训练流程 (flow, 7 steps)
1. 取 seq_len + 1 词元，input_ids 去尾，target_ids 去头: L04/c:202-208
2. np.triu(np.full((seq_len, seq_len), -1e9), k=1) 因果掩码: L04/c:210
3. 嵌入层、各块、ln_f 与 token_embed.T 计算 logits: L04/c:211-218
4. cross_entropy_loss(logits, target_ids) 与减最大值 log-softmax: L04/c:220, L04/c:120-131
5. 反向传播计算全部参数梯度: L04/d:203
6. block.ffn.W1 -= lr * gW1 参数更新: L04/c:256-261
7. 2,000 步预热与余弦衰减: L04/d:206

## 课程核心函数 (task-table, 7)
- chinchilla_loss(N, D) 调用: L13/c:16
- compute_optimal(C_flops, n_grid=200) 调用: L13/c:20
- get_shingles(text, k=5) 调用: L03/c:30
- lsh_buckets(signature, bands=16) 调用: L03/c:50
- train_mini_gpt(corpus, num_steps=200) 调用: L04/d:489
- parameter_breakdown() 调用: L04/c:273
- memory_estimate() 调用: L04/c:300

## 默认参数 (defaults, 8)
- min_words 50 过滤残页: L03/c:17, L03/d:218
- max_ratio_caps 0.3 过滤全大写: L03/c:17, L03/d:218
- max_ratio_special 0.1 过滤符号噪声: L03/c:17, L03/d:218
- num_hashes 128 签名长度: L03/c:37, L03/c:61
- bands 16 增加分桶提高召回: L03/c:50, L03/c:61, L03/d:289
- threshold 0.8 去重阈值: L03/c:61
- vocab_size 50257，MiniGPT 768 维 12 头 12 层: L04/c:82-83
- max_seq_len=1024 上下文窗口: L04/c:83, L04/d:465

## 故障排查 (troubleshooting, 8)
- 重复数据导致记忆背诵，Llama 去除 ~38%: L03/d:89, L03/d:127
- 未清洗导致输出含 HTML 标签: L03/d:61
- 跨文档注意力泄露需块对角掩码: L03/d:158
- 利用率低于 90% 说明填充浪费: L03/d:391, L03/d:133-135
- 英文置信度低于 0.8 则非干净英文: L03/d:85
- 初始高学习率导致发散需预热: L04/d:206
- exp(大数) 溢出需减最大值: L04/d:261
- 无残差连接导致梯度消失: L04/d:85, L04/d:526

## GPT-2 Small 规模参数 (concepts, 7)
- 权重绑定总参数 124,438,272: L04/d:23, L04/d:219
- 词元嵌入 (50257, 768) 共 38,597,376: L04/d:212
- 单块 7,080,960；注意力 2,359,296；FFN 4,718,592: L04/d:214-218
- 12 头 64 维，FFN 768 至 3,072: L04/d:109, L04/d:339
- 权重绑定节省 38M: L04/d:221, L04/d:525
- KV 缓存每词元 18,432 值，FP32 1024 约 75MB: L04/d:152
- 0.02 标准差初始化: L04/d:244

## 借助缩放定律做决策 (tips, 7)
- 低于每参数 20 词元微调易饱和: L13/d:122
- 推理预算占优时选更小但训练更久的模型: L13/d:123
- 超过 Chinchilla 最优 1000× 后进入噪声区: L13/d:124
- 连续损失可靠，基准跃升常为评分伪影: L13/d:73
- Muon、MoE 与数据策展只平移常数，不改渐近线: L13/d:87, L13/d:129
- 过滤后高质量英文约 5–10 万亿词元上限: L13/d:128
- Llama 3 配比 50/25/13/8/4: L03/d:45

## 常见问答 (qa, 4)
- E 为不可约损失即数据熵: L13/d:151
- 训练付一次，推理永久付: L13/d:57
- 填充浪费算力，应打包加掩码: L03/d:133-135, L03/d:158
- 解码内存受限，预填充算力受限: L04/d:158-160
