# Evidence: cheatsheets/transformers-attention.md

缩写: P07 = phases/07-transformers-deep-dive, P19 = phases/19-capstone-projects, P05A = phases/05-nlp-foundations-to-advanced/10-attention-mechanism, P10G = phases/10-llms-from-scratch/04-pre-training-mini-gpt.

## Pre-LN 解码器模块 (architecture)
- in "输入嵌入，token + pos，B, T, D": P19/35-gpt-model-assembly/docs/en.md:28-32, P19/34-transformer-block/docs/en.md:30
- ln1 "LayerNorm 1": P19/34-transformer-block/docs/en.md:30
- mha "多头因果注意力": P19/34-transformer-block/docs/en.md:31, 62
- r1 "残差相加"，x + attn(ln1(x)): P19/34-transformer-block/docs/en.md:32-33, P19/34-transformer-block/code/main.py:154
- ln2 "LayerNorm 2": P19/34-transformer-block/docs/en.md:34
- mlp "逐位置 MLP，D 到 4D 到 D": P19/34-transformer-block/docs/en.md:35
- r2 "残差相加"，x + mlp(ln2(x)): P19/34-transformer-block/docs/en.md:36-37, P19/34-transformer-block/code/main.py:155
- out "末层 LayerNorm、LM 头、logits B, T, 50257": P19/35-gpt-model-assembly/docs/en.md:38-40
- 边 "x 12" 重复 12 层: P19/35-gpt-model-assembly/docs/en.md:34-37

## 注意力前向传播 (flow)
1. qkv_proj 从 D 映射到 3D: P19/33-multihead-self-attention/docs/en.md:25, 35; code/main.py:47, 76
2. 拆分并重塑为 (B, H, T, d_head): P19/33-multihead-self-attention/code/main.py:55-57, 77-81; docs/en.md:57
3. scores 形状 (B, H, T, T): P19/33-multihead-self-attention/docs/en.md:59, 77
4. 除以 sqrt(d_head): P19/33-multihead-self-attention/docs/en.md:63, 78; code/main.py:83
5. -inf 掩码与沿键维度 softmax: P19/33-multihead-self-attention/docs/en.md:67, 79-80; code/main.py:84-87
6. weights @ V 并合并回 (B, T, D): P19/33-multihead-self-attention/docs/en.md:41, 88; code/main.py:90-91
7. out_proj (D, D) 混合各头: P19/33-multihead-self-attention/docs/en.md:88; code/main.py:93

## 张量形状速查 (command-table)
- 词元 ID (B, T)，int64: P19/32-token-positional-embeddings/docs/en.md:31, 51
- 词元嵌入矩阵 (V, D): P19/32-token-positional-embeddings/docs/en.md:49
- 注意力输入 (B, T, D): P19/33-multihead-self-attention/docs/en.md:31
- QKV 输出 (B, T, 3 * D): P19/33-multihead-self-attention/docs/en.md:25
- Q、K、V 形状 (B, H, T, d_head)，d_head = D // H: P19/33-multihead-self-attention/docs/en.md:31
- 分数与权重 (B, H, T, T): P19/33-multihead-self-attention/docs/en.md:59, 92
- Logits 形状 (B, T, 50257): P19/35-gpt-model-assembly/docs/en.md:40
- 交叉注意力权重 (batch, T_dec, T_enc): P05A/docs/en.md:194

## 核心公式 (concepts)
- 注意力公式: P07/02-self-attention-from-scratch/docs/en.md:163
- 单头宽度: P07/03-multi-head-attention/docs/en.md:22
- 因果掩码 M_ij: P07/07-gpt-causal-language-modeling/docs/en.md:29
- 正弦偶数维: P07/04-positional-encoding/docs/en.md:34
- 正弦奇数维: P07/04-positional-encoding/docs/en.md:35
- RoPE 旋转角与相对位置 (m - n): P07/04-positional-encoding/docs/en.md:47, 50
- ALiBi 距离线性偏置: P07/04-positional-encoding/docs/en.md:59
- 数值稳定 Softmax: P10G/docs/en.md:261

## 代码中的任务函数 (task-table)
- masked_fill 因果掩码: P19/33-multihead-self-attention/code/main.py:85
- F.softmax 调用: P19/33-multihead-self-attention/code/main.py:87
- 合并多头实现: P19/33-multihead-self-attention/code/main.py:61
- tok + pos.unsqueeze(0) 叠加: P19/33-multihead-self-attention/code/main.py:173
- 正弦表填充: P19/32-token-positional-embeddings/code/main.py:112
- apply_rope 函数: P07/04-positional-encoding/docs/en.md:104
- scaled_dot_product_attention 内核: P07/03-multi-head-attention/docs/en.md:120
- lm_head 权重绑定: P19/35-gpt-model-assembly/code/main.py:137

## MultiHeadSelfAttention 前向代码 (annotated-code)
- qkv_proj 定义: P19/33-multihead-self-attention/code/main.py:47
- causal_mask 下三角与 register_buffer: 52-53
- qkv、chunk 与拆分多头: 76-81
- scores、mask_slice、masked_fill 与 softmax: 83-87
- matmul(weights, v) 合并（两行源码合并为一行）: 90-91
- out_proj 融合各头: 93; P19/33-multihead-self-attention/docs/en.md:88

## 默认值与关键数字 (defaults)
- 底数 base 10000: P07/04-positional-encoding/docs/en.md:34, 47, 172
- mlp_expansion 4: P19/34-transformer-block/code/main.py:30
- d_head 64（或 128）: P07/03-multi-head-attention/docs/en.md:132
- 初始化标准差 0.02: P19/35-gpt-model-assembly/code/main.py:147, 151
- 残差缩放 1 / sqrt(2 * num_layers): P19/35-gpt-model-assembly/docs/en.md:105
- d_model 768、12 头、12 层、124M: P19/35-gpt-model-assembly/code/main.py:28-30; docs/en.md:13
- 2 * n_kv_heads * d_head * dtype_size: P07/12-kv-cache-flash-attention/docs/en.md:32
- 每参数 20 词元: P07/13-scaling-laws/docs/en.md:53

## 故障排查 (troubleshooting)
- d_model / n_heads 整除 ValueError: P19/33-multihead-self-attention/code/main.py:36-39
- seq_len 超出 max_context_length 截断: P19/33-multihead-self-attention/code/main.py:73-74; P19/35-gpt-model-assembly/docs/en.md:132
- 无掩码导致作弊: P19/34-transformer-block/docs/en.md:62; P19/33-multihead-self-attention/docs/en.md:67
- softmax inf 需先减最大值: P10G/docs/en.md:261
- 未缩放导致学习停滞: P19/33-multihead-self-attention/docs/en.md:63
- Post-LN 发散改用 Pre-LN: P19/34-transformer-block/docs/en.md:58
- 权重绑定复制而非共享问题: P19/35-gpt-model-assembly/docs/en.md:109
- 长度外推需 RoPE 底数缩放: P07/04-positional-encoding/docs/en.md:39, 52

## 术语缩写 (glossary)
- MHA 词条: P07/03-multi-head-attention/docs/en.md:34
- MQA 词条: P07/03-multi-head-attention/docs/en.md:152
- GQA 词条: P07/03-multi-head-attention/docs/en.md:153
- MLA 词条: P07/03-multi-head-attention/docs/en.md:154
- RoPE 词条: P07/04-positional-encoding/docs/en.md:19, 170
- ALiBi 词条: P07/04-positional-encoding/docs/en.md:20, 171
- RMSNorm 词条: P07/05-full-transformer/docs/en.md:162
- KV cache 词条: P07/12-kv-cache-flash-attention/docs/en.md:219

## 常见问答 (qa)
- 除以 sqrt(d_k) 原因: P07/02-self-attention-from-scratch/docs/en.md:112
- 填入 -inf 原因: P07/07-gpt-causal-language-modeling/docs/en.md:32
- 叠加位置编码原因: P07/04-positional-encoding/docs/en.md:3, 12
- GQA 缩减 N/G 倍显存: P07/03-multi-head-attention/docs/en.md:39
- Flash Attention 依靠 (max, sum) 保持精确: P07/12-kv-cache-flash-attention/docs/en.md:89

## 实践提示 (tips)
- 每行权重和为 1 测试: P19/33-multihead-self-attention/code/tests/test_attention.py:78-83
- 未来词元不改变过去输出测试: P19/33-multihead-self-attention/code/tests/test_attention.py:85-91
- 随机初始化损失接近 log(V): P19/33-multihead-self-attention/docs/en.md:98
- 与参考模型核对参数总数: P19/35-gpt-model-assembly/docs/en.md:22
- 两处放置 Dropout: P19/34-transformer-block/docs/en.md:107
- 注意力权重非推理解释: P05A/docs/en.md:175
