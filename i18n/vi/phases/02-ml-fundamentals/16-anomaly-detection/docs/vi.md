# 异常检测(Phát hiện bất động sản)

> Thông thường dễ dàng định nghĩa, bất thường là một thứ không phù hợp với mô hình bình thường.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现 Z 分数(Z-Score)、四分位距 (IQR) và rừng cách ly (Isolation Forest) Phương pháp kiểm tra bất thường
- 区分点异常、上下文异常和集体异常, cho mỗi loại chọn phương pháp kiểm tra thích hợp
- 解释 tại sao các phân loại kiểm tra bất thường được định nghĩa để xây dựng dữ liệu bình thường, chứ không phải đối với phân loại bất thường
- So sánh kiểm tra bất thường không giám sát và phân loại giám sát, đánh giá phạm vi phủ sóng bất thường mới và tỷ lệ xác định

## 问题(Vấn đề)

Một张信用卡下午 2 点在纽约使用,2 点 05 分又在东京使用;工厂传感器正常范围为80120度,但读到150度;服务器每天平均发送每秒200请求,但突然达到每秒50,000个.

Những điều này là bất thường. Tìm chúng là rất quan trọng: gian lận gây ra hàng tỷ USD thiệt hại, lỗi thiết bị gây ra ngừng hoạt động, xâm nhập mạng dẫn đến mất dữ liệu.

 Thách thức là, bạn rất ít có những mẫu bất thường có nhãn hiệu.  Áp dụng chỉ chiếm 0.1% trong giao dịch, thiết bị chỉ bị cố định vài lần trong năm. Phác thường không có mẫu nào có thể học được, không thể đào tạo các loại phân loại tiêu chuẩn.

异常检测将问题反过来: không học được gì là bất thường, mà học được gì là bình thường.

## 核心概念 (Phái niệm)

### 异常类型(Các loại bất thường)

异常 không giống nhau:

- **点异常（Point Anomalies）。**Bất kể ở trên dưới, các điểm dữ liệu đơn lẻ đều không thường xuyên. Ví dụ: nhiệt độ đọc 500 độ, hoặc chỉ tốn 50 đô la để giao dịch 50.000 đô la.
- **上下文异常（Contextual Anomalies）。**Trong một số văn bản cụ thể, điểm dữ liệu không thường xuyên. Ví dụ: 90 độ trong mùa hè bình thường, mùa đông bất thường; giá trị giống nhau, trên văn bản khác nhau.
- **集体异常（Collective Anomalies）。**作为整体不寻常的数据序列,即使每个点单看可能正常──5次登录失败正常,连续50次则是暴力破解攻击──

Hầu hết các phương pháp kiểm tra điểm bất thường.

```mermaid
flowchart TD
    A[异常类型] --> B[点异常]
    A --> C[上下文异常]
    A --> D[集体异常]

    B --> B1["单个异常值<br/>温度：500°F"]
    C --> C1["在上下文中异常<br/>1 月出现 90°F"]
    D --> D1["异常序列<br/>50 次登录失败"]

    style B fill:#fdd,stroke:#333
    style C fill:#ffd,stroke:#333
    style D fill:#fdf,stroke:#333
```

### 无监督问题界定 (The Unsupervised Framing)

Các tiêu chuẩn phân loại có hai loại nhãn, kiểm tra bất thường thường đối mặt với một trong ba tình huống:

1. **完全无监督（Fully Unsupervised）。**完全没有标签──在所有数据上适合检测器,寄希望于异常足够少,不至于污染正常模型──
2. **半监督（Semi-Supervised）。**Có một tập dữ liệu chỉ chứa dữ liệu bình thường. Trong đó, nó phù hợp, để đánh giá dữ liệu còn lại.
3. **弱监督（Weakly Supervised）。**Có ít người dùng có nhãn hiệu khác thường. Nó được sử dụng để đánh giá, chứ không phải để đào tạo.

                                                                                                                                                                                                                                                              

### 监督与无监督的权衡(Điều giám sát vs Không giám sát: Sự giao dịch)

Nếu thực sự có những đặc điểm khác thường, có thể được sử dụng để đào tạo, tức là kiểm tra phân loại, hay chỉ được sử dụng để đánh giá, tức là kiểm tra không giám sát?

**监督方式，将其视为分类：**
- 捕捉以前见过的确定的异常类型
- Tỷ lệ chính xác cao hơn đối với các loại bất thường được biết đến
-  hoàn toàn bỏ qua những loại khác thường
- Khi các loại khác thường mới xuất hiện cần phải đào tạo lại
- 需要足够异常样本, nhưng thường样本太少

**无监督方式，建模正常并标记偏离：**
- Khám phá bất kỳ tình huống nào khác biệt với bình thường, bao gồm cả các loại bất thường mới
- Không yêu cầu có nhãn bất thường
- 误报率更高, vì không thường không nhất thiết là gây hại
- Đối với sự thay đổi phân bố

Trong thực tế, hệ thống tốt nhất kết hợp hai: không giám sát kiểm tra rộng rãi, giám sát mô hình xử lý đã biết cao cấp ưu tiên loại bất thường, không chắc chắn tình huống giao cho nhân tạo kiểm tra lại.

### Z 分数方法(Z-Score Method)

Cách đơn giản nhất: tính toán giá trị trung bình và tiêu chuẩn khác nhau của mỗi đặc điểm, sẽ vượt quá giá trị trung bình phân biệt.$k$个标准差的点标记为异常.

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

默认值为3.0――高斯分布中99.7% dữ liệu bình thường nằm trong 3 tiêu chuẩn khác nhau.

**优点：**简单、快速、可解释, ví dụ: 该值偏离正常水平4.5 标准差──

**缺点：**假设 dữ liệu tuân theo phân bố đúng đắn.  Nhận thức các phân vùng trong dữ liệu tập luyện, vì phân nhóm sẽ chuyển động trung bình và tăng các tiêu chuẩn khác nhau, khiến cho nó khó hơn để được kiểm tra.

**适用情况：**Dữ liệu gần giống với hình đồng hồ, ví dụ: thời gian phản ứng máy chủ, số lượng cảm biến ổn định của đường dẫn.

**失效情况：**Nhiều dữ liệu, chẳng hạn như nhiệt độ cơ sở hai địa điểm khác nhau; dữ liệu nghiêng, chẳng hạn như 1000 USD số lượng giao dịch hiếm nhưng không thường; tập hợp đào tạo chứa dữ liệu của các điểm离群.

### 四分位距方法(IQR Method)

比 Z 分数更鲁棒, sử dụng khoảng cách bốn vị trí (Interquartile Range) thay vì trung bình và tiêu chuẩn khác biệt.

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

默认系数 là 1,5。

**优点：**Đối với các phân tích phân tích, số phần trăm không bị ảnh hưởng bởi giá trị cực; thích hợp cho phân bố nghiêng, không giả định trạng thái chính xác.

**缺点：**Chỉ áp dụng cho các biến đơn, ứng dụng độc lập cho các đặc điểm. Không thể tìm thấy chỉ một điểm bất thường khi xem xét các đặc điểm chung: một điểm trên mỗi đặc điểm là bình thường, nhưng có thể là bất thường trong không gian chung.

**实践说明：**IQR 1.5 hệ số đối với các biểu đồ của hộp, cần bên ngoài là các điểm tiềm ẩn.

### 孤立森林 (tự ly một mình)

                                                                                                                                                                                                                                                              

```mermaid
flowchart TD
    A[所有数据点] --> B{随机特征 + 随机分裂}
    B --> C[左分区]
    B --> D[右分区]
    C --> E{随机特征 + 随机分裂}
    E --> F[正常点：位于树深处]
    E --> G[需要更多分裂……]
    D --> H["异常点：很快被隔离（路径短）"]

    style H fill:#fdd,stroke:#333
    style F fill:#dfd,stroke:#333
```

**工作方式：**
1. 构建多棵随机树,组成孤立森林
2. Mỗi nút tùy chọn đặc điểm, chọn phân chia giá trị tùy chọn giữa giá trị tối thiểu và giá trị tối đa của đặc điểm
3.  liên tục chia rẽ, cho đến khi mỗi điểm được tách ra trong các nốt của riêng mình
4. 异常在所有树上的平均路长度更短

**为何有效：**Điểm thường nằm trong khu vực dày đặc, cần nhiều lần tự động phân chia để tách khỏi hàng xóm; điểm thường nằm trong khu vực hiếm, một hoặc hai lần tự động phân chia là đủ để tách biệt.

 điểm bất thường dựa trên chiều dài đường trung bình của tất cả các cây, tái lập theo từng bước tìm kiếm:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

Trong số đó `c(n)` $n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**Không giả định phân bố, phù hợp với chiều cao, mở rộng tốt. Mỗi cây sử dụng mẫu, do đó đối với quy mô mẫu là thứ ba tuyến tính.

**缺点：**难以处理密集区域中的异常,即掩盖效应 (Masking Effect)                                                                                                                                                                                                                                                    

**关键超参数：**
- `n_estimators`Số lượng cây:: : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : : 
- `max_samples`Số lượng mẫu của mỗi cây. Các bài viết gốc được thông báo là 256.
- `contamination`: dự đoán tỷ lệ khác thường. Chỉ dùng để thiết lập giá trị, không ảnh hưởng đến điểm riêng.

### 局部离群因子 (Local Outlier Factor, LOF)

LOF so sánh mật độ địa phương xung quanh một điểm với mật độ xung quanh hàng xóm của nó.

**工作方式：**
1. Vì mỗi điểm tìm kiếm $k$个 gần đây
2. 计算局部可达密度 (nhiều lượng khả năng tiếp cận địa phương), tức là khu vực lân cận có nhiều mật độ
3. So sánh mật độ của mỗi điểm với mật độ của hàng xóm
4. Nếu mật độ của một điểm thấp hơn so với hàng xóm, đó là điểm tách biệt.

**LOF 得分：**
- 接近 1.0: mật độ gần với hàng xóm, bình thường
- Tăng hơn 1.0: mật độ thấp hơn hàng xóm, có thể bất thường
- 远大于1.0, ví dụ: hơn 2.0: mật độ đáng kể thấp hơn, rất có thể bất thường

 Localization rất quan trọng. 设数据集 có hai : chứa 1000 điểm mật độ và chứa 50 điểm 稀疏──稀疏 边缘 điểm không bình thường, nó có 50 điểm lân cận; nhưng nếu điểm lân cận mật hơn nó, nó có thể nắm bắt các chi tiết như vậy trên toàn bộ.

**优点：**检测局部异常, tức là bất thường trong vùng lân cận, ngay cả khi toàn bộ địa điểm không bất thường.

**缺点：**Trong tập dữ liệu lớn, chậm, đơn giản thực hiện$O(n^2)$; đối với $k$∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

### 方法比较(So sánh)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (Phác động đánh giá)

异常检测器比分类器更难评估:

- **极端类别不平衡。**
- **AUROC 会误导。**Trong những tình huống bất cân nghiêm trọng, ngay cả khi mô hình bị bỏ lỡ hầu hết các bất bình thường dưới giá trị thực tế, AUROC cũng có thể rất tốt.
- **更好的指标：**前 k 项精确率(Precision@k,前 $k$个标记项中多少是真异常) 、精确率召回率曲线下面积 (AUPRC), cũng như tỷ lệ召回 dưới tỷ lệ giả định dương tính.

```mermaid
flowchart LR
    A[原始数据] --> B[只用正常数据训练]
    B --> C[对所有测试数据评分]
    C --> D[按异常得分排序]
    D --> E[评估排名前 K 的标记项]
    E --> F[前 K 项精确率 / AUPRC]

    style A fill:#f9f,stroke:#333
    style F fill:#9f9,stroke:#333
```

### 异常检测流水线(Đường ống phát hiện bất động sản)

实践中采用以下流程:

1. **收集基线数据。**Trong trường hợp lý tưởng, chọn đã biết không có bất thường hoặc bất thường rất ít thời gian.
2. **特征工程。**Các đặc điểm ban đầu được thêm vào các đặc điểm, chẳng hạn như số liệu phân tích, thời gian, tỷ lệ.
3. **训练检测器。**Trong cơ sở dữ liệu phù hợp, để mô hình học tập  bình thường 
4. **对新数据评分。**Mỗi bài kiểm tra mới đều có điểm khác nhau.
5. **选择阈值。**确定分截断点──这是业务决策:值越高,误报越少,漏掉异常越多──
6. **告警与调查。**sẽ đánh dấu điểm giao cho nhân tạo phản hồi hoặc tự động phản ứng.
7. **收集反馈。**记录标记项是真异常还是错误报, sử dụng các bộ kiểm tra đánh giá dữ liệu này,并持续调整值──

流水线永远不会一劳永逸── dữ liệu phân bố sẽ thay đổi, các loại khác thường mới sẽ xuất hiện, giá trị cần được điều chỉnh──把异常检测视为持续运行的系统,而不是一次性模型──

```figure
f3-anomaly-fence
```

## 动手实现(Construit It)

`code/anomaly_detection.py`Mã Trung từ 0 thực hiện Z 分数、IQR 和孤立森林──

### Z 分数检测器(Z-Score Detector)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

Thực hiện đơn giản và định lượng, chỉ khi một đặc điểm vượt quá giá trị thì đánh dấu điểm này.

### 四分位距检测器 (IQR Detector)

```python
def iqr_detect(X, factor=1.5):
    q1 = np.percentile(X, 25, axis=0)
    q3 = np.percentile(X, 75, axis=0)
    iqr = q3 - q1
    iqr[iqr == 0] = 1.0
    lower = q1 - factor * iqr
    upper = q3 + factor * iqr
    outside = (X < lower) | (X > upper)
    return outside.any(axis=1)
```

### Từ零实现孤立森林 (từ Zero)

Từ không thực hiện qua xây dựng cây cách ly, tự chia các đặc điểm không gian:

```python
def _c_factor(n):
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (np.log(n - 1) + 0.5772156649) - 2.0 * (n - 1.0) / n


class IsolationTree:
    def __init__(self, max_depth):
        self.max_depth = max_depth

    def fit(self, X, depth=0):
        n, p = X.shape
        if depth >= self.max_depth or n <= 1:
            self.is_leaf = True
            self.size = n
            return self
        self.is_leaf = False
        self.feature = np.random.randint(p)
        x_min = X[:, self.feature].min()
        x_max = X[:, self.feature].max()
        if x_min == x_max:
            self.is_leaf = True
            self.size = n
            return self
        self.threshold = np.random.uniform(x_min, x_max)
        left_mask = X[:, self.feature] < self.threshold
        self.left = IsolationTree(self.max_depth).fit(X[left_mask], depth + 1)
        self.right = IsolationTree(self.max_depth).fit(X[~left_mask], depth + 1)
        return self

    def path_length(self, x, depth=0):
        if self.is_leaf:
            return depth + _c_factor(self.size)
        if x[self.feature] < self.threshold:
            return self.left.path_length(x, depth + 1)
        return self.right.path_length(x, depth + 1)
```

隔离一个点的路径长度决定异常分,路径越短越异常──

`IsolationForest`类封装多棵树:

```python
class IsolationForest:
    def __init__(self, n_estimators=100, max_samples=256, seed=42):
        self.n_estimators = n_estimators
        self.max_samples = max_samples
        self.seed = seed
        self.trees = []
        self.n_train = 0

    def fit(self, X):
        self.n_train = X.shape[0]
        rng = np.random.RandomState(self.seed)
        self.trees = []
        sample_size = min(self.max_samples, X.shape[0])
        max_depth = int(np.ceil(np.log2(sample_size)))
        for _ in range(self.n_estimators):
            idx = rng.choice(X.shape[0], size=sample_size, replace=False)
            tree = IsolationTree(max_depth=max_depth)
            tree.fit(X[idx])
            self.trees.append(tree)
        return self

    def anomaly_score(self, X):
        avg_path = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                avg_path[i] += tree.path_length(X[i])
        avg_path /= self.n_estimators
        c = _c_factor(min(self.max_samples, self.n_train))
        return 2.0 ** (-avg_path / c) if c > 0 else np.zeros(X.shape[0])
```

归一化因子 `c(n)`(代码中 `_c_factor`) là bao gồm$n$个元素的二叉搜索树中失败搜索的期望路径长度,等于 `2 * H(n-1) - 2*(n-1)/n`, trong số đó `H`是调和数(Harmony Number) ⋅ giống như các bài viết rừng cách ly nguyên thủy,代码 đã sử dụng tiêu chuẩn gần như `H(i) ≈ ln(i) + 0.5772`(欧拉常数)  归结确保分数可比较不同规模数据集

### 演示场景(Demo kịch bản)

代码生成多个测试场景:

1. **带离群点的单簇。**2 Vị trí cao, ở trung tâm xa, được tiêm vào bất thường.
2. **多峰数据。**Có 3 kích thước và độ mật độ khác nhau, điểm khác nhau.
3. **高维数据。**50 đặc điểm, nhưng đặc điểm khác nhau chỉ trong 5 đặc điểm.

Mỗi bài thuyết trình sử dụng tỷ lệ chính xác, tỷ lệ triệu hồi, F1 và Precision@k

## 实际应用( Sử dụng nó)

Sử dụng thư viện thực hiện, chứ không phải thực hiện từ không:

```python
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)
predictions = iso.predict(X_test)

lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
lof.fit(X_train)
predictions = lof.predict(X_test)
```

chú ý,`contamination`设置预期异常比例──设置正确 rất quan trọng: quá thấp sẽ bỏ qua bất thường, quá cao sẽ tạo ra báo cáo sai lầm──

`anomaly_detection.py`Mã trong đó được so sánh trên cùng dữ liệu từ zero thực hiện với sklearn.

### Skimen của 污染比例参数(sklearn 污染参数)

sklearn 中的 `contamination`Quyết định sẽ chuyển đổi số điểm bất thường tiếp theo thành giá trị dự đoán 2元, không thay đổi số điểm dưới cùng.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

 hai người đều có điểm số khác nhau, nhưng `iso_5`标记前 5%`iso_10`Nếu bạn không biết tỷ lệ bất thường thực sự, thường là như vậy, sẽ ô nhiễm được đặt là "động cơ", trực tiếp sử dụng điểm số nguyên thủy.

### 单类支持向量机 (một lớp SVM)

Đây là một thiết bị kiểm tra bất thường không giám sát đáng hiểu khác.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`Các yếu tố gần giống biểu hiện tỷ lệ bất thường.

### 自编码器方法预览(Tương tự mã hóa Phương pháp, Xem trước)

Bản lập trình tự mã hóa (Autoencoder) là một hệ thống học tập tập tập trung và tái tạo dữ liệu trong mạng thần kinh.

第3 阶段深度学习会介绍它, nhưng nguyên tắc là giống nhau:建模正常,标记偏离.

### 集成异常检测(Tình sát phát hiện bất thường)

Như cách tích hợp của bài học 11 cải thiện phân loại, tập hợp nhiều máy kiểm tra bất thường cũng có thể cải thiện kiểm tra.

1. 运行多个检测器, ví dụ như Z 分数、IQR、孤立森林、LOF
2. 将各检测器分归归一化到 [0, 1]
3. Đối với tỷ lệ kết hợp
4. 标记平均分超过值的点

Các phương pháp khác nhau có các mô hình thất bại khác nhau, do đó có thể giảm các sai báo cáo.

Các tập hợp phức tạp hơn sẽ được tăng cường độ tin cậy theo ước tính của các nhà kiểm tra. Nếu có chứa tập hợp chứng minh bất thường được biết, có thể đo độ tin cậy trên.

### 生产环境注意事项 (Phác thảo về sản xuất)

1. **阈值漂移（Threshold Drift）。**Sau khi phân bố dữ liệu thay đổi, giá trị cố định sẽ qua thời gian.
2. **告警疲劳（Alert Fatigue）。**误报太多,操作员就不再关注――先用较高值,减少报警并提高可靠性,建立信任后再降低――
3. **集成方案。**Trong sản xuất, nhiều máy kiểm tra, chỉ có nhiều phương pháp đồng ý đánh dấu bất thường, có thể giảm đáng kể các thông báo sai lầm.
4. **特征工程。**Các đặc điểm ban đầu là rất ít đủ, nên tham gia vào phân tích phân tích, tỷ lệ, thời gian và lĩnh vực của sự kiện tiếp theo.
5. **反馈循环（Feedback Loop）。**操作人员 điều tra các dấu hiệu được xác nhận hoặc loại bỏ, sẽ kết quả chống lại hệ thống.

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-anomaly-detector.md`: chọn合适检测器's quyết định kỹ năng
- `code/anomaly_detection.py`Từ không thực hiện Z 分数、IQR、孤立森林,并与 sklearn so sánh

### 选择值(Sử một ngưỡng)

n thường xuyên, cần phải đưa ra quyết định hai chiều.

考虑两种场景:
- **欺诈检测。**漏掉欺诈成本高, bao gồm từ chối thanh toán và mất niềm tin khách hàng; báo cáo sai lầm chỉ cần nhà phân tích dành 5 phút để điều tra.
- **设备维护。**误报引发不必停机,成本50.000 美元;漏掉故障 có nghĩa là 500.000 美元维修──应设置值平衡两种成本──

Trong hai trường hợp, giá trị tốt nhất phụ thuộc vào tỷ lệ chi phí giả tích cực và giả âm.

### 扩展到生产(Tăng quy mô đến sản xuất)

Thực tế trong môi trường sinh sản:

1. **批量训练、在线评分。**定期, ví dụ hàng ngày hoặc hàng tuần, sử dụng mô hình đào tạo dữ liệu bình thường gần đây; mỗi quan sát mới đạt đến thời điểm ngay lập tức.
2. **特征计算必须一致。**Nếu tập luyện sử dụng 30 天滚动统计量, cho các tính năng tính toán mới cần 30 天历史,应缓存 cần lịch sử.
3. **监控得分分布。**Theo sự thay đổi của điểm số bất thường. Nếu điểm trung bình tăng, có thể là sự thay đổi dữ liệu, cũng có thể là mô hình quá thời gian.
4. **可解释性（Explainability）。**标记异常时说明原因──Z 分数:特征 X cao hơn mức bình thường 4.2 个标准差──孤立森林:此点平均经过3.1次分裂就被隔离,正常点需要8.5次──

## 练习(Các bài tập)

1. **阈值调优。**Từ 1.0 đến 5.0 chạy máy kiểm tra số phân Z, vẽ tỉ lệ chính xác và tỷ lệ quay lại của các giá trị.

2. **多变量异常。**Xây dựng dữ liệu hai chiều, làm cho mỗi đặc điểm độc lập nhìn thấy đều bình thường, nhưng các cấu trúc khác thường, chẳng hạn như cách xa chủ nhân  đối với các góc đường.

3. **从零实现 LOF。**Sử dụng K gần thực hiện các yếu tố phân nhóm địa phương, trên cùng dữ liệu với LocalOutlierFactor của sklearn so sánh.$k=10$和 $k=50$- Tôi không biết.$k$Sự lựa chọn ảnh hưởng đến kết quả như thế nào?

4. **流式异常检测。** sửa đổi kiểm tra số Z, biến nó phù hợp với môi trường dòng chảy: New Point Arrival, sử dụng thuật toán trên mạng Welford cập nhật vận hành giá trị trung bình và tỷ lệ khác nhau.

5. **真实评估。** chọn có tập dữ liệu khác thường được biết đến, ví dụ như Kaggle  thẻ tín dụng gian lận dữ liệu.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 异常（Anomaly） | “离群点、不寻常点” | 显著偏离正常数据预期模式的数据点 |
| 点异常（Point Anomaly） | “单个奇怪的值” | 无论上下文如何都不寻常的单个观测 |
| 上下文异常（Contextual Anomaly） | “正常值，错误上下文” | 在时间、地点等给定上下文中不寻常，但在其他上下文可能正常的观测 |
| 孤立森林（Isolation Forest） | “随机分裂找离群点” | 通过比正常点更少的分裂隔离异常的随机树集成 |
| 局部离群因子（Local Outlier Factor） | “与邻居比较密度” | 标记局部密度远低于邻居密度的点的方法 |
| Z 分数（Z-Score） | “离均值多少个标准差” | $(x - \text{mean}) / \text{std}$，以标准差为单位衡量点偏离中心的距离 |
| 四分位距（IQR） | “四分位间距” | $Q3 - Q1$，衡量中间 50% 数据的离散程度，用于鲁棒离群检测 |
| 污染比例（Contamination） | “预期异常比例” | 告诉检测器应将多少比例数据标为异常的超参数 |
| 前 k 项精确率（Precision@k） | “前 k 个标记中多少是真的” | 仅对最可疑的 $k$ 个点计算精确率，适用于不平衡异常检测 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 汇总所有阈值下精确率与召回率表现的指标，对不平衡数据优于 AUROC |

## 延伸阅读(Vì tiếp tục đọc)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf): isolação森林原始论文
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388):LOF 原始论文
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html):sklearn tất cả các bài kiểm tra bất thường
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882): Thông tin tổng thể về các phương pháp kiểm tra bất thường
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173): Bước thực tế để so sánh 10 phương pháp trên tập dữ liệu thực tế
