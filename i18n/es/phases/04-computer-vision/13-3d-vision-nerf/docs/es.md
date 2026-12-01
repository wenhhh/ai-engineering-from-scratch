# 三维视觉:点云与神经辐射场(3D Vision  Nube de punto y NeRFs)

> Tres dimensiones de visión tienen dos tipos de formaciones: punto de luz es la salida original del sensor; campo de radiación neuronal es el campo de masa que se obtiene para aprender.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分显式三维表示 (点云、网格、体素) con隐式三维表示 (有符号距离场、神经辐射场), entender sus respectivos escenarios de aplicación
- Comprender las técnicas de función de referencia de PointNet, explica cómo permite que las redes neuronales tengan un conjunto de puntos sin orden en forma invariable
- Seguir el proceso de la radiación del campo neuronal: proyección de luz, coloramiento, codificación de la posición, densidad y salida de color de la máquina sensorial de múltiples niveles
- Uso `nerfstudio`O `instant-ngp`, desde una pequeña cantidad de imágenes de posición a realizar tres dimensiones de reconstrucción basadas en el modelo de entrenamiento previo

## 问题(El problema)

相机产生二维图像──激光雷达(Light Detection and Ranging,LIDAR)产生一组无序三维点──运动恢复结构(Structure from Motion)流水线产生稀疏三维关键点云──神经辐射场(Neural Radiance Field,NeRF) de poca cantidad带位姿图像重建完整三维场景──这些都属于视觉,但都不需要像卷积神经网络(Convolutional Neural Network,CNN) 所所所所的密张量──

La tercera dimensión de la imagen es importante, ya que casi todas las tareas de alta valor de los robots se ejecutan en tres dimensiones: capturar, evitar, navegar, aumentar la realidad real, así como la realidad aumentada, AR, cubrir, recoger contenido en tres dimensiones.

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则是让神经网络学习场景后得到的表示──

## 概念(El concepto)

### 点云(nube de punto)

¡No es así!$\mathbb{R}^3$En el centro$N$个点构成的无序集合, cada punto también puede tener características, tales como color, intensidad, y法向量──

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系―― dos características a las redes neuronales traen dificultades:

- **置换不变性（Permutation invariance）**: la salida no puede depender del orden de la
- **可变点数 N（Variable N）**El mismo modelo debe tratar diferentes puntos de tamaño.

PointNet ((Qi 等,2017) resolvió dos cosas con un pensamiento: un conjunto de múltiples capas de percepción compartida para cada aplicación de puntos (Multilayer Perceptron, MLP), un conjunto de grandes dimensiones fijas sin orden.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

Esto es todo el núcleo de PointNet. Las variaciones más profundas, como PointNet++ █ Point Transformer, aumentaron la captura de capas y la agrupación local, pero las técnicas de las funciones se mantuvieron inalteradas.

### La arquitectura de PointNet)

```mermaid
flowchart LR
    PTS["N 个点<br/>(x, y, z)"] --> MLP1["共享 MLP<br/>(64, 64)"]
    MLP1 --> MLP2["共享 MLP<br/>(64, 128, 1024)"]
    MLP2 --> MAX["最大池化<br/>（对称）"]
    MAX --> FEAT["全局特征<br/>(1024,)"]
    FEAT --> FC["MLP 分类器"]
    FC --> CLS["类别未归一化得分"]

    style MLP1 fill:#dbeafe,stroke:#2563eb
    style MAX fill:#fef3c7,stroke:#d97706
    style CLS fill:#dcfce7,stroke:#16a34a
```

 Compartir MLP significa el mismo MLP  independiente de procesar cada punto― para mejorar la eficiencia, utilizable en la dimensión de un punto  1 卷积实现―

### Los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronal, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuronales, los campos de radiación neuróticos, los campos de radiación neuróticos, los campos de radiación y los campos de radiación neuróticos, los campos de radiación neuróticos, los campos de radiación neuróticos, los campos de radiación y los campos de radiación neuróticos, los campos de radiación, los campos de radiación neuróticos y los campos de radiación, los campos de radiación, los campos de radiación y los campos de radiación de radiación, los campos de radiación de radiación, los campos de radiación, los campos de radiación, los campos de radiación de radiación y los que se pueden ser explorar.

NeRF(Mildenhall etc,2020) propone能否从 N 张照片重建三维场景,并用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `(density, colour)`染新视角就是 ejecutar el ciclo de proyección de luz de la red.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数相比染像素与训练照片中的真值像素──反向传播穿过染步骤,更新 MLP──没有三维真值,也没有显式几何;场景存储在 MLP 权重中──

### NeRF 中的位置编码(Codificación de posición en NeRF)

 directa`(x, y, z)`El MLP ordinario no puede expresar detalles de alta frecuencia, ya que el MLP en el espectro de frecuencias se veía hacia abajo.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

Última utilización $L=10$个频率级别── esto es lo mismo que la técnica de transformador 处理位置, también aparecerá nuevamente en las condiciones de tiempo del modelo de propagación 第 10 课)── falta de ella, los resultados de NeRF se van a quedar borrando──

### 体染(Rendering volumétrico)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`Es la velocidad de transmisión, que indica que hay mucha luz hasta el punto.$i$¿Qué es eso?`(1 - exp(-sigma_i * delta_i))`Sí , sí .$i$La falta de transparencia.`c_i`Es el color. El final es el aumento de la luz.

### El método de seguimiento de NeRF (que reemplazó a los NeRF)

纯 NeRF 训练缓慢,需要几小时; 染染也慢,每张图像需要几秒――后续演进如下:

- **Instant-NGP**(2022): Usando el código de codificación de red hash (Hash-grid Encoding) para reemplazar la entrada de MLP, en cuestión de segundos.
- **Mip-NeRF 360**El proceso de gestión de la situación y la lucha contra la pobreza
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): con millones de tres dimensiones de cambio de volumen, entrenamiento en minutos, real tiempo, es el actual programa de producción estándar.

En 2026 casi todos los productos de NeRF utilizados en la práctica son de tres dimensiones, pero el marco de comprensión sigue siendo NeRF.

### Datos y índices de referencia)

- **ShapeNet**El modelo de diseño de computadoras (CAD) se realiza en el marco de la división de clases.
- **ScanNet**: para la división de la verdadera cámara de la
- **KITTI**Para el uso de las cámaras de radiodifusores de conducción automática.
- **NeRF Synthetic**- ¿ Qué ?**Blended MVS**: para la composición de imágenes de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen de la imagen.
- **Mip-NeRF 360**Número de datos:

```figure
nerf-rays
```

## 动手构建(Construirlo)

### Paso 1: Clasificador de PointNet)

```python
import torch
import torch.nn as nn

class PointNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.mlp1 = nn.Sequential(
            nn.Conv1d(3, 64, 1),    nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
            nn.Conv1d(64, 64, 1),   nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
        )
        self.mlp2 = nn.Sequential(
            nn.Conv1d(64, 128, 1),  nn.BatchNorm1d(128),  nn.ReLU(inplace=True),
            nn.Conv1d(128, 1024, 1), nn.BatchNorm1d(1024), nn.ReLU(inplace=True),
        )
        self.head = nn.Sequential(
            nn.Linear(1024, 512),   nn.BatchNorm1d(512),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(512, 256),    nn.BatchNorm1d(256),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        # x: (N, 3, num_points) — transposed for Conv1d
        x = self.mlp1(x)
        x = self.mlp2(x)
        x = torch.max(x, dim=-1)[0]       # (N, 1024)
        return self.head(x)

pts = torch.randn(4, 3, 1024)
net = PointNet(num_classes=10)
print(f"output: {net(pts).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

约1.6M参数, cada punto de procesamiento 1.024 个点.

### Paso 2: codificación de posición)

```python
def positional_encoding(x, L=10):
    """
    x: (..., D) -> (..., D * 2 * L)
    """
    freqs = 2.0 ** torch.arange(L, dtype=x.dtype, device=x.device)
    args = x.unsqueeze(-1) * freqs * 3.141592653589793
    sinc = torch.cat([args.sin(), args.cos()], dim=-1)
    return sinc.reshape(*x.shape[:-1], -1)

x = torch.randn(5, 3)
y = positional_encoding(x, L=10)
print(f"input:  {x.shape}")
print(f"encoded: {y.shape}     # (5, 60)")
```

乘以                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `2^l * pi`, se incrementa gradualmente la frecuencia.

### Paso 3: Niño NiRF MLP)

```python
class TinyNeRF(nn.Module):
    def __init__(self, L_pos=10, L_dir=4, hidden=128):
        super().__init__()
        self.L_pos = L_pos
        self.L_dir = L_dir
        pos_dim = 3 * 2 * L_pos
        dir_dim = 3 * 2 * L_dir
        self.trunk = nn.Sequential(
            nn.Linear(pos_dim, hidden), nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
        )
        self.sigma = nn.Linear(hidden, 1)
        self.color = nn.Sequential(
            nn.Linear(hidden + dir_dim, hidden // 2), nn.ReLU(inplace=True),
            nn.Linear(hidden // 2, 3), nn.Sigmoid(),
        )

    def forward(self, x, d):
        x_enc = positional_encoding(x, self.L_pos)
        d_enc = positional_encoding(d, self.L_dir)
        h = self.trunk(x_enc)
        sigma = torch.relu(self.sigma(h)).squeeze(-1)
        rgb = self.color(torch.cat([h, d_enc], dim=-1))
        return sigma, rgb

nerf = TinyNeRF()
x = torch.randn(128, 3)
d = torch.randn(128, 3)
s, c = nerf(x, d)
print(f"sigma: {s.shape}   rgb: {c.shape}")
```

Comparado con el NeRF original, el modelo es pequeño, pero es suficiente para mostrar la estructura.

### Paso 4: Renderización volumétrica a lo largo de un rayo)

```python
def volumetric_render(sigma, rgb, t_vals):
    """
    sigma: (..., N_samples)
    rgb:   (..., N_samples, 3)
    t_vals: (N_samples,) distances along the ray
    """
    delta = torch.cat([t_vals[1:] - t_vals[:-1], torch.full_like(t_vals[:1], 1e10)])
    alpha = 1.0 - torch.exp(-sigma * delta)
    trans = torch.cumprod(torch.cat([torch.ones_like(alpha[..., :1]), 1.0 - alpha + 1e-10], dim=-1), dim=-1)[..., :-1]
    weights = alpha * trans
    rendered = (weights.unsqueeze(-1) * rgb).sum(dim=-2)
    depth = (weights * t_vals).sum(dim=-1)
    return rendered, depth, weights


N = 64
t_vals = torch.linspace(2.0, 6.0, N)
sigma = torch.rand(N) * 0.5
rgb = torch.rand(N, 3)
rendered, depth, weights = volumetric_render(sigma, rgb, t_vals)
print(f"rendered colour: {rendered.tolist()}")
print(f"depth:           {depth.item():.2f}")
```

Una línea de luz ∼ 64 puntos de muestra, juntas para convertirse en una imagen RGB  y un valor de profundidad ∼

## 实际使用(Use It)

实际工作可使用:

- `nerfstudio`(Tancik 等): Current NeRF / Instant-NGP / 高斯 的参考库,提供命令行与网页查看器──
- `pytorch3d`(Meta): Puede ser usado como un instrumento de la red.
- `open3d`El proceso de elaboración, elaboración y visibilización

En la implementación, el NeRF ha sido sustituido por la NeRF, ya que su velocidad de propagación es de 100 veces más rápida, mientras que la calidad de reconstrucción es equivalente.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-3d-task-router.md`Según las tareas y los datos de entrada seleccionar en sus tres dimensiones.
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`La capacidad de ejecutar correctamente la integración, centralización y la toma de puntos.

## 练习(Ejercicios)

1. **（简单）**展示 PointNet's substitution不变性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现 la función de generación de luz mínima, dado el lugar de participación en la máquina determinada, para cada imagen de H x W 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 
3. **（困难）**Utilizando el conjunto de datos de color de cuadrado de color de la vista, TinyNeRF, los datos generados por un rastreador de luz de color o simple. ¿Reporte 1⁄10⁄100 de ruedas de color de la vista? ¿El modelo comienza a producir imágenes identificables desde la primera?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 点云（Point cloud） | “激光雷达的三维点” | 无序的 (x, y, z) 集合，每点可附带特征 |
| PointNet | “首个处理点云的神经网络” | 逐点共享 MLP 加对称的最大池化，结构上保证置换不变性 |
| 神经辐射场（NeRF） | “MLP 就是场景” | 将 (x, y, z, dir) 映射到 (density, colour) 的网络，通过光线投射渲染 |
| 位置编码（Positional encoding） | “傅里叶特征” | 将每个坐标编码为多个频率的 sin/cos，克服 MLP 的低频偏置 |
| 体渲染（Volumetric rendering） | “光线积分” | 使用透射率与 alpha，将沿光线的样本合成为单个像素 |
| Instant-NGP | “哈希网格 NeRF” | 用多分辨率哈希网格替换 NeRF 的坐标 MLP，速度快 100-1000 倍 |
| 三维高斯泼溅（3D Gaussian splatting） | “数百万个高斯” | 场景等于三维高斯集合，实时渲染、数分钟训练 |
| 有符号距离场（Signed Distance Field，SDF） | “带符号的距离场” | 返回到最近表面有符号距离的函数，是另一类隐式表示 |

## 延伸阅读(Lea más)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): con un cambio de sexo
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为 神经网络问题论文 (en inglés:将照片三维重建转化为神经网络) (en inglés:将照片三维重建转化为神经网络) (en inglés:将照片三维重建转化为神经网络)
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989): Hacienda de la red, 1000 veces más acelerada
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): sustituir la estructura de la NeRF en el entorno de producción
