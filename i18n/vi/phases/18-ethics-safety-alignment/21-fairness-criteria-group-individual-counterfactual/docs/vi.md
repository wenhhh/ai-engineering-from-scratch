# 公平性标准:群体、个体与反事实(Công lý công bằng  Nhóm, Cá nhân, Phản thực)

> Công bằng trong nhóm (Group Fairness) bao gồm tỷ lệ chính xác sử dụng của nhân khẩu học, tỷ lệ chính xác sử dụng cơ hội và điều kiện, yêu cầu tỷ lệ chính xác của nhóm được bảo vệ tương tự. Công bằng trong cá nhân. Công bằng trong cá nhân. Công bằng trong cá nhân. Công bằng trong cá nhân. Công bằng trong cá nhân. Công bằng trong nhóm được phân chia thành ba loại. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. Công bằng trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm. trong nhóm.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, three-criteria comparison)
**Prerequisites:** 阶段 18 · 20（偏差（bias））、阶段 02（经典机器学习（classical ML））
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 陈述三组公平性标准, tức là dân số trung bình, tỷ lệ bình đẳng cơ hội và điều kiện sử dụng tỷ lệ chính xác, và minh họa một kết quả không khả thi.
- Sử dụng Dwork 等人 năm 2012 của Lipschitz biểu diễn mô tả tính công bằng cá nhân.
- Giải thích sự công bằng của thực tế và sự phụ thuộc vào các nguyên nhân.
- Giải thích về những sự thật ngược lại, và lý do tại sao nó có thể tránh được việc can thiệp vào thuộc tính được bảo vệ.

## 问题(Vấn đề)

Chương 20 thảo luận về cách đo lường sự phân biệt. Chương 21 thảo luận về cách xác định các tiêu chuẩn công bằng của việc đo lường dịch vụ.

## 核心概念 (Phái niệm)

### 群体公平性 (tương đương với nhóm)

- **人口统计均等（Demographic Parity）。**Đối với tất cả các nhóm, P  Y=1  A=a = P  Y=1  A=a') 
- **均等化机会（Equalized Odds）。**P(Y=1 √ Y*=y, A=a) = P(Y=1 √ Y*=y, A=a') √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 
- **条件使用准确率相等（Conditional Use Accuracy Equality）。**P(Y*=y √ Y=y, A=a) = P(Y*=y √ Y=y, A=a') √

Không có khả năng kết quả: Chouldechova, Kleinberg-Mullainathan-Raghavan, 2017 cho biết: Khi tỷ lệ xảy ra cơ bản không khác nhau, ba tiêu chuẩn này không thể đáp ứng được cùng một lúc.

### 个体公平性 (Tình đẳng cá nhân)

Dwork 等人 năm 2012 đề xuất: Đối với một nhiệm vụ cụ thể d, nếu có một số lượng thường L của Lipschitz, để đưa ra quyết định được phân tích bằng cách phân tích các kết quả của các nhiệm vụ, thì nó là một cách cá nhân công bằng.

Điều này đòi hỏi phải được định nghĩa trước d. Làm thế nào để định nghĩa là vấn đề chính sách, chứ không phải vấn đề thống kê.

### 反事实公平性 (trong thực tế)

Kusner 等人 năm 2017 đề xuất: dưới mô hình nguyên nhân của tổng thể, nếu phản thực tế thay đổi thuộc tính nhạy cảm của cá nhân, thì quyết định vẫn không thay đổi, thì quyết định đối với i là phản thực tế công bằng.

Điều này cần có kết quả có hướng không vòng (Causal DAG)  Sự lựa chọn của DAG thuộc về quyết định xây dựng; sự hợp lý của những đề xuất công bằng chống thực tế phụ thuộc vào việc DAG đó có hợp lý hay không.

### CF 与准确率的取舍 (Cf-vs-Accuracy Trade-Off)

Kết quả lý thuyết của NeurIPS 2024 cho thấy, sự công bằng chống thực tế và tỷ lệ xác thực dự đoán tồn tại trong khi thay đổi. Một phương pháp không liên quan đến mô hình có thể chuyển đổi các dự đoán tối ưu nhưng không công bằng để đáp ứng các dự đoán CF, và sẽ kiểm soát giá cả xác thực trong phạm vi có giới hạn. Giá cả xác thực phụ thuộc vào kích thước của các thuộc tính nhạy cảm trong các dự đoán tối ưu không công bằng nhất.

### 回溯反事实(Backtracking Counterfactuals)

ArXiv:2401.13935(2024 年 1 月)  Truyền thống chống thực tế yêu cầu các thuộc tính nhạy cảm gây tác động, ví dụ:

Trở lại phản thực sẽ đưa ra hướng ngược lại: không gây ảnh hưởng đến thuộc tính, mà hỏi các kết hợp của các đặc điểm thực tế của cá nhân sẽ tạo ra kết quả phản thực.

### 哲学层面的协调 (Phát lý giải trí)

ICLR Blogposts 2024 đề xuất, trong trường hợp có kết quả, đáp ứng một số chỉ số công bằng của một số nhóm có nghĩa là đáp ứng đối với sự công bằng thực tế.

Điều này không loại bỏ lý thuyết không khả thi: tỷ lệ xảy ra cơ bản không tương tự, vẫn sẽ ngăn chặn tất cả các tiêu chuẩn công bằng của nhóm đồng thời đáp ứng. Nhưng nó cho thấy, nhóm có vẻ đối lập giữa cá nhân / phản thực tế, một phần là do không có mô hình nguyên nhân rõ ràng.

### Trong giai đoạn 18 , nơi này phù hợp với giai đoạn 18 .

Chương 20  Bài thảo luận về đo lường sự phân biệt, Bài 21  Bài thảo luận về định nghĩa công bằng, Bài 22  Bài thảo luận về quyền riêng tư, cụ thể là sự phân biệt quyền riêng tư, Bài 23  Bài thảo luận về nước印──These are the lessons related to distribution, supplemented with the content related to fraud in Section 711  Bài viết bổ sung về nội dung liên quan đến lừa đảo──

```figure
an-fairness-trilemma
```

## 动手使用(Tận dụng nó)

`code/main.py`Xây dựng một tập hợp dữ liệu phân loại chơi game có tính chất nhạy cảm và tỷ lệ xảy ra không khác nhau trên cơ sở của các nhóm.

## 交付成果(Ship It)

本课产 出 `outputs/skill-fairness-criterion.md`❖ Đưa ra một tuyên bố công bằng hoặc một chính sách, nó sẽ nhận ra các tiêu chuẩn mà tuyên bố tuyên bố, phán xét trong các điều kiện không khác nhau về tỷ lệ xảy ra cơ sở của tuyên bố được nêu, mô hình có thể đáp ứng các tiêu chuẩn còn lại, và chỉ ra tuyên bố phụ thuộc vào những nguyên nhân DAG。

## 练习(Các bài tập)

1. 运行 `code/main.py` Báo cáo về 3 chỉ số nhóm trên dữ liệu mặc định, áp dụng cho việc tăng cường lại trung bình dân số, một lần nữa báo cáo kết quả.

2. Sử dụng các đặc điểm không nhạy cảm trên khoảng cách L2, thực hiện Dwork  et cetera 2012 Individual Equity Indicator.

3. 阅读 Kusner 等人 2017论文――为简历评分构建一个包含两个特征的简单因果 DAG,并指出它含有的反事实公平性条件――

4. Bài báo phản thực tế về năm 2024 để tránh bị ảnh hưởng bởi các thuộc tính được bảo vệ.

5. Quan điểm phối hợp của ICLR 2024 cho rằng, sự công bằng nhóm và sự công bằng chống thực tế là những khía cạnh khác nhau của cấu trúc tương tự.`code/main.py`Trong ba tiêu chuẩn, chọn hai, giải thích những gì giả định kết quả sẽ làm cho chúng bằng giá.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 人口统计均等（Demographic Parity） | “比率相等” | 各群体的 P(Y=1 | A=a) 相等 |
| 均等化机会（Equalized Odds） | “TPR/FPR 相等” | 各群体的真正率和假正率相等 |
| 条件使用准确率（Conditional Use Accuracy） | “PPV/NPV 相等” | 各群体的预测值相等 |
| 个体公平性（Individual Fairness） | “Lipschitz 条件” | 相似个体得到相似决策 |
| 反事实公平性（Counterfactual Fairness） | “因果改变不变性” | 反事实地改变属性后，决策不变 |
| 回溯反事实（Backtracking Counterfactual） | “通过实际特征解释” | 从结果向后推理反事实，而不是从属性向前推理 |
| 不可能性定理（Impossibility Theorem） | “三者冲突” | Chouldechova／KMR 2017：基础发生率不相等时，群体标准无法兼得 |

## 延伸阅读(Vì tiếp tục đọc)

- [Dwork 等 —《通过知情实现公平》（arXiv:1104.3913）](https://arxiv.org/abs/1104.3913) 个体公平性
- [Kusner、Loftus、Russell、Silva —《反事实公平性》（arXiv:1703.06856）](https://arxiv.org/abs/1703.06856) 反事实公平性
- [Chouldechova —《存在差别影响时的公平预测》（arXiv:1703.00056）](https://arxiv.org/abs/1703.00056) không khả thi
- [回溯反事实（arXiv:2401.13935）](https://arxiv.org/abs/2401.13935) 处理受保护属性干预的新范式
