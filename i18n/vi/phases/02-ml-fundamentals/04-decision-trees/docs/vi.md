# 决策树与随机森林 (Thây quyết định và rừng ngẫu nhiên)

> 决策树就是一张流程图――但由它们组成的森林,是机器学习 (Machine Learning,ML) 之一.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现基尼不纯度 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  () )  ()  ()  ()
- Từ零 xây dựng带有预剪枝 (từ trước cắt) kiểm soát (từ độ sâu nhất, số mẫu nhỏ nhất)
- Sử dụng tự trợ采样 (Bootstrap Sampling) và đặc điểm随机化 (Feature Randomization) xây dựng随机森林,并解释为何能降低方差──
- 比较平均不纯度下降 (Mức độ giảm trong sự không sạch, MDI)

## 问题(Vấn đề)

Bạn có một phần biểu đồ dữ liệu:行是样本,列是特征, một trong số đó là mục tiêu bạn muốn dự đoán. Bạn có thể trực tiếp sử dụng mạng thần kinh. Nhưng đối với biểu đồ dữ liệu, mô hình cây (决策树,随机森林,梯度升升树)

Tại sao? cây không cần dự đoán trước khi xử lý các loại đặc điểm hỗn hợp (nước số và loại), kỹ thuật không cần đặc điểm (nước tính kỹ thuật) về việc xử lý các mối quan hệ không tuyến tính. Chúng có thể giải thích được:

Trong bài học này, bạn sẽ thực hiện phân chia từ cái cây xây dựng quyết định, xây dựng lại với rừng. Bạn sẽ thực hiện phân chia sau các quy tắc toán học.

## 概念(The Concept)

### 决策树做什么 (Điều mà một cây quyết định làm)

决策树通过提出一连串非问题,把特征空间 (trang tính năng) chia thành vùng hình矩形.

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

Mỗi nút bên trong sẽ có một đặc điểm so sánh với giá trị, mỗi nút bìa sẽ đưa ra một dự đoán.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) 定义──

### 划分准则:衡量不纯度 (đánh giá phân chia: đo lường tạp chất)

Mỗi nút đều có một nhóm mẫu. Chúng tôi muốn phân chia chúng, có được các nút nhỏ càng tốt.

**基尼不纯度（Gini Impurity）**Đánh giá: Nếu phân phối các loại theo các điểm này cho phép dán nhãn cho mẫu được chọn tùy ý, mẫu này sẽ bị phân loại sai có thể có khả năng.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

Đối với các phân đoạn đơn thuần, tất cả thuộc về một loại, Gini = 0. Đối với các phân đoạn chiếm 50/50 phân đoạn, Gini = 0,5.

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message)  (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (message) (mess) (mess) ( ( ( ( ( ( ( ( ( ( ( ( ( ()) ( ( ()) ()))) ( ( ( ( ( ()))))) ( ( ( ( ())))

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

Đối với các điểm đơn thuần, entropy = 0。 đối với các loại chiếm 50/50 phân chia, entropy = 1.0。越低越好。

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**là phân chia sau không độ chính xác (或基尼不纯度)

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

Mỗi node sử dụng tham lam thuật toán tham lam: cố gắng mỗi đặc điểm và mỗi khả năng của  giá trị, chọn để làm cho thông tin tăng trưởng tối đa của  giá trị  đặc điểm.

### 划分如何进行(Làm thế nào phân chia hoạt động)

Đối với hiện tại$n$个特征$m$个样本的数据集:

1. Đối với mỗi đặc điểm$j$($j = 1$Đến$n$):
   - 按特征 $j$Đối với mô hình
   - sẽ tương ứng với mỗi điểm trung bình giữa các giá trị khác nhau như giá trị ứng cử viên
   - 计算每值的信息增益
2.  chọn thông tin tăng giá trị và đặc điểm cao nhất
3. 将数据分为左侧(chương vị <= ngưỡng) và右侧(chương vị > ngưỡng)
4. Đối với mỗi phần chuyển tiếp thực hiện

Phương pháp tham lam không đảm bảo được toàn bộ cây tốt nhất. Tìm kiếm cây tốt nhất là NP 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 难 效 效 实 效 善 效

### 停止条件(Cảnh sát dừng lại)

Không ngừng điều kiện, cây sẽ tiếp tục phát triển, cho đến khi mỗi nhánh là tinh khiết, hoặc không phân chia có thể phân biệt giữa các mẫu, thường sẽ tinh vi thành mỗi nhánh một mẫu.

**预剪枝（Pre-pruning）**Trong cây hoàn toàn trưởng thành trước khi ngừng phát triển:
- Độ sâu tối đa: cây đạt đến độ sâu nhất định khi ngừng chia cắt
- Số lượng mẫu tối thiểu của mỗi nút:$k$个时停止
- Ưu điểm: Sự cải thiện không chính xác của phân chia tốt nhất đã đến
- Số điểm tối đa: số điểm tối đa

**后剪枝（Post-pruning）**Trước để cây trưởng thành hoàn toàn, tiếp tục sửa chữa:
- 代价复杂度剪枝;;Cost-complexity Cắt,scikit-learn Sử dụng phương pháp): Tăng với số lượng các节点 thành hình phạt tương đương.
- 误差率降低剪枝(Reduced Error Pruning): Nếu việc di chuyển một cây nhỏ không làm tăng sự cố chứng nhận,就将其移除

预剪枝更简单,更快――cánh sau thường có thể được một cây tốt hơn, vì nó sẽ không sớm dừng lại những phân chia có thể gây ra phân chia hiệu quả tiếp theo.

### 用于归归的决策树 (được dùng để quyết định về sự hồi quy)

Đối với sự trở lại (REGRESSION), dự đoán của các điểm là trung bình giá trị của mục tiêu trong các điểm này.

用**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分成多个区域, và dự đoán từng区域一个常数 (平均值) 

### 随机森林:集成的力量(Tầm rừng ngẫu nhiên: sức mạnh của các tập đoàn)

Một cây quyết định có sự khác biệt cao. Những thay đổi nhỏ trong dữ liệu có thể tạo ra một cây hoàn toàn khác nhau.

```mermaid
graph TD
    D["训练数据"] --> B1["自助样本 1"]
    D --> B2["自助样本 2"]
    D --> B3["自助样本 3"]
    D --> BN["自助样本 N"]
    B1 --> T1["树 1<br>（随机特征子集）"]
    B2 --> T2["树 2<br>（随机特征子集）"]
    B3 --> T3["树 3<br>（随机特征子集）"]
    BN --> TN["树 N<br>（随机特征子集）"]
    T1 --> V["汇总预测<br>（多数投票或平均）"]
    T2 --> V
    T3 --> V
    TN --> V
```

Hai nguồn tự nhiên làm cho cây có nhiều dạng:

**自助聚合（Bootstrap Aggregating，Bagging）：**Mỗi cây được đào tạo trên một mẫu tự trợ, tức là các mẫu được lấy theo thời gian từ dữ liệu đào tạo.

**特征随机化（Feature Randomization）：**Mỗi phân loại chỉ tính đến các đặc điểm được chọn theo thời gian.$\sqrt{n_{\text{features}}}$, quay lại $n_{\text{features}}/3$ Điều này có thể ngăn chặn tất cả các cây sử dụng cùng một đặc điểm chủ đạo để phân chia

关键 nhận thức là: đối với nhiều cây liên quan, có thể giảm chênh lệch không tăng chênh lệch.

### Đặc điểm quan trọng (特征重要性)

随机森林天然可以提供特征重要性分数.

**平均不纯度下降（Mean Decrease in Impurity，MDI）：**Đối với mỗi đặc điểm, sẽ được sử dụng trong tất cả các cây trong tất cả các node của đặc điểm này cộng với lượng không chính xác giảm đi.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

Phương pháp này rất nhanh (trong thời gian đào tạo), nhưng có tính chất cao và có nhiều tính năng phân chia điểm ứng cử.

替代方法 là**排列重要性（Permutation Importance）**Đánh giá của một đặc điểm, đo lường tỷ lệ chính xác giảm xuống nhiều hơn. Nó đáng tin cậy hơn, nhưng tốc độ chậm hơn.

### 树何时胜过神经网络 (Khi cây đánh bại mạng thần kinh)

Trong dữ liệu biểu đồ, cây và rừng tốt hơn mạng lưới thần kinh, có nhiều lý do sau:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

Khi dữ liệu có cấu trúc không gian hoặc chuỗi (图像,文本,音频) thì, mạng lưới thần kinh chiếm ưu thế. Đối với biểu đồ đặc điểm của 平, cây là lựa chọn mặc định.

```figure
decision-tree-depth
```

## 动手实现(Construit It)

### 第 1 步:基尼不纯度与(Bước 1: Sự vô nhiễm và entropy của Gini)

Từ thực hiện không hai nguyên tắc phân chia này, và kiểm tra chúng phù hợp với phân chia tốt hơn.

```python
import math

def gini_impurity(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

def entropy(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return -sum(
        (c / n) * math.log2(c / n) for c in counts.values() if c > 0
    )
```

### 第 2 步: tìm kiếm划分最佳(Bước 2: Tìm ra chia tốt nhất)

尝试每个特征和每个值, trả lại thông tin tăng trưởng cao nhất của các bộ phận.

```python
def information_gain(parent_labels, left_labels, right_labels, criterion="gini"):
    measure = gini_impurity if criterion == "gini" else entropy
    n = len(parent_labels)
    n_left = len(left_labels)
    n_right = len(right_labels)
    if n_left == 0 or n_right == 0:
        return 0.0
    parent_impurity = measure(parent_labels)
    child_impurity = (
        (n_left / n) * measure(left_labels) +
        (n_right / n) * measure(right_labels)
    )
    return parent_impurity - child_impurity
```

### 第 3 步: xây dựng DecisionTree 类(Stage 3: xây dựng decisionTree class)

实现递归划分、预测和特征重要性跟踪──`_build`Là lõi của cây: khi các node được thanh lọc hoặc đạt đến giới hạn cắt trước khi dừng; nếu không chọn phân chia tốt nhất,并 quay lại xử lý hai node.

```python
import random

class DecisionTree:
    def __init__(self, max_depth=None, min_samples_split=2,
                 min_samples_leaf=1, criterion="gini",
                 max_features=None):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.min_samples_leaf = min_samples_leaf
        self.criterion = criterion
        self.max_features = max_features
        self.tree = None
        self.feature_importances_ = None

    def fit(self, X, y):
        self.n_features = len(X[0])
        self.feature_importances_ = [0.0] * self.n_features
        self.n_samples = len(X)
        self.tree = self._build(X, y, depth=0)
        total = sum(self.feature_importances_)
        if total > 0:
            self.feature_importances_ = [
                fi / total for fi in self.feature_importances_
            ]

    def predict(self, X):
        return [self._predict_one(x, self.tree) for x in X]

    def _build(self, X, y, depth):
        if len(set(y)) == 1:
            return {"leaf": True, "value": y[0]}

        if self.max_depth is not None and depth >= self.max_depth:
            return self._make_leaf(y)

        if len(y) < self.min_samples_split:
            return self._make_leaf(y)

        best_feature, best_threshold, best_gain = self._best_split(X, y)

        if best_feature is None or best_gain <= 0:
            return self._make_leaf(y)

        left_X, left_y, right_X, right_y = self._split_data(
            X, y, best_feature, best_threshold
        )

        if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
            return self._make_leaf(y)

        weight = len(y) / self.n_samples
        self.feature_importances_[best_feature] += weight * best_gain

        return {
            "leaf": False,
            "feature": best_feature,
            "threshold": best_threshold,
            "left": self._build(left_X, left_y, depth + 1),
            "right": self._build(right_X, right_y, depth + 1),
        }

    def _make_leaf(self, y):
        counts = {}
        for label in y:
            counts[label] = counts.get(label, 0) + 1
        return {"leaf": True, "value": max(counts, key=counts.get)}

    def _best_split(self, X, y):
        best_feature = None
        best_threshold = None
        best_gain = -1.0

        if self.max_features == "sqrt":
            k = max(1, int(math.sqrt(self.n_features)))
            feature_indices = random.sample(range(self.n_features), k)
        elif isinstance(self.max_features, int):
            if self.max_features < 1:
                raise ValueError("max_features must be at least 1 when given as an integer")
            k = min(self.max_features, self.n_features)
            feature_indices = random.sample(range(self.n_features), k)
        else:
            feature_indices = list(range(self.n_features))

        for feature_idx in feature_indices:
            values = sorted(set(X[i][feature_idx] for i in range(len(X))))
            if len(values) <= 1:
                continue

            for i in range(len(values) - 1):
                threshold = (values[i] + values[i + 1]) / 2.0
                left_y = [y[j] for j in range(len(X)) if X[j][feature_idx] <= threshold]
                right_y = [y[j] for j in range(len(X)) if X[j][feature_idx] > threshold]

                if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
                    continue

                gain = information_gain(y, left_y, right_y, self.criterion)
                if gain > best_gain:
                    best_gain = gain
                    best_feature = feature_idx
                    best_threshold = threshold

        return best_feature, best_threshold, best_gain

    def _split_data(self, X, y, feature, threshold):
        left_X, left_y, right_X, right_y = [], [], [], []
        for i in range(len(X)):
            if X[i][feature] <= threshold:
                left_X.append(X[i])
                left_y.append(y[i])
            else:
                right_X.append(X[i])
                right_y.append(y[i])
        return left_X, left_y, right_X, right_y

    def _predict_one(self, x, node):
        if node["leaf"]:
            return node["value"]
        if x[node["feature"]] <= node["threshold"]:
            return self._predict_one(x, node["left"])
        return self._predict_one(x, node["right"])
```

### 第 4 步:构建 RandomForest 类(Bước 4: Xây dựng lớp RandomForest)

实现自助采样、特征随机化和多数投票(Voici đa số)

```python
class RandomForest:
    def __init__(self, n_trees=100, max_depth=None,
                 min_samples_split=2, max_features="sqrt",
                 criterion="gini"):
        self.n_trees = n_trees
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.max_features = max_features
        self.criterion = criterion
        self.trees = []

    def fit(self, X, y):
        n = len(X)
        for _ in range(self.n_trees):
            indices = [random.randint(0, n - 1) for _ in range(n)]
            X_boot = [X[i] for i in indices]
            y_boot = [y[i] for i in indices]
            tree = DecisionTree(
                max_depth=self.max_depth,
                min_samples_split=self.min_samples_split,
                max_features=self.max_features,
                criterion=self.criterion,
            )
            tree.fit(X_boot, y_boot)
            self.trees.append(tree)

    def predict(self, X):
        all_preds = [tree.predict(X) for tree in self.trees]
        predictions = []
        for i in range(len(X)):
            votes = {}
            for preds in all_preds:
                v = preds[i]
                votes[v] = votes.get(v, 0) + 1
            predictions.append(max(votes, key=votes.get))
        return predictions
```

包含全部辅助方法的完整实现见`code/trees.py``code/trees.ts`Có chứa cùng một hàm với mô tả của TypeScript 移植 phiên bản, có thể sử dụng `npx tsx code/trees.ts`运行――

## 实际应用( Sử dụng nó)

Sử dụng scikit-learn, tập luyện随机森林只需三行:

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)

rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
print(f"Accuracy: {rf.score(X_test, y_test):.4f}")
print(f"Feature importances: {rf.feature_importances_}")
```

Trong thực tế, các cây tăng cường cấp độ (đặc biệt là XGBoost, LightGBM, CatBoost) thường mạnh hơn rừng tự nhiên, vì chúng được xây dựng theo thứ tự, mỗi cây được sửa chữa trước khi các lỗi của mỗi cây.

## 交付成果(Ship It)

本课产 出 `outputs/prompt-tree-interpreter.md`, bài viết này sẽ chuyển đổi mô hình thành quy tắc thông thường, tầm quan trọng của các đặc điểm xếp hạng, đánh dấu quá phù hợp hoặc rò rỉ, và đề nghị hành động tiếp theo. Bất cứ khi nào bạn cần người không đọc mã phải giải thích mô hình cây, bạn có thể sử dụng nó.

## 练习(Các bài tập)

1. Trong tập hợp dữ liệu hai chiều bao gồm 3 loại, tập luyện một cái cây quyết định.

2. Để trở lại thực hiện phân chia dựa trên việc giảm chênh lệch số lượng.$y = \sin(x) + \text{noise}$                                                                                                                                                                                                                                                              

3. 分别构建包含1、5、10、50、200 树的随机森林──绘画训练准确率和测试准确率随树数变化的曲线──观察测试准确率趋向平稳而不降的现象──森林能抗过适应 (森林能抗过适应)──

4. Trong 5 tập hợp dữ liệu khác nhau, so sánh sự không chính xác của căn bản với hiệu quả của các quy tắc phân chia.

5. 实现排列的重要性―― trên một tập dữ liệu về một đặc điểm có số lượng lớn của tiếng ồn, so sánh nó với tầm quan trọng của MDI―― MDI sẽ coi đặc điểm tiếng ồn đó là rất cao, nhưng tầm quan trọng của排列 sẽ không có――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 决策树（Decision Tree） | “用于预测的流程图” | 通过学习一系列 if/else 划分，将特征空间分成矩形区域的模型 |
| 基尼不纯度（Gini Impurity） | “节点有多混杂” | 在节点处将随机样本误分类的概率。0 = 纯净，0.5 = 二分类的最大不纯度 |
| 熵（Entropy） | “节点中的混乱程度” | 节点的信息量。0 = 纯净，1.0 = 二分类的最大不确定性。源自信息论 |
| 信息增益（Information Gain） | “划分有多好” | 划分后不纯度的下降量，是选择划分的贪心准则 |
| 预剪枝（Pre-pruning） | “提前停止树生长” | 设置最大深度、最小样本数或最小增益阈值，让树提前停止生长 |
| 后剪枝（Post-pruning） | “长完再修剪” | 先让树完全长成，再移除不能改善验证表现的子树 |
| 自助聚合（Bootstrap Aggregating，Bagging） | “在随机子集上训练” | 每个模型在不同的有放回随机样本上训练 |
| 随机森林（Random Forest） | “一堆树” | 决策树的集成，每棵树在自助样本上训练，每次划分使用随机特征子集 |
| 特征重要性（Mean Decrease in Impurity，MDI） | “哪些特征重要” | 每个特征贡献的不纯度下降总量，在所有树和节点上求和 |
| 排列重要性（Permutation Importance） | “打乱后检查” | 随机打乱特征值后准确率的下降量。对于噪声特征，比 MDI 更可靠 |
| 方差减少量（Variance Reduction） | “回归版信息增益” | 回归树中与信息增益对应的量。选择使目标方差下降最多的划分 |
| 自助样本（Bootstrap Sample） | “有重复的随机样本” | 从原始数据集中有放回抽取的随机样本。大小相同，但包含重复项 |

## 延伸阅读(Vì tiếp tục đọc)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- So sánh nghiêm ngặt của cây với mạng thần kinh trong nhiệm vụ biểu diễn
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- bao gồm hướng dẫn thực tế về các công cụ hình ảnh
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 Kaggle's gradiente提升论文
