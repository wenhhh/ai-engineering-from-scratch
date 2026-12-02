# Bayes' Theorem)

> 概率 mô tả dự đoán của bạn; định lý Bayes mô tả bạn học hỏi từ thông tin mới như thế nào.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 应用贝叶斯定理, từ trước ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠  ≠                                                                                                                                                                                  
- Từ零构建朴素贝叶斯 (nói Bayes)文本分类器, sử dụng 拉普拉斯平滑 (Laplace Smoothing) và đối với số không gian tính toán
- 比较最大似然估计 (Mối cao khả năng ước tính, MLE) với最大后验估计 (Mối cao A Posteriori, MAP), giải thích MAP 如何应对 L2 正则化
- 使用贝塔二项(Beta-Binomial)共先验实现序贯贝叶斯更新, được sử dụng để A/B 测试

## 问题(Vấn đề)

Tỷ lệ xác thực của một xét nghiệm y tế là 99%... kết quả của bạn là dương tính... xác suất mắc bệnh thực sự là bao nhiêu?

Hầu hết mọi người sẽ nói 99%──trả lời thực tế phụ thuộc vào sự hiếm gặp của căn bệnh này──Nếu chỉ có 1 người trong số 10.000 người bị bệnh, tỷ lệ kết quả dương tính đối phó với bệnh chỉ khoảng 1%──trừ 99% kết quả dương tính đều đến từ thông báo sai lầm của người khỏe mạnh──.

Đây không phải là một suy nghĩ nhanh chóng, mà là một lý thuyết của Bayes. Mỗi bộ lọc thư rác, hệ thống chẩn đoán y tế và mô hình học máy có tính không chắc chắn về số lượng, đều sử dụng lý thuyết này: từ một niềm tin, quan sát bằng chứng, sau đó làm mới niềm tin.

Không hiểu điều này về việc xây dựng hệ thống học máy, sẽ dẫn đến sai lầm mô hình xuất, thiết lập không phù hợp giá trị, và giao giao quá tự tin dự đoán.

## 概念(The Concept)

### Từ tỷ lệ xác suất chung đến định lý Bayes (Từ xác suất chung đến Bayes)

第 06 课已介绍, điều kiện概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

Đối với:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

Hai biểu hiện có phân tử giống nhau:$P(A \text{ and } B)$令它们相等, tái sắp xếp:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

Đó là lý thuyết của Bayes: bốn thước, một bình đẳng.

### 四个组成部分 (Những phần bốn)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证项 $P(B)$起归一化作用── có thể sử dụng công thức概率 sẽ mở ra:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (ví dụ về xét nghiệm y tế)

Một số bệnh ảnh hưởng đến 1 người trong 10.000 người.

```math
\begin{aligned}
P(\text{sick}) &= 0.0001 \quad \text{(prior: disease is rare)} \\
P(\text{positive} \mid \text{sick}) &= 0.99 \quad \text{(likelihood: test catches it)} \\
P(\text{positive} \mid \text{healthy}) &= 0.01 \quad \text{(false positive rate)} \\[6pt]
P(\text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) + P(\text{positive} \mid \text{healthy}) \cdot P(\text{healthy}) \\
&= 0.99 \cdot 0.0001 + 0.01 \cdot 0.9999 \\
&= 0.000099 + 0.009999 \\
&= 0.010098 \\[6pt]
P(\text{sick} \mid \text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) / P(\text{positive}) \\
&= 0.99 \cdot 0.0001 / 0.010098 \\
&= 0.0098 \\
&= 0.98\%
\end{aligned}
```

Không đến 1%  Bệnh hiếm gặp, ngay cả khi xét nghiệm chính xác, kết quả dương tính cũng nhiều hơn là dương tính giả.

### 垃垃圾邮件过示例(Spam filter ví dụ)

Bạn nhận được một thư có chứa một từ "nhổ số" . Nó là thư rác?

```math
\begin{aligned}
P(\text{spam}) &= 0.3 \quad \text{(30\% of email is spam)} \\
P(\text{"lottery"} \mid \text{spam}) &= 0.05 \quad \text{(5\% of spam emails contain "lottery")} \\
P(\text{"lottery"} \mid \text{not spam}) &= 0.001 \quad \text{(0.1\% of legitimate emails contain "lottery")} \\[6pt]
P(\text{"lottery"}) &= 0.05 \cdot 0.3 + 0.001 \cdot 0.7 \\
&= 0.015 + 0.0007 \\
&= 0.0157 \\[6pt]
P(\text{spam} \mid \text{"lottery"}) &= 0.05 \cdot 0.3 / 0.0157 \\
&= 0.955 \\
&= 95.5\%
\end{aligned}
```

Một từ sẽ tăng tỷ lệ từ 30% lên 95.5%.

### 朴素贝叶斯:独立性假设 (Naive Bayes: giả định độc lập)

 Bạch Dương giả định cho một loại nhất định, tất cả các đặc điểm độc lập, do đó phương pháp sẽ mở rộng đến nhiều đặc điểm:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立──"New"与"York"相关)──但这种假设在实践中效果出奇地好,因为分类器只需要对类排序,而不必产生校准后的概率──

Vì tất cả các phân tử phân loại đều giống nhau, có thể bỏ qua phân tử, chỉ so sánh phân tử:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择分最高的类──

### Ước tính tối đa khả năng, MLE)

Làm thế nào để có được dữ liệu từ đào tạo$P(\text{feature} \mid \text{class})$Số lượng là có thể.

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

Đây là MLE: chọn để biến số dữ liệu quan sát có thể xuất hiện nhiều nhất.

问题是: Nếu một từ chưa bao giờ xuất hiện trong bài tập thư rác, MLE sẽ cho nó tỷ lệ 0.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

Đưa cho mỗi con số thêm 1, đảm bảo không có tỷ lệ có thể là 0.

Trong tất cả các bài tập, tất cả những từ chưa xuất hiện trong bài tập không xuất hiện trong bài tập.`predict`Tôi sẽ bỏ qua nó, bởi vì nó không cung cấp bất kỳ bằng chứng nào cho hai loại.

### Ước tính tối đa a posteriori,MAP)

MLE 问: 哪些参数能最大化 $P(\text{data} \mid \text{parameters})$- Không .

MAP 问: 哪些参数能最大化 $P(\text{parameters} \mid \text{data})$- Không .

Theo định nghĩa của Bayes:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

MAP cho các tham số tự mình gia nhập các thử nghiệm. Nếu bạn nghĩ rằng các thử nghiệm nên nhỏ hơn, hãy sử dụng hình phạt để thể hiện các thử nghiệm trước hơn giá trị số lớn hơn.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异(Bayesian vs frequentist: sự khác biệt thực tế)

频率学派(Frequentist) sẽ xem các参数 như là một số lượng chưa biết cố định.

贝叶斯学派 (Bayesian) sử dụng phân bố để biểu thị các tham số.

Khi xây dựng hệ thống học máy, sự khác biệt thực tế giữa hai là như sau:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

Phần lớn các máy học trong môi trường sản xuất sử dụng phương pháp học tập tần suất (SGD 点估计) ⋅ khi bạn cần chuẩn bị không chắc chắn (Phác định y tế  Hệ thống quan trọng an toàn), hoặc thiếu dữ liệu (Low Sample Learning  Khởi động lạnh) ⋅

### 贝叶斯思维为何对机器学习重要 (Beies思维为何对机器学习重要)

Sự liên hệ này không chỉ là:

**先验就是正则化。**权重的高斯先验对应 L2 正规化,拉普拉斯先验对应 L1── mỗi khi tham gia vào các quy trình 正规化, bạn đang sử dụng cách Beyes để thể hiện giá trị tham số mong đợi của mình──

**后验表示不确定性。** Một dự đoán xác suất không thể nói cho bạn mô hình có một cái nhìn rõ ràng về ước tính này.$P(\text{spam})$Trong 0,8 đến 0,95 之间.

**贝叶斯更新就是在线学习。**Những gì xảy ra ngày hôm nay sẽ trở thành những gì xảy ra ngày mai. Khi mô hình nhìn thấy những dữ liệu mới, nó sẽ tăng thêm niềm tin mới, không cần phải tập luyện lại từ không.

**模型比较也是贝叶斯式的。**Bayes Information Practice (BIC) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Information Practice) 边缘似然 (Beies Factor) 边缘概率 (Beies Factor) 边缘概率 (Beies Factor) 边缘概率 (Beies Factor) 边缘概率) 边缘概率 (Beies 推理) 边形概率 (Beies 间) 间做选择,同时避免过拟合 (Beies 间) 间的选择.

```figure
bayes-update
```

## 动手实现(Construit It)

### 第 1 步:贝叶斯定理函数(Step 1: Bayes lý thuyết hàm)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第 2 步:朴素贝叶斯分类器(Step 2: Nhóm phân loại Bayes ngây thơ)

```python
import math
from collections import defaultdict

class NaiveBayes:
    def __init__(self, smoothing=1.0):
        self.smoothing = smoothing
        self.class_counts = defaultdict(int)
        self.word_counts = defaultdict(lambda: defaultdict(int))
        self.class_word_totals = defaultdict(int)
        self.vocab = set()

    def train(self, documents, labels):
        for doc, label in zip(documents, labels):
            self.class_counts[label] += 1
            words = doc.lower().split()
            for word in words:
                self.word_counts[label][word] += 1
                self.class_word_totals[label] += 1
                self.vocab.add(word)

    def predict(self, document):
        words = [word for word in document.lower().split() if word in self.vocab]
        total_docs = sum(self.class_counts.values())
        vocab_size = len(self.vocab)
        best_class = None
        best_score = float("-inf")
        for cls in self.class_counts:
            score = math.log(self.class_counts[cls] / total_docs)
            for word in words:
                count = self.word_counts[cls].get(word, 0)
                total = self.class_word_totals[cls]
                score += math.log((count + self.smoothing) / (total + self.smoothing * vocab_size))
            if score > best_score:
                best_score = score
                best_class = cls
        return best_class
```

Đối với tỷ lệ xác suất số ngăn chặn sự lãi suất thấp. Nhiều tỷ lệ xác suất nhỏ được nhân, kết quả sẽ nhỏ đến điểm lãi suất không thể thể biểu hiện.

### 第 3 步: dùng垃圾邮件数据训练(Bước 3: đào tạo dữ liệu spam)

```python
train_docs = [
    "win free money now",
    "free lottery ticket winner",
    "claim your prize today free",
    "urgent offer free cash",
    "congratulations you won free",
    "meeting tomorrow at noon",
    "project update attached",
    "can we schedule a call",
    "quarterly report review",
    "lunch on thursday sounds good",
    "team standup notes attached",
    "please review the pull request",
]

train_labels = [
    "spam", "spam", "spam", "spam", "spam",
    "ham", "ham", "ham", "ham", "ham", "ham", "ham",
]

classifier = NaiveBayes()
classifier.train(train_docs, train_labels)

test_messages = [
    "free money waiting for you",
    "meeting rescheduled to friday",
    "you won a free prize",
    "please review the attached report",
]

for msg in test_messages:
    print(f"  '{msg}' -> {classifier.predict(msg)}")
```

### 第4 步:检查学得的概率(Bước 4: Kiểm tra xác suất học được)

```python
def show_top_words(classifier, cls, n=5):
    vocab_size = len(classifier.vocab)
    total = classifier.class_word_totals[cls]
    probs = {}
    for word in classifier.vocab:
        count = classifier.word_counts[cls].get(word, 0)
        probs[word] = (count + classifier.smoothing) / (total + classifier.smoothing * vocab_size)
    sorted_words = sorted(probs.items(), key=lambda x: x[1], reverse=True)
    for word, prob in sorted_words[:n]:
        print(f"    {word}: {prob:.4f}")

print("\nTop spam words:")
show_top_words(classifier, "spam")
print("\nTop ham words:")
show_top_words(classifier, "ham")
```

## 实际应用( Sử dụng nó)

Scikit-learn  cung cấp các thực hiện đơn giản có thể được sản xuất:

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

vectorizer = CountVectorizer()
X_train = vectorizer.fit_transform(train_docs)
clf = MultinomialNB()
clf.fit(X_train, train_labels)

X_test = vectorizer.transform(test_messages)
predictions = clf.predict(X_test)
for msg, pred in zip(test_messages, predictions):
    print(f"  '{msg}' -> {pred}")
```

算法 giống hệt.CountVectorizer 负责分词和构建词表.MultinomialNB 内部处理平滑和对数概率.

## 交付成果(Ship It)

Các loại NaiveBayes được xây dựng trong đây cho thấy toàn bộ quy trình: phân từ, ước tính xác suất của sự thanh toán, cũng như dự đoán không gian số.`code/bayes.py`Trung 代码 chỉ phụ thuộc vào Python 标准库, có thể chạy từ đầu đến cuối.`code/bayes.ts`, cũng chỉ sử dụng Node 标准库.

### 共先验(Conjugate Prior)

Khi sự tiên phong và sự hậu quả thuộc về cùng một phân bố, sự tiên phong này được gọi là sự kết hợp tiên phong. Điều này làm cho sự cập nhật của nó trên các代数 rất đơn giản: không cần số lượng tích, chúng có thể được kết thúc.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

Đây là lý do quan trọng: không có sự đồng ý trước, bạn cần mô hình Monte Carlo) hoặc biến phân suy đoán (Variational Inference) để đến gần như sau thử nghiệm.

贝塔分布 (Beta Distribution) là một trong những thử nghiệm phổ biến nhất trong thực tế.$\text{Beta}(a, b)$Cụ thể hóa niềm tin của bạn đối với các yếu tố xác suất, giá trị trung bình là $a/(a+b)$$a+b$越大,分布越集中(信心越强)

Các đặc điểm đặc biệt của BETA:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏好──
- $\text{Beta}(10, 10)$= 峰值 nằm ở 0,5──你坚信参数接近0.5──
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

Không cần tiền, không cần mẫu, chỉ cần thêm tiền.

### 序贯贝叶斯更新(Sự cập nhật Bayesian theo trình tự)

贝叶斯 cho rằng tự nhiên hỗ trợ quá trình xử lý. Ngày nay, quá trình học tập trở thành ngày mai. Hệ thống thực tế là như vậy để tăng cường học tập, không cần phải xử lý lại tất cả dữ liệu lịch sử.

Ví dụ cụ thể: ước tính một đồng tiền có công bằng không.

**第 1 天：尚无数据。**
Từ trung bình tiên phong$\text{Beta}(1, 1)$开始――你没有偏好――
- Giá trị trung bình: 0,5
- Trước khi thử nghiệm trên [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- 证据表明硬币偏向正面

**第 3 天：又观察到 5 次正面、5 次反面。**
Hãy coi những gì xảy ra hôm qua là những gì xảy ra hôm nay.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- Số liệu mới của 正反平衡 sẽ được ước tính quay trở lại gần hơn 0,5 vị trí

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 không quan trọng.$\text{Beta}(1,1)$Tới đây, một lần dùng cả 12 lần mặt chính và 8 lần mặt ngược lại, cũng sẽ có được điều tương tự.$\text{Beta}(13, 9)$ Việc cập nhật hàng loạt và việc cập nhật hàng loạt trên toán học, nhưng việc cập nhật hàng loạt không cần lưu trữ dữ liệu nguyên thủy, bạn có thể đưa ra quyết định ở từng bước.

Đây là nền tảng của hệ thống học máy trực tuyến.

### Với A/B 测试的联系(Công nối với A/B Testing)

A/B 测试 là một hình thức biểu hiện khác của thuyết Bayesian.

场景: bạn đang thử nghiệm hai loại bấm màu, phiên bản A(蓝色) và phiên bản B(绿色), để biết loại nào có thể nhận được nhiều hơn点击.

贝叶斯 A/B 测试:

1. **先验。**2 phiên bản đều có từ$\text{Beta}(1, 1)$开始,没有先验偏好──
2. **数据。**版本 A:1000 lần trình bày trong số 50 lần click.
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$△ giá trị trung bình = 0,051
   - B: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△ giá trị trung bình = 0,066
4. **决策。**计算 $P(B > A)$, tức là tỷ lệ chuyển đổi thực sự của B cao hơn tỷ lệ A.

解析计算 $P(B > A)$Rất khó khăn, nhưng cách Mont Carlo làm cho nó trở nên đơn giản:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

Nếu $P(B > A) > 0.95$, trên mạng phiên bản B. Nếu giữa 0.05 và 0.95, hãy tiếp tục thu thập dữ liệu. Nếu $P(B > A) < 0.05$, trên mạng phiên bản A:

相对频率学派 A/B 测试的优势:
- 得到直接概率陈述:B B 概率 tốt hơn là 97%
- Không có sự khác biệt về giá trị, cũng không cần phải đi ngang qua không thể từ chối giả thuyết ban đầu để thể hiện
- Bạn có thể xem kết quả bất cứ lúc nào, không tăng tỷ lệ giả tích cực (không có vấn đề)
- Có thể nhập vào kiến thức trước đây (ví dụ, các bài kiểm tra trước đây cho thấy tỷ lệ chuyển đổi thường là 38%)

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(Các bài tập)

1. **多次检测。**Một bệnh nhân trong hai lần kiểm tra độc lập có tỷ lệ dương tính (tỷ lệ xác định là 99%, tỷ lệ mắc là 1 triệu) ⋅ sau hai lần kiểm tra.$P(\text{sick})$Liệu có bao nhiêu? sẽ được kiểm tra lần đầu tiên như là kiểm tra lần thứ hai.

2. **平滑的影响。**Chia sẻ sử dụng 0.01、0.1、1.0 và 10.0 của bình thường giá trị vận hành phân loại thư rác.

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长)作为特征──从训练数据估计 $P(\text{short} \mid \text{spam})$和 $P(\text{short} \mid \text{ham})$, và sẽ đưa chúng vào dự đoán điểm số.

4. **手算 MAP。**给定观测数据 ((10 lần抛硬币 trong 7 lần正面), sử dụng $\text{Beta}(2,2)$Trước tiên kiểm tra tính toán tỷ lệ xác suất của bản đồ  ước tính,并 với MLE  ước tính$7/10$(Tương đương với

### 提示(Công cớ)

**练习 1。**调用 `bayes`Một lần được kiểm tra lần thứ nhất, tái sử dụng xác suất kiểm tra sau khi kiểm tra lần thứ nhất.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`必须给出相同的值,接近0.5

**练习 2。**Để mỗi giá trị khác nhau tạo ra một `NaiveBayes(smoothing=s)`, tập trên cùng dữ liệu, và in bản riêng của mình `top_words`◊ Khi giá trị bình thường là 0, tỷ lệ từ chưa bao giờ xuất hiện trong thư rác là 0, do đó số lượng của nó không được xác định ◊

**练习 3。**统计垃圾邮件 và thư thông thường có bao nhiêu bài viết ngắn, phân chia theo số lượng thông tin của từng loại, và`predict`Đánh giá các tỷ lệ đối số trên.

**练习 4。** Đối với $\text{Beta}(\alpha, \beta)$Trước tiên,MAP  ước tính$\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$代入 $h = 7$$n = 10$, kết quả phải được giữa MLE(0.7) và số lượng trước đây(0.5)

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 先验（Prior） | “我的初始猜测” | 观察证据之前的 $P(\text{hypothesis})$。在机器学习中对应正则化项。 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{evidence} \mid \text{hypothesis})$。在特定假设下，观测数据出现的可能性。 |
| 后验（Posterior） | “我更新后的信念” | $P(\text{hypothesis} \mid \text{evidence})$。先验乘以似然，再归一化。 |
| 证据（Evidence） | “归一化常数” | 所有假设下的 $P(\text{data})$。保证后验之和为 1。 |
| 朴素贝叶斯（Naive Bayes） | “那个简单的文本分类器” | 假设给定类别后特征独立的分类器。即使假设不成立，也能取得良好效果。 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加一个小计数，防止未见数据导致零概率。 |
| 最大似然估计（MLE） | “直接用频率” | 选择最大化 $P(\text{data} \mid \text{parameters})$ 的参数。没有先验，数据少时可能过拟合。 |
| 最大后验估计（MAP） | “带先验的 MLE” | 选择最大化 $P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})$ 的参数，等价于正则化 MLE。 |
| 对数概率（Log-probability） | “在对数空间中计算” | 用 $\log(P)$ 代替 $P$，避免许多小数相乘时浮点下溢。 |
| 假阳性（False Positive） | “误报” | 检测为阳性，但真实状态为阴性。它是基础概率谬误的成因。 |

## 延伸阅读(Vì tiếp tục đọc)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- Sử dụng các ví dụ kiểm tra y tế làm cho hình ảnh giải thích
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- 朴素贝叶斯 và mối liên hệ với mô hình phân biệt
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- 附Python 代码的免费贝叶斯统计书籍
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- sản xuất thực hiện và các biến thể ứng dụng
