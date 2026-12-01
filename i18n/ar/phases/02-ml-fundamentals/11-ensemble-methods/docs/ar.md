# 集成方法(إعداد الأساليب)

> 一组弱学习器 (تعلمين ضعفاء) عبر صحيح组合، يمكن أن تصبحوا قوة تعلم器 (تعلمين أقوياء)

**Type:** Build
**Language:**بايثون
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## 學习目標 (تعليم أهداف)

- من التحقق من التدريبات التدريبية والتدريبات التدريبية ، شرح كيفية تحسين التدريبات التدريبية
- 构建装袋集成(Bagging Ensemble) ، عرض على النماذج ذات الصلة طلب كيفية تقليل الاختلافات في حالة عدم زيادة الاختلافات
- تقارن مع معدات التعبئة والتعبئة والتعزيز والتعبئة والتعبئة
- 评估集成多样性(إجماع التنوع) ، شرح زيادة التعلم المفردة ضعيفة لماذا يمكن أن يزيد من معدلات تحديد الأغلبية

## مشكلة (المشكلة)

单棵决策树 ()                                                                                                                                                                                                                                                           

هذا ما فعله أسلوب التكامل. فازوا في كاغل على أكثر التقنيات موثوقة في منافسة بيانات الصيغة، ويدعموا نظام التعلم الآلي في معظم بيئات الإنتاج، كما أظهروا التأثير الفعلي لقياس الاختلافات الاختلافية.

## 核心概念 (المفهوم)

### 集成为何有效 ((لماذا تعمل الجماعات))

افترض$N$个独立分类器 (مصنفين) ، لكل من$p > 0.5$                                                                                                                                                                                                                                                              

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

إذا كان هناك 21 نسبة من الصلة المتوسط 60٪ في التصويت، فإن معدل الصلة في أغلب الأصوات هو حوالي 74٪؛ عندما يزداد إلى 101 ، يرتفع معدل الصلة إلى 84٪.

关键要求是**多样性（Diversity）** إذا كانت جميع النماذج ترتكب نفس الأخطاء، فإن الجمع بينها لن يساعد.

- استخدام مختلف التدريبات
- استخدام مختلف خصائص (تجارة)
- (إصلاح الخطأ)
- استخدام مختلف模型家族(堆叠)

### 装袋:自助聚合(التعبئة / التجميع من خلال القفص)

装袋通过让每个模型在训练数据的不同自助采样 (Bootstrap Sample) 上训练来创造多样性

```mermaid
flowchart TD
    D[训练数据] --> B1[自助样本 1]
    D --> B2[自助样本 2]
    D --> B3[自助样本 3]
    D --> BN[自助样本 N]

    B1 --> M1[模型 1]
    B2 --> M2[模型 2]
    B3 --> M3[模型 3]
    BN --> MN[模型 N]

    M1 --> V[平均或多数投票]
    M2 --> V
    M3 --> V
    MN --> V

    V --> P[最终预测]
```

تم إجراء عينة ذاتية الاستعانة من خلال استلام العينات الأصلية من خلال البيانات الأصلية ، والحجم هو نفسه من البيانات الأصلية.

装袋在不明显增加偏差的情况下降低方差. كل شجرة تطابق مع عيناتها ذاتية، ولكن كل شجرة تطابق بطريقة مختلفة، لذلك طلب متوسط القدرة على تحمل الضجيج.

**随机森林（Random Forests）**في أساس الصفوف، يزيد خطوة واحدة: كل فصل يعتبر فقط مجموعة من الصفات المختارة في الوقت المناسب.`sqrt(n_features)`, فى العودة`n_features / 3`.

### 提升:顺序纠错(تعزيز / تصحيح الخطأ التسلسلي)

提升按顺序训练模型,每个新模型都重点处理之前模型预测错误样本――

```mermaid
flowchart LR
    D[带权重的数据] --> M1[模型 1]
    M1 --> E1[找出错误]
    E1 --> W1[增加错误样本的权重]
    W1 --> M2[模型 2]
    M2 --> E2[找出错误]
    E2 --> W2[增加错误样本的权重]
    W2 --> M3[模型 3]
    M3 --> F[所有模型的加权和]
```

提升降偏差── كل نموذج جديد يصحح قبل التكامل الخطأ النظامي── النهائي التوقعات هي زيادة الوزن والوزن على جميع النماذج، وتحقيق نموذج أفضل للحصول على الوزن العالي──

代价是: عندما يكون عدد الجولات أكثر من اللازم، قد يكون التحسين أكثر من اللازم، لأنه يستمر في التأقلم مع النماذج الأصعب، بينما قد يكون بعضها مجرد ضجيج.

### 自适应提升 (توسع التطبيقات)

自适应提升 (AdaBoost / Adaptive Boosting) هو أول خطة عملية للتعزيز.

算法如下:

```
1. 初始化样本权重：对所有 i，w_i = 1/N

2. 对 t = 1 到 T：
   a. 在加权数据上训练弱学习器 h_t
   b. 计算加权误差：
      err_t = sum(w_i * I(h_t(x_i) != y_i)) / sum(w_i)
   c. 计算模型权重：
      alpha_t = 0.5 * ln((1 - err_t) / err_t)
   d. 更新样本权重：
      w_i = w_i * exp(-alpha_t * y_i * h_t(x_i))
   e. 归一化权重，使其总和为 1

3. 最终预测：H(x) = sign(sum(alpha_t * h_t(x)))
```

误差较低的模型获得更大的 Alpha. 误分类样本获得更高权重,让下一个模型重点关注它们.

### 梯度提升 (تعزيز درجة)

梯度提升将提升方法推广到任意损失函数──它不对样本重新加权,而是让每个新模型适应当前集成的残差 (残) ),即损失负梯度──

```
1. 初始化：F_0(x) = argmin_c sum(L(y_i, c))

2. 对 t = 1 到 T：
   a. 计算伪残差（Pseudo-Residuals）：
      r_i = -dL(y_i, F_{t-1}(x_i)) / dF_{t-1}(x_i)
   b. 用树 h_t 拟合残差 r_i
   c. 寻找最优步长：
      gamma_t = argmin_gamma sum(L(y_i, F_{t-1}(x_i) + gamma * h_t(x_i)))
   d. 更新：
      F_t(x) = F_{t-1}(x) + learning_rate * gamma_t * h_t(x)

3. 最终预测：F_T(x)
```

بالنسبة للخسائر في الفئة المربعة، فإن الفقرات الفنية هي الفقرات الفعلية:$r_i = y_i - F_{t-1}(x_i)$ كل شجرة مناسبة في الواقع هو خطأ في التجميع السابق

معدل التعلم (بالإنجليزية: Learnership Rate) ، يطلق عليه أيضاً معدل التضييق (shrinkage) ، والسيطرة على مساهمة كل شجرة.

### XGBoost:为何主导表格数据任务(لماذا يهيمن على البيانات الجدولية)

XGBoost ((eXtreme Gradient Boosting) من خلال تحسين المنهج، يجعل التدرجة تحسين النشاط أسرع، والتحديد أكثر،并能 مقاومة التوالي:

- **正则化目标（Regularized Objective）：**على الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص الخصائص
- **二阶近似（Second-Order Approximation）：**في نفس الوقت استخدام الخسارة المرحلة الأولى والمرحلة الثانية، لاتخاذ قرار تقسيم أفضل
- **稀疏感知分裂（Sparsity-Aware Splits）：**كل فصيلة تعلم أفضل طريق للمعلومات المفقودة، معالجة المفقودة
- **列子采样（Column Subsampling）：**مثل الغابات المتنوعة، في كل فصل، تتم تخصيصها لزيادة التنوع
- **加权分位数摘要（Weighted Quantile Sketch）：**高效地 للبحث عن نقاط الانقسام في البيانات الموزعة
- **缓存感知块结构（Cache-Aware Block Structure）：** لمعالجة CPU 缓存行优化内存布局

بالنسبة لـ XGBoost و LightGBM) المستمرة على شبكات العصبية، فإن هذه الحالة لن تتغير في الأجل القريب.

### 堆叠:元学习(إعداد / التعلم المتعدد)

堆叠将多基模型的预测作为元学习器的特征 (Meta-Learner)

```mermaid
flowchart TD
    D[训练数据] --> M1[模型 1：随机森林]
    D --> M2[模型 2：支持向量机]
    D --> M3[模型 3：逻辑回归]

    M1 --> P1[预测 1]
    M2 --> P2[预测 2]
    M3 --> P3[预测 3]

    P1 --> META[元学习器]
    P2 --> META
    P3 --> META

    META --> F[最终预测]
```

إذا كان الصيدون أفضل في بعض المناطق، والدعم للنموات المتنقلة في المناطق الأخرى أفضل، فإن الصيدون يتوافقون مع توزيع الثقة.

لتجنب تسرب البيانات ، يجب أن تمر عبر التدريبات على مجموعة التدريبات التجربة لتوليد النموذج التوقع.

### 投票(تصويت)

هذا هو أسهل التجميع، التجميع المباشر التنبؤ

- **硬投票（Hard Voting）：**إجراء أغلبية التصويت على الصفحة التسمية
- **软投票（Soft Voting）：**لتحقيق احتمال التنبؤ في المتوسط، اختيار متوسط احتمال أعلى الفئة.

```figure
f3-ensemble-average
```

## 动手实现(بنيها)

### 第 1 步: قرارات 树,基学习器

`code/ensembles.py`نبدأ أولاً من شجرة القرار: شجرة واحدة تنشأ مرة واحدة فقط

```python
class DecisionStump:
    def __init__(self):
        self.feature_idx = None
        self.threshold = None
        self.polarity = 1
        self.alpha = None

    def fit(self, X, y, weights):
        n_samples, n_features = X.shape
        best_error = float("inf")

        for f in range(n_features):
            thresholds = np.unique(X[:, f])
            for thresh in thresholds:
                for polarity in [1, -1]:
                    pred = np.ones(n_samples)
                    pred[polarity * X[:, f] < polarity * thresh] = -1
                    error = np.sum(weights[pred != y])
                    if error < best_error:
                        best_error = error
                        self.feature_idx = f
                        self.threshold = thresh
                        self.polarity = polarity

    def predict(self, X):
        n = X.shape[0]
        pred = np.ones(n)
        idx = self.polarity * X[:, self.feature_idx] < self.polarity * self.threshold
        pred[idx] = -1
        return pred
```

### 第 2 步: من صفر تحقيق AdaBoost(AdaBoost من الصفر)

```python
class AdaBoostScratch:
    def __init__(self, n_estimators=50):
        self.n_estimators = n_estimators
        self.stumps = []
        self.alphas = []

    def fit(self, X, y):
        n = X.shape[0]
        weights = np.full(n, 1 / n)

        for _ in range(self.n_estimators):
            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            err = np.sum(weights[pred != y])
            err = np.clip(err, 1e-10, 1 - 1e-10)

            alpha = 0.5 * np.log((1 - err) / err)
            weights *= np.exp(-alpha * y * pred)
            weights /= weights.sum()

            stump.alpha = alpha
            self.stumps.append(stump)
            self.alphas.append(alpha)

    def predict(self, X):
        total = sum(a * s.predict(X) for a, s in zip(self.alphas, self.stumps))
        return np.sign(total)
```

### 第 3 步: من صفر تحقيق التعدد提升(تعزيز درجة من الصفر)

```python
class GradientBoostingScratch:
    def __init__(self, n_estimators=100, learning_rate=0.1, max_depth=3):
        self.n_estimators = n_estimators
        self.lr = learning_rate
        self.max_depth = max_depth
        self.trees = []
        self.initial_pred = None

    def fit(self, X, y):
        self.initial_pred = np.mean(y)
        current_pred = np.full(len(y), self.initial_pred)

        for _ in range(self.n_estimators):
            residuals = y - current_pred
            tree = SimpleRegressionTree(max_depth=self.max_depth)
            tree.fit(X, residuals)
            update = tree.predict(X)
            current_pred += self.lr * update
            self.trees.append(tree)

    def predict(self, X):
        pred = np.full(X.shape[0], self.initial_pred)
        for tree in self.trees:
            pred += self.lr * tree.predict(X)
        return pred
```

### 第4 步: مع السكلارن

代码验证  التحقق من التغييرات`AdaBoostClassifier`和 `GradientBoostingClassifier`مع معدل الدقة المتقاربة، ومقارنة جميع الطرق.

## 实际应用(استعمل ذلك)

### مختلف الأساليب للتطبيق في الوقت الحالي

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合 (بيانات جدولية)

对于大多数表格预测问题,按下列顺序尝试:

1. استخدام الاختيارات**LightGBM 或 XGBoost**
2. 调整 n_estimators、learning_rate、max_depth、min_child_weight
3. إذا كنت بحاجة إلى إعادة الحصول على 0.5% النهائي، استخدام 35 نموذج التنوع
4. 全程使用交叉验证

على الرغم من محاولات البحث المستمرة، فإن شبكات العصبية تتحسن بشكل كبير على مستوى البيانات الموضحة.

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-ensemble-selector.md`، من بينها النصوص الكلمات تساعدك على اختيار طريقة التكامل المناسبة لمجموعة بيانات محددة.`outputs/skill-ensemble-builder.md`.

## 练习(تمارين)

1. 修改 AdaBoost 实现, سجل معدل تحديد التدريب بعد كل دور.

2. للعودة إلى الأشجار إلى المجموعة التالية:`max_features=sqrt(n_features)`訓練 100 شجرة،并对预测求平均──与单树相比差降程度──

3. في التسعيد التطوري في التنفيذ المشترك في التوقف المبكر: تسجيل خسارة التحقق في كل جولة بعد، سلسلة 10 جولات لا تحسن في التوقف.

4. استخدام ثلاثة أساسيات نموذج (((العودة المنطقية、 شجرة القرار、k قريبا) وحدة تعديل المنطقية تعود للعلمات بناء مجموعة من مجموعاتها── من خلال 5 ثنائيات اختبار تولد خصائص من المعلمات، ومقارنة مع كل أساسيات استخدامها بشكل منفصل──

5. في نفس مجموعة البيانات باستخدام العناصر الافتراضية لتشغيل XGBoost ، سوف تقارن معدل التدقيق مع التدريج الذي تحقق منه من الصفر.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 装袋（Bagging） | “在随机子集上训练” | 自助聚合：在自助样本上训练模型，通过预测平均降低方差 |
| 提升（Boosting） | “关注难样本” | 顺序训练模型，让每个模型纠正当前集成的错误，以降低偏差 |
| 自适应提升（AdaBoost） | “重新加权数据” | 通过更新样本权重进行提升；给误分类点更高权重，供下一个学习器使用 |
| 梯度提升（Gradient Boosting） | “拟合残差” | 让每个新模型拟合损失函数的负梯度，实现提升 |
| XGBoost | “Kaggle 利器” | 结合正则化、二阶优化和系统级加速技巧的梯度提升 |
| 堆叠（Stacking） | “模型之上再放模型” | 将基模型的预测作为元学习器的输入特征 |
| 随机森林（Random Forest） | “许多随机化的树” | 对决策树进行装袋，并在每次分裂时随机采样特征，以增加多样性 |
| 集成多样性（Ensemble Diversity） | “犯不同的错误” | 模型错误之间必须不相关，集成才有可能优于单个模型 |
| 袋外误差（Out-of-Bag Error） | “免费的验证” | 将未被自助采样抽中的样本（约 36.8%）作为验证集，无须另留数据 |

## 延伸阅读(تعالي القراءة)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/):AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451): تدرجات تطور
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231):堆叠的原始论文
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): عملية
