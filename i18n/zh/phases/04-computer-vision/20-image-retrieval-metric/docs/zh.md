# 图像检索与度量学习(图像检索和测量学习)

> 检索系统根据嵌入空间中的距离对候选项排列量研究如何塑造这个空间,让距离表达你需要的含义.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## 学习目标 (学习目标)

- 解释三元组与代理的学习损失相比,并为给定的数据集选择合适的方法
- 正确实现L2 归结与余弦相似性,审视同物品和同类检索的区别
- 构建 FAISS 索引,通过文本和图像查询,报告留出查询集的回忆@K
- 使用DINOv2、CLIP、SigLIP 作为现成嵌入主干,理解各自优势场景

## 问题问题问题

生产视觉中检查无处不在:重复检查、反向图像搜索、视觉搜索,例如寻找相似的商品、人脸重识别、监控中的行人重识别、电商中的实例级匹配──产品问题始终相同:给定这个查询图像,对我的目录排序──

两个设计决策决定整个系统――嵌入,即由什么模型产生量;索引,即如何大规模寻找近邻――2026年两者都成为成熟的基础组件,嵌入使用DINOv2,索引 FAISS,因此要求也更高:难点是定义你的应用中*什么算相似*,重塑嵌入空间,让距离与定义一致――

这就是测量学习. 它的范围不大,但可以带来显著的效果.

## 概念:概念

### 检索概览(一眼回归)

```mermaid
flowchart LR
    Q["查询图像<br/>或文本"] --> ENC["编码器"]
    ENC --> EMB["查询嵌入"]
    EMB --> IDX["FAISS 索引"]
    CAT["目录图像"] --> ENC2["相同编码器"] --> IDX_BUILD["构建索引"]
    IDX_BUILD --> IDX
    IDX --> RANK["按余弦 / L2<br/>选最近的前 k 项"]
    RANK --> OUT["排序结果"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style IDX fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

### 四类损失 (四个失败家庭)

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

许多生产场景应从预训练主干开始,只有当现已嵌入测试集中的表现不足时,才会增加学习量.

### 三元组损失的形式化定义 (三重损失正式)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

将点`a`拉近正样本`p`推离负面样本`n`通过`margin`保证间隔──三图结构可推广到任意相似度排序──

挖掘很重要:简单三元组中 `n`已远离`a`只有困难三元组才能教会网络──半困难挖掘(半硬矿业) 选择比 `p`距离更远,但仍在间隔范围内.`n`据悉,这项计划在2016年被推出.

### 余弦相似度与L2 ((相似度与L2)

两种量,两种约定:

- **余弦（Cosine）**要求L2 归结嵌入.
- **L2**欧氏距离 (欧基底距离) 可用于原始或归化嵌入,但通常采用L2归化加平方L2。

对于大多数现代网络,两者等价:当 `||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`选择与嵌入训练匹配的约定;混用会静默改变近的含义

### 前 K 项召回率(回忆@K)

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

并且列报告回忆@1、@5、@10──回忆@10 高于0.95,而回忆@1 低于0.5,说明嵌入空间结构正确,但排序噪音较大,可尝试更长微调或重排序(重排) ⋅

重复检测更重视精度@K,因为每个假阳性都是用户可见的错误――视觉搜索则以回忆@K 作为产品信号――

### 一段话理解 FAISS(FAISS在一个段落)

脸书 人工智能相似度搜索 (Facebook AI相似性搜索,FAISS) 是最近的邻居搜索的实验标准库.

- `IndexFlatIP`现在,`IndexFlatL2`没有训练,适合约1M个向量以内.
- `IndexIVFFlat`现在,我们需要一个单元,只需要搜索最近几单元.
- `IndexHNSW`根据图,多查询时最快,索引较大.

平均使用量为100k`IndexFlatIP`做余弦相似度检索──10M 个用`IndexIVFFlat`△100M以上结合乘积量化 (产品量化),即`IndexIVFPQ`,我知道.

### 实例级与类别级检索(实例级与类别级检索)

两个问题很不同:

- **类别级（Category-level）**基于类别的相似性,现成CLIP/DINOv2 嵌入表现良好.
- **实例级（Instance-level）**需要细分分别与类别中外观相似的物体;现成嵌入式表现不足,量学微调很重要.

选模型前,始终先问清楚解决哪种问题――

```figure
metric-embedding
```

## 动手构建(建造它)

### 第1步:三元组损失 (第1步:三元组损失)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

一行即可,适用于L2归结或原始嵌入.

### 第2步:半困难挖掘 (第二步:半硬挖矿)

给定一批嵌入和标签,为每一个点寻找最困难的半困难负面样本.

```python
def semi_hard_negatives(emb, labels, margin=0.2):
    dist = torch.cdist(emb, emb)
    same_class = labels[:, None] == labels[None, :]
    diff_class = ~same_class
    N = emb.size(0)

    positives = dist.clone()
    positives[~same_class] = float("-inf")
    positives.fill_diagonal_(float("-inf"))
    pos_idx = positives.argmax(dim=1)

    semi_hard = dist.clone()
    semi_hard[same_class] = float("inf")
    d_ap = dist[torch.arange(N), pos_idx].unsqueeze(1)
    semi_hard[dist <= d_ap] = float("inf")
    neg_idx = semi_hard.argmin(dim=1)

    fallback_mask = semi_hard[torch.arange(N), neg_idx] == float("inf")
    if fallback_mask.any():
        hardest = dist.clone()
        hardest[same_class] = float("inf")
        neg_idx = torch.where(fallback_mask, hardest.argmin(dim=1), neg_idx)
    return pos_idx, neg_idx
```

每个点都得到了同类中最困难的正面样本,以及比正面样本更远但仍然在间隔中半困难负面样本.

### 第3步:前 K 项召回率(步骤3:回忆@K)

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

报告至少有一个正确的邻居的查询占平均比例.

### 第4步:整合(步骤4:把它放在一起)

```python
import torch
import torch.nn as nn
from torch.optim import Adam

class Encoder(nn.Module):
    def __init__(self, in_dim=128, emb_dim=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(in_dim, 128), nn.ReLU(),
            nn.Linear(128, emb_dim),
        )

    def forward(self, x):
        return F.normalize(self.net(x), dim=-1)

torch.manual_seed(0)
num_classes = 6
protos = F.normalize(torch.randn(num_classes, 128), dim=-1)

def sample_batch(bs=32):
    labels = torch.randint(0, num_classes, (bs,))
    x = protos[labels] + 0.15 * torch.randn(bs, 128)
    return x, labels

enc = Encoder()
opt = Adam(enc.parameters(), lr=3e-3)

for step in range(200):
    x, y = sample_batch(32)
    emb = enc(x)
    pos_idx, neg_idx = semi_hard_negatives(emb, y)
    loss = triplet_loss(emb, emb[pos_idx], emb[neg_idx])
    opt.zero_grad(); loss.backward(); opt.step()
```

几百步后,嵌入式按类形成,每类一.

## 实际使用(使用它)

2026年生产技术:

- **DINOv2 + FAISS**视频检索,开箱即用
- **CLIP + FAISS**查询为文本时使用
- **微调 DINOv2 + FAISS**实例级检索,人脸重识,时尚,电商.
- **Milvus / Weaviate / Qdrant**包装的托管向量数据库:

为了实现当前最优的艺术状态,SOTA的实例检索方案是:DINOv2 主干、增加嵌入头,在实例标注样本对上用三元组或InfoNCE 损失微调,再使用 FAISS 建索引──

## 交付成果(发送它)

本课产出:

- `outputs/prompt-retrieval-loss-picker.md`为了给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词.
- `outputs/skill-recall-at-k-runner.md`编写清晰回忆@K 评估框架的技能,包含训练集,验证集,候选库分类与适当的数据契约.

## 练习(练习)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析──主要组件分析,PCA) 绘制嵌入,观察六个形成──
2. **（中等）**增加ProxyNCA 损失实现:每类可学习代理,对余弦相似度使用标准交叉──在玩具数据上比较它与三元组损失的收收速度──
3. **（困难）**取1000张图像网验证图像,通过拥抱面孔使用DINOv2 嵌入,构建 FAISS 平坦索引. 分别以相同图像为查询,应为1.0,以及以留出分分为查询.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 度量学习（Metric learning） | “塑造空间” | 训练编码器，让输出空间距离反映目标相似性 |
| 三元组损失（Triplet loss） | “拉近与推远” | $L = \max(0, d(a, p) - d(a, n) + \text{margin})$，经典度量学习损失 |
| 半困难挖掘（Semi-hard mining） | “有用负样本” | 比正样本离锚点更远、但仍在间隔内的负样本，经验上信息量最大 |
| 基于代理的损失（Proxy-based loss） | “类别原型” | 每类一个可学习代理，对与代理的相似度做交叉熵，无需样本对挖掘 |
| 前 K 项召回率（Recall@K） | “前 K 项命中率” | 前 K 项至少含一个正确结果的查询占比 |
| 实例检索（Instance retrieval） | “找这一个具体对象” | 细粒度匹配，现成特征通常表现不足 |
| FAISS | “最近邻库” | Facebook 的最近邻（Nearest Neighbour，NN）库，支持精确与近似索引 |
| 分层可导航小世界图（Hierarchical Navigable Small World，HNSW） | “图索引” | 以较小内存开销实现快速近似最近邻搜索 |

## 延伸阅读(进一步阅读)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832)矿业的重点:
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737)实用指南:三元组微调
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki)索引和权衡类别
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)现代损失及相互联系综述
