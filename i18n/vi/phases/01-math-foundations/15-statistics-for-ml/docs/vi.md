# 机器学习统计学(Tương lệ thống kê cho học máy)

> 统计学 để bạn biết, mô hình là thực sự hiệu quả, hoặc chỉ là tình cờ chạy.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率与分布，Probability and Distributions）、第 07 课（贝叶斯定理，Bayes' Theorem）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ 0 tính toán mô tả thống kê, Pierson/Spiermann liên quan đến các hệ số và các phương diện khác biệt
- 执行假设检验(t 检验、卡方检验),并正确解释 p 值和置信区间
- Sử dụng tự trợ重采样(Bootstrap Resampling), trong trường hợp không có giả định phân phối
- Sử dụng hiệu ứng quy mô (Effect Size) phân biệt quan trọng thống kê và thực tế quan trọng

## 问题(Vấn đề)

Bạn đã tập luyện hai mô hình. Mô hình A đạt điểm 0,87 trên tập hợp thử nghiệm, mô hình B đạt điểm 0,89. Bạn đã triển khai mô hình B.

模型B 实际上并未胜过模型A──0.02 差异是噪音──测试集太小,或方差太大,或两者兼有──你把伪装成改进的随机波动发布出去──

Những điều này tiếp tục xảy ra: Caggle  xếp hạng  bài viết không thể trả lời A/B  kiểm tra chỉ với vài trăm mẫu được tuyên bố là người chiến thắng.

统计 học cung cấp các công cụ phân biệt tín hiệu và tiếng ồn. Nó cho bạn biết khi nào sự khác biệt là thực, nên có nhiều hiểu biết, cũng như cần bao nhiêu dữ liệu để tin kết quả.

## 核心概念 (Phái niệm)

### 描述性统计:概括数据(Statistics mô tả: Kết luận dữ liệu của bạn)

Trước khi xây dựng, cần phải hiểu trước các mô hình dữ liệu.

**集中趋势度量（Measures of Central Tendency）**回答中心在哪里?

```text
均值：  所有值的总和 / 数量
        mu = (1/n) * sum(x_i)

中位数：排序后位于中间的值
        对异常值鲁棒。对于 [1, 2, 3, 4, 1000]，均值为 202，
        但中位数为 3。

众数：  出现次数最多的值
        对分类数据有用；对连续数据，通常提供不了多少信息。
```

平均值 là điểm cân bằng, trung位数 là vị trí trung gian.$\text{mean} \gg \text{median}$(Tỷ tỷ người gây ra sự biến động);$\text{mean} \ll \text{median}$(简单样本造成左偏)

**离散程度度量（Measures of Spread）**                                                                                                                                                                                                                                                              

```text
方差：      与均值的偏差平方的平均值
            sigma^2 = (1/n) * sum((x_i - mu)^2)

标准差：             方差的平方根
                     sigma = sqrt(sigma^2)
                     与数据单位相同，因此更容易解释。

极差：      max - min
            对异常值敏感，单独使用几乎没有价值。

IQR：       Q3 - Q1（四分位距，Interquartile Range）
            中间 50% 数据的范围。
            对异常值鲁棒，用于箱线图和异常值检测。
```

**百分位数（Percentiles）**Để phân chia dữ liệu sau thứ tự thành 100 等份──第25百分位数(Q1) cho thấy 25% giá trị thấp hơn điểm này──第50百分位数 là trung位数,第75百分位数 là Q3──

```text
用于延迟监测：
  P50 = 延迟中位数            （典型用户体验）
  P95 = 第 95 百分位数        （较差，但不是最坏情况）
  P99 = 第 99 百分位数        （尾延迟，常为中位数的 10 倍）
```

Trong học máy, suy luận về sự chậm trễ, phân bố dự đoán và phân bố sai lầm cũng cần phải quan tâm đến tỷ lệ phần trăm.

**样本统计量与总体统计量（Sample vs Population Statistics）。**根据样本计算方差时,除以 $(n-1)$Không phải$n$ Đây được gọi là Bessel's Correction), được sử dụng để bù đắp mẫu trung bình không bằng với ảnh hưởng của tổng thể thực tế.$n$会系统性低估真实方差; sử dụng $(n-1)$n có được một ước tính không có

```math
\begin{aligned}
\text{Population variance:} \quad \sigma^2 &= \frac{1}{N} \sum (x_i - \mu)^2 \\
\text{Sample variance:} \quad s^2 &= \frac{1}{n-1} \sum (x_i - \bar{x})^2
\end{aligned}
```

实践中,$n$ rất lớn (răm ngàn mẫu) khi, sự khác biệt có thể bị bỏ qua;$n$Khi khác nhau là rất quan trọng.

### 相关性:变量如何共同变化(Tình tương quan: Làm thế nào các biến di chuyển cùng nhau)

相关性(sự tương quan) đo lường cường độ và hướng của mối quan hệ liên quan giữa hai biến động.

**皮尔逊相关系数（Pearson Correlation Coefficient）**衡量线性关联:

```text
r = sum((x_i - x_bar)(y_i - y_bar)) / (n * s_x * s_y)

r = +1:  完全正线性关系
r = -1:  完全负线性关系
r =  0:  没有线性关系（但可能存在非线性关系！）

范围：[-1, 1]
```

n quan hệ giả định liên quan là tuyến tính, và hai biến đều gần như tuân theo phân bố đúng dạng.$r$Từ 0,1 đến 0,9...

**斯皮尔曼秩相关（Spearman Rank Correlation）**衡量单调关联:

```text
1. 将每个值替换为其秩（1, 2, 3, ...）
2. 对秩计算皮尔逊相关系数

斯皮尔曼相关能捕捉任何单调关系，而不只是线性关系。
如果 y = x^3，皮尔逊给出 r < 1，斯皮尔曼则给出 rho = 1。
```

**各自的适用场景：**

```text
皮尔逊：    两个变量均连续且近似正态。
            你专门关心线性关系。
            没有极端异常值。

斯皮尔曼：  有序数据（排名、评分）。
            数据不服从正态分布。
            你怀疑存在单调但非线性的关系。
            存在异常值。
```

**黄金规则：**相关不代表因果──冰淋销量与溺水死亡人数相关,因为 cả hai đều tăng vào mùa hè──模型准确率与参数数数相关,但增加参数不会自动提高准确率,参见过拟合(Overfitting)──

### 协方差矩阵(Matrix sự tương tác)

 Sự khác biệt giữa hai biến thể (covariance) đo lường cách chúng thay đổi chung:

```text
Cov(X, Y) = (1/n) * sum((x_i - x_bar)(y_i - y_bar))

Cov(X, Y) > 0:  X 和 Y 倾向于共同增加
Cov(X, Y) < 0:  X 增加时，Y 倾向于减小
Cov(X, Y) = 0:  没有线性共同变化
```

 Đối với $d$个特征, 协方差矩阵 $C$Là một $d \times d$矩阵, trong số đó $C[i][j] = \mathop{\mathrm{Cov}}(\text{feature}_i, \text{feature}_j)$◊ đối với các yếu tố$C[i][i]$Y là sự khác biệt trong các đặc điểm.

```text
C = | Var(x1)      Cov(x1,x2)  Cov(x1,x3) |
    | Cov(x2,x1)  Var(x2)      Cov(x2,x3) |
    | Cov(x3,x1)  Cov(x3,x2)  Var(x3)     |

性质：
  - 对称：C[i][j] = C[j][i]
  - 半正定：所有特征值 >= 0
  - 对角线 = 方差
  - 非对角线 = 协方差
```

**与主成分分析（Principal Component Analysis，PCA）的联系。**PCA đối với các mô hình so sánh so sánh phân tích đặc điểm. Chất lượng so sánh là thành phần chính của nó. Chất lượng đặc điểm cho bạn biết các thành phần chính đã nắm bắt được bao nhiêu so sánh so sánh. Đây chính là nội dung của bài học thứ 10, nhưng bây giờ bạn đã biết tại sao nên phân tích các mô hình so sánh: nó mã hóa tất cả các mối quan hệ hai tuyến trong dữ liệu.

**与相关性的联系。**相关矩阵是标准化变量 (từ nhau phân biệt theo chuẩn差) 的协方差矩阵.$[-1, 1]$Trong

### 假设检验(Phân tích giả thuyết)

假设 kiểm tra là một khuôn khổ của việc đưa ra quyết định dưới sự không chắc chắn. Trước tiên đưa ra một đề xuất, lại thu thập dữ liệu, đánh giá liệu dữ liệu có phù hợp với đề xuất đó hay không.

**基本设定：**

```text
原假设（Null Hypothesis，H0）：默认假定，通常为“无效应”
备择假设（Alternative Hypothesis，H1）：你试图说明的情况

示例：
  H0：模型 A 与模型 B 的准确率相同
  H1：模型 B 的准确率高于模型 A
```

**p 值（p-value）**Trong giả định H0 là thực, quan sát ít nhất là xác suất của dữ liệu cùng cực với quan sát hiện tại.**不是**H0 là tỷ lệ có thể xảy ra. Đây là một sai lầm phổ biến nhất trong thống kê.

```text
p-value = P(data this extreme | H0 is true)

如果 p-value < alpha（通常为 0.05）：
    拒绝 H0。结果具有“统计显著性”。
如果 p-value >= alpha：
    无法拒绝 H0。证据不足。
    这并不意味着 H0 为真。
```

**置信区间（Confidence Interval，CI）**给出参数的合理取值范围:

```text
均值的 95% 置信区间：
    x_bar +/- z * (s / sqrt(n))

其中，95% 置信水平对应 z = 1.96

解释：如果多次重复这个实验，计算出的区间中有 95%
会包含真实均值。这并不意味着真实均值
落在这个特定区间中的概率是 95%。
```

置信区间的宽度反映精度──区间宽意味着不确定性高,区间窄意味着估算精密, nhưng nếu dữ liệu có thiên vị, không nhất thiết là chính xác──

### t 检验(Testi nghiệm t)

t 检验比较平均值, có vài hình thức:

**单样本 t 检验（One-Sample t-Test）：** Tổng giá trị trung bình có khác với một giả định nào đó không?

```math
\begin{aligned}
t &= \frac{\bar{x} - \mu_0}{s / \sqrt{n}} \\[4pt]
\text{degrees of freedom} &= n - 1
\end{aligned}
```

**双样本 t 检验（独立，Two-Sample t-Test）：**两组平均值是否不同?

```text
t = (x_bar_1 - x_bar_2) / sqrt(s1^2/n1 + s2^2/n2)

这是韦尔奇 t 检验（Welch's t-Test），不假定方差相等。
除非有明确理由假定等方差，否则应始终使用韦尔奇检验。
```

**配对 t 检验（Paired t-Test）：**测量成对出现时 ():

```text
对每一对计算 d_i = x_i - y_i
然后对 d_i 值执行以 mu_0 = 0 为基准的单样本 t 检验
```

配对 t 检验在机器学习中很常见: để hai mô hình chạy trên cùng 10折交叉验证折, từng đối với điểm số.

### 卡方检验(Chi-quad Test)

卡方检查检查观测频率是否与期望频率数相符,适用于分类数据──

```text
chi^2 = sum((observed - expected)^2 / expected)

示例：语言模型输出在各类别上的分布，
是否与训练分布一致？

类别          观测       期望
正类           120        100
负类            80        100
chi^2 = (120-100)^2/100 + (80-100)^2/100 = 4 + 4 = 8

自由度为 1 时，chi^2 = 8 对应 p < 0.005。
差异显著。
```

### 机器学习模型的 A/B 测试(A/B Testing for ML Models)

A/B 测试 trong máy học khác với A/B 测试 trên trang web.

```text
1. 相同测试集：     两个模型必须在完全相同的数据上评估。
                   测试集不同会使比较失去意义。

2. 多个指标：       仅准确率不够，还需要精确率、
                   召回率、F1、延迟和公平性指标。

3. 方差：           使用交叉验证或自助法估计
                   每个指标的方差，而不只是点估计。

4. 数据泄漏：       如果模型选择期间用过测试集，
                   比较就会有偏。应留出最终测试集。
```

**流程：**

```text
1. 定义指标与显著性水平（alpha = 0.05）
2. 在相同的 k 折交叉验证划分上运行两个模型
3. 收集配对得分：[(a1, b1), (a2, b2), ..., (ak, bk)]
4. 计算差值：d_i = b_i - a_i
5. 对差值执行配对 t 检验
6. 检查：平均差值是否显著不同于 0？
7. 计算平均差值的置信区间
8. 计算效应量（Cohen's d），判断实际显著性
```

### 统计显著性与实际显著性 (Bản nghĩa thống kê so với ý nghĩa thực tế)

Kết quả có thể đáng kể về mặt thống kê, nhưng thực tế là vô nghĩa. Khi có đủ dữ liệu, sự khác biệt nhỏ cũng sẽ trở nên đáng kể về mặt thống kê.

```text
示例：
  模型 A 准确率：0.9234
  模型 B 准确率：0.9237
  n = 1,000,000 个测试样本
  p-value = 0.001

统计显著吗？是。
实际显著吗？0.03% 的提升不足以抵偿
部署新模型的工程成本。
```

**效应量（Effect Size）** Sự khác biệt về số lượng có nhiều, không phụ thuộc vào số lượng mẫu:

```math
\begin{aligned}
\text{Cohen's } d &= \frac{\text{mean}_1 - \text{mean}_2}{\text{pooled\_std}} \\[4pt]
d &= 0.2: \quad \text{small effect} \\
d &= 0.5: \quad \text{medium effect} \\
d &= 0.8: \quad \text{large effect}
\end{aligned}
```

始终同时报告 p 值和效应量──p 值告诉你差异是否真实,效应量告诉你差异是否重要──

### 多重比较问题(Problem so sánh nhiều lần)

Khi kiểm tra nhiều giả thuyết, có một số kết quả sẽ ngẫu nhiên 显著──如果在$\alpha = 0.05$Sau khi tiến hành 20 lần kiểm tra, ngay cả khi không có bất kỳ hiệu ứng thực tế nào, cũng dự kiến sẽ xuất hiện 1 陽性 giả.

```text
P(at least one false positive) = 1 - (1 - alpha)^m

m = 20 次检验，alpha = 0.05：
P(false positive) = 1 - 0.95^20 = 0.64

出现至少一个假阳性的概率为 64%。
```

**邦费罗尼校正（Bonferroni Correction）：**sẽ$\alpha$Ngoài số lần kiểm tra

```text
校正后 alpha = alpha / m = 0.05 / 20 = 0.0025

只有 p-value < 0.0025 时才拒绝 H0。
保守但简单。检验独立时适用。
```

Trong việc học máy, theo nhiều chỉ số so sánh mô hình, kiểm tra nhiều cấu trúc siêu tham số, hoặc đánh giá trên nhiều tập dữ liệu, tất cả phải quan tâm đến vấn đề này.

### 自助法(Bộ trình bootstrap)

Thuốc tự trợ (Bootstrap) thông qua dữ liệu có thể lấy lại các mẫu, phân bố mẫu của ước tính thống kê, không cần phải giả định về phân bố tầng dưới.

**算法：**

```text
1. 你有 n 个数据点
2. 有放回地抽取 n 个样本（有些点出现多次，
   有些完全没有出现）
3. 在该自助样本上计算统计量
4. 重复 B 次（通常 B = 1000 到 10000）
5. 自助统计量的分布近似于
   抽样分布
```

**自助法置信区间（百分位数法）：**

```text
将 B 个自助统计量排序
95% CI = [第 2.5 百分位数，第 97.5 百分位数]
```

**自助法为何对机器学习重要：**

```text
- 测试集准确率是点估计，自助法能给出
  置信区间。
- 不能假定指标分布是正态的（特别是
  AUC、F1、前 k 项精确率）。
- 自助法适用于任意统计量：中位数、两个均值的比值、
  两个模型之间的 AUC 差异。
- 不需要闭式公式。
```

**用于模型比较的自助法：**

```text
1. 获取模型 A 和模型 B 在相同测试集上的预测
2. 每次自助迭代：
   a. 对测试索引有放回重采样
   b. 在重采样集合上计算 metric_A 和 metric_B
   c. 存储 diff = metric_B - metric_A
3. 差异的 95% CI：
   [差值的第 2.5 百分位数，差值的第 97.5 百分位数]
4. 如果 CI 不包含 0，差异就显著
```

Nó so với t 检查更鲁棒, vì không làm giả định phân bố.

### 参数检验与非参数检验(Parametric vs Non-parametric Test)

**参数检验（Parametric Tests）**假定特定分布 (thường là đúng trạng thái):

```text
t 检验：        假定数据正态分布（或 n 较大时借助中心极限定理）
方差分析 ANOVA：假定正态性与等方差
皮尔逊 r：      假定二元正态性
```

**非参数检验（Non-parametric Tests）**Không phân bố giả định:

```text
曼-惠特尼 U：       比较两组（替代独立 t 检验）
威尔科克森符号秩：  比较配对数据（替代配对 t 检验）
斯皮尔曼 rho：      秩相关（替代皮尔逊相关）
克鲁斯卡尔-沃利斯： 比较多组（替代方差分析）
```

**何时使用非参数检验：**

```text
- 样本量小（n < 30），且数据明显非正态
- 有序数据（评分、排名）
- 存在无法移除的严重异常值
- 偏斜分布
```

**何时使用参数检验：**

```text
- 样本量大（中心极限定理使检验统计量近似正态）
- 数据大致对称，且没有极端异常值
- 需要更高统计功效（更擅长检测真实差异）
```

机器学习实验中的 $n$Thông thường rất nhỏ (với 5 hoặc 10 个交叉验证折), vì vậy, Wilcoxon Signed-Rank Test)等非参数检验往往比 t 检验更合适──

### Trung tâm极限定理: thực tế意义(Central Limit Theorem: Implications thực tế)

Trung tâm极限定理(Central Limit Theorem,CLT) chỉ ra, theo $n$增大, bất kể phân bố tổng thể tầng dưới thế nào, phân bố giá trị trung bình mẫu đều hướng về phân bố đúng đắn.

```text
如果 X_1, X_2, ..., X_n 独立同分布，均值为 mu、方差为 sigma^2：

    X_bar ~ Normal(mu, sigma^2 / n)    as n -> infinity

大多数情况下 n >= 30 即可适用。
对于高度偏斜的分布，可能需要 n >= 100。
```

**这为何对机器学习重要：**

```text
1. 为聚合指标上的置信区间和 t 检验提供依据
2. 解释为何即使各个交叉验证折差异很大，跨折求平均
   仍能得到稳定估计
3. 小批量梯度下降有效，是因为一个批次中的平均梯度
   近似真实梯度（中心极限定理发挥作用）
4. 集成方法：对多个模型的预测求平均，得到的输出
   比任何单个模型都更稳定
```

**中心极限定理不能做什么：**

```text
- 不会使数据变成正态，而是使样本均值趋于正态。
- 不适用于方差无限的重尾分布
  （柯西分布）。
- 不适用于相依数据（未经校正的时间序列）。
```

### 机器学习论文中的常见统计错误(Phạm vi thống kê phổ biến trong các bài ML)

1. **在训练集上测试。**Nó sẽ dẫn đến quá trình chuẩn bị.

2. **没有置信区间。**Chỉ báo số chỉ số chính xác mà không có sự không chắc chắn, khiến kết quả không thể được xác minh và xác minh.

3. **忽略多重比较。**测试 50 bài đăng, chỉ báo tốt nhất một người không chính xác, sẽ tăng tỷ lệ dương tính giả mạo.

4. **混淆统计显著性与实际显著性。**Tỷ lệ xác thực tăng 0.01%, ngay cả khi giá trị p là 0.001, cũng không có ý nghĩa thực tế.

5. **对不平衡数据使用准确率。**Trong 99% đối với các tập dữ liệu tiêu cực đạt 99% tỷ lệ chính xác, có nghĩa là mô hình không được học.

6. **挑选有利指标。**Chỉ báo mô hình đạt được chỉ số.

7. **训练/测试划分之间泄漏信息。**Trong phân chia trước phân tích, hoặc sử dụng dữ liệu dự đoán quá khứ trong tương lai.

8. **小测试集且不估计方差。**Trong 100 mẫu, đánh giá cho thấy tăng 2% là tiếng ồn, không phải là tín hiệu.

9. **数据不独立却假定独立。**Ví dụ: từ hình ảnh y tế của cùng bệnh nhân, hoặc nhiều câu trong cùng tài liệu.

10. **p 值操纵（P-hacking）。**尝试不同检查,集或排除标准, cho đến khi có được $p < 0.05$Kết quả chỉ là quá trình tìm kiếm tạo ra giả thuyết.

## 动手实现(Xây dựng nó)

Bạn sẽ thực hiện:

1. **从零计算描述性统计量**(giới hạn, trung bình, số lượng, tiêu chuẩn khác nhau, tỷ lệ, khoảng cách)
2. **相关函数**(Phirsoon, Sphyrman và cộng đồng khác nhau)
3. **假设检验**(单样本 t 检验、双样本 t 检验、卡方检验)
4. **自助法置信区间**(Điều hợp cho số liệu thống kê tùy ý, không cần giả định)
5. **A/B 测试模拟器**(tạo dữ liệu, kiểm tra, kiểm tra loại 1 và loại 2 sai lầm)
6. **统计显著性与实际显著性演示**(mô tả lớn $n$Làm thế nào để làm mọi thứ rõ ràng

Tất cả từ không thực hiện, chỉ sử dụng `math`和 `random`Không cần đùa, cũng không cần đùa.

```figure
f3-bootstrap-resample
```

## 关键术语(Key Terms)

| 术语 | 定义 |
|---|---|
| 均值（Mean） | 数值之和除以数量，对异常值敏感。 |
| 中位数（Median） | 排序后数据的中间值，对异常值鲁棒。 |
| 标准差（Standard Deviation） | 方差的平方根，以原始单位衡量离散程度。 |
| 百分位数（Percentile） | 给定比例的数据低于该值。 |
| 四分位距（Interquartile Range，IQR） | Q3 减去 Q1，即中间 50% 数据的跨度。 |
| 皮尔逊相关（Pearson Correlation） | 衡量两个变量的线性关联，范围为 $[-1, 1]$。 |
| 斯皮尔曼相关（Spearman Correlation） | 使用秩衡量单调关联。 |
| 协方差矩阵（Covariance Matrix） | 所有特征之间两两协方差组成的矩阵。 |
| 原假设（Null Hypothesis） | 默认假定无效应或无差异。 |
| p 值（p-value） | 原假设为真时，出现如此极端数据的概率。 |
| 置信区间（Confidence Interval） | 给定置信水平下参数的合理取值范围。 |
| t 检验（t-test） | 使用 t 分布检验均值是否显著不同。 |
| 卡方检验（Chi-squared Test） | 检验观测频数是否不同于期望频数。 |
| 效应量（Effect Size） | 不依赖样本量的差异大小，常用 Cohen's d。 |
| 邦费罗尼校正（Bonferroni Correction） | 将显著性阈值除以检验次数，以控制假阳性。 |
| 自助法（Bootstrap） | 通过有放回重采样估计抽样分布。 |
| 第一类错误（Type I Error） | 假阳性：H0 为真时拒绝 H0。 |
| 第二类错误（Type II Error） | 假阴性：H0 为假时未能拒绝 H0。 |
| 统计功效（Statistical Power） | 正确拒绝错误 H0 的概率。功效 = 1 减去第二类错误率。 |
| 中心极限定理（Central Limit Theorem） | 随样本量增大，样本均值趋向正态分布。 |
| 参数检验（Parametric Test） | 假定数据服从特定分布，通常为正态。 |
| 非参数检验（Non-parametric Test） | 不作分布假设，基于秩或符号进行检验。 |
