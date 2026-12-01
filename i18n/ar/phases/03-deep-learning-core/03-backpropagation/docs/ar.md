# 从零实现反向传播(الانتشار الخلفي من الصفر)

> النتائج: التوسع العصبي هو جعل التعلم أصبح ممكنة.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 學习目標 (تعليم أهداف)

- 实现基于值的自动求导(Autograd) محرك،构建计算图(حساب الرسم البياني)并通过拓排序(Topological Sort)计算梯度
- استخدام قانون السلسلة قاعدة السلسلة)推导加法、乘法及 Sigmoid 的反向传播
- فقط باستخدام نفسها من الصفر التحقق من محرك التنقل المضاد، تدريب شبكة متعددة المستويات لحل مشكلة XOR ودورات داخل خارجها
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) مشكلة، شرح梯度为什么会指数级缩小

## مشكلة (المشكلة)

شبكة الإنترنت تمتلك طبقة واحدة فقط خفية، تحتوي على 768 إدخال و 3072 خروج، أي 2,359,296 وزن.

الطريقة البسيطة هي: أخذ وزن واحد، تحليل نقطة واحدة، إعادة التنقل مرة أخرى إلى الأمام، قياس الخسارة صعودًا أو هبوطًا، حتى تحصل على درجة الوزن.

حل التوزيع المضاد هذه المشكلة: مرة واحدة إلى الأمام والتوزيع مرة واحدة إلى الأمام، والتي تعتبر كل التدابير.

## مفهوم (المفهوم)

### 将链式法则应用于网络 (قاعدة السلسلة، تطبق على الشبكات)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$،$\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, أي على طول سلسلة ستدير العدد

في شبكة العصبية، 链条 هي سلسلة من العمليات من الإدخال إلى الخسارة.

### 计算图( الرسوم البيانية الحسابية)

كل مرة في الجهة الاولى يتم بناء صورة واحدة. كل نقطة هي عملية (عدد الفعل والاضافات والسيمونات) ، كل جانب يمثل قيمة الجهة الاولى و بعد الجهة الاولى.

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

前向传播: عدد القيمة من اليسار إلى اليمين流动。$x$和 $w$ تكوين $z_1 = w x$, إضافة$b$-حصل على$z_2$, سيغمايد  تولد قيمة تحريك $a$, استعادة وظيفة الخسارة$a$مع الهدف$y$.

التنقل المتجه: التعدد من اليمين إلى اليسار$\partial L/\partial a$(خسارة مع ارتفاع معدل التغيرات)$\partial a/\partial z_2$(Sigmoid 的导数) ، حصلت على$\partial L/\partial z_2$۞再分为$\partial L/\partial b$(لأنها$z_2 = z_1 + b$، إنه مثل$\partial L/\partial z_2$) و $\partial L/\partial z_1$بعد ذلك$\partial L/\partial w = \partial L/\partial z_1 \cdot x$،$\partial L/\partial x = \partial L/\partial z_1 \cdot w$.

عندما ينتشر في الاتجاه المضاد، كل نقطة في الرسم تقوم بشيء واحد فقط: تتلقى التسلسل المترتبة على الطرف العلوي، وتضاعف معدل التسلسل المحلي الخاص بها، وتتسلل مرة أخرى إلى الطرف السفلي.

### 前向与反向 ((القدمة مقابل الخلف)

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

قبل الالتسجيل والتحفظ في جميع القيم الوسطى:z、a 和 كل طبقة من الدخلات.

### 网络中的梯度流(تدفق الدرجة عبر الشبكة)

بالنسبة للشبكة الثلاثة مستويات، التسلسل على طول كل مستوى:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

كل طبقة ستضرب الدرجة بـ (سيغمويد)$a(1 - a)$, أقصى قيمة: 0.25$a = 0.5$时) ―― عبر ثلاث طبقات، تراجعة أكثر ضربا $0.25^3 = 0.0156$-أجل، لقد مرّت$0.25^{10} = 0.000001$.

### 梯度消失 ((معدلات تختفي)

هذا هو مشكلة اختفاء التدرج. سيتم تخفيض الصادرة من التدرج إلى 0 و1 ، والتي تكون دائماً أقل من 0.25.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

هذا هو السبب في أن شبكة سيغمويد العميقة لا يمكن تدريبها تقريبا. طريقة الحل هي ReLU  ومتغيراتها، والصف الرابع سوف يقدم.

### 推导双层网络的梯度(توجيهات الدرجات لشبكة 2 طبقات)

:: النتائج المحددة للرياضيات$x$، خفية الطبقة والخروج الطبقة هي استخدام Sigmoid، خسارة للخطأ المتوسط في المربع،MSE)

قبل الالتفاف:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل، في المقابل.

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

كل درجة هي ضربات من الضرر المباشر المحلي الذي يحصل عليه من الضرر المقابل للتتبع.

```figure
backprop-vanishing
```

## 动手实现(بنيها)

### 步骤 1:القدر 节点(الخطوة 1: عقدة القيمة)

كل عدد في الحساب يصبح قيمة واحدة. يحتفظ ببياناته ودرجاتها و طريقة إنشاؤها، لذلك تعرف كيف تتحول إلى درجات الحساب.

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

حاليا لا يوجد درجة ((0.0) ، ولا يوجد فعل مضاد للجهة ((空操作) 👇`_children`سجل أي قيمة قد أدت إلى قيمة الحالية، من السهل بعد ذلك إجراء ترتيبات توسيعية للصور.

### 步骤 2:带反向函数的操作(خطوة 2: عمليات مع وظائف تراجعية)

كل عملية تخلق قيمة جديدة، وتحدد التدريج كيفية العكس نحو التدفق من خلالها.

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

对于加法:$\partial(a+b)/\partial a = 1$،$\partial(a+b)/\partial b = 1$، لذلك اثنين من المدخلات هي مباشرة استلام ومخرج درجة.

对于乘法:$\partial(ab)/\partial a = b$،$\partial(ab)/\partial b = a$ كل إدخال يتلقى قيمة إدخال آخر مضاعفة على درجة الإخراج‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

`+=`إلى关重要―― قيمة واحدة يمكن استخدامها من قبل العديد من العمليات، ودرجة هي مجموع جميع الطرق التي تنتقل إلى درجة.

### 步骤 3: سيغمويد مع الخسارة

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

سيقمويد 的导数为 $\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已经算出 $\text{sigmoid}(x) = s$, مباشرة , لا حاجة إلى إضافية

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为 $(\text{predicted} - \text{target})^2$نستخدم القيمة الإضافية للخفض

### 步骤 4:反向传播(خطوة 4: مرور للخلف)

التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التالي: التخطيط التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التابع: التخطيط التنفيذيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيري: التخطيط التنفيريط: التخطيط للتنفيذ:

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

من الخسارة بدأت ((معدل = 1.0 ، لأن $dL/dL = 1$), على طول الترتيبات وراء الرسم العكسي`_backward`سوف يُنقل الدرجة إلى نقطة

### 步骤 5:طبقة و شبكة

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

العصبية  استلام إدخال، حساب وزيادة وزيادة مع وضع، إعادة تطبيق Sigmoid.$\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(شباعة)。 الطبقة هي 列表神经元, الشبكة هي 列表层。`parameters()`طريقة جمع كل القيمة التي يمكن تعلمها، لتحديثها.

### الخطوة 6: تدريب XOR(خطوة 6: تدريب على XOR)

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

观察损失下降── من التنبؤ المزمن إلى إصدار XOR الصحيح، فإن العملية بأكملها تتحرك بالكامل من خلال التسجيل الحسابي المضاد للنقل والتنفيذ في الاتجاه الصحيح──

### 步骤 7:圆内外分类(خطوة 7: تصنيف الدائرة)

في الدروس الثانية، أنت تحكم يدوياً في الوزن الداخلي والخارج، الآن دع الشبكة تتعلم نفسك.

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

هنا استخدام على الانترنت حسب التسلسلات: كل نموذج بعد تحديث الوزن، بدلا من جمع الكمية بأكملها.

无需手动调整,网络会自行发现圆形决策边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(استعمل ذلك)

بايتورش باستخدام عدة خطوط على إنجاز كل العمل.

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

`loss.backward()`على صلة بك`total_loss.backward()`،`optimizer.step()`على اليد`p.data -= lr * p.grad`،`optimizer.zero_grad()`على صلة بك`net.zero_grad()` الجهاز نفسه، لتحقيق الصلة الصناعية القوة.‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

訓練先执行前向传播,再执行反向传播,然后更新权重──推理(إستعراض) فقط运行前向传播, بدون梯度, ولا يجدد الوزن.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词,用于诊断任意神经网络中的梯度问题(消失、爆炸、NaN)

## 练习(تمارين)

1. 类添加值 `__sub__` طريقه $(a - b = a + (-1 \cdot b))$ثم تحقق`__neg__`طريقة$(a - b)^2$等 بسيطة التعبير عن التعدد، بالمقارنة مع النتائج التي تحقق، والتحقق من الصادقة.

2. لـ قيمة مضافة`relu`方法(输出 $\max(0, x)$،$x \gt 0$时导数为 1,否则为 0) ―― باستخدام relu 替换隐藏层的Sigmoid,再次训练XOR并比较收速度──应看到训练更快,这为第04 课作预告──

3. لتحقيق القيمة`__pow__`طريقة... سوف تستخدمها`mse_loss`替换为规范的 `(predicted - target) ** 2`تعبير، تطبيق التأثيرات مع التطبيق الأصلي.

4. في دورة التدريب في إضافة تراجعة خفض`backward()`后将所有梯度剪到 [-1, 1]──训练更深的网络(4层以上,使用Sigmoid),比较有无剪时的损失曲线──这是应对梯度爆炸的第一道防线──

5. بناء رؤية: بعد تدريب XOR، طباعة درجة كل عنصر في شبكة، والعثور على أدنى مستوى درجة.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- روميل هارت ، هينتون و وليامز ، 通過反向传播误差学习表示 ((تعلم التمثيلات عن طريق الترويج الخاطئ للخلف) (1986): جعل التوسع المعاكس أصبح رئيسياً وفتح تدريبات شبكة متعددة المستويات
- 3Blue1Brown,神经网络(شبكات عصبية)https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): حول أفضل تفسيرات للتنشر المضاد والتيار المتوسط في الشبكة
