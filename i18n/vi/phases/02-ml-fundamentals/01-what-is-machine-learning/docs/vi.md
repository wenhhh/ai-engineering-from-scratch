# 什么是机器学习 (What is Machine Learning)

> 机器学习 (Machine Learning,ML) để máy tính tìm thấy mô hình trong dữ liệu, chứ không phải là quy tắc viết tay của con người.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 1：数学基础（Math Foundations）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 giám sát học 无监督学习与强化学习的区别,并判断给定问题适合哪种学习方式
- Từ零实现 gần đây质心分类器(Nau nhất Trung tâm phân loại),并与随机基线比较评估结果
- 区分分类与归归任务, chọn hàm mất tích thích hợp cho mỗi nhiệm vụ
- 判断 một vấn đề kinh doanh có phù hợp với máy học hay không, hay sử dụng quy tắc xác định để giải quyết phù hợp hơn

## 问题(Vấn đề)

Bạn muốn xây dựng một bộ lọc thư rác. Phương pháp truyền thống là ngồi xuống và viết hàng trăm quy tắc: Nếu thư có chứa miễn phí gửi tiền, hãy đánh dấu nó là thư rác; nếu cảm叹号 vượt quá 3 con số, cũng đánh dấu nó là thư rác. Bạn đã dành vài tuần để viết các quy tắc, người gửi thư rác thay đổi từ ngữ. Quy tắc đã có hiệu lực, bạn chỉ cần viết lại nhiều quy tắc hơn, vòng lặp, không ngừng mãi.

机器学习将这个过程反过来―― bạn không còn viết quy tắc, mà đưa cho máy tính hàng ngàn thư với nhãn hiệu 垃圾邮件 hoặc非垃圾邮件), để nó tự tìm ra quy tắc―― cơ hội tính toán để phát hiện ra một mô hình bạn chưa bao giờ nghĩ đến―― khi người gửi thư rác thay đổi chiến lược, bạn chỉ cần luyện tập lại với dữ liệu mới, không cần viết lại mã 

Từ quy tắc viết  chuyển hướng từ học tập trong dữ liệu , đó là cốt lõi của học tập máy.

## 概念(The Concept)

### Từ dữ liệu而非规则中学习(Dạy từ dữ liệu, không phải quy tắc)

Ứng dụng lập trình truyền thống và máy học đối nghịch với cách giải quyết vấn đề.

```mermaid
flowchart LR
    subgraph Traditional["传统编程（Traditional Programming）"]
        direction LR
        R[规则] --> P1[程序]
        D1[数据] --> P1
        P1 --> O1[输出]
    end

    subgraph ML["机器学习（Machine Learning）"]
        direction LR
        D2[数据] --> P2[学习算法]
        O2[预期输出] --> P2
        P2 --> M[模型 / 规则]
    end
```

传统编程: Bạn编写规则,程序将规则应用于数据,产生输出.

机器学习: bạn cung cấp dữ liệu và dự đoán xuất, thuật toán tìm thấy quy tắc.

Mô hình được đào tạo  tự nó là quy tắc, chỉ cần chúng được mã hóa như số (权,参数)  mô hình từ các mẫu đã thấy được vào quy tắc, lại đưa ra dự đoán đối với dữ liệu chưa từng thấy, đó là tổng hợp (泛化) 

### 机器学习的三种类型(Ba loại học máy)

```mermaid
flowchart TD
    ML[机器学习] --> SL[监督学习]
    ML --> UL[无监督学习]
    ML --> RL[强化学习]

    SL --> C[分类]
    SL --> R[回归]

    UL --> CL[聚类]
    UL --> DR[降维]

    RL --> PO[策略优化]
    RL --> VL[价值学习]
```

**监督学习（Supervised Learning）**Bạn có dữ liệu nhập và ra ngoài tương đối, mô hình học tập từ nhập đến ra ngoài chiếu.
-  Ở đây có 10.000 张 được đánh dấu cho những bức ảnh của mèo hoặc chó, học cách phân biệt chúng.
-  Ở đây có đặc điểm và giá nhà, học会预测价格──

**无监督学习（Unsupervised Learning）**Bạn chỉ có nhập, không có nhãn, mô hình tự tìm thấy cấu trúc.
-  Ở đây có 10.000 lượt khách hàng mua hàng, tìm ra các phân nhóm hình thành tự nhiên.
-  Ở đây có 1.000 điểm dữ liệu ở các chiều, trong khi giữ lại cấu trúc sẽ giảm chúng xuống 2 chiều.

**强化学习（Reinforcement Learning，RL）**:智能体 (Agent) trong môi trường hành động,并获得奖励或惩罚.
-  chơi trò chơi này, thắng +1, thua -1, tự nghĩ ra chiến lược.
-  kiểm soát cánh tay máy, bắt lấy vật thể +1, mỗi lần lãng phí một giây -0.01―

Trong thực tế, phần lớn các hệ thống bạn xây dựng sử dụng giám sát học. Không giám sát học thường được sử dụng để xử lý và khám phá.

### 三大类型之外 (Beyond the Big Three)

Ba loại giới hạn trên được phân biệt, nhưng trong thực tế, học máy thường liên kết với nhiều tư tưởng.

**半监督学习（Semi-supervised Learning）**Sử dụng một số ít dữ liệu có nhãn và một lượng lớn dữ liệu không nhãn. Ví dụ, bạn có thể có 100张 hình ảnh y tế có nhãn, cũng như 100.000张 hình ảnh không nhãn.

- **标签传播（Label Propagation）：**Xây dựng một kết nối tương tự như các điểm dữ liệu.
- **伪标签（Pseudo-labeling）：**Trước tiên sử dụng mô hình đào tạo dữ liệu có nhãn, sử dụng lại nó dự đoán không nhãn dữ liệu nhãn, cuối cùng sử dụng toàn bộ dữ liệu tái đào tạo. mô hình tự động mở rộng tập hợp đào tạo của mình.
- **一致性正则化（Consistency Regularization）：**Mô hình cho cùng một đầu vào và phiên bản dễ bị nhiễu nên đưa ra một dự đoán tương tự.

**自监督学习（Self-supervised Learning）**Từ dữ liệu tự cấu tạo giám sát tín hiệu, hoàn toàn không cần thẻ nhân tạo. mô hình sử dụng cấu trúc dữ liệu để tạo nhiệm vụ dự đoán của riêng mình.

- **掩码语言建模（Masked Language Modeling，BERT）：**藏句中 15% 的词,训练模型预测缺失词──标签来自原始文本──
- **对比学习（Contrastive Learning，SimCLR）：**Để tạo ra hai phiên bản tăng cường cho một hình ảnh, mô hình đào tạo nhận ra chúng từ cùng một hình ảnh, đồng thời phân biệt chúng với các phiên bản tăng cường của các hình ảnh khác.
- **下一词元预测（Next-token Prediction，GPT）：**根据前面所有词预测 下一个词──每篇文本文档都能成为训练样本──

Những thứ này không độc lập với ba loại mới, mà kết hợp với các chiến lược của tư tưởng giám sát và không giám sát. Từ góc độ kỹ thuật, tự giám sát học thuộc về việc giám sát học.

### 分类与归归 (Tân loại hóa đối với sự lùi lại)

Đây là hai loại nhiệm vụ chính của giám sát học.

| 维度 | 分类（Classification） | 回归（Regression） |
|--------|---------------|------------|
| 输出 | 离散类别 | 连续数值 |
| 示例 | “这封邮件是垃圾邮件吗？” | “这套房子的价格会是多少？” |
| 输出空间 | {猫, 狗, 鸟} | 任意实数 |
| 损失函数 | 交叉熵（Cross-entropy）、准确率（Accuracy） | 均方误差（Mean Squared Error，MSE）、平均绝对误差（Mean Absolute Error，MAE） |
| 决策 | 类别之间的边界 | 拟合数据的曲线 |

分类回答 thuộc về loại nào?, trở lại trả lời有多少?。

Một số vấn đề có thể được hình thành từ một góc độ nào đó.

### 机器学习工作流(The ML Workflow)

Bất kể sử dụng bất kỳ thuật toán nào, mỗi dự án học máy đều theo cùng một dòng chảy (chuồng đường) 👇

```mermaid
flowchart LR
    A[收集数据] --> B[清洗与探索]
    B --> C[特征工程]
    C --> D[划分数据]
    D --> E[训练模型]
    E --> F[评估]
    F -->|尚未达标| C
    F -->|达到要求| G[部署]
    G --> H[监控]
    H -->|性能下降| A
```

**收集数据（Collect Data）**Thu thập dữ liệu nguyên thủy. Thông thường dữ liệu nhiều hơn là tốt hơn, nhưng chất lượng quan trọng hơn số lượng.

**清洗与探索（Clean & Explore）**: xử lý thiếu giá trị, chuyển trọng, phân bố khả quan và phát hiện bất thường.

**特征工程（Feature Engineering）**: chuyển đổi dữ liệu nguyên thủy thành các tính năng có thể sử dụng mô hình. Ví dụ, chuyển đổi ngày thành tuần vài, chuyển đổi số lượng của chuỗi, mã hóa các loại biến số.

**划分数据（Split Data）**: sẽ phân chia dữ liệu thành tập hợp đào tạo, tập hợp thử nghiệm và tập hợp thử nghiệm.

**训练模型（Train Model）**:将训练数据输入算法,算法调整内部参数,使损失函数 (Loss Function) tối thiểu hóa.

**评估（Evaluate）**Nếu hiệu suất không đạt được yêu cầu, hãy quay lại phía trước, thử các đặc điểm khác nhau, thuật toán hoặc siêu số.

**部署（Deploy）**: sẽ đưa mô hình vào môi trường sản xuất, để nó có thể dự đoán dữ liệu mới.

**监控（Monitor）**: Continuous tracking performance. DATA Distributure will change,即数据漂移,模型性能也将衰退.

### 训练集、验证集与测试集划分(Trình luyện, Kiểm tra và kiểm tra)

Đây là khái niệm dễ hiểu nhất cho người mới bắt đầu, cũng là quan trọng nhất. Bạn phải sử dụng mô hình để đánh giá nó bằng dữ liệu chưa từng thấy trong quá trình tập luyện, nếu không bạn sẽ đo lường khả năng ghi nhớ, chứ không phải khả năng học.

```mermaid
flowchart LR
    subgraph Dataset["完整数据集（100%）"]
        direction LR
        TR["训练集（70%）"]
        VA["验证集（15%）"]
        TE["测试集（15%）"]
    end

    TR -->|训练模型| M[模型]
    M -->|调整超参数| VA
    VA -->|最终评估| TE
```

| 数据划分 | 用途 | 使用时机 | 常见比例 |
|-------|---------|-----------|-------------|
| 训练集（Training） | 模型从这些数据中学习 | 训练期间 | 60–80% |
| 验证集（Validation） | 调整超参数、比较模型 | 每次训练结束后 | 10–20% |
| 测试集（Test） | 最终的无偏性能估计 | 全部工作结束时，仅一次 | 10–20% |

测试集必须严格隔离, chỉ cần xem một lần cuối. Nếu bạn liên tục dựa trên mô hình điều chỉnh hiệu suất thử nghiệm, thực tế là trên tập thể thử nghiệm, số liệu được báo cáo cũng đã mất ý nghĩa.

Đối với tập dữ liệu nhỏ, có thể sử dụng k 折交叉验证(k-fold Cross-validation):将数据分成 $k$份,用 $k-1$份训练, còn một chứng chỉ, thay đổi từng vai trò, cuối cùng để kết quả lấy trung bình.

### 过拟合与欠拟合(Trong quá phù hợp với thiếu phù hợp)

```mermaid
flowchart LR
    subgraph UF["欠拟合（Underfitting）"]
        U1["模型过于简单"]
        U2["高偏差"]
        U3["遗漏模式"]
    end

    subgraph GF["良好拟合（Good Fit）"]
        G1["复杂度合适"]
        G2["达到平衡"]
        G3["泛化良好"]
    end

    subgraph OF["过拟合（Overfitting）"]
        O1["模型过于复杂"]
        O2["高方差"]
        O3["记住噪声"]
    end

    UF -->|提高复杂度| GF
    GF -->|复杂度过高| OF
```

**欠拟合（Underfitting）**Mô hình quá đơn giản, không thể nắm bắt mô hình trong dữ liệu, ví dụ: sử dụng đường thẳng hợp lý đường cong.

**过拟合（Overfitting）**Mô hình quá phức tạp, ghi nhớ dữ liệu đào tạo, bao gồm cả tiếng ồn. Ví dụ, một đường cong cong cong xuyên qua mỗi điểm đào tạo, nhưng không thể áp dụng cho dữ liệu mới.

**良好拟合（Good Fit）**Mô hình nắm bắt mô hình thực tế, mà không ghi nhớ tiếng ồn.

过拟合的迹象:
-  training准确率远高于验证准确率
- Mô hình hoạt động tốt trên dữ liệu đào tạo, hoạt động kém trên dữ liệu mới
- 增加训练数据能提升性能 (đối tượng này là ghi nhớ, chứ không phải học tập)

解决过拟合的方法:
- 获取更多训练数据
- 降低模型复杂度 (đảm hóa cấu trúc)
- 正则化(Regularization): đối với quá lớn quyền重添加惩罚
- 随机失活(Dropout): 训练时随机将神经元输出置零
- 早停(Tình dừng sớm):验证误差 bắt đầu tăng lên

解决不拟合的方法:
- Sử dụng mô hình phức tạp hơn
- 增加特征
- 减弱正则化
- 延长训练时间

### 偏差与方差的权衡 (Tương đương với sự phân biệt đối xử giữa các biến thể)

Đó là giải thích về khung toán học phù hợp và không phù hợp.

**偏差（Bias）**Khi mối quan hệ thực sự không phải là tuyến tính, mô hình tuyến tính có sự phân biệt cao.

**方差（Variance）**Các mô hình có sự khác biệt về độ nhạy của dữ liệu đào tạo nhỏ và động thái.

| 模型复杂度 | 偏差 | 方差 | 结果 |
|-----------------|------|----------|--------|
| 过低（用线性模型拟合曲线数据） | 高 | 低 | 欠拟合 |
| 恰当 | 中 | 中 | 泛化良好 |
| 过高（用 20 次多项式拟合 10 个点） | 低 | 高 | 过拟合 |

总误差分解为:$\text{Total error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible noise}$

Không thể loại bỏ được. Bạn cần tìm ra.$\text{bias}^2 + \text{variance}$Địa điểm nhỏ nhất.

### Không có lý thuyết bữa trưa miễn phí)

Không có một thuật toán duy nhất tốt nhất đối với tất cả các vấn đề. Trong một loại vấn đề, một thuật toán tốt có thể hoạt động kém hơn trong một loại vấn đề khác. Do đó, các nhà khoa học dữ liệu sẽ thử nhiều thuật toán và so sánh kết quả.

实际选择取决于:
- Bạn có bao nhiêu dữ liệu
- Có nhiều đặc điểm
- Quan hệ là tuyến tính hay không tuyến tính
- Có cần có thể giải thích
- Bạn có thể chịu được bao nhiêu tính toán

### 何时不应使用机器学习 (Khi KHÔNG sử dụng máy học)

机器学习 rất mạnh mẽ, nhưng không phải là luôn luôn là một công cụ thích hợp. Trước khi chọn mô hình, hãy tự hỏi mình liệu mình có thực sự cần nó hay không.

**以下情况不要使用机器学习：**

- **规则简单而明确。**Ví dụ: thuế quan tính toán, xếp hạng thuật toán, đơn vị chuyển toán. Nếu vài điều nếu 语句 có thể viết logic, giới thiệu mô hình sẽ chỉ tăng độ phức tạp, không có lợi ích.
- **没有数据或数据极少。**机器学习需要从样本中学习―― chỉ có 10 điểm dữ liệu, không thể đào tạo mô hình có ý nghĩa――先收集数据――
- **出错代价灾难性，而且必须保证正确。**Ví dụ: tính liều thuốc, kiểm soát lò phản ứng hạt nhân, kiểm tra mật mã, mô hình học máy có khả năng, đôi khi sẽ sai. Nếu không thể chấp nhận, hãy sử dụng phương pháp xác định.
- **查找表或启发式规则就能解决。**Nếu đơn giản  giá trị hoặc biểu đồ đã bao phủ 99% tình huống, thêm máy học chỉ tăng chi phí bảo trì, sẽ không mang lại cải tiến có ý nghĩa.
- **必须解释决策，但模型无法解释。**Trong lĩnh vực được quản lý như tín dụng, bảo hiểm, tư pháp hình sự, và các lĩnh vực khác, đôi khi yêu cầu cho mỗi quyết định có thể được giải thích đầy đủ.
- **问题变化速度超过重新训练速度。**Nếu quy tắc thay đổi mỗi ngày, và đào tạo lại cần một tuần, mô hình sẽ luôn luôn rơi sau.

Sử dụng quy trình quyết định sau:

```mermaid
flowchart TD
    A["有数据吗？"] -->|没有| B["先收集数据或使用规则"]
    A -->|有| C["能明确写出规则吗？"]
    C -->|"能，而且规则简单"| D["使用规则，不用机器学习"]
    C -->|"不能，或规则太复杂"| E["能接受出错的代价吗？"]
    E -->|"不能，必须保证正确"| F["使用确定性方法"]
    E -->|能| G["需要可解释性吗？"]
    G -->|"有严格要求"| H["只使用可解释模型"]
    G -->|"不需要，或只需部分解释"| I["使用机器学习"]
    I --> J["有足够的带标签数据吗？"]
    J -->|有| K["监督学习"]
    J -->|"只有部分标签"| L["半监督学习"]
    J -->|"没有标签"| M["无监督或自监督学习"]
```

```figure
f3-learning-boundary
```

## 动手实现(Construit It)

`code/ml_intro.py`Từ zero thực hiện phân loại chất tâm gần đây, đây là thuật toán học máy đơn giản nhất. Nó thể hiện ý tưởng cốt lõi: học từ dữ liệu, tái dự đoán dữ liệu mới.

### 第 1 步: từ零实现最近质心分类器(Bước 1: Classifier trung tâm gần nhất từ đầu)

Trong dữ liệu đào tạo của mỗi loại tập trung (%)  giá trị trung bình (%)  dự đoán, sẽ phân bổ mỗi điểm mới cho trung tâm cách các loại gần nhất (%) 

```python
class NearestCentroid:
    def fit(self, X, y):
        self.classes = np.unique(y)
        self.centroids = np.array([
            X[y == c].mean(axis=0) for c in self.classes
        ])

    def predict(self, X):
        distances = np.array([
            np.sqrt(((X - c) ** 2).sum(axis=1))
            for c in self.centroids
        ])
        return self.classes[distances.argmin(axis=0)]
```

Đây là toàn bộ thuật toán. Ưu hợp khi tính toán hai giá trị trung bình, dự đoán khi tính toán khoảng cách.

### 第 2 步: trong合成数据上训练(Bước 2: đào tạo trên dữ liệu tổng hợp)

Chúng tôi tạo ra một tập dữ liệu phân loại hai chiều, bao gồm hai loại nhỏ chồng lên.

```python
rng = np.random.RandomState(42)
X_class0 = rng.randn(100, 2) + np.array([1.0, 1.0])
X_class1 = rng.randn(100, 2) + np.array([-1.0, -1.0])
X = np.vstack([X_class0, X_class1])
y = np.array([0] * 100 + [1] * 100)
```

### 第 3 步:与基线比较(Bước 3: So sánh với một đường cơ sở)

Mỗi mô hình học máy đều nên được so sánh với đơn giản cơ bản (base line)                                                                                                                                                                                                                                                      

```python
baseline_preds = rng.choice([0, 1], size=len(y_test))
baseline_acc = np.mean(baseline_preds == y_test)
```

Trong bộ dữ liệu này, tỷ lệ chính xác của phân loại chất lượng nên đạt khoảng 90% hoặc cao hơn, và theo cơ sở là khoảng 50%.

### Tại sao điều này quan trọng (Why This Matters)

Các phân loại rất đơn giản, không có siêu số, không có 代, cũng không có gradient giảm, nhưng nó thể hiện mô hình cơ bản của máy học:

1. Từ training dữ liệu**学习**一种表示(质心)
2. Sử dụng biểu hiện này để tạo dữ liệu mới**预测**(cách gần đây)
3. So sánh với đường**评估**(随机猜测)

Từ logic trở lại Transformer, mỗi loại thuật toán học máy đều theo ba bước này.

### 第 4 步:质心分类器做不到什么(Bước 4: Những gì Bộ phân loại trung tâm không thể làm)

Các phân loại phân loại gần đây giả định mỗi phân loại tạo thành một nhóm dữ liệu riêng biệt, và lập ra ranh giới quyết định trực tuyến.

- Một loại có chứa nhiều loại (ví dụ, số 1 có thể có một số cách viết khác nhau)
- 决策边界非线性 (ví dụ, một loại bao quanh một loại khác)
- Đặc điểm khác biệt kích thước rất lớn (tránh xa được kích thước chủ yếu là đặc điểm lớn nhất)

Những giới hạn này chính là bạn học các thuật toán khác động cơ. K gần邻 K gần nhất hàng xóm, KNN) xử lý nhiều, Tree quyết định) xử lý giới hạn không dây, đặc điểm thu nhỏ, Scaling tính năng) giải quyết các vấn đề quy mô.

## 实际应用( Sử dụng nó)

SHOULDARN  cung cấp `NearestCentroid`Và tạo dữ liệu tổng hợp:

```python
from sklearn.neighbors import NearestCentroid
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=500, n_features=2, n_redundant=0,
    n_clusters_per_class=1, random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

clf = NearestCentroid()
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.3f}")
```

## 交付成果(Ship It)

本课产 出 `outputs/prompt-ml-problem-framer.md`, đây là một câu hỏi kinh doanh sẽ biến thành một bài viết đề nghị của nhiệm vụ học máy cụ thể.  Đưa ra một đoạn mô tả vấn đề, ví dụ: Chúng tôi muốn giảm lưu lượng khách hàng hoặc dự đoán nhu cầu trong quý tiếp theo, nó sẽ xác định loại học tập, xác định mục tiêu dự đoán, liệt kê các đặc điểm ứng cử, chọn chỉ số thành công, xây dựng cơ sở, và chỉ ra các nguy cơ rò rỉ dữ liệu hoặc phân loại không cân bằng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型（Model） | “那个 AI” | 一个带可学习参数的数学函数，将输入映射为输出 |
| 训练（Training） | “教 AI” | 运行优化算法调整模型参数，使预测匹配已知输出 |
| 特征（Feature） | “一个输入列” | 数据中可度量的属性，模型利用它进行预测 |
| 标签（Label） | “答案” | 训练样本的已知输出，用于计算误差信号 |
| 超参数（Hyperparameter） | “你要调整的设置” | 训练前设置、用于控制学习过程的参数，例如学习率、层数 |
| 损失函数（Loss Function） | “模型错得有多离谱” | 衡量预测输出与实际输出差距的函数，训练的目标是将其最小化 |
| 过拟合（Overfitting） | “它把考题背下来了” | 模型学到了训练数据特有的噪声，而不是一般模式，因此在新数据上失效 |
| 欠拟合（Underfitting） | “它什么也没学会” | 模型太简单，无法捕捉数据中的真实模式 |
| 泛化（Generalization） | “它在新数据上也能用” | 模型对未参与训练的数据作出准确预测的能力 |
| 交叉验证（Cross-validation） | “换几块数据测试” | 反复将数据划分为训练折与测试折并对结果取平均，获得更稳健的性能估计 |
| 正则化（Regularization） | “让权重小一些” | 在损失函数中添加惩罚项，抑制过于复杂的模型 |
| 数据漂移（Data Drift） | “世界变了” | 新输入数据的统计分布随时间变化，导致模型性能下降 |

## 练习(Các bài tập)

1. 任选一个数据集,例如Iris或Titanic,按70/15/15 划分为训练集、验证集和测试集──解释为什么不应调整超参数在测试集──
2. 列出三个现实问题──逐一判断它 thuộc phân类、归归还是聚类,以及应采用监督还是无监督学习──
3. Một mô hình có tỷ lệ độ chính xác 99% trên dữ liệu đào tạo, nhưng chỉ 60% trên dữ liệu thử nghiệm.

## 延伸阅读(Vì tiếp tục đọc)

- [统计学习导论（An Introduction to Statistical Learning）](https://www.statlearning.com/): miễn phí giáo dục, kết hợp thực hành ví dụ giới thiệu các loại phương pháp học máy cổ điển
- [Google 机器学习速成课程（Machine Learning Crash Course）](https://developers.google.com/machine-learning/crash-course): Biểu hiện khái niệm học máy bằng cách dễ dàng
- [Scikit-learn 用户指南（User Guide）](https://scikit-learn.org/stable/user_guide.html): Khảo luận thực tế về việc thực hiện machine learning trong Python
