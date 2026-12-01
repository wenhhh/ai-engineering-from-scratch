# 决策树与随机森林 (شجرة القرار والغابات العشوائية)

> شجرة القرار هي رسم سير، ولكن من الغابة التي تتكون منها، هي واحدة من أقوى أدوات التعلم الآلي.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 學习目標 (تعليم أهداف)

- 实现基尼不纯度 (                                                                                                                                                                                                                                                           
- من صفر بناء مع وجود خضوعات سابقة (مقبل الحصن) التحكم (أقصى عمق
- استخدام خود助采样 (استعمال عينات القارب) وخصائص随机化 (تخصيصات عشوائية)
- تقارن متوسط عدم نقاهة انخفاض متوسط انخفاض في النقاهة، MDI) خصوصية أهمية و أهمية الترتيب

## مشكلة (المشكلة)

لديك بعض المعلومات عن المعلومات: المعلومات عن النموذج، والمعايير عن المعلومات، والمعايير عن المعلومات عن المعلومات، والمعايير عن المعلومات عن المعلومات، والمعايير عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المعلومات عن طريق المقدمة.

لماذا؟ الأشجار لا تحتاج إلى معالجة مسبقة في القدرة على معالجة الخصائص المختلطة من النوعات ((مجموعة من القيم والفئات) ، لا تحتاج إلى الميزات المهنية ((ميزات الهندسة) في القدرة على معالجة العلاقات غير السلكية.

هذا الدروس يستخدم التقسيم السريع من شجرة القرارات التكوينية إلى الصفر، وإعادة بناء الصيد المتحرك.

## مفهوم (المفهوم)

### 决策树做什么 (ما الذي تفعله شجرة القرار)

决策树通过提出一连串非问题,把特征空间(特征空间)

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

كل عقدة داخلية ستقوم بتقارنة خاصية مع قيمة، كل عقدة صفحة ستقدم توقعاتها.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) 定义──

### 划分准则:衡量不纯度 (معايير تقسيم: قياس النقصان)

كل عقدة لها مجموعة من العينات. نريد أن نقسمها، والحصول على العقدة الصغيرة قدر الإمكان.

**基尼不纯度（Gini Impurity）**الاعتبار: إذا تم توزيع النموذج على النحو المحدد على نموذج مختار بشكل عشوائي، فإن هذا النموذج يتم تصنيفه بشكل خاطئ احتمالية.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

بالنسبة للقطعات النقيّة ((كلّها تنتمي إلى فئة واحدة) ، جيني = 0。 بالنسبة للطبقات التي تمتلك 50/50 من التقسيمات الثانية، جيني = 0.5。越低越好。

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (乱程度) 阶段 1 第09 课介绍过这个概念──

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

بالنسبة للقطاع النقي، الإنتروبي = 0♦ بالنسبة للقسم يتخذ كل 50/50 من التقسيم الثاني، الإنتروبي = 1.0♦

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**يَفْصِلُ بعدَ عدم نقاءِ النّسبةِ المُنْقَضِيّةِ.

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

كل نقطة تبني خوارزمية الغرور: حاول كل سمة وكل ممكنة من قيمة، اختيار جعل المعلومات زيادة أكبر من

### 划分如何进行(كيف يعمل الانقسام)

对于当前节点中具有 $n$个特征$m$个样本的数据集:

1. لكل خصائص$j$($j = 1$إلى$n$):
   - 按特征 $j$على نموذج الترتيب
   - ستعمل كل نقطة بين القيم المختلفة المجاورة كقيمة مرشحة
   - 计算每值的信息增益
2. 选择信息增益 أعلى خصائص و值
3. 将数据分为左侧(功能 <= حد) و右侧(功能 > حد)
4. لـ كل نقطة تعود إلى التنفيذ

هذا النوع من الطرق لا يضمن الحصول على أفضل الأشجار على الصعيد العام.

### 停止条件(شروط التوقف)

 بدون توقف شروط، ستستمر الأشجار في النمو، حتى كل نقطة صفية، أو لا تميز قادرة على فصل بينها نموذج، وتزداد التفصيل إلى كل نقطة صفية نموذج واحد.‬ هذا سوف يتذكر تماما البيانات التدريبية، ولكن يؤدي إلى التعميم المختلفة جدا.‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**预剪枝（Pre-pruning）**في شجرة كاملة بالغة قبل توقف النمو:
- أقصى عمق: الشجرة تصل إلى عمق محدد عند وقف التقسيم
- الحد الأدنى من النماذج لكل نقطة:$k$个时停止
- أحدث معلومات زيادة: أفضل تقسيم المصلحات عدم نقاهة تحسن القيمة عند توقف
- أعلى عدد من النقاط: الحد من النقاط

**后剪枝（Post-pruning）**أن يُصبح الشجرة كاملة، ويتم إعادة تصنيعها:
- 代价复杂度剪枝;;成本-复杂ة القص،تعلم قليلا استخدامات الوسائل): إضافة مع عدد من نقاط الزهرة إلى عدد مناسبة من العقوبات;; زيادة العقوبة يمكن الحصول على أشجار أصغر
- 错误率降低剪枝(Reduced Error Pruning): إذا كان إزالة شجرة صغيرة لن يزيد من خطأ التحقق ، فلن يزيلها

预剪枝更简单、更快──后剪枝通常 يمكن الحصول على شجرة أفضل، لأنه لن يتوقف مبكراً عن تلك التي قد تسبب في التقسيم التالي فعالة.

### تستخدم لغاية العودة شجرة القرارات

بالنسبة للعودة (العودة) ، فإن التوقعات للقطاع هي متوسط قيمة الغاية داخل القطاع.

استخدام**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差下降最多的划分──树将输入空间划分到多个区域,并预测每个区域一个常数(平均值)。

### 随机森林:集成的力量(الغابات العشوائية: قوة الجماعات)

يمكن أن يظهر شجرة واحدة ذات اختلاف كبير في التغييرات الصغيرة في البيانات شجرة مختلفة تماما.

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

اثنين من المصادر العشوائية تجعل الأشجار متنوعة:

**自助聚合（Bootstrap Aggregating，Bagging）：**كل شجرة تم تدريبها على عينة ذاتية الاستخدام، أي عينة تم استردادها في بيانات التدريب.

**特征随机化（Feature Randomization）：**كل قسم يعتبر فقط مجموعة من الخصائص المختارة.$\sqrt{n_{\text{features}}}$, عودت$n_{\text{features}}/3$ هذا يمنع كل الأشجار من استخدام نفس السمات المهيمنة للتقسيم‬

关键认识是: للشجرة المتصلة المتوسط، يمكن تقليل الاختلاف دون زيادة الاختلافات.

### خصوصية أهمية

يمكن أن يوفر النباتات الطبيعية العلامات ذات الصلة.

**平均不纯度下降（Mean Decrease in Impurity，MDI）：** لكل سمة، سيتم استخدام جميع العناصر التي تسبب هذه الصفة في جميع الأشجار بالإضافة إلى كمية الانخفاض غير النقي الذي يأتيه.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

هذه الطريقة سريعة جداً في التدريب ، ولكن مع ميل إلى العدد العالي من الأرقام والمعايير ذات الخصائص المختارة.

طريقة بديلة هي**排列重要性（Permutation Importance）**:打乱某特征的取值,衡量模型准确率下降多少──它更可靠,但速度更慢──

### 树何时胜过神经网络 ((عندما تضرب الأشجار شبكات عصبية)

في بيانات التعبير، الأشجار والغابات أفضل من شبكة العصبية، وذلك لأسباب عديدة:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

عندما يكون للبيانات مساحة أو تسلسل على الصور، والنصوص، والصوت، والشبكات العصبية تتمثل في الجودة.

```figure
decision-tree-depth
```

## 动手实现(بنيها)

### 第 1 步:基尼不纯度与(خطوة 1: نقص جيني والانتروبيا)

من خلال تحقيق هذه القواعد التقسيمية، ومثبت أنها تتوافق في الحكم على أي تقسيم أفضل.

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

### 第2 步:寻找最佳划分(خطوة 2: العثور على أفضل تقسيم)

尝试每特征和每值, 回复信息增益最高的组合──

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

### 第3 步:构建 DecisionTree 类(خطوة 3: بناء صفة DecisionTree)

实现递归划分、预测和特征重要性跟踪──`_build`يَنْتَهِيَتْ أَصْلُ الشَّجَرِ: عندما تكون العُضُودَ نقيةً أو تَتَوَقَّفُ عند تَحْدِيدِ القطعِ المُبْدَأِ. وإلا اختارَتْ أفضلَ التَقسيمِ، وَرَجَعَتْ إلى معالجة العُضُودَينِ.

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

### 第 4 步:构建RandomForest 类(خطوة 4: بناء فئةRandomForest)

实现自助采样、特征随机化和多数投票(تصويت الأغلبية)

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

يحتوي على جميع أساليب المساعدة`code/trees.py`.`code/trees.ts`يحتوي على نفس الوظيفة مع عرض النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النسخة النس`npx tsx code/trees.ts`运行♪

## 实际应用(استعمل ذلك)

استخدام القليل من التعلم، التدريب随机森林只需三行:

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

في الممارسة العملية، ارتفاع درجة الأشجار (على سبيل المثال XGBoost、LightGBM、CatBoost) عادة ما تكون أقوى من الغابات، لأنها تتم بناءها بشكلٍ متسلسل، ويتم تصحيح كل شجرة قبل أن تصحح الأخطاء في كل شجرة.

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-tree-interpreter.md`، هذا النصوص ((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

## 练习(تمارين)

1. في مجموعة بيانات ثنائية الأبعاد التي تحتوي على 3 فئات تمارس شجرة القرار.

2. لتحقيق التقسيم على أساس تقليل الاختلافات.$y = \sin(x) + \text{noise}$نقطة،并拟合你的归归树── رسم شجرة 分段常数预测,与真曲线对比──

3. تمتلك التشكيلات 1 ̊5 ̊10 ̊50 ̊200 شجرة في الغابات التابعة لها.

4. في 5 مجموعات بيانات مختلفة مقارنة عدم نقاهة الكيميائي مع نتائج قواعد التقسيم.

5. • تحقيق أهمية الترتيب. في مجموعة بيانات ذات صفة عالية في الأعداد السمعة للضوضاء، مقارنةها مع أهمية MDI.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- مقارنة صارمة بين الأشجار والشبكات العصبية في المهام التمثيلية
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- يحتوي على دليل عملي لأدوات التراخيص
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 Kaggle 的梯度提升论文
