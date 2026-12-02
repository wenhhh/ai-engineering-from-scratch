# 图像基础:像素、通道与颜色空间(مبنای تصاویر  پیکسل ها، کانال ها، فضاهای رنگی)

> 图像是光采样值构成的张量―― هر مدل تصویری که شما استفاده خواهید کرد با این واقعیت به عنوان نقطه شروع است――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- توضیح اینکه چگونه صحنه های مداوم به تصاویر تقسیم می شوند و همچنین تصمیم گیری های نمونه گیری و اندازه گیری که به محدودیت های بالای مدل پایین می آید
- به عنوان NumPy 数组读取、切片和检查,并熟练切换 HWC与CHW布局
- در میان RGB 灰度 HSV و YCbCr، توضیح دادن دلایل وجود هر رنگ فضایی
-  سختی مطابق پیش تربیتی PyTorch  نیازها مدل دید انجام مثلس درجه پیش تربیتی:归归化、标准化、调整大小、通道优先

## 问题(مشکل)

هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر مقاله ای که می خوانید، هر نسخه ای را از آن استفاده کنید.`float32`تو وارد شدي`uint8`图像, it will still run, but it will still output garbage. به BGR, the accuracy rate will drop by ten hundred points. 图像, it will still run, but it will output garbage. به BGR, the accuracy rate will drop by ten hundred points. 图像, it will still run, but it will output garbage. به BGR, the accuracy rate will drop by ten hundred points. 图像, it will still run, but it will output garbage. به BGR, the accuracy rate will drop by ten hundred points. 图像, it will still run, but it will still output garbage. 图像, it will still run, but it will output garbage. 图像, but it will still run. 图像, but it will still output garbage. 图像, but it will output garbage. 图像, but it will destroy indicators. 图像, but it will cut through the BGR, but it will cut through the BGR. 图像, but it will run through the highway. 图像, but it will run through the highway as a feature of the highway.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每个技术有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

در پایان این دوره، شما می توانید درک کنید که یک تصویر چیست، چرا هر تصویر سه عدد دارد و نه یک،  با استفاده از آمار ImageNet  به طور عملی چه کاری انجام داده و چگونه از دو یا سه طرح استفاده شده از دوره های بعدی استفاده کنید.

## مفهوم

### 完整预处理流程速览 ((تمام خط لوله های پیش پردازش در یک نگاه)

تمام سیستم های تولید و مشاهده یک سری از تغییرات قابل برگشت هستند.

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

红蓝两个方框承载了80%的沉默失败:缺少标准化和布局错误――

### 像素是采样值,不是方块(یک پیکسل نمونه ای است، نه یک مربع)

相机传感器统计落到微型探测器网格上的光子―― هر探测器 در یک段时间积累光,输出与光子数量的比例电压,再将电压分散为整数―― یک探测器对应一个像素――

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

دو انتخاب وجود داره که بر هرچیزی که می گذره، تاثیر می گذارد:

- **空间采样（Spatial sampling）**تصمیم گیری صحنه هر نقطه نظر وجود دارد چند دستگاه جستجوگری.
- **强度量化（Intensity quantization）**تصمیم گیری برقی تقسیم بیشتر细细.8 比特有 256 级,是显示标准.10、12、16 比特提供更平滑渐变,对医学成像、高动态范围很重要.

像素 یک مربع رنگین با مساحت نیست، بلکه یک اندازه گیری است.

### چرا سه راه هست؟

 یک ردیاب واحد به طور کلی در طیف بینایی نورها را می شناسد، خاکستری می یابد.  باید رنگ را بدست آورد.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از آن استفاده کند.  باید از این روش استفاده کند.  باید از این روش استفاده کند.

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

三不奇怪──深度相机增加Z通道,卫星增加红外和紫外波段──医学扫描常为单通道(X光、CT) 或多通道(高光谱)──通道数位于最后一轴,卷积层学习跨通道混合──

### 两种布局约定:HWC与CHW(دو کنوانسیون طرح:HWC و CHW)

به دو دسته از دسته بندی ها، هر کدام یک را انتخاب می کنند.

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

CHW وجود دارد به دلیل پیچیدگی هسته ای در امتداد H、W 滑动。通道轴在前, تا هر هسته ببینید هر通道连续的二维平面, آسان به سمت量化。 شکل دیسک حفظ HWC, زیرا آن را مطابق با روش سنسور ها در خارج از خط اسکنینگ。

شما وارد میشه 1000 بار

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

ساختار داخلی:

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

### 字节范围与数据类型(بایت های محدوده و dtype)

سه نوع اصلی:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]``std=[0.229, 0.224, 0.225]`, در کل آموزش ImageNet  آموزش مجموعه سه راه متوسط و استاندارد تفاوت حسابداری، در محاسبه بر روی تصاویر به [0, 1] در مورد نیاز استاندارد کردن تعداد نقطه های فلو مدل واردات اصلی `uint8`، است استفاده از دید رایج ترین خاموشی شکست خورده است.

### 颜色空间 و علت وجود آن (چرا وجود دارند)

RGB یک شکل جمع آوری است، اما همیشه بهترین نشان دهنده مدل نیست.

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

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: کلاسیکی کامپیوتر دید کد٬ بر اساس رنگ تقسیم٬ سفید توازن٬
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、 فقط پردازش Y از مدل های فوق العاده وضوح
- **灰度（Grayscale）**:光学字符识别(光学字符识别,OCR) 文档模型,以及颜色是干扰变量而不是信号的场景――

RGB 转灰度 增权和, نه متوسط است, چون چشم انسان نسبت به سبز نسبت به قرمز آبی حساس تر است:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 ((نسب جنبه، تغییر اندازه و انترپولاسیون)

هر مدل دارای اندازه ورودی ثابت است، بیشتر ImageNet در دسته بندی ها 224x224، modern tester در 384x384 یا 512x512 است.

- **缩放短边，再中心裁剪**: استاندارد ImageNet 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**: حفظ طول و عرض و تمام تصاویر، اضافه کردن سیاه边――检测与OCR标准方法――
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何,对许多分类任务可接受──

در زمان جدید، روش اضافه کردن ارزش تصمیم می گیرد که چگونه تصاویر میانگین را محاسبه کند:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

قوانین تجربی: آموزش با دو خطی، برای مشاهده مواد با دو سه بار یا Lanczos، شامل تعداد کامل از دسته های ID محتوای با همسایه نزدیک.

```figure
conv-output-size
```

## 动手实现(بنیادش کنید)

### 第 1 步:构建图像张量并检查形状( مرحله 1: ساخت یک تنسور تصویر و بررسی شکل آن)

از تعیینیت ترکیب تصویر شروع، اولین آزمایش تنها به NumPy بستگی دارد.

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

预期输出:`shape: (H, W, 3)``dtype: uint8`، دامنه`[0, 255]`不管字节 از相机、图像解码器 یا این ترکیب تولید کننده است، این ها نماد نماد解码 هستند

### 第2 步:拆分通道并重排布局( مرحله 2: کانال ها را تقسیم کنید و طرح مجدد را ترتیب دهید)

分別取出R、G、B,再从HWC 转变为Pytorch的CHW──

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

سه سطح خاکستری، هر راه یک.CHW فقط در حال تدوین است.

### 第3 步:灰度与HSV 转换( مرحله 3: تبدیل خاکستری و HSV)

اول اضافه کردن قدرت و خاکستری، دوباره دست به دست به تحقق RGB تا HSV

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

输出色相以度计,和度和明度在 [0, 1]──`hsv_full`约定一致.

### 第4 步:归一化、标准化及其逆变换( مرحله 4: عادی سازی، استاندارد سازی و معکوس کردن آن)

از اصل字节转为预训 ImageNet 模型要求的精确张量,再转回来──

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

هر راه متوسط باید نزدیک به صفر باشد، استاندارد差 نزدیک به یک.`transforms.Normalize`调用内部工作。

### 第5 步: از零调整图像大小( مرحله 5: از نو اندازه گیری کنید)

اخیراً هر محاور خارج از محل قرار خواهد گرفت به یک تصویر منبع. دو خطی وارد شده به یک تصویر محور می شود.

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

در حالی که همسایه ی سخت در کنار هم باقی مانده است، بنابراین تقریباً بالاتر است. دو خطی تر است، زیرا هر تصویر جدید در هر محور دو موقعیت مخلوط است.

## 实际应用(استفاده کنید)

PyTorch در حمایت از دسته بندی و دستگاه ها در حجم انجام همان عملیات.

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

چهار مرحله باید به شدت اجرا شود:字节转浮点并从HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(باده اش)

本课产 出:

- `outputs/prompt-vision-preprocessing-audit.md`:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词――
- `outputs/skill-image-tensor-inspector.md`: به شکل تصویر، حجم یا عدد، نوع گزارش، طرح، دامنه و به نظر می رسد که مهارت های اولیه یا استاندارد سازی داده است.

## تمرینات

1. **（简单）** ایجاد 4 رنگ مختلف 2x2 RGB `uint8`تعداد:  از HWC 转 CHW 再转回, چاپ دو شکل, اثبات往返 حفظ تمام ارزش
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数,使任意 uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量,通过学习 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`و نتیجه گیری، تایید صادرات در نقطه خطا در متن`rgb_to_grayscale` چه رنگ هاي فضايي کلاسیک اي هست که مي تونيم به 1x1 卷卷 بنويسيم؟

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf)توضیح واضح: چرا فضای رنگین زیادی وجود دارد و چرا آنها مهم هستند
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): تولید در واقع استفاده از ترکیب کامل تغییر فرآیند
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg):直观讲解色度子采样、离散余弦变换(Discret Cosine Transform,DCT) و همچنین JPEG برای کدگذاری YCbCr و نه RGB
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html):`mean=[0.485, 0.456, 0.406]`منبع قدرت و همچنین مدل های موجود در کتابخانه چرا آن را نیاز دارند
