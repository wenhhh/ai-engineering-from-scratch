# 概率与分布 (khả năng và phân phối)

> 概率 là AI biểu hiện không chắc chắn sử dụng ngôn ngữ.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–04 课
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện phân bố phân bố phân bố phân loại phân bố ưa thích phân bố ưa thích phân bố và phân bố đúng trạng thái hàm lượng xác suất (Problemity Mass Function, PMF) và hàm mật độ xác suất (Problemity Density Function, PDF)
- 计算期望值与方差,并用中心极限理(Central Limit Theorem,CLT) giải thích phân bố cao vì sao thường thấy
- Sử dụng số giá trị ổn định kỹ thuật( giảm logit lớn nhất) cấu trúc softmax và log-softmax  hàm
- Từ 逻辑值 (Logits)计算交叉损失 (Cross-entropy Loss),并将其与负对数似然 (Negative Log-probability) liên kết

## 问题(Vấn đề)

分类器输出 `[0.03, 0.91, 0.06]`◊ ngôn ngữ mô hình từ 50.000 个候选词 chọn một từ. ◊ phổ biến mô hình thông qua các mô hình từ phân bố học được để tạo ra hình ảnh.

Mỗi dự đoán được thực hiện bởi mô hình là một phân bố xác suất. Mỗi hàm mất đều trong việc đo khoảng cách giữa phân bố dự đoán và phân bố thực tế. Mỗi bước tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập tập

## 概念(The Concept)

### 事件、样本空间与概率 (Thực hiện, Không gian mẫu, và xác suất)

样本空间(Tầm mẫu không gian)$S$là tất cả các kết quả có thể được kết quả.

```
抛硬币：
  S = {H, T}
  P(H) = 0.5,  P(T) = 0.5

掷一次骰子：
  S = {1, 2, 3, 4, 5, 6}
  P(even) = P({2, 4, 6}) = 3/6 = 0.5
```

三条公理 định nghĩa toàn bộ hệ thống概率:
1. Đối với bất kỳ sự kiện nào$A$- Tôi không biết.$P(A) \ge 0$
2. $P(S) = 1$(Nói có kết quả xảy ra)
3. Khi đó$A$和 $B$Không thể xảy ra cùng lúc,$P(A \text{ or } B) = P(A) + P(B)$

Tất cả các nội dung còn lại của Bayesian định lý, mong muốn, phân bố đều được dẫn dắt bởi những quy tắc này.

### 条件概率与独立性 (Đáng lẽ và độc lập)

$P(A \mid B)$là trong $B$được diễn ra $A$概率 xảy ra

```
P(A|B) = P(A and B) / P(B)

示例：一副扑克牌
  P(King | Face card) = P(King and Face card) / P(Face card)
                      = (4/52) / (12/52)
                      = 4/12 = 1/3
```

Nếu biết một sự kiện có xảy ra hay không, không thể cung cấp thông tin về sự kiện khác, thì hai sự kiện này là độc lập với nhau:

```math
\begin{aligned}
\text{Independent:} \quad & P(A \mid B) = P(A) \\
\text{Equivalent to:} \quad & P(A \text{ and } B) = P(A) \cdot P(B)
\end{aligned}
```

Nhiều lần ném tiền tệ lẫn nhau độc lập.

### 概率质量函数与概率密度函数(Tương lai hàm khối lượng so với hàm mật độ xác suất)

离散随机变量使用概率质量函数 (PMF) ⋅ mỗi kết quả có một xác suất cụ thể có thể trực tiếp đọc được ⋅

```
PMF: P(X = k)

公平骰子：
  P(X = 1) = 1/6
  P(X = 2) = 1/6
  ...
  P(X = 6) = 1/6

  所有概率之和 = 1
```

连续随机变量使用概率密度函数 (PDF) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                        

```
PDF: f(x)

P(a <= X <= b) = integral of f(x) from a to b

f(x) 可以大于 1（它是密度，不是概率）
integral from -inf to +inf of f(x) dx = 1
```

Đây là một sự khác biệt rất quan trọng trong học máy.

### 常见分布(Các phân phối chung)

**伯努利分布（Bernoulli）：**Một thử nghiệm, hai kết quả.

```math
\begin{aligned}
P(X = 1) &= p \\
P(X = 0) &= 1 - p \\
\text{Mean} = p, &\quad \text{Variance} = p(1-p)
\end{aligned}
```

**类别分布（Categorical）：**Một lần thử nghiệm,$k$种结果──用于多类建模(softmax 输出)

```math
\begin{aligned}
& P(X = i) = p_i, \quad \text{where } \textstyle\sum_i p_i = 1 \\
& \text{Example: } P(\text{cat}) = 0.7, \quad P(\text{dog}) = 0.2, \quad P(\text{bird}) = 0.1
\end{aligned}
```

**均匀分布（Uniform）：**Tất cả kết quả đều có thể.

```math
\begin{aligned}
\text{Discrete:} \quad & P(X = k) = 1/n \text{ for } k \in \lbrace 1, \ldots, n \rbrace \\
\text{Continuous:} \quad & f(x) = 1/(b-a) \text{ for } x \in [a, b]
\end{aligned}
```

**正态分布（Normal，又称 Gaussian，高斯分布）：**钟形曲线,由均值($\mu$) và quan trọng$\sigma^2$(văn số hóa).

```
f(x) = (1 / sqrt(2*pi*sigma^2)) * exp(-(x - mu)^2 / (2*sigma^2))

标准正态分布：mu = 0, sigma = 1
  68% 的数据位于均值两侧 1 sigma 内
  95% 位于 2 sigma 内
  99.7% 位于 3 sigma 内
```

**泊松分布（Poisson）：**Số lần xảy ra các sự kiện hiếm trong khu vực cố định.

```math
\begin{aligned}
P(X = k) &= \frac{\lambda^k e^{-\lambda}}{k!} \\
\text{Mean} = \lambda, &\quad \text{Variance} = \lambda
\end{aligned}
```

### 期望值与方差 (Tầm giá và biến động)

期望值 (Xí trị dự kiến) là trung bình tăng giá của các kết quả.

```math
\begin{aligned}
\text{Discrete:} \quad & \mathbb{E}[X] = \sum_i x_i \, P(X = x_i) \\
\text{Continuous:} \quad & \mathbb{E}[X] = \int x \, f(x) \, dx
\end{aligned}
```

方差 (Variance) đo dữ liệu xung quanh mức độ phân tán của giá trị trung bình.

```math
\begin{aligned}
\mathrm{Var}(X) &= \mathbb{E}[(X - \mathbb{E}[X])^2] = \mathbb{E}[X^2] - (\mathbb{E}[X])^2 \\
\text{Standard deviation} &= \sqrt{\mathrm{Var}(X)}
\end{aligned}
```

Trong học máy, giá trị mong đợi biểu hiện như hàm mất (trong phân bố dữ liệu)  Phân biệt phản ánh độ ổn định của mô hình  Phân biệt độ lớn có nghĩa là tập luyện tiếng ồn lớn 

### 联合分布与边缘分布 (Tân bố chung và biên)

联合分布(Tân phối chung)$P(X, Y)$Đồng thời mô tả hai biến động tự nhiên.

联合 PMF示例($X$= 天气,$Y$= 是否带):

| | $Y=0$（不带伞） | $Y=1$（带伞） | 边缘分布 $P(X)$ |
|---|---|---|---|
| $X=0$（晴天） | 0.40 | 0.10 | $P(X=0) = 0.50$ |
| $X=1$（雨天） | 0.05 | 0.45 | $P(X=1) = 0.50$ |
| **边缘分布 $P(Y)$** | $P(Y=0) = 0.45$ | $P(Y=1) = 0.55$ | 1.00 |

边缘分布 (Rải phân phối biên) qua một biến đổi khác và sẽ biến mất:

```math
P(X = x) = \sum_{y} P(X = x, Y = y)
```

Tổng của mỗi dòng trên và mỗi dòng là phân bố bên cạnh.

### 正态分布为何无处不在 (Tại sao phân phối bình thường xuất hiện ở khắp mọi nơi)

Trung tâm tối đa định nghĩa: giá trị trung bình của nhiều biến tự do từ cùng một phân bố, trong trung tâm hóa và theo$\sqrt{n}$Sau khi thu nhỏ, miễn là sự khác biệt về phân bố ban đầu có giới hạn, bất kể hình dạng của nó là gì, đều sẽ gần với phân bố chính xác.

```
掷 1 个骰子：均匀分布（平坦）
2 个骰子的平均值：三角形分布（有峰）
30 个骰子的平均值：近乎完美的钟形曲线

只要方差有限，这对任意初始分布都成立。
```

Điều này giải thích tại sao:
- 测量差差近似 tuân theo phân bố đúng dạng (từ nhiều nguồn nhỏ và độc lập)
- Sự khởi động quyền lực của mạng thần kinh sử dụng phân bố đúng trạng thái
- 随机梯度下降(Stochastic Gradient Descent,SGD) của 梯度噪音 gần như tuân theo phân bố正态(许多样本梯度之和)
- Trong một định giá trung bình và sự khác biệt, phân bố đúng dạng là phân bố lớn nhất

### đối với số概率 (Log Probabilities)

Sự xác suất ban đầu sẽ mang lại các vấn đề số.

```math
\begin{aligned}
P(\text{sentence}) &= P(\text{word}_1) \cdot P(\text{word}_2) \cdot \ldots \cdot P(\text{word}_n) \\
&= 0.01 \cdot 0.003 \cdot 0.02 \cdot \ldots \\
&\to 0.0 \quad \text{(underflow after } \sim 30 \text{ terms)}
\end{aligned}
```

Đối với số xác suất giải quyết vấn đề:乘法 biến thành加法.

```math
\begin{aligned}
\log P(\text{sentence}) &= \log P(\text{word}_1) + \log P(\text{word}_2) + \ldots + \log P(\text{word}_n) \\
&= -4.6 + -5.8 + -3.9 + \ldots \\
&\to \text{finite number (no underflow)}
\end{aligned}
```

Quy tắc:
- $\log(a \cdot b) = \log(a) + \log(b)$
- Đối với tỷ lệ$\le 0$( vì $0 < P \le 1$(văn)
- Số giá trị越负, khả năng xảy ra越小
- 交叉损失就是正确类别概率的负对数

### 作为概率分布的软max(Softmax như một phân phối xác suất)

神经网络输出原始分分(logits) ――Softmax sẽ chuyển chúng thành phân bố xác suất hiệu quả―

```
softmax(z_i) = exp(z_i) / sum(exp(z_j) for all j)

性质：
  - 所有输出都位于 (0, 1)
  - 所有输出之和为 1
  - 保留输入的相对大小顺序
  - exp() 放大 logits 之间的差异
```

Softmax 技巧:Từ số trước khi yêu cầu giảm logit tối đa, để ngăn chặn tràn.

```
z = [100, 101, 102]
exp(102) = 溢出

z_shifted = z - max(z) = [-2, -1, 0]
exp(0) = 1（安全）

结果相同，但不会溢出。
```

Log-softmax sẽ hợp tác với log 合并, để đạt được tính ổn định số lượng. PyTorch sử dụng nó trong máy tính giao dịch.

### 采样(Phác mẫu)

采样指从分布中抽取随机值── 在机器学习中:
- 随机失活(Dropout)随机选择要置零 神经元
- 数据增强(Data Augmentation) 采样随机变换
- 语言模型从预测分布中采样下一个词元(Token)
- 扩散模型采样噪音,再逐步去噪音

Từ bất kỳ phân bố phân bố như vậy cần phải ngược biến đổi như vậy.

```figure
gaussian-pdf
```

## 动手实现(Construit It)

### 第 1 步:概率基础(Bước 1: Cơ sở xác suất)

```python
import math
import random

def factorial(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def combinations(n, k):
    return factorial(n) // (factorial(k) * factorial(n - k))

def conditional_probability(p_a_and_b, p_b):
    return p_a_and_b / p_b

p_king_given_face = conditional_probability(4/52, 12/52)
print(f"P(King | Face card) = {p_king_given_face:.4f}")
```

### 第 2 步: từ零实现 PMF 和 PDF(Bước 2: PMF và PDF từ đầu)

```python
def bernoulli_pmf(k, p):
    return p if k == 1 else (1 - p)

def categorical_pmf(k, probs):
    return probs[k]

def poisson_pmf(k, lam):
    return (lam ** k) * math.exp(-lam) / factorial(k)

def uniform_pdf(x, a, b):
    if a <= x <= b:
        return 1.0 / (b - a)
    return 0.0

def normal_pdf(x, mu, sigma):
    coeff = 1.0 / (sigma * math.sqrt(2 * math.pi))
    exponent = -0.5 * ((x - mu) / sigma) ** 2
    return coeff * math.exp(exponent)
```

### 第3 步:期望值与方差 (Phase 3: Giá trị dự kiến và sự khác biệt)

```python
def expected_value(values, probabilities):
    return sum(v * p for v, p in zip(values, probabilities))

def variance(values, probabilities):
    mu = expected_value(values, probabilities)
    return sum(p * (v - mu) ** 2 for v, p in zip(values, probabilities))

die_values = [1, 2, 3, 4, 5, 6]
die_probs = [1/6] * 6
mu = expected_value(die_values, die_probs)
var = variance(die_values, die_probs)
print(f"Die: E[X] = {mu:.4f}, Var(X) = {var:.4f}, SD = {var**0.5:.4f}")
```

### 第 4 步: từ phân bố中采样(Bước 4: lấy mẫu từ phân phối)

```python
def sample_bernoulli(p, n=1):
    return [1 if random.random() < p else 0 for _ in range(n)]

def sample_categorical(probs, n=1):
    cumulative = []
    total = 0
    for p in probs:
        total += p
        cumulative.append(total)
    samples = []
    for _ in range(n):
        r = random.random()
        for i, c in enumerate(cumulative):
            if r <= c:
                samples.append(i)
                break
    return samples

def sample_normal_box_muller(mu, sigma, n=1):
    samples = []
    for _ in range(n):
        u1 = random.random()
        u2 = random.random()
        z = math.sqrt(-2 * math.log(u1)) * math.cos(2 * math.pi * u2)
        samples.append(mu + sigma * z)
    return samples
```

### 第 5 步:Softmax 与对数概率 (Phase 5: Softmax và xác suất log)

```python
def softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    exps = [math.exp(z) for z in shifted]
    total = sum(exps)
    return [e / total for e in exps]

def log_softmax(logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = max_logit + math.log(sum(math.exp(z) for z in shifted))
    return [z - log_sum_exp for z in logits]

def cross_entropy_loss(logits, target_index):
    log_probs = log_softmax(logits)
    return -log_probs[target_index]
```

### 第 6 步:演示中心极限定理(Bước 6: Bước 6: Bước chứng minh định lý giới hạn trung ương)

```python
def demonstrate_clt(dist_fn, n_samples, n_averages):
    averages = []
    for _ in range(n_averages):
        samples = [dist_fn() for _ in range(n_samples)]
        averages.append(sum(samples) / len(samples))
    return averages
```

### 第7 步:可视化(Bước 7: Khán hình)

```python
import matplotlib.pyplot as plt

xs = [mu + sigma * (i - 500) / 100 for i in range(1001)]
ys = [normal_pdf(x, mu, sigma) for x, mu, sigma in ...]
plt.plot(xs, ys)
```

 hoàn toàn thực hiện và tất cả những gì có thể nhìn thấy`code/probability.py`

## 实际应用( Sử dụng nó)

Sử dụng NumPy và SciPy, các chức năng trên có thể được thực hiện bằng một đường调用:

```python
import numpy as np
from scipy import stats

normal = stats.norm(loc=0, scale=1)
samples = normal.rvs(size=10000)
print(f"Mean: {np.mean(samples):.4f}, Std: {np.std(samples):.4f}")
print(f"P(X < 1.96) = {normal.cdf(1.96):.4f}")

logits = np.array([2.0, 1.0, 0.1])
from scipy.special import softmax, log_softmax
probs = softmax(logits)
log_probs = log_softmax(logits)
print(f"Softmax: {probs}")
print(f"Log-softmax: {log_probs}")
```

Bạn đã thực hiện những chức năng này từ không. Bây giờ bạn biết những thứ này được sử dụng để làm gì.

## 练习(Các bài tập)

1. 实现 chỉ số phân bố của ngược thay đổi thay đổi 采样;; 采样 10.000 个值, sẽ trực tiếp hình ảnh với thực PDF so sánh để xác minh kết quả;;

2. Vì hai 子 có phân bố kết hợp cấu trúc ︎ phân bố biên giới tính toán,并 kiểm tra xem hai 子 có độc lập không︎

3. Một 5 phân loại máy phát logits `[2.0, 0.5, -1.0, 3.0, 0.1]`,正确类别索引为 3――计算交叉损失, tái sử dụng PyTorch 的 `nn.CrossEntropyLoss`验证答案──

4.  biên tập hàm, nhận danh sách xác suất số, trả lại chuỗi có thể nhất 总对数概率以及等价的原始概率──使用含50个词且每个词概率均为0.01个句子测试──

### 提示(Công cớ)

**练习 1。**Từ phân bố trung bình `u`, rồi quay lại$-\ln(1 - u) / \lambda$◊ kiểm tra liệu giá trị trung bình mẫu có gần $1/\lambda$, cũng như các hộp có phù hợp không$\lambda e^{-\lambda x}$

**练习 2。**Hãy điền vào một biểu đồ 6x6 để mỗi đơn vị đều có tỷ lệ và tất cả các đơn vị đều có tỷ lệ 1, rồi bạn sẽ dùng`joint_to_marginals` Sử dụng`check_independence`Chỉ khi mỗi đơn vị đều bằng với hai phần xác suất của nó, hai phần được độc lập với nhau.

**练习 3。**Đối với các logits  ứng dụng `softmax`, rồi lấy chỉ số 3 phần xác suất của $-\ln$Kết quả phải gần 0.421, đó là đúng.`nn.CrossEntropyLoss`Đối với cùng các logic và mục tiêu cho giá trị.

**练习 4。**Để tăng tỷ lệ xác suất số, đừng tăng tỷ lệ xác suất nguyên thủy. Đối với 50 tỷ lệ xác suất là 0.01 từ, tổng và phải là$50 \ln(0.01) \approx -230.26$, nguyên始概率为$10^{-100}$

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 样本空间（Sample Space） | “所有可能性” | 一次试验所有可能结果组成的集合 $S$ |
| 概率质量函数（PMF） | “概率函数” | 给出每个离散结果确切概率的函数，所有概率之和为 1 |
| 概率密度函数（PDF） | “概率曲线” | 连续变量的密度函数，对区间积分才得到概率 |
| 条件概率（Conditional Probability） | “已知某事的概率” | $P(A \mid B) = P(A \text{ and } B) / P(B)$。贝叶斯思维和贝叶斯定理的基础 |
| 独立性（Independence） | “互不影响” | $P(A \text{ and } B) = P(A) \cdot P(B)$。知道一个事件并不能提供另一个事件的信息 |
| 期望值（Expected Value） | “平均值” | 所有结果按概率加权的和。损失函数就是一种期望值 |
| 方差（Variance） | “分散程度” | 与均值偏差的平方的期望。方差大意味着估计噪声大、不稳定 |
| 正态分布（Normal Distribution） | “钟形曲线” | $f(x) = (1/\sqrt{2\pi\sigma^2}) \cdot \exp(-(x-\mu)^2/(2\sigma^2))$。由于 CLT 而随处可见 |
| 中心极限定理（Central Limit Theorem） | “平均值趋于正态” | 许多独立样本在中心化并缩放后的均值，对任意具有有限方差的源分布都趋近于正态分布 |
| 联合分布（Joint Distribution） | “把两个变量放在一起” | $P(X, Y)$ 描述 $X$ 和 $Y$ 各结果组合的概率 |
| 边缘分布（Marginal Distribution） | “对另一个变量求和消去” | $P(X) = \sum_y P(X, Y)$。从联合分布恢复单个变量的分布 |
| 对数概率（Log Probability） | “概率的对数” | $\log P(x)$。将乘积转为求和，防止长序列中的数值下溢 |
| Softmax | “把得分转为概率” | $\text{softmax}(z_i) = \exp(z_i) / \sum_j \exp(z_j)$。把实数 logits 映射为有效概率分布 |
| 交叉熵（Cross-entropy） | “损失函数” | $-\sum p_{\text{true}} \cdot \log(p_{\text{predicted}})$。衡量两个分布的差异，越小越好 |
| 逻辑值（Logits） | “模型的原始输出” | softmax 之前未归一化的得分，名称来自逻辑斯谛函数 |
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是模型生成输出的方式 |

## 延伸阅读(Vì tiếp tục đọc)

- [3Blue1Brown：中心极限定理究竟是什么？](https://www.youtube.com/watch?v=zeJD6dqJ5lo)- giá trị trung bình xu hướng về chứng minh khả quan của trạng thái chính xác
- [Stanford CS229 概率复习](https://cs229.stanford.edu/section/cs229-prob.pdf)- 简明参考资料,覆盖本课及更多内容
- [对数求和指数技巧（Log-Sum-Exp Trick）](https://gregorygundersen.com/blog/2020/02/09/log-sum-exp/)- Sự ổn định số là gì và làm thế nào để đạt được nó
