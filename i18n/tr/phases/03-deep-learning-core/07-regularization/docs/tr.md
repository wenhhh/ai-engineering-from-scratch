# 正则化(Regularisation)

> Model eğitim verilerinde %99'a ulaşır, test verileri ise sadece %60'a ulaşır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 0'dan gerçekleşen geriye doğru küçülme ile birlikte hareketsizliğe uğramıştır.
- 测量训练与测试准确率差,正则化实验诊断过拟合(Overfitting)
- 解释 Transformer neden BatchNorm yerine LayerNorm kullanıyor, ve Moderne LLM neden RMSNorm'a daha fazla eğilimlidir
- Düzgün uygulanmış teknik biriminin, aşırı derecede uygun olması

## 问题(Problem)

参数足够的神经网络可以记住任何数据集──这不是假设:Zhang 等人(2017)随机标签带的ImageNet 训练标准网络,证明这一点──面对完全随机分配标签,网络仍达到了接近零的训练损失──它们记得百万对无可学规律的随机输入输出──训练损失完美,测试准确率为零──

İşte bu kadar çok parametre, model daha büyük, problem daha ciddi. GPT-3'de 1750 milyar parametre var, eğitim koleksiyonu yaklaşık 5000 milyar sözcüktür.

Treining performance and test performance difference is over-adaptation gap──Büyük bir ders için her teknik farklı açılardan bu farkı azaltır──Asbest失活迫使网络不依赖任何单个神经元,权重减免单个权重过大──批归化平滑损失曲面,让优化器找到更平坦的,更能泛化的最小值──层归化做类似的事情,但可用于批归化失效场景的小批量,变长序列 (rms)  RMSNorm 省掉均计算,速度再快10%──每个技术都简单,组合起来决定模型记忆也在泛化──

## 概念(Konsep)

### 过拟合谱系(Ünlü Spektrum)

Her model, uygunsuzluktan (önce basit ve algılayamayan) aşırı uygunluktan (önce karmaşık) yüksek bir dizide yer alır.

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活(Dropout)

En basit normalleştirme tekniği, eğitim sırasında, olasılıkla iyi bir açıklama vardır.$p$Her sinirün çıkışı zamanla sıfır olarak belirlenir.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$时, her gelişme sırasında tüm sinirlerin yarısı sıfırdan ayrılır. Ağ hangi sinirlerin kullanılabileceğini tahmin edemiyor, bu nedenle reduklu ifadeyi öğrenmek gerekir. Bu da ortak uyumlu bir uyum sağlamayı engeller.

集成(Bütün) açıklama:$N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络, 应神经元开关或关闭的每种组合──随机失活的训练几乎与同时训练全部$2^N$个子网络,每个使用不同小批量──测试时使用全部神经元(不随机失活),将输出乘以 $(1 - p)$, uyumlandırma eğitiminde beklenen değer¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬$2^N$个子网络的预测, bir modelle devasa birleştirilmiştir.

实践中, training time and non test time (trenning time rather than testing) olarak adlandırılan, ters yönde as as asbest losing (asbest loss):

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

Bu daha basit, çünkü test kodu tamamen eksik olduğunu bilmemek zorunda değildir.

默认比例:Transformer 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(Kilo İptal (L2 Düzenlenmesi))

Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader: Kader

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

Düzgünleşme                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\lambda w$ Bu nedenle her adım, her bir ağırlığın sıfır kısaltılmasına, kısaltılmaya kendi boyutuna orantılı olarak katılır.

Bu, genelleşmeye yardımcı olur, çünkü çok uygun modeller genellikle büyük ağırlıklı eğitim verilerindeki gürültüyle güç kaybı, ağırlığın daha küçük kalmasına izin verir, modelin etkin kapasitesini sınırlandırır ve hatırlanan özel ayrıntılardan ziyade sağlamlık ve genelleşebilirlik özelliklerine bağımlı hale getirir.

超参数 $\lambda$控制强度, tipik değer为:

- Transformer kullanımı AdamW 时为 0.01
- CNN SGD 时为 1e-4
- 严重过拟合模型为0.1

6. Sınıfın gösterdiği gibi, ağırlık kaybı ile L2 normalleşmek SGD ortalama fiyat, Adam ortalama fiyat eşitlenmek değil.

### 批归一化(Batch Normalleşmesi)

Her katmanın çıkışını küçük miktar boyutları boyunca birleştirerek, aşağı katmana yeniden aktarmak.

某层的一个小批量激活值:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

Gamma ve beta, en iyi çözümlerin ihtiyaç duyduğu zaman ağın geri çekilmesini sağlayan öğrenilebilir parametrelerdir.

**训练与推理的区别：**訓練時,$\mu$和 $\sigma$Şimdiki küçük miktarlardan; tahmin ederken, antrenman sırasında toplam hareket ortalaması kullanılır.

BatchNorm neden geçerli olduğu tartışılmaktadır. İlk makale, bunun azalmasını iddia ediyor. İçki Koz Değişiklik Değişimi (Internal Covariate Shift) , yani erken aşamaların yenilemesi sırasında sonraki aşamaların girdiği dağılımdaki değişimleri.

BatchNorm'un temel bir sınırı vardır: Satış büyüklüğüne bağlılık, ortalama değer ve kesim farkı anlamsızdır; küçük satışlar, sayısal gürültü performansı boşa çıkarır.

### 层归一化 (Dereği Normalleştirme)

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$Bu nedenle, Transformer LayerNorm ile BatchNorm değil, değişimlerin nedenidir.

Transformer Orta LayerNorm her kendi dikkatini yerleştirebilir(Self-Attention) blok ve ön(Feed-Forward) blok sonra(Post-LN), ayrıca öncesine yerleştirebilir(Pre-LN, trening更稳定)。

### 均方根归一化 (RMSNorm)

Çang ve Sennrich'in 2019 yılında önerdiği LayerNorm'un ortalama değerinin azaldığı yok.

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

仅此而已──不计算平均值,也没有beta 参数──观察表明,LayerNorm'ın yeniden yaşaması (LayerNorm'ın yeniden yaşaması) 减平均值) model performansına katkısı çok küçük, fakat tüketim hesaplaması──移除它,可以保持准确率,同时减少约10% 开销──

LLaMA、LLaMA 2、LLaMA 3、Mistral 和多数现代 LLM RMSNorm ile LayerNorm yerine geçer.

### 归一化对比 (Normalizasyon karşılaştırması)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### Veri artırma düzenlenmesi için kullanın

Modelleyi değiştirmek yerine verileri değiştirmek için etiketleri korumak şartıyla değişim eğitimi:

- 图像:随机剪、翻转、旋转、颜色动、随机遮(Cutout)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频: 時間拉伸、音高偏移、添加噪音

効果: 公式化 ile aynı: eğitim kümesinin etkin boyutunu artırmak, modelin belirli bir örneği hatırlamasını zorlaştırır.

### 早停(Erken Durmak)

En basit düzenleme yöntemi: test kaybı yükselirken durdurma eğitim, bu zaman model henüz uygun değil.

### 何時使用什么方法(Ne zaman ne uygulayacak)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(Build It)

### 步骤 1:随机失活,训练与评估模式(Adım 1: Çıkış (Tren ve Eval Mod))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2: L2 权重衰减(Adım 2: L2 Ağırlık Kaybedilmesi)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(Step 3: Satır Normalleşmesi)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: Layer归一化(Düşen 4: Katman Normalleşmesi)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(Adım 5: RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### 步骤 6: 有无规则化训练对比(步骤 6: Düzenlenme ile ve düzenlenmeden eğitim)

```python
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


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用(Use It)

PyTorch, tüm mülkiyetleri birleştirme ve düzenleme yöntemlerini bir modül olarak sunacak:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`- Ne ?`model.eval()`切换至关重要── It opens or closes as as it loses alive,并告诉BatchNorm`model.eval()`Bu, derin öğrenme ile ilgili en yaygın hatalardan biridir: Assez-pervivent est encore en vigueur, BatchNorm  encore en petits lots statistique, test exact rate will be assez-poctuel.

Transformer'ın farklı biçimi:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

LayerNorm kullanmak yerine BatchNorm, p=0.1 yerine p=0.5 olarak kullanılır. Bunlar Transformer'ın öntanımlı yapılandırmasıdır.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-regularization-advisor.md`: Diagnosis over planned并推合适正则化策略的提示词

## 练习(Eğitimler)

1. 2.Devre: Uzaylı düşüş: tek bir sinirden vazgeçmek yerine tüm özellikleri bırakmak.

2. 5. Sınıfın etiketlerini düzeltmek ve bu ders ile birlikte çalışmak. Dört yapılandırma: ikisi de gerekmez, sadece bir araya gelerek çalıştırmak.

3. Bu nedenle, BatchNorm'un, normal ağlarda yayılan yüksek öğrenme oranında, BatchNorm'un, daha da sabit bir eğitim süreci devam edebilmesi gerekir.

4. 实现早停: Per tur takip test kaybı, en iyi ağırlığı korumak, sürekli 20 tur test kaybı gelişmedi stop。 让正则化网络最多运行1000轮,报告哪一轮测试准确率最好,以及节省了多少轮计算──

5. 4 katlı ve sadece 2 katlı ağlarda LayerNorm ile RMSNorm arasında aynı ağırlıklı başlangıç kullanılarak, 200 katlı eğitim, final doğruluk oranını karşılaştırırken, tren hızını kullanırken ve birinci katlı seviye seviyesinin genişliğini de karşılaştırırken, RMSNorm'un doğruluk oranı aynı durumda daha hızlı olarak doğrulanır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(Daha Fazla Okumak)

- Srivastava 等,随机失活:防止神经网络过拟合的简单方法(Dropout: Neural Networks'in Aşırı Uygunluktan Korunmasının Basit Bir Yolu)(2014):Dropout 原始论文,包含集成解释和大量实验
- Ioffe ve Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(Batch Normalization: Reducing Deep Network Training by Internal Covariate Shift) (2015): BatchNorm 及其训练过程,是引用最多的深度学习论文之一
- Zhang ve Sennrich, 均方根层归一化(Root Mean Square Layer Normalization)(2019): RMSNorm 以更少计算匹配 LayerNorm 准确率,已被LLaMA 和 Mistral 采用
- Zhang等, derin öğrenmeyi yeniden düşünmek gerektirir PDF Learning Reflecting Generalization)(2017): demonstration of neörolojik ağlar can remember as an tagik'in landmarkı, challengeed traditional generalization ideyi
