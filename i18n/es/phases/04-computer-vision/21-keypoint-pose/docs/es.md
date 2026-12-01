# 关键点检测与姿态估计 (la evaluación de la posición y la detección de los puntos clave)

> 姿态 es un grupo de puntos clave. 关键点检测器 es un revuelo de calor.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

-  Diferencia entre la estimación de la postura hacia arriba y hacia abajo, que indique sus escenarios de aplicación
- En cada punto clave de una alta distribución para el objetivo, regresar a K 个关键点热图, y en el momento de la reflexión se eleva la posición
- 解释部件亲和场(Part Affinity Fields,PAFs), así como cómo se puede establecer un punto de referencia en el caso de
- Usar MediaPipe Pose o MMPose  para realizar la producción

## 问题(El problema)

关键点任务有很多名称: 的人体姿态,17 个身体关节;面部标志点,68 或 478 个点;手部,21 个点;动物姿态、机器人目标姿态、医学解剖标志点──它们结构相同:检测物体上的 K 个离散点,输出其 (x, y) 坐标──

姿态估计 (Pose Estimation) es un movimiento de captura, aplicación de la salud, análisis de la salud, control de movimientos, movimientos, imágenes, aumentos de realidad (Augmented Reality, AR) que se basa en la utilización de los dispositivos de la imagen.

工程问题取决于规模――单张图像、单人姿势是一个20毫秒级的问题――在人群中每秒30估计多人姿势,则是需要不同的结构的另一问题――

## 概念(El concepto)

### Desde arriba hacia abajo con desde abajo hacia arriba

```mermaid
flowchart LR
    subgraph TD["自顶向下流水线"]
        A1["检测人体框"] --> A2["裁剪每个框"]
        A2 --> A3["逐框关键点模型<br/>(HRNet, ViTPose)"]
    end
    subgraph BU["自底向上流水线"]
        B1["对图像运行一次"] --> B2["全部关键点热图<br/>+ 关联场"]
        B2 --> B3["将关键点分组为<br/>实例（贪心匹配）"]
    end

    style TD fill:#dbeafe,stroke:#2563eb
    style BU fill:#fef3c7,stroke:#d97706
```

- **自顶向下（Top-down）**La primera prueba de la persona, la segunda de cada persona, la corte de la persona, la ejecución de los datos, la tasa de precisión más alta, el costo con el número de personas, el aumento de la línea.
- **自底向上（Bottom-up）**Una vez más, el tiempo es constante.

Desde la cima hacia abajo, la red de recursos humanos, ViTPose en la precisión de la tasa; desde la base hacia arriba, OpenPose, HighHRNet en la densidad de la situación de abundancia.

### 热图回归 (regreso de la hoja de calor)

No regreso directo`(x, y)`, sino para cada uno de los puntos clave`H x W`热图(Heatmap), su alto pico en su verdadera ubicación en el centro.

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时,每张热图的最大值索引(Argmax)就是预测关键点位置──

热图为何优于直接归归: la estructura espacial de la red, es decir, la estructura de los rasgos de volumen, con el espacio de salida natural a la misma.

### 亚像素定位(Subpixel localización)

Argmax  d d d d un conjunto de números. Para alcanzar la precisión de la imagen, se puede refinar la posición de valor máximo y la línea de polymeres de puntos vecinos, o se puede usar como en el código.`dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`hacia un punto de desplazamiento más alto`dy`Con el mismo)

### 部件亲和场(parte de los campos de afinidad, PAFs)

Es OpenPose  realizar técnicas de conexión desde abajo hacia arriba. Se trata de un punto clave de cada par en relación, por ejemplo, hombro hacia hombro, predicción de dos caminos, codificación de un punto a otro en un punto de unidad de velocidad.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, no necesita cortar a cada persona, se puede extender a cualquier tamaño de la gente.

### COCO 关键点(COCO puntos clave)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比 (%) % de puntos clave correctos, PCK) con objetivos de similaridad (→ punto clave de objetos, OKS) 标签──OKS 相当于关键点领域交并比比,  交交交区在联盟,IoU), también es COCO mAP@OKS 使用的标标──

### 2D vs 3D)

- **二维姿态（2D pose）**: imagen坐标, ha alcanzado la calidad de producción, por ejemplo MediaPipe、HRNet、ViTPose。
- **三维姿态（3D pose）**El estudio de la investigación de la investigación de la ciencia y la tecnología en el mundo de la ciencia y la tecnología
  - Usando una pequeña máquina de percepción de múltiples capas (Multilayer Perceptron, MLP) se elevará a tres dimensiones, por ejemplo VideoPose3D.
  - Desde imágenes directamente regreso a tres dimensiones, por ejemplo PyMAF、MHFormer。
  - Utilización de dispositivos de múltiples perspectivas para obtener un valor real, por ejemplo, CMU Panoptic.

```figure
cv3-pose-heatmap
```

## 动手构建(Construirlo)

### Paso 1: meta de la mapa de calor gaussiana)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

Se puede hacer un mapa de cada punto clave en el que se encuentre el eje de la ruta, obteniendo el objetivo completo.

### Paso 2: Tía de teclado pequeña)

输出 K 个热图通道的 U-Net 风格模型──

```python
import torch.nn as nn
import torch.nn.functional as F

class TinyKeypointNet(nn.Module):
    def __init__(self, num_keypoints=4, base=16):
        super().__init__()
        self.down1 = nn.Sequential(nn.Conv2d(3, base, 3, 2, 1), nn.ReLU(inplace=True))
        self.down2 = nn.Sequential(nn.Conv2d(base, base * 2, 3, 2, 1), nn.ReLU(inplace=True))
        self.mid = nn.Sequential(nn.Conv2d(base * 2, base * 2, 3, 1, 1), nn.ReLU(inplace=True))
        self.up1 = nn.ConvTranspose2d(base * 2, base, 2, 2)
        self.up2 = nn.ConvTranspose2d(base, num_keypoints, 2, 2)

    def forward(self, x):
        h1 = self.down1(x)
        h2 = self.down2(h1)
        h3 = self.mid(h2)
        u1 = self.up1(h3)
        return self.up2(u1)
```

输入为 `(N, 3, H, W)`, para la exportación`(N, K, H, W)`                                                                                                                                                                                                                                                              

### Paso 3: Inferencia  extraer las coordenadas de los puntos clave)

```python
def heatmap_to_coords(heatmaps):
    """
    heatmaps: (N, K, H, W)
    returns:  (N, K, 2) float coordinates in image pixels
    """
    N, K, H, W = heatmaps.shape
    hm = heatmaps.reshape(N, K, -1)
    idx = hm.argmax(dim=-1)
    ys = (idx // W).float()
    xs = (idx % W).float()
    return torch.stack([xs, ys], dim=-1)

coords = heatmap_to_coords(torch.randn(2, 4, 32, 32))
print(f"coords: {coords.shape}")  # (2, 4, 2)
```

推理时一行即可── para realizar la especificación de la imagen, puede colocarse en la posición de valor máximo alrededor de la imagen.

### 第 4 步: sintetizar un conjunto de datos de puntos clave (Step 4: Datos de puntos clave sintéticos)

Es muy simple: dibujar cuatro puntos en un cuadro en blanco, aprender a predecirlos.

```python
def make_synthetic_sample(size=64):
    img = np.ones((3, size, size), dtype=np.float32)
    rng = np.random.default_rng()
    kps = rng.integers(8, size - 8, size=(4, 2))
    for cx, cy in kps:
        img[:, cy - 2:cy + 2, cx - 2:cx + 2] = 0.0
    hms = np.stack([gaussian_heatmap(size, cx, cy) for cx, cy in kps])
    return img, hms, kps
```

足够简单,微型模型一分钟即可学会──

### Paso 5: Entrenamiento

```python
model = TinyKeypointNet(num_keypoints=4)
opt = torch.optim.Adam(model.parameters(), lr=3e-3)

for step in range(200):
    batch = [make_synthetic_sample() for _ in range(16)]
    imgs = torch.from_numpy(np.stack([b[0] for b in batch]))
    hms = torch.from_numpy(np.stack([b[1] for b in batch]))
    pred = model(imgs)
    # Upsample pred to full resolution
    pred = F.interpolate(pred, size=hms.shape[-2:], mode="bilinear", align_corners=False)
    loss = F.mse_loss(pred, hms)
    opt.zero_grad(); loss.backward(); opt.step()
```

## 实际使用(Use It)

- **MediaPipe Pose**El equipo de evaluación de la postura de producción de Google, que ofrece WebGL y móviles, tiene una demora inferior a 10 milímetros.
- **MMPose**(OpenMMLab): completa de estudios, proporcionar todo tipo de mejores actuales (State of the Art, SOTA)
- **YOLOv8-pose**El número de personas que se encuentran en el mundo en la actualidad se ha incrementado en un número de personas que se encuentran en el mundo en la actualidad.
- **transformers HumanDPT / PoseAnything**Más nuevo método de lenguaje visual, apoyo a la posición de los términos, es decir, cualquier objeto, cualquier punto clave de la colección.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-pose-stack-picker.md`Según la demanda de la gente, elija MediaPipe / YOLOv8-pose / HRNet / ViTPose
- `outputs/skill-heatmap-to-coords.md`: la capacidad de redacción de los programas de etiquetado de las imágenes de la producción de modelos de postura.

## 练习(Ejercicios)

1. **（简单）**En un conjunto de datos de cuatro puntos, entrenar el modelo de puntos clave de tipo pequeño.
2. **（中等）**增加亚像素细化: dada la posición de valor máximo, utilizando los cuadros vecinos separados a lo largo de x、y 拟合一维抛物线──报告对整数 argmax 的准确率增加──
3. **（困难）**Construir un conjunto de datos de doble persona, cada imagen muestra dos ejemplos de cuatro puntos clave de la trama ⋅ entrenamiento con PAF de flujo de agua de su propia base, predicción de cada punto clave pertenece a qué ejemplos, y evaluación de OKS⋅

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 关键点（Keypoint） | “标志点” | 物体上具有指定顺序的点，例如关节、角点、特征点 |
| 姿态（Pose） | “骨架” | 属于同一实例的有序关键点集合 |
| 自顶向下（Top-down） | “先检测再估计姿态” | 人体检测器加逐裁剪关键点模型的两阶段流水线，准确率最高 |
| 自底向上（Bottom-up） | “先姿态后分组” | 单次预测全部关键点再分组，耗时不随人数变化 |
| 热图（Heatmap） | “高斯目标” | 每关键点一张 H x W 张量，峰值位于真实位置，是优选回归目标 |
| 部件亲和场（PAF） | “部件之间的关联场” | 编码肢体方向的双通道单位向量场，用于将关键点分组为实例 |
| 目标关键点相似度（OKS） | “关键点 IoU” | COCO 的姿态评估指标 |
| 高分辨率网络（High-Resolution Net，HRNet） | “高分辨率网络” | 主流自顶向下关键点架构，全程保留高分辨率特征 |

## 延伸阅读(Lea más)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008)El uso de la metodología de auto-subscensión de PAF, sigue siendo la mejor explicación de este método.
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212): desde arriba hacia abajo
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484)En general, el ViT como postura principal, alcanza el nivel óptimo actual en muchos criterios.
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker)Producción real en el tiempo de la situación de la economía: 2026
