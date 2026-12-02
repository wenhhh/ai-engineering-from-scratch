# 链式法则与自动微分(Chain Rule & Automatic Differentiation)

> Her öğrenen insan, sinir ağının arkasından, her şey açılmamış bir zincir kuralıyla ayrılır.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04 课（导数与梯度（Derivatives & Gradients））
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- 构建最小自动求导(Autograd) motor, Value 类记录运算,并通过反向模式自动微分(Reverse-Mode Autodiff)计算梯度
- kullanın拓排序 (Topolojik Sort),实现计算图 (Computational Graph)
- Sadece sıfırdan gerçekleştirilen otomatik arama motoru kullanarak, çok katlı algılama makinesi inşa edin (Multi-Layer Perceptron, MLP)
- Sıfır farklar) dereceli kontrol yaptırmak, dereceli kontrol yaptırmak, doğrulamayı test etmek

## Çözmek için sorun

Sen basit bir işlevin yönlendirmesini isteyeceksin. Ama sinir ağı basit bir işlevin değil, yüzlerce işlevin bir karmaşasıdır:矩阵乘法、加偏置、应用激活函数、再次矩阵乘法、Softmax、交叉损失 (cross-Entropy Loss) ⋅输出 ()

訓練網需要求损失对每一个权重梯度──面对数百万参数,手算不可能完成;数值方法 (有限差分) 计算又太慢──

Çekişleme kuralları, matematik tabanı sağlar, otomatik olarak küçük bölükler hesaplama algoritması sağlar.

PyTorch、TensorFlow 和 JAX bu temel üzerinde çalışmaktadır.

## 核心概念(Köncept)

### 链式法则 (Zincir Kuralı)

Eğer$y = f(g(x))$,则 $y$- Evet .$x$Çekilme sayısı:

```math
\frac{dy}{dx} = \frac{dy}{dg} \cdot \frac{dg}{dx} = f'(g(x)) \cdot g'(x)
```

Kompleks zincir boyunca yönlendirme sayısını çarpır, her bir zincir kendi yerel yönlendirme sayısını katkı sağlar.

Örneğin:$y = \sin(x^2)$

```math
\begin{aligned}
g(x) &= x^2 \qquad & g'(x) &= 2x \\
f(g) &= \sin(g) \qquad & f'(g) &= \cos(g) \\[4pt]
\frac{dy}{dx} &= \cos(x^2) \cdot 2x
\end{aligned}
```

复合层数增加时,链条也随之延长:

```math
\begin{aligned}
y &= f(g(h(x))) \\[4pt]
\frac{dy}{dx} &= f'(g(h(x))) \cdot g'(h(x)) \cdot h'(x)
\end{aligned}
```

Sinir ağının her katmanı bu zincirin bir parçası.

### 计算图(Bileyici Grafiği)

計算圖把鎖式法则可視化: her işlem bir noktaya göre hareket eder.

**前向计算（Forward Pass）：计算数值**

```mermaid
graph TD
    x1["x1 = 2"] --> mul["* 乘法（Multiply）"]
    x2["x2 = 3"] --> mul
    mul -->|"a = 6"| add["+ 加法（Add）"]
    b["b = 1"] --> add
    add -->|"c = 7"| relu["relu"]
    relu -->|"y = 7"| y["输出 y"]
```

**反向传播（Backward Pass）：计算梯度**

```mermaid
graph TD
    dy["dy/dy = 1"] -->|"c>0，因此 relu'(c)=1"| dc["dy/dc = 1"]
    dc -->|"dc/da = 1"| da["dy/da = 1"]
    dc -->|"dc/db = 1"| db["dy/db = 1"]
    da -->|"da/dx1 = x2 = 3"| dx1["dy/dx1 = 3"]
    da -->|"da/dx2 = x1 = 2"| dx2["dy/dx2 = 2"]
```

Çekişleme yönteminde, her noktada, çıkıştan çıkışa doğru yayılmayı uygulayarak,

### 前向模式与反向模式 (İlerleme Modu vs Ters Modu)

Hesaplama deseninde kullanılan zincir kuralları, iki yöntem vardır.

**前向模式（Forward Mode）**İçe girme ve çıkma, öne doğru yayılmaya devam eder.$dx/dx = 1$, tekrar tekrar her seferinde işlemler yaparak, daha az giriş ve çıkış için uygun hale gelir.

```text
前向模式（Forward Mode）：以 dx/dx = 1 为种子，向前传播

  x = 2       (dx/dx = 1)
  a = x^2     (da/dx = 2x = 4)
  y = sin(a)  (dy/dx = cos(a) * da/dx = cos(4) * 4 = -2.615)
```

**反向模式（Reverse Mode）**Çıkıştan çıkışa,                                                                                                                                                                                                                                                           $dy/dy = 1$, yeniden tersine her işlemden geçiyor.

```text
反向模式（Reverse Mode）：以 dy/dy = 1 为种子，向后传播

  y = sin(a)  (dy/dy = 1)
  a = x^2     (dy/da = cos(a) = cos(4) = -0.654)
  x = 2       (dy/dx = dy/da * da/dx = -0.654 * 4 = -2.615)
```

Neurolojik ağda milyonlarca giriş var, ancak sadece bir çıkış var, ancak bir kayıp var.

| 模式 | 种子 | 方向 | 适用情况 |
|------|------|-----------|-----------|
| 前向模式（Forward Mode） | $dx_i/dx_i = 1$ | 从输入到输出 | 输入少、输出多 |
| 反向模式（Reverse Mode） | $dy/dy = 1$ | 从输出到输入 | 输入多、输出少，例如神经网络 |

### Use对偶数实现前向模式 (Forward Mode için çift sayı)

借助对偶数 (Dual Numbers), ön yönlü model çok basit bir şekilde gerçekleşebilir.$a + b\epsilon$, içinden $\epsilon^2 = 0$- Evet.

```text
对偶数（Dual Number）：（数值，导数）

(2, 1) 表示：数值为 2，对 x 的导数为 1

算术运算规则：
  (a, a') + (b, b') = (a+b, a'+b')
  (a, a') * (b, b') = (a*b, a'*b + a*b')
  sin(a, a')         = (sin(a), cos(a)*a')
```

Giriş değişkeninin yönlendirme değerini 1 olarak ayarlayın, yönlendirme bilgisi her işlemden otomatik olarak yayılır.

### 构建自动求导引擎(Autograd Motor)

Otomatik olarak yönlendirme motorunun üç bölümü vardır:

1. **数值封装（Value Wrapping）。**Her sayı bir nesne olarak kaplanır, sayı değerini ve derecesini korur.
2. **计算图记录（Graph Recording）。**Her seferinde kayıt girişleri ve hesaplama bölgesel derecesinin işlevi
3. **反向传播（Backward Pass）。**Bilgileme çizgisinin bir sonraki aşamasında, her noktada kullanılan zincir kuralları vardır.

PyTorch'in `autograd`Yapmak gereken buydu.`torch.Tensor`类封装数值; ayar `requires_grad=True`时记录运算;调用 `.backward()`时计算梯度──

### PyTorch 自动求导(Autograd) iç mekanizması

Bu şekilde yazınca PyTorch Code Time:

```python
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 + 3 * x + 1
y.backward()
print(x.grad)  # 7.0 = 2*x + 3 = 2*2 + 3
```

PyTorch 内部会:

1. Çı`x`Bir ayar oluşturun.`requires_grad=True``Tensor`节点
2. Her seferinde`**`- Evet.`*`- Evet.`+`) t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t t
3. 调用 `y.backward()`, kaydedilen hesaplama çizgisi ile ters yönlü bir modü otomatik olarak ayrıştır
4. Her noktayı.`grad_fn`計算局部梯度,并把梯度传给父节点
5. 通過加法将梯度累积到 `.grad`属性中, yerine eski değerleri kapsar

Bu bir hareketli grafikdir. Bu da bir değişim şekli. Bu da bir değişim şekli. Bu da bir değişim şekli.

```figure
chain-rule
```

## 动手构建(Build It)

### 第 1 步: Değer 类

```python
class Value:
    def __init__(self, data, children=(), op=''):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(children)
        self._op = op

    def __repr__(self):
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
```

Her biri .`Value`保存数值、梯度(初始为零)、反向计算函数, yanı sıra bu değerin oluşturulmasına yönelik olarak bu noktayı belirtmek.

### İkinci adım: destekleme seviyesi takip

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

    def relu(self):
        out = Value(max(0, self.data), (self,), 'relu')
        def _backward():
            self.grad += (1.0 if out.data > 0 else 0.0) * out.grad
        out._backward = _backward
        return out
```

Her bir işlem bir kapak oluşturur, kısaltır, kısaltır, kısaltır.`out.grad`)。 kullanmak `+=`, aynı değerde birden fazla işlemde bulunan durumları ele almak için

### 第 3 步:反向传播 (Backward Pass)

```python
    def backward(self):
        topo = []
        visited = set()
        def build_topo(v):
            if v not in visited:
                visited.add(v)
                for child in v._prev:
                    build_topo(child)
                topo.append(v)
        build_topo(self)

        self.grad = 1.0
        for v in reversed(topo):
            v._backward()
```

拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 拓排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排序 排排排排排排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 排 $dy/dy = 1$)。

### 4. adım: Motoru doldurmak için gereken diğer işlemler

基础 类支持加法、乘法和 relü―― gerçekte otomatik arama motorları da daha fazla işlem gerektirir―― aşağıdaki işlemler sinir ağlarını oluşturmayı desteklemek için yeterli:

```python
    def __neg__(self):
        return self * -1

    def __sub__(self, other):
        return self + (-other)

    def __radd__(self, other):
        return self + other

    def __rmul__(self, other):
        return self * other

    def __rsub__(self, other):
        return other + (-self)

    def __pow__(self, n):
        out = Value(self.data ** n, (self,), f'**{n}')
        def _backward():
            self.grad += n * (self.data ** (n - 1)) * out.grad
        out._backward = _backward
        return out

    def __truediv__(self, other):
        return self * (other ** -1) if isinstance(other, Value) else self * (Value(other) ** -1)

    def exp(self):
        import math
        e = math.exp(self.data)
        out = Value(e, (self,), 'exp')
        def _backward():
            self.grad += e * out.grad
        out._backward = _backward
        return out

    def log(self):
        import math
        out = Value(math.log(self.data), (self,), 'log')
        def _backward():
            self.grad += (1.0 / self.data) * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        import math
        t = math.tanh(self.data)
        out = Value(t, (self,), 'tanh')
        def _backward():
            self.grad += (1 - t ** 2) * out.grad
        out._backward = _backward
        return out
```

**各项运算的作用：**

| 运算 | 反向计算规则 | 用途 |
|-----------|--------------|---------|
| `__sub__` | 复用加法与取负运算 | 损失计算（pred - target） |
| `__pow__` | $n \cdot x^{n-1}$ | 多项式激活函数、均方误差（MSE，$\text{error}^2$） |
| `__truediv__` | 复用乘法与 pow(-1) | 归一化（Normalization）、学习率缩放 |
| `exp` | $\exp(x) \cdot \text{upstream}$ | Softmax、对数似然（Log-Likelihood） |
| `log` | $(1/x) \cdot \text{upstream}$ | 交叉熵损失、对数概率 |
| `tanh` | $(1 - \tanh^2) \cdot \text{upstream}$ | 经典激活函数（Activation Function） |

Burada anahtar tekrar kullanmak:`__sub__`和 `__truediv__`Çekişsel kuralların alt katı katılıklarda kullanıldığı için, başka bir kural yazılmasına gerek yoktur.

### 第5 步: From Zero yapı biçimli çok katlı algılama makinesi (MLP)

Tam bir değer sınıfı var, sinir ağını inşa edebilmeliyim. PyTorch gerekmiyor, NumPy gerekmiyor, sadece değer ve zincir kuralları gerekmektedir.

```python
import random

class Neuron:
    def __init__(self, n_inputs):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(n_inputs)]
        self.b = Value(0.0)

    def __call__(self, x):
        act = sum((wi * xi for wi, xi in zip(self.w, x)), self.b)
        return act.tanh()

    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, n_inputs, n_outputs):
        self.neurons = [Neuron(n_inputs) for _ in range(n_outputs)]

    def __call__(self, x):
        return [n(x) for n in self.neurons]

    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, sizes):
        self.layers = [Layer(sizes[i], sizes[i+1]) for i in range(len(sizes)-1)]

    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x[0] if len(x) == 1 else x

    def parameters(self):
        return [p for layer in self.layers for p in layer.parameters()]
```

`Neuron`计算 `tanh(w1*x1 + w2*x2 + ... + b)`- Evet.`Layer`- Bir grup beyin var.`MLP`Bir kat daha toplanmalı. Her bir ağırlık bir.`Value`, bu yüzden调用`loss.backward()`Bu, her parametreye yayılır.

**在异或（XOR）数据上训练：**

```python
random.seed(42)
model = MLP([2, 4, 1])  # 2 inputs, 4 hidden neurons, 1 output

xs = [[0, 0], [0, 1], [1, 0], [1, 1]]
ys = [-1, 1, 1, -1]  # XOR pattern (using -1/1 for tanh)

for step in range(100):
    preds = [model(x) for x in xs]
    loss = sum((p - y) ** 2 for p, y in zip(preds, ys))

    for p in model.parameters():
        p.grad = 0.0
    loss.backward()

    lr = 0.05
    for p in model.parameters():
        p.data -= lr * p.grad

    if step % 20 == 0:
        print(f"step {step:3d}  loss = {loss.data:.4f}")

print("\nPredictions after training:")
for x, y in zip(xs, ys):
    print(f"  input={x}  target={y:2d}  pred={model(x).data:6.3f}")
```

İşte bu mikroprad: saf Python ve otomatik olarak küçük bir şekilde tam bir sinir ağı eğitim döngüsünü gerçekleştirmek.

### 第 6 步:梯度检查 (Gradyen kontrolü)

Otomatik olarak nasıl doğru gerçekleşeceğini nasıl belirleyebilirsiniz?

```python
def gradient_check(build_expr, x_val, h=1e-7):
    x = Value(x_val)
    y = build_expr(x)
    y.backward()
    autodiff_grad = x.grad

    y_plus = build_expr(Value(x_val + h)).data
    y_minus = build_expr(Value(x_val - h)).data
    numerical_grad = (y_plus - y_minus) / (2 * h)

    diff = abs(autodiff_grad - numerical_grad)
    return autodiff_grad, numerical_grad, diff
```

Bir karmaşık ifade ile test yaptır:

```python
def expr(x):
    return (x ** 3 + x * 2 + 1).tanh()

ad, num, diff = gradient_check(expr, 0.5)
print(f"Autodiff:  {ad:.8f}")
print(f"Numerical: {num:.8f}")
print(f"Difference: {diff:.2e}")
# Difference should be < 1e-5
```

Yeni gelişme sırasında, dereceli kontrol eksik değildir. Karşı yönde yayılmakta hatalar olduğunda, sayısal değer kontrolü bunu bulabilir.

**什么时候使用梯度检查：**

| 场景 | 是否进行梯度检查 |
|-----------|-------------------|
| 为自动求导引擎增加新运算 | 是，每次都要检查 |
| 调试无法收敛的训练循环 | 是，先检查梯度 |
| 生产训练 | 否，太慢，每个参数需要两次前向计算 |
| 自动求导代码的单元测试（Unit Test） | 是，应自动执行 |

### 第7 aşama: Çekim sonucu

```python
x1 = Value(2.0)
x2 = Value(3.0)
a = x1 * x2          # a = 6.0
b = a + Value(1.0)    # b = 7.0
y = b.relu()          # y = 7.0

y.backward()

print(f"y = {y.data}")          # 7.0
print(f"dy/dx1 = {x1.grad}")   # 3.0 (= x2)
print(f"dy/dx2 = {x2.grad}")   # 2.0 (= x1)
```

Çekilme:`y = relu(x1*x2 + 1)`❖ Çünkü `x1*x2 + 1 = 7 > 0`, relu 在此等等等函数──
`dy/dx1 = x2 = 3`- Evet .`dy/dx2 = x1 = 2`◊ motorun sonuçları ile el hesapları aynıdır.

## 实际使用(Yapın)

### PyTorch 核对

```python
import torch

x1 = torch.tensor(2.0, requires_grad=True)
x2 = torch.tensor(3.0, requires_grad=True)
a = x1 * x2
b = a + 1.0
y = torch.relu(b)
y.backward()

print(f"PyTorch dy/dx1 = {x1.grad.item()}")  # 3.0
print(f"PyTorch dy/dx2 = {x2.grad.item()}")  # 2.0
```

梯度一致── Your engine and PyTorch  get the same result, is because adopted the same mathematical method: Through chain formation law to realize reverse pattern automatically micro分──

### Daha karmaşık ifadeler

```python
a = Value(2.0)
b = Value(-3.0)
c = Value(10.0)
f = (a * b + c).relu()  # relu(2*(-3) + 10) = relu(4) = 4

f.backward()
print(f"df/da = {a.grad}")  # -3.0 (= b)
print(f"df/db = {b.grad}")  #  2.0 (= a)
print(f"df/dc = {c.grad}")  #  1.0
```

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/skill-autodiff.md`: Yapım ve kontrol için otomatik arama sistemleri becerileri
- `code/autodiff.py`: genişlemeye devam edebilecek en az otomatik arama motorları

Bu yapılandırılmış değer sınıfı, 3 aşama sinir ağı eğitim döngüsünün temelini oluşturur.

## 练习(Eğitimler)

1. 类加值 `__pow__`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `x ** n`❖ Test$\frac{d}{dx}(x^3)$- Evet .$x=2$时等于`12.0`- Evet.

2. 添加激活函数 `tanh`❖ Test$\tanh'(0) = 1$, ve $\tanh'(2) = 0.0707$(Yaklaşık değer)

3. Tek bir sinir için hesaplama yapım:`y = relu(w1*x1 + w2*x2 + b)`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ 

4. Bu, bir dizi farklı yönlü bir sistem oluşturmak için kullanılır.`Dual`类, test it with reverse mode engine gives the same directional number.

### 提示(İşaretler)

**练习 1。** `Value`Definiye alındı.`__pow__`Okuyun.`_backward`, ve bu, bir dizi metin için geçerli olduğunu doğrula.$n x^{n-1}$ İşlem`x = Value(2.0)`- Evet.`y = x ** 3`- Evet.`y.backward()`- Evet .`x.grad`12.0'a kadar.

**练习 2。**- Evet .`_backward`中使用 $\tanh'(x) = 1 - \tanh(x)^2$Kendi sınırlı farkınla.$\frac{\tanh(x + h) - \tanh(x - h)}{2h}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x = 0$和 $x = 2$处必须一致──

**练习 3。**Kullan .`Value`Konstrüksiyon`w1*x1 + w2*x2 + b`, uygulamak`relu`, yeniden kullanmak`backward`◊ PyTorch karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı`relu`Bu doğru.`w1`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `x1`Eğer negatif ise, tüm beş derece 0 olarak değerlendirilir.

**练习 4。**Herkese`Dual`Orta depolama bir sayı değer ve bir yönlü sayı, çarpma kullanma çarpma kuralları $(a, a')(b, b') = (ab, a'b + ab')$◊ Giriş yönlendirme sayısı 1 olarak belirlenir.`x.grad`- Evet.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 链式法则（Chain Rule） | “把导数乘起来” | 复合函数的导数等于各函数在相应位置的局部导数之积 |
| 计算图（Computational Graph） | “网络结构图” | 一张有向无环图，节点表示运算，边传递前向数值或反向梯度 |
| 前向模式（Forward Mode） | “把导数往前推” | 从输入向输出传播导数的自动微分方式，每个输入变量需要遍历一次 |
| 反向模式（Reverse Mode） | “反向传播” | 从输出向输入传播梯度的自动微分方式，每个输出变量需要遍历一次 |
| 自动求导（Autograd） | “自动算梯度” | 记录数值上的运算、构建计算图，并通过链式法则计算精确梯度的系统 |
| 对偶数（Dual Numbers） | “数值加上导数” | 形如 $a + b\epsilon$（$\epsilon^2 = 0$）的数，使算术运算能够携带导数信息 |
| 拓扑排序（Topological Sort） | “按依赖顺序排列” | 将图节点排序，使每个节点都位于它依赖的所有节点之后，这是正确传播梯度的前提 |
| 梯度累积（Gradient Accumulation） | “相加，不覆盖” | 一个值被多个运算使用时，它的梯度等于各条路径传来的梯度贡献之和 |
| 动态图（Dynamic Graph） | “运行时定义” | 每次前向计算重新构建的计算图，允许在模型内部使用 Python 控制流，PyTorch 就采用这种方式 |
| 梯度检查（Gradient Checking） | “用数值方法核验” | 将自动微分梯度与有限差分得到的数值梯度比较，验证正确性，是重要的调试手段 |
| 多层感知机（Multi-Layer Perceptron，MLP） | “有多个层的感知机” | 含一个或多个神经元隐藏层的网络；每个神经元先求加权和并加偏置，再应用激活函数 |
| 神经元（Neuron） | “加权求和，再激活” | 基本计算单元：$\text{output} = \text{activation}(w_1 x_1 + w_2 x_2 + \cdots + b)$，权重和偏置都是可学习参数 |

## 延伸阅读(Daha Fazla Okumak)

- [3Blue1Brown：反向传播的微积分（Backpropagation Calculus）](https://www.youtube.com/watch?v=tIeHLnjs5U8): görsel olarak açıklamak için sinir ağındaki zincir kuralı
- [PyTorch 自动求导机制（Autograd Mechanics）](https://pytorch.org/docs/stable/notes/autograd.html)Gerçek sistem çalışma prensibi
- [机器学习中的自动微分：综述（Automatic Differentiation in Machine Learning: A Survey）](https://arxiv.org/abs/1502.05767):全面的学术综述
