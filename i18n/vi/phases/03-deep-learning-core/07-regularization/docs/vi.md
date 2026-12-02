# 正则化(Tình thường hóa)

> Mô hình đạt 99% trên dữ liệu đào tạo, nhưng dữ liệu thử nghiệm chỉ đạt 60%. Nó ghi nhớ dữ liệu, thay vì học luật.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện với ngược chiều thu nhỏ của随机失活 (Dropout)  L2 权重衰减,批归归归归归归归归归归归归归归归归以及 RMSNorm
- 测量训练与测试准确率差距, thông qua các thử nghiệm chuẩn bị
- 解释 Transformer tại sao sử dụng LayerNorm thay vì BatchNorm, cũng như hiện đại LLM tại sao lại xu hướng hơn RMSNorm
- Theo mức độ quá phù hợp, áp dụng đúng các quy định kỹ thuật

## 问题(Vấn đề)

参数 đủ nhiều mạng thần kinh có thể ghi nhớ bất kỳ tập hợp dữ liệu nào. Đây không phải giả thuyết: Zhang 等人(2017) sử dụng thẻ tự động của ImageNet 训练标准网络, chứng minh điều này.

Đây là vấn đề quá phù hợp, mô hình càng lớn, vấn đề càng nghiêm trọng. GPT-3 có 1750 tỷ tham số, tập hợp đào tạo có khoảng 5000 tỷ từ.

Sự khác biệt giữa hiệu suất đào tạo và hiệu suất thử nghiệm là khoảng cách quá phù hợp. Mỗi kỹ thuật trong bài học đều thu nhỏ khoảng cách này từ các góc độ khác nhau. Bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ khi nào, bất cứ gì, bất cứ gì, bất cứ điều gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì, bất cứ gì,

## 概念(The Concept)

### 过拟合谱系(The Overfitting Spectrum)

Mỗi mô hình đều nằm trên một chuỗi các mô hình không phù hợp (không phù hợp, quá đơn giản và không thể nắm bắt được mô hình) đến quá phù hợp (đối phức đến liên tiếng ồn cũng nắm bắt được)

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活 (Dropout)

Các kỹ thuật chuẩn hóa đơn giản nhất, nhưng có một cách minh họa trong quá trình đào tạo, theo tỷ lệ$p$随机将每个神经元的输出设为零.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$Trong khi đó, mỗi lần chuyển tiếp, một nửa các thần kinh được đặt ở nét.

集成(Trong) giải thích:含 $N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络, đối với mỗi bộ phận của các bộ não được mở hoặc đóng.$2^N$个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子网络, mỗi sử dụng khác nhau 个子, mỗi lần sử dụng khác nhau 个子, mỗi lần 个子, mỗi lần sử dụng khác nhau 个子, mỗi lần 个子, mỗi lần 个子, mỗi lần 个子, mỗi lần 个子, mỗi lần 个子, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần 个, mỗi lần$(1 - p)$, giá trị dự kiến trong thời gian tập luyện phù hợp.$2^N$个子网络的预测, dùng một mô hình để có được sự tích hợp khổng lồ.

Trong thực tế, trong thời gian tập luyện thay vì thử nghiệm được gọi là ngược hướng tự mất sinh (Inverted Dropout):

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

Như vậy đơn giản hơn, bởi vì mã kiểm tra hoàn toàn không cần phải biết sự tồn tại của bất cứ thứ gì.

默认比例:Tranformator 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(Trong trọng lượng giảm (L2 Regularization))

Đối với mất mát trong gia nhập quyền sở hữu trọng幅度的平方:

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

Các quy trình chính thức của các quy trình$\lambda w$Vì vậy, mỗi bước sẽ thu hẹp mỗi trọng lực sang 0, thu hẹp tương ứng với chiều rộng của nó.

Điều này giúp phổ biến, bởi vì mô hình quá phù hợp thường sử dụng sức nặng lớn để tăng cường tiếng ồn trong dữ liệu đào tạo.

超参数 $\lambda$控制强度, điển hình giá trị为:

- Transformer 使用 AdamW 时为 0.01
- CNN sử dụng SGD 时为 1e-4
- 严重过拟合模型为 0.1

Như đã được nêu ở chương 6, giảm cân và L2 chính thức hóa ở mức giá trung bình SGD, ở mức giá trung bình Adam.

### 批归一化(Bản bình hóa)

Để phân tích các sản phẩm của mỗi tầng theo quy mô khối lượng nhỏ, chuyển tiếp cho tầng dưới.

 Đối với một lớp một khối lượng nhỏ kích hoạt giá trị:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

Gamma và beta là các tham số có thể học được, cho phép mạng trong các chương trình tối ưu nhất cần được loại bỏ để được phân tích. Không có chúng, nó sẽ như là bắt buộc mỗi tầng sản xuất trung bình là 0, và không nhất thiết phải phù hợp với nhu cầu mạng.

**训练与推理的区别：**训练时,$\mu$和 $\sigma$Từ số lượng nhỏ hiện tại; trong khi đưa ra, sử dụng tập trung chuyển động tích lũy trong tập luyện:

BatchNorm vì sao có hiệu quả vẫn còn tranh cãi. Bài viết gốc tuyên bố nó giảm  biến động nội bộ chuyển biến (Internal Covariate Shift) , tức là thay đổi phân bố đầu cấp trong giai đoạn đầu tiên của sự cải tiến.

BatchNorm có một giới hạn cơ bản: phụ thuộc vào số lượng lớn là 1 时, trung bình và tỷ lệ chênh lệch không có ý nghĩa; số lượng nhỏ ((< 32) khi, tiếng ồn thống kê sẽ làm hỏng hiệu suất.

### Lớp归一化 (Normalisation layer)

Ưu điểm về kích thước thay vì khối lượng:

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$Đây là nguyên nhân của biến đổi chiều dài chuỗi, khối lượng thường rất nhỏ, thậm chí là 1 trong khi tập luyện và tính toán của các suy luận phù hợp.

LayerNorm của Transformer Trung có thể đặt mỗi tự chú ý (Self-Attention) khối và trước (Foreward) khối sau (Post-LN), cũng có thể đặt trước (Pre-LN, Training更稳定)

### 均方根归一化 (RMSNorm)

Không giảm giá trị trung bình của LayerNorm, do Zhang và Sennrich [1]2019 đề xuất.

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

Chỉ có vậy, không tính toán giá trị trung bình, cũng không có beta 参数. Quan sát cho thấy, LayerNorm của tái sinh trong (<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

LLaMA、LLaMA 2、LLaMA 3、Mistral 和多数现代 LLM sử dụng RMSNorm 替代 LayerNorm── trên quy mô hàng tỷ参数、 hàng tỷ từ, tiết kiệm 10% 意义重大──

### 归一化对比 (Normalisation Comparison)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### Sử dụng dữ liệu tăng cường để thực hiện chính则化 (Dữ liệu tăng cường như quy định)

Không sửa đổi mô hình, mà thay đổi dữ liệu.

- 图像:随机剪切转转转转色动随机遮 (随机剪切转转转转转色动随机遮)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频: thời gian kéo dài 音高偏移 添加噪音

效果 giống như chính thức hóa: tăng kích thước hiệu quả của tập hợp tập luyện, làm cho mô hình khó hơn để nhớ mô hình cụ thể.

### 早停(Hãy dừng lại sớm)

Cách đơn giản nhất: Thiết bị mất kiểm tra bắt đầu tăng lên khi ngừng đào tạo, thời gian này mô hình chưa được phù hợp. Trong thực tế, mỗi vòng theo dõi mất kiểm tra, lưu trữ mô hình tốt nhất,并 tiếp tục đào tạo một kiên nhẫn (Tình kiên nhẫn)  cửa sổ, thường là 5-20 vòng.

### 何时使用什么方法(Khi nào áp dụng Điều gì)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(Construit It)

### 步骤 1:随机失活,训练与评估模式(Bước 1: Trượt (Train và Eval Mode))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2: L2 权重衰减(Bước 2: L2 Khối giảm cân)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(Step 3: Batch Normalization)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: Lớp归一化(Step 4: Lớp bình thường hóa)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(Step 5: RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### 步骤 6: có sự tập luyện không hợp lệ đối với 步骤 6: tập luyện với và không có quy định)

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用( Sử dụng nó)

PyTorch sẽ cung cấp phương pháp hợp nhất và hợp lệ hóa cho các mô-đun:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`- `model.eval()`切换至关重要──它 mở hoặc đóng khi mất hoạt động,并告诉BatchNorm sử dụng số lượng hoặc số lượng di động──推理前忘记`model.eval()`là một trong những sai lầm phổ biến nhất trong việc học sâu:随机失活仍然有效,BatchNorm vẫn sử dụng số lượng nhỏ, tỷ lệ xác định thử nghiệm sẽ theo động tác.

Các mô hình của máy biến đổi khác nhau:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

Sử dụng LayerNorm thay vì BatchNorm,随机失活为p=0.1而非p=0.5──这些是变压器的默认配置──

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-regularization-advisor.md`: Chẩn đoán quá chuẩn bị và đề xuất phù hợp đúng quy tắc chiến lược lời khuyên

## 练习(Các bài tập)

1. Vì vậy, các phương pháp này được sử dụng để tạo ra các mô hình không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian không gian

2. Để chuẩn bị các loại hình khác nhau, bạn có thể sử dụng các loại hình khác nhau để phân tích các loại hình khác nhau.

3. Trong các tập dữ liệu hình tròn, các lớp ẩn của mạng và các hàm kích hoạt được thêm vào BatchNorm 层.

4. 实现早停: mỗi vòng theo dõi thử nghiệm mất mát, lưu giữ trọng lượng tốt nhất, liên tục 20 vòng thử nghiệm mất mát không cải thiện ngay lập tức dừng lại.

5. Trong 4 tầng chứ không chỉ là 2 tầng trong mạng, LayerNorm và RMSNorm, sử dụng cùng trọng lượng khởi đầu.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(Vì tiếp tục đọc)

- Srivastava 等,随机失活:防止神经网络过拟合的简单方法(Dropout: Một cách đơn giản để ngăn chặn các mạng thần kinh khỏi quá phù hợp)(2014):Dropout 原始论文,包含集成解释和大量实验
- Ioffe và Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift) (2015):提出BatchNorm 及其训练过程,是引用最多的深度学习论文之一
- Zhang và Sennrich,均方根层归一化(Root Mean Square Layer Normalization)(2019): chỉ ra RMSNorm 以更少计算匹配 LayerNorm 准确率, đã được LLaMA 和 Mistral 采用
- Zhang 等, hiểu sâu học cần phải suy nghĩ lại về khái quát hóa (                                                                                                                                                                                                                                                      
