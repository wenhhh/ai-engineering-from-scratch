# 超参数调优(Hyperparameter Tuning)

> 超参数, antrenmanın başlangıcında ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- 0 realization net格 search (Grid Search) 随机搜索 (Random Search) y Bayesian Optimization (Bayesian Optimization), örnek verimliliğini karşılaştır
- 解释 超参数'in geçerli boyutu düşük olduğunda, as-sans arama neden net bir arama üzerinde daha iyi
- kullanmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif model oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif bir alternatif oluşturmak için bir alternatif oluşturmak için bir alternatif bir yöntem
- 设计超参数调优策略, uygun bir geçiş testi yoluyla testileme kitlesine fazla uygun olmaktan kaçınmak

## 问题(Problem)

Düzeneği yükseltme modeli öğrenme oranını içerir, ağaç sayısını içerir, en büyük derinliği içerir, her bir yaprak noktasının en küçük örneği sayısı, küçük örneği oranı ve sıra örneği oranı, altı süper parametre vardır.$5^6 = 15{,}625$种组合──每次训练耗时10秒,全部尝试需要43小时计算时间──

网格 arama en net yöntemdir, ama aynı zamanda en kötü yöntemdir. Daha az hesaplama ile daha iyi sonuçlar elde etmek için daha az arama yapılırsa, Beyaz optimizasyonu geçmiş değerlendirme sonuçlarını daha da geliştirir.

## 核心概念(Köncept)

### 参数与超参数(Parametre vs. Hiperparametre)

参数(parametre) eğitim sırasında öğrenilen, örneğin, ağırlık, kısaltma ve bölünme  değer──超参数(Hyperparametre) eğitim başında, kontrol öğrenmenin nasıl yapılacağını belirlemek için

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(Kızıl Arama)

网格搜索评估指定取值的每种组合──它穷尽一切情况,易于理解,但开销随着超参数数数量呈指数增长──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格 arama bir temel eksikliği vardır: Eğer bir süperparametre önemli ise, diğer bir diğer önemli değilse, çoğu değerlendirme boşa gider.

### 随机搜索(Tavsiye Arama)

随时搜索分布中采采样超参数,而不是使用网格──在同样9次评估预算下,每个超参数都能得到9个不同的值──

```mermaid
flowchart LR
    subgraph "Grid Search" ["网格搜索"]
        G1[3 个不同学习率]
        G2[3 个不同最大深度]
        G3[共 9 次评估]
    end

    subgraph "Random Search" ["随机搜索"]
        R1[9 个不同学习率]
        R2[9 个不同最大深度]
        R3[共 9 次评估]
    end
```

随机搜索胜过网格搜索的原因(Bergstra 与 Bengio,2012):

- 超参数 genellikle daha düşük geçerli boyutlara sahiptir.
- 网格搜索在不重要维度上浪费评估──
- Aynı bütçe altında, aramak daha yoğun bir şekilde önemli boyutları kapsayabilir.
- 60 kez rastlantı deney yapıldığında, arama alanında bu tür noktaların olması şartıyla en iyi değer arasındaki farkın %5'ten fazla olmadığını bulma olasılığı %95'dir.

### Bayesian Optimization)

随机搜索忽略结果──它不会学到高学习率导致发散,也不会学到深度 3 持续优于深度 10──贝叶斯优化利用过去的评估决定下一步在哪里搜索──

```mermaid
flowchart TD
    A[定义搜索空间] --> B[评估初始随机点]
    B --> C[用结果拟合代理模型]
    C --> D[使用采集函数选择下一个点]
    D --> E[在该点评估模型]
    E --> F{预算耗尽？}
    F -->|否| C
    F -->|是| G[返回已找到的最佳超参数]
```

İki önemli bölüm:

**代理模型（Surrogate Model）：**低成本的模型的评估,通常高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 高斯过程 (高斯过程) 率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率率

**采集函数（Acquisition Function）：**Bilinen iyi noktalar yakınında arama yapmak için kullanılması (Exploitation, in known good points near search)

- **期望改进（Expected Improvement，EI）：**Bu noktayı, mevcut en iyi sonuçlara göre ne kadar iyileştirebileceğinizi tahmin ediyorsunuz?
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──较高的UCB, bu noktaya umutlu veya henüz yeterince keşfedilmemiş olduğunu belirtmiştir──
- **改进概率（Probability of Improvement，PI）：**Bu nokta mevcut en iyi sonuçların olasılığı nedir?

Bayes Optimization genellikle sadece 1/2 ile 1/5 değerlendirme süresi için rastgele arama yapılır. Daha iyi bir süperparamantal bulabilmek için.

### 早停(Erken Durmak)

Her antrenman tamamlanmalıdır. Eğer bir konut 10 tur sonra belirgin bir performans gerektirirse, onu durdurun ve diğer konutları denemeyi sürdürün.

策略包括:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：**Bir deneyin orta sonucu tamamlanmış deneyin aynı aşamada orta sayıdaki durdurulmasından farklıdır.
- **Hyperband：**Bazı büdceden ayrılmış küçük büdceden, en iyi büdceden ayrılmış büdceden adım adım artırıl

Hyperband özellikle etkili olur. Önce 81 çeşit konfigürasyon yaparak, her bir antrenmanın 1 turunu, en iyi üçte birini, 3 tur bütçesini, en iyi üçte birini, bu tip önerilere göre, tüm konfigürasyonların tam bütçeyi kullanmasına izin vererek, iyi konfigürasyon hızını 10 50 倍 daha hızlı bulur.

### 学习率调度器 (Öğrenme oranı programcıları)

Öğrenme oranı neredeyse her zaman en önemli süperparametridir.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (Hiperparameter önemi)

Tüm süperparametraller aynı şekilde önemli değildir.

**高重要性：**
- Öğrenme oranı (始终首先调整)
- 估计器数 / 训练轮数 (tıpkı 预计器)
- Doğal güç

**中等重要性：**
- Maksimum derinlik / 层数
- Her zamanki en az örnek sayısı / 权重衰减 (Keydi kaybı)
-                                                                                                                                                                                                                                                               

**低重要性：**
- Maksimum özellik sayısı ([[:en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en:{{lang-en}}}}}})
- 具体激活函数的选择
- 批大小(在合理范围内)

Önceden önemli değerleri, kalanı ise kalıcı değerleri koruyor.

### 实践策略 (Praktik Strateji)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**Bu yöntemler, deneyimli uygulayıcılar tarafından seçilir ve genellikle hedeflerin %80'ini tamamlar.
2. **粗粒度随机搜索。**Utilisation Wide Range, प्रयोग 2050 次──利用早停迅速终止差の訓練──
3. **分析结果。**什么超参数与性能相关?
4. **精细搜索。**Küçük bir alanın içinde, Bayes'in optimize edilmesi veya hedefli bir şekilde aramak için 50 100 kez deneyin.
5. En iyi süper parametre kullanın.**在全部训练数据上重新训练**- Evet.

### 整合交叉验证(Kruç Değerlendirme Entegreliği)

Tek kez test bölümü üzerinde ayarlı süper parametre var risk, en iyi süper parametre bu test için uygun olabilir.

- **外层循环**(evaluation): verileri eğitim ve test bölümüne ayırır, rapor önyargısızdır.
- **内层循环**(调参):将训练加验证 bölümünü daha sonra eğitim ve验证 olarak ayırarak, en iyi süperparametrleri arayın.

```mermaid
flowchart TD
    D[完整数据集] --> O1[外层第 1 折：测试]
    D --> O2[外层第 2 折：测试]
    D --> O3[外层第 3 折：测试]
    D --> O4[外层第 4 折：测试]
    D --> O5[外层第 5 折：测试]

    O1 --> I1[在其余数据上进行内层 5 折交叉验证]
    I1 --> T1[第 1 折的最佳超参数]
    T1 --> E1[在外层测试第 1 折上评估]

    O2 --> I2[在其余数据上进行内层 5 折交叉验证]
    I2 --> T2[第 2 折的最佳超参数]
    T2 --> E2[在外层测试第 2 折上评估]
```

Her dış katman kendi en iyi süperparametreyi arıyor. Dış katman puanları, genelleşme yeteneğinin önyargısız bir tahminidir.

Kullanımlı:

```python
from sklearn.model_selection import cross_val_score, GridSearchCV
from sklearn.ensemble import GradientBoostingRegressor

inner_cv = GridSearchCV(
    GradientBoostingRegressor(),
    param_grid={
        "learning_rate": [0.01, 0.05, 0.1],
        "max_depth": [2, 3, 5],
        "n_estimators": [50, 100, 200],
    },
    cv=5,
    scoring="neg_mean_squared_error",
)

outer_scores = cross_val_score(
    inner_cv, X, y, cv=5, scoring="neg_mean_squared_error"
)

print(f"Nested CV MSE: {-outer_scores.mean():.4f} +/- {outer_scores.std():.4f}")
```

Bu şekilde yapma maliyeti yüksek:5 个外层折 x 5 个内层折 x 27 个网格点 = 675 个模型适合, ancak güvenilir bir performans tahminini elde edebilir.

### 实践建议 (Praktik tavsiyeler)

**从学习率开始。**Düzsellik tabanlı bir yöntem için, her zaman en önemli süperparametridir. Kötü öğrenme oranı diğer faktörlerin anlamını kaybedeceğini gösterir.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**0.001 ile 0.01 arasındaki fark ve 0.1 ile 1.0 arasındaki fark aynı derecede önemlidir.

**使用早停代替调整 n_estimators。**Yükseltme ve sinir ağları için, n_estimator veya eğitim döngüsünün sayısı daha büyüktür, ne zaman durması önceden karar verilir.

**预算分配。**%60'lık düzenleme bütçesini en önemli iki süperparametre, kalan %40'ını diğer parametrelere kullanmak.

**尺度很重要。**Bu tür değerleri kullanmak için, sayısal ölçüler üzerinde arama yapmayın.

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**Herhangi bir arama yaparak, deney sayısı en az 2 katı bir süperparamantal sayısına sahip olur. Örneğin 6 süperparamantal en az 12 kez.

```figure
k-fold-cv
```

## 动手实现(Build It)

### 第 1 步: from零实现网格搜索(Grid Search from Scratch)

`code/tuning.py`İç kod sıfırdan net arama, rastlantı arama ve basit bir Bayes Optimizer gerçekleştirir.

```python
def grid_search(model_fn, param_grid, X_train, y_train, X_val, y_val):
    keys = list(param_grid.keys())
    values = list(param_grid.values())
    best_score = -float("inf")
    best_params = None
    n_evals = 0

    for combo in itertools.product(*values):
        params = dict(zip(keys, combo))
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)
        n_evals += 1

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_evals
```

### 第 2 步: From零实现随机搜索(Random Search from Scratch)

```python
def random_search(model_fn, param_distributions, X_train, y_train,
                  X_val, y_val, n_iter=50, seed=42):
    rng = np.random.RandomState(seed)
    best_score = -float("inf")
    best_params = None

    for _ in range(n_iter):
        params = {k: sample(v, rng) for k, v in param_distributions.items()}
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_iter
```

### 第 3 步:简化版贝叶斯优化(Bayesian Optimization, Simplified)

Kütle düşüncesi: Gözlem için 超参数、得分 DATA için uygun yükseklik süreci, yeniden toplama işlevi tarafından bir sonraki arama konumunu belirlemek için.

```python
class SimpleBayesianOptimizer:
    def __init__(self, search_space, n_initial=5):
        self.search_space = search_space
        self.n_initial = n_initial
        self.X_observed = []
        self.y_observed = []

    def _kernel(self, x1, x2, length_scale=1.0):
        dists = np.sum((x1[:, None, :] - x2[None, :, :]) ** 2, axis=2)
        return np.exp(-0.5 * dists / length_scale ** 2)

    def _fit_gp(self, X_new):
        X_obs = np.array(self.X_observed)
        y_obs = np.array(self.y_observed)
        y_mean = y_obs.mean()
        y_centered = y_obs - y_mean

        K = self._kernel(X_obs, X_obs) + 1e-4 * np.eye(len(X_obs))
        K_star = self._kernel(X_new, X_obs)

        L = np.linalg.cholesky(K)
        alpha = np.linalg.solve(L.T, np.linalg.solve(L, y_centered))
        mu = K_star @ alpha + y_mean

        v = np.linalg.solve(L, K_star.T)
        var = 1.0 - np.sum(v ** 2, axis=0)
        var = np.maximum(var, 1e-6)

        return mu, var

    def _expected_improvement(self, mu, var, best_y):
        sigma = np.sqrt(var)
        z = (mu - best_y) / (sigma + 1e-10)
        ei = sigma * (z * norm_cdf(z) + norm_pdf(z))
        return ei

    def suggest(self):
        if len(self.X_observed) < self.n_initial:
            return sample_random(self.search_space)

        candidates = [sample_random(self.search_space) for _ in range(500)]
        X_cand = np.array([to_vector(c) for c in candidates])
        mu, var = self._fit_gp(X_cand)
        ei = self._expected_improvement(mu, var, max(self.y_observed))
        return candidates[np.argmax(ei)]

    def observe(self, params, score):
        self.X_observed.append(to_vector(params))
        self.y_observed.append(score)
```

Yüksek veya belirsiz puanlar yüksek. İlk çoğunluk belirsiz noktaları yüksek, optimizasyon cihazı bu nedenle araştırılır; son dönem ise en iyi hedef alanlara odaklanır.

### 第 4 步:Bütün yöntemleri karşılaştırın

Burada bir basitleştirilmiş paketlemeci kullanılır, doğrudan hedef işleviyle her optimizeryi düzenler, bu nedenle API yukarıdaki model tabanlı uygulamalardan farklıdır:

```python
def synthetic_objective(params):
    lr = params["learning_rate"]
    depth = params["max_depth"]
    return -(np.log10(lr) + 2) ** 2 - (depth - 4) ** 2 + 10

param_grid = {
    "learning_rate": [0.001, 0.01, 0.1, 1.0],
    "max_depth": [2, 3, 4, 5, 6, 7, 8],
}

grid_best = None
grid_score = -float("inf")
grid_history = []
for combo in itertools.product(*param_grid.values()):
    params = dict(zip(param_grid.keys(), combo))
    score = synthetic_objective(params)
    grid_history.append((params, score))
    if score > grid_score:
        grid_score = score
        grid_best = params

param_dist = {
    "learning_rate": ("log_float", 0.001, 1.0),
    "max_depth": ("int", 2, 8),
}

rand_best = None
rand_score = -float("inf")
rand_history = []
rng = np.random.RandomState(42)
for _ in range(28):
    params = {k: sample(v, rng) for k, v in param_dist.items()}
    score = synthetic_objective(params)
    rand_history.append((params, score))
    if score > rand_score:
        rand_score = score
        rand_best = params

optimizer = SimpleBayesianOptimizer(param_dist, n_initial=5)
bayes_history = []
for _ in range(28):
    params = optimizer.suggest()
    score = synthetic_objective(params)
    optimizer.observe(params, score)
    bayes_history.append((params, score))
bayes_score = max(s for _, s in bayes_history)

print(f"{'Method':<20} {'Best Score':>12} {'Evaluations':>12}")
print("-" * 50)
print(f"{'Grid Search':<20} {grid_score:>12.4f} {len(grid_history):>12}")
print(f"{'Random Search':<20} {rand_score:>12.4f} {len(rand_history):>12}")
print(f"{'Bayesian Opt':<20} {bayes_score:>12.4f} {len(bayes_history):>12}")
```

Aynı bütçe altında, Bayes optimizasyonu genellikle en iyi puanları en hızlı bulur, çünkü belirgin bir farkta olan bölgesel harcama değerlendirmesine sahip değildir.

## 实际应用(Use It)

### Optuna 实践(Praktikte Optuna)

                                                                                                                                                                                                                                                              

```python
import optuna

def objective(trial):
    lr = trial.suggest_float("learning_rate", 1e-4, 1e-1, log=True)
    n_est = trial.suggest_int("n_estimators", 50, 500)
    max_depth = trial.suggest_int("max_depth", 2, 10)

    model = GradientBoostingRegressor(
        learning_rate=lr,
        n_estimators=n_est,
        max_depth=max_depth,
    )
    model.fit(X_train, y_train)
    return mean_squared_error(y_val, model.predict(X_val))

study = optuna.create_study(direction="minimize")
study.optimize(objective, n_trials=100)

print(f"Best params: {study.best_params}")
print(f"Best MSE: {study.best_value:.4f}")
```

Optuna'nın anahtar fonksiyonu:
- `suggest_float(..., log=True)`Öğrenme oranı ve normalleşme gibi sayısal ölçülerde arama parametrelerine uygun olarak kullanılır
- `suggest_int`Bütün sayılar için
- `suggest_categorical`İle ayrılı seçim için
- İçeri girdi MedianPruner,提前停止表现差的试验
- `study.trials_dataframe()`Analisis için kullanılır

### 使用 Optuna 剪枝(Kürtme ile Optuna)

剪枝提前停止希望不大试验,省大量计算──使用模式如下:

```python
import optuna
from sklearn.model_selection import cross_val_score

def objective(trial):
    params = {
        "learning_rate": trial.suggest_float("lr", 1e-4, 0.5, log=True),
        "max_depth": trial.suggest_int("max_depth", 2, 10),
        "n_estimators": trial.suggest_int("n_estimators", 50, 500),
        "subsample": trial.suggest_float("subsample", 0.5, 1.0),
    }

    model = GradientBoostingRegressor(**params)
    scores = cross_val_score(model, X_train, y_train, cv=3,
                             scoring="neg_mean_squared_error")
    mean_score = -scores.mean()

    trial.report(mean_score, step=0)
    if trial.should_prune():
        raise optuna.TrialPruned()

    return mean_score

pruner = optuna.pruners.MedianPruner(n_startup_trials=10, n_warmup_steps=5)
study = optuna.create_study(direction="minimize", pruner=pruner)
study.optimize(objective, n_trials=200)
```

Bir deneyin orta değeri aynı aşamada tamamlanmış tüm deneylerin orta değeri ile farklıysa,`MedianPruner`Kes şunu. Çekmek lazım.`trial.report()`報告中指标,再调用 `trial.should_prune()`检查是否应停止试验──`n_startup_trials=10`                                                                                                                                                                                                                                                              

### sklearn 内置调优器(sklearn'ın İçeri Yapılmış Tunerleri)

Hızlı deney yap, öğren  sağ `GridSearchCV`- Evet.`RandomizedSearchCV`和 `HalvingRandomSearchCV`- ...

```python
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform, randint

param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),
    "max_depth": randint(2, 10),
    "n_estimators": randint(50, 500),
}

search = RandomizedSearchCV(
    GradientBoostingRegressor(),
    param_dist,
    n_iter=100,
    cv=5,
    scoring="neg_mean_squared_error",
    random_state=42,
    n_jobs=-1,
)
search.fit(X_train, y_train)
print(f"Best params: {search.best_params_}")
print(f"Best CV MSE: {-search.best_score_:.4f}")
```

Öğrenme oranı ve eğitim kullanımını düzenlemesi`loguniform`,整数超参数使用 `randint`- Evet.`n_jobs=-1`标志会在所有CPU 核心上并行运行──

### 超参数调优的常见错误 (Hipperparameter Tuning'de yaygın hatalar)

**预处理造成数据泄漏。**Eğer verileşme işleminden önce tam bir veri kümesi ile uyumlu bir küçültücü kullanılırsa, verileşme işleminin bilgileri eğitimde sızar.`Pipeline`Sadece antrenman için uygun olmasını sağlayın.

**对验证集过拟合。** binlerce deney yapmak aslında testleme kitlesinde eğitimle eşittir.

**搜索范围太窄。**Eğer en iyi değer arama alanının sınırında düşerse, arama geniş değil, en iyi değer sınır dışında olabilir.

**忽略交互效应。**Yükselmekte olan öğrenme oranı ve tahminci sayısı arasında güçlü bir ilişki vardır.

**迭代模型不使用早停。**                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. Aynı bütçe ile, örneğin 50 kez değerlendirme, internet arama ve rastgele arama, kendi başlarına en iyi puanları karşılaştırmak.

2. Hiperbandı gerçekleştirmek için sıfırdan başlayarak, 81 adet antrenman başlatıldı, her antrenman 1 tur, her antrenman en iyi 1/3'i tutuldu ve bütçeyi üç katına kadar arttırdı.

3. 11. Sınıfı seviyesinin yükseltilmesi, öğrenme oranı düzenleyicisine katılmaya yardımcı olur mu?

4. Optuna kullanmak için gerçek veri kümesine düzenleme RandomForestClassifier, örneğin sklearn'ın meme kanseri verileri kümesi.`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要──与本课的重要性排序一致吗?

5.                                                                                                                                                                                                                                                               

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 超参数（Hyperparameter） | “你选择的设置” | 训练前设定、控制学习过程的值，不从数据中学习 |
| 网格搜索（Grid Search） | “尝试所有组合” | 穷尽指定参数网格，成本呈指数增长 |
| 随机搜索（Random Search） | “随机采样就行” | 从分布采样超参数，比网格搜索更好地覆盖重要维度 |
| 贝叶斯优化（Bayesian Optimization） | “智能搜索” | 用目标函数的代理模型决定下一次评估位置，平衡探索与利用 |
| 代理模型（Surrogate Model） | “低成本近似” | 根据已有评估近似昂贵目标函数的模型，通常是高斯过程 |
| 采集函数（Acquisition Function） | “下一步看哪里” | 平衡期望改进与不确定性，为候选点评分；常用 EI 和 UCB |
| 早停（Early Stopping） | “别再浪费时间” | 验证性能停止改善时提前终止训练 |
| Hyperband | “配置的淘汰赛” | 自适应资源分配：让许多配置以小预算开始，保留最佳配置并增加预算 |
| 学习率调度器（Learning Rate Scheduler） | “训练中改变 lr” | 在训练期间调整学习率以改善收敛的函数 |

## 延伸阅读(Daha Fazla Okumak)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): kanıt随机搜索胜过网格搜索的论文
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944): Face towards machine learning'ın gelişimini
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html):Hyperband 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902): Optuna 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html)Hangi 超参数 önemlidir ?
