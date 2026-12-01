---
id: self-supervised-clip
title: 自监督视觉、CLIP 与检索
code: SS
subtitle: 无标签预训练、图文跨模态对齐、零样本分类、构造嵌入空间并执行向量检索。基于 PyTorch。
hue: 285
sources: phases/04-computer-vision/17-self-supervised-vision, phases/04-computer-vision/18-open-vocab-clip, phases/04-computer-vision/20-image-retrieval-metric, phases/12-multimodal-ai/02-clip-contrastive-pretraining
source_hash: 7c8ba7f92fca8ec6
---

## 方法家族与模型
type: concepts
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/docs/en.md

- **对比学习（SimCLR, MoCo, CLIP）**: 拉近同一图像的两个视图，推远同批次其余样本。
- **师生架构（DINO, BYOL, iBOT）**: 学生网络对齐滑动平均（EMA）教师网络，无需负样本。
- **掩码建模（MAE, BEiT, SimMIM）**: 遮蔽 75% 图像块并重建原始像素。
- **CLIP**: 将图像塔与文本塔映射至同一嵌入空间，使用 4 亿无标签网页图文对训练。
- **SigLIP**: 逐对计算 sigmoid 损失，无需跨卡 all-gather，小批次下训练更稳。
- **线性探针（Linear probe）**: 冻结编码器后仅训练单层线性分类器，用于衡量表征质量。
- **探针 Top-1 准确率**: SimCLR ~71%、DINO ~77%、MAE ~76%、DINOv2 ~86%。
- **类别检索与实例检索**: 现成嵌入适合类别检索；实例级检索需引入度量学习微调。

## CLIP 双塔架构
type: architecture
from: phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/docs/en.md

```arch
node | img | 1,1 | 图像 | N 个样本批次 | client
node | ienc | 2,1 | 图像编码器 | ViT 或 ResNet | model
node | inorm | 3,1 | L2 归一化 | (N, D)
node | txt | 1,2 | 文本描述 | N 条配对文本 | client
node | tenc | 2,2 | 文本编码器 | Transformer | model
node | tnorm | 3,2 | L2 归一化 | (N, D)
node | sim | 4,1 | 相似度 S | N x N, 除以 tau |
node | loss | 4,2 | 对称交叉熵 | (i2t + t2i) / 2
edge | img | ienc |
edge | ienc | inorm |
edge | txt | tenc |
edge | tenc | tnorm |
edge | inorm | sim |
edge | tnorm | sim |
edge | sim | loss | 对角线正样本
```

## 核心公式
type: concepts
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/docs/en.md

- **InfoNCE**: $-\log \frac{\exp(\mathrm{sim}(z_i, z_j)/\tau)}{\sum_{k \ne i} \exp(\mathrm{sim}(z_i, z_k)/\tau)}$
- **CLIP 矩阵**: $S_{ij} = \cos(f(x_i), g(y_j)) / \tau$，形状为 N x N。
- **CLIP 损失**: 按行求交叉熵加按列求交叉熵，再除以 2。
- **SigLIP**: 对每对计算 $\log(1 + \exp(-y_{ij} \, \mathrm{sim}_{ij}))$，其中 $y_{ij} = \pm 1$。
- **DINO EMA**: $\theta_t \leftarrow m \, \theta_t + (1 - m) \, \theta_s$
- **三元组损失（Triplet）**: $\max(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \mathrm{margin})$
- **余弦与 L2**: 对单位向量有 $\lVert a - b \rVert^2 = 2 - 2 \cos(a, b)$。
- **Recall@K**: 前 K 个检索结果中至少包含一个正确匹配项的查询占比。

## InfoNCE 与 MAE 掩码
type: annotated-code
lang: python
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/17-self-supervised-vision/code/main.py

```python
def info_nce(z1, z2, tau=0.1):                   # z1、z2 已做 L2 归一化
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)               # (2N, D)
    sim = z @ z.T / tau                          # (2N, 2N)
    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))   # 排除自身匹配
    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)  # 保留 25% 可见块
```

## CLIP 损失与零样本分类
type: annotated-code
lang: python
from: phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/04-computer-vision/18-open-vocab-clip/code/main.py

```python
sim = logit_scale * image_emb @ text_emb.T       # (N, N)
targets = torch.arange(N, device=sim.device)     # 正样本位于对角线
l_i = F.cross_entropy(sim, targets)              # 图像到文本方向
l_t = F.cross_entropy(sim.T, targets)            # 文本到图像方向
loss = (l_i + l_t) / 2                           # 随机初始化时接近 log(N)
i = F.normalize(model.image_proj(image_feats), dim=-1)
t = F.normalize(model.text_proj(class_text_feats), dim=-1)
pred = (i @ t.T).argmax(dim=-1)                  # 为每张图分配一个类别
```

## 三元组损失与 Recall@K
type: annotated-code
lang: python
from: phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/code/main.py

```python
def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
pos_idx, neg_idx = semi_hard_negatives(emb, y)   # 最难正样本 + 半难负样本
loss = triplet_loss(emb, emb[pos_idx], emb[neg_idx])
sim = query_emb @ gallery_emb.T                  # 单位向量上的余弦相似度
_, top_k = sim.topk(k, dim=-1)
matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
matches.float().mean().item()                    # recall@K 指标
```

## 零样本分类流程
type: flow
from: phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/outputs/skill-clip-zero-shot.md

1. **Prompts**: 为每个类别构造 `"a photo of a {class}"` 提示词。
2. **Ensemble**: 每类平均多个模板，可将 Top-1 提高 1–3%。
3. **Text tower**: 编码全部类别提示词，得到形状为 (C, d) 的 `T`。
4. **Image tower**: 编码输入图像，得到形状为 (1, d) 的 `I`。
5. **Normalise**: 将两侧向量均归一化为单位长度。
6. **Score**: 计算 `I @ T.T`，得到形状为 (1, C) 的得分。
7. **Predict**: 取 argmax 作为类别；Top-1 低于 0.2 时发出告警。

## 代码中的任务函数
type: task-table
span: 2
from: phases/04-computer-vision/17-self-supervised-vision/code/main.py, phases/04-computer-vision/18-open-vocab-clip/code/main.py, phases/04-computer-vision/20-image-retrieval-metric/code/main.py, phases/12-multimodal-ai/02-clip-contrastive-pretraining/code/main.py

| 任务 | 代码 |
|---|---|
| 双视图对比损失 | `info_nce(z1, z2, tau=0.1)` |
| 带中心化的 DINO 教师 | `DinoHead().teacher(x, temp=0.04)` |
| CLIP 对称损失 | `clip_loss(i, t, logit_scale)` |
| 零样本预测类别标签 | `zero_shot_classify(model, image_feats, class_text_feats, class_names)` |
| 挖掘半难负样本 | `semi_hard_negatives(emb, labels, margin=0.2)` |
| 计算 Recall@K | `recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1)` |
| 纯 Python 对称 InfoNCE | `infonce_loss(S)` |
| SigLIP 逐对损失 | `sigmoid_loss(S, bias=0.0)` |

## 默认值与关键数字
type: defaults
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/17-self-supervised-vision/code/main.py, phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/code/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| SimCLR `tau` | 0.1 | 温度越低分布越尖锐，需更多负样本 |
| CLIP `tau` 初始值 | 0.07 | 可学习；`logit_scale` 初值为 ln(1/0.07) |
| SimCLR 批次大小 | 512-8192 | 每个正样本配对大量负样本 |
| MAE `mask_ratio` | 0.75 | 对比之下 BERT 仅遮蔽 15% 词元 |
| MAE 解码器 | 8-layer, 512-dim | 编码器仅处理未被遮蔽的可见块 |
| DINO EMA m | 0.996 | 教师权重为学生权重的指数滑动平均 |
| DINO 教师 `temp` | 0.04 | 学生温度为 0.1 |
| Triplet `margin` | 0.2 | 半难负样本挖掘沿用同一间隔 |

## 选择 FAISS 索引
type: command-table
from: phases/04-computer-vision/20-image-retrieval-metric/docs/en.md

| 索引或方案 | 适用场景 |
|---|---|
| `IndexFlatIP` | 精确内积，10 万级向量余弦检索 |
| `IndexFlatL2` | 精确 L2 暴力搜索，无需训练 |
| `IndexIVFFlat` | 划分为 K 个聚类，仅查最近若干个，需训练（千万级） |
| `IndexHNSW` | 图索引，高并发查询最快，索引内存占用较大 |
| `IndexIVFPQ` | 引入乘积量化，支持亿级以上向量 |
| DINOv2 + FAISS | 开箱即用的通用视觉检索 |
| CLIP + FAISS | 以文本作为查询词 |
| 微调 DINOv2 + FAISS | 实例检索、重识别（Re-ID）与电商搜图 |

## 故障排查
type: troubleshooting
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/20-image-retrieval-metric/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| 批次 32 下 InfoNCE 失效 | 负样本数量过少 | 使用 512–8192 大批次或动量队列 |
| DINO 输出坍塌为常量向量 | 表征坍塌 | 对教师输出做中心化（Centre）与锐化 |
| 掩码重建任务过于简单 | 掩码比例偏低 | 将图像块掩码比例提高至 75% |
| Recall@10 高而 Recall@1 低 | 排序尾部噪声较大 | 延长微调或增加重排（Re-rank） |
| 最近邻结果前后不一致 | 混用了余弦与 L2 距离 | 与嵌入训练时所用度量保持一致 |
| 实例检索命中率低 | 仅用了通用预训练特征 | 采用度量学习进行针对性微调 |
| 三元组损失接近 0 | 采样到过多简单三元组 | 改用半难负样本挖掘（Semi-hard mining） |
| 多卡 Softmax 损失过慢 | 跨卡 all-gather 通信开销大 | 改用逐对 sigmoid 损失 |

## 常见问答
type: qa
from: phases/04-computer-vision/17-self-supervised-vision/docs/en.md, phases/04-computer-vision/18-open-vocab-clip/docs/en.md, phases/12-multimodal-ai/02-clip-contrastive-pretraining/docs/en.md

- **为什么 MAE 遮蔽 75% 而 BERT 只遮蔽 15%？** 图像块空间冗余高、熵较低，相邻块很容易泄露像素信息。
- **随机配对时 InfoNCE 损失约是多少？** 约为 log(2N - 1)，16 对样本时约为 3.4。
- **CLIP 随机初始化时的损失是多少？** 接近 log(N)，当 N = 8 时约为 2.08。
- **选线性探针还是端到端微调？** 微调可高 2–5 个点，但探针才能纯粹评估特征本身。
- **DINOv2 嵌入怎么取？** 取 `outputs.last_hidden_state[:, 0]`，即 768 维的 CLS 词元。
- **零样本、探针还是微调？** 域内任务中探针优于零样本；微调可能削弱零样本迁移能力。
