# 感知机(The Perceptron)

> 感知机 (Perceptron) là đơn vị cơ bản của mạng thần kinh (Neural Network)                                                                                                                                                                                                                                                    

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng Python từ zero thực hiện cảm nhận, bao gồm quyền重更新规则和阶跃激活函数 (Phương thức kích hoạt bước)
- 解释 tại sao một bộ cảm nhận duy nhất có thể giải quyết được các vấn đề có thể phân tách trực tuyến,并演示学习异或(Exclusive OR,XOR) thất bại
- 组合或门(OR) 、与非门(NAND) 和与门(AND), xây dựng nhiều tầng cảm nhận máy tính
- Sử dụng Sigmoid  kích hoạt hàm và phản向传播(Backpropagation) đào tạo mạng hai tầng, làm cho nó tự động học XOR

## 问题(Vấn đề)

Bạn đã hiểu được khối lượng (VECTOR) và điểm (Dot Product), cũng biết矩阵 sẽ được chuyển đổi sang chuyển đổi sang chuyển đổi. Nhưng máy tính làm thế nào để sử dụng những biến đổi?

感知机 trả lời câu hỏi này. Nó là một trong những máy học đơn giản nhất: nhận input,乘以权重,加上偏置, sau đó đưa ra 2 định, thực hiện lại điều chỉnh.

hiểu cảm nhận, cũng đã hiểu được trong mã học  thực sự là gì: điều chỉnh giá trị số cho đến khi đầu ra phù hợp với tình huống thực tế.

## 概念(The Concept)

### Một thần kinh, một quyết định một thần kinh, một quyết định

感知机接收 $n$个输入, sẽ mỗi输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 () 

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接:如果加权和加上偏置 $\ge 0$,就输出 1;否则输出 0。

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

Đây là một bộ phân loại đường (Linear Classifier) ⋅ trọng lượng và vị trí định nghĩa một đường thẳng (in higher dimension is superplane, Hyperplane), sẽ được phân chia vào hai khu vực.

### 决策边界 (Chân giới quyết định)

Đối với hai đầu vào, cảm nhận cơ hội vẽ một đường thẳng trong không gian 2 chiều:

```
  x2
  ┤
  │  类别 1         /
  │    (0)          /
  │                /
  │               / w1·x1 + w2·x2 + b = 0
  │              /
  │             /     类别 2
  │            /        (1)
  ┼───────────/──────────── x1
```

Đường thẳng một bên có điểm xuất phát 0, bên kia có điểm xuất phát 1── huấn luyện sẽ di chuyển đường thẳng này, cho đến khi nó có thể chính xác phân biệt các loại──

### 学习规则 (Điều lệ học tập)

Quy tắc học tập của 感知机 rất đơn giản:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

Nếu dự đoán đúng,$\text{error} = 0$, không làm bất kỳ sửa đổi nào. Nếu dự đoán là 0, thực tế là 1, trọng lượng tăng lên; nếu dự đoán là 1, thực tế là 0, trọng lượng giảm nhỏ.

### XOR 问题(Vấn đề XOR)

感知机在这里遇到了局限性. Xem những logic:

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

Và 和 OR là đường thẳng có thể phân tích: vẽ một条直线就能把输出为 0 的点与输出为 1 的点分开;;XOR 则不行;; không có một条直线能将 [0,1] 和 [1,0] 与 [0,0] 和 [1,1] 分开。

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

Đây là một giới hạn cơ bản: một bộ cảm nhận duy nhất có thể giải quyết được vấn đề có thể phân giải trực tuyến. Minsky và Papert đã chứng minh điều này vào năm 1969, sau đó gần một thập kỷ, nghiên cứu mạng thần kinh đã bị đình trệ.

Phương pháp giải quyết là để cấu trúc cảm giác thành nhiều tầng.

```figure
perceptron-boundary
```

## 动手实现(Construit It)

### 步骤 1: Perceptron 类(Step 1: Các lớp Perceptron)

```python
class Perceptron:
    def __init__(self, n_inputs, learning_rate=0.1):
        self.weights = [0.0] * n_inputs
        self.bias = 0.0
        self.lr = learning_rate

    def predict(self, inputs):
        total = sum(w * x for w, x in zip(self.weights, inputs))
        total += self.bias
        return 1 if total >= 0 else 0

    def train(self, training_data, epochs=100):
        for epoch in range(epochs):
            errors = 0
            for inputs, target in training_data:
                prediction = self.predict(inputs)
                error = target - prediction
                if error != 0:
                    errors += 1
                    for i in range(len(self.weights)):
                        self.weights[i] += self.lr * error * inputs[i]
                    self.bias += self.lr * error
            if errors == 0:
                print(f"Converged at epoch {epoch + 1}")
                return
        print(f"Did not converge after {epochs} epochs")
```

### 步骤 2: training逻辑门(Step 2: Đào tạo vào cổng logic)

```python
and_data = [
    ([0, 0], 0),
    ([0, 1], 0),
    ([1, 0], 0),
    ([1, 1], 1),
]

or_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 1),
]

not_data = [
    ([0], 1),
    ([1], 0),
]

print("=== AND Gate ===")
p_and = Perceptron(2)
p_and.train(and_data)
for inputs, _ in and_data:
    print(f"  {inputs} -> {p_and.predict(inputs)}")

print("\n=== OR Gate ===")
p_or = Perceptron(2)
p_or.train(or_data)
for inputs, _ in or_data:
    print(f"  {inputs} -> {p_or.predict(inputs)}")

print("\n=== NOT Gate ===")
p_not = Perceptron(1)
p_not.train(not_data)
for inputs, _ in not_data:
    print(f"  {inputs} -> {p_not.predict(inputs)}")
```

### 步骤 3: Watch XOR 学习失败(Step 3: Watch XOR thất bại)

```python
xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

print("\n=== XOR Gate (single perceptron) ===")
p_xor = Perceptron(2)
p_xor.train(xor_data, epochs=1000)
for inputs, expected in xor_data:
    result = p_xor.predict(inputs)
    status = "OK" if result == expected else "WRONG"
    print(f"  {inputs} -> {result} (expected {expected}) {status}")
```

Nó sẽ không bao giờ nhận được (Converge) .

### 步骤 4: dùng hai tầng mạng giải quyết XOR(Step 4: Giải quyết XOR bằng hai lớp)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$把三感知机组组合起来:

```mermaid
graph LR
    x1["x1"] --> OR["或门（OR）神经元"]
    x1 --> NAND["与非门（NAND）神经元"]
    x2["x2"] --> OR
    x2 --> NAND
    OR --> AND["与门（AND）神经元"]
    NAND --> AND
    AND --> out["输出"]
```

```python
def xor_network(x1, x2):
    or_neuron = Perceptron(2)
    or_neuron.weights = [1.0, 1.0]
    or_neuron.bias = -0.5

    nand_neuron = Perceptron(2)
    nand_neuron.weights = [-1.0, -1.0]
    nand_neuron.bias = 1.5

    and_neuron = Perceptron(2)
    and_neuron.weights = [1.0, 1.0]
    and_neuron.bias = -1.5

    hidden1 = or_neuron.predict([x1, x2])
    hidden2 = nand_neuron.predict([x1, x2])
    output = and_neuron.predict([hidden1, hidden2])
    return output


print("\n=== XOR Gate (multi-layer network) ===")
for inputs, expected in xor_data:
    result = xor_network(inputs[0], inputs[1])
    print(f"  {inputs} -> {result} (expected {expected})")
```

Kết quả của bốn tình huống đều đúng. Máy cảm nhận được xếp chồng lên nhiều tầng, có thể xây dựng một cơ quan cảm nhận duy nhất không thể tạo ra ranh giới quyết định.

### 步骤 5: training双层网络(Bước 5: Đào tạo một mạng hai tầng)

步骤 4 trong trọng lượng là thiết lập bằng tay. Điều này có hiệu quả đối với XOR, nhưng trong vấn đề thực tế bạn không thể biết trước trọng lượng chính xác, do đó không thể di chuyển.

```python
class TwoLayerNetwork:
    def __init__(self, learning_rate=0.5):
        import random
        random.seed(0)
        self.w_hidden = [[random.uniform(-1, 1), random.uniform(-1, 1)] for _ in range(2)]
        self.b_hidden = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.w_output = [random.uniform(-1, 1), random.uniform(-1, 1)]
        self.b_output = random.uniform(-1, 1)
        self.lr = learning_rate

    def sigmoid(self, x):
        import math
        x = max(-500, min(500, x))
        return 1.0 / (1.0 + math.exp(-x))

    def forward(self, inputs):
        self.inputs = inputs
        self.hidden_outputs = []
        for i in range(2):
            z = sum(w * x for w, x in zip(self.w_hidden[i], inputs)) + self.b_hidden[i]
            self.hidden_outputs.append(self.sigmoid(z))
        z_out = sum(w * h for w, h in zip(self.w_output, self.hidden_outputs)) + self.b_output
        self.output = self.sigmoid(z_out)
        return self.output

    def train(self, training_data, epochs=10000):
        for epoch in range(epochs):
            total_error = 0
            for inputs, target in training_data:
                output = self.forward(inputs)
                error = target - output
                total_error += error ** 2

                d_output = error * output * (1 - output)

                saved_w_output = self.w_output[:]
                hidden_deltas = []
                for i in range(2):
                    h = self.hidden_outputs[i]
                    hd = d_output * saved_w_output[i] * h * (1 - h)
                    hidden_deltas.append(hd)

                for i in range(2):
                    self.w_output[i] += self.lr * d_output * self.hidden_outputs[i]
                self.b_output += self.lr * d_output

                for i in range(2):
                    for j in range(len(inputs)):
                        self.w_hidden[i][j] += self.lr * hidden_deltas[i] * inputs[j]
                    self.b_hidden[i] += self.lr * hidden_deltas[i]
```

```python
net = TwoLayerNetwork(learning_rate=2.0)
net.train(xor_data, epochs=10000)
for inputs, expected in xor_data:
    result = net.forward(inputs)
    predicted = 1 if result >= 0.5 else 0
    print(f"  {inputs} -> {result:.4f} (rounded: {predicted}, expected {expected})")
```

Đây là một trong hai sự khác biệt quan trọng. Thứ nhất, Sigmoid thay thế hàm nhảy bậc: nó là trơn, do đó có gradient.`train`方法将错误从输出层反向传到隐藏层 (Hidden Layer), theo mỗi trọng lượng đóng góp vào lỗi, điều chỉnh trọng lượng theo tỷ lệ.

Đây là lớp 3 của chúng tôi.`d_output`和 `hidden_deltas`背后的数学原理,就是将链式法则 (Chain Rule) áp dụng cho mạng tính toán图上.

## 实际应用( Sử dụng nó)

Chỉ mới từ zero thực hiện các chức năng, thông qua một lần nhập vào có thể có được:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

Chỉ cần 5 đường.`Perceptron`类做的是同一件事──sklearn 版本还提供收检查、多种损失函数(Loss Function) 和稀疏输入支持, nhưng vòng lặp cốt lõi hoàn toàn giống nhau: 求加权和、应用阶跃函数、出错时更新权重──

Sự khác biệt thực sự hiện có trên quy mô.

- 阶跃 hàm được thay thế thành Sigmoid、修正线性单元(Rectified Linear Unit,ReLU) hoặc các hàm kích hoạt bình thường khác
- 通过反向传播自动学习权重 (thành vi hướng truyền thông tự học)
- Số lượng mạng gia tăng: 3 tầng,10 tầng100 tầng trở lên
-  cơ bản nguyên tắc không thay đổi: mỗi tầng từ trên một tầng của đầu ra trong tạo ra các đặc điểm mới

单个感知机只能画直线――把它们堆叠起来,就能画出任意形――

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-perceptron.md`: giải thích khi nào sử dụng tài liệu kỹ năng của cấu trúc đơn hoặc đa tầng

## 练习(Các bài tập)

1. 训练一个感知机实现与非门(NAND, nó là một cánh cửa logic chung, bất kỳ điện logic nào có thể được xây dựng bởi NAND) ⋅ kiểm tra trọng lượng và vị trí của nó có tạo thành ranh giới quyết định hiệu quả không.
2. 修改 Perceptron 类, ghi lại mỗi tập luyện轮次(Epoch)$w_1 x_1 + w_2 x_2 + b = 0$                                                                                                                                                                                                                                                              
3. Xây dựng một máy cảm nhận có 3 đầu vào, chỉ có ít nhất 2 đầu vào trong đó là 1 giờ và đầu ra 1 (tức là hàm bỏ phiếu đa số).

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 感知机（Perceptron） | “一个仿真神经元” | 线性分类器：计算输入与权重的点积，加上偏置，再通过阶跃函数 |
| 权重（Weight） | “输入有多重要” | 缩放每个输入对决策贡献的乘数 |
| 偏置（Bias） | “阈值” | 移动决策边界的常数，使感知机即使在输入全为零时也能激活 |
| 激活函数（Activation Function） | “把数值压缩一下的东西” | 应用于加权和之后的函数：感知机使用阶跃函数，现代网络使用 Sigmoid/ReLU |
| 线性可分（Linearly Separable） | “可以画一条线把它们分开” | 一个超平面就能将各类别完全分开的数据集性质 |
| XOR 问题（XOR Problem） | “感知机做不到的事” | 证明单层网络无法学会线性不可分的函数 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 将输入空间划分为两个类别的超平面 $w \cdot x + b = 0$ |
| 多层感知机（Multi-Layer Perceptron，MLP） | “真正的神经网络” | 分层堆叠的感知机，每一层的输出作为下一层的输入 |

## 延伸阅读(Vì tiếp tục đọc)

- Frank Rosenblatt,感知机:大脑信息储存与组织的概率模型 (The Perceptron: A probabilistic model for information storage and organization in the brain) (1958):开创这一研究方向的原始论文
- Minsky và Papert,感知机 (Perceptrons)(1969): chứng minh một mạng không thể giải quyết được vấn đề XOR, khiến nghiên cứu về cảm知机 bị đình trệ gần một thập kỷ
- Michael Nielsen,神经网络与深度学习(Nền mạng thần kinh và học tập sâu)第 1 章 (http://neuralnetworksanddeeplearning.com/): miễn phí trực tuyến đọc, giải thích cách thức hiển thị xuất sắc cảm nhận máy tạo ra mạng
