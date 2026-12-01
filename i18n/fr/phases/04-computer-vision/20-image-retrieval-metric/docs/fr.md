# 图像检索与度学习(Récupération d'images et apprentissage métrique)

> 检索系统根据嵌入空间中的距离对候选项排序――量学习研究如何塑造这个空间,让距离表达你需要的含义――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## Objectifs d'apprentissage)

- 解释三元组、 par rapport à la perte d'apprentissage de mesure basée sur l'agent,并 choisir une méthode adaptée pour un ensemble de données donné
- Réaliser correctement L2 归结与余弦相似性, révision 同一物品和同一类别检索的区别
- construire un indice FAISS, par le biais de requêtes de texte et d'images, de rapports et de commentaires
- Utiliser DINOv2、CLIP、SigLIP  comme étant déjà intégré dans le principal cadre, comprendre leurs propres avantages

## 问题(Le problème)

Les résultats de la recherche sont toujours les mêmes:  Donner cette image de recherche, pour mon catalogue ♦

Deux décisions de conception déterminent l'ensemble du système. L'intégration, c'est-à-dire par quoi le modèle génère des volumes; l'indexation, c'est-à-dire comment trouver à grande échelle le voisinage le plus proche.

C'est la mesure de l'apprentissage métrique.

## 概念(Le concept)

### 检索概览(Récupération à un coup d'œil)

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

### Les quatre familles perdantes)

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

La plupart des scénarios de production devraient commencer par la formation préalable, mais seulement lorsque les résultats actuels sont insérés dans les ensembles de tests sont insuffisants, pour augmenter la quantité d'apprentissage.

### La définition de la perte de trois groupes est formelle.

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

Je vais le faire.`a`拉近正样本 `p`, en détail`n`, et le fait de passer`margin`La structure peut être propagée à un ordre de similitude.

挖掘很重要: 简单三元组中 `n`Il est loin`a`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`p`Mais encore dans l'intervalle.`n`, est le programme de FaceNet de 2016, qui occupe encore la première place.

### 余弦相似度 avec L2

Deux mesures, deux types de régimes:

- **余弦（Cosine）**:向量间角, exige L2 归一化嵌入──
- **L2**: 欧氏距离(Euclidean Distance) ・・・ peut être utilisé pour l'intégration initiale ou intégrée, mais utilise généralement L2 归化加平方 L2。

Pour la plupart des réseaux modernes, les deux sont:`||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`                                                                                                                                                                                                                                                              

### Précédent Résumé

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

Il est possible de modifier le nombre de références de l'emplacement de l'emplacement.

重复检测更重视精度@K, car chaque faux positif est un défaut visible de l'utilisateur.

### Un mot pour comprendre FAISS

Facebook 人工智能相似度搜索 (Facebook AI Similarity Search, FAISS) est un ensemble de critères de recherche de la plus récente région.

- `IndexFlatIP`- Je suis là .`IndexFlatL2`: violence、精确、无需训练,适合约1M 个向量以内
- `IndexIVFFlat`: Partagez en K 个单元, recherchez seulement les dernières unités.
- `IndexHNSW`: basé sur le diagramme, plus de requêtes, plus de références

100 000 volumes sont généralement disponibles`IndexFlatIP`Faire des recherches similaires à 10M`IndexIVFFlat` 100M 以上结合乘积量化 (Quantification du produit), soit`IndexIVFPQ`Il y a une autre.

### 实例级与类别级检索(Récupération au niveau de l'instance par rapport au niveau de la catégorie)

Il y a deux questions très différentes:

- **类别级（Category-level）**: dans le catalogue trouver des chats── basé sur la similitude des catégories, déjà CLIP / DINOv2 嵌入式表现良好──
- **实例级（Instance-level）**: dans le catalogue trouver* ce produit spécifique*── nécessiter une différence de petite taille entre les objets similaires à la classe de l'extérieur;

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(Cachez-le)

### 第 1 步: 三元组损失(Étapes 1: Perte de triple)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

Un épisode, adapté à L2 归一化或原始嵌入式.

### 第 2 步:半困难挖掘(Étapes 2: Mining semi-hard)

 assigner un ensemble de placements et de balises, pour chaque point de recherche des échantillons les plus difficiles 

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

Chaque point a obtenu le modèle le plus difficile de la même catégorie, ainsi que le modèle le plus long mais toujours à demi-différent de l'échantillon.

### 第 3 步:前 K 项召回率(Étapes 3: Rappel@K)

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k.

### 第 4 步:整合(Étapes 4: Le mettre en place)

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

Après quelques centaines de étapes, les emplacements se forment par catégorie, par catégorie.

## 实际使用(Use It)

2026: année de production

- **DINOv2 + FAISS**: général de la vidéo, ouverture de la boîte
- **CLIP + FAISS**: Consulter pour la première fois
- **微调 DINOv2 + FAISS**Les entreprises de l'industrie du commerce électronique
- **Milvus / Weaviate / Qdrant**: autour de la base de données de la FAISS ou de la HNSW

Pour réaliser le meilleur exemple de l'état de l'art actuel, SOTA), le programme est:

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-retrieval-loss-picker.md`Pour les questions de recherche, choisir trois groupes / InfoNCE / ProxyNCA
- `outputs/skill-recall-at-k-runner.md`: rédiger des compétences du cadre d'évaluation, contenant des ensembles de formation, des ensembles de vérification, des répartitions des candidatures et des données appropriées.

## 练习(Les exercices)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(Principal Component Analysis,PCA)
2. **（中等）** augmenter ProxyNCA  Perte de réalisation: par classe un pouvant apprendre  agent, à la similitude des restes de cordes en utilisant des données standard .
3. **（困难）**取 1,000 张 ImageNet 验证图像,通过 Hugging Face 使用 DINOv2 嵌入,构建 FAISS 平坦索引──分别以相同图像为查询,应为 1.0,以及以留出划分为查询、ImageNet 标签为真值,报告回忆@{1, 5, 10}──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832)Les résultats de l'étude ont été obtenus en décembre 2015.
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737): trois groupes de modèles
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): différents types d'indices et de poids
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)Les problèmes de santé et de santé
