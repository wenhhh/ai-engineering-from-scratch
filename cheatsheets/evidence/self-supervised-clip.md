# Evidence: cheatsheets/self-supervised-clip.md

缩写: P04 = phases/04-computer-vision. L17 = P04/17-self-supervised-vision, L18 = P04/18-open-vocab-clip, L20 = P04/20-image-retrieval-metric, M02 = phases/12-multimodal-ai/02-clip-contrastive-pretraining. d = docs/en.md, c = code/main.py, s = outputs/skill-clip-zero-shot.md.

## 方法家族与模型 (concepts, 8)
- 对比学习 SimCLR、MoCo、CLIP，拉近正样本推远负样本: L17/d:31, 42
- 师生架构 DINO、BYOL、iBOT，EMA 教师，无显式负样本: L17/d:32, 57
- 掩码建模 MAE、BEiT、SimMIM，遮蔽 75% 重建像素: L17/d:33, 72
- CLIP 双塔、4 亿图文对、无监督标签: L18/d:21, M02/d:3
- SigLIP 逐对 sigmoid，无 all-gather，小批次更优: L18/d:59-68, M02/d:72
- 线性探针冻结编码器加线性分类器衡量特征质量: L17/d:99, 106
- 探针 Top-1：SimCLR ~71%，DINO ~77%，MAE ~76%，DINOv2 ~86%: L17/d:101-104
- 类别级开箱即用，实例级需度量学习: L20/d:100-101

## CLIP 双塔架构 (architecture, 8 nodes)
- 图像，N 对样本批次: M02/d:38
- 图像编码器 ViT 或 ResNet: M02/d:33
- 图像特征 L2 归一化为单位长度、D 维: M02/d:36, L18/d:41
- 文本描述，N 条标题: M02/d:38
- 文本编码器小型 Transformer: M02/d:34, L18/d:32
- 文本特征 L2 归一化为单位长度、D 维: M02/d:36, L18/d:41
- 相似度矩阵 S (N, N) 除以 tau: M02/d:38-42
- 对称交叉熵 (i2t + t2i) / 2，对角线正样本: L18/d:47-55, M02/d:50-54

## 核心公式 (concepts, 8)
- InfoNCE L_ij 公式: L17/d:45-51
- CLIP S[i, j] = cos / tau，形状 (N, N): M02/d:38-42
- CLIP 损失按行列求均值: L18/d:50-52
- SigLIP log(1 + exp(-y sim))，y = +1 或 -1: L18/d:61-66
- DINO EMA 教师更新公式: L17/d:63
- 带 margin 的三元组损失: L20/d:57-59
- 单位向量 ||a - b||^2 = 2 - 2 cos(a, b): L20/d:72
- Recall@K 定义: L20/d:78-80

## InfoNCE 与 MAE 掩码 (annotated-code, 10 lines)
- info_nce 主体含 tau=0.1、eye 掩码、-inf 填充、targets 与 cross_entropy: L17/d:151-163, L17/c:5
- 调用前做 L2 归一化: L17/d:166
- num_patches = 196 与 random_mask_indices(num_patches, mask_ratio=0.75): L17/d:194-195, L17/c:15
- 保留 1 - mask_ratio 比例图像块: L17/d:187

## CLIP 损失与零样本分类 (annotated-code, 8 lines)
- sim = logit_scale * image_emb @ text_emb.T、arange 目标与双向交叉熵均值: L18/d:127-133, L18/c:25-31
- 随机初始化损失接近 log(N): L18/d:169
- 零样本分类归一化 image_proj 与 text_proj，i @ t.T 取 argmax: L18/d:147-150

## 三元组损失与 Recall@K (annotated-code, 10 lines)
- triplet_loss（margin=0.2、pairwise_distance p=2、relu 均值）: L20/d:117-120, L20/c:6
- semi_hard_negatives(emb, y) 选最难正样本与半难负样本: L20/d:155, 202
- triplet_loss(emb, emb[pos_idx], emb[neg_idx]) 调用: L20/d:203
- sim、topk、matches 与 float().mean().item(): L20/d:161-164
- L2 归一化向量内积等于余弦相似度: L20/d:167

## 零样本分类流程 (flow, 7 steps)
1. 每类构造 "a photo of a {class}": L18/d:74
2. 多模板平均提升 1–3% Top-1: L18/d:80
3. T 形状 (C, d): L18/d:75
4. I 形状 (1, d): L18/d:76
5. 两侧归一化为单位长度: M02/s:15
6. I @ T.T 形状 (1, C): L18/d:77
7. argmax 预测类别；Top-1 低于 0.2 时告警: L18/d:78, M02/s:18

## 代码中的任务函数 (task-table, 8)
- info_nce(z1, z2, tau=0.1) 函数: L17/c:5
- DinoHead 教师 temp=0.04 与中心化: L17/c:24, 39-41
- clip_loss(i, t, logit_scale) 函数: L18/c:25
- zero_shot_classify(model, image_feats, class_text_feats, class_names) 函数: L18/c:35
- semi_hard_negatives(emb, labels, margin=0.2) 函数: L20/c:12
- recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1) 函数: L20/c:39
- infonce_loss(S) 函数: M02/c:43
- sigmoid_loss(S, bias=0.0) 函数: M02/c:64

## 默认值与关键数字 (defaults, 8)
- SimCLR tau 0.1，更低需更多负样本: L17/d:50, 166
- CLIP tau 初值 0.07，logit_scale 2.6592 = ln(1/0.07): L18/d:55, 114, L18/c:11
- SimCLR 批次 512–8192: L17/d:53
- mask_ratio 0.75，BERT 15%: L17/d:90, 185
- MAE 解码器 8-layer, 512-dim，编码器仅看可见块: L17/d:83
- DINO m 0.996: L17/d:63
- 教师温度 0.04，学生温度 0.1: L17/c:36, 39
- 三元组 margin 0.2，半难挖掘 margin 0.2: L20/c:6, 12

## 选择 FAISS 索引 (command-table, 8)
- IndexFlatIP / IndexFlatL2 暴力精确检索、无需训练、最高约 100 万: L20/d:90
- IndexFlatIP 用于 10 万级向量余弦检索: L20/d:94
- IndexIVFFlat K 个聚类、需训练、千万级: L20/d:91, 94
- IndexHNSW 图索引、多查询最快、索引较大: L20/d:92
- IndexIVFPQ 乘积量化、亿级以上: L20/d:94
- DINOv2 + FAISS 通用视觉检索: L20/d:213
- CLIP + FAISS 文本查询: L20/d:214
- 微调 DINOv2 + FAISS 实例检索、Re-ID 与电商: L20/d:215

## 故障排查 (troubleshooting, 8)
- 批次影响大，SimCLR 512–8192 或用 MoCo 动量队列: L17/d:13, 53
- 通过中心化与锐化防止坍塌: L17/d:66, 248
- 75% 掩码防止靠插值直接外推求解: L17/d:82, 95
- recall@10 > 0.95 而 recall@1 < 0.5 需继续微调或重排: L20/d:82
- 混用余弦与 L2 会改变最近邻结果: L20/d:72
- 实例级检索需度量学习微调: L20/d:101
- 简单三元组致损失归零，用半难挖掘: L20/d:63
- Softmax 需 all-gather，Sigmoid 不需要: M02/d:64, 72

## 常见问答 (qa, 6)
- 75% 与 15% 差异源于图像块低熵: L17/d:88-95
- 随机配对 log(2N - 1)，16 对约 3.4: L17/d:180
- 随机初始化损失为 log(8) = 2.08: L18/d:169
- 微调可提升 2–5 个点: L17/d:106
- outputs.last_hidden_state[:, 0] 为 768 维 CLS 词元: L17/d:218-221
- 域内探针胜过零样本，微调可能损伤零样本迁移: M02/d:88
