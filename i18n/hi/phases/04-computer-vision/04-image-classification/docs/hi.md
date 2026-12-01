# 图像分类(छवि वर्गीकरण)

> वर्गीकरण यंत्र एक प्रकार की संभावना वितरण फ़ंक्शन के रूप में छवि का नक्शा है। शेष भाग प्रक्रिया को जोड़ने के लिए जिम्मेदार है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- CIFAR-10 पर निर्माण अंत से अंत तक छवि विभाजन प्रवाह लाइन: डेटासेट, वृद्धि, मॉडल, प्रशिक्षण चक्र और मूल्यांकन
-  समझाएँ  डेटा लोडर, हानि, अनुकूलन, समायोजक, वृद्धि) के कार्य, और भविष्यवाणी करें कि त्रुटि के समय हानि वक्र कैसे बदल जाएगा
- शून्य से मिश्रित वृद्धि                                                                                                                                                                                                                                                             
- 阅读混矩阵和个类精确率/召回率表,诊断总准确率无法揭露的数据集和模型问题

## 问题(प्रश्न)

प्रत्येक वास्तविक वितरण के दृश्य कार्य, किसी स्तर पर छवि वर्गों में समाहित किया जा सकता है। क्षेत्र वर्गों पर जांच, छवि वर्गों पर विभाजन, वर्गों के गुणों के अनुरूपता क्रम में खोज के अनुसार, सही ढंग से पूर्ण किया गया है। श्रेणी में डेटासेट चक्र, वृद्धि रणनीति, हानि और मूल्यांकन, इस चरण में अन्य सभी कार्यों में स्थानांतरित करने की क्षमता है।

अधिकांश वर्गों की त्रुटियां मॉडल के अंदर नहीं होती हैं, बल्कि प्रवाह में होती हैंः एकीकरण आउट त्रुटि, प्रशिक्षण सेट अप गड़बड़, वृद्धि, लेबल अर्थ को खराब करना, परीक्षण सेट में मिश्रित प्रशिक्षण डेटा, या सीखने की दर 30 वें दौर के बाद प्रसारण का कारण बनती है।

इस कोर्स में सभी भागों की जांच की जा सकती है।`torchvision.datasets`मध्य可能 छिपे हुए प्रश्नों की संरचनाएँ

## 概念(कन्सेप्ट)

### 分类流水线(श्रेणीकरण पाइपलाइन)

```mermaid
flowchart LR
    A["数据集<br/>（图像 + 标签）"] --> B["增强<br/>（随机变换）"]
    B --> C["归一化<br/>（均值/标准差）"]
    C --> D["数据加载器<br/>（分批 + 打乱）"]
    D --> E["模型<br/>(CNN)"]
    E --> F["逻辑值<br/>(N, C)"]
    F --> G["交叉熵损失"]
    F --> H["评估时<br/>取最大值索引"]
    G --> I["反向传播"]
    I --> J["优化器更新"]
    J --> K["调度器更新"]
    K --> E

    style A fill:#dbeafe,stroke:#2563eb
    style E fill:#fef3c7,stroke:#d97706
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#dcfce7,stroke:#16a34a
```

循环 में प्रत्येक पंक्ति में                                                                                                                                                                                                                                                           `model(x).softmax()`,तू गणना गलत तरंगि़णॆ बढ़ाई केवल इनपुट पर ही असर डालती है, टैगिंग पर असर नहीं डालती, मिश्रण बढ़ाई (मिश्रण) को छोड़कर, यह एक ही समय में मिश्रण करती है।`optimizer.zero_grad()`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

### 交叉、逻辑值与软max(क्रॉस-एंट्रोपी, लॉजिट्स, और सॉफ्टमैक्स)

प्रति छवि के लिए वर्गीकरण उपकरण आउटपुट `C`个数值, जिसे逻辑值 (लॉग) कहा जाता है,                                                                                                                                                                                                                                                       

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(क्रॉस-एंट्रोपी) सही श्रेणी की संभावनाओं के नकारात्मक प्रतिफल का माप करेंः

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

सही ओर प्रारूप में संख्यात्मक स्थिरता है, अर्थात् संख्यात्मक सूचकांक और लग-समु-एक्सप)`nn.CrossEntropyLoss`इसे एक ऑपरेशन में मिलाकर, मूल तार्किक मूल्य को सीधे प्राप्त करना होगा।$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, एक अर्थहीन मात्रा

### 数据增强为何有效 (जोड़ा बढ़ाने का काम क्यों करता है)

सीएनएन के पास एक ही छवि है, जो एक ही छवि है, लेकिन एक ही छवि है, जो एक ही छवि है, इसलिए इन परिवर्तनों को अनदेखा करना सीखें।

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

नियम यह है कि वृद्धि को चिह्न अपरिवर्तित रखना चाहिए। संख्याओं को किसी भी समय काटने या घूमने के लिए, 6 को 9 में बदलना संभव है। इसलिए, इस प्रकार के डेटासेट के लिए कम घूर्णन दायरा का उपयोग करना चाहिए, और संख्यात्मक विशेषताओं के अनुरूप वृद्धि का चयन करना चाहिए।

### 混合增强与区域混合(मिश्रण और कटमिश्रण)

सामान्य रूप से बढ़ी हुई छवि परिवर्तन, लेकिन केवल एक गर्म लेबल को बनाए रखें**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签,打破这一做法──

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

इसका कार्य इस पर आधारित हैः मॉडल को याद करने का एकमात्र लक्ष्य नहीं है, बल्कि कक्षा में प्रवेश करना सीखना है। प्रशिक्षण हानि बढ़ जाती है, परीक्षण सटीकता दर भी बढ़ जाती है।

### 标签平滑(लेबल चिकनाई)

यह मिश्रण के निकटतम है।`[0, 0, 1, 0, 0]`उद्देश्य के लिए, बल्कि छोटे के लिए।`eps`(उदाहरण के लिए 0.1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`उद्देश्य प्रशिक्षण (उत्पादन) के लिए, एक विशिष्ट लक्ष्य और एक औसत वितरण मिश्रित होगा, इसलिए कुल और अभी भी 1) है। यह मॉडल को किसी भी प्रकार के परिष्कृत तर्क मूल्य उत्पन्न करने से रोकता है, लगभग लागत में वृद्धि नहीं करता है।`nn.CrossEntropyLoss(label_smoothing=0.1)`

### 准确率之外的评估 (असत्यता से परे मूल्यांकन)

总体准确率会掩盖类别不平衡―― 9010 के वर्ग अनुपात में, हमेशा पूर्वानुमान बहुमत वर्ग भी 90% प्राप्त कर सकता हैः

- **逐类别准确率（Per-class accuracy）**: प्रत्येक श्रेणी में एक संख्यात्मक मूल्य, तुरंत खराब प्रदर्शन प्रदर्शित करता है
- **混淆矩阵（Confusion matrix）**:$C \times C$网格,第 $i$行第 $j$列表示真实类别 $i$被预测为类别 $j$के संख्या;对角线表示正确预测,非对角线揭示模型问题──
- **首选 / 前五准确率（Top-1 / Top-5）**: सही श्रेणी पहले 1 या पहले 5                                                                                                                                                                                                                                                           
- **校准与期望校准误差（Expected Calibration Error，ECE）**: विश्वासता 0.8 का पूर्वानुमान क्या 80% सही है? आधुनिक नेटवर्क सार्वभौमिक अत्यधिक आत्मविश्वास, उपलब्ध तापमान में कमी या लेबल स्लाइडिंग सुधार

```figure
receptive-field
```

## 动手实现(यह निर्माण)

### 第 1 步:确定性合成数据集(चरण 1: एक निर्धारात्मक सिंथेटिक डेटासेट)

CIFAR-10 डिस्क पर रखा गया है। इस कोर्स को पुनः प्राप्त करने और तेजी से चलाने के लिए, हमने CIFAR के समान एक सिंथेटिक डेटासेट बनाया है।

```python
import numpy as np
import torch
from torch.utils.data import Dataset


def synthetic_cifar(num_per_class=1000, num_classes=10, seed=0):
    rng = np.random.default_rng(seed)
    X = []
    Y = []
    for c in range(num_classes):
        centre = rng.uniform(0, 1, (3,))
        freq = 2 + c
        for _ in range(num_per_class):
            yy, xx = np.meshgrid(np.linspace(0, 1, 32), np.linspace(0, 1, 32), indexing="ij")
            r = np.sin(xx * freq) * 0.5 + centre[0]
            g = np.cos(yy * freq) * 0.5 + centre[1]
            b = (xx + yy) * 0.5 * centre[2]
            img = np.stack([r, g, b], axis=-1)
            img += rng.normal(0, 0.08, img.shape)
            img = np.clip(img, 0, 1)
            X.append(img.astype(np.float32))
            Y.append(c)
    X = np.stack(X)
    Y = np.array(Y)
    idx = rng.permutation(len(X))
    return X[idx], Y[idx]


class ArrayDataset(Dataset):
    def __init__(self, X, Y, transform=None):
        self.X = X
        self.Y = Y
        self.transform = transform

    def __len__(self):
        return len(self.X)

    def __getitem__(self, i):
        img = self.X[i]
        if self.transform is not None:
            img = self.transform(img)
        img = torch.from_numpy(img).permute(2, 0, 1)
        return img, int(self.Y[i])
```

प्रत्येक वर्ग का अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना अपना

### 第2 步:归一化与增强 (आंतरिक)

प्रत्येक दृश्य धारा में इन दो प्रकार के परिवर्तन होते हैं।

```python
def standardize(mean, std):
    mean = np.array(mean, dtype=np.float32)
    std = np.array(std, dtype=np.float32)
    def _fn(img):
        return (img - mean) / std
    return _fn


def random_hflip(p=0.5):
    def _fn(img):
        if np.random.random() < p:
            return img[:, ::-1, :].copy()
        return img
    return _fn


def random_crop(pad=4):
    def _fn(img):
        h, w = img.shape[:2]
        padded = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode="reflect")
        y = np.random.randint(0, 2 * pad)
        x = np.random.randint(0, 2 * pad)
        return padded[y:y + h, x:x + w, :]
    return _fn


def compose(*fns):
    def _fn(img):
        for fn in fns:
            img = fn(img)
        return img
    return _fn
```

剪裁前使用反射填充,而不是补充零, क्योंकि काला边框 एक ऐसा तरीका है जिससे मॉडल को बिना लाभ के तरीके से सीखने के लिए इसका संकेत नजरअंदाज करना होगा।

### 第 3 步:混合增强(चरण 3: मिश्रण)

प्रशिक्षण चरणों में दो छवियों और दो लेबलों के बीच मिश्रण किया जाता है। इसे बट परिवर्तन के लिए लागू किया जाता है, जिससे यह डेटा संग्रह के अंदर नहीं बल्कि आगे प्रसार के पास स्थित होता है।

```python
def mixup_batch(x, y, num_classes, alpha=0.2):
    if alpha <= 0:
        return x, torch.nn.functional.one_hot(y, num_classes).float()
    lam = float(np.random.beta(alpha, alpha))
    idx = torch.randperm(x.size(0), device=x.device)
    x_mixed = lam * x + (1 - lam) * x[idx]
    y_onehot = torch.nn.functional.one_hot(y, num_classes).float()
    y_mixed = lam * y_onehot + (1 - lam) * y_onehot[idx]
    return x_mixed, y_mixed


def soft_cross_entropy(logits, soft_targets):
    log_probs = torch.log_softmax(logits, dim=-1)
    return -(soft_targets * log_probs).sum(dim=-1).mean()
```

`soft_cross_entropy`यह सॉफ्ट टैग वितरण के लिए एक चौराहे पर है। जब लक्ष्य विशेष रूप से एक विशेष टैग के लिए होता है, तो यह सामान्य विशेष रूप में विघटित होता है।

### 第 4 步: प्रशिक्षण चक्र (चरण 4: प्रशिक्षण चक्र)

पूर्ण संरचना: संपूर्ण डेटा, प्रत्येक बैट में एक स्तर की गणना, प्रत्येक चरण में एक बार अद्यतन करने वाला एक समायोजक

```python
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.optim import SGD
from torch.optim.lr_scheduler import CosineAnnealingLR

def train_one_epoch(model, loader, optimizer, device, num_classes, use_mixup=True):
    model.train()
    total, correct, loss_sum = 0, 0, 0.0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        if use_mixup:
            x_m, y_soft = mixup_batch(x, y, num_classes)
            logits = model(x_m)
            loss = soft_cross_entropy(logits, y_soft)
        else:
            logits = model(x)
            loss = nn.functional.cross_entropy(logits, y, label_smoothing=0.1)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        # Training accuracy vs the un-mixed labels `y` is only an approximation
        # when mixup is on (the model saw soft targets, not y). Treat it as a
        # rough progress signal; rely on val accuracy for real performance.
        with torch.no_grad():
            pred = logits.argmax(dim=-1)
            correct += (pred == y).sum().item()
    return loss_sum / total, correct / total


@torch.no_grad()
def evaluate(model, loader, device, num_classes):
    model.eval()
    total, correct = 0, 0
    loss_sum = 0.0
    cm = torch.zeros(num_classes, num_classes, dtype=torch.long)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss = nn.functional.cross_entropy(logits, y)
        pred = logits.argmax(dim=-1)
        for t, p in zip(y.cpu(), pred.cpu()):
            cm[t, p] += 1
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        correct += (pred == y).sum().item()
    return loss_sum / total, correct / total, cm
```

प्रत्येक लेखन प्रशिक्षण चक्र में, पांच अपरिवर्तनीय तत्वों की जांच करनी चाहिएः

1. 训练前调用 `model.train()`, मूल्यांकन पूर्व调用 `model.eval()`, चेंज के साथ-साथ बट के पुनर्गठन का व्यवहार
2. `.backward()`之前调用 `.zero_grad()`
3. 累计指标时使用 `.item()`, किसी भी वस्तु को गणना करना जारी रखने से बचें।
4. 评估时使用 `@torch.no_grad()`, स्मृति और समय की बचत, छिपे हुए दुर्घटनाओं से बचने हेतु
5. मूल तार्किक मूल्य के बजाय सॉफ्टमैक्स  आउटपुट अधिकतम मूल्य सूचकांक, परिणाम समान, कम एक बार ऑपरेशन 

### 第 5 步:组装完整流程(चरण 5: इसे एक साथ रखें)

उपयोग上一课的 `TinyResNet`, प्रशिक्षण के कुछ दौर बाद में मूल्यांकन

```python
from main import synthetic_cifar, ArrayDataset
from main import standardize, random_hflip, random_crop, compose
from main import mixup_batch, soft_cross_entropy
from main import train_one_epoch, evaluate
# TinyResNet comes from the previous lesson (03-cnns-lenet-to-resnet).
# Adjust the import path to wherever you stored the previous lesson's code.
from cnns_lenet_to_resnet import TinyResNet  # example placeholder

X, Y = synthetic_cifar(num_per_class=500)
split = int(0.9 * len(X))
X_train, Y_train = X[:split], Y[:split]
X_val, Y_val = X[split:], Y[split:]

mean = [0.5, 0.5, 0.5]
std = [0.25, 0.25, 0.25]
train_tf = compose(random_hflip(), random_crop(pad=4), standardize(mean, std))
eval_tf = standardize(mean, std)

train_ds = ArrayDataset(X_train, Y_train, transform=train_tf)
val_ds = ArrayDataset(X_val, Y_val, transform=eval_tf)

train_loader = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=0)
val_loader = DataLoader(val_ds, batch_size=256, shuffle=False, num_workers=0)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = TinyResNet(num_classes=10).to(device)
optimizer = SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)
scheduler = CosineAnnealingLR(optimizer, T_max=10)

for epoch in range(10):
    tr_loss, tr_acc = train_one_epoch(model, train_loader, optimizer, device, 10, use_mixup=True)
    va_loss, va_acc, _ = evaluate(model, val_loader, device, 10)
    scheduler.step()
    print(f"epoch {epoch:2d}  lr {scheduler.get_last_lr()[0]:.4f}  "
          f"train {tr_loss:.3f}/{tr_acc:.3f}  val {va_loss:.3f}/{va_acc:.3f}")
```

संश्लेषित डेटासेट में, पांच दौर के भीतर लगभग सही सत्यापन सटीकता दर प्राप्त करने में सक्षम है, यही उद्देश्य हैः जलप्रवाह को सही साबित करना, मॉडल सीखना योग्य सामग्री को सीखना है।

### 第 6 步:阅读混矩阵(चरण 6: भ्रम मैट्रिक्स पढ़ें)

केवल सटीकता दर कभी नहीं पता है कि मॉडल गलत है, मिश्रण रक्कम हो सकता है।

```python
def print_confusion(cm, labels=None):
    c = cm.shape[0]
    labels = labels or [str(i) for i in range(c)]
    print(f"{'':>6}" + "".join(f"{l:>5}" for l in labels))
    for i in range(c):
        row = cm[i].tolist()
        print(f"{labels[i]:>6}" + "".join(f"{v:>5}" for v in row))
    print()
    tp = cm.diag().float()
    fp = cm.sum(dim=0).float() - tp
    fn = cm.sum(dim=1).float() - tp
    prec = tp / (tp + fp).clamp_min(1)
    rec = tp / (tp + fn).clamp_min(1)
    f1 = 2 * prec * rec / (prec + rec).clamp_min(1e-9)
    for i in range(c):
        print(f"{labels[i]:>6}  prec {prec[i]:.3f}  rec {rec[i]:.3f}  f1 {f1[i]:.3f}")

_, _, cm = evaluate(model, val_loader, device, 10)
print_confusion(cm)
```

行是真类,列是预测类. श्रेणी 3 और 5 के बीच एकत्रित गैर-प्रतिपक्षीय रेखा गणना, यह बताता है कि मॉडल इन दोनों श्रेणियों को मिलाकर, लक्षित डेटा संग्रह या श्रेणी विशेष वृद्धि के लिए प्रारंभिक बिंदु प्रदान करता है।

## 实际应用(इसे उपयोग करें)

`torchvision`उपरोक्त सभी सामग्री को सामान्य उपयोग के लिए कवर किया जाएगा।

```python
from torchvision.datasets import CIFAR10
from torchvision.transforms import Compose, RandomCrop, RandomHorizontalFlip, ToTensor, Normalize

mean = (0.4914, 0.4822, 0.4465)
std = (0.2470, 0.2435, 0.2616)
train_tf = Compose([
    RandomCrop(32, padding=4, padding_mode="reflect"),
    RandomHorizontalFlip(),
    ToTensor(),
    Normalize(mean, std),
])
eval_tf = Compose([ToTensor(), Normalize(mean, std)])

train_ds = CIFAR10(root="./data", train=True,  download=True, transform=train_tf)
val_ds   = CIFAR10(root="./data", train=False, download=True, transform=eval_tf)
```

ध्यान दो बिंदुः औसत मूल्य और मानक अंतर**数据集专用的**, CIFAR-10 प्रशिक्षण सेट पर नहीं ImageNet पर गणना; प्रतिबिंब भरना समुदाय की डिफ़ॉल्ट कटौती रणनीति है।

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-classifier-pipeline-auditor.md`: उपरोक्त पांच अपरिवर्तनीय लेखा परीक्षा प्रशिक्षण स्क्रिप्ट के आधार पर, पहली उल्लंघन की टिप्पणियाँ
- `outputs/skill-classification-diagnostics.md`: दी गई विशिष्ट मिश्रण रैंक नाम सूची, कुल मिलाकर प्रत्येक श्रेणी के प्रश्न, और सबसे अधिक प्रभावशाली एक सुधार सुझाव कौशल का प्रस्ताव दिया।

## 练习(अनुশীলन)

1. **（简单）**संश्लेषित डेटा संग्रह में, क्रमशः सक्षम और निष्क्रिय मिक्सअप, प्रशिक्षण एक ही मॉडल के पांच दौरों में।
2. **（中等）**                                                                                                                                                                                                                                                              
3. **（困难）** CIFAR-100 流水线 (100 वर्ग, समान इनपुट आकार) का निर्माण करें), एक बार ResNet-34  प्रशिक्षण का पुनरुत्पादन करें, सटीकता दर और सार्वजनिक परिणाम के अंतर को 1% के भीतर नियंत्रित करें।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 逻辑值（Logits） | “原始输出” | 每张图像在 softmax 前的 C 维向量；交叉熵需要它，而不是经过 softmax 的值 |
| 交叉熵（Cross-entropy） | “损失” | 正确类别概率的负对数；将 log-softmax 和 NLL 合并为一次稳定运算 |
| 数据加载器（DataLoader） | “批次生成器” | 为数据集封装打乱、分批和可选的多进程加载；半数训练错误常被归咎于它 |
| 数据增强（Augmentation） | “随机变换” | 训练时保持标签不变的任意像素级变换，教会 CNN 本来不具备的不变性 |
| 混合增强 / 区域混合（Mixup / Cutmix） | “混合两张图像” | 同时混合输入和标签，让分类器学习平滑插值而非硬边界 |
| 标签平滑（Label smoothing） | “更软的目标” | 用 (1-eps+eps/C, eps/C, ...) 替代独热标签，改善校准并略微提高准确率 |
| 前 k 准确率（Top-k accuracy） | “Top-5” | 正确类别在概率最高的 k 个预测中；用于存在真正模糊类别的数据集 |
| 混淆矩阵（Confusion matrix） | “错误所在” | C x C 表，(i, j) 统计真实类别 i 被预测为 j 的图像数；对角线正确，非对角线指出应修复什么 |

## 延伸阅读( आगे पढ़ना)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/): अभी भी एक पृष्ठ व्याख्या प्रशिक्षण प्रवाह जल लाइन सबसे स्पष्ट जानकारी
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)इन छोटे-छोटे तकनीकों का उपयोग करके, ResNet ImageNet पर सटीकता दर में 34% की वृद्धि कर सकता है
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412)मिक्सअप मूल निबंध, तीन पृष्ठ सिद्धांत के साथ-साथ प्रभावशाली प्रयोग
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599):证明现代网络校准不佳,并用标量参数解决问题论文
