# 正则化(تعيين)

> يصل النموذج إلى 99% من بيانات التدريب، ولكن بيانات الاختبار تصل إلى 60% فقط.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- من التحقق من التكثيف مع التكثيف المضاد إلى التكثيف
- التدريب القياسي والمتوسط المحدد، من خلال التجربة الصحيحة
-  شرح محول لماذا استخدام الطبقة نورم وليس باتش نورم، وكذلك ماجستير في العلوم الحديث لماذا أكثر ميلا إلى RMS نورم
- وفقا لدرجة الوضع المثالي، تطبيق صحيحة تقنية تقنيات

## مشكلة (المشكلة)

参数足够多 神经网络可以记住任何数据集──这不是假设: Zhang 等人(2017) باستخدام ImageNet 训练标准网络随机标签,证明这一点──面对完全随机分配标签,网络仍然达到接近零的训练损失──它们记得一百万对没有任何可学规律的随机输入输出──训练损失完美,测试准确率为零──

هذا هو المشكلة المتناسبة، النموذج أكبر، والمشكلة أكثر خطورة. GPT-3 لديها 1750 مليار عنصر، التدريب مجموعة حوالي 5000 مليار كلمة.

الفرق بين أداء التدريب والأداء التجريبي هو الفجوة الملائمة. كل تقنية في هذا الدروس تقلص هذه الفجوة من مختلف الزوايا. فجوة التشغيل تفرض على الشبكة عدم الاعتماد على أي عصب واحد، والانخفاض في الوزن يمنع الوزن الواحد من زيادة الوزن.

## مفهوم (المفهوم)

### 过拟合谱系(المتصفحات المفرطة)

كل نموذج يقع على أسطول من غير مناسبة، غير مناسبة، من نموذج بسيط وغير قابل للاستيعاب) إلى نموذج أكثر من مناسبة (معقدة إلى ضجيج أكثر من ضبط) .

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活(دروبوت)

أسهل تقنية تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنيات تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية تقنية$p$كلّ نُصُولٍ من العصب يُعدّ إلى صفر

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$عندما يتم نشر نصف العصب في كل مرة ، يتم وضع نصف العصب في الصفر. لا يمكن للشبكة أن تتوقع أي العصب المتاحة ، لذلك يجب أن تتعلم الإشارة الزائدة.

集成(إجتماع) تفسير:$N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络, 应神经的每种组合开关或关闭. 带随机失活的训练近似到同时训练全部.$2^N$个子网络,每个使用不同小批量──测试时使用全部神经元(不随机失活),将输出乘以 $(1 - p)$, المتوقع خلال التدريب التكيفي.$2^N$تَحْصُلُ على كُلّ شيءٍ مِنْ أَنْظَرٍ واحدٍ.

في الممارسة، يتم إجراء التكفيض في التدريب وليس في الاختبار، يسمى عكس التطورات:

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

هذا أبسط، لأن كود اختبار لا يجب أن يعرف تماما وجود كل شيء.

默认比例:تحول للصورة 为 p = 0.1,MLP 为 p = 0.5,CNN 为 p = 0.2-0.3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(انحدار الوزن (L2 تنظيم))

إلى خسارة المشاركة في المربع

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

تطورات التطورات$\lambda w$ لذلك كل خطوة سوف تقمع كل وزن إلى الصفر، وتقمع في نسبة إلى حجمها نفسه

هذا يساعد على التوسيع، لأن النموذج المُعدل كثيراً ما يستخدم الضجيج في بيانات التدريب الكبيرة للثقل الكبير.

超参数 $\lambda$控制强度,典型值为:

- محول استخدام AdamW 时为 0.01
- CNN استخدام SGD 时为 1e-4
- 严重过拟合模型为 0.1

كما هو موضح في الدورة الـ 6، يجب أن يكون الوزن في حالة التدريب على الـ 5 و الـ 6 في الدورة الـ 6، و الـ 6 في الدورة الـ 6، و الـ 6 في الدورة الـ 6، و الـ 6 في الدورة الـ 6، و الـ 6 في الدورة الـ 6، و الـ 6 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7، و الـ 7 في الدورة الـ 7

### 批归一化(تطبيع اللحظة)

تُحدّد خروجه من كل طبقة على طول حجم الكتلة الصغيرة، ثم تمرّد إلى الطبقة التالية.

 بالنسبة لبعض المستويات من الحزمة الصغيرة قيمة تحفيز:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

غاما وبيتا هي العناصر التي يمكن تعلمها، والتي تسمح للشبكة بإلغاء التوحيد عند الحاجة إلى أفضل الحلول.

**训练与推理的区别：**التدريب$\mu$和 $\sigma$من الحالي الحجم الصغير؛ عند التفكير، استخدام التدريبات المتراكمة من المتوسط الحركي ((مومنتوم = 0.1 من المؤشر المتوسط الحركي، أي 90٪ القيمة القديمة + 10٪ القيمة الجديدة)

يُزعم البحث الأصلي أنه يقلل من التغيرات الداخلية المتغيرة في التحولات (التحولات المتغيرة الداخلية) ، أي التغيرات في التوزيعات المنتجة في المستويات الأولى من التغييرات في المستويات التالية.

لدى BatchNorm حدود أساسية: تعتمد على الحصص الحصرية. الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصرية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية الحصية

### الطبقة المعتادية)

تخصيص الخصائص الخصائص وليس الخصائص الكلية.

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$هو الخصائص الامتعداد. كل نموذج مستقل للتوحيد، لا يعتمد على حجم الكتلة. هذا هو السبب في استخدام المتحولات لطبقة النظام وليس لطبقة النظام.

يمكن وضع الطبقة الوسطى من المحول الطبيعي في كل واحد من الاهتمام الذاتي (الجهد)

### 均方根归一化(RMSNorm)

غير مقليل من متوسط القيمة من LayerNorm، طرحها Zhang و Sennrich ((2019)

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

                                                                                                                                                                                                                                                              

LLaMA、LLaMA 2、LLaMA 3、Mistral 和多数现代 LLM باستخدام RMSNorm 替代 LayerNorm── في حجم المليارات من المراتب、عدد المليارات من الكلمات، توفير 10% 意义重大──

### 归一化对比 (مقارنة التطبيع)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### استخدام بيانات زيادة قوة لإجراء إصلاحات

لا تغيير النموذج، بل تغيير البيانات.

- 图像:随机剪翻转转转色动随机遮(قطر)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频: الوقت拉伸、音高偏移、添加噪音

效果 مع التأهيلية نفسها: زيادة الحجم الفعال لمجموعة التدريبات، جعل النموذج أكثر صعوبة في تذكر نموذج معين 

### 早停 ((إيقاف مبكر)

أسهل طريقة لتقليد: التحقق من الخسارة تبدأ في الصعود عند توقف التدريب، في الوقت الحالي لا يصلح النموذج. في الممارسة العملية، كل جولة تتبع التحقق من الخسارة، حفظ أفضل النموذج، ومواصلة التدريب على الصبر.

### 何时使用什么方法(متى تطبيق ماذا)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(بنيها)

### الخطوة 1:随机失活,训练与评估模式(خطوة 1: التخلي عن العمل (وضع القطار والإيفال))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2: L2 权重衰减(خطوة 2: L2 تدهور الوزن)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(خطوة 3: تطبيع اللحظة)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: طبقة归一化(خطوة 4: الطبقة التطبيعية)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(خطوة 5: RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### الخطوة 6: هل هناك تدريب غير قانوني مقابل الخطوة 6: تدريب مع و بدون تنظيم)

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用(استعمل ذلك)

سيتم توفير طرق التوحيد والتنظيم للشرائح:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`- لا ، لا`model.eval()`切换至关重要──它开启或关闭随机失活,并告诉BatchNorm 使用批次统计还是移动统计──推理前忘记 `model.eval()`هو واحد من أهم الأخطاء في التعلم المتعمق:随机失活仍然有效,BatchNorm 仍然使用小批量统计,测试准确率会随机波动──

مختلفة أساليب المحول:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

استخدام LayerNorm بدلا من BatchNorm،随机失活为 p=0.1 بدلا من p=0.5──这些是变压器的默认配置──

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-regularization-advisor.md`: تشخيص أكثر من المُصَوَّر ومُوصى بـ"مُصَوَّر"

## 练习(تمارين)

1. لـ2维数据实现空间随机失活 (Droput Spatial): لا تخلى عن العصبية الفردية، بل تخلى عن الخصائص الكاملة من خلال الممر.

2. تعديل التسمية المميزة في الدورة 5 مع هذا الدورة مع التسمية المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المميزة المزينة

3. في شبكة المجموعة المكتوبة من البيانات الدائرة، إضافة بثورات النظام التدريبي بين الطبقة الخفية والعمل التشغيلي.

4. 实现早停: كل جولة تتبع خسارة الاختبار، الحفاظ على الوزن الأفضل، سلسلة 20 جولة خسارة الاختبار لا تحسن في التوقف.

5. في شبكة 4 مستويات وليس فقط 2 مستويات مقارنة LayerNorm مع RMSNorm، باستخدام نفس الوزن في البداية. تدريب 200 جولة، مقارنة معدل التأكد النهائي.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(تعالي القراءة)

- سريواستافا 等,随机失活:防止神经网络过拟合的简单方法(دروبوت: طريقة بسيطة لمنع شبكات العصب من الإفراط)(2014):دروبوت 原始论文,包含集成解释和大量实验
- Ioffe ومع Szegedy, 批归一化: 通过减少内部协变量偏移加速深层网络训练(بارتش نورماليزيشن: تسريع تدريب الشبكة العميقة عن طريق تقليل التحولات المتغيرة الداخلية) (2015): طرحت BatchNorm  ومركز التدريب،
- تشانغ ومنتدى سنريخ،均方根层归一化(أصل متوسط الطبقة مربعية التطبيع)(2019): أظهرت RMSNorm 以更少计算匹配 LayerNorm 准确率,已被LLaMA 和 Mistral 采用
- تشانغ 等، فهم دراسة عميقة تحتاج إلى إعادة التفكير في التعميم
