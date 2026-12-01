# 语义分割:U-Net(समानात्मक विभाजन  U-Net)

> विभाजन प्रत्येक पिग्मेंल के लिए है। यू-नेट इस कार्य को प्राप्त करने के लिए नीचे से नमूना कोडर और ऊपर से नमूना कोडर को जोड़ देगा और दोनों के बीच कूदने के लिए कनेक्ट करेगा।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 区分语义分割、实例分割和全景分割, दिए गए प्रश्न के लिए सही कार्य का चयन
- PyTorch का उपयोग करके शून्य से U-Net का निर्माण करें, जिसमें कोडर मॉड्यूल, बोतल, रेंज रेंज रेंज डिलीटर्स और जंप कनेक्शन शामिल हैं
-                                                                                                                                                                                                                                                               
- 阅读按类IU与 Dice指标, निदान निम्न分源自小目标召回率、边界精度还是类不平衡

## 问题(प्रश्न)

प्रत्येक छवि को एक टैग आउटपुट करें, प्रत्येक छवि को कुछ फ़ोल्डरों से बाहर निकालें, प्रत्येक छवि को एक टैग आउटपुट करें।`H x W`                                                                                                                                                                                                                                                              `H x W`(语义分割) या `H x W x N_instances`(实例分割) ⋅ प्रति张图像需要数百万次预测,而不是一次──

इस संरचना ने लगभग सभी गहन पूर्वानुमानात्मक दृश्य उत्पादों को विभाजित कियाः चिकित्सा छवि में कैंसर छिपा हुआ, स्वचालित रूप से ड्राइविंग में सड़क, सड़क और बाधाएं, उपग्रह छवि में निर्माण रेंज और खेत की सीमा, दस्तावेज विश्लेषण में लेआउट क्षेत्र, और मशीनों में पकड़ योग्य क्षेत्र। ये कार्य केवल वस्तुओं को एक फ्रेम में आकर्षित करने पर निर्भर नहीं कर सकते हैं, बल्कि सटीक रेंज की आवश्यकता है।

架构问题说起来简单,解决起来不简单:网络必须同时看到图像的全局上下文,即是什么场景,以及局部像素细节,即哪个像素是车道,哪个是人道.

## 概念(कन्सेप्ट)

### 语义、实例与全景分割(सिमेटिक बनाम इंस्टेंट बनाम पैनप्टिक)

```mermaid
flowchart LR
    IN["输入图像"] --> SEM["语义分割<br/>（像素 → 类别）"]
    IN --> INS["实例分割<br/>（像素 → 物体 ID，<br/>仅前景类别）"]
    IN --> PAN["全景分割<br/>（每个像素 → 类别 + ID）"]

    style SEM fill:#dbeafe,stroke:#2563eb
    style INS fill:#fef3c7,stroke:#d97706
    style PAN fill:#dcfce7,stroke:#16a34a
```

- **语义分割（Semantic segmentation）**यह सड़क है, यह कार है। दो आस-पास के वाहन एक साथ आए।
- **实例分割（Instance segmentation）**यह चित्र 3 नंबर के वाहन का है, यह चित्र 5 नंबर के वाहन का है।
- **全景分割（Panoptic segmentation）**统一二者: प्रत्येक चित्र में एक श्रेणी का लेबल होता है, प्रत्येक उदाहरण में एक एकल आईडी होती है, पृष्ठभूमि क्षेत्र और बहुवचन वस्तुओं को विभाजित किया जाता है।

本课讲语义分割,下一课 मास्क आर-सीएनएन 讲实例分割──

### यू-नेट की संरचना (यू-नेट का आकार)

```mermaid
flowchart LR
    subgraph ENC["编码器（收缩）"]
        E1["64<br/>H x W"] --> E2["128<br/>H/2 x W/2"]
        E2 --> E3["256<br/>H/4 x W/4"]
        E3 --> E4["512<br/>H/8 x W/8"]
    end
    subgraph BOT["瓶颈"]
        B1["1024<br/>H/16 x W/16"]
    end
    subgraph DEC["解码器（扩张）"]
        D4["512<br/>H/8 x W/8"] --> D3["256<br/>H/4 x W/4"]
        D3 --> D2["128<br/>H/2 x W/2"]
        D2 --> D1["64<br/>H x W"]
    end
    E4 --> B1 --> D4
    E1 -. 跳跃连接 .-> D1
    E2 -. 跳跃连接 .-> D2
    E3 -. 跳跃连接 .-> D3
    E4 -. 跳跃连接 .-> D4
    D1 --> OUT["1x1 卷积<br/>类别"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style BOT fill:#fef3c7,stroke:#d97706
    style DEC fill:#dcfce7,stroke:#16a34a
```

编码器四次将空间分辨率减半,并将通道数翻倍――解码器反向操作:四次将空间分辨率翻倍,并将通道数减半――跳跃连接在每个分辨率上,将应对编码器特征与解码器特征拼拼──最后的1x1卷积在完整分辨率下完成`64 -> num_classes`映射──

跳跃连接不可缺, यह इसलिए है क्योंकि कूटकर्ता पिग्ज़िन स्तर की भविष्यवाणी का उत्पादन करने का प्रयास करता है, इस समय केवल बहुत छोटे लक्षण चित्रों को देखा गया है। 跳跃连接 नहीं है, यह सीमा को सटीक रूप से निर्धारित नहीं कर सकता है, क्योंकि ये जानकारी कूटकर्ता में संपीड़ित हो गई है। 跳跃连接 ने कूटकर्ता के तहत नमूना प्रक्रिया में गणना की गई उच्च-रिज़ॉल्यूशन लक्षण चित्रों को कूटकर्ता को सौंप दिया है।

### 转置卷积与双线性上采样 (परिवर्तित बनाम द्विआधारी ऊपर नमूना)

解码器 को अंतरिक्ष आयाम का विस्तार करना होगा, दो प्रकार के विकल्प हैंः

- **转置卷积（Transposed convolution）**(`nn.ConvTranspose2d`): सीखने योग्य उपरोक्त उदाहरण, प्रारंभिक यू-नेट 默认方案── यदि कुल परिमाण को पूरी तरह से अलग नहीं किया जा सकता है, तो एक नक्कली छवि उत्पन्न हो सकती है।
- **双线性上采样加 3x3 卷积（Bilinear upsample + 3x3 conv）**पहले चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और फिर से चित्रण, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और आधुनिक, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और, और

实际系统中有两者. 首次构建 U-Net 时,双线性更稳定.

### 像素网格上交叉(पिक्सेल ग्रिड पर पार-एंट्रोपी)

 के लिए $C$类语义分割,模型输出为 `(N, C, H, W)`, लक्ष्य के लिए कुल श्रेणी आईडी के लिए `(N, H, W)`交叉与分类时相同, केवल प्रत्येक स्थान पर लागू किया जाता हैः

```math
\text{Loss} = \mathop{\mathrm{mean}}\limits_{(n, h, w)} \left[ -\log\left( \mathop{\mathrm{softmax}}(\text{logits}[n, :, h, w])[\text{target}[n, h, w]] \right) \right]
```

पिटॉर्च की `F.cross_entropy`मूल जीवन इस आकार का समर्थन करता है, कोई पुनर्संरचना की आवश्यकता नहीं है

### Dice 损失及其必要性(Dice loss और आपको इसकी आवश्यकता क्यों है)

交叉平等对待每一个图像――当某类占占据绝大多数画面时, यह उपयुक्त नहीं है, उदाहरण के लिए, चिकित्सा छवि में 99% 背景、1% 瘤──网络只要处处处预测背景就能达到 99% 精确率,但无用──

Dice  हानि प्रत्यक्ष अनुकूलन पूर्वानुमान छिपाव और वास्तविक छिपाव के ओवरलैप, इस समस्या का समाधानः

```math
\begin{aligned}
\mathop{\mathrm{Dice}}(p, y) &= \frac{2 \sum (p \cdot y)}{\sum p + \sum y + \epsilon} \\
\text{Dice}_{\text{loss}} &= 1 - \text{Dice}
\end{aligned}
```

उनमें से `p`概率图`y`                                                                                                                                                                                                                                                              

实践中使用**组合损失（Combined loss）**:

```math
L = L_{\text{cross\_entropy}} + \lambda \cdot L_{\text{dice}} \qquad (\lambda \approx 1)
```

交叉 प्रशिक्षण के शुरुआती चरणों में स्थिरता प्रदान करते हैं, यह 让训练后期专注于真正匹配掩码形状―― यह संयोजन चिकित्सा रूप से एक आदर्श कार्यक्रम है, जो किसी भी प्रकार के असंतुलित डेटासेट पर बहुत मुश्किल से पार किया जाता है।

### 评估指标(मूल्यांकन माप)

- **像素准确率（Pixel accuracy）**: पूर्वानुमान सही विज़ुअल प्रतिशत, गणना सस्ती है। लेकिन असंतुलित डेटा पर विफलता, कारण वर्ग सटीकता दर के समान है।
- **逐类别交并比（IoU per class）**: विभिन्न प्रकार के कवरों के लिए औसत प्राप्ति के अनुसार, वर्गों के अनुसार।
- **Dice，像素上的 F1**:与IoU 类似,$\text{Dice} = 2 \cdot \text{IoU} / (1 + \text{IoU})$医学成像更常用 Dice, स्वयंचलित वाहन चालक समुदाय更常用 IoU,二者单调相关──
- **边界 F1（Boundary F1）**: पूर्वानुमान सीमा और वास्तविक सीमा के निकटता की माप, यहां तक कि छोटे परिचालन भी जुर्माना होगा।

                                                                                                                                                                                                                                                              

### 输入分辨率取舍(इनपुट रिज़ॉल्यूशन ट्रेड ऑफ)

यू-नेट कोडिंग मशीन चार बार रिज़ॉल्यूशन को आधा कर देगा, इसलिए केवल जब इनपुट आकार 16 整除 किया जा सकता है, तब ही कूदने के लिए कनेक्ट करने के लिए सटीक रूप से तैयार हो जाएगा; अन्य आकारों को भरने या ऊपर से नमूना मॉड्यूलों में समायोजित करने की आवश्यकता है।`H * W * C_max`增长;1024x1024 输入配 1024 瓶通道时,仅前向传播就占用数 GB 显存

两种标准应对方式:
1. एक दूसरे पर ढकने वाले 256×256 图块 को पुनः सम्मिलित करके पुनः सम्मिलित करके
2. उपयोग करें空洞卷积 (Dilated convolution) प्रतिस्थापन बोतल, उच्च स्थान संकल्प के साथ ही विस्तारित संवेदना क्षेत्र, उदाहरण के लिए, डीपलैब परिवार

首个模型使用 256x256 输入和基础通道数为64 U-Net, 8 GB 显存储上即可顺训练──

```figure
segmentation-flood
```

## 动手实现(यह निर्माण)

### 第 1 步:编码器模块(चरण 1: एन्कोडर ब्लॉक)

दो 3x3 卷积配批归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

class DoubleConv(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(in_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
            nn.Conv2d(out_c, out_c, kernel_size=3, padding=1, bias=False),
            nn.BatchNorm2d(out_c),
            nn.ReLU(inplace=True),
        )

    def forward(self, x):
        return self.net(x)
```

整个网络复用这个模块──设置 `bias=False`, क्योंकि बीएन के बीटा  जिम्मेदार है

### 第 2 步:下采样与上采样模块(चरण 2: नीचे और ऊपर ब्लॉक)

```python
class Down(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.net = nn.Sequential(
            nn.MaxPool2d(2),
            DoubleConv(in_c, out_c),
        )

    def forward(self, x):
        return self.net(x)


class Up(nn.Module):
    def __init__(self, in_c, out_c):
        super().__init__()
        self.up = nn.Upsample(scale_factor=2, mode="bilinear", align_corners=False)
        self.conv = DoubleConv(in_c, out_c)

    def forward(self, x, skip):
        x = self.up(x)
        if x.shape[-2:] != skip.shape[-2:]:
            x = F.interpolate(x, size=skip.shape[-2:], mode="bilinear", align_corners=False)
        x = torch.cat([skip, x], dim=1)
        return self.conv(x)
```

केवल अंतरिक्ष की आकृति जाँचें`shape[-2:]`), प्रसंस्करण योग्य आकार नहीं किया जा सकता 16 整除的输入;安全调用 `F.interpolate`, में拼接前对齐张量── यदि पूर्ण आकार की तुलना में, मार्ग संख्या में अंतर भी होगा, जबकि मार्ग अंतर स्पष्ट रूप से रिपोर्ट करना चाहिए, नहीं करना चाहिए插值──

### 第 3 步:U-Net(चरण 3:U-Net)

```python
class UNet(nn.Module):
    def __init__(self, in_channels=3, num_classes=2, base=64):
        super().__init__()
        self.inc = DoubleConv(in_channels, base)
        self.d1 = Down(base, base * 2)
        self.d2 = Down(base * 2, base * 4)
        self.d3 = Down(base * 4, base * 8)
        self.d4 = Down(base * 8, base * 16)
        self.u1 = Up(base * 16 + base * 8, base * 8)
        self.u2 = Up(base * 8 + base * 4, base * 4)
        self.u3 = Up(base * 4 + base * 2, base * 2)
        self.u4 = Up(base * 2 + base, base)
        self.outc = nn.Conv2d(base, num_classes, kernel_size=1)

    def forward(self, x):
        x1 = self.inc(x)
        x2 = self.d1(x1)
        x3 = self.d2(x2)
        x4 = self.d3(x3)
        x5 = self.d4(x4)
        x = self.u1(x5, x4)
        x = self.u2(x, x3)
        x = self.u3(x, x2)
        x = self.u4(x, x1)
        return self.outc(x)

net = UNet(in_channels=3, num_classes=2, base=32)
x = torch.randn(1, 3, 256, 256)
print(f"output: {net(x).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

输出形为 `(1, 2, 256, 256)`, अंतरिक्ष आकार इनपुट के समान है,`num_classes`个通道.`base=32`时约7.7万参数

### 第 4 步:损失(चरण 4: नुकसान)

```python
def dice_loss(logits, targets, num_classes, eps=1e-6):
    probs = F.softmax(logits, dim=1)
    targets_one_hot = F.one_hot(targets, num_classes).permute(0, 3, 1, 2).float()
    dims = (0, 2, 3)
    intersection = (probs * targets_one_hot).sum(dim=dims)
    denom = probs.sum(dim=dims) + targets_one_hot.sum(dim=dims)
    dice = (2 * intersection + eps) / (denom + eps)
    return 1 - dice.mean()


def combined_loss(logits, targets, num_classes, lam=1.0):
    ce = F.cross_entropy(logits, targets)
    dc = dice_loss(logits, targets, num_classes)
    return ce + lam * dc, {"ce": ce.item(), "dice": dc.item()}
```

पहले से क्रमशः गणना Dice, पुनः औसत प्राप्त, प्राप्त宏平均 Dice.`eps`                                                                                                                                                                                                                                                              

### 第 5 步:IoU指标(चरण 5:IoU मेट्रिक)

```python
@torch.no_grad()
def iou_per_class(logits, targets, num_classes):
    preds = logits.argmax(dim=1)
    ious = torch.zeros(num_classes)
    for c in range(num_classes):
        pred_c = (preds == c)
        true_c = (targets == c)
        inter = (pred_c & true_c).sum().float()
        union = (pred_c | true_c).sum().float()
        ious[c] = (inter / union) if union > 0 else torch.tensor(float("nan"))
    return ious
```

返回长度为 C का向量──`nan`标记批次中缺失类别,计算 mIoU 时不要将它们纳入平均.

### 第 6 步:端到端验证的合成数据集(स्टेप 6: अंत से अंत सत्यापन के लिए सिंथेटिक डेटासेट)

रंगीन पृष्ठभूमि पर चित्र उत्पन्न करना, जिससे नेटवर्क को आकार सीखना पड़ता है, न कि चित्रों का रंग।

```python
import numpy as np
from torch.utils.data import Dataset, DataLoader

def synthetic_segmentation(num_samples=200, size=64, seed=0):
    rng = np.random.default_rng(seed)
    images = np.zeros((num_samples, size, size, 3), dtype=np.float32)
    masks = np.zeros((num_samples, size, size), dtype=np.int64)
    for i in range(num_samples):
        bg = rng.uniform(0, 1, (3,))
        images[i] = bg
        masks[i] = 0
        num_shapes = rng.integers(1, 4)
        for _ in range(num_shapes):
            cls = int(rng.integers(1, 3))
            color = rng.uniform(0, 1, (3,))
            cx, cy = rng.integers(10, size - 10, size=2)
            r = int(rng.integers(4, 12))
            yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
            if cls == 1:
                mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
            else:
                mask = (np.abs(xx - cx) < r) & (np.abs(yy - cy) < r)
            images[i][mask] = color
            masks[i][mask] = cls
        images[i] += rng.normal(0, 0.02, images[i].shape)
        images[i] = np.clip(images[i], 0, 1)
    return images, masks


class SegDataset(Dataset):
    def __init__(self, images, masks):
        self.images = images
        self.masks = masks

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        img = torch.from_numpy(self.images[i]).permute(2, 0, 1).float()
        mask = torch.from_numpy(self.masks[i]).long()
        return img, mask
```

三个类别:背景 (0)、圆形 (1)、正方形 (2)──网络必学会区分形――

### 第7 步: प्रशिक्षण चक्र (चरण 7: प्रशिक्षण चक्र)

```python
def train_one_epoch(model, loader, optimizer, device, num_classes):
    model.train()
    loss_sum, total = 0.0, 0
    iou_sum = torch.zeros(num_classes)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss, _ = combined_loss(logits, y, num_classes)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        iou_sum += iou_per_class(logits, y, num_classes).nan_to_num(0)
    return loss_sum / total, iou_sum / len(loader)
```

संश्लेषित डेटाबेस पर प्रशिक्षण 1030 轮次, observe आकार वर्ग के mIoU 超过 0.9  ध्यान दें,`nan_to_num(0)`बैच में कमी की श्रेणी को शून्य के रूप में देखना; क्रमशः गणना करना, वर्गीकरण के अनुसार छिपाई प्रसंस्करण की आवश्यकता का आकलन करना, और बैच के पार उपयोग करना`torch.nanmean`, बजाय यहाँ सीधे औसत

## 实际应用(इसे उपयोग करें)

उत्पादन में,`segmentation_models_pytorch`(简称 smp) किसी भी प्रकार के टर्च विजन या समय के साथ 骨干封装各种标准分割架构──只需三行:

```python
import segmentation_models_pytorch as smp

model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights="imagenet",
    in_channels=3,
    classes=3,
)
```

实际工作中 यह भी जानना आवश्यक हैः
- **DeepLabV3+**बैटरी के लिए एक बड़ा पैकेजिंग नमूना का उपयोग करें, जिससे बैटरी का रिज़ॉल्यूशन बनाए रखा जा सके; उपग्रह और ड्राइविंग डेटा पर अधिक तेज़ सीमाओं का निपटान किया जा सके।
- **SegFormer**उपयोग किया गया लेवलकृत ट्रांसफार्मर  बदलते हुए वॉल्यूम कोडर, कई आधारभूत स्तरों पर वर्तमान सर्वोत्तम स्तर पर पहुंचना
- **Mask2Former**/**OneFormer**एक ही संरचना के साथ, उदाहरण और दृश्य विभाजन।

तीनों को कर सकते हैं`smp`या `transformers`मध्य प्रत्यक्ष प्रतिस्थापन,并沿沿同一数据载体──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-segmentation-task-picker.md`: दिए गए कार्य चयन语义、实例或全景分割,并指出架构的提示词──
- `outputs/skill-segmentation-mask-inspector.md`: रिपोर्टिंग क्लासेस डिस्ट्रीब्यूशन, पूर्वानुमान छिपाव आंकड़े, तथा पूर्वानुमान अभाव या सीमा अंधा वर्ग के कौशल

## 练习(अनुশীলन)

1. **（简单）**परिदृश्य एवं पृष्ठभूमि के द्वि-मूल्य विभाजन के कार्य को प्राप्त करने के लिए`bce_dice_loss`                                                                                                                                                                                                                                                              
2. **（中等）**उपयोग `nn.ConvTranspose2d`上采样模块替换 `nn.Upsample + conv`模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块── 模块
3. **（困难）**प्रयोग वास्तविक विभाजन डेटा संग्रह, उदाहरण के लिए ऑक्सफोर्ड-आईआईटी पालतू जानवरों, शहर के परिदृश्य, छोटे प्रकार विभाजन या चिकित्सा के लिए एक समूह, U-Net  प्रशिक्षण करने के लिए`smp.Unet`参考结果相差不超过2 个 IoU 百分点―― प्रति वर्ग IoU रिपोर्ट, यह इंगित करते हुए कि किस वर्ग को जोड़ना 损失中最大的 लाभ प्राप्त होगा――

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 语义分割（Semantic segmentation） | “标记每个像素” | 逐像素分为 C 类，同类实例会合并 |
| 实例分割（Instance segmentation） | “标记每个物体” | 区分同类中的不同实例，只处理前景 |
| 全景分割（Panoptic segmentation） | “语义加实例” | 每个像素有类别，每个可数物体实例还有唯一 ID |
| 跳跃连接（Skip connection） | “U-Net 桥梁” | 将编码器特征拼接到对应分辨率的解码器特征中，保留高频细节 |
| 转置卷积（Transposed conv） | “反卷积” | 可学习上采样，可能产生棋盘格伪影 |
| Dice 损失（Dice loss） | “重叠损失” | 1 - 2|A ∩ B| / (|A| + |B|)；直接优化掩码重叠，对类别不平衡稳健 |
| 平均交并比（Mean Intersection over Union，mIoU） | “交并比的平均值” | 跨类别平均 IoU，是分割社区标准指标 |
| 边界 F1（Boundary F1） | “边界准确率” | 仅在边界像素上计算的 F1，对精度关键任务很重要 |

## 延伸阅读( आगे पढ़ना)

- [U-Net：用于生物医学图像分割的卷积网络（Ronneberger 等，2015）](https://arxiv.org/abs/1505.04597)मूल निबंध, अक्सर उद्धृत किया जाता है
- [全卷积网络（Long 等，2015）](https://arxiv.org/abs/1411.4038): प्रथमतः将分变为端到端卷积 प्रश्नपत्रिका
- [segmentation_models_pytorch 分割模型库](https://github.com/qubvel/segmentation_models.pytorch)उत्पादन विभाजन संदर्भ, जिसमें विभिन्न मानक संरचनाएं और मानक हानि शामिल हैं
- [iafoss：使用测试时增强的 Unet34 提交（Unet34 submission with TTA，Kaggle notebook）](https://www.kaggle.com/code/iafoss/unet34-submission-tta-0-699-new-public-lb) 在真实图像分分竞赛中为 U-Net 使用测试时增强(Test-Time Augmentation,TTA) 
