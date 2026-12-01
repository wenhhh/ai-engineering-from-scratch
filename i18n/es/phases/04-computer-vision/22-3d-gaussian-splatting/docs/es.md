# Desde零构建三维高斯(3D Gaussian Splatting desde cero)

> La escena está formada por millones de puntos de tres dimensiones. Cada uno de ellos tiene una posición, dirección, medida, opacidad y color que cambia con la dirección observada.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué en 2026 reemplazará a la NeRF, convirtiéndose en un verdadero programa de producción estándar de reconstrucción de tres dimensiones
- Enumera los seis tipos de parámetros de cada altura: posición, número de cuáles de cuatro puntos de rotación, medida, opacidad, color de la bola, características elegibles, y el número de puntos de rotación de cada uno.
- Desde el uso de la realidad`alpha`合成二维高斯光器, reexplica cómo proyectar las tres dimensiones de la situación al mismo ciclo
- Uso `nerfstudio`¿Qué es esto?`gsplat`O `SuperSplat`Desde 20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`O OpenUSD 26,03 de `UsdVolParticleField3DGaussianSplat` mode

## 问题(El problema)

El campo de radiación neuronal (NeRF) tendrá un peso de 16 cm. Cada uno de los cuadros tiene que estar en la línea de luz.

三维高斯(3D Gaussian Splatting,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) cambió todo esto.

Comprender el marco es simple, pero en matemáticas se trata de un poco de un ciclo, la mayoría de las presentaciones se empiezan con la luz, saltando por la proyección y el juego.

## 概念(El concepto)

### Un gaussíano lleva lo que lleva

Una tres dimensiones es una distribución parametricada en el espacio, con las siguientes propiedades:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, define las tres dimensiones de la forma de un globo. La función de la armonía esférica, SH) permite que el color cambie según la dirección de observación, expresa la luz de la superficie del espejo, pero no necesita almacenarse por aspecto.

Los escenarios suelen tener entre 100 y 500 millones de puntos, cada uno almacenando aproximadamente 60 puntos de vuelo, es decir, 3 + 4 + 3 + 1 + 48 + 其他。 Los escenarios de 5 millones de puntos de vuelo son por lo tanto de 240 MB, muy pequeños en comparación con los puntos de vuelo de un tetraje de punto a punto, también con una alta resolución de gravedad.

### La luz se hace más fuerte que la luz.

```mermaid
flowchart LR
    SCENE["数百万三维高斯<br/>（位置、旋转、尺度、<br/>不透明度、SH 颜色）"] --> PROJ["投影到二维<br/>（相机外参与内参）"]
    PROJ --> TILES["分配到瓦片<br/>（屏幕空间 16x16）"]
    TILES --> SORT["每瓦片<br/>按深度排序"]
    SORT --> ALPHA["从前到后<br/>Alpha 合成"]
    ALPHA --> PIX["像素颜色"]

    style SCENE fill:#dbeafe,stroke:#2563eb
    style ALPHA fill:#fef3c7,stroke:#d97706
    style PIX fill:#dcfce7,stroke:#16a34a
```

五步都适合GPU,无需逐像素查询MLP──单张RTX 3080 Ti 可按每秒 147 染 600.000 图元──

### 投影步骤(El paso de proyección)

El mundo está en posición`mu`、三维协方差为 `Sigma`La proyección en la pantalla.`mu'`、二维协方差 `Sigma'`De las dos dimensiones:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

El alcance de las dimensiones es de forma circular, su eje es`Sigma'`Las características de la velocidad de un círculo de cada imagen reciben un alto valor de contribución, peso y peso.`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`¿Qué es eso?

### Alfa 合成规则(La regla de composición de alfa)

 Para una imagen, cubrir su alto según la clasificación posterior a anterior, o usar la fórmula inversa igual precio desde la clasificación anterior a posterior.

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

Esto es lo que hace**NeRF 体渲染的方程相同**, sólo actúa en el conjunto de la raración de la luz, y no en la secuencia de la luz. Esta coincidencia explica por qué la masa de color puede coincidir con la NeRF, ambos son la misma ecuación de campo de radiación.

### ¿Por qué es diferenciable?

Cada paso, incluida la proyección, la distribución de los fragmentos, la creación de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, la obtención de valores, etc.`(mu, q, s, alpha, c_lm)` Aproximadamente 30.000 veces después, Goss encontró la posición adecuada, la talla y el color

### 致密化与剪枝 (Densificación y poda)

El conjunto de altas fijas no puede cubrir escenarios complejos.

- Cuando la escala es alta, la escala es alta, en la posición actual.**克隆（Clone）**Esto significa que la reconstrucción necesita más detalles.
- Cuando la gran escala es alta,**分裂（Split）**Por dos más pequeños, porque un alto es demasiado plano, no se adapta a la zona.
- **剪枝（Prune）**La falta de transparencia es inferior a los valores de la alta, no contribuyen.

Cada uno$N$La situación suele variar de la estructura de recuperación del movimiento a la estructura de movimiento de la estructura de la estructura de movimiento de la estructura de la estructura de la estructura de movimiento de la estructura de la estructura de la estructura de la estructura de movimiento de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de la estructura de

### 一段话理解球函数 (harmónicas esféricas en un párrafo)

视角相关颜色是单位球面上的函数 `c(direction)`La función es la base de la superficie de la bola.`L`, cada uno de los caminos que se obtiene`(L+1)^2`个基函数──新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积──0 阶等于一个系数,即常量颜色──3 阶等于16 系数,足以表达朗明暗、镜面高光和轻微反射──SD Gaussian Splatting 论文默认使用 3 阶──

### 2026 年生产技术(La pila de producción de 2026)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### Cuatro dimensiones y variaciones generativas

- **四维高斯泼溅（4D Gaussian Splatting）**El tiempo cambia, para el uso en el mundo, por ejemplo, en 2026 el año de Superman y el helicóptero de A$AP Rocky.
- **生成式泼溅（Generative splats）**De los textos generados, como el mármol de World Labs, se puede generar todo el escenario.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**NVIDIA NuRec utiliza para conducir automáticamente en forma de cambio real.

```figure
cv3-gaussian-splat
```

## 动手构建(Construirlo)

### Paso 1: Un gaussiano 2D)

Primero construye un aparato de luz en dos dimensiones, después proyecta la situación y luego se puede volver a la misma.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


def eval_2d_gaussian(means, covs, points):
    """
    means:  (G, 2)      centres
    covs:   (G, 2, 2)   covariance matrices
    points: (H, W, 2)   pixel coordinates
    returns: (G, H, W)  density at every pixel for every Gaussian
    """
    G = means.size(0)
    H, W, _ = points.shape
    flat = points.view(-1, 2)
    inv = torch.linalg.inv(covs)
    diff = flat[None, :, :] - means[:, None, :]
    d = torch.einsum("gpi,gij,gpj->gp", diff, inv, diff)
    density = torch.exp(-0.5 * d)
    return density.view(G, H, W)
```

`einsum`Para cada alto, por igual, para el segundo tipo de cálculo.`diff^T Sigma^-1 diff`¿Qué es eso?

### Paso 2: 2D rasterizador de la capa de luz)

De la primera a la segunda ejecución de alfa 合成──二维中深度 no tiene sentido, por lo que se utiliza una escala para ordenar para cada alto.

```python
def rasterise_2d(means, covs, colours, opacities, depths, image_size):
    """
    means:     (G, 2)
    covs:      (G, 2, 2)
    colours:   (G, 3)
    opacities: (G,)     in [0, 1]
    depths:    (G,)     per-Gaussian scalar used for ordering
    image_size: (H, W)
    returns:   (H, W, 3) rendered image
    """
    H, W = image_size
    yy, xx = torch.meshgrid(
        torch.arange(H, dtype=torch.float32, device=means.device),
        torch.arange(W, dtype=torch.float32, device=means.device),
        indexing="ij",
    )
    points = torch.stack([xx, yy], dim=-1)

    densities = eval_2d_gaussian(means, covs, points)
    alphas = opacities[:, None, None] * densities
    alphas = alphas.clamp(0.0, 0.99)

    order = torch.argsort(depths)
    alphas = alphas[order]
    colours_sorted = colours[order]

    T = torch.ones(H, W, device=means.device)
    out = torch.zeros(H, W, 3, device=means.device)
    for i in range(means.size(0)):
        a = alphas[i]
        out += (T * a)[..., None] * colours_sorted[i][None, None, :]
        T = T * (1.0 - a)
    return out
```

速度不快, prácticamente se realiza utilizando CUDA 内核 basado en la lámina de papel, pero las matemáticas son completamente correctas, y completamente cómic.

### Paso 3: Una escena de esparcimiento 2D entrenable)

```python
class Splats2D(nn.Module):
    def __init__(self, num_splats=128, image_size=64, seed=0):
        super().__init__()
        g = torch.Generator().manual_seed(seed)
        H, W = image_size, image_size
        self.means = nn.Parameter(torch.rand(num_splats, 2, generator=g) * torch.tensor([W, H]))
        self.log_scale = nn.Parameter(torch.ones(num_splats, 2) * math.log(2.0))
        self.rot = nn.Parameter(torch.zeros(num_splats))  # single angle in 2D
        self.colour_logits = nn.Parameter(torch.randn(num_splats, 3, generator=g) * 0.5)
        self.opacity_logit = nn.Parameter(torch.zeros(num_splats))
        self.depth = nn.Parameter(torch.rand(num_splats, generator=g))

    def covs(self):
        s = torch.exp(self.log_scale)
        c, si = torch.cos(self.rot), torch.sin(self.rot)
        R = torch.stack([
            torch.stack([c, -si], dim=-1),
            torch.stack([si, c], dim=-1),
        ], dim=-2)
        S = torch.diag_embed(s ** 2)
        return R @ S @ R.transpose(-1, -2)

    def forward(self, image_size):
        covs = self.covs()
        colours = torch.sigmoid(self.colour_logits)
        opacities = torch.sigmoid(self.opacity_logit)
        return rasterise_2d(self.means, covs, colours, opacities, self.depth, image_size)
```

`log_scale`¿Qué es esto?`opacity_logit`¿Qué es esto?`colour_logits`Todo es un parámetro sin restricciones, 染时经适当激活函数映射──这是所有3DGS 实现的标准模式──

### Paso 4: Aplicar Gaussians 2D a una imagen objetivo)

```python
import math
import numpy as np

def make_target(size=64):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    img = np.zeros((size, size, 3), dtype=np.float32)
    # Red circle
    mask = (xx - 20) ** 2 + (yy - 20) ** 2 < 10 ** 2
    img[mask] = [1.0, 0.2, 0.2]
    # Blue square
    mask = (np.abs(xx - 45) < 8) & (np.abs(yy - 40) < 8)
    img[mask] = [0.2, 0.3, 1.0]
    return torch.from_numpy(img)


target = make_target(64)
model = Splats2D(num_splats=64, image_size=64)
opt = torch.optim.Adam(model.parameters(), lr=0.05)

for step in range(200):
    pred = model((64, 64))
    loss = F.mse_loss(pred, target)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 40 == 0:
        print(f"step {step:3d}  mse {loss.item():.4f}")
```

Después de 200 pasos, 64 高斯会排列成两个形状──这是完整的思路: realizar una escalada descendente hacia la geometría obvia──

### Paso 5: De 2D a 3D)

Tres dimensiones de expansión mantienen el mismo ciclo, aumentando el siguiente contenido:

1. Cada giro de Goss es representado por cuatro números, no por un solo ángulo.
2. 协方差为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `R S S^T R^T`, entre ellos `R`Por cuatro cientos de construcciones,`S = diag(exp(log_scale))`¿Qué es eso?
3.  proyección `(mu, Sigma) -> (mu', Sigma')`Uso de la cámara fuera de participar `mu`处透视投影的雅可比矩阵 (Jacobian)
4. El color cambia para la bola, en la dirección de observación se busca el valor.
5. 按真相机空间 z profundidad de clasificación, en lugar de usarse en el aprendizaje de la escala.

Cada producción se realiza, incluyendo`gsplat`¿Qué es esto?`inria/gaussian-splatting`¿Qué es esto?`nerfstudio`, todo con CUDA en el núcleo de la GPU basado en fragmentos de la CPU para completar este proceso.

### 第 6 步:球求值(Pase 6: Evaluación de las armónicas esféricas)

Hasta 3 阶段 SH 基每通道有16 项,求值如下:

```python
def eval_sh_degree_3(sh_coeffs, dirs):
    """
    sh_coeffs: (..., 16, 3)   last dim is RGB channels
    dirs:      (..., 3)       unit vectors
    returns:   (..., 3)
    """
    C0 = 0.282094791773878
    C1 = 0.488602511902920
    C2 = [1.092548430592079, 1.092548430592079,
          0.315391565252520, 1.092548430592079,
          0.546274215296039]
    x, y, z = dirs[..., 0], dirs[..., 1], dirs[..., 2]
    x2, y2, z2 = x * x, y * y, z * z
    xy, yz, xz = x * y, y * z, x * z

    result = C0 * sh_coeffs[..., 0, :]
    result = result - C1 * y[..., None] * sh_coeffs[..., 1, :]
    result = result + C1 * z[..., None] * sh_coeffs[..., 2, :]
    result = result - C1 * x[..., None] * sh_coeffs[..., 3, :]

    result = result + C2[0] * xy[..., None] * sh_coeffs[..., 4, :]
    result = result + C2[1] * yz[..., None] * sh_coeffs[..., 5, :]
    result = result + C2[2] * (2.0 * z2 - x2 - y2)[..., None] * sh_coeffs[..., 6, :]
    result = result + C2[3] * xz[..., None] * sh_coeffs[..., 7, :]
    result = result + C2[4] * (x2 - y2)[..., None] * sh_coeffs[..., 8, :]

    # degree 3 terms omitted here for brevity; full 16-coefficient version in the code file
    return result
```

¿Cómo aprender?`sh_coeffs`存储该高斯各方向的颜色──染时针对当前观察方向求值,得到RGB 三维向量──

## 实际使用(Use It)

实际 3DGS 工作使用 `gsplat`(Meta) o `nerfstudio`¿Qué es esto ?

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`Es un equipo de entrenamiento de 3DGS en el estudio de nervos.

En el año 2026 se han realizado:

- `.ply`El primer libro de la serie de televisión de la serie de televisión de televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión de la televisión
- `.splat`:PlayCanvas / SuperSplat 量化格式──
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- OpenUSD `UsdVolParticleField3DGaussianSplat`:USD 原生, para NVIDIA Omniverse y Vision Pro 流水线。

 para el desarrollo de la situación de la actividad,`4DGS`Con`Deformable-3DGS`A través de los cambios de tiempo en el promedio y la opacidad se expandió el mismo mecanismo

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-3dgs-capture-planner.md`: para la selección de actividades de la planificación de un determinado tipo de escenario, incluyendo la cantidad de fotos, los caminos de la fotografía y las fotos.
- `outputs/skill-3dgs-export-router.md`Según el modo de juego de la máquina, seleccionar el modo de juego de la máquina.`.ply`- ¿ Qué ?`.splat`/ glTF / USD) de habilidades.

## 练习(Ejercicios)

1. **（简单）**Para otro conjunto de imágenes de la aplicación de las instrucciones de las dos dimensiones anteriores.`num_splats`设为 `[16, 64, 256]`,分別绘制均方差 (MSE) Con la evolución de la curva, encontrar puntos de reducción de los beneficios.
2. **（中等）**扩展二维光器, pasando por dos fases de波使每个高斯的RGB 颜色依赖标量观察角度──在对目标图像上训练,验证模型能重建两者──
3. **（困难）**克隆 `nerfstudio`, con 20 fotografías de escenarios que se pueden recoger arbitrariamente`splatfacto`Por ejemplo, la escritura, los vegetales, la cara, la habitación.`KHR_gaussian_splatting`, en tres.js `GaussianSplats3D`、SuperSplat o Babylon.js V9 查看器打开── informe tiempo de entrenamiento、 cantidad de alta densidad y tasa de infección──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 三维高斯泼溅（3DGS） | “高斯泼溅图元” | 用数百万三维高斯显式表示场景，每个高斯携带位置、旋转、尺度、不透明度和球谐颜色 |
| 协方差（Covariance） | “高斯形状” | `Sigma = R S S^T R^T`，表示高斯朝向与各向异性尺度 |
| Alpha 合成（Alpha compositing） | “从后到前混合” | 与 NeRF 体渲染方程相同，此处作用于显式稀疏集合 |
| 致密化（Densification） | “克隆与分裂” | 在重建欠拟合处自适应增加高斯 |
| 剪枝（Pruning） | “删除低不透明度图元” | 移除训练中不透明度趋近零的高斯 |
| 球谐函数（Spherical harmonics） | “视角相关颜色” | 球面上的傅里叶基，将颜色存为观察方向的函数 |
| Splatfacto | “nerfstudio 的 3DGS” | 2026 年最简单的 3DGS 训练路径 |
| `KHR_gaussian_splatting` | “glTF 标准” | Khronos 2026 年扩展，让 3DGS 可跨查看器与引擎移植 |

## 延伸阅读(Lea más)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): original论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): producción clase CUDA luz器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): Programa de formación en referencia
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 años de transplante
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)¿Qué es esto ?`UsdVolParticleField3DGaussianSplat` mode
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)El sector de la industria
