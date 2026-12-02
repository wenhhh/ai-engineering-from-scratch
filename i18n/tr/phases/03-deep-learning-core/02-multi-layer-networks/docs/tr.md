# Çok katlı ağlar ve ileri geçit)

> Bir sinir bir düz çizgi çizer. Onları toplayıp, herhangi bir şekil çizer.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 01（数学基础，Math Foundations），第 03.01 课（感知机，The Perceptron）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- Zö yapı içerir katman ve ağ 类多层网络,执行完整的前向传播(Forward Pass)
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 解释堆叠非线性激活如何使网络学会曲的决策边界(Kesin Cezası)
- 2-2-1 架构解决 XOR 问题 使用手动调整 Sigmoid 权重的 2-2-1 架构解决 XOR 问题

## 问题(Problem)

Tek bir nöron sadece bir çizgi çizer, sadece bu: verilerde bir düz çizgi çizer. AI'deki gerçek sorunlar, görüntü tanımlaması, dil anlayışı ve aşağıda çizilen çizgiyi içerir.

1969 yılında, Minsky 和 Papert bu sınırın ölümcüllüğünü kanıtladı: tek katlı ağlar XOR'u öğrenemez. XOR'un gerçek değeri [0,1] 和 [1,0] olarak bir sınıf olarak ayrılır.

Bu, sinir ağları araştırmasına verilen finansmanın 10 yıldan fazla bir süreye kadar kesintisi oldu. Sonuçta çözüm yolu açıkça görülüyor: sadece bir katman kullanmak yerine, sinirleri bir çok katmaya toplamak.

Bu tür bir komplelasyon, günümüzde tüm üretim ortamı derin öğrenme modelinin temelini oluşturur.

## 概念(Konsep)

### 网络层:输入、隐藏、输出(Satışlar: Giriş, Gizli, Çıktı)

Çok katlı ağ üç katlıktır:

**输入层（Input Layer）**Sıkı bir şekilde gerçek bir katman değil.

**隐藏层（Hidden Layers）**Bu değerler, eğitim verilerinde doğrudan ortaya çıkmazlar. Bu değerler,  gizli  olarak adlandırılır.

**输出层（Output Layer）**Bir sınıfın her sınıfı bir sinir ile karşılaştırılır.

```mermaid
graph LR
    subgraph Input["输入层（Input Layer）"]
        x1["x1"]
        x2["x2"]
    end
    subgraph Hidden["隐藏层（Hidden Layer，3 个神经元）"]
        h1["h1"]
        h2["h2"]
        h3["h3"]
    end
    subgraph Output["输出层（Output Layer）"]
        y["y"]
    end
    x1 --> h1
    x1 --> h2
    x1 --> h3
    x2 --> h1
    x2 --> h2
    x2 --> h3
    h1 --> y
    h2 --> y
    h3 --> y
```

Bu bir 2-3-1 网络: iki giriş, üç gizli sinir, bir çıkış.

Her katman gizli durum olarak adlandırılan bir sayısal vektör oluşturur.

### 神经元与激活(Nöronlar ve Aktifasyonlar)

Her sinir üç şey yapar:

1. Her giriş ağırlıkla çarpılacak .
2. Tüm çarpma ve ekleme için yönlendirme
3. Çözümleri etkinleştirme fonksiyonuna aktar

Şu anda Sigmoid 激活函数 kullanılıyor:

```math
\text{sigmoid}(z) = \frac{1}{1 + e^{-z}}
```

Sigmoid, herhangi bir sayıyı (0, 1) 区间── büyük doğru giriş çıkışa yaklaşır, büyük negatif giriş çıkışa yaklaşır, 0'ya doğru görüntülenir, 0.5'e doğru ilerler.

### 前向传播:数据如何流动(Forward Pass: Data Flow nasıl)

Ön yönlü yayım, ağın içindeki verileri bir katından bir aktarır.

```mermaid
graph TD
    X["输入：[x1, x2]"] --> WH["乘以权重矩阵 W1 (2x3)"]
    WH --> BH["加上偏置向量 b1 (3,)"]
    BH --> AH["对每个元素应用 Sigmoid"]
    AH --> H["隐藏层输出：[h1, h2, h3]"]
    H --> WO["乘以权重矩阵 W2 (3x1)"]
    WO --> BO["加上偏置向量 b2 (1,)"]
    BO --> AO["应用 Sigmoid"]
    AO --> Y["输出：y"]
```

Her aşamada üç işlem yapılır:

```math
\begin{aligned}
z &= W \cdot \text{input} + b \quad \text{(linear transformation)} \\
a &= \text{sigmoid}(z) \quad \text{(activation)}
\end{aligned}
```

Bir katmanın çıkışı aşağı katmanın girişine dönüşür, bu da tüm ön yönlü yayılma süreci.

### 矩阵维度(Matrix Boyutları)

追踪维度深度学习'da en önemli调试技能──以下は 2-3-1 网络的维度:

| 步骤 | 运算 | 维度 | 结果形状 |
|------|-----------|------------|-------------|
| 输入 | $x$ | -- | (2,) |
| 隐藏层线性运算 | $W_1 x + b_1$ | $W_1$: (3, 2), $b_1$: (3,) | (3,) |
| 隐藏层激活 | $\text{sigmoid}(z_1)$ | -- | (3,) |
| 输出层线性运算 | $W_2 h + b_2$ | $W_2$: (1, 3), $b_2$: (1,) | (1,) |
| 输出层激活 | $\text{sigmoid}(z_2)$ | -- | (1,) |

规则是:第 $k$层的权重矩阵   层的权重矩阵 $W$Bu nedenle, bu durumun bir önceki katman için bir yanılığı olduğu belirtilmiştir.

### 通用逼近定理 ((Ünversalik Yaklaşım Teoremi)

1989 yılında George Cybenko önemli bir sonucu ortaya koydu: Tek bir gizli katman ve yeterli sayıda sinir ağı olan, herhangi bir devamlı işlevi istediği doğrulukla yaklaşabilir.

Bu tek gizli katmanın her zaman en iyisi olduğu anlamına gelmez, sadece yapıların teorik olarak bu yeteneğe sahip olduğunu gösterir.

Doğrudan, gizli katmanın her sinir bir 凸起 veya özellik öğrenir.                                                                                                                                                                                                                                                    

```mermaid
graph LR
    subgraph FewNeurons["4 个隐藏神经元"]
        A["粗略逼近"]
    end
    subgraph MoreNeurons["16 个隐藏神经元"]
        B["较精确逼近"]
    end
    subgraph ManyNeurons["64 个隐藏神经元"]
        C["接近完美拟合"]
    end
    FewNeurons --> MoreNeurons --> ManyNeurons
```

###                                                                                                                                                                                                                                                               

神经网络可以组合:堆叠、串联,也可以并行运行──Whisper 使用编码器(Encoder)网络处理音频,再用独立的解码器(Decoder)网络生成文本──现代大语言模型──LLM) yalnızca解码器 kullanır,BERT 仅使用编码器,T5 同时使用编码器和编码器──架构选择决定了模型能做什么──

```figure
mlp-forward
```

## 动手实现(Build It)

Temiz Python kullanın, numpy kullanmayın.

### 步骤 1: Sigmoid 激活(Adım 1: Sigmoid Aktifleştirme)

```python
import math

def sigmoid(x):
    x = max(-500.0, min(500.0, x))
    return 1.0 / (1.0 + math.exp(-x))
```

Bu sayıyı [500, 500] olarak sınırlayabiliriz.`math.exp(500)`Büyük ama sınırlı.`math.exp(1000)`则是无穷大──

### 步骤 2:Satım 类(Satım 2: Satım Sınıf)

Tüm derin öğrenimdeki en önemli işlem, matris çarpımı. Her katman, dikkat başı.$y = Wx + b$                                                                                                                                                                                                                                                              

Bir katman bir ağırlık matçını ve bir eğrilik vektörünü korur, onun ileriye doğru gelen yöntemi giriş vektörünü alır, aktifleştirildikten sonra çıkışını geri alır.

```python
class Layer:
    def __init__(self, n_inputs, n_neurons, weights=None, biases=None):
        if weights is not None:
            self.weights = weights
        else:
            import random
            self.weights = [
                [random.uniform(-1, 1) for _ in range(n_inputs)]
                for _ in range(n_neurons)
            ]
        if biases is not None:
            self.biases = biases
        else:
            self.biases = [0.0] * n_neurons

    def forward(self, inputs):
        self.last_input = inputs
        self.last_output = []
        for neuron_idx in range(len(self.weights)):
            z = sum(
                w * x for w, x in zip(self.weights[neuron_idx], inputs)
            )
            z += self.biases[neuron_idx]
            self.last_output.append(sigmoid(z))
        return self.last_output
```

权重矩阵的形状为 (n_neurons, n_inputs) ・・・ her satır bir sinir tüm girişlerine karşı bir sinir 权重──前進 方法遍历神经,计算加权和与偏置,应用 sigmoid,然后收集结果──

### 步骤 3: Ağ 类(Adım 3: Ağ Sınıfı)

网络就是层的列表──前向传播将它们链上:第 $k$层的输出传入第 $k+1$- Yüzelim.

```python
class Network:
    def __init__(self, layers):
        self.layers = layers

    def forward(self, inputs):
        current = inputs
        for layer in self.layers:
            current = layer.forward(current)
        return current
```

Bu, tüm ileri doğru yayılma, sadece dört satır mantık gerekir. Veriler ağın içine girer, her katmanın üzerinden akarlar, sonra diğer taraftan çıkışlar yaparlar.

### 步骤 4: XOR'u elle değiştirme (XOR)

Bölüm 1  dersinde, DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA 

```python
hidden = Layer(
    n_inputs=2,
    n_neurons=2,
    weights=[[20.0, 20.0], [-20.0, -20.0]],
    biases=[-10.0, 30.0],
)

output = Layer(
    n_inputs=2,
    n_neurons=1,
    weights=[[20.0, 20.0]],
    biases=[-30.0],
)

xor_net = Network([hidden, output])

xor_data = [
    ([0, 0], 0),
    ([0, 1], 1),
    ([1, 0], 1),
    ([1, 1], 0),
]

for inputs, expected in xor_data:
    result = xor_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    print(f"  {inputs} -> {result[0]:.6f} (rounded: {predicted}, expected: {expected})")
```

较大的权重 (20, -20) 使 Sigmoid 表现如阶跃函数──第一个隐藏神经近似 OR,第二个近似 NAND,输出神经对两者执行 AND,从而得到 XOR──

### 步骤 5:圆内外分类(Adım 5: Çember sınıflandırması)

Daha zor olan soru: iki boyutlu noktaları, başlangıç noktası merkezli olarak yarılık olarak 0.5'lik bir yuvarlak içinde veya yuvarlak dışında belirlemek.

```python
import random
import math

random.seed(42)

data = []
for _ in range(200):
    x = random.uniform(-1, 1)
    y = random.uniform(-1, 1)
    label = 1 if (x * x + y * y) < 0.25 else 0
    data.append(([x, y], label))

circle_net = Network([
    Layer(n_inputs=2, n_neurons=8),
    Layer(n_inputs=8, n_neurons=1),
])
```

Bilgisayarın sınıflandırılması iyi değildir, ancak ön yönlü yayım hala çalışmaktadır.

```python
correct = 0
for inputs, expected in data:
    result = circle_net.forward(inputs)
    predicted = 1 if result[0] >= 0.5 else 0
    if predicted == expected:
        correct += 1

print(f"Accuracy with random weights: {correct}/{len(data)} ({100*correct/len(data):.1f}%)")
```

随机权重的准确率很差,往往还不如一律猜多数类──经过训练(第 03 课), aynı zamanda 8 gizli sinir yapılarını içerir.

## 实际应用(Use It)

PyTorch 4 adet kullanıyor.

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 8),
    nn.Sigmoid(),
    nn.Linear(8, 1),
    nn.Sigmoid(),
)

x = torch.tensor([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [1.0, 1.0]])
output = model(x)
print(output)
```

`nn.Linear(2, 8)`Kütle: (8, 2) , (8,)`nn.Sigmoid()`Her element için kullanılan Sigmoid fonksiyonunuz.`nn.Sequential`Ağınızdaki her aşama göre,

差别在速度和规模中. PyTorch GPU üzerinde çalışabilmektedir, milyonlarca numuneyi toplu olarak işleyebilir ve otomatik olarak propagandaya karşı gerekli dereceliyi hesaplar.

## 交付成果(Gemiş Yap)

Bu ders bir tasarım net yapı için kullanılabilir bir ipucu sözcüğü olarak üretildi.

- `outputs/prompt-network-architect.md`

 belirli sorunlara göre, katman sayısını belirlemek gerekmektedir.

## 练习(Eğitimler)

1. 构建一个 2-4-2-1 网络(两个隐藏层), XOR 数据执行前向传播――打印中藏层的输出,观察表示在每个层变化如何――

2. Bu nedenle, bu tür bir sistemin gizli katman boyutları 8'den 2'ye değişir, tekrar 32'ye değişir.

3. Ağ 类实现`count_parameters`方法, return workable weight and biased ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                         

4. 实现 3-4-4-2 网络的前向传播──输入 RGB 颜色值(归结到0-1),观察两个输出──这是一个简单的二类颜色分类器架构──

5. Uzu漏漏阶跃(Leaky Step) işlevi değiştir Sigmoid:z < 0 时返回 0.01 * z,否则返回 1.0。使用步骤 4 XOR 执行前向传播。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 前向传播（Forward Pass） | “运行模型” | 将输入传过每层，乘以权重、加上偏置、激活，最终产生输出 |
| 隐藏层（Hidden Layer） | “中间部分” | 输入与输出之间的任一层，其数值不能在数据中直接观察到 |
| 多层网络（Multi-Layer Network） | “深度神经网络” | 按顺序堆叠的神经元层，每层的输出作为下一层的输入 |
| 激活函数（Activation Function） | “非线性” | 在线性变换之后应用的函数，使决策边界能够弯曲 |
| S 形函数（Sigmoid） | “S 曲线” | $\sigma(z) = 1/(1+e^{-z})$，将任意实数压缩至 (0,1)，处处平滑可微 |
| 权重矩阵（Weight Matrix） | “参数” | 形状为 (current_layer_neurons, previous_layer_neurons) 的矩阵 $W$，包含可学习的连接强度 |
| 偏置向量（Bias Vector） | “偏移量” | 矩阵乘法之后加上的向量，让所有输入为零时神经元也能激活 |
| 通用逼近（Universal Approximation） | “神经网络什么都能学” | 神经元足够多的单隐藏层可以逼近任意连续函数，但“足够多”可能意味着数十亿个 |
| 线性变换（Linear Transformation） | “矩阵相乘那一步” | $z = W x + b$，激活前将输入映射到新空间的计算 |
| 决策边界（Decision Boundary） | “分类器改变判断的位置” | 输入空间中网络输出越过分类阈值的曲面 |

## 延伸阅读(Daha Fazla Okumak)

- Michael Nielsen,神经网络与深度学习 (Nöral Ağlar ve Derin Öğrenme) 第 1-2 章 (http://neuralnetworksanddeeplearning.com/): Önceki yayım ve ağ yapısı için en net açık açıklama, etkileşimsel olarak görülebilirlik
- Cybenko,Sigmoid 函数叠加的逼近 (Sigmoid Fungsi'nin Süperpozisyonları tarafından Yaklaşımı)(1989):通用逼近定理的原始论文,比想象中易读
- 3Blue1Brown, 神经网络究竟是什么?https://www.youtube.com/watch?v=aircAruvnKk): 20 dakika içinde net düzeyi, ağırlığı ve ön yönü açıklayın, doğru bir akıl modelini oluşturmaya yardımcı olun
- İyi arkadaşım, Benjio, Courville, 深度学习 (Deep Learning) 第 6 章 (https://www.deeplearningbook.org/): Çok katlı ağların standart referansı, ücretsiz çevrimiçi okumak
