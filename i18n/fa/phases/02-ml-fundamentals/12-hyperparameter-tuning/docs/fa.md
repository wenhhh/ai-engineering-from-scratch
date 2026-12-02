# 超参数调优(Hyperparameter Tuning)

> 超参数 در دوران تمرین شروع می شود.

**Type:** Build
**Language:**پیتون
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## 学习目标 (هدف های یادگیری)

- از صفر实现网格搜索(شبکه جستجو) 随机搜索(random Search) و贝叶斯优化(Bayesian Optimization) ، مقایسه آنها با بهره وری نمونه
- توضیح وقتی مقدار موثر از فرقه فوق العاده پایین تر باشد، جستجو به صورت همزمان چرا بهتر از جستجو در شبکه است
- استفاده از مدل代理 (بایدار) و عملکرد اکتشاف (بایدار)
-  طراحی فوق العاده است که از طریق مناسب انتقال تایید اجتناب از تایید مجموعه بیش از حد مناسب

## 问题(مشکل)

مدل ارتقاء درجه شما شامل میزان یادگیری، تعداد درختان، حداکثر عمق، حداقل نمونه های هر نقطه ی برگ، نسبت نمونه گیری و نسبت نمونه گیری در رده ها، شش ابر پارامتر است.$5^6 = 15{,}625$种组合―― هر تمرین 10 ثانیه طول می کشد، تمام تلاش ها 43 ساعت زمان محاسبه می کند――

网格 جستجو به طور مستقیم ترین روش است، اما بدترین روش بعد از گسترش مقیاس است. به عنوان جستجو با استفاده از کمتر محاسبه نتایج بهتری را به دست آورد، بیلیز بهینه سازی می تواند با یادگیری نتایج ارزیابی گذشته را بهبود بخشد.

## 核心概念 (تصوری)

### 参数与超参数(پاراست ها در مقابل هیپر پارامتر ها)

参数(پارامتر) در تمرین یاد گرفته می شود، به عنوان مثال وزن٬偏置 و تقسیم  ارزش٬超参数

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(سرچ شبکه)

网格搜索评估指定取值的每种组合――它尽尽所有情况,易懂,但开销随超参数数数呈指数增长而而

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格搜索 یک نقص اساسی دارد: اگر یک فراینده مهم باشد، دیگری مهم نیست، اکثر ارزیابی ها ضایع شده است.

### 随机搜索(سررسی تصادفی)

هرچه در جستجوی توزیع از نماد ابر پارامتر استفاده شود، نه از استفاده از شبکه. در همین بودجه 9 بار ارزیابی، هر ابر پارامتر می تواند 9 ارزش متفاوت داشته باشد.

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

随机搜索胜过网格搜索的原因(برگستر与班基奥,2012):

- 超参数 معمولا دارای ابعاد موثر پایین تر است. برای یک مشکل مشخص، معمولاً تنها 1  2 超参数 واقعاً مهم هستند.
- 网格搜索在不重要维度上浪费评估──
- در زیر همان بودجه، هرچه بیشتر جستجو می شود، ابعاد مهم را پوشش می دهد.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 贝叶斯优化(بایسی بهینه سازی)

随机搜索忽略结果──它不会学到高学习率导致发散,也不会学到深度3 持续优于深度10──贝叶斯优化利用过去的评估决定下一步在哪里搜索──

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

دو بخش کلیدی:

**代理模型（Surrogate Model）：** ارزیابی مدل هزینه پایین، معمولاً فرآیند高斯 (Gaussian Process) است که به عنوان یک تابع هدف گران قیمت استفاده می شود.

**采集函数（Acquisition Function）：**平衡利用(استفاده، در جستجوی نزدیک به نقطه خوب شناخته شده) و探索(Exploration, در جستجوی منطقه بی ثباتی) ، تصمیم گیری در مورد موقعیت ارزیابی بعدی.

- **期望改进（Expected Improvement，EI）：** توقع این نقطه نسبت به بهترین نتیجه فعلی چقدر بهتر می شود؟
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性―― UCB بالاتر اظهار کرد که این نقطه امیدوار است یا هنوز به طور کامل کشف نشده است――
- **改进概率（Probability of Improvement，PI）：**احتمال بهترین نتیجه ای که این نقطه از نتایج فعلی بالاتر است چقدر است؟

بهینه سازی بیلیز معمولاً فقط به دنبال جستجوی تصادفی 1/2 تا 1/5 از موارد ارزیابی می شود، تا بتواند ابر پارامتر بهتری پیدا کند.

### 早停 (پسران توقف)

نه هر تمرین باید تکمیل شود. اگر یک تخصیص بعد از 10 دور به وضوح عملکرد بد داشته باشد، آن را متوقف کنید و به تلاش برای تخصیص های دیگر ادامه دهید.

策略 شامل:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：**نتایج متوسط یک آزمایش متفاوت از نتایج کامل آزمایش در مرحله مشابه در میانگین زمانی متوقف می شود
- **Hyperband：**به بسیاری از منابع اختصاصی بودجه کوچک، به تدریج افزایش بودجه بهترین منابع

هیپر باند به خصوص موثر است. این اجازه می دهد تا 81 نوع از تنظیمات هر تمرین یک دور، حفظ بهترین سه تا، به آنها 3 دور بودجه، دوباره حفظ بهترین سه تا، به این نوع توصیه می کند. با اجازه دادن به تمام تنظیمات با استفاده از بودجه کامل، سرعت تنظیمات خوب را 1050 برابر پیدا کنید.

### 学习率调度器(تفصیلات برنامه ریزی نرخ یادگیری)

نرخ یادگیری تقریبا همیشه مهمترین فراینده است.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (مهمیت هایپر پارامتر)

همه ابر پارامترها به همان اندازه مهم نیستند. مطالعات مربوط به جنگل های随机 (Probst, 2019) و ارتقاء درجه نشان می دهد که قوانین متفقانه:

**高重要性：**
- 學习率 (始终首先调整)
- 估计器数 / 训练轮数(使用早停代替调参)
- قدرت عادی

**中等重要性：**
- حداکثر عمق / 层数
- هرکدام از نمونه ها / 权重衰减 (نقصان وزن)
-                                                                                                                                                                                                                                                               

**低重要性：**
- بزرگترین ویژگی ها (برای جنگل های طبیعی)
- 具体激活函数的选择
- 批大小(在合理范围内)

اول تغییر مهم، باقی مانده حفظ默认值

### 实践策略 (استراتژی عملی)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**آنها توسط تمرین کنندگان با تجربه انتخاب می شوند، معمولاً 80٪ از اهداف را به دست آورده اند.
2. **粗粒度随机搜索。**استفاده گسترده, تجربی 2050 دفعات.
3. **分析结果。** کدام ابر پارامترها با عملکرد مرتبط هستند؟ 
4. **精细搜索。**در فضای کوچک تر انجام بهینه سازی بیلیز یا جستجوی تصادفی هدفمند، آزمایش 50100 بار
5. استفاده از بهترین فوق العاده را پیدا کنید**在全部训练数据上重新训练**

### 整合交叉验证(تولید های متقابل)

در یک آزمایش جداسازی بالا، بهترین فوق لیمانده ممکن است برای این آزمایش انعطاف پذیر باشد.

- **外层循环**( ارزیابی): داده ها را به بخش آموزش و آزمایش و بخش آزمون تقسیم می کند، گزارش بدون عملکرد تعصب
- **内层循环**(调参):将训练加验证部分进一步分为训练与验证,寻找最佳超参数──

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

هر طبقه ی بیرونی به طور مستقل به دنبال بهترین فرایاندارهای خود است.

استفاده از گلوله:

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

این کار هزینه بالایی دارد: 5 个外层折折 x 5 个内层折 x 27 个网格点 = 675 个模型适合, اما می تواند یک ارزیابی قابل اعتماد عملکرد را بدست آورد.

### 实践建议 (نتیجه های عملی)

**从学习率开始。**برای روش مبتنی بر درجه، همیشه مهمترین فراینده است. نرخ یادگیری بد باعث می شود که سایر عوامل از معنی خود محروم شوند.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**تفاوت بین 0.001 و 0.01 و بین 0.1 و 1.0 به همان اندازه مهم است.

**使用早停代替调整 n_estimators。**برای ارتقاء و شبکه های عصبی، تعداد n_estimators یا دوره های تمرین بزرگتر قرار می گیرد، از قبل متوقف شود تصمیم گیری در مورد توقف.

**预算分配。**استفاده از ۶۰ درصد از بودجه تنظیم برای دو ابر پارامتر مهم، و استفاده از ۴۰ درصد باقیمانده برای پارامتر های دیگر توضیح می دهد.

**尺度很重要。**در مورد اندازه گیری های متعدد، مقدار زیادی را جستجو نکنید.

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**با استفاده از جستجوی随机، تعداد آزمایش حداقل دو برابر تعداد فوق العاده است، به عنوان مثال 6 فوق العاده است حداقل آزمایش 12 بار.

```figure
k-fold-cv
```

## 动手实现(بنیادش کنید)

### 第 1 步: از零实现网格搜索(شبکه جستجو از ابتدا)

`code/tuning.py`کد در میان از صفر به دنبال جستجو در شبکه و یک بهینه سازی ساده بیلیز است.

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

### 第2 步: از零实现随机搜索(رادوم جستجو از ابتدا)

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

### 第3 步:简化版贝叶斯优化(بایسی بهینه سازی، ساده)

ایده اصلی این است که: برای مشاهده 超参数、得分 داده ها برای فرآیند مناسب، دوباره از طریق عملکرد جمع آوری تصمیم گیری بعدی جستجو موقعیت.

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

高斯过程(GP) مدل代理 در هر نقطه کاندید ارائه دو اطلاعات: پیش بینی امتیاز ((mu) و عدم اطمینان ((var)   امید به بهبود تعادل دو, ترجیح پیش بینی امتیاز بالا یا عدم اطمینان بالا نقطه.

### 第4 步: تمام روش ها را مقایسه کنید

در یک هدف ترکیب سه روش را در حال اجرا است و در اینجا با استفاده از یک بسته بندی ساده، به طور مستقیم با عملکرد هدف، هر بهینه سازی را调用 می کند، بنابراین API با اجرای مبتنی بر مدل بالا متفاوت است:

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

در زیر همان بودجه، بهینه سازی بیلیز معمولاً بهترین امتیاز را سریعتر پیدا می کند، زیرا در بخش های مشخصی از هزینه های منطقه ای ارزیابی نمی شود.

## 实际应用(استفاده کنید)

### اوپتونا 实践(اوپتونا در عمل)

                                                                                                                                                                                                                                                              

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

ویژگی های کلیدی Optuna:
- `suggest_float(..., log=True)`برای تطابق با پارامترهای جستجو در مقیاس های متعدد مانند نرخ یادگیری و اصلاح
- `suggest_int`با استفاده از تمام اعداد
- `suggest_categorical`برای انتخاب جدا
- داخلی در میانگین رانر,提前停止表现差的试验
- `study.trials_dataframe()`برای تحلیل

### استفاده از آپتونا 剪枝(اپتونا با برش)

剪枝提前停止希望不大试验,省大量计算―― استفاده از این مدل به عنوان زیر است:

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

اگر میانگین یک آزمایش از میانگین تمام آزمایش های انجام شده در همان مرحله متفاوت باشد،`MedianPruner`تا وقتي که تمومش کرد بايد برش داد`trial.report()` گزارش میانگین شاخص، دوباره استفاده`trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` اطمینان حاصل کنید که حداقل 10 بار آزمایش کامل پس از پایان کامل شروع به برش شود.

### sklearn 内置调优器(sklearn's بلاتون های داخلی)

برای تجربه سریع،تعلم  ارائه `GridSearchCV``RandomizedSearchCV`و`HalvingRandomSearchCV`:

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

نرخ یادگیری و استفاده از دانش آموز`loguniform`,整数超参数 استفاده `randint``n_jobs=-1`标志会在所有CPU 核心上并行运行――

### 超参数调优的常见错误(خطای رایج در تنظیم های هایپرمتر)

**预处理造成数据泄漏。**اگر در آزمون交叉 با استفاده از مجموعه داده های کامل در حال حاضر، اطلاعات آزمون شکافت به آموزش نفوذ می کند.`Pipeline`، مطمئن شو که فقط در تمرینات مناسب باشه

**对验证集过拟合。**۰۰۰ آزمایش در واقع به تمرین در مجموعه آزمایشات معادل است. ️ ارزیابی نهایی عملکرد باید با استفاده از آزمایش های پیوند شده، یا تنها در یک مجموعه آزمایشی که در طول دوره ی ترمیم با آن ها تماس نداشته باشد، انجام شود.

**搜索范围太窄。**اگر بهترین ارزش در مرز فضای جستجو قرار گیرد، نشان دهید که جستجو به اندازه کافی گسترده نیست، بهترین ارزش ممکن است در خارج از محدوده باشد.

**忽略交互效应。**در ارتقاء، نرخ یادگیری و تعداد دستگاه های ارزیابی ارتباط قوی دارد. نرخ یادگیری پایین به دستگاه های ارزیابی بیشتری نیاز دارد.

**迭代模型不使用早停。**برای ارتقاء درجه و شبکه های عصبی، به عنوان یک مقدار بالاتر از اندازه گیری یا تعداد چرخ های آموزشی، استفاده مجدد از آن به طور زودرس متوقف می شود.

## تمرینات

1. با بودجه ی مشابه، به عنوان مثال 50 بار ارزیابی، انجام جستجو در شبکه و جستجو در حال انجام، مقایسه بهترین امتیاز های یافت شده توسط هر یک از آنها.

2. از صفر به دست آوردن هیپر باند. از 81 نوع تعویض شروع می شود، هر نوع تعویض 1 دور، هر دور بهترین 1/3 را حفظ می کند و بودجه خود را به سه برابر افزایش می دهد.

3. آیا افزایش درجه ی کلاس 11 در مقایسه با نرخ ثابت یادگیری مفید است؟

4. استفاده از Optuna در واقع در مجموعه داده ها تنظیم RandomForestClassifier، به عنوان مثال در فروشگاه`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要── آیا با اهمیت این کلاس هماهنگ است؟

5. 实现 یک تابع ساده جمع آوری ((توقع بهبود) ، نشان دادن کشف و استفاده، نقشه متوسط و نامطمئن بودن مدل نماینده، و نشان دادن موقعیت ارزیابی بعدی انتخاب EI 👇

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): اثبات随机搜索胜过网格搜索的论文
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944):به سمت یادگیری ماشین اصلاح بیلیس
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html): هیپر باند 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902): اوپتونا 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): چه فراترامر مهم هستند
