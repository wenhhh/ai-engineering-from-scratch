# 超参数调优(हाइपरमैटर ट्यूनिंग)

> 超参数 प्रशिक्षण शुरू करने से पहले调节 के घूर्णन में है।

**Type:** Build
**Language:**पायथन
**Prerequisites:** 第 2 阶段，第 11 课：集成方法（Ensemble Methods）
**Time:** 约 90 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य से实现网格搜索(ग्रिड खोज) 随机搜索(随机搜索) और贝叶斯优化(बेईशियन अनुकूलन), उनकी नमूना दक्षता की तुलना करें
- 解释 जब सुपरपरमानुओं के प्रभावी आयाम कम होते हैं, तो随机搜索为什么优于网格搜索
- उपयोग代理模型(उपक्रम मॉडल) और采集函数(अधिग्रहण फ़ंक्शन) निर्माण引导搜索的贝叶斯优化循环
- 设计超参数调优策略, उचित交叉验证 के माध्यम से प्रमाणन संग्रह के लिए अति अनुकूलन से बचें

## 问题(प्रश्न)

आपके स्तर उन्नयन मॉडल में सीखने की दर, वृक्षों की संख्या, अधिकतम गहराई, प्रत्येक पत्ते के खण्ड के न्यूनतम नमूना संख्या, भागों का अनुपात और पंक्तिगत अनुपात शामिल हैं। यदि प्रत्येक में 5 तर्कसंगत मान हैं, तो इसमें शामिल है।$5^6 = 15{,}625$种组合── प्रत्येक प्रशिक्षण में 10 सेकंड लगते हैं, सभी प्रयासों में 43 घंटे का समय लगता है──

网格搜索 सबसे सीधा तरीका है, लेकिन यह भी सबसे खराब तरीका है। कम गणना के साथ बेहतर परिणाम प्राप्त करने के लिए, बीयेस अनुकूलन पिछले मूल्यांकन परिणामों को सीखने के माध्यम से और बेहतर बनाता है।

## 核心概念 (कन्सेप्ट)

### 参数与超参数(परिमाणीकरण बनाम हाइपरपरपरमाणीकरण)

参数(पेरैमीटर) प्रशिक्षण में सीखने में प्राप्त होते हैं, जैसे कि वजन,偏置 और विभाजन值──超参数(Hyperparameters) प्रशिक्षण शुरू करने में पहले निर्धारित, नियंत्रित सीखने कैसे किया जाए──

| 超参数 | 控制什么 | 典型范围 |
|---------------|-----------------|---------------|
| 学习率（Learning Rate） | 每次更新的步长 | 0.001 到 1.0 |
| 树的数量 / 训练轮数（Epochs） | 训练多久 | 10 到 10,000 |
| 最大深度（Max Depth） | 模型复杂度 | 1 到 30 |
| 正则化（Regularization，$\lambda$） | 防止过拟合 | 0.0001 到 100 |
| 批大小（Batch Size） | 梯度估计噪声 | 16 到 512 |
| 丢弃率（Dropout Rate） | 丢弃的神经元比例 | 0.0 到 0.5 |

### 网格搜索(ग्रिड खोज)

网格搜索评估指定取值的每种组合── यह लगभग सभी स्थितियों को समझने में आसान है, लेकिन व्यय में अतिपदार्थांक संख्या में वृद्धि के साथ-साथ सूचकांक में वृद्धि होती है──

```
两个超参数的网格：

  learning_rate: [0.01, 0.1, 1.0]
  max_depth:     [3, 5, 7]

  评估次数：3 x 3 = 9 种组合

  (0.01, 3)  (0.01, 5)  (0.01, 7)
  (0.1,  3)  (0.1,  5)  (0.1,  7)
  (1.0,  3)  (1.0,  5)  (1.0,  7)
```

网格搜索 में एक मूलभूत दोष हैः यदि एक सुपरपरमाइंडर महत्वपूर्ण है, तो दूसरा महत्वपूर्ण नहीं है, अधिकांश मूल्यांकन बर्बाद हो गया है।

### 随机搜索(रैंडम खोज)

ज्योंकि आप डिस्ट्रीब्यूशन में से सुपरपरमाइंडेंट्स का उपयोग करते हैं, न कि नेटगग का उपयोग करते हैं।

```mermaid
flowchart LR
    subgraph "Grid Search" ["网格搜索"]
        G1[3 个不同学习率]
        G2[3 个不同最大深度]
        G3[共 9 次评估]
    end

    subgraph "Random Search" ["随机搜索"]
        R1[9 个不同学习率]
        R2[9 个不同最大深度]
        R3[共 9 次评估]
    end
```

随机搜索胜过网格搜索的原因(Bergstra 与 Bengio,2012):

- 超参数 में आमतौर पर कम प्रभावी आयाम होते हैं। किसी निश्चित समस्या के लिए, 6 超参数 में से केवल 1  2  ही वास्तव में महत्वपूर्ण होते हैं।
- 网格搜索在不重要维度上浪费评估──
- उसी बजट के तहत, जैसे-जैसे खोज अधिक घनत्व से महत्वपूर्ण आयामों को कवर कर सकती है।
-  60 बार के लिए एक randomized परीक्षण के दौरान, 95% संभावना है कि सबसे अच्छा मूल्य के साथ 5% से अधिक नहीं है, यह सुनिश्चित करने के लिए कि खोज स्थान में इस तरह के बिंदु मौजूद हैं।

### 贝叶斯优化(बेईशियन अनुकूलन)

随机搜索忽略结果──它不会学到高学习率导致发散,也不会学到深度 3 持续优越深度 10──贝叶斯优化利用过去的评估决定下一步在哪里搜索──

```mermaid
flowchart TD
    A[定义搜索空间] --> B[评估初始随机点]
    B --> C[用结果拟合代理模型]
    C --> D[使用采集函数选择下一个点]
    D --> E[在该点评估模型]
    E --> F{预算耗尽？}
    F -->|否| C
    F -->|是| G[返回已找到的最佳超参数]
```

两个关键组成部分:

**代理模型（Surrogate Model）：**️ कम लागत वाले मॉडल का आकलन करना, आमतौर पर उच्च लागत वाला प्रक्रिया (Gaussian Process) है, जिसका उपयोग महंगे लक्ष्य फ़ंक्शन की तुलना में किया जाता है। यह खोज स्थान में किसी भी बिंदु पर पूर्वानुमान और अनिश्चितता अनुमान प्रदान कर सकता है।

**采集函数（Acquisition Function）：**平衡利用(exploitation,在已知好点附近搜索) 和探索(Exploration,在高不确定性区域搜索),决定下一次评估位置──常见选择包括:

- **期望改进（Expected Improvement，EI）：** पूर्वानुमान इस बिंदु के वर्तमान सर्वोत्तम परिणाम के मुकाबले कितना सुधार कर सकता है?
- **置信上界（Upper Confidence Bound，UCB）：**预测加上某倍数不确定性──较高的UCB表示该点有希望,或尚未充分探索──
- **改进概率（Probability of Improvement，PI）：**इस बिंदु से वर्तमान सर्वोत्तम परिणाम की संभावना कितनी है?

बेलीज अनुकूलन को आमतौर पर केवल 1/2 से 1/5 के आकलन के समय की खोज करने की आवश्यकता होती है, बेहतर सुपरपरमाइंडरों को खोजने में सक्षम हो सकता है।

### 早停(आगली रोक)

यह प्रत्येक प्रशिक्षण को पूरा करने की आवश्यकता नहीं है। यदि एक विन्यास 10 रनों के बाद स्पष्ट रूप से प्रदर्शन में विफल रहता है, तो इसे रोकें और अन्य विन्यास का प्रयास जारी रखें।

策略包括:
- **基于耐心值（Patience-Based）：**验证损失连续 N 轮未改善就停止
- **中位数剪枝（Median Pruning）：** किसी प्रयोग के मध्य परिणाम के विपरीत है  एक ही चरण पर मध्य परिणाम के दौरान समाप्त प्रयोग
- **Hyperband：**अनेक आवंटन को आवंटन के लिए छोटे बजट, फिर से सर्वोत्तम आवंटन के बजट को धीरे-धीरे बढ़ाएं

हाइपरबैंड विशेष रूप से प्रभावी  यह पहले 81 प्रकार के कॉन्फ़िगरेशन को 1 राउंड में प्रशिक्षण देने, सर्वोत्तम तीनों में से एक को बनाए रखने, उन्हें 3 राउंड बजट देने, सर्वोत्तम तीनों में से एक को फिर से बनाए रखने देता है, इस प्रकार के सुझावों के अनुसार  सभी कॉन्फ़िगरेशन को पूर्ण बजट का उपयोग करने के लिए अनुमति देने के साथ, अच्छी कॉन्फ़िगरेशन की गति को 1050  गुना जल्दी से ढूंढना है

### 学习率调度器(शिक्षा दर अनुसूचक)

सीखने की दर लगभग हमेशा सबसे महत्वपूर्ण सुपरपरमाइंडर है।

| 调度器 | 公式 | 适用场景 |
|-----------|---------|-------------|
| 阶梯衰减（Step Decay） | 每 N 轮乘以 0.1 | 经典卷积神经网络（CNN）训练 |
| 余弦退火（Cosine Annealing） | $\text{lr} \cdot 0.5 \cdot (1 + \cos(\pi t / T))$ | 现代默认方案 |
| 预热加衰减（Warmup + Decay） | 线性增大后进行余弦衰减 | Transformer |
| 单周期（One-Cycle） | 在一个周期内先增大后减小 | 快速收敛 |
| 平台期降率（Reduce on Plateau） | 指标停滞时按系数降低 | 稳妥的默认方案 |

### 超参数重要性(हायपरमैटर महत्व)

सभी सुपरपरमाइंड्स समान रूप से महत्वपूर्ण नहीं हैं।

**高重要性：**
- 学习率 (आदि)
- 估计器数量 / 训练轮数(使用早停代替调参)
- औपचारिकता

**中等重要性：**
- अधिकतम गहराई / स्तर संख्या
- प्रतिफल न्यूनतम नमूना संख्या / 权重衰减 (वजन घट)
-                                                                                                                                                                                                                                                               

**低重要性：**
- अधिकतम विशेषता संख्या (अन्य भाषाओं में)
- 具体激活函数的选择
- 批大小(在合理范围内)

पहले महत्वपूर्ण तत्वों को संशोधित करें, शेष मानों को संरक्षित रखें।

### 实践策略 (प्रैक्टिकल रणनीति)

```mermaid
flowchart TD
    A[从默认值开始] --> B[粗粒度随机搜索：20–50 次试验]
    B --> C[识别重要超参数]
    C --> D[精细随机或贝叶斯搜索：在缩小的空间内试验 50–100 次]
    D --> E[采用最佳超参数的最终模型]
    E --> F[在完整训练数据上重新训练]
```

具体流程:

1. **从库的默认值开始。**उन्हें अनुभवी प्रैक्टिशनर द्वारा चुना जाता है, आमतौर पर लक्ष्य का 80% पूरा कर लिया जाता है
2. **粗粒度随机搜索。**प्रयोग व्यापक, प्रयोग 2050 बार──利用早停迅速终止差的训练──
3. **分析结果。**                                                                                                                                                                                                                                                              
4. **精细搜索。**संकुचित स्थान के भीतर बेलीज अनुकूलन या लक्षित आकस्मिक खोज करने के लिए, प्रयोग 50100 बार
5. प्रयोग找到的最佳超参数,**在全部训练数据上重新训练**

### 整合交叉验证(क्रॉस-वैलिडेशन इंटीग्रेशन)

                                                                                                                                                                                                                                                              

- **外层循环**(आवेदन): डेटा को प्रशिक्षण और परीक्षण भाग में विभाजित किया जाएगा, रिपोर्ट निष्पक्ष प्रदर्शन में है।
- **内层循环**(调参):将训练加验证部分进一步分为训练与验证,寻找最佳超参数──

```mermaid
flowchart TD
    D[完整数据集] --> O1[外层第 1 折：测试]
    D --> O2[外层第 2 折：测试]
    D --> O3[外层第 3 折：测试]
    D --> O4[外层第 4 折：测试]
    D --> O5[外层第 5 折：测试]

    O1 --> I1[在其余数据上进行内层 5 折交叉验证]
    I1 --> T1[第 1 折的最佳超参数]
    T1 --> E1[在外层测试第 1 折上评估]

    O2 --> I2[在其余数据上进行内层 5 折交叉验证]
    I2 --> T2[第 2 折的最佳超参数]
    T2 --> E2[在外层测试第 2 折上评估]
```

प्रत्येक बाहरी स्तर का विखंडन स्वतंत्र रूप से अपना सर्वश्रेष्ठ सुपरपरमाइंडर ढूंढता है।

उपयोग करें

```python
from sklearn.model_selection import cross_val_score, GridSearchCV
from sklearn.ensemble import GradientBoostingRegressor

inner_cv = GridSearchCV(
    GradientBoostingRegressor(),
    param_grid={
        "learning_rate": [0.01, 0.05, 0.1],
        "max_depth": [2, 3, 5],
        "n_estimators": [50, 100, 200],
    },
    cv=5,
    scoring="neg_mean_squared_error",
)

outer_scores = cross_val_score(
    inner_cv, X, y, cv=5, scoring="neg_mean_squared_error"
)

print(f"Nested CV MSE: {-outer_scores.mean():.4f} +/- {outer_scores.std():.4f}")
```

इस प्रकार करने की लागत उच्च हैः 5  बाहरी परत फोल्ड x 5  आंतरिक परत फोल्ड x 27  网格点 = 675 बार मॉडल उपयुक्त है, लेकिन विश्वसनीय प्रदर्शन अनुमान प्राप्त कर सकता है।

### 实践建议 (प्रैक्टिकल टिप्स)

**从学习率开始。**तरंग आधारित पद्धति के लिए, यह हमेशा सबसे महत्वपूर्ण सुपरपरमाइंड है। खराब सीखने की दर अन्य कारकों को अर्थहीन बनाती है।

**学习率和正则化使用对数均匀分布（Log-Uniform Distributions）。**0.001 और 0.01 के बीच का अंतर तथा 0.1 और 1.0 के बीच का अंतर समान रूप से महत्वपूर्ण है।

**使用早停代替调整 n_estimators。**वृद्धि और तंत्रिका नेटवर्क के लिए, n_estimators या प्रशिक्षण दौर की संख्या अधिक निर्धारित की जाएगी, यह जल्दी से रोकना तय करना होगा कि कब रोकना है।

**预算分配。**60% को दो सबसे महत्वपूर्ण सुपर पैरामीटरों के लिए उपयोग करना, शेष 40% को अन्य पैरामीटरों के लिए उपयोग करना।

**尺度很重要。**मत करो संख्यात्मक माप पर खोज मात्रा आकारो(16、32、64 इस तरह के लिए लेवल जा सकता है) ️ सीखने की दर हमेशा संख्यात्मक माप का उपयोग करें️ खोज वितरण को सुपर पैरामीटर प्रभावित मॉडल के अनुरूप बनाने के तरीके से️

| 模型类型 | 最重要的超参数 | 推荐搜索方法 | 预算 |
|-----------|--------------------|--------------------|--------|
| 随机森林（Random Forest） | n_estimators, max_depth, min_samples_leaf | 随机搜索，50 次试验 | 低（训练快） |
| 梯度提升（Gradient Boosting） | learning_rate, n_estimators, max_depth | 贝叶斯优化，100 次试验加早停 | 中等 |
| 神经网络（Neural Network） | learning_rate, weight_decay, batch_size | 贝叶斯或随机搜索，100 次以上 | 高（训练慢） |
| 支持向量机（SVM） | C, gamma（径向基函数核，RBF Kernel） | 对数尺度网格搜索，25–50 次 | 低（2 个参数） |
| Lasso / 岭回归（Ridge） | alpha | 对数尺度一维搜索，20 次 | 很低 |
| XGBoost | learning_rate, max_depth, subsample, colsample | 贝叶斯优化，100–200 次试验加早停 | 中等 |

**不确定时：**प्रयोग करें, प्रयोग बार संख्या कम से कम सुपर पैरामीटर संख्या के 2 गुना के लिए, उदाहरण के लिए 6 सुपर पैरामीटर कम से कम प्रयोग 12 बार──50 बार के लिए, प्रयोग बार खोज की सटीक डिजाइन के लिए वेब खोज की आवृत्ति से अधिक, आप आश्चर्यचकित कर देगा.

```figure
k-fold-cv
```

## 动手实现(यह निर्माण)

### 第 1 步: from零实现网格搜索(ग्रीड सर्च स्क्रैच से)

`code/tuning.py`मध्य कोड शून्य से वेब खोज को लागू करता है, और एक सरल बेलीज अनुकूलक है।

```python
def grid_search(model_fn, param_grid, X_train, y_train, X_val, y_val):
    keys = list(param_grid.keys())
    values = list(param_grid.values())
    best_score = -float("inf")
    best_params = None
    n_evals = 0

    for combo in itertools.product(*values):
        params = dict(zip(keys, combo))
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)
        n_evals += 1

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_evals
```

### 第 2 步: 零实现随机搜索 (शून्य से यादृच्छिक खोज)

```python
def random_search(model_fn, param_distributions, X_train, y_train,
                  X_val, y_val, n_iter=50, seed=42):
    rng = np.random.RandomState(seed)
    best_score = -float("inf")
    best_params = None

    for _ in range(n_iter):
        params = {k: sample(v, rng) for k, v in param_distributions.items()}
        model = model_fn(**params)
        model.fit(X_train, y_train)
        score = evaluate(model, X_val, y_val)

        if score > best_score:
            best_score = score
            best_params = params

    return best_params, best_score, n_iter
```

### 第3 步:简化版贝叶斯优化(बेईशियन अनुकूलन, सरलीकृत)

核心思想是: 超参数                                                                                                                                                                                                                                                          

```python
class SimpleBayesianOptimizer:
    def __init__(self, search_space, n_initial=5):
        self.search_space = search_space
        self.n_initial = n_initial
        self.X_observed = []
        self.y_observed = []

    def _kernel(self, x1, x2, length_scale=1.0):
        dists = np.sum((x1[:, None, :] - x2[None, :, :]) ** 2, axis=2)
        return np.exp(-0.5 * dists / length_scale ** 2)

    def _fit_gp(self, X_new):
        X_obs = np.array(self.X_observed)
        y_obs = np.array(self.y_observed)
        y_mean = y_obs.mean()
        y_centered = y_obs - y_mean

        K = self._kernel(X_obs, X_obs) + 1e-4 * np.eye(len(X_obs))
        K_star = self._kernel(X_new, X_obs)

        L = np.linalg.cholesky(K)
        alpha = np.linalg.solve(L.T, np.linalg.solve(L, y_centered))
        mu = K_star @ alpha + y_mean

        v = np.linalg.solve(L, K_star.T)
        var = 1.0 - np.sum(v ** 2, axis=0)
        var = np.maximum(var, 1e-6)

        return mu, var

    def _expected_improvement(self, mu, var, best_y):
        sigma = np.sqrt(var)
        z = (mu - best_y) / (sigma + 1e-10)
        ei = sigma * (z * norm_cdf(z) + norm_pdf(z))
        return ei

    def suggest(self):
        if len(self.X_observed) < self.n_initial:
            return sample_random(self.search_space)

        candidates = [sample_random(self.search_space) for _ in range(500)]
        X_cand = np.array([to_vector(c) for c in candidates])
        mu, var = self._fit_gp(X_cand)
        ei = self._expected_improvement(mu, var, max(self.y_observed))
        return candidates[np.argmax(ei)]

    def observe(self, params, score):
        self.X_observed.append(to_vector(params))
        self.y_observed.append(score)
```

उच्च प्रक्रिया (GP) प्रतिनिधि मॉडल प्रत्येक उम्मीदवार बिंदु पर दो जानकारी प्रदान करता हैः पूर्वानुमान (pre-estimate) और अनिश्चितता (pre-estimate) दोनों में सुधार करना, पूर्वानुमान (pre-estimate) उच्च या अनिश्चितता (pre-estimate) उच्च अंक प्राप्त करना, और बाद के समय में सबसे अधिक आशाजनक क्षेत्र पर ध्यान केंद्रित करना।

### 第 4 步: सभी विधियों की तुलना करें

एक ही संश्लेषण लक्ष्य पर तीन तरीके चलाने और तुलना करें। यहाँ एक सरलीकृत पैकेजिंग मशीन का उपयोग करके, लक्ष्य फ़ंक्शन के साथ सीधे प्रत्येक अनुकूलन उपकरण को调用 किया जाता है, मॉडल को प्रशिक्षित नहीं किया जाता है, इसलिए एपीआई और ऊपर आधारित मॉडल के कार्यान्वयन में अंतर हैः

```python
def synthetic_objective(params):
    lr = params["learning_rate"]
    depth = params["max_depth"]
    return -(np.log10(lr) + 2) ** 2 - (depth - 4) ** 2 + 10

param_grid = {
    "learning_rate": [0.001, 0.01, 0.1, 1.0],
    "max_depth": [2, 3, 4, 5, 6, 7, 8],
}

grid_best = None
grid_score = -float("inf")
grid_history = []
for combo in itertools.product(*param_grid.values()):
    params = dict(zip(param_grid.keys(), combo))
    score = synthetic_objective(params)
    grid_history.append((params, score))
    if score > grid_score:
        grid_score = score
        grid_best = params

param_dist = {
    "learning_rate": ("log_float", 0.001, 1.0),
    "max_depth": ("int", 2, 8),
}

rand_best = None
rand_score = -float("inf")
rand_history = []
rng = np.random.RandomState(42)
for _ in range(28):
    params = {k: sample(v, rng) for k, v in param_dist.items()}
    score = synthetic_objective(params)
    rand_history.append((params, score))
    if score > rand_score:
        rand_score = score
        rand_best = params

optimizer = SimpleBayesianOptimizer(param_dist, n_initial=5)
bayes_history = []
for _ in range(28):
    params = optimizer.suggest()
    score = synthetic_objective(params)
    optimizer.observe(params, score)
    bayes_history.append((params, score))
bayes_score = max(s for _, s in bayes_history)

print(f"{'Method':<20} {'Best Score':>12} {'Evaluations':>12}")
print("-" * 50)
print(f"{'Grid Search':<20} {grid_score:>12.4f} {len(grid_history):>12}")
print(f"{'Random Search':<20} {rand_score:>12.4f} {len(rand_history):>12}")
print(f"{'Bayesian Opt':<20} {bayes_score:>12.4f} {len(bayes_history):>12}")
```

एक ही बजट में, बेयस अनुकूलन आमतौर पर सबसे तेजी से सर्वोत्तम स्कोर ढूंढता है, क्योंकि यह स्पष्ट रूप से भिन्न क्षेत्र व्यय का आकलन नहीं करता है।

## 实际应用(इसे उपयोग करें)

### ओप्टुना 实践(अभ्यास में ओप्टुना)

️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

```python
import optuna

def objective(trial):
    lr = trial.suggest_float("learning_rate", 1e-4, 1e-1, log=True)
    n_est = trial.suggest_int("n_estimators", 50, 500)
    max_depth = trial.suggest_int("max_depth", 2, 10)

    model = GradientBoostingRegressor(
        learning_rate=lr,
        n_estimators=n_est,
        max_depth=max_depth,
    )
    model.fit(X_train, y_train)
    return mean_squared_error(y_val, model.predict(X_val))

study = optuna.create_study(direction="minimize")
study.optimize(objective, n_trials=100)

print(f"Best params: {study.best_params}")
print(f"Best MSE: {study.best_value:.4f}")
```

Optuna का मुख्य कार्यः
- `suggest_float(..., log=True)`अध्ययन दर और सामान्यीकरण जैसे संख्यात्मक मापों पर खोज के मापदंडों के अनुकूल होने के लिए उपयोग किया जाता है
- `suggest_int`पूर्णांक पैरामीटर के लिए उपयोग करें
- `suggest_categorical`उपयोग करने के लिए अलग चयन
- आंतरिक मध्यम प्रहारक,提前停止表现差的试验
- `study.trials_dataframe()`विश्लेषण के लिए उपयोग किया जाता है

### उपयोग ओप्टुना 剪枝(उपटन के साथ ओप्टुना)

剪枝提前停止希望不大试验,省大量计算── उपयोग मोड इस प्रकार हैः

```python
import optuna
from sklearn.model_selection import cross_val_score

def objective(trial):
    params = {
        "learning_rate": trial.suggest_float("lr", 1e-4, 0.5, log=True),
        "max_depth": trial.suggest_int("max_depth", 2, 10),
        "n_estimators": trial.suggest_int("n_estimators", 50, 500),
        "subsample": trial.suggest_float("subsample", 0.5, 1.0),
    }

    model = GradientBoostingRegressor(**params)
    scores = cross_val_score(model, X_train, y_train, cv=3,
                             scoring="neg_mean_squared_error")
    mean_score = -scores.mean()

    trial.report(mean_score, step=0)
    if trial.should_prune():
        raise optuna.TrialPruned()

    return mean_score

pruner = optuna.pruners.MedianPruner(n_startup_trials=10, n_warmup_steps=5)
study = optuna.create_study(direction="minimize", pruner=pruner)
study.optimize(objective, n_trials=200)
```

यदि एक प्रयोग का मध्य मूल्य एक ही चरण में पूरा किए गए प्रयोग के सभी मध्य से भिन्न हो,`MedianPruner`बस इसे बंद करो।`trial.report()`报告中间指标, पुनः调用 `trial.should_prune()`检查是否应该停止试验──`n_startup_trials=10` सुनिश्चित करें कि कम से कम 10 बार परीक्षण पूरा होने के बाद ही शाखाओं को काटना शुरू हो जाए यह आमतौर पर कुल गणना की मात्रा का 4060% बचा सकता है

### sklearn 内置调优器(sklearn के अंतर्निहित ट्यूनेर)

त्वरित प्रयोग, सीखना  प्रदान करना `GridSearchCV``RandomizedSearchCV`和 `HalvingRandomSearchCV`:

```python
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform, randint

param_dist = {
    "learning_rate": loguniform(1e-4, 0.5),
    "max_depth": randint(2, 10),
    "n_estimators": randint(50, 500),
}

search = RandomizedSearchCV(
    GradientBoostingRegressor(),
    param_dist,
    n_iter=100,
    cv=5,
    scoring="neg_mean_squared_error",
    random_state=42,
    n_jobs=-1,
)
search.fit(X_train, y_train)
print(f"Best params: {search.best_params_}")
print(f"Best CV MSE: {-search.best_score_:.4f}")
```

सीखने की दर और सही ढंग से उपयोग करने की क्षमता`loguniform`,整数超参数使用 `randint``n_jobs=-1`标志会在所有CPU 核心上并行运行──

### 超参数调优的常见错误 (उच्च पैरामीटर ट्यूनिंग में आम त्रुटियां)

**预处理造成数据泄漏。**यदि पूर्ण डेटा संग्रह के साथ संकुचित संकुचन यंत्र का प्रयोग किया जाता है, तो प्रमाणीकरण खंड की जानकारी प्रशिक्षण में लीक हो जाती है।`Pipeline`, सुनिश्चित करें कि केवल प्रशिक्षण के दौरान फिट बैठें।

**对验证集过拟合。** हजारों बार परीक्षण करना वास्तव में परीक्षण सेट पर प्रशिक्षण के बराबर है️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

**搜索范围太窄。**यदि सर्वोत्तम मूल्य खोज स्थान सीमा में गिरता है, तो खोज पर्याप्त चौड़ा नहीं है, सर्वोत्तम मूल्य सीमा के बाहर हो सकता है।

**忽略交互效应。**वृद्धि के दौरान, सीखने की दर और आकलन यंत्रों की संख्या में एक मजबूत संबंध है। कम सीखने की दर को अधिक आकलन यंत्रों की आवश्यकता होती है, अलग-अलग समायोजन के परिणाम संयुक्त समायोजन से भिन्न होते हैं।

**迭代模型不使用早停。**दंड वृद्धि और तंत्रिका नेटवर्क के लिए, n_estimators या प्रशिक्षण दौर की संख्या को अधिक मूल्य के लिए सेट किया जाएगा, पुनः उपयोग जल्दी रुक गया।

## 练习(अनुশীলन)

1. एक ही कुल बजट में, उदाहरण के लिए 50 बार मूल्यांकन, चल रहे नेटग खोज और यादृच्छिक खोज, तुलना करें अपने आप में पाए गए सर्वोत्तम स्कोर।

2. शून्य से हाइपरबैंड को प्राप्त करने से, प्रत्येक प्रशिक्षण 1 राउंड से शुरू होता है, प्रत्येक प्रशिक्षण 1/3 को सबसे अच्छा बनाए रखता है, और इसके बजट को तीन गुना तक बढ़ाता है।

3. क्या यह निश्चित सीखने की दर के मुकाबले उपयोगी है?

4. प्रयोग Optuna в реальном данных собрании настройка RandomForestClassifier, उदाहरण के लिए स्टोरर्न के स्तन कैंसर डेटा संग्रह.`optuna.visualization.plot_param_importances(study)`查看哪些超参数最重要── इस वर्ग के महत्व के साथ क्रमबद्धता मेल खाती है?

5.  एक सरल संग्रह फ़ंक्शन को प्राप्त करना (अपेक्षा में सुधार), खोज और उपयोग का प्रदर्शन करना, उपयोग मॉडल के औसत मूल्य और अनिश्चितता को चित्रित करना, उपयोगकर्ता मॉडल की अगली मूल्यांकन स्थिति को प्रदर्शित करना,

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 超参数（Hyperparameter） | “你选择的设置” | 训练前设定、控制学习过程的值，不从数据中学习 |
| 网格搜索（Grid Search） | “尝试所有组合” | 穷尽指定参数网格，成本呈指数增长 |
| 随机搜索（Random Search） | “随机采样就行” | 从分布采样超参数，比网格搜索更好地覆盖重要维度 |
| 贝叶斯优化（Bayesian Optimization） | “智能搜索” | 用目标函数的代理模型决定下一次评估位置，平衡探索与利用 |
| 代理模型（Surrogate Model） | “低成本近似” | 根据已有评估近似昂贵目标函数的模型，通常是高斯过程 |
| 采集函数（Acquisition Function） | “下一步看哪里” | 平衡期望改进与不确定性，为候选点评分；常用 EI 和 UCB |
| 早停（Early Stopping） | “别再浪费时间” | 验证性能停止改善时提前终止训练 |
| Hyperband | “配置的淘汰赛” | 自适应资源分配：让许多配置以小预算开始，保留最佳配置并增加预算 |
| 学习率调度器（Learning Rate Scheduler） | “训练中改变 lr” | 在训练期间调整学习率以改善收敛的函数 |

## 延伸阅读( आगे पढ़ना)

- [Bergstra 与 Bengio：超参数优化的随机搜索（Random Search for Hyper-Parameter Optimization，2012）](https://jmlr.org/papers/v13/bergstra12a.html): सबूत随机搜索胜过网格搜索的论文
- [Snoek 等：机器学习算法的实用贝叶斯优化（Practical Bayesian Optimization of Machine Learning Algorithms，2012）](https://arxiv.org/abs/1206.2944): मशीन सीखने के लिए बेलीज अनुकूलन
- [Li 等：Hyperband：一种新型多臂老虎机方法（Hyperband: A Novel Bandit-Based Approach，2018）](https://jmlr.org/papers/v18/16-558.html): हाइपरबैंड 论文
- [Optuna：下一代超参数优化框架（A Next-generation Hyperparameter Optimization Framework）](https://arxiv.org/abs/1907.10902): ओप्टुना 论文
- [Probst 等：可调性：超参数的重要性（Tunability: Importance of Hyperparameters，2019）](https://jmlr.org/papers/v20/18-444.html): कौन से सुपर सेमेंट महत्वपूर्ण हैं
