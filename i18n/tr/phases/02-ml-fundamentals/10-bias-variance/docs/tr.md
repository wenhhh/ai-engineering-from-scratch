# 偏差与方差的权衡 (Örküt-Variance Tradeoff)

> Model hataları üç kaynağından gelir: önyargı, farklılık veya gürültü.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 推导期望预测 差差差的偏差方差分解, açıklamak için 噪音的作用
- Eğitim ve test hata modeline göre, teşhis modeli yüksek özenli veya yüksek yönlüdür.
- 解释正则化技术(L1、L2、随机失活、早停) nasıl bir fark değiştirmek için bir fark düşürmek için
- 实验, görülebilir karmaşıklığın giderek artması modellerindeki fark                                                                                                                                                                                                                                                      

## 问题(Problem)

Bir model eğitmişsin, test verilerinde bir hata var. Hata nereden geliyor?

Modeller çok basit olduğunda, örneğin eğri veriler için kullanılırken, gerçek modellerin üzerinde sürekli hatalar yapılır, bu bir fark. Modeller çok karmaşık olduğunda, örneğin 15 noktaya uygun 20 adet çoklu bir şekilde, mükemmel bir şekilde uyum sağlayacak, ancak yeni veriler için büyük değişiklikler öngörülür, bu bir fark.

Modelle kapasite sabit olduğunda, aynı anda en aza indiremez.  Değişimi azaltır, değişimi yükselter; değişimi azaltır, değişimi yükselter.  Bu ağırlığı anlamak, makine öğreniminde en yararlı teşhis becerisidir: size model karmaşıklığını artırmak veya azaltmak, verileri artırmak veya özellikleri geliştirmek, düzeltmeyi güçlendirmek veya zayıflatmak gerektiğini söyler.

## 概念(Konsep)

### 偏差:系统性误差 (Biyas: Sistematik Hata)

偏差(Bias) ölçüm modeli ortalama tahmin ile gerçek değer arasındaki差多远── aynı dağılımdan birçok farklı eğitim kümesi çekerek, aynı model eğitimi, yeniden ortalama tahmin almak için,偏差 bu ortalama değer ile gerçek değer arasındaki farkı oluşturur──

Yüksek fark, modelin çok sert olduğunu, gerçek modeli yakalayamıyor, doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru bir şekilde doğru yapamıyor.

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差: 訓練データへの敏感性 (Train Data karşı hassasiyet)

方差(Variance) farklı veri kümelerinde eğitim sırasında ölçülürken, tahmin değişimleri ne kadar; 方差就高──

Yüksek yönlü fark, modelin uygun olması için eğitim verilerindeki gürültüdür, alt sinyal değil.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### 分解(Yıkılma)

Herhangi bir noktaya$x$, kare kaybı altındaki beklenen tahmin hataları doğru olarak şöyle ayrıştırılabilir:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$Evet gerçek bir işlevi
- $\hat{f}(x)$Yaptı mı?
- $\mathbb{E}[\ldots]$Farklı eğitimler için bir araya gelmek
- $y$Evet, bu gerçek bir işlev.

Bu kadar yüksek sesli bir ortamda, herhangi bir model daha yüksek bir ortamda bulunamaz.$\sigma^2$Senin görevin...$\text{bias}^2$                                                                                                                                                                                                                                                              

### 模型复杂度与误差 (Model Complexity vs. Hata)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

Klasik U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### Uzu normal化控制偏差与方差 (Bia-Variance Control olarak düzenlenme)

Düzenlenme)                                                                                                                                                                                                                                                             

- **L2（岭回归，Ridge）：**Ekipmanlık hakkını yeniden sıfırına küçültmek, tüm özelliklerini korumak ama etkisini azaltmak.
- **L1（Lasso）：**Bu, bir kısımını sıfırdan sıfırına doğru basmak için yapılır.
- **随机失活（Dropout）：**訓練時随机禁用神经元,迫使模型冗余表示──
- **早停（Early Stopping）：**Bu yüzden, bu programın tümüyle uyumlu.

Doğrudan kontrol modelinde,                                                                                                                                                                                                                                                            

### 双下降:现代视角 (Keli İnsanoğlu: Modern Perspektif)

经典理论认为:越过最佳平衡点后,复杂度总会有害―― ancak 2019 yılından beri yapılan araştırmalar, beklenmedik bir fenomen buldu: Eğer model kapasitesini artırmaya devam ederse, 远超插值值(Interpolasyon Eğlence, yani parametreler mükemmel bir şekilde uygun eğitim verisi konumunda bulunmaktadır), test hataları tekrar düşebilir――

```mermaid
graph LR
    A[欠拟合区域] --> B[经典最佳平衡点]
    B --> C[插值阈值]
    C --> D[双下降：误差再次下降]

    style A fill:#fdd,stroke:#333
    style B fill:#dfd,stroke:#333
    style C fill:#fdd,stroke:#333
    style D fill:#dfd,stroke:#333
```

Bu tip ikili düşüş, neden ciddi bir aşırı parametreleşmiş) sinir ağının, yani parametre eğitim örneğinden çok daha fazla olduğunu açıklıyor.

关于双下降的关键观察:
- Online model, karar ağaç ve sinir ağları içinde her şey gerçekleşir.
- 插值区域中,更多数据反而可能有害,即样本维度双下降(Sample-wise Double Descent)
- 更多训练轮次也可能引发,即轮次维度双下降(Epoch-wise Double Descent)
- Normalde en yüksek seviyeye ulaşır ama ortadan kaldırılamaz.

Neden böyle olur? Çıkış değerinde, model kapasitesi tüm antrenman noktalarına uygun olarak yeterince iyi bir şekilde, her noktadan geçen belirli bir çözümü seçmek zorunda kalır. Verilerin küçük rahatsızlıkları, uygunluğun büyük bir değişikliğine neden olur, farkın en yüksek değere ulaşmasına neden olur.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

Praktikte, sinir ağları veya büyük ağaçların birleştirilmesi kullanırken, değerleri değerlere eklemeyi bırakmayın. değerlerden çok daha düşük veya çok daha fazla değerli olmalarını sağlayın. değerlerin en kötü konumunda bulunmak iyi olur.

### 诊断模型 (Modelinizi teşhis etmek)

```mermaid
flowchart TD
    A[比较训练误差与测试误差] --> B{差距大？}
    B -->|是| C[高方差：过拟合]
    B -->|否| D{两个误差都高？}
    D -->|是| E[高偏差：欠拟合]
    D -->|否| F[拟合良好]

    C --> G[更多数据 / 正则化 / 更简单模型]
    E --> H[更多特征 / 复杂模型 / 减弱正则化]
    F --> I[部署]
```

| 症状 | 诊断 | 修复 |
|---------|-----------|-----|
| 训练误差高，测试误差高 | 偏差 | 更多特征、复杂模型、减弱正则化 |
| 训练误差低，测试误差高 | 方差 | 更多数据、正则化、更简单模型、随机失活 |
| 训练误差低，测试误差低 | 拟合良好 | 交付 |
| 训练误差下降，测试误差上升 | 正在过拟合 | 早停 |

### 实用策略(Praktik Strateji)

**问题是偏差时：**
- 添加多项式或交互特征
- Daha esnek model kullanın, örneğin ağaç birleşiminin alternatif doğrusal model
-  降低正则化强度
- Henüz eğitim almamış

**问题是方差时：**
- Get more training data
- Kendi kendine yardım etmek için bir çanta kullanın.
- 增强正则化,提高 lambda、增加随时失活
- Özellik Seçim, Sesli Kaynakları
- Kullanılan araçların kontrolü ve erken bulma sorunu

### 集成方法与方差降低 (Yöntemleri birleştirmek ve varyans azaltmak)

集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法) 集成方法 (Bütünleştirme yöntemleri) 集成方法 (Bütünleştirme yöntemler) 集成方法) 集成方法 (Bütünleştirmekle 集成方法) 集成方法) 集成方法 (Bütünleştirmekle 集成方法) 集成方法) 集成方法 (Bütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütütüt

**自助聚合（Bootstrap Aggregating，Bagging）**Eğitim verilerinin farklı kendi kendine desteklenen örneklerinde eğitim gören birçok model, tahminlere karşı ortalama olarak alınmaktadır.

Matematik neden:$N$个方差均为 $\sigma^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma^2 / N$ Modeller gerçekte bağımsız değil, çünkü benzer verilere sahipler, bu nedenle düşüş bağımsız durumlara ulaşmaz.$1/N$Su, ama yine de önemli.

**提升（Boosting）**通过顺序构建模型降低偏差,每个新模型关注当前集成的错误――梯度提升――Gradient Boosting) 和AdaBoost主要例――加入模型过多时,提升也过适应,因此需要早停或正则化――

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型方差高时,如深树、高次多项式,自助聚合;基模型偏差高时,如浅树、简单线性模型,升级──

### 学习曲线(Öğrenme eğri)

Öğrenim eğilimi çizim eğitimi, test hataları ve eğitim kümesi büyük değişiklikler, en pratik teşhis aracıdır. Tek bir eğitim/test karşılaştırmasından farklı olarak, öğrenim eğilimi gösterim modelinin değişim eğilimleri, daha fazla verinin yardımcı olup olmadığını size anlatır.

```mermaid
flowchart TD
    subgraph HB["高偏差学习曲线"]
        direction LR
        HB1["N 小：两个误差都高"]
        HB2["N 大：两个误差都收敛到高值"]
        HB1 --> HB2
    end

    subgraph HV["高方差学习曲线"]
        direction LR
        HV1["N 小：训练低、测试高，差距大"]
        HV2["N 大：差距缩小，但缓慢"]
        HV1 --> HV2
    end

    subgraph GF["良好拟合学习曲线"]
        direction LR
        GF1["N 小：有一定差距"]
        GF2["N 大：两个误差都收敛到低值"]
        GF1 --> GF2
    end
```

Nasıl anlaşıldı:

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

Önemli olan şu ki: iki eğri platformalaşmış, fark küçük ama hatalar yüksek olduğunda, daha fazla veri kullanılmaz, daha iyi bir model gerekmektedir.

### 如何生成学习曲线 (Öğrenme eğrilerini nasıl oluşturulur)

İki yöntem var:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变,越来越大的训练集上训练,测量各大小下训练和验证差──这是标准学习曲线──

**方法 2：固定数据，改变模型复杂度。**保持数据不变,遍历复杂度参数,如多项式次数、树深、层数,测量各复杂度下训练和验证差──这是验证曲线(Validation Curve),直接显示偏差方差权衡──

两种方法互补―― birincisi size daha fazla veriyi kullanır mı, ikincisi size bir model değiştirmenin işe yarayacağını söyler―― bir sonraki adımdan önce karar verirseniz, tekrar çalışmalısınız――

```mermaid
flowchart TD
    A[模型表现不佳] --> B[生成学习曲线]
    B --> C{训练与验证的差距？}
    C -->|差距大，验证误差仍下降| D[更多数据有帮助]
    C -->|差距小，两者都高| E[更多数据无助]
    C -->|差距大，验证曲线平坦| F[正则化或简化]
    E --> G[生成验证曲线]
    G --> H[尝试更复杂模型]
```

```figure
bias-variance
```

## 动手实现(Build It)

`code/bias_variance.py`运行完整的偏差方差分解实验──下面逐步说明方法──

### 第 1 步:已知函数生成合成数据 (Bilinen bir işleften sentetik verileri oluşturmak)

Kullanım`f(x) = sin(1.5x) + 0.5x`Daha yüksek sesli. Bilinen gerçek işlevinin ardından, doğru bir şekilde fark ve fark hesaplayabiliriz.

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### 第2 步:自助采样与多项式拟合 (Bootstrap Örnekleme ve Polinomal Fitting)

Her bir çok sayıdaki test için, birçok kendi kendine eğitim kümesi çekerek, çoklu bir diziyi hazırlayarak, sabit test ağındaki tahminleri kaydeterek, böylece her bir test noktasının tahmin dağılımını elde edebilirsiniz.

```python
def fit_polynomial(x_train, y_train, degree, lam=0.0):
    X = np.column_stack([x_train ** d for d in range(degree + 1)])
    if lam > 0:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0
        w = np.linalg.solve(X.T @ X + penalty, X.T @ y_train)
    else:
        w = np.linalg.lstsq(X, y_train, rcond=None)[0]
    return w
```

200 farklı kendi kendine destekleme örneği üzerinde uygulanır. Her örneği aynı alt kat dağılımdan gelir, ancak farklı noktaları içerir.

### 第 3 步:计算偏差平方与方差分解 (Biyas^2 hesaplama, Varians Decomposition)

Her test noktasında 200 组 öngörü vardır, doğrudan tanımlanmış olarak hesaplanabilir:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`Kendiliğinden yapılan bir tahmin.$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`Yöntem tahmin ve gerçek değer farkı kareler
- `variance`Özgürlük örneği tahmin ayrılma derecesinin ortalama değeri
- `total_error`应近似等于 $\text{bias}^2 + \text{variance} + \text{noise}$

### 第 4 步:学习曲线 (Öğrenme eğri)

Öğrenim eğilimi sabit model karmaşıklığı, genel eğitim kümesi büyüklüğü, gösterim modeli veri miktarı veya kapasitesi sınırlı olarak sınırlı olarak

```python
def demo_learning_curves():
    sizes = [10, 15, 20, 30, 50, 75, 100, 150, 200, 300]
    degree = 5

    for n in sizes:
        train_errors = []
        test_errors = []
        for seed in range(50):
            x_train, y_train = generate_data(n_samples=n, seed=seed * 100)
            w = fit_polynomial(x_train, y_train, degree)
            train_pred = predict_polynomial(x_train, w)
            train_mse = np.mean((train_pred - y_train) ** 2)
            test_pred = predict_polynomial(x_test, w)
            test_mse = np.mean((test_pred - y_test) ** 2)
            train_errors.append(train_mse)
            test_errors.append(test_mse)
        # Average over runs gives the learning curve point
```

 Yüksek Kısıtlama Modelli için, örneğin küçük verilerdeki 5 defa daha fazla bir değişim için, şunları görebilirsiniz:
- 訓練誤差 başlangıçta düşük, veri artışıyla birlikte 記憶難化が上昇する
- Test hataları başlangıçta yüksek, model daha fazla sinyal elde ederken düşer.
- Veriler artınca fark azalır

对于高偏差模型 (高偏差模型)  (), 两种差差很快收到相同高值,更多数据无助──)

### 第 5 步:遍历正则化强度 (Regularisation Sweep)

代码 da içerir `demo_regularization_sweep()`, sabit olarak yüksek seviyede bir çok boyut kullanılarak (,) Ridge'in normalleşmiş kuvvetini 0.001'den 100'e kadar gösterir. Bu, farklı bir açıdan öne çıkıyor.

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

Alfa 小時,15 次多項式 neredeyse kısıtlanmaz. Model kendi yardım örneklerindeki gürültüyü takip eder, 差占主导── alfa 大时,惩罚很强,模型实际上成为近似常数函数,偏差占主导──最优 alfa 位于两极端之间──

Bu değişken çok yönlü bir dizi ile aynı U şekli eğri elde edilir, ancak kontrol miktarı ayrılığından sürekli olarak değişir.

## 实际应用(Use It)

Süküler       `learning_curve`和 `validation_curve`Bu teşhisleri otomatik olarak gerçekleştirmek için kendi kendine bir örnek döngüsü yazmak gerekmez.

### 验证曲线:遍历模型复杂度(Validation Curve: Sweep Model Complexity)

```python
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import Ridge

degrees = list(range(1, 16))
train_scores_all = []
val_scores_all = []

for d in degrees:
    pipe = make_pipeline(PolynomialFeatures(d), Ridge(alpha=0.01))
    train_scores, val_scores = validation_curve(
        pipe, X, y, param_name="polynomialfeatures__degree",
        param_range=[d], cv=5, scoring="neg_mean_squared_error"
    )
    train_scores_all.append(-train_scores.mean())
    val_scores_all.append(-val_scores.mean())
```

Bu doğrudan bir farkı verir. Test oranı, eğitim oranının en farkını, farkın üstünlüğünü, farkın üstünlüğünü, farkın üstünlüğünü, farkın üstünlüğünü,

### 学习曲线:遍历训练集大小(Öğrenme eğri: Süzme Eğitim Seti Boyutu)

```python
from sklearn.model_selection import learning_curve

pipe = make_pipeline(PolynomialFeatures(5), Ridge(alpha=0.01))
train_sizes, train_scores, val_scores = learning_curve(
    pipe, X, y, train_sizes=np.linspace(0.1, 1.0, 10),
    cv=5, scoring="neg_mean_squared_error"
)
train_mse = -train_scores.mean(axis=1)
val_mse = -val_scores.mean(axis=1)
```

Çizim`train_mse`- Evet.`val_mse`- Evet .`train_sizes`变化的曲线,其形状揭示模型状况──

### 结合正则化遍历的交叉验证(Düzeltme ile çapraz onaylama)

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

Bu sabit model karmaşıklığı, genel olarak normalleşmiş güçlüğe benzer bir fark göreceksiniz: alfa 低 anlamı 方差高, alfa 高 anlamı 偏差高──

### 综合应用:完整诊断工作流(Bütünü Birleştirmek: Tam bir teşhis iş akışı)

实践中,顺序运行这些诊断:

1. 訓練模型,計算訓練誤差和測試誤差──
2. 两者都高:偏差问题存在,跳到第4 步──
3. 训练低、测试高:存在方差问题──生成学习曲线,判断更多数据是否有用;若无用,就正则化──
4.                                                                                                                                                                                                                                                               
5. Bu noktada öğrenme eğilimi oluşturulur. Eğer fark büyükse daha fazla veri veya düzeltme gerekebilir.
6. Kullanım`cross_val_score`尝试不同 alpha 的 Ridge/Lasso,选择交叉验证误差最低的 alpha──

Çoğu tablo verisi için 10~15 dakikalık hesaplama gerekir, ancak birkaç saatlik tahminler yapılır.

## 交付成果(Gemiş Yap)

本课产 出:`outputs/prompt-model-diagnostics.md`

## 练习(Eğitimler)

1. Kullan .`noise_std=0`(Barsız) Çözüm Yapılır.

2. Eğitim kurulu 30'dan 300'e kadar artırılacak.

3. En deneyde L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye katılmak için, L2'ye'ye katılmak için, L2'ye katılmak için, L2'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'ye'$\text{bias}^2$和 varyansa 随 lambda 变化的曲线──

4. Gerçek işlevi bir çok yönlü olarak değiştirmek`sin(x)`◊ Değişiklik √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √  √ √           

5. 实现简单的自助聚合包装器:自助样本上训练10模型并平均预测,如何降低方差而不大幅增加偏差的示范.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 偏差（Bias） | “模型太简单” | 错误假设产生的系统性误差，即模型平均预测与真值之差。 |
| 方差（Variance） | “模型过拟合” | 对训练数据敏感而产生的误差，即不同训练集之间预测的变化程度。 |
| 不可约误差（Irreducible Error） | “数据中的噪声” | 真实数据生成过程的随机性所带来的误差，任何模型都无法消除。 |
| 欠拟合（Underfitting） | “学得不够” | 模型偏差高，甚至在训练数据上也错过真实模式。 |
| 过拟合（Overfitting） | “记住数据” | 模型方差高，拟合训练数据中不能泛化的噪声。 |
| 正则化（Regularization） | “约束模型” | 加入惩罚降低模型复杂度，用增加偏差换取降低方差。 |
| 双下降（Double Descent） | “更多参数可能有用” | 模型容量远超插值阈值后，测试误差再次下降。 |
| 模型复杂度（Model Complexity） | “模型有多灵活” | 模型拟合任意模式的容量，由架构、特征或正则化控制。 |

## 延伸阅读(Daha Fazla Okumak)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/): 偏差方差分解的权威论述
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118)İki aşağıdaki makale
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292): sıradan boyut ve örnek boyut iki kez düşüyor
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html)Açıklama:
