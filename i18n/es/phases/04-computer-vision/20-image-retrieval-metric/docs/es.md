# 图像检索与度量学习(Recuperar imágenes y aprendizaje métrico)

> 检索系统 Based on the distance in embedded space for candidate rankings―Medicaridad para estudiar cómo se forma este espacio, para que la distancia exprese el significado que usted necesita―

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释三元组、 en comparación con la pérdida de aprendizaje de medida basada en agentes, y para un conjunto de datos determinado seleccionar el método adecuado
- Realizando correctamente la L2 归结与余弦相似性, revisión 同一物品和同一类别检索的区别
- Construir FAISS índice, a través de la consulta de texto e imágenes, reportar dejar la consulta colección de recall@K
- Utiliza DINOv2、CLIP、SigLIP  como el actual emblemático principal, entender sus propias ventajas

## 问题(El problema)

En el caso de la producción de imágenes, la búsqueda de imágenes es la misma en el caso de la industria electrónica.

Dos decisiones de diseño determinan todo el sistema. Inmigración, es decir, por qué el modelo genera la masa; índice, es decir, cómo buscar a gran escala el vecino más cercano.

Esto es la medida de aprendizaje (METRIC LERNING)

## 概念(El concepto)

### 检索概览(Recuperación en un vistazo)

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

### Cuatro familias perdidas

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

La mayoría de las producciones deben comenzar a partir de la formación previa, sólo cuando el rendimiento actual se incrusta en el conjunto de pruebas, para aumentar la cantidad de aprendizaje.

### Tres grupos de pérdida de formalización definido (Triplet loss formal)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

¿Qué es eso ?`a`拉近正样本                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `p`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`n`, y lo pasó`margin`保证间隔──三图结构 puede ser propagada a cualquier similaridad de orden.

挖掘很重要:简单三元组中 `n` ha estado lejos `a`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`p`Más lejos, pero todavía dentro del intervalo.`n`, es el programa de FaceNet de 2016, que todavía ocupa el lugar dominante.

### 余弦相似度 con L2 ((Cosine similaridad con L2)

Dos tipos de medidas, dos tipos de reglas:

- **余弦（Cosine）**:向量间角, requisito L2 归一化嵌入──
- **L2**: 欧氏距离(Euclidean Distance) ―― se puede utilizar en el inicio o en la integración, pero normalmente se utiliza L2 归化加平方 L2。

Para la mayoría de las redes modernas, los dos tipos de precios:`||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`选择与嵌入训练匹配的约定;混用会静默变化近的含义

### Previo Cálculo de la solicitud

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

Y列报告 recall@1、@5、@10──recall@10 高于0.95,而 recall@1 低于0.5,说明嵌入空间结构正确,但排序噪声较大,可尝试更长微调或重排序(Re-ranking)。

重复检测更重视精度@K, ya que cada falso negativo es un error visible del usuario.

### Una frase para entender FAISS

Facebook 人工智能相似度搜索 (Facebook AI Similarity Search, FAISS) es un conjunto de datos de búsqueda más recientes.

- `IndexFlatIP`- ¿ Qué ?`IndexFlatL2`: violencia 精确 无需训练,适合约1M 个向量以内
- `IndexIVFFlat`: Se dividen en K 个单元, sólo buscan las últimas unidades.
- `IndexHNSW`: basado en el gráfico, más consultas, más indicios.

100k 个向量 normalmente disponible `IndexFlatIP`¿Qué haces? ¿Qué haces?`IndexIVFFlat`❖ 100M 以上结合乘积量化 (Quantización de productos), es decir:`IndexIVFPQ`¿Qué es eso?

### 实例级与类别级检索(Retroche a nivel de instancia vs. nivel de categoría)

Hay dos preguntas muy diferentes:

- **类别级（Category-level）** En el catálogo encontrar gatos ── basado en la similitud de los tipos, ya que CLIP / DINOv2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- **实例级（Instance-level）**En el catálogo se encuentra un objeto específico que necesita una diferencia de gran tamaño entre el objeto y el objeto; es importante que el tamaño de la muestra esté limitado.

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(Construirlo)

### 第 1 步: 三元组损失(Etap 1: pérdida de la tripleta)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

Una línea es, para L2 归一化或原始嵌入式.

### Se trata de una estrategia de desarrollo de la industria minera.

Dado un lote de emplazamientos y etiquetas, para cada punto buscar las muestras más difíciles y medio difíciles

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

Cada uno de ellos obtiene el modelo más difícil de su clase, así como el modelo más largo pero todavía medio difícil de su clase.

### 第 3 步:前 K 项召回率( Etapa 3: Recuerdo@K)

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k.

### 第 4 步:整合(4o paso: ponerlo juntos)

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

Después de cientos de pasos, las instalaciones se formarán por clase, por clase.

## 实际使用(Use It)

2026 años de producción tecnológica:

- **DINOv2 + FAISS**: general de la inspección de la vista, abre la caja
- **CLIP + FAISS**: consulta por el texto
- **微调 DINOv2 + FAISS**El caso de la empresa de la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información, la industria de la información y la industria de la información.
- **Milvus / Weaviate / Qdrant**En el caso de los Estados miembros, el número de personas que se encuentran en el sector de la información se reduce a un 50% en el caso de los Estados miembros.

Para lograr el mejor ejemplo de la actualidad (SOTA), el esquema es:DINOv2 主干、增加嵌头, en ejemplos de etiquetado de muestras a los tres grupos de uso o InfoNCE 损失微调, reutilizar FAISS 建索引。

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-retrieval-loss-picker.md`:为给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词──
- `outputs/skill-recall-at-k-runner.md`El documento de evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la

## 练习(Ejercicios)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(Principal Component Analysis,PCA) dibujo de la inserción, observar六个形成──
2. **（中等）** aumentar ProxyNCA  pérdida de logros: por clase uno se puede aprender  agente, a la analogía de los cuerpos de uso estándar . en datos de los juguetes compararlo con la velocidad de recepción de los tres grupos de pérdida.
3. **（困难）**取 1,000 张 ImageNet 验证图像,通过 Hugging Face 使用 DINOv2 嵌入,构建 FAISS 平坦索引──分别以相同图像为查询,应为 1.0,以及以留出划分为查询、ImageNet 标签为真值,报告回忆@{1, 5, 10}──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832): 3 grupos de pérdidas y medio dificultad de extracción
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737): 3元组微调实用指南
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): Clasificación de índices y ponderaciones
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)Modern loss及相互联系综述:
