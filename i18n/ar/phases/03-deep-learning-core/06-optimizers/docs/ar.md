# 优化器(المتحسنين)

> 梯度下降 يخبرك إلى أي اتجاه تذهب، لكنه لا يوضح كيف تذهب بعيدا، بسرعة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- باستخدام Python من الصفر لتحقيق SGD 带动量的 SGD 亚当 和亚当W 优化器
- 解释 آدم's偏差修正(التصحيح البياسي) كيفية تعويض التدريب المبكر
- في نفس المهمة عرض آدم و لماذا مع L2 عادية آدم أفضل
- لتحولات CNN GAN و تحليلات تحديدات المعدات المعدلة

## مشكلة (المشكلة)

أنت حسابت التدابير، تعرف # 4,721  الوزن يجب أن يقلص من 0.003  لتقليل الخسارة. ولكن 0.003  هي ما الوحدة؟

التدريج العادي ينخفض في كل خطوة على كل عنصر تطبيق نفس معدل التعلم:$w = w - \text{lr} \cdot \text{gradient}$ هذا يسبب ثلاثة مشاكل، جعل التدريب العملي للشبكات العصبية يصعب‬‬

أولاً هو التذبذب.  الخسارة الملتوية على وجه نادر مثل وعاء مسطح، وراء مثل صحن صغير.  التدفق يشير إلى طريق عبر صحن، وليس على طول صحن مسطح التذبذب.  التدفق يقل في طول ضيق ويردع، ولكن يتقدم بشكل صغير في اتجاه مفيد.

ثانيا، جميع العناصر مع نفس معدل التعلم غير معقول. بعض الجهود تحتاج إلى تحديث كبير.

وثالث هو  نقطة ((نقطة السرير)  في سطح المياه المرتفعة هناك تراجعة كبيرة تقترب من صفر المنطقة المساطعة‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

آدم  حل كل ثلاثة مشاكل. انه يحافظ على كل جزئي متوسطين متحركين: متوسط التدريبات، والحركة، والتصوير، والحجم التربيعي، والمتوسط التربيعي، والمتوسط التربيعي، وتتكيف معدل التعلم، والتصوير على مختلف المستويات.

## مفهوم (المفهوم)

### 随机梯度下降(التراجع المتدريجية المثقفة،SGD)

أسهل أدوات تحسينات:

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 يعني استخدام مجموعة صغيرة من البيانات لتقييم التقييمات، وليس مجموعات البيانات بأكملها.

تعتمد نسبة التعلم على الحد الأساسي. تعتمد النسبة العالية على التعلم على التعلم على النطاق الأساسي.

### 动量(حظة)

معنى التسلسلات المستخدمة بشكل عام، هو صحيح جدا.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

بيتا (معادة 0.9)$\beta = 0.9$时,动量大致对应近10 梯度的平均值$1 / (1 - 0.9) = 10$(‬)

هذا هو السبب في حل التزاوج: تراكم التدرج المتوافق في الاتجاه، وتردد التدرج المتحول في الاتجاه. في الوادي الضيق، يتم سحب كل خطوة من التدريبات، وبالتالي يتم الحفاظ على التوتر، وبالتالي يتم زيادة التدريبات.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\beta = 0.9$عادة ما يتطلب الأمر فقط 3000 إلى 5000 خطوة.

### 均方根传播(RMSProp)

أول طريقة فعالة حقاً لتحديد المعدلات الذاتية للتكيف مع معدل التعلم ، التي طرحها هينتون في دورة كورسرا ، لم يتم نشرها رسمياً أبداً.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均──梯度持续较大的参数除以较大的数,有效学习率较小;梯度较小的参数除以较小的数,有效学习率较大──

هذا يُحلّ مشكلة معدل التعلم. قد يكون الوزن المتجدد قد اقترب من الهدف، يجب أن يتباطأ.

إيبسيلون ((عادة تكون 1e-8) لمنع العناصر غير المتجددة عند إزالة إلى صفر.

### آدم:动量加 RMSProp ((آد: الزخم + RMSProp)

آدم 结结结了两种思想, 为了每个参数维护两个指数移动平均:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**هو معظم تفسيرات المهمة التي يتم تجاهلها.$m_1 = (1 - \beta_1) \cdot \text{gradient}$.$\beta_1 = 0.9$时, انها فقط $0.1 \cdot \text{gradient}$،صغر 10 مرات ، لأن متوسط التنقل لم يسبق.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

أول خطوة$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$梯度── إلى第 100 步،$(1 - 0.9^{100})$≈ 1.0، تصحيح تأثير اختفاء‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

أدم 默认值:$\text{lr} = 0.001$.$\beta_1 = 0.9$.$\beta_2 = 0.999$.$\epsilon = 10^{-8}$ هذه القيم المتخفية تطبق على 80% من الأسئلة  لا ينجح، أولاً، وإعادة$\beta_2$لا حاجة إلى أي تعديل تقريباً$\beta_1$أو$\epsilon$.

### (أدام ووتش: صحيحة)

L2 إضافة إلى التحول إلى الخسارة$\lambda w^2$في المعدل العادي للدفع المالي، هذا يساوي انخفاض الوزن (الوزن) ، أي كل خطوة من الوزن خفض$\lambda w$ولكن في آدم، لا يوجد مثل هذا العلاقة.

إنّ رؤى لوششيلوف و هاتر هي: بعد إضافة L2 إلى الخسارة، عندما يعالج آدم التعدد، فإنّ معدل التعلم المتكيف يقلل من التعدد.

أدمو في أدم 更新 بعد التطبيق المباشر على الوزن التراجعية، وحل هذه المشكلة:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) لا يتم تقليص عوامل التكيف الذاتية لـ آدم ، كل عنصر يتم تقليصه بنفس النسبة.

هذا يبدو أنه جزء صغير، في الواقع ليس كذلك. في جميع المهام تقريبا، آدم ووا قد حصل على حل أفضل من آدم + L2.

### 學习率:最重要的超参数(متوسط التعلم: أهم المعايير المفرطة)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

فقط تحديد العيارات العالية، على تعديل معدل التعلم.

- SGD:lr = 0.01 إلى 0.1
- آدم/آدمW:lr = 1إيه-4 إلى 3إيه-4
- 微调预训练模型:lr = 1e-5 إلى 5e-5
- نسبة التعلم المسبقة: 1-10% من الارتفاعات المتوسطة

### 优化器对比(تحسين مقارنة)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### مختلف优化器的优势场景 ((عندما يفوز كل محسن)

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(بنيها)

### 步骤 1:普通 SGD(خطوة 1: SGD الفانيليا)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(خطوة 2: SGD مع الزخم)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:آدم

```python
import math

class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4: آدم (د)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### الخطوة 5: التدريب على النقاش

في مجموعة بيانات الدورية في الدورة 05، باستخدام أربعة محركات تحسين تدريب نفس شبكة مستوياتين، مقارنة حالة الإستجابة.

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(استعمل ذلك)

بيتورش  تحسينات معالجة المعايير   تراجعة قطع وتدريب معدل التعلم:

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、(schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用 scheduler.step(),是隐藏错误的常见来源──

بالنسبة لـ CNN، لا يزال العديد من الممارسين يفضلون أن يكونوا قادرين على تحمل حجم SGD ((lr=0.1、momentum=0.9、weight_decay=1e-4) ، معالجة درجات أو تعديل السطرين المتبقية.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-optimizer-selector.md`: لتحديد المكونات الملائمة مع معدل التعلم

## 练习(تمارين)

1. 实现 نيسيتروف 动量,在前位置$w - \text{lr} \cdot \beta v$) وليس الوضع الحالي درجة الحساب.

2. 实现学习率预热调度: الـ 10% من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪ من التدريبات الـ 10 ٪

3. في التدريب على آدم تتبع كل عنصر من معدلات التعلم الفعالة:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$ رسم 10 ̊50 ̊200 خطوة بعد التوزيع فعالة من معدلات التعلم ̊ جميع العناصر يتم تحديثها بنفس السرعة؟

4. ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬ ‬

5. في شبكة الوزن الكبير مقارنة آدم و آدمW── سيتم تشكيل الوزن الممتلك في [-5, 5] ، بعيد عن المدى الطبيعي── تحديد الوزن_انخفاض=0.1 ، التدريب 200 دورة── رسم اثنين من أشكال الوزن خلال تدريب الوزن L2 范数، آدمW 应更快收缩权重──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(تعالي القراءة)

- كينغما ومبا، آدم: طريقة تطبيقية متفرقة (أدام: طريقة للتحسين الاستوتشستيكي)(2014): آدم 原始论文,包含收分析和偏差修正推导
- لوششيلوف و هاتر،解 حق الوزن في الانخفاض (Descoupled Weight Decay Regularization)(2017): دليل L2 正则化 مع الوزن في الانخفاض في آدم 中不等价,并提出 آدمW
- سميث، للاستخدام في تدريب نسبة التعلم الداخلي للشبكات العصبية (((2017: تقديم نسبة التعلم المتناسبة للتجربة والتنظيم الداخلي، بدون الحاجة إلى إعادة ضبط نسبة التعلم الثابتة
- رودر،梯度下降优化算法概述(إجراءات عامة لخوارزميات تحسين التراجع التدريجي)(2016): تشمل مختلف تحسينات الجهاز المتغيرات
