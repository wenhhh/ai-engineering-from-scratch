# 链式法则与自动微分(Chain Rule & Automatic Differentiation)

> Mỗi người có thể học được mạng lưới thần kinh, phía sau đều không mở chuỗi quy tắc (Chain Rule)

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建最小自动求导(Autograd) động cơ, sử dụng Value 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff)计算梯度
- 使用拓排序(Topological Sort),实现计算图(Computational Graph) của tiền向计算和反向传播
- Chỉ sử dụng động cơ tự động tìm kiếm từ zero thực hiện, xây dựng nhiều tầng cảm nhận máy ((Multi-Layer Perceptron,MLP)并训练 nó học khác hoặc ((XOR)
- 用数值有限差分(Finite Differences) thực hiện kiểm tra độ độ (Gradient Checking),验证自动微分的正确性

## Để giải quyết vấn đề (The Problem)

Bạn sẽ tìm ra các chỉ dẫn của hàm đơn giản. Nhưng mạng thần kinh không phải là một hàm đơn giản, mà là sự hợp nhất của hàng trăm hàm:矩阵乘法,加偏置, ứng dụng kích hoạt hàm, tái tiến hành矩阵乘法,Softmax,交叉损失, Cross-Entropy Loss,输出 là kết quả của hàm tập hợp.

训练网络需要寻求损失对每一个权重梯度――面对数百万参数,手数算不可能完成;用数值方法(有限差分)计算又太慢――

链式法则提供数学依据, tự động微分提供计算算法──两者结合,可对任意函数复合计算精确梯度,耗时与一次前向计算成正比──

PyTorch、TensorFlow 和 JAX đều dựa trên nó.

## 核心概念 (Phái niệm)

### 链式法则(Định luật chuỗi)

Nếu$y = f(g(x))$,则 $y$Đối với$x$导数为:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

Dọc theo chuỗi phức hợp sẽ dẫn số bước nhân, mỗi vòng đóng góp số dẫn bộ của mình.

Ví dụ:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

Khi số lượng tầng phức hợp tăng lên, chuỗi cũng kéo dài:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

Mỗi tầng của mạng thần kinh, đều là một phần của chuỗi này.

### 计算图(Kết đồ tính toán)

计算图把链式法则可视化: mỗi vận算 đối ứng với một nút.

**前向计算（Forward Pass）：计算数值**

```mermaid
graph TD
    x1["x1 = 2"] --> mul["* 乘法（Multiply）"]
    x2["x2 = 3"] --> mul
    mul -->|"a = 6"| add["+ 加法（Add）"]
    b["b = 1"] --> add
    add -->|"c = 7"| relu["relu"]
    relu -->|"y = 7"| y["输出 y"]
```

**反向传播（Backward Pass）：计算梯度**

```mermaid
graph TD
    dy["dy/dy = 1"] -->|"c>0，因此 relu'(c)=1"| dc["dy/dc = 1"]
    dc -->|"dc/da = 1"| da["dy/da = 1"]
    dc -->|"dc/db = 1"| db["dy/db = 1"]
    da -->|"da/dx1 = x2 = 3"| dx1["dy/dx1 = 3"]
    da -->|"da/dx2 = x1 = 2"| dx2["dy/dx2 = 2"]
```

Trở lại truyền tải trong mỗi nút ứng dụng quy tắc chuỗi, đưa thang từ đầu ra truyền vào nhập.

### 前向模式与反向模式 (Phương thức tiến ngược)

Trong phép tính, có hai cách.

**前向模式（Forward Mode）**Từ nhập xuất, sẽ dẫn số hướng tới truyền đi.$dx/dx = 1$, tiếp theo qua các hoạt động. Nó phù hợp với tình huống nhập ít hơn.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**Từ xuất phát, sẽ được truyền tải từ bước lên bước.$dy/dy = 1$, tái ngược qua các vận chuyển. Nó phù hợp với tình huống nhập nhiều, xuất ít.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

Các mạng lưới thần kinh có hàng triệu đầu vào, nhưng chỉ có một đầu ra, nhưng chỉ cần một lần ngược chiều truyền thông để có thể tính toán tất cả các thang độ.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### 用对偶数实现前向模式 (Từ 2 đến 3),

借助对偶数 (Duple Numbers), mô hình hướng trước có thể thực hiện rất đơn giản.$a + b\epsilon$, trong số đó $\epsilon^2 = 0$

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

Đặt số dẫn của các biến nhập thành 1, số dẫn thông tin sẽ tự động truyền thông qua mỗi vận hành.

### 构建自动求导引擎(Autograd Engine)

Máy tự động dẫn đường cần ba phần:

1. **数值封装（Value Wrapping）。**Để mỗi số được đóng gói thành đối tượng, lưu trữ giá trị số và độ.
2. **计算图记录（Graph Recording）。**Mỗi lần nhập hồ sơ vận hành, cũng như hàm của tính toán ở địa phương gradient.
3. **反向传播（Backward Pass）。**Để tính toán biểu đồ thực hiện các thứ tự, tái theo các thứ tự ngược lại, trong mỗi các chi tiết ứng dụng các quy tắc chuỗi.

PyTorch của `autograd`Làm đúng là những điều này.`torch.Tensor`类封装数值; cài đặt `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度――

### Cơ chế nội bộ của PyTorch

Khi bạn viết như thế này PyTorch 代码时:

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

PyTorch 内部会:

1. Vì vậy`x` tạo ra một thiết lập `requires_grad=True`của `Tensor`节点
2. Mỗi lần vận hành`**``*``+`) đều tạo ra các node mới,并 ghi lại các hàm tính toán ngược
3. 调用 `y.backward()`, theo ghi chép tính toán hình ảnh xúc tác ngược chiều mô hình tự động phân tích
4. Mỗi điểm của nó`grad_fn`计算局部梯度,并把梯度传给父节点
5. 通过加法将梯度累积到 `.grad`属性中, thay vì phủ phủ giá trị cũ

Đây là một biểu đồ động thái (Dynamic Graph),即运行时定义 (Definition-by-Run): mỗi lần tiến lên tính toán đều sẽ được xây dựng lại.

```figure
chain-rule
```

## 动手构建(Xây dựng nó)

### 第 1 步: Giá trị 类

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Mỗi người`Value`保存数值、梯度(初始为零)、反向计算函数, cũng như chỉ dẫn đến các nút của các hàm tạo ra giá trị này.

### Bước 2: hỗ trợ kế toán theo dõi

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

    def relu(self):
        out = Value(max(0, self.data), (self,), 'relu')
        def _backward():
            self.grad += (1.0 if out.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out
```

Mỗi vận算 tạo một đóng gói, chịu trách nhiệm tính toán phần phần thang,并乘以上游梯度`out.grad` sử dụng`+=`, để xử lý tình huống tham gia nhiều hoạt động cùng một giá trị.

### 第 3 步:反向传播 (trước đi ngược)

```python
    def backward(self):
        topo = []
        visited = set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)

        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
```

拓排序 đảm bảo từng node có độ thang máy được tính toán hoàn chỉnh, chỉ tiếp tục truyền cho các node của nó.$dy/dy = 1$(■)

### Bước 4: Các vận chuyển khác cần thiết cho động cơ

基础 Giá trị 类 hỗ trợ gia tăng, nhân hóa và relu.

```python
    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __rsub__(self, other):
        return other + (-self)

    def __pow__(self, n):
        out = Value(self.data ** n, (self,), f'**{n}')
        def _backward():
            self.grad += n * (self.data ** (n - 1)) * out.grad
        out._backward = _backward
        return out

    def __truediv__(self, other):
        return self * (other ** -1) if isinstance(other, Value) else self * (Value(other) ** -1)

    def exp(self):
        import math
        e = math.exp(self.data)
        out = Value(e, (self,), 'exp')
        def _backward():
            self.grad += e * out.grad
        out._backward = _backward
        return out

    def log(self):
        import math
        out = Value(math.log(self.data), (self,), 'log')
        def _backward():
            self.grad += (1.0 / self.data) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        import math
        t = math.tanh(self.data)
        out = Value(t, (self,), 'tanh')
        def _backward():
            self.grad += (1 - t ** 2) * out.grad
        out._backward = _backward
        return out
```

**各项运算的作用：**

| 运算 | 反向计算规则 | 用途 |
|-----------|--------------|---------|
| `__sub__` | 复用加法与取负运算 | 损失计算（pred - target） |
| `__pow__` | $n \cdot x^{n-1}$ | 多项式激活函数、均方误差（MSE，$\text{error}^2$） |
| `__truediv__` | 复用乘法与 pow(-1) | 归一化（Normalization）、学习率缩放 |
| `exp` | $\exp(x) \cdot \text{upstream}$ | Softmax、对数似然（Log-Likelihood） |
| `log` | $(1/x) \cdot \text{upstream}$ | 交叉熵损失、对数概率 |
| `tanh` | $(1 - \tanh^2) \cdot \text{upstream}$ | 经典激活函数（Activation Function） |

Điều quan trọng là:`__sub__`和 `__truediv__`Các quy tắc của chuỗi được định nghĩa bằng các quy tắc của các quy tắc của các quy tắc của các quy tắc khác, vì vậy không cần phải viết các quy tắc khác, cũng có thể có được một mức độ chính xác.

### 第5 步: Từ零构建微型多层感知机 (MLP)

Có một loại giá trị hoàn chỉnh, có thể xây dựng mạng lưới thần kinh. Không cần PyTorch, cũng không cần NumPy, chỉ cần giá trị và các quy tắc chuỗi.

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(n_inputs)]
        self.b = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.w, x)), self.b)
        return act.tanh()

    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        return [n(x) for n in self.neurons]

    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, sizes):
        self.layers = [Layer(sizes[i], sizes[i+1]) for i in range(len(sizes)-1)]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x[0] if len(x) == 1 else x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
```

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)``Layer`là một nhóm thần kinh,`MLP`Để nhiều tầng xếp chồng lên. Mỗi trọng lượng là một.`Value`, vì vậy调用`loss.backward()`Chúng ta sẽ truyền tải gradient đến từng parameter.

**在异或（XOR）数据上训练：**

```python
random.seed(42)
model = MLP([2, 4, 1])  # 2 inputs, 4 hidden neurons, 1 output

xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [-1, 1, 1, -1]  # XOR pattern (using -1/1 for tanh)

for step in range(100):
    preds = [model(x) for x in xs]
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys))

    for p in model.parameters():
        p.grad = 0.0
    loss.backward()

    lr = 0.05
    for p in model.parameters():
        p.data -= lr * p.grad

    if step % 20 == 0:
        print(f"step {step:3d}  loss = {loss.data:.4f}")

print("\nPredictions after training:")
for x, y in zip(xs, ys):
    print(f"  input={x}  target={y:2d}  pred={model(x).data:6.3f}")
```

Đây là micrograd: sử dụng Python và tự động để thực hiện toàn bộ vòng đào tạo mạng thần kinh.

### 第 6 步: 梯度检查 (Phác minh độ)

Làm thế nào để xác nhận tự động phân tích thực hiện đúng?

```python
def gradient_check(build_expr, x_val, h=1e-7):
    x = Value(x_val)
    y = build_expr(x)
    y.backward()
    autodiff_grad = x.grad

    y_plus = build_expr(Value(x_val + h)).data
    y_minus = build_expr(Value(x_val - h)).data
    numerical_grad = (y_plus - y_minus) / (2 * h)

    diff = abs(autodiff_grad - numerical_grad)
    return autodiff_grad, numerical_grad, diff
```

Sử dụng một biểu hiện phức tạp để thực hiện test:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

Khi tính toán mới, kiểm tra độ không thể thiếu. Khi có sai lầm truyền ngược, kiểm tra số có thể tìm thấy nó.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### 第7 步: với kết quả tính toán

```python
x1 = Value(2.0)
x2 = Value(3.0)
a = x1 * x2          # a = 6.0
b = a + Value(1.0)    # b = 7.0
y = b.relu()          # y = 7.0

y.backward()

print(f"y = {y.data}")          # 7.0
print(f"dy/dx1 = {x1.grad}")   # 3.0 (= x2)
print(f"dy/dx2 = {x2.grad}")   # 2.0 (= x1)
```

n tính hạt nhân:`y = relu(x1*x2 + 1)`Vì vậy`x1*x2 + 1 = 7 > 0`, relu ở đây bằng với các hàm khác nhau.
`dy/dx1 = x2 = 3`- Tôi không biết.`dy/dx2 = x1 = 2`◊ kết quả của động cơ phù hợp với số liệu.

## 实际使用(Tận dụng nó)

### 与 PyTorch 核对

```python
import torch

x1 = torch.tensor(2.0, requires_grad=True)
x2 = torch.tensor(3.0, requires_grad=True)
a = x1 * x2
b = a + 1.0
y = torch.relu(b)
y.backward()

print(f"PyTorch dy/dx1 = {x1.grad.item()}")  # 3.0
print(f"PyTorch dy/dx2 = {x2.grad.item()}")  # 2.0
```

梯度一致──你的引擎与 PyTorch 得到相同的结果,因为采用相同的数学方法:通过链式法则实现反向模式自动微分──

### Khái niệm phức tạp hơn

```python
a = Value(2.0)
b = Value(-3.0)
c = Value(10.0)
f = (a * b + c).relu()  # relu(2*(-3) + 10) = relu(4) = 4

f.backward()
print(f"df/da = {a.grad}")  # -3.0 (= b)
print(f"df/db = {b.grad}")  #  2.0 (= a)
print(f"df/dc = {c.grad}")  #  1.0
```

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-autodiff.md`: Để xây dựng và điều chỉnh kỹ năng tự động tìm kiếm hệ thống dẫn đường
- `code/autodiff.py`: Bộ động cơ tự động dẫn đường tối thiểu có thể tiếp tục mở rộng

Trong đó, các loại giá trị được xây dựng, là cơ sở của vòng tròn đào tạo mạng lưới thần kinh giai đoạn 3.

## 练习(Các bài tập)

1. 为 giá trị 类添加 `__pow__`, để hỗ trợ nó`x ** n`❖ 验证$\frac{d}{dx}(x^3)$Trong $x=2$时等于 `12.0`

2. 添加激活函数 `tanh`❖ 验证$\tanh'(0) = 1$, và$\tanh'(2) = 0.0707$(đáng gần)

3. Để tạo ra một bộ thần kinh đơn lẻ:`y = relu(w1*x1 + w2*x2 + b)`△计算全部五个梯度,并与 PyTorch 核对──

4. Sử dụng đối số đôi để thực hiện mô hình hướng trước tự động nhỏ phân.`Dual`类, xác minh nó cung cấp cùng một số hướng dẫn với động cơ phản chiều

### 提示(Công cớ)

**练习 1。** `Value`Trung đã định nghĩa `__pow__`❖ đọc nó `_backward`, xác nhận nó được áp dụng cho truyền tải .$n x^{n-1}$ vận hành`x = Value(2.0)``y = x ** 3``y.backward()`- Tôi không biết.`x.grad`必须为 12.0 ⋅

**练习 2。**Trong `_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$ Với những điểm khác biệt hạn chế của riêng bạn$\frac{\tanh(x + h) - \tanh(x - h)}{2h}$ tiến hành kiểm tra, trong $x = 0$和 $x = 2$处必须一致.

**练习 3。**用 `Value`Thiết kế đối tượng`w1*x1 + w2*x2 + b`, ứng dụng `relu`, tái调用 `backward`◊ với PyTorch đối với trước tay kiểm tra: nếu `relu`của nhập vào vì chính xác,`w1``x1`Nếu vì负, thì tất cả 5 thang đều là 0

**练习 4。**Trong mỗi `Dual`Trung lưu trữ một số giá trị và một số dẫn, nhân cách sử dụng nhân số quy tắc $(a, a')(b, b') = (ab, a'b + ab')$ sẽ được định lượng nhập được đặt là 1, đối với kết quả so sánh cùng một hàm với động cơ kiểu ngược`x.grad`

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 链式法则（Chain Rule） | “把导数乘起来” | 复合函数的导数等于各函数在相应位置的局部导数之积 |
| 计算图（Computational Graph） | “网络结构图” | 一张有向无环图，节点表示运算，边传递前向数值或反向梯度 |
| 前向模式（Forward Mode） | “把导数往前推” | 从输入向输出传播导数的自动微分方式，每个输入变量需要遍历一次 |
| 反向模式（Reverse Mode） | “反向传播” | 从输出向输入传播梯度的自动微分方式，每个输出变量需要遍历一次 |
| 自动求导（Autograd） | “自动算梯度” | 记录数值上的运算、构建计算图，并通过链式法则计算精确梯度的系统 |
| 对偶数（Dual Numbers） | “数值加上导数” | 形如 $a + b\epsilon$（$\epsilon^2 = 0$）的数，使算术运算能够携带导数信息 |
| 拓扑排序（Topological Sort） | “按依赖顺序排列” | 将图节点排序，使每个节点都位于它依赖的所有节点之后，这是正确传播梯度的前提 |
| 梯度累积（Gradient Accumulation） | “相加，不覆盖” | 一个值被多个运算使用时，它的梯度等于各条路径传来的梯度贡献之和 |
| 动态图（Dynamic Graph） | “运行时定义” | 每次前向计算重新构建的计算图，允许在模型内部使用 Python 控制流，PyTorch 就采用这种方式 |
| 梯度检查（Gradient Checking） | “用数值方法核验” | 将自动微分梯度与有限差分得到的数值梯度比较，验证正确性，是重要的调试手段 |
| 多层感知机（Multi-Layer Perceptron，MLP） | “有多个层的感知机” | 含一个或多个神经元隐藏层的网络；每个神经元先求加权和并加偏置，再应用激活函数 |
| 神经元（Neuron） | “加权求和，再激活” | 基本计算单元：$\text{output} = \text{activation}(w_1 x_1 + w_2 x_2 + \cdots + b)$，权重和偏置都是可学习参数 |

## 延伸阅读(Vì tiếp tục đọc)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): dùng khả quan giải thích quy tắc chuỗi trong mạng thần kinh
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html): thực tế hệ thống làm việc
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767): toàn diện của học thuật tổng quát
