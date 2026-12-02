# 偏差与方差的权衡 (Tương lệ phân biệt đối xử giữa các biến thể)

> 模型差异来自三种来源:偏差,方差, tiếng ồn. Bạn chỉ có thể kiểm soát được hai loại trước.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 推导期望预测 差差差差差差差差差差差分解, giải thích tác động của tiếng ồn không thể giải thích
- Theo mô hình training và test error, mô hình chẩn đoán là high bias or high square difference.
- 解释正则化技术(L1、L2、随机失活、早停) làm thế nào để sử dụng biến đổi thay đổi biến đổi giảm
- Thực hiện thí nghiệm, khả quan hóa phức tạp dần tăng mô hình

## 问题(Vấn đề)

Bạn đã đào tạo một mô hình, nó có một sai lầm nhất định trong dữ liệu thử nghiệm. Sai lầm đến từ đâu?

Khi mô hình quá đơn giản, ví dụ: sử dụng dữ liệu đường cong để quay lại đường, sẽ tiếp tục sai qua mô hình thực, đó là sự chênh lệch.

Khi dung lượng mô hình được cố định, không thể tối thiểu hóa hai thứ. Giảm sự phân biệt, sự phân biệt sẽ tăng; Giảm sự phân biệt, sự phân biệt sẽ tăng.

## 概念(The Concept)

### 偏差: hệ thống性误差(Bias: Phỏng lẻo hệ thống)

偏差(Bias) đo mô hình trung bình dự đoán với giá trị thực相差多远―― từ cùng phân bố thu hút nhiều tập hợp đào tạo khác nhau, đào tạo mô hình tương tự, lại đối với dự đoán lấy trung bình,偏差 là sự khác biệt giữa giá trị trung bình và giá trị thực――

High bias có nghĩa là mô hình quá cứng, không thể nắm bắt mô hình thực tế.

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差: đối với dữ liệu đào tạo tính nhạy cảm

方差(Variance) đo lường trong các tập hợp dữ liệu khác nhau khi tập luyện, dự đoán thay đổi bao nhiêu;.

Sự khác biệt cao nghĩa là mô hình phù hợp là tiếng ồn trong dữ liệu tập luyện, chứ không phải là tín hiệu cấp dưới.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### 分解(The decomposition)

Đối với bất kỳ điểm nào$x$, dự kiến dự đoán sai sót dưới thiệt hại vuông có thể được phân tích chính xác thành:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$是真实函数
- $\hat{f}(x)$是模型预测
- $\mathbb{E}[\ldots]$Đang đến những kỳ vọng khác nhau
- $y$️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

                                                                                                                                                                                                                                                              $\sigma^2$ Nhiệm vụ của anh là$\text{bias}^2$Trong khi đó, sự khác biệt giữa các phương pháp này là:

### 模型复杂度与误差 (Mô hình phức tạp so với lỗi)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

经典的 U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### 用正则化控制偏差与方差 (Tình chỉnh hóa như kiểm soát biến thái)

正则化(Regularization) có ý định tăng sự phân biệt để giảm sự phân biệt, mô hình bị ràng buộc, khiến nó không thể theo đuổi tiếng ồn.

- **L2（岭回归，Ridge）：**Việc tái tạo quyền sở hữu xuống 0, giữ lại tất cả các đặc điểm nhưng làm giảm tác động.
- **L1（Lasso）：**Để phần quyền trọng lực được áp lực đến đúng là 0, thực hiện các đặc điểm chọn.
- **随机失活（Dropout）：**训练时随机禁用神经元,迫使模型形成冗余表示──
- **早停（Early Stopping）：**Trong mô hình hoàn toàn phù hợp đào tạo dữ liệu trước ngừng đào tạo.

正则化强度 (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng cường) (tăng) (tăng)

### 双下降:现代视角 (Từ hai chiều: Quan điểm hiện đại)

经典理论认为:越过最佳平衡点后,增加复杂度总会有害──但自2019年以来的研究发现意外现象: Nếu tiếp tục tăng dung lượng mô hình,远超插值值(Interpolation Threshold,即参数已足以完美适合训练数据的位置),测试差可能再次下降──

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

Sự kiện này giải thích tại sao các hệ thống thần kinh bị quá trình phân định nghiêm trọng, đó là các hệ thống thần kinh còn quá nhiều so với các mô hình được đào tạo, vẫn có thể được phổ biến tốt.

关于双下降的关键观察:
- Trong mô hình trực tuyến, cây quyết định và mạng thần kinh đều xảy ra
- Trong khu vực nhập giá trị, nhiều dữ liệu hơn có thể gây hại, đó là mô hình kích thước đôi xuống
- 更多训练轮次也可能引发,即轮次维度双下降(Tỷ lệ thời đại Nhóm Lái Lại)
- Nó có thể làm cho nó trở nên bình thường, nhưng không thể loại bỏ nó.

Tại sao sẽ như vậy? Ở một vị trí đính vào giá trị, dung lượng mô hình chỉ đủ để phù hợp với tất cả các điểm đào tạo, buộc phải chọn một giải pháp cụ thể của mỗi điểm. Sự nhiễu nhỏ của dữ liệu sẽ gây ra sự thay đổi đáng kể cho phù hợp, sự khác biệt trong việc đạt được giá trị đỉnh.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

Thực tế, khi sử dụng mạng thần kinh hoặc tập hợp cây lớn, đừng dừng lại trong việc đưa vào giá trị¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 诊断模型(Chẩn đoán mô hình của bạn)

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

### 实用策略(Các chiến lược thực tế)

**问题是偏差时：**
- Thêm nhiều tính năng hoặc tính năng giao tiếp
- Sử dụng mô hình linh hoạt hơn, ví dụ như sử dụng mô hình tròn kết hợp thay thế
-  giảm cường độ tiêu chuẩn hóa
-  chưa nhận 时延长训练

**问题是方差时：**
- 获取更多训练数据
- Sử dụng tự trợ聚合(Bagging), như随机森林
- 增强正则化, nâng cao lambda 增加随时失活
- Đặc điểm chọn, loại bỏ âm thanh đặc điểm
- 用交叉验证及早发现问题

### 集成方法与方差降低 (Tương tự làm việc và giảm biến thể)

集成方法 (Phương pháp tập hợp) là công cụ thực tế nhất để chống lại sự khác biệt.

**自助聚合（Bootstrap Aggregating，Bagging）**Trong các mô hình tự trợ khác nhau của dữ liệu đào tạo, việc đào tạo nhiều mô hình, tiếp tục dự đoán trung bình.

Lý do học là: đối với$N$个方差均为 $\sigma^2$                                                                                                                                                                                                                                                              $\sigma^2 / N$ Mô hình không thực sự độc lập, vì chúng nhìn thấy dữ liệu tương tự, do đó giảm không đến tình hình độc lập $1/N$水平, nhưng vẫn còn đáng chú ý.

**提升（Boosting）**Thông qua trật tự xây dựng mô hình giảm sự phân biệt, mỗi mô hình mới tập trung vào những sai lầm của việc tích hợp hiện tại.

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型差高时,如深树、高次多项式,用自助聚合;基模型差高时,如浅树、简单线性模型,用提升──

### 学习曲线(Thành vi học tập)

Học đường cong vẽ tập luyện, xác minh sai lầm với sự thay đổi lớn tập hợp tập luyện, là công cụ chẩn đoán thực tế nhất. Không giống như so sánh tập luyện/ thử nghiệm đơn lẻ, xu hướng thay đổi của mô hình trình bày đường cong học tập, cho bạn biết thêm dữ liệu có giúp ích hay không.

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

如何解读:

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

关键 là: hai đường cong đã được nền tảng hóa, khoảng cách nhỏ nhưng lỗi đều cao, nhiều dữ liệu không được sử dụng, cần mô hình tốt hơn. Nếu khoảng cách lớn và vẫn đang thu nhỏ, nhiều dữ liệu sẽ giúp ích.

### 如何生成学习曲线(Cách tạo đường cong học tập)

Có hai cách:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变, tập luyện trên tập hợp tập luyện ngày càng lớn, đo các tập luyện và xác minh sai lầm dưới mọi kích thước.

**方法 2：固定数据，改变模型复杂度。**保持数据不变,遍历复杂度参数,如多项式次数、树深、层数, đo các training và验证差差 dưới sự phức tạp.

两种方法互补―― thứ nhất nói cho bạn biết thêm dữ liệu có hữu ích hay không, thứ hai nói cho bạn biết thay đổi mô hình có hữu ích hay không―― quyết định bước tiếp theo trước khi bạn thực hiện nó một lần nữa――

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

## 动手实现(Construit It)

`code/bias_variance.py`运行完整的偏差方差分解实验── 下面逐步说明方法──

### 第 1 步: Từ hàm đã biết tạo dữ liệu tổng hợp (Synthetic Data from a Known Function)

Sử dụng `f(x) = sin(1.5x) + 0.5x`Gần số tiếng ồn: +/- 1

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### 第 2 步: tự trợ采样与多项式拟合(Bootstrap Sampling and Polynomial Fitting)

Đối với mỗi số lần nhiều bài, rút ra nhiều tập tập luyện tự động, phù hợp với nhiều bài, và ghi lại dự đoán trên mạng lưới kiểm tra cố định, để có được phân bố dự đoán của mỗi bài kiểm tra.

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

Trong 200 mẫu tự cứu khác nhau được phù hợp. Mỗi mẫu đều có cùng phân bố tầng dưới cùng, nhưng chứa các điểm khác nhau.

### 第 3 步:计算偏差平方与方差分解 (Phân tính Bias^2, biến phân phân)

Mỗi điểm thử nghiệm có 200 nhóm dự đoán, có thể trực tiếp được phân giải theo định nghĩa:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`là từ tự trợ mẫu ước tính.$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`là trung bình dự đoán và giá trị thực sự khác biệt của vuông
- `variance`là giá trị trung bình của mức độ phân tán
- `total_error`应近似等于 $\text{bias}^2 + \text{variance} + \text{noise}$

### 第 4 步:学习曲线 (Phòng học)

Học đường cố định mô hình phức tạp, trải qua tập hợp tập thể, hiển thị mô hình bị hạn chế về số lượng dữ liệu hoặc bị hạn chế về dung lượng.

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

Đối với mô hình cao cấp khác nhau, ví dụ như 5 lần nhiều mô hình trên dữ liệu nhỏ, bạn có thể thấy:
- Ưu điểm sai lầm bắt đầu thấp, tăng lên khi dữ liệu tăng lên Ưu điểm nhớ trở nên khó khăn
- 测试差起初高, theo mô hình nhận được nhiều tín hiệu hơn và giảm
- Số liệu tăng lên khi khoảng cách giảm

Đối với mô hình phân biệt cao (xấp xỉ số), hai loại phân biệt nhanh chóng đạt cùng một giá trị cao, nhiều dữ liệu không được hỗ trợ.

### 第 5 步: xuyên qua quy định 强度(Regularization Sweep)

代码 cũng bao gồm `demo_regularization_sweep()`, cố định sử dụng cao次多项式 ((15 次), sẽ Ridge 正则化强度 từ 0.001 遍历到100── đây là một góc độ khác cho thấy sự khác biệt 方差权衡: thay đổi cường độ của khối, chứ không phải sự phức tạp của mô hình──

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

alpha 小时,15 次多项式 hầu như không bị ràng buộc. Mô hình theo đuổi tiếng ồn trong các mô hình hỗ trợ của riêng mình, tỷ lệ phân biệt chiếm chủ đạo. alpha 大时,惩罚很强,模型实际上成为近似常数函数,偏差占主导.

Điều này được thực hiện với số lần thay đổi nhiều thứ tự là cùng một đường cong hình U, nhưng số lượng kiểm soát thay đổi từ phân tán để liên tục.

## 实际应用( Sử dụng nó)

sklearn  cung cấp `learning_curve`和 `validation_curve`, không cần thiết để tự lập vòng lặp tự do để tự động thực hiện các chẩn đoán này.

### 验证曲线:遍历模型复杂度(Tập trình xác thực: Mẫu phức tạp)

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

Điều này trực tiếp cho phép sự phân biệt  phương khác biệt trọng lượng 曲线.

### 学习曲线:遍历训练集大小(Khúc học: Bộ tập tập trôi)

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

 vẽ`train_mse``val_mse`随 `train_sizes`变化的曲线,其形状揭示模型状况──

### Kết hợp hợp hợp lý hóa khắp quá trình giao thông chứng nhận

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

Đây là độ phức tạp của mô hình cố định, qua độ mạnh chính thức. Bạn sẽ thấy sự khác biệt tương tự: alpha 低 nghĩa là độ cao, alpha 高 nghĩa là độ cao.

### 综合应用:完整诊断工作流(Tất cả đều được kết hợp: Một dòng công việc chẩn đoán đầy đủ)

Thực tế, theo quy trình thực hiện các chẩn đoán:

1. 训练模型,计算训练错误和测试错误──
2. 两者都高: có vấn đề phân biệt, nhảy đến thứ 4 步.
3. 训练低、测试高: có vấn đề khác biệt.
4. Tham khảo các yếu tố phức tạp chính tạo ra đường cong chứng minh, tìm điểm cân bằng tốt nhất.
5. Trong đó tạo ra đường cong học tập. Nếu khoảng cách vẫn lớn, cần thêm dữ liệu hoặc chỉnh sửa.
6. Sử dụng `cross_val_score`尝试不同 alpha 的 Ridge/Lasso, chọn交叉验证误差最低的 alpha──

Đối với hầu hết các bộ dữ liệu biểu đồ, nó cần 10~15 phút tính toán, nhưng có thể bỏ qua vài giờ đoán.

## 交付成果(Ship It)

本课产 出:`outputs/prompt-model-diagnostics.md`

## 练习(Các bài tập)

1. 用 `noise_std=0`(không tiếng ồn)运行分解.

2. Tập tập luyện từ 30 tăng lên 300 ⋅ tỷ lệ chênh lệch sẽ bị ảnh hưởng như thế nào?

3. Trong thí nghiệm, bạn sẽ tham gia L2 正则化 (回归)  cố định高次多项式 (回归)  15 次, sẽ lambda từ 0 遍历到 100, vẽ$\text{bias}^2$和 biến thể 随 lambda 变化的曲线――

4. 将真实函数 từ nhiều项式改为 `sin(x)`◊ Sự khác biệt  Cách phân tích sự khác biệt thay đổi như thế nào?

5. Thực hiện đơn giản tự thu gom gói: trên tự thu gom mẫu đào tạo 10 mô hình và dự đoán trung bình, cho thấy nó làm thế nào để giảm chênh lệch không tăng chênh lệch đáng kể.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/): sự phân biệt 方差分解的权威论述
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118):双下降论文
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292): vòng lần chiều và mô hình chiều chiều đôi giảm
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html): rõ ràng của khả quan giải thích
