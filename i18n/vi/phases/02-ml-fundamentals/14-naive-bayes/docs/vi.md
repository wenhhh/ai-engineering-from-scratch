# 朴素贝叶斯 (Naive Bayes)

>  đơn giản  giả định là sai, nhưng phương pháp vẫn hiệu quả.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现带拉普拉斯平滑 (Laplace Smoothing) của nhiều项式朴素贝叶斯 (Multinomial Naive Bayes), được sử dụng trong văn bản分类
- Giải thích giả định độc lập đơn giản tại sao không có sự thật về toán học, nhưng có thể tạo ra một thứ tự phân loại chính xác trong thực tế
- 比较多项式 (多项式) ̇伯努利 (伯努利) ̇Bernoulli (Bernulli) ̇高斯 (Gaussian) ̇朴素贝叶斯变体,为给定特征类型选择适应变体
- Trong các dữ liệu rất hiếm khi so sánh với các dữ liệu đơn giản về logic (Logistic Regression), giải thích sự khác biệt giữa các dữ liệu

## 问题(Vấn đề)

Bạn cần phân chia thư vào thư rác và thư bình thường, phân chia bình luận khách hàng thành những bình luận tích cực và tiêu cực, phân chia đơn vị công việc thành các loại khác nhau. Bạn có hàng ngàn đặc điểm, mỗi từ đối với một, nhưng dữ liệu đào tạo là hạn chế.

Phần lớn các phân loại ở đây sẽ gặp khó khăn. Lập lại logic cần đủ mẫu để ước tính đáng tin cậy hàng ngàn trọng lượng.

Nó tạo ra một giả định sai lầm toán học: sau khi được phân loại, các đặc điểm khác nhau, nhưng vẫn có thể chiến thắng mô hình thông minh hơn trong các phân loại văn bản, đặc biệt là trong tập hợp tập nhỏ hơn. Nó chỉ cần trải qua dữ liệu một lần để hoàn thành tập luyện, có thể mở rộng đến hàng triệu đặc điểm, cũng có thể đưa ra ước tính xác suất, mặc dù giả định độc lập thường làm cho xác suất được xác định khác nhau.

Hiểu giả định sai lầm làm sao có thể mang lại dự đoán tốt, sẽ giúp bạn học được một nguyên tắc cơ bản của học máy: mô hình tốt nhất không phải là mô hình chính xác nhất, mà là mô hình có sự phân biệt  trọng lượng tốt nhất đối với dữ liệu của bạn.

## 核心概念 (Phái niệm)

### Bayes' Theorem, Quick Review)

贝叶斯定理将条件概率反转:

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

Chúng tôi cần`P(class | features)`, tức là từ trong tài liệu định nghĩa, tài liệu thuộc về một loại xác suất.
- `P(features | class)`: trong các loại tài liệu thấy những từ này giống như vậy (Có thể)
- `P(class)`:类别的先验概率(Preder), ví dụ: tổng thể trên thư rác có nhiều thường gặp
- `P(features)`:证据(Evidence), đối với tất cả các loại đều giống nhau, do đó so sánh có thể bị bỏ qua

`P(class | features)`Cổ số nhất là thắng.

### 朴素独立性假设 (Phán giả độc lập ngây thơ)

精确计算 `P(features | class)`需要估计所有特征共同出现的联合概率――若词表含有10,000词,需要估计覆盖$2^{10{,}000}$Sự phân bố của các nhóm, đó là không thể.

朴素假设是:给定类别后, mỗi đặc điểm đều điều kiện độc lập (Conditionally Independent)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

Bạn không còn ước tính một phân bố không thể xử lý, mà ước tính.$n$个简单单特征分布, mỗi chỉ cần tính toán.

Giả sử này rõ ràng không phù hợp. Trong bất kỳ tài liệu nào, 机 (机器) và 学习 (学习) không phải là độc lập. Nhưng phân loại không cần ước tính xác suất chính xác, mà cần xếp hạng chính xác: loại nào có tỷ lệ xác suất cao nhất. Giả định độc lập đưa ra lỗi hệ thống, nhưng những sai lầm này ảnh hưởng đến tất cả các loại tương tự, do đó xếp hạng vẫn đúng.

### Tại sao nó vẫn hiệu quả (Why it still works)

Có ba lý do:

1. **排序比校准更重要。**Cổ phần chỉ cần xếp hạng thứ nhất trong các loại chính xác.$P(\text{spam}) = 0.99999$, phân loại vẫn sẽ chọn đúng thư rác.

2. **高偏差、低方差。**独立性假设 là một thử nghiệm mạnh mẽ, tăng cường sự ràng buộc đối với mô hình, ngăn chặn quá phù hợp.

3. **特征冗余会抵消。**相关特征提供冗余证据,分类器会重复计数, nhưng đối với đúng类别也会重复计数. Nếu 机器和学习总是出现, cả hai đều vì 科技 (科技)类提供证据.

Có một lý do thực hành thứ tư: đơn giản Bayes cực nhanh. Việc đào tạo chỉ cần trải qua một tần số thống kê dữ liệu, dự đoán chỉ là một khối lượng nhân, vài giây trên một triệu tài liệu có thể hoàn thành việc đào tạo.

### 逐步推导数学过程(The Math Step by Step)

Để xem một ví dụ cụ thể. giả sử có hai loại: thư rác và thư không rác.

训练数据:
- 垃垃邮提及免费80次、钱60次、会议10次,共 150个词
- 正常邮件提及免费5次、钱10次、会议100次,共 115个词
- 40% thư là thư rác, 60% là thư bình thường

                                                                                                                                                                                                                                                              $\alpha=1$):

```math
\begin{aligned}
P(\text{free} \mid \text{spam}) &= (80 + 1) / (150 + 3) = 81/153 = 0.529 \\
P(\text{money} \mid \text{spam}) &= (60 + 1) / (150 + 3) = 61/153 = 0.399 \\
P(\text{meeting} \mid \text{spam}) &= (10 + 1) / (150 + 3) = 11/153 = 0.072 \\[6pt]
P(\text{free} \mid \text{not-spam}) &= (5 + 1) / (115 + 3) = 6/118 = 0.051 \\
P(\text{money} \mid \text{not-spam}) &= (10 + 1) / (115 + 3) = 11/118 = 0.093 \\
P(\text{meeting} \mid \text{not-spam}) &= (100 + 1) / (115 + 3) = 101/118 = 0.856
\end{aligned}
```

新邮件包含免费2次钱1次会议0次

```math
\begin{aligned}
\log P(\text{spam} \mid \text{email}) &= \log(0.4) + 2 \log(0.529) + 1 \log(0.399) + 0 \log(0.072) \\
&= -0.916 + 2(-0.637) + (-0.919) + 0 \\
&= -3.109 \\[6pt]
\log P(\text{not-spam} \mid \text{email}) &= \log(0.6) + 2 \log(0.051) + 1 \log(0.093) + 0 \log(0.856) \\
&= -0.511 + 2(-2.976) + (-2.375) + 0 \\
&= -8.838
\end{aligned}
```

垃圾邮件 có lợi thế lớn hơn. free xuất hiện hai lần là chứng cứ mạnh mẽ về hỗ trợ spam.$0 \cdot \log P$Trong nhiều ngôn ngữ đơn giản, những từ chưa xuất hiện không ảnh hưởng; ngôn ngữ thiếu rõ ràng là Bernuli đơn giản.

### 三种变体(Ba biến thể)

n đơn giản có ba hình thức, riêng cho `P(feature | class)`Cách xây dựng khác nhau.

#### 多项式朴素贝叶斯 (Trong số đơn giản Bayes)

Để tính toán từng đặc điểm, phù hợp nhất với các từ tần số hoặc TF-IDF giá trị của các đặc điểm văn bản dữ liệu.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`là các tham số bình thường, các biến thể này là lực chính của các phân loại văn bản.

#### 高斯朴素贝叶斯 (Gaussian Naive Bayes)

Để tạo mô hình cho mỗi đặc điểm phân bố đúng, phù hợp nhất với các đặc điểm liên tục.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

Mỗi loại có tính chất có giá trị trung bình và khác biệt riêng. Nếu tính chất thực sự được phân phối theo hình đồng hồ trong các loại, hiệu quả sẽ rất tốt.

#### 伯努利朴素贝叶斯 (Bernoulli Naive Bayes)

Đặt mỗi đặc điểm thành giá trị 2元, biểu thị sự xuất hiện hoặc thiếu, phù hợp nhất với mô hình văn bản ngắn hoặc mô hình đặc điểm 2元.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

Không giống như các biến thể đa dạng, biến thể Bernouli rõ ràng xem xét một từ không xuất hiện là một hình phạt. Nếu free thường xuất hiện trong thư rác, nhưng không xuất hiện trong thư này, mô hình Bernouli sẽ coi nó là bằng chứng chống lại thư rác.

### Vài biến thể của thích hợp thời gian (Khi sử dụng mỗi biến thể)

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### 拉普拉斯平滑(Laplace Smoothing)

Nếu một từ xuất hiện trong dữ liệu thử nghiệm, nhưng chưa bao giờ xuất hiện trong dữ liệu đào tạo của một loại nào đó, sẽ xảy ra gì?

Không bình thường`P(word | class) = 0/N = 0`                                                                                                                                                                                                                                                              `P(class | features) = 0`, bất kể bằng chứng khác có nhiều hơn. Một lời chưa thấy sẽ phá hủy toàn bộ dự đoán, ngay cả khi có rất nhiều bằng chứng hỗ trợ loại này.

Láp trơn cho mỗi tính năng tính thêm một tính nhỏ`alpha`, thường là 1:

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时, mỗi từ ít nhất có một rất nhỏ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ

Alpha lớn hơn biểu hiện sự đơn giản hơn, phân bố hơn trung bình; alpha nhỏ hơn biểu hiện mô hình hơn tin tưởng dữ liệu.

ảnh hưởng của alpha:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### Đối với số không gian tính toán (Log-Space Computation)

Nếu tăng tỷ lệ có thể xảy ra trên 100 điểm nhỏ hơn 1, nó sẽ tạo ra sự tăng giá trị của các điểm trên.

Giải pháp là đối với số không gian, sẽ tỷ lệ tỷ lệ tăng lên đối với số:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

Như vậy dự đoán đã trở thành điểm:

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

矩阵乘法 chính là lý do đơn giản của Bayes dự đoán quá nhanh: nó thực hiện cùng một hoạt động với mô hình đơn tầng tuyến tính.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs Logistic Regression)

Cả hai đều được sử dụng trong các phân loại văn bản, sự khác biệt nằm ở việc xây dựng đối tượng.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则: Từ đơn giản 贝叶斯开始―― Nếu dữ liệu đủ và NB 性能进入平台期,就改用逻辑归归――

### 分类流水线(Tài ống phân loại)

```mermaid
flowchart LR
    A[原始文本] --> B[分词]
    B --> C[构建词表]
    C --> D[统计词频]
    D --> E[应用平滑]
    E --> F[计算对数概率]
    F --> G[预测：给定词语后取类别概率最大值]

    style A fill:#f9f,stroke:#333
    style G fill:#9f9,stroke:#333
```

Trong thực tế, chúng ta tính toán đối với số không gian để tránh nổi xuống. Không nhân nhiều khả năng nhỏ, mà tăng chúng lên:

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(Construit It)

`code/naive_bayes.py`中的代码从零实现 MultinomialNB 和 GaussianNB。

### 多项式朴素贝叶斯 (từ nhiều từ NB)

Từ 0 thực hiện các bước:

1. **fit(X, y)**: đối với từng loại thống kê, gia nhập các tính năng tần suất, tính toán đối với số xác suất, lưu trữ các giai đoạn trước, tức là số lượng đối với tần suất của loại.

2. **predict_log_proba(X)**: đối với mỗi mẫu, đối với tất cả các loại tính toán$\log P(\text{class})$+ các mục$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**: trở lại đối với số tỷ lệ có tỷ lệ cao nhất

```python
class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        classes = np.unique(y)
        n_classes = len(classes)
        n_features = X.shape[1]

        self.classes_ = classes
        self.class_log_prior_ = np.zeros(n_classes)
        self.feature_log_prob_ = np.zeros((n_classes, n_features))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.class_log_prior_[i] = np.log(X_c.shape[0] / X.shape[0])
            counts = X_c.sum(axis=0) + self.alpha
            self.feature_log_prob_[i] = np.log(counts / counts.sum())

        return self
```

关键认识是: 拟合完成后,预测只是矩阵乘法加偏置. Đó là lý do đơn giản khiến nó nhanh chóng.

### 高斯朴素贝叶斯 (GaussianNB)

Đối với các đặc điểm liên tục, ước tính giá trị trung bình và chênh lệch của mỗi loại đặc điểm:

```python
class GaussianNB:
    def __init__(self):
        pass

    def fit(self, X, y):
        classes = np.unique(y)
        self.classes_ = classes
        self.means_ = np.zeros((len(classes), X.shape[1]))
        self.vars_ = np.zeros((len(classes), X.shape[1]))
        self.priors_ = np.zeros(len(classes))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.means_[i] = X_c.mean(axis=0)
            self.vars_[i] = X_c.var(axis=0) + 1e-9
            self.priors_[i] = X_c.shape[0] / X.shape[0]

        return self
```

预测 sử dụng các đặc điểm của hàm mật độ cao 概率 (Gaussian PDF), tái跨特征相乘, trong đối số không gian trong đó相加.

### 演示:文本分类(Demo: Văn bản phân loại)

代码生成模拟两类文章的合成词袋数据: khoa học文章与体育文章── mỗi类 có phân bố từ频 khác nhau, đa nôn sử dụng từ tính số分类──

合成数据的构造如下:创建 200个词,即特征列列. 第 039个词在科技文章中高频、体育文章中低频; 第 80119个词在体育文章中高频、科技文章中低频; 第 4079个词在两类中均为中等频率.

### 演示:连续特征(Demo: Continuous Features)

Các mã tạo ra dữ liệu giống như Iris, bao gồm 3 loại, 4 đặc điểm và cao ︎ GaussianNB sử dụng mỗi loại trung bình và tỷ lệ khác biệt. Mỗi loại có các trung tâm khác nhau (~ trung bình) và độ phân tán (~ tỷ lệ phân tán).

代码还演示:
- **平滑比较：**Sử dụng khác nhau Alpha tren MultinomialNB, thể hiện tác động của độ mạnh so với tỷ lệ xác thực.
- **训练规模实验：**Khi dữ liệu đào tạo tăng từ 20 đến 1600 mẫu, tỷ lệ độ chính xác của NB sẽ được cải thiện như thế nào.
- **混淆矩阵（Confusion Matrix）：**Qua các loại xác thực, tỷ lệ quay lại và F1 nhận được phân tích cho thấy NB ở đâu đã phạm sai lầm.

### 预测速度(Tốc độ dự đoán)

朴素贝叶斯预测是矩阵乘法.$n$个样本,$d$个特征和 $k$个类别:
- MultinomialNB:一次矩阵乘法 $(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- GaussianNB:$n \cdot k$Next高斯 PDF 计算, mỗi lần bao gồm $d$个特征 = $O(n \cdot d \cdot k)$

两对每维度都是线性复杂性――相比之下,KNN 需要计算到所有训练点的距离,使用RBF 核的SVM 需要对所有支持向量计算核函数――NB 在预测时快几数级――

## 实际应用( Sử dụng nó)

Sử dụng cửa hàng, hai biến thể có thể tạo một dòng:

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

Sử dụng để học  thực hiện văn bản分类:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("vectorizer", CountVectorizer()),
    ("classifier", MultinomialNB(alpha=1.0)),
])

text_clf.fit(train_texts, train_labels)
accuracy = text_clf.score(test_texts, test_labels)
```

`naive_bayes.py`Các mã trong đó được so sánh trên cùng dữ liệu từ zero thực hiện với sklearn, để xác minh tính chính xác.

### TF-IDF 与朴素贝叶斯 (Tf-IDF với Naive Bayes)

Số lượng từ cho mỗi lần xuất hiện của mỗi từ trao quyền lực tương tự. Nhưng các từ thường xuyên trong mỗi loại đều xuất hiện, không mang thông tin.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF giá trị không tiêu cực, do đó áp dụng cho MultinomialNB──TF-IDF + MultinomialNB là một trong những dòng cơ bản mạnh nhất trong văn bản, thường đánh bại các mô hình phức tạp hơn trên tập dữ liệu trên mẫu đào tạo dưới 10.000 người──

### Sử dụng trong văn bản ngắn (BernoulliNB for Short Text)

Đối với các bài viết ngắn, BernouliNB có thể tốt hơn MultinomialNB. Số lượng từ trong bài viết ngắn rất thấp, MultinomialNB phụ thuộc vào tần số thông tin do đó tiếng ồn lớn hơn.

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

CountVectorizer của `binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行, nhưng thấy là không phải là dữ liệu tính toán được thiết kế cho nó──

### 校准朴素贝叶斯概率(Calibrating NB Khả năng)

Nb ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở số lượng ở ở số lượng ở ở ở ở ở ở ở ơ$P(\text{spam}) = 0.95$Nếu cần ước tính xác suất đáng tin cậy, ví dụ như thiết lập giá trị hoặc kết hợp với các mô hình khác, bạn có thể sử dụng Skelarn's CalibratedClassifierCV:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

Nó qua giao thông chứng minh về kết quả logic của NB, có thể trở lại gần với tần suất phân loại thực.

### 常见陷(Common Gotchas)

1. **负特征值。**Multi-nominalNB 要求特征非负. Nếu có giá trị负, ví dụ như TF-IDF hoặc tiêu chuẩn hóa thuộc một số thiết lập, nên thay đổi sử dụng GaussianNB, hoặc平移特征使其为正.

2. **零方差特征。**GaussianNB cần phân biệt so với so với khác biệt. Nếu một đặc điểm trong một loại so với khác biệt là 0, tức là tất cả các giá trị giống nhau, tỷ lệ tính toán sẽ không hiệu quả.

3. **类别不平衡。**Nếu 99% thư là thư bình thường, trước tiên$P(\text{not-spam}) = 0.99$会强到压倒似然证证── có thể tự đặt các lớp tiên phong, hoặc sử dụng các lớp_ tiên phong của sklearn 参数──

4. **特征缩放。**MultinomialNB dựa trên số liệu, không cần phải thu nhỏ; GaussianNB ước tính từng đặc điểm thống kê, cũng không cần phải thu nhỏ.

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-naive-bayes-chooser.md`: chọn合适 NB 变体的决策技能
- `code/naive_bayes.py`Từ zero thực hiện MultinomialNB với GaussianNB,并与 sklearn so sánh

### 朴素贝叶斯何时失效 (Khi Bayes ngây thơ thất bại)

Khi giả định độc lập dẫn đến sự xếp hạng sai, không chỉ là tỷ lệ dự đoán sai, NB sẽ thất bại.

1. **强特征交互。**Nếu các loại phụ thuộc vào sự kết hợp của hai đặc điểm, chứ không phải bất kỳ đặc điểm đơn lẻ nào, ví dụ như mô hình异或XOR, NB sẽ hoàn toàn bỏ qua.

2. **高度相关且证据相反的特征。**Nếu đặc điểm A biểu hiện thư rác, đặc điểm B biểu hiện thư bình thường, nhưng A và B hoàn toàn liên quan, thực tế trong tất cả đều đồng nhất, NB chỉ nhìn thấy bằng chứng xung đột ở nơi không có xung đột.

3. **非常大的训练集。**Khi dữ liệu đủ, các mô hình phân biệt như logic regression có thể học được đến biên giới thực tế của quyết định, vượt qua NB.

Trong thực tế, những mô hình thất bại này rất hiếm thấy trong các phân loại văn bản. Các mô hình văn bản có nhiều đặc điểm, các đặc điểm đơn lẻ yếu, sai lầm do giả định độc lập gây ra thường chống lại nhau. Đối với chỉ một số ít dữ liệu biểu đồ có liên quan mạnh, nên ưu tiên về các mô hình về logic hoặc cây.

## 练习(Các bài tập)

1. **平滑实验。**Trong dữ liệu văn bản sử dụng alpha để 0.01、0.1、1.0、10.0 và 100.0  luyện tập MultinomialNB。 vẽ tỷ lệ chính xác theo đường cong thay đổi alpha, hiệu suất đạt đỉnh ở đâu?

2. **特征独立性检验。**选择一个真实文本数据集, chọn hai từ có liên quan rõ ràng, ví dụ: 机和学习──计算 $P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$, với $P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$So sánh: giả định độc lập có nhiều sai lầm?

3. **伯努利实现。**扩展代码,加入 BernoulliNB 类──将词袋转换为二元形式,表示出现或缺席,在文本数据上与多边NB比较准确率──伯努利何时获胜?

4. **NB 与逻辑回归。**Trong dữ liệu văn bản, tập luyện hai, từ 100 mẫu tập luyện dần tăng lên 10.000.

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练 MultinomialNB, sử dụng tỷ lệ xác thực và tỷ lệ triệu hồi đánh giá, không chỉ là tỷ lệ xác thực―why?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 朴素贝叶斯（Naive Bayes） | “简单概率分类器” | 在给定类别后特征条件独立的假设下，应用贝叶斯定理的分类器 |
| 条件独立（Conditional Independence） | “特征互不影响” | $P(A, B \mid C) = P(A \mid C) \cdot P(B \mid C)$：已知 $C$ 后，知道 $B$ 不会提供关于 $A$ 的新信息 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加小计数，防止零概率主导预测 |
| 先验（Prior） | “看到数据前的信念” | $P(\text{class})$：观测任何特征之前各类别的概率 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{features} \mid \text{class})$：已知类别时观测到这些特征的概率 |
| 后验（Posterior） | “看到数据后的信念” | $P(\text{class} \mid \text{features})$：观测特征后更新的类别概率 |
| 生成模型（Generative Model） | “建模数据如何生成” | 学习 $P(X \mid Y)$ 和 $P(Y)$，再用贝叶斯定理得到 $P(Y \mid X)$ 的模型 |
| 判别模型（Discriminative Model） | “建模决策边界” | 直接学习 $P(Y \mid X)$，不建模 $X$ 如何生成的模型 |
| 对数概率（Log Probability） | “避免下溢” | 使用 $\log P$ 而非 $P$，防止许多小数乘积在浮点表示中变为零 |

## 延伸阅读(Vì tiếp tục đọc)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html): 三种变体及数学细节
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf): so sánh cổ điển của nhiều mô hình văn bản
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf): đối với văn bản NB 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf)chứng minh NB trong ít dữ liệu dưới hơn logic thu hồi nhanh hơn
