# 迁移学习与微调(प्रसारण शिक्षण और ठीक से ट्यूनिंग)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物体部件── स्वयं को प्रशिक्षित करने से पहले, इन विशेषताओं को पहले उधार लेना चाहिए──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 区分特征提取与微调, डाटासेट के आकार, क्षेत्र दूरी और गणना बजट के आधार पर उपयुक्त विधि चुनें
- लोड पूर्व प्रशिक्षण骨干网络、 प्रतिस्थापन वर्ग प्रमुख, उपयोग नहीं 20 行 कोड केवल प्रशिक्षण कार्य प्रमुख, प्राप्त करने के लिए उपलब्ध आधार लाइन
- प्रयोग भिन्नता केमिकल सीखाई दर चरणबद्ध रूप से विघटन, प्रारंभिक सामान्य विशेषता के अद्यतन को बाद के कार्यकाल के कार्य विशेष विशेषता से छोटा बनाता है
- 诊断三类常见问题:解模块学习率过高导致特征漂移,小数据集上BN 统计量崩,以及灾难性遗忘

## 问题(प्रश्न)

ImageNet पर प्रशिक्षण ResNet-50  2,000 GPU 小时的需要── बहुत कम टीमें प्रत्येक वितरण कार्य के लिए इस बजट में निवेश कर सकती हैं── लगभग सभी टीमें वास्तविक वितरण में, पूर्व-प्रशिक्षित骨干 नेटवर्क हैं, साथ ही कुछ सौ या हजारों कार्यों के साथ विशेष छवि प्रशिक्षण के नए कार्य शीर्षक──

यह एक छोटा रास्ता नहीं है। ImageNet पर प्रशिक्षित किसी भी सीएनएन, इसके पहले खंड के मॉड्यूल को सीखने के लिए एक एजिंग और Gabor के समान 波器 बनाया गया है। इसके बाद के कुछ मॉड्यूल सीखने के लिए एक सरल पैटर्न के साथ एक सरल पैटर्न, मध्य मॉड्यूल सीखने के लिए वस्तुओं के घटकों, अंतिम मॉड्यूल सीखने के लिए धीरे-धीरे ImageNet 1,000 श्रेणियों के संयोजन के करीब आते हैं। इस स्तर की संरचना का पहला 90% लगभग मूल रूप से चिकित्सा छवि, औद्योगिक परीक्षण, उपग्रह डेटा और अन्य दृश्य कार्यों में स्थानांतरित हो सकता है, क्योंकि प्राकृतिक क्षेत्र के किनारे और टेक्सटाइल की सीमाएं सीमित हैं। अंतिम 10% वर्ग केवल आपके वास्तविक प्रशिक्षण का हिस्सा हैं।

सही में स्थानांतरण के दौरान तीन प्रकार की त्रुटियां आपकी प्रतीक्षा कर रही हैंः सीखने की दर बहुत अधिक पूर्व-प्रशिक्षण लक्षणों को नष्ट कर देती है, बहुत अधिक मॉडल को पर्याप्त जानकारी प्राप्त करने में असमर्थ बनाती है, साथ ही बैचनॉर्म के संचालन की सांख्यिकी को एक नेटवर्क के शेष भाग के लिए एक छोटे से डेटा संग्रह की ओर मोड़ती है जो कभी नहीं सीखा गया है।

## 概念(कन्सेप्ट)

### विशेषताएं और सूक्ष्म विन्यास के बीच अंतर

 दो प्रकार के प्रशिक्षण, आपके पूर्व प्रशिक्षण लक्षणों में विश्वास की डिग्री और आपके हाथ में डेटा की मात्रा पर निर्भर करते हैं

```mermaid
flowchart TB
    subgraph FE["特征提取：骨干冻结"]
        FE1["预训练骨干<br/>（无梯度）"] --> FE2["新任务头<br/>（参与训练）"]
    end
    subgraph FT["微调：端到端"]
        FT1["预训练骨干<br/>（极小学习率）"] --> FT2["新任务头<br/>（正常学习率）"]
    end

    style FE1 fill:#e5e7eb,stroke:#6b7280
    style FE2 fill:#dcfce7,stroke:#16a34a
    style FT1 fill:#fef3c7,stroke:#d97706
    style FT2 fill:#dcfce7,stroke:#16a34a
```

经验规则:

| 数据集规模 | 领域距离 | 配方 |
|--------------|-----------------|--------|
| < 1 千张图像 | 接近 ImageNet | 冻结骨干，仅训练任务头 |
| 1 千至 1 万 | 近 | 冻结前 2–3 个阶段，微调其余部分 |
| 1 万至 10 万 | 任意 | 使用差异化学习率端到端微调 |
| 10 万以上 | 远 | 微调全部参数；若领域足够远，考虑从零训练 |

 निकट छविनेट大致指包含物体内容的自然RGB 照片──医学 CT 扫描、俯视卫星图像和微图像属于远领域: विशेषताएं अभी भी सहायक हैं, लेकिन अधिक स्तरों को अनुकूलित करने की आवश्यकता है──

### 结为何有效(क्यों फ्रीज काम करता है पर सभी)

सीएनएन द्वारा सीखा गया इमेजनेट विशेषताएं 1,000 श्रेणियों के डिजाइन के लिए विशेष नहीं हैं, बल्कि प्राकृतिक छवि की सांख्यिकीय विशेषताओं पर ध्यान केंद्रित करती हैंः विशिष्ट दिशा के किनारे, बनावट, तुलनात्मक पैटर्न और बुनियादी आकार। ये सांख्यिकीय विशेषताएं लगभग सभी दृश्य क्षेत्रों में बहुत स्थिर हैं। इसलिए, इमेजनेट प्रशिक्षण मॉडल केवल एक नवीनता का आधार जोड़ता है।

### 差异化学习率 (भेदभावपूर्ण सीखने की दर)

解时, प्रारंभिक स्तर应比后期层训练慢一些―― प्रारंभिक स्तर编码是需要保留的通用特征,后期层编码是需要大幅调整的任务专用结构――

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

PyTorch में, यह केवल अनुकूलक के पैरामीटर सूची को प्रसारित करता है।

### BatchNorm 问题(BatchNorm समस्या)

बीएन 层保存在图像网上计算的 `running_mean`和 `running_var`缓冲区── यदि कार्य के पिक्सेल वितरण में अंतर है, जैसे प्रकाश照,传感器 या रंग अंतरिक्ष में अंतर, तो ये缓冲区 गलत है── प्राथमिकता क्रम में तीन विकल्प हैंः

1. **让 BN 保持训练模式进行微调。**BN अन्य भागों के साथ मिलकर अद्यतन संचालन आंकड़ा-आकारों में योगदान देता है।
2. **将 BN 冻结在评估模式。**保存 ImageNet 统计量, केवल प्रशिक्षण权重── जब डेटा集小到 BN 移动平均会产生噪音, यह सही विकल्प──
3. **用组归一化（GroupNorm）替换 BN。**完全消除移动平均问题──常用于每张GPU 批次很小的检测和分割骨干网络──

处理错误会使准确率下降 515%

### 任务头设计 (हेड डिजाइन)

वर्ग प्रमुख 13 个线性层和可选的随机失活组成── प्रत्येक टॉर्चvision 骨干都带有可替代的默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

छोटे डेटा संग्रह के लिए, एक लाइनर स्तर आमतौर पर पर्याप्त है। जब कार्य वितरण और骨干 प्रशिक्षण अंतर से अधिक दूर तक वितरण होता है, तो छिपे हुए स्तरों को बढ़ाने में मदद मिलेगी।

### 逐层学习率衰减 (परत-बुद्धिमान LR गिरावट)

现代微调 (BeiT, DINOv2, ViT-B) का उपयोग एक प्रकार का अधिक समतल भिन्नता केमिकल शिपिंग दरों में किया जाता है।

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

जब क्षय = 0.75 ≈ L = 12  ट्रांसफार्मर 模块时, प्रथम模块 का सीखने की दर `0.75^11 ≈ 0.04x` यह ट्रांसफार्मर 微调比CNN更重要;CNN आमतौर पर चरणों के अनुसार विभाजन सेटअप सीखने की दर काफी है

### 评估什么(क्या मूल्यांकन करना है)

迁移学习 needs to follow two from zero training when not recorded values: 迁移学习 के लिए दो शून्य से शून्य प्रशिक्षण के दौरान दर्ज किए जाने वाले मानों का पालन करना आवश्यक है।

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**: 骨干结时任务头的准确率──这是下限──
- **微调后准确率（Fine-tuned accuracy）**: एक ही मॉडल के अंत से अंत तक प्रशिक्षण के बाद की सटीकता दर― यह ऊपरी सीमा है―

यदि निम्न में केवल पूर्व प्रशिक्षण लक्षणों का उपयोग करने के परिणामों से कम है, तो अध्ययन दर या बीएन में त्रुटि है।

```figure
transfer-learning
```

## 动手实现(यह निर्माण)

### 第 1 步:加载并检查预训练骨干(चरण 1: पूर्व-प्रशिक्षित रीढ़ की हड्डी लोड करें और इसे निरीक्षण करें)

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

backbone = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
print(backbone)
print()
print("classifier head:", backbone.fc)
print("feature dim:", backbone.fc.in_features)
```

`ResNet18`वहाँ चार चरणों है`layer1..layer4`), अन्य इनपुट और `fc`任务头―― प्रत्येक मशाल विजन 分类骨干 में एक समान संरचना है――

### 第 2 步:特征提取,结全部参数并替换任务头(चरण 2: सुविधा निकासी  सब कुछ जमे हुए, सिर की जगह)

```python
def make_feature_extractor(num_classes=10):
    model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    for p in model.parameters():
        p.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model

model = make_feature_extractor(num_classes=10)
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
frozen = sum(p.numel() for p in model.parameters() if not p.requires_grad)
print(f"trainable: {trainable:>10,}")
print(f"frozen:    {frozen:>10,}")
```

 केवल `model.fc`प्रशिक्षण, अस्थि है 结的特征提取器

### 第3 步:差异化微调 (चरण 3: भेदभावपूर्ण सूक्ष्म समायोजन)

构建具有阶段专业学习率 के घटक के उपकरण फ़ंक्शन──

```python
def discriminative_param_groups(model, base_lr=1e-3, decay=0.3):
    stages = [
        ["conv1", "bn1"],
        ["layer1"],
        ["layer2"],
        ["layer3"],
        ["layer4"],
        ["fc"],
    ]
    groups = []
    for i, names in enumerate(stages):
        lr = base_lr * (decay ** (len(stages) - 1 - i))
        params = [p for n, p in model.named_parameters()
                  if any(n.startswith(k) for k in names)]
        if params:
            groups.append({"params": params, "lr": lr, "name": "_".join(names)})
    return groups

model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 10)
for p in model.parameters():
    p.requires_grad = True

groups = discriminative_param_groups(model)
for g in groups:
    print(f"{g['name']:>10s}  lr={g['lr']:.2e}  params={sum(p.numel() for p in g['params']):>8,}")
```

`decay=0.3`प्रत्येक चरण की सीखने की दर निम्न चरण के 30% है।`fc`उपयोग `base_lr`,`layer4`उपयोग `0.3 * base_lr`,`conv1`उपयोग `0.3^5 * base_lr ≈ 0.00243 * base_lr`                                                                                                                                                                                                                                                              

### 第 4 步: बैचप्रक्रियाNorm(चरण 4: बैचप्रक्रियाNorm)

结 BN 运行统计量而不结其权重的辅助函数──

```python
def freeze_bn_stats(model):
    for m in model.modules():
        if isinstance(m, (nn.BatchNorm1d, nn.BatchNorm2d, nn.BatchNorm3d)):
            m.eval()
            for p in m.parameters():
                p.requires_grad = False
    return model
```

हर दौर शुरू होता है`model.train()`后调用它──`model.train()`सभी मॉड्यूल को प्रशिक्षण मोड में परिवर्तित किया जाएगा, यह फ़ंक्शन केवल बीएन परत के लिए उलट-विपरित परिवर्तित किया जाएगा।

### 第 5 步: न्यूनतम端到端微调循环(चरण 5: एक न्यूनतम अंत से अंत तक बारीक-ट्यूनिंग लूप)

```python
from torch.optim import SGD
from torch.utils.data import DataLoader
from torch.optim.lr_scheduler import CosineAnnealingLR
import torch.nn.functional as F

def fine_tune(model, train_loader, val_loader, device, epochs=5, base_lr=1e-3, freeze_bn=False):
    model = model.to(device)
    groups = discriminative_param_groups(model, base_lr=base_lr)
    optimizer = SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)

    for epoch in range(epochs):
        model.train()
        if freeze_bn:
            freeze_bn_stats(model)
        tr_loss, tr_correct, tr_total = 0.0, 0, 0
        for x, y in train_loader:
            x, y = x.to(device), y.to(device)
            logits = model(x)
            loss = F.cross_entropy(logits, y, label_smoothing=0.1)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            tr_loss += loss.item() * x.size(0)
            tr_total += x.size(0)
            tr_correct += (logits.argmax(-1) == y).sum().item()
        scheduler.step()

        model.eval()
        va_total, va_correct = 0, 0
        with torch.no_grad():
            for x, y in val_loader:
                x, y = x.to(device), y.to(device)
                pred = model(x).argmax(-1)
                va_total += x.size(0)
                va_correct += (pred == y).sum().item()
        print(f"epoch {epoch}  train {tr_loss/tr_total:.3f}/{tr_correct/tr_total:.3f}  "
              f"val {va_correct/va_total:.3f}")
    return model
```

CIFAR-10 में उपरोक्त प्रशिक्षण प्रशिक्षण के अनुसार पांच राउंड,`ResNet18-IMAGENET1K_V1`लगभग 70% से शून्य नमूना रैखिक खोज सटीकता दर में वृद्धि हुई है, लगभग 93% तक। यदि हमेशा कंकाल को छूना नहीं है, केवल प्रशिक्षण कार्य सिर, सटीकता दर लगभग 86% पर होगा।

### 第 6 步:逐步解(चरण 6: प्रगतिशील मुक्तिकरण)

आगे से, प्रत्येक चरण को एक चरण के समायोजन के तरीके से हल किया जाता है।

```python
def progressive_unfreeze_schedule(model):
    stages = ["layer4", "layer3", "layer2", "layer1"]
    yielded = set()

    def start():
        for p in model.parameters():
            p.requires_grad = False
        for p in model.fc.parameters():
            p.requires_grad = True

    def unfreeze(epoch):
        if epoch < len(stages):
            name = stages[epoch]
            yielded.add(name)
            for n, p in model.named_parameters():
                if n.startswith(name):
                    p.requires_grad = True
            return name
        return None

    return start, unfreeze
```

首个轮次前调用 एक बार `start()`, प्रत्येक दौर में शुरू करने के लिए समय`unfreeze(epoch)`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

## 实际应用(इसे उपयोग करें)

                                                                                                                                                                                                                                                              `torchvision.models`अतिरिक्त कोडः जब कोई समस्या है कि एक गुप्त सेटिंग का समाधान नहीं हो सकता है, तो उपरोक्त अधिक जटिल तंत्र महत्वपूर्ण है।

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

दो अन्य उत्पादन स्तरों का चयनः

- `timm` लगभग 800  पूर्व प्रशिक्षण दृश्य骨干, एक समान एपीआई का उपयोग करते हुए`timm.create_model("resnet50", pretrained=True, num_classes=10)`)― 模型库范围 के सूक्ष्म调度, आमतौर पर सभी इसका उपयोग करते हैं―
- ट्रांसफार्मर के लिए,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-fine-tune-planner.md`: डेटाबेस के आकार, क्षेत्र दूरी और गणना बजट के आधार पर, विशेषताओं के लिए चयनित टिप्पणियाँ,
- `outputs/skill-freeze-inspector.md`: निर्धारित करें PyTorch  मॉडल, रिपोर्ट करें कि कौन से पैरामीटर प्रशिक्षित किए जा सकते हैं, कौन से BatchNorm स्तर मूल्यांकन मोड में हैं, और अनुकूलक क्या वास्तव में प्रशिक्षित पैरामीटर प्राप्त करने के लिए कौशल है।

## 练习(अनुশীলन)

1. **（简单）**एक ही संश्लेषित CIFAR डेटा संग्रह पर,`ResNet18`分别作为线性探测器 (线性探测器) 和完整微调模型训练――并列报告两种准确率――解释什么样的差距说明特征迁移良好,什么样的差距说明迁移不好――
2. **（中等）**इसलिए मैं गलतियों को करने के लिए तैयार हूँ`base_lr = 1e-1`设在骨干阶段,而不是任务头―― प्रदर्शन प्रशिक्षण हानि विस्फोट, पुनः पारित `discriminative_param_groups`辅助函数恢复──记录每阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集,例如CheXpert-small、PatchCamelyon 或 HAM10000,比较三种方式:(a) ImageNet 预训结骨干加线性头;(b) ImageNet 预训后端到微调;(c) 零训报告各自准确率和计算成本──数据集达到多大时,从零训开始具有竞争力?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 特征提取（Feature extraction） | “冻结骨干，训练任务头” | 骨干参数冻结，只有新的分类头接收梯度 |
| 微调（Fine-tuning） | “端到端重训” | 全部参数可训练，学习率通常远低于从零训练 |
| 差异化学习率（Discriminative LR） | “早期层用小学习率” | 优化器参数组中，早期阶段学习率是后期阶段的一部分 |
| 逐层学习率衰减（Layer-wise LR decay） | “平滑的学习率梯度” | 各层学习率乘以 decay^(L - k)，常用于 Transformer 微调 |
| 灾难性遗忘（Catastrophic forgetting） | “模型忘了 ImageNet” | 学习率过高，在学到新任务信号之前就覆盖预训练特征 |
| BN 统计量漂移（BN statistics drift） | “运行均值错了” | BatchNorm 的 running_mean/var 在不同于当前任务的分布上计算，悄悄损害准确率 |
| 线性探测（Linear probe） | “冻结骨干加线性头” | 对预训练特征的评估，即冻结表征之上最佳线性分类器的准确率 |
| 灾难性崩溃（Catastrophic collapse） | “所有输入都预测成同一类” | 微调学习率高到在任务头梯度稳定前就破坏特征时发生 |

## 延伸阅读( आगे पढ़ना)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): विभिन्न स्तरीय गुणों को मापने के लिए स्थानांतरित करने योग्य
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146): अंतर रसायनिक सीखने की दर और चरणबद्ध रूप से हल करने के मूल ढांचे, विचार सीधे दृश्य में स्थानांतरित हो सकते हैं
- [timm 文档](https://huggingface.co/docs/timm)आधुनिक विजन की संरचना और उसके प्रशिक्षण समय में सटीक सूक्ष्म
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974): क्यों महत्वपूर्ण है, और कैसे सही रिपोर्टिंग
