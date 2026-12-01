# 图像检索与度学习(Image Retrieval & Metric Learning)

> 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检索系统 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检测 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 检 

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 解释三元组、 em relação à perda de aprendizagem de medida baseada em agentes,并为给定数据集选择合适方法
- L2 归结与余弦相似度,审视同一物品和同一类别检索的区别 正确实现 L2 归结与余弦相似度,审视同一物品和同一类别检索的区别
- Construir índice FAISS, através de consulta de texto e imagem, relatório deixar o conjunto de consulta recall@K
- Utilize DINOv2、CLIP、SigLIP  como um presente emplaçado principal, compreender suas vantagens cenário

## 问题(O problema)

O produto é sempre o mesmo: deu esta imagem de consulta, para o meu catálogo de classificação──

两个设计决策决定整个系统──嵌入,即由什么模型生成向量;索引,即如何大规模寻找近邻──2026年两者都已成为成熟基础组件,嵌入用DINOv2,索引用 FAISS,因此要求也更高:难点是定义你的应用中*什么算相似*,重塑嵌入空间,让距离与定义一致──

É o que significa que a aprendizagem métrica é muito grande, mas pode trazer resultados significativos.

## 概念(O conceito)

### 检索概览(Retiro em um olhar)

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

### Quatro famílias perdidas

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

A maioria das cenas de produção deve começar a partir do treinamento previo, apenas quando a produção já está inserida em um conjunto de testes com um desempenho insuficiente, para aumentar a quantidade de aprendizagem.

### 三元组损失的形式化定义 (formalidade de perda de triplet)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

- Não .`a`拉近正样本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `p`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`n`,并通过 `margin`保证间隔──三图结构可以推广到任意相似度排序──

挖掘很重要:简单三元组中 `n`Já está longe`a`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`p`Mais longe, mas ainda dentro do intervalo.`n`, é o programa de 2016 da FaceNet, que ainda é o principal.

### 余弦相似度与 L2 ((Cosine similarity vs L2)

Dois tipos de medidas, dois tipos de determinação:

- **余弦（Cosine）**:向量间角, requer L2 归一化嵌入──
- **L2**:欧氏距离(Euclidean Distance) ・・・ pode ser usado em emplacamentos originais ou em emplacamentos, mas geralmente é utilizado L2 归化加平方 L2。

Para a maioria das redes modernas,`||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`                                                                                                                                                                                                                                                              

### 前 K 项召回率(Recall@K)

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

Não há nenhuma informação sobre o que é o recall@1、@5、@10──recall@10  高于 0.95,而 recall@1 低于 0.5,说明嵌入空间结构正确,但排序噪声较大,可尝试更长微调或重排序(Re-ranking) 

重复检测更重视精度@K, pois cada falso negativo são erros visíveis do usuário.

### Uma frase para entender FAISS

Facebook 人工智能相似度搜索 (Facebook AI Similarity Search, FAISS) é um banco de dados de pesquisa recente.

- `IndexFlatIP`- Não .`IndexFlatL2`Não é necessário treinar, é adequado a cerca de 1M de velocidades.
- `IndexIVFFlat`: Divisão em K 个单元, apenas pesquise as unidades mais recentes.
- `IndexHNSW`Baseado em gráficos, muitas consultas, mais rápido, índices maiores.

100k 个向量 normalmente disponível `IndexFlatIP`Fazer o que é preciso para fazer o que é preciso.`IndexIVFFlat`❖ 100M 以上结合乘积量化 (Quantização de produtos),即 `IndexIVFPQ`- Não.

### 实例级与类别级检索(Retrieval a nível de instância versus nível de categoria)

Do mesmo nome, há duas questões muito diferentes:

- **类别级（Category-level）**: encontram gatos no catálogo── baseado em classe de similaridade, já embutido CLIP/DINOv2 嵌入良好────────────────────────────────────────────────────────────────────────────────────────────────
- **实例级（Instance-level）**O que é necessário é que os objetos sejam bem parecidos com os outros; a quantidade de material em que se encontra o material é muito pequena.

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(Construir)

### 第 1 步: 三元组损失(Passo 1: Perda de triplet)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

Uma linha é possível, adequada para L2 归一化或原始嵌入.

### 第 2 步:半困难挖掘(Passo 2: Mineração semi-dura)

Dê-se um lote de inserções e etiquetas, para cada ponto procurar as semides dificuldades negativas mais difíceis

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

Cada ponto obtém o modelo mais difícil da mesma classe, bem como um modelo mais longo do que o modelo mais difícil, mas ainda em intervalo.

### 第 3 步:前 K 项召回率(Passo 3: Recall@K)

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k.

### 第 4 步:整合(Passo 4: Colocá-lo juntos)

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

Depois de centenas de passos, as instalações se formam por classe, por classe.

## 实际使用(Use It)

2026       

- **DINOv2 + FAISS**O que é que é o "Vídeo"?
- **CLIP + FAISS**: Inquérito para texto
- **微调 DINOv2 + FAISS**O processo de re-identificação de pessoas, de moda e de comércio eletrônico.
- **Milvus / Weaviate / Qdrant**A base de dados de dados de carga em circulação em torno da FAISS ou HNSW

Para realizar o atual melhor (State of the Art, SOTA) de exemplo de reexame, o esquema é:

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-retrieval-loss-picker.md`:为给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词──
- `outputs/skill-recall-at-k-runner.md`A formação de um grupo de candidatos é um dos principais elementos que podem ser utilizados para a avaliação de um quadro de aprendizagem.

## 练习(Exercícios)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(Principal Component Analysis,PCA) desenho embutidos, observar六个形成──
2. **（中等）** aumentar ProxyNCA  perda de realização: por classe um aprendizagem  agente, para o resto de cordas similaridade de uso de cross-forc ── em dados de brinquedos compará-lo com a velocidade de receção de três grupos de perda──
3. **（困难）**取 1,000 张 ImageNet 验证图像,通过 Hugging Face 使用 DINOv2 嵌入,构建 FAISS 平坦索引──分别以相同图像为查询,应为 1.0,以及以留出划分为查询、ImageNet 标签为真值,报告回忆@{1, 5, 10}──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832)O que é o problema?
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737)O que é o "três"
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): Classificação de índices e ponderações
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)Moderno: perdas e relações
