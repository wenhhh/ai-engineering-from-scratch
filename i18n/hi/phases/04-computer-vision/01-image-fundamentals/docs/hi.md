# 图像基础:像素、通道与颜色空间(छवि मूल बातें  पिक्सेल, चैनल, रंग स्थान)

> 图像是光采样值构成的张量──你将使用的每一个视觉模型都以此为起点──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  व्याख्या करें कि कैसे निरंतर परिदृश्य विखंडन के रूप में चित्रों में, और साथ ही नमूना और माप निर्णय नीचे मॉडल के ऊपरी सीमा का निर्धारण क्यों
- चित्र को संख्यात्मक संख्या के रूप में पढ़ना, काटना और जांचना, और एचडब्ल्यूसी और एचडब्ल्यूसी 布局 को बदलना
- RGB, ग्रेडिटी, HSV और YCbCr के बीच परिवर्तन, प्रत्येक रंग अंतरिक्ष के अस्तित्व के कारणों का वर्णन करें
-  कठोर पूर्व प्रशिक्षण PyTorch  विजन मॉडल की आवश्यकताओं को निष्पादित करना

## 问题(प्रश्न)

आप पढ़ेंगे प्रत्येक लेख, डाउनलोड किया जाएगा प्रत्येक पूर्व प्रशिक्षण वजन, इस्तेमाल किया प्रत्येक दृश्य एपीआई, सभी मान लें कि विशिष्ट संपादन को अपनाने के लिए प्रवेश करना है।`float32`, तुम प्रवेश कर रहे हैं .`uint8`图像, यह अभी भी चल रहा है, लेकिन कचरा आउटपुट करता है। RGB 训练网络输入 BGR, सटीकता दर दस प्रतिशत अंक कम हो जाएगी। मॉडल को मार्ग की आवश्यकता होती है, आप मार्ग के अंत में प्रवेश करते हैं, प्रथम खंड को उच्चता को मार्ग के लक्षण के रूप में मानें।

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

इस कक्षा के लिए एक ठोस आधार बनाएं, ताकि इस चरण के अन्य पाठ्यक्रमों को इसके ऊपर स्थापित किया जा सके। अंत में आप समझेंगे कि विज़ुअल क्या है, प्रत्येक विज़ुअल में तीन संख्याएं क्यों हैं, बजाय एक के, छविनेट के साथ  सांख्यिकीय एकीकरण  वास्तव में क्या किया गया है, और बाद के पाठ्यक्रमों को कैसे स्विच किया जाए।

## 概念(कन्सेप्ट)

### 完整预处理流程速览(पूरी पूर्व प्रसंस्करण पाइपलाइन एक नज़र में)

सभी उत्पादन विजन सिस्टम एक ही श्रृंखला में एक ही क्रमिक परिवर्तन हैं।

```mermaid
flowchart LR
    A["图像文件<br/>(JPEG/PNG)"] --> B["解码<br/>uint8 HWC"]
    B --> C["转换<br/>颜色空间<br/>(RGB/BGR/YCbCr)"]
    C --> D["缩放<br/>短边"]
    D --> E["中心裁剪<br/>模型尺寸"]
    E --> F["除以 255<br/>float32 [0,1]"]
    F --> G["减去均值<br/>除以标准差"]
    G --> H["转置<br/>HWC → CHW"]
    H --> I["组成批次<br/>CHW → NCHW"]
    I --> J["模型"]

    style A fill:#fef3c7,stroke:#d97706
    style J fill:#ddd6fe,stroke:#7c3aed
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#bfdbfe,stroke:#2563eb
```

红蓝两方框承载了80%的静默失败:缺少标准化和布局错误――

### 像素是采样值,不是方块(एक पिक्सेल एक नमूना है, एक वर्ग नहीं)

相机传感器统计落到微型探测器网格上的光子── प्रत्येक探测器 एक小段时间内光积累,输出与光子数量比例的电压,再将电压分散为整数── एक探测器对应一个像素──

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

इस चरण में दो विकल्प हैं, जो सब कुछ के नीचे की सीमा को निर्धारित करते हैंः

- **空间采样（Spatial sampling）**निर्णय लें कि प्रत्येक दृश्य के लिए कितने डिटेक्टर हैं।
- **强度量化（Intensity quantization）**बिजली के दबाव को अधिक विस्तार से विभाजित करना निर्धारित करें। 8 बीट में 256 डिग्री है, जो मानक दिखाता है। 10、12、16 बीट में चिकित्सा के लिए अधिक चिकनी प्रगति प्रदान करना महत्वपूर्ण है।

像素 न कि रंगीन वर्ग है, लेकिन एक माप है।

### क्यों तीन मार्गों है

单个探测器统计整个可见光谱中的光子,得到灰度──要得到颜色,传感器使用红绿蓝镜马赛克覆盖网格──去马赛克(Demozaiceing) के बाद, प्रत्येक अंतरिक्ष स्थान में तीन पूर्णांक होते हैं, क्रमशः रेड、绿、蓝镜探测器 की प्रतिक्रिया को दर्शाते हैं── ये तीन पूर्णांक र्ग्स के RGB तीन元组──

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

三不奇怪──深度相机增加Z通道,卫星增加红外和紫外波段──医学扫描常为单通道(X光、CT) 或多通道(高光谱)──通道数位于最后轴,卷积层学习跨通道混合──

### 两种布局约定:HWC与CHW (दो लेआउट सम्मेलनःHWC और CHW)

एक ही मात्रा, दो क्रम, प्रत्येक एक प्रकार का चयन करता है

```
HWC（高度、宽度、通道）                CHW（通道、高度、宽度）

   W ->                                    H ->
  +-----+-----+-----+                     +-----+-----+
H |R G B|R G B|R G B|                   C |R R R R R R|
| +-----+-----+-----+                   | +-----+-----+
v |R G B|R G B|R G B|                   v |G G G G G G|
  +-----+-----+-----+                     +-----+-----+
                                          |B B B B B B|
                                          +-----+-----+

   PIL、OpenCV、matplotlib、              PyTorch、多数深度学习
   几乎所有磁盘图像文件                  框架、cuDNN 内核
```

CHW का अस्तित्व इसलिये होता है क्योंकि H、W 滑动──通道轴在前, जिससे प्रत्येक परमाणु को प्रत्येक मार्ग के निरंतर दो आयामी स्तरों को देखने में आसानी होती है, जिससे वेक्टरलाइजेशन हो सके──磁盘 प्रारूप HWC को बनाए रखता है, क्योंकि यह सेंसर आउटपुट स्केनिंग लाइन के तरीके के अनुरूप है──

आप एक हजार बार एक पंक्ति में प्रवेश करेंगे

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

आंतरिक संरचना दृश्यता

```mermaid
flowchart TB
    subgraph HWC["HWC：像素交错存储（PIL、OpenCV、JPEG）"]
        H1["第 0 行：R G B | R G B | R G B ..."]
        H2["第 1 行：R G B | R G B | R G B ..."]
        H3["第 2 行：R G B | R G B | R G B ..."]
    end
    subgraph CHW["CHW：通道以堆叠平面存储（PyTorch、cuDNN）"]
        C1["R 平面：完整 H x W 的红色值"]
        C2["G 平面：完整 H x W 的绿色值"]
        C3["B 平面：完整 H x W 的蓝色值"]
    end
    HWC -->|"transpose(2, 0, 1)"| CHW
    CHW -->|"transpose(1, 2, 0)"| HWC
```

### 字节范围与数据类型(बाइट रेंज और डीटाइप)

तीन मुख्य नियम:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]``std=[0.229, 0.224, 0.225]`, पूरे ImageNet प्रशिक्षण संग्रह के तीन माध्यमों के गणितीय औसत मूल्य और मानक अंतर, [0, 1] के विज़ुअल पर गणना में एकीकरण में, की आवश्यकता है मानककृत अवतरण अंक संख्या के मॉडल में प्रवेश मूल`uint8`, है आवेदन दृश्य सबसे आम है चुपचाप विफलता

### 颜色空间及其存在理由(रंग रिक्त स्थान और वे क्यों मौजूद हैं)

आरजीबी एक संग्रहण प्रारूप है, लेकिन यह हमेशा मॉडल का सबसे उपयोगी प्रतिनिधित्व नहीं है।

```
 RGB               HSV                       YCbCr / YUV

 R 红              H 色相（角度 0-360）     Y 亮度
 G 绿              S 饱和度（0-1）          Cb 蓝黄色度
 B 蓝              V 明度（0-1）            Cr 红绿色度

 与传感器输出      将颜色与亮度分离。        将亮度与颜色分离。
 呈线性关系        适用于颜色阈值处理、      JPEG 和多数视频编解码器
                   界面滑块和简单滤镜。      对色度通道进行更强的压缩，
                                             因为人眼对色度细节的
                                             敏感度低于对 Y 的敏感度。
```

多数现代 CNN 接收 RGB──以下场景会遇到其他空间:

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: क्लासिक कंप्यूटर विज़न कोड、 प र्ग विभाजन、 सफेद संतुलन──
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、 केवल Y का सुपर रिज़ॉल्यूशन मॉडल संसाधित करना
- **灰度（Grayscale）**:光学字符识别(ऑप्टिकल चरित्र पहचान, ओसीआर) 、文档模型,以及颜色是干扰变量而不是信号的场景──

आरजीबी 转灰度 बढ़ी हुई है, औसत नहीं, क्योंकि मानव आंखें लाल नीले रंग की तुलना में हरे रंग के प्रति अधिक संवेदनशील हैंः

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (अवलोकन अनुपात, आकार परिवर्तन, और अंतराल)

प्रत्येक मॉडल में निश्चित इनपुट आकार होते हैं, अधिकांश इमेजनेट में 224x224 के लिए वर्गीकृत होते हैं, आधुनिक परीक्षक 384x384 या 512x512 के लिए होते हैं।

- **缩放短边，再中心裁剪**: मानक ImageNet 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**: सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी चित्रों को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, और सभी को बनाए रखें, सभी को बनाए रखें, सभी को बनाए रखें, और सभी को बनाए रखें, सभी को बनाए रखें, और सभी को बनाए रखें, सभी को बनाए रखें, और सभी को बनाए रखें, सभी को बनाए रखें, जो कि वे बनाए रखें, और सभी को बनाए रखें, जो कि वे बनाए रखें, ताकि वे बनाए रखें, कि वे बनाए रखें, कि वे बनाए रखें, ताकि वे, कि वे, कि वे, कि वे, कि वे, कि वे, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए रखें, बनाए,
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何,许多分类任务可接受──

नव पुरान नेटगग असंतुष्ट समय, प्लग-वेल विधि निर्धारित करती है कि मध्य चित्र कैसे गणना करेंः

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

 अनुभव नियम: द्वि-लाइनर, द्वि-तरह या लैंचोस के साथ सामग्री देखने के लिए, जिसमें निकटतम पड़ोस के साथ पूर्ण श्रेणी आईडी सामग्री शामिल है।

```figure
conv-output-size
```

## 动手实现(यह निर्माण)

### 第 1 步:构建图像张量并检查形状(चरण 1: एक छवि Tensor बनाने और उसके आकार की जांच)

पते से बना छवि शुरू, पहला प्रयोग केवल NumPy पर निर्भर करता है 离线运行── फाइल解码是独立边界:JPEG या PNG 解码器 एक बार वापस RGB 字节, बाद के 张量操作就完全相同──

```python
import numpy as np

def synthetic_rgb(h=128, w=192, seed=0):
    rng = np.random.default_rng(seed)
    yy, xx = np.meshgrid(np.linspace(0, 1, h), np.linspace(0, 1, w), indexing="ij")
    r = (np.sin(xx * 6) * 0.5 + 0.5) * 255
    g = yy * 255
    b = (1 - yy) * xx * 255
    rgb = np.stack([r, g, b], axis=-1) + rng.normal(0, 6, (h, w, 3))
    return np.clip(rgb, 0, 255).astype(np.uint8)

arr = synthetic_rgb()

print(f"type:   {type(arr).__name__}")
print(f"dtype:  {arr.dtype}")
print(f"shape:  {arr.shape}     # (H, W, C)")
print(f"min:    {arr.min()}")
print(f"max:    {arr.max()}")
print(f"pixel at (0, 0): {arr[0, 0]}")
```

预期输出:`shape: (H, W, 3)``dtype: uint8`, सीमा `[0, 255]`不管字节来自相机、图像解码器还是这个合成生成器, ये सभी विशिष्ट解码表示

### 第 2 步:拆分通道并重排布局(चरण 2: विभाजन चैनल और पुनर्गठन लेआउट)

R、G、B से अलग होकर, फिर से HWC से PyTorch के CHW में परिवर्तित हो जाओ

```python
R = arr[:, :, 0]
G = arr[:, :, 1]
B = arr[:, :, 2]
print(f"R shape: {R.shape}, mean: {R.mean():.1f}")
print(f"G shape: {G.shape}, mean: {G.mean():.1f}")
print(f"B shape: {B.shape}, mean: {B.mean():.1f}")

arr_chw = arr.transpose(2, 0, 1)
print(f"\nHWC shape: {arr.shape}")
print(f"CHW shape: {arr_chw.shape}")
```

तीन ग्रेडिय़ूटी प्लेन, प्रत्येक मार्ग एक।

### 第 3 步:灰度与 HSV 转换(चरण 3: ग्रेस्केल और HSV रूपांतरण)

पहले शक्ति और ग्रेड बढ़ाएं, फिर आरजीबी को एचएसवी तक प्राप्त करें।

```python
def rgb_to_grayscale(rgb):
    weights = np.array([0.299, 0.587, 0.114], dtype=np.float32)
    return (rgb.astype(np.float32) @ weights).astype(np.uint8)

def rgb_to_hsv(rgb):
    rgb_f = rgb.astype(np.float32) / 255.0
    r, g, b = rgb_f[..., 0], rgb_f[..., 1], rgb_f[..., 2]
    cmax = np.max(rgb_f, axis=-1)
    cmin = np.min(rgb_f, axis=-1)
    delta = cmax - cmin

    h = np.zeros_like(cmax)
    mask = delta > 0
    argmax = np.argmax(rgb_f, axis=-1)
    rmax = mask & (argmax == 0)
    gmax = mask & (argmax == 1)
    bmax = mask & (argmax == 2)
    h[rmax] = ((g[rmax] - b[rmax]) / delta[rmax]) % 6
    h[gmax] = ((b[gmax] - r[gmax]) / delta[gmax]) + 2
    h[bmax] = ((r[bmax] - g[bmax]) / delta[bmax]) + 4
    h = h * 60.0

    s = np.divide(delta, cmax, out=np.zeros_like(delta), where=cmax > 0)
    v = cmax
    return np.stack([h, s, v], axis=-1)

gray = rgb_to_grayscale(arr)
hsv = rgb_to_hsv(arr)
print(f"gray shape: {gray.shape}, range: [{gray.min()}, {gray.max()}]")
print(f"hsv   shape: {hsv.shape}")
print(f"hue range: [{hsv[..., 0].min():.1f}, {hsv[..., 0].max():.1f}] degrees")
print(f"sat range: [{hsv[..., 1].min():.2f}, {hsv[..., 1].max():.2f}]")
print(f"val range: [{hsv[..., 2].min():.2f}, {hsv[..., 2].max():.2f}]")
```

输出色相以度计,和度和明度在 [0, 1]── यह ओपनसीवी के साथ है `hsv_full`约定一致──

### 第 4 步:归一化、标准化及其逆变换(चरण 4: इसे सामान्यीकरण, मानकीकरण और उलट)

मूल अक्षर से पूर्व प्रशिक्षण छविनेट 模型要求 की सटीक मात्रा में परिवर्तित, पुनः परिवर्तित, पुनः परिवर्तित

```python
mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
std = np.array([0.229, 0.224, 0.225], dtype=np.float32)

def preprocess_imagenet(rgb_uint8):
    x = rgb_uint8.astype(np.float32) / 255.0
    x = (x - mean) / std
    x = x.transpose(2, 0, 1)
    return x

def deprocess_imagenet(chw_float32):
    x = chw_float32.transpose(1, 2, 0)
    x = x * std + mean
    x = np.clip(x * 255.0, 0, 255).astype(np.uint8)
    return x

x = preprocess_imagenet(arr)
print(f"preprocessed shape: {x.shape}     # (C, H, W)")
print(f"preprocessed dtype: {x.dtype}")
print(f"preprocessed mean per channel:  {x.mean(axis=(1, 2)).round(3)}")
print(f"preprocessed std  per channel:  {x.std(axis=(1, 2)).round(3)}")

roundtrip = deprocess_imagenet(x)
max_diff = np.abs(roundtrip.astype(int) - arr.astype(int)).max()
print(f"roundtrip max pixel diff: {max_diff}    # should be 0 or 1")
```

प्रत्येक मार्ग का औसत मूल्य शून्य के निकट होना चाहिए, मानक अंतर एक के निकट होना चाहिए।`transforms.Normalize`调用内部工作──

### 第5 步:从零调整图像大小(चरण 5: खरोंच से आकार बदलें)

हाल ही में प्रत्येक आउटपुट को एक स्रोत विज़ुअल में डाला जाएगा। दो-लाइनर插值 चारों ओर चार विज़ुअल को मिलाकर पाया जाएगा।

```python
def resize_coordinates(source_length, target_length):
    if target_length == 1:
        return np.zeros(1, dtype=np.float32)
    return np.linspace(0, source_length - 1, target_length, dtype=np.float32)

def nearest_resize(image, target_height, target_width):
    y = np.rint(resize_coordinates(image.shape[0], target_height)).astype(int)
    x = np.rint(resize_coordinates(image.shape[1], target_width)).astype(int)
    return image[y[:, None], x[None, :]]

def bilinear_resize(image, target_height, target_width):
    y = resize_coordinates(image.shape[0], target_height)
    x = resize_coordinates(image.shape[1], target_width)
    y0 = np.floor(y).astype(int)
    x0 = np.floor(x).astype(int)
    y1 = np.minimum(y0 + 1, image.shape[0] - 1)
    x1 = np.minimum(x0 + 1, image.shape[1] - 1)
    wy = (y - y0)[:, None, None]
    wx = (x - x0)[None, :, None]

    source = image.astype(np.float32)
    top = source[y0[:, None], x0[None, :]] * (1 - wx)
    top += source[y0[:, None], x1[None, :]] * wx
    bottom = source[y1[:, None], x0[None, :]] * (1 - wx)
    bottom += source[y1[:, None], x1[None, :]] * wx
    result = top * (1 - wy) + bottom * wy
    return np.clip(np.rint(result), 0, 255).astype(image.dtype)

target_height = arr.shape[0] * 3
target_width = arr.shape[1] * 3
nearest = nearest_resize(arr, target_height, target_width)
bilinear = bilinear_resize(arr, target_height, target_width)

def local_roughness(x):
    gy = np.diff(x.astype(float), axis=0)
    gx = np.diff(x.astype(float), axis=1)
    return float(np.abs(gy).mean() + np.abs(gx).mean())

for name, out in [("nearest", nearest), ("bilinear", bilinear)]:
    print(f"{name:>8}  shape={out.shape}  roughness={local_roughness(out):6.2f}")
```

हाल ही में कठोर किनारे पर रखा गया है, इसलिए कड़वा स्तर सबसे अधिक है। द्वि-लाइनर अधिक समतल है, क्योंकि प्रत्येक नए चित्र को दो स्थानों पर मिश्रित किया जाता है।

## 实际应用(इसे उपयोग करें)

PyTorch में समर्थन बैच और उपकरण की मात्रा पर एक ही ऑपरेशन निष्पादित करना। नीचे कोड संक्षिप्त करने के लिए छोटा किया गया है।

```python
import torch
import torch.nn.functional as F

image_hwc = torch.from_numpy(synthetic_rgb(256, 320))
batch = image_hwc.permute(2, 0, 1).unsqueeze(0).float() / 255.0

height, width = batch.shape[-2:]
scale = 256 / min(height, width)
resized_height = round(height * scale)
resized_width = round(width * scale)
batch = F.interpolate(
    batch,
    size=(resized_height, resized_width),
    mode="bilinear",
    align_corners=False,
    antialias=True,
)

top = (resized_height - 224) // 2
left = (resized_width - 224) // 2
batch = batch[:, :, top:top + 224, left:left + 224]

mean = torch.tensor([0.485, 0.456, 0.406]).view(1, 3, 1, 1)
std = torch.tensor([0.229, 0.224, 0.225]).view(1, 3, 1, 1)
batch = (batch - mean) / std

print(f"tensor dtype: {batch.dtype}")
print(f"batched shape: {tuple(batch.shape)}")
print(f"per-channel mean: {batch.mean(dim=(0, 2, 3)).tolist()}")
print(f"per-channel std:  {batch.std(dim=(0, 2, 3)).tolist()}")
```

चार चरणों को सख्ती से निष्पादित करना होगा: 字节转浮点并从 HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-vision-preprocessing-audit.md`: एक मॉडल कार्ड या डेटाबेस कार्ड को टीम के लिए परिवर्तित करना होगा का पालन करना होगा सटीक पूर्व-प्रक्रिया अपरिवर्तनीय मात्रा सूची के सुझाव शब्द।
- `outputs/skill-image-tensor-inspector.md`: चित्र आकार, मात्रा या संख्या, रिपोर्ट प्रकार, ढांचा, दायरा और इसकी उपस्थिति आदिम, वर्गीकरण या मानकीकृत डेटा की कौशल को निर्धारित करें।

## 练习(अनुশীলन)

1. **（简单）**चार अलग-अलग रंगों के 2x2 आरजीबी `uint8`संख्या                                                                                                                                                                                                                                                               
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数,使任意 uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量,通过学习 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`और निष्कर्ष, सत्यापन आउटपुट में फ़ॉवरपॉइंट त्रुटि में मेल खाने वाले हाथों से लिखना`rgb_to_grayscale`. 1x1 卷卷 में क्या क्लासिक रंग बदल सकते हैं?

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 像素（Pixel） | “彩色方块” | 网格一个位置的光强采样；彩色三个数，灰度一个数 |
| 通道（Channel） | “颜色” | 堆叠成图像张量的并行空间网格之一；HWC 最后一轴，CHW 第一轴 |
| HWC / CHW | “形状” | 图像张量轴顺序：磁盘和 PIL 用 HWC，PyTorch、cuDNN 用 CHW |
| 归一化（Normalize） | “缩放图像” | 除以 255 让像素位于 [0, 1]，必要但不充分 |
| 标准化（Standardize） | “零中心化” | 逐通道减均值、除标准差，使输入分布匹配训练分布 |
| 灰度转换（Grayscale conversion） | “平均通道” | 用 0.299/0.587/0.114 加权求和，匹配人眼亮度感知 |
| 插值（Interpolation） | “缩放怎样选像素” | 新旧网格不对齐时决定输出值的规则；标签用最近邻，训练用双线性，显示用双三次 |
| 纵横比（Aspect ratio） | “宽除以高” | 区分“缩放并填充”与“缩放并拉伸”的比例 |

## 延伸阅读( आगे पढ़ना)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf): स्पष्ट व्याख्या क्यों है इतने रंग अंतरिक्ष, और जब प्रत्येक महत्वपूर्ण है
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html)उत्पादन में वास्तविक संरचना के उपयोग का पूर्ण परिवर्तन
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg):直观讲解色度子采样、离散余弦变换(डिस्क्रेट कॉस्मीन ट्रांसफॉर्म,DCT), तथा जेपीईजी को क्यों कोडित किया जाए YCbCr और RGB नहीं
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html):`mean=[0.485, 0.456, 0.406]`का अधिकार स्रोत, और मॉडल के संग्रह में मॉडल क्यों यह मांग
