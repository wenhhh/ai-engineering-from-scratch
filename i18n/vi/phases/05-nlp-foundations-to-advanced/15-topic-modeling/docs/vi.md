# 主题建模(Themic Modeling):LDA và BERTopic

> LDA:文档是主题的混合,主题是词上的分布.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 02（词袋 BoW + TF-IDF）、阶段 5 · 03（Word2Vec）
**Time:** 约 45 分钟

## 问题(Vấn đề)

Bạn có 10.000 bài viết khách hàng làm việc đơn lẻ,50.000 bài báo, hoặc 200.000 bài viết đăng. Bạn cần phải hiểu được những thứ này trong một thời gian không ngừng đọc. Bạn không có một loại đánh dấu tốt, thậm chí không biết có bao nhiêu loại.

Chủ đề xây dựng (Thomic Modeling) Không cần giám sát để trả lời câu hỏi này.

两类算法占据主流──LDA(2003) xem mỗi tài liệu là sự pha trộn của chủ đề tiềm ẩn, xem mỗi chủ đề là sự phân bố trên từ, thông qua phương pháp Bayes đưa ra kết luận── trong khi cần phân phối các chủ đề liên quan đến sự pha trộn và phân bố tỷ lệ từ có thể giải thích, nó vẫn được sử dụng trong môi trường sản xuất──

BERTopic(2020) sử dụng BERT 编码文档, sử dụng UMAP 降维, sử dụng HDBSCAN 聚类, tái thông qua dựa trên các loại TF-IDF 提取主题词── đối với các cảnh quan quan trọng hơn, nó có nhiều ưu điểm hơn── một tài liệu chỉ phân phối một chủ đề, điều này đối với nội dung dài bài là một giới hạn riêng──

Bài học này xây dựng sự hiểu biết trực tiếp về hai người, và giải thích về các loại ngôn ngữ cần lựa chọn cho một đối tượng nào.

## 概念(The Concept)

![LDA 混合模型与 BERTopic 聚类对比](../assets/topic-modeling.svg)

**LDA 的生成过程（Generative Story）。**Mỗi chủ đề là phân bố trên từ, mỗi tài liệu là sự pha trộn của chủ đề. Khi tạo ra một từ trong tài liệu, trước tiên lấy một chủ đề trong phân bố hỗn hợp của tài liệu, sau đó lấy một từ trong phân bố của chủ đề đó.

LDA's Key Output:

- `doc_topic`: hình dạng为 `(n_docs, n_topics)`√,每行之和为 1,表示文档主题混合──
- `topic_word`: hình dạng为 `(n_topics, vocab_size)`của矩阵, mỗi行之和为 1, biểu thị phân bố từ của chủ đề.

**BERTopic 流水线（Pipeline）。**

1. 用句子 Transformer(Sentence Transformer, ví dụ `all-MiniLM-L6-v2`)编码 mỗi bài viết, nhận được 384 维向量──
2. Sử dụng UMAP  giảm xuống khoảng 5 维度.BERT 嵌入维度过高, không phù hợp với tập trung trực tiếp.
3. Sử dụng HDBSCAN 聚类. Đây là phương pháp dựa trên mật độ, sẽ tạo ra một                                                                                                                                                                                                                                                    
4. Đối với mỗi tài liệu tính toán dựa trên các loại TF-IDF,提取排名靠前的词.

输出为每篇文档的一个主题,另有 -1 离群点标签──也可以通过 HDBSCAN的概率向量获得软附属关系(Soft Thành viên)──

```figure
topic-drift
```

## 动手实现(Construit It)

### Bước 1: Thông qua scikit-làm việc sử dụng LDA

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.decomposition import LatentDirichletAllocation
import numpy as np


def fit_lda(documents, n_topics=5, max_features=1000):
    cv = CountVectorizer(
        max_features=max_features,
        stop_words="english",
        min_df=2,
        max_df=0.9,
    )
    X = cv.fit_transform(documents)
    lda = LatentDirichletAllocation(
        n_components=n_topics,
        random_state=42,
        max_iter=50,
        learning_method="online",
    )
    doc_topic = lda.fit_transform(X)
    feature_names = cv.get_feature_names_out()
    return lda, cv, doc_topic, feature_names


def print_top_words(lda, feature_names, n_top=10):
    for idx, topic in enumerate(lda.components_):
        top_idx = np.argsort(-topic)[:n_top]
        words = [feature_names[i] for i in top_idx]
        print(f"topic {idx}: {' '.join(words)}")
```

Lưu ý: Ở đây đã di chuyển từ dừng sử dụng, min_df 和 max_df 过稀有词和无处不在的词; sử dụng CountVectorizer chứ không phải TfidfVectorizer, vì LDA 需要原始计量──

### 步骤 2:BERTopic (nơi sản xuất môi trường)

```python
from bertopic import BERTopic

topic_model = BERTopic(
    embedding_model="sentence-transformers/all-MiniLM-L6-v2",
    min_topic_size=15,
    verbose=True,
)

topics, probs = topic_model.fit_transform(documents)
info = topic_model.get_topic_info()
print(info.head(20))
valid_topics = info[info["Topic"] != -1]["Topic"].tolist()
for topic_id in valid_topics[:5]:
    print(f"topic {topic_id}: {topic_model.get_topic(topic_id)[:10]}")
```

选条件 `Topic != -1`会 bỏ bỏ các tài liệu phân nhóm của BERTopic, tức là HDBSCAN không thể tập hợp.`min_topic_size`控制 HDBSCAN's minimum大小;BERTopic 库的默认值为10──本例根据课程规模显然设置为15──对于超过10,000篇文档的语料库,将其提高到50或100──

### 步骤 3: đánh giá

两种方法都输出主题词――问题是这些词是否连贯――

- **主题一致性（Topic Coherence，c_v）。**Trong văn bản dưới đây, kết hợp với các từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ`gensim.models.CoherenceModel`Và đặt `coherence="c_v"`
- **主题多样性（Topic Diversity）。**所有主题的高排名词中不重复词占占的比例──越高越好,表示主题不重叠──
- **定性检查（Qualitative Inspection）。**阅读每个主题的高排名词──它们能指向真实事吗?

## 如何选择(Khi nào để chọn Which)

| 场景 | 选择 |
|-----------|------|
| 短文本（推文、评论、标题） | BERTopic |
| 包含混合主题的长文档 | LDA |
| 没有 GPU / 算力有限 | LDA 或 NMF |
| 需要文档级多主题分布 | LDA |
| 通过 LLM 集成实现主题命名 | BERTopic（直接支持） |
| 资源受限的边缘部署 | LDA |
| 追求最高语义一致性 | BERTopic |

Các yếu tố quan trọng nhất thực tế là độ dài của tài liệu. LDA có thể được sử dụng cho bất kỳ độ dài nào.

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

- **BERTopic。**短文本及重视语义的场景的默认选择──
- **`gensim.models.LdaModel`。**Sử dụng LDA kinh điển của môi trường sản xuất, trưởng thành và kinh nghiệm lâu dài.
- **`sklearn.decomposition.LatentDirichletAllocation`。**便于实验的 LDA实现──
- **NMF。**Không负矩阵分解 (Non-negative Matrix Factorization) ⋅速度快, là một thay thế cho LDA, trong短文本上质量相当──
- **Top2Vec。**设计与BERTopic 类似──社区较小,但在部分基准上表现不错──
- **FASTopic。**Cách mới hơn, trên các bộ nhớ ngôn ngữ lớn hơn hơn BERTopic hơn.
- **基于 LLM 的命名（LLM-Based Labeling）。**Trước tiên vận hành bất kỳ phân loại thuật toán, lại gợi ý mô hình cho mỗi người được đặt tên.

## 交付成果(Ship It)

保存为 `outputs/skill-topic-picker.md`- Có thể là:

```markdown
---
name: topic-picker
description: 为语料库选择 LDA 或 BERTopic，指定库、调节参数与评估方式。
version: 1.0.0
phase: 5
lesson: 15
tags: [nlp, topic-modeling]
---

给定语料库描述（文档数量、平均长度、领域、语言、算力预算），输出：

1. 算法（Algorithm）。LDA / NMF / BERTopic / Top2Vec / FASTopic。用一句话说明理由。
2. 配置（Configuration）。主题数：`recommended = max(5, round(sqrt(n_docs)))`；语料库不足 40,000 篇文档时，将上限限定为 200；仅在语料库确实很大（超过 40k）时允许超过 200，并注明增加的计算成本。还应包含 `min_df` / `max_df` 过滤条件，以及神经方法采用的嵌入模型。
3. 评估（Evaluation）。通过 `gensim.models.CoherenceModel` 计算主题一致性（c_v），评估主题多样性，并人工阅读 20 个样本。
4. 要探查的失败模式（Failure Mode）。对于 LDA，是吸收停用词和高频词的“垃圾主题”；对于 BERTopic，是吞入含糊文档的 -1 离群点簇。

文档超过嵌入模型上下文窗口且没有分块策略时，拒绝使用 BERTopic。对于极短文本（推文、少于 10 个词元的评论），拒绝使用 LDA，因为一致性会崩溃。主题数 n_topics 小于 5 时，应提示该选择很可能不正确；在不足 40k 篇文档的语料库上超过 200 时，应提示可能存在过度拆分。
```

## 练习(Các bài tập)

1. **简单。**Trong 20 Newsgroups số liệu tập hợp được thiết kế có 5 chủ đề LDA;. in mỗi chủ đề đầu tiên 10 từ, động tác cho chủ đề được đặt tên;.
2. **中等。**Trong cùng một 20 Newsgroups 子集上拟合BERTopic──与 LDA相比找到主题数、高排名词和定性一致性──哪种方法能更清晰地呈现真实类别?
3. **困难。**Trong bộ bưu trữ ngôn ngữ của bạn tính toán LDA và BERTopic của c_v một chiều hướng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 主题（Topic） | 语料库所讨论的事物 | 词上的概率分布（LDA），或相似文档的簇（BERTopic）。 |
| 混合隶属（Mixed Membership） | 文档有多个主题 | LDA 为每篇文档分配一个覆盖所有主题的分布。 |
| UMAP | 降维 | 保留局部结构的流形学习（Manifold Learning），用于 BERTopic。 |
| HDBSCAN | 密度聚类 | 寻找大小不一的簇；为离群点生成“噪声”标签（-1）。 |
| c_v 一致性（c_v Coherence） | 主题质量指标 | 滑动窗口内主题高排名词的归一化点互信息（NPMI），转为上下文向量并用余弦相似度比较。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Blei、Ng、Jordan（2003）：潜在狄利克雷分配（Latent Dirichlet Allocation）](https://www.jmlr.org/papers/volume3/blei03a/blei03a.pdf): LDA 论文。
- [Grootendorst（2022）：BERTopic：基于类别 TF-IDF 的神经主题建模（BERTopic: Neural topic modeling with a class-based TF-IDF procedure）](https://arxiv.org/abs/2203.05794):BERTopic 论文──
- [Röder、Both、Hinneburg（2015）：探索主题一致性度量的空间（Exploring the Space of Topic Coherence Measures）](https://svn.aksw.org/papers/2015/WSDM_Topic_Evaluation/public.pdf): đề xuất bài luận về các chỉ số
- [BERTopic 文档](https://maartengr.github.io/BERTopic/): sản xuất môi trường tài liệu tham khảo, chứa các ví dụ về
