# 优化器(اپتمیزر)

> 梯度下降 به شما می گوید به کجا می روید، اما نمی گوید که چقدر دور است، چقدر سریع است.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 学习目标 (هدف های یادگیری)

- با استفاده از پایتون از صفر برای تحقق SGD 带动量 SGD 亚当 和亚当W 优化器
- 解释 Adam's偏差修正(Bias Correction) چگونه تعویض کنیم آموزش اولیه
- در همان ماموریت نشان دادن آدمW چرا با L2 عادی سازی آدم  عمومی سازی بهتر است
- برای ترانسفارمر,CNN,GAN و کوچک调选合适的优化器与默认超参数

## 问题(مشکل)

شما درجه را محاسبه کرده اید، می دانید که # 4,721  وزن باید کاهش یابد 0.003 برای کاهش خسارت. اما 0.003 چیست؟

درجه ی عادی در هر مرحله برای هر پارامتر کاربرد همان نرخ یادگیری:$w = w - \text{lr} \cdot \text{gradient}$٫ این سه مشکل را به همراه دارد، و باعث می شود آموزش واقعی شبکه های عصبی دشوار شود٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

首先是振荡 (振动)                                                                                                                                                                                                                                                          

در واقع، تمام عناصر با همان نرخ یادگیری غیر منطقی هستند. برخی از موارد نیاز به بروزرسانی بزرگ دارند. برخی دیگر فقط نیاز به بروزرسانی کوچک دارند.

سوم:  نقطه (Saddle Point)  در سطح منحنیات دارای تراشه های بزرگ نزدیک به صفر در منطقه ی صاف است.

آدم تمام سه مشکل را حل کرد. به هر پارامتر دو میانگین متحرک را حفظ می کند: متوسط ترازوی: حرکت، پردازش تذبذب) و متوسط متوسط ترازوی: متوسط ترازوی: خود سازگاری یادگیری، پردازش در مقیاس های مختلف) ؛ همراه با اصلاحات تعصب چند مرحله اولیه، با استفاده از فرایندهای فرضی می تواند 80% از مشکلات را حل کند.

## مفهوم

### 随机梯度下降(استوکاستیک درجه پایین آمدن،SGD)

آخرین ابزار ساده برای اصلاحات:

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 به معنای استفاده از هر مجموعه ای از داده ها است (小批量) در درجه بندی تخمین زده شده است، نه کل مجموعه داده ها.

نرخ یادگیری تنها یک پارامتر تنظیم است. نرخ یادگیری بیش از حد به کاهش و کاهش زمان می پردازد. نرخ یادگیری بیش از حد به ساختار، داده ها، حجم و مرحله آموزشی فعلی بستگی دارد.

### 动量(حالی)

مثل کوچک رول پایین کوه ، اگرچه معمولاً استفاده می شود ، اما بسیار دقیق است.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

بتا معمولاً 0.9 است.$\beta = 0.9$时,动量大致对应最近 10 个梯度的平均值$1 / (1 - 0.9) = 10$)

این چرا می تواند تذبذب را حل کند: تراجۀ تراجۀ متفق به جهت، تراجۀ متفق به جهت، تراجۀ متغیر به جهت، در دره ی تنگ، 横向分量每步变号,因此抑制 می شود;纵向分量保持一致,因此放大.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\beta = 0.9$) معمولاً فقط ۳۰۰۰ تا ۵۰۰۰ قدم نیاز دارد. این سرعت کوچک نیست.

### 均方根传播(RMSProp)

اولین روش واقعی برای تعدیل خودآمادگی در یادگیری، که توسط هینتون در دوره Coursera ارائه شده است، هرگز به طور رسمی منتشر نشده است.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$ ردیابی تراژدی مربع از حرکت متوسط: تراژدی ادامه دارد که از پارامترهای بزرگتر به جز تعداد بزرگتر، نرخ یادگیری موثر کوچکتر است؛ تراژدی کمتر به جز تعداد کوچکتر، نرخ یادگیری موثر بزرگتر است.

این مسئله را حل کرد. تمام عوامل یک نرخ یادگیری است.

Epsilon ((معمولا به عنوان 1e-8) جلوگیری از پارامترهای هنوز به روز نشده است وقتی حذف شده به صفر.

### آدم:动量加 RMSProp ((آدم: پمپنت + RMSProp)

آدم دو نوع ایده را برای هر پارامتر به هم آورد:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**در مرحله اول،$m_1 = (1 - \beta_1) \cdot \text{gradient}$$\beta_1 = 0.9$فقط داره$0.1 \cdot \text{gradient}$،10 برابر کمتر شده است، چون متوسط حرکت هنوز پیش بینی نشده است.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

اولين مرحله$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度――到第100步,$(1 - 0.9^{100})$≈ 1.0، اصلاح اثر ناپدید می شود. ≈ 10 قدم در ابتدا تغییر تفاوت بسیار مهم است.

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

آدم 默认值:$\text{lr} = 0.001$$\beta_1 = 0.9$$\beta_2 = 0.999$$\epsilon = 10^{-8}$                                                                                                                                                                                                                                                              $\beta_2$، تقریباً نیازی به اصلاح نیست$\beta_1$یا$\epsilon$

### آدم و: درست شد

L2 اصلاحات به ضرر اضافه شده$\lambda w^2$◊ در SGD معمولی، این برابر به کاهش وزن است (یعنی کاهش وزن در هر مرحله از وزن)$\lambda w$اما در آدم، این رابطه برابر وجود ندارد.

بینش Loshchilov و Hutter این است: به سمت از دست دادن اضافه L2  بعد از، آدم  پردازش تراژدی، خود سازگاری یادگیری نیز کاهش می یابد اصلاحی.

AdamW در Adam 更新 بعد از کاهش وزن، این مشکل را حل کرد:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) توسط عوامل خودآگاهی آدم کاهش نمی یابد، هر عنصر به همان نسبت کاهش می یابد.

این به نظر می رسد که جزئیاتی کوچک است، در واقع نیست. تقریباً در تمام وظایف، آدمW در مقایسه با آدم + L2 به طور کامل بهتر است.

###  学习率:最重要的超参数 ((درسی یادگیری: مهم ترین فرعی)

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

فقط یک فراینده را تنظیم کنید، در مورد نرخ یادگیری، نرخ یادگیری تغییر 10x تاثیر، بزرگتر از هر تصمیم ساختاری شما را ایجاد کنید.

- SGD:lr = 0.01 تا 0.1
- آدم/آدمW:lr = 1e-4 تا 3e-4
- 微调预训模型:lr = 1e-5 تا 5e-5
- نرخ یادگیری پیش بینی: در 1-10% از مراحل متوسط افزایش

### 优化器对比(تویژه ساز)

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

### هر موقع که هر بهینه ساز برنده شود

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

## 动手实现(بنیادش کنید)

### 步骤 1:普通 SGD( مرحله 1: SGD وانیل)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD( مرحله 2: SGD با حرکت)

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

### 步骤 3:آدم(خطای 3:آدم)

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

### 步骤 4:آدم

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

### مرحله 5: آموزش در مقابل مرحله 5: مقایسه آموزش)

در مجموعه داده های دایره ای در کلاس 05، با استفاده از چهار دستگاه بهینه سازی، از شبکه های دو سطحی مشابه، مقایسه کنید.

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

## 实际应用(استفاده کنید)

PyTorch  بهینه سازی دستگاه پردازش                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     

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

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、(schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用调度器.step(),是隐藏错误的常见来源──

对于CNN,许多实践者仍然偏爱带动量 SGD ((lr=0.1、momentum=0.9、weight_decay=1e-4),配梯或余弦调度。SGD 能找到更平坦的最小值,往往泛化更好。对于Transformer 和 LLM,AdamW 配预热与余弦衰减是通用默认方案──没有测量依据,不要逆于共识走──

## 交付成果(باده اش)

本课产 出:
- `outputs/prompt-optimizer-selector.md`: برای هر ساختاری انتخاب مناسب بهینه سازی و یادگیری نرخ تصمیم گیری

## تمرینات

1. 实现 نستروف 动量,在前位置$w - \text{lr} \cdot \beta v$) در حالی که در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال حاضر در حال

2. 实现 یادگیری نرخ پیش گرم: اولین 10٪ از تمرین مراحل از 0 线性 بالا به max_lr، باز余弦 کاهش به 0 ⋅ نسبت به پیش گرم و بدون پیش گرم آدم، اندازه گیری در مجموعه داده های دایره ای به 90٪  دقت نرخ به طور جداگانه نیاز به چند دور.

3. در آموزش آدم، میزان یادگیری موثر هر عنصر را ردیابی کنید:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ نقشه 10٬50٬200 مرحله بعد از توزیع نرخ یادگیری موثر٬ تمام پارامترها با همان سرعت تازه می شوند؟

4. 实现 طبق تمام زمینه فانومات تراژدی برش (Gradient Clipping) ، حداکثر تراژدی فانومات قرار داده شده است 1.0。 استفاده از نرخ یادگیری بالا (Adam's lr=0.01) بطور جداگانه انجام تمرینات تراژدی و بدون تراژدی.

5. در شبکه های بزرگ وزن مقایسه ای آدم و آدم و W٬٬ در میان [-5, 5] ، ارزش هر گونه در حال آغاز شدن مالکیت وزن، بسیار بزرگتر از محدوده عادی٬ تنظیم وزن_ کاهش=0.1٬ آموزش 200 轮٬ نقشه برداری دو نوع بهینه سازی در طول تمرین وزن L2 范数٬ آدم و W٬ باید وزن را سریع تر کاهش دهد٬

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- کنگما با با،آدم: یک روش بهینه سازی随机 (Adam: A Method for Stochastic Optimization)(2014):آدم 原始论文,包含收分析和偏差修正推导
- لوشچیلوف و هاتر،解权重衰减正则化(بازدید کاهش وزن)(2017): اثبات L2 正则化与权重衰减在亚当中不等价,并提出亚当W
- اسمیت، برای آموزش چرخه یادگیری شبکه عصبی (→ شرح های چرخه یادگیری برای آموزش شبکه های عصبی) (2017): پیشنهاد میزان یادگیری دامنه آزمون و تنظیم چرخه، بدون نیاز به تنظیم مجدد نرخ یادگیری ثابت
- Ruder,梯度下降优化算法概述(نظری کلی از الگوریتم های بهینه سازی درجه ای) (2016): شامل انواع تغییرات دستگاه های بهینه سازی
