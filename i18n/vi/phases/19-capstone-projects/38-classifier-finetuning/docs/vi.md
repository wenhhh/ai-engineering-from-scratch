# 综合实践第 38 课:更换模型头进行分类器微调(Capstone Lesson 38: Classifier Fine-Tuning by Head Swap)

> 路线 B đầu tiên tập hợp thực hành (Capstone)  Dự tập ngôn ngữ mô hình được tạo thành từ một nhóm tập hợp tập trung tập trung, kết thúc là từ dự đoán.  Để phân biệt giữa thư rác ngắn và thư thông thường.

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Không tái khởi tạo chủ đề,将语言模型头替换为分类头 (Classification head)
- Sử dụng cùng một vòng tròn tập luyện thực hiện hai cách tập luyện:
- 构建适配分词器的数据管线,完成填充、填充掩码和注意力输出池化(Pooling)
- Từ nguyên始逻辑值 (Logits)计算精确率 (Precision) 、召回率 (Recall) 、F1 和混矩阵 (Confusion Matrix) ⋅
- Phân tích số lượng các yếu tố, cân bằng giữa thời gian tập luyện và không gian nâng cao hiệu suất.

## 问题(Vấn đề)

Bạn đã được chuẩn bị trên bộ bưu trữ ngôn ngữ thông thường Transformer nhỏ. Ưu điểm cuối cùng sẽ được chiếu vào bảng từ khóa 1000 từ. Bây giờ bạn có 800 bài viết được đánh dấu là rác hoặc thông thường, cần một bộ phận thứ hai. Có ba lựa chọn.

错误选择 được đưa ra trên 800 mẫu từ zero training toàn bộ phân loại. 预训模型主体已编码词语身份,位置,简单共现等有用结构.

Hai lựa chọn chính xác khác nhau là thay đổi mô hình đầu và kết nối chủ đề, cũng như thay đổi mô hình đầu và cho phép tập luyện chủ đề. Chỉ tập luyện đầu tốc độ nhanh, chi phí bộ nhớ gần như không thể bỏ qua, trong số ít dữ liệu như vậy cũng rất ít quá phù hợp.

Bài học này thực hiện hai cách, để bạn ở trong cùng một test 具 (Fixture) trên so sánh.

## 概念(The Concept)

```mermaid
flowchart LR
  T[词元] --> E[词元 + 位置<br/>嵌入]
  E --> B[Transformer 主体<br/>N 个块]
  B --> H1[旧：语言模型头<br/>词汇表投影]
  B --> H2[新：分类头<br/>线性映射到 2 个逻辑值]
  H2 --> L[交叉熵损失<br/>与标签比较]
```

模型是函数`f_theta(tokens) -> hidden_states`, mô hình đầu là hàm`g_phi(hidden) -> logits`                                                                                                                                                                                                                                                              `theta`, thay thế`g_phi` Các yếu tố chủ yếu là một phần của chi phí cao, mô hình chỉ có một lớp tính chất

Có hai nhóm cần quan tâm đến các tham số có thể đào tạo:

- `theta`( chủ thể): Mỗi chú ý khối hàng ngàn quyền trọng lượng
- `phi`(模型头):`hidden_dim * num_classes`个权重加偏置──

Chỉ tập luyện đầu, đối với`phi`计算梯度, đối với `theta`                                                                                                                                                                                                                                                              `requires_grad=False`Để thực hiện, phương tiện tối ưu hóa chỉ xử lý đầu mô hình, chủ thể giữ kết luận.

Quy tắc toàn bộ cho phép độ lặn và chảy trong toàn bộ sự chồng lên, trọng lượng của vật thể thay đổi theo đó để phù hợp với mục tiêu phân loại.

## 池化问题 (Tạm dịch: Câu hỏi về sự tập hợp)

Mỗi chuỗi cần một khối lượng, chứ không phải mỗi từ trong một khối lượng.

- **均值池化（Mean pool）**: theo chú ý ẩn chứa tăng quyền, đối với trạng thái ẩn trong chuỗi lấy trung bình
- **CLS 池化（CLS pool）**: 在前面添加特殊词元, chỉ sử dụng输出.
- **末词元池化（Last-token pool）**: sử dụng cuối cùng không đầy từ:

Bài học này sử dụng sự cố gắng để tăng cường độ tập trung.

```mermaid
flowchart LR
  H[隐藏状态<br/>B x T x D] --> M[掩蔽填充位置]
  M --> S[沿 T 求和]
  S --> N[除以<br/>非填充数量]
  N --> P[池化结果<br/>B x D]
  P --> C[分类头<br/>D x 2]
```

## 数据(Dữ liệu)

`code/main.py`确定性生成 800 条短信,垃圾和正常各 400 条,类别平衡──生成器使用固定种子,选择模板并替换槽位内容,生成长度为5至25个词元的短信──真实数据集存在该具没有噪音,具的目的是可复现──

Số liệu theo 80/20 划分:640 条训练、160 条测试──采用分层划分(Stratified split), để tập hợp thử nghiệm giữ lại 50/50平衡──类别比例已知留出集, có thể cho phép tỷ lệ xác định và tỷ lệ triệu hồi như thể phản ánh thực hiện──

## 指标(The Metrics)

二分类将类 1 作为正类(垃圾短信) 计数为:

- `TP`:预测垃圾, thực tế为垃圾。
- `FP`:预测垃圾, thực tế为正常──
- `FN`:预测正常, thực tế为垃圾──
- `TN`:预测正常, thực tế为正常。

Ba chỉ số chính:

- `precision = TP / (TP + FP)`Trong bài viết ngắn, thực tế là bao nhiêu rác rác?
- `recall = TP / (TP + FN)`Trong thời gian ngắn, mô hình đã được đánh giá bao nhiêu?
- `F1 = 2 * P * R / (P + R)`:调和平均数 của hai người (Harmonic mean)

混矩阵以2x2 网格印四计数――演示将两种训练方式的矩阵输出到标准输出(stdout)。

```figure
cap-classifier-head-swap
```

## 架构(Kiến trúc)

```mermaid
flowchart TD
  Toks[(短信夹具<br/>800 条标注数据)] --> Tok[ByteTokenizer<br/>词汇表 260]
  Tok --> DS[ClassificationDataset<br/>填充 + 掩码]
  DS --> DL[DataLoader<br/>组批]
  DL --> M[分类器<br/>主体 + 均值池化 + 模型头]
  M --> L[交叉熵损失]
  L --> O[Adam 优化器]
  O -->|仅训练头| M
  O -->|全量微调| M
  M --> E[评估器<br/>P / R / F1]
```

主体是刻意设计的微型变压器:词汇表 260、隐藏维度 64、4个头、2个块、最大序列 32、规模小到可以在CPU上九十秒内将两种方式都训练到收──本课不提供已预训的主体;而是由`pretrain_quick`Phụ trợ chức năng thực hiện các bài tập mô hình ngôn ngữ năm vòng trên cùng một văn bản, cung cấp điểm khởi đầu phi thường cho chủ đề, giúp khóa học duy trì sự hoàn toàn độc lập.

## Bạn sẽ xây dựng gì (What you will build)

实现由一个 `main.py`和一个测试模块(`code/tests/test_main.py`(c) thành phần:

1. `ByteTokenizer`:将字节映射到 ID,预留填充 ID──
2. `Block`: chứa nhiều đầu chú ý với khối Transformer của tầng trước, sử dụng pre-set
3. `LMBody`Từ: từ元与位置嵌入加块堆叠, quay lại trạng thái ẩn.
4. `MeanPool`: trên chuỗi轴按掩码加权平均.
5. `Classifier`: chủ thể, 池化,线性头── hai cách sử dụng cùng một chủ thể ví dụ──
6. `freeze_body`和 `unfreeze_body`: chuyển đổi các tham số chủ yếu `requires_grad`
7. `train_classifier`: vòng chung, mô hình nhận và các thiết bị tối ưu hóa cấu hình phân tích có thể được đào tạo hiện tại
8. `evaluate`:运行测试集, quay lại `Metrics(precision, recall, f1, confusion)`
9. `run_demo`: Thuyết định về việc tập luyện ngắn, sau đó tập luyện và đánh giá chỉ cách tập luyện đầu, thực hiện lại quy mô nhỏ, in hai báo cáo và rút ra từ 0:

## Tại sao so sánh quan trọng hơn

仅训头通常更快,不适应 (不适应) 也更温和―― 在本器材上,仅训头二十轮后,通常能看到精确率接近0.9、召回率接近0.85──全量微调耗时约三倍,结果上下相差几百分点,取决于随机种子──

Trong bài học này bạn không chọn người chiến thắng, mà dạy bạn đọc số lượng và chi phí. Khi 800 mẫu được thêm các chủ thể, chỉ có một lựa chọn thích hợp.`train_classifier`处理两种方式,一次调用即可切换──

## 拓展目标(Tạo ra các mục tiêu)

- Thêm chỉ giải trí một phần cuối cùng, đôi khi được gọi là phần nhỏ chỉnh sửa (partal fine-tuning) .
- 添加学习率调调器 ()                                                                                                                                                                                                                                                          
- Use learning attention pool) thay thế trung bình giá trị tập trung: một lớp chú ý nhỏ của một câu hỏi đơn lẻ có thể học.

实现 đã cung cấp mở rộng 子, test cố định hợp đồng, chỉ số có thể nâng cao đến nơi bạn tìm hiểu.
