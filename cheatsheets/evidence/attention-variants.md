# Evidence: cheatsheets/attention-variants.md

缩写: A = phases/07-transformers-deep-dive/15-attention-variants, K = phases/07-transformers-deep-dive/12-kv-cache-flash-attention, D = phases/10-llms-from-scratch/16-differential-attention-v2, N = phases/10-llms-from-scratch/17-native-sparse-attention. d = docs/en.md, c = code/main.py.

## 注意力变体横向对比 (comparison, 6 rows)
- 全注意力 O(N^2)、每层 O(N)、基线: A/d:80
- SWA 窗口 1024、O(N W)、每层 O(W)、-0.1 ppl 配全局层优异: A/d:81
- 局部 + 跨步稀疏、O(N sqrt N)、混合、接近 SWA: A/d:82
- BigBird 局部 + 全局 + 随机、约 O(N)、混合、2× 上下文持平全注意力: A/d:83
- 原生稀疏（DeepSeek-V3.2）、O(N 激活比例)、O(N)、差距在 0.05 ppl 内: A/d:84
- 差分注意力、O(2 N^2)、O(2N)、-5 至 -10% ppl: A/d:85

## 各变体适用场景 (tips, 7)
- 全注意力至 ~16K 或检索质量至上: A/d:176
- 32K 以上用 SWA + 全局混排（2026 默认）: A/d:177
- 稀疏块注意力配定制核与模式，适用检索与音频: A/d:178
- 差分注意力解决沉没污染、长上下文 RAG、大海捞针: A/d:179
- 从头训练 DIFF 瞄准 64k 以上有效上下文: D/d:159
- NSA 用于 64k 以上预训练或继续预训练: N/d:145
- 已预训练稠密模型或 16k 以下不用 DIFF/NSA: D/d:164-165, N/d:150-151

## 掩码构建器实现 (annotated-code, 12 lines)
- swa_mask 函数体、lo = max(0, i - window + 1)、M[i][j] = 0.0: A/c:21-27
- window >= n 退化为全因果掩码: A/d:116
- strided_mask 签名与跨步循环: A/c:30, 36-37
- 每隔 stride 个位置回到起点: A/d:132
- 以 window=4 与 window=2, stride=3 调用 render: A/c:110-111

## 基于 FlexAttention 实现 SWA (annotated-code, 6 lines)
- import、swa_pattern、create_block_mask、flex_attention 各行: A/d:163-169
- 编译为定制 Triton 核函数: A/d:172

## NSA：三分支架构 (architecture, 6 nodes, 7 edges)
- 压缩分支块均值、N/l 个键: N/d:31, N/c:44-56, N/d:63
- 选择分支 top-k 块、k*l 个键: N/d:33, N/c:59-61, 148-149
- 滑动窗口最近 W 个词元: N/d:35, N/c:75-79
- KV 缓存为选中块加载细粒度词元: N/c:64-72, N/d:49
- 门控 sigmoid 3 权重: N/c:82-85
- 组合 out_cmp、out_sel、out_win: N/d:40, N/c:111-113

## Flash Attention 分块循环 (flow, 7 steps)
1. 加载约 128 × 128 Q 分块到 SRAM: K/d:77-78
2. 加载 K_tile、V_tile 到 SRAM: K/d:79-80
3. S_tile = Q_tile @ K_tile^T: K/d:81
4. 跨分块维护 (max, sum): K/d:82, 89
5. 用 exp_old 重缩放并累加新块: K/c:50-54
6. O_tile 写回 HBM，每块一次 HBM 访问: K/d:84, 87
7. 逐比特等价，显存从 O(N^2) 降至 O(N): K/d:87, 89

## 代码常用操作 (task-table, 8)
- swa_mask(n, window): A/c:21
- strided_mask(n, window, stride): A/c:30
- count_nonmasked(M): A/c:41
- kv_cache_bytes(N, n_layers, n_heads_kv, d_head, dtype=2): K/c:100
- tiled_softmax_dot(q, Ks, Vs, tile=4): K/c:35
- snr(weights_row, signal_pos): D/c:113
- compute_param_diff(hidden=4096, n_heads=32, kv_heads=8): D/c:244
- count_nsa(N, l, k, W): N/c:148

## 关键数字参考 (defaults, 8)
- 每层每词元 4096 字节，80 层 8 KV 头: K/d:45, 48
- 32K 下 10 GiB，GQA 8 KV 头: K/d:45, 49
- Gemma 3 5:1 SWA:global，window=1024: A/d:46, 155
- 1024 窗口在 128K 上下文下 SWA KV 降 128×: A/d:44
- Gemma-3 混排相比纯全注意力省 ~6x: A/c:152
- lambda_init 0.8 按头学习: D/d:58
- NSA W 常取 512，64k 下 l=64, k=16 省 25x: N/d:35, 69
- NSA 在 128k 下 3536 键，省 36x: N/d:71

## 故障排查 (8)
- 纯 SWA 漏长距检索需 5:1 穿插全注意力层: A/d:46
- 权重泄流至位置 0 源于沉没，用差分注意力: A/d:60-62, 201
- 32k 以上中间迷失因噪声基底增长，从头训 DIFF 或在 Q 加 LoRA: D/d:19-21, 159-160
- DIFF V1 解码慢因两次加载 Value 缓存，升级 V2: D/d:23, 66-70
- 70B+ 后期不稳定因 V1 RMSNorm，V2 已移除: D/d:23, 74
- NSA 未经继续训练不可直接改造稠密模型: N/d:150
- 16k 以下三分支开销占主导: N/d:151
- 推理期临时稀疏仅收回少部分收益，因模型未路由训练: N/d:21, 51

## 常见问题 (5)
- Flash Attention 隐藏激活显存但不减算术量: A/d:12
- NSA 梯度经压缩分支回流，top_k 仅选块: N/d:49
- DIFF 噪声基底随上下文增长，4k 下很小: D/d:86
- DIFF V2 增加 Q 头而非 KV 头，兼容 GQA: D/d:92
- l=32, k=4, w=128 下 32+128+128=288 键，少 3.5x: N/d:132

## 术语表 (glossary, 7)
- SWA 关注最近 W 个词元: A/d:196
- 感受野 L × W: A/d:197
- 注意力沉没，行和为 1 聚在位置 0: A/d:201
- NSA 学习块稀疏并在核级跳过零块: A/d:199
- DSA DeepSeek 稀疏注意力后继者: N/d:138, 183
- HBM H100 上约 3 TB/s: K/d:72, 220
- SRAM 每 SM 片上约 30 TB/s: K/d:72, 221
