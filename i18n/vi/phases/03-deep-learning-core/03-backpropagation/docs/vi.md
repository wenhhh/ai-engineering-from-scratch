# Từ零实现反向传播 (Tổ dịch từ đầu)

> phản向传播 (backpropagation) là để học tập trở thành một thuật toán có thể. Không có nó, mạng thần kinh chỉ là một máy tạo số tự nhiên đắt tiền.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现 dựa trên giá trị tự động tìm kiếm hướng dẫn Autograd) Engine,构建计算图 Computational Graph)并通过拓排序 Topological Sort)计算梯度
- Sử dụng quy tắc chuỗi (Chain Rule) 推导加法、乘法及 Sigmoid's反向传播
- Chỉ sử dụng bản thân từ không thực hiện động cơ truyền tải ngược, đào tạo nhiều tầng mạng giải quyết các vấn đề XOR và vòng trong và ngoài
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) vấn đề, giải thích梯度为什么会指数级缩小

## 问题(Vấn đề)

Bạn có một mạng chỉ có một lớp ẩn, chứa 768 đầu vào và 3072 đầu ra, tức là 2.359.296 trọng lượng.

Phương pháp đơn giản là: lấy một trọng lượng, điều chỉnh một điểm, chạy lại một lần trước và lây lan, đo mất mát tăng hoặc giảm, để đạt được thang trọng lượng đó.

Quá trình truyền thông đã giải quyết vấn đề này: một lần đi trước, một lần đi ngược, tính ra tất cả các bậc.

## 概念(The Concept)

### 将链式法则应用于网络 (Điều lệ chuỗi, áp dụng cho mạng)

阶段01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$,则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, tức along chain条将导数相乘.

Trong mạng thần kinh, 链条 là một loạt các hoạt động từ nhập đến mất. Mỗi cấp độ áp dụng trọng lượng, tăng vị trí và chuyển qua hàm kích hoạt.

### 计算图(Tình đồ tính toán)

Mỗi lần chuyển tiếp trước đều sẽ cấu trúc một bức tranh. Mỗi nút là một hoạt động.

```mermaid
graph LR
    x["x"] --> mul["*"]
    w["w"] --> mul
    mul -- "z1 = w*x" --> add["+"]
    b["b"] --> add
    add -- "z2 = z1 + b" --> sig["sigmoid"]
    sig -- "a = sigmoid(z2)" --> loss["损失（Loss）"]
    y["目标（target）"] --> loss
```

前向传播: số giá trị từ trái sang phải流动。$x$和 $w$ tạo ra $z_1 = w x$, thêm lên$b$ Đưa ra $z_2$,Sigmoid  tạo kích hoạt giá trị $a$, tái sử dụng hàm mất tích$a$Với mục tiêu$y$

反向传播:梯度 từ bên phải sang bên trái流动──从 $\partial L/\partial a$(Khối mất theo tỷ lệ biến đổi của giá trị hoạt động) bắt đầu, nhân$\partial a/\partial z_2$(Sigmoid 的导数), được $\partial L/\partial z_2$再分为 $\partial L/\partial b$(由于 $z_2 = z_1 + b$, nó giống như $\partial L/\partial z_2$) và $\partial L/\partial z_1$  $\partial L/\partial w = \partial L/\partial z_1 \cdot x$- Tôi không biết.$\partial L/\partial x = \partial L/\partial z_1 \cdot w$

Khi truyền ngược, mỗi nút trong biểu đồ chỉ làm một điều: nhận được thang độ truyền lên, nhân bằng số chuyển địa phương của nó, tiếp tục truyền xuống.

### 前向与反向 (Điều hướng về phía trước vs. Lại về phía sau)

```mermaid
graph TB
    subgraph Forward["前向传播（Forward Pass）"]
        direction LR
        f1["输入 x"] --> f2["z = Wx + b"]
        f2 --> f3["a = sigmoid(z)"]
        f3 --> f4["Loss = (a - y)^2"]
    end
    subgraph Backward["反向传播（Backward Pass）"]
        direction RL
        b4["dL/dL = 1"] --> b3["dL/da = 2(a-y)"]
        b3 --> b2["dL/dz = dL/da * a(1-a)"]
        b2 --> b1["dL/dW = dL/dz * x\ndL/db = dL/dz"]
    end
    Forward --> Backward
```

Trước hướng truyền tải lưu trữ tất cả giá trị trung gian:z、a 和 mỗi tầng của nhập khẩu.

### 网络中的梯度流(Triều chảy theo cấp thông qua một mạng)

Đối với 3 tầng mạng, gradient dọc theo từng tầng truyền:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

Mỗi tầng sẽ được nhân bằng số dẫn của Sigmoid.$a(1 - a)$, giá trị tối đa là 0,25$a = 0.5$时) ・ qua ba tầng, thang độ nhiều nhất nhân $0.25^3 = 0.0156$; qua mười tầng, thì vì $0.25^{10} = 0.000001$

### 梯度消失 (Các Gradient biến mất)

Đây là vấn đề biến mất thang điểm. Trong khi các pha trơn được tạo ra từ 0 đến 1, số lượng dẫn của nó luôn nhỏ hơn 0,25.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

Đó là lý do mà hệ thống sâu sắc của Sigmoid 网络 hầu như không thể được đào tạo.

### 推导双层网络的梯度(Drifting Gradients cho một mạng lưới 2 Layer)

Giới thiệu về toán học cụ thể:$x$, ẩn tầng và đầu ra tầng đều sử dụng Sigmoid, mất tích vì lỗi đường trung bình (Median Square Error, MSE)

前向传播:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

反向传播(逐步应用链式法则):

```math
\begin{aligned}
\frac{\partial L}{\partial a_2} &= 2(a_2 - y) \\
\frac{\partial a_2}{\partial z_2} &= a_2 (1 - a_2) \\
\frac{\partial L}{\partial z_2} &= \frac{\partial L}{\partial a_2} \cdot \frac{\partial a_2}{\partial z_2} = 2(a_2 - y) \cdot a_2 (1 - a_2) \\[6pt]
\frac{\partial L}{\partial W_2} &= \frac{\partial L}{\partial z_2} \cdot a_1 \\
\frac{\partial L}{\partial b_2} &= \frac{\partial L}{\partial z_2} \\[6pt]
\frac{\partial L}{\partial a_1} &= \frac{\partial L}{\partial z_2} \cdot W_2 \\
\frac{\partial a_1}{\partial z_1} &= a_1 (1 - a_1) \\
\frac{\partial L}{\partial z_1} &= \frac{\partial L}{\partial a_1} \cdot \frac{\partial a_1}{\partial z_1} \\[6pt]
\frac{\partial L}{\partial W_1} &= \frac{\partial L}{\partial z_1} \cdot x \\
\frac{\partial L}{\partial b_1} &= \frac{\partial L}{\partial z_1}
\end{aligned}
```

Mỗi thang là nhân số của số lượng địa phương dẫn từ mất tích ngược theo dõi.

```figure
backprop-vanishing
```

## 动手实现(Construit It)

### 步骤 1:Value 节点(Step 1: The Value Node)

Mỗi số trong toán trở thành một giá trị. Nó lưu trữ dữ liệu của mình, độ và cách tạo ra, vì vậy biết cách ngược lại với độ toán.

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._children = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Hiện tại vẫn không có thang độ ((0.0), cũng không có hàm ngược hướng ((空操作) 👇`_children`ghi lại những giá trị nào đã tạo ra giá trị hiện tại, để sau đó có thể sắp xếp các biểu đồ.

### 步骤 2:带反向函数的操作(Step 2: Hoạt động với các chức năng ngược)

Mỗi hoạt động tạo ra một giá trị mới, và xác định mức độ phản chiếu qua nó.

```python
def __add__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data + other.data, (self, other), '+')

    def _backward():
        self.grad += out.grad
        other.grad += out.grad

    out._backward = _backward
    return out

def __mul__(self, other):
    other = other if isinstance(other, Value) else Value(other)
    out = Value(self.data * other.data, (self, other), '*')

    def _backward():
        self.grad += other.data * out.grad
        other.grad += self.data * out.grad

    out._backward = _backward
    return out
```

对于加法:$\partial(a+b)/\partial a = 1$- Tôi không biết.$\partial(a+b)/\partial b = 1$, do đó hai đầu vào đều trực tiếp nhận và đầu ra.

Đối với乘法:$\partial(ab)/\partial a = b$- Tôi không biết.$\partial(ab)/\partial b = a$ Mỗi đầu vào nhận được giá trị đầu vào khác nhân bằng thang ra đầu ra

`+=`Quan trọng: Một giá trị có thể được sử dụng bởi nhiều hoạt động, thang của nó là tổng hợp của tất cả các đường dẫn truyền đến thang.

### 步骤 3: Sigmoid và mất

```python
import math

def sigmoid(self):
    x = self.data
    x = max(-500, min(500, x))
    s = 1.0 / (1.0 + math.exp(-x))
    out = Value(s, (self,), 'sigmoid')

    def _backward():
        self.grad += (s * (1 - s)) * out.grad

    out._backward = _backward
    return out
```

Sigmoid 的导数为 $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已经算出来 $\text{sigmoid}(x) = s$, trực tiếp sử dụng, không cần thêm tính toán.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

MSE đơn xuất khẩu$(\text{predicted} - \text{target})^2$Chúng ta sử dụng giá trị tăng lên để biểu thị giảm đi.

### 步骤 4:反向传播(Step 4: Hành trình ngược)

拓排序保证节点处理顺序正确:先完整累积节点的梯度,再通过该节点继续传播――

```python
def backward(self):
    topo = []
    visited = set()

    def build_topo(v):
        if v not in visited:
            visited.add(v)
            for child in v._children:
                build_topo(child)
            topo.append(v)

    build_topo(self)
    self.grad = 1.0
    for v in reversed(topo):
        v._backward()
```

Từ mất mát bắt đầu ((gradient = 1,0, vì $dL/dL = 1$), dọc theo thứ tự sau của biểu đồ ngược lại hướng qua khắp.`_backward`Để cấp độ truyền cho nó các nút.

### 步骤 5:Layer và Network (Phase 5: Layer và Network)

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        scale = (2.0 / n_inputs) ** 0.5
        self.weights = [Value(random.uniform(-scale, scale)) for _ in range(n_inputs)]
        self.bias = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.weights, x)), self.bias)
        return act.sigmoid()

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out

    def parameters(self):
        params = []
        for n in self.neurons:
            params.extend(n.parameters())
        return params


class Network:
    def __init__(self, sizes):
        self.layers = []
        for i in range(len(sizes) - 1):
            self.layers.append(Layer(sizes[i], sizes[i + 1]))

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
            if not isinstance(x, list):
                x = [x]
        return x[0] if len(x) == 1 else x

    def parameters(self):
        params = []
        for layer in self.layers:
            params.extend(layer.parameters())
        return params

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0.0
```

Neuron  nhận nhập, tính toán tăng quyền và với định vị, tái áp dụng Sigmoid.$\sqrt{2/n_{\text{inputs}}}$缩放, để phòng chống hơn sâu trong mạng Sigmoid 和(Saturation) ――Layer là Neuron 列表, Network là Layer 列表。`parameters()`方法收集全部可学习的价值,供我们更新──

### 步骤 6: đào tạo XOR(Step 6: Đào trên XOR)

```python
random.seed(42)
net = Network([2, 4, 1])

xor_data = [
    ([0.0, 0.0], 0.0),
    ([0.0, 1.0], 1.0),
    ([1.0, 0.0], 1.0),
    ([1.0, 1.0], 0.0),
]

learning_rate = 1.0

for epoch in range(1000):
    total_loss = Value(0.0)
    for inputs, target in xor_data:
        x = [Value(i) for i in inputs]
        pred = net(x)
        loss = mse_loss(pred, target)
        total_loss = total_loss + loss

    net.zero_grad()
    total_loss.backward()

    for p in net.parameters():
        p.data -= learning_rate * p.grad

    if epoch % 100 == 0:
        print(f"Epoch {epoch:4d} | Loss: {total_loss.data:.6f}")

print("\nXOR Results:")
for inputs, target in xor_data:
    x = [Value(i) for i in inputs]
    pred = net(x)
    print(f"  {inputs} -> {pred.data:.4f} (expected {target})")
```

观察损失下降―― Từ dự đoán tự động đến XOR chính xác 输出, toàn bộ quá trình hoàn toàn được vận hành bởi tính toán độ chuyển đổi ngược ∞ theo đúng hướng.

### 步骤 7:圆内外分类(Step 7: Định dạng vòng tròn)

Trong lớp 2, bạn đã tự động điều chỉnh trọng lượng của các lớp trong và ngoài, bây giờ hãy để mạng tự học.

```python
random.seed(7)

def generate_circle_data(n=100):
    data = []
    for _ in range(n):
        x1 = random.uniform(-1.5, 1.5)
        x2 = random.uniform(-1.5, 1.5)
        label = 1.0 if x1 * x1 + x2 * x2 < 1.0 else 0.0
        data.append(([x1, x2], label))
    return data

circle_data = generate_circle_data(80)

circle_net = Network([2, 8, 1])
learning_rate = 0.5

for epoch in range(2000):
    random.shuffle(circle_data)
    total_loss_val = 0.0
    for inputs, target in circle_data:
        x = [Value(i) for i in inputs]
        pred = circle_net(x)
        loss = mse_loss(pred, target)
        circle_net.zero_grad()
        loss.backward()
        for p in circle_net.parameters():
            p.data -= learning_rate * p.grad
        total_loss_val += loss.data

    if epoch % 200 == 0:
        correct = 0
        for inputs, target in circle_data:
            x = [Value(i) for i in inputs]
            pred = circle_net(x)
            predicted_class = 1.0 if pred.data > 0.5 else 0.0
            if predicted_class == target:
                correct += 1
        accuracy = correct / len(circle_data) * 100
        print(f"Epoch {epoch:4d} | Loss: {total_loss_val:.4f} | Accuracy: {accuracy:.1f}%")
```

Đây là một cách dễ dàng hơn để làm giảm độ mất tích của các mô hình trên mạng.

无需手动调整,网络会自行发现圆形决策边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用( Sử dụng nó)

PyTorch sử dụng vài dòng để hoàn thành tất cả các công việc trên.

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Sigmoid(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)
optimizer = torch.optim.SGD(model.parameters(), lr=1.0)
criterion = nn.MSELoss()

X = torch.tensor([[0,0],[0,1],[1,0],[1,1]], dtype=torch.float32)
y = torch.tensor([[0],[1],[1],[0]], dtype=torch.float32)

for epoch in range(1000):
    pred = model(X)
    loss = criterion(pred, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print("PyTorch XOR Results:")
with torch.no_grad():
    for i in range(4):
        pred = model(X[i])
        print(f"  {X[i].tolist()} -> {pred.item():.4f} (expected {y[i].item()})")
```

`loss.backward()`Đối với anh`total_loss.backward()`- Tôi không biết.`optimizer.step()`Đối tác viết tay`p.data -= lr * p.grad`- Tôi không biết.`optimizer.zero_grad()`Đối với anh`net.zero_grad()` Các thuật toán giống nhau, đạt được cường độ cấp công nghiệp.  PyTorch  xử lý GPU 加速、混合精度 (Mixed Precision)  梯度检查点 (Gradient Checkpointing) và hàng trăm loại tầng mạng, nhưng ngược chiều truyền vẫn được áp dụng trên các biểu đồ tính toán tương tự.

训练先执行前向传播,再执行反向传播,然后更新权重──推理(Inference) chỉ运行前向传播,没有梯度,也不更新权重── 这种区别 rất quan trọng, bởi vì môi trường sản xuất thực hiện là推理──调用 Claude 或 GPT 类似的 API, bạn就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词, dùng để chẩn đoán bất kỳ vấn đề độ trong mạng thần kinh bất kỳ ((消失、爆炸、NaN)

## 练习(Các bài tập)

1. 为 giá trị 类添加 `__sub__`方法 $(a - b = a + (-1 \cdot b))$, rồi thực hiện`__neg__`Cách... đối với...$(a - b)^2$等 đơn giản biểu hiện tính toán bằng tay, so với kết quả thực hiện đối với, xác minh chính xác.

2. 为 giá trị  thêm `relu`方法(输出 $\max(0, x)$- Tôi không biết.$x \gt 0$时导数为 1,否则为 0) ⋅ dùng rel 换藏层的sigmoid,再次训练XOR并比较收速度──应见训练更快,这为第04 课作预告──

3. Để đạt được giá trị của toàn bộ số`__pow__`方法── dùng nó sẽ `mse_loss`替换为规范的 `(predicted - target) ** 2`biểu hiện, chứng minh độ phù hợp với thực hiện ban đầu.

4. Trong vòng tập luyện trong thêm gradiente cắt cắt`backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4层以上, sử dụng Sigmoid), so sánh có không cắt thời gian mất曲线── đây là đường phòng ngừa đầu tiên của việc đối phó với vụ nổ gradient (Exploding Gradients).

5. XOR                                                                                                                                                                                                                                                              

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 反向传播（Backpropagation） | “网络在学习” | 沿计算图反向应用链式法则，为每个权重计算 $\partial L/\partial w$ 的算法 |
| 计算图（Computational Graph） | “网络结构” | 有向无环图，节点表示操作，边向前传递数值、向后传递梯度 |
| 链式法则（Chain Rule） | “把导数相乘” | 若 $y = f(g(x))$，则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$，这是反向传播的数学基础 |
| 梯度（Gradient） | “最陡上升方向” | 损失对参数的偏导数，指出怎样改变该参数才能减小损失 |
| 梯度消失（Vanishing Gradient） | “深层网络学不动” | 梯度经过使用 Sigmoid 等饱和激活函数的层时指数级缩小 |
| 前向传播（Forward Pass） | “运行网络” | 依次应用各层操作，从输入计算输出并保存中间值 |
| 反向计算（Backward Pass） | “计算梯度” | 逆向遍历计算图，用链式法则在每个节点累积梯度 |
| 学习率（Learning Rate） | “学得多快” | 控制权重更新步长的标量：$w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}$ |
| 拓扑排序（Topological Sort） | “正确顺序” | 对图节点排序，使每个节点都出现在它依赖的所有节点之后，确保传播前梯度已完整累积 |
| 自动求导（Autograd） | “自动微分” | 在前向计算时构建计算图并自动计算梯度的系统，即 PyTorch 引擎所做的事 |

## 延伸阅读(Vì tiếp tục đọc)

- Rumelhart、Hinton và Williams,通过反向传播误差学习表示(Làm cho phản向传播成为主流并开启多层网络训练的论文)
- 3Blue1Brown,神经网络(Nết mạng thần kinh)https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): về những bài thuyết trình có thể nhìn thấy tốt nhất về sự lây lan ngược và dòng chảy trung bình của mạng
