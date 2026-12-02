# 决策树与随机森林 (Kesin karar ağaçları ve rastgele ormanlar)

> Karar vermek ağacı bir süreçtir. Ama bu ağaçlar, makinelerle öğrenmenin en güçlü araçlarından biridir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## 学习目标(Eğitim hedefleri)

- 实现基尼不纯度 (Gini Impurity) 、(Entropy) 和信息增益 (Information Gain) 計算,最优的决策树划分──
- 0 yapı ile birlikte ön kesim dalları ile yapılan kararlar için en az örnek sayısı ile yapılan kararlar için bir biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim
- Kendi kendine kullanımı kullanmak için kullanılır.
- Ortalama artanlık düşüşü, MDI) Özellik önemi ve sıralama önemi, MDI'yi tanımlamak,

## 问题(Problem)

Bir örnek, bir özellik vardır, bunlardan biri tahmin etmek istediğiniz hedeflerdir. Bu amaçla doğrudan sinir ağlarını kullanabilirsiniz. Ancak, bir seçim ağacı, bir ağaç modeli, bir karar ağacı, bir orman ormanı, bir derecede yükseltme ağacı için, derin öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dil öğrenme, bir dilme, bir dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme, dilme,

Neden? ağaçlar önceliksiz işlem yapabilmektedir karıştırılmış özellik türleri (Hisp ve Klass) işlem yapabilmektedir.

Bu ders, geri dönüşlü ayrımcılık kullanarak, kararlılık ağacını sıfırdan yeniden inşa ederken, bir zaman daha bu şekilde bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zamanla bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman bir zaman

## 概念(Konsep)

### 决策树做什么 (Bir karar ağacı ne yapar)

决策树通过提出一连串非问题,把特征空间 (Factory Space) 分成矩形区域 (Region) olarak ayrılmıştır.

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

Her iç düğümün bir özelliği ve değer karşılaştırması vardır, her bir nokta bir tahmin verir. Yeni veri noktası sınıflandırma zamanında, kök düğümünden çıkış, dal dal dalları boyunca ilerleme, yeni veri noktasına kadar.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) 定义──

### 划分准则:衡量不纯度 (Pürüzsüzlük ölçümü)

Her bir noktadan bir örnek grup vardır. Onları bölmek isteriz.

**基尼不纯度（Gini Impurity）** Ölçüm: Eğer bu noktada sınıflandırma olarak seçilen örneğe etiket verildiyse, örneğin yanlış sınıflandırılması olasılığı vardır.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

对于纯节点(全部属于一个类别),Gini = 0。对于各类占50/50的二分类划分,Gini = 0.5。越低越好。

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message)                                                                                                                                                                                                                                                         

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

对于纯节点,entropy = 0;;对于类别各占50/50的二分类划分,entropy = 1.0;;越低越好;;

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**Bu, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, bir de, bir de, bir de, bir de, de, de, bir de, de, bir de, de, de, bir de, bir de, de, bir de, de, de, de, de, bir de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de, de,

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

Her noktayı açgözlülük algoritması kullanmak: try each characteristic and each possible's value, select make information increase maximum of                                                                                                                                                                                                                                              

### 划分如何进行(Keyleyiş nasıl çalışır)

对于当前节点中具有 $n$个特征,$m$个样本的数据集:

1. Her bir özellik için .$j$($j = 1$- Ne ?$n$):
   - 按特征 $j$Örnek düzenleme
   - Yakınlık arasındaki farklı değerler arasındaki her bir orta değer aday olarak değerlendirilecek.
   - 计算每值的信息增益
2. 选择信息增益 En yüksek özellik ve değer
3. 将数据分为左侧(feature <= threshold)
4. Her bir noktayı geri gönderme için

Bu tür açgözlülük yönteminin genel olarak en iyi ağaç elde edilmesi için güvence verilmez. En iyi ağaç bulmak NP p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p p

### 停止条件(Stop şartları)

⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒   ⇒ ⇒    ⇒ ⇒   ⇒                                                                                                                                                  

**预剪枝（Pre-pruning）**"Yoktan büyüyene kadar büyümek durur".
- En büyük derinlik: ağaç belirlenmiş derinliğe ulaşırken ayırmayı durdurur
- Her bir yaprak noktasının en az örneği sayısı:$k$Durdurma
- En iyi bölünme: En iyi bölünme getiren saf olmayanlık, değerden daha küçük bir gelişme geldiğinde durduruldu
- Maksimum nokta sayısı: limiti

**后剪枝（Post-pruning）**Önce yaprakları tamamen büyütün, sonra da biçim yapın.
- 代价复杂度剪枝;;Kost-complexity Kesme,sikit-learn Kullanım yöntemleri): Ekle ve yaprak noktalarının sayısını doğru oranla ceza olarak artırın.
- 误差率降低剪枝(Reduced Error Pruning): Eğer bir ağaçın kaldırılması doğrulamada hataları artırmazsa, onu kaldırırız.

预剪枝更简单、更快──后剪枝通常得到更好的树,因为它不会过早停止那些可能引发后有效分分的分分.

### Geri dönüş için karar ağaçları)

对于回归 (回归),叶节点的预测是该叶节内目标值的平均值──划分准则也将改变:

Kullanıyorum.**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分多个区域,并预测每个区域一个常数(平均值) ――

### 随机森林:集成的力量(Tarif ormanları: ansamblların gücü)

 tek bir karar ağacı yüksek bir oranı vardır.  Verilerin küçük değişiklikleri tamamen farklı ağaçlar üretebilmektedir.  As a forest through multiple trees takes average to solve this problem.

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

İki çeşit rastlantı kaynakları ağaçların çeşitliliğini artırır:

**自助聚合（Bootstrap Aggregating，Bagging）：**Her ağaç kendi kendine yapılan bir örnek üzerinde çalışmaktadır, yani eğitim verilerinden elde edilen örneklerin geriye atılmasıdır.

**特征随机化（Feature Randomization）：**Her ayrım sadece seçilen özellikler topluluğunu düşünmektedir.$\sqrt{n_{\text{features}}}$, geri dönmek zaman $n_{\text{features}}/3$Bu, tüm ağaçların aynı yönlendirme özelliklerini kullanarak ayrım yapmasını önleyebilir.

关键认识是: 多棵去相关树取平均, 方差降低而不增加偏差偏见.

### Özellik önemi

随机森林天然可以提供特征重要性分数── en yaygın yöntemler şunlardır:

**平均不纯度下降（Mean Decrease in Impurity，MDI）：** Her bir özellik için, tüm ağaçlarda bu özellikten kaynaklanan tüm noktaların kullanılması, daha önceki ayrımlarda daha büyük olmayan aşağıdaki özelliklerin oluşması daha önemlidir.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

Bu yöntem çok hızlıdır, ancak yüksek-kardinallik özellikleri ve çok sayıda aday ayırma noktası olan özelliklere yönelir.

Değişiklik**排列重要性（Permutation Importance）**Bir özellikin değerini ölçmek, model doğruluk oranını ölçmek daha güvenilirdir ama hız daha yavaş.

### 树何时胜过神经网络 (Ağaçlar sinir ağlarını yendiğinde)

Şekilde, ağaç ve orman, sinir ağından daha iyidir, aşağıdaki nedenler vardır:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

Veriler, bir ortamda veya bir ortamda bir ortamda oluşurken, bir ortamda ve bir ortamda oluşur.

```figure
decision-tree-depth
```

## 动手实现(Build It)

### 第 1 步: Gini不纯度与(Adım 1: Gini kirliliği ve entropi)

Bu iki ayrım kuralının sıfırdan gerçekleştirilmesinden sonra, hangi ayrımların daha iyi olduğuna karar vermelerini denetlemeyi başarmıştır.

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

### 第 2 步:寻找最佳划分(Adım 2: En iyi bölümü bul)

尝试每特征和每值,返回信息增益最高的组合──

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

### 第 3 步:构建 DecisionTree 类(Adım 3: DecisionTree sınıfını oluşturun)

实现递归划分、预测和特征重要性跟踪──`_build`Yapıların merkezi: Yöntem saf veya ön kesim sınırına ulaştığında durdurulur; yoksa en iyi bölümü seçilir ve iki parçayı yeniden işlemeyi seçilir.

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

### 第 4 步:构建RandomForest 类(Adım 4:RandomForest sınıfını oluşturun)

实现自助采样、特征随机化和多数投票 (Önemli çoğunlukla oy kullanan)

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

Tüm yardımcı yöntemleri içeren tam bir uygulama`code/trees.py`- Evet.`code/trees.ts`TypeScript 移植 versiyonu, aynı işlevi içerir ve gösterim kullanılabilir `npx tsx code/trees.ts`- Evet.

## 实际应用(Use It)

Sadece üç yolla öğrenmek için kullanın.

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

实践中,梯度提升树 (Gradient Boosted Trees, örneğin XGBoost、LightGBM、CatBoost) genellikle asbestan more stronger, çünkü onlar sırayla ağaç inşa, her ağaç düzeltmeden önce her ağaçın hataları vardır.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-tree-interpreter.md`Bu kelime, iş dünyasına yönelik olan bir çözüm biçiminin açıklamasıdır. İyi bir ağaç yapısı oluşturmak için, modelini genel kurallara dönüştürür.

## 练习(Eğitimler)

1. 3 sınıf içeren iki boyutlu veri kümesi üzerinde eğitim bir karar ağacı.

2. Geri dönüşüm için, farklılıkların azaltılması ile 200 个满足 $y = \sin(x) + \text{noise}$Bu, bir ağaçın sabit kesiminin bir parçası olarak görülebilir.

3. Bölüm yapı 1,5,1050,200 ağaçların asansör ormanları içerir.

4. 5 farklı veri kümesi üzerinde, kesimsel saflık ile  bölme kuralları etkisi karşılaştırıldığında, ölçüm doğruluk oranı ve ağaç derinliği çoğu durumda neredeyse aynı sonuçlar elde eder.

5.  sıralama önemini gerçekleştirmek. Yüksek seviyede gürültü ile ilgili bir veri kümesinde, bu özellikleri MDI'nin önemine karşılaştırmak. MDI bu gürültü özelliklerini çok yüksek derecede sıralar, sıralama önemini de göstermez.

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

## 延伸阅读(Daha Fazla Okumak)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- Ağ ve sinir ağları arasındaki sıkı bir karşılaştırma
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- Görünümlü araçların pratik rehberliğini içerir
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 Kaggle's gradient提升论文
