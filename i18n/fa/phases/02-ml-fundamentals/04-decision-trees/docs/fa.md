# 决策树与随机森林 (درخت های تصمیم گیری و جنگل های تصادفی)

> درخت تصمیم گیری یک نقشه جریان است. اما جنگل تشکیل شده از آن ها، یکی از قدرتمندترین ابزار یادگیری ماشین است.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 学习目标 (هدف های یادگیری)

- 实现基尼不纯度 (→                                                                                                                                                                                                                                                           
- از صفر ساخت و ساز با شاخه های پیش برش (Pre-cutting) کنترل (Maximum Depthness ∞ Minimum Sample Number)
- استفاده از خود کمک采样 (Bootstrap Sampling) و ویژگی随机化 (Feature Randomization) ساخت随机森林,并解释为何它能降低方差──
- مقایسه متوسط عدم نقصی پایین (MDI) اهمیت و اهمیت درجه بندی (MDI)

## 问题(مشکل)

شما یک جدول داده دارید:行是样本,列是特征,其中一列是你想预测的目标. شما می توانید مستقیماً از شبکه عصبی استفاده کنید. اما برای عملکرد جدول داده ها، درخت مدل ها، درخت تصمیم گیری، درخت随机森林، درخت ارتقاء تراکیب) ، عملکرد همیشه بهتر از یادگیری عمیق بوده است.

چرا؟ درختان بدون پیش بینی در توان پردازش ویژگی های مخلوط نوع ((عددی نوع و نوع)) ، بدون نیاز ویژگی های مهندسی ((Feature Engineering) در توان پردازش روابط غیر خطی هستند. آنها دارای توضیح قابل توجهی هستند: ببینید درختان در می توان به طور واضح می داند چرا یک پیش بینی انجام می شود.

در این درس با استفاده از تقسیم بندی مکرر از درخت تصمیم گیری ساختاری صفر، دوباره به این ترتیب ساختاری随机森林―― شما به دنبال محاسبه ریاضیات تقسیم بندی هستید، و درک می کنید که چرا یک یادگیری ساز ضعیف (Larner) را به یک یادگیری ساز قوی تبدیل می کند.

## مفهوم

### 决策树做什么 (چه کاری یک درخت تصمیم می کند)

决策树通过提出一连串非问题,把特征空间 (تخصیص فضا) به یک منطقه مربع تقسیم شود.

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

هر گره داخلی یک ویژگی و یک مقایسه با ارزش دارد، هر گره ی ورق یک پیش بینی را می دهد.

树自顶向下构建,在每个节点选择最能区分数据的特征和值――最好由划分准则 (分标准) تعریف――

### 划分准则:衡量不纯度 (معايله تقسیم: اندازه گیری کثافت)

هر یک از نقاط یک گروه نمونه دارد. ما می خواهیم آنها را بعد از تقسیم، به عنوان یک گروه به عنوان کامل به عنوان ممکن است، یعنی هر یک از نقاط شامل یک دسته اصلی است.

**基尼不纯度（Gini Impurity）** اندازه گیری: اگر طبق طبقه بندی این قطعه به عنوان نمایه ای که به طور تصادفی انتخاب شده است برچسب گذاری شود، احتمال اشتباه طبقه بندی شده است.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

برای تمام نقاط خالص، Gini = 0، Gini = 0.5، Gini = 0.5، Gini = 0.5، Gini = 0.

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (乱程度) 阶段 1 第09 课介绍过这个概念──

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

برای درجه بندی های خالص، انتروپی = 0٬ برای دسته بندی های مختلف 50/50، انتروپی = 1.0٬越低越好٬

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）** یا                                                                                                                                                                                                                                                              

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

هر نقطه با استفاده از الگوریتم ها: سعی کنید هر ویژگی و هر ممکن از ارزش، انتخاب کنید تا اطلاعات افزایش بیشترین مقدار

### 划分如何进行(چگونه تقسیم کار می کند)

对于当前节点中具有 $n$个特征$m$个样本的数据集:

1. برای هر ویژگی$j$($j = 1$تا$n$):
   - 按特征 $j$برای نمونه بندی
   - هر نقطه در میان ارزش های مختلف با همدیگر به عنوان ارزش نامزد
   - 计算 هر  ارزش اطلاعات افزایش
2. 选择信息增益最高的特征和价值
3. 将数据分为左侧(特征 <=门) و右侧(特征 >门)
4. برای هر بخش بازپرداخت

این روش گرافیک تضمین نمی کند بهترین درخت را به طور کلی پیدا کند.

### 停止条件(شرط توقف)

در زمان توقف، درخت رشد می کند تا هر یک از شاخه ها خالص باشد، یا بدون تقسیم بتواند نمونه های خود را از هم جدا کند، معمولا به یک نمونه در هر شاخه کوچک شود. این به طور کامل به یاد می آید، اما منجر به گسترش بسیار متفاوت می شود.

**预剪枝（Pre-pruning）**در درخت کاملا رشد می کند قبل از اینکه رشد کند:
- حداکثر عمق: درخت به عمق مشخص رسیده وقتی که تقسیم بندی متوقف می شود
- حداقل نمونه از هر قطعه:$k$个时停止
- آخرین اطلاعات افزایش: بهترین تقسیم کننده به دست آورد عدم نقص بهبود کوچک تا ارزش زمانی که متوقف
- حداکثر تعداد نقاط: محدود کردن تعداد نقاط

**后剪枝（Post-pruning）**پیش از اینکه درخت کاملا رشد کند، دوباره اصلاحش را انجام بده:
- 代价复杂度剪枝;; هزینه- پیچیدگی کاستن,scikit-learn استفاده از روش): اضافه کردن با تعداد قطعات برگ به مجازات مناسب;; افزایش مجازات می تواند حاصل شود درخت کوچکتر
- 错误率降低剪枝(Reduced Error Pruning): اگر برداشتن یک درخت کوچک باعث افزایش تایید خطا نشود، باید برداشته شود

预剪枝更简单、更快──枝后通常可以得到更好的树,因为它不会 زود متوقف شود,

### استفاده برای برگشتن از درخت تصمیم گیری (درخش تصمیم گیری برای بازگشت)

对于回归 (回归) ),叶节点的预测是该叶节内目标值的平均值.

استفاده کرد**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分到多个区域,并预测每个区域一个常数(平均值) 

### 随机森林:集成的力量(درخش های تصادفی: قدرت گروه ها)

درخت های تصمیم گیری دارای تفاوت های بسیار زیاد هستند درخت های تصمیم گیری دارای تفاوت های بسیار زیاد هستند درخت های تصمیم گیری بسیار متفاوت از درخت های دیگر به صورت متوسط در جنگل ها می توانند به طور متوسط برای حل این مشکل باشند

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

دو نوع از منابع تصادفی باعث تنوع درختان می شود:

**自助聚合（Bootstrap Aggregating，Bagging）：**هر درخت روی یک نمونه ی خودکشی آموزش داده شده است، یعنی نمونه ی به طور تصادفی از داده های آموزش بازگردانده شده است.

**特征随机化（Feature Randomization）：**هر دسته بندی فقط به تعداد مشخصاتی که انتخاب می شود توجه می کند.$\sqrt{n_{\text{features}}}$، برگشت وقتی بود$n_{\text{features}}/3$ این می تواند از استفاده از یک ویژگی اصلی برای تقسیم تمام درختان جلوگیری کند

关键认识是: برای درخت های زیادی که با هم مرتبط هستند، می توان تفاوت های فاقد را کاهش داد و تفاوت های فاقد را افزایش داد.

### خصوصیت اهمیت

随机森林天然 می تواند ویژگی های مهم را ارائه دهد.

**平均不纯度下降（Mean Decrease in Impurity，MDI）：**برای هر ویژگی، استفاده از تمام قطعات این ویژگی در تمام درختان به همراه مقدار کاهش ناپاکی در نتیجه می شود.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

این روش بسیار سریع است، اما به سمت تعداد بالا و دارای ویژگی های بسیار زیادی در انتخاب انتخاب می باشد.

روش جایگزین**排列重要性（Permutation Importance）**:打乱某特征的取值,衡量模型准确率下降多少――它更可靠,但速度更慢――

### 树何时胜过神经网络 ((وقتی درختان شبکه های عصبی را شکست می دهند)

در این گزارش، درختان و جنگل ها از شبکه های عصبی بهتر هستند، به دلایل زیر:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

وقتی داده ها دارای فضای یا ساختار ترتیب (تصاویر، متن، صوتی) هستند، شبکه عصبی از آن استفاده می کند.

```figure
decision-tree-depth
```

## 动手实现(بنیادش کنید)

### 第 1 步:基尼不纯度与( مرحله 1: آلودگی و انتروپیا Gini)

از صفر به صفر به این دو اصول تقسیم بندی، و آزمایش آنها را به کدام تقسیم بندی بهتر قضاوت می کنند.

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

### 第2 步:寻找最佳划分( مرحله 2: بهترین تقسیم را پیدا کنید)

尝试 هر ویژگی و هر ارزش، بازگشت اطلاعات افزایش بیشترین ترکیب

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

### 第3 步:构建 Decision Tree 类( مرحله 3: کلاس Decision Tree را بسازید)

实现 بازگشت تقسیم بندی, پیش بینی و اهمیت ویژگی ها`_build`در واقع، در این مرحله، یک درخت به طور کامل به شکل یک شاخه تقسیم می شود.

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

### 第 4 步:构建RandomForest 类( مرحله 4: کلاس RandomForest را بسازید)

实现自助采样、特征随机化和多数投票(多数 رای دادن)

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

شامل تمام روش های کمک کامل`code/trees.py``code/trees.ts`移植版 از نوع اسکریپت که دارای همان تابع و نمایش است، قابل استفاده است`npx tsx code/trees.ts`运行――

## 实际应用(استفاده کنید)

استفاده از سکیت-لرن، آموزش随机森林只需三行:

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

در عمل، درختان ارتقاء درجه (در واقع درختان ارتقاء درجه) معمولاً نسبت به درختان ارتقا (در واقع درختان ارتقا) قوی تر هستند، زیرا آنها به ترتیب ساخت درختان را اصلاح می کنند.

## 交付成果(باده اش)

本课产 出 `outputs/prompt-tree-interpreter.md`، این بخش کلمه (((Prompt) به سمت کسب و کار مرتبط به توضیح تصمیم گیری درخت تقسیم بندی. به آن ارائه آموزش خوبی ساختار درخت ((عمق٬ ویژگی٬ تقسیم ارزش٬ دقت نرخ) ، آن را تبدیل خواهد کرد به مدل به قوانین عمومی٬ درجه بندی ویژگی اهمیت٬ نشان دادن بیش از حد مناسب یا شکاف، و پیشنهاد اقدام بعدی.

## تمرینات

1. در مجموعه داده های دو بعدی شامل سه دسته آموزش یک درخت تصمیم گیری.

2. برای بازگشت به درخت به دست آوردن تقسیم بندی بر اساس کاهش تفاوت، تولید 200 个满足$y = \sin(x) + \text{noise}$از نقطه،并拟合你的归归树──绘画树的分段常数预测,与真曲线对比──

3. تقسیم ساخت شامل 1٬5٬10٬50٬200 درخت جنگل های تصادفی٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬٬

4. در 5 مجموعه داده های مختلف، مقایسه بی نقصی و تاثیرات یک قاعده تقسیم بندی، نرخ دقیق اندازه گیری و عمق درخت، در اکثر موارد، تقریباً نتایج مشابهی را به دست می آورد.

5. 实现 اهمیت ردیابی: در یک مجموعه داده برای ویژگی های بلند و با توجه به تعداد صدا، آن را با اهمیت MDI مقایسه کنید.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- در مقایسه با درختان و شبکه های عصبی در وظایف
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- شامل راهنمای عملی ابزار قابل مشاهده
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导                                                                                                                                                                                                                                                              
