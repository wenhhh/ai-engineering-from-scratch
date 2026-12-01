# 图像检索与度量学习(استعراض الصور والتعلم الميتركي)

> 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测测系统 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- 解释三元组、 مقارنة مع حجم الخسائر في التعلم على أساس الوكيل، ومحاولة اختيار طريقة مناسبة لمجموعة بيانات معينة
- صحيح تحقيق L2 归结与余弦相似性,审视同一物品和同一类别检索的区别
- إنشاء مؤشر FAISS، من خلال استفسار النصوص والصور، تقرير ترك مجموعة الاستفسارات
- استخدام DINOv2、CLIP、SigLIP  كأحد المواقع المُثبتة، فهم المشهد المُفيد

## مشكلة (المشكلة)

وجود الاختبار في المنتجات التجارية: الاختبار المكرر، والبحث في الصور المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المنتجات المتحركة، والبحث في المتحركة.

两个 تصميمات تحدد النظام بأكمله. 嵌入,即由什么模型生成向量;索引,即如何大规模寻找近邻. 2026 سنة أصبحت كلتا الاثنين مكونات أساسية ناضجة,嵌入 DINOv2,索引用 FAISS,因此要求也更高:难点是定义你的应用中*什么算相似*,重塑嵌入空间,让距离与定义一致.

هذا هو حجم التعلم الميتريكي.

## مفهوم (المفهوم)

### 检索概览(الانتعاش في نظرة واحدة)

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

### أربعة أفراد من الأسرة الخاسرة

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

يجب أن تبدأ معظم المشهد الإنتاجية من قبل المهنيين للتدريب، إلا عندما يتم إضافة المشهد الحالي إلى مجموعة اختبارية لا يظهر أداء جيد، حتى يتم زيادة حجم التعلم.

### ثلاثه مجموعة خسارة (تصفيق)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

سأقوم`a`拉近正样本 `p`, تُطلق النموذج`n`,并通过 `margin`保证间隔──三图结构可以推广到任意相似度排序──

挖掘很重要:简单三元组中 `n`لقد كنت بعيداً`a`, خسارة = 0 , فقط困难三元组才能教会网络──半困难挖掘(半硬采矿) 选择比 `p`لكنّها لا تزال في نطاق فاصل`n`، هو برنامج فيس نت لعام 2016 ، والذي لا يزال يسيطر على هذا الحدث.

### 余弦相似度 مقابل L2 ((مثل التلفاز مقابل L2)

نوعان من الدرجات

- **余弦（Cosine）**:向量间角, مطلوب L2 归一化嵌入──
- **L2**: 欧氏距离(Euclidean Distance) ―― يمكن استخدامها في التركيب الأصلي أو المحدد، ولكن عادة ما يتم استخدام L2 归化加平方 L2。

على معظم شبكات الحديثة،`||a|| = ||b|| = 1`时،`||a - b||^2 = 2 - 2 cos(a, b)`选择与嵌入训练匹配的约定;混用会静默变化近的含义

### 前 K 项召回率(تذكير@K)

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

وذكر التقرير أن الوضع في الموقع هو صحيح، ولكن الصوت أكبر، يمكن محاولة التغيير أو إعادة ترتيبه.

重复检测更重视精度@K، لأن كل إيجابية مزيفة هي خطأ مرئي للمستخدم.

### 一段话 فهم FAISS(FAISS في فقرة واحدة)

فيسبوك 人工智能相似度搜索(فيسبوك AI Similarity Search,FAISS) هي قاعدة بيانات عن أحدث البحث الجريب.

- `IndexFlatIP`- لا ، لا`IndexFlatL2`: عنف 精确 无需训练,适合约1M 个向量以内
- `IndexIVFFlat`: تفرق إلى K 个单元, فقط البحث عن القطع القليلة القريبة.
- `IndexHNSW`على أساس الرسم، أكثر استفسارات، أسرع، مؤشر أكبر

100 ألف 个向量 عادة متاحة `IndexFlatIP`عمل الصورة المماثلة`IndexIVFFlat` 100 مليون أو أكثر                                                                                                                                                                                                                                                            `IndexIVFPQ`.

### 实例级与类别级检索(الامتحان على مستوى الحالة مقابل استرجاع على مستوى الفئة)

تحت الاسم هناك سؤالين مختلفين جداً:

- **类别级（Category-level）**:                                                                                                                                                                                                                                                              
- **实例级（Instance-level）**: في المذكرة العثور على* هذا المنتج المحدد*── بحاجة إلى تحديد التركيز على الأشياء المماثلة للطبقة؛ والتي لا تظهر بشكل جيد، والقياس للتعلم الضئيل مهم للغاية

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(بنيها)

### 第 1 步: 三元组损失(خطوة 1: خسارة ثلاثية)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

واحد، مناسبة لـ L2 归一化或原始嵌入.

### 第2 步: نصف困难挖掘(خطوة 2: التعدين شبه الصعب)

تعيين مجموعة من الإدخالات والعلامات، لجميع نقاط البحث عن أكثر الصعوبة نصف الصعوبة 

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

كل نقطة تحصل على الصعب العلمي من نفس الفئة، فضلا عن النموذج الأصعب أكثر من النموذج الحقيقي ولكن لا يزال في فترة فاصلة نصف الصعوبة السلبية النموذج.

### 第 3 步:前 K 项召回率(خطوة 3: تذكر

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k. 报告至少有一个正确的邻居查询占平均比例.

### 第4 步:整合(خطوة 4: وضعها معا)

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

بعد بضعمائة خطوة، يتم تشكيل الوضع حسب الفئة، لكل فئة.

## 实际使用(استعمل ذلك)

2026 سال生产技术:

- **DINOv2 + FAISS**::مستخدمة فيديو , مفتوحة
- **CLIP + FAISS**: استفسار للمقالة
- **微调 DINOv2 + FAISS**: مثالات درجة الاختبار 
- **Milvus / Weaviate / Qdrant**: حول FAISS أو HNSW تغطية

لتحقيق حالي أفضل الحالة من الفن، SOTA) من مثالات الاختبار، والمناهج هي:DINOv2 主干、增加嵌头, في مثالات العلامات على نموذج على استخدام ثلاثي المجموعات أو InfoNCE 损失微调,再使用 FAISS 建索引。

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-retrieval-loss-picker.md`:为给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词──
- `outputs/skill-recall-at-k-runner.md`: كتابة مهارات إطار تقييم التذكرة ، وتتضمن مجموعة تدريبات ، و مجموعة التحقق ، و تقسيم المجموعة المرشحة مع اتفاقات البيانات المناسبة.

## 练习(تمارين)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(PCA) رسم
2. **（中等）**增加 ProxyNCA 损失实现: لكل فئة يمكن تعلمها 代理, على شبيهة السيناريو استخدام المعيارات交叉── على بيانات اللعبة مقارنة مع ثلاثية مجموعة خسارة ──
3. **（困难）**取 1,000 张 ImageNet 验证图像,通过 Hugging Face 使用 DINOv2 嵌入,构建 FAISS 平坦索引──分别以相同图像为查询,应为 1.0,以及以留出划分为查询、ImageNet 标签为真值,报告回忆@{1, 5, 10}──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832): ثلاثه مجموعة خسارة مع نصف صعوبة استخراج مقال
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737): 三元组微调实用指南
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): كل أنواع المؤشرات والوزن
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)الحديث الخسارة والإتصال بينهما
