# 图像检索与度量学习(Tại hình và học métrics)

> 检索系统 dựa trên khoảng cách trong không gian được đặt vào trong thứ tự ứng cử viên.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（视觉 Transformer），阶段 4 第 18 课（CLIP）
**Time:** 约 45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tri-元组、 đối với các cơ sở dựa trên các cơ sở học tập, và chọn phương pháp thích hợp cho một tập dữ liệu nhất định
- Thực hiện chính xác L2 归结与余弦相似性,审视同一物品和同一类别检索的区别
-  cấu trúc FAISS 索引, thông qua văn bản và hình ảnh truy vấn, báo cáo để lại tập hợp truy vấn
- Sử dụng DINOv2、CLIP、SigLIP  như hiện tại tích hợp chủ yếu, hiểu các lợi thế của họ

## 问题(Vấn đề)

Trong sản phẩm hình ảnh kiểm tra không có: lặp lại kiểm tra, tìm kiếm hình ảnh ngược, tìm kiếm hình ảnh, ví dụ: tìm kiếm hàng hóa tương tự, tìm kiếm người trong ngành kiểm tra, tìm kiếm người trong ngành điện tử.

Hai quyết định thiết kế quyết định toàn bộ hệ thống. Đơn vị: Đơn vị: Định nghĩa ứng dụng của bạn trong ứng dụng * Điều gì giống nhau*, Định nghĩa lại không gian, Làm cho khoảng cách phù hợp với định nghĩa.

Đây là một phương pháp học tập (METRIC LERNING).

## 概念(The Concept)

### 检索概览(Tại lại một cái nhìn)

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

### 四类损失 (Những gia đình mất mát)

| 损失 | 所需数据 | 优点 | 缺点 |
|------|----------|------|------|
| **对比损失（Contrastive）** | 锚点、正样本对，加负样本 | 简单，适用于任意成对标签 | 负样本不足时收敛慢 |
| **三元组损失（Triplet）** | 锚点、正样本、负样本三元组 | 直观，可直接控制间隔 | 困难三元组挖掘成本高 |
| **NT-Xent / InfoNCE** | 样本对与批次内挖掘的负样本 | 可扩展到大批量 | 需要大批量或动量队列 |
| **基于代理的损失（Proxy-based，ProxyNCA）** | 仅类别标签 | 快、稳定、无需挖掘 | 小数据集上可能对代理过拟合 |

Nhiều trường hợp sản xuất nên bắt đầu từ các nhà đào tạo trước, chỉ khi hiện tại được nhúng vào các tập hợp thử nghiệm khi không có hiệu suất tốt, mới tăng cường số lượng học tập.

### 三元组损失的形式化定义(Triple loss chính thức)

```math
L = \max\left(0, \lVert f(a) - f(p) \rVert^2 - \lVert f(a) - f(n) \rVert^2 + \text{margin}\right)
```

  `a`拉近正样本 `p`, 推离负样本 `n`,并通过 `margin`保证间隔──三图结构 có thể được quảng bá đến bất kỳ thứ tự tương tự nào──

挖掘 rất quan trọng:简单三元组中 `n`已远离 `a`,损失为零;只有困难三元组才能教会网络──半困难挖掘(半硬矿业) chọn比 `p`Hơn nữa, nhưng vẫn nằm trong phạm vi khoảng cách.`n`, là chương trình của FaceNet năm 2016, cho đến nay vẫn chiếm ưu thế.

### 余弦相似度与 L2 ((Cosine similarity vs L2)

2 loại đo, 2 loại quy định:

- **余弦（Cosine）**:向量间角, yêu cầu L2 归一化嵌入──
- **L2**:欧氏距离(Euclidean Distance) 可用于原始或归归化嵌入, nhưng thường sử dụng L2 归归化加平方 L2。

Đối với đa số mạng hiện đại, 两者等价:当 `||a|| = ||b|| = 1`时,`||a - b||^2 = 2 - 2 cos(a, b)`                                                                                                                                                                                                                                                              

### 前 K 项召回率(Rekall@K)

标准检索指标:

```
recall@K = 前 K 个结果中至少有一个正确匹配的查询占比
```

Và báo cáo recall@1、@5、@10──recall@10 cao hơn 0,95, còn recall@1 thấp hơn 0,5,说明 cấu trúc không gian được đặt đúng, nhưng 排序噪音 lớn hơn, có thể thử更长微调或重排序(Re-ranking)。

重复检测更重视精度@K, vì mỗi giả tích là lỗi người dùng có thể nhìn thấy.

### Một đoạn văn hiểu FAISS(FAISS trong một đoạn)

Facebook 人工智能相似度搜索 (Facebook AI Similarity Search, FAISS) là một trong những công cụ tìm kiếm gần đây nhất.

- `IndexFlatIP`- `IndexFlatL2`:暴力、精确、无需训练,适合约1M 个向量以内
- `IndexIVFFlat`: chia thành K 个单元, chỉ tìm kiếm vài đơn vị gần đây hơn.
- `IndexHNSW`: dựa trên hình ảnh, nhiều truy vấn, nhanh nhất, chỉ dẫn lớn hơn.

100k 个向量 thường có thể sử dụng `IndexFlatIP`Làm gì hơn một cách giống nhau.`IndexIVFFlat`❖ 100M 以上结合乘积量化 (Quantization sản phẩm),即 `IndexIVFPQ`

### 实例级与类别级检索(Tại cấp thực hiện so với cấp hạng mục lấy lại)

Có hai vấn đề khác nhau:

- **类别级（Category-level）**: tìm mèo trong danh mục ── dựa trên các loại tương tự, hiện tại CLIP / DINOv2 嵌入表现良好──
- **实例级（Instance-level）**Trong danh mục tìm thấy* một sản phẩm cụ thể này*── cần phân biệt phân tích nhỏ và các loại vật thể có vẻ ngoài tương tự; hiện tại, việc tích hợp biểu hiện thiếu, quy mô học tập nhỏ rất quan trọng──

选模型前,始终先问清楚解决哪种问题──

```figure
metric-embedding
```

## 动手构建(Xây dựng nó)

### 第 1 步: 三元组损失(Bước 1: mất gấp ba)

```python
import torch
import torch.nn.functional as F

def triplet_loss(anchor, positive, negative, margin=0.2):
    d_ap = F.pairwise_distance(anchor, positive, p=2)
    d_an = F.pairwise_distance(anchor, negative, p=2)
    return F.relu(d_ap - d_an + margin).mean()
```

Một行即可, phù hợp cho L2 归一化或原始嵌入.

### 第 2 步:半困难挖掘(Bước 2: Quá trình khai thác bán cứng)

Đặt một loạt các bản cài đặt và thẻ, để mỗi điểm tìm kiếm các mẫu khó khăn nhất.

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

Mỗi điểm nhận được mẫu thực khó khăn nhất trong cùng lớp, cũng như mẫu thực khó khăn hơn nhưng vẫn nằm trong khoảng cách.

### 第 3 步:前 K 项召回率(Stage 3: Recall@K)

```python
def recall_at_k(query_emb, gallery_emb, query_labels, gallery_labels, k=1):
    sim = query_emb @ gallery_emb.T
    _, top_k = sim.topk(k, dim=-1)
    matches = (gallery_labels[top_k] == query_labels[:, None]).any(dim=-1)
    return matches.float().mean().item()
```

L2 归结嵌入按内积取 top-k,等价按余弦相似度取 top-k.

### 第 4 步:整合(Bước 4: Đặt nó lại)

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

Sau vài trăm bước, các lớp được hình thành theo từng lớp.

## 实际使用(Tận dụng nó)

2026 年生产技术:

- **DINOv2 + FAISS**:: ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng ng
- **CLIP + FAISS**: 查询为文本时使用──
- **微调 DINOv2 + FAISS**: ví dụ: kiểm tra, nhận dạng người, thời trang, điện thương mại
- **Milvus / Weaviate / Qdrant**: bao quanh FAISS hoặc HNSW 封装的托管向量数据库

Để thực hiện hiện hiện tại tốt nhất của State of the Art, SOTA) của các thí dụ kiểm tra, chương trình là:DINOv2 主干、增加嵌头, trong các thí dụ标注样本对上用三元组或 InfoNCE 损失微调,再使用 FAISS 建索引。

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-retrieval-loss-picker.md`:为给定检索问题选择三元组 / InfoNCE / ProxyNCA 的提示词──
- `outputs/skill-recall-at-k-runner.md`: viết kỹ năng trong khuôn khổ đánh giá rõ ràng, bao gồm tập hợp đào tạo, tập hợp chứng nhận, phân chia danh sách ứng cử viên với các hiệp định dữ liệu thích hợp.

## 练习(Các bài tập)

1. **（简单）**运行上述玩具示例──训练前后使用主成分分析(Principal Component Analysis,PCA) vẽ嵌入,观察六个形成──
2. **（中等）**增加 ProxyNCA 损失实现: mỗi lớp có thể học được 代理, đối với sự tương tự của các dây khác nhau sử dụng các giao thông tiêu chuẩn── trên dữ liệu đồ chơi so sánh nó với tốc độ thu nhập của các bộ phận mất──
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

## 延伸阅读(Vì tiếp tục đọc)

- [FaceNet：用于人脸识别的统一嵌入（Schroff 等，2015）](https://arxiv.org/abs/1503.03832): 三元组损失与半困难挖掘论文
- [为行人重识别中的三元组损失辩护（Hermans 等，2017）](https://arxiv.org/abs/1703.07737): 三元组微调实用指南
- [FAISS 文档](https://github.com/facebookresearch/faiss/wiki): Các loại chỉ số và cân bằng
- [SMoT：度量学习分类体系（Kim 等，2021）](https://arxiv.org/abs/2010.06927)现代损失及相互联系综述
