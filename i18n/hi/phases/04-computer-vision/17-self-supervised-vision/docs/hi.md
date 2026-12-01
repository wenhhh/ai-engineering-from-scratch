# 自监督视觉:सिमकल, डिनो, एमएई

> 标签是监督视觉的瓶──自监督预训练 इस निर्भरता को हटा दियाः 100M 张无标签图像学习视觉特征, पुनः 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- शून्य से प्राप्त करने के लिए InfoNCE  हानि, क्यों बैट आकार 512 प्रभावी है, जबकि 32 असफल होगा समझा
-  व्याख्या MAE का 75%  छाप अनुपात क्यों नहीं है  और यह और BERT  पाठ 15%  छाप अनुपात में अंतर
- DINOv2 या MAE का ImageNet  जाँच बिंदु का उपयोग करें

## 问题(प्रश्न)

监督式 ImageNet में 1.3M 张标签图像, अनुमानित标签成本 1000 मिलियन डॉलर तक है। चिकित्सा और औद्योगिक डेटासेट छोटे,标签更贵. प्रत्येक विडियो टीम पूछती हैः क्या पहले सस्ते बिना标签 डेटा पूर्व प्रशिक्षण का उपयोग कर सकते हैं, जैसे कि यूट्यूब 、 वेब पेज छवि, वेब कैमरा वीडियो, उपग्रह स्कैन, पुनः उपयोग छोटे से लेबल वाले डेटासेट को सूक्ष्म रूप से?

स्व-निरीक्षण सीखने, एसएसएल) यही उत्तर है। आधुनिक स्व-निरीक्षण विजन ट्रांसफार्मर (LAION या JFT) में प्रशिक्षित, लघु调后能达到或超过监督式 ImageNet 准确率──

观念变化在于,代理任务,前文任务), अर्थात् प्रशिक्षण में मॉडल को पूरा करने के लिए कार्य, जरूरी नहीं कि नीचे游任务 के बराबर हो।  महत्वपूर्ण यह है कि यह मॉडल को उपयोगी विशेषताएं सीखने को मजबूर करना चाहिए।

## 概念(कन्सेप्ट)

### 三类方法(तीन परिवार)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### 对于比学习(विपक्षीय सीखने,SimCLR)

एक छवि के लिए दो बार अपलोड किए जाने पर, दो दृश्यों को प्राप्त किया जाता है। दोनों को एक ही एडिटर और प्रोजेक्शन के माध्यम से किया जाता है। इस प्रकार के नुकसान को कम करने के लिएः

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

यह InfoNCE 损失  प्रत्येक वास्तविक नमूना को बहुत सारे नकारात्मक नमूने की आवश्यकता होती है, इसलिए बैच आकार बहुत महत्वपूर्ण है, SimCLR  512-8192  512-8192  512-8192  512-8192  519  519  519  519  512-819  512-819  512-819  512-819  512  512  512  512  512  519  512  512  519  512  519  512  519  519  519  519  519  519  519  519  519  519  519  519  519  519  519  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5  5   5    5    5  5  5                            

### शिक्षक छात्र विधि (शिक्षक-छात्रा,DINO)

两个同架构网络,分别是学生和教师――教师权重是学生权重的指数移动平均 (Exponential Moving Average,EMA)―― दोनों ही छवि बढ़ी हुई छवि प्राप्त करते हैं――训练学生输出匹配教师输出,不使用显式负样本――

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

 क्यों नहीं गिरता पूर्वानुमान सामान्य संख्या: शिक्षक उत्पादन के माध्यम से केंद्रीकरण), घटाने के लिए प्रत्येक आयाम के औसत मूल्य, तथा परिष्करण), घटाने के लिए एक छोटे से तापमान, केंद्रीकरण से किसी एक आयाम के अधिग्रहण को रोकने के लिए,करण से बाहर उत्पादन  को केंद्रीकृत करने के लिए औसत वितरण,

DINOv2 DINO  विस्तार होगा 142M 张精选图像── प्राप्त विशेषताएं वर्तमान में सबसे अच्छा प्राप्त करने के लिए 密预测 में 样本视觉检索和密预测

### 掩码重建(मास्कर्ड पुनर्निर्माण,MAE)

छोड़ना ViT प्रवेश का 75% छवि ब्लॉक, केवल 25% छोड़ना कोडर में भेजा जाएगा छोटे डीसीओडर को प्राप्त करने के लिए कोडर आउटपुट, तथा छिपा हुआ स्थान पर रखे गए छिपा शब्द, प्रशिक्षण का लक्ष्य छवियों के छवियों को फिर से बनाना है 

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

इसे प्रभावी बनाने के लिएः

- **75% 遮蔽比例（Mask ratio）**यदि केवल 25% पुनर्निर्माण किया जाए, तो कार्य लगभग बहुत सरल है, क्योंकि आस-पास के चित्रों की ऊँचाई से संबंधित है, सीएनएन इसे आसानी से पूरा कर सकता है।
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: बड़े ViT 编码器只看可见图像块;小型解码器,8层、512维,负责重建──预训比朴素BEiT 快3倍──
- **像素空间重建目标（Pixel-space reconstruction target）**: बीईटी के शब्दकयोजन लक्ष्य अधिक सरल, में बीईटी 上效果也更好──

预训练后丢弃解码器,编码器就是特征提取器──

### 75% क्यों है, 15% क्यों नहीं है?

BERT 15% का शब्द ढाँकता है, MAE 75% का ढाँकता है।

- प्राकृतिक भाषा में प्रत्येक शब्द के स्तर बहुत अधिक है, 15 प्रतिशत का अनुमान लगाना भी मुश्किल है, क्योंकि प्रत्येक स्थान पर बहुत सारे तर्कसंगत पूरक हैं।
- 图像块的较低,未遮蔽邻域通常几乎可以精确确定被遮蔽块的像素── यदि भविष्यवाणी को समझने के लिए भाषा पर निर्भर करना होगा, तो भारी रूप से遮蔽 हो जाना चाहिए──

75%  पर्याप्त उच्च, सरल अंतरिक्ष के बाहर करने के लिए असंभव है, एडिटर छवि सामग्री प्रदर्शित करना होगा

### 线性探测评估 (रैखिक जांच मूल्यांकन)

स्व监督预训练 के बाद, मानक मूल्यांकन**线性探测（Linear Probe）**结编码器, इसके विशेषताओं पर ImageNet 标签训练单个线性分类器,报告 top-1 准确率──

- सिमकलर रेसनेट-50: लगभग 71%(2020 साल)
- DINO ViT-S/16: लगभग 77%(2021 साल)
- MAE ViT-L/16: लगभग 76%(2022 साल)
- DINOv2 ViT-g/14: लगभग 86%(2023 साल)

线性探测纯粹衡量特征质量;微调通常增加 2-5个百分点, लेकिन भी मिश्रित पुनः प्रशिक्षण आउटपुट प्रमुख प्रभावों में शामिल है।

```figure
data-augmentation
```

## 动手构建(इसे बनाएं)

### 第 1 步:双视图增强流水线(चरण 1: दो दृश्य वृद्धि पाइपलाइन)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

हर बार__getitem__ return same image के दो enhanced views, कोई टैग की जरूरत नहीं है 

### 第 2 步:InfoNCE 损失(चरण 2:InfoNCE हानि)

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行 L2 归一化──`tau=0.1` SimCLR 默认值; तापमान जितना कम, नुकसान उतना ही अधिक, जरूरत का नकारात्मक नमूना उतना ही अधिक

### 第 3 步:InfoNCE 基本检查(चरण 3: मानसिकता जांच InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

समान संभोग के लिए कम हानि उत्पन्न होती है, बड़ी मात्रा में और कम तापमान में 0−16 के करीब होती है।$\log(2N-1) \approx \log(31) \approx 3.4$

### 第 4 步:MAE 风格遮蔽(चरण 4:MAE शैली का मास्किंग)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速,给定种子后结果确定――实际 MAE 实现会批量处理,并保留每个样本独立掩码――

## 实际使用(इसे उपयोग करें)

DINOv2 2026 के लिए उत्पादन मानक हैः

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

768 维嵌入生成的是现代图像检查的基础, 密对应和零样本迁移流水线的基础.

图文嵌入中的对应选择是SigLIP या OpenCLIP;`timm`仓库提供所有 MAE 检查点──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-ssl-pretraining-picker.md`: डेटाबेस के आकार के आधार पर गणना संसाधन एवं निम्न कार्य का चयन करें SimCLR / MAE / DINOv2 का सुझाव शब्द
- `outputs/skill-linear-probe-runner.md`: किसी भी प्रकार के कोडर के साथ लेबल वाले डेटासेट को संकलित करने के लिए रैखिक खोज मूल्यांकन का कौशल

## 练习(अनुশীলन)

1. **（简单）**验证: अच्छी तरह से एम्बेड होने पर तापमान में कमी से InfoNCE 损失 में कमी आती है; किसी भी तरह से एम्बेड होने पर तापमान में कमी से नुकसान बढ़ जाता है।`tau in [0.05, 0.1, 0.2, 0.5]`हानि के साथ संबंध
2. **（中等）**                                                                                                                                                                                                                                                              
3. **（困难）**10वीं कक्षा के TinyUNet के लिए, CIFAR-100 में प्रशिक्षण MAE;; रिपोर्ट 10、50、200 राउंड की रैखिक खोज सटीकता दर;; प्रदर्शित 1000 张 छवियों के उप-संकलित समान में, MAE  पूर्व प्रशिक्षण के बाद रैखिक खोज शून्य पर्यवेक्षण प्रशिक्षण से बेहतर है रैखिक खोज;;

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读( आगे पढ़ना)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709): तुलनात्मक अध्ययन
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294):结合动量、中心化、变化的 शिक्षक छात्र पद्धति
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT का छुपा कोड स्वयं编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT 扩展为生产可用特征
