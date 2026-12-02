# 激活函数(Tác dụng kích hoạt)

> Không có không dây, mạng 100 tầng cũng chỉ là một khối lượng nhân của một gói phức tạp.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现 Sigmoid、tanh、ReLU、Leaky ReLU、GELU、Swish、Softmax  và số dẫn
- 测采采用不同激活函数的 10层以上网络中的激活值幅度,诊断梯度消失 () 问题
- 检测 ReLU 网络中的死亡神经元(Dead Neuron), giải thích GELU 为什么能避免这种失效模式
- Để cho định cấu trúc ((Transformer、CNN、RNN、输出层) chọn đúng hàm kích hoạt

## 问题(Vấn đề)

堆叠两个线性变换:$y = W_2(W_1 x + b_1) + b_2$     $y = W_2 W_1 x + W_2 b_1 + b_2$, cũng vậy$y = Ax + c$, vẫn là một thay đổi tuyến tính. Bất kể bao nhiêu lớp tuyến tính được xếp chồng lên, kết quả sẽ bị giảm thành một khối lượng nhân số.

Đây không chỉ là một câu hỏi lý thuyết. Nó có nghĩa là mạng lưới đường thẳng sâu không thể học được XOR, không thể phân loại các tập dữ liệu xoắn ốc, không thể nhận ra khuôn mặt người. Không có hàm hoạt động, độ sâu chỉ là giả thuyết.

n hiệu ứng hàm phá vỡ mối quan hệ tuyến tính. Nó thông qua các hàm không tuyến tính thay đổi các cấp đầu ra, để mạng có thể 曲 quyết định biên giới, gần gần bất kỳ hàm, thực sự tiến hành học tập. Nhưng chọn lỗi hoạt động hàm sẽ làm cho độ biến mất đến zero.

## 概念(The Concept)

### Tại sao cần không线性 ( Tại sao không tuyến tính là cần thiết)

矩阵乘法具有可组合性──向量先乘矩阵 $A$Đổi lại$B$, giá bằng gấp$AB$ Điều này có nghĩa là đống lên mười lớp đường dẫn, về mặt toán học bằng với một lớp đường dẫn có một矩阵 lớn. Tất cả các tham số và độ sâu này đều là trắng.

证明如下──线性层计算 $f(x) = Wx + b$❖ 堆叠两层:

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

代入:

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

 vẫn chỉ có một tầng                                                                                                                                                                                                                                                            $g()$- Có thể là:

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

现在代进后不能合并──$W_2 g(W_1 x + b_1) + b_2$Không thể đơn giản hóa thành một thay đổi tuyến tính đơn lẻ. Vì vậy, mạng có thể biểu thị hàm không tuyến tính, mỗi lần tăng một lớp của hàm kích hoạt, sẽ tăng khả năng biểu hiện.

### S 形函数(Sigmoid)

Cần được sử dụng trong các hệ thống điện tử.

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)。平滑、可微, sẽ được mô tả bằng các số thực tế tương tự như tỷ lệ tỷ lệ.

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

Số lượng dẫn$x = 0$时 đạt giá trị tối đa 0.25──反向传播中梯度会逐层相乘──十层 Sigmoid nghĩa là 梯度连续十次乘以最大0.25 的数:

```math
0.25^{10} = 0.000000953674
```

Kết quả không đến một triệu tín hiệu ban đầu. Đây là vấn đề biến mất thang. Lầu cấp đầu trở nên quá nhỏ, trọng lượng gần như không được cập nhật.

Một vấn đề khác là Sigmoid 输出始终为正(0 đến 1), có nghĩa là các thang của các trọng lượng đều luôn cùng số, dẫn đến thang giảm khi đi ra khỏi đường cong hình .

### 双曲正切(Tanh)

以零为中心的Sigmoid 版本──

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, do đó loại bỏ vấn đề về đường cong hình ──

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

Số lượng lớn nhất$x = 0$时为1.0,是Sigmoid's四倍――但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零――十层仍将压缩梯度,只是程度较轻――

### ReLU:突破(ReLU: Sự đột phá)

修正线性单元(Rectified Linear Unit,ReLU) ――Nair 和 Hinton 于 2010年将它推广到深度学习中(函数本身可追溯到福岛 1969年的工作), nó đã thay đổi mọi thứ──

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$✿导数 rất đơn giản:

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

Đối với các đầu vào chính xác, không xảy ra độ biến mất. Tầng chính xác là 1, chuyển tiếp trực tiếp sang sau.

Nhưng có một mô hình thất bại: thần kinh chết. Nếu một số thần kinh tăng tải vào luôn luôn là tiêu cực (từ khi có sự khởi đầu trọng lượng lớn hơn hoặc không phù hợp), đầu ra luôn là không, thang độ luôn là không, cũng sẽ không bao giờ được cập nhật. Nó đã chết vĩnh viễn.

### 泄漏修正线性单元(Leaky ReLU)

Cách đơn giản nhất để giải quyết thần kinh tử vong.

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

Trong số đó $\alpha$là một số thường nhỏ, thường là 0.01──nửa trục tiêu có một độ nghiêng nhỏ thay vì không, do đó thần kinh tử vong vẫn có thể nhận được tín hiệu và phục hồi gradient──

### GELU:现代默认选择 (GELU: Sự cố hiện đại)

高斯误差线性单元(Gaussian Error Linear Unit, GELU), được đề xuất bởi Hendrycks 和 Gimpel vào năm 2016, là hàm kích hoạt cố định của BERT、GPT 和大多数现代 Transformer。

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

Trong số đó $\Phi(x)$Đây là hàm phân phối tích lũy của quy trình phân phối chuẩn (standard normal distribution)

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU 处平滑,允许小负值(ReLU 则将负值硬截断为零), còn có lý giải xác suất: theo mỗi đầu vào trong phân bố cao斯, khả năng của nó được tăng lên.

### Swish / Sigmoid 线性单元(Swish / SiLU)

Ramachandran 等人 đã tìm thấy chức năng tự kiểm soát tự động trong năm 2017 thông qua tự tìm kiếm.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

Sự biểu hiện chính thức của Swish là:$x \cdot \text{sigmoid}(x)$❖ Google tìm kiếm tự động kích hoạt hàm không gian để tìm thấy nó, đó là để tạo ra các thành phần của mạng lưới thần kinh.

Như GELU, nó đơn giản, không đơn giản,并允许小负值──区别很细微:Swish dùng Sigmoid 门控,GELU dùng高斯 CDF── thực tế giữa hai hiệu suất gần như giống nhau──Swish dùng EfficientNet 和部分视觉模型,GELU则主导语言模型──

### Softmax:输出激活(Softmax: Tăng năng lượng)

Softmax không được sử dụng cho các lớp ẩn. Nó sẽ được chuyển đổi thành phân bố tỷ lệ.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

Mỗi đầu ra đều nằm giữa 0 và 1, tất cả các đầu ra đều là 1, vì vậy nó là hầu hết các loại hàm kích hoạt cuối cùng tiêu chuẩn. Logit có khả năng đạt được tỷ lệ cao nhất, nhưng không giống với argmax, Softmax có thể nhỏ, và giữ lại thông tin tương đối đáng tin cậy.

### 形形对比 (Tương tự hình)

```mermaid
graph LR
    subgraph "激活函数（Activation Functions）"
        S["Sigmoid<br/>范围：(0,1)<br/>两端饱和"]
        T["Tanh<br/>范围：(-1,1)<br/>以零为中心"]
        R["ReLU<br/>范围：[0,inf)<br/>神经元死亡"]
        G["GELU<br/>范围：~(-0.17,inf)<br/>平滑门控"]
    end
    S -->|"梯度消失"| Problem["深层网络<br/>无法训练"]
    T -->|"程度较轻但<br/>仍会消失"| Problem
    R -->|"x > 0 时<br/>梯度 = 1"| Solution["深层网络<br/>训练快速"]
    G -->|"处处平滑的<br/>梯度"| Solution
```

### 梯度流对比 (Giao dịch dòng chảy cấp độ)

```mermaid
graph TD
    Input["输入信号"] --> L1["第 1 层"]
    L1 --> L5["第 5 层"]
    L5 --> L10["第 10 层"]
    L10 --> Output["输出"]

    subgraph "第 1 层的梯度"
        SigGrad["Sigmoid: ~0.000001"]
        TanhGrad["Tanh: ~0.001"]
        ReluGrad["ReLU: ~1.0"]
        GeluGrad["GELU: ~0.8"]
    end
```

### 何時选择哪种激活 (Điều gì kích hoạt Khi nào)

```mermaid
flowchart TD
    Start["你在构建什么？"] --> Hidden{"隐藏层<br/>还是输出层？"}

    Hidden -->|"隐藏层"| Arch{"架构？"}
    Hidden -->|"输出层"| Task{"任务类型？"}

    Arch -->|"Transformer / 自然语言处理（NLP）"| GELU["使用 GELU"]
    Arch -->|"卷积神经网络（CNN）/ 视觉"| ReLU["使用 ReLU 或 Swish"]
    Arch -->|"循环神经网络（RNN）/ 长短期记忆（LSTM）"| Tanh["使用 Tanh"]
    Arch -->|"简单多层感知机（MLP）"| ReLU2["使用 ReLU"]

    Task -->|"二元分类"| Sigmoid["使用 Sigmoid"]
    Task -->|"多分类"| Softmax["使用 Softmax"]
    Task -->|"回归"| Linear["使用线性输出（无激活）"]
```

```figure
softmax-temperature
```

## 动手实现(Construit It)

### 步骤 1: thực hiện tất cả các hàm kích hoạt và các số导数(Bước 1: Thực hiện tất cả các chức năng kích hoạt với các phái sinh)

Mỗi hàm nhận được một floating point và trở lại một floating point.

```python
import math

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def sigmoid_derivative(x):
    s = sigmoid(x)
    return s * (1 - s)

def tanh_act(x):
    return math.tanh(x)

def tanh_derivative(x):
    t = math.tanh(x)
    return 1 - t * t

def relu(x):
    return max(0.0, x)

def relu_derivative(x):
    return 1.0 if x > 0 else 0.0

def leaky_relu(x, alpha=0.01):
    return x if x > 0 else alpha * x

def leaky_relu_derivative(x, alpha=0.01):
    return 1.0 if x > 0 else alpha

def gelu(x):
    return 0.5 * x * (1 + math.tanh(math.sqrt(2 / math.pi) * (x + 0.044715 * x ** 3)))

def gelu_derivative(x):
    phi = 0.5 * (1 + math.erf(x / math.sqrt(2)))
    pdf = math.exp(-0.5 * x * x) / math.sqrt(2 * math.pi)
    return phi + x * pdf

def swish(x):
    return x * sigmoid(x)

def swish_derivative(x):
    s = sigmoid(x)
    return s + x * s * (1 - s)

def softmax(xs):
    max_x = max(xs)
    exps = [math.exp(x - max_x) for x in xs]
    total = sum(exps)
    return [e / total for e in exps]
```

### 步骤 2:可视化梯度消失的位置(Bước 2: Hình ảnh nơi các gradient chết)

Trong -5 đến 5  trung bình lấy 100 điểm tính toán gradient. Bác in văn bản trực tiếp hình, hiển thị gradient của mỗi hàm kích hoạt ở những vị trí gần như không.

```python
def gradient_scan(name, derivative_fn, start=-5, end=5, n=100):
    step = (end - start) / n
    near_zero = 0
    healthy = 0
    for i in range(n):
        x = start + i * step
        g = derivative_fn(x)
        if abs(g) < 0.01:
            near_zero += 1
        else:
            healthy += 1
    pct_dead = near_zero / n * 100
    print(f"{name:15s}: {healthy:3d} healthy, {near_zero:3d} near-zero ({pct_dead:.0f}% dead zone)")

gradient_scan("Sigmoid", sigmoid_derivative)
gradient_scan("Tanh", tanh_derivative)
gradient_scan("ReLU", relu_derivative)
gradient_scan("Leaky ReLU", leaky_relu_derivative)
gradient_scan("GELU", gelu_derivative)
gradient_scan("Swish", swish_derivative)
```

### 步骤 3:梯度消失实验(Step 3: Phương pháp biến mất của thí nghiệm)

分别使用Sigmoid 和 ReLU,让信号前向通过N 层, đo biến đổi kích hoạt giá trị幅度.

```python
import random

def vanishing_gradient_experiment(activation_fn, name, n_layers=10, n_inputs=5):
    random.seed(42)
    values = [random.gauss(0, 1) for _ in range(n_inputs)]

    print(f"\n{name} through {n_layers} layers:")
    for layer in range(n_layers):
        weights = [random.gauss(0, 1) for _ in range(n_inputs)]
        z = sum(w * v for w, v in zip(weights, values))
        activated = activation_fn(z)
        magnitude = abs(activated)
        bar = "#" * int(magnitude * 20)
        print(f"  Layer {layer+1:2d}: magnitude = {magnitude:.6f} {bar}")
        values = [activated] * n_inputs

vanishing_gradient_experiment(sigmoid, "Sigmoid")
vanishing_gradient_experiment(relu, "ReLU")
vanishing_gradient_experiment(gelu, "GELU")
```

### 步骤 4: Death Neuron检测器 (Phát 4: Kích thước Neuron chết)

创建 ReLU 网络,传进随机输入,统计 có bao nhiêu thần kinh chưa bao giờ hoạt động.

```python
def dead_neuron_detector(n_inputs=5, hidden_size=20, n_samples=1000):
    random.seed(0)
    weights = [[random.gauss(0, 1) for _ in range(n_inputs)] for _ in range(hidden_size)]
    biases = [random.gauss(0, 1) for _ in range(hidden_size)]

    fire_counts = [0] * hidden_size

    for _ in range(n_samples):
        inputs = [random.gauss(0, 1) for _ in range(n_inputs)]
        for neuron_idx in range(hidden_size):
            z = sum(w * x for w, x in zip(weights[neuron_idx], inputs)) + biases[neuron_idx]
            if relu(z) > 0:
                fire_counts[neuron_idx] += 1

    dead = sum(1 for c in fire_counts if c == 0)
    rarely_fire = sum(1 for c in fire_counts if 0 < c < n_samples * 0.05)
    healthy = hidden_size - dead - rarely_fire

    print(f"\nDead Neuron Report ({hidden_size} neurons, {n_samples} samples):")
    print(f"  Dead (never fired):     {dead}")
    print(f"  Barely alive (<5%):     {rarely_fire}")
    print(f"  Healthy:                {healthy}")
    print(f"  Dead neuron rate:       {dead/hidden_size*100:.1f}%")

    for i, c in enumerate(fire_counts):
        status = "DEAD" if c == 0 else "WEAK" if c < n_samples * 0.05 else "OK"
        bar = "#" * (c * 40 // n_samples)
        print(f"  Neuron {i:2d}: {c:4d}/{n_samples} fires [{status:4s}] {bar}")

dead_neuron_detector()
```

### 步骤 5: huấn luyện đối với,Sigmoid、ReLU và GELU(Step 5: huấn luyện so sánh -- Sigmoid vs ReLU vs GELU)

Sử dụng ba chức năng kích hoạt khác nhau, tập trung trên tập dữ liệu hình tròn cùng một mạng hai tầng.

```python
def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class ActivationNetwork:
    def __init__(self, activation_fn, activation_deriv, hidden_size=8, lr=0.1):
        random.seed(0)
        self.act = activation_fn
        self.act_d = activation_deriv
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(self.act(z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        error = self.out - target
        d_out = error * self.out * (1 - self.out)

        for i in range(self.hidden_size):
            d_h = d_out * self.w2[i] * self.act_d(self.z1[i])
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += (pred - y) ** 2
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append(avg_loss)
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses


data = make_circle_data()

configs = [
    ("Sigmoid", sigmoid, sigmoid_derivative),
    ("ReLU", relu, relu_derivative),
    ("GELU", gelu, gelu_derivative),
]

results = {}
for name, act_fn, act_d_fn in configs:
    print(f"\n=== Training with {name} ===")
    net = ActivationNetwork(act_fn, act_d_fn, hidden_size=8, lr=0.1)
    losses = net.train(data, epochs=200)
    results[name] = losses

print("\n=== Final Loss Comparison ===")
for name, losses in results.items():
    print(f"  {name:10s}: start={losses[0]:.4f} -> end={losses[-1]:.4f} (improvement: {(1 - losses[-1]/losses[0])*100:.1f}%)")
```

## 实际应用( Sử dụng nó)

PyTorch cho tất cả các hoạt động trên cung cấp hai dạng hàm và mô-đun:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

x = torch.randn(4, 10)

relu_out = F.relu(x)
gelu_out = F.gelu(x)
sigmoid_out = torch.sigmoid(x)
swish_out = F.silu(x)

logits = torch.randn(4, 5)
probs = F.softmax(logits, dim=1)

model = nn.Sequential(
    nn.Linear(10, 64),
    nn.GELU(),
    nn.Linear(64, 32),
    nn.GELU(),
    nn.Linear(32, 5),
)
```

Transformer 隐藏层用 GELU,CNN 隐藏层用 ReLU,分类输出层用 Softmax,归归输出层不用激活函数(线性),概率输出层用 Sigmoid──就这些──从这些默认选择开始,有证据时才修改──

RNN và LSTM trong trạng thái ẩn sử dụng tanh,门控用Sigmoid; nhưng ngày nay từ thời điểm xây dựng mô hình, bạn sẽ không sử dụng RNN.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-activation-selector.md`: có thể sử dụng gợi ý từ, giúp bạn chọn tùy chỉnh tùy chỉnh cấu trúc

## 练习(Các bài tập)

1. 实现参数化 ReLU(Parametric ReLU,PReLU),让负半轴斜率 $\alpha$成为可学习参数── trên tập hợp dữ liệu hình tròn,并与固定斜率的Leaky ReLU比较──

2. Để biến mất độ thử nghiệm từ 10 tầng biến thành 50 tầng. Chụp hình ảnh Sigmoid, Thanh, ReLU, GELU ở độ rộng của từng tầng.

3. 实现指数线性单元(Đơn vị tuyến tính theo hàm, ELU):$x \gt 0$时 $\text{elu}(x) = x$- Tôi không biết.$x \le 0$时为 $\alpha (e^x - 1)$❖ Tương đương với tỷ lệ thần kinh tử vong của ReLU trên cùng một mạng.

4. 梯度健康监测器运行期间建设训练: mỗi vòng tính toán độ cao độ trung bình của từng tầng.

5.  sửa đổi tập luyện so với thí nghiệm, sử dụng tập hợp dữ liệu XOR của lớp 01 thay thế tập hợp dữ liệu hình tròn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 激活函数（Activation Function） | “非线性部分” | 应用于每个神经元输出的函数，打破线性关系，使网络能够学习非线性映射 |
| 梯度消失（Vanishing Gradient） | “深层网络里的梯度消失了” | 激活函数导数小于 1 时，梯度逐层指数级缩小，导致早期层无法训练 |
| 梯度爆炸（Exploding Gradient） | “梯度炸了” | 有效乘数超过 1 时，梯度逐层指数级增长，导致训练不稳定 |
| 死亡神经元（Dead Neuron） | “停止学习的神经元” | 输入永久为负的 ReLU 神经元，输出与梯度均为零 |
| S 形函数（Sigmoid） | “把值压到 0-1” | 逻辑函数 $1/(1+e^{-x})$，具有历史意义，但会导致深层网络梯度消失 |
| 修正线性单元（ReLU） | “把负数截为零” | $\max(0, x)$，通过保留梯度幅度让深度学习变得实用的激活函数 |
| 高斯误差线性单元（GELU） | “Transformer 的激活函数” | 按输入为正的概率对其加权的平滑激活函数 |
| 自门控激活 / Sigmoid 线性单元（Swish/SiLU） | “自门控 ReLU” | $x \cdot \text{sigmoid}(x)$，通过自动搜索发现，用于 EfficientNet |
| 归一化指数函数（Softmax） | “把分数变成概率” | 将 Logit 向量归一化为概率分布，每个值在 (0,1) 内且总和为 1 |
| 泄漏修正线性单元（Leaky ReLU） | “不会死亡的 ReLU” | $\max(\alpha x, x)$，$\alpha$ 是小值（0.01），通过允许小的负向梯度防止神经元死亡 |
| 饱和（Saturation） | “Sigmoid 平坦的部分” | 激活函数导数接近零的区域，会阻断梯度流 |
| 未归一化分数（Logit） | “Softmax 前的原始分数” | 应用 Softmax 或 Sigmoid 之前，最后一层的未归一化输出 |

## 延伸阅读(Vì tiếp tục đọc)

- Nair 与 Hinton,修正线性单元改进受限玻尔兹曼机(Tích chỉnh đơn vị tuyến tính cải thiện Máy Boltzmann bị hạn chế)(2010): giới thiệu ReLU、让深层网络能够训练的论文
- Hendrycks và Gimpel,高斯误差线性单元(Gaussian Error Linear Units (GELU))(2016): được đưa ra sau đó trở thành Transformer 默认选择的激活函数
- Ramachandran 等,搜索激活函数(Searching for Activation Functions)(2017): thông qua tự động tìm kiếm tìm thấy Swish, hiển thị激活函数设计可以自动化
- Glorot 与 Bengio,理解深度前神经网络的训练困难(Trang hiểu sự khó khăn của việc đào tạo các mạng lưới thần kinh cấp dữ liệu sâu)(2010):诊断梯度消失/爆炸并提出 Xavier 初始化的论文
- Anh tốt, Benguio, Courville, 深度学习, 第 6.3 章https://www.deeplearningbook.org/): Báo cáo nghiêm ngặt về các đơn vị ẩn và chức năng kích hoạt
