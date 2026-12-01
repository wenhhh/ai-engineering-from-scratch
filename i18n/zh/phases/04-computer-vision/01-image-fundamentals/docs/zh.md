# 图像基础:像素、通道与颜色空间(图像基础 像素,道,颜色空间)

> 图像是光样本的构成量.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 解释连续场景如何分化为像素,以及采样和量化决策为什么决定下游模型的上限
- 将图像作为NumPy 数组读取、切片和检查,并熟练切换HWC与CHW布局
- 在RGB、灰度、HSV和YCbCr之间转换,说明各色空间存在的原因
- 严格按预训 PyTorch 视觉模型的要求执行像素级预处理:归结,标准化,调整大小,通道优先

## 问题问题问题

你将阅读的每篇论文, 下载的每一个预训权重,调用每个视觉API,都假设输入采用特定编码.`float32`你是个传递者.`uint8`图像,它仍然运行,但却输出垃圾. 进入RGB 训练网络输入BGR,准确率会下降10百分点. 模型需要输入优先,你却给了输入的通道末端,第一卷积层便把高度视为通道特征. 这些都不报错,只会毁掉标标,让你花一周时间追踪其实藏在文件加载方式中的错误.

知道卷积在滑动后,卷积并不复杂――难点是,相机、JPEG 解码器、PIL、OpenCV、火视觉 和 CUDA 内核对图像的理解不同――每个技术都有自己的轴序、字节范围和通道约定――视觉工程师分不清这些,就会交付错误流水线――

通过图像网统计统计统计,实际上做了什么,以及如何切换后续课程默认使用的两种布局.

## 概念:概念

### 完整预处理流程速览 (一眼看完整的预处理管道)

所有的生产视觉系统都是相同的可逆变化.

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

红蓝两方框承载了80%的沉默失败:缺少标准化和布局错误.

### 像素是采样值,不是方块 (像素是样本,不是方形)

相机传感器统计落在微型探测器网格上的光子――每一个探测器在一小段时间内积累光,输出与光子数量相比例的电压,再将电压分散为整数――一个探测器对应一个像素――

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

这一步有两个选择,它们决定下游的上限:

- **空间采样（Spatial sampling）**决定场景每度视角有多少探测器――太少会产生边缘(混叠,Aliasing),太多则使储存和计算爆炸――
- **强度量化（Intensity quantization）**电压分比较细. 8 比特有 256 级,是显示标准. 10、12、16 比特提供更平滑的渐变,对医学成像、高动态范围很重要.

像素不是面积的彩色方块,而是一次测量.

### 为什么是三个通道?

单个探测器统计整个可见光谱中的光子,得到灰度――要得到颜色,传感器使用红绿蓝镜马赛克覆盖网格――去马赛克 (去马赛克) 之后,每个空间位置有三个整数,分别表示附近的红绿、蓝镜探测器的响应――这些三整数是像素的RGB三元组――

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

三不奇怪. 度相机增加Z通道,卫星增加红外和紫外波段.

### 两种布局约定:HWC与CHW (两个布局公约:HWC和CHW)

同一张量,两种顺序,各种选择一种.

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

由于卷积核沿 H、W 滑动.通道轴在前,使每个核看到各通道连续的二维平面,便于向量化.磁盘格式保留HWC,因为它符合传感器输出扫描线的方式.

你会输入上千次的转换:

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

存储布局可视化:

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

### 字节范围与数据类型 (字节范围和d类型)

基本的规则:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`,我知道.`std=[0.229, 0.224, 0.225]`整整个图像网训练集三通道的算术平均值与标准差,在归结为 [0, 1] 的像素上计算.`uint8`声是最常见的声失败.

### 颜色空间及其存在理由

RGB 是采集格式,但并不总是模型最有用的表示.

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

多数现代CNN 接收RGB──以下场景会遇到其他空间:

- **HSV（色相、饱和度、明度，Hue Saturation Value）**根据颜色分开,白平衡.
- **YCbCr（亮度与色度）**读取JPEG内部,视频流水线,仅处理Y的超分辨率模型.
- **灰度（Grayscale）**光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符识别:光学字符:光学字符:光学字符:光学字符:光学

转灰度是加权和,不是平均,因为人眼对绿色更敏感于红蓝:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (面积比,重尺寸和插值)

每个模型都有固定输入尺寸,大多数图像网分类器为224x224,现代检测器为384x384或512x512――图像很少正确匹配――三种重要选择:

- **缩放短边，再中心裁剪**标准图像网配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**检测与OCR的标准方法.
- **直接缩放到目标**拉伸图像──便宜但扭曲几何,可接受许多类任务──

新旧网格不对齐时,插值方法决定如何计算中间像素:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

经验规则:使用双线性训练,供人观看的材料使用双三次或兰茨,包含整数类别ID的内容,使用近邻.

```figure
conv-output-size
```

## 动手实现(建立它)

### 第1步:构建图像张量并检查形状(第一步:构建图像子并检查其形状)

从确定性合成图像开始,使第一个实验仅依赖于NumPy、离线运行──文件解码是独立边界:JPEG或 PNG 解码器一旦返回RGB字节,后续张量操作就完全相同──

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

预期输出:`shape: (H, W, 3)`,我知道.`dtype: uint8`范围`[0, 255]`◎不管字节来自相机、图像解码器还是这个合成生成器,这是典型的解码表示──

### 第2步:拆分通道并重排布局(步骤2:分开道,重新排序布局)

分别取出R、G、B,再从HWC转化为Pytorch的CHW──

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

只有重排轴;内存布局允许时,不一定需要复制数据.

### 第3步:灰度与HSV转换(步骤3:灰度和HSV转换)

首先加权和灰度,再手动实现RGB到HSV.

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

输出色相以度计,和度和明度在 [0, 1]──这与OpenCV的`hsv_full`约定一致.

### 第4步:归一化、标准化及其反变换(步骤4:规范化,标准化和反转)

从原始字节转为预训练 图像网 模型要求的精确张量,再转回来──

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

每通道平均值应接近零,标准差接近一.`transforms.Normalize`调用内部工作――

### 第五步:从零调整图像大小(第五步:从零重新尺寸)

最近邻居将每个输出插座进入一个源像素――双线性插值找到四个像素周围,按距离混合――下面两种实现都使用端点对齐坐标,使首尾源像素固定――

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

最近的邻居保留硬边缘,因此粗度最高――双线性更平滑,因为每个新像素在各轴混合两个位置――可运行配套代码用Catmull-Rom三次核,将相同可分离思想扩展到每个轴四边点,无需图像库即可打印三种结果――

## 实际应用 (使用它)

支持批次和设备的张量,执行相同操作. 下代码缩短到短边,中心剪切,逐通道标准化,生成预训练模型要求的NCHW张量.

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

四步必须严格执行:字节转浮点并从HWC转NCHW,短边缩至256,中心裁剪224x224,再减减ImagenNet平均值,除标准差.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-vision-preprocessing-audit.md`模型卡或数据集卡转换为团队必须遵守的精确预处理不变量清单的提示词.
- `outputs/skill-image-tensor-inspector.md`图像形状,图像类型,布局,范围以及其原始或归纳或标准化数据的技能.

## 练习(练习)

1. **（简单）**创建有四种不同颜色的2x2RGB`uint8`数组――从HWC 转 CHW 再转回,打印两种形状,证明往返保留所有值――
2. **（中等）**编写`standardize(img, mean, std)`及逆函数,使任意的图像通过`roundtrip_max_diff <= 1`测试──同调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 图像网 标准化张量,通过学习RGB 加权混合为单灰度通道的1x1卷积──权重初始化为`[0.299, 0.587, 0.114]`结论,验证输出在浮点差异内匹配手写`rgb_to_grayscale`,还有什么经典的颜色空间变化可以写成1x1卷?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf)清晰解释为什么有这么多颜色空间,以及它们的重要性
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html)生产中实际组合使用的完整变换流程
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg)直接观讲解色度子采样、离散余弦变换(分离的宇宙变化,DCT),以及JPEG为编码YCbCr而不是RGB
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)其他:`mean=[0.485, 0.456, 0.406]`权力来源以及模型库中的模型为什么要求它
