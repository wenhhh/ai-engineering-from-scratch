# 感知机 ((البرسبترون)

> 感知机(Perceptron) هي الوحدة الأساسية للشبكة العصبية (Neural Network)  التفريق والانفصال، والتي تتضمن الوزن والانحراف والقرارات.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- باستخدام Python من الصفر لتحقيق الإدراك، بما في ذلك الوصول إلى الحكم والتحديث والعمل التنفيذي للخطوة
- 解释为什么单个感知机只能解决线性可分 (线性可分) المشكلة ،并演示学习异或                                                                                                                                                                                                                                               
- 组合或门(OR) 、与非门(NAND) 和与门(AND),构建多层感知机(Multi-Layer Perceptron,MLP) لتحل مشكلة XOR 
- استخدام Sigmoid  فعالة وظيفة مع معكس الاتجاه نشر(الترويج الخلفي) تدريب شبكة مزدوجة، جعلها تلقائيا XOR

## مشكلة (المشكلة)

أنت تعرف بالفعل حجم (((نقل) و نقطة ((قطعة)) المنتج ، ويعرف أيضا أن الموجة يمكن أن يُدخِل تغيير لتغيير للخروج. ولكن كيف الآلة * تعلم* يجب أن تتبنى أي نوع من التغييرات؟

感知机回答了这个问题──它是一种 أسهل آلة تعلم: 接收输入、乘以权重(重量)、加上偏置(偏置(偏置), ثم اتخاذ قرارات ثنائية, وإعادة إجراء التنظيم── بس هذا و قد.

فهم فهم آلة الإدراك، فهمت أيضاً ما هو بالضبط في البرمجة: تعديل القيمة العددية حتى تكون المخرجات متوافقة مع الحالة الفعلية.

## مفهوم (المفهوم)

### نُور واحد، قرار واحد

感知机接收 $n$个输入,将每输入乘以相应权重后求和,加上偏置,再将结果传入激活函数(Activation Function)

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接: لو加权和加上偏置 $\ge 0$,就输出 1; وإلا输出 0

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

هذا هو خطيّة (بالإنجليزية: This is a lineary classifier) ، والوزن والمنحدرات تعريف خط مستقيم (بالإنجليزية: In higher dimension midwin is superplane، Hyperplane) ، وسوف يُنفّذ الفضاء في منطقتين (بالإنجليزية: Inference space divides into two regions).

### 决策边界 (حدود القرار)

للانتقالين، فهم الفرصة في الفضاء الثاني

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

مباشرة على جانب واحد من النقاط المنزلة 0، والجانب الآخر من النقاط المنزلة 1.. التدريب سوف تتحرك على هذا الخط المباشر حتى يتمكن من تحديد الفئة بشكل صحيح..

### 學习规则 (قاعدة التعلم)

قواعد تعلم 感知机很简单:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

إذا كان التوقعات صحيحة$\text{error} = 0$,不作任何修改── إذا كان التوقعات 0、 التوقعات الفعلية 1٬ فإن الوزن زيادة؛ إذا كان التوقعات 1、 التوقعات الفعلية 0٬ الوزن خفض ٬ معدل التعلم ((معدل التعلم) تحكم في حجم كل عملية ضبط‬

### XOR 问题(مشاكل XOR)

لقد واجهت الحدود هنا انظر إلى هذه المعلومات

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

و 和 OR هو خطة يمكن أن تُفصل: رسم 条 直线就能把输出为 0 的点与输出为 1 的点分开;;

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

هذا هو الحد الأساسي: أن جهاز الإدراك الوحيد يمكن أن يحل فقط مشكلة يمكن أن تكون قائمة.

الحل هو أن تتمكن الآلة الشعورية من تركيب قرارين خطيتين إلى قرار غير خطي، بحيث يتم حل مشكلة XOR ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

```figure
perceptron-boundary
```

## 动手实现(بنيها)

### 步骤 1:Perceptron 类(خطوة 1: فئة Perceptron)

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

### الخطوة الثانية: تدريب المعلومات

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

### 步骤 3: مشاهدة XOR 学习失败(خطوة 3: مشاهدة XOR فشل)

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

انها لا تحصل أبداً على التحول. هذا يظهر مباشرة أن الجهاز العاطفي الوحيد لا يستطيع تعلم XOR.

### 步骤 4: استخدام اثنين من الطبقات شبكة حل XOR(خطوة 4: حل XOR مع طبقتين)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$◊把三个感知机组组合起来:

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

نتائج الحالات الأربعة صحيحة. إنّه من الممكن أن تكون هناك حدود لا يمكن أن تُنتج من خلال جهاز الإحساس.

### الخطوة 5: تدريب شبكة طبقتين

步骤 4 الوزن في المرحلة 4 هو المحدد يدويا. هذا فعال على XOR، ولكن في المشكلة الواقعية لا يمكنك معرفة مسبقا الوزن الصحيح، لذلك لا يمكن أن تأخذها.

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

هذا مع الخطوة 4 هناك فرقين رئيسيان. أولاً، سيغمايد استبدل وظيفة الخطوة: هو مسطح، لذلك هناك درجة (Gradient)`train`方法将错误从输出层反向传到隐藏层 (طبقة مخفية) ، وفقا لكل وزن على مساهمة الفشل في المعدل لتعديل الوزن.

هذا هو المرحلة الثالثة`d_output`和 `hidden_deltas`المبدأ الرياضي الخلفي، هو وضع قاعدة سلسلة (قاعدة سلسلة) تطبيق على شبكة الحساب على الخريطة.

## 实际应用(استعمل ذلك)

فقط من الصفر تحقق وظيفة، من خلال إدخال واحد يمكنك الحصول على:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

فقط تحتاج إلى خمسة خطوات.`Perceptron`类做的是同事──sklearn 版本也提供收检查、多种损失函数(Loss Function) و稀疏输入支持, ولكن الدورة الأساسية هي نفسها تماما: طلب الوصول وال、 تطبيق المرحلة الصاعدة 、出错时更新权重──

التباين الحقيقي موجود الآن على الحجم.

- يتم استبدال 阶跃函数 باسم Sigmoid、修正线性单元(Rectified Linear Unit,ReLU) أو غيرها من المفردات المُسطحة
- 通过反向传播自动学习权重 (من خلال التوسع إلى التوسع الذاتي)
- 网络层数增加:3层,10层,100层以上
- المبدأ الأساسي لا يتغير: كل طبقة من الصادرات من الطبقة العليا خلق خصائص جديدة

单个感知机只能画直线――把它们堆叠起来,就能画出任意形――

## 交付成果(شحن ذلك)

本课产出:
- `outputs/skill-perceptron.md`: شرح متى استخدام الملفات المهنية من بنية واحد أو متعددة المستويات

## 练习(تمارين)

1. تدريب جهاز استشعار لتحقيق مع غير منابذة ((NAND، انها بوابة منطقية عامة، أي حلقة منطقية يمكن أن تكون من قبل NAND)
2. 修改 Perceptron 类,记录每个训练轮次(Epoch)$w_1 x_1 + w_2 x_2 + b = 0$‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬
3. بناء جهاز استشعار لديه 3 مدخلات، فقط عندما يكون 2 مدخلات على الأقل لمدة 1 ساعة فقط تنتج 1 ((أي أغلبية وظيفة التصويت)  هل هذه المسألة خطية قابلة للتصوير؟ لماذا؟

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- فرانك روزنبلات،感知机:大脑信息储存与组织的概率模型 ((الفهام: نموذج محتمل لتخزين المعلومات والتنظيم في الدماغ)(1958):开创这一研究方向的原始论文
- مينسكي و بابرت،感知机 (Perceptrons)(1969): دليل على أن الشبكة الواحدة لا يمكن حل مشكلة XOR  كتابة، مما جعل دراسة الجهاز التعرفي توقف لمدة عشر سنوات تقريبا
- مايكل نيلسن،神经网络与深度学习(شبكات العصبية والتعلم العميق)第 1 章 (http://neuralnetworksanddeeplearning.com/): مفتوحة على الانترنت قراءة، في طريقة مرئية ممتازة تفسير كيفية تشكيل الشبكة
