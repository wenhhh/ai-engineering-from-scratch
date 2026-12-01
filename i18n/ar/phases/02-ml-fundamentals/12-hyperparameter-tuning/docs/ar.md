# 超参数调优(تأثيرات المعدل المضطربة)

> العوامل الفائقة هي الدوران في التدريبات التي تبدأ قبل التنظيم.

**Type:** Build
**Language:**بايثون
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## 學习目標 (تعليم أهداف)

- من صفر实现网格搜索(شبكة البحث) 随机搜索(Random Search) و贝叶斯优化(Bayesian Optimization) ، مقارنة كفاءة النموذج
- 解释 عندما تكون الدرجة الفعالة للعاملات فوق المعدل أقل ، فان بحث السرعة أفضل من بحث الشبكة
- استخدام النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النموذج النم النموذج النموذج النموذج النموذج النموذج النموذج النم النموذج النموذج النم النموذج النموذج النم النموذج النموم النموذج النم النموذج النموم النموذج النم النم النموذج النم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم النموم الن
- تصميم المعايير الفائقة، من خلال التحقق الملائمة للتحقق من عدم الملاءمة المبالغة في تجميع التحقق

## مشكلة (المشكلة)

نموذج التطوير التدريجي يتضمن معدل التعلم  عدد الأشجار  أعلى عمق  الحد الأدنى من النماذج في كل نقطة للورقة  نسبة الاختبار والتنسيق في الصفوف  هناك ستة عناصر فائقة  إذا كان لكل منها 5 قيمة معقولة $5^6 = 15{,}625$كل تدريب يستغرق 10 ثوانٍ، كل محاولة تستغرق 43 ساعة

格搜索是最直观的方法,但也是最差的方法后扩大规模――随着搜索使用更少的计算获得更好的结果,贝叶斯优化则通过学习过去的评估结果进一步改进――知道该选择哪些策略、哪些超参数是真正重要的,可以省下几天被浪费的GPU 时间――

## 核心概念 (المفهوم)

### 参数与超参数(المعلمات مقابل المعلمات)

参数(参数) في التدريب تعلمت، على سبيل المثال الوزن، التركيز والانقسام 值──超参数(Hyperparameters) في التدريب البدء قبل وضع، التحكم في كيفية التعلم.

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(بحث الشبكة)

网格搜索评估指定取值的每种组合──它穷尽一切情况,易懂,但开销随超参数数数量呈指数增长──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格搜索有一个缺陷: إذا كان أحد العناصر الفائقة مهمة، والآخر غير مهم، فإن معظم التقييمات ضاعت.

### 随机搜索(بحث عشوائي)

في نفس الميزانية التميزية 9 مرات، يمكن لكل عنصر فائق الحصول على 9 قيمة مختلفة.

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

随机搜索胜过网格搜索的原因(برغسترة 与 بنغيو,2012):

- عادة ما يكون للعديد من العناصر الفائقة درجة فعالة أقل. بالنسبة للمشكلة المحددة، عادة ما يكون هناك 12 فقط من العناصر الفائقة.
- 网格搜索在不重要维度上浪费评估──
- تحت نفس الميزانية، يمكن أن تغطي البحث بشكل أكثر كثافة الدرجات المهمة.
- في تجربة عشوائية 60 مرة، هناك احتمالات 95% للعثور على نقطة تتباين مع أفضل قيمة لا تزيد عن 5٪، على افتراض وجود نقطة كهذه في مساحة البحث.

### 贝叶斯优化(التحسين البايسي)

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

两个关键组成部分:

**代理模型（Surrogate Model）：**评估低成本模型, عادةً高斯过程 (عملية غوسيان) ، تستخدم على غرار وظيفة الهدف الثمينة.

**采集函数（Acquisition Function）：**平衡利用(استغلال، في البحث عن نقطة جيدة معروفة بالقرب من) مع بحث(التنقيب، في البحث عن منطقة غير مؤكدة) ، تحديد الموقف التقييم التالي.

- **期望改进（Expected Improvement，EI）：** توقع هذا النقطة مقارنة مع أفضل النتائج الحالية يمكن تحسينها؟
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──高的UCB表示该点有希望,或尚未充分探索──
- **改进概率（Probability of Improvement，PI）：**ما هو احتمالية أفضل النتائج الحالية؟

عادة ما يتطلب تحسين البايس فقط البحث العادي من 1/2 إلى 1/5 من أوقات التقييم، حتى يتمكن من العثور على أفضل العوامل الفائقة، مقارنة مع النموذج الحقيقي التدريب، يمكن تجاهل تكلفة النموذج الملائم للوكيل.

### 早停 ((إيقاف مبكر)

ليس كل تدريب يحتاج إلى الانتهاء. إذا كان هناك إعدادات تظهر بشكل واضح بعد 10 جولات، توقف عن ذلك ومواصلة محاولة إعدادات أخرى.

策略包括:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：**الاختبار المتوسط لبعض التجارب مختلف عن الاختبار المنتهي عند وقف الاختبار في نفس الخطوة
- **Hyperband：**تخصيص الميزانية الصغيرة للكثير من المخصصات، وزيادة الميزانية المخصصة بشكل تدريجي

الـ "هايبر باند" 尤其有效── فإنه يسمح لـ 81 نوع من التكوينات بتدريبات دورة واحدة، والحفاظ على أفضل ثلاثة أضعاف، وإعطائهم 3 دورات ميزانية، والحفاظ على أفضل ثلاثة أضعاف، وفقا لهذا النوع من التوصيات.

### 学习率调度器(مخططات معدلات التعلم)

معدل التعلم هو دائماً أهم العوامل العالية.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (أهمية المعلمات المتطرفة)

ليس كل العناصر العالية هي ذات الأهمية.

**高重要性：**
- 學习率 ((始终首先调整)
- قدر آلات / 訓練轮数(使用早停代替调参)
- قوة العادة

**中等重要性：**
- أعلى أعمق / 层数
- كل أقل نموذج / 权重衰减 (نقصان الوزن)
- نسبة

**低重要性：**
- أعظم خصائص (من أجل الغابة)
- 具体激活函数的选择
- 批大小(在合理范围内)

أولاً، والباقي يحتفظ بقيمة الاعتبار.

### 实践策略(استراتيجية عملية)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**يتم اختيارها من قبل ممارسين ذوي الخبرة، وعادة ما يتمكنوا من تحقيق 80% من الهدف.
2. **粗粒度随机搜索。**استخدام واسع النطاق، تجربة 2050 مرات.
3. **分析结果。**ما هي العوامل العالية المتعلقة بالقدرة على البحث؟
4. **精细搜索。**في مساحة ضئيلة من بعد إجراء تحسين البيليس أو البحث العشوائي المستهدف، تجربة 50100 مرة
5. استخدم أفضل المعايير**在全部训练数据上重新训练**.

### 整合交叉验证(تكامل التحقق المتقاطع)

في التجربة الوحيدة التقسيم على المعدل الخارجي وجود风险، أفضل المعدل الخارجي المحتمل لالتجربة المعدل.

- **外层循环**(تقييم): سيتم تقسيم البيانات إلى قسم التدريب والتحقق والجزء التقييم، والتي لا تملك أداءً غير محتملاً.
- **内层循环**(调参): سيتم تقسيم جزء التدريب على التدريب والتدريب على التدريب، والبحث عن أفضل المعايير.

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

كل طبقة خارجية تتعكس بشكل مستقل بحثا عن أفضل المعايير الفائقة لها.

استخدام:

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

هذا هو التكلفة العالية: 5  فوكس خارجي x 5  فوكس داخلي x 27  شبكة = 675 مرات النموذج مناسب، ولكن يمكن الحصول على تقديرات موثوقة للأداء.

### 实践建议 (نصائح عملية)

**从学习率开始。**بالنسبة إلى الطريقة القائمة على التدريج، فإنه دائماً هو العنصر الأكثر أهمية.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**الفرق بين 0.001 و 0.01 و 0.1 و 1.0 هو أمر مهم بنفس القدر.

**使用早停代替调整 n_estimators。**بالنسبة للترقية والشبكات العصبية، سيتم وضع عدد من التقديرات أو دورات التدريب أكبر، من قبل التوقف المبكر لتحديد متى يتوقف.

**预算分配。**استخدام 60% من ميزانية التعديل للانتقال إلى العنصرين الأكثر أهمية، والباقي 40% للانتقال إلى العنصرين الآخرين.

**尺度很重要。**لا تستخدم دائماً معدل التعلم. دع النشر يتناسب مع النموذج.

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**باستخدام البحث المزمن، عدد المحاولات على الأقل 2 مرات من عدد العناصر الفائقة، على سبيل المثال 6 العناصر الفائقة على الأقل تجربة 12 مرات.

```figure
k-fold-cv
```

## 动手实现(بنيها)

### 第 1 步: من صفر实现网格搜索(البحث في الشبكة من الصفر)

`code/tuning.py`يُمكن أن يُستخدم هذا البرنامج من الصفر لتحقيق البحث على شبكة الإنترنت والبحث المزعج مع محفز البايس البسيط.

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

### 第2 步: من零实现随机搜索(الصدفة البحث من الصفر)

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

### 第3 步:简化版贝叶斯优化(الاعتماد البايسي، مبسط)

الفكرة الأساسية هي: لـ 超参数                                                                                                                                                                                                                                                        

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

高斯过程(GP) النموذج الوكيل في كل نقطة المرشحين توفر معلومات اثنين: توقعات النتيجة المتحركة واللامتأكد والمتوقع تحسين التوازن بينهما، أو تحديات التوقعات المتحركة واللامتأكد عالية أو نقطة عالية.

### 第 4 步: تقارن جميع الأساليب

في نفس الهدف المكونة تعمل ثلاث طرق ومقارنة. هنا باستخدام جهاز تحفيز بسيط، مباشرة باستخدام وظيفة الهدف، لا تدرب على النموذج، لذلك فإن API تختلف عن التنفيذ القائم على النموذج:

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

في نفس الميزانية، تحسين البايس عادة ما يجد أفضل النتيجة بسرعة، لأنه لن يقدر التضخم الإقليمي بشكل واضح.

## 实际应用(استعمل ذلك)

### أوبتونا 实践(أوبتونا في الممارسة)

                                                                                                                                                                                                                                                              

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

أوتونا's Key Function:
- `suggest_float(..., log=True)`يستخدم لتناسب مع العناصر في البحث على مقياس متعدد مثل معدل التعلم والتنظيم
- `suggest_int`باستخدام العنصر الكامل
- `suggest_categorical`تستخدم للاختيار
- إدخال MedianPruner,提前停止表现差的试验
- `study.trials_dataframe()`تستخدم في التحليل

### استخدام أوتونا 剪枝(أوتونا مع القص)

剪枝提前停止希望不大试验,省大量计算── استخدام النموذج على النحو التالي:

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

إذا كانت القيمة الوسطى للاختبار واحد هي أقل من كل الوسط الوسطى للاختبار الذي تم إكماله في نفس الخطوة،`MedianPruner`سأوقفها.`trial.report()`报告中间指标,再调用 `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10`تأكد من وجود 10 مرات على الأقل بعد انتهاء التجربة الكاملة فقط لبدء قطع الأغصان.

### (سكلرن)

لـ تجربة سريعة، تعلم`GridSearchCV`.`RandomizedSearchCV`和 `HalvingRandomSearchCV`:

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

معدل التعلم والتصميم على استخدام المعلم`loguniform`,整数超参数 استخدام `randint`.`n_jobs=-1`سيقوم التشغيل على جميع أساسات المعالجة المركزية

### 超参数调优的常见错误(خطأ شائع في ضبط المعلمات العالية)

**预处理造成数据泄漏。**إذا كان في عملية التحقق قبل استخدام مجموعة بيانات كاملة المعدلة المكثفة، فإن معلومات التحقق من التحقق تتفشأ في التدريب.`Pipeline`, تأكد من أن التدريبات فقط تناسبها

**对验证集过拟合。** القيام بألف تجربة في الواقع يساوي التدريب على مجموعة اختبار ∙ التقييم النهائي للأداء يجب استخدام اختبار معين، أو ترك لوحده في مجموعة اختبارية لم تتواصل خلال المرحلة المختلفة ∙

**搜索范围太窄。**إذا كان أفضل القيمة تقع في الحدود الفضائية للبحث، فان البحث ليس واسع بما فيه الكفاية، فيمكن أن يكون أفضل القيمة خارج النطاق.

**忽略交互效应。**في التطوير، هناك علاقة قوية بين معدل التعلم وعدد المقياسات.

**迭代模型不使用早停。**بالنسبة لتحسين التدرج والشبكات العصبية، فإن عدد الجولات التدريبية أو التقديرات قد يكون أكثر قيمة، لا يزال استخدامها مبكراً.

## 练习(تمارين)

1. في نفس الميزانية الإجمالية، على سبيل المثال 50 مرة تقييم، تشغيل البحث على شبكة الإنترنت والبحث في وقت متأخر، مقارنة أفضل النتائج التي وجدتها.

2. من صفر تحقيق التنظيمات الموسيقية. من 81 قسم من التنظيمات تبدأ كل نوع من التنظيمات 1 دورة، كل دورة تحافظ على أفضل 1/3, وتزداد ميزانيتها إلى ثلاثة أضعاف. مقارنة إجمالي الحسابات الكمية

3. هل من المفيد تحسين درجة التعلم في الصف الحادي عشر مقارنة مع معدل التعلم الثابت؟

4. استخدام Optuna في مجتمع البيانات الحقيقي لتعديل RandomForestClassifier، على سبيل المثال مجتمع البيانات عن سرطان الثدي في السوق.`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要── هل ترتيب أهمية هذا الدراسة يتوافق مع هذا الدراسة؟

5. 实现 a simple采集函数 ((期望改进) ، عرض البحث والاستفادة.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): دليل随机搜索胜过网格搜索的论文
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944): تحسين البيليس في مجال التعلم الآلي
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html):تصفيق المعلومات
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902): Optuna 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): أيّها المُتَعَدّدُ الأهم
