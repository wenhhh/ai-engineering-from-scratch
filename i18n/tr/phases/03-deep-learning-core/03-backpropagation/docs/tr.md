# Şimdiki zamanın en büyük sorunları olan bu.

> Bu yöntemin bir parçası olarak, bir bilimsel ve sosyal örgüt oluşturmak için kullanılan bir algoritma olarak kullanılır.

**Type:** Build
**Languages:** Python, Julia, Rust
**Prerequisites:** 第 03.02 课（多层网络，Multi-Layer Networks）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 实现基于值的自动求导(Autograd) motor,构建计算图(Computational Graph)并通过拓排序(Topological Sort)计算梯度
- Use chain式法则(Chain Rule)推导加法、乘法及 Sigmoid'in karşı yönlü yayılması
-  Sadece kendinizi sıfırdan gerçekleştirilen yönlü yayılma motoru ile, XOR ve çevresi içi dışı sınıf sorunlarını çözmek için çok katlı ağ eğitimi
- 识别深层Sigmoid 网络中的梯度消失(Vanishing Gradient) sorunu, neden 梯度 olarak görülen 梯度 olarak azaltılmasını açıklayın

## 问题(Problem)

Senin ağının sadece bir gizli katmanı vardır, içinde 768  giriş ve 3072  çıkış vardır, yani 2.359.296  ağırlık vardır. Ağ tahmin hatası, hangi ağırlık hatalara neden oldu?

Basit bir yöntem: bir ağırlık al, bir noktayı küçült, bir kez daha ileriye doğru yayıl, ölçüm kaybı yükselir veya düşer, böylece bu ağırlık derecesini elde eder. Sonra ağdaki her bir ağırlık için bu süreci tekrarlayarak binlerce eğitim adımını ve milyonlarca veri noktasını tekrar yaparak kullanışlı bir model geliştirmek için zaman harcamalıyız.

Karşı yönlü yayım bu sorunu çözdü: bir kez ön yönlü yayım, bir kez yönlü yayım, tüm dereceleri hesaplamak.

## 概念(Konsep)

### 将链式法则应用于网络 (Jetmeler için uygulanmış olan zincir kuralı)

阶段 01 第 05 课介绍过链式法则──快速回顾:若 $y = f(g(x))$,则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$, yani zincir boyunca bir dizi adımla gidecek.

Sinir ağlarında, 链条 girişten kayba kadar bir dizi işlemdir. Her aşama uygulama ağırlığı, 偏置加上并经过激活函数.

### 计算图(Bileyici Grafikler)

Her bir önceki yönde bir resim oluşturulur. Her bir nokta bir işlemdir.

```mermaid
graph LR
    x["x"] --> mul["*"]
    w["w"] --> mul
    mul -- "z1 = w*x" --> add["+"]
    b["b"] --> add
    add -- "z2 = z1 + b" --> sig["sigmoid"]
    sig -- "a = sigmoid(z2)" --> loss["损失（Loss）"]
    y["目标（target）"] --> loss
```

前向传播: sayı değerleri soldan sağya 流動。$x$和 $w$ oluşuyor$z_1 = w x$- Evet .$b$- Al .$z_2$Sigmoid                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $a$, yeniden kullanılır kaybı işlevi$a$Hedef ile$y$- Evet.

Kontr向传播: 梯度 right to left流动──   $\partial L/\partial a$(Kesinliklerin değişimi oranı) başlayın, çarpın $\partial a/\partial z_2$(Sigmoid'in indirgenmiş sayısı), elde $\partial L/\partial z_2$△再分为$\partial L/\partial b$(Devamı)$z_2 = z_1 + b$- Bu da bir şey.$\partial L/\partial z_2$) ve $\partial L/\partial z_1$Sonra.$\partial L/\partial w = \partial L/\partial z_1 \cdot x$- Evet .$\partial L/\partial x = \partial L/\partial z_1 \cdot w$- Evet.

Karşı yönlü yayımlama sırasında, bir çizimdeki her nokta sadece bir şey yapar: yukarıdaki gönderilen derecesi alır, kendi yerel yönlendirmelerini çarpır, tekrar aşağı yönlü gönderir.

### 前向与反向 (Yaraya doğru)

```mermaid
graph TB
    subgraph Forward["前向传播（Forward Pass）"]
        direction LR
        f1["输入 x"] --> f2["z = Wx + b"]
        f2 --> f3["a = sigmoid(z)"]
        f3 --> f4["Loss = (a - y)^2"]
    end
    subgraph Backward["反向传播（Backward Pass）"]
        direction RL
        b4["dL/dL = 1"] --> b3["dL/da = 2(a-y)"]
        b3 --> b2["dL/dz = dL/da * a(1-a)"]
        b2 --> b1["dL/dW = dL/dz * x\ndL/db = dL/dz"]
    end
    Forward --> Backward
```

Önceki yönde yayımlanan tüm orta değerleri:z、a 和 her katın girişleri. Bu değerler, 梯度 hesaplamak için gereklidir.

### 网络中的梯度流(Bir ağ üzerinden dereceli akış)

 Üç katlı ağ için, her katlı ileti boyunca derece:

```mermaid
graph RL
    L["损失（Loss）"] -- "dL/da3" --> L3["第 3 层\na3 = sigmoid(z3)"]
    L3 -- "dL/dz3 = dL/da3 * sigmoid'(z3)" --> L2["第 2 层\na2 = sigmoid(z2)"]
    L2 -- "dL/dz2 = dL/da2 * sigmoid'(z2)" --> L1["第 1 层\na1 = sigmoid(z1)"]
    L1 -- "dL/dz1 = dL/da1 * sigmoid'(z1)" --> I["输入（Input）"]
```

Her kat, merdivenin Sigmoid'in yönlendirme sayısı ile çarpıtılacak.$a(1 - a)$, en büyük değeri 0.25$a = 0.5$时) ・ 经过三层,梯度最多乘以 $0.25^3 = 0.0156$Üzerinde bir düzine var.$0.25^{10} = 0.000001$- Evet.

### 梯度消失 (Kaybolan Gradientler)

İşte merdiven kayboluşu sorunu. Sigmoid, 0 ve 1 arasında çıkış sıkıştırılır, yönlendirmesi sayısı her zaman 0.25'ten daha küçüktür.

```
sigmoid(z):     输出范围 [0, 1]
sigmoid'(z):    最大值 0.25（在 z = 0 时）

经过 5 层：   gradient * 0.25^5 = 原值的 0.001x
经过 10 层：  gradient * 0.25^10 = 原值的 0.000001x
```

Bu nedenle derinlemesine Sigmoid 网络 neredeyse eğitimsiz bir çözüm yolu ReLU  ve onun değişkenleri, 4. Sınıfı tarafından tanıtılacak.

### 推导双层网络的梯度(İki katmanlı bir ağ için yönlendirici dereceler)

Aşağıda verilen spesifik matematik önerisi: 网络输入为 $x$, gizlenme katmanı ve çıkış katmanı hem Sigmoid kullanır, kaybı için ortalama hata, MSE)

Önceki:

```math
\begin{aligned}
z_1 &= W_1 x + b_1 \\
a_1 &= \text{sigmoid}(z_1) \\
z_2 &= W_2 a_1 + b_2 \\
a_2 &= \text{sigmoid}(z_2) \\
L &= (a_2 - y)^2
\end{aligned}
```

İntexte propagandı (Hızlı olarak uygulanma şeriatı):

```math
\begin{aligned}
\frac{\partial L}{\partial a_2} &= 2(a_2 - y) \\
\frac{\partial a_2}{\partial z_2} &= a_2 (1 - a_2) \\
\frac{\partial L}{\partial z_2} &= \frac{\partial L}{\partial a_2} \cdot \frac{\partial a_2}{\partial z_2} = 2(a_2 - y) \cdot a_2 (1 - a_2) \\[6pt]
\frac{\partial L}{\partial W_2} &= \frac{\partial L}{\partial z_2} \cdot a_1 \\
\frac{\partial L}{\partial b_2} &= \frac{\partial L}{\partial z_2} \\[6pt]
\frac{\partial L}{\partial a_1} &= \frac{\partial L}{\partial z_2} \cdot W_2 \\
\frac{\partial a_1}{\partial z_1} &= a_1 (1 - a_1) \\
\frac{\partial L}{\partial z_1} &= \frac{\partial L}{\partial a_1} \cdot \frac{\partial a_1}{\partial z_1} \\[6pt]
\frac{\partial L}{\partial W_1} &= \frac{\partial L}{\partial z_1} \cdot x \\
\frac{\partial L}{\partial b_1} &= \frac{\partial L}{\partial z_1}
\end{aligned}
```

Her derece, kayıpların geriye doğru takip edilmesinden elde edilen yerel yönlendirmelerin çarpımıdır.

```figure
backprop-vanishing
```

## 动手实现(Build It)

### 步骤 1:Değer 节点(Adım 1: Değer düğümü)

計算 içindeki her sayı bir Değer haline gelir. Kendi verilerini, derecelerini ve oluşturma biçimini korur, böylece hesaplama derecelerine nasıl karşıya geleceğini bilir.

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._children = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Şu anda hiçbir derece yok, ne de bir ters yön işlevi yok.`_children`记录  hangi değer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

### 步骤 2:带反向函数的操作(Adım 2: Geriye doğru işlevi ile işlemler)

Her işlem yeni bir değer oluşturur ve nasıl geri akışa devam edeceğini tanımlar.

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
```

对于加法:$\partial(a+b)/\partial a = 1$- Evet .$\partial(a+b)/\partial b = 1$Bu nedenle iki giriş doğrudan alınan çıkış derecesini içerir.

对于乘法:$\partial(ab)/\partial a = b$- Evet .$\partial(ab)/\partial b = a$❖ Her giriş, diğer giriş değerini çıkış derecesine çarpıyor.

`+=`Önemli olan bir değer birden fazla işlem tarafından kullanılabilir, ve tüm yolların katılımıyla katılımlı bir değerin toplamı vardır.

### 步骤 3: Sigmoid 与损失(Step 3: Sigmoid and Loss)

```python
import math

def sigmoid(self):
    x = self.data
    x = max(-500, min(500, x))
    s = 1.0 / (1.0 + math.exp(-x))
    out = Value(s, (self,), 'sigmoid')

    def _backward():
        self.grad += (s * (1 - s)) * out.grad

    out._backward = _backward
    return out
```

Sigmoid'in 导数为$\text{sigmoid}(x) \cdot (1 - \text{sigmoid}(x))$前向传播已经算出来 $\text{sigmoid}(x) = s$, doğrudan tekrar kullanılır, ekstra hesap gerekmez.

```python
def mse_loss(predicted, target):
    diff = predicted + Value(-target)
    return diff * diff
```

单输出 MSE 为$(\text{predicted} - \text{target})^2$                                                                                                                                                                                                                                                              

### 步骤 4:反向传播(Adım 4: Geriye Geç)

拓排序保证节点处理顺序正确: önce tamamlanmış toplam节点的梯度,再通过该节点继续传播──

```python
def backward(self):
    topo = []
    visited = set()

    def build_topo(v):
        if v not in visited:
            visited.add(v)
            for child in v._children:
                build_topo(child)
            topo.append(v)

    build_topo(self)
    self.grad = 1.0
    for v in reversed(topo):
        v._backward()
```

Kayıptan başlamak için  gradient = 1.0, çünkü $dL/dL = 1$), sıralanma sonrası çizimlerin tersine yönde tümü boyunca.`_backward`Sınıfın bir kısmı olacak.

### 步骤 5:Dekim ve Ağ(Adım 5: Dekim ve Ağ)

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        scale = (2.0 / n_inputs) ** 0.5
        self.weights = [Value(random.uniform(-scale, scale)) for _ in range(n_inputs)]
        self.bias = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.weights, x)), self.bias)
        return act.sigmoid()

    def parameters(self):
        return self.weights + [self.bias]


class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out

    def parameters(self):
        params = []
        for n in self.neurons:
            params.extend(n.parameters())
        return params


class Network:
    def __init__(self, sizes):
        self.layers = []
        for i in range(len(sizes) - 1):
            self.layers.append(Layer(sizes[i], sizes[i + 1]))

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
            if not isinstance(x, list):
                x = [x]
        return x[0] if len(x) == 1 else x

    def parameters(self):
        params = []
        for layer in self.layers:
            params.extend(layer.parameters())
        return params

    def zero_grad(self):
        for p in self.parameters():
            p.grad = 0.0
```

Nöronlar  alım, hesaplama ve                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   $\sqrt{2/n_{\text{inputs}}}$缩放,以防较深网络中的Sigmoid 和(Saturation) ・・・Layer is Neuron 列表, Network is Layer 列表。`parameters()`Öğrenilenebilecek her şeyi toplama yöntemleri, yenilememiz için.

### 步骤 6: XOR eğitimi

```python
random.seed(42)
net = Network([2, 4, 1])

xor_data = [
    ([0.0, 0.0], 0.0),
    ([0.0, 1.0], 1.0),
    ([1.0, 0.0], 1.0),
    ([1.0, 1.0], 0.0),
]

learning_rate = 1.0

for epoch in range(1000):
    total_loss = Value(0.0)
    for inputs, target in xor_data:
        x = [Value(i) for i in inputs]
        pred = net(x)
        loss = mse_loss(pred, target)
        total_loss = total_loss + loss

    net.zero_grad()
    total_loss.backward()

    for p in net.parameters():
        p.data -= learning_rate * p.grad

    if epoch % 100 == 0:
        print(f"Epoch {epoch:4d} | Loss: {total_loss.data:.6f}")

print("\nXOR Results:")
for inputs, target in xor_data:
    x = [Value(i) for i in inputs]
    pred = net(x)
    print(f"  {inputs} -> {pred.data:.4f} (expected {target})")
```

观察损失下降――随机预测到正确XOR 输出, tüm süreç tamamen doğru yönde ölçülmüş olarak, doğru yönde ölçülmüş olarak, hesaplanmış olarak yayılır.

### 步骤 7:圆内外分类(Adım 7: Çember sınıflandırması)

İkinci ders, kendi kendini öğrenmek için kendi kendini düzenle.

```python
random.seed(7)

def generate_circle_data(n=100):
    data = []
    for _ in range(n):
        x1 = random.uniform(-1.5, 1.5)
        x2 = random.uniform(-1.5, 1.5)
        label = 1.0 if x1 * x1 + x2 * x2 < 1.0 else 0.0
        data.append(([x1, x2], label))
    return data

circle_data = generate_circle_data(80)

circle_net = Network([2, 8, 1])
learning_rate = 0.5

for epoch in range(2000):
    random.shuffle(circle_data)
    total_loss_val = 0.0
    for inputs, target in circle_data:
        x = [Value(i) for i in inputs]
        pred = circle_net(x)
        loss = mse_loss(pred, target)
        circle_net.zero_grad()
        loss.backward()
        for p in circle_net.parameters():
            p.data -= learning_rate * p.grad
        total_loss_val += loss.data

    if epoch % 200 == 0:
        correct = 0
        for inputs, target in circle_data:
            x = [Value(i) for i in inputs]
            pred = circle_net(x)
            predicted_class = 1.0 if pred.data > 0.5 else 0.0
            if predicted_class == target:
                correct += 1
        accuracy = correct / len(circle_data) * 100
        print(f"Epoch {epoch:4d} | Loss: {total_loss_val:.4f} | Accuracy: {accuracy:.1f}%")
```

Bu şekilde, tüm birimleri toplamak yerine, her örnekten sonra yükü yenilebilir. Böylece, tüm birimlerin sırasını daha hızlı bir şekilde kırıp, tam bir kayıp eğilimi yüzünde ortaya çıkmasını önleyebilir.

无需手动调整,网络会自发发现圆形决策边界――这是反向传播的力量:你定义架构、损失函数和数据,算法找出权重――

## 实际应用(Use It)

PyTorch, birkaç satır kullanarak tüm işleri tamamlayabilir.

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Sigmoid(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)
optimizer = torch.optim.SGD(model.parameters(), lr=1.0)
criterion = nn.MSELoss()

X = torch.tensor([[0,0],[0,1],[1,0],[1,1]], dtype=torch.float32)
y = torch.tensor([[0],[1],[1],[0]], dtype=torch.float32)

for epoch in range(1000):
    pred = model(X)
    loss = criterion(pred, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

print("PyTorch XOR Results:")
with torch.no_grad():
    for i in range(4):
        pred = model(X[i])
        print(f"  {X[i].tolist()} -> {pred.item():.4f} (expected {y[i].item()})")
```

`loss.backward()`Sana karşı .`total_loss.backward()`- Evet .`optimizer.step()`Çözümleri`p.data -= lr * p.grad`- Evet .`optimizer.zero_grad()`Sana karşı .`net.zero_grad()` Algoritme aynı, endüstriyel seviye gücüne ulaşmak için.  PyTorch  işlem GPU 加速、混合精度 (Mixed Precision)  梯度检查点 (Gradient Checkpointing)  ve yüzlerce çeşit ağ katmanı, ancak ters yönde yayılma hala aynı hesaplama grafiklerinde uygulanır.

訓練先执行前向传播,再执行反向传播,然后更新权重──推理(Inference) sadece运行前向传播,没有梯度,也不更新权重── Bu fark önemlidir, çünkü üretim ortamı tarafından yürütülen bir 推理──调用Claude 或 GPT gibi API 时,你就在运行推理:提示词向前流过网络,另一端输出词元(Token)──权重不会改变──理解反向传播之所以重要,是因为它塑造了网络中的每一个权重──

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-gradient-debugger.md`:可复用提示词,任意神经网络中的梯度问题 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()

## 练习(Eğitimler)

1. 类加值 `__sub__`方法 $(a - b = a + (-1 \cdot b))$Sonra da gerçekleştirdim .`__neg__`- Yöntem.$(a - b)^2$Üstelik, bu, bir diğer yöntemdir.

2. ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰ ‰   ‰ ‰  ‰ ‰ ‰   ‰ ‰   ‰ ‰ `relu`方法(输出 $\max(0, x)$- Evet .$x \gt 0$时导数为 1,否则为 0) ⋅ relü ile 隐藏层的Sigmoid, tekrar antrenman XOR并比较收速度──应见训更快,这为第04 课作预告──

3. √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √`__pow__`- Nasıl kullanırsın?`mse_loss`替换为规范的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       `(predicted - target) ** 2`Açıklama, doğrulama derecesi, orijinal gerçekleşme ile uyumludur.

4. Geliştirme döngüsü içinde                                                                                                                                                                                                                                                           `backward()`后将所有梯度剪切到 [-1, 1]──训练更深的网络(4层以上, Sigmoid kullanmak),比较有无剪切时的损失曲线──这是应对梯度爆炸的第一道防线──

5. Bu bir görülebilirlik oluşturmak: XOR den sonra, baskı ağındaki her bir parametre'nin derecesini oluşturmak, derecesinin en küçük katmanını bulmak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 反向传播（Backpropagation） | “网络在学习” | 沿计算图反向应用链式法则，为每个权重计算 $\partial L/\partial w$ 的算法 |
| 计算图（Computational Graph） | “网络结构” | 有向无环图，节点表示操作，边向前传递数值、向后传递梯度 |
| 链式法则（Chain Rule） | “把导数相乘” | 若 $y = f(g(x))$，则 $\frac{dy}{dx} = f'(g(x)) \cdot g'(x)$，这是反向传播的数学基础 |
| 梯度（Gradient） | “最陡上升方向” | 损失对参数的偏导数，指出怎样改变该参数才能减小损失 |
| 梯度消失（Vanishing Gradient） | “深层网络学不动” | 梯度经过使用 Sigmoid 等饱和激活函数的层时指数级缩小 |
| 前向传播（Forward Pass） | “运行网络” | 依次应用各层操作，从输入计算输出并保存中间值 |
| 反向计算（Backward Pass） | “计算梯度” | 逆向遍历计算图，用链式法则在每个节点累积梯度 |
| 学习率（Learning Rate） | “学得多快” | 控制权重更新步长的标量：$w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}$ |
| 拓扑排序（Topological Sort） | “正确顺序” | 对图节点排序，使每个节点都出现在它依赖的所有节点之后，确保传播前梯度已完整累积 |
| 自动求导（Autograd） | “自动微分” | 在前向计算时构建计算图并自动计算梯度的系统，即 PyTorch 引擎所做的事 |

## 延伸阅读(Daha Fazla Okumak)

- Rumelhart、Hinton ve Williams,通过反向传播误差学习表示(Back-propagating errors)(1986): make反向传播 into the mainstream并开启多层网络训练的论文
- 3Blue1Brown,神经网络(Nöral Ağlar)系列 (https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi): En iyi görüntülenmiş açıklamalar, nette yayılma ve çevrimiçi ılımlı akışlar hakkında
