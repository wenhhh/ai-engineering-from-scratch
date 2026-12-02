# 时间序列基础(Thông tắc cơ bản của chuỗi thời gian)

> nghệ thuật quá khứ thực sự có thể dự đoán kết quả tương lai, giả định là kiểm tra bình ổn.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để phân chia dòng thời gian (Times Series) thành xu hướng, thời tiết và chênh lệch,并 kiểm tra tính ổn định (Stationarity)
- 实现滞后特征 (Làc tính năng) và滚动统计量 (Rolling Statistics),将时间序列转换为监督学习问题
- 构建前向验证(Walk-Forward Validation) framework, ngăn chặn sự rò rỉ dữ liệu trong tương lai
- 解释 tại sao việc phân chia tựa khóa không phù hợp với chuỗi thời gian, và cho thấy sự khác biệt về hiệu suất giữa nó và phân chia thời gian chính xác

## 问题(Vấn đề)

Bạn có dữ liệu theo thời gian: doanh số bán hàng hàng ngày, nhiệt độ hàng giờ, tốc độ sử dụng CPU mỗi phút, giá cổ phiếu hàng tuần. Bạn muốn dự đoán giá trị tiếp theo, tuần sau, quý sau.

Bạn lấy ra các công cụ học máy tiêu chuẩn:随机划分训练和测试集,交叉验证,输入特征矩阵,输出预测, mỗi bước đều sai.

时间序列 phá vỡ giả thuyết phụ thuộc vào máy học tiêu chuẩn. 样本 không độc lập, nhiệt độ ngày hôm nay phụ thuộc vào ngày hôm qua. 随机划分让未来信息泄漏 into the past.

随机交叉验证准确率 95% của mô hình, trong thời gian thực có thể chỉ có 55% trong thời gian thực.

Bài này giới thiệu kiến thức cơ bản: dữ liệu thời gian có gì khác nhau, làm thế nào để thực sự đánh giá mô hình, và làm thế nào để chuyển chuỗi thời gian thành mô hình học máy tiêu chuẩn có thể sử dụng các đặc điểm.

## 核心概念 (Phái niệm)

### 时间序列有何不同(Điều gì làm cho chuỗi thời gian khác nhau)

标准机器学习假设独立同分布: Mỗi mẫu đều độc lập với mẫu khác, từ cùng một phân bố rút ra.

- **不独立。**Giá cổ phiếu ngày hôm nay phụ thuộc vào ngày hôm qua, doanh số bán hàng tuần này liên quan đến tuần trước.
- **不同分布。**Chia sẻ theo thời gian thay đổi, tình hình bán hàng trong tháng khác với 3 tháng.

Những sự khác biệt này không phải là những điều nhỏ, sẽ thay đổi các đặc điểm xây dựng, cách đánh giá mô hình, cũng như những thuật toán nào hiệu quả.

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

Trong học tập máy chuẩn, mô hình có thể được trao đổi,打乱序序不会改变任何东西―― trong học tập thời gian,序序决定一切,打乱会破坏信号――

### 时间序列的组成(Các thành phần của một chuỗi thời gian)

Mỗi bộ tựa thời gian được tạo thành từ các bộ phận sau đây:

```mermaid
flowchart TD
    A[观测时间序列] --> B[趋势]
    A --> C[季节性]
    A --> D[残差 / 噪声]

    B --> E[长期方向：上升、下降、持平]
    C --> F[重复模式：每天、每周、每年]
    D --> G[去除趋势和季节性后的随机变化]
```

- **趋势（Trend）：**长期方向, ví dụ doanh thu tăng trưởng hàng năm 10%, nhiệt độ toàn cầu tăng.
- **季节性（Seasonality）：**Theo mô hình cố định, bán lẻ tăng vào tháng 12, lượng空调 đạt đỉnh vào tháng 7.
- **残差（Residual）：**Tránh ra xu hướng và phần còn lại sau mùa. Nếu phần còn lại trông giống như tiếng ồn trắng, hãy phân tích và nắm bắt tín hiệu.

### 平稳性 (năng thẳng)

Nếu tính thống kê của chuỗi thời gian, bao gồm giá trị trung bình, tỷ lệ khác biệt và tự liên quan, không thay đổi theo thời gian, thì gọi là nó ổn định.

**为何重要：**Trong mô hình được đào tạo trên dữ liệu tháng 1, giá trị trung bình được học khác với giá trị trung bình thực tế được trình bày trong tháng 2, do đó có những sai lầm hệ thống.

**如何检查：**按窗口计算滚动平均值和滚动标准差. Nếu chúng di chuyển,序列就不平稳.

**如何修复：**差分(Differencing) ――不建模原始值,而是建模相邻值的变化:

```math
\text{diff}[t] = \text{value}[t] - \text{value}[t-1]
```

Nếu một lần phân biệt không thể làm cho chuỗi ổn định, hãy làm lại một lần, đó là 2 giai đoạn phân biệt.

**示例：**

序列 原始:[100, 102, 106, 112, 120]
一阶差分: [2, 4, 6, 8]( vẫn có xu hướng tăng)
二阶差分:[2, 2, 2](恒定,即平稳)

Lịch trình ban đầu có xu hướng hai, một giai đoạn khác biệt sẽ biến nó thành xu hướng tuyến tính, hai giai đoạn khác biệt sẽ làm cho nó trở nên bình đẳng.

**正式检验：**增广迪基富勒检验(Augmented Dickey-Fuller,ADF) là phương pháp thống kê tiêu chuẩn kiểm tra ổn định. Ước gốc cho chuỗi không ổn định. Ước giá thấp hơn 0.05 时, có thể từ chối giả định gốc và phán xét cho ổn định.

### 自相关(Tự liên hệ)

自相关衡量时间 $t$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $t-k$,即过去 $k$步的值,相关程度有多大──自相关函数(Autocorrelation Function,ACF) vẽ mỗi滞后 $k$Đối với sự liên quan:

**ACF 告诉你：**
- 序列记忆有长时间. Nếu ACF trong 5 后滞降至零,5 步前的值就不再相关.
- Có phải có mùa hay không. Nếu ACF của dữ liệu tháng xuất hiện ở mức đỉnh 12 ở vị trí trễ, nó cho thấy có mùa hàng năm.
- 应创建多少滞后特征―― sử dụng cho đến khi ACF có thể bỏ qua cho đến khi trì hoãn――

**偏自相关函数（Partial Autocorrelation Function，PACF）**Nếu ngày hôm nay liên quan đến 3 天前, chỉ vì cả hai đều liên quan đến ngày hôm qua, thì PACF của 3 bị trì hoãn là 0, trong khi ACF không là 0.

### 滞后特征:将时间序列转为监督学习(Lag Features: Turning Time Series into Supervised Learning)

标准机器学习 cần các đặc điểm của矩阵 X và mục tiêu y, trong khi chuỗi thời gian chỉ cung cấp một chuỗi số giá trị.

以序列 [10, 12, 14, 13, 15] 创建滞后 1 和滞后 2 đặc điểm:

| lag_2 | lag_1 | target |
|-------|-------|--------|
| 10    | 12    | 14     |
| 12    | 14    | 13     |
| 14    | 13    | 15     |

Bây giờ bạn có được một vấn đề về trở lại tiêu chuẩn. Bất kỳ mô hình học máy nào, chẳng hạn như trở lại tuyến tính, tăng trưởng nhiệt độ, đều có thể dự đoán mục tiêu từ giá trị trễ.

Ngoài ra có thể xây dựng các đặc điểm sau:
- **滚动统计量：**gần đây k 个值的平均值,标准差,最小值,最大值
- **日历特征（Calendar Features）：**Ngày lễ, cuối tuần.
- **差分值：**相对上一步的变化
- **扩展统计量（Expanding Statistics）：**累累计平均值 累计和
- **比率特征（Ratio Features）：**Giá trị hiện tại / giá trị trung bình xoay, đo lường mức độ so với mức trung bình trong thời gian gần đây
- **交互特征（Interaction Features）：**lag_1 * ngày_of_week, biểu hiện tuần đối với ảnh hưởng của động lượng thay đổi

**用多少个滞后？**Xem các hàm liên quan. Nếu ACF đến 10 chậm lại là đáng kể, hãy sử dụng ít nhất 10 chậm lại. Nếu có thời tiết mùa, bạn có thể chứa 7 chậm lại, bạn cũng có thể chứa 14 hơn.

**目标对齐陷阱。**创建滞后时, mục tiêu phải là $t$Giá trị thời gian, tất cả các tính năng chỉ có thể sử dụng.$t-1$Hoặc dữ liệu sớm hơn... Nếu không ngờ...$t$Giá trị thời gian như một đặc điểm, bạn đã có được một máy dự đoán hoàn hảo, cũng như một mô hình hoàn toàn vô dụng. Đây là sai lầm phổ biến nhất trong công trình chuỗi thời gian.

### 前向验证(Walk-Forward Validation)

Đây là khái niệm quan trọng nhất của bài học này.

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

Chuyển tiến kiểm tra:
1. Sử dụng đến thời gian$t$DATA training
2. 预测时间 $t+1$,多步预测则预测 $t+1$Đến$t+k$
3. 将 cửa sổ di chuyển về phía trước
4. 重复

Mỗi thời gian thử nghiệm chỉ chứa tất cả dữ liệu sau khi tập luyện, không có rò rỉ trong tương lai, do đó có thể thực sự ước tính mô hình triển khai sau khi biểu hiện.

**扩展窗口（Expanding Window）**Sử dụng tất cả các khóa học dữ liệu lịch sử, cửa sổ liên tục tăng trưởng;**滑动窗口（Sliding Window）**Sử dụng cửa sổ tập luyện dài cố định, cửa sổ di chuyển về phía trước.

### ARIMA 的直觉(ARIMA trực giác)

ARIMA là mô hình chuỗi thời gian cổ điển, bao gồm ba phần:

- **自回归（Autoregressive，AR）：**根据过去值预测──AR(p) 使用最近 $p$个值.
- **单整（Integrated，I）：**通过差分实现平稳――I(d)  tiến hành $d$- Tôi không biết.
- **移动平均（Moving Average，MA）：**根据过去预测误差预测──MA(q) 使用最近 $q$个错差──

ARIMA(p, d, q) 组合三者──根据ACF/PACF 分析或自动搜索(auto-ARIMA) chọn $p$$d$$q$

Chúng ta không thực hiện ARIMA từ không, bởi vì nó cần tối ưu hóa số lượng vượt ra ngoài phạm vi của lớp học.

### 各方法的适用场景(Khi nào sử dụng gì)

| 方法 | 最适合 | 处理季节性 | 处理外部特征 |
|----------|---------|-------------------|------------------------|
| 滞后特征 + 机器学习 | 外部特征很多的表格数据 | 配合日历特征 | 是 |
| ARIMA | 单条单变量序列、短期预测 | SARIMA 变体 | 否，ARIMAX 有限支持 |
| 指数平滑（Exponential Smoothing） | 简单趋势加季节性 | 是，Holt-Winters | 否 |
| Prophet | 业务预测、节假日 | 是，傅里叶项（Fourier Terms） | 有限 |
| 神经网络（LSTM、Transformer） | 长序列、多条序列 | 学习得到 | 是 |

Đối với hầu hết các vấn đề thực tế, sự chậm trễ là điểm khởi đầu mạnh nhất. Nó tự nhiên hỗ trợ các đặc điểm bên ngoài, không yêu cầu sự ổn định, cũng dễ dàng để điều chỉnh.

### 预测跨度与策略(Tầm nhìn về các đường chân trời và chiến lược)

单步预测预测未来一步,多步预测未来多步. Có ba chiến lược:

**递归式（Recursive / Iterated）：**预测 next step,再将预测作为下一步输入――简单,但错误会积累,因为 mỗi lần dự đoán đều sử dụng một lần dự đoán trước, lỗi từng bước được lắp đặt――

**直接式（Direct）：**为每预测跨度单独训练模型――Model-1 预测 $t+1$,Model-5 预测 $t+5$Không có sự tích lũy sai lầm, nhưng mỗi mô hình có ít mô hình đào tạo hơn, mô hình không chia sẻ thông tin.

**多输出（Multi-Output）：**训练一个同时输出 tất cả các mô hình跨度.  chia sẻ thông tin giữa các mô hình, nhưng mô hình phải hỗ trợ nhiều đầu ra, hoặc cần tự xác định hàm mất mát.

Đối với hầu hết các vấn đề thực tế, ngắn跨度 (short span) là 15 步) trước tiên sử dụng chuyển tiếp, hơn dài跨度 sử dụng trực tiếp.

### 时间序列的常见错误(Những sai lầm phổ biến trong chuỗi thời gian)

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

## 动手实现(Construit It)

`code/time_series.py`Mã trong từ zero thực hiện các cấu trúc cốt lõi.

### 滞后特征生成器 (tạm dịch: 滞后特征生成器)

```python
def make_lag_features(series, n_lags):
    n = len(series)
    X = np.full((n, n_lags), np.nan)
    for lag in range(1, n_lags + 1):
        X[lag:, lag - 1] = series[:-lag]
    valid = ~np.isnan(X).any(axis=1)
    return X[valid], series[valid]
```

Nó sẽ chuyển đổi một chuỗi thành một mô hình mô hình, mỗi dòng đến gần đây.`n_lags`个值为特征, 当前值为目标──

### 前向交叉验证(Walk-Forward Cross-Validation)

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

Mỗi lần phân chia đảm bảo dữ liệu đào tạo nghiêm ngặt trước dữ liệu kiểm tra, cửa sổ đào tạo dần mở rộng.

### 简单自归模型(Simple Autoregressive Model)

Mô hình AR đơn giản là để tiến hành quay trở lại tuyến tính đối với các đặc điểm chậm trễ:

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

Khả năng quay lại tuyến tính của khái niệm trên là hoàn toàn giống như của phần 2, chỉ được áp dụng cho phiên bản thời gian chậm lại của cùng một biến số.

### Bình稳性检查(Sự kiểm tra ổn định)

代码计算滚动统计, đánh giá tính ổn định từ cả hai khía cạnh về hình ảnh và số lượng:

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

Nếu giá trị trung bình xoay chuyển hoặc biến đổi tiêu chuẩn xoay, trình tự không ổn định.

代码 cũng qua so sánh các chuỗi nửa đầu và nửa sau để kiểm tra tính ổn định. Nếu sự khác biệt trung bình vượt quá nửa tiêu chuẩn, hoặc sự khác biệt khoảng cách vượt quá 2 lần, thì các chuỗi sẽ được đánh dấu là không ổn định.

### 自相关(Tự liên hệ)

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

## 实际应用( Sử dụng nó)

Sử dụng các loại máy quay lại, có thể được chuyển giao trực tiếp cho bất kỳ máy quay lại nào:

```python
from sklearn.linear_model import Ridge
from sklearn.ensemble import GradientBoostingRegressor

X, y = make_lag_features(series, n_lags=10)

for train_idx, test_idx in walk_forward_split(len(X)):
    model = Ridge(alpha=1.0)
    model.fit(X[train_idx], y[train_idx])
    predictions = model.predict(X[test_idx])
```

ARIMA sử dụng các mô hình thống kê:

```python
from statsmodels.tsa.arima.model import ARIMA

model = ARIMA(train_series, order=(5, 1, 2))
fitted = model.fit()
forecast = fitted.forecast(steps=30)
```

`time_series.py`Trung ương mã hóa cho thấy hai cách, và qua các chứng minh trước.

### sklearn 时间序列划分(sklearn TimeSeriesSplit)

Khoa học  cung cấp thực hiện trước hướng chứng minh `TimeSeriesSplit`- Có thể là:

```python
from sklearn.model_selection import TimeSeriesSplit

tscv = TimeSeriesSplit(n_splits=5)
for train_index, test_index in tscv.split(X):
    X_train, X_test = X[train_index], X[test_index]
    y_train, y_test = y[train_index], y[test_index]
    model.fit(X_train, y_train)
    score = model.score(X_test, y_test)
```

Nó bằng giá trị của những gì chúng ta thực hiện từ không.`walk_forward_split`, nhưng tập hợp trong khuôn khổ chứng nhận giao dịch, có thể`cross_val_score`配合:

```python
from sklearn.model_selection import cross_val_score

scores = cross_val_score(model, X, y, cv=TimeSeriesSplit(n_splits=5))
print(f"Mean score: {scores.mean():.4f} +/- {scores.std():.4f}")
```

### 评估指标(Thêm số đánh giá)

时间序列预测 sử dụng chỉ số quay trở lại, nhưng phải kết hợp với bối cảnh thời gian:

- **平均绝对误差（Mean Absolute Error，MAE）：**$\lvert y_{\text{true}} - y_{\text{pred}} \rvert$                                                                                                                                                                                                                                                              
- **均方根误差（Root Mean Squared Error，RMSE）：**平均差差的平方根,比 MAE 更重地惩罚大差.
- **平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）：**◎ lỗi / giá trị thực trong * 100 giá trị trung bình.
- **朴素基线比较（Naive Baseline Comparison）：**始终与简单基线比较――季节性朴素基线预测一个周期前的值,例如昨天或上周――如果模型无法胜过它,就有问题――

### 滚动特征(Tác phẩm quay)

代码演示在滞后特征之外添加滚动统计: 7 天和 14 天窗口内的平均值,标准差,最小值,最大值――它们提供近期趋势和波动信息,单靠滞后特征无法捕捉这些信息――

Ví dụ, Rolling Average Rising Trends; Rolling Standard Difference Rising Trends; Rolling Standard Difference Rising Trends.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-time-series-advisor.md`: dùng để định nghĩa thời gian chuỗi câu hỏi lời khuyên
- `code/time_series.py`: hậu tố, tiến trình kiểm tra, mô hình và sự ổn định

### 必须超越的基线(Base lines You Must Beat)

构建任何模型之前,先建立基线:

1. **最后值，持续性预测（Last Value / Persistence）。**预测 Ngày mai giống như ngày hôm nay. Đối với nhiều chuỗi, nó bất ngờ khó vượt qua.
2. **季节性朴素预测（Seasonal Naive）。**预测 hôm nay giống như tuần trước hay cùng ngày năm ngoái. Nếu mô hình không thể vượt qua nó, thì chúng ta sẽ không học được mô hình hữu ích bên ngoài mùa.
3. **移动平均（Moving Average）。**预测 gần đây k 个值的平均值──能平滑噪音, nhưng không thể nắm bắt sự thay đổi──

Nếu mô hình học máy phức tạp của bạn được truyền đến một dòng cơ sở đơn giản, có một sai lầm.

### 实践建议 (Các lời khuyên thực tế)

1. **从画图开始。**建模前先绘制序列原始, tìm kiếm xu hướng, mùa, điểm phân nhóm và thay đổi cấu trúc, hành vi đột ngột thay đổi.

2. **先差分，再建模。**Nếu chuỗi có xu hướng rõ ràng, trong tạo trễ đặc điểm trước tiên差分―― cây mô hình có thể xử lý xu hướng, nhưng không có xu hướng rõ ràng của mô hình tuyến tính là không thể―― một khi chuỗi đạt được bình tĩnh thì dừng phân biệt: mỗi lần làm một vòng phân biệt sẽ tăng tiếng ồn và bỏ đi thông tin vị trí水平――

3. **至少留出一个完整季节周期。**Nếu có tuần mùa, tập hợp thử nghiệm ít nhất bao gồm cả một tuần; nếu là tháng mùa, ít nhất là một tháng hoàn chỉnh. Nếu không thì không thể đánh giá mô hình có nắm bắt mô hình mùa không.

4. **在生产环境中监控。**Khi thế giới thay đổi, mô hình chuỗi thời gian sẽ dần dần trở nên bớt đi.

5. **警惕状态变化（Regime Changes）。**Các mô hình được đào tạo trên dữ liệu trước dịch bệnh không thể dự đoán hành vi sau dịch bệnh.

6. **对偏斜序列进行对数变换。**营收、价格和计数通常右偏取对数能稳定方差,将乘法模式转为线性模型可处理的加法模式──在对数空间预测,再取指数还原原始单位──

## 练习(Các bài tập)

1. **平稳性实验。**Các xu hướng có liên kết, sử dụng kiểm tra thống kê xoay quanh, kiểm tra lại một giai đoạn khác nhau sau một lần khác nhau.

2. **滞后选择。**Đối với chuỗi mùa ((thời gian = 7) tính toán ACF. Những chậm trễ nào có liên quan cao nhất? chỉ sử dụng các đặc điểm tạo chậm trễ này, chứ không phải là chậm trễ liên tục.

3. **前向验证与随机划分。**Trong quá trình tập luyện, Ridge Regression, phân biệt với đánh giá 80/20 và tiến hành kiểm tra.

4. **特征工程。**Trong những đặc điểm trễ, bạn có thể thêm vào giá trị trung bình xoay xoay trong các phiên bản khác nhau.

5. **多步预测。**修改 AR 模型,使其预测未来 5 步而不是 1 步──比较两种策略:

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

## 延伸阅读(Vì tiếp tục đọc)

- [Hyndman 与 Athanasopoulos：预测：原理与实践（Forecasting: Principles and Practice，第 3 版）](https://otexts.com/fpp3/): best免费时间序列预测教材
- [scikit-learn 时间序列划分（Time Series Split）](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html):sklearn 的前向划分器
- [statsmodels ARIMA 文档](https://www.statsmodels.org/stable/generated/statsmodels.tsa.arima.model.ARIMA.html):带诊断的ARIMA 实现
- [Makridakis 等：M5 竞赛（The M5 Competition，2022）](https://www.sciencedirect.com/science/article/pii/S0169207021001874): So sánh máy học và thống kê phương pháp dự đoán quy mô lớn
