# 集成方法(Yöntemleri birleştir)

> Bir grup zayıf öğrenci, güçlü öğrenci olarak yetişebilir. Bu bir mecaz değil, bir kararlılık.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## 学习目标(Eğitim hedefleri)

- AdaBoost ve gradient Boosting'ı (Gradyenli Boosting) nasıl aşamalı olarak farkı azaltılacağını açıklayın.
- 构建装袋集成 (Bükleme Ensembeli), ilgili modellere nasıl ortalama olarak fark artmazsa farkı azaltılacağını göstermek için
- Benzemble (Benzing) 提升 (Boosting)  堆叠 (Staking)                                                                                                                                                                                                                                                   
- 评估集成多样性 (Büyükçe Çeşitlilik), açıklamak için bağımsızlık zayıf öğrenme makinesi neden çoğunluk oylama doğruluk oranını artırabilir

## 问题(Problem)

单棵决策树 (BİR) 训练快、易解释,但过于适合――单个线性模型在复杂边界上又过于适合――; herhangi bir modelden daha iyi sonuçlar elde etmek için mükemmel bir model yapısını tasarlamak için birkaç gün harcayabilirsin.

Entegre yöntemlerin yapıldığı tam da bu şeydir. Onlar, çoğu üretim ortamındaki makinelerle öğrenme sistemlerini destekleyen, Kaggle'in en güvenilir teknolojisini kazanmış ve farklı girişler karşısında hangi modellere güvenilmesi gerektiğini göstermişlerdir.

## 核心概念(Köncept)

### 集成为何有效(Neden Ansambleler Çalışıyor)

假设有 $N$个独立分类器(Tahrificiler), her birinin doğruluk oranı $p > 0.5$多数投票的准确率为:

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

Eğer 21 doğrulama oranı ortalama %60'a ulaşırsa, çoğunluk oylamalarının doğrulama oranı %74'dir; 101'e yükseltilince, doğrulama oranı %84'e yükseltilmektedir.

关键要求是**多样性（Diversity）**❖ Eğer tüm modeller aynı hatalar yaparsa, bunları bir araya getirmek hiç bir yardımcı olmaz.

- kullanın farklı trenler
- kullanın farklı özellikler
- Yararlı bir hata yapma.
- kullan farklı modell ailesinin

### 装袋:自助聚合(Kovutlama / Bootstrap Birleştirme)

装袋通过让每个模型在训练数据的不同自助采样 (Bootstrap Sample) 上训练来创造多样性――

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

Kendiliğinden yapılan örnekler, orijinal verilere benzer bir ölçekte alınan orijinal verilerden alınır.

Çantalar belirsiz bir artan fark durumunda artan farkı azaltır. Her ağaç kendi kendine uygun bir örnekle uyumlu olur, ancak her ağaç farklı şekilde uyumlu olur. Bu nedenle ortalama bir gürültü kaldırma gücü gerektirir.

**随机森林（Random Forests）**Çantaların temelinde bir adım daha artırılır: her bölünme sadece seçilen özellikler topluluğunun göz önünde bulundurulur. Bu da ağaçlar arasındaki çeşitliliği daha da artırır.`sqrt(n_features)`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `n_features / 3`- Evet.

### 提升:顺序纠错(Boosting / Sequential Error Correction)

提升按顺序训练模型,每个新模型都重点处理之前模型预测错误的样本──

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

提升降偏差──每一个新模型纠正正正正前集成的系统性错误──最终预测是所有模型的加权和,表现更好的模型获得更高权重──

代価: Rondların sayısı çok fazla olduğunda, yükseltme daha uygun olabilir, çünkü daha zor örneklere uygun olmaya devam eder, bazıları ise sadece gürültü olabilir.

### Öz adapt应提升 (AdaBoost)

Öz adapt应提升 (AdaBoost / Adaptive Boosting) ilk pratik geliştirme algoritmasıdır.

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

误差较低的模型获得更大的 Alpha――误分类样本获得更高权重,让下一个模型重点关注它们――

### 梯度提升 (Gradyenli artış)

梯度提升将升升方法推广到任意损失函数──它不对样本重新加权,而是让每个新模型适应当前集成的残差 (残余),即损失的负梯度──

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

√2 hata kaybı için, sahte haraç gerçek haraçtır:$r_i = y_i - F_{t-1}(x_i)$                                                                                                                                                                                                                                                              

Öğrenme oranı (Sharkage), her ağacın katkılarını kontrol etmek için daha fazla ağaç gerekir, ancak genelleştirme etkisi daha iyidir.

### XGBoost: 为何主导表格数据任务(Neden Tablo Verileri Üstün Alıyor)

XGBoost (XXtreme Gradient Boosting) tarafından geliştirilmiştir.

- **正则化目标（Regularized Objective）：**Yapağındaki ağaçların aşırı güvenini önlemek için L1 ve L2  cezaları yapılması
- **二阶近似（Second-Order Approximation）：**Aynı zamanda bir aşama ve ikinci aşama kayıpları kullanmak, daha iyi bölünme kararları yapmak
- **稀疏感知分裂（Sparsity-Aware Splits）：**Her bölünme, eksik verilerin en iyi yönünü öğrenir.
- **列子采样（Column Subsampling）：**Her bölünme sırasında çeşitliliği artırmak için bir orman gibi.
- **加权分位数摘要（Weighted Quantile Sketch）：**Yüksek performanslı dağılımlı verilerdeki bölünme noktalarını aramak için devamlı özellikler
- **缓存感知块结构（Cache-Aware Block Structure）：**CPU 缓存行优化内存布局 için

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

### 堆叠:元学习(Stapling / Meta-Learning)

堆叠将多基模型的预测作为元学习器的特征 (Meta-Learner) 堆叠将多基模型的预测作为元学习器的特征 (Meta-Learner) 堆叠将多基模型的预测作为元学习器的特征)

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

Eğer zamanla ormanlar bazı bölgelerde daha iyi, ve destekleme için daha iyi bir devreye sahipse, zamanla öğrenci sınıfı bu bölgede daha iyi bir devreye sahipse, zamanla öğrenci sınıfı bu bölgede daha iyi bir devreye sahip olur.

Verilerin sızmasını önlemek için, eğitim kitlesindeki交叉验证生成基模型预测── kesinlikle aynı veri eğitim基模型leri kullanamaz, aynı zamanda bu veri oluşturma özellikleri kullanmalıdır.

### 投票(Votlama)

Bu en basit birleştirme, doğrudan birleştirme tahminidir.

- **硬投票（Hard Voting）：**Kategori etiketleri için çoğunlukla oy kullanmak.
- **软投票（Soft Voting）：**Önceden tahmin olasılığı için ortalama, ortalama olasılığın en yüksek olduğunu seçmek için güvenle ilgili bilgileri kullanır, bu nedenle genellikle daha iyi olur.

```figure
f3-ensemble-average
```

## 动手实现(Build It)

### 第 1 步:决策树,基学习器(Kesin kararı / Temel Öğrenci)

`code/ensembles.py`İç kod: Biz önce karar ağacından başlayalım: tek bir bölünme ağacından başlayalım.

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

### 第 2 步: From zero implement AdaBoost(AdaBoost from Scratch)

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

### 第 3 步: 零实现梯度提升 (Sıfırdan Gradient Boosting)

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

### 第 4 步:与 sklearn (Süküler ile karşılaştırın)

Kode verification bizim de yokluk ve buyruklama `AdaBoostClassifier`和 `GradientBoostingClassifier`                                                                                                                                                                                                                                                              

## 实际应用(Use It)

### Her yöntem ne zaman kullanılır)

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合 (Tablolar Verileri için Üretim Stabı)

对于大多数表格预测问题,按下列顺序尝试:

1.   使用默认参数 的**LightGBM 或 XGBoost**
2. 调整 n_estimators、learning_rate、max_depth、min_child_weight
3. Eğer son % 0.5 yükseltme için tekrar çaba göstermek gerekiyorsa, 35 çeşitlilik modeli kullanın.
4. Önemli bir işçi

Araştırmalara rağmen, sinir ağları, tablo verilerinde neredeyse her zaman yükseltme aşamasında bulunmaktadır. TabNet, NODE ve benzer yapıların bazen de eşleşebilmesi mümkün, ancak çok azı tam olarak düzenlenmiş XGBost'tan daha fazladır.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-ensemble-selector.md`Bu dersler, belirli bir veri kümesi için uygun bir entegrasyon yöntemi seçmenize yardımcı olacaktır. Verilerinizi tanımlayın.`outputs/skill-ensemble-builder.md`- Evet.

## 练习(Eğitimler)

1. AdaBoost'u değiştirmek, her turdan sonra yapılan eğitimlerin doğruluğunu kaydetmek.

2. Çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreye dönmek için, çevreyi yeniden kurmak için, çevreyi yeniden kurmak için, çevreyi yeniden kurmak için.`max_features=sqrt(n_features)`訓練 100 樹,并对预测求平均──与单树相比差降程度──

3. Önemli bir şekilde, bu süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre boyunca, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre bir süre, bir süre, bir süre sonra, bir süre, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

4. Üç temel model kullanın: Logici geri dönüşüm, karar biçimleri, yakın yakınlardaki) ve bir logic geri dönüşüm öğrenme makinesi oluşturmak, bir dizi oluşturmak, 5 çarpma birleştirme testi ile farklı temel modellerle tek başına kullanıldığında karşılaştırmak.

5. Aynı veri kümesi üzerinde varsayılan parametreler kullanılarak XGBoost, doğrulık oranını sıfırdan gerçekleştirilen derecenin yükseltilmesi ile karşılaştırır.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/)AdaBoost 创始人编写的书: AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451): 梯度提升 的原始论文
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231):堆叠的原始论文
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): pratik referans
