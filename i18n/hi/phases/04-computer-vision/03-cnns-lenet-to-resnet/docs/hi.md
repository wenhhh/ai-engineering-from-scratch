# 卷积神经网络: लेनेट से रेनेट तक(CNNs  लेनेट से रेनेट तक)

> पिछले तीन दशक में प्रत्येक प्रमुख सीएनएन ने एक ही 卷积、非线性、下采样配方 पर एक नया विचार जोड़ा है।

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 3 第 11 课（PyTorch），阶段 4 第 01 课（图像基础），阶段 4 第 02 课（从零实现卷积）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 理 LeNet-5 -> AlexNet -> VGG -> स्थापना -> ResNet के वास्तुकला वंशावली, प्रत्येक परिवार योगदान के मूल नए विचार
- PyTorch में LeNet-5 、VGG 风格模块 और ResNet BasicBlock को लागू करें, प्रत्येक कार्यान्वयन 40 से अधिक नहीं है
- 解释残差连接 क्यों 1,000-स्तरीय नेटवर्क जो प्रशिक्षित नहीं हो पाएंगे, वे सर्वोत्तम स्तर तक पहुंचने वाले नेटवर्क बन जाएंगे
- 阅读现代骨干网络(ResNet-18、ResNet-50),在查看源码之前预测输出形状、感受野和参数

## 问题(प्रश्न)

2011 में, सर्वश्रेष्ठ इमेजनेट 分类器前五准确率 (Top-5 सटीकता) लगभग 74% थी। 2012 में, एलेक्सनेट 85% तक पहुंच गया। 2015 में, रेसनेट 96% तक पहुंच गया। कोई नया डेटा नहीं, न ही कोई नई पीढ़ी का जीपीयू है, ये प्रगति संरचनात्मक विचार से आती है। विजन इंजीनियरों को यह जानना होगा कि प्रत्येक विचार किस लेख से आता है, क्योंकि आप 2026 में वितरित प्रत्येक उत्पादन मूल नेटवर्क में, इन घटकों का पुनर्गठन हैं, और ये विचार अभी भी स्थानांतरित हैंः विभाजन खंड से  ट्रांसफॉर्मर सीएनएन, शेष खंड से  रिसनेट  सभी बड़े भाषा मॉडल  बड़े भाषा मॉडल, LLM), अनुक्रमण भी अब फैला मॉडल में दिखाई देता है।

 क्रमशः इन नेटवर्क का अध्ययन करने से एक आम गलती से भी बचना संभव हैः ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

## 概念(कन्सेप्ट)

### 改变视觉的四个想法 (चार विचार जो दृष्टि को बदलते हैं)

```mermaid
timeline
    title 四个想法，四个家族
    1998 : LeNet-5 : 卷积 + 池化 + 全连接识别数字，CPU 训练，6 万参数
    2012 : AlexNet : 更深网络 + ReLU + 随机失活 + 双 GPU，领先 10 个百分点赢得 ImageNet
    2014 : VGG / Inception : 3x3 堆叠（VGG），并行的多尺寸滤波器（Inception）
    2015 : ResNet : 恒等跳跃连接使 100 多层网络得以训练
```

क्लासिकल विज़ुअल क्षेत्र में, इस चार पार पार के मुकाबले कोई अन्य प्रगति नहीं हो सकती है।

### लेनेट-5 (१९९८)

यान लेकुन का डिजिटल पहचानकर्ता, लगभग 60,000 个参数── दो卷积池化模块── दो पूर्ण कनेक्शन परतें, तथा ताँ 激活── यह सभी सीएनएन 继承模板 को स्थापित करता हैः

```
输入 (1, 32, 32)
  卷积 5x5 -> (6, 28, 28)
  平均池化 2x2 -> (6, 14, 14)
  卷积 5x5 -> (16, 10, 10)
  平均池化 2x2 -> (16, 5, 5)
  展平 -> 400
  全连接 -> 120
  全连接 -> 84
  全连接 -> 10
```

आज सीएनएन की संरचना को कहा जाता है, अर्थात्卷积与下采样交换, अंतिम अगले छोटे वर्ग के शीर्षक, मूल रूप से बढ़ते स्तरों की संख्या है, विस्तारित मार्ग और सक्रियण फ़ंक्शन के बाद के सुधार के लिए LeNet है।

### AlexNet(2012

तीन परिवर्तनों ने इमेजनेट के साथ मिलकर सफलता हासिल की:

1. उपयोग**修正线性单元（Rectified Linear Unit，ReLU）**替代梯度不再消失, प्रशिक्षण加速六倍
2. में कुल कनेक्शन में उपयोग**随机失活（Dropout）**                                                                                                                                                                                                                                                              
3. **深度和宽度**❖ पाँच गुच्छा स्तर ❖ तीन पूर्ण कनेक्शन स्तर ❖ 6,000,000 पैरामीटर, मॉडल को दो GPU में विभाजित किया गया है ❖

论文图 2 仍将 GPU 分成两条并行流―― यह并行 हार्डवेयर प्रतिबंधित के तहत प्रतिक्रिया उपाय है, और नहीं संरचनात्मक洞见, लेकिन ऊपर तीन विचार अभी भी आपके द्वारा उपयोग किए जाने वाले प्रत्येक मॉडल में मौजूद हैं――

### VGG(2014)

VGG ने पूछा कि अगर केवल 3x3 卷积 के साथ, लगातार गहरे नेटवर्क में वृद्धि होती है, तो क्या होता है?

```
堆叠：   卷积 3x3 -> 卷积 3x3 -> 池化 2x2
重复：   16 或 19 个卷积层
```

दो 3x3 卷积 एक 5x5 卷积观察 समान 5x5 输入区域, लेकिन参数 कम है$2 \cdot 9 \cdot C^2 = 18C^2$के लिए$25 \cdot C^2$), मध्य में एक और भी है ReLU──VGG इस अवलोकन को पूर्ण संरचना के रूप में विकसित करेगा── केवल एक मॉड्यूल के सरल डिजाइन को दोहराकर, इसे बाद की संरचना का संदर्भ बना देगा──

代价是1.38 अरब参数, प्रशिक्षण धीमा,推理开销高,

### आरंभ (२०१४,同年)

                                                                                                                                                                                                                                                              

```mermaid
flowchart LR
    IN["输入特征图"] --> A["1x1 卷积"]
    IN --> B["3x3 卷积"]
    IN --> C["5x5 卷积"]
    IN --> D["3x3 最大池化"]
    A --> CAT["沿通道轴<br/>拼接"]
    B --> CAT
    C --> CAT
    D --> CAT
    CAT --> OUT["下一模块"]

    style IN fill:#dbeafe,stroke:#2563eb
    style CAT fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

विभिन्न शाखाओं में एक-एक मिश्रित मार्ग, तीन-तीन स्थानिक संरचनाओं को पकड़ने, पांच-पांच बड़ी संरचनाओं को पकड़ने, इकाइयों को समतल करने और स्थिर करने के लिए सुविधाएँ प्रदान करती हैं।

### 退化问题 (भ्रष्टाचार समस्या)

2015 तक, वीजीजी-19 能工作, वीजीजी-32 却不行──深度原本应有帮助,但超过20层后,训练和测试损失都变化── यह अति अनुकूलन नहीं है, बल्कि प्रत्येक स्तर के दौरान गुणांक में वृद्धि के कारण अनुकूलक उपयोगिता भार नहीं पा सकता है──

```
普通深层网络：
  y = f_L( f_{L-1}( ... f_1(x) ... ) )

相对于早期层的梯度：
  dL/dW_1 = dL/dy * df_L/df_{L-1} * ... * df_2/df_1 * df_1/dW_1

每个相乘项的量级大致为（权重量级）*（激活增益）。
当增益 < 1 时，堆叠 100 项后，梯度实际上就变为零。
```

VGG 19 स्तरों पर काम कर सकता है, क्योंकि उसी अवधि में प्रकाशित बैच को सामान्यीकरण (BATCH NORMALIZATION,BN) सक्रियण मूल्य को उचित पैमाने पर बनाए रखता है।

### ResNet(2015)

उन्होंने एक बदलाव का प्रस्ताव रखा, इन समस्याओं का समाधान कियाः

```math
\begin{aligned}
\text{standard block:} \quad & y = F(x) \\
\text{residual block:} \quad & y = F(x) + x
\end{aligned}
```

`+ x`मतलब यह स्तर हमेशा से ही पारित किया जा सकता है ।`F(x)`变为零来选择什么都不做――现在,1,000层ResNet 最差也不会比单层网络更差,因为每个额外模块都有一个简单的退出路径――有这个保证,优化器就能让每个模块都发挥*一点*作用;这个作用叠加了100次,就达到最佳水平――

```mermaid
flowchart LR
    X["输入 x"] --> F["F(x)<br/>卷积 + BN + ReLU<br/>卷积 + BN"]
    X -.->|恒等跳跃连接| PLUS(["+"])
    F --> PLUS
    PLUS --> RELU["ReLU"]
    RELU --> OUT["y"]

    style X fill:#dbeafe,stroke:#2563eb
    style PLUS fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

两种模块变体随处可见:

- **基本模块（BasicBlock）**(ResNet-18、ResNet-34): दो 3x3 卷积, कूदने के लिए कनेक्ट跨越二者──
- **瓶颈模块（Bottleneck）**(ResNet-50、-101、-152):1x1 降维、3x3 中间处理、1x1 升维,跳跃连接跨越三者──通道数高时成本更低──

जब कूदने से कनेक्शन को पार पार करने की आवश्यकता होती है (stride=2)) तब,恒等 मार्ग को 1x1 卷积替换,以匹配形──

### शेष差为何不仅影响视觉 (क्यों अवशिष्ट दृष्टि से परे मायने रखते हैं)

यह विचार वास्तव में केवल छवि वर्गीकरण के बारे में नहीं है, बल्कि गहरे स्तर के नेटवर्क को एक विश्वसनीय, विस्तार योग्य इंजीनियरिंग उपकरण में बदलना है। अगला चरण आप पढ़ेंगे कि प्रत्येक ट्रांसफार्मर, प्रत्येक मॉड्यूल पूरी तरह से एक ही कूद कनेक्शन का उपयोग करता है।

```figure
pooling
```

## 动手实现(यह निर्माण)

### 第 1 步:LeNet-5(चरण 1:LeNet-5)

एक सरल और मूल डिजाइन के प्रति सच्ची लीनटःtanh 激活、平均池化── एकमात्र आधुनिक समायोजन, नीचे उपयोग में है `nn.CrossEntropyLoss`, और मूल उच्च कनेक्शन नहीं है

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class LeNet5(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.conv1 = nn.Conv2d(1, 6, kernel_size=5)
        self.conv2 = nn.Conv2d(6, 16, kernel_size=5)
        self.pool = nn.AvgPool2d(2)
        self.fc1 = nn.Linear(16 * 5 * 5, 120)
        self.fc2 = nn.Linear(120, 84)
        self.fc3 = nn.Linear(84, num_classes)

    def forward(self, x):
        x = self.pool(torch.tanh(self.conv1(x)))
        x = self.pool(torch.tanh(self.conv2(x)))
        x = torch.flatten(x, 1)
        x = torch.tanh(self.fc1(x))
        x = torch.tanh(self.fc2(x))
        return self.fc3(x)

net = LeNet5()
x = torch.randn(1, 1, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

预期输出:`output: torch.Size([1, 10])``params: 61,706` यह आधुनिक विज़ुअरी के पूर्ण डिजिटल वर्गीकरण का उद्घाटन है

### 第 2 步:VGG 模块(चरण 2: एक VGG ब्लॉक)

एक पुनः प्रयोज्य मॉड्यूलः दो 3x3 卷积、ReLU、批归归归归归归归归归归归最大池归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
class VGGBlock(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, padding=1)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, padding=1)
        self.bn2 = nn.BatchNorm2d(out_c)
        self.pool = nn.MaxPool2d(2)

    def forward(self, x):
        x = F.relu(self.bn1(self.conv1(x)))
        x = F.relu(self.bn2(self.conv2(x)))
        return self.pool(x)

class MiniVGG(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stack = nn.Sequential(
            VGGBlock(3, 32),
            VGGBlock(32, 64),
            VGGBlock(64, 128),
        )
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(128, num_classes),
        )

    def forward(self, x):
        return self.head(self.stack(x))

net = MiniVGG()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

CIFAR आकार के इनपुट के लिए तीन VGG मॉड्यूल का उपयोग करना, पुनः अनुकूलन इकाइयों और एक लाइनर परत, लगभग 290,000 पैरामीटर, CIFAR-10 को संसाधित करने के लिए पर्याप्त है।

### 第 3 步:ResNet 基本模块(चरण 3: एक ResNet BasicBlock)

रेसनेट-18 और रेसनेट-34 के कोर कंस्ट्रक्शन मॉड्यूल

```python
class BasicBlock(nn.Module):
    def __init__(self, in_c, out_c, stride=1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_c, out_c, kernel_size=3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(out_c)
        self.conv2 = nn.Conv2d(out_c, out_c, kernel_size=3, stride=1, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(out_c)
        if stride != 1 or in_c != out_c:
            self.shortcut = nn.Sequential(
                nn.Conv2d(in_c, out_c, kernel_size=1, stride=stride, bias=False),
                nn.BatchNorm2d(out_c),
            )
        else:
            self.shortcut = nn.Identity()

    def forward(self, x):
        out = F.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        out = out + self.shortcut(x)
        return F.relu(out)
```

卷积层 सेटिंग `bias=False`यह एकीकरण के अनुकूल है: बीएन के बीटा पैरामीटर पहले ही विकृत हैं, अतिरिक्त भंडारण वॉल्यूम विकृत केवल व्यर्थ पैरामीटर हैं।`shortcut`केवल चरणों में परिवर्तन या मार्गों की संख्या में परिवर्तन के लिए वास्तविक मात्रा की आवश्यकता होती है, अन्यथा कोई परिवर्तन का कोई परिवर्तन नहीं होता है।

### 第 4 步:小型 ResNet(चरण 4: एक छोटा ResNet)

堆叠四组 BasicBlock, get能处理 CIFAR आकार输入的ResNet

```python
class TinyResNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1, bias=False),
            nn.BatchNorm2d(32),
            nn.ReLU(inplace=True),
        )
        self.layer1 = self._make_group(32, 32, num_blocks=2, stride=1)
        self.layer2 = self._make_group(32, 64, num_blocks=2, stride=2)
        self.layer3 = self._make_group(64, 128, num_blocks=2, stride=2)
        self.layer4 = self._make_group(128, 256, num_blocks=2, stride=2)
        self.head = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(256, num_classes),
        )

    def _make_group(self, in_c, out_c, num_blocks, stride):
        blocks = [BasicBlock(in_c, out_c, stride=stride)]
        for _ in range(num_blocks - 1):
            blocks.append(BasicBlock(out_c, out_c, stride=1))
        return nn.Sequential(*blocks)

    def forward(self, x):
        x = self.stem(x)
        x = self.layer1(x)
        x = self.layer2(x)
        x = self.layer3(x)
        x = self.layer4(x)
        return self.head(x)

net = TinyResNet()
x = torch.randn(1, 3, 32, 32)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

चार-आयामी, प्रत्येक-आयामी दो-आयामी। दूसरा-तीन-चार-आयामी, प्रत्येक-आयामी में दो-आयामी, लगभग 280 मिलियन पैरामीटर होंगे। यह सीधे रेसनेट-152 के मानक ढांचे तक विस्तारित हो सकता है।

### 第5 步:参数与特征效率 की तुलना करें (चरण 5: पैरामीटर-टू-फ़ेचर दक्षता की तुलना करें)

让同样输入通过三个网络,比较参数――

```python
def summary(name, net, x):
    y = net(x)
    params = sum(p.numel() for p in net.parameters())
    print(f"{name:12s}  input {tuple(x.shape)} -> output {tuple(y.shape)}  params {params:>10,}")

x = torch.randn(1, 3, 32, 32)
summary("LeNet5",     LeNet5(),       torch.randn(1, 1, 32, 32))
summary("MiniVGG",    MiniVGG(),      x)
summary("TinyResNet", TinyResNet(),   x)
```

तीन मॉडल, तीन समय, तीन पैरामीटर संख्यात्मक स्तर, प्रशिक्षण के कुछ चरणों के बाद, CIFAR-10 सटीकता दर लगभग हैः

## 实际应用(इसे उपयोग करें)

`torchvision.models`提供上述所有模型的预训练版本──不同家族使用相同调用签名, यही骨干网络抽象的意义──

```python
from torchvision.models import resnet18, ResNet18_Weights, vgg16, VGG16_Weights

r18 = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
r18.eval()

print(f"ResNet-18 params: {sum(p.numel() for p in r18.parameters()):,}")
print(r18.layer1[0])
print()

v16 = vgg16(weights=VGG16_Weights.IMAGENET1K_V1)
v16.eval()
print(f"VGG-16   params: {sum(p.numel() for p in v16.parameters()):,}")
```

ResNet-18 में 1,170 मिलियन पैरामीटर हैं, VGG-16 में 1.38 बिलियन हैं, दोनों की ImageNet 首选准确率 (Top-1 सटीकता) तुलनात्मक रूप से करीब है,分别为 69.8% 和 71.6%──残差连接带来了12 गुना पैरामीटर दक्षता में सुधार── इस प्रकार, ResNet 变体2016 से लेकर 2021 तक ViT पर हावी रहा, और गणना में सीमित वास्तविक तैनाती में भी हावी रहा──

迁移学习 (परिवहन सीखने) का ढाँचा हमेशा एक ही होता हैः

```python
for p in r18.parameters():
    p.requires_grad = False
r18.fc = nn.Linear(r18.fc.in_features, 10)
```

केवल तीन पंक्तियों की आवश्यकता है, आप एक दसवीं कक्षा CIFAR वर्गीकरण मशीन प्राप्त कर रहे हैं, छविनेट प्रशिक्षण में शामिल किया गया है जो परिवर्तन किया गया है।

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-backbone-selector.md`: कार्य के अनुसार, डेटा संग्रह आकार और गणना बजट चयन अनुपालन CNN परिवार (LeNet/VGG/ResNet/MobileNet/ConvNeXt) के सुझाव शब्द।
- `outputs/skill-residual-block-reviewer.md`:读取 PyTorch 模块,标记跳跃连接错误的技能,包括步幅变化时缺少捷径分支、捷径激活顺序,以及 BN相对加法的位置──

## 练习(अनुশীলन)

1. **（简单）**手工逐层计算 `TinyResNet` के साथ`sum(p.numel() for p in net.parameters())`तुलना करें। अधिकांश घटक बजट वॉल्यूम में खर्च किया जाता है।
2. **（中等）**实现瓶模块(1x1 -> 3x3 -> 1x1,带跳连接), इसका उपयोग CIFAR के ResNet-50 风格网络──与 के लिए बनाया गया है।`TinyResNet`तुलना करें
3. **（困难）**से `BasicBlock`मध्य स्थानांतरण कूद कनेक्शन, CIFAR-10 में ऊपर से अलग प्रशिक्षण 34 模块 के 普通网络 और 34 模块 के ResNet, प्रत्येक प्रशिक्षण 10 个轮次――绘制 दो प्रशिक्षण हानि轮轮随着变化的曲线――复现 He 等人图 1 के परिणाम: साधारण गहरे स्तर के नेटवर्क प्राप्त नुकसान का मुकाबला करने के लिए निम्न स्तर के नेटवर्क से अधिक है――

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 骨干网络（Backbone） | “模型” | 产生特征图并将其送入任务头的卷积模块堆叠 |
| 残差连接（Residual connection） | “跳跃连接” | `y = F(x) + x`；让优化器通过将 F 设为零学到恒等映射，使任意深度可以训练 |
| 基本模块（BasicBlock） | “两个 3x3 卷积加跳跃连接” | ResNet-18/34 的模块：卷积、BN、ReLU、卷积、BN、相加、ReLU |
| 瓶颈模块（Bottleneck） | “1x1 降维、3x3、1x1 升维” | ResNet-50/101/152 的模块；3x3 在较窄通道上运行，因此通道数高时成本低 |
| 退化问题（Degradation problem） | “越深越差” | 超过约 20 个普通卷积层后，训练与测试误差都增大；靠残差连接而非更多数据解决 |
| 输入干层（Stem） | “第一层” | 将三通道输入转换为基础特征宽度的初始卷积；ImageNet 通常用 7x7、步幅 2，CIFAR 用 3x3、步幅 1 |
| 任务头（Head） | “分类器” | 最后一个骨干模块之后的层：自适应池化、展平、一个或多个线性层 |
| 迁移学习（Transfer learning） | “预训练权重” | 加载在 ImageNet 上训练的骨干网络，只针对当前任务微调任务头 |

## 延伸阅读( आगे पढ़ना)

- [用于图像识别的深度残差学习（He 等，2015）](https://arxiv.org/abs/1512.03385):ResNet 论文,每张图都值得研究
- [极深卷积网络（Simonyan 与 Zisserman，2014）](https://arxiv.org/abs/1409.1556):VGG 论文, अभी भी समझ में है क्यों 3x3 का उपयोग करने के लिए सबसे अच्छा संदर्भ
- [使用深度 CNN 进行 ImageNet 分类（Krizhevsky 等，2012）](https://papers.nips.cc/paper_files/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html):अलेक्सनेट,终结手工特征时代的论文
- [用卷积走向更深网络（Szegedy 等，2014）](https://arxiv.org/abs/1409.4842):उत्पत्ति v1, जिनमें से并行波器思想 अभी भी दिखाई दे रहा है विजन ट्रांसफार्मर में
