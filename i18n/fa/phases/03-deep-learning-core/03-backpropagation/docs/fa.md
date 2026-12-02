# از零实现反向传播 (بازدید از سکرت)

> برعکس به گسترش (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection)) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection))) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection)) (Reflection) (Reflection) (Reflection)) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection)) (Reflection) (Reflection) (Reflection) (Reflection) (Reflection)) (Reflection) (Reflection) (Reflection) (R) (R))) (Reflection) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (R) (

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 学习目标 (هدف های یادگیری)

- 实现 مبتنی بر ارزش  خودکشی در جستجوی خود  موتور خودکشی  ساخت حساب  نمودار محاسباتی 并通过拓排序  Topological Sort 计算梯度
- استفاده از قانون زنجیره ای (Chain Rule)
- فقط با استفاده از خود از صفر تحقق ضد محرک انتشار، آموزش چند سطحی شبکه حل مشکل XOR و دایره در داخل و خارج
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) مشکل، توضیح梯度为什么会指数级缩小

## 问题(مشکل)

شبکه ی شما تنها یک لایه پنهان دارد که شامل 768 ورودی و 3072 ورودی است، یعنی 2,359,296 ورودی است.

روش ساده این است: یک وزن بگیرید، یک نقطه را تغییر دهید، یک بار دوباره به جلو حرکت کنید، افزایش یا کاهش وزن را اندازه بگیرید تا درجه وزن را بدست آورید. سپس این فرآیند را با هر وزن در شبکه تکرار کنید، هزاران مرحله تمرین و میلیون ها نقطه داده را تکرار کنید.

برعکس به گسترش حل این مشکل: یک بار به جلو به گسترش، یک بار به خلاف به گسترش، به حساب تمام ترازئۀ.

## مفهوم

### 将链式法则应用于网络 (قوانین زنجیره ای، برای شبکه ها اعمال می شود)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$،则$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$,即沿链条将导数相乘.

در شبکه های عصبی، 链条 یک سری از عملیات از ورودی به ضرر است. در هر سطحی از وزن استفاده، اضافه شدن و حرکت تابع،  خستگی عملکرد در مقایسه با محصول نهایی با هدف است.

### 计算图(گراف های محاسباتی)

هر بار پیش رو به انتشار می سازند یک نقاشی. هر نقطه یک عمل است.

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

پیش رو: عدد ارزش از چپ به راست流动。$x$و$w$ تولید$z_1 = w x$، اضافه کن$b$ بدست آور$z_2$,Sigmoid 产生激活值 $a$, تکرار استفاده از عملکرد خسارت$a$با هدف$y$

برعکس: تراژدی از سمت راست به سمت چپ$\partial L/\partial a$(نقصان با نرخ تغییر ارزش فعال) شروع، ضرب$\partial a/\partial z_2$(Sigmoid 的导数) ، بدست آورد$\partial L/\partial z_2$✿ دوباره تقسیم شده$\partial L/\partial b$(به خاطر$z_2 = z_1 + b$، مثل اينه$\partial L/\partial z_2$) و $\partial L/\partial z_1$بعدش$\partial L/\partial w = \partial L/\partial z_1 \cdot x$،$\partial L/\partial x = \partial L/\partial z_1 \cdot w$

در زمان پخش برعکس، هر یک از نقاط نقشه تنها یک کار را انجام می دهند: دریافت درجات انتقال بالا، ضرب به سمت محلی خود، انتقال دوباره به پایین.

### 前向与反向 (پیش رو به عقب)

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

پیشرو به انتشار تمام ارزشهای میانگین:z、a 和 هر لایه ی ورودها. پیشرو به انتشار نیاز به این ارزشهای برای محاسبه درجه است.

### 网络中的梯度流(در جریان درجه ای از طریق شبکه)

برای شبکه سه سطحی، تراژدی در طول هر سطحی در پی انتقال:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

هر طبقه ای در حال افزایش درجه به عنوان یک سیگمائید است.$a(1 - a)$, حداکثر ارزش 0.25 ((آن$a = 0.5$时) ・ 经过三层,梯度最多乘以 $0.25^3 = 0.0156$؛ از اون بالا ، پس از اون بالا$0.25^{10} = 0.000001$

### 梯度消失 (در حال ناپدید شدن)

این مسئله از بین رفتن تراجمی است. سیگمائید به طور کامل از 0 تا 1 فشار می آورد، که مقدار هدایتش همیشه کمتر از 0.25 است.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

این دلیل است که درونی Sigmoid 网络 تقریباً غیر قابل آموزش است. راه حل این است که ReLU  و متغیرهای آن، در کلاس 4 معرفی خواهد شد. در حال حاضر باید درک شود که برعکس به گسترش خود کار طبیعی است.

### 推导双层网络的梯度(درستهای محور برای شبکه دو لایه)

در زیر به شرح ریاضیات مشخص شده:$x$, خفیتی لایه و خروجی لایه هم استفاده از Sigmoid, خسارت برای متوسط اشتباهات

پیش رو:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

反向传播 (در حال حاضر در حال اجرا است):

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

هر درجه ضربات محوری است که از ضایعات در مقابل ردیابی حاصل می شود.

```figure
backprop-vanishing
```

## 动手实现(بنیادش کنید)

### 步骤 1: ارزش 节点(خطای 1: گره ارزش)

هر عدد در محاسبه به یک ارزش تبدیل می شود. این داده های خود را حفظ می کند و همچنین نحوه ایجاد آن را می داند، بنابراین می داند که چگونه به سمت برعکس در محاسبه درجه بندی می شود.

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

در حال حاضر هنوز هیچ درجه ای نیست (0.0), نیز هیچ تابع معکوس (空操作) وجود ندارد.`_children`记录 کنید که کدام ارزش  تولید شده است ارزش فعلی، برای اینکه بعداً برای نمودار به ترتیب بیشتری انجام شود.

### 步骤 2:带反向函数的操作(步骤 2: عملیات با عملکردهای عقب)

هر عملی یک ارزش جدید ایجاد می کند و تعیین می کند که چگونه به سمت عقب آن جریان می یابد.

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

برای اضافه کردن:$\partial(a+b)/\partial a = 1$،$\partial(a+b)/\partial b = 1$، بنابراین دو واردات مستقیماً دریافت و خارج می شوند.

برای مسافرت:$\partial(ab)/\partial a = b$،$\partial(ab)/\partial b = a$ هر وارداتی دریافتگر دیگری است که ارزش وارداتی را به مراتب درجات خروج ضرب می کند

`+=`به عنوان یک ارزش ممکن است توسط چندین عمل استفاده شود، تراژدی آن مجموع تمام راه های انتقال تا تراژدی است.

### 步骤 3: سیگمائید与损失(پای 3: سیگمائید و از دست دادن)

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

导数 برای سیگمائید$\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已经算出来 $\text{sigmoid}(x) = s$, مستقیم تکرار , بدون نیاز به اضافه حساب

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为$(\text{predicted} - \text{target})^2$                                                                                                                                                                                                                                                              

### 步骤 4:反向传播(پای 4: گذرگاه عقب)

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

از خسارت شروع شد (در درجه) = 1.0$dL/dL = 1$), در طول ترتیب پس از نمودار برعکس جهت سراسر.`_backward`تا درجه به بچه اش بده

### 步骤 5:طبق و شبکه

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

نورون ها  دریافت ورودی، محاسبه اضافه وزن و با تعویض، دوباره استفاده از سیگمائیدها$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(شبینی) ――طبق است نیورون 列表,شبکې است طبق 列表。`parameters()`روش جمع آوری تمام ارزش های قابل یادگیری برای ما تازه

### 步骤 6: آموزش XOR( مرحله 6: قطار در XOR)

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

观察损失下降―― از پیش بینی تصادفی تا خروجی XOR صحیح، کل فرآیند کاملاً توسط تراژدی محاسبه شده در جهت مخالف انتشار٬ در جهت صحیح، وزن و وزن را کاهش می دهد٬

### 步骤 7:圆内外分类(پای 7: طبقه بندی دایره)

در کلاس دوم، شما دست به دست تنظیم شده است در حال حاضر اجازه دهید شبکه خود را یاد بگیرند.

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

در این حالت، استفاده در صورت استفاده در صورت کاهش در سطح آنلاین (SGD): هر نمونه بعد از بروز رسانی وزن، نه جمع آوری کل دسته بندی.

无需手动调整,网络会自行发现圆形决策边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(استفاده کنید)

PyTorch با استفاده از چند خط در حال توان انجام تمام کارها.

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

`loss.backward()`به خاطر تو`total_loss.backward()`،`optimizer.step()`برای نوشته های دست`p.data -= lr * p.grad`،`optimizer.zero_grad()`به خاطر تو`net.zero_grad()` الگوریتم مشابه، به دست آوردن قدرت در سطح صنعتی.  PyTorch  پردازش GPU 加速、混合精度 (مختل دقیق)  梯度检查点 (Gradient Checkpointing) و صدها طبقه شبکه، اما برعکس گسترش هنوز هم در همان حساب و نقشه اعمال همان قانون زنجیره ای است.

训练先执行前向传播,再执行反向传播,然后更新权重──推理(اینفرنس) فقط运行前向传播,没有梯度,也不更新权重── این تفاوت مهم است، زیرا محیط تولید اجرای است推理──调用 کلاود یا GPT مانند API 时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词,用于诊断任意神经网络中的梯度问题(消失、爆炸、NaN)

## تمرینات

1. برای ارزش افزوده`__sub__`方法 $(a - b = a + (-1 \cdot b))$، و بعدش انجامش داد`__neg__`روش...$(a - b)^2$等 ساده بیان دست حساب تراژدی، در مقایسه با نتایج تحقق، اثبات درست بودن

2. برای ارزش افزوده`relu`方法(输出 $\max(0, x)$،$x \gt 0$时导数为1,否则为0) ―― با استفاده از ریلو 替换隐藏层的Sigmoid,再次训练 XOR 并比较收速度――应见训练更快,这为第04 课作预告――

3. برای تحقق ارزش کل عدد`__pow__`روش... با آن خواهد بود`mse_loss`替换为规范的 `(predicted - target) ** 2`بیان، تراژدی تایید با تحقق اولیه

4. در چرخه آموزش اضافه شدن تراز درجه`backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4层以上,使用Sigmoid),比较有无剪切时的损失曲线──这是应对梯度爆炸的第一防线──

5. 构建一个可视化: آموزش XOR 后, طباعت در شبکه هر عنصر در تراژدی, پیدا کردن تراژدی حداقل لایه.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- Rumelhart、Hinton و Williams,通过反向传播误差学习表示(تعارف نمایشگرها با اشتباهات گسترش به عقب)(1986):使反向传播成为主流并开启多层网络训练的论文
- 3Blue1Brown,神经网络(شبکه های عصبی)https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): بهترین توضیح در مورد جریان های ضد ترویج و در شبکه
