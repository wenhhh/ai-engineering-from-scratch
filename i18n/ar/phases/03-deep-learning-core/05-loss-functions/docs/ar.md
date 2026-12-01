# 损失函数(خسارة الوظائف)

> 网络做出预测,但真值不认同. 它错得有多远? هذا العدد هو الخسارة.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## 學习目標 (تعليم أهداف)

- من صفر تحقيق متوسط الفجوة ((MSE) 、二元交叉、类别交叉和对比损失 ((InfoNCE) ودرجة
- 演示 لكل شيء توقعات 0.5 من نمط الفشل، شرح MSE لماذا لا يناسب
- ل交叉应用标签平滑(تصفيق اللقب) ، تشرح كيفية منع التنبؤات المفرطة
- للانتقال، الثانية، والتي يمكن أن تكون في المهام التعلمية

## مشكلة (المشكلة)

في النموذج من المشكلة في الحد الأدنى من MSE، سوف الثقة عشرة على كل الإدخال كل توقع 0.5 ∙.

√ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √

举个具体例──你有一个二元分类任务,两类各占50%──使用MSE 后,模型对每个输入都预测0.5,平均MSE为0.25,这是不实际学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测向0或1,因为 -log(0.5) =0.693是很差的损失,而 -log(0.99) =0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习,还钻标的空子──

وضع أيضا قد يكون أسوأ. في التعلم الذاتي المراقبة (التعلم الذاتي المراقب) ، أنت حتى لا تملك علامة.

## مفهوم (المفهوم)

### 均方误差(خطأ المتوسط في التربيع،MSE)

عودة المهام الاختيار المتبني.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

平方为什么重要: فإنه يعاقب خطأ كبير في الجهة الثانية. 误差为 2 误差为 1 误差为 4x,误差为 10 则为 100x.

باستخدام العدد الحقيقي: النموذج التوقيع على أسعار المنازل، معظم المنازل خطأ$10,000，但一栋豪宅误差为 $الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني الموقع الإلكتروني

مؤشر MSE للقياسات المتوقعة:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差差呈线性关系──误差越来越大,梯度越来越大── هذا يعود إلى الميزة ((الخطأ الكبير يحتاج إلى تصحيح كبير) ، والصنف هو النقص ((أنت تريد أن تعرض إلى حد كبير وليس بشكل غير خطي لعدد العقوبة على الثقة (错答案) 

### 交叉损失(خسارة التقاطع)

باستخدام فاعل الخسارة من فئة، وذلك على أساس نظرية المعلومات، ويقاس الفرق بين التوزيع الحقيقي والتوزيع المحتمل.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

من بينهم$y$为真实标签 ((0 أو 1),$p$"من أجل الاحتمالات"

$-\log(p)$لماذا فعال: الحقيقي                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $p = 0.99$时, خسارة$-\log(0.99) = 0.01$؛预测 $p = 0.01$时, خسارة$-\log(0.01) = 4.6$ هذا الاختلاف 460x هو السبب الثابت: إنه يُعاقب بقوة خطأ التنبؤ بالثقة، والتحقيق في التنبؤ بالثقة تقريباً لا يُعاقبها‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

التعدد أيضاً يعبر عن نفس القواعد:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

عندما$y = 1$و$p$接近零时,梯度为 $-1/p$، تيل إلى السلبية لا نهاية لها.$p$接近 1 时梯度很小,因为已经正确,无需修改.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

يستخدم لتحقيق الغاية من استخدام التشفير الحر

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

فقط الفئة الحقيقية للمشاركة خسارة ، لأن الآخرين$y_i$0: 0: 0: 0: 0: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 01: 0 0 01: 01: 01: 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0$-\log(0.1) = 2.3$% % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % % %$-\log(0.9) = 0.105$ نموذج التعلم سوف يركز على الجواب الصحيح

### مؤسسة أسهم لماذا لا تناسبها؟

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测接近 0 أو 1 时,MSE 梯度会因Sigmoid 和而变平──交叉梯度能补偿这一效果:$-\log$抵消 منطقة سيقمويد المُسطحة، في المكان الأكثر احتياجاً لتوفير التسعيد القوي.

### 标签平滑(تصفيق اللقب)

标准独热标签表示100% 属于类3,其他类都是 0%──这是一个强烈的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$و هناك 10 个类别时, الهدف من [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], النموذج على 0.91 وليس 1.0 为目标──

فإنه فعال، لأنه إذا كان النموذج يريد أن يمر من خلال Softmax 精确输出 1.0,就必须将Logit 推向无穷大──这会导致过度自信、损害泛化(通化),并使模型难以应对分布偏移(分布转移)──标签平滑将目标上限设为0.9($\alpha = 0.1$时), ليحافظ Logit على نطاق معقول.

### مقابل الخسارة (خسارة معادلة)

لا يوجد علامة، لا يوجد فئة، فقط إصدار للمدخول، فضلا عن سؤال واحد: هل تشبهون أم تختلفون؟

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像,创建两个增强视图(剪剪、旋转、颜色动)  تكوينها 正样本对对(正对) ,应有相似的嵌入──批次中的其他每张图像都构成负样本对(负对) ,应有不同的嵌入──

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

من بينهم$\text{sim}()$为余弦相似度 ((مثل التلفاز)$z_i$和 $z_j$النموذج الحقيقي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النموذج السلبي، النس، النس، النس$\tau$(الدرجة الحرارة) التحكم في التوزيع لديه العديد من النقاط.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\tau = 0.07$(SimCLR 默认值)  الخسارة تبدو مثل التشابه تنفيذ Softmax، آمل أن النموذج الحقيقي على التشابه في جميع 256 خيارات أعلى.

**三元组损失（Triplet Loss）：**

接收三个输入:点(مركز)、正样本(同类)、负样本(异类)。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(المرج، عادة 0.2-1.0) إجبارة النموذج الصلب على الوصول إلى معدل معين على الأقل.

### 焦点损失(خسارة مركزية)

باستخدام مجموعة بيانات غير متوازنة. المعايير المتوازنة.

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

من بينهم$p_t$لتحقيق النوعية التوقعات احتمالية،$\gamma$控制聚焦程度──$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值)

- 简单样本$p_t = 0.9$): الوزن $= (0.1)^2 = 0.01$، في الواقع تم تجاهلها
- 困难样本$p_t = 0.1$): الوزن $= (0.9)^2 = 0.81$, الحفاظ على إشارة التسلسل الكافية

لين وغيره قام بتحقيق الهدف، حيث طرح 99% من المناطق المرشحة هي خلفية، بدون فقدان التركيز، والنموذج يغرق في نموذج خلفي بسيط، دائما لا يختبر الأشياء.

### 损失函数决策树(خسارة وظيفة شجرة قرار)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面( فقدان المناظر الطبيعية)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(بنيها)

### 步骤 1:MSE 及其梯度(خطوة 1: MSE و Gradient)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2:二元交叉(خطوة 2: التقاطع الثنائي)

لو كانت النموذج على النموذج الحقيقي تتوقع أن يكون 0$\log(0) = -\infty$                                                                                                                                                                                                                                                              

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### 步骤 3:结结合软max 的类别交叉(خطوة 3: التقاطع الفئوي مع Softmax)

سوف سوف سوف سوف سوف سوف تغير Logit الاصلي الى احتمالية ثم ننتظر مقارنة مع الجهد الحسابي

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

يمكن تجميع التعدد من Softmax +交叉:真实类别为(预测概率 - 1), بقية类别为(预测概率) .

### 步骤 4:标签平滑(خطوة 4: تسطيح اللقب)

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### الخطوة 5: مقابل خسارة,简化版 InfoNCE(خطوة 5: خسارة مُقارنة (InfoNCE)

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### الخطوة 6: MSE في分类与交叉对比(خطوة 6: MSE مقابل التقسيم المتقاطع)

تمارس في كل من الدورات التدريبية على نفس الشبكة.

```python
import random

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


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(استعمل ذلك)

PyTorch قدم جميع المعيار الخسارة وظيفة،并内置数值稳定性处理:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

استخدام `F.cross_entropy`بدلاً من ذلك`F.nll_loss`加手动 Softmax── سوف تتعامل مع عدد Softmax مع عدد سلبي على شباهة مع عدد 

بالنسبة للتعلم، معظم الفريقات تستخدم تعريف الذاتية لتحقيق أو`lightly`.`pytorch-metric-learning`等库── 核心循环始终相同: حساب إلى التشابه، إلى النموذج الصلبة تشكيل Softmax، وإعادة إجراء التوزيع المقابل.

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-loss-function-selector.md`: اختيار مناسبة خسرة وظيفة
- `outputs/prompt-loss-debugger.md`: خسارة منحنى عادي استخدامات التشخيص

## 练习(تمارين)

1. 实现 هوبر 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测 $y = \sin(x)$                                                                                                                                                                                                                                                              

2.  دورة التدريب الثاني: إضافة فقدان التركيز. • بناء مجموعة بيانات غير متوازنة:$\gamma = 2$) من عدد قليل من المشاركين

3. 实现带带半困难负样本挖掘(半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难负样本挖掘) 半难负样本挖掘 (半难) 半难负样本挖掘) 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半难 半半难 半难 半半半半难 半半半半半难 半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半半

4. 运行 MSE 与交叉对比,并在训练中追踪各层梯度幅度──绘制每轮平均梯度范数,验证模型最不确定的早期轮次中,交叉产生更大的梯度──

5. 实现 KL 散度(KL Divergence) خسارة، تجربة حقيقة التوزيع للتوفر وحيد، تحدّد $\mathrm{KL}(\text{true} \Vert \text{predicted})$مع交叉产生 نفس التدرجة‬ ثم تجربة软目标‬ مثل المعرفة蒸، المعرفة التملية) ،真实分布来自教师模型的软max 输出‬‬

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(تعالي القراءة)

- Lin 等,密集目标检测的焦点损失(الخسارة المركزية لاكتشاف الكائنات الكثيفة)(2017): طرح فقدان التركيز,处理目标检测(RetinaNet) 中极端类别不平衡
- Chen 等,视觉表示对比学习的简单框架(إطار بسيط للتعلم المضاد للتمثيلات البصرية)(SimCLR,2020): باستخدام NT-Xent 损失定义现代对比学习流程
- Szegedy 等,重新思考 Inception 架构(تفكير في معمارة Inception) (2016): طرحت علامة على تسوية هذه التقنية، أصبحت اليوم معيارًا للتصميم في معظم النماذج الكبيرة
- هينتون 等,蒸 神经网络中的知识(استبعاد المعرفة في شبكة عصبية) (2015): استخدام软目标和 KL 散度进行知识蒸,是模型压缩的基础
