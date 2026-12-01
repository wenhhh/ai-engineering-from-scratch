# Base de imagem:像素、通道与颜色空间(Fundamentos de imagem  Pixéis, Canais, Espaços de Cor)

> A imagem é a quantidade de luz que compõe o valor de amostra.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 1 第 12 课（张量运算），阶段 3 第 11 课（PyTorch 入门）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Explicar como as cenas continuas se disseminam em imagens, bem como por que a tomada e quantificação de decisões determinam os limites superiores do modelo de baixa variação
- Crie imagens como NumPy 数组读取、切片和检查,并熟练切换 HWC与CHW布局
- Em RGB, grau, HSV e YCbCr, a transferência explica a razão da existência de cada cor no espaço.
-  rigoroso segundo o pre-treinamento PyTorch  requisitos do modelo visual executar imagens de nível de pre-processamento: regeneração, padronização, regulação, grandeza, viagem prioritária

## 问题(O problema)

Você vai ler cada artigo, download, cada prep prep prep training power, de cada API de visão, todos assumem que a entrada é feita com um código específico.`float32`- Não, não.`uint8`图像, it still runs, but it still produces garbage.  Into RGB 训练的网络输入 BGR,准确率会下降十百分点. 模型需要通道优先,你却给通道末尾输入,第一卷积层便把高度视为通道特征.

知道卷积在什么上滑之后,卷积不复杂──难点是,相机、JPEG 解码器、PIL、OpenCV、torchvision 和 CUDA 内核对图像的理解不同──cada técnica tem seu próprio eixo sequência、字节范围和通道约定──视觉工程师分不清这些,就会交付错流水线──

Este curso tem uma base sólida, deixe que os outros cursos deste estágio possam construí-lo. Ao final, você entenderá o que é um visual, por que cada visual tem três números em vez de um, e o que foi realmente feito com a imagem de imagem, bem como como como como como mudar as duas e três configurações usadas como padrão no curso seguinte.

## 概念(O conceito)

### 完整预处理流程速览 ((O oleoduto completo de pré-processamento em um olhar)

Todos os sistemas de produção visual são uma mesma série de mudanças reversíveis.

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

O quadrado de dois quadrados de vermelho-azul contou com 80% de falhas de silêncio: falta de padronização e erro de estrutura.

### 像素是采样值,不是方块(Um pixel é uma amostra, não um quadrado)

O sistema de detecção de luz é um sistema de detecção de luz que é capaz de produzir luz em uma pequena quantidade de tempo.

```
连续场景                         传感器网格                      数字图像
（无限细节）                     （H x W 个探测器）              （H x W 个整数）

    ~~~~~                        +--+--+--+--+--+                 210 198 180 155 120
   ~   ~   ~                     |  |  |  |  |  |                 205 195 178 152 118
  ~ 光线  ~      ---->           +--+--+--+--+--+     ---->       200 190 175 150 115
   ~~~~~                         |  |  |  |  |  |                 195 185 170 148 112
                                 +--+--+--+--+--+                 188 180 165 145 108
```

Neste passo, há duas opções, que determinam o limite de tudo:

- **空间采样（Spatial sampling）**Decidir o cenário por ponto de vista Há muitos detectores.
- **强度量化（Intensity quantization）**Decide que a tensão divide-se mais detalhadamente. 8 Bit tem 256 graus, é um padrão de exibição. 10、12、16 Bit fornece um progresso mais suave, é muito importante para a imagem médica, alta gama dinâmica, HDR) e o fluxo de fluxo de sensores primários.

O gráfico não é um quadrado de cores de área, mas sim uma medida. Quando você corrige o tamanho ou roteia, você está reaproveitando a rede de medição.

### Porquê são três canais?

                                                                                                                                                                                                                                                              

```
内存中的一个像素：

    (R, G, B) = (210, 140, 30)   <- 偏红的橙色

一幅 H x W 的 RGB 图像：

    形状 (H, W, 3)     存储形式：H 行，每行 W 个像素，每像素 3 个值
                                 uint8 的每个值都在 [0, 255] 内
```

Não é de admirar. A profundidade da câmera aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de luz aumenta, a onda de onda de luz aumenta, a onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda de onda

### 两种布局约定:HWC e CHW (dois convenções de layout: HWC e CHW)

Assim como uma quantidade, duas ordens, cada um escolhe uma.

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

O CHW existe porque o núcleo de H ̊W 滑走──transito axial está anterior, fazendo com que cada núcleo veja as duas dimensões de cada transito, facilitando a vectorização── o formato do disco retém o HWC, pois ele corresponde à forma como o sensor sai da linha de varredura──

Você vai entrar em 1000 vezes.

```
img_chw = img_hwc.transpose(2, 0, 1)      # NumPy
img_chw = img_hwc.permute(2, 0, 1)        # PyTorch tensor
```

Inserção de dados:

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

### 字节范围与数据类型 (Range de bytes e dtype)

Três tipos de convenções:

| 约定 | 数据类型 | 范围 | 常见位置 |
|------------|-------|-------|------------------|
| 原始值 | `uint8` | [0, 255] | 磁盘文件、PIL、OpenCV 输出 |
| 归一化 | `float32` | [0.0, 1.0] | `img.astype('float32') / 255` 之后 |
| 标准化 | `float32` | 大致 [-2, +2] | 减均值、除标准差之后 |

卷积网络在标准化输入上训练――ImageNet 统计量 `mean=[0.485, 0.456, 0.406]`- Não.`std=[0.229, 0.224, 0.225]`, é o conjunto de treinamento de ImageNet  três canais de cálculo média e diferença padrão, em cálculo em imagens de [0, 1] em redução a [0, 1].`uint8`, é a aplicação visual mais comum do silêncio falha.

### 颜色空间及其存在理由 (espaços de cores e por que eles existem)

O RGB é um formato de captação, mas não é sempre o modelo mais útil.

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

- **HSV（色相、饱和度、明度，Hue Saturation Value）**: classical computer visual code ∞, segundo a sua cor, dividido ∞, segundo o seu tamanho.
- **YCbCr（亮度与色度）**:读取 JPEG 内部、视频流水线、 apenas processar Y's modelo de ultra-resolução。
- **灰度（Grayscale）**O modelo de documentos, bem como a cor são perturbadoras de variações e não de sinais.

RGB 转灰度 é aumentado, não é média, pois o olho humano é mais sensível ao verde do que ao vermelho-azul:

```math
Y = 0.299 R + 0.587 G + 0.114 B \qquad \text{(ITU-R BT.601, the classic weights)}
```

### 纵横比、调整大小与插值 (Relação de aspecto, re-dimensão e interpolação)

Cada modelo tem uma entrada fixa, a maioria da imagem é de 224x224, o teste moderno é de 384x384 ou 512x512[6].

- **缩放短边，再中心裁剪**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- **缩放并填充**O método de teste e OCR são os métodos de teste e de avaliação.
- **直接缩放到目标**A sua capacidade de fazer a diferença entre a sua capacidade de fazer a diferença entre a sua capacidade de fazer a diferença entre a sua capacidade de fazer a diferença entre a sua capacidade de fazer a diferença entre a diferença de forma e a diferença entre a diferença de forma.

Novo antigo grid não está em ordem, o método de inserção determina como calcular os pixels intermediários:

```
最近邻（Nearest neighbour）  最快，有块状感，掩码/标签的唯一选择
双线性（Bilinear）           快速、平滑，多数图像缩放的默认方法
双三次（Bicubic）            较慢，放大时更清晰
Lanczos                     最慢，质量最佳，用于最终显示
```

experience rules: treinar com bi-linear, para seres humanos assistir material com bi-tri-times ou lanczos, contendo um número inteiro de categorias ID de conteúdo com vizinhança próxima.

```figure
conv-output-size
```

## 动手实现(Construir)

### 第 1 步:构建图像张量并检查形状(Passo 1: Construir um tensor de imagem e inspecionar sua forma)

A partir da determinação de imagem de síntese começam, fazendo com que a primeira experiência dependa apenas do NumPy 离线运行――文件解码是独立边界:JPEG或 PNG 解码器 一旦返回 RGB 字节,后续张量操作就完全相同──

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

预期输出:`shape: (H, W, 3)`- Não.`dtype: uint8`, alcance `[0, 255]`不管字节来自相机、图像解码器还是这个合成生成器,这是典型解码表示──

### 第 2 步:拆分通道并重排布局(Passo 2: Dividir os canais e reordenar o layout)

分別取出R、G、B,再从HWC 转变为Pytorch's CHW──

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

Três planos de graça, por via um. CHW  apenas em linha de frente; quando o arquivamento interno é permitido, não é necessária a cópia de dados.

### 第 3 步:灰度与 HSV 转换(Passo 3: conversões em escala de cinzas e HSV)

Primeiro, aumentar o poder e a grava, re-manejar a RGB até HSV.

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

输出色相以度计,和度和明度在 [0, 1]── isto é comparado com o OpenCV `hsv_full`约定一致.

### 第 4 步:归一化、标准化及其逆变换(Passo 4: Normalize, standardize, and reverse it)

De um código original para um modelo de imagem, o código original é um código de código.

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

O valor médio de cada caminho deve ser próximo de zero, o padrão de diferença próximo de um.`transforms.Normalize`调用内部工作──

### 第 5 步: desde zero调整图像大小(Passo 5: Redimensionar a partir do zero)

Recent neighbourhood will each output coordinate into one source image. Dual linear insertion value finds around four images, according to distance mixed. Abaixo, dois implementadores estão usando ponto de extremo para coordinate, fazendo o primeiro source image fixar.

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

Recent neighbourhood retains hard margin, therefore rou度 highest──双线性更平滑, pois cada nova imagem em cada eixo mistura duas posições──可运行配套代码用Catmull-Rom 三次核,将同一可分离思想扩展到每轴四邻点,无需图像库即可印印三种结果──

## 实际应用(Use It)

PyTorch em apoio ao lote e à quantidade de equipamentos executar a mesma operação.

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

Quatro passos devem ser rigorosamente executados: 字节转浮点并从 HWC 转 NCHW,短边缩至256,中心裁剪 224x224,再减 ImageNet 平均值、除标准差──颠倒顺序会改变模型收到的内容──

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-vision-preprocessing-audit.md`:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词――:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词――:将模型卡或数据集卡转为团队必须遵守的精确预处理不变量清单的提示词――:将模型卡或数据集卡转为团必须遵守的精确预处理不变量清单的提示词――:将模型卡或数据集卡转为团必须遵守的精确预处理不变量清单的提示词――:将模型卡转为团队必须遵守的精确预处理不变量的准处理的准处理的准处理的准处理的准备词
- `outputs/skill-image-tensor-inspector.md`A definição de imagem é uma forma de quantidade ou número, tipo de relatório, estrutura, alcance e que parece ser a capacidade de data original, de regeneração ou padronização.

## 练习(Exercícios)

1. **（简单）** criar com quatro cores diferentes 2x2 RGB `uint8`Numero de números: de HWC 转 CHW 再转回, imprimir duas formas, provar往返保留所有值.
2. **（中等）**编写 `standardize(img, mean, std)`及逆函数, fazer qualquer uint8 图像通过 `roundtrip_max_diff <= 1`测试──同一调用必须既支持HWC 单图,也支持NCHW 批次──
3. **（困难）**取三通道 ImageNet 標準化张量, 通過學習 RGB 加权混合为单灰度通道的1x1卷积──权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为 权重初始化为`[0.299, 0.587, 0.114]`Não é necessário que o resultado seja o resultado de um erro de cálculo.`rgb_to_grayscale`Que outros clássicos de cores podem ser transformados em 1x1?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Charles Poynton：颜色空间导览（A Guided Tour of Color Space）](https://web.archive.org/web/20251220000525/https://poynton.ca/PDFs/Guided_tour.pdf)A explicação clara é por que há tantos espaços de cores e quando são importantes.
- [PyTorch 视觉变换文档（Vision Transforms Docs）](https://pytorch.org/vision/stable/transforms.html): processo de transformação completa do uso de componentes reais
- [JPEG 如何工作（How JPEG Works，Colt McAnlis）](https://www.youtube.com/watch?v=F1kYBnY6mwg)O formato de formato de vídeo é o seguinte:
- [ImageNet 预处理约定（torchvision models）](https://pytorch.org/vision/stable/models.html)- Não .`mean=[0.485, 0.456, 0.406]`A fonte de autoridade, bem como o modelo na biblioteca por que o requer.
