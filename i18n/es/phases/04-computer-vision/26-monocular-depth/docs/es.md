# 单目深度与几何估计 (estimación de profundidad y geometría monocular)

> La profundidad de imagen es una imagen de un solo canal, cada imagen representa la distancia de la cámara. En el pasado, no había visión de un objeto o radar de láser.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分相对深度与度量深度, señalar los diferentes modelos de producción  MiDaS、Marigold、Deepth Anything V3、ZoeDepth) resolver cualquiera de los modelos de producción
- Utiliza basado en DINOv2 骨干网络的 Depth Anything V3, no necesita etiquetado para predecir la profundidad de cualquier imagen
- Explicar por qué una sola imagen puede apoyar una sola estimación de la profundidad, incluida la longitud visual, la gradiencia de las texturas y la experiencia adquirida, así como el contenido irrecuperable, incluida la dimensión absoluta y la geometría oculta
-  Por medio de la profundidad del dibujo y del agujero de la cámara interna, se elevará el examen en dos dimensiones a tres dimensiones

## 问题(El problema)

La profundidad es el eje de la falta de visión de computadora en dos dimensiones. Dado RGB, sabes qué posición tiene la imagen en la superficie, pero no sabes cuánto tiempo hay.

单目深度估计 (单目深度估计) Monocular Depth Estimation), es decir, desde单 RGB 预测深度,过去输出模糊且不可靠── hasta 2026 años, los grandes prep training编码器 cambiaron este punto:Depth Anything V3 结的 DINOv2 骨干网络, gener能泛化到室内、室外、医疗和卫星领域的深度图──Marigold volverá a construir la profundidad en condiciones de expansión de los problemas, ZooDepth 则回归真实度量距离──

La profundidad es también el puente entre la detección en dos dimensiones y la comprensión en tres dimensiones: las imágenes del cuadro de detección se multiplican por la profundidad, y se puede elevar los objetos en dos dimensiones a tres dimensiones.

## 核心概念 (El concepto)

### Relativo con profundidad métrica)

- **相对深度（Relative Depth）**: hay orden pero no hay unidades reales `z`△Pigüe A es más cercano que B, pero la proporción de distancia no está determinada.
- **度量深度（Metric Depth）**En el caso de los modelos de imagen, el modelo de imagen es el modelo de imagen de la distancia real.

MiDaS、Depth Anything V3 和 Marigold 生成相对深度──ZoeDepth、UniDepth 和 Metric3D 生成度量深度──Modeles de medida a las imágenes dentro de la máquina, sensitivos a los modelos en comparación no son──

### 编码器解码器模式(El patrón de codificación y decodificación)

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

Profundidad Cualquier cosa V3 结编码器,仅训练密集预测 Transformer(Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将插值回图像分辨率并回归深度──

### ¿Por qué una sola imagen puede producir profundidad?

Las imágenes en dos dimensiones contienen muchos puntos de vista relacionados con la profundidad:

- **透视（Perspective）**: en las tres dimensiones de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea de la línea.
- **纹理梯度（Texture Gradient）**La estructura de la superficie es más pequeña.
- **遮挡顺序（Occlusion Order）**Los objetos cercanos están muy lejos.
- **大小恒常性（Size Constancy）**El número de vehículos, cuerpos humanos y otros objetos conocidos proporciona una medida aproximada.
- **大气透视（Atmospheric Perspective）**Los objetos de la habitación están más lejos que el azul.

En miles de millones de imágenes entrenadas, ViT se ha incorporado a estas pistas.

### 单目深度无法做到什么 (¿Qué no puede hacer la profundidad monocular)

- Recuperación en caso de que no haya entradas o hechas objetos conocidos**绝对度量尺度（Absolute Metric Scale）** Internet puede predecir que la distancia de la copa es dos veces mayor que la de los niños, sin saber si la copa está en 1 m o 10 m fuera.
-  Recuperación**被遮挡几何（Occluded Geometry）**No veo la silla en la parte trasera, no puedo decirlo con seguridad.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**Por ejemplo, el espejo, el vidrio, la pared, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, la red, etc.

### 2026 años de profundidad cualquier cosa V3 ((profundidad cualquier cosa V3 en 2026)

- Uso ordinario DINOv2 ViT-L/14 作为结编码器──
- Utiliza DPT 解码器。
- En el estudio de las imágenes de diferentes fuentes, no se requiere una supervisión de profundidad clara, excepto en la coherencia de la luz.
- Desde**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**¿Qué es eso?
- En la profundidad de la vista, cualquier punto de vista, la visión, la color y la imagen se alcanzan en la estimación de su posición en el nivel más avanzado.

Este es un modelo que puede conectarse directamente cuando se necesite profundidad en 2026:

### Marigold: con la ampliación de la estimación de profundidad

Marigold ((Ke 等,CVPR 2024) va a la profundidad de la estimación de la reconstrucción en condiciones de la expansión de la imagen, la condición es RGB, el objetivo es la profundidad de la imagen.

### 内参与针孔相机(Intrinsics y la cámara de agujero de pin)

La profundidad de la`d`de la imagen `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`¿Qué es esto ?

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

Interior de la imagen de intercambio de imágenes de formato de archivo de imagen de intercambio de formato de imagen de imagen de formato EXIF (en inglés) de datos, gráficos o gráficos de un solo uso de la imagen de un estimador, por ejemplo, campos de perspectiva, profundidad Uni.

### 评估(Evaluación)

 dos indicadores de calidad:

- **绝对相对误差（Absolute Relative Error，AbsRel）**¿Qué es esto ?`mean(|d_pred - d_gt| / d_gt)`, cuanto más bajo, el modelo de producción suele ser de 0,050,1.
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`La proporción de imágenes, cuanto más alta, más alta, SOTA  más de 0,9 ⋅

 para la profundidad en relación con la profundidad de cualquier cosa V3 ∞ MiDaS), evaluar la adopción de estos dos indicadores de la medida y la variación de la variación de la versión ∞

```figure
depth-sweep
```

## 动手构建(Construirlo)

### 第 1 步: profundidad 标标 (Etap 1: Metricas de profundidad)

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

评估前始终屏蔽无效深度像素, incluido el valor de 0 ≠

### Paso 2: Alineación de escala y cambio)

对于相对深度模型,计算指标前先将预测与真值对齐对齐对.`a * pred + b = target` realizar el mínimo de dos veces:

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

评估 MiDaS / Depth Cualquier cosa 时,先运行 `align_scale_shift`, re运行 `abs_rel_error`¿Qué es eso?

### Paso 3: elevar la profundidad a una nube de punto)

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

Una función es el servicio de varias aplicaciones de tres dimensiones.`.ply`, con MeshLab o CloudCompare 打开──

### 第 4 步:用合成深度场景做冒烟测试(Pase 4: Prueba de humo con una escena de profundidad sintética)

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

### 步骤 5: Profundidad Cualquier cosa V2 Us法(referencia)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

Sólo necesito tres pasos.`out["depth"]`Es un PIL 灰度图像, necesita ser convertido en NumPy 数组后再进行数学运算──Deepth Anything 3(2025年11月发布) no puede pasar por esta 条流水线加载──它提供独立的`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`Carga en relación con el modelo de profundidad de un solo ojo,`model.inference(images).depth`返回形状为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `[N, H, W]`La profundidad de la cantidad de grupos.

## 实际应用(Use It)

- **Depth Anything V3**(Meta AI / ByteDance,20242026): en comparación con el esquema de profundidad, la producción de la velocidad más rápida de ViT-grandes 骨干网络模型──
- **Marigold**(ETH,2024): la calidad de visión máxima, la tasa de rendimiento más lenta.
- **UniDepth**(ETH,2024): simultáneamente estimando la profundidad de la medida con la imagen de la imagen.
- **ZoeDepth**(Intel,2023):modelo de profundidad de medida, más viejo pero todavía fiable.
- **MiDaS v3.1**Es un buen primer paso.

典型集成模式:

1. 接收 RGB ──
2. Modelo de profundidad generar imágenes de profundidad.
3. 检测器生成边界框──
4. 通过深度将边界框中心升升到三维;若有点云则合并──
5. Aplicación: AR 遮、 ruta de planificación、 objeto tamaño estimación、 sustituir la forma de ver.

√ Para uso real, Int8 √ Dimensionable Depth Anything V2 Small en el nivel de consumo GPU √ 518x518 √ resolución baja puede alcanzar aproximadamente 30 √ por segundo.

## 交付产物(Envío)

本课产 出:

- `outputs/prompt-depth-model-picker.md`De acuerdo con la demora, la medida o el tipo de escenario en relación con la demanda y la profundidad, elija la profundidad cualquier cosa V3、Marigold、UniDepth o MiDaS。
- `outputs/skill-depth-to-pointcloud.md`: desde la profundidad de la construcción de puntos de nube, correctamente procesar los intransigentes y`.ply`¿Qué es eso?

## 练习(Ejercicios)

1. **（简单）**En cualquier 10 张桌面照片运行 Depth Anything V2──将深度保存为灰度 PNG 并检查, encontrar una profundidad predicción que parezca erróneo objeto, explicar por qué el único guión de búsqueda falló──
2. **（中等）**给定 RGB y Depth Anything V2 的深度,提升为点云并使用 `open3d`染── Comparar las dos escenas de interior y exterior, cuál es el más convincente─
3. **（困难）**Totografías de cinco imágenes de cambios de posición de objetos conocidos, por ejemplo, botellas hacia la cámara cerca de 30 cm.  Utilizando un profundo de predicción separado, informe la diferencia entre el cambio de distancia y el 30 cm real.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): usar DINOv2 编码器's SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/)Estimación de profundidad basada en la difusión
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913): Medida de profundidad del interior
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS)El clásico en relación con la profundidad
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/): aumento de la precisión de la profundidad de la familia de codificadores
