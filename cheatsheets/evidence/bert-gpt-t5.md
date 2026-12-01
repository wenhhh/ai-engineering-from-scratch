# Evidence: cheatsheets/bert-gpt-t5.md

缩写: P07 = phases/07-transformers-deep-dive. L05 = P07/05-full-transformer, L06 = P07/06-bert-masked-language-modeling, L07 = P07/07-gpt-causal-language-modeling, L08 = P07/08-t5-bart-encoder-decoder. d = docs/en.md, c = code/main.py.

## 三大家族横向对比 (comparison)
- 网络结构：仅编码器 BERT、仅解码器 GPT、编解码 T5: L05/d:14, L05/d:139-141
- 注意力掩码：编码器双向无掩码 L05/d:46, L06/d:148. 因果掩码 L07/d:16. T5 双向编码与因果解码 L08/d:153
- 交叉注意力：Q 来自解码器、K/V 来自编码器；GPT 省略: L05/d:29, L05/d:54, L08/d:154
- 预训练目标：MLM 15% L06/d:28, L06/d:147. 错一位预测 L07/d:80-87. 片段损坏与去噪 L08/d:23-24
- 预测目标：GPT $P(x_t \mid x_{<t})$、BERT $P(x_{masked} \mid x_{unmasked})$ L07/d:168. T5 仅输出片段、BART 完整序列 L08/d:56, L08/d:75
- 文本生成能力：BERT 否 L06/d:131. GPT 逐词元 L07/d:78. 编解码基于编码器输出 L08/d:19, L08/d:79
- 最适用任务: L05/d:139-141, L06/d:68-74, L08/d:85-86
- 代表模型 BERT/DeBERTa/ModernBERT、GPT/Llama/Qwen、T5/BART/Whisper: L05/d:139-141

## 模块连接关系 (architecture, 8 nodes, 7 edges)
- 源序列词元 嵌入 + 位置: L05/d:24, L05/d:104-105
- 编码器块 LN、MHA(self)、LN、FFN: L05/d:40
- 编码器输出 (N_src, d_model) 运行一次: L08/d:42, L08/d:52
- 目标词元右移一位: L08/d:19, L08/d:44
- 掩码自注意力子层 1: L05/d:51, L08/d:45
- 交叉注意力子层 2: L05/d:54, L08/d:46
- FFN 子层 3: L05/d:51, L08/d:47
- 编码器输出提供 K, V 给交叉注意力: L05/d:29
- 下一词元 Logits 经终层 LN 与输出投影: L08/d:49, L05/d:101

## 单次编码器-解码器前向传播 (flow, 7 steps)
1. 词嵌入加 RoPE 或正弦位置编码: L05/d:24
2. Pre-Norm 自注意加残差与 Pre-Norm FFN 加残差: L05/c:187-195
3. 编码器仅运行一次并缓存: L08/d:52
4. 掩码自注意使位置 i 仅见 <= i: L05/c:200-201, L07/d:184
5. 交叉注意力是编码器信息的唯一入口: L05/d:54, L08/d:154
6. 输出投影前的终层 LN: L05/d:101
7. 6 词元源序列与 5 词元目标序列得 (5, vocab): L05/d:119, L05/c:218-219

## 课程代码常用操作 (task-table, 8)
- create_mlm_batch(tokens, vocab_size): L06/c:18
- whole_word_mlm(tokens, spans, vocab_size): L06/c:45, L06/c:139
- causal_mask(n): L07/c:20
- cross_entropy_shifted(logits, target_ids): L07/c:38, L07/c:160
- corrupt_spans(tokens, mask_rate=0.15): L08/c:14
- round_trip(source, target): L08/c:74
- encoder_block(x, p): L05/c:187
- decoder_block(x, enc_out, p): L05/c:198

## 加载各家族模型 (annotated-code, 10 lines)
- ModernBERT 分词器与模型: L06/d:119-120
- last_hidden_state (1, N, 768): L06/d:124
- AutoModelForCausalLM.from_pretrained: L07/d:151
- generate max_new_tokens=64、temperature=0.7、top_p=0.9、do_sample=True: L07/d:156-162
- T5ForConditionalGeneration google/flan-t5-base: L08/d:130
- translate English to French 输入与 return_tensors="pt": L08/d:132
- generate max_new_tokens=32: L08/d:133
- decode skip_special_tokens=True: L08/d:134
- 任务名称写入输入文本: L08/d:137

## 预训练目标细节 (concepts, 8)
- MLM 15% 按 80/10/10 分配: L06/d:28, L06/d:39-43
- 其余位置标签置为 -100: L06/d:84, L06/c:15, L06/c:27
- NSP 在 RoBERTa 中有害，现代编码器已弃用: L06/d:49
- 输入 [t1, t2, t3] 目标 [t2, t3, t4] 累加 -log P: L07/d:82-87
- j <= i 时 M_ij = 0 否则 -inf，softmax 前相加: L07/d:29, L07/d:32
- 片段均长 3、总比例 15%、哨兵 <extra_id_0> 与 <extra_id_1>: L08/d:56
- 解码器仅输出带哨兵前缀的被损坏片段: L08/d:56-60
- BART 五种噪声函数与完整序列重建: L08/d:67-75

## 解码采样策略 (command-table, 7)
- sample_greedy(probs) argmax、确定性任务与代码补全: L07/c:50, L07/d:97
- sample_temperature(logits, t, rng) Logits 除以 T: L07/c:54, L07/d:98
- sample_top_k(logits, k, rng): L07/c:69, L07/d:99
- sample_top_p(logits, p, rng) 累积概率 >= p: L07/c:79, L07/d:100
- sample_min_p(logits, min_p, rng) p >= min_p * max_p: L07/c:101-104, L07/d:101
- 束搜索宽度 4 至 5: L08/d:79
- 投机解码草稿提议 N 个大模型验证: L07/d:102, L07/d:191

## 模块演进：2017 vs 2026 (comparison, 6)
- 归一化 LayerNorm 到 RMSNorm L05/d:66. Post-Norm 到 Pre-Norm 默认 L05/d:58
- FFN 激活 ReLU 到 SwiGLU: L05/d:67
- FFN 扩展 4× 到 2.6× 三矩阵: L05/d:68
- 位置编码正弦绝对到 RoPE: L05/d:69
- 注意力全 MHA 到 GQA（或 MLA）: L05/d:70
- 偏置项从有到无: L05/d:71

## 代码默认参数 (defaults, 8)
- mask_prob 0.15: L06/c:18
- IGNORE_INDEX -100: L06/c:15
- mask_rate 0.15: L08/c:14
- mean_span 3.0: L08/c:14
- mask_token "<mask>": L08/c:98, L08/c:110
- layer_norm eps 1e-5 减均值: L05/c:86, L05/d:91
- rms_norm eps 1e-6 不减均值: L05/c:98, L05/d:92
- softmax、top_k、top_p、min_p 默认温度 1.0: L07/c:11, L07/c:69, L07/c:79, L07/c:101

## 各家族选型建议 (tips, 7)
- 分类、检索、NER、NLI、RAG 重排选 BERT，单词元快 5-10×: L06/d:18, L06/d:68-74
- 不用于生成: L06/d:131
- 生成、对话、代码、推理选 GPT，缩放最干净: L05/d:140, L05/d:143
- 开源权重模型默认 min-p 加温度 0.7: L07/d:104
- 明确源序列任务选编解码器（翻译、语音、结构化）: L05/d:143
- 束搜索适用更窄输出分布: L08/d:79
- 摘要与结构化抽取两者皆可: L08/d:89-90

## 故障排查 (troubleshooting, 7)
- 100% [MASK] 引发分布偏移，改用 80/10/10: L06/d:45
- 缺少因果掩码导致偷看答案: L07/d:14-16
- softmax 不输出精确 0，未来位置填 -inf: L07/d:52
- 超过 ~6 层无残差 x + sublayer(x) 梯度消失: L05/d:27
- Post-Norm 12 层后激活爆炸，Pre-Norm 保持有界: L05/d:152, L05/d:58
- 往返检查捕获片段计数差一错位: L08/d:117
- 缓存编码器输出加速长输入解码: L08/d:52

## 常见问题 (qa, 5)
- 双向编码器可用右侧上下文而 GPT 不能: L06/d:35, L06/d:148
- 单次前向 N 个并行预测损失 vs 串行推理: L07/d:16, L07/d:76-78
- MHA 4 · d²，SwiGLU FFN 约 3rd²: L05/d:79-80
- T5 仅解码片段而 BART 解码完整序列开销更高: L08/d:56, L08/d:75
- 嵌入模型是用对比损失微调的 BERT: L06/d:127
