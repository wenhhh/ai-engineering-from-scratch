# 决策树与随机森林 (निर्णय वृक्ष और यादृच्छिक वन)

> 决策树就是一张流程图―― लेकिन इनका गठन करने वाले वन, मशीन लर्निंग (Machine Learning,ML) के सबसे शक्तिशाली उपकरणों में से एक है।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 实现基尼不纯度 (基尼不纯度)                                                                                                                                                                                                                                                        
-                                                                                                                                                                                                                                                               
- उपयोग स्व सहायता采样 (Bootstrap Sampling) 和特征随机化 (Feature Randomization)
- तुलना औसत शुद्धता कम करना (MDI) विशेषता महत्व और क्रमबद्ध महत्व (Permutation Importance), पहचान MDI

## 问题(प्रश्न)

आप एक तालिका डेटाः पंक्ति है नमूना, पंक्ति है विशेषताएं, उनमें से एक है आप अनुमान लगाने के लिए लक्ष्य है। आप सीधे उपयोग कर सकते हैं तंत्रिका नेटवर्क (Neural Network) । लेकिन तालिका डेटा, पेड़ मॉडल (Decision Tree,随机森林,梯度升升树) के लिए प्रदर्शन हमेशा गहन सीखने से बेहतर रहा है।

क्यों? पेड़ बिना पूर्व प्रसंस्करण के मिश्रित विशेषता प्रकारों को संसाधित कर सकते हैं, बिना विशेषता इंजीनियरिंग के (Feature Engineering) गैर-रेखीय संबंधों को संसाधित कर सकते हैं।

इस वर्ग में पुनर्गमन का उपयोग किया गया है, जो कि शून्य से निर्णय लेने के लिए एक पेड़ है, फिर से इस पर निर्माण के साथ बनता है।

## 概念(कन्सेप्ट)

### 决策树做什么(एक निर्णय पेड़ क्या करता है)

决策树通过提出一连串非问题,把特征空间 (विशेषण अंतरिक्ष) को矩形区域 में विभाजित करना

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

प्रत्येक आंतरिक नोट एक विशेषता और मूल्य तुलना प्रदान करेगा, प्रत्येक पाना नोट एक पूर्वानुमान प्रदान करेगा। नए डेटा नोट के लिए, जड़ नोट से निकलते समय, शाखाओं के साथ आगे बढ़ते समय, जब तक पाना नोट नहीं पहुंच जाता।

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分类标准) परिभाषित──

### 划分准则:衡量不纯度(विभाजित मानदंडः अशुद्धता का मापन)

प्रत्येक खंड का एक समूह है। हम इसे विभाजित करना चाहते हैं, प्राप्त करने के लिए जितना संभव हो उतना शुद्ध है।

**基尼不纯度（Gini Impurity）** मापः यदि इस खंड के वर्ग के अनुसार किसी भी प्रकार के नमूने को लेबल दिया जाता है, तो यह नमूना गलत श्रेणी में वर्गीकृत होने की संभावना है

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

对于纯节点(全部属于一个类别),Gini = 0──对于各类各占50/50的二分类划分,Gini = 0.5──越低越好──

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message)                                                                                                                                                                                                                                                         

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

对于纯节点, Entropy = 0;;对于类别各占50/50的二分类划分, Entropy = 1.0;;越低越好;;

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）** या  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के  के

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

प्रत्येक बिंदु लालचपूर्ण एल्गोरिथ्म का उपयोग करकेः प्रत्येक विशेषता और प्रत्येक संभावित मूल्य का प्रयास करें, जानकारी को अधिकतम वृद्धि करने का चयन करें मूल्य

### 划分如何进行(क्यों विभाजन काम करता है)

对于当前节点中具有 $n$个特征$m$个样本的数据集:

1. प्रत्येक विशेषता के लिए$j$($j = 1$तक $n$):
   - 按特征 $j$नमूना क्रम
   - प्रति प्रतिबिंबित मूल्य के बीच प्रत्येक मध्य बिंदु को उम्मीदवार के रूप में मूल्य
   - 计算每值的信息增益
2. 选择信息增益 सर्वाधिक विशेषताएं एवं मूल्य
3. 将数据分为左侧(विशेषण <= सीमा) और दाईं ओर(विशेषण > सीमा)
4. प्रत्येक खंड के लिए पुनः निष्पादन

इस प्रकार की लालच का तरीका पूरे क्षेत्र में सबसे अच्छा पेड़ प्राप्त करने की गारंटी नहीं देता है। सबसे अच्छा पेड़ ढूंढना NP  कठिन है।

### 停止条件(स्टॉप करने की शर्तें)

 बिना रुके शर्तें, वृक्ष बढ़ता रहेगा, जब तक कि प्रत्येक पत्ते का एक से अधिक खंड शुद्ध न हो जाए, या कोई विभाजन न हो सके, उनमें से एक से एक के रूप में अलग हो जाए,  यह प्रत्येक पत्ते के एक से अधिक खंड के रूप में एक से अधिक भाग में संक्षिप्त हो जाए। यह प्रशिक्षण डेटा को पूरी तरह से याद रखेगा, लेकिन इसके परिणामस्वरूप अत्यधिक भिन्नता के सामान्यीकरण (सार्वजनिक) क्षमताएँ होती हैं।

**预剪枝（Pre-pruning）**树完全长成之前停止生长:
- अधिकतम गहराई: वृक्ष निर्धारित गहराई तक पहुँचता है
- प्रत्येक पाना के घटकों के न्यूनतम नमूना संख्याः घटकों के नमूना से कम है$k$个时停止
- ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
- अधिकतम अंक संख्या: सीमित अंक संख्या

**后剪枝（Post-pruning）**पहले पेड़ को पूरी तरह से विकसित करें, फिर से सुधार करेंः
- 代价复杂度剪枝;;成本-复杂ता काटना,छोटा-लर्निंग उपयोग की विधि): जोड़ें और पत्ते की संख्या में जोड़ें
- 错误率降低剪枝(Reduced Error Pruning): यदि किसी पेड़ को हटाने से सत्यापन त्रुटि नहीं बढ़ेगी, तो इसे हटाना होगा

预剪枝更简单、更快──后剪枝通常得到更好的树,因为它不会过早停止那些可能引发后续有效分分的分分.

### वापसी के लिए निर्णय वृक्ष (Regression के लिए निर्णय वृक्ष)

对于回归 (回归) ),叶节点的预测是该叶节点内目标值的平均值──划分准则也会改变:

उपयोग**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差下降最多的划分――树将输入空间划分多个区域,并预测每个区域一个常数(平均值) 

### 随机森林:集成的力量(क्योंकि जंगलः समूहों की शक्ति)

एक ही निर्णय वृक्ष में उच्चतर अंतर होता है  डेटा के छोटे-छोटे परिवर्तन से पूरी तरह से अलग-अलग वृक्ष उत्पन्न हो सकते हैं एक ही समय में वनों से कई वृक्षों के बीच औसत से यह समस्या हल होती है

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

 दो प्रकार के आकस्मिक स्रोत वृक्षों को विविधता प्रदान करते हैंः

**自助聚合（Bootstrap Aggregating，Bagging）：**प्रत्येक पेड़ एक स्वयंसेवक नमूना पर प्रशिक्षण में है, अर्थात प्रशिक्षण डेटा में से किसी भी समय निकाले गए नमूने में से एक में लाया गया है। प्रत्येक स्वयंसेवक नमूना में लगभग 63% मूल नमूने दिखाई देते हैं।

**特征随机化（Feature Randomization）：**प्रत्येक विभाजन केवल किसी भी प्रकार के चयनित गुणों के समूह पर विचार करता है।$\sqrt{n_{\text{features}}}$, लौटते समय है$n_{\text{features}}/3$ यह सभी पेड़ों को एक ही प्रमुख विशेषता का उपयोग करके विभाजन से रोक सकता है

关键认识是: कई वृक्षों से संबंधित वृक्षों के लिए औसत, पक्षपात को कम कर सकते हैं, पक्षपात को नहीं बढ़ा सकते हैं।

### विशेषता महत्व

随机森林天然可以提供特征重要性分数―― सबसे आम विधि हैः

**平均不纯度下降（Mean Decrease in Impurity，MDI）：** प्रत्येक विशेषता के लिए, सभी पेड़ों में इस विशेषता के सभी तत्वों का उपयोग किया जाएगा।

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

यह विधि बहुत ही तेज़ है, लेकिन उच्च-कार्डिनलता के लक्षण और कई उम्मीदवारों के साथ विशेषताएं हैं।

替代方法是**排列重要性（Permutation Importance）**: किसी विशेषण का मूल्य घटना, मॉडल सटीकता दर को मापना कितना कम होता है।

### 树何时胜过神经网络(जब पेड़ तंत्रिका नेटवर्क को हराते हैं)

इस प्रकार के आंकड़ों में, पेड़ और जंगल तंत्रिका नेटवर्क से बेहतर हैं, इसके कई कारण हैंः

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

जब डेटा में स्थानिक या क्रम संरचना होती है, तो तंत्रिका नेटवर्क में लाभ होता है।

```figure
decision-tree-depth
```

## 动手实现(यह निर्माण)

### 第 1 步:基尼不纯度与(चरण 1:基尼 अशुद्धता और एंट्रॉपी)

इन दो विभाजन सिद्धांतों को शून्य से प्राप्त करने से, यह सत्यापित किया जाता है कि वे किस विभाजन के लिए बेहतर निर्णय लेते हैं।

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

### 第 2 步:寻找最佳划分(चरण 2: सबसे अच्छा विभाजन खोजें)

尝试每特征和每值,回报信息增益最高的组合──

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

### 第 3 步:构建 DecisionTree 类(चरण 3: DecisionTree वर्ग का निर्माण करें)

                                                                                                                                                                                                                                                              `_build`यह वृक्ष का मूल है: जब एक बिंदु शुद्ध हो या पूर्व कटौती सीमा तक पहुँच जाए तो रुक जाए; अन्यथा सर्वोत्तम विभाजन का चयन करें, और दो घटकों को संसाधित करने में लौटाएँ।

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

### 第 4 步:构建RandomForest 类(चरण 4: रैंडमफोरेस्ट वर्ग का निर्माण करें)

实现自助采样、特征随机化和多数投票 (बहुसंख्यक मतदान)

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

包含全部辅助方法的完整实现 `code/trees.py``code/trees.ts`                                                                                                                                                                                                                                                              `npx tsx code/trees.ts`运行──

## 实际应用(इसे उपयोग करें)

प्रयोग स्किट-लर्निंग, ट्रेनिंग随机森林只需三行:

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

实践中,梯度提升树 (Gradient Boosted Trees, जैसे XGBoost、LightGBM、CatBoost) आमतौर पर随机森林更强, क्योंकि वे क्रमशः पेड़ बनाते हैं, प्रत्येक पेड़ पहले प्रत्येक पेड़ की गलती को ठीक करते हैं।

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-tree-interpreter.md`, इस शब्द को व्यवसाय से संबंधित पक्षों को समझाएं कि यह एक अच्छा पेड़ संरचना प्रदान करता है, यह मॉडल को सामान्य नियम में बदल देगा, यह विशेषताओं के महत्व को चिह्नित करेगा, और सुझाव देगा कि आप अगले कदम को आगे बढ़ाएं।

## 练习(अनुশীলन)

1. एक निर्णय वृक्ष पर प्रशिक्षण में 3 वर्गों के 2 आयामी डेटा संग्रह शामिल हैं।

2. पुनः प्राप्ति के लिए, 200 个满足 $y = \sin(x) + \text{noise}$                                                                                                                                                                                                                                                              

3. विभाजन निर्माण में 1、5、10、50、200 वृक्षों के साथ-साथ वनों का निर्माण शामिल है।

4. 5 अलग-अलग डेटासेट पर कीनी शुद्धता की तुलना करना और इसे विभाजन के सिद्धांत के रूप में उपयोग करना।

5.  क्रमबद्ध महत्व को प्राप्त करना एक विशेषता के लिए उच्च आधार संख्या के साथ शोर के डेटासेट पर, इसे एमडीआई के महत्व के साथ तुलना करना MDI उस शोर विशेषता को बहुत उच्च श्रेणी में रखेगा, जबकि क्रमबद्ध महत्व नहीं होगा

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- पेड़ों और तंत्रिका नेटवर्क की तुलना में कठोरता
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- दृश्यता उपकरण के व्यावहारिक मार्गदर्शन में शामिल
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- मुख्य मार्गदर्शक कागले का डिग्री अपग्रेड
