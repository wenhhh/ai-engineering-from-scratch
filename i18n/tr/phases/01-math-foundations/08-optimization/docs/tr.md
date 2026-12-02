# 优化(Optimizasyon)

> 訓練神經网络, 无非在山谷的最低点的搜索中.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0                                                                                                                                                                                                                 
- Rosenbrock fonksiyonundaki kazanç durumu ile karşılaştırın. Adam neden her bir ağırlık kendi kendine uyum sağlaması için öğrenme oranını düzenlemesini açıkladı.
- 凸与非凸损失曲面的区别, açıklama 点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热), eğitim sabitliğini artırmak

## 问题(Problem)

Kayıp fonksiyonunuz size modelin ne kadar yanlış olduğunu söyler. Düzeni olduğunuzu, kayıpların hangi yönde artmasını söyler.

En doğrudan yöntem çok basit: Derdin karşı yönünde hareket et, öğrenme oranının bir adım adım olarak kısaltılmasını, sonra tekrar et. Bu da derecenin düşmesini ve işe yarayabilmesini sağlar. Ama çok büyük, doğrudan vadinin dibinden geçebilir, iki tarafta da geri yüklenebilir.

Derin öğrenimdeki her optimizasyon aynı soruya cevap veriyor: Nasıl daha hızlı, daha güvenilir bir yere çöplük altına ulaşır?

## 概念(Konsep)

### 优化的含义(Öptimize ne anlama gelir)

优化 () işlevi en azlaştırmak için bir giriş değeri aramak.

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### Normal gradiente aşağı düşüş (vanil)

Bu en basit optimizer. Her bir ağırlığın derecesine göre kayıp hesaplama, kendi derecesinin karşı yönünde hareket eden ağırlık, öğrenme oranı ile hızlandırma.

```math
w = w - \text{lr} \cdot \text{gradient}
```

Bu bütün algoritma, sadece bir satır.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### 学习率:最重要超参数(Öğrenme oranı: en önemli hiperparametre)

Öğrenme oranı (Learning Rate) kontrol, karar verme sürecinin yön yönünü

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

没有公式能直接给出合适的学习率,需要通过实验寻找──常用起点是:Adam = 0.001,带动量的 SGD = 0.01──

### SGD、batch­smallot­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supplement­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­supply­

Normal gradient aşağı düşüş, her güncelleştirme öncesi hesaplanan tüm veri kümesindeki gradient, toplu gradient aşağı düşüş olarak adlandırılır.

随机梯度下降 (SGD) 随机梯度 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度下降 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度 (SGD) 随机梯度下降 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度 (SGD) 随机梯度下降 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度) 随机梯度 (SGD) 随机梯度) 随机梯度 (SGD) 随机速度快速,但速度快,但速度快

Küçük bir gruptan aşağıdaki seviyede hesaplanır. Bu yöntem uygulamada yaygın olarak kullanılmaktadır.

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

SGD ve küçük miktarda eğitimdeki gürültü eksik değildir.

### 动量:滚下山坡的球(Momentum: top aşağı doğru yuvarlanıyor)

Normal derecede düşüş sadece mevcut derecede görülür. Eğer derecede yönler geri dönerse, bu sorun çözülür.

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

Onu bir dağ yamacının aşağıya doğru yuvasına benzetmek gerekir: her bir yükselişle karşılaşmaz ve yeniden başlamaktan vazgeçmez, tersine aynı yönde toplanma hızını azaltırken, dalgalanmayı azaltır.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`(genellikle 0.9) kontrol kalmak çok tarih; beta 越大,动量 越强, yol 越平滑, ama yön değişimlerine tepki daha yavaş.

### Adam:自适应学习率 (Adam: Adaptif öğrenme oranları)

Farklı ağırlıklar farklı öğrenme oranına ihtiyaç duyar. Çok az kişi yüksek derecede ağırlık kazanır, sonunda yüksek derecede karşılaştığında daha büyük adımlar atmalıdır.

Adam ((自适应矩估计,Adaptive Moment Estimation) için her bir güç takip iki boyut:

1. Birinci An,$m$): gradi gradience of滑动平均 (tıpkı hareketli miktar)
2. İkinci An,$v$): 梯度平方的滑动平均

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

关键在除以 `sqrt(v_hat)`△ Büyük ölçüde büyük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde küçük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde küçük ölçüde küçük ölçüde küçük ölçüde küçük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde kendi kendi kendi kendi kendi kendi kendine uyum oranı kazanmak için öğrenme oranı kazanmak için büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük ölçüde büyük or oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük oranda büyük

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8` Bu standartlar çoğunlukla iyi sonuçlar doğurur.

### 学习率调度 (Öğrenme oranı)

固定学习率 bir kırılma biçimidir. İlk eğitim döneminde büyük adımlarla hızlı ilerlemeyi, sonraki eğitim döneminde küçük adımlarla en az değer yakınında küçük düzeltmeler yapmayı amaçlar.

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸(Konkvenks vs. Konveksi olmayan)

凸函数(Konkvenks Fonksiyon) 没有局部极小值陷:每个局部极小值都是全局最小值── 对于存在最小值的光滑凸函数,只要学习率足够小,梯度下降就会收到该最小值──像$f(x) = x^2$Bu tür ikinci işlevi, en az değeri olan bir işlevi olan bir karmaşık işlevi olarak görülür.

Nöral ağ kaybı işlevi, çok sayıda bölge için çok küçük değer içerir.

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

 Praktiki olarak, yüksek düzeyde sinir ağının yerel极小值 çok az oluşan bir sorunudur. Punktlar, bazı yönler düz, diğer yönler 曲) sadece gerçek engellerdir.

### 损失曲面可视化 (Parametraj görselleştirme kaybı)

損失は所有权の関数です. 損失の面 (Loss Landscape) 1.000.000 维空間中にある. 損失は所有权の面 (bozluk) 損失の面 (bozluk) 損失の面 (bozluk) 損失の面 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失) 損失 (bozluk) 損失 (bozluk) 損失 (bozluk) 損失 (zluk) 損失 (z) 損失 (z) 損失 (z) 損失 (z) 損失 (z) 損失 (z) 損失 (z) 損失 (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (z) (

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

极小值'nun genelleme yeteneği daha düşük, 平坦极小值'nun genelleme yeteneği daha iyidir. Bu da, final test doğruluğu oranında SGD'nin Adem'den daha iyi olmasının nedenlerinden biridir: Sesli optimizasyon cihazının 极小值'nun ortasında kalmasını önler.

```figure
gradient-descent
```

## 动手实现(Build It)

### 第 1 步: define测试函数(Adım 1: Test fonksiyonunu tanımlayın)

Rosenbrock işlevi klasik optimizasyon tabanıdır. En az değeri (1, 1), bir dar 曲の山谷内にある.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第 2 步:普通梯度下降(Adım 2: Vanil gradienti düşüşü)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第 3 步:带动量的 SGD(Adım 3: GDD'nin hızla)

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### 第 4 步:Adam(Adım 4: Adam)

```python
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

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第 5 步:运行并比较(Adım 5: Çalıştır ve karşılaştır)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:Adam 收最快──带动量 SGD 路径更平滑──普通 GD 沿狭窄山谷缓慢前进──

## 实际应用(Use It)

实践中使用 PyTorch或 JAX 优化器──它们负责参数组、权重衰减(重量衰减) 梯度裁剪 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度剪裁 (梯度剪裁) 梯度加速度) 梯度加速度 (梯度加速度) 梯度加速度 (GPU) 梯度加速度) 减速 (GRAPRO) 减速量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量量 (g)

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- Adam'dan başlayarak, çoğu sorun iş için düzenlenmeye gerek yok.
- En iyi kesinleme oranı ve daha fazla düzenleme maliyetine yatırım yapabilmek için, SGD'ye geçiş yaparak,
- Transformer kullanıyor AdamW(带解权重衰减的Adam)
- 訓練 birkaç turdan fazla zaman, daima öğrenme oranı düzenini kullanmak
-  eğitim sabit değilken öğrenme oranı azalır, eğitim yavaş giderken öğrenme oranını artırır―

## 交付成果(Gemiş Yap)

Bu ders bir yardımcı seçmek için uygun optimizer'ın ipucu kelimesi, gör `outputs/prompt-optimizer-guide.md`- Evet.

Bu yapılandırılan optimizer sınıfı, sıfır eğitim sinir ağlarında 3. aşamada tekrar kullanılacak.

## 练习(Eğitimler)

1. **学习率扫描。**Ayrılık öğrenme oranı ile [0.0001, 0.0005, 0.001, 0.005, 0.01] Rosenbrock fonksiyonunda normal derecede aşağı gider.

2. **动量比较。**Ayrılık için değer değerleri kullanın [0.0, 0.5, 0.9, 0.99] Rosenbrock fonksiyonunda SGD'yi çalıştırın.

3. **逃离鞍点。**定义函数 $f(x, y) = x^2 - y^2$(Original point for  point) 〜 (0.01, 0.01) 开始,comparer普通 GD、带动量的 SGD 和 Adam'ın davranışları──哪个能逃离点?

4. **实现学习率衰减。**GradientDescent 类添加指数衰减调度:`lr = lr_0 * 0.999^step`❖ Rosenbrock fonksiyonunda kullanım ve kullanımsızlık zamanındaki durum karşılaştırılması

### 提示(İşaretler)

**练习 1。**遍历各学习率,为每个学习率创建 `GradientDescent(lr=...)`, ve ona aktarır .`optimize`(配合)`rosenbrock`和 `rosenbrock_gradient`)― Yayınlama kaybı artış gösterir veya dönüştürür.`nan`; en az değer $(1, 1)$, kaybı 0

**练习 2。**Her bir değer oluşturmak için`SGDMomentum(momentum=m)`,并记录每一步的损失──使用 `find_convergence_step`Kayıpların ortaya çıktığını ve düşüşlerin nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini gözlemlemek için, kayıpların nasıl gerçekleştiğini ve nasıl gerçekleştiğini ölçmek için, kayıpların nasıl gerçekleştiğini gözlemlemek için, kayıpların nasıl gerçekleştiğini ve nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için, kayıpların nasıl gerçekleştiğini görmek için.

**练习 3。**写出梯度 $(2x, -2y)$, (0.01, 0.01)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       $y$Bu yüzden de bu kadar çok şey yapmam gerekiyor.$\lvert y \rvert$Çok büyük oldu.

**练习 4。**- Evet .`GradientDescent`İçinde saklan`lr_0`Hızlı bir hesaplama makinesi ve`step`İç hesap`lr = lr_0 * 0.999 ** step`◊ 0 ve 1000 adımların öğrenme oranı;`lr_0`Aşağıya düşmek .$0.37 \times \text{lr}_0$- Evet.

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(Daha Fazla Okumak)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- Önemli otomatiki cihazlar
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- 动量动力学的交互式可视化
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- Adam 原始论文,简短易读
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)- 展示尖与平坦极小值论文
