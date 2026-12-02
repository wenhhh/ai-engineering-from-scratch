# 优化器(Optimizer)

> 梯度下降, hangi yöne gittiğini söyler, ama çok uzakta, çok hızlı gittiğini söylemez.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Python'dan SGD'yi sıfırdan gerçekleştirmek için SGD'yi, Adam ve AdamW'yi  optimizer
- 解释 Adam'ın偏差修正(Bias Correction) nasıl telafi edilir eğitim erken零 başlangıçın doğru tahmin
- Aynı görevde gösterin AdamW neden L2 ile normalleşmiş Adam daha iyi  genelleşmiş
- Transformer,CNN,GAN ve Mini-Modular

## 问题(Problem)

Sınıfı hesapladın, bilirsin 4.721'in ağırlığı kaybı azaltmak için 0.003'e düşmeli. Ama 0.003 nedir?

Normal gradient aşağı her adım için her parametre uygulamak için aynı öğrenme oranı:$w = w - \text{lr} \cdot \text{gradient}$Bu üç sorunu ortaya çıkarıyor.

İlk olarak, 振荡 (振荡)                                                                                                                                                                                                                                                          

Diğer bir deyişle, tüm parametreler aynı öğrenme oranı ile mantıklı değildir. Bazıları büyük bir yenilenme gerektirir.

Üçüncü olarak, sade noktası (Saddle Point) ∼ yüksek kayıp eğri yüzeyinde sıfıra yakın bir büyüklik derecesi vardır. Genel olarak, SGD ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ 

Adam  tüm üç sorunu çözdü. Bu, her bir parametrenin iki hareketli ortalamasını korur: ortalama seviye (geçicilik, işlemsel titreşim) ve ortalama seviye (sıklama) :) kendi kendine uyum sağlama öğrenme oranı, farklı seviye işlemleri) ◊ İlk birkaç adımdaki fark düzeltmesi ile birlikte, öntanımlı süper parametrelerle %80 sorunu çözebilir. Bu ders, sıfırdan inşa ederek, kalan %20 sorunun, nasıl başarısız olduğunu, neden başarısız olduğunu doğru anlamana yardımcı olur.

## 概念(Konsep)

### 随机梯度下降(Stochastic Gradient Descent,SGD)

En basit optimizer.

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机                                                                                                                                                                                                                                                             

Öğrenme oranı, tek düzenleme parametresi olarak görülür. Çok yüksek bir şekilde kaybı yayılır, çok düşük bir şekilde eğitim süresi çok uzun olur. En iyi değer yapı, veri, miktar ve mevcut eğitim aşamasına bağlıdır.

### 动量(Momentum)

Küçük top roll down mountain坡'nun örneği, sıklıkla kullanılırken, çok doğru bir şekilde kullanılır.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

Beta (öntemde 0.9) kontrol yapılır.$\beta = 0.9$时,动量大致对应 yakın zamanda 10 梯度 的平均值$1 / (1 - 0.9) = 10$)。

Bu neden bu ıntıkaları çözebilir: yönlerin uyumlu derecesinin birikmesi, yönlerin dönüşümlü derecesinin bozulması.

 Gerçek sayı: kötü koşullarda kayıpların yüzünde, tek bir SGD'nin 10.000 adım gerektirebilir; aynı sorun içinde,带动量 SGD($\beta = 0.9$) genellikle sadece 3.000-5.000 adım gerektirir.

### 均方根传播 (RMSProp)

İlk gerçekten etkili bir bireysel öz-özleşme öğrenme oranı yöntemi, Hinton tarafından Kursa  dersinde önerilmiştir, asla resmi olarak yayınlanmamıştır.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪梯度平方的移动平均──梯度持续较大的参数除以较大的数,有效学习率较小;梯度较小的参数除以较小的数,有效学习率较大──

Bu, tüm parametrelerin bir öğrenme oranı sorunu çözülmüştür.

Epsilon (önteminde 1e-8) olarak kullanılır.

### Adam:动量加 RMSProp(Adam: Momentum + RMSProp)

Adam iki düşünceyi birleştirdi, her bir parametre için iki endeksi hareket ortalaması:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**Çoğu açıklamalar göz ardı edilmektedir.$m_1 = (1 - \beta_1) \cdot \text{gradient}$- Evet.$\beta_1 = 0.9$Sadece o zaman.$0.1 \cdot \text{gradient}$, küçük oldu 10 kat, çünkü hareketli ortalama henüz önceden belirlenmedi.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

İlk adım.$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100 步,$(1 - 0.9^{100})$≈ 1.0 olarak, düzeltme etkisi kaybolur. ≈ 10 adımlık düzeltme önemli, 50 adımlık düzeltme gerektirir.

Yeni bir resmi:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

Adam 默认值:$\text{lr} = 0.001$- Evet.$\beta_1 = 0.9$- Evet.$\beta_2 = 0.999$- Evet.$\epsilon = 10^{-8}$ Bu öntanımlı değerler %80'lik sorunlara uygundur.$\beta_2$, neredeyse değiştirilmez .$\beta_1$Ya da$\epsilon$- Evet.

### AdamW:正确的权重衰减 (Düzgün yapılmış)

L2 Normalleşme kaybı eklenir$\lambda w^2$                                                                                                                                                                                                                                                              $\lambda w$Ama Âdem'de bu eşitlik ilişkisi geçerli değildir.

Loshchilov ve Hutter'ın anlayışı şunlardır: Kayıplara L2 eklenince, Adam                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

AdamW 更新后直接对重量减法应用,解决了这个问题:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) Adam'ın özdeyiş faktörünün küçülmesi tarafından değil, her parametre aynı oranla küçülmektedir.

Bu, küçük ayrıntılara benziyor, aslında değil. Neredeyse tüm görevler arasında, AdamW Adam + L2'den daha iyi bir çözüm elde ediyor.

### 学习率:最重要超参数(Öğrenme Sınıfı: En Önemli Hiperparametr)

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

Sadece bir süperparamantal ayarlayın, öğrenme oranını ayarlayın.

- SGD:lr = 0.01 ila 0.1
- Adam/AdamW:lr = 1e-4 3e-4
- 微调预训模型:lr = 1e-5 ~ 5e-5
- Öğrenme oranı: Önceki % 1-10 arasında ortalama artış

### 优化器对比(Optimizer karşılaştırma)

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

### Her Optimizer Kazandığında)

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

## 动手实现(Build It)

### 步骤 1:普通 SGD(Adım 1: Vanilla SGD)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(Adım 2: Momentum ile SGD)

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

### 步骤 3:Adam(Adım 3: Adam)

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

### 步骤 4:AdamW(Adım 4: AdamW)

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

### 步骤 5: training对比(Adım 5: Eğitim karşılaştırması)

5. Sınıfın yuvarlak verilerinde, dört optimizer eğitimi kullanarak aynı iki katlı ağ kullanın, karşılaştırın durumları.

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

## 实际应用(Use It)

PyTorch  optimizer işlem parametri                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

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

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、((schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用 scheduler.step(),是隐蔽错误的常见来源──

CNN için, birçok uygulayıcı hala bir kez daha hareketli bir miktar SGD (lr=0.1、momentum=0.9、weight_decay=1e-4), merdiven veya余弦调度 (SGD) ile birlikte daha düz, daha iyi genel hale getirilmiş en az değer bulabilir.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-optimizer-selector.md`: Önemli yapı seçimi için uygun optimizer ve öğrenme oranı kararlılık önerisi

## 练习(Eğitimler)

1. 实现 Nesterov 动量,在前位置$w - \text{lr} \cdot \beta v$) ve mevcut konum hesaplama derecesi değil.

2. 实现学习率预热调度:前10% 线性上升至 max_lr,再余弦衰退至0――对比带预热与不带预热的亚当,测量在圆形数据集上达到90% 准确率分别需要多少轮――

3. Adam                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ 10. 50, 200 adım sonrası etkin öğrenme oranı dağılımını çizmek.

4. 实现全局范数的梯度剪裁 (Gradient Cliping),最大梯度范数设为 1.0──使用高学习率(Adam'ın lr=0.01) 分别进行有剪裁和无剪剪的训练──使用10个随机种子,统计两种情况下分别有多少发散(损失变为NaN)──

5. Büyük ağırlık ağında Adam ile AdamW¬ arasında bir kıyaslama yapılır. AdamW¬'nun sahip olduğu ağırlık başlangıçta [-5, 5] olarak değerlenecek.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- Kingma 与 Ba,Adam:一种随机优化方法 (Adaman: Stochastic Optimization için Bir Yöntem) (2014):Adam 原始论文,包含收分析和偏差修正推导
- Loshchilov ve Hutter,解权重衰减正则化(Kısıtlı Ağırlık Kürenmesi Düzenlemesi)(2017): kanıt L2 正则化与权重衰减在亚当中不等价,并提出亚当W
- Smith, training neural network's loop learning rate (Neural Networks Training) (2017): öğrenme oranı ölçeği test ve loop düzenlemesi, gereksiz yeniden düzenleme sabitlenme öğrenme oranı önerildi
- Ruder,梯度下降优化算法概述(Gradient Descent Optimization Algorithms'ın Özetlemesi)(2016):
