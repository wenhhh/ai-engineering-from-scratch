# 超参数调优(Hyperparameter Tuning)

> 超参数 là vòng quay của việc tập luyện.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现网格搜索(Grid Search) 随机搜索(Random Search) và贝叶斯优化(Bayesian Optimization), so sánh hiệu quả mẫu của chúng
- 解释 khi kích thước hiệu quả của siêu số là thấp hơn, tìm kiếm tự động vì sao tốt hơn tìm kiếm trên mạng
- 使用代理模型(Substitute Model) 和采集函数(Acquisition Function) xây dựng dẫn tìm kiếm của vòng lặp
- 设计超参数调优策略, thông qua giao hợp chứng minh thích hợp tránh quá phù hợp với tập hợp chứng minh

## 问题(Vấn đề)

Mô hình nâng cấp thang của bạn chứa tỷ lệ học, số lượng cây, độ sâu tối đa, số mẫu nhỏ nhất của mỗi nút lá, tỷ lệ mẫu và tỷ lệ mẫu hàng, có sáu siêu tham số. Nếu mỗi cái có 5 giá trị hợp lý, hình có chứa$5^6 = 15{,}625$种组合── mỗi lần tập luyện mất 10 giây, tất cả các thử nghiệm cần 43 giờ tính toán thời gian──

网格 tìm kiếm là phương pháp trực tiếp nhất, nhưng cũng là phương pháp tồi tệ nhất sau khi mở rộng quy mô. Khi tìm kiếm bằng ít tính toán hơn đạt được kết quả tốt hơn, Bayes tối ưu hóa sẽ cải thiện thêm kết quả đánh giá qua học quá khứ.

## 核心概念 (Phái niệm)

### 参数与超参数(Parameters vs Hyperparameters)

参数(Parameters) được học trong tập luyện, ví dụ như trọng lượng, định vị và phân chia  giá trị.

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(Grid Search)

网格搜索评估指定取值的每种组合──它尽尽一切情况, dễ hiểu, nhưng phát hành với số lượng siêu参数呈指数增长──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格 tìm kiếm có một lỗ hổng cơ bản: Nếu một siêu tham số quan trọng, một khác không quan trọng, hầu hết các đánh giá đều lãng phí.

### 随机搜索(Random Search)

随时 tìm kiếm từ phân bố lấy các siêu参数, thay vì sử dụng các mạng. Trong cùng một ngân sách đánh giá 9 lần, mỗi siêu参数 đều có thể nhận được 9 giá trị khác nhau.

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

- Các siêu tham số thường có kích thước hiệu quả thấp hơn. Đối với một vấn đề nhất định, chỉ có 1  2 trong số 6 siêu tham số thực sự quan trọng.
- 网格搜索在不重要维度上浪费评估──
- Trong cùng một ngân sách, tìm kiếm càng có thể tích cực hơn để bao phủ các khía cạnh quan trọng.
-  tiến hành 60 lần thử nghiệm tự động, có 95% khả năng tìm thấy điểm khác biệt với giá trị tối ưu không quá 5%, giả định có điểm như vậy trong không gian tìm kiếm.

### 贝叶斯优化(Bayesian Optimization)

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

Hai phần quan trọng:

**代理模型（Surrogate Model）：**评估低成本模型, thường là高斯过程 (Gaussian Process), được sử dụng gần như như hàm mục tiêu đắt tiền. Nó có thể cung cấp dự đoán và ước tính không chắc chắn ở bất kỳ điểm nào trong không gian tìm kiếm.

**采集函数（Acquisition Function）：**Bình衡利用(Exploitation,在已知好点附近搜索) 与探索(Exploration,在高不确定性区域搜索), quyết định vị trí đánh giá tiếp theo.

- **期望改进（Expected Improvement，EI）：** dự đoán điểm này có thể cải thiện được bao nhiêu so với kết quả tốt nhất hiện tại?
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性―― UCB cao hơn cho biết điểm này có hy vọng, hoặc chưa được khám phá đầy đủ――
- **改进概率（Probability of Improvement，PI）：**Điều này vượt qua kết quả tốt nhất hiện tại là bao nhiêu?

Ưu điểm Bayes thường chỉ cần tìm kiếm bất cứ lần đánh giá nào 1/2 đến 1/5 để tìm thấy siêu số tốt hơn.

### 早停(Hãy dừng lại sớm)

Không phải mỗi bài tập đều cần được hoàn thành. Nếu một cấu hình có hiệu suất rõ ràng trong 10 vòng sau đó, hãy dừng nó và tiếp tục thử các cấu hình khác.

策略 bao gồm:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：**Kết quả trung bình của một thử nghiệm khác với kết quả đã hoàn thành thử nghiệm trong cùng một bước dừng lại khi trung bình
- **Hyperband：**Đưa cho nhiều quy định ngân sách nhỏ, tăng dần ngân sách quy định tối ưu

Hyperband  đặc biệt hiệu quả. Nó đầu tiên cho 81 loại cấu hình mỗi tập luyện 1 vòng, giữ được 1/3 tốt nhất, cho chúng 3 vòng ngân sách, giữ lại 1/3 tốt nhất, theo các đề xuất này.

### Học tập tỷ lệ调度器 (định trình học tập tỷ lệ)

Tỷ lệ học tập gần như luôn là siêu yếu tố quan trọng nhất.

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性 (Hyperparameter Importance)

Không phải tất cả các siêu số đều quan trọng như nhau. Các nghiên cứu về tăng độ cho thấy quy tắc phù hợp:

**高重要性：**
- Học tập tỷ lệ (始终首先调整)
- 估计器 số lượng / 训练轮数(使用早停代替调参)
- Nguyên tắc mạnh

**中等重要性：**
- Nồng độ tối đa / 层 số
- Mỗi lá nhỏ nhất số mẫu / 权重衰减 (Trong trọng lượng)
-                                                                                                                                                                                                                                                               

**低重要性：**
- Đặc điểm lớn nhất (đối với rừng tự nhiên)
- 具体激活函数的选择
- 批大小(在合理范围内)

Trước điều chỉnh các yếu tố quan trọng, còn lại giữ nguyên giá trị cố định.

### 实践策略 (Phương pháp thực tế)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**Chúng được lựa chọn bởi những người thực hành có kinh nghiệm, thường đã hoàn thành 80% mục tiêu.
2. **粗粒度随机搜索。**Sử dụng phạm vi rộng, thử nghiệm 2050 lần.
3. **分析结果。**什么超参数与性能相关?缩小搜索空间──
4. **精细搜索。**Trong không gian thu hẹp sau để thực hiện việc tối ưu hóa Bayesian hoặc tìm kiếm tự chọn có mục tiêu, thử nghiệm 50100 lần.
5. Sử dụng tìm thấy tốt nhất siêu参数,**在全部训练数据上重新训练**

### 整合交叉验证(Tích hợp qua chứng thực)

Trong đơn次验证划分上调超参数存在风险,最佳超参数可能对该验证折过拟合.

- **外层循环**(Bảo sát): sẽ phân chia dữ liệu thành phần đào tạo và kiểm tra và phần kiểm tra, báo cáo không có hiệu suất.
- **内层循环**(调参): sẽ được phân chia thêm phần đào tạo và kiểm tra, tìm kiếm các siêu số tốt nhất.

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

Mỗi tầng bên ngoài tự do tìm kiếm siêu số tốt nhất của mình.

Sử dụng:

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

Như vậy làm chi phí cao: 5 个外层折折 x 5 个内层折 x 27 个网格点 = 675 个模型适合, nhưng có thể nhận được ước tính hiệu suất đáng tin cậy.

### 实践建议 (Các lời khuyên thực tế)

**从学习率开始。**Đối với phương pháp dựa trên thang, nó luôn là siêu số quan trọng nhất. Tỷ lệ học tập xấu sẽ khiến các yếu tố khác mất ý nghĩa. Trước tiên, các siêu số khác được cố định là giá trị mặc định, thông qua tỷ lệ học.

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**Sự khác biệt giữa 0.001 và 0.01 và giữa 0.1 và 1.0 cũng quan trọng.

**使用早停代替调整 n_estimators。**Đối với các mạng lưới tăng cường và thần kinh, sẽ n_estimators hoặc số lượng vòng tập thể dục được đặt lớn hơn, bởi dừng sớm quyết định khi nào dừng lại.

**预算分配。**Sử dụng 60% ngân sách điều chỉnh cho hai siêu tham số quan trọng nhất, phần còn lại 40% cho các tham số khác.

**尺度很重要。**Đừng tìm kiếm số lượng lớn trên số lượng quy mô (16、32、64).

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**Sử dụng tìm kiếm tự động, số lần thử nghiệm ít nhất là gấp đôi số lượng siêu số, ví dụ như 6 siêu số ít nhất là thử nghiệm 12 lần──50 lần tìm kiếm tự động vượt qua tỉ lệ tìm kiếm của các thiết kế mạng, sẽ khiến bạn ngạc nhiên.

```figure
k-fold-cv
```

## 动手实现(Construit It)

### 第 1 步: Từ零实现网格搜索(Grid Tìm kiếm từ không)

`code/tuning.py`Mã trong đó từ không thực hiện tìm kiếm mạng, tìm kiếm tự động và một trình tối ưu hóa Bayes đơn giản.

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

### 第 2 步: Từ零实现随机搜索(Random Search từ đầu)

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

### 第 3 步:简化版贝叶斯优化(Bayesian Optimization, đơn giản hóa)

核心思想是: đối với quan sát được 超参数、得分数据 đối với quá trình 拟高斯,再通过采集函数决定下一步搜索位置──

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

高斯过程(GP) mô hình đại diện cung cấp hai thông tin tại mỗi điểm ứng cử viên: dự đoán điểm số(mu) và không chắc chắn(var) ・ kỳ vọng cải thiện cân bằng giữa hai, ưu tiên dự đoán điểm số cao hoặc không chắc chắn cao điểm.

### 第 4 步:Bước 4 (Bước 4)

Trong cùng một mục tiêu tổng hợp, chạy trên ba phương pháp và so sánh. Ở đây sử dụng một gói đơn giản hóa, trực tiếp theo hàm mục tiêu điều chỉnh các trình tối ưu hóa, không đào tạo mô hình, do đó API và trên dựa trên mô hình thực hiện khác nhau:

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

Trong cùng một ngân sách, Bayes tối ưu hóa thường tìm thấy điểm tốt nhất nhanh nhất, vì nó sẽ không đánh giá lãng phí khu vực khác biệt rõ ràng.

## 实际应用( Sử dụng nó)

### Optuna 实践(Optuna trong thực tế)

                                                                                                                                                                                                                                                              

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

Optuna's Key Function:
- `suggest_float(..., log=True)`Sử dụng để phù hợp với các tham số tìm kiếm trên các quy mô, chẳng hạn như tỷ lệ học tập và bình thường hóa
- `suggest_int`Sử dụng cho các tham số nguyên
- `suggest_categorical`dùng để phân tán chọn
- 内置 MedianPruner,提前停止表现差的试验
- `study.trials_dataframe()`dùng để phân tích

### 使用 Optuna 剪枝(Optuna với cắt)

剪枝提前停止希望不大试验, tiết kiệm lượng lớn tính toán.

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

Nếu giá trị trung bình của một thử nghiệm khác với tất cả các thử nghiệm đã hoàn thành ở cùng một bước,`MedianPruner`Tôi sẽ dừng lại.`trial.report()` báo cáo trung ương chỉ số, tái调用 `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` đảm bảo ít nhất có 10 lần thử nghiệm hoàn toàn chỉ bắt đầu cắt ránh sau khi kết thúc.

### sklearn 内置调优器(sklearn's Built-in Tuners)

Để nhanh chóng thử nghiệm, học hỏi  cung cấp `GridSearchCV``RandomizedSearchCV`和 `HalvingRandomSearchCV`- Có thể là:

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

Tỷ lệ học tập và sử dụng chính thức học tập`loguniform`,整数超参数使用 `randint``n_jobs=-1`标志会 trên tất cả các CPU 核心并行运行.

### 超参数调优的常见错误(Lỗi phổ biến trong điều chỉnh siêu tham số)

**预处理造成数据泄漏。**Nếu trong giao dịch kiểm tra trước sử dụng bộ dữ liệu hoàn chỉnh được chuẩn bị để làm nhỏ, thông tin của kiểm tra khi bị phân tán sẽ bị rò rỉ vào đào tạo.`Pipeline`, đảm bảo chỉ phù hợp trong tập luyện.

**对验证集过拟合。** thực hiện hàng ngàn thử nghiệm thực tế tương đương với việc tập luyện trên tập hợp chứng minh.

**搜索范围太窄。**Nếu giá trị tốt nhất rơi vào ranh giới không gian tìm kiếm, chỉ ra rằng tìm kiếm không đủ rộng, giá trị tốt nhất có thể nằm ngoài phạm vi.

**忽略交互效应。**Trong quá trình nâng cao, tỷ lệ học tập và số lượng máy đánh giá có sự tương tác mạnh mẽ.

**迭代模型不使用早停。**Đối với thang nâng và mạng thần kinh, sẽ n_estimators hoặc số vòng huấn luyện được đặt cho giá trị lớn hơn, sử dụng lại sớm dừng lại.

## 练习(Các bài tập)

1. Với cùng một ngân sách tổng thể, ví dụ: đánh giá 50 lần, chạy tìm kiếm trên mạng và tìm kiếm tùy chọn, so sánh điểm số tốt nhất của mỗi người tìm thấy.

2. Từ zero thực hiện Hyperband. Từ 81 loại phân phối bắt đầu, mỗi loại phân phối 1 vòng, mỗi vòng giữ được tốt nhất 1/3, và tăng ngân sách của nó lên ba lần.

3. Để nâng cấp độ học tập của lớp 11 có hữu ích gì so với tỷ lệ học tập cố định?

4. Sử dụng Optuna trong thực tế tập dữ liệu trên điều chỉnh RandomForestClassifier, ví dụ như sklearn của ung thư vú tập dữ liệu.`optuna.visualization.plot_param_importances(study)`Xem xem những siêu yếu tố nào quan trọng nhất có phù hợp với sự quan trọng của bài học này không?

5. 实现一个简单采集函数 ((期望改进), hiển thị khám phá và sử dụng;; vẽ trung bình và không chắc chắn của mô hình đại lý,并 hiển thị vị trí đánh giá tiếp theo của EI 选择;;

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

## 延伸阅读(Vì tiếp tục đọc)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): chứng minh随机搜索胜过网格搜索的论文
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944): Face towards machine learning của sự cải thiện
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html):Hyperband 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902):Optuna 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): những siêu参数 quan trọng
