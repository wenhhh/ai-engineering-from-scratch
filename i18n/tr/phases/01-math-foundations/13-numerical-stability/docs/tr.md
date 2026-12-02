# Numerikal Dayanıklılık

> 浮点数, alt kısmının ayrıntılarını ortaya çıkaran bir ifadedir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01-04 课
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- En büyük değerini düşürme tekniklerini kullanarak, sayı değerinin sabitlemesini gerçekleştirmek için softmax 和对数和指数 (Log-Sum-Exp)
- 识别浮点运算中上溢(Üst akış)、下溢(Underflow) 和灾难性消减(Kazadılı Iptal)
- kullanmak için kullanılır.
- 解释训练为何更倾向于bfloat16而不是float16,以及损失缩放 (Loss Scaling) 如何防止梯度下溢

## 问题(Problem)

Model eğitim aldı üç saat, kayıp aniden NaN oldu.`inf`9.002'ye kadar, tüm seviyeler tamamlandı.`nan`, eğitim tamamen başarısız oldu.

Diğer bir durum: model eğitim tamamladı, ancak doğruluk oranı, çalışma iddialarından% 2 düşüktür. Bütün şeyleri kontrol ettiniz: yapı, süper parametre, veri tamamıyla uyumlu. Sorun, çalışma üzerinde float32 kullanmakla ilgili.

Yeniden:You from zero implement交叉损失(Cross-Entropy Loss)。Logical value compared to小时运行正常, over 100 就返回 `inf`Çünkü.`exp(100)`超越 float32的表示范围,softmax 上溢了──每个机器学习(机器学习,ML) 框架都用两行代码的技巧处理这个问题,而你此前不知道它的存在──

Bilgi sabitliği teorik bir kaygı değil, bir kez eğitim başarısız mı yoksa başarısız mı olduğuna karar verir.

## 核心概念(Köncept)

### IEEE 754: Computer nasıl depolama faktörleri (IEEE 754: Bilgisayarlar Gerçek Sayıları Nasıl Saklar)

计算机遵循 IEEE 754 标准,将实数存储为浮点值──浮点数由三部分组成:符号位(Sign Bit)、指数(Exponent) 和尾数(Mantissa,也称 Significand)。

```text
Float32 布局（共 32 位）：
[1 位符号] [8 位指数] [23 位尾数]

Value = (-1)^sign * 2^(exponent - 127) * 1.mantissa
```

尾数决定精度 (ağ sayısının sayısı), indeks belirleyici aralığı (ağ sayısının sayısı daha büyük veya daha küçük olabilir)

```text
格式       位数   指数位    尾数位    十进制有效位数   范围（近似）
float64    64     11        52        ~15-16          +/- 1.8e308
float32    32     8         23        ~7-8            +/- 3.4e38
float16    16     5         10        ~3-4            +/- 65,504
bfloat16   16     8         7         ~2-3            +/- 3.4e38
```

float32 yaklaşık 7 bit 十进制精度 vardır. Bu da 1.0000001 ile 1.0000002 arasında ayrım yapabileceği anlamına gelir.

float16 yaklaşık 3 bit kesinliğe sahip, en fazla ifade edilebilir olan 65,504'dir.

bfloat16 , Google tarafından float16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

### Neden 0.1 + 0.2 != 0.3 ?

0.1 sayı, ikili bir fluktuant sayı kullanmak mümkün değildir.

```text
0.1 的二进制形式 = 0.0001100110011001100110011...（无限循环）
```

Float32'nin kesimi 23 bit son sayıya, depo değeri yaklaşık 0.100000001490116 olarak belirlenir.

```text
在 Python 中：
>>> 0.1 + 0.2
0.30000000000000004

>>> 0.1 + 0.2 == 0.3
False
```

Bu, makine öğrenimi için önemlidir çünkü:

1.  benzer `if loss < threshold`Kayıp karşılaştırma yanlış sonuçlar verebilir
2. 累加大量小数值 (Hızlarca adımlık bir değişim)
3. Eğer kullanılırsa`==`Önemli puan sayısı, sınav ve tekrarlanabilirlik sınavı başarısız

修复方法: kullanma `==`Bıqqıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvıvvvvıvvvvvvıvvvvvvvvıvvvvvvvvvvıvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv`abs(a - b) < epsilon`Ya da`math.isclose()`- Evet.

### 灾难性消减 (Katastrofik iptal)

İki neredeyse eşit olan yüksekliğin sayısı azalınca, geçerli sayı birbirini karşı karşıya çıkarır, kalanı gürültüye dönüştürülür.

```text
a = 1.0000001    （在 float32 中存储为 1.00000011920929）
b = 1.0000000    （在 float32 中存储为 1.00000000000000）

真实差值：        0.0000001
计算结果：        0.00000011920929

相对误差：19.2%
```

Bir kere eksikliği 19% oranlı hatalar oluşturur.

- Kullan .$\mathbb{E}[x^2] - \mathbb{E}[x]^2$计算平均值                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $\mathbb{E}[x]$Çok büyük .
- 2 neredeyse eşit sayı olasılığı oranı
- Üç küçük bir epsilon kullan  hesaplama sınırlı fark

修复方法:改写公式,避免两个很大且几乎相等的数相相减――计算方差时使用威尔福算法,或先将数据中心化;处理对数概率时,全程在对数空间 (Log-Space) 中运算――

### Ü溢与下溢 (Üverflow ve Underflow)

结果大到无法表示时发生上溢;结果过小,即最小可表示正数还接近零时发生下溢.

```text
Float32 边界：
  最大值：  3.4028235e+38
  最小正数（正规数）：1.175e-38
  最小正数（非正规数）：1.401e-45
  上溢：任何 > 3.4e38 的数变成 inf
  下溢：任何 < 1.4e-45 的数变成 0.0
```

`exp()`函数, makinelerle öğrenmenin ana kaynağıdır:

```text
exp(88.7)  = 3.40e+38   （勉强在 float32 范围内）
exp(89.0)  = inf         （上溢）
exp(-87.3) = 1.18e-38   （仅略高于下溢边界）
exp(-104)  = 0.0         （下溢为零）
```

`log()`函数则在另一方向触及边界:

```text
log(0.0)   = -inf
log(-1.0)  = nan
log(1e-45) = -103.3      （正常）
log(1e-46) = -inf        （输入下溢为 0，然后 log(0) = -inf）
```

Makineler öğrenirken,`exp()`Şimdi yumuşak maksim,sigmoid ve olasılık hesaplamalarında;`log()`Şimdi ise, bu konuda çok fazla bilgi sahibi olmak için, bir grup olarak çalışıyoruz.`log(exp(x))`Bir hata olabilir.

### Sayı ve gösterge tekniklerine (Log-Sum-Exp numarası)

Doğrudan hesaplama`log(sum(exp(x_i)))`存在数值风险──任意 `x_i`Çok büyük bir zaman.`exp(x_i)`Eğer her şey geçerse.`x_i`Çok küçük bir negatif sayı var.`exp(x_i)`Şehir aşağıda sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdan sıfırdır.`log(0)`Evet .`-inf`- Evet.

技巧是:取指数前先减去最大值──

```math
\log\left(\sum_i \exp(x_i)\right) = \max(x) + \log\left(\sum_i \exp(x_i - \max(x))\right)
```

- Çekilme .`max(x)`后,最大指数函数值为 `exp(0) = 1`, imkansız; talep ve içi en az bir sayı 1'dir, bu nedenle toplam en az 1'dir.`log(1) = 0`Bu kadarını elde edemezdim.`-inf`- Evet.

证明:

```math
\begin{aligned}
& \log\left(\sum_i \exp(x_i)\right) \\
&= \log\left(\sum_i \exp(x_i - c + c)\right) && \text{(add and subtract } c\text{)} \\
&= \log\left(\sum_i \exp(x_i - c) \cdot \exp(c)\right) && (\exp(a+b) = \exp(a) \cdot \exp(b)) \\
&= \log\left(\exp(c) \cdot \sum_i \exp(x_i - c)\right) && \text{(factor out } \exp(c)\text{)} \\
&= c + \log\left(\sum_i \exp(x_i - c)\right) && (\log(a \cdot b) = \log(a) + \log(b))
\end{aligned}
```

设 `c = max(x)`Bu, bir sonucun çıkartılmasıdır.

Bu teknik, makine öğreniminde her yerde görülür:
- Softmax 归一化
- 交叉损失计算
- 序列模型中的对数概率求和
- 高斯混合(Gaussians karışımı)
- 变分推断(Variational Inference)

### Neden Softmax                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

Softmax, mantıksal değerini %s olarak değiştirir:

```math
\mathop{\mathrm{softmax}}(x_i) = \frac{\exp(x_i)}{\sum_j \exp(x_j)}
```

Bu teknik kullanılmazsa, logjik değer [100, 101, 102] öne çıkaracaktır:

```text
exp(100) = 2.69e43
exp(101) = 7.31e43
exp(102) = 1.99e44
sum      = 2.99e44

2.69e43 > 3.4e38，即 float32 的最大值，因此每一项都会上溢。
exp(88.7) 已经达到 float32 的极限。
在 float32 中，exp(100) = inf。
```

Bu teknikten faydalanmak için, en fazla x = 102:

```text
exp(100 - 102) = exp(-2) = 0.135
exp(101 - 102) = exp(-1) = 0.368
exp(102 - 102) = exp(0)  = 1.000
sum = 1.503

softmax = [0.090, 0.245, 0.665]
```

概率 tamamen aynı, hesaplama güvenceye dönüşmüştür.

### NaN 与 Inf:检测和预防(NaN ve Inf: tespit ve önleme)

`nan`(非数,Not a Number)`inf`(无穷大,无限) 会在计算中不断传播――梯度更新中一个 `nan`Hakkını değiştirir.`nan`Sonraki her çıkış değişmiş .`nan`❖ Eğitim sadece bir adım atmak zorunda kalır.

`inf`Çekilme şekli:
- Çok büyük bir düzlem için.`exp()`
- Üstelik:`1.0 / 0.0`
- 累加中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `float32`Ünlü

`nan`Çekilme şekli:
- `0.0 / 0.0`
- `inf - inf`
- `inf * 0`
- Negatif sayı`sqrt()`
- Negatif sayı`log()`
- - Ne olursa olsun .`nan`Çekim

检测:

```python
import math

math.isnan(x)       # x 为 nan 时返回 True
math.isinf(x)       # x 为 +inf 或 -inf 时返回 True
math.isfinite(x)    # x 既不是 nan 也不是 inf 时返回 True
```

预防策略:

1.  limiti `exp()`İçeri girme alanı:`exp(clamp(x, -80, 80))`
2. Kızılderili'ne katılın:`x / (y + 1e-8)`
3. - Evet .`log()`İçeride ekleme:`log(x + 1e-8)`
4. Uygulayacak bir şey var.
5. Use gradient cut ((Gradient Cutting))
6. 调试时在每次前向传播后检查 `nan`- Ne ?`inf`

### 数值梯度检查(Sımanlı Gelişme Kontrolü)

Çözüm seviyesinin eksikliği gerçekleşebilir.

Orta farklılık formülü:

```math
\frac{df}{dx} \approx \frac{f(x + h) - f(x - h)}{2h}
```

Bu bir hata aşamasıdır.$O(h^2)$Sadece , çok daha iyi .$O(h)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(f(x+h) - f(x)) / h$- Evet.

选择  Seçim$h$时, 过大会造成近似不准, 过小则会让灾难性消减破坏结果──通常取`h = 1e-5`- Ne ?`1e-7`- Evet.

检查方法: hesaplama çözünürlük ve sayısal değer derecesi arasındaki karşılaştırma farkı

```math
\text{relative\_error} = \frac{\lvert \text{grad}_{\text{analytical}} - \text{grad}_{\text{numerical}} \rvert}{\max(\lvert \text{grad}_{\text{analytical}} \rvert, \lvert \text{grad}_{\text{numerical}} \rvert, 10^{-8})}
```

经验规则:
- Relative_error < 1e-7: ideal, gradi gradi gradiente正确
- Relative_error < 1e-5: kabul edilebilir,大概正确
- relative_error > 1e-3:存在问题
- relative_error > 1: 梯度完全错误

Yeni bir katman veya kayıp işlevi gerçekleştirirken, her zaman kontrol seviyesi için PyTorch tarafından sunulmuştur.`torch.autograd.gradcheck()`- Evet.

### 混合精度 training(Kışıl Precision Training)

Modern Graphic Processing Unit (GPU) ve özel bir akıllı cihazı olan Tensor Cores, hesaplama float16 矩阵乘法比 float32 快 2-8 倍──混合精度训练利用了这一点:

```text
1. 维护 float32 权重主副本
2. 使用 float16 前向传播（速度快）
3. 使用 float32 计算损失（防止上溢）
4. 使用 float16 反向传播（速度快）
5. 将梯度缩放至 float32
6. 更新 float32 主权重
```

純浮遊16 訓練の問題は,梯度通常は非常に小さいです (通常は非常に小さいです) ▽1e-8 veya daha küçük) ・Float16 会は約 ~6e-8 値下溢为零〜.

修复方法是损失缩放:

```text
1. 将损失乘以较大的缩放因子（如 1024）
2. 反向传播计算 (loss * 1024) 的梯度
3. 所有梯度增大为 1024 倍（推到 float16 下溢边界之上）
4. 更新权重前，将梯度除以 1024
5. 最终效果：更新相同，但不再下溢
```

动态损失缩放 (Dynamic Loss Scaling) otomatik olarak düzenlenmiş olarak azaltılmış faktörlerdir.`inf`,就减半;如果连续 $N$- Yukarıdaki hiç yok.

### Bfloat16 vs. Float16: Neden Bfloat16 Yararlar için Yararlar)

```text
float16:   [1 位符号] [5 位指数]  [10 位尾数]
bfloat16:  [1 位符号] [8 位指数]  [7 位尾数]
```

float16 精度更高(尾数 10 位,而不是 7 位),但范围有限(最大值 ~65,504) ・bfloat16 精度更低,范围却与 float32 相同(最大值 ~3.4e38) ・

对于神经网络训练:

- 訓練出現尖峰時, 激活值和逻辑值通常超過65,504──float16 会上溢,bfloat16 则能处理──
- float16  needs loss shrinkage, bfloat16 genellikle gerekmez, çünkü kapsamı 梯度幅值 梯度 △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                           
- bfloat16 is float32'nin basit kesimi: %16'nın düşük kısmını bırakın.

推理(Inference) içindeki sayı değerinin varlığı,精度 daha önemlidir, bu nedenle daha fazla float16 kullanma eğilimindedir; tren daha fazla ağırlık alanı, bu yüzden daha fazla float16 kullanma eğilimindedir.

### 梯度裁剪(Gradient Kısıtlama)

梯度经过多层时指数增长,就会出现梯度爆炸 (Büyük bir patlama) 梯度, bu da döngülü sinir ağında 梯度经过多层时指数增长,就会出现梯度爆炸 (Plattering Gradients), bu da döngülü sinir ağında 梯度经过多层时指数增长,就会出现梯度爆炸 (RNN) 梯度经过多层时指数增长,就会出现梯度爆炸 (Büyük bir patlama) 梯度就会出现梯度爆炸 (Büyük bir gradyen oluşur, patlama) 梯度发生在循环神经网络中, 梯度发生在循环神经网络中, 梯度发生在深层网络和变压器中很常见――一个很大的梯度就能在一步内破坏所有权重――

两种剪裁方式:

**按值裁剪（Clip by Value）：**独立限制每个级别元素的范围――

```text
grad = clamp(grad, -max_val, max_val)
```

Bu yöntem basit, ancak gradient vektörünün yönünü değiştirebilir.

**按范数裁剪（Clip by Norm）：**                                                                                                                                                                                                                                                              

```text
if ||grad|| > max_norm:
    grad = grad * (max_norm / ||grad||)
```

Bu yönü koruyacak.`torch.nn.utils.clip_grad_norm_()`İşte bu, standart seçim.

典型值:Transformer 使用 `max_norm=1.0`,强化学习(Kesinleştirme Öğrenimi,RL) kullanımı `max_norm=0.5`, daha basit bir ağ kullanımı `max_norm=5.0`- Evet.

梯度切割 geçici bir düzeltme değil, bir güvenlik mekanizmasıdır.

### 作为数值稳定器的归一化层(Normalisation Layer as Numerical Stabilizers)

Satır normallendirme (Batch Normalization) 層 normallendirme (Layer Normalization) 均方根 normallendirme (Root Mean Square Normalization, RMS Normalization) genellikle eğitim almak için yardımcı olmak için tanıtılır.

                                                                                                                                                                                                                                                              

```text
第 1 层：数值范围 [0, 1]
第 5 层：数值范围 [0, 100]
第 10 层：数值范围 [0, 10,000]
第 50 层：数值范围 [0, inf]
```

归结在每层重新对激活值进行集中化和缩放:

```math
\mathop{\mathrm{LayerNorm}}(x) = \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x) + \epsilon} \cdot \gamma + \beta
```

`epsilon`(genellikle 1e-5) tüm aktif değerlerin aynı anda ortaya çıkmasını önlemek için`gamma`和 `beta`让网络恢复它需要的任意尺度──

Bu, tüm ağdaki sayısal değerlerin güvenli bir alanda kalmasını sağlarken, ön yönlü yayılma ve geri yönlü yayılma derecesinin patlamasını önler.

### 常见机器学习数值缺陷(Common ML Numerical Bugs)

**缺陷：几个训练轮次后，损失变成 NaN。**
原因: Logique value becomes too big, softmax 上溢; veya öğrenme oranı too high,权重发散──
修复: 稳定 softmax (sıkı değer azaltmak), öğrenme oranını düşürmek, 梯度剪加入──

**缺陷：损失停留在 log(num_classes)。**
原因: model output approaching average probability── bu genellikle gradient kayboluyor, ya da model aslında hiç öğrenmiyor──
修复: kontrol veri etiketi doğru mu, verification loss function, kontrol kaybı ReLU

**缺陷：验证准确率比预期低 1-3%。**
原因:混合精度未配合正确的损失缩放──梯度下溢将小更新置零──
修复: aktiv aktiv动态损失缩放,或切换到 bfloat16──

**缺陷：某些层的梯度范数为 0.0。**
原因:ReLU 神经元失活 ((所有输入都为负),或浮16 下溢。
修复: kullan LeakyReLU veya GELU, kullan gradi gradi gradi缩放,检查权重初始化

**缺陷：模型在一个 GPU 上正常，在另一个上得到不同结果。**
原因:浮点累加序不确定──不同硬件上的GPU并行归归约以不同序求和,而浮点加法不满足结合律──
修复: accept小差异(1e-6), veya ayar `torch.use_deterministic_algorithms(True)`Hız kaybını kabul etmiyorum.

**缺陷：损失计算中的 `exp()` 返回 `inf`。**
原因:未经减减最大值处理,就将原始逻辑值传给 `exp()`- Evet.
修复: İçinde kullanılarak sayı ve indeks tekniklerini gerçekleştirdi `torch.nn.functional.log_softmax()`- Evet.

**缺陷：从 float32 切换到 float16 后训练发散。**
原因:float16 无法表示低于 6e-8 的梯度幅值,或高于 65,504 的激活值──
修复: 带损失缩放的自动混合精度 (Automatic Mixed Precision, AMP), veya bfloat16♦ olarak değiştirilmiştir.

```figure
logsumexp-stability
```

## 动手实现(Build It)

### 第 1 步:演示浮点精度限制(Adım 1: Akın noktalarının hassasiyet sınırlarını göster)

```python
print("=== Floating Point Precision ===")
print(f"0.1 + 0.2 = {0.1 + 0.2}")
print(f"0.1 + 0.2 == 0.3? {0.1 + 0.2 == 0.3}")
print(f"Difference: {(0.1 + 0.2) - 0.3:.2e}")
```

### 第 2 步:实现朴素与稳定软max(Adım 2: Naif vs. istikrarlı softmax uygulamak)

```python
import math

def softmax_naive(logits):
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def softmax_stable(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

safe_logits = [2.0, 1.0, 0.1]
print(f"Naive:  {softmax_naive(safe_logits)}")
print(f"Stable: {softmax_stable(safe_logits)}")

dangerous_logits = [100.0, 101.0, 102.0]
print(f"Stable: {softmax_stable(dangerous_logits)}")
# softmax_naive(dangerous_logits) 会返回 [nan, nan, nan]
```

### 第3 步: sabit bir sayı ve göstergeyi gerçekleştirmek

```python
def logsumexp_naive(values):
    return math.log(sum(math.exp(v) for v in values))

def logsumexp_stable(values):
    c = max(values)
    return c + math.log(sum(math.exp(v - c) for v in values))

safe = [1.0, 2.0, 3.0]
print(f"Naive:  {logsumexp_naive(safe):.6f}")
print(f"Stable: {logsumexp_stable(safe):.6f}")

large = [500.0, 501.0, 502.0]
print(f"Stable: {logsumexp_stable(large):.6f}")
# logsumexp_naive(large) 返回 inf
```

### 第 4 步:实现稳定的交叉(Adım 4: Dayanıklı çapraz entropi uygulamak)

```python
def cross_entropy_naive(true_class, logits):
    probs = softmax_naive(logits)
    return -math.log(probs[true_class])

def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp
    return -log_prob

logits = [2.0, 5.0, 1.0]
true_class = 1
print(f"Naive:  {cross_entropy_naive(true_class, logits):.6f}")
print(f"Stable: {cross_entropy_stable(true_class, logits):.6f}")
```

### 第 5 步:梯度检查(Adım 5: Gradient kontrolü)

```python
def numerical_gradient(f, x, h=1e-5):
    grad = []
    for i in range(len(x)):
        x_plus = x[:]
        x_minus = x[:]
        x_plus[i] += h
        x_minus[i] -= h
        grad.append((f(x_plus) - f(x_minus)) / (2 * h))
    return grad

def check_gradient(analytical, numerical, tolerance=1e-5):
    for i, (a, n) in enumerate(zip(analytical, numerical)):
        denom = max(abs(a), abs(n), 1e-8)
        rel_error = abs(a - n) / denom
        status = "OK" if rel_error < tolerance else "FAIL"
        print(f"  param {i}: analytical={a:.8f} numerical={n:.8f} "
              f"rel_error={rel_error:.2e} [{status}]")

def f(params):
    x, y = params
    return x**2 + 3*x*y + y**3

def f_grad(params):
    x, y = params
    return [2*x + 3*y, 3*x + 3*y**2]

point = [2.0, 1.0]
analytical = f_grad(point)
numerical = numerical_gradient(f, point)
check_gradient(analytical, numerical)
```

## 实际应用(Use It)

### 混合精度模拟(Kıyaslı hassaslık simülasyonu)

```python
import struct

def float32_to_float16_round(x):
    packed = struct.pack('f', x)
    f32 = struct.unpack('f', packed)[0]
    packed16 = struct.pack('e', f32)
    return struct.unpack('e', packed16)[0]

def simulate_bfloat16(x):
    packed = struct.pack('f', x)
    as_int = int.from_bytes(packed, 'little')
    truncated = as_int & 0xFFFF0000
    repacked = truncated.to_bytes(4, 'little')
    return struct.unpack('f', repacked)[0]
```

### 梯度裁剪(Gradient kılıçlama)

```python
def clip_by_norm(gradients, max_norm):
    total_norm = math.sqrt(sum(g**2 for g in gradients))
    if total_norm > max_norm:
        scale = max_norm / total_norm
        return [g * scale for g in gradients]
    return gradients

grads = [10.0, 20.0, 30.0]
clipped = clip_by_norm(grads, max_norm=5.0)
print(f"Original norm: {math.sqrt(sum(g**2 for g in grads)):.2f}")
print(f"Clipped norm:  {math.sqrt(sum(g**2 for g in clipped)):.2f}")
print(f"Direction preserved: {[c/clipped[0] for c in clipped]} == {[g/grads[0] for g in grads]}")
```

### NaN/Inf 检测(NaN/Inf tespit)

```python
def check_tensor(name, values):
    has_nan = any(math.isnan(v) for v in values)
    has_inf = any(math.isinf(v) for v in values)
    if has_nan or has_inf:
        print(f"WARNING {name}: nan={has_nan} inf={has_inf}")
        return False
    return True

check_tensor("good", [1.0, 2.0, 3.0])
check_tensor("bad",  [1.0, float('nan'), 3.0])
check_tensor("ugly", [1.0, float('inf'), 3.0])
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/numerical.py`❖ Dosyalar `code/numerical.ts`Aynı işlevi ve gösterisini içeren TypeScript 移植 versiyonu.

## 交付成果(Gemiş Yap)

本课产 出:
- `code/numerical.py`: sabit yumuşak maksimum, sayı ve gösterge karşılığı, çapı, dereceli kontrol ve karışık kesinlik simülasyonu içerir
- `outputs/prompt-numerical-debugger.md`Diagnostik eğitimdeki NaN/Inf ve sayısal değer sorunu

Bu kararlılık gerçekleştirilmesi, 3. aşamada yeniden kullanılacak.

## 练习(Eğitimler)

1. **灾难性消减。**Flet32 ve basit formülü kullanın$\mathbb{E}[x^2] - \mathbb{E}[x]^2$計算 [1000000.0, 1000001.0, 1000002.0] 方差, 再用 Welford 在线算法计算──将误差与真实方差(0.6667)对比──

2. **寻找精度边界。**Python'da en az doğru float32 değerini bul .`x`,使 `1.0 + x == 1.0`Bu makinelerin doğruluğu.`numpy.finfo(numpy.float32).eps`Birlikte.

3. **对数和指数的边界情况。**使用以下输入测试 `logsumexp_stable`函数:(a) 所有值相等;(b) 一个值远大于其余值;(c) 所有值都是很小的负数(-1000) ――验证它能在简单版本失败的情况下正确结果提供──

4. **检查神经网络层的梯度。**实现一个线性层 `y = Wx + b`及其解析反向传播──对一个3x2 权重矩阵,使用 `numerical_gradient`验证正确性──

5. **损失缩放实验。**模拟 float16 训练:创建范围为 [1e-9, 1e-3] 的随机梯度,转换为 float16,测量变为零的比例──然后应用损失缩放(乘以 1024),转换为 float16,缩放回来,再次测量零值比例──

### 提示(İşaretler)

**练习 1。**Çekirde önce kullan `np.float32`转换 these three values, sonra调用 `variance_naive`和 `welford_variance`❖ float32 中接近 $10^{12}$Bilgi aralığı 1'den çok büyüktür, bu nedenle beklenen basit sonuç 0.6667'den çok uzak olacaktır, Welford'un sonucu ise çok yakın olacaktır.

**练习 2。**- Evet .`x = np.float32(1.0)`Başlayın, doyurun.`np.float32(1.0) + x != np.float32(1.0)`时不断减半──始终保持所有数值为 float32,然后将最后一个仍然能改变总和的值与 `numpy.finfo(numpy.float32).eps`(即 $2^{-23}$) karşılaştırma

**练习 3。**Önceden her sonucu tahmin et.$n$个相等的值                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $c$Sonuç olarak .$c + \ln n$❖ Büyük bir değer durumunda, sonuç bu değere yakın. −1000 değerine yakın olan durumda, sonuç yakın.$-1000 + \ln n$... ve ...`logsumexp_naive`- Geri dön .`-inf`Çünkü her bir gösterge 0'dan aşağıda.

**练习 4。**Kayıplar için$L$$y = Wx + b$,权重 $W$                                                                                                                                                                                                                                                              $x$Bu da bir diğer önemli konudur.$W$Çeviri:`numerical_gradient`İki sonuç da verilecek .`check_gradient`- Evet.

**练习 5。**Kullanım`10 ** np.random.uniform(-9, -3, n)`Bir sayı ölçüsünde değer değerini kullanır.`np.float16`转换──Float16 无法保留低于约 $6 \times 10^{-8}$Bu nedenle, değerlerin yaklaşık dörtte biri, 1024'den sonra neredeyse hiç değişmeyecek şekilde sıfır değişir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| IEEE 754 | “浮点标准” | 定义二进制浮点格式、舍入规则和特殊值（inf、nan）的国际标准。所有现代中央处理器（Central Processing Unit，CPU）与 GPU 都实现了它。 |
| 机器精度（Machine Epsilon） | “精度极限” | 给定浮点格式中，使 $1.0 + e \ne 1.0$ 成立的最小值 $e$。对 float32 约为 1.19e-7。 |
| 灾难性消减（Catastrophic Cancellation） | “减法导致精度损失” | 两个几乎相等的浮点数相减时，有效数字抵消，舍入噪声主导结果。 |
| 上溢（Overflow） | “数字太大” | 结果超出最大可表示值，变成 inf。exp(89) 会使 float32 上溢。 |
| 下溢（Underflow） | “数字太小” | 结果比最小可表示正数更接近零，变成 0.0。exp(-104) 会使 float32 下溢。 |
| 对数和指数技巧（Log-Sum-Exp Trick） | “先减去最大值” | 计算 $\log(\sum \exp(x))$ 时提出 $\exp(\max(x))$，防止上溢和下溢。用于 softmax、交叉熵与对数概率运算。 |
| 稳定 softmax（Stable Softmax） | “不会爆炸的 softmax” | 取指数前减去 $\max(\text{logits})$。结果在数值上相同，且不可能上溢。 |
| 梯度检查（Gradient Checking） | “验证反向传播” | 对比反向传播得到的解析梯度与有限差分得到的数值梯度，发现实现缺陷。 |
| 混合精度（Mixed Precision） | “Float16 前向，float32 反向” | 对速度关键运算使用低精度浮点数，对数值敏感运算使用高精度浮点数。典型加速比为 2-3 倍。 |
| 损失缩放（Loss Scaling） | “防止梯度下溢” | 反向传播前将损失乘以大常数，使梯度落在 float16 可表示范围内；更新权重前再除以同一常数。 |
| bfloat16 | “Brain 浮点格式（Brain Floating Point）” | Google 的 16 位格式，包含 8 位指数（与 float32 范围相同）和 7 位尾数（精度低于 float16）。训练时优先使用。 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 缩放梯度向量，使其范数不超过阈值，防止梯度爆炸破坏权重。 |
| 非数（Not a Number，NaN） | “不是一个数” | 未定义运算（0/0、inf-inf、sqrt(-1)）产生的特殊浮点值，会传播到所有后续算术运算中。 |
| 无穷大（Infinity，Inf） | “无穷大” | 上溢或除零产生的特殊浮点值，组合运算可能产生 NaN（inf - inf、inf * 0）。 |
| 数值梯度（Numerical Gradient） | “暴力求导” | 计算 $f(x+h)$ 与 $f(x-h)$，将差值除以 $2h$ 来近似导数。速度慢，但用于验证可靠。 |

## 延伸阅读(Daha Fazla Okumak)

- [每个计算机科学家都应了解的浮点运算知识（Goldberg，1991）](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)İçeriği yoğun ama tam.
- [混合精度训练（Micikevicius 等，2018）](https://arxiv.org/abs/1710.03740)NVIDIA  float16  training loss缩放的论文
- [AMP：自动混合精度（PyTorch 文档）](https://pytorch.org/docs/stable/amp.html):PyTorch 混合精度实用指南
- [bfloat16 格式（Google Cloud TPU 文档）](https://cloud.google.com/tpu/docs/bfloat16)Google neden TPU  seçmek için bu biçimi
- [Kahan 求和（维基百科）](https://en.wikipedia.org/wiki/Kahan_summation_algorithm): azaltı araması ve hataların farkı algılaması
