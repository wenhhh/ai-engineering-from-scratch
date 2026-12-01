# 图像基础:像素、通道与颜色空间(مبادئ الصورة  البيكسلات، القنوات، الفضاء اللون)

> الصورة هي كمية ضخمة من قيمة الاستخدام الضوئية. كل نموذج فيديو ستستخدمه يبدأ في ذلك.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 學习目標 (تعليم أهداف)

- شرح كيفية تفريق المشهد المتواصل إلى الصور، وكذلك سبب اتخاذ القرارات عن النموذج
- وضع الصور كمجموعة NumPy
- في تحويل بين RGB 灰度 HSV و YCbCr، تشرح سببا وجود كل لون في الفضاء
-  صارمة حسب التدريبات المسبقة PyTorch  تصميمات النموذج البصري لتنفيذ تصنيفات تصنيفية

## مشكلة (المشكلة)

ستقرأ كل مقالة ستقوم بتنزيل كل محاولة للتدريب المستخدمة في كل API، وكل ما يفترض أن يتم إدخالها باستخدام إصدار محدد`float32`أنتِ تدخلين`uint8`الصورة، فإنه لا يزال يعمل، ولكن  إصدار القمامة. إلى RGB  التدريبات الإنترنت إدخال BGR، معدل التأكد سوف تنخفض عشرة مئات نقطة.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每个技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

في نهاية هذا الدور، سوف تفهم ما هو مثلث، لماذا كل مثلث لديه ثلاثة أرقام بدلا من واحد، وماذا تم القيام به فعليا باستخدام ImageNet 统计统计化، وكيفية تغيير المرحلة التالية من التعليمات المخصصة.

## مفهوم (المفهوم)

### 完整预处理流程速览 ((خط الأنابيب الكاملة للتعليم المسبق في نظرة واحدة)

جميع أنظمة الإنتاج البصري هي نفس سلسلة التغييرات المُتعكسية.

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

الحجم الاحمر والزرقاء يحتوي على 80% من الفشل في الصمت:

### 像素是采样值,不是方块 ((بيكسل هو عينة, وليس مربع)

相机传感器统计落到微型探测器网格上的光子── كل探测器 في فترة قصيرة من الزمن يجمع الضوء، والإصدار وارتفاع الضغط مع عدد الضوء، وإعادة تقديم الضغط المتفرق إلى عدد كامل──

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

هناك خيارين في هذه الخطوة، يحددون حدود كل شيء:

- **空间采样（Spatial sampling）**تحديد المشهد في كل وجهة نظر هناك عدد كبير من المراقبين.
- **强度量化（Intensity quantization）**قرر الاضرار تقسيم أكثر بكم. 8 بيتر لديها 256 درجة، هو عرض المعايير. 10、12、16 بيتر توفر تقدم أكثر سلاسة، لالتصوير الطبية、高动态范围 ((طول ديناميكي مرتفع، HDR) ومركز حاسوب الأصل.

الصورة ليست مربع ملونة ذات مساحة ، بل قياس واحد. عندما تقوم بتعديل الحجم أو التدوير ، فأنت تقوم بتعديل الاختبار على شبكة القياس.

### لماذا هناك ثلاثة قنوات ؟

 تحديد كل جهاز استكشاف في الطيف المرئي، الحصول على الدرجة الحمراء.‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

三不奇怪──深度相机增加 Z通道,卫星增加红外和紫外波段──医学扫描常为单通道(X光、CT) 或多通道(高光谱)──通道数位于最后轴,卷积层学习跨通道混合──

### 两种布局约定:HWC و CHW ((تعارفان على ترتيبات: HWC و CHW)

مع واحد، نوعين من الترتيبات، كل واحد يختار نوعا ما.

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

CHW وجودها بسبب حلقة النواة على طول H、W 滑动。 المحورات المحورية موجودة، مما يجعل كل النواة ترى كل المحورات المتواصلة في الصفحة الثانية، من السهل التقييم.

ستقوم بإدخال 1000 مرة

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

إعدادات النظام:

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

### 字节范围与数据类型(متراوح البايت و dtype)

ثلاثة أساسيات:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练──ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`.`std=[0.229, 0.224, 0.225]`، هو كل ImageNet  التدريب مجموعة من ثلاثة اتجاهات الحسابات متوسط القيمة والفرق المعيارية، في الحساب على الصور المحددة إلى [0, 1] .`uint8`, هو التطبيق المشاهد الأكثر شيوعا من فشل الصمت

### 颜色空间及其存在理由 ((مساحات الألوان ولماذا توجد)

RGB هو شكل استيعاب، ولكن ليس دائماً هو أكثر نموذج استخداماً.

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

多数现代 CNN 接收 RGB──:

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: كلاسيكي كومبيوتر فيديو كود ٬ حسب اللون تقسيم ٬ بيكيبينغ ٬
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、 فقط معالجة Y 超分辨率模型。
- **灰度（Grayscale）**:光学字符识别(Optical Character Recognition,OCR) 、文档模型,以及颜色是干扰变量而不是场景信号──

الـ RGB  转灰度 هي زيادة في الـ 权和 وليس متوسطاً، لأن العين البشرية أكثر حساسية لللون الأخضر من الـ 红蓝:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 ((نسبة الجانب، إعادة الحجم، والترابط)

كل نموذج لديه مقاس إدخال ثابت، معظم الصور شبكة التفريق هي 224x224، والمتفصليات الحديثة 384x384 أو 512x512.

- **缩放短边，再中心裁剪**: معيار ImageNet 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**: الحفاظ على التوازن بين جميع الصور، إضافة الأسود.
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何, للعدد من المهام

في الوقت الذي لا يتوافق فيه النظام الجديد، فإن طريقة إضافة القيمة تعتبر كيفية حساب الصور الوسطى:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

قواعد التجربة: تدريب مع خطين، للمشاهدة البشرية المواد مع ثلاث مرات أو Lanczos، تحتوي على عدد كامل من المواد التي تعتبر من نوعها.

```figure
conv-output-size
```

## 动手实现(بنيها)

### 第 1 步:构建图像张量并检查形状(خطوة 1: بناء تنسور الصورة وتفتيش شكلها)

من تحديد الصورة المكونة ابتداء، جعل التجربة الأولى تعتمد فقط على NumPy 离线运行──文件解码是独立边界:JPEG أو PNG 解码器 مرة واحدة العودة إلى RGB 字节، بعد ذلك 张量操作就完全相同──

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

预期输出:`shape: (H, W, 3)`.`dtype: uint8`، نطاق`[0, 255]`不管字节来自相机、图像解码器还是这个合成生成器,这是典型的解码表示

### 第2 步:拆分通道并重排布局(خطوة 2: تقسيم القنوات وإعادة ترتيب ترتيبها)

分別取出 R、G、B,再从HWC 转变为Pytorch 的CHW──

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

ثلاثة مستوى من الدرجة، لكل طريق واحد.

### 第3 步:灰度与HSV 转换(خطوة 3: تحويلات على المستوى الرمادي وHSV)

قبل القيام بالزيادة والحجم، وإعادة التنفيذ من قبل لتحقيق RGB إلى HSV.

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

输出色相以度计,和度和明度在 [0, 1]──`hsv_full`约定一致‬

### 第 4 步:归一化、标准化及其逆变换(خطوة 4: تطبيعها وتوحيدها وتعديلها)

من الخطوط الأصلية إلى التدريبات الزمنية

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

كل طريق متوسط يجب أن يقترب من الصفر، والمعيار مختلفة تقريبا 1.`transforms.Normalize`调用内部工作──

### 第5 步: من零调整图像大小(خطوة 5: إعادة الحجم من الصفر)

Recent neighbour will each output coordinate into one source image. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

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

الحفاظ على الجوار الصلب ، لذلك القاسية أعلى. التشابهات الثنائية أكثر سلاسة ، لأن كل صورة جديدة في كل محور مختلطة بمواقع اثنين.

## 实际应用(استعمل ذلك)

يقوم PyTorch بتنفيذ نفس العملية على حجم الجملة والجهاز.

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

أربع خطوات يجب تنفيذها بشكل صارم: 字节转浮点并从HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-vision-preprocessing-audit.md`: تحويل نموذج البيانات إلى فريق يجب أن تتبع تحديدات التحضير المحددة
- `outputs/skill-image-tensor-inspector.md`: تحديد شكل الصورة حجم أو مجموعة، نوع التقارير، المخططات، المدى والذي يبدو كأنه من المهارات الأصلية أو التوحيد أو تقييم البيانات.

## 练习(تمارين)

1. **（简单）**إنشاء 4 ألوح مختلفة من 2x2 RGB`uint8`عدد المجموعات: من HWC 转 CHW 再转回, طباعة شكلين, اثبات往返 حفظ جميع القيم:
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数,使任意 uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量,通过学习RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`و في نهاية المطاف، التحقق من الناتج في الفجوة في الخطأ`rgb_to_grayscale`◊ ما هي الكلاسيكية لون الفضاء تغيير يمكن أن يكتب في 1x1 卷积؟

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf): شرح واضح لماذا يوجد الكثير من الألوان في الفضاء، ومتى تكون هذه الألوان مهمة
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): عملية تغيير كاملة في استخدام المكونات العملية
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg):直观讲解色度子采样、离散余弦变换(Discrete Cosine Transform,DCT) ، وكذلك JPEG لماذا يعد YCbCr وليس RGB
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html):`mean=[0.485, 0.456, 0.406]`مصدر السلطة، وكذلك ما يطلبه النموذج في المكتبة
