# 图像基础:像素、通道与颜色空间(Image Fundamentals  Pixels, Canales, Espacios de Color)

> La imagen es la cantidad de luz que se compone de un valor de muestreo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar cómo los escenarios continuos se desprenden en imágenes, así como por qué la toma y la determinación de decisiones de cuantificación determinan los límites superiores del modelo de descenso
- Cambio de imágenes como NumPy 数组读取、切片和检查,并熟练切换 HWC y CHW 布局
- En el RGB, la grabación, la transmisión entre HSV y YCbCr, explica la razón de la existencia de cada color en el espacio
-  Rigorosamente según el entrenamiento previo PyTorch  requisitos del modelo de visión ejecutar la clasificación de los niveles de preprocesamiento: regeneración, estandarización, ajuste de tamaño, vía prioridad

## 问题(El problema)

Cada artículo que leerás, cada pre-entrenamiento descargado, cada API de vídeo que usas, todo supone que la entrada sea con un código específico.`float32`, tú estás entrando`uint8`图像, todavía se ejecuta, pero no se produce basura. A la entrada de red de entrenamiento RGB, la tasa de precisión disminuye en un 10% de punto. El modelo necesita una entrada priorizada, pero se le da a la entrada final de la ruta, el primer volumen de la capa de datos considera la altura como un rasgo de la ruta.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──每技术都有自己的轴序、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

Este curso tiene una base sólida, permita que otros cursos de esta etapa puedan construir sobre ella. Al final entenderás qué es la imagen, por qué cada imagen tiene tres números y no uno, y qué se ha hecho en realidad con la estadística de ImageNet, así como cómo cambiar las dos o tres estructuras de uso por defecto de los cursos posteriores.

## 概念(El concepto)

### 完整预处理流程速览(La línea completa de preprocesamiento en un vistazo)

Todos los sistemas de producción y visualización son una misma serie de cambios invertibles.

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

El cuadrado de dos cuadrados de rojo azul lleva el 80% del silencio: falta de estandarización y error de diseño.

### 像素是采样值,不是方块(Un píxel es una muestra, no un cuadrado)

相机传感器统计落到微型探测器网格上的光子──每探测器在一小段时间内积累光,输出与光子数量相比例的电压,再将电压分散为整数──一探测器对应一个像素──

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

En este paso hay dos opciones, que deciden las limitaciones de todo:

- **空间采样（Spatial sampling）**Decide cuánto detector hay en cada punto de vista de la escena.
- **强度量化（Intensity quantization）**Decide que el voltaje se divide en más detalles. 8 Bit tiene 256 grados, es un estándar de muestra. 10、12、16 Bit proporciona un progreso más suave, es importante para la imagen médica, alto rango dinámico, HDR) y la línea de flujo de los sensores originales.

La imagen no es un cuadrado de color de superficie, sino una medida. Cuando se ajusta la tamaño o gira, se está replanteando la red de medición.

### ¿Por qué son tres canales?

单个探测器统计整个可见光谱中的光子,得到灰度──要得到颜色,传感器使用红绿蓝镜马赛克覆盖网格──去马赛克 (demosaicing) 后, cada posición espacial tiene tres números integrales, respectivamente, que representan la respuesta del detector de espejo rojo, verde, azul.

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

Tres no es extraño. La profundidad de la cámara aumenta Z, las ondas de luz, las ondas de luz y las ondas de luz ultravioleta aumentan.

### 两种布局约定:HWC y CHW (dos convenciones de diseño: HWC y CHW)

La misma cantidad, dos ordenes, cada uno de ellos.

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

CHW existe porque el eje de conducción está en el lado del eje central de la H、W 滑.

Usted entrará en 1000 veces una línea de cambio:

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

Inserción de la información:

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

### 字节范围与数据类型(rango de bytes y dtype)

Tres tipos de convenciones principales:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`¿Qué es esto?`std=[0.229, 0.224, 0.225]`, es el conjunto de la formación de ImageNet                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `uint8`, es el uso de la visión más común de silencio fallo.

### 颜色空间 y sus razones de existencia

RGB es un formato de recopilación, pero no siempre es el modelo más útil.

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

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: clásico código de la computadora de visión ∞ según el color dividido ∞ blanco balance ∞
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、 sólo procesar Y de un modelo de superresolución。
- **灰度（Grayscale）**El modelo de archivo, así como el color son escenarios de cambios de interferencia y no de señales.

RGB 转灰度 es de aumento de peso y no de media, ya que el ojo humano es más sensible al verde que al rojo azul:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (la relación de aspecto, el redimensionamiento e interpolación)

Cada modelo tiene una entrada fija de tamaño, la mayoría de las imágenes de la red de imágenes se clasifican en 224x224, los modelos modernos en 384x384 o 512x512.

- **缩放短边，再中心裁剪**El contenido de la imagen de la red es un poco más de lo que se puede ver en la imagen de la red.
- **缩放并填充**El método de evaluación de la OCR es el método de evaluación de la OCR.
- **直接缩放到目标**La imagen es muy fácil pero se puede aceptar para muchas clases de tareas.

Nueva vieja red de imágenes no está en orden, el método de inserción determina cómo calcular la imagen media:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

experience rules: entrenamiento con doble línea, para la gente ver material con doble o tres veces, incluye un número completo de categorías de ID de contenido con vecindario cercano.

```figure
conv-output-size
```

## 动手实现(Construirlo)

### 第 1 步:构建图像张量并检查形状(Pase 1: Construir un tensor de imagen e inspeccionar su forma)

Desde la determinación de la creación de imágenes, el primer experimento depende únicamente de NumPy 离线运行――文件解码是独立边界:JPEG o PNG 解码器 una vez que regresa a RGB 字节, posteriormente la operación de la cantidad es completamente la misma―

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

预期输出:`shape: (H, W, 3)`¿Qué es esto?`dtype: uint8`, alcance `[0, 255]`不管字节 proviene de la cámara, del descifrador de imágenes o de este generador de sintetizadores, esto es el típico descifrador de símbolos

### Paso 2: Dividir los canales y reordenar el diseño)

Se separó de R、G、B, y se convirtió de HWC en el CHW de PyTorch.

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

Tres planos de grado, por vía una. CHW  sólo se carga en el eje; cuando el diseño de memoria permite, no necesariamente se necesita copiar datos.

### Paso 3: Conversiones de escala gris y HSV)

Antes de hacer un aumento de potencia y de gracia, reanudar el RGB hasta HSV.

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

输出色相以度计,和度和明度在 [0, 1]── esto es similar a OpenCV `hsv_full`约定一致.

### 第 4 步:归一化、标准化及其逆变换(Pase 4: Normaliza, estandariza y invierta)

Desde el original de los guiones se transforma en pre-training ImageNet  modelo requerido de la cantidad exacta de, re-transformando de nuevo.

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

Cada paso medio debe ser cerca de cero, el estándar de diferencia cerca de uno.`transforms.Normalize`调用内部工作── también se utiliza en el trabajo interno.

### Paso 5: Redimensionar desde cero)

Recientemente, cada vecino de salida se ubicará en una imagen de origen.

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

Los vecinos recientes se mantienen en el borde duro, por lo tanto la más alta es la más plana, ya que cada imagen nueva se mezcla en dos posiciones en cada eje.

## 实际应用(Use It)

PyTorch en apoyo de la cantidad de lote y de equipo ejecuta la misma operación.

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

Cuatro pasos deben ser estrictamente ejecutados: 字节转浮点并从HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-vision-preprocessing-audit.md`: el modelo de la tarjeta o el conjunto de datos del equipo debe cumplir el preciso pre-procesamiento no cambia el número de palabras de la lista de sugerencias:.
- `outputs/skill-image-tensor-inspector.md`: para determinar la forma de la imagen, la cantidad o el número de datos, el tipo de informe, la estructura, el alcance y su aspecto como la capacidad de datos originales, de integración o de estandarización.

## 练习(Ejercicios)

1. **（简单）**Crear con 4 colores diferentes 2x2 RGB `uint8`Número de números: de HWC 转 CHW 再转回, imprimir dos formas, demostrar de regreso y conservar todos los valores:
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数, hacer cualquier uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 标准化张量, 通过学习 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重`[0.299, 0.587, 0.114]`Y结,验证输出在浮点差内匹配手写 `rgb_to_grayscale`¿Qué otros clásicos colores cambian en el espacio que se pueden escribir en 1x1?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf): explicación clara de por qué hay tanto espacio de colores y cuándo son importantes
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): proceso de cambio completo de la producción en el uso de la combinación real
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg): directorio de la definición de colorado, y también de la definición de JPEG para codificar YCbCr y no RGB
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)¿Qué es esto ?`mean=[0.485, 0.456, 0.406]`La fuente de autoridad, así como el modelo en la biblioteca por qué lo requieren.
