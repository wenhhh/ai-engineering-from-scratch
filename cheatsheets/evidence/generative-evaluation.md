# Evidence: cheatsheets/generative-evaluation.md

缩写: E = phases/08-generative-ai/14-evaluation-fid-clip-score, A = phases/06-speech-and-audio/17-audio-evaluation-metrics, S = phases/12-multimodal-ai/14-show-o-discrete-diffusion-unified. d = docs/en.md, c = code/main.py.

## FID 与 CLIP Score 流程 (architecture, 9 nodes, 8 edges)
- 真实图像节点为留出验证集: E/d:75
- 生成图像节点为 10k 及以上: E/d:35, 172
- Inception-v3 节点提取 2048 维特征: E/d:28
- 高斯拟合节点对两组特征求均值与协方差: E/d:29
- FID 节点即 Fréchet 距离，越低越好: E/d:14, 30
- 提示词节点作为 CLIP 文本输入: E/d:15, 44
- CLIP 编码器节点涵盖图像与文本: E/d:15, 44
- 余弦节点按张计算: E/d:44
- CLIP Score 节点越高越好，取 30k 均值: E/d:15, 47

## 生产级评测报告流程 (flow, 7 steps)
1. 在 10-30k 样本上对照留出真实集测 FID: E/d:75
2. 同批样本测 CLIP score / CMMD: E/d:76
3. 盲测竞技场对比上一版模型的胜率: E/d:77
4. 随机抽检 50 张输出的手部、文字与物体数量: E/d:78
5. 至少跑 3 个种子并汇报标准差: E/d:129
6. 每次 PR 跑 500 样本子集约 30 分钟: E/d:177
7. 每晚全量 10k FID + HPSv2 + Elo: E/d:177

## 核心公式 (concepts, 8)
- FID 公式: E/d:30
- clip_score = cos_sim(CLIP_image(x_gen), CLIP_text(prompt)): E/d:44
- Elo 期望胜率公式: E/c:92
- Elo 更新公式，r_b 反向移动 -delta: E/c:93-95
- WER (S + D + I) / N 与规范化，CER 为字符级: A/d:32, 34
- DER 公式: A/d:64
- EER 为 FAR = FRR 的阈值: A/d:58, 215
- Show-o 余弦掩码比例，步 0 为 1.0，步 T 为 0: S/d:73, 76

## 代码中的图像指标 (annotated-code, 11 lines)
- mean_vec 与 covariance: E/c:74-77
- mean_sq: E/c:78
- jacobi_sqrt(prod) 矩阵平方根: E/c:79-80, E/c:39
- 返回 FID 计算值: E/c:81
- clip_like(image, prompt): E/c:128
- expected_a、actual_a、delta 与返回值: E/c:92-95
- k=32: E/c:91

## 代码中的音频指标 (annotated-code, 9 lines)
- Compose([ToLowerCase(), RemovePunctuation(), Strip()]): A/d:125
- 带 truth_transform 与 hypothesis_transform 的 wer: A/d:126-131
- EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb"): A/d:151
- 对 reference.wav 与 cloned.wav 执行 encode_batch: A/d:153-154
- cosine_similarity(...).item(): A/d:155
- FrechetAudioDistance 与 get_fad_score: A/d:162-163

## 指标计算函数 (task-table, 8)
- fid(real_features, gen_features): E/c:73
- elo_update(r_a, r_b, winner, k=32): E/c:91
- wer(ref, hyp): A/c:34
- cer(ref, hyp): A/c:39
- eer_from_scores(same, diff): A/c:43
- embedding_fad_like(real_embeds, fake_embeds): A/c:62
- mmau_accuracy(predictions, golds): A/c:75
- ttr_wer(tts_model, asr_model, texts): A/d:138

## 图像评测指标对比 (comparison, 4 rows)
- FID：样本质量、Inception-v3 2048 维、10k 真实集、小 N 与非 ImageNet 域短板: E/d:14, 28, 35-36, 140
- CLIP score：提示词遵循、CLIP 嵌入、30k、组合能力弱与短提示偏好: E/d:15, 50-51, 141
- CMMD：CLIP 特征、细微质量差异、5k: E/d:54, 140
- 人类偏好：人类或 LLM 裁判、200 对盲测、裁判方差与提示词分布: E/d:58, 67-68, 142

## 统一多模态模型采样开销 (comparison, 3 rows)
- Chameleon / Emu3 自回归，1024-4096 次前向: S/d:51
- Transfusion 连续扩散，~20 步全前向: S/d:52
- Show-o 掩码离散扩散，~16 步提交 top-K: S/d:48, 53

## 音频指标参考基线 (concepts, 8)
- 朗读语音 WER < 5% 达人类水平: A/d:32
- UTMOS 相关性 ~0.9，F5-TTS 3.95，真值 4.08: A/d:44
- SECS > 0.75 可辨识克隆: A/d:46
- CLAP > 0.3 合理对齐: A/d:80
- ECAPA 在 VoxCeleb1-O 上 0.87%: A/d:58
- FAD MusicGen-small 在 MusicCaps 为 4.5，越低越好: A/d:78
- MMAU-Pro 四选一随机 25%: A/d:88
- 打断延迟目标 < 150 ms: A/d:100

## 默认值 (defaults, 8)
- k=32: E/c:91
- 初始分 1000、1000: E/c:133
- N=10k 以下 FID 不可靠: E/d:127
- 30k 上计算 CLIP Score 均值: E/d:47, 141
- Inception 299×299 缩放，匹配分辨率对比: E/d:128
- MOS 20+ 试听者与 100+ 样本: A/d:42
- Show-o T = 8 余弦调度: S/c:3, 66, 92
- keep_ratio = max(0.15, ...): S/c:74

## 故障排查 (troubleshooting, 8)
- 小 N 低估协方差导致 FID 虚低，需 N ≥ 10,000: E/d:35
- Inception 基于 ImageNet 训练，改用领域提取器如 FD-DINO: E/d:36, E/d:168
- 跨分辨率 299×299 缩放影响: E/d:128
- "high quality, 4k, masterpiece" 虚增 CLIP Score，需查绑定与过饱和: E/d:52, E/d:130
- 基准提示词重叠，改用留出提示词集: E/d:131
- 5% 均值掩盖口音 30% WER，按分组切片汇报: A/d:193
- UTMOS 基于干净语音训练误伤克隆语音，用领域评审组: A/d:190, A/d:191
- FAD 依赖参考集选择: A/d:192

## 评测实践准则 (tips, 6)
- 评分前规范化并汇报规则: A/d:184
- 按类别汇报 P50/P95/P99 分布: A/d:185
- 结合公开基准与内部留出集: A/d:186, A/d:194
- 真实特征缓存为 .npz: E/d:175
- num_images_per_prompt=8: E/d:174
- 三项互相印证的指标加定性复核: E/d:80

## 常见问题 (qa, 5)
- CMMD 用 CLIP 特征与 MMD，无高斯假设且偏差更小: E/d:54, 163
- 高 SECS 低 MOS 表示音色像但不自然: A/d:54
- minDCF 针对工作点加权成本，更贴近生产: A/d:60
- 10k SDXL 样本单卡 L4 约 11 小时: E/d:172
- 掩码预测训练使重绘天然免费支持: S/d:66
