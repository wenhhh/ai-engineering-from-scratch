# 交叉编码器重排器(Cross-Encoder Reranker)

> 双编码器独立嵌入查询和文档――交叉编码器将两者拼接并同时阅读――交叉编码器理解最强,也最慢――将它作为双编码器前 k 项后的第二阶段,就能收回成本――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 06 课（RAG）、07 课（高级 RAG）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 65 课（为本阶段提供输入的混合检索）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Từ hình dạng nhập, số lượng và mỗi truy vấn phân biệt phân biệt hai bộ kiểm tra và bộ kiểm tra giao thông.
- Từ零实现小型交叉编码器: dùng Transformer 块读取打包的(查询,文档)序列,输出单个相关性标量──
- 连接先检索后重排的两阶段流水线:低成本检索器取前 N 项,交叉编码器将 N 项重排为前 K 项,返回 K 项。
- Trong các phương tiện cố định nhỏ đo lường chậm và cân bằng chất lượng, cho một ngân sách chậm nhất định chọn phù hợp N:

## 问题(Vấn đề)

双编码器 (từ 2 bộ mã hóa) sẽ truy vấn và tài liệu được hiển thị vào cùng một không gian khối lượng, theo thứ tự tương tự của chuỗi.

代价是精确性── toàn bộ hai tài liệu cùng chủ đề, được nhúng có thể gần như giống nhau, ngay cả khi một trong số đó trả lời truy vấn, một khác không có──

交叉编码器(Cross-encoder) thông qua cùng đọc truy vấn và tài liệu giải quyết vấn đề này――模型接收单一序列 `[query] [SEP] [document]`, thực hiện toàn bộ sau khi拼音, xuất một liên quan quan của các tiêu chuẩn.

代价是吞吐量──双编码器一次嵌入可反复查询,交叉编码器却要对每一个查询,档案) 对运行一次──1000万档案语料,每一次查询就需要1000万次前向传播,无法运行在请求预算中──

Giải pháp là phân đoạn. Trước tiên sử dụng bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ xử lý bộ bộ xử lý bộ xử lý bộ bộ bộ xử lý bộ xử lý bộ bộ bộ xử lý bộ bộ bộ xử lý bộ bộ bộ bộ xử lý bộ bộ bộ xử lý bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ xử lý bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ bộ

## 概念(The Concept)

```mermaid
flowchart LR
  Query[查询] --> Bi[双编码器检索器]
  Corpus[语料] --> Bi
  Bi --> TopN[前 N 个候选]
  TopN --> Cross[交叉编码器]
  Query --> Cross
  Cross --> TopK[重排后的前 K 项]
```

### 交叉编码器的输入形状(Tình dạng đầu vào của cross-encoder)

标准打包方式 là `[CLS] query_tokens [SEP] document_tokens [SEP]` CLS  vị trí của xuất phát được đưa vào một đầu tuyến tính, xuất kết nối của các tiêu chuẩn.

22 triệu parameter của codec giao thông đã được phát hành`ms-marco-MiniLM-L-6-v2`权重类别) là lựa chọn sản xuất điển hình.`bge-reranker-v2-m3`(v) để lại cho các trang quay lại, hoặc K 很小的首页重排.

### 本课为何训练微型模型 (Tại sao bài học này đào tạo một người nhỏ)

Trình chỉnh sửa giao thông thực sự là bộ chỉnh sửa sau khi được điều chỉnh.`nn.Module`, bao gồm một khối chuyển đổi 、多头注意力(默认 4头) và một đầu quay lại.

玩具模型从固定语料学到正确关系:相关查询文档对对的预测分数高于不相关对对──端到端流水线重排双编码器输出,重排后的前 k 项与标准标签相关──

### 延迟与质量 (trễ so với chất lượng)

两阶段流水线有一个可调度 N. 在留出查询集上从5到100扫描 N,便得到曲线.

| N | 第二阶段 Recall@1 | 每查询交叉编码器前向传播次数 | 延迟 |
|---|--------------------|---------------------------------------|---------|
| 5 | 0.62 | 5 | 低 |
| 20 | 0.81 | 20 | 中 |
| 50 | 0.86 | 50 | 高 |
| 100 | 0.86 | 100 | 很高 |

Các số trên được sử dụng để chỉ định hình dạng đường cong, không phải là giá trị đo trên các ngôn ngữ cố định.

Theo định hướng đánh giá và lựa chọn ngân sách trì hoãn N. Các bộ biên tập giao thông không thể nâng cao tỷ lệ triệu hồi lên tỷ lệ triệu hồi hai bộ biên tập ở N.

```figure
rerank-funnel
```

## 动手实现(Construit It)

`code/main.py`实现:

- `CrossEncoder`:小型 `torch.nn.Module`, chứa các từ được đặt trong một khối biến thể với nhiều đầu tập trung và đầu đầu của mạng trước, cũng như đầu đầu đầu trung bình của một số lượng đầu đầu.
- `tokenize_pair(query, document)`: Đặt hai chữ cái vào một chuỗi ID đơn, để đánh dấu biên giới, sử dụng tiêu chuẩn và xác định kết quả.
- `train_tiny(pairs)`: trong việc kiểm tra các bài viết được thực hiện trên danh sách 3 nhóm, để tạo ra số lượng phân tích hợp về các bài viết cố định.
- `rerank(query, candidates, top_k)`:生产接口。
- `pipeline(query, retriever, top_n, top_k)`: 两阶段流程──
- 演示 `main()`Theo số 65 课模式加载语料,检索前 N 项,重排为前 K 项,并排打印两个列表,报告各阶段延迟──

运行:

```bash
python3 code/main.py
```

输出展示双编码器前 N 项、交叉编码器前 K 项及计时摘要──交叉编码器 mỗi调用慢 hơn, nhưng sẽ không trải qua toàn bộ语料──两阶段总时间仍在请求预算内,同时选择双编码器原排在第二或第三的答案──

## 演示会掩盖的失效模式(Phản ứng thất bại demo sẽ ẩn)

**交叉编码器不对称。** `rerank(q, d)`Với`rerank(d, q)`分数不同──始终先输入查询──误换顺序会导致召回率骤降──

**N 太小，无法暴露问题。**N = K 时, bộ biên tập giao thông có thể sắp xếp lại đối với K 个候选人, nhưng không thể đưa ứng cử viên mới vào phía trước K 名; top-K 召回率 sẽ không thay đổi, lợi nhuận trông giống như là vì零──N ít nhất lấy K 的三倍──

**训练数据泄漏到评估。**Việc đào tạo đánh dấu nhân công đối với việc bao gồm các câu hỏi đánh giá, xếp hạng lại có vẻ kỳ lạ.

**生产权重是稠密的。**2200.000 tham số giao thông lập trình thiết bị float32 chiếm 88MB.

**批处理很重要。**Thực tế giao thông biên tập sẽ N 个候选 được đặt vào một loạt các hoạt động.`_batch_encode`中实现: qua`torch.tensor(...)`构建批量 ID 和类型 ID 张量,再执行一次前向传播──不做批处理,延迟会乘以N──

## 实际应用( Sử dụng nó)

生产模式:

- Một bộ lập trình hai lập trình, bộ lập trình giao dịch và N.
- 按(查询,文档 ID) 的哈希缓存重排器输出──同一查询在稳定语料上的重排序不变,缓存命中可直接降低延迟──
- 记录排名第一的交叉编码器分数―― 首位分数低于语料特定值的查询,是领域外命中;应向LLM 传达我不知道──

## 交付成果(Ship It)

Chương 68 课端到端评估 课两阶段流水线. 第 69 课本重排器接在第 65 课混合检查器后, 答案生成器前. 课后排器是端到端系统的第二阶段.

## 练习(Các bài tập)

1. Từ 5 đến 50 扫描 N, vẽ重排输出 recall@1, tìm thấy điểm quay của cố định语料
2. Để phân phối các bộ lập trình tập luyện 10 vòng thay vì một vòng, đo từng vòng tích cực mẫu đối với số lượng phân đoạn.
3. Sử dụng CLS 词元头替换平均值池化, trong các ngôn ngữ cố định so sánh tình hình thu nhập.
4. 加入第二交叉编码器头,预测二元标签文档是否有这个答案──推理时同时使用两头,一排序,一作值判断──
5. Phân tích định tính mô hình bộ lập trình hai lần thay thế cho phiên bản thứ 65 课,串联两阶段, đo so với chỉ sử dụng bộ lập trình hai lần trước K 项 thay đổi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 双编码器（Bi-encoder） | “向量检索器” | 独立编码查询和文档，按余弦相似度排序 |
| 交叉编码器（Cross-encoder） | “重排器” | 联合编码（查询，文档），输出一个相关性标量 |
| 两阶段流水线（Two-stage pipeline） | “检索并重排” | 低成本检索器返回 N 项，高成本重排器保留 K 项 |
| N（候选预算，candidate budget） | “重排池” | 每个查询由交叉编码器评分的候选数 |
| 均值池化头（Mean-pooling head） | “最后隐藏层均值” | 将编码器最后一层输出平均成一个向量 |

## 延伸阅读(Vì tiếp tục đọc)

- Nogueira、Cho: sử dụng BERT 的段落重排(Passage Re-ranking với BERT),2019: classic交叉编码器排序论文
- Reimers、Gurevych:Sentence-BERT: sử dụng生 BERT 网络的句子嵌入(Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks),2019:双编码器与交叉编码器对比
- [SentenceTransformers 交叉编码器（Cross-Encoders）文档](https://www.sbert.net/examples/applications/cross-encoder/README.html)
- [BGE Reranker v2 模型卡（Model card）](https://huggingface.co/BAAI/bge-reranker-v2-m3)
- 阶段 19 第 65 课: cho giai đoạn重排 cung cấp các bộ kiểm tra hỗn hợp nhập
- 阶段 19 第 68 课: đo lường tái排收益的评估
