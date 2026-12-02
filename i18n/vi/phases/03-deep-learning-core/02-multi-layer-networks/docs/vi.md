# 多层网络与前向传播(Multi-Layer Networks và Forward Pass)

> Một thần kinh vẽ một đường thẳng.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零 cấu trúc chứa Layer và Network 类型 của nhiều tầng mạng, thực hiện hoàn chỉnh trước hướng truyền tải
-  truy cập các tầng của mạng, kích thước mô hình, nhận dạng hình dạng không phù hợp vấn đề
- 解释堆叠非线性激活如何使网络学会曲的决策边界(Quyết định Biên giới)
- Sử dụng động điều chỉnh Sigmoid 权重的 2-2-1 架构解决 XOR 问题

## 问题(Vấn đề)

Một bộ não chỉ có thể vẽ đường, chỉ đơn giản: trong dữ liệu vẽ một đường thẳng. Các vấn đề thực tế trong AI, bao gồm nhận dạng hình ảnh, hiểu ngôn ngữ và chơi cờ, đều cần đường cong.

Năm 1969, Minsky và Papert chứng minh tính chết người của giới hạn này: mạng đơn tầng không thể học XOR── không phải là khó học, nhưng trên toán học là không thể──XOR giá trị thực sẽ được phân loại thành [0,1] và [1,0], sẽ được phân loại thành [0,0] và [1,1], không có một条直线能将它们分开──

Điều này khiến cho việc tài trợ nghiên cứu mạng thần kinh bị gián đoạn trong hơn 10 năm. Trong những năm sau, phương pháp giải quyết rất rõ ràng: không chỉ sử dụng một lớp, mà còn tích tụ các bộ não thành nhiều lớp.

Đây là một mạng đa tầng, nó là nền tảng của mô hình học tập sâu về môi trường sản xuất hiện nay.

## 概念(The Concept)

### 网络层:输入、隐藏、输出(Layer: Input, Hidden, Output)

Mạng đa tầng bao gồm ba loại:

**输入层（Input Layer）**Đặt nghĩa là không tính đến một tầng thực tế. Nó lưu trữ dữ liệu nguyên thủy, hai đặc điểm đối với hai nút nhập, không được tính toán.

**隐藏层（Hidden Layers）**: thực tế được tính toán ở nơi. Mỗi bộ thần kinh nhận được toàn bộ đầu ra, áp dụng trọng lượng và vị trí, tái sẽ kết quả truyền vào hàm kích hoạt.

**输出层（Output Layer）**: Giả lời cuối cùng.

```mermaid
graph LR
    subgraph Input["输入层（Input Layer）"]
        x1["x1"]
        x2["x2"]
    end
    subgraph Hidden["隐藏层（Hidden Layer，3 个神经元）"]
        h1["h1"]
        h2["h2"]
        h3["h3"]
    end
    subgraph Output["输出层（Output Layer）"]
        y["y"]
    end
    x1 --> h1
    x1 --> h2
    x1 --> h3
    x2 --> h1
    x2 --> h2
    x2 --> h3
    h1 --> y
    h2 --> y
    h3 --> y
```

Đây là một mạng 2-3-1: hai đầu vào, ba thần kinh ẩn, một đầu ra. Mỗi liên kết có quyền, mỗi thần kinh không có đầu vào.

Mỗi tầng tạo ra một khối lượng số, được gọi là trạng thái ẩn (Hidden State) ⋅ đối với văn bản, trạng thái ẩn tăng kích thước, sẽ được mã hóa thành 768 chữ số để nắm bắt ngữ nghĩa; đối với hình ảnh, sẽ giảm kích thước, sẽ có hàng triệu hình ảnh bị nén thành thể hiện có thể xử lý ⋅ học kết quả được thể hiện hiện trong trạng thái ẩn ⋅

### 神经元与激活(Nơ ron và kích hoạt)

Mỗi bộ não làm ba điều:

1. Mỗi đầu vào sẽ được nhân hóa để đối phó với trọng lượng
2. Đối với tất cả các số lượng yêu cầu và biến cộng trên vị trí
3. 将结果传入 kích hoạt hàm

目前使用 Sigmoid 激活函数:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

Sigmoid sẽ thu nhỏ số lượng tùy chọn xuống (0, 1) 区间── lớn hơn chính nhập tạo ra xuất hiện gần 1, lớn hơn âm nhập tạo ra xuất hiện gần 0, 0 chiếu lên 0.5── đây là đường cong cong trơn tạo cho việc học: khác với các bước cứng của cảm nhận máy, Sigmoid 处处有梯度 (gradient)──

### 前向传播:数据如何流动(Forward Pass: How Data Flow)

Trước hướng truyền sẽ nhập dữ liệu từng tầng qua mạng, cho đến khi输出.

```mermaid
graph TD
    X["输入：[x1, x2]"] --> WH["乘以权重矩阵 W1 (2x3)"]
    WH --> BH["加上偏置向量 b1 (3,)"]
    BH --> AH["对每个元素应用 Sigmoid"]
    AH --> H["隐藏层输出：[h1, h2, h3]"]
    H --> WO["乘以权重矩阵 W2 (3x1)"]
    WO --> BO["加上偏置向量 b2 (1,)"]
    BO --> AO["应用 Sigmoid"]
    AO --> Y["输出：y"]
```

Mỗi cấp độ sẽ thực hiện ba hoạt động:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

Một lớp đầu ra trở thành một lớp đầu ra dưới, đó là toàn bộ quá trình truyền tải về phía trước.

### 矩阵维度(Matrix Dimensions)

追踪维度 là kỹ năng điều tra quan trọng nhất trong học sâu.

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

Quy tắc là:第 $k$层的权重矩阵 $W$ hình dạng: (neurons_in_layer_k, neurons_in_layer_k_minus_1)  đi đối với phải trước tầng,列对应上一层── hình dạng đối không trên,就说明存在错误──

### 通用逼近定理(Tình lý thuyết tiếp cận phổ quát)

Năm 1989, George Cybenko chứng minh một kết luận quan trọng: có một tầng ẩn duy nhất và đủ nhiều mạng lưới thần kinh, có thể theo độ chính xác cần thiết gần bất kỳ hàm liên tục nào.

Điều này không có nghĩa là một tầng ẩn đơn luôn là tốt nhất, chỉ chỉ cho thấy cấu trúc có khả năng này về lý thuyết. Trong thực tế, mạng sâu hơn (đối với các tầng nhiều hơn, mỗi tầng thần kinh ít hơn) học tổng số các yếu tố cần thiết cho cùng một chức năng, ít hơn so với mạng thẳm và rộng.

Về cơ bản, mỗi bộ thần kinh trong lớp ẩn học một 凸起或特征── sẽ có đủ nhiều 凸起放在合适位置,就能接近任意平滑曲线── càng nhiều bộ thần kinh, 凸起越多,接近效果越好──

```mermaid
graph LR
    subgraph FewNeurons["4 个隐藏神经元"]
        A["粗略逼近"]
    end
    subgraph MoreNeurons["16 个隐藏神经元"]
        B["较精确逼近"]
    end
    subgraph ManyNeurons["64 个隐藏神经元"]
        C["接近完美拟合"]
    end
    FewNeurons --> MoreNeurons --> ManyNeurons
```

### 可组合性(Sự hòa hợp)

神经网络可以组合:堆叠、串联,也可以并行运行──Whisper 使用编码器(Encoder) 网络处理音频,再用独立的解码器(Decoder) 网络生成文本──现代大语言模型──LLM) 仅使用解码器,BERT 仅使用编码器,T5 同时使用编码器和编码器──架构选择决定模型能做什么──

```figure
mlp-forward
```

## 动手实现(Construit It)

Sử dụng Python, không cần numpy.

### 步骤 1: Sigmoid 激活(Step 1: Sigmoid Activation)

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

Đặt giới hạn số lượng ở [-500, 500] có thể ngăn chặn tràn.`math.exp(500)` Rất lớn nhưng hạn chế,`math.exp(1000)`则是无穷大.

### 步骤 2:Layer 类(Step 2: Layer Class)

Trong suốt quá trình học sâu, các tính toán quan trọng nhất là矩阵乘法 (Matrix Multiplication) ⋅ mỗi tầng ⋅ mỗi chú ý đầu (Attention Head) ⋅ mỗi lần chuyển hướng truyền, tầng dưới là矩阵乘法⋅线性层接收输入向量,乘权重矩阵,再加偏置向量:$y = Wx + b$Chỉ có phương trình này chiếm 90% số lượng điện toán của mạng lưới thần kinh.

Một lớp lưu một khối trọng lực và một khối chuyển hướng, tiếp theo  phương pháp nhận khối lượng nhập, quay lại sau khi kích hoạt.

```python
class Layer:
    def __init__(self, n_inputs, n_neurons, weights=None, biases=None):
        if weights is not None:
            self.weights = weights
        else:
            import random
            self.weights = [
                [random.uniform(-1, 1) for _ in range(n_inputs)]
                for _ in range(n_neurons)
            ]
        if biases is not None:
            self.biases = biases
        else:
            self.biases = [0.0] * n_neurons

    def forward(self, inputs):
        self.last_input = inputs
        self.last_output = []
        for neuron_idx in range(len(self.weights)):
            z = sum(
                w * x for w, x in zip(self.weights[neuron_idx], inputs)
            )
            z += self.biases[neuron_idx]
            self.last_output.append(sigmoid(z))
        return self.last_output
```

权重矩阵的形状为 (n_neurons, n_input) ―― mỗi行是一个神经对应全部输入的权重──前进 方法遍历神经,计算加权和与偏置,应用Sigmoid,然后收集结果──

### 步骤 3: Mạng 类(Bước 3: Tầng Mạng)

网络就是层的列表──前向传播将它们链上:第 $k$层的输出传入第 $k+1$层――

```python
class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, inputs):
        current = inputs
        for layer in self.layers:
            current = layer.forward(current)
        return current
```

Đó là toàn bộ phương pháp truyền tải, chỉ cần bốn dòng logic.

### 步骤 4: dùng tay调权重解决 XOR(Step 4: XOR với trọng lượng được chỉnh bằng tay)

Trong bài học thứ 1, chúng tôi kết hợp OR、NAND 和 AND 感知机 giải quyết XOR。 hiện nay sử dụng Layer 和 Network 类 để hoàn thành cùng một vấn đề。2-2-1 架构 chứa hai input、 hai ẩn neuron và một output。

```python
hidden = Layer(
    n_inputs=2,
    n_neurons=2,
    weights=[[20.0, 20.0], [-20.0, -20.0]],
    biases=[-10.0, 30.0],
)

output = Layer(
    n_inputs=2,
    n_neurons=1,
    weights=[[20.0, 20.0]],
    biases=[-30.0],
)

xor_net = Network([hidden, output])

xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

for inputs, expected in xor_data:
    result = xor_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    print(f"  {inputs} -> {result[0]:.6f} (rounded: {predicted}, expected: {expected})")
```

Ưu trọng lớn hơn (20, -20) để sử dụng Sigmoid biểu hiện như hàm nhảy giai đoạn。 thứ nhất ẩn thần kinh gần như OR, thứ hai gần như NAND,输出 thần kinh đối với hai thực hiện và, do đó nhận được XOR。

### 步骤 5:圆内外分类(Step 5: Đánh phân vòng)

Thử thách khó hơn: đánh giá hai chiều điểm nằm ở trung tâm điểm gốc, bán kính là 0,5 trong vòng tròn hay bên ngoài vòng tròn.

```python
import random
import math

random.seed(42)

data = []
for _ in range(200):
    x = random.uniform(-1, 1)
    y = random.uniform(-1, 1)
    label = 1 if (x * x + y * y) < 0.25 else 0
    data.append(([x, y], label))

circle_net = Network([
    Layer(n_inputs=2, n_neurons=8),
    Layer(n_inputs=8, n_neurons=1),
])
```

Sử dụng quyền lực theo thời gian, hiệu quả phân loại của mạng không tốt, nhưng truyền tải trước vẫn có thể hoạt động.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

随机权重的准确率很差,往往还不如一律猜多数类──经过训练 (第3 课), cũng bao gồm 8 cấu trúc thần kinh ẩn sẽ vẽ ra một đường cong biên giới, phân chia vòng trong và vòng ngoài.

## 实际应用( Sử dụng nó)

PyTorch dùng 4 dòng để hoàn thành tất cả các chức năng:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 8),
    nn.Sigmoid(),
    nn.Linear(8, 1),
    nn.Sigmoid(),
)

x = torch.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
output = model(x)
print(output)
```

`nn.Linear(2, 8)`Đối với lớp của bạn 类:权重矩阵形状为 (8, 2),偏置向量形状为 (8,) ⋅`nn.Sigmoid()`Đối với mỗi yếu tố ứng dụng của bạn 函数 Sigmoid.`nn.Sequential`Đối với mạng của bạn, theo thứ tự liên kết với từng tầng.

Sự khác biệt nằm ở tốc độ và quy mô. PyTorch có thể chạy trên GPU, xử lý hàng triệu mẫu, và tự động tính toán độ cần thiết để truyền ngược chiều.

## 交付成果(Ship It)

本课产出一个设计网络架构的可复用提示词:

- `outputs/prompt-network-architect.md`

Đối với các vấn đề cụ thể cần quyết định số lượng các tầng, số lượng các tầng thần kinh và chức năng kích hoạt, bạn có thể sử dụng nó.

## 练习(Các bài tập)

1. 构建一个 2-4-2-1 网络(两个隐藏层), sử dụng quyền tự trọng đối với XOR 数据执行前向传播──打印中间隐藏层的输出,观察表示在每个层如何变化──

2. Để phân loại các khối trong và ngoài, kích thước của các lớp ẩn từ 8 chuyển thành 2, chuyển thành 32, mỗi lần sử dụng quyền tải tự động chuyển tiếp truyền đi.

3. 为 mạng 类实现`count_parameters`Phương pháp, trả lại được tập thể lực và vị trí tổng số. Trong 784-256-128-10 网络(经典 MNIST 架构) trên bài kiểm tra, nó có bao nhiêu tham số?

4. 实现 3-4-4-2 网络的前向传播──输入 RGB 颜值(归结到0-1),观察两个输出──这是一个简单的二类颜色分类器架构──

5. 用漏阶跃(Leaky Step)  hàm thay thế Sigmoid:z < 0 时返回 0.01 * z,否则返回 1.0。使用步骤 4 相同的手调权重对 XOR 执行前向传播。 nó còn hiệu quả?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向传播（Forward Pass） | “运行模型” | 将输入传过每层，乘以权重、加上偏置、激活，最终产生输出 |
| 隐藏层（Hidden Layer） | “中间部分” | 输入与输出之间的任一层，其数值不能在数据中直接观察到 |
| 多层网络（Multi-Layer Network） | “深度神经网络” | 按顺序堆叠的神经元层，每层的输出作为下一层的输入 |
| 激活函数（Activation Function） | “非线性” | 在线性变换之后应用的函数，使决策边界能够弯曲 |
| S 形函数（Sigmoid） | “S 曲线” | $\sigma(z) = 1/(1+e^{-z})$，将任意实数压缩至 (0,1)，处处平滑可微 |
| 权重矩阵（Weight Matrix） | “参数” | 形状为 (current_layer_neurons, previous_layer_neurons) 的矩阵 $W$，包含可学习的连接强度 |
| 偏置向量（Bias Vector） | “偏移量” | 矩阵乘法之后加上的向量，让所有输入为零时神经元也能激活 |
| 通用逼近（Universal Approximation） | “神经网络什么都能学” | 神经元足够多的单隐藏层可以逼近任意连续函数，但“足够多”可能意味着数十亿个 |
| 线性变换（Linear Transformation） | “矩阵相乘那一步” | $z = W x + b$，激活前将输入映射到新空间的计算 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 输入空间中网络输出越过分类阈值的曲面 |

## 延伸阅读(Vì tiếp tục đọc)

- Michael Nielsen,神经网络与深度学习(Nền mạng thần kinh và học tập sâu)第 1-2 章 (http://neuralnetworksanddeeplearning.com/): Giải thích miễn phí rõ ràng nhất về phương hướng truyền thông và cấu trúc mạng, có hình ảnh tương tác
- Cybenko,Sigmoid 函数叠加的逼近 (Phần gần với các siêu định của một hàm Sigmoid)(1989):通用逼近定理的原始论文,比想象中易读
- 3Blue1Brown,神经网络究竟是什么?https://www.youtube.com/watch?v=aircAruvnKk): sử dụng 20 phút để giải thích mạng lưới tầng, trọng lượng và chuyển hướng, giúp xây dựng mô hình tâm trí chính xác
- Anh tốt, Benguio, Courville, 深度学习, 深度学习, 第 6 章https://www.deeplearningbook.org/): Thông tin tham khảo tiêu chuẩn của nhiều tầng mạng, có thể đọc trực tuyến miễn phí
