# 图像基础:像素、通道与颜色空间(Tầm nhìn về hình ảnh  Pixels, Channel, Color Spaces)

> Hình ảnh là lượng quang học mà bạn sẽ sử dụng.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích các trường hợp tiếp tục phân tán thành hình ảnh, cũng như lý do tại sao việc lựa chọn và định lượng quyết định quyết định giới hạn trên của mô hình
- Đặt hình ảnh như số hình số, đọc, cắt và kiểm tra, và làm quen với việc chuyển đổi HWC với CHW 布局
- Trong chuyển đổi giữa RGB, độ 灰度, HSV và YCbCr, giải thích lý do cho sự tồn tại của các màu không gian
-  nghiêm ngặt theo dự kiến đào tạo PyTorch  mô hình hình ảnh yêu cầu thực hiện các trình độ dự đoán xử lý:归一化、标准化、调整大小、通道优先

## 问题(Vấn đề)

Bạn sẽ đọc mỗi bài báo, tải xuống mỗi bài tập dự kiến, tải về mỗi video API, giả định nhập bằng mã cụ thể.`float32`, anh đang truyền tải`uint8`图像, nó vẫn sẽ chạy, nhưng 输出垃圾. 输入网络 RGB 训练的BGR,准确率会下降10%点. 模型需要通道优先, bạn lại đưa vào cuối通道,第一卷积层便把高度视为特征通道.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每个技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

Trong bài học này, hãy để các bài học khác của giai đoạn này được xây dựng trên nó. Vào cuối, bạn sẽ hiểu được hình ảnh là gì, tại sao mỗi hình ảnh có ba con số thay vì một, sử dụng ImageNet để thống kê thực sự làm gì, và làm thế nào để chuyển đổi các bài học tiếp theo sử dụng mặc định.

## 概念(The Concept)

### 完整预处理流程速览(Tổng đường ống xử lý trước khi xử lý một lần)

Tất cả hệ thống sản xuất hình ảnh đều là một chuỗi thay đổi có thể đảo ngược.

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

2 khung màu đỏ có 80% sự thất bại: thiếu tiêu chuẩn hóa và sai lầm bố cục.

### 像素是采样值,不是方块(Một pixel là một mẫu, không phải là một hình vuông)

相机传感器统计落到微型探测器网格上的光子―― mỗi探测器 trong một thời gian nhỏ tích lũy ánh sáng,输出 điện áp tương ứng với số lượng quang, tái định điện áp phân tán thành một số nguyên―― một探测器 đối phó với một hình ảnh――

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

Ở đây có hai lựa chọn, chúng quyết định giới hạn trên của mọi thứ:

- **空间采样（Spatial sampling）**Quyết định trường hợp mỗi góc nhìn có bao nhiêu máy dò.
- **强度量化（Intensity quantization）**quyết định điện áp phân chia nhiều hơn nhỏ. 8 比特有 256 级, là hiển thị tiêu chuẩn. 10、12、16 比特提供更平滑渐变, rất quan trọng đối với hình ảnh y tế.

像素 không phải là một khối màu có diện tích, mà là một phép đo.

### Tại sao là ba kênh?

单探测器统计 toàn bộ quang tử trong quang phổ có thể nhìn thấy, nhận được màu sắc, cảm biến sử dụng màu đỏ绿蓝镜马赛克覆盖网格.

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

三不奇怪──深度相机增加 Z通道,卫星增加红外和紫外波段──医学扫描常为单通道(X光、CT) 或多通道(高光谱)──通道数位于最后轴,卷积层学习跨通道混合──

### 两种布局约定:HWC与CHW (Hai quy định quy định:HWC và CHW)

Cùng một lượng, hai thứ tự, mỗi người chọn một cách khác nhau.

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

CHW tồn tại vì có một khối lượng hạt nhân dọc theo H、W 滑.

Bạn sẽ nhập vào 1000 lần chuyển đổi:

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

Nội dung:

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

### 字节范围与数据类型(khu vực vòng và dtype)

3 loại quy định chính:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]``std=[0.229, 0.224, 0.225]`, là toàn bộ tập hợp đào tạo của ImageNet, trong ba kênh, tính toán trung bình và chênh lệch tiêu chuẩn, được tính trên các hình ảnh được phân tích vào [0, 1].`uint8`, là ứng dụng quan điểm thường gặp nhất của sự yên tĩnh thất bại.

### 颜色空间及其存在理由(không gian màu sắc và tại sao chúng tồn tại)

RGB là một định dạng thu thập, nhưng không phải lúc nào cũng là biểu hiện hữu ích nhất của mô hình.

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

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: 经典计算机视觉代码、按颜色分分、白平衡──
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、只处理 Y 的超分辨率模型──
- **灰度（Grayscale）**:光学字符识别(Optical Character Recognition, OCR) 、文档模型,以及颜色是干扰变量而不是信号的场景──

RGB 转灰度 là tăng cường, không phải trung bình, vì mắt người nhạy cảm hơn với màu xanh lá cây so với màu xanh lá cây:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值(Tỷ lệ khía cạnh, quy mô lại, và phân cực)

Mỗi mô hình có kích thước nhập cố định, phần lớn các phân loại là 224x224, các máy kiểm tra hiện đại là 384x384 hoặc 512x512── hình ảnh rất ít phù hợp.

- **缩放短边，再中心裁剪**Định nghĩa: 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**: giữ qua và tất cả các hình ảnh, thêm bên đen.
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何, cho nhiều phân loại nhiệm vụ có thể chấp nhận──

Nó không phù hợp với thời gian, phương pháp插值 quyết định làm thế nào để tính toán giữa các hình ảnh:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

经验规则: tập luyện bằng hai đường, để người xem các tài liệu bằng hai ba lần hoặc Lanczos, chứa toàn bộ số lượng loại ID nội dung bằng gần đây.

```figure
conv-output-size
```

## 动手实现(Construit It)

### 第 1 步:构建图像张量并检查形状(Bước 1: Xây dựng một tensor hình ảnh và kiểm tra hình dạng của nó)

Từ xác định tính tạo hình ảnh bắt đầu, để thử nghiệm thứ nhất chỉ phụ thuộc vào NumPy 离线运行――文件解码是独立边界:JPEG或 PNG 解码器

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

预期输出:`shape: (H, W, 3)``dtype: uint8`, phạm vi`[0, 255]`不管字节 từ máy tính, máy giải mã hình ảnh hay máy tạo tổng hợp, đây là biểu hiện giải mã điển hình.

### 第 2 步:拆分通道并重排布局(Bước 2: Chia kênh và sắp xếp lại)

分別取出 R、G、B,再从 HWC 转变为 PyTorch 的 CHW──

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

Có 3 cỡ độ, mỗi đường dẫn là một. CHW chỉ có một cỡ trọng lượng; trong khi thiết kế trong bộ nhớ cho phép, không nhất thiết cần phải sao chép dữ liệu.

### 第 3 步:灰度与 HSV 转换(Bước 3: Chuyển đổi thang xám và HSV)

Trước tiên làm tăng cường và độ tăm, tái tạo thực hiện RGB đến HSV.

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

### 第 4 步:归一化、标准化及其逆变换(Bước 4: Tiêu chuẩn hóa, chuẩn hóa và đảo ngược nó)

Từ phần gốc chuyển thành phần chuẩn ImageNet  mô hình yêu cầu  xác định 张量, tái chuyển trở lại.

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

Mỗi đường trung bình nên gần 0, tiêu chuẩn khác nhau gần 1.`transforms.Normalize`调用内部工作──

### 第5 步: Từ零调整图像大小(Bước 5: Tái kích thước từ đầu)

Recent neighbour will each output coordinate into one source image. Bi-linear insertion value find the surrounding four images, according to the distance mixed.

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

gần đây giữ bên cạnh cứng, do đó độ cao nhất. Bi-linearity dễ dàng hơn, vì mỗi hình ảnh mới được pha trộn ở hai vị trí. Có thể vận hành mã bộ dụng với Catmull-Rom.

## 实际应用( Sử dụng nó)

PyTorch thực hiện cùng một hoạt động trên khối lượng hỗ trợ và thiết bị.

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

Bốn bước phải được thực hiện nghiêm ngặt:字节转浮点并从HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-vision-preprocessing-audit.md`:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词――
- `outputs/skill-image-tensor-inspector.md`: cho hình ảnh hình dạng, khối lượng hoặc số lượng, báo cáo loại, bố cục, phạm vi và trông giống như là nguyên thủy, tập hợp hoặc tiêu chuẩn hóa dữ liệu kỹ năng.

## 练习(Các bài tập)

1. **（简单）**Tạo ra 4 màu sắc khác nhau 2x2 RGB `uint8`Số组── từ HWC 转 CHW 再转回, in 2 hình dạng, chứng minh往返保留所有值──
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数,使任意 uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量, thông qua học RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`Kết luận, xác nhận xuất phát trong điểm sai lầm trong kết hợp`rgb_to_grayscale` Có những thay đổi màu không gian cổ điển nào có thể được viết thành 1x1 卷积?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf): giải thích rõ ràng tại sao có nhiều không gian màu sắc như vậy, và khi nào chúng quan trọng
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): quá trình thay đổi hoàn chỉnh trong sản xuất thực tế
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg):直观讲解色度子采样、离散余弦变换(Discret Cosine Transform,DCT), cũng như JPEG vì sao lập trình YCbCr chứ không phải RGB
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)- Có thể là:`mean=[0.485, 0.456, 0.406]`Nguồn quyền lực, cũng như mô hình trong thư viện mô hình vì sao lại yêu cầu nó
