# 时间序列基础(Time Series Temellikleri)

> Geçmişte yapılanlar, öncesini tahmin edebilmektedir.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- Zaman dizisini (Time Series) trend, mevsim ve geride kalan bölüme ayırıp, düzeltme ve sabitliği (Stationarity)
- 实现滞后特征 (Lag Features) 和滚动统计量 (Rolling Statistics),将时间序列转换为监督学习问题 (Lag Features)
- 构建前向验证(Walk-Forward Validation) çerçevesini, gelecekte veri sızmasını önlemek için eğitime gir
- 解释随机训练/测试划分为什么不适合时间序列,并显示它与正确时间划分之间的性能差

## 问题(Problem)

Zaman sıralamasındaki veriler: Günlük satış miktarı, saatlik sıcaklık, dakika CPU kullanım oranı, haftalık pay fiyatı, ön tahmin etmek istediğiniz bir sonraki değer, sonraki hafta, sonraki çeyreklik.

Standart makinelerle öğrenme araçlarını çıkardınız:随机划分训练和测试集、交叉验证、输入特征矩阵、输出预测──每一步都错了──

Zaman dizisi standart makinelerle öğrenme bağımlılığı varsayımını kırmıştır. Örnekler bağımsız değildir, bugünün sıcaklığı dünye bağlıdır. Gelecekte bilgiyi geçmişe sızdırmak için zaman ayırmak; tekrarlamalarda iyi görünen özellikler üretimde başarısızdır, çünkü zamanla değişen bir modyeye bağlıdır.

随机交叉验证准确率 95%'i olan model, doğru zamanda değerlendirilmesi altında yalnızca 55%'lik olabilir.

Bu ders temel bilgileri tanıtır: Zaman verileri neyi farklı kılar, nasıl dürüstçe değerlendirilir ve zaman dizisini standart makinelerle öğrenme modeline nasıl dönüştürülebilir.

## 核心概念(Köncept)

### 时间序列有何不同 (zaman dizisini farklı yapan nedir)

Standards of the time sequence simultaneously in violation of two points: Standards of the time sequence simultaneously in violation of two points: Standards of the time sequence simultaneously in violation of two points: Standards of the time sequence in the same way in which each sample is distributed.

- **不独立。**Bugünki hisse senedi, dünki satışlarla ilgili.
- **不同分布。**Zamanla değişen, 12 aylık satış durumunun 3 aylık ile farklı olması

Bu farklılıklar küçük bir şey değil, yapısal özellikleri, model değerlendirme yöntemlerini ve hangi algoritmaları etkili hale getirecektir.

```mermaid
flowchart LR
    subgraph IID["标准机器学习（独立同分布）"]
        direction TB
        S1[样本 1] ~~~ S2[样本 2]
        S2 ~~~ S3[样本 3]
    end
    subgraph TS["时间序列（非独立同分布）"]
        direction LR
        T1[t=1] --> T2[t=2]
        T2 --> T3[t=3]
        T3 --> T4[t=4]
    end

    style S1 fill:#dfd
    style S2 fill:#dfd
    style S3 fill:#dfd
    style T1 fill:#ffd
    style T2 fill:#ffd
    style T3 fill:#ffd
    style T4 fill:#ffd
```

Standart makineler öğreniminde, örneği değiştirilebilir, bir şey değiştirmez. Zaman sırası içinde, bir şey belirlenir, bir şey bozulur.

### 时间序列的组成(Bir Zaman Serisinin bileşenleri)

Her zamanlı dizi aşağıdaki bölümlerden oluşur:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向, örneğin gelir yılda %10 artış, küresel sıcaklık yükseldi.
- **季节性（Seasonality）：**Düzenli bir ara sıra tekrarlama modulu ile, örneğin 12 ayda perakende oranı arttı, 7 ayda hava kullanımının zirve değerine ulaştı.
- **残差（Residual）：**Gelişmeler ve mevsimsellik sonrası kalan kısımları ayırın. Geride kalanlar beyaz gürültü gibi görünse, açıklamalar sinyalleri ele geçirdiğini gösterir.

### 平稳性 (stasyonarlık)

Eğer zaman dizisinin istatistikal özelliği, ortalama değer, farklılık ve öz-tümsellik dahil, zamanla değişmezse, onu düz olarak adlandırır.

**为何重要：**1. aylık veriler üzerinde yapılan eğitim modelinde, öğrenilenlerin ortalama değeri 2 aylık gerçekte sunulanların ortalama değerinden farklıdır, bu nedenle sistemik bir hata oluşur.

**如何检查：**                                                                                                                                                                                                                                                              

**如何修复：**差分(Differencing) ・・・不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

Bir kez farkı düzene getiremiyorsa, bir kez daha yapalım, yani ikinci aşama farkı.

**示例：**

原始序列:[100, 102, 106, 112, 120]
一阶差分: [2, 4, 6, 8](Hâlâ yükselme eğilimi var)
二阶差分:[2, 2, 2](恒定,即平稳)

İlk sıra ikinci bir eğilimde, bir aşama ise doğaya dönüşür, ikinci aşama ise düzeltir.

**正式检验：**增广迪基富勒检验(Augmented Dickey-Fuller,ADF) dı inceleme düzine statistik bir standart istatistik yöntemidir. 序列不平稳──p 值 0.05 时以下,原假设并判断为平稳──我们从零实现 ADF, çünkü bu, gittikçe yakın dağılımlı bir tablo gerektirir; koddaki yuvarlak istatistik yöntemleri pratik görsel kontrol sağlar──

### 自相关(Auto-korrelation)

Zaman ölçüm$t$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t-k$,即過去 $k$步的值,相关程度有多大──自相关函数(Autocorrelation Function,ACF) 绘制每滞后 $k$Bu konularda ilişki.

**ACF 告诉你：**
- 序列記憶有長時間──如果ACF在滞后5 后降至零,5 步前的值就不再相关──
- Eğer aylık verilerin ACF'si 12 yılın geri kalanında zirveye ulaşırsa, yıllık mevsimli bir durum ortaya çıkar.
- 应创建多少滞后特征── ACF'ye kadar kullanmak 

**偏自相关函数（Partial Autocorrelation Function，PACF）**Eğer bugün 3 天前 ile ilişkili ise, sadece ikisi de dün ile ilişkili ise, o zaman geri kalan 3'ün PACF sıfır, ACF ise sıfır değildir.

### 滞后特征:将时间序列转为监督学习(Lag Özellikleri: Zaman Serisini Denetimli Öğrenmeye dönüştürmek)

標準機械学習, x ve y hedefleri ile bir sırayı oluşturur. Zaman sırası ise sadece bir sayısal değer sağlar.

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 Özellikleri:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

Şimdi standard bir geri dönüş sorunu elde ettiniz. Linear geri dönüş gibi herhangi bir makine öğrenme modeli, as forest veya gradient elevation gibi, geriye kalan değer tahmin hedefini elde edebilir.

Aşağıdaki özellikleri de oluşturabilirsiniz:
- **滚动统计量：**Son k 个值的平均值,标准差,最小值,最大值
- **日历特征（Calendar Features）：**# # Günaydın, # # hafta sonu #
- **差分值：**Öte yandan,
- **扩展统计量（Expanding Statistics）：**累累计平均值、累累计和
- **比率特征（Ratio Features）：**Geçmiş değer / 滚动平均值, yakın dönem ortalama seviyesinden farklı bir ölçü
- **交互特征（Interaction Features）：**lag_1 * gün_of_week, gösterir değişim dinamiklerinin etkisini

**用多少个滞后？**Eğer ACF'nin 10'a kadar geride kalması önemli ise, en az 10'u kullanın. Eğer mevsimsel bir durum varsa, geride kalmak için 7'i de içerir.

**目标对齐陷阱。**创建滞后时,目标必须是 $t$Zamanın değeri, tüm özellikler sadece kullanılabilir.$t-1$Ya da daha erken veriler.$t$Zamanın değeri bir özellik olarak, mükemmel bir tahminci ve tamamen kullanılamaz bir model elde edersiniz. Zaman dizisi özellikleri işleminde en yaygın hata budur.

### 前向验证(Yürü-Önce Validasyon)

Bu, dersinin en önemli kavramıdır. Standart k 折交叉验证 zamanla örnekler eğitim ve testler arasında dağıtılacak ve zaman dizisi için gelecekteki bilgileri yayacak.

```mermaid
flowchart TD
    subgraph WRONG["随机划分（错误）"]
        direction LR
        W1[1 月] --> W2[3 月]
        W2 --> W3[2 月]
        W3 --> W4[5 月]
        W4 --> W5[4 月]
        style W1 fill:#fdd
        style W3 fill:#fdd
        style W5 fill:#fdd
        style W2 fill:#dfd
        style W4 fill:#dfd
    end

    subgraph RIGHT["前向验证（正确）"]
        direction LR
        R1["训练：1–3 月"] --> R2["测试：4 月"]
        R3["训练：1–4 月"] --> R4["测试：5 月"]
        R5["训练：1–5 月"] --> R6["测试：6 月"]
        style R1 fill:#dfd
        style R2 fill:#fdd
        style R3 fill:#dfd
        style R4 fill:#fdd
        style R5 fill:#dfd
        style R6 fill:#fdd
    end
```

Ön yön verification flow:
1. Zamanı boyunca kullanın$t$Dataprofesör
2. 预测时间 $t+1$,多步预测则预测 $t+1$- Ne ?$t+k$
3. Pencereyi öne doğru hareket ettirmek
4. Şiddetli

Her test fonu, sadece tüm eğitim verilerinin ardından yapılan verileri içerir, gelecekte bir sızıntı yoktur, bu nedenle dürüst bir tahmin modeli dağıtımının ardından yapılan performanslar vardır.

**扩展窗口（Expanding Window）**Tüm tarihi verileri kullanarak, pencereler sürekli büyüyor.**滑动窗口（Sliding Window）**Düzenli uzunluklu eğitim penceresi kullanın, pencereler ileriye hareket etsin. Eski veriler hala ilgiliken genişleme penceresi kullanın. Dünya değişti. Eski veriler zararlı olduğunda sürükleyici pencereler kullanın.

### ARIMA'nın直觉(ARIMA İntüition)

ARIMA klasik zaman dizisi modelidir, üç bölüm içerir:

- **自回归（Autoregressive，AR）：**根据过去值预测──AR(p) 使用最近 $p$个值──
- **单整（Integrated，I）：**通過差分实现平稳──I(d) 進行 $d$Bir sonraki farkı var.
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$个误差──

ARIMA(p, d, q) 组合三者──根据ACF/PACF 分析或自动搜索(auto-ARIMA)选择 $p$- Evet.$d$- Evet.$q$- Evet.

ARIMA'yı sıfırdan gerçekleştirmiyoruz, çünkü bu sınıfın kapsamından daha fazla sayısal optimizasyon gerektirir.

### Çeşitli yöntemler için kullanılırken ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne kullanmak için ne için ne için

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

Çoğu gerçek sorunun en güçlü başlangıç noktası, geriye kalan özelliklerin yükselmesidir.

### 预测跨度与策略(Horizon ve Stratejileri öngörmek)

单步预测预测未来一步,多步预测未来多步.

**递归式（Recursive / Iterated）：**预测 下一步,再将预测作为下一步输入──简单,但差会积累,因为每次预测都使用上一次预测,错误逐步叠加──

**直接式（Direct）：**"Her bir öngörüş boyunca tek başına eğitim modeli:"Model-1  öngörüş$t+1$Model-5 预测 $t+5$ hiçbir hata birikmedi, ama her modelin eğitim örneği daha az, modeller arasında bilgi paylaşılmadı

**多输出（Multi-Output）：**訓練一同時输出所有跨度模型──跨度之间共享信息, ancak model çok sayıda çıkışı desteklemesi gerekir, veya kendi kendini tanımlamak için bir kaybı işlevi gerekir──

Çoğu gerçek sorunun için, kısa çaplılık (short span) ise, ilk olarak geri dönüşlü, uzun çaplılıktan daha fazla doğrudan gerçekleşmektedir.

### 时间序列的常见错误 (zaman dizisinde yaygın hatalar)

| 错误 | 原因 | 修复方法 |
|---------|---------------|-----------|
| 随机训练/测试划分 | 沿用标准机器学习习惯 | 使用前向验证或时间划分 |
| 使用未来特征 | 误将 $t$ 时刻的特征纳入 | 审查每个特征的时间对齐 |
| 对季节性过拟合 | 模型记住日历模式 | 在测试集中留出完整季节周期 |
| 忽略尺度变化 | 营收翻倍但模式不变 | 建模百分比变化而非绝对值 |
| 滞后特征过多 | “历史越多越好” | 使用 ACF 确定相关滞后 |
| 不做差分 | “模型会自己学会” | 树模型处理趋势，线性模型需要平稳性 |

```figure
f3-series-decompose
```

## 动手实现(Build It)

`code/time_series.py`Çekirdek kodı, çekirdek yapı elementlerini gerçekleştirmek için ise ise,

### 滞后特征生成器 (Lag Feature Creator)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

Bir diziyi bir çizgi olarak değiştirir.`n_lags`个值为特征,当前值为目标──

### 前向交叉验证(Yürü-Başka Çarşı Validasyon)

```python
def walk_forward_split(n_samples, n_splits=5, min_train=50):
    assert min_train < n_samples, "min_train must be less than n_samples"
    step = max(1, (n_samples - min_train) // n_splits)
    for i in range(n_splits):
        train_end = min_train + i * step
        test_end = min(train_end + step, n_samples)
        if train_end >= n_samples:
            break
        yield slice(0, train_end), slice(train_end, test_end)
```

Her bölümü, test verilerinden önce eğitim verilerini zorluca ayırmak için ayırır.

### 简单自归模型(Simple Autoregressive Model)

純AR 模型就是滞后特征への線性帰還:

```python
class SimpleAR:
    def __init__(self, n_lags=5):
        self.n_lags = n_lags
        self.weights = None
        self.bias = None

    def fit(self, series):
        X, y = make_lag_features(series, self.n_lags)
        # Solve via normal equations
        X_b = np.column_stack([np.ones(len(X)), X])
        theta = np.linalg.lstsq(X_b, y, rcond=None)[0]
        self.bias = theta[0]
        self.weights = theta[1:]
        return self
```

概念上与第02 课的线性归归完全相同,只是应用于同一变量的时间滞后版本――

### 平稳性检查(Stajyonluk Kontrolü)

代码计算滚动统计量, görsel ve sayısal iki yönden de dengelilik değerlendirme:

```python
def check_stationarity(series, window=50):
    rolling_mean = np.array([
        series[max(0, i - window):i].mean()
        for i in range(1, len(series) + 1)
    ])
    rolling_std = np.array([
        series[max(0, i - window):i].std()
        for i in range(1, len(series) + 1)
    ])
    return rolling_mean, rolling_std
```

Eğer rolling average değerler hareket ederse veya rolling standardlar değişirse, diziler sabit değil.

代码 de karşılaştırma dizisinin ilk yarısının ve ikinci yarısının dengeliğini kontrol etmek için geçerlidir. Eğer ortalama değer fark yarıdan fazla standart farkta veya yön farkının iki katından fazla ise, dizinin dengeli olmadığı belirlenir.

### 自相关(Auto-korrelation)

```python
def autocorrelation(series, max_lag=20):
    n = len(series)
    mean = series.mean()
    var = series.var()
    acf = np.zeros(max_lag + 1)
    for k in range(max_lag + 1):
        cov = np.mean((series[:n-k] - mean) * (series[k:] - mean))
        acf[k] = cov / var if var > 0 else 0
    return acf
```

## 实际应用(Use It)

Kullanılırken, geriye kalan özellikleri doğrudan herhangi bir geri dönüş cihazına teslim edilebilir:

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

ARIMA İstifadesi İstatistik Modeller:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`İçinde iki yöntem bulunmaktadır.

### sklearn 时间序列划分(sklearn TimeSeriesSplit)

Sıkı öğrenmek 提供实现前向验证的 `TimeSeriesSplit`- ...

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

Bu bizim sıfırdan gerçekleştirdiğimiz kadar değerli.`walk_forward_split`, ama bu süreçte bir araya gelerek,`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标(Başlamadan Göreçler)

时间序列预测 dönüş göstergesi kullanmak, ancak zamanda bağlanmak gerekir:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$                                                                                                                                                                                                                                                              
- **均方根误差（Root Mean Squared Error，RMSE）：**均方誤差的平方根, MAE'den daha ağırlıklı olarak büyük hatalar cezalandırmak.
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：*** 100'ün ortalama değeri, ölçüm ile ilgili değil, farklı sıralamalara uygun, ancak gerçek değer ise 0 zaman tanımlanmamıştır.
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线比较──季节性朴素基线预测一个周期前的值,如昨天或上周──如果模型不能胜过它,就有问题──

### 滚动特征(Rolling Özellikler)

Kod gösterisi, geride kalma özelliklerinin dışında: 7 天 ve 14 天 pencerelerindeki ortalama değer, standart fark, en az değer, en büyük değerler içerir.

Örneğin, roll rolling average value uptrend; rolling standard difference increase; rolling standard difference; rolling standard size size size size size size size size size size bir şey öğretmek için bir şey öğretmek için bir şey öğretmek için bir şey öğretmek için bir şey yapın.

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-time-series-advisor.md`: Definition time sequence sorununun önlemleri için
- `code/time_series.py`: lag lag lag lag characteristics ∙前向验证 ∙AR 模型和平稳性检查

### 必須超越的基线 (Yalnızca aşman gereken temel çizgiler)

构建任何模型之前, önce建立基线:

1. **最后值，持续性预测（Last Value / Persistence）。**Yarınki gibi bugün de öyle. Birçok diziye göre, onu aşmak zor.
2. **季节性朴素预测（Seasonal Naive）。**预测 Bugün önceki hafta veya geçen yılın aynı günüdür. Eğer model bunu yenemezse, mevsim dışındaki faydalı modeller öğrenilmez.
3. **移动平均（Moving Average）。**预测 Yakın zamanda k 个值的平均值──能平滑噪音,但无法捕捉突变──

Eğer karmaşık makinelerle öğrenme modeliniz, sıradan bir çizgiye aktarılırsa, bir hata vardır.

### 实践建议 (Praktik tavsiyeler)

1. **从画图开始。**建模前先绘制原始序列,寻找趋势、季节性、离群点和结构突变(hattaki değişiklik) ・30 saniye görüntü kontrolü tarafından sağlanan bilgiler genellikle bir saatten fazla otomatik analiz edilmektedir。

2. **先差分，再建模。**Eğer bir dizi belirgin bir eğilimde ise, oluşturma geride kalan özellikler ön ön farkı vardır. Ağaç modeli eğilimleri işleyebilir, ancak belirgin bir eğilim yokken, bir çizgi modeli olamaz.

3. **至少留出一个完整季节周期。**Eğer haftalık mevsimlik varsa, test kitlesi en az bir haftayı kapsar; eğer aylık mevsimlik ise en az bir ayı.

4. **在生产环境中监控。** Dünya değişimiyle birlikte, zaman dizisi modeli yavaş yavaş bozulur.                                                                                                                                                                                                                                                      

5. **警惕状态变化（Regime Changes）。**Epidemi öncesi veriler üzerinde yapılan eğitim modelleri, salgın sonrası davranışları tahmin edemezler. Bilinen durum değişikliğinin göstergesi değişkenlerini bir özellik olarak kullanırlar veya unutulma gücü veren eski verilerin kaydırma pencerelerini kullanırlar.

6. **对偏斜序列进行对数变换。**营收、价格和计数通常右偏──取对数能稳定方差,将乘法模式转为线性模型可处理的加法模式──在对数空间预测中,再取指数还原原始单位──

## 练习(Eğitimler)

1. **平稳性实验。**Doğuştan çizgilik trendlerin sırası, yuvarlak statistik kontrolün düzlük ve sabitlik, bir aşama ayırma ve sonra tekrar kontrolün bir kısmını oluşturur.

2. **滞后选择。**ACF'yi hesaplamak için sezonlu dizi için hangi gecikmeler en yüksek oranda kullanılıyor? Sadece bu gecikme yaratma özelliklerini kullanıyor, sürekli gecikme değil.

3. **前向验证与随机划分。**Bu nedenle, bu süreçte, bir dizi farklı yönlü testler yapıldı.

4. **特征工程。**Bu nedenle, bu değerlerin sayısı, %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye oranla %2'ye %2'ye oranla %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2'ye %2's%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

5. **多步预测。**修改 AR 模型, make its prediction未来 5 步而不是 1 步──比较两种策略:(a)预测一步并用预测作为下一步输入,即递归式;(b) 每跨度单独训练模型,即直接式──哪种更准确?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 平稳性（Stationarity） | “统计量不随时间变化” | 序列的均值、方差和自相关结构随时间保持恒定 |
| 差分（Differencing） | “相邻值相减” | 计算 $y[t] - y[t-1]$，去除趋势并实现平稳 |
| 自相关（Autocorrelation，ACF） | “序列与自身的相关性” | 时间序列与其滞后副本的相关性，是滞后的函数 |
| 偏自相关（Partial Autocorrelation，PACF） | “只看直接相关” | 去掉所有更短滞后影响后，滞后 $k$ 处的自相关 |
| 滞后特征（Lag Features） | “过去值作为输入” | 使用 $y[t-1], y[t-2], \ldots, y[t-k]$ 作为特征预测 $y[t]$ |
| 前向验证（Walk-Forward Validation） | “尊重时间的交叉验证” | 训练数据在时间上始终先于测试数据的评估 |
| ARIMA | “经典时间序列模型” | 自回归单整移动平均（AutoRegressive Integrated Moving Average）：结合过去值 AR、差分 I 和过去误差 MA |
| 季节性（Seasonality） | “重复的日历模式” | 与每日、每周、每年等日历周期关联的规则、可预测循环 |
| 趋势（Trend） | “长期方向” | 序列水平随时间持续增加或降低 |
| 扩展窗口（Expanding Window） | “使用全部历史” | 训练集随每折增长的前向验证 |
| 滑动窗口（Sliding Window） | “固定长度历史” | 训练集是向前滑动的固定长度窗口的前向验证 |

## 延伸阅读(Daha Fazla Okumak)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/)En iyi ücretsiz zamanlı eğitim
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html):sklearn'ın ön yönlü ayırt etme makinesi
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html)Arima   实现:带诊断的ARIMA 实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874): Makine öğrenimi ile istatistik yöntemlerini karşılaştırma büyük ölçekli tahmin yarışması
