# 学习率调度与预热(Öğrenme Sınıfı Programları ve ısınma)

> En önemli tek süperparametr öğrenme oranı değildir. Yapı, veri kümesi değil, aktivasyon işlevi değil.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers），第 03.08 课（权重初始化，Weight Initialization）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 0'dan gerçekleşen恒定、阶段衰减、余弦退火、预热加余弦以及单周期(1周期) öğrenme oranı düzenlemesi
- 演示学习率选择的三种失效模式:发散(过高)、停滞(过低) 以及振荡(不衰减)
- 解释基于亚当的优化器为什么需要预热(Warmup),以及预热如何稳定早期训练
- Aynı görevde beş düzenle karşılaştırıldığında, belirli bir eğitim bütçesi için uygun bir program seçin.

## 问题(Problem)

Öğrenme oranı 0.1 olarak belirlenir, eğitim dağıtımı 3, adım kaybı sonsuzluğa yükseltilmiştir. 0.0001 olarak belirlenir, yavaş tırmanma, 100 sıra sonrası model neredeyse rastgele durur. 0.01 olarak belirlenir, ilk 50 sıra normal eğitimdir, ardından adımlar çok büyük olduğu için en az değeri asla ulaşamayacak en az değere sahip olan kayıplar etrafında dalga geçer.

En iyi öğrenme oranı, düzenli değil, eğitim değişimiyle birlikte değişir. İlk dönemlerde hızla araştırılması, son dönemlerde en az değerlere ulaşılması gerekir.

过去三年发表的每个主要模型都使用学习率调度──Llama 3 使用峰值 lr=3e-4、2000 步预热,再余弦衰减至3e-5──GPT-3 使用 lr=6e-4,在前3.75 亿词元上预热──这些选择不是随意,而是花费数百万美元的大规模超参数搜索结果──

Düzenlemeyi anlamalısınız, çünkü öntanımlı değer sizin sorunuza uymamaktadır.

## 概念(Konsep)

### 恒定学习率(Sasta öğrenme oranı)

En basit yöntem: Bir sayı seç, her adımda kullan.

```math
\text{lr}(t) = \text{lr}_0
```

Bu çok az en iyi: ya da antrenman sonrasında çok yüksek olur, ya da erken dönemlerde çok düşük olur.

### 阶梯衰减 (Step Decay)

ResNet 时代'in geleneksel yöntemi, sabit sıralardaki öğrenme oranını genellikle 10 kat daha az düşürür.

```math
\text{lr}(t) = \text{lr}_0 \cdot \gamma^{\lfloor \text{epoch} / \text{step\_size} \rfloor}
```

$\gamma = 0.1$、step_size = 30 yani her 30 tur için lr 降至原始1/10──ResNet-50 kullanıldığında:lr=0.1,第30、60、90 轮各降至10倍──

问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时点 问题是最优衰减时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时

### 余弦退火(Kosine Annealing)

沿余弦曲线最大学习率平滑衰减至最小值:

```math
\text{lr}(t) = \text{lr}_{\min} + 0.5 \cdot (\text{lr}_{\max} - \text{lr}_{\min}) \cdot \left(1 + \cos\left(\frac{\pi t}{T}\right)\right)
```

İçlerinden $t$Şu anda,$T$- Evet.

$t=0$时,余弦项为 1,因此 $\text{lr} = \text{lr} _{\max}$- ...$t=T$时,余弦项为 -1, bu yüzden $\text{lr} = \text{lr} _{\min}$                                                                                                                                                                                                                                                              

Bu çoğu modern eğitim görevlerinin kabul edilen bir programı.$\text{lr} _{\max}$和 $\text{lr} _{\min}$Dış, hiçbir süper parametre düzenlenmesi gerekmez.

### 预热: neden küçük başlıyorsun?

Adam ve diğer öz uyum optimizerleri, ortalama ve ortalama değişikliğin hareketli tahminlerini yapar. 0'cu adımlarda, bu tahminler sıfır olarak başlarken, ilk birkaç aşama güncelleme güvenilir olmayan bir istatistiktir.

预热解决了这一点――先用很小的学习率,通常为lr_max/warmup_steps,甚至为零,再在前 $N$步线性升至 $\text{lr}_{\max}$                                                                                                                                                                                                                                                              

```math
\text{lr}(t) = \text{lr}_{\max} \cdot \frac{t}{\text{warmup\_steps}} \quad \text{for } t < \text{warmup\_steps}
```

典型预热时长为总训练步数的 1-5%──Llama 3 yaklaşık 1.8 milyar sözcüğü kullanarak,预热 2000 步──GPT-3 在前 3.75 milyar sözcüğü上预热──

### 线性预热加余弦衰减(Hattı ısınma + kozine çöküş)

现代默认方案:先线性升高,再余弦衰减:

```
if t < warmup_steps:
    lr(t) = lr_max * (t / warmup_steps)
else:
    progress = (t - warmup_steps) / (total_steps - warmup_steps)
    lr(t) = lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))
```

Llama、GPT、PaLM 和多数现代 Transformer 都使用它──预热防止早期不稳定,余弦衰减使模型落在良好的最小值上──

### 单周期策略(1 döngü politikası)

Leslie Smith 2018 yılında buldu: Eğitim ilk yarısında öğrenme oranı düşük değerden yüksek değerlere yükselmiş, ikinci yarıda tekrar düşmüş olacaktır. Bu çok yanlış bir düşünce, neden eğitim sırasında öğrenme oranını* arttırmak için?

理論是:高學習率向優化轨迹加入噪音,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到正则化,起到上升,起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起起

```
阶段 1（0 到 T/2）：学习率从 lr_max/25 升至 lr_max
阶段 2（T/2 到 T）：学习率从 lr_max 降至 lr_max/10000
```

固定计算预算下,1 döngü 往往比余弦退火训练更快──代价是必须提前知道总步数──

### 调度形状(Sistem şekilleri)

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

### 决策流程图(Kesinlik Akış Çizelgesi)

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

### 已发表模型的实际数值 (Bununca yayınlanmış modellerden gerçek sayılar)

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

## 动手实现(Build It)

### 步骤 1:调度函数(Adım 1: Program Fonksiyonları)

Her fonksiyon, önceki adım sayısını alır, bu adımın öğrenme oranına geri döner.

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

### 步骤 2:可视化全部调度(Adım 2: Tüm Programları Görüntüle)

印文圖, göstermek için her düzen nasıl değişir.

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

### 步骤 3: training网络(Adım 3: Eğitim ağı)

Önceki birkaç ders ile aynı basit iki katlı ağ ve yuvarlak veri kümesi kullanmak, ama şimdi düzen değiştirmek.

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

### 步骤 4: tüm programları karşılaştırın

Her düzenleme eğitimi aynı ağ ile karşılaştırıldığında, son kaybı ve alım davranışları vardır.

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

### 步骤 5: öğrenme oranı çok yüksek ve çok düşük

演示三种情况:过高(发散)、过低(缓慢爬行) 以及恰当──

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

## 实际应用(Use It)

PyTorch `torch.optim.lr_scheduler`İçinde düzenleyici:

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

预热加余弦 Lambda 调度器, ya da HuggingFace'ı kullanabilirsiniz `get_cosine_schedule_with_warmup`- ...

```python
from transformers import get_cosine_schedule_with_warmup

scheduler = get_cosine_schedule_with_warmup(
    optimizer,
    num_warmup_steps=2000,
    num_training_steps=100000,
)
```

Çoğu Llama ve GPT 微调脚本都使用这个 HuggingFace 函数──不确定时,预热加余弦,预热占总步数的 3-5%,几乎适用于所有情况──

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-lr-schedule-advisor.md`Eğitim ayarlarına göre önerilen uygun öğrenme oranı düzenleme ve süper parametre

## 练习(Eğitimler)

1. 实现指数衰减 (Exponential Decay):$\text{lr}(t) = \text{lr}_0 \cdot \gamma^t$, içinden $\gamma = 0.999$                                                                                                                                                                                                                                                              

2. 实现学习率范围测试(LR Range Test, Leslie Smith): 100 adımlar boyunca eğitim, aynı zamanda öğrenme oranını 1e-7 puanından 1e-7 derecesine yükseltecek.

3. Pre-temor ek ekli string eğitimi kullanın, ayrıca, %0′, %1′, %5′, %10′, %20′'yi toplam adım sayısının %1′, %5′, %10′, %20′'ini kullanarak, en stabil antrenman için uygun zaman aralığını bulun.

4. 实现带热重启的余弦退火(SGDR): her $T$步将学习率 yeniden kuruluyor$\text{lr}_{\max}$, tekrar zayıflamak. Daha uzun bir eğitim görevinde standart eksen karşılaştırması.

5.                                                                                                                                                                                                                                                               

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- Loshchilov ve Hutter,SGDR:带热重启的随机梯度下降(SGDR: Stochastic Gradient Descent with Warm Restarts)(2017):提出余弦退火和热重启
- Smith,超级收:使用大学习率快速训练神经网络(Super-Convergence: Çok hızlı eğitim yüksek öğrenme oranları kullanarak sinir ağları)(2018):1töküm 策略论文
- Touvron 等,Llama 2: open basis模型与微调聊天模型(Llama 2: Open Foundation and Fine-Tuned Chat Models)(2023):记录大规模训练使用的预热加余弦调度
- Goyal 等,精确 大批量 SGD:一小时训练 ImageNet(Düzgün, Büyük Minibatch SGD: 1 Saatte Eğitim ImageNet)(2017): 大批量训练中的线性缩放规则与预热
