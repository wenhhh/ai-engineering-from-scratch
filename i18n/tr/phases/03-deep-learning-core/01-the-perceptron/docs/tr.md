# 感知机(Perceptron)

> 感知机 (Perceptron) sinir ağının temel birimidir.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 阶段 1（线性代数直觉，Linear Algebra Intuition）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Python'dan sıfırdan gerçekleştirilen algılama makinesi, ayrıca güçleme yükleme kuralları ve aşama aktifleştirme işlevi (Step Activation Function)
- 解释为什么单个感知机只能解决线性可分 (线性可分) 问题,并演示学习异或 (Exclusive OR,XOR) 失败的情况
- 组合或门(OR) 、与非门(NAND) 和与门(AND), XOR  problemi çözmek için çok katlı algılama makinelerini inşa etmek
- Sigmoid kullan  aktivasyon işlevi ile反向传播(Backpropagation) antrenman iki katlı ağ, otomatik öğrenim XOR

## 问题(Problem)

Siz de biliyorsunuz ki, bu işlemler, bir sürü metrajda yapılacak.

感知机回答了这个问题──它是一种最简单的学习机:接收输入、乘以权重 (重量) 、加上偏置 (偏置) ;;偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) 、偏置 (偏置) ),然后做做做二元决策,再进行调整──只此而已──所有神经网络都是将这个想法逐层堆叠而成的──

Anlama algılama makinesi, ayrıca koddaki  öğrenmenin  tam olarak ne olduğunu anlıyor: çıkış gerçek durumla uyumlu olana kadar sayı değerini düzenleme.

## 概念(Konsep)

### Bir sinir, bir karar.

感知机接收 $n$个输入,将每个输入乘以相应权重后求和,加上偏置,再将结果传入激活函数 (Activation Function) ⋅

```mermaid
graph LR
    x1["x1"] -- "w1" --> sum["Σ(wi*xi) + b"]
    x2["x2"] -- "w2" --> sum
    x3["x3"] -- "w3" --> sum
    bias["偏置（bias）"] --> sum
    sum --> step["step(z)"]
    step --> out["输出（0 或 1）"]
```

阶跃函数(Step Function) 的处理很直接:如果加权和加上偏置 $\ge 0$,就输出 1;否则输出 0──

```math
\text{step}(z) = \begin{cases} 1 & \text{if } z \ge 0 \\ 0 & \text{if } z < 0 \end{cases}
```

Bu bir 線性分类器 (→) ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓ 

### 决策边界 (Kesin karar sınırları)

İki giriş için, ikinci boyutlu uzayda bir çizgi çizmek için bir fırsat fark et:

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

Doğrudan bir tarafta olan tüm noktalar 0 çıkış, diğer tarafta olan tüm noktalar 1 çıkış.

### 学习规则 (Öğrenme Kuralı)

感知机的学习规则很简单:

```
对于每个训练样本 (x, y_true)：
    y_pred = predict(x)
    error = y_true - y_pred

    对于每个权重：
        w_i = w_i + learning_rate * error * x_i
    bias = bias + learning_rate * error
```

Eğer tahmin doğruysa,$\text{error} = 0$, hiç bir değişiklik yapmıyor. Eğer tahmin 0'dırsa, gerçek norm 1'dirse, ağırlık artıyor. Eğer tahmin 1'dirse, gerçek norm 0'dursa, ağırlık düşüyorsa, öğrenme oranı (Öğrenme oranı) kontrol eder.

### XOR 问题(XOR Sorunu)

Bu arada, bu sınırları fark ettim.

```
与门（AND）：        或门（OR）：        异或门（XOR）：
x1  x2  out         x1  x2  out         x1  x2  out
0   0   0           0   0   0           0   0   0
0   1   0           0   1   1           0   1   1
1   0   0           1   0   1           1   0   1
1   1   1           1   1   1           1   1   0
```

Ve 和 OR is linearly可分的: desen一条直线就能把输出为 0 的点与输出为 1 的点分开;; XOR 则不行──不存在一条直线能将 [0,1] 和 [1,0] 与 [0,0] 和 [1,1] 分开──

```
AND（线性可分）：       XOR（线性不可分）：

  x2                      x2
  1 ┤  0     1            1 ┤  1     0
    │     /                 │
  0 ┤  0 / 0              0 ┤  0     1
    ┼──/──────── x1         ┼──────────── x1
       一条直线就够！       任何单条直线都不行！
```

Bu temel bir sınırlama: tek bir algılama makinesi sadece doğalı çözülebilir bir sorunu çözebilir. Minsky ve Papert 1969'da bunu kanıtladı.

Çözüm yolu, algılama makinelerini çok katlı bir şekilde toplamak ve bu şekilde XOR sorununu çözmek için iki liniyel kararı birleştirmek.

```figure
perceptron-boundary
```

## 动手实现(Build It)

### 步骤 1:Perceptron 类(Adım 1: Perceptron sınıfı)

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

### 步骤 2: training逻辑门(Adım 2: Logiği kapılarına tren edin)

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

### 步骤 3:观察 XOR 学习失败(Hatım 3: Watch XOR başarısız)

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

Bu doğrudan tek bir algılama makinesi XOR'u öğrenemiyor.

### 步骤 4: using两层网络解决 XOR(Adım 4: XOR'u iki kat ile çöz)

关键在:$\text{XOR} = (x_1 \text{ OR } x_2) \text{ AND NOT } (x_1 \text{ AND } x_2)$❖ Üç duygular bir araya gelmiştir:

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

Dört durumun sonucu doğru. Duygu makinelerini çok katlı bir şekilde toplayarak tek bir duygu makinesi oluşturabilecek karar sınırlarını oluşturur.

### 步骤 5: training双层网络(Adım 5: İki katlı bir ağ eğit)

步骤 4 中的权重是手动设置的── XOR için bu etkilidir, ancak gerçek sorunlarda doğru权重ü önceden bilmiyorsunuz, bu nedenle taşıyamıyorsunuz── çözüm yolu Sigmoid 函数 函数 阶跃函数 ,反向传播通过自动学习权重──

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

Bu ve 4. adım arasında iki önemli fark vardır. Öncelikle, Sigmoid, aşama atış fonksiyonunu değiştirir:`train`方法将误差从输出层反向传到隐藏层 (Hidden Layer) ), her bir hata için yapılan katkıların oranında, her bir hata için yapılan katkıların oranında, yanlışlıkların ağırlığını düzenleyecektir.

Bu 3. ders için hazırlanmıştı.`d_output`和 `hidden_deltas`背后的数学原理,就是将链式法则 (Chain Rule) 网络计算图上.

## 实际应用(Use It)

Sadece sıfırdan gerçekleştirilen bir işlev, bir giriş yoluyla elde edilebilir:

```python
from sklearn.linear_model import Perceptron as SkPerceptron
import numpy as np

X = np.array([[0,0],[0,1],[1,0],[1,1]])
y = np.array([0, 0, 0, 1])

clf = SkPerceptron(max_iter=100, tol=1e-3)
clf.fit(X, y)
print([clf.predict([x])[0] for x in X])
```

Sadece beş adım daha lazım.`Perceptron`类做的是同一件事──sklearn 版本也提供收检查、多种损失函数(Loss Function) 和稀疏输入支持,但核心循环完全相同:求加权和、应用阶跃函数、出错时更新权重──

Gerçek farklar, ölçekte görülmektedir.

- 阶跃 işlevi Sigmoid 修正线性单元 (Düzeltilmiş Sızım Birimi, ReLU) veya diğer düzleyici aktive işlevi olarak değiştirildi
- 通过反向传播自动学习权重 (Otomatik öğrenme hakkı)
- 网络层数增加:3层,10层100层以上
- 基本原理不变: her katman üst katmanın çıkışında yeni özellikler oluştur

Tek bir algılama makinesi sadece düz çizim yapabilir. Onları toplayıp, herhangi bir şekil çizim yapabilir.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-perceptron.md`Tek veya çok katlı yapıların nasıl kullanılacağını açıklayın:

## 练习(Eğitimler)

1. 訓練一感知机实现与非门(NAND,通用逻辑门,任何逻辑电路都可以由NAND构建) ⋅验证它的权重和偏置是否构成有效决策边界──
2. 修改 Perceptron 类,记录每个训练轮次(Epoch) 的决策边界($w_1 x_1 + w_2 x_2 + b = 0$︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ 
3.  3 girişli bir algılama makinesi inşa edin, sadece içlerinden en az 2 giriş 1 时才输出 1 即多数投票函数) 

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- Frank Rosenblatt,感知机:大脑信息储存与组织的概率模型 (Bereyde Bilgi Kaydetme ve Teşkilatlanma için Bir Muhtemel Model) (1958):开创这一研究方向的原始论文
- Minsky ve Papert,感知机 (Senişleme makinesi) ((1969): kanıt tek katılımlı bir ağ XOR  sorunu çözemiyor yazılar, 感知机 araştırmasının neredeyse on yıl boyunca durduğunu
- Michael Nielsen,神经网络与深度学习 (Nöral Ağlar ve Derin Öğrenme)http://neuralnetworksanddeeplearning.com/): ücretsiz çevrimiçi okumak, net nasıl oluşturulduğunu anlamak için görülebilir bir şekilde açıklamak
