# 链式法则与自动微分(سلسل قاعده و تمایز خودکار)

> هرکس که می تواند از شبکه های عصبی یاد بگیرد، پشت سرش از قانون زنجیره ای جدا می شود.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## 学习目标 (هدف های یادگیری)

- 构建最小自动求导(Autograd) موتور، با استفاده از ارزش 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff) محاسبه梯度
- استفاده拓排序(Topological Sort),实现计算图(گراف محاسباتی)
-  فقط با استفاده از از صفر تحقق خود را جستجو موتور، ساخت چند لایه احساس دستگاه ((Multi-Layer Perceptron،MLP)并训练它学习异或(XOR)
- استفاده از مقدار محدودی تفاوت های {\\displaystyle {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb {\\mathbb}}}}}

## باید مشکل رو حل کنم

شما در حال حاضر به دنبال یک راهبری از یک تابع ساده هستید. اما شبکه عصبی یک تابع ساده نیست، بلکه یک مجموعه از صدها تابع:矩阵乘法,加偏置,应用激活函数,再次进行矩阵乘法,Softmax,交叉损失,  Cross-Entropy Loss) 输出, محصول, نتیجه یک تابع, مجموعه, دوباره مجموعه,

訓練 شبکه نیاز به دریافت ضرر در هر درجه وزن دارد.

链式法则提供数学基础, خودکار微分提供计算算法──结合, می تواند به هر تابع پیچیده محاسبه دقیق تراژدی, زمان مصرف با یک بار پیش رو محاسبه به طور正比──

PyTorch、TensorFlow و JAX هم بر این اساس هستند.

## 核心概念 (تصوری)

### 链式法则(قاعده زنجیره)

اگر$y = f(g(x))$،则$y$برای$x$导数为:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

در طول زنجیره پیچیده، هر حلقه به سمت خود در سطح خود نقش می گذارد.

مثلا:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

复合层数增加时,链条也随之延长:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

هر لایه از شبکه عصبی، بخشی از این زنجیره است.

### 计算图(گراف محاسباتی)

计算图把链式法则可视化: هر运算对应一个节点――数据沿图向前流动,梯度沿图向后传播――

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

در هر نقطه از طریق استفاده از قانون زنجیره، تراژدی را از خروجی به خروجی منتقل کنید.

### پیش رو مدل و برعکس مدل (پیش رو مدل و برعکس مدل)

در حسابداری، دو روش وجود دارد.

**前向模式（Forward Mode）**از واردات و خروج، خواهد شد که تعداد به جلو پخش شود.$dx/dx = 1$، دوباره از طریق هر نوع تراکنش.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**از پیدایش به بیرون، در حال گسترش است.$dy/dy = 1$، دوباره برعکس ترتیب از طریق هر عملیات.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

در شبکه های عصبی میلیون ها ورودی وجود دارد، اما تنها یک ورودی وجود دارد.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### استفاده از برای偶数实现前向模式 (دو عدد برای حالت پیشرو)

借助对偶数 (Duple Numbers) ، مدل پیش رو می تواند به صورت بسیار ساده اجرا شود.$a + b\epsilon$، از جمله$\epsilon^2 = 0$

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

در این حالت، اطلاعات مربوط به هر نوع انتقال به طور خودکار از طریق هر نوع انتقال به طور خودکار منتشر می شوند.

### 构建自动求导引擎( موتور اوتوگراد)

موتور خودکشی نیاز به سه بخش دارد:

1. **数值封装（Value Wrapping）。**هر عدد را به یک شی بسته بندی کنید، ارزش عدد و درجه آن را حفظ کنید.
2. **计算图记录（Graph Recording）。**هر بار وارد کردن اسناد کار و همچنین تابع تراژدی محوری محاسبه شده است.
3. **反向传播（Backward Pass）。**برای انجام تدوین و ترتیب حساب، تکرار تدوین و ترتیب، در هر نقطه استفاده از قانون زنجیره ای.

پایتورچ`autograd`درست اينهاست که ميخواي بکني`torch.Tensor`类封装数值; تنظیم `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度――

### مکانیسم داخلی PyTorch خودآتحرک

وقتی می نویسی اینجور چیزی

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

پایتورچ 内部会:

1. برای`x` ایجاد یک تنظیم شده `requires_grad=True``Tensor`节点
2. هر بار که کار مي کنه`**``*``+`) تمام ایجاد نوین نقاط،并记录反向计算函数
3. 调用 `y.backward()`, در طول ثبت شده حساب نمودار触发 مدل برعکس خودکار
4. هر نقطه از`grad_fn`计算 درجه درجه,并把梯度传给父节点
5. 通过加法将梯度累积到 `.grad`属性中، نه پوشش ارزش قدیمی

این یک نمودار متحرک است، به طور خلاصه تعریف شده است: هر بار به طور پیش رو محاسبه می شود. بنابراین، از طریق PyTorch 模型 می توان از شرایط مختلف استفاده کرد.

```figure
chain-rule
```

## 动手构建(بنیاد آن)

### 第1 步: ارزش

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

هر یک`Value`保存数值、梯度(初始为零)、反向计算函数، و همچنین اشاره به تولید این ارزش از زیر节点.

### مرحله دوم: حمایت از تراژدی تعقیب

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

هر运算创建一个闭包 (闭包) ، مسئول محاسبه در سطح،并乘以上游梯度 (并乘以上游梯度)`out.grad`استفاده`+=`, برای رسیدگی به شرایطی که یک ارزش در چندین عملیات شرکت می کند.

### 第3 步:反向传播 ((پاس برگشت)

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

拓排序 اطمینان حاصل کنید که بعد از محاسبه کامل تراژدی هر یک از نقاط، فقط به انتقال به این بخش ادامه دهید.$dy/dy = 1$)

### مرحله چهارم: سایر عملیات مورد نیاز موتور

基础 ارزش 类支持加法、乘法和 relú―― در واقع موتور خودکشی هدایت نیز نیاز به عملیات بیشتری دارد٬ زیر این عملیات برای پشتیبانی از ساخت شبکه های عصبی:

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

کلید اینجا تکرار است:`__sub__`و`__truediv__`با استفاده از تعریف های موجود، قوانین زنجیره ای در طول لایه های زیر از اضافه ها، ضربات و ضربات، و بنابراین نیازی به نوشتن قوانین دیگر نیست، همچنین می توان به یک درجه صحیح رسید.

### 第5 步: از صفر ساخت میکرو تایی های متعددی

با یک کلاس کامل ارزش، می توان شبکه های عصبی ساخت. نیازی به پیتورچ نیست.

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

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)``Layer`یه گروه از مغز ها`MLP`چند طبقه هم جمع ميشه هر وزن يک`Value`، به همین دلیل调用`loss.backward()`تا هر پارامتر درجه رو پخش کنه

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

این همان میکروگراید است: با استفاده از پایتون و میکروگراید، چرخه آموزشی کامل شبکه عصبی را به دست می آورد.

### 第6 步:梯度检查 (تحقیق درجه)

چگونه می توان تشخیص داده که متغیرات خودکار درست است؟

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

با استفاده از یک عبارت پیچیده تست انجام:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

در زمان محاسبه جدید، بررسی درجه بندی ضروری است. در زمان انتشار مخالف، بررسی ارقام را می توان کشف کرد.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### 第7 步: با دست حساب نتیجه هسته ای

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

دست حساب هسته ای:`y = relu(x1*x2 + 1)`✿ به خاطر`x1*x2 + 1 = 7 > 0`,relu 在此等于恒等函数
`dy/dx1 = x2 = 3`،`dy/dx2 = x1 = 2`◊ نتایج موتور با حسابداري همسان است

## 实际使用(استفاده کنید)

### با پیتورچ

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

梯度一致── موتور شما با PyTorch  نتایج مشابهی را به دست آورد، زیرا از روش ریاضی مشابه استفاده می شود: از طریق قانون زنجیره ای به طور خودکار به صورت متناوب به صورت متناوب تقسیم می شود──

### بیشتر پیچیده تر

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

## 交付成果(باده اش)

本课产 出:
- `outputs/skill-autodiff.md`: برای ساخت و تنظیم مهارت های سیستم های خودکشی
- `code/autodiff.py`: حداقل موتور خودکشی که می تواند گسترش یابد

در این کلاس ارزش ساخته شده، پایه ی چرخه آموزشی شبکه های عصبی مرحله 3 است.

## تمرینات

1. برای ارزش افزوده`__pow__`, به آن حمایت کنید`x ** n`❖ تایید$\frac{d}{dx}(x^3)$در$x=2$时等于`12.0`

2. 添加激活函数 `tanh`❖ تایید$\tanh'(0) = 1$و همچنین$\tanh'(2) = 0.0707$(تقريب ارزش)

3. برای ساخت یک مغز:`y = relu(w1*x1 + w2*x2 + b)`△ حساب تمام پنج درجه,并与 PyTorch 核对──

4. استفاده از عدد偶 برای تحقق مدل پیش رو خودکار`Dual`类,验证 این با موتور موډ برعکس به همان مقدار هدایت می کند.

### 提示(مسلحات)

**练习 1。** `Value`در حال تعریف شده`__pow__`✿ خواندنش`_backward`، تاییدش کن که براي انتقال به سطحي استفاده شده$n x^{n-1}$✿运行`x = Value(2.0)``y = x ** 3``y.backward()`،`x.grad`باید به 12.0

**练习 2。**در`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$✿ با تفاوت های محدود خودت$\frac{\tanh(x + h) - \tanh(x - h)}{2h}$ انجام هسته ای، در $x = 0$و$x = 2$处必须一致――

**练习 3。**استفاده کن`Value`ساخت و ساز`w1*x1 + w2*x2 + b`، اپلیکیشن`relu`, دوباره استفاده`backward` با پیتورچ نسبت به پیش از دست`relu`.درآمدی درست`w1`                                                  `x1`اگر为负 باشد، تمام پنج درجه برابر به صفر است.

**练习 4。**در هر`Dual`در میان ذخیره یک عدد و یک عدد هدایت، ضرب فکری استفاده از ضرب فکری$(a, a')(b, b') = (ab, a'b + ab')$در حال حاضر، در حال حاضر، در حال بررسی این است که آیا یک موتور با یک حالت برعکس در حال مقایسه با یک موتور با یک عملکرد مشابه است.`x.grad`

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): با استفاده از قابل مشاهده توضیح قانون زنجیره ای در شبکه های عصبی
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html): سیستم عملی
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767): جامع علمی
