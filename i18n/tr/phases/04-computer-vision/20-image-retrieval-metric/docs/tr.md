# 图像检索与度学习(Retrieval & Metric Learning)

> 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测系统 检测测测系统 检测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测测

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 解释三元组、代理 tabanlı ölçek öğrenme kaybına karşı, ve belirli bir veri kümesi için uygun bir yöntem seçmek
- Doğrudan gerçekleştirilen L2 归结与余弦相似性,审视同一物品和同一类别检索的区别
- Construct FAISS index, text and image query, report leave query collection of recall@K
- DINOv2、CLIP、SigLIP ı kullanın, kendi avantajlarını anlayın

## 问题(Problem)

Ürün görme içinde arama varlığı:重复检测、反向图像搜索、视觉搜索,例如寻找相似商品、人脸重识别、监控中的行人重识别、电商中的实例级匹配──产品问题始终相同:给定这张查询图像,对我的目录排序──

两个设计决策决定整个系统──嵌入,即由什么模型生成向量;索引,即如何大规模寻找近邻──2026年两者都已成为成熟基础组件,嵌入用DINOv2,索引用 FAISS,因此要求也更高:难点是定义你的应用中*什么算相似*,重塑嵌入空间,让距离与定义一致──

Bu, ölçüm öğrenimi (Metric Learning) ‒ geniş bir kapsamda değil ama önemli sonuçlar getirebilir.

## 概念(Konsep)

### Bir bakışta geri dönüş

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

### Dört kaybeden aile)

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

Çoğu üretim sahnesinin başlangıcı, sadece test kitlesinde eksik performans gösterdiği zaman, hazırda yerleştirilen öğrenme oranının arttırılmasıdır.

### Üçlü kayıp biçimsel olarak tanımlanmıştır)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

- Ben de .`a`拉近正样本 `p`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `n`,并通过 `margin`保证间隔──三图结构 can be propagated to any similarity sequence──

挖掘很重要:简单三元组中 `n`已远离 `a`, kaybı için sıfır; sadece困难三元组才能教会网络──半困难挖掘(半硬采矿) 选择比 `p`Daha da uzakta ama hala aralarında.`n`, 2016 yılının FaceNet'in programıdır, bugün hala baskın konumdadır.

### 余弦相似度与 L2 ((Kosine benzerliği vs L2)

İki çeşit ölçüm, iki çeşit düzen:

- **余弦（Cosine）**:向量间角, L2 归一化嵌入.
- **L2**:欧氏距离(Euclidean Distance) ・・・ orijinal veya dönüşümlü yerleşim için kullanılabilir, ancak genellikle L2 归一化加平方 L2 ・・・

Çoğu modern ağ, ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒   ⇒    ⇒        ⇒                                                                                                                                                                                                                                                                                                                                                               `||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`                                                                                                                                                                                                                                                              

### Ön K 项召回率(K)

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not: Not:

重复检测更重视精度@K, çünkü her yanlış yanlışı kullanıcı tarafından görülebilir bir hata olarak görülebilir.

### Bir paragraf içinde FAISS'ı anlamak

Facebook 人工智能相似度搜索 (Facebook AI Benzerlik Araması, FAISS) yakın zamanda yapılan aramaların gerçek standartlarıdır.

- `IndexFlatIP`- Ne ?`IndexFlatL2`: şiddet、精确、无需训练,适合约1M 个向量以内
- `IndexIVFFlat`K 个单元分, sadece son birkaç单元ı aramak. Yakınlık, hızlı, eğitim verisi gerekir.
- `IndexHNSW`Şekillere dayalı, çok soru soruldu, en hızlı, daha büyük bir referans.

100k 个向量 genellikle kullanılabilir `IndexFlatIP`Yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapım yapim yapim yapım yapım yapim yapim yapım yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim yapim`IndexIVFFlat`❖ 100M 以上结合乘积量化 (Produkt Kvantisi)`IndexIVFPQ`- Evet.

### 实例级与类别级检索(Bilgi seviyesinde vs. kategoride çekim)

Aynı isim altında iki farklı soru var:

- **类别级（Category-level）**Categories:                                                                                                                                                                                                                                                             
- **实例级（Instance-level）**: Katalogda bulma* bu özel ürün*── ayrıntılı bir ayrımcılık gerektirir; mevcut yerleşim gösterim eksikliği, ölçüm öğrenme biçimleri çok önemlidir

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(Build It)

### 第 1 步: 三元组损失(Adım 1: Üçlü kayıp)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

Birçe, L2 归一化或原始嵌入式に適用される.

### 第 2 步:半困难挖掘(Adım 2: Yarım sert madencilik)

                                                                                                                                                                                                                                                              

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

Her  puan aynı sınıfın en zorlu gerçek örneklerini ve aynı sınıfın en zorlu gerçek örneklerini elde ederken, daha uzun süreli, ancak hala aralarında olan yarım zorlu negatif örnekleri elde eder.

### 第 3 步:前 K 项召回率(Adım 3: Hatırlatmak

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k.

### 第 4 步:整合(Adım 4: Birleştirmek)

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

Birkaç yüz adım sonra, yerleşim sınıflar tarafından oluşur, her sınıf bir 🏼

## 实际使用(Yapın)

2026 yıl üretim teknolojisi:

- **DINOv2 + FAISS**: Genel görsel kontrol, açık kutu
- **CLIP + FAISS**: 查询为文本时使用──
- **微调 DINOv2 + FAISS**Örneğin:                                                                                                                                                                                                                                                              
- **Milvus / Weaviate / Qdrant**Bu, bir diğer devirde bir şekilde yapılmış.

Bu nedenle, bu durumun bir sonraki aşaması olarak, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşamalarda, bu aşama edilen, "FISS" ifadede, "FASS" ifadede, "FASS" ifadede, "FASS" ifad, "FASS" ifad, "FASS" ifad, "ifadeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeyeye

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-retrieval-loss-picker.md`:为给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词──
- `outputs/skill-recall-at-k-runner.md`Bu konuda, bir eğitim kurulu, bir verileme kurulu, bir aday kurulu, uygun bir veri anlaşması ile ayrılmış bir teknik oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir bilgi kuruluşu oluşturmak için, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, bir kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu, kurulu

## 练习(Eğitimler)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(Primer Komponent Analysis,PCA)
2. **（中等）**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
3. **（困难）**取 1,000 张 ImageNet 验证图像,通过 Hugging Face 使用 DINOv2 嵌入,构建 FAISS 平坦索引──分别以相同图像为查询,应为 1.0,以及以留出划分为查询、ImageNet 标签为真值,报告回忆@{1, 5, 10}──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832)Üç grup kayıp ve yarım zorluk kazma makalesi
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737): 三元组微调实用指南
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): Her tür indeksi ve ağırlık
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)Modern loss and interconnected genel anlatım
