# 端到端 RAG 系统(End-to-End RAG System)

> Một vòng đánh giá, một bản kết thúc của một bài thuyết trình. Đó là hệ thống mà bạn phải giao.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 11 第 06 课（RAG）、10 课（评估）；阶段 19 路线 B 基础（第 20–29 课）；阶段 19 第 64、65、66、67、68 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)
- Để phân chia khối máy, hỗn hợp kiểm tra máy, tìm kiếm biên tập máy, giao lưu biên tập máy, xếp hạng máy và máy tạo câu trả lời tập hợp một kết thúc đến kết thúc dòng nước.
- 实现按块点引用论断的答案生成器,并提供低信任拒绝回复.
- Thử nghiệm đánh giá các giai đoạn xây dựng trên các chỉ số khác nhau tốt hơn các bộ phận độc lập của cùng một bộ phận.
- 构建自自结束的命令行 (CLI) trình bày,摄入固定语料、运行固定查询集、输出摘要报告并以零退出──

## 问题(Vấn đề)

6 bộ phận riêng biệt không thể chứng minh hệ thống hiệu quả. Các bộ phận phân khối có thể được gọi trên các nội dung, nhưng trong hệ thống nhớ, nhưng không thể, vì bộ nhớ không thể sắp xếp đúng các khối phát ra. Các bộ phận phân loại có thể nâng cao MRR trên các nhóm ứng cử viên tổng hợp, nhưng không hiệu quả trong các ứng cử viên bộ nhớ hai, vì tỷ lệ gọi trong ngân sách phân loại là quá thấp. Các bộ nhớ phân khối có thể nâng cao các tài liệu tiêu chuẩn của một câu hỏi, nhưng trong câu hỏi tiếp theo, vì mô phỏng các LLM trở lại các giả định văn bản bị hủy.

 Integration test là kết nối mọi thứ bằng một tập tin sắp xếp, với cùng một chỉ số trên cùng một quai cố định trên cùng một kết nối trên cùng một kết nối trên cùng một dòng chảy.

## 概念(The Concept)

```mermaid
flowchart LR
  Corpus[源文档] --> Chunk[分块器]
  Chunk --> Index[混合索引]
  Query[用户查询] --> Rewrite[查询改写器]
  Rewrite --> Retrieve[混合检索器]
  Index --> Retrieve
  Retrieve --> Rerank[交叉编码器重排器]
  Rerank --> Gen[答案生成器]
  Query --> Gen
  Gen --> Answer[带引用的答案]
  Answer --> Eval[评估]
  Eval --> Report[自行结束的演示报告]
```

### 连接选择(Cái chọn dây)

流水线 là một biểu đồ nhỏ, mỗi giai đoạn là một hàm rõ ràng.

| 阶段 | 输入 | 输出 |
|-------|-------|--------|
| 分块器 | 文档文本 | Chunk 记录列表 |
| 检索器 | 查询字符串 | 前 N 条 Chunk 记录 |
| 改写器（可选） | 查询字符串 | 改写列表 + 假设文本 |
| 重排器 | 查询、候选 | 带交叉编码分数的前 K 条 Chunk 记录 |
| 生成器 | 查询、前 K 条 Chunk 记录 | 带引用的答案字符串 |

Vài chữ ký được xác định, tập hợp là rất trực tiếp.`Pipeline`类持有五阶段,以`query`方法顺序运行──各阶段都可替换:传入不同分块器、检索器、改写器、重排器或生成器,流水线仍可运行──

### 带引用的答案生成器 (từ từ)

生成器 là giai đoạn cuối cùng, cũng là giai đoạn dễ dàng nhất để sai.

1. 接收重排后的前 K 个块──
2. 选择至多两个与查询实词词元重叠最高块──
3. Từ mỗi phần chọn lấy một câu và kết luận, mỗi câu sau cùng`[doc_id:chunk_index]`点──
4. Nếu không có khối chồng lên hơn giá trị từ chối, thì output 我不知道,不附引用

生产中将模拟组件替换为真实 LLM 调用,采用以下提示词模板:

```
你只能使用下方片段回答问题。
每个论断都必须用括号中的锚点引用。
如果片段无法回答问题，请说“我不知道”。

问题：{query}

片段：
{enumerated chunks with anchors}

答案：
```

记录交叉编码器首位分数,正是为了低信度拒答路径──分数低于语料值时,生成器拒答──这是防止幻觉答案的安全机制──

### 自行结束的演示(The tự kết thúc demo)

演示端到端运行所有内容──它打印一个查询分阶段明细,在四条固定 qrels 上评估,打印标签; Nếu第 68 课全部标签达到演示设定值,就以零状态退出──任一标标签低于值,则以非零状态退出,并指出失败标签──

Đây là hình thức của CI 冒烟测试――流水线离线、快速、确定―― giá trị trên các thành phần cố định được thiết lập nghiêm ngặt, khiến cho 6 lớp học trở lại hoàn toàn thất bại.

```figure
rag-pipeline-flow
```

## 动手实现(Construit It)

`code/main.py`实现:

- `Chunk`Trong các giai đoạn, ghi lại, tăng chunk_index và nguồn doc_id trên cấu trúc của bài học 64.
- `Chunker`: chọn第 64 课 一种策略,默认递归切分──
- `HybridIndex`:封装第 65 课的BM25 + 密检索 + RRF──
- `Rewriter`(可选): Tùy thuộc vào độ dài của truy vấn và liệu có liên kết từ, từ HyDE, nhiều truy vấn, phân giải trong lựa chọn của bài học 67
- `Reranker`: 66 课训练的交叉编码器, sử dụng tập hợp tập luyện cố định nhỏ hơn để thu được trong vài giây.
- `Generator`:带引用和低信任拒绝答的确定性模拟生成器──
- `Pipeline`组合五阶段,以 `query(question)`方法 trở lại `Result(answer, top_k, latency_ms_per_stage)`
- `run_demo()`:摄入语料,运行三个固定查询,执行评估、打印结果,按值设置退出码──

运行:

```bash
python3 code/main.py
```

输出包含一条查询轨迹、完整评估表和最终通过/失败状态──返回退出码 0── trên các nội dung cố định

## 演示会掩盖的失效模式(Phản ứng thất bại demo sẽ ẩn)

**分块边界漂移。**Nếu trong việc đánh giá các dấu hiệu và biểu diễn thay đổi các chiến lược phân khối, ID tài liệu tiêu chuẩn sẽ không còn đối với nhau nữa. Trong các tài liệu, biểu diễn chứa các đầu của các bộ phận phân khối.

**重排训练集泄漏到评估。**Chương 66  14 tập thể tập thể bao gồm các câu hỏi đánh giá tương tự.

**模拟生成器掩盖幻觉风险。**模拟组件 chỉ xuất bản văn bản trong khối kiểm tra, không thể tạo ra.

**无流式输出。**流水线在各阶段结束后返回完整答案――生产系统会流式输出生成器内容――流式处理不在本课程范围内;无论如何,答案评分指标都作用于最终字符串――

**延迟为离线测量。**模拟 LLM 调用是常数时间,真实 LLM 调用则占主导──应在请求范围内规划延迟预算;本课分阶段计时只测量CPU 工作──

## 实际应用( Sử dụng nó)

生产模式:

- Với một trình lập trình và giao tiếp giao tiếp giai đoạn rõ ràng, tránh sẽ kết nối các logic phổ biến toàn bộ kho.
- Mỗi lần liên quan đến giai đoạn của kết hợp trước khi hoạt động đánh giá, đánh giá giảm trên không kết hợp.
- 保存 từng CI 运行的指标轨迹, để sẽ trở lại归因到阶段替换.
- 增加 20 查询的冒烟集 (回归集子集),在30秒内运行;完整回归集每晚运行;;

## 交付成果(Ship It)

本课流水线文件是阶段 19 路线 F Các phần còn lại của khóa học giả định được áp dụng cấu trúc. Các phần tiếp theo có thể tăng cường tự động hóa, tăng lượng xây dựng lại chỉ số, đo lường và dịch vụ.

## 练习(Các bài tập)

1. Trong trong các nhà viết, bạn có thể chọn các phương pháp tìm kiếm theo thứ 67.
2. Sử dụng các thiết bị làm việc của máy phát hành, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị làm việc của máy phát triển, sử dụng các thiết bị và các thiết bị làm việc khác nhau.
3. 扩展演示, chấp nhận `--corpus path`标志加载真实语料, tái运行评估与值检查──
4. Vì vậy, chúng tôi đã làm việc với các nhà sản xuất.`--strategy`标志, đo lường các chiến lược đóng góp vào tỷ lệ triệu hồi từ cuối đến cuối.
5. 添加流式生成器接口并接入评估, xác nhận độ trung thành dựa trên字符串 cuối cùng, chứ không phải流式输出前计算。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 流水线（Pipeline） | “RAG 流水线” | 从摄入到带引用答案的组合阶段 |
| 引用锚点（Citation anchor） | “来源链接” | 附在每个论断上的 (doc_id, chunk_index) 引用 |
| 低置信度拒答（Refuse-on-low-confidence） | “我不知道” | 重排器首位分数低于阈值时，生成器不返回答案 |
| 冒烟集（Smoke set） | “CI 评估” | 每次 PR 检查运行的最小 qrels 子集 |
| 阶段接口（Stage interface） | “函数签名” | 流水线各阶段稳定的输入输出类型 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：构建搜索与检索（Building search and retrieval）](https://www.anthropic.com/news/contextual-retrieval)
- [Pinterest：MCP 内部搜索（MCP internal search）](https://medium.com/pinterest-engineering): sản xuất cấu trúc
- [Ragas：RAG 流水线自动评估（Automated Evaluation of RAG Pipelines）](https://docs.ragas.io)
- 阶段 11 第 06 课: RAG 基础
- 阶段 19 第 6468 课: trong bộ phận của bộ phận này
