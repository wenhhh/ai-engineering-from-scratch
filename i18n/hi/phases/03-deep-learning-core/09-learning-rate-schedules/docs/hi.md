# 学习率调度与预热(शिक्षा दर अनुसूची और वार्मअप)

> सबसे महत्वपूर्ण एकल सुपरपरमाइंडर सीखने की दर है। यह संरचना नहीं है, डेटासेट आकार नहीं है, सक्रिय फ़ंक्शन नहीं है, यह सीखने की दर है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers），第 03.08 课（权重初始化，Weight Initialization）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से प्राप्ति恒定、阶梯衰减、余弦退火、预热加余弦以及单周期(1 चक्र) सीखने की दर调度
- 演示学习率选择的三种失效模式:发散 (उच्च) 停滞 (अधिक) 
- 解释基于亚当的优化器为什么需要预热( वार्मअप),以及预热如何稳定早期训练
- एक ही कार्य पर पांच प्रकार के समायोजनों की तुलना में प्राप्ति गति, एक निर्धारित प्रशिक्षण बजट के लिए उपयुक्त योजना चुनें

## 问题(प्रश्न)

सीखने की दर 0.1 है, प्रशिक्षण फैलता है, 3 步内 हानि बढ़ी है, अनंत है।  0.0001 है, प्रशिक्षण धीमा क्रैप करता है, 100                                                                                                                                                                                                                                           

अधिकतम सीखने की दर नियमित नहीं है, बल्कि प्रशिक्षण के साथ बदलती है। प्रारंभिक चरणों में तेजी से खोज की आवश्यकता होती है, बाद के चरणों में न्यूनतम स्तर तक प्राप्त करने की आवश्यकता होती है।

过去三年发表的每一个主要模型都使用学习率调度――Llama 3 使用峰值 lr=3e-4、2000 步预热,再余弦衰减至3e-5──GPT-3 使用 lr=6e-4,在前3.75亿词元上预热── ये विकल्प मनमाने नहीं, बल्कि लाखों डॉलर का खर्च करते हैं।

आपको विन्यास को समझने की आवश्यकता है, क्योंकि डिफ़ॉल्ट मान आपकी समस्या के लिए उपयुक्त नहीं है।

## 概念(कन्सेप्ट)

### 恒定学习率(स्थिर सीखने की दर)

सबसे सरल तरीका है, एक संख्या चुनें, हर कदम पर इसका उपयोग करें।

```math
\text{lr}(t) = \text{lr}_0
```

यह बहुत कम सबसे अच्छा हैः या तो प्रशिक्षण के बाद के चरण में बहुत अधिक है, या कम से कम मूल्य के आसपास झूलना), या बहुत कम है, या बहुत कम है, या तो शुरुआती चरणों में, या तो छोटे मॉडल और प्रसंस्करण के लिए उपयुक्त है, लेकिन प्रशिक्षण एक घंटे से अधिक समय के लिए काम करता है।

### 阶梯衰减 (चरण घट)

ResNet 时代 के पारंपरिक तरीके, निश्चित दौर के आधार पर अनुपात में सीखने की दर में कमी, आमतौर पर 10 गुना कम हो जाती है।

```math
\text{lr}(t) = \text{lr}_0 \cdot \gamma^{\lfloor \text{epoch} / \text{step\_size} \rfloor}
```

$\gamma = 0.1$、step_size = 30 यानी प्रति 30 रनों में 1 / 10 तक की कमी होगी।

 समस्याएँ सबसे अच्छी घटती समय बिंदुओं पर निर्भर करती हैं डेटा सेट और संरचनाएँ  अन्य समस्याएँ पुनः विनियमन की आवश्यकता होती हैं  परिवर्तन अचानक होता है, सीखने की दर में बदलाव के कारण नुकसान का शिखर हो सकता है

### 余弦退火(कासिन एनेलिंग)

沿余弦曲线 अधिकतम सीखने की दर से न्यूनतम मूल्य तक घटाने की गति

```math
\text{lr}(t) = \text{lr}_{\min} + 0.5 \cdot (\text{lr}_{\max} - \text{lr}_{\min}) \cdot \left(1 + \cos\left(\frac{\pi t}{T}\right)\right)
```

उनमें से $t$वर्तमान चरणों के लिए,$T$                                                                                                                                                                                                                                                              

$t=0$时,余弦项为 1, इसलिए $\text{lr} = \text{lr} _{\max}$.$t=T$时,余弦项为 -1, इसलिए $\text{lr} = \text{lr} _{\min}$                                                                                                                                                                                                                                                              

यह अधिकांश आधुनिक प्रशिक्षण कार्यों का आदर्श कार्यक्रम है।$\text{lr} _{\max}$和 $\text{lr} _{\min}$बाहरी, कोई अतिपदार्ध विनियमन की आवश्यकता नहीं है।

### 预热: क्यों से小步开始(Warmup: क्यों आप छोटे से शुरू)

आदम व अन्य स्व-अनुकूलन अनुकूलक में वृद्धि दर के औसत मूल्य और अंतर के गतिशील अनुमानों में। 0 चरणों में, ये अनुमान शून्य के रूप में शुरू होते हैं, प्रारंभिक चरणों में अद्यतन करने के आधार पर अविश्वसनीय आंकड़े हैं।

预热解决了这一点――先用很小的学习率,通常为lr_max/warmup_steps,甚至为零,再在前 $N$步线性升至 $\text{lr}_{\max}$ पूर्ण सीखने की दर तक पहुँचने पर, आदम का आंकड़ा स्थिर हो गया है

```math
\text{lr}(t) = \text{lr}_{\max} \cdot \frac{t}{\text{warmup\_steps}} \quad \text{for } t < \text{warmup\_steps}
```

典型预热时长为总训练步数的1-5%──Llama 3 लगभग 1.8 बिलियन शब्द वॉल्व्स का उपयोग करके प्रशिक्षण,预热 2000 步──GPT-3 在前3.75 बिलियन शब्द वॉल्व्स पर预热──

### 线性预热加余弦衰减(रैखिक वार्मअप + कॉसिन डिसैकेशन)

现代默认方案:先线性升高,再余弦衰减:

```
if t < warmup_steps:
    lr(t) = lr_max * (t / warmup_steps)
else:
    progress = (t - warmup_steps) / (total_steps - warmup_steps)
    lr(t) = lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))
```

Llama、GPT、PaLM 和多数现代 ट्रांसफॉर्मर 都使用它──预热防止早期不稳定,余弦衰减使模型落在良好最小值上──

### 单周期策略(1 चक्र नीति)

लेस्ली स्मिथ ने 2018 में पायाः प्रशिक्षण के पहले छमाही में सीखने की दर कम से उच्च मूल्य तक बढ़ेगी, और दूसरे छमाही में फिर से नीचे आएगी। यह बहुत विपरीत है, प्रशिक्षण के दौरान सीखने की दर में सुधार क्यों होता है?

理論是: उच्च सीखने की दर बढ़े हुए रस्ते में शोर में शामिल होने, बढ़े हुए रस्ते में सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए, और सुधार के लिए।

```
阶段 1（0 到 T/2）：学习率从 lr_max/25 升至 lr_max
阶段 2（T/2 到 T）：学习率从 lr_max 降至 lr_max/10000
```

固定计算预算下,1 चक्र 往往比余弦退火训练更快──代价是必须提前知道总步数──

### 调度形状(अनुसूची के आकार)

```mermaid
graph LR
    subgraph "恒定（Constant）"
        C1["lr"] --- C2["lr"] --- C3["lr"]
    end

    subgraph "阶梯衰减（Step Decay）"
        S1["0.1"] --- S2["0.1"] --- S3["0.01"] --- S4["0.001"]
    end

    subgraph "余弦退火（Cosine Annealing）"
        CS1["lr_max"] --> CS2["缓慢"] --> CS3["陡峭"] --> CS4["lr_min"]
    end

    subgraph "预热加余弦（Warmup + Cosine）"
        WC1["0"] --> WC2["lr_max"] --> WC3["余弦"] --> WC4["lr_min"]
    end
```

### 决策流程图(निर्णय प्रवाह चार्ट)

```mermaid
flowchart TD
    Start["选择学习率调度"] --> Know{"知道训练<br/>总步数吗？"}

    Know -->|"是"| Budget{"计算预算？"}
    Know -->|"否"| Constant["使用恒定学习率<br/>配合手动衰减"]

    Budget -->|"大（数天/数周）"| WarmCos["预热加余弦衰减<br/>（Llama/GPT 默认）"]
    Budget -->|"小（数小时）"| OneCycle["单周期策略（1cycle）<br/>（收敛最快）"]
    Budget -->|"中等"| Cosine["余弦退火<br/>（稳妥默认）"]

    WarmCos --> Warmup["预热 = 步数的 1-5%"]
    OneCycle --> FindLR["通过学习率范围测试找 lr_max"]
    Cosine --> MinLR["设置 lr_min = lr_max / 10"]
```

### 已发表模型的实际数值 (प्रकाशित मॉडल से वास्तविक संख्या)

```mermaid
graph TD
    subgraph "已发表的学习率配置"
        L3["Llama 3 (405B)<br/>峰值：3e-4<br/>预热：2000 步<br/>调度：余弦衰减至 3e-5"]
        G3["GPT-3 (175B)<br/>峰值：6e-4<br/>预热：375M 词元<br/>调度：余弦衰减至 0"]
        R50["ResNet-50<br/>峰值：0.1<br/>无预热<br/>调度：第 30、60、90 轮阶梯衰减 x0.1"]
        B["BERT (340M)<br/>峰值：1e-4<br/>预热：10K 步<br/>调度：线性衰减"]
    end
```

```figure
lr-schedule
```

## 动手实现(यह निर्माण)

### 步骤 1:调度函数(चरण 1: अनुसूची कार्यों)

प्रत्येक फ़ंक्शन को प्राप्त करने के लिए वर्तमान चरण संख्या, उस चरण की सीखने की दर पर लौटें।

```python
import math


def constant_schedule(step, lr=0.01, **kwargs):
    return lr


def step_decay_schedule(step, lr=0.1, step_size=100, gamma=0.1, **kwargs):
    return lr * (gamma ** (step // step_size))


def cosine_schedule(step, lr=0.01, total_steps=1000, lr_min=1e-5, **kwargs):
    if step >= total_steps:
        return lr_min
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * step / total_steps))


def warmup_cosine_schedule(step, lr=0.01, total_steps=1000, warmup_steps=100, lr_min=1e-5, **kwargs):
    if total_steps <= warmup_steps:
        return lr * (step / max(warmup_steps, 1))
    if step < warmup_steps:
        return lr * step / warmup_steps
    progress = (step - warmup_steps) / (total_steps - warmup_steps)
    return lr_min + 0.5 * (lr - lr_min) * (1 + math.cos(math.pi * progress))


def one_cycle_schedule(step, lr=0.01, total_steps=1000, **kwargs):
    mid = max(total_steps // 2, 1)
    if step < mid:
        return (lr / 25) + (lr - lr / 25) * step / mid
    else:
        progress = (step - mid) / max(total_steps - mid, 1)
        return lr * (1 - progress) + (lr / 10000) * progress
```

### 步骤 2:可视化全部调度(चरण 2: सभी कार्यक्रमों को दृश्यमान)

印文图, दिखाएं कि प्रशिक्षण के साथ प्रत्येक अनुक्रम कैसे बदलता है।

```python
def visualize_schedule(name, schedule_fn, total_steps=500, **kwargs):
    steps = list(range(0, total_steps, total_steps // 20))
    if total_steps - 1 not in steps:
        steps.append(total_steps - 1)

    lrs = [schedule_fn(s, total_steps=total_steps, **kwargs) for s in steps]
    max_lr = max(lrs) if max(lrs) > 0 else 1.0

    print(f"\n{name}:")
    for s, lr_val in zip(steps, lrs):
        bar_len = int(lr_val / max_lr * 40)
        bar = "#" * bar_len
        print(f"  Step {s:4d}: lr={lr_val:.6f} {bar}")
```

### 步骤 3: प्रशिक्षण नेटवर्क

उपयोग पहले के कुछ वर्गों के समान सरल द्वि-स्तरीय नेटवर्क और गोलाकार डेटासेट, लेकिन अब बदलती है।

```python
import random


def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def relu(x):
    return max(0.0, x)


def relu_deriv(x):
    return 1.0 if x > 0 else 0.0


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


def train_with_schedule(schedule_fn, schedule_name, data, epochs=300, base_lr=0.05, **kwargs):
    random.seed(0)
    hidden_size = 8
    total_steps = epochs * len(data)

    std = math.sqrt(2.0 / 2)
    w1 = [[random.gauss(0, std) for _ in range(2)] for _ in range(hidden_size)]
    b1 = [0.0] * hidden_size
    w2 = [random.gauss(0, std) for _ in range(hidden_size)]
    b2 = 0.0

    step = 0
    epoch_losses = []

    for epoch in range(epochs):
        total_loss = 0
        correct = 0

        for x, target in data:
            lr = schedule_fn(step, lr=base_lr, total_steps=total_steps, **kwargs)

            z1 = []
            h = []
            for i in range(hidden_size):
                z = w1[i][0] * x[0] + w1[i][1] * x[1] + b1[i]
                z1.append(z)
                h.append(relu(z))

            z2 = sum(w2[i] * h[i] for i in range(hidden_size)) + b2
            out = sigmoid(z2)

            error = out - target
            d_out = error * out * (1 - out)

            for i in range(hidden_size):
                d_h = d_out * w2[i] * relu_deriv(z1[i])
                w2[i] -= lr * d_out * h[i]
                for j in range(2):
                    w1[i][j] -= lr * d_h * x[j]
                b1[i] -= lr * d_h
            b2 -= lr * d_out

            total_loss += (out - target) ** 2
            if (out >= 0.5) == (target >= 0.5):
                correct += 1
            step += 1

        avg_loss = total_loss / len(data)
        accuracy = correct / len(data) * 100
        epoch_losses.append(avg_loss)

    return epoch_losses
```

### 步骤 4: सभी तालिकाओं की तुलना करें

प्रत्येक अनुसूची प्रशिक्षण के समान नेटवर्क का उपयोग करें, अंतिम हानि एवं प्राप्ति के व्यवहार की तुलना करें।

```python
def compare_schedules(data):
    configs = [
        ("Constant", constant_schedule, {}),
        ("Step Decay", step_decay_schedule, {"step_size": 15000, "gamma": 0.1}),
        ("Cosine", cosine_schedule, {"lr_min": 1e-5}),
        ("Warmup+Cosine", warmup_cosine_schedule, {"warmup_steps": 3000, "lr_min": 1e-5}),
        ("1cycle", one_cycle_schedule, {}),
    ]

    print(f"\n{'Schedule':<20} {'Start Loss':>12} {'Mid Loss':>12} {'End Loss':>12} {'Best Loss':>12}")
    print("-" * 70)

    for name, schedule_fn, extra_kwargs in configs:
        losses = train_with_schedule(schedule_fn, name, data, epochs=300, base_lr=0.05, **extra_kwargs)
        mid_idx = len(losses) // 2
        best = min(losses)
        print(f"{name:<20} {losses[0]:>12.6f} {losses[mid_idx]:>12.6f} {losses[-1]:>12.6f} {best:>12.6f}")
```

### 步骤 5: सीखने की दर अति उच्च से अति निम्न

演示三种情况:过高(发散) 、过低(缓慢爬行) तथा恰当──

```python
def lr_sensitivity(data):
    learning_rates = [1.0, 0.1, 0.01, 0.001, 0.0001]

    print("\nLR Sensitivity (constant schedule, 100 epochs):")
    print(f"  {'LR':>10} {'Start Loss':>12} {'End Loss':>12} {'Status':>15}")
    print("  " + "-" * 52)

    for lr in learning_rates:
        losses = train_with_schedule(constant_schedule, f"lr={lr}", data, epochs=100, base_lr=lr)
        start = losses[0]
        end = losses[-1]

        if end > start or math.isnan(end) or end > 1.0:
            status = "DIVERGED"
        elif end > start * 0.9:
            status = "BARELY MOVED"
        elif end < 0.15:
            status = "CONVERGED"
        else:
            status = "LEARNING"

        end_str = f"{end:.6f}" if not math.isnan(end) else "NaN"
        print(f"  {lr:>10.4f} {start:>12.6f} {end_str:>12} {status:>15}")
```

## 实际应用(इसे उपयोग करें)

PyTorch में `torch.optim.lr_scheduler`मध्य प्रदान调度器:

```python
import torch
import torch.optim as optim
from torch.optim.lr_scheduler import CosineAnnealingLR, OneCycleLR, StepLR

model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1))
optimizer = optim.Adam(model.parameters(), lr=3e-4)

scheduler = CosineAnnealingLR(optimizer, T_max=1000, eta_min=1e-5)

for step in range(1000):
    loss = train_step(model, optimizer)
    scheduler.step()
```

预热加余弦  lambda 调度器, या HuggingFace का उपयोग कर सकते हैं `get_cosine_schedule_with_warmup`:

```python
from transformers import get_cosine_schedule_with_warmup

scheduler = get_cosine_schedule_with_warmup(
    optimizer,
    num_warmup_steps=2000,
    num_training_steps=100000,
)
```

多数 Llama 和 GPT 微调脚本都使用这个 HuggingFace 函数──不确定时,预热加余弦,预热占总步数的 3-5%, यह लगभग सभी स्थितियों में लागू होते हैं──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-lr-schedule-advisor.md`प्रशिक्षण सेटिंग के अनुसार अनुशंसाएँ अनुशंसित सीखने की दर समायोजन और सुपर पैरामीटर के सुझाव शब्द

## 练习(अनुশীলन)

1. 实现指数衰减 (अक्षीय गिरावट):$\text{lr}(t) = \text{lr}_0 \cdot \gamma^t$, उनमें से $\gamma = 0.999$                                                                                                                                                                                                                                                              

2. 实现学习率范围测试(LR Range Test, Leslie Smith): प्रशिक्षण के 100 चरणों, एक ही समय में सीखने की दर 1e-7 अंक से 1 तक बढ़ेगी।

3. प्रयोग पूर्व ताप अतिरिक्त弦 प्रशिक्षण, अलग से पूर्व ताप को कुल चरणों की संख्या का 0%、1%、5%、10%、20% बनाकर, प्रशिक्षण की सबसे स्थिर उपयुक्त अवधि को खोजने के लिए।

4. 实现带热重启的余弦退火(SGDR): प्रति $T$步将学习率 पुनःस्थापित $\text{lr}_{\max}$, फिर से घटता है।

5.  निर्माण 调度调调调, निगरानी प्रशिक्षण हानि, हानि स्थिरता समय स्वचालित रूप से पूर्व ताप से शेष弦 में स्विच, और मंच अवधि में लंबे समय तक जारी रहने के लिए कम lr;;

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “模型学得多快” | 乘以梯度以确定参数更新大小的标量 |
| 调度（Schedule） | “随时间改变学习率” | 将训练步数映射到学习率、旨在优化收敛的函数 |
| 预热（Warmup） | “从小学习率开始” | 前 $N$ 步将学习率从接近零线性升至目标值，以稳定优化器统计 |
| 余弦退火（Cosine Annealing） | “平滑衰减学习率” | 训练期间沿余弦曲线将学习率从 $\text{lr} _{\max}$ 降至 $\text{lr} _{\min}$ |
| 阶梯衰减（Step Decay） | “在里程碑降低学习率” | 每隔固定轮次将学习率乘以一个因子，通常为 0.1 |
| 单周期策略（1cycle Policy） | “先升后降” | Leslie Smith 提出的学习率单周期升降方法，用于更快收敛 |
| 学习率范围测试（LR Range Test） | “找出最佳学习率” | 短暂训练并不断提高学习率，找出损失开始发散的值 |
| 带热重启的余弦调度（Cosine with Warm Restarts） | “重置再重复” | 定期将学习率重置为 $\text{lr} _{\max}$，然后再次衰减（SGDR） |
| 最小学习率（Eta Min） | “学习率下限” | 调度衰减到的最小学习率 |
| 峰值学习率（Peak Learning Rate） | “最大学习率” | 训练期间达到的最高学习率，通常在预热结束时达到 |

## 延伸阅读( आगे पढ़ना)

- लोश्चिलोव और हटर,SGDR:带热重启的随机梯度下降(SGDR: स्टोकास्टिक ग्रेडिएंट डाउनडेंस वार्म रिस्टार्ट्स के साथ)(2017): प्रस्तावित余弦退火和热重启
- स्मिथ,超级收:使用大学习率快速训练神经网络(सुपर-कन्व्हर्जेन्सनः उच्च सीखने की दरों का उपयोग करके तंत्रिका नेटवर्क का बहुत तेज़ प्रशिक्षण)(2018):1 चक्र 策略论文
- Touvron 等,Llama 2: खुला आधार मॉडल के साथ लघु调聊天模型(Llama 2: ओपन फाउंडेशन और फाइन-ट्यूनी चॅट मॉडल)(2023): रिकॉर्ड बड़े पैमाने पर प्रशिक्षण उपयोग के पूर्व热加余弦调度
- Goyal 等,精确大批量 SGD:一小时训练 ImageNet(सटीक, बड़े मिनी बैच SGD: प्रशिक्षण ImageNet 1 घंटे में)(2017):大批量训练中的线性缩放规则与预热
