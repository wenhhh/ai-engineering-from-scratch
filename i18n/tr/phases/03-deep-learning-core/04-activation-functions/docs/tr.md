# 激活函数(Activation Fungsi)

> 无非线性,100层网络也只是复杂包装的矩阵乘法──激活函数是使神经网络能够使用曲线思考的门──

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.03 课（反向传播，Backpropagation）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Sigmoid, Tanh, ReLU, Leaky ReLU, GELU, Suish, Softmax ve onun yönlendirme sayısı
- 测采用不同激活函数的10层以上网络中的激活值幅度,诊断梯度消失 (Dünyüşen Gradient) sorusu
- 检测 ReLU 网络中的死亡神经元(Dead Neuron), açıklayın GELU neden bu başarısızlığı önleyebilir
- Bu nedenle, bu işlemin en son işleminin yapılması için,

## 问题(Problem)

İki tane değişim:$y = W_2(W_1 x + b_1) + b_2$- Açıklama.$y = W_2 W_1 x + W_2 b_1 + b_2$Yani ...$y = Ax + c$, hala bir hattar değişimidir. Ne kadar hattar kat kat oluşsa oluşsun, sonuçlar bir kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat

Bu sadece teorik bir ilgi değil. Bu, derin düzey bir liner ağının gerçekten XOR'u öğrenemediğini, bir spiral veri kümesini ayırt edemediğini, insan yüzünü tanımadığını, aktif bir fonksiyon olmadığını, derinliği sadece bir hayalet olduğunu gösterir.

                                                                                                                                                                                                                                                              

## 概念(Konsep)

### Neden İhtiyacın Yok (Nölinearity)

矩阵乘法具有可组合性──向量先乘矩阵 $A$Yeniden tekrar tekrar$B$, eşit fiyatı çarpı $AB$Bu, matematikte büyük bir matrajı taşıyan bir hattarası katınla eşit olan 10 hattarası katın birleştirilmesini ifade eder. Tüm bu parametreler ve derinlikler boşaltılmıştır.

证明如下──线性层计算 $f(x) = Wx + b$❖ İki kat üstü:

```math
\begin{aligned}
\text{Layer 1:} \quad h &= W_1 x + b_1 \\
\text{Layer 2:} \quad y &= W_2 h + b_2
\end{aligned}
```

代入:

```math
\begin{aligned}
y &= W_2 (W_1 x + b_1) + b_2 \\
y &= (W_2 W_1) x + (W_2 b_1 + b_2) \\
y &= A x + c
\end{aligned}
```

Hâlâ sadece bir katlıktır.$g()$- ...

```math
\begin{aligned}
h &= g(W_1 x + b_1) \\
y &= W_2 h + b_2
\end{aligned}
```

Şimdilik bu kadar da zor değil.$W_2 g(W_1 x + b_1) + b_2$Net bir işlev olarak ifade edilebilir. Bu nedenle, bir işlevle etkinleştirilen işlev katmanının her bir katmanının arttığı zaman ifade yeteneği artır.

### S 形函数(Sigmoid)

Nervous Network'in en eski kullanılan aktivasyon fonksiyonu:

```math
\text{sigmoid}(x) = \frac{1}{1 + e^{-x}}
```

输出范围:(0, 1)──平滑、可微,任意实数映射为类似概率的值──

导数:

```math
\text{sigmoid}'(x) = \text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))
```

Bu sayı$x = 0$时达到最大值 0.25──反向传播中梯度会逐层相乘──十层 Sigmoid anlamı 梯度连续十次最大的0.25 梯度的数:

```math
0.25^{10} = 0.000000953674
```

结果不到原始信号的百万分之一――这是梯度消失问题――早期层梯度变得太小,权重几乎不再更新――网络看似在学习中,后层的损失在下降,但最初几层已经结了――深层Sigmoid 网络根本训练不动――

Diğer bir sorun ise Sigmoid 输出始终为正 (0~1) 'dir, bu da her ağırlığın 梯度始终同号'yi ifade eder ve 梯度下降时出出形轨迹

### 双曲正切(Tanh)

以零为中心的Sigmoid 版本──

```math
\tanh(x) = \frac{e^x - e^{-x}}{e^x + e^{-x}}
```

输出范围:(-1, 1)──以零为中心, bu nedenle 形轨迹问题──

导数:

```math
\tanh'(x) = 1 - \tanh(x)^2
```

En büyük sayı$x = 0$时为1.0,是Sigmoid's四倍――但梯度消失问题仍然存在:正负输入绝对值较大时,导数趋近零――十层仍将压缩梯度,只是程度较轻――

### - Ne? - Ne? - Ne?

修正线性单元 (Relified Linear Unit, ReLU) ・・・Nair 和 Hinton 〜 2010 yılında bunu derin öğrenme seviyesine yayımlayacak.

```math
\text{relu}(x) = \max(0, x)
```

输出范围:$[0, \infty)$△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ 

```math
\text{relu}'(x) = \begin{cases} 1 & \text{if } x > 0 \\ 0 & \text{if } x \le 0 \end{cases}
```

                                                                                                                                                                                                                                                              

Ancak bir başarısızlık modeli vardır: ölüm sinirleri. Eğer bir sinirlerin yük yüklü girişleri daima negatif olursa (bu durum büyük bir negatif yönlendirme veya uygunsuz ağırlık başlangıcından kaynaklanırsa), çıkışlar daima sıfırdır, derecesi daima sıfırdır, ayrıca asla yenilmez.

### 漏漏修正线性单元(Leaky ReLU)

Ölüm sinirlerini çözmenin en basit yolu.

```math
\text{leaky\_relu}(x) = \begin{cases} x & \text{if } x > 0 \\ \alpha x & \text{if } x \le 0 \end{cases}
```

İçlerinden $\alpha$Bu, genellikle 0.01 olarak 0.01 olarak görülür.

### GELU:现代默认选择 (GELU: Modern Default)

高斯误差线性单元,GELU, 2016 yılında Hendrycks 和 Gimpel tarafından önerilen, BERT、GPT 和大多数现代 Transformer'ın默认激活函数──

```math
\text{gelu}(x) = x \cdot \Phi(x)
```

İçlerinden $\Phi(x)$Yapılan çalışmalarda kullanılan bir kısım ise:

```math
\text{gelu}(x) \approx 0.5 \cdot x \cdot \left(1 + \tanh\left(\sqrt{2/\pi} \cdot (x + 0.044715 \cdot x^3)\right)\right)
```

GELU'da sıfırlama, küçük negatif değerlere izin verir. ReLU'da sıfırlama, sıfırlama ve sıfırlama olacaktır.

### İsviçre / Sigmoid 线性单元(Swiss / SiLU)

Ramachandran  et al 2017 yılında otomatik arama tarafından keşfedilen kendi kontrolüyle etkinleştirilen işlevi:.

```math
\text{swish}(x) = x \cdot \text{sigmoid}(x)
```

Swish'in resmi ifadesi:$x \cdot \text{sigmoid}(x)$Google, otomatik arama yoluyla aktive function space'ı bulur.

GELU gibi, düzlemli, tek düzenli değil, küçük negatif değerlere izin verir.

### Softmax:输出激活(Softmax: Çıktı Aktivasyonu)

Softmax gizli katman için kullanılmaz.

```math
\text{softmax}(x_i) = \frac{e^{x_i}}{\sum_j e^{x_j}}
```

Her çıkış 0 ve 1 arasında, tüm çıkışlar 1 ile oluşur, bu nedenle en büyük logit en yüksek olasılığı elde eder, ancak argmax, Softmax'dan farklı olarak, güvenilirlik hakkında bilgiyi korur.

### 形形对比 (Şekiller karşılaştırması)

```mermaid
graph LR
    subgraph "激活函数（Activation Functions）"
        S["Sigmoid<br/>范围：(0,1)<br/>两端饱和"]
        T["Tanh<br/>范围：(-1,1)<br/>以零为中心"]
        R["ReLU<br/>范围：[0,inf)<br/>神经元死亡"]
        G["GELU<br/>范围：~(-0.17,inf)<br/>平滑门控"]
    end
    S -->|"梯度消失"| Problem["深层网络<br/>无法训练"]
    T -->|"程度较轻但<br/>仍会消失"| Problem
    R -->|"x > 0 时<br/>梯度 = 1"| Solution["深层网络<br/>训练快速"]
    G -->|"处处平滑的<br/>梯度"| Solution
```

### 梯度流对比 (Gradyen akış karşılaştırması)

```mermaid
graph TD
    Input["输入信号"] --> L1["第 1 层"]
    L1 --> L5["第 5 层"]
    L5 --> L10["第 10 层"]
    L10 --> Output["输出"]

    subgraph "第 1 层的梯度"
        SigGrad["Sigmoid: ~0.000001"]
        TanhGrad["Tanh: ~0.001"]
        ReluGrad["ReLU: ~1.0"]
        GeluGrad["GELU: ~0.8"]
    end
```

### 何時选择哪种激活 (Ne zaman etkinleştirildi)

```mermaid
flowchart TD
    Start["你在构建什么？"] --> Hidden{"隐藏层<br/>还是输出层？"}

    Hidden -->|"隐藏层"| Arch{"架构？"}
    Hidden -->|"输出层"| Task{"任务类型？"}

    Arch -->|"Transformer / 自然语言处理（NLP）"| GELU["使用 GELU"]
    Arch -->|"卷积神经网络（CNN）/ 视觉"| ReLU["使用 ReLU 或 Swish"]
    Arch -->|"循环神经网络（RNN）/ 长短期记忆（LSTM）"| Tanh["使用 Tanh"]
    Arch -->|"简单多层感知机（MLP）"| ReLU2["使用 ReLU"]

    Task -->|"二元分类"| Sigmoid["使用 Sigmoid"]
    Task -->|"多分类"| Softmax["使用 Softmax"]
    Task -->|"回归"| Linear["使用线性输出（无激活）"]
```

```figure
softmax-temperature
```

## 动手实现(Build It)

### 步骤 1: tüm aktivasyon işlevi ve onun导数lerini gerçekleştirmek

Her işlevi bir浮点数 alır ve bir浮点数'e geri döner.

```python
import math

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def sigmoid_derivative(x):
    s = sigmoid(x)
    return s * (1 - s)

def tanh_act(x):
    return math.tanh(x)

def tanh_derivative(x):
    t = math.tanh(x)
    return 1 - t * t

def relu(x):
    return max(0.0, x)

def relu_derivative(x):
    return 1.0 if x > 0 else 0.0

def leaky_relu(x, alpha=0.01):
    return x if x > 0 else alpha * x

def leaky_relu_derivative(x, alpha=0.01):
    return 1.0 if x > 0 else alpha

def gelu(x):
    return 0.5 * x * (1 + math.tanh(math.sqrt(2 / math.pi) * (x + 0.044715 * x ** 3)))

def gelu_derivative(x):
    phi = 0.5 * (1 + math.erf(x / math.sqrt(2)))
    pdf = math.exp(-0.5 * x * x) / math.sqrt(2 * math.pi)
    return phi + x * pdf

def swish(x):
    return x * sigmoid(x)

def swish_derivative(x):
    s = sigmoid(x)
    return s + x * s * (1 - s)

def softmax(xs):
    max_x = max(xs)
    exps = [math.exp(x - max_x) for x in xs]
    total = sum(exps)
    return [e / total for e in exps]
```

### 步骤 2:可视化梯度消失的位置(Adım 2: Gradientlerin Nerede Öldüğünü Gör)

-5 ile 5 arasında ortalama 100 puan hesaplama derecesi alın.

```python
def gradient_scan(name, derivative_fn, start=-5, end=5, n=100):
    step = (end - start) / n
    near_zero = 0
    healthy = 0
    for i in range(n):
        x = start + i * step
        g = derivative_fn(x)
        if abs(g) < 0.01:
            near_zero += 1
        else:
            healthy += 1
    pct_dead = near_zero / n * 100
    print(f"{name:15s}: {healthy:3d} healthy, {near_zero:3d} near-zero ({pct_dead:.0f}% dead zone)")

gradient_scan("Sigmoid", sigmoid_derivative)
gradient_scan("Tanh", tanh_derivative)
gradient_scan("ReLU", relu_derivative)
gradient_scan("Leaky ReLU", leaky_relu_derivative)
gradient_scan("GELU", gelu_derivative)
gradient_scan("Swish", swish_derivative)
```

### 步骤 3:梯度消失实验(Adım 3: Kaybolma Gradient deneyi)

分别使用Sigmoid 和 ReLU,让信号前向通过N 层,测量激活值幅度的变化──

```python
import random

def vanishing_gradient_experiment(activation_fn, name, n_layers=10, n_inputs=5):
    random.seed(42)
    values = [random.gauss(0, 1) for _ in range(n_inputs)]

    print(f"\n{name} through {n_layers} layers:")
    for layer in range(n_layers):
        weights = [random.gauss(0, 1) for _ in range(n_inputs)]
        z = sum(w * v for w, v in zip(weights, values))
        activated = activation_fn(z)
        magnitude = abs(activated)
        bar = "#" * int(magnitude * 20)
        print(f"  Layer {layer+1:2d}: magnitude = {magnitude:.6f} {bar}")
        values = [activated] * n_inputs

vanishing_gradient_experiment(sigmoid, "Sigmoid")
vanishing_gradient_experiment(relu, "ReLU")
vanishing_gradient_experiment(gelu, "GELU")
```

### 步骤 4: Ölüm Neuronu Detektörü

创建 ReLU 网络,传进随机输入,统计有多少神经元从未激活过──

```python
def dead_neuron_detector(n_inputs=5, hidden_size=20, n_samples=1000):
    random.seed(0)
    weights = [[random.gauss(0, 1) for _ in range(n_inputs)] for _ in range(hidden_size)]
    biases = [random.gauss(0, 1) for _ in range(hidden_size)]

    fire_counts = [0] * hidden_size

    for _ in range(n_samples):
        inputs = [random.gauss(0, 1) for _ in range(n_inputs)]
        for neuron_idx in range(hidden_size):
            z = sum(w * x for w, x in zip(weights[neuron_idx], inputs)) + biases[neuron_idx]
            if relu(z) > 0:
                fire_counts[neuron_idx] += 1

    dead = sum(1 for c in fire_counts if c == 0)
    rarely_fire = sum(1 for c in fire_counts if 0 < c < n_samples * 0.05)
    healthy = hidden_size - dead - rarely_fire

    print(f"\nDead Neuron Report ({hidden_size} neurons, {n_samples} samples):")
    print(f"  Dead (never fired):     {dead}")
    print(f"  Barely alive (<5%):     {rarely_fire}")
    print(f"  Healthy:                {healthy}")
    print(f"  Dead neuron rate:       {dead/hidden_size*100:.1f}%")

    for i, c in enumerate(fire_counts):
        status = "DEAD" if c == 0 else "WEAK" if c < n_samples * 0.05 else "OK"
        bar = "#" * (c * 40 // n_samples)
        print(f"  Neuron {i:2d}: {c:4d}/{n_samples} fires [{status:4s}] {bar}")

dead_neuron_detector()
```

### 步骤 5:训练对比,Sigmoid、ReLU vs GELU(Adım 5: Eğitim karşılaştırması -- Sigmoid vs ReLU vs GELU)

Üç farklı etkinleştirici işlevi kullanarak, yuvarlak bir veri kümesi üzerinde aynı iki katlı ağı eğitmek için yuvarlak bir nokta sınıf 1, yuvarlak bir nokta sınıf 0 olarak, karşılaştırın  hız。

```python
def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class ActivationNetwork:
    def __init__(self, activation_fn, activation_deriv, hidden_size=8, lr=0.1):
        random.seed(0)
        self.act = activation_fn
        self.act_d = activation_deriv
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(self.act(z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        error = self.out - target
        d_out = error * self.out * (1 - self.out)

        for i in range(self.hidden_size):
            d_h = d_out * self.w2[i] * self.act_d(self.z1[i])
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += (pred - y) ** 2
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append(avg_loss)
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses


data = make_circle_data()

configs = [
    ("Sigmoid", sigmoid, sigmoid_derivative),
    ("ReLU", relu, relu_derivative),
    ("GELU", gelu, gelu_derivative),
]

results = {}
for name, act_fn, act_d_fn in configs:
    print(f"\n=== Training with {name} ===")
    net = ActivationNetwork(act_fn, act_d_fn, hidden_size=8, lr=0.1)
    losses = net.train(data, epochs=200)
    results[name] = losses

print("\n=== Final Loss Comparison ===")
for name, losses in results.items():
    print(f"  {name:10s}: start={losses[0]:.4f} -> end={losses[-1]:.4f} (improvement: {(1 - losses[-1]/losses[0])*100:.1f}%)")
```

## 实际应用(Use It)

PyTorch için tüm aktivasyonlar iki tür işlev biçimi ve modül biçimi ile sunulmaktadır:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

x = torch.randn(4, 10)

relu_out = F.relu(x)
gelu_out = F.gelu(x)
sigmoid_out = torch.sigmoid(x)
swish_out = F.silu(x)

logits = torch.randn(4, 5)
probs = F.softmax(logits, dim=1)

model = nn.Sequential(
    nn.Linear(10, 64),
    nn.GELU(),
    nn.Linear(64, 32),
    nn.GELU(),
    nn.Linear(32, 5),
)
```

Transformer 隐藏层用 GELU,CNN 隐藏层用 ReLU,分类输出层用 Softmax,归归输出层不用激活函数(线性),概率输出层用 Sigmoid──就这些──从这些默认选择开始,有证证时才修改──

RNN ve LSTM'nin gizli durumu tanh ile,门控用Sigmoid ile; ama bugün sıfır yapısal modelden, RNN ve LSTM'nin gizli durumu, GELU'ya geçişi için kullanmayacaksınız.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-activation-selector.md`:可复用提示词,任意架构选择合适的激活函数 için yardımcı olmak

## 练习(Eğitimler)

1. 实现参数化 ReLU(Parametrik ReLU,PReLU),让负半轴斜率 $\alpha$成为可学习参数──圆形数据集上训练,并与固定斜率的Leaky ReLU比较──

2. Devam kayboluş deneyimi 10 kattan 50 katına dönüştürmek için. Sigmoid, tanh, RELU, GELU'yu her katın boyutunda çizmek için.

3. 实现指数线性单元(Eksponansiyel Sınır Birimi, ELU):$x \gt 0$时  $\text{elu}(x) = x$- Evet .$x \le 0$时为 $\alpha (e^x - 1)$❖ Aynı ağda RELU'nun ölüm nöro oranıyla karşılaştırmak.

4. Tradition Health Monitoring Operated During Construction Training: Her turda hesaplanan her katın ortalama dereceli boyutları。 herhangi bir katın 0.001'den aşağı veya 100'den fazla dereceli boyutları vardır.

5. 修改训练对实验,第01 课的XOR 数据集替代圆形数据集── XOR'da en hızlı hangi tür aktivasyonlar oluştu?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 激活函数（Activation Function） | “非线性部分” | 应用于每个神经元输出的函数，打破线性关系，使网络能够学习非线性映射 |
| 梯度消失（Vanishing Gradient） | “深层网络里的梯度消失了” | 激活函数导数小于 1 时，梯度逐层指数级缩小，导致早期层无法训练 |
| 梯度爆炸（Exploding Gradient） | “梯度炸了” | 有效乘数超过 1 时，梯度逐层指数级增长，导致训练不稳定 |
| 死亡神经元（Dead Neuron） | “停止学习的神经元” | 输入永久为负的 ReLU 神经元，输出与梯度均为零 |
| S 形函数（Sigmoid） | “把值压到 0-1” | 逻辑函数 $1/(1+e^{-x})$，具有历史意义，但会导致深层网络梯度消失 |
| 修正线性单元（ReLU） | “把负数截为零” | $\max(0, x)$，通过保留梯度幅度让深度学习变得实用的激活函数 |
| 高斯误差线性单元（GELU） | “Transformer 的激活函数” | 按输入为正的概率对其加权的平滑激活函数 |
| 自门控激活 / Sigmoid 线性单元（Swish/SiLU） | “自门控 ReLU” | $x \cdot \text{sigmoid}(x)$，通过自动搜索发现，用于 EfficientNet |
| 归一化指数函数（Softmax） | “把分数变成概率” | 将 Logit 向量归一化为概率分布，每个值在 (0,1) 内且总和为 1 |
| 泄漏修正线性单元（Leaky ReLU） | “不会死亡的 ReLU” | $\max(\alpha x, x)$，$\alpha$ 是小值（0.01），通过允许小的负向梯度防止神经元死亡 |
| 饱和（Saturation） | “Sigmoid 平坦的部分” | 激活函数导数接近零的区域，会阻断梯度流 |
| 未归一化分数（Logit） | “Softmax 前的原始分数” | 应用 Softmax 或 Sigmoid 之前，最后一层的未归一化输出 |

## 延伸阅读(Daha Fazla Okumak)

- Nair 与 Hinton,修正线性单元改进受限玻尔兹曼机(Tahrir edilmiş doğrusal birimler Yumuşaklaştırılmış Boltzmann Makineleri)(2010): ReLU'yu başlatmak、让深层网络能够训练的论文
- Hendrycks ve Gimpel,高斯误差线性单元(Gaussian Error Linear Units (GELU))(2016): (
- Ramachandran 等,搜索激活函数(Activation Functions için arama)(2017): Automatic search find Swish, demonstrate激活函数设计可以自动化
- Glorot ve Bengio,理解深度前神经网络的训练困难(Dik Feedforward sinir ağları eğitimi zorluklarını anlamak)(2010):诊断梯度消失/爆炸并提出 Xavier 初始化的论文
- İyi arkadaşım, Benjio, Courville, 深度学习 (Deep Learning) 第 6.3 章 (https://www.deeplearningbook.org/): Gizli birim ve aktif fonksiyonlar hakkında ciddi bir açıklama
