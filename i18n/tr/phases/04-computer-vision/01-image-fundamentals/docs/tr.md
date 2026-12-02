# 图像基础:像素、通道与颜色空间(Ressam Temelleri  Pikseller, Kanallar, Renk Alanları)

> Resim, ışık alım değerinin oluşturduğu 张量――---.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Resimleri NumPy 数组读取、切片和检查 olarak kullanın, HWC ile CHW 布局ı değiştirmeyi öğrenin
- RGB, Gray度, HSV ve YCbCr arasında dönüşüm, her renk alanının varlığının nedenini açıklar.
-  严格按预训 PyTorch 视觉模型的要求执行像素级预处理:归归化、标准化、调整大小、通道优先

## 问题(Problem)

Okuduğunuz her makale, indirdiklerinizdeki her önceden yapılan eğitim, kullandığınız her görüntü API'si, belirli bir kod kullanılarak giriş yapıldığını varsayın.`float32`Sen de içeri girdin.`uint8`Resim, hala çalışır, ama çöp çıkarır. RGB'nin eğitimli ağ girişleri BGR'ye doğrulama oranı yüzde on düşer. Modelle öncelik verilmesi gereken yol, ilk yuvarlak yolun son girişini yapar.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对对图像的理解不同──每个技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

Bu ders üzerinde sağlam bir temel oluşturur, bu aşamada diğer derslerin üzerine kurulmasını sağlar. Sonunda, bir resim nedir, neden her bir resim üç sayı yerine bir tane var, ImageNet'in istatistiklerini birleştirerek ne yapıldığını ve sonraki derslerin nasıl öntanımlı olarak kullanıldığını anlayacaksınız.

## 概念(Konsep)

### 完整预处理流程速览(Tüm preprocessing borusu bir bakışta)

Tüm üretim görme sistemleri aynı bir değişimdir.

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

Kırmızı-blü iki çerçeve %80'lik sessizlik başarısızlığını taşıyor: standardlama eksikliği ve düzeni hatalı.

### 像素是采样值,不是方块(Piksele bir örnek, bir kare değil)

                                                                                                                                                                                                                                                              

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

Bu adım iki seçeneğe sahiptir.

- **空间采样（Spatial sampling）**Sıralama ve hesaplama için çok az araştırma makinesi vardır.
- **强度量化（Intensity quantization）**Elektrik basıncı daha fazla ayrılmıştır. 8 bit 256 dereceye sahiptir, gösterme standartları vardır. 10、12、16 bit daha düz bir gelişme sağlar.

像素, genişliğe sahip renkli bir kare değil, bir ölçümdür.

### Neden üç kanal?

单个探测器统计整个可见光谱中的光子,得到灰度──得到颜色,传感器用红绿蓝镜马赛克覆盖网格──去马赛克(demosaicing) 后,每个空间位置有三个整数,分别表示附近红绿、蓝镜探测器的响应──这些三整数就是像素的RGB 三元组──

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

Üç değil. Çıkışlılık, derinlik, ışık, yıldızlar, kırmızı ve farsi dalgalar.

### 两种布局约定:HWC ve CHW(İki düzenleme sözleşmesi:HWC ve CHW)

Aynı bir miktar, iki çeşit, her türlü seçimi.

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

CHW'nin varlığı, H、W 滑動──通道轴在前, her nükleer'in her yolun devam eden iki boyutlu düzeni görmesini sağlar.

Bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden,

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

İç Kayıt:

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

### 字节范围与数据类型(Byte aralıkları ve dtype)

Üç adet ana kural:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练──ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`- Evet.`std=[0.229, 0.224, 0.225]`, tüm ImageNet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `uint8`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

### 颜色空间 ve onun var olma sebepleri

RGB, bir toplama biçimidir, ancak her zaman modelin en kullanışlı ifadesidir.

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

Çoğu çağdaş CNN 接收 RGB──以下场景会遇到其他空间:

- **HSV（色相、饱和度、明度，Hue Saturation Value）**Klasik bilgisayar görme kodları, renk bölünmesi, beyaz dengesi.
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、只处理 Y'in 超分辨率模型──
- **灰度（Grayscale）**:光学字符识别(Optical Character Recognition, OCR) 、文档模型,以及颜色是干扰变量而不是信号的场景──

RGB 转灰度, ortalama değil, artı 权和, çünkü insan gözü yeşil renk için kırmızı mavi için daha duyarlı:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (Örün oranı, boyut değişimi ve interpolasyon)

Her model sabit giriş boyutlarına sahiptir, çoğu ImageNet sınıflandırma cihazı 224x224, modern tester 384x384 veya 512x512 olarak kullanılır.

- **缩放短边，再中心裁剪**Sınıf: Standard ImageNet 配方──保持纵横比,丢弃一条边缘像素──
- **缩放并填充**Bu nedenle, bu yöntemler, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş, birleştirilmiş,
- **直接缩放到目标**:拉伸图像──便宜但扭曲几何,许多分类任务可接受──

Yeni eski ağ biçimi zaman içinde, ortalama görüntüleri nasıl hesaplayacağımızı belirleyen bir değerleme yöntemidir:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

体験ルール: 双线性, 双三次または ランczos ile insan izleme materyalleri, 完全数类ID'nin içeriklerini yakın komşuların içerikli olarak içerir.

```figure
conv-output-size
```

## 动手实现(Build It)

### 第 1 步:构建图像张量并检查形状(Adım 1: Bir görüntü tensörü oluşturun ve şeklini inceleyin)

Birinci deney sadece NumPy'ye bağlıdır.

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

预期输出:`shape: (H, W, 3)`- Evet.`dtype: uint8`, kapsamı `[0, 255]`不管字节来自相机、图像解码器还是这个合成生成器, bunlar tipik解码表示──

### 第 2 步:拆分通道并重排布局(Adım 2: Kanalları bölün ve yeniden düzenlen)

R、G、B'den ayrılıp, HWC'den PyTorch'ın CHW'ye dönüştürülmüştür.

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

Üç tane dereceli düzlem, her yol bir.CHW sadece ağırlıklı bir çerçeve;

### 第 3 步:灰度与 HSV 转换(Adım 3: Gri ölçek ve HSV dönüşümleri)

Önce güç ve derece artırıp RGB'yi HSV'ye yeniden başlatmak.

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

输出色相以度计,和度和明度在 [0, 1]──`hsv_full`约定一致。

### 第 4 步:归一化、标准化及其逆变换(Adım 4: Normalleştir, standartlaştır ve tersine çevir)

ImageNet 模型要求的精确张量,再转回来──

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

Her yol ortalama değeri sıfıra yakın, standart farkı bire yakın.`transforms.Normalize`调用内部工作──

### 第5 步: from零调整图像大小(Adım 5: sıfırdan boyutlandırın)

Yakın komşu her çıkış koordinatını bir kaynağa yerleştirecektir. İki yönlü giriş değerini, karışık mesafeye göre, dört bir çevre üzerinde bulur.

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

Yakın komşu sert kenarında kalır, bu nedenle kaba                                                                                                                                                                                                                                                        

## 实际应用(Use It)

PyTorch, destekleme devre ve cihazların büyüklüğünde aynı işlemleri gerçekleştirir. Aşağıdaki kod kısaltılır, merkezi kesimleri standartlaştırılır, ön eğitim modelinin gereksinimlerini oluşturur.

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

Dört adım zorunlu bir şekilde uygulanmalıdır: 字节转浮点并从 HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-vision-preprocessing-audit.md`:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词──
- `outputs/skill-image-tensor-inspector.md`: Bilgi biçiminin, rapor türünün, düzenin, boyutunun ve orijinal, birleştirme veya standartlaştırma verileri gibi görünen özelliklerin belirlenmesi

## 练习(Eğitimler)

1. **（简单）**Yaratmak 4 farklı renk 2x2 RGB `uint8`HWC 转 CHW 再转回,印两种形状,证明往返保留所有价值──
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数,使任意 uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 標準化张量,通过学习 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 `[0.299, 0.587, 0.114]`Sonucunda, test çıkışı belirlenen nokta hatası içinde uyumlu el yazısı`rgb_to_grayscale`1x1 卷卷 olarak yazılabilecek klasik renk alanı değişimi nedir?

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

## 延伸阅读(Daha Fazla Okumak)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf)Bu yüzden neden bu kadar çok renk var ve bu renklerin ne zaman önemli olduğunu açıklayın.
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): üretim sırasında gerçek bileşik kullanımının tam değişim süreci
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg)Bu nedenle, bu konularda, bir dizi farklı yönlü bir yapı oluşturmak için kullanılan bir yapı oluşturulur.
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)- ...`mean=[0.485, 0.456, 0.406]`Bu yüzden de bu konuda bir şey yapmamalıyız.
