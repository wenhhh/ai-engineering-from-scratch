# 多模态评估 (Phân tích đa phương thức)

> 训练 chỉ là một nửa vòng lặp, một nửa khác là đo lường. Bốn bài học xây dựng ba loại đánh giá từ các thành phần cơ bản: tìm kiếm mô tả hình ảnh, theo R@1、R@5、R@10  báo cáo; hình ảnh câu hỏi, theo báo cáo tỷ lệ chính xác phù hợp hoàn toàn; tạo mô tả hình ảnh, theo báo cáo BLEU-4. Mỗi chỉ số đều đóng vai trò vào hàm xuất hiện của mô hình, cùng với một bộ đánh giá tổng hợp có thể chạy trong vài giây.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 58–62 课（路线 E 基础：编码器、Transformer、投影、交叉注意力融合、预训练）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 根据图像与描述嵌入之间的相似性矩阵计算 Recall@K。
- Đối với các hình ảnh, vấn đề) được chiếu vào mô hình của các câu trả lời cụ thể, tính toán hoàn toàn phù hợp của các câu trả lời hình ảnh (VQA) tỷ lệ chính xác.
- Không sử dụng thư viện bên ngoài, dựa trên các từ tạo và các từ tham khảo được tính toán BLEU-4。
- Sử dụng thứ 62  bài tập tập mô hình xây dựng bộ tổng hợp, vận hành toàn bộ ba loại đánh giá.

## 问题(Vấn đề)

Khi mất tập vào giai đoạn nền tảng, người ta dễ dàng tuyên bố rằng mô hình đa mô hình đã hoàn thành.

- **检索（Retrieval，R@1、R@5、R@10）。**Xây dựng câu hỏi mô tả kết hợp, theo sự tương tự của các chuỗi đối với tất cả các hình ảnh trong hồ đánh giá, báo cáo phù hợp hình ảnh có nằm trong tiền 1、 tiền 5、 tiền 10 名;; đối với hình ảnh đối với hình thức văn bản sử dụng cùng một quy trình;;
- **视觉问答（Visual question answering，完全匹配）。**给定(图像,问题),模型输出答案词元―― hoàn toàn phù hợp với mỗi mẫu chỉ cần làm phán đoán hai phương: liệu câu trả lời dự đoán bằng với câu trả lời tham khảo không?
- **描述生成（Captioning，BLEU-4）。**生成描述,计算对参考描述的 1 元至 4 元语法精确率的几何平均值,并施加简短惩罚──标准形式采用多参考(每张图像对应多条参考描述)。

Mỗi chỉ số là một hàm nhỏ. Tất cả các bài học này đều được thực hiện bằng mã, làm cho toán học cụ thể, quá trình đánh giá cũng luôn luôn được kiểm soát bởi bạn.

## 概念(The Concept)

```mermaid
flowchart TB
  Model[训练后的多模态模型] --> Embed[评估集上的联合嵌入]
  Embed --> Sim[相似度矩阵]
  Sim --> R1[R at 1]
  Sim --> R5[R at 5]
  Sim --> R10[R at 10]
  Model --> VQA[为每个问题预测答案词元]
  VQA --> EM[完全匹配准确率]
  Model --> Caps[生成的描述]
  Caps --> BLEU[与参考描述比较 BLEU-4]
```

### Từ相似度矩阵计算 Recall@K(Recall@K từ một matrix tương tự)

 cấu trúc hình ảnh và mô tả `(N, N)`Các mô hình được tính toán trên các mô hình được đặt trên các mô hình được tính toán trên các mô hình được tính toán trên các mô hình được tính toán trên các mô hình được tính toán trên các mô hình khác nhau. Đối với các mô hình được đánh giá bằng N=100, R@1 = 0.6 cho thấy trong 100 mô tả, 60 điều sẽ được xác định đúng như một mô hình được tìm kiếm để phù hợp với vị trí đầu tiên.

### VQA 完全匹配(VQA chính xác phù hợp)

Đối với mỗi hình ảnh, vấn đề, câu trả lời), mã hóa hình ảnh, đặt câu hỏi, thông qua giải mã kết hợp,并读出下一词元.

### BLEU-4(BLEU-4)

```math
\text{BLEU-4} = \text{BP} \cdot \exp\big(\text{mean}(\log p_1, \log p_2, \log p_3, \log p_4)\big)
```

Trong số đó,`p_n`Nền số n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n`BP`为简短惩罚(Cái phạt thiếu thốn):

```math
\text{BP} = \begin{cases} 1 & \text{if generated length} > \text{reference length} \\ \exp(1 - r/g) & \text{otherwise, where } r \text{ is reference length and } g \text{ is generated} \end{cases}
```

小样本中某些 `p_n`Vì vậy, cần phải xử lý bằng cách đơn giản. Thực hiện việc áp dụng phương pháp Chen 和 Cherry 1( đối với phân tử và phân tử của số零均加 1), như là các giải pháp cố định ổn định nhất trong trường hợp số thấp.

### 合成评估套件(Sự đánh giá tổng hợp)

采用第62 课程相同模拟语料模式, sử dụng các giống tự nhiên trong bộ nhớ để xây dựng 50 bộ đánh giá mẫu.

- `pairs`:50 đối với các hình ảnh được kiểm tra, mô tả ID)
- `vqa`:50 个(图像,问题 ID,答案 ID) 三元组──
- `caps`:50 个(图像,[参考描述 ID,...])条目,每张图像最多 3 条参考。

套件 được xác định bởi hạt, tách biệt với các ngôn ngữ đào tạo, do đó chỉ số dựa trên các mô hình chưa từng thấy dữ liệu tính toán. 套件 sẽ được duy trì cho JSON 留作练 (xem văn bản dưới đây) 

| 指标 | 范围 | 随机基线（N=50） |
|--------|-------|------------------------|
| R@1 | 0 至 1 | 0.02 (1 / N) |
| R@5 | 0 至 1 | 0.10 |
| R@10 | 0 至 1 | 0.20 |
| VQA EM | 0 至 1 | 1 / vocab |
| BLEU-4 | 0 至 1 | 很小但不为零 |

Trong tập luyện trên dữ liệu tổng hợp 50 bước, không mong đợi chỉ số cao, nhưng mong đợi cao hơn so với đường cơ sở tự nhiên, đây chính là nội dung của kiểm tra trình bày.

```figure
ch-recall-window
```

## 动手实现(Construit It)

`code/main.py`实现:

- `recall_at_k(sim_matrix, k)`:为两方向返回 `[0, 1]`Trong浮点值──
- `vqa_exact_match(predictions, references)`: quay lại `int`Giá trị trung bình của kết quả so sánh
- `bleu4(generated, references, smoothing=True)`: ủng hộ nhiều tham khảo
- `build_eval_suite(seed, n_samples, vocab_size, max_len)`: trở lại 3 danh sách đánh giá xác định
- `evaluate(model, suite)`:运行全部三项指标并返回数值组成的`dict`
- 演示加载 第62 课刚初始化的多模态模型,先评估,再训练 50 步并重新评估,印前后指标──

运行:

```bash
python3 code/main.py
```

输出: biểu đồ trước sau cho thấy kiểm tra tăng từ gần như mức tự nhiên để phản ánh các tín hiệu mô hình học được, VQA vượt quá mức tự nhiên, BLEU-4 cũng có sự cải thiện(

## 实际应用( Sử dụng nó)

Mỗi chỉ số đều trực tiếp đối với các cơ sở sản xuất:

- **检索。**MS-COCO 5K val và Flickr30K đều là vấn đề R@K trên các mô hình tương tự;ImageNet 零样本任务 cũng sử dụng cùng một mô hình (((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((
- **VQA。**VQA v2、GQA、OK-VQA sử dụng cấu trúc phù hợp hoàn toàn giống nhau.
- **BLEU-4。**MS-COCO  mô tả tạo、NoCaps、Flickr30K  mô tả tạo均使用BLEU-4,以及CIDEr 和 METEOR──增加CIDEr 只需再添一个函数──

对于真实基准, dùng thực tế tải thay `build_eval_suite`, giữ hàm vật¬ toán học và cơ sở cụ thể không liên quan¬

## 测试(Các thử nghiệm)

`code/test_main.py`覆盖:

- remember@k trong perfect unit similarity矩阵 trở lại 1.0; khi k < N 时, trong翻转矩阵 trở lại 0.0。
- recall@k 遵守 `k <= N`Thượng giới.
- 生成結果與任一参考完全一致时,blue4 返回 1.0
- 词表互不相交时,blue4 返回 0.0──
- VQA  giá trị phù hợp hoàn toàn bằng với tỷ lệ tương tự của mẫu đối với tỷ lệ chiếm đóng.
- build_eval_suite  trả lại số lượng dự kiến mẫu đối với、VQA 项和描述条目。

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Các bài tập)

1. Trong mô tả tạo chỉ số tham gia CIDEr──CIDEr đối với n 元语法 sử dụng TF-IDF 加权, 奖励信息量大词元──

2. 实现软准确率 VQA: mỗi vấn đề có nhiều người làm việc trả lời, có tỷ lệ chính xác khi phù hợp`min(human_count / 3, 1)` This is a VQA v2

3. 添加能防止 NaN của `bleu4`变体, biến nó xử lý空生成序列时不崩──

4. Trong R@K  ngoài tính toán trung bình倒数排名(Mức độ tương ứng trung bình,MRR)。MRR đối với đúng条目在前 K 名之外的具体位置敏感;R@K 关注它是否进入前 K 名。

5. Trong quá trình đào tạo, sáu điểm kiểm tra (第 0、10、20、30、40、50 步) để đánh giá vận hành mô hình và vẽ đường học.

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 前 K 项召回率（R@K） | 正确匹配进入前 K 个结果的查询所占比例 |
| 完全匹配（Exact match） | 最简单的 VQA 评分：预测答案等于参考答案 |
| BLEU-4 | 1 至 4 元语法精确率的几何均值，附带简短惩罚 |
| 多参考（Multi-reference） | 描述生成指标接受每张图像的多条参考描述 |
| 留出（Held-out） | 评估集使用与训练语料分离的种子采样 |

## 延伸阅读(Vì tiếp tục đọc)

- VQA v2 论文:软准确率公式和数据集统计
- CIDEr 论文:TF-IDF 加权的 n 元语法描述生成指标──
- BLEU 原始论文(Papineni 等,2002):平滑变体──
- MS-COCO 描述生成评估脚本:标准参考实现──
