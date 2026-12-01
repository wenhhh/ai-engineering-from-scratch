# 单目深度与几何估计 (एकतरंगी गहराई और ज्यामिति अनुमान)

> गहनता रेखाचित्र एक एकल-मार्ग छवि है, प्रत्येक छवि को एक तस्वीर की दूरी तक इंगित करती है। अतीत में, कोई立体视觉或激光雷达 नहीं है।

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 区分相对深度与度量深度,指出各生产模型 ((MiDaS、Marigold、Deepth Anything V3、ZoeDepth) हल किस प्रकार का
- प्रयोग DINOv2 骨干网络 के आधार पर गहराई कुछ भी V3, बिना किसी चिह्न के निर्धारित या पूर्वानुमान के किसी भी एकल छवि की गहराई
-  व्याख्या एकल चित्र एकल गहनता अनुमान, जिसमें दृश्यता, बनावट की तरंग और सीखने के पूर्व अनुभव शामिल हैं, और अपूरणीय सामग्री, जिसमें पूर्ण आकार और छिपे हुए ज्यामिति शामिल हैं, का समर्थन क्यों कर सकता है
-  गहराई के चित्र और सुई छेद के माध्यम से, द्विआधारी परीक्षण तीन आयामी बिंदुओं में वृद्धि होगी

## 问题(प्रश्न)

गहनता दो आयामी कंप्यूटर विजन की कमी के धुरी है। आरजीबी को देखते हुए, आप जानते हैं कि छवि के स्तर पर चीजें क्या स्थित हैं, लेकिन यह नहीं जानते कि कितनी दूर है। गहनता सेंसर, जैसे दो-आंख डिवाइस, लेजर रेडा और उड़ान समय, सीधे हल किया जा सकता है, लेकिन लागत उच्च है।

单目深度估计 (Monocular Depth Estimation), यानी से单 RGB 预测深度,过去输出模糊且不可靠── 2026 तक, बड़े पैमाने पर पूर्व प्रशिक्षण编码器 ने इस बिंदु को बदल दियाः गहराई कुछ भी V3 उपयोग结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域的深度图──Marigold गहराई को पुनः निर्माण करेगा, जो गहराई 则归归 वास्तविक माप दूरी के लिए है।

गहराई भी दो आयामी जांच और तीन आयामी समझ के बीच का पुल हैः परीक्षण बॉक्स के चित्र को गहराई से गुणा करना, दो आयामी वस्तुओं को तीन आयामी बिंदुओं पर उन्नत करना संभव है।

## 核心概念 (कन्सेप्ट)

### तुलनात्मक गहराई से तुलनात्मक गहराई

- **相对深度（Relative Depth）**: क्रम है लेकिन कोई वास्तविक इकाई नहीं है `z`像素 A से像素 B निकट है, लेकिन दूरी अनुपात 定到米──
- **度量深度（Metric Depth）**: एमी से चित्र की दूरी को दर्शाती है, मॉडल को चित्र के संकेत और वास्तविक दूरी के बीच सांख्यिकीय संबंध जानने की आवश्यकता होती है।

MiDaS、 गहराई कुछ भी V3 和 मैरिगोल्ड 生成相对深度──ज़ोई गहराई、UniDepth 和 मीट्रिक3D 生成度量深度── माप मॉडल相机内参敏感,相对模型则不是──

### 编码器解码器模式(एन्कोडर-डेकोडर पैटर्न)

```mermaid
flowchart LR
    IMG["图像 (H x W x 3)"] --> ENC["冻结 ViT 编码器<br/>(DINOv2 / DINOv3)"]
    ENC --> FEATS["密集特征<br/>(H/14, W/14, d)"]
    FEATS --> DEC["深度解码器<br/>（卷积上采样器，<br/>DPT 风格）"]
    DEC --> DEPTH["深度图<br/>(H, W, 1)"]

    style ENC fill:#dbeafe,stroke:#2563eb
    style DEC fill:#fef3c7,stroke:#d97706
    style DEPTH fill:#dcfce7,stroke:#16a34a
```

गहराई कुछ भी V3 结编码器,仅训练密集预测 ट्रांसफार्मर,Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将其插值回图像分辨率并归归深度──

### क्यों एक ही चित्र भी गहराई उत्पन्न कर सकता है

दो आयामी छवियों में गहराई से संबंधित कई एकल दृश्य संकेत शामिल हैंः

- **透视（Perspective）**: तीन आयामों में समोच्च रेखाएँ
- **纹理梯度（Texture Gradient）**: दूर पर सतह की बनावटें अधिक छोटी, अधिक घनी।
- **遮挡顺序（Occlusion Order）**: निकट वस्तुएं दूर वस्तुओं को छिपाए हुए हैं
- **大小恒常性（Size Constancy）**: वाहन, मनुष्य आदि ज्ञात वस्तुएं निकटतम माप प्रदान करती हैं।
- **大气透视（Atmospheric Perspective）**: बाहर से दूर के लोग अधिक नीले दिखाई देते हैं।

इन संकेतों को अरबों चित्रों पर प्रशिक्षित किए गए वीटी में शामिल किया गया है। पर्याप्त डेटा और मजबूत ढांचे के नेटवर्क के साथ, यहां तक कि स्पष्ट तीन आयाम पर्यवेक्षण के बिना, एक ही गहराई में उचित सटीकता दर भी प्राप्त की जा सकती है।

### 单目深度不能做到什么 (एकतरफा गहराई क्या नहीं कर सकती)

- किसी भी घटना में ज्ञात वस्तुओं के बिना पुनर्प्राप्त**绝对度量尺度（Absolute Metric Scale）**                                                                                                                                                                                                                                                              
-  वसूली**被遮挡几何（Occluded Geometry）**: देख न बैठ बैठ, हम कोई अनुमान नहीं लगा सकते
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**उदाहरण के लिए, दर्पण, कांच, समान्य दीवारों पर।

### 2026 साल की गहराई कुछ भी V3 ((2026 में गहराई कुछ भी V3)

- प्रयोग普通 DINOv2 ViT-L/14 作为结编码器──
- प्रयोग डीपीटी 解码器──
- प्रकाशता संगति के अलावा, विभिन्न स्रोतों से आया चित्रों के साथ दृश्यों पर स्पष्ट गहराई की निगरानी की आवश्यकता नहीं है।
- से**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**
- एकल दृष्टि गहराई में, किसी भी दृष्टि के दृष्टिकोण से, दृश्यता के परिवर्तन और दृश्य स्थिति के अनुमान से, सबसे उन्नत स्तर तक पहुंचना।

यह 2026 में गहराई की जरूरत पड़ने पर सीधे संपर्क करने योग्य मॉडल है।

### मैरिगोल्ड: उपयोग विस्तार अनुमान गहराई के लिए

Marigold(Ke 等,CVPR 2024) गहनता अनुमान पुनः निर्माण के लिए शर्त है छवियों का प्रसार, शर्त है RGB, लक्ष्य है गहनता छवियों। यह पूर्व प्रशिक्षण के साथ स्थिर विसारण 2 यू-नेट के लिए एक ढांचागत नेटवर्क है, आउटपुट गहनता छवियों के वस्तु सीमाओं के बाहर स्पष्टता है।

### 内参与针孔相机(अंतरिक और पिनहोल कैमरा)

गहनता के लिए`d``(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`:

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

आंतरिक तत्व विनिमय योग्य छवि फ़ाइल प्रारूप से आते हैं (एक्सचेंज योग्य छवि फ़ाइल प्रारूप, EXIF) ।

### 评估(मूल्यांकन)

दो मानक सूचक:

- **绝对相对误差（Absolute Relative Error，AbsRel）**:`mean(|d_pred - d_gt| / d_gt)`, जितनी कम, उतनी अच्छी, उत्पादन मॉडल आमतौर पर 0.050.1 है।
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`                                                                                                                                                                                                                                                              

 गहराई के लिए, इन दो संकेतकों के पैमाने और विकिरण के साथ मूल्यांकन करें।

```figure
depth-sweep
```

## 动手构建(इसे बनाएं)

### 第 1 步:深度指标(चरण 1: गहराई मीट्रिक)

```python
import torch

def abs_rel_error(pred, target, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    return (torch.abs(pred - target) / target.clamp(min=1e-6)).mean().item()


def delta_accuracy(pred, target, threshold=1.25, mask=None):
    if mask is not None:
        pred = pred[mask]
        target = target[mask]
    ratio = torch.maximum(pred / target.clamp(min=1e-6), target / pred.clamp(min=1e-6))
    return (ratio < threshold).float().mean().item()
```

评估前始终屏蔽无效深度像素, शून्य मूल्य, गैर संख्या, NaN) 和和值──

### 第 2 步:尺度与偏移对齐 (आयामी और शिफ्ट संरेखण)

️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️`a * pred + b = target` न्यूनतम दो गुणा गुणा गुणा करने के लिएः

```python
def align_scale_shift(pred, target, mask=None):
    if mask is not None:
        p = pred[mask]
        t = target[mask]
    else:
        p = pred.flatten()
        t = target.flatten()
    A = torch.stack([p, torch.ones_like(p)], dim=1)
    coeffs, *_ = torch.linalg.lstsq(A, t.unsqueeze(-1))
    a, b = coeffs[:2, 0]
    return a * pred + b
```

评估 MiDaS / गहराई कुछ भी 时,先运行 `align_scale_shift`, पुनः运行 `abs_rel_error`

### 第 3 步:将深度提升为点云(चरण 3: गहरी गहराई को एक बिंदु बादल तक उठाना)

```python
import numpy as np

def depth_to_point_cloud(depth, intrinsics):
    H, W = depth.shape
    fx, fy, cx, cy = intrinsics
    v, u = np.meshgrid(np.arange(H), np.arange(W), indexing="ij")
    z = depth
    x = (u - cx) * z / fx
    y = (v - cy) * z / fy
    return np.stack([x, y, z], axis=-1)


depth = np.random.uniform(0.5, 4.0, (240, 320))
intr = (320.0, 320.0, 160.0, 120.0)
pc = depth_to_point_cloud(depth, intr)
print(f"point cloud shape: {pc.shape}  (H, W, 3)")
```

एक फ़ंक्शन है, जो विभिन्न तीन आयामों में उन्नत अनुप्रयोगों की सेवा कर सकता है।`.ply`, मेशलैब या क्लाउड कम्पेरिज़न के साथ 打开──

### 第 4 步:用合成深度场景做冒烟测试(चरण 4: सिंथेटिक गहराई दृश्य के साथ धुआं परीक्षण)

```python
def synthetic_depth(size=96):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    # Floor: linear gradient from near (top) to far (bottom)
    depth = 1.0 + (yy / size) * 4.0
    # Box in the middle: closer
    mask = (np.abs(xx - size / 2) < size / 6) & (np.abs(yy - size * 0.6) < size / 6)
    depth[mask] = 2.0
    return depth.astype(np.float32)


gt = torch.from_numpy(synthetic_depth(96))
pred = gt + 0.3 * torch.randn_like(gt)  # simulated prediction
aligned = align_scale_shift(pred, gt)
print(f"before align  absRel = {abs_rel_error(pred, gt):.3f}")
print(f"after align   absRel = {abs_rel_error(aligned, gt):.3f}")
```

### 步骤 5: गहराई कुछ भी V2 उपयोग法( संदर्भ)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

बस तीन रास्ते की जरूरत है`out["depth"]`यह एक बड़ी संख्या में है। यह एक बड़ी संख्या में है।`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`एकल दृष्टि गहराई मॉडल के सापेक्ष भार,`model.inference(images).depth`返回形状为 `[N, H, W]`                                                                                                                                                                                                                                                              

## 实际应用(इसे उपयोग करें)

- **Depth Anything V3**(मेटा एआई / बाइटडैंस,20242026): गहराई पर आधारित योजना के सापेक्ष, उत्पादन में सबसे तेज गति का ViT-बड़ा 骨干网络模型──
- **Marigold**(ETH,2024): दृश्य गुणवत्ता सर्वाधिक,推理较慢──
- **UniDepth**(ETH,2024): समकालीन आकलन माप गहराई से相机内参――
- **ZoeDepth**(Intel,2023): माप गहराई मॉडल, पुराने लेकिन अभी भी विश्वसनीय
- **MiDaS v3.1**: पहले लेकिन स्थिर, अच्छी तुलना की आधार लाइन है

典型集成模式:

1. 接收 RGB ──
2. गहराई मॉडल गहराई चित्र उत्पन्न करें
3. 检测器生成边界框──
4.  गहराई से सीमा सीमा फ्रेम केंद्र को तीन आयाम तक बढ़ाया जाएगा; यदि कोई बिंदु है तो यह एक साथ होगा
5. 下游应用:AR 遮、路径规划、对象尺寸估计、替代立体视觉──

√ वास्तविक समय उपयोग के लिए,INT8 √ मात्राबद्ध गहराई कुछ भी V2 छोटे में खपत स्तर GPU ऊपर 518x518 संकल्प नीचे लगभग प्रति सेकंड 30 ──

## 交付产物(जहाज यह)

本课产出:

- `outputs/prompt-depth-model-picker.md`: देरी, माप या परिदृश्य प्रकार के अनुसार, गहराई कुछ भी V3、Marigold、UniDepth या MiDaS── चुनें।
- `outputs/skill-depth-to-pointcloud.md`: गहनता से बिंदु निर्माण की कौशल, सही ढंग से अंदर से सम्मिलित और बाहर से`.ply`

## 练习(अनुশীলन)

1. **（简单）**किसी भी 10 张桌面照片 पर चलें गहराई कुछ भी V2 ️ गहराई को गहराई के लिए सहेजें PNG और जांचें, एक गहराई पूर्वानुमान खोजने के लिए लगता है कि गलत वस्तु, व्याख्या एक ही नजर में संकेत क्यों विफल रहे ️
2. **（中等）**给定 RGB 与 Depth Anything V2 的深度,提升为点云并使用 `open3d`染──室内と室外の2景の比較, रिकॉर्ड कौन सा अधिक विश्वसनीय──
3. **（困难）**                                                                                                                                                                                                                                                              

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 单目深度（Monocular Depth） | “单图深度” | 从一帧 RGB 估计深度，无需立体视觉或 LiDAR |
| 相对深度（Relative Depth） | “有序深度” | 有顺序但没有现实单位的 z 值 |
| 度量深度（Metric Depth） | “绝对距离” | 以米表示的深度，需要标定或接受度量监督训练的模型 |
| 绝对相对误差（Absolute Relative Error，AbsRel） | “绝对相对误差” | $\lvert d_{\text{pred}} - d_{\text{gt}} \rvert / d_{\text{gt}}$ 的均值，标准深度指标 |
| 阈值准确率（Delta Accuracy） | “delta < 1.25” | 预测与真值差距在 25% 以内的像素比例 |
| 针孔相机（Pinhole Camera） | “fx, fy, cx, cy” | 将 (u, v, d) 提升为 (X, Y, Z) 的相机模型 |
| 密集预测 Transformer（Dense Prediction Transformer，DPT） | “密集预测 Transformer” | 冻结 ViT 编码器之上的卷积解码器，用于深度估计 |
| DINOv2 骨干网络（DINOv2 Backbone） | “有效的原因” | 无需深度标签就能跨领域泛化的自监督特征 |

## 延伸阅读( आगे पढ़ना)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): उपयोग DINOv2 编码器 के SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/)विस्तार के आधार पर गहराई का अनुमान
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913):带内参的度量深度
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS): क्लासिक सापेक्ष गहराई की रेखा
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): बढ़ी गहन सटीकता दर के编码器家族
