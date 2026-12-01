# Evidence: cheatsheets/unified-multimodal.md

缩写: P12 = phases/12-multimodal-ai. VAR = phases/08-generative-ai/19-visual-autoregressive-var. CH = P12/11-chameleon-early-fusion-tokens, EMU = P12/12-emu3-next-token-for-generation, TF = P12/13-transfusion-autoregressive-diffusion, SO = P12/14-show-o-discrete-diffusion-unified, JP = P12/15-janus-pro-decoupled-encoders, MIO = P12/16-mio-any-to-any-streaming. d = docs/en.md, c = code/main.py.

## 四种统一架构横向对比 (comparison, 7 rows)
- 图像表示：CH 离散 VQ、TF 连续 16x16 块、SO 离散、JP SigLIP 进 VQ 出: CH/d:36-42, TF/d:34, SO/d:21, JP/d:32-34
- 图像损失：CH 单一损失、EMU NTP、TF 流匹配 MSE、SO 掩码交叉熵、JP 自回归 VQ: CH/d:42, EMU/d:39, TF/d:40, TF/d:66-67, SO/d:44, JP/d:68
- 图像注意力：CH 自回归、TF 块内双向、SO 块内双向、JP 共享文本主干: CH/d:27, TF/d:46, TF/d:53, SO/d:36, JP/d:70
- 图像解码：SO 1024–4096 步、TF 10–30 步、SO ~16 步、JP 自回归: SO/d:51, TF/d:72, SO/d:48, JP/d:68
- 视觉编码器：CH VQ-VAE、TF 线性投影、SO 离散词元、JP SigLIP 加 VQ: CH/d:33-38, TF/d:91, SO/d:21, JP/d:30-34
- 短板：CH 分词器上限、SO 推理慢/有损、TF 需调权重、JP 双分词器: CH/d:84-85, SO/d:86-87, TF/d:94, JP/d:86
- 关键指标：EMU FID 5.4 vs 5.6、TF 7B 降 3–5 FID、SO ~16 vs ~1000、JP GenEval 0.80 vs 0.67: EMU/d:70, TF/d:90, SO/d:48, JP/d:57

## 架构选型建议 (tips, 8)
- Chameleon 家族图像生成与混排输出: CH/d:59, CH/d:93
- 适配器 VLM 仅理解且复用算力: CH/d:93, JP/d:86
- Emu3 单权重提示词模板覆盖生成对话视频: EMU/d:58-64
- Transfusion 追求画质与双损失工程: SO/d:91
- Show-o 兼顾 T2I、重绘与 VQA 速度适中: SO/d:91
- Janus-Pro 双能力，纯生图选 SD3 / Flux: JP/d:88-90
- VAR 约 10 步对比 DiT 28–50 步: VAR/d:69
- MIO 语音进出 <500ms TTFAB: MIO/d:26, MIO/d:151

## Janus-Pro 解耦路由 (architecture, 8 nodes)
- 输入图像（理解路径起点）: JP/d:32
- SigLIP-SO400m 接 2 层 MLP: JP/d:32
- 生成路径经 VQ 分词器与可选图像条件: JP/d:33, JP/c:79-80
- 文本提示词带任务标签选路: JP/d:38, JP/c:50-61
- 共享主干初始化自 DeepSeek-MoE-7B: JP/d:36, JP/d:72
- 主干预测图像 VQ 词元: JP/d:34, JP/d:68
- 文本自回归输出: JP/d:67
- VQ 解码器还原像素: JP/d:34

## Show-o 掩码采样循环 (flow, 6 steps)
1. 全部词元初始化 MASK，SEQ_LEN 16、VOCAB 8: SO/c:14-16, SO/c:67
2. cosine_schedule(T)，T=8: SO/c:19-21, SO/c:66, SO/c:92
3. 并行预测所有掩码位置: SO/d:48, SO/c:46-53
4. 保留高置信词元 keep_ratio = max(0.15, 1 - ratios[step]): SO/c:57-62, SO/c:74
5. 其余保持掩码进入下步: SO/c:60-63, SO/c:70-76
6. step_unmask(tokens, prompt_seed, 1.0) 补全剩余: SO/c:77-78

## 残差多尺度分词器（VAR） (annotated-code, 10 lines)
- SCALES = (1, 2, 4, 8) 覆盖 8x8 图像: VAR/c:35-36
- CODEBOOK = 16: VAR/c:37
- residual = img.copy() 与 zip(SCALES, codebooks) 循环: VAR/c:109-111
- downsample、encode、recon = book[tok]、残差更新与 tokens.append: VAR/c:112-116
- 解码器 out = out + upsample(book[tok], IMG): VAR/c:120-126

## 双损失训练步（Transfusion） (annotated-code, 8 lines)
- weights 含 text_w 1.0、img_w 0.1: TF/c:114
- build_mask(tokens) 因果文本、双向图像: TF/c:44-45, TF/c:130
- text_loss 计算行: TF/c:94
- t = random.random() 时间步: TF/c:97
- xt 插值加噪: TF/c:98
- target_vel = n - x 速度目标: TF/c:103
- img_loss = mse(pred_flat, tgt_flat): TF/c:107
- total 总损失行: TF/c:109

## 代码中的任务函数 (task-table, 8)
- tokenize_multiscale(img, codebooks): VAR/c:106
- image_to_tokens(img) 8x8 转 4 词元: CH/c:44-58, CH/c:140
- TokCost("image 512x512", 512, 8) 与 tokens(): EMU/c:17-32, EMU/c:40
- cfg_mix(cond_logits, uncond_logits, gamma): EMU/c:61-64
- sample_tokens(cond, uncond, gamma=3.0, temp=0.8): EMU/c:92-93, EMU/c:111
- route(prompt): JP/c:50-61
- build_vocab(): MIO/c:23-42
- streaming_decode_latency(model_size_b=8): MIO/c:80-83, MIO/c:150

## 核心公式 (concepts, 7)
- 残差 VQ 求和公式: VAR/d:36-40
- 流匹配 x_t 与 epsilon - x_0 的 MSE: TF/d:66-67
- CFG mixed = uncond + gamma * (cond - uncond): EMU/c:63
- 余弦掩码率第 0 步 1.0、第 T 步 0: SO/d:72-76
- Show-o 掩码交叉熵与文本末尾掩码: SO/d:44
- 32000 + 8192 = 40192: CH/d:42
- 32 * 32 * 8 = 8,192 视频词元（4 秒 8 FPS 256x256）: EMU/d:33

## 关键参数数值 (defaults, 8)
- 8192（每 512x512 占 1024 词元）: CH/d:36, CH/d:42
- 32768（4096 词元、30.5 dB PSNR）: EMU/d:29, EMU/d:31
- CFG 3.0–7.0 有无条件前向: EMU/d:52
- 采样温度 0.8（感知取 1.0）: EMU/d:54
- 10–30 步基于先验文本去噪: TF/d:72
- MaskGIT 8–16 步余弦调度: SO/d:27
- VAR K = 10（256x256 需 10 遍）: VAR/d:69
- <500ms 对话式首音延迟: MIO/d:26, MIO/d:151

## 故障排查 (troubleshooting, 8)
- 34B 发散因 Logit 爆炸，用 QK-Norm 与残差后 Dropout: CH/d:67-71
- PSNR 26–28 dB 上限需更优分词器或连续块: CH/d:75-77, TF/d:19-25
- 单头主导失衡需调损失权重: TF/d:94
- 温度过高致图像伪影，生图用 0.8: EMU/d:54
- 温度过低致模式坍塌: EMU/d:54
- 512x512 约需 2 分钟，4096 词元需投机解码与 KV 缓存: EMU/d:80
- 跳过第 2 阶段丢失跨模态上下文: MIO/d:69, MIO/d:73
- 跳过第 3 阶段语音质量差: MIO/d:70, MIO/d:73

## 术语缩写 (glossary, 8)
- VAR 词条: VAR/d:125
- VQ-VAE 词条: CH/d:33, CH/d:137
- NTP 词条: EMU/d:121
- CFG 词条: EMU/d:124
- IBQ 32768+ 词条: EMU/d:29, EMU/d:122
- MMDiT 联合注意力: TF/d:140
- TTFAB 词条: MIO/d:151
- Residual-VQ 底层内容高层韵律: MIO/d:148

## 常见问答 (qa, 6)
- 单一编码器失败：VQ 弱语义、SigLIP 难重建: JP/d:21-22
- 掩码预测天然支持免额外训练重绘: SO/d:66
- VAR 按尺度并行预测故极快: VAR/d:69, VAR/d:75
- Transfusion 文本见前图、图像见前文: TF/d:54-55
- Janus-Pro 7B vs 1.3B 与 72M vs 26M 第二阶段: JP/d:50-54
- MIO 不重叠 ID 区间: MIO/d:39
