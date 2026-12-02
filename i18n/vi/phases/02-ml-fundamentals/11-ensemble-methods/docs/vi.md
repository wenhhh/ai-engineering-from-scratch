# 集成方法(Tích hợp các phương pháp)

> Một nhóm người học yếu (Weak Learners) qua một nhóm người học mạnh (Strong Learners)

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện AdaBoost và gradient Boosting), giải thích cách nâng cấp để giảm sự phân biệt
- 构建装袋集成(Bagging Ensemble), trình bày cho các mô hình liên quan tìm kiếm trung bình làm thế nào để giảm tỷ lệ chênh lệch trong trường hợp không tăng chênh lệch
- 比较装袋(Bagging) 提升(Boosting) và堆叠(Stacking) từng đối với các lỗi khác biệt
- 评估集成多样性(Trong nhau đa dạng), giải thích tăng độc lập yếu học máy vì sao có thể nâng cao tỷ lệ xác thực đa số bỏ phiếu

## 问题(Vấn đề)

单棵决策树 (单棵决策树) 训练快、易解释,但过于适合――单个线性模型在复杂边界上又过于不适合―― bạn có thể mất vài ngày để thiết kế cấu trúc mô hình hoàn hảo, bạn cũng có thể kết hợp một nhóm mô hình không hoàn hảo, bạn có được kết quả tốt hơn so với bất kỳ mô hình nào trong số đó――

Cách tích hợp thực hiện chính xác điều này. Chúng là những công nghệ đáng tin cậy nhất trong cuộc thi dữ liệu biểu mẫu, hỗ trợ cho hệ thống học máy trong hầu hết môi trường sản xuất, cũng cho thấy tác dụng thực tế của việc cân bằng sự phân biệt đối xử.

## 核心概念 (Phái niệm)

### 集成为何有效 (Tại sao các nhóm lại làm việc)

假设有 $N$个独立分类器 (đặc biệt là các phân loại), mỗi phân loại có tỷ lệ xác định$p > 0.5$多数投票的准确率为:

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

Nếu có 21 tỷ lệ chính xác trung bình là 60% trong phân loại, tỷ lệ chính xác của đa số phiếu là khoảng 74%; tăng lên 101%, tỷ lệ chính xác tăng lên 84%.

关键 yêu cầu là**多样性（Diversity）**Nếu tất cả các mô hình đều mắc sai lầm tương tự, việc kết hợp chúng sẽ không giúp gì.

- Sử dụng khác nhau tập luyện
- Sử dụng khác nhau đặc trưng (từ:                                                                                                                                                                                                                                                          
- Ước sửa lỗi
- Sử dụng khác biệt模型家族 (tài lưỡi)

### 装袋:自助聚合(Bài đệm / Bootstrap Aggregating)

装袋通过让每个模型在训练数据的不同自助采样 (Bootstrap Sample) 训练上创造多样性.

```mermaid
flowchart TD
    D[训练数据] --> B1[自助样本 1]
    D --> B2[自助样本 2]
    D --> B3[自助样本 3]
    D --> BN[自助样本 N]

    B1 --> M1[模型 1]
    B2 --> M2[模型 2]
    B3 --> M3[模型 3]
    BN --> MN[模型 N]

    M1 --> V[平均或多数投票]
    M2 --> V
    M3 --> V
    MN --> V

    V --> P[最终预测]
```

Mô hình tự trợ thông qua dữ liệu nguyên thủy được lấy lại, kích thước giống như dữ liệu nguyên thủy. Mỗi mô hình tự trợ bao gồm khoảng 63,2% các mẫu nguyên thủy khác nhau, phần còn lại là 36,8% được gọi là mẫu ngoài túi.

装袋在不明显增加偏差的情况下降低方差. Mỗi cây sẽ phù hợp với mẫu tự trợ của riêng mình, nhưng mỗi cây phù hợp khác nhau, do đó tìm kiếm trung bình có thể抵消噪音.

**随机森林（Random Forests）**Trên cơ sở của bao bì, tăng thêm một bước: mỗi phân chia chỉ tính đến các tập hợp đặc điểm được chọn theo thời gian.`sqrt(n_features)`, trong hồi hương`n_features / 3`

### 提升:顺序纠错(Tăng cường / Lửa lỗi theo trình)

提升按顺序训练模型, mỗi mô hình mới đều重点处理 trước mô hình dự đoán sai lầm mẫu。

```mermaid
flowchart LR
    D[带权重的数据] --> M1[模型 1]
    M1 --> E1[找出错误]
    E1 --> W1[增加错误样本的权重]
    W1 --> M2[模型 2]
    M2 --> E2[找出错误]
    E2 --> W2[增加错误样本的权重]
    W2 --> M3[模型 3]
    M3 --> F[所有模型的加权和]
```

提升降偏差──每个新模型纠正正正正前集成的系统性错误──最终预测是所有模型的加权和,表现更好的模型获得更高权重──

Giá: Khi số vòng quá nhiều, nâng có thể quá phù hợp, vì nó tiếp tục phù hợp với các mẫu khó khăn hơn, trong đó có một số có thể chỉ là tiếng ồn.

### 自适应提升 (AdaBoost)

tự适应提升 (AdaBoost / Adaptive Boosting) là thuật toán nâng cao thực tế thứ nhất. Nó được áp dụng cho bất kỳ cơ sở học tập nào.

算法如下:

```
1. 初始化样本权重：对所有 i，w_i = 1/N

2. 对 t = 1 到 T：
   a. 在加权数据上训练弱学习器 h_t
   b. 计算加权误差：
      err_t = sum(w_i * I(h_t(x_i) != y_i)) / sum(w_i)
   c. 计算模型权重：
      alpha_t = 0.5 * ln((1 - err_t) / err_t)
   d. 更新样本权重：
      w_i = w_i * exp(-alpha_t * y_i * h_t(x_i))
   e. 归一化权重，使其总和为 1

3. 最终预测：H(x) = sign(sum(alpha_t * h_t(x)))
```

误差较低的模型获得更大的 alpha──误分类样本获得更高权重,让下一个模型重点关注它们──

### 梯度提升 (Tăng cường cấp độ)

梯度提升将升升方法推广到任意损失函数──它 không đối với mẫu tái thêm quyền, mà là để mỗi mô hình mới phù hợp với dư lượng của tích hợp hiện tại (Restables), tức là 负梯度 của mất.

```
1. 初始化：F_0(x) = argmin_c sum(L(y_i, c))

2. 对 t = 1 到 T：
   a. 计算伪残差（Pseudo-Residuals）：
      r_i = -dL(y_i, F_{t-1}(x_i)) / dF_{t-1}(x_i)
   b. 用树 h_t 拟合残差 r_i
   c. 寻找最优步长：
      gamma_t = argmin_gamma sum(L(y_i, F_{t-1}(x_i) + gamma * h_t(x_i)))
   d. 更新：
      F_t(x) = F_{t-1}(x) + learning_rate * gamma_t * h_t(x)

3. 最终预测：F_T(x)
```

Đối với lỗ hổng sai lầm vuông, sai sót là thiệt hại thực tế:$r_i = y_i - F_{t-1}(x_i)$ Thực tế của mỗi cây phù hợp là sai lầm của sự tập hợp trước đây

Học tập tỷ lệ (tạm dịch: Learning Rate, còn gọi là thu hẹp tỷ lệ), kiểm soát đóng góp của mỗi cây lớn hơn.

### XGBoost:为何主导表格数据任务(Tại sao nó thống trị dữ liệu bảng)

XGBoost (XXtreme Gradient Boosting) thông qua công nghệ tối ưu hóa, làm cho gradiente nâng lên vận hành nhanh hơn, dự đoán hơn准,并能 chống lại quá拟合:

- **正则化目标（Regularized Objective）：**Đánh nặng cho các cây, ngăn chặn một cây quá tự tin
- **二阶近似（Second-Order Approximation）：**Đồng thời sử dụng lỗ một giai đoạn và hai giai đoạn dẫn, đưa ra quyết định chia sẻ tốt hơn
- **稀疏感知分裂（Sparsity-Aware Splits）：**Mỗi lần phân chia đều học được điểm xuất phát tốt nhất của thiếu dữ liệu, xử lý thiếu giá trị nguyên sinh
- **列子采样（Column Subsampling）：**Như rừng tự nhiên, trong mỗi phân chia, các đặc điểm được sử dụng để tăng đa dạng
- **加权分位数摘要（Weighted Quantile Sketch）：**高效地 tìm kiếm điểm phân chia trong dữ liệu phân tán
- **缓存感知块结构（Cache-Aware Block Structure）：** đối với CPU 缓存行优化内存布局

Đối với các biểu đồ dữ liệu, XGBoost và LightGBM tiếp theo) tiếp tục tốt hơn mạng thần kinh, tình hình này sẽ không thay đổi trong thời gian ngắn. Nếu dữ liệu của bạn có thể được tổ chức thành biểu đồ có hàng, hãy bắt đầu tăng từ mức độ.

### 堆叠:元学习(Sự tập hợp / Meta-Learning)

堆叠将多基模型的预测作为元学习器的特征 (từ Meta-Learner)

```mermaid
flowchart TD
    D[训练数据] --> M1[模型 1：随机森林]
    D --> M2[模型 2：支持向量机]
    D --> M3[模型 3：逻辑回归]

    M1 --> P1[预测 1]
    M2 --> P2[预测 2]
    M3 --> P3[预测 3]

    P1 --> META[元学习器]
    P2 --> META
    P3 --> META

    META --> F[最终预测]
```

Nếu như rừng ở một số khu vực tốt hơn, và hỗ trợ các máy đo lường (SVM) ở các khu vực khác tốt hơn, máy học sẽ được phân phối tốt hơn.

Để tránh rò rỉ dữ liệu, phải thông qua giao thông trên tập hợp đào tạo thử nghiệm tạo cơ sở mô hình dự đoán. Không thể sử dụng cùng một tập hợp dữ liệu tạo cơ sở mô hình, cũng sử dụng những dữ liệu này tạo thành các đặc điểm.

### 投票(Đánh phiếu)

Đây là sự kết hợp đơn giản nhất, trực tiếp kết hợp dự đoán.

- **硬投票（Hard Voting）：**Nhận phiếu đa số đối với các loại nhãn.
- **软投票（Soft Voting）：**Đối với tỷ lệ dự đoán tìm trung bình, chọn loại có tỷ lệ trung bình cao nhất. Nó sử dụng thông tin tin tin cậy, vì vậy thường tốt hơn.

```figure
f3-ensemble-average
```

## 动手实现(Construit It)

### 第 1 步: quyết định树,基学习器(Decision Stump / Base Learner)

`code/ensembles.py`Mã trong từ không thực hiện tất cả mọi nội dung. Chúng ta bắt đầu từ cây quyết định.

```python
class DecisionStump:
    def __init__(self):
        self.feature_idx = None
        self.threshold = None
        self.polarity = 1
        self.alpha = None

    def fit(self, X, y, weights):
        n_samples, n_features = X.shape
        best_error = float("inf")

        for f in range(n_features):
            thresholds = np.unique(X[:, f])
            for thresh in thresholds:
                for polarity in [1, -1]:
                    pred = np.ones(n_samples)
                    pred[polarity * X[:, f] < polarity * thresh] = -1
                    error = np.sum(weights[pred != y])
                    if error < best_error:
                        best_error = error
                        self.feature_idx = f
                        self.threshold = thresh
                        self.polarity = polarity

    def predict(self, X):
        n = X.shape[0]
        pred = np.ones(n)
        idx = self.polarity * X[:, self.feature_idx] < self.polarity * self.threshold
        pred[idx] = -1
        return pred
```

### 第 2 步: Từ零 thực hiện AdaBoost(AdaBoost từ đầu)

```python
class AdaBoostScratch:
    def __init__(self, n_estimators=50):
        self.n_estimators = n_estimators
        self.stumps = []
        self.alphas = []

    def fit(self, X, y):
        n = X.shape[0]
        weights = np.full(n, 1 / n)

        for _ in range(self.n_estimators):
            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            err = np.sum(weights[pred != y])
            err = np.clip(err, 1e-10, 1 - 1e-10)

            alpha = 0.5 * np.log((1 - err) / err)
            weights *= np.exp(-alpha * y * pred)
            weights /= weights.sum()

            stump.alpha = alpha
            self.stumps.append(stump)
            self.alphas.append(alpha)

    def predict(self, X):
        total = sum(a * s.predict(X) for a, s in zip(self.alphas, self.stumps))
        return np.sign(total)
```

### 第 3 步: Từ零实现梯度提升 (Tăng cường từ 0)

```python
class GradientBoostingScratch:
    def __init__(self, n_estimators=100, learning_rate=0.1, max_depth=3):
        self.n_estimators = n_estimators
        self.lr = learning_rate
        self.max_depth = max_depth
        self.trees = []
        self.initial_pred = None

    def fit(self, X, y):
        self.initial_pred = np.mean(y)
        current_pred = np.full(len(y), self.initial_pred)

        for _ in range(self.n_estimators):
            residuals = y - current_pred
            tree = SimpleRegressionTree(max_depth=self.max_depth)
            tree.fit(X, residuals)
            update = tree.predict(X)
            current_pred += self.lr * update
            self.trees.append(tree)

    def predict(self, X):
        pred = np.full(X.shape[0], self.initial_pred)
        for tree in self.trees:
            pred += self.lr * tree.predict(X)
        return pred
```

### 第 4 步:与 sklearn 比较 (So sánh với sklearn)

代码验证 của chúng tôi từ không thực hiện với sklearn của `AdaBoostClassifier`和 `GradientBoostingClassifier`具有相近准确率,并对所有方法进行并列比较.

## 实际应用( Sử dụng nó)

### Các phương pháp khác nhau để sử dụng

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合(The Production Stack for Tablar Data)

Đối với hầu hết các vấn đề, theo quy trình sau:

1. 使用默认参数 của **LightGBM 或 XGBoost**
2. 调整 n_estimators、learning_rate、max_depth、min_child_weight
3. Nếu cần phải tranh đấu lại để tăng 0.5% cuối cùng, sử dụng 35 mô hình đa dạng xây dựng tích hợp tích hợp
4. 全程使用交叉验证

Mặc dù nghiên cứu liên quan tiếp tục, mạng thần kinh trên dữ liệu biểu đồ hầu như luôn luôn giảm dần. TabNet, NODE và các cấu trúc tương tự đôi khi có thể được cân bằng, nhưng ít hơn nhiều qua các điều chỉnh đầy đủ của XGBoost.

## 交付成果(Ship It)

本课产 出 `outputs/prompt-ensemble-selector.md`, trong đó các lời khuyên sẽ giúp bạn chọn phương pháp tích hợp phù hợp cho tập dữ liệu nhất định.`outputs/skill-ensemble-builder.md`

## 练习(Các bài tập)

1.  sửa đổi AdaBoost 实现, ghi lại tỷ lệ độ chính xác của mỗi vòng sau đó.

2. Để trở lại với cây, bạn hãy tham gia vào các hoạt động tự nhiên.`max_features=sqrt(n_features)`训练 100 cây,并对预测求平均――与单树相比差降程度――

3. Trong thực hiện tăng thang vào giai đoạn đầu: ghi lại mỗi vòng sau khi kiểm tra mất, liên tiếp 10 vòng không cải thiện ngay lập tức dừng lại.

4. Sử dụng ba mô hình cơ bản (nói lại logic, quyết định tree, gần vi) và một mô hình cơ bản logic trở lại tập hợp.

5. Trong cùng một tập dữ liệu sử dụng các tham số mặc định chạy XGBoost, sẽ tỷ lệ độ chính xác so với bạn thực hiện từ 0 nâng cấp thang điểm.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 装袋（Bagging） | “在随机子集上训练” | 自助聚合：在自助样本上训练模型，通过预测平均降低方差 |
| 提升（Boosting） | “关注难样本” | 顺序训练模型，让每个模型纠正当前集成的错误，以降低偏差 |
| 自适应提升（AdaBoost） | “重新加权数据” | 通过更新样本权重进行提升；给误分类点更高权重，供下一个学习器使用 |
| 梯度提升（Gradient Boosting） | “拟合残差” | 让每个新模型拟合损失函数的负梯度，实现提升 |
| XGBoost | “Kaggle 利器” | 结合正则化、二阶优化和系统级加速技巧的梯度提升 |
| 堆叠（Stacking） | “模型之上再放模型” | 将基模型的预测作为元学习器的输入特征 |
| 随机森林（Random Forest） | “许多随机化的树” | 对决策树进行装袋，并在每次分裂时随机采样特征，以增加多样性 |
| 集成多样性（Ensemble Diversity） | “犯不同的错误” | 模型错误之间必须不相关，集成才有可能优于单个模型 |
| 袋外误差（Out-of-Bag Error） | “免费的验证” | 将未被自助采样抽中的样本（约 36.8%）作为验证集，无须另留数据 |

## 延伸阅读(Vì tiếp tục đọc)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/):AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451): gradiente提升 的原始论文
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231): 堆叠的原始论文
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): thực hành参考
