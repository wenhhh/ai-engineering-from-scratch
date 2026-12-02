# 信息论(İşlem Teorisi)

> 信息论 ölçüm, kayıp fonksiyonu bu temel üzerinde.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- KL'nin (Kullback'in) Leibler Değişimi, KL) arasındaki ilişkiyi açıklayın.
- 推导为什么最小化交叉 损失等价最大化对数似然
- 计算特征与目标之间的互信息( karşılıklı bilgi), bu nedenle özelliklerin öneminin sıralanması
- 将困惑度(perplexity) için yorumlama

## 问题(Problem)

Her sınıfın eğitimi zaman zaman olacak.`CrossEntropyLoss()`, in linguistic model paperse will see 困惑度, in变分自编码器Variational Autoencoder,VAE) 蒸和基于人类反的强化学习RHF) 中会读到 KL 散度. Bu kavramlar birbirinden ayrı değil, aynı düşüncenin farklı gösterim biçiminde bulunmaktadır.

Bilgi teorisi, belirsizlik, basınç ve öngörülme dilinin tartışmasını sağladı. 1948 yılında Claude Shannon, iletişim sorunlarını çözmek amacıyla bilgi teorisini kurdu.

Bu ders, her formülü sıfırdan oluşturarak, onların kaynağını ve neden etkili olduğunu anlamana yardımcı olur.

## 概念(Konsep)

### 信息量:意外程度(İnformasyon içeriği (Sorprize))

Çok olası bir şey olduğunda, taşıyacak daha fazla bilgi.

概率为$p$Çeviri, onun bilgi sayısı (İşaret İçeriği)

```math
I(x) = -\log(p(x))
```

Bu, birbiriyle aynı kavramın, birinin farklı olduğu bir kavramdır.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

Muhtemelen olayların bilgisi sıfırdır çünkü bunların olacağını zaten biliyorsun.

### : ortalama şaşırtıcı derecede

 bir dağıtım tüm olası sonuçların beklenmedik derecesinde bir beklentidir.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

公平硬币的达到二元变量的最大值:1 比特──有偏硬币(99% 为正面) 的非常低:0.08 比特──你基本知道结果,因此每次抛几乎不提供信息──

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 Ölçüm dağılımında ortadan kaldırılamaz belirsizlik.

### 交叉: 你每日使用的损失函数(Kross-Entropy (Her gün kullandığınız Kayıp Fonksiyonu))

交叉 Ölçü ile dağılım $Q$编码实际来自己布 $P$Bu olayda ortalama bir beklenmedik olay var.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$Evet, gerçekten dağıtıldı.$Q$Evet, bu bir tahmin.$Q$ile$P$完全一致,交叉就等于──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

Klasörler arasında,$P$Bu nedenle交叉简化为:

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

Bu,                                                                                                                                                                                                                                                              

### KL 散度: dağılım arasındaki mesafe

KL 散度衡量用 $Q$代替 $P$时增加了多少意外程度──

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度──训练期间真实分布的恒定,因此最小化交叉等于最小化 KL 散度──你在推动模型分布接近真实分布──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$- Gerçek bir mesafe ölçüsü değil.

### 互信息(Başka Birle İlgi)

互信息衡量知道一个变量之后,能获得更多关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

Eğer $X$ile$Y$独立,互信息为零,知道一个变量不能提供另一个变量的信息―― eğer ikisi tamamen ilişkili ise, karşılıklı bilgi herhangi bir değişkenin ──等等.

Özellik seçimi, özellik ve hedef arasındaki etkileşim yüksek, özelliklerin kullanışlı olduğunu gösterir; etkileşim düşük, gürültü olduğunu gösterir.

### 条件(Şartlı Entropy)

$H(Y \mid X)$衡量观察  Ölçmek$X$后,$Y$Daha çok belirsizlik kalıyor.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- Eğer $X$完全决定  tamamen karar$Y$,则 $H(Y \mid X) = 0$Biliyorum.$X$- Bu da bitti.$Y$Bu durumun tüm belirsizlikleri vardır.$X$= 摄氏 sıcaklık,$Y$= 华氏温度──
- Eğer $X$Hakkında hiçbir şey söylemiyorum.$Y$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $H(Y \mid X) = H(Y)$Biliyorum.$X$完全不会减少不确定性── Örneğin:$X$= 抛硬币'ın sonucu,$Y$= Yarınki hava.

条件始终非负,且不超过 $H(Y)$- ...

```math
0 \le H(Y \mid X) \le H(Y)
```

Makineler öğrenirken, kararlar biçimi şartları kullanır.$H(Y \mid X)$En küçük özellikler$X$Etiketleri ortadan kaldırmak$Y$En çok belirsiz özellikleri.

### 联合(Kötü Entropy)

$H(X,Y)$Evet .$X$ile$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

- Evet .$X$ile$Y$独立时等号成立──如果它们分享信息,联合就小于各自之和──少掉的恰好就是互信息──

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

关系如下:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### 深入理解互信息(Örtüşme Bilgisi (Dep Dive))

互信息 $I(X;Y)$量化知道 bir değişkenin ardından, diğer değişkenin belirsizlikleri çok azaldı.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

Seks:
- Hep var .$I(X;Y) \ge 0$Gözlem seni bilgileri kaybetmeyecektir.
- Sadece ve sadece$X$ile$Y$独立时,$I(X;Y) = 0$- Evet.
- $I(X;Y) = I(Y;X)$                                                                                                                                                                                                                                                              
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**Makine öğreniminde, hedef bilgi özelliklerini sağlayabilmeniz gerekir.

1. Her bir özellik için .$X_i$,计算 $I(X_i; Y)$, içinden $Y$- Hedef değişimi.
2. 按互信息(MI) 得分对特征排序──
3. Önceki yazı$k$个特征――

Bu özellik ve hedef arasındaki istisnasız ilişki için geçerlidir: doğal, doğal, tek düzen veya tek düzen değil.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(Label Smoothing ve Cross-Entropy)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(Label Smoothing) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

- Evet .$\epsilon = 0.1$4 sınıf vardır:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

Bilgi teorisi açısından, etiket düzleminin hedef dağılımının ── sert tek ──  sıfırına ulaştığı, belirsizlik olmadığı, ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ──                                                                                                                  

Bunu yapmanın yararları:
- 防止模型将 logits 推到极端值 (öte değerlere doğru)
- 起正则化作用: Model %100'e ulaşamıyor
- 改善校准:预测概率更能反映真实不确定性
- Treyin ve önerme davranışları arasındaki farkı azaltmak

Etiket kullanın:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

İkinci olarak, inançların doğrudan düzeltilmesi için,

### 交叉为何是标准分类损失(Cross-Entropy neden sınıflandırma kaybıdır)

Üç açı, aynı sonucu.

**信息论视角。**交叉 gerçek dağılım yerine model dağılımını ölçmek için çok fazla bit harcadı.

**最大似然视角。**对于真实类别为 $y_i$$N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

Son bir satır ise, birleştirme  kaybı                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

**梯度视角。**交叉对logits的梯度就是 ( öngörülmüş - doğru),简洁、稳定、计算快──因此它与软max 非常契合──

### Bit vs Nats)

Tek fark sayıların altındadır.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$Bit = 1.4427 bit。PyTorch 和 TensorFlow 默认使用自然对数(奈特)。

### 困惑度(Konuşma)

困惑度, bir değişkenlik göstergesidir, modelin seçimi belirlenmezken, kaç tane ve diğer olası seçeneğe karşı karşı karşıya olduğunu gösterir.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为 50 的语言模型,平均而言,相当于必须从 50 个可能的下一个词元中均选择──越低越好──

GPT-2'de sıkıntının temelinde başlayan sorunlar yaklaşık 30'dur.

```figure
entropy-kl
```

## 动手实现(Build It)

### 第 1 步:信息量与(Adım 1: Bilgi içeriği ve entropi)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第 2 步:交叉与 KL 散度(Adım 2: Çelişkin entropi ve KL farklılık)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### 第 3 步:将交叉用作分类损失(Adım 3: Kısmısal entropi sınıflandırma kaybı olarak)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### 第 4 步:交叉等于负对数似然(Adım 4: Çelişki entropi negatif log- olasılıklara eşittir)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第 5 步:互信息(Adım 5: karşılıklı bilgi)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用(Use It)

NumPy 实现相同概念, this is also usage in practice:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

Sen de bunu başarmışsın.`torch.nn.CrossEntropyLoss()`内部计算── şimdi biliyorsun neden eğitim kaybı düştü:

## 练习(Eğitimler)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`函数验证── Hangi logitler sıfır kaybı elde eder?

3. 展示 KL 散度不对称──选择两个分布 $P$和 $Q$,计算 $D_{KL}(P \Vert Q)$ile$D_{KL}(Q \Vert P)$Neden farklı olduğunu açıkla.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(İşaretler)

**练习 1。**26 个相等的概率调用 `entropy`Sonuçlar için .$\log_2 26 \approx 4.70$Bitt. Gerçek harflerin frekansı eşit değildir, bu nedenle bunları kullanmak için hesaplanan  daha düşük olmalıdır.

**练习 2。**Logiye hesaplama`softmax`Sonra bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir$-\ln$,并与 `cross_entropy_loss(1, logits)`Bu iki sınıfın da 3.06'a yakın olması gerekir. Ancak 1 sınıfının logisi diğer iki sınıfın logisinden çok daha büyükse, kayıplar 0'a yakın olacaktır.

**练习 3。**İki farklı biçimden küçük dağılım kullanın, örneğin$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$, iki sırada farklı olarak kullanılır .`kl_divergence`Bu iki değer mutlaka farklıdır, çünkü her yön farklı bir dağılımla karşı karşı değer artışı yapar.

**练习 4。**Her bir hesap için`cross_entropy_loss(true_token_index, predicted_logits)`, ortalama değer aramak, yeniden aktarmak `perplexity`- Kullanıyorum.$V$个词元上的平均 logits 检查:困惑度必须等于 $V$- Evet.

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(Daha Fazla Okumak)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- Önemli olan, bugün okumaya değer.
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  KL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- framework nasıl yapıldığını gerçekleştirmek için
