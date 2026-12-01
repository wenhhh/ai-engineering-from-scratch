# 损失函数(लॉस फ़ंक्शन)

> 网络做出预测,但真值不认同. यह गलत है? यह संख्या हानि है.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- शून्य प्राप्ति औसत त्रुटि (MSE) 、二元交叉、类别交叉和对比损失
- 演示对一切预测 0.5 के विफलता मोड, व्याख्या MSE क्यों नहीं फिट वर्ग
- ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒ ⇒ ⇒ ⇒                       ⇒                                                                                                                                                                                                                 
- के लिए वापसी, दोवार्द्ध वर्ग, बहु वर्ग तथा एम्बेड सीखने के कार्य सही हानि फ़ंक्शन चुनें

## 问题(प्रश्न)

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

损失函数 ही मॉडल के वास्तविक अनुकूलन का एकमात्र वस्तु है  सटीकता दर नहीं, F1 分数 नहीं है, न ही आप प्रबंधक को किसी भी सूचक को रिपोर्ट करते हैं  अनुकूलक गणना हानि फ़ंक्शन की तरंग, समायोजन शक्ति है इसे बदलने के लिए  यदि हानि फ़ंक्शन आपकी चिंता का कोई अर्थ नहीं है, तो मॉडल गणित पर सबसे कम लागत का समाधान खोजने के लिए है, और यह लगभग कभी भी आप चाहते हैं 

举个具体例──你有一个二元分类任务,两类各占50%── MSE 后,模型对每一个输入都预测0.5,平均 MSE 为0.25,这是不实实学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测到0或1,因为 -log(0.5) =0.693是很差的损失,而 -log(0.99) =0.01会奖励自信和正确的预测──选择什么损失函数,决定在模型学习中,还钻标的空子──

情况还可能更糟──自监督学习 (Self-supervised learning) में, आप भी कोई टैग नहीं रखते हैं──对比损失 पूरी तरह से सीखने के संकेत को परिभाषित करते हैंः क्या समान है, क्या अलग है, मॉडल को कई उपयोगों से विभाजित किया जाएगा──对比损失 डिजाइन अपर्याप्त है,嵌入式会塌 (Collapse) में एक बिंदु में, सभी इनपुट एक ही तरंग में映射 किए जाते हैं── तकनीकी रूप से नुकसान शून्य है, लेकिन पूरी तरह से बेकार है──

## 概念(कन्सेप्ट)

### 均方误差 (मध्यम वर्ग त्रुटि,MSE)

लौटना कार्य का पूर्वनिर्धारित चयन--- गणना पूर्वानुमान और लक्ष्य के अंतर के वर्ग, पुनः सभी नमूनों का औसत लेना---

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

平方为何重要: यह दोतरफा दंडित करता है। 2 के लिए 4 गुना की कीमत है, 10 के लिए 100 गुना की कीमत है।

वास्तविक मूल्य विवरण के साथः मॉडल पूर्वानुमान घर मूल्य, अधिकांश घरों में त्रुटि है $10,000，但一栋豪宅误差为 $200,000  एमएसई इस घर को काफी सुधारना प्राथमिकता देगा, जिससे 99  घरों के पूर्वानुमान प्रदर्शन को नुकसान पहुंचाया जा सकता है।

MSE के लिए पूर्वानुमान मूल्य की डिग्री निम्नानुसार हैः

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差异呈线性关系──误差越来越大,梯度越大── यह लौट लौट के लिए फायदेमंद है बड़े त्रुटि को बड़े सुधार की आवश्यकता है), 分类则是缺点 आप चाहते हैं कि 指数级而非线性惩罚自信的错误答案)

### 交叉损失(क्रॉस-एंट्रोपी हानि)

उपयोग में वर्गीकृत हानि फ़ंक्शन, सूचना सिद्धांत पर आधारित), अनुमानित संभावना वितरण और वास्तविक वितरण के बीच अंतर को मापने

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

उनमें से $y$为真实标签(0 या 1),$p$为了预测概率――

$-\log(p)$क्यों प्रभावी: वास्तविक टैग 1 、 पूर्वानुमान $p = 0.99$时, हानि के लिए $-\log(0.99) = 0.01$;预测 $p = 0.01$时, हानि के लिए $-\log(0.01) = 4.6$ यह 460x का अंतर है  प्रभावी कारण: यह दृढ़ता से आत्मविश्वास के गलत पूर्वानुमान को दंडित करता है, आत्मविश्वास के सही पूर्वानुमान को लगभग दंडित नहीं करता है

梯度 ने भी इसी तरह के नियम व्यक्त किए हैंः

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

$y = 1$且 $p$接近零时,梯度为 $-1/p$, तिर तिर तिर नकारात्मक अनंत बड़ा  , मॉडल त्रुटि को सुधारने के लिए अत्यधिक मजबूत संकेत प्राप्त करता है $p$接近 1 时梯度很小,因为已经正确,无需修改.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

उद्देश्य के लिए एकल-热编码 (One-Hot Encoding) का उपयोग करना

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

 केवल वास्तविक वर्ग योगदान हानि, क्योंकि अन्य $y_i$                                                                                                                                                                                                                                                              $-\log(0.1) = 2.3$; सही वर्ग की संभावना 0.9 时, हानि $-\log(0.9) = 0.105$ नमूना सीखने की संभावनाओं की मात्रा सही उत्तरों पर केंद्रित होगी

### MSE 为什么不适合分类(MSE वर्गीकरण में विफल क्यों है)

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

预测接近0 अथवा 1 时,MSE की梯度会因Sigmoid 和而变平――交叉梯度能补偿 इस प्रभाव:$-\log$抵消 सिग्मोइड के समतल क्षेत्र, सबसे अधिक आवश्यकता वाले स्थान पर मजबूत梯度 प्रदान करना

### 标签平滑(लेबल चिकनाई)

标准独热标签表示100% 属于类3,其他类别都是0%──这是一个非常强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$且有10个类别时,目标由 [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], मॉडल 0.91 के बजाय 1.0 के लिए लक्ष्य है।

यह इसलिए प्रभावी है, क्योंकि मॉडल यदि सॉफ्टमैक्स के माध्यम से 精确输出 1.0 को पारित करना चाहता है, तो उसे तर्क को 推向无穷大―― यह अत्यधिक आत्मविश्वास पैदा करेगा, 损害泛化 (सार्वजनिककरण) ), और मॉडल को वितरण परित्याग (वितरण परिवर्तन)  से निपटने में कठिनाई पैदा करेगा।$\alpha = 0.1$时), Logit 保持在合理范围──GPT तथा अधिकांश आधुनिक मॉडल सभी टैगिंग平滑或等效方法──

### प्रति हानि (प्रतिरोधात्मक हानि)

 कोई टैग नहीं, कोई श्रेणी नहीं, केवल एक ही प्रकार के इनपुट, तथा एक प्रश्नः क्या वे समान हैं या अलग हैं?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像,创建两个增强视图 (剪剪,旋转,颜色动) 它们构成正样本对对正对正对对正对对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正对正的正对正对正对正对正对正对正对正对正对正对正的正正正正正正正正正正正正正正正正正正正正的正正正正正正正正正正正正正正正正正正正正正正正正正的正正正正正正正正正正正正正

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

उनमें से $\text{sim}()$为余弦相似度 (कोसिन समानता),$z_i$和 $z_j$सभी नकारात्मक नमूनों के लिए,$\tau$(तापमान, तापमान) नियंत्रण वितरण है कई धार── तापमान अधिक कम, नकारात्मक नमूना अधिक कठिन, अलग अलग अधिक मजबूत──

实际数值:批量大小为256, यानी प्रत्येक वास्तविक नमूना के प्रति 255 个负样本有――温度$\tau = 0.07$(SimCLR 默认值) ◊ हानि प्रतीत होती है कि समानता पर निष्पादन Softmax, आशा है कि सही नमूना के लिए समानता सभी 256 विकल्पों में से उच्चतम है ◊

**三元组损失（Triplet Loss）：**

接收三个输入:点(अँकर) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(मार्जिन, आमतौर पर 0.2-1.0) अनिवार्य रूप से नकारात्मक नमूना कम से कम अंतर से एक निश्चित संख्यात्मक मूल्य से है। नकारात्मक नमूना पहले से ही पर्याप्त दूर है, हानि शून्य है, कोई आयाम नहीं है, न ही अद्यतन है।

### 焦点损失( फोकल हानि)

असंतुलित डेटा संग्रह में उपयोग किया गया। मानक交叉 सभी प्रकार के सही नमूनों के समान उपचार, फोकस हानि सरल नमूनों के वजन को कम करती हैः

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

उनमें से $p_t$वास्तविक वर्ग के पूर्वानुमान संभावना,$\gamma$控制聚焦程度──$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值)时:

- 简单样本($p_t = 0.9$): वजन $= (0.1)^2 = 0.01$, वस्तुतः उपेक्षित किया गया है।
- 困难样本$p_t = 0.1$): वजन $= (0.9)^2 = 0.81$, पर्याप्त स्तर पर संकेत बनाए रखें।

Lin  व अन्य ने लक्ष्य परीक्षण के लिए फोकस हानि का प्रस्ताव दिया, जिसमें से 99% उम्मीदवार क्षेत्र पृष्ठभूमि है।

### 损失函数决策树(लॉस फ़ंक्शन निर्णय वृक्ष)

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

### 损失曲面(भुज भूभाग खो)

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

## 动手实现(यह निर्माण)

### 步骤 1:MSE 及其梯度(चरण 1: MSE और इसका ग्रेडिएंट)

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

### 步骤 2:二元交叉(चरण 2: द्विआधारी क्रॉस-एंट्रोपी)

log(0) 确实是个问题―― यदि मॉडल के वास्तविक नमूना के लिए पूर्वानुमान ठीक से 0 है, तो$\log(0) = -\infty$                                                                                                                                                                                                                                                              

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

### 步骤 3:结合软max 的类别交叉(चरण 3: सॉफ्टमैक्स के साथ श्रेणीगत क्रॉस-एंट्रोपी)

Softmax मूल Logit को संभावना में परिवर्तित करेगा, फिर हम अद्वितीय लक्ष्य के लिए गणना के लिए एकीकरण करेंगे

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

Softmax 加交叉的梯度可以漂亮地化简简化:真实类别为(预测概率 - 1),其余类别为(预测概率) .

### 步骤 4:标签平滑(चरण 4: लेबल चिकनाई)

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

### 步骤 5:对比损失,简化版 InfoNCE(चरण 5: विपरीत हानि (सरलीकृत InfoNCE))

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

### 步骤 6:分类中的 MSE 与交叉对比(步骤 6: MSE vs Cross-Entropy on Classification)

分別使用两种损失函数训练第04 课的同一网络 (圆形数据集),观察交叉如何更快收──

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

## 实际应用(इसे उपयोग करें)

PyTorch  प्रदान करें सभी मानक हानि फ़ंक्शन, और इसमें संख्यात्मक स्थिरता संसाधित करेंः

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

उपयोग `F.cross_entropy`, बजाय `F.nll_loss`加手动 Softmax── यह संख्या के साथ Softmax के साथ नकारात्मक संख्या की तरह है(नकारात्मक लॉग-संभावना) एक बार के लिए एक साथ एक स्थिर संख्या के लिए एक साथ संचालित किया जाता है──单独应用 Softmax पुनः संख्या की स्थिरता के विपरीत, बड़े सूचकांक मूल्य के साथ घटता समय सटीकता खो देता है──

तुलनात्मक अध्ययन में, अधिकांश टीमों का उपयोग स्वयं परिभाषित करने या`lightly``pytorch-metric-learning`等库──核心循环始终相同: गणना करने के लिए समानता, बनाने के लिए सकारात्मक नमूना Softmax, फिर से करने के लिए विपरीत प्रसार──

## 交付成果(जहाज यह)

本课产出:
- `outputs/prompt-loss-function-selector.md`: चयन योग्य हानि फ़ंक्शन के पुनः प्रयोज्य सुझाव शब्द
- `outputs/prompt-loss-debugger.md`: हानि曲线 असामान्य समय उपयोग का निदान संकेत

## 练习(अनुশীলन)

1. 实现 हुबर 损失(平滑 L1 损失,Smooth L1 Loss), लघु त्रुटि समय में MSE, बड़े त्रुटि समय में MAE。为 5% के प्रशिक्षण लक्ष्य加入随机噪音(离群值),分别用 MSE 和 हुबर 训练预测 $y = \sin(x)$के लौटने के नेटवर्क, तुलना करें अंतिम परीक्षण त्रुटि

2. 二元分类训练循环加焦点损失――构建不平衡数据集90% 类 0.10% 类 1), तुलना करें  200轮训练后标准 BCE 焦点损失$\gamma = 2$) के अल्पसंख्यक वर्ग की बुलावा दर

3. 实现带带半困难负样本挖掘(半难负样本挖掘) के तीन元组损失――生成 5 个类别的二维嵌入数据――对每点,找到仍远于正样本的最困难负样本 (半困难),随机选择三元组的收收收情况比较――

4. 运行 MSE与交叉对比, और प्रशिक्षण में प्रत्येक स्तर की तरंग की लंबाई का पता लगाएं, प्रति दौर औसत तरंग की संख्या का चित्रण करें, सत्यापन मॉडल सबसे अनिश्चित प्रारंभिक दौर में,交叉 उत्पन्न अधिक तरंग

5. 实现 KL 散度(KL विभेदन) हानि,验证真实分布为独热分布时,最小化 $\mathrm{KL}(\text{true} \Vert \text{predicted})$                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- Lin 等,密集目标检测的焦点损失(घन वस्तु पता लगाने के लिए फोकल हानि)(2017): फोकल हानि का प्रस्ताव,处理目标检测(RetinaNet) में极端类别不平衡
- Chen 等,视觉表示对比学习的简单框架 (Visual Representations के विपरीत सीखने के लिए एक सरल ढांचा)
- Szegedy 等, पुनर्विचार प्रारंभ 架构(पुनर्विचार प्रारंभ वास्तुकला)(2016): प्रस्तावित标签平滑 यह सहीकरण तकनीक, आज अधिकांश बड़े मॉडल का मानक विन्यास बन गई है
- हिंगटन 等,蒸神经网络中的知识 (Neural Network में ज्ञान को अलग करना) (2015): उपयोग软目标和 KL 散度进行知识蒸,是模型压缩的基础
