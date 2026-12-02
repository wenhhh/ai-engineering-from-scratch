# 损失函数(Fonksiyon kaybı)

> 网络做出预测,但真值不认同. 网络做出预测,但真值不认同. 网络做出预测. 网络做出预测.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 0 gerçekleştirme ortalama hatalar (MSE) 、二元交叉、类别交叉和对比损失 (InfoNCE) ve 梯度
- 演示对一切预测 0.5的失效模式,解释 MSE neden sınıflara uygun değil
- Çıktı.   标签平滑(Label Smoothing), aşırı güvenli bir öngörüyü nasıl önleyeceğini açıklıyor.
- Geri dönüş için, ikili sınıflar, belki sınıflar ve gömülü öğrenme görevleri doğru kayıp işlevi seçin

## 问题(Problem)

Sınıf sorularında en azlaştırılmış MSE'nin modeli, tüm girişlere karşı yeterince güvence verir 0.5..

損失 işlevi, modelin gerçek olarak iyileştirilmesinin tek nesnesi değildir. 損失 işlevi, doğruluk oranı değildir, F1 oranı değildir, yöneticisine rapor ettiğiniz herhangi bir gösterge değildir. 損失 işlevi, optimizer hesaplama kayb işlevi derecesini, bu sayıdaki değişiklikleri düzenleme yetkisini sağlar. 損失 işlevi sizin için önemli olan bir şeyi ifade etmezse, model matematikte en düşük maliyetli tatmin yolu ararlar, ancak bu neredeyse asla istediğiniz değildir.

举个具体例──你有一个二元分类任务,两类各占50%── MSE 后,模型对每输入都预测0.5,平均 MSE 0.25,这是不实际学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测到0或1,因为 -log(0.5) =0.693 很差的损失,而 -log(0.99) =0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习中,还钻标的空子──

情况还可能更糟──在自监督学习中,你甚至没有标签──对比损失完全定义了学习信号:什么算相似,什么算不同,模型应多用力将它们分开──对比损失设计不当,嵌入就会塌 ( çöküş) 进入一个点,所有输入都映射到同一向量──技术上损失为零,却完全无用──

## 概念(Konsep)

### 均方误差 (Middle Square Error, MSE)

Geri dönme görevinin öntanımlı seçimi, hesaplama tahmininin hedeflerin arasındaki farkın karesi, yeniden tüm örneklerin ortalaması.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

平方为什么重要:它以二方惩罚大差差──误差为 2 的价格是误差为 1 的 4x,误差为 10 的则为 100 的──因此 MSE 离群值 (离群值) outlier) 敏感,一次极端错误的预测就可能主导损失──

Gerçek değer açıklaması: Model Forecast House Price, majority house error is $10,000，但一栋豪宅误差为 $200.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000

MSE'nin tahmin değerinin derecesi:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差呈线性关系──误差越大,梯度越大── bu, geri dönüş için avantajlıdır.

### 交叉损失(Kruç-Entropy Kayıp)

Bilgi Teorisine dayanan, kayıp fonksiyonunun sınıflandırılması ile tahmin olasılığı dağılım ve gerçek dağılım arasındaki farkı ölçmek için kullanılan bir yöntemdir.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

İçlerinden $y$" 为真实标签" (0 veya 1),$p$Önceden tahmin olasılığı

$-\log(p)$Neden geçerli: Gerçek Etiketler 1 、 öngörülür$p = 0.99$Kayıplar için$-\log(0.99) = 0.01$;预测 $p = 0.01$Kayıplar için$-\log(0.01) = 4.6$ Bu 460x farkı,  etkili nedenlerden biridir:  güven yanlış tahminini sert cezalandırır,  güven doğru tahminini neredeyse cezalandırmaz.

梯度 de aynı kuralları ifade etti:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

- Evet .$y = 1$Ve$p$接近零时,梯度为 $-1/p$, eğilimi negatif sonsuz büyüklerdir.$p$1 时梯度 çok küçük çünkü zaten doğru, hiçbir düzeltme gerekmiyor.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

Tek sıcak kodlama (One-Hot Encoding) için bir çok görevler kullanmak için kullanılmıştır.

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

只有真类贡献损失,因为其他 $y_i$0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 ∈ 0 $-\log(0.1) = 2.3$% % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %$-\log(0.9) = 0.105$◊ Model öğrenme, olasılık kalitesi doğru cevaplara odaklanır.

### MSE 为什么不适合分类(MSE neden sınıflandırmayı başarısız ediyor)

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测接近0或1 时,MSE'nin 梯度会因Sigmoid 和而变平──交叉梯度能补偿的效果:$-\log$抵消 Sigmoid'in düz bölgesi, en çok ihtiyaç duyulan yerde güçlü 梯度 sağlar.

### 标签平滑(Label Smoothing)

标准独热标签表示100% 属于类3,其他类都是0%──这是一个很强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$且有10个类别时,目标由 [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], model 0.91 değil 1.0 olarak hedeflenmiştir.

Bu nedenle etkili, çünkü model Softmax 精确输出 1.0'u geçmek istese Logit 推向无穷大―― bu aşırı güven 损害泛化 (generalizasyon) 导致,并使模型难以应对分布偏移 (分布偏移) 分布变) ◊ 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设置为0.9 (Bölümleme) 标签平滑将目标上限设定为0.9 (Bölümleme) 标签) 标签$\alpha = 0.1$时), Logit'i 合理範囲内に tutmak için GPT ve çoğu modern model etiketleri平滑或等效方法を用いています。

### Hasar kaybı karşılaştırıldığında

Etiket yok, sınıf yok, sadece giriş ile giriş, ve bir soru: birbirine benzerler mi yoksa farklılar mı?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

Bir resim oluşturup iki görüntü oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim oluşturmak için bir resim kullanılır.

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

İçlerinden $\text{sim}()$为余弦相似度 ((Kosine Benzerliği),$z_i$和 $z_j$Gerçek örnekle, tüm negatif örnekle karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşıya$\tau$(temperatura, Temperature) kontrol dağılımları çok yüksek ──temperatür daha düşük, negatif örneği daha zor, ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

实际数值:批量大小为 256, yani her gerçek örnek 255 个负面样本对温度.$\tau = 0.07$(SimCLR 默认值) ◊ Kayıp, tüm 256 seçenekten en yüksek olarak, benzerlik karşılığıyla Softmax'ı gerçekleştirir.

**三元组损失（Triplet Loss）：**

接收三个输入:点(Anchor) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(Marjin, genellikle 0.2-1.0) Zorlu olumsuz örneklemenin en az bir fazadaki farkı belirgin bir sayı değeri vardır.

### 焦点损失(Fokal Kayıp)

Düzsel olmayan bir veri kümesi kullanılarak, standartlar  eşit olarak tüm sınıfların doğru örneklerine karşı, odak kaybı basit örneklerin ağırlığını düşürür:

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

İçlerinden $p_t$Gerçek sınıf tahmin olasılığı,$\gamma$控制聚焦程度──$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值)时:

- 简单样本($p_t = 0.9$): ağırlık $= (0.1)^2 = 0.01$Aslında göz ardı ediliyor.
- 困难样本($p_t = 0.1$): ağırlık $= (0.9)^2 = 0.81$, yeterli derecede sinyal korumak.

Lin  et al. hedef testi için odak kaybı önermiştir, bunların %99'u hedef alanı background'dır.

### 损失函数决策树(Fonksiyon Kayıpları Karar Ağacı)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面(Landscape kaybı)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(Build It)

### 步骤 1:MSE 及其梯度(Adım 1: MSE ve Onun Gradienti)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2:二元交叉(Adım 2: Çiftçi Çarpışma)

log(0) 确实是一个问题―― modelin gerçek örneklere karşı tahminleri doğruysa 0,$\log(0) = -\infty$❖ Kürtmek bu durumu önleyebilir.

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### 步骤 3:结合 Softmax 的类别交叉(Adım 3: Softmax ile Kategorik çapraz entropi)

Softmax orijinal Logit'i 概率 olarak dönüştürür, sonra da kendi kendine hesaplama işlemine karşı ──

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

Softmax 加交叉的梯度可以漂亮地化简简化:真实类别为(预测概率 - 1),其余类别为(预测概率) ⋅ Bu basitlik tesadüfen değil, bu aslında Softmax ile交叉 配对 kullanım nedenidir.

### 步骤 4:标签平滑(Adım 4: Etiket Düzeltme)

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### 步骤 5:对比损失,简化版 InfoNCE(Adım 5: Kontrast Kayıp (Simplified InfoNCE))

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### 步骤 6:分类中的 MSE 与交叉对比(Adım 6: MSE vs Cross-Entropy on Classification)

Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm: Bölüm:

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


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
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
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Use It)

PyTorch 提供全部标准损失函数,并内置数值稳定性处理:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

Kullanım`F.cross_entropy`- Hayır .`F.nll_loss`Üzerine Softmax. Bu sayı için bir kez sayısal sabitlik işlemine birleşir.

Öte yandan, çoğu ekip kendi kendini tanımlamak için kullanıyor.`lightly`- Evet.`pytorch-metric-learning`等库──核心循环始终相同: kalkulans karşılığı, doğru negatif örneği oluşturmak Softmax, yeniden yön yönü karşılığı yaymak──

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-loss-function-selector.md`: seleccion合适损失函数的可复用提示词
- `outputs/prompt-loss-debugger.md`: 损失曲线异常时使用的诊断提示词

## 练习(Eğitimler)

1. 实现 Huber 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测$y = \sin(x)$Bu nedenle, bu testlerin en son sonuçları,

2. %2 sınıf eğitim döngüsü ekleme odak kaybı. %90 sınıf %0,10% sınıf %1)$\gamma = 2$)                                                                                                                                                                                                                                                               

3. 实现带带半困难负样本挖掘(半难负样本挖掘) 半难负矿业) 半难负样本挖掘 (半难负样本挖掘) 半难负矿业) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负矿) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘) 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难) 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半数 半难 半数 半难 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 半数 

4. 运行 MSE与交叉对比,并训中追踪各层梯度幅度──绘制每轮平均梯度范数,验证模型最不确定早期轮次中,交叉产生更大的梯度──

5. 实现 KL 散度(KL Divergence) kaybı,验证真实分布为独热分布时,最小化 $\mathrm{KL}(\text{true} \Vert \text{predicted})$Bu nedenle, öğretmen modelinin Softmax 输出────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(Daha Fazla Okumak)

- Lin 等,密集目标检测的焦点损失(Dense Object Detection için odak kaybı)(2017): odak kaybı, işlem hedef检测(RetinaNet) 中极端类别不平衡
- Chen 等,视觉表示对比学习的简单框架 (BİZD) (SimCLR,2020): Using NT-Xent 损失定义现代对比学习流程
- Szegedy 等, yeniden düşünme Başlangıç 架构(Başlangıç Mimarlığı yeniden düşünme)(2016): bu normalleşme teknolojisinin bugün çoğu büyük modelin standart konfigürasyonu haline geldiğini önerdi
- Hinton 等,蒸 神经网络中的知识 (Nöral Ağdaki Bilgiyi Destillage) (2015): Using软目标和 KL 散度进行知识蒸,是模型压缩的基础
