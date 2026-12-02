# 信息论(Thi lý thông tin)

> 信息论 đo mức độ bất ngờ, hàm mất mát dựa trên nó.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零计算(Entropy) 交叉(Cross-entropy) và KL 散度(KullbackLeibler Divergence,KL), giải thích mối quan hệ giữa chúng
- 推导为什么最小化交叉损失等于最大化对数似然
- 计算特征与目标之间的互信息(Tương đối thông tin), theo thứ tự về tầm quan trọng của các đặc điểm
- 将困惑度(Perplexity) giải thích cho ngôn ngữ mô hình chọn lựa khi đối mặt với

## 问题(Vấn đề)

Bạn tập mỗi phân loại mô hình khi bạn sẽ được điều chỉnh `CrossEntropyLoss()`, trong các bài luận về mô hình ngôn ngữ sẽ thấy sự bối rối, trong sự biến đổi tự lập trình lập trình, Variational Autoencoder, VAE) 蒸 và dựa trên phản ứng con người (Reflection Learning from Human Feedback, RLHF) sẽ được đọc đến KL 散度.

信息论 đã cung cấp thảo luận về sự không chắc chắn, nén và dự đoán ngôn ngữ. Claude Shannon đã thành lập nó vào năm 1948, nhằm giải quyết vấn đề giao thông.

Bài học này từ không xây dựng mỗi công thức, để bạn hiểu nguồn gốc của chúng và tại sao nó hiệu quả.

## 概念(The Concept)

### 信息量:意外程度(Tổng thông tin (Sự ngạc nhiên))

Khi điều gì đó không thể xảy ra, mang theo thông tin thêm.

概率为$p$Các sự kiện,其信息量(Danh nội dung thông tin)为:

```math
I(x) = -\log(p(x))
```

以 2 为底对数得到比特(Bit), tự nhiên对数得到奈特(Nat) ⋅概念相同,单位不同──

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

Số lượng thông tin về những sự kiện nhất định là không, bởi vì bạn đã biết chúng sẽ xảy ra.

### :平均意外程度 (Tỷ lệ bất ngờ trung bình)

 là một kỳ vọng không ngờ về kết quả phân phối tất cả các khả năng.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

Giá trị tối đa của biến đổi 2元 của đồng xu công bằng: 1 比特──有偏硬币(99% 为正面) của  rất thấp: 0.08 比特──你基本知道结果,因此每次抛几乎不提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 Đánh giá phân bố không thể loại bỏ không chắc chắn.

### 交叉: 你每日使用的损失函数(Cross-Entropy (Công trình mất mát bạn sử dụng mỗi ngày))

交叉衡量用分布 $Q$编码 thực tế đến với bản thân $P$Trong thời gian xảy ra, trung bình có nhiều sự bất ngờ.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$是真实分布(标签),$Q$                                                                                                                                                                                                                                                              $Q$Với$P$完全一致,交叉就等于──任何不匹配都会使它增大──

分类中,$P$是独热向量(One-hot Vector,真实类别概率为 1,其余为 0) ・・・因此交叉简化为:

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

Đây là công thức hoàn chỉnh của phân loại giao dịch: tối đa hóa xác suất dự đoán đúng loại.

### KL 散度: khoảng cách giữa phân phối

KL 散度衡用 $Q$ thay thế $P$时增加了多少意外程度──

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度──trong thời gian tập luyện phân bố thực sự của 恒定, do đó tối thiểu hóa交叉等于 tối thiểu hóa KL 散度──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$Không phải là một thước đo khoảng cách thực sự.

### 互信息(Tác giả lẫn nhau)

互信息衡量知道一个变量之后,能获得多少关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

Nếu $X$Với$Y$独立,互信息为零,知道一个变量不能提供另一个变量的信息―― Nếu cả hai hoàn toàn liên quan,互信息等于任意一个变量──

Trong các đặc điểm chọn, đặc điểm và mục tiêu của thông tin tương tác cao, minh họa đặc điểm hữu ích; thông tin tương tác thấp, minh họa nó là tiếng ồn.

### 条件(Tình trạng Entropy)

$H(Y \mid X)$衡量观察 $X$后,$Y$Còn nhiều sự không chắc chắn.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- Nếu $X$完全决定 $Y$,则 $H(Y \mid X) = 0$✿ biết ✿$X$- Đúng rồi.$Y$:$X$= 摄氏温度,$Y$= 华氏温度.
- Nếu $X$Không cung cấp bất cứ điều gì về $Y$        $H(Y \mid X) = H(Y)$✿ biết ✿$X$完全不会减少不确定性──ví dụ:$X$= kết quả của việc bỏ tiền tệ,$Y$= Cuaca ngày mai

条件始终非负,且不超过 $H(Y)$- Có thể là:

```math
0 \le H(Y \mid X) \le H(Y)
```

Trong học máy, các phương pháp quyết định sẽ sử dụng các điều kiện.$H(Y \mid X)$Các đặc điểm nhỏ nhất$X$, tức là loại bỏ nhãn$Y$Đặc điểm không chắc chắn nhất:

### 联合(Thiên nhập chung)

$H(X,Y)$ $X$Với$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

Khi đó$X$Với$Y$Nếu chúng chia sẻ thông tin, thì kết hợp nhỏ hơn so với nhau.

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

关系如下:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### 深入理解互信息(Thiết tin lẫn nhau (Thâm sâu))

互信息 $I(X;Y)$量化知道 sau khi một biến đổi, sự không chắc chắn của biến đổi khác giảm nhiều hơn.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

性质:
- 始终有$I(X;Y) \ge 0$✿ Quan sát sẽ khiến bạn mất thông tin✿
- Khi và chỉ khi$X$Với$Y$独立时,$I(X;Y) = 0$
- $I(X;Y) = I(Y;X)$Nó có tính đối xứng, khác với KL 散度.
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**Trong học máy, bạn cần phải có khả năng cung cấp các tính năng của thông tin mục tiêu. Thông tin tương tác cung cấp một phương pháp sắp xếp tính năng dựa trên lý thuyết:

1. Đối với mỗi đặc điểm$X_i$,计算 $I(X_i; Y)$, trong số đó $Y$là mục tiêu biến đổi.
2. 按互信息(MI) 得分对特征排序──
3. 保留前 $k$个特征:

Điều này áp dụng cho mối quan hệ tùy chọn giữa các đặc điểm và mục tiêu: tuyến tính, không tuyến tính, đơn调 hoặc không đơn调. Các hệ số liên quan của Pearson chỉ có thể nắm bắt mối quan hệ tuyến tính.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(Làm nhãn làm mượt và chéo-entropy)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(Lebel Smoothing) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

Khi đó$\epsilon = 0.1$Có 4 loại:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

Từ góc độ quan điểm thông tin, nhãn hiệu đồng đều tăng mục tiêu phân phối ── cứng độc lập mục tiêu  0, không có sự không chắc chắn ── mềm mục tiêu  vì chính xác ──

Những lợi ích của việc làm như thế:
- 防止模型将 logits 推到极端值 ((在交叉下, 为了完全匹配独热目标,需要无穷大的 logits)
- 起正则化作用: mô hình không thể đạt được 100% sự tự tin
- 改善校准:预测概率更能反映真实不确定性
- Giảm sự khác biệt giữa việc đào tạo và hành vi tư vấn

Sử dụng 标签平滑后交叉损失变为:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

Thứ hai là hình phạt phân phối phân phối trung bình, trực tiếp đối với niềm tin được điều chỉnh.

### 交叉为何是标准分类损失( Tại sao Cross-Entropy là sự mất mát phân loại)

三个视角, kết luận giống nhau.

**信息论视角。**交叉 đo lường phân phối mô hình thay vì phân phối thực sự đã lãng phí nhiều bit.

**最大似然视角。**对于真实类别为 $y_i$của $N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

Cuối cùng là giao thông 损失 损失 最小化交叉  = tối đa hóa mô hình dưới hình thức 训练数据的似然

**梯度视角。**交叉对逻辑的梯度就是 (预测 - true),简洁、稳定、计算快──因此它与软max 非常契合──

### 比特与奈特(Bits vs Nats)

Sự khác biệt duy nhất là đối với số lượng.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$bit = 1.4427 bit──PyTorch 和 TensorFlow 默认使用自然对数(奈特)──

### 困惑度(Khác bối rối)

困惑度 là chỉ số của giao dịch, cho thấy mô hình không thể xác định lựa chọn, tương đương với số lượng các lựa chọn có thể khác.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为 50 个语言模型, trung bình, tương đương với phải chọn trung bình từ 50 个可能的下一个词元中──越低越好──

GPT-2 trong các lĩnh vực có đầy đủ dữ liệu đào tạo có thể đạt được số lượng cá nhân trên cơ sở thường xuyên khoảng 30.

```figure
entropy-kl
```

## 动手实现(Construit It)

### 第 1 步:信息量与(Bước 1: Nội dung thông tin và entropy)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第 2 步:交叉与 KL 散度(Bước 2: Sự phân biệt giữa entropy và KL)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### 第 3 步:将交叉用作分类损失(Bước 3: Cross-entropy như mất phân loại)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### 第 4 步:交叉等于负对数似然(Bước 4: Cross-entropy bằng log-chỉ khả năng âm)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第 5 步:互信息(Step 5: Thông tin lẫn nhau)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用( Sử dụng nó)

Sử dụng NumPy để thực hiện cùng một khái niệm, đây cũng là cách sử dụng trong thực tế:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

Anh đã thực hiện từ không.`torch.nn.CrossEntropyLoss()`内部计算──现在你知道训练中损失为什么下降了: bằng cách đo số lượng chất lượng của thông tin lãng phí, phân bố dự đoán của mô hình đang tiến gần phân bố thực tế──

## 练习(Các bài tập)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`函数验证──What logits 会得到零损失?

3. 展示 KL 散度不对称── chọn hai phân bố $P$和 $Q$,计算 $D_{KL}(P \Vert Q)$Với$D_{KL}(Q \Vert P)$Hãy giải thích tại sao chúng khác nhau.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) đối với danh sách, quay lại序列的困惑度──

### 提示(Công cớ)

**练习 1。**Sử dụng 26 个相等的概率调用 `entropy`, kết quả phải là$\log_2 26 \approx 4.70$比特──真字母频率 không đồng đều, do đó sử dụng chúng tính toán phải thấp hơn──

**练习 2。**Đối với logits 计算 `softmax`, rồi lấy chỉ số 1 đường độ $-\ln$,并与 `cross_entropy_loss(1, logits)`So sánh; cả hai đều phải gần 3.06 ⋅ chỉ khi logic của loại 1 lớn hơn hai loại khác, mất mát sẽ gần 0 ⋅

**练习 3。**Sử dụng hai hình dạng khác nhau phân bố nhỏ, ví dụ:$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$, theo hai thứ tự phân biệt调用`kl_divergence` Hai giá trị này chắc chắn khác nhau, vì mỗi hướng đều có phân bố khác nhau đối với giá trị tăng giá trị đối với số.

**练习 4。**Đối với mỗi đối tượng tính toán`cross_entropy_loss(true_token_index, predicted_logits)`,đang tìm giá trị trung bình, truyền lại `perplexity` $V$个词元上的平均 logits 检查:困惑度必须等于 $V$

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- Original bài báo, cho đến nay vẫn đáng đọc
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  Giải thích rõ ràng về sự phân tán của KL
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- Framework làm thế nào để thực hiện các chức năng bạn đang xây dựng
