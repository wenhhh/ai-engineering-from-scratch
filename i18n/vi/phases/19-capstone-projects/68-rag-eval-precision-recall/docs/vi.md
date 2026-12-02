# RAG  đánh giá: xác định tỷ lệ, tỷ lệ triệu hồi, MRR, nDCG, độ trung thành và sự liên quan đến câu trả lời

> Nếu không thể cùng lúc đánh giá các câu hỏi và câu trả lời, thì không thể giao hệ thống.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 第 06 课（RAG）、10 课（评估）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65、66、67 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- 根据标准相关性标注(Qrels)计算四项检索标标:precision@k、recall@k、MRR(平均倒数排名) 和 nDCG@k。
- 计算两项答案评分指标: trung thành (truyền)
- 构建评估端到端读取的固定 qrels 文件,包含查询、标准文档 ID 和标准答案文本──
- 阅读 chỉ số giá trị, 诊断流水线失效环节:检索、排序、生成或依据关联──

## 问题(Vấn đề)

Hệ thống RAG có ít nhất bốn thành phần: phân khối, kiểm tra, xếp hạng và tạo ra. Bất kỳ một trong số đó đều có thể dẫn đến câu trả lời sai. Không có chỉ số phân giai đoạn, chỉ có thể xem mù.

User report answer error── là phân khối máy cắt trong phân đoạn câu trả lời? kiểm tra máy không đưa khối vào đầu k 项? xếp hạng lại đưa đúng khối vào vị trí đầu tiên? hay máy phát hành bỏ qua khối và tạo nội dung? chỉ xem câu trả lời không thể phán xét── bạn cần:

- 检索指标,评分检索器 trả về nội dung.
- 排序指标,评分正确块在序列中的位置──
- 忠诚度,评分生成器是否局限于检索上下文──
- 答案相关性,评分答案究竟是否回应问题──

Bài học này dựa trên các quy tắc cố định 文件构建全部六项指标;;评估离线且确定;生产中将模拟的 LLM 评判者替换为真实模型;;

## 概念(The Concept)

```mermaid
flowchart LR
  Qrels[Qrels：查询 + 标准文档 + 标准答案] --> Retriever[检索器]
  Retriever --> Top[前 K 篇文档]
  Top --> Retrieval[精确率/召回率/MRR/nDCG]
  Qrels --> Gen[答案生成器]
  Top --> Gen
  Gen --> Answer[生成答案]
  Answer --> Faithful[忠实度]
  Top --> Faithful
  Answer --> Relevant[答案相关性]
  Qrels --> Relevant
```

### 前 k 项精确率(Precision@k)

Trong các tài liệu trước k 篇 của bộ truy vấn, có bao nhiêu tỷ lệ thuộc vào tập hợp tiêu chuẩn? Nếu tập hợp tiêu chuẩn có ba bài, các bài viết trước ba bài có chứa hai bài và một bài viết sai, chính xác@3 là 2 / 3。 không liên quan đến chi phí khối cao khi sử dụng tỷ lệ chính xác, ví dụ như máy phát hành trên nó lãng phí từ, hoặc các phần mềm làm ô nhiễm.

### 前 k 项召回率(Rekall@k)

Trong tài liệu tiêu chuẩn, có bao nhiêu tỷ lệ nằm trong các mục trước? Nếu tập hợp tiêu chuẩn có ba, năm mục trước bao gồm tất cả chúng, nhớ lại@5 là 1.0.

生产 RAG thường được sử dụng như một chỉ số chính là recall@k。 máy tạo dễ dàng bỏ rơi các khối không liên quan, nhưng không thể tạo ra câu trả lời từ các khối chưa từng thấy。

### 平均倒数排名(MRR,Tỷ lệ trung bình tương ứng)

Đối với mỗi truy vấn, tìm vị trí của tài liệu liên quan trong danh sách xếp hạng, số lượt xếp hạng là 1 / vị trí, tiếp tục đối với truy vấn tích lũy trung bình.

MRR cho vị trí đầu tiên rất cao sức mạnh. 标准文档排排第 1 的查询贡献 1.0,第 2 贡献 0.5,第 10 贡献 0.1──列表顶部主导该指标──

### 前 k 项归一化折损累累计增益(nDCG@k)

归一化折损累累计增益 (NORMALIZED Discounted Cumulative Gain) 公式:给每篇检索文档分配增益 (NORMALIZED Discounted Cumulative Gain) 公式:给每篇检索文档分配增益 (NORMALIZED GROW) 公式:给每篇检索文档分配增益 (NORMALIZED GROW) 公式:给每篇检索文档分配增益 (NORMALIZED GROW) 公式:给每篇检索文档分配增益 (NORMALIZED GROW) 常用相关于 1、不相关于 0),按位置对数折损,求和再除以理想DCG (NORMALIZED GROW) 范围为 0 至 1──

NDCG 支持分级相关性:标准标注可以指定文档 A 为 3,B 为 2,C 为 1。MRR 和 recall@k 会把所有相关性压成二元值──每查询有多篇部分相关文档时,应使用nDCG──

### 忠实度(Tôn thành)

Đối với mỗi luận án trong câu trả lời tạo, kiểm tra kiểm tra trên bài viết dưới đây có được hỗ trợ không.

忠实度捕捉生成器编制内容的失效模式──即使检索器返回正确块,会产生幻觉的生成器仍有问题──忠实度也称依据性 (依据性) ‧支持度 (支持度) ‧归因 (归因) ‧归因 (归因) ‧归因) ‧归因 (归因) ‧归因 (归因) ‧归因) ‧

Bài học này sử dụng xác định tính mô hình đánh giá để đạt được độ trung thành, kiểm tra liệu các từ của mỗi luận điểm và kiểm tra trên có đạt được giá trị ── trong sản xuất chuyển thành thực tế mô hình调用, chỉ số cấu trúc không thay đổi──

### 答案相关性(Câu trả lời có liên quan)

答案是否真答题?忠诚问题答案是否有上下文依据,答案相关性问题答案是否围绕问题──忠诚问题答案,忠诚度高而相关性低;简短问题,切题但忽略上下文答案,相关性高而忠诚度低――

标准实现 cũng áp dụng LLM 评判者,输入(问题,答案), hỏi câu trả lời liệu có đáp ứng được câu hỏi.

## 固定相关性标注(Điều cố định được xác định)

```python
{
  "qid": "q1",
  "query": "what is the abort threshold for multipart uploads",
  "gold_doc_ids": ["d1", "d3"],
  "gold_answer_substring": "three failed parts",
  "graded_relevance": {"d1": 3, "d3": 2},
}
```

Mỗi câu hỏi mang theo:
- 查询字符串;
- 标准文档 ID 集合(用于精确率、召回率、MRR);
- 分级相关性字典 (nDCG) được sử dụng
- 标准答案子串( như các tài liệu tham khảo của các qurel lưu giữ; 本课忠度通过对照检索上下文评判提取的论断计算,而不是对照该子串)

Trong sản xuất cần phải đánh dấu nội dung này. Bài học này cung cấp dữ liệu cố định về xây dựng bằng tay, để đánh giá được mở hộp.

```figure
ci-rag-metric-ladder
```

## 动手实现(Construit It)

`code/main.py`实现:

- `precision_at_k(retrieved, gold, k)`: theo định nghĩa thực hiện:.
- `recall_at_k(retrieved, gold, k)`: theo định nghĩa thực hiện:.
- `mean_reciprocal_rank(retrieved_list_of_lists, gold_list)`:跨查询取平均值──
- `ndcg_at_k(retrieved, graded_relevance, k)`: 2元或分级增益的DCG / IDCG──
- `extract_claims(answer)`:将答案拆为句子形式的论断.
- `faithfulness(claims, context_texts, judge)`: được xác định có tỷ lệ kết luận được hỗ trợ.
- `answer_relevance(question, answer, judge)`:判断答案是否回应问题──
- `MockJudge`: xác định性的词元重叠评判者,使评估离线运行──
- `evaluate_pipeline(pipeline_fn, qrels, ks)`:运行各种指标的编排器──
- 演示在 qrels 上运行三种流水线变体(分块器基线、混合检索、混合检索 + 重排),印标表──

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

输出在一张表中显示各变体的精度@k、recall@k、MRR、nDCG@k、忠诚度和答案相关性── 混合检索的召回率优于分块器基线,重排的MRR优于混合检索──

## 通过指标诊断故障(Đọc các số liệu để chẩn đoán thất bại)

| 症状 | 可能原因 | 修复对象 |
|---------|-------------|-------------|
| recall@k 低，precision@k 低 | 分块器切断答案，或检索器找不到它 | 分块边界（第 64 课）或检索模态（第 65 课） |
| recall@k 尚可，MRR 低 | 正确块位于前 k 项但不在首位 | 重排器（第 66 课） |
| MRR 高，忠实度低 | 上下文正确，生成器仍编造内容 | 生成提示词；强制引用或拒答 |
| 忠实度高，相关性低 | 答案有依据但离题 | 查询改写器（第 67 课）或生成提示词 |
| 四者都高，用户仍抱怨 | 评估集缺乏代表性 | 用真实用户查询扩充 qrels |

## 演示会掩盖的失效模式(Phản ứng thất bại demo sẽ ẩn)

**LLM 评判者偏差。**Mô hình có giá trị độ trung thành của bản thân. Người đánh giá nên sử dụng một loạt mô hình khác với người tạo, hoặc đánh giá nhân tạo cho mẫu.

**Qrels 过期。**语料变化时标准答案会漂移──2024 年 1 月还是 q1 标准答案的文档, đến 2024 年 10 月可能因团队重命名函数而不再正确──安排每季复核 qrels──

**忠实度微观检查遗漏宏观论断。**逐句忠实度可能通过, nhưng câu trả lời toàn bộ cấu trúc vẫn bị nhầm lẫn.

**Recall@k 掩盖逐查询失效。**平均召回率 90% 可能掩盖某一类查询始终漏查询.

## 实际应用( Sử dụng nó)

生产模式:

- Mỗi lần sửa đổi kiểm tra hoặc máy phát hành đều được kiểm tra, sẽ nhớ lại
- 保存每个查询的标志轨迹──用户投诉时,查找匹配的类别条目,检查是否应抓取这个问题──
- Qrels phân cấp: 20 查询的冒烟集在CI 运行,200 查询的归归集每晚运行2000 查询的深入集每周运行──

## 交付成果(Ship It)

Chương 69 课连接完整流水线(分块器、检索器、重排器、生成器), 在端到端系统上运行本评估──

## 练习(Các bài tập)

1. 加入第五项检索指标:hit-rate@k,与回忆@k 比较,解释何时不同──
2. 实现分级忠实度:0(不支持) 、1(部分支持) 、2(完全支持),相应更新指标──
3. Sử dụng mô hình thực tế调用替换模拟评判者, đo lường hai người trên phân biệt trên các ngôn ngữ cố định.
4. 加入查询类别切片(字面句多主题), báo cáo từng đoạn片的标志──
5. 加入答案长度指标, phân tích liên quan của nó với độ trung thành并绘图

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前 k 项精确率（Precision@k） | “相对于检索结果的命中率” | 前 k 项中属于标准集合的比例 |
| 前 k 项召回率（Recall@k） | “相对于标准集合的命中率” | 标准集合中位于前 k 项的比例 |
| 平均倒数排名（MRR） | “首次命中位置” | 第一篇相关文档的 1 / rank 的均值 |
| 前 k 项归一化折损累计增益（nDCG@k） | “分级排序质量” | 前 k 项 DCG 除以理想 DCG |
| 忠实度（Faithfulness） | “依据性” | 答案论断获检索上下文支持的比例 |
| 答案相关性（Answer relevance） | “是否回应问题？” | 答案是否符合问题意图 |
| 相关性标注（Qrels） | “标准标签” | 标注后的查询及其标准文档和答案集合 |

## 延伸阅读(Vì tiếp tục đọc)

- Buckley、Voorhees:评估指标稳定性的评估(Evaluating Evaluation Measure Stability),SIGIR 2000:排序指标经典论文
- Jarvelin、Kekalainen: dựa trên tăng trưởng tích lũy của thông tin检索技术评估(Tỷ giá dựa trên lợi nhuận tích lũy của các kỹ thuật IR):nDCG 论文
- [Ragas：RAG 流水线自动评估（Automated Evaluation of RAG Pipelines）](https://docs.ragas.io)
- [Anthropic：上下文检索介绍（Introducing Contextual Retrieval）](https://www.anthropic.com/engineering/contextual-retrieval)- 使用 1 减去 recall@20 为检索评分.
- 阶段 11 第 10 课: cơ sở của khung đánh giá
- 阶段 19 第 6467 课:本课评估的组件
- 阶段 19 第 69 课: 本评估评分的端到端流水线
