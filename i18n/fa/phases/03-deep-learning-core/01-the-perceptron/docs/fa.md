# 感知机 ((Perceptron)

> 感知机 (Perceptron) واحد اساسی شبکه عصبی (Neural Network) است.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- با استفاده از پایتون از صفر تحقق احساس ماشین، شامل权重更新规则和阶跃激活函数 (Step Activation Function)
- توضیح اینکه چرا دستگاه های درک تنها می توانند مشکلات را حل کنند (Linearly Separable)
- 组合或门(OR) 、与非门(NAND) 和与门(AND) ، ساخت دستگاه های حسابی چند لایه (Multi-Layer Perceptron,MLP) برای حل مشکل XOR
- استفاده از سیگمائید  فعال کردن تابع و ضد به گسترش

## 问题(مشکل)

شما در حال حاضر در حال فهمیدن در طول وکتور و نقطه تولید، همچنین می دانید که矩阵 می تواند در حال تغییر در در حال تغییر در در حال تغییر در در حال تغییر در در.

感知机回答了这个问题――它是一种最简单的学习机:接收输入、乘以权重 (重量) 、加上偏置 (偏置) ٬偏置 (偏置) ٬然后做出二元决策,再进行调整――仅此而已―― تمام شبکه های عصبی این ایده را به لایه ای جمع و جور می کنند و به صورت کامل می کنند。

درک درک ماشین، همچنین درک کردن در کد  یادگیری دقیقا چیست: تنظیم مقدار عددی، تا زمانی که محصول با وضعیت واقعی سازگار باشد.

## مفهوم

### یک مغز، یک تصمیم گیری

感知机接收 $n$个输入,将每个输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 () 

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接: اگر加权和加上偏置 $\ge 0$,就输出 1;否则输出 0

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

این یک خطی است که در طول طول آن یک خط مستقیم است.

### 决策边界 (حدود تصمیم گیری)

برای دو ورودی، احساس فرصت در فضای دو بعدی یک خط مستقیم را نقاشی کنید:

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

راستین یک طرف تمام نقطه ها از 0 خارج می شوند، در طرف دیگر تمام نقطه ها از 1 خارج می شوند. تمرین این راستین را حرکت می دهد تا زمانی که آن را درست جدا کند.

### 学习规则 (قاعده یادگیری)

قوانین یادگیری دستگاه درک بسیار ساده است:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

اگه پیش بینی درست باشه$\text{error} = 0$,不作任何修改──如果预测为 0、实际应为 1,权重增加;如果预测为 1、实际应为 0,权重减小──学习率(学习率) کنترل幅每次调整──

### مشکل XOR 问题(مشكلة XOR)

感知机在这里遇到了局限性.

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

و 和 OR 是线性可分的: نقاشی یک条直线就能把输出为 0 的点与输出为 1 的点分开;; XOR 则不行;;

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

این یک محدودیت اساسی است: یک دستگاه حسگر تنها می تواند مسائل مربوط به ارتباط را حل کند. مینسکی و پپر در سال 1969 این را ثابت کردند و در دهه های اخیر، تحقیقات شبکه های عصبی تقریباً در حالت توقف قرار گرفتند.

راه حل این است که دستگاه های ادراک را به چند لایه قرار دهد. دستگاه های ادراک چند لایه می توانند دو تصمیم گیری خطی را به یک تصمیم غیر خطی ترکیب کنند تا مشکل XOR را حل کنند.

```figure
perceptron-boundary
```

## 动手实现(بنیادش کنید)

### 步骤 1:Perceptron 类( مرحله 1: کلاس Perceptron)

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

### 步骤 2: آموزش منطق门( مرحله 2: آموزش دروازه های منطق)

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

### 步骤 3: مشاهده XOR 学习失败(پای 3: مشاهده XOR شکست)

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

این به طور مستقیم نشان می دهد که یک دستگاه درک نمی تواند XOR را یاد بگیرد.

### 步骤 4: با استفاده از دو لایه شبکه حل XOR( مرحله 4: حل XOR با دو لایه)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$◊                                                                                                                                                                                                                                                              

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

نتایج چهار حالت درست است. دستگاه های حس را به چندین لایه جمع می کند که می تواند یک دستگاه حس را تشکیل دهد که نمی تواند مرز تصمیم گیری را ایجاد کند.

### 步骤 5: آموزش دو لایه شبکه

步骤 4 در این مرحله وزن دستکاری است. این برای XOR موثر است، اما در مسائل واقعی شما نمی توانید وزن صحیح را پیش بینی کنید، بنابراین نمی توانید به حرکت بروید. راه حل این است که با استفاده از تابع Sigmoid  جایگزین مرحله ی پرتاب، از طریق انتقال خودکشی در حال یادگیری وزن است.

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

این با مرحله 4 دو تفاوت کلیدی دارد. اول، سیگمائید جایگزین تابع مرحله ای می شود:`train`方法将错误从输出层反向传到隐藏层 (Hidden Layer) ، مطابق با هر وزن به سهم اشتباهات متناسب با وزن تنظیم کنید.

این برای کلاس سوم ساخته شده`d_output`و`hidden_deltas`اصول ریاضیات پشت سر، این است که قانون زنجیره ای را به شبکه حسابداری اعمال کنیم.

## 实际应用(استفاده کنید)

刚才从零实现的功能,通过一次导入就能获得:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

فقط بايد پنج خط بنويس`Perceptron`类做的是同一件事──sklearn 版本还提供收检查、多种损失函数(Loss Function) و稀疏输入支持,但核心循环完全一样:求加权和、应用阶跃函数、出错时更新权重──

تفاوت واقعی در مقیاس فعلی وجود دارد. شبکه های محیط تولید تغییراتی را به دنبال می کنند:

- 阶跃函数 به عنوان Sigmoid 修正线性单元 (→ 阶跃函数) یا دیگر 平滑激活函数 جایگزین می شود
- 通过反向传播自动学习权重 (第 03 课)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
-  اساس اصول تغییر نمی کند: ایجاد ویژگی های جدید در هر لایه از سطح بالا

单个感知机只能画直线――把它们堆叠起来,就能画出任意形――

## 交付成果(باده اش)

本课产 出:
- `outputs/skill-perceptron.md`توضیح اینکه چه زمانی از ساختار یک یا چند لایه استفاده می شود

## تمرینات

1. آموزش یک دستگاه حسگر برای تحقق با غیرمنطق (NAND) ، آن یک در منطقی عمومی است، هر مدار منطقی می تواند توسط NAND ساخته شود.
2. 修改 Perceptron 类,记录每训轮次(Epoch) 的决策边界($w_1 x_1 + w_2 x_2 + b = 0$✿✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿
3.  ساخت یک دستگاه حسابی با 3 ورودی، فقط در آن حداقل 2 ورودی برای 1 ساعت و تولید 1  یعنی اکثریت رای دادن تابع) 

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- فرانک روزنبلات،感知机:大脑信息储存与组织的概率模型 (فرانک روزنبلات،感知机:大脑信息储存与组织的概率模型)
- منسکی و پپر،感知机 ( Perceptrons)(1969): اثبات یک سطحی شبکه نمی تواند مشکلات XOR را حل کند، باعث می شود تحقیقات در مورد این موضوع به مدت نزدیک یک دهه متوقف شود
- مایکل نیلسن،神经网络与深度学习(شبکه های عصبی و یادگیری عمیق)第 1章 (http://neuralnetworksanddeeplearning.com/): رایگان در اینترنت خواندن، به روش قابل مشاهده توضیح چگونه دستگاه های حسگر شبکه تشکیل می دهند
