# 3D 生成(3D Generación)

> 3D es el modelo de datos en dos dimensiones más capaz de emprender. El avance del año 2023 es 3D.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## 问题(El problema)

3D  contenido de producción dificultad:

- **表示（Representation）。**网格(Mesh)、点云(Point Cloud)、体素网格(Voxel Grid)、有符号距离场(Signed Distance Field,SDF)、神经辐射场(Neural Radiance Field,NeRF)、3D 高斯──各有权衡──
- **数据稀缺。**ImageNet tiene 14M de imágenes.
- **内存。**5123 cuerpo de la red tiene 128M cuerpo de la red; escenario disponible NeRF por rayón necesita 1M de la muestra.
- **监督（Supervision）。**Las imágenes en dos dimensiones tienen imágenes en tres dimensiones, por lo general sólo tienen una pequeña cantidad de puntos de vista en dos dimensiones, por lo que se necesitan elevarlas a tres dimensiones.

2026 把两个问题分开:先用扩散模型生成*二维多视角图像*,再向这些图像拟合 *3D表示*, usualmente con高斯(Gaussian Splatting) 

## 概念(El concepto)

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### Exposición: 3D 高斯(Kerbl 等,2023)

La escena se muestra en aproximadamente 1M 个 3D 高斯组成的点云──每个有 59 个参数:位置(3) 协方差(6,或四元数 4 + 缩放 3)、不透明度(1) 球颜色(3 阶为 48,0 阶为 3)。

染 = 投影 + alpha 合成──速度快(4090 上 1080p 约100 fps),可微──用梯度下降(Gradient Descent) 拟合真相,消费级 GPU 上 5 至 30 分钟可拟合一个场景──

Entre 2023 y 2024, dos proyectos se desarrollarán:
- **生成式高斯泼溅（Generative Gaussian Splats）。**LGM、LRM、InstantMesh etc. Modelo directamente desde una o menos imágenes
- **4D 高斯泼溅（4D Gaussian Splatting）。**Para que se pueda incorporar a cada movimiento, se indican los escenarios de movimiento.

### 多视角扩散 (difusión de múltiples vistas)

微调预训练图像扩散模型, de textbook提示词或单图生成同一物体多个一致视角──代表有零123(Liu等,2023)、MVDream(Shi等,2023)、SV3D(Stability,2024)、CAT3D(Google,2024)── usualmente salen 4 a 16 个视角 alrededor del objeto, reapareciendo a través de高斯 o NeRF 提升到三维──

### 文本到 3D 流水线(Texto a 3D tuberías)

| 模型 | 输入 | 输出 | 时间 |
|-------|-------|--------|------|
| DreamFusion（2022） | 文本 | 通过分数蒸馏采样（Score Distillation Sampling，SDS）得到 NeRF | 每资产约 1 小时 |
| Magic3D | 文本 | 网格与纹理 | ~40 分钟 |
| Shap-E（OpenAI，2023） | 文本 | 隐式 3D | ~1 分钟 |
| SJC / ProlificDreamer | 文本 | NeRF／网格 | ~30 分钟 |
| LRM（Meta，2023） | 图像 | 三平面（Triplane） | ~5 s |
| InstantMesh（2024） | 图像 | 网格 | ~10 s |
| SV3D（Stability，2024） | 图像 | 新视角 | ~2 分钟 |
| CAT3D（Google，2024） | 1 至 64 张图像 | 3D NeRF | ~1 分钟 |
| TripoSR（2024） | 图像 | 网格 | ~1 s |
| Meshy 4（2025） | 文本与图像 | 基于物理渲染（Physically-Based Rendering，PBR）网格 | ~30 s |
| Rodin Gen-1.5（2025） | 文本与图像 | PBR 网格 | ~60 s |
| Tencent Hunyuan3D 2.0（2025） | 图像 | 网格 | ~30 s |

2025 a 2026 Dirección: Direct text to net格模型, con material PBR de motores de juego adaptados.

### NeRF 背景(NeRF (para el contexto))

La radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radioactividad de la radio.`(x, y, z, view direction)`, de salida`(color, density)`△ En la longitud de la línea de radiación 染. △ Nuevo aspecto de la composición de calidad es superior al método de red, pero la composición es lenta de 100 a 1000 veces.

```figure
v4-3d-multiview
```

## 动手实现(Construirlo)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像(平滑渐变) se refiere a dos dimensiones de alto y alto.

### 第 1 步:二维高斯(Pase 1: 2D Gaussian splat)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### Paso 2: rendimiento por suma de manchas)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

Real 3D Highs  según la profundidad de la clasificación Highs, re- según la orden de realizar alfa 合成──二维玩具只需和──

### 第 3 步:梯度下降拟合(Etap 3: ajustación por descenso de gradiente)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## 常见陷(Pitras)

- **视角不一致。**独立生成四视角,若物体结构相互冲突,3D 拟合就模糊──修复:
- **背面幻觉（Back-side Hallucination）。**单图转3D 必须猜造未见的一面,质量波动很大──
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合── 原始 3D-GS 论文中的增密与剪枝启动式必不可──
- **拓扑问题（Topology Issues）。**Desde el escondido de la arena (SDF) se extraen redes de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos de contenidos.
- **训练数据许可证。**Objaverse's permisos mezclados, restricciones de uso comercial en función del modelo.

## 实际应用(Use It)

| 任务 | 2026 年选择 |
|------|-----------|
| 从照片重建场景 | 高斯泼溅（3DGS、Gsplat、Scaniverse） |
| 游戏用文本到 3D 物体 | Meshy 4 或 Rodin Gen-1.5（PBR 输出） |
| 图像到 3D | Hunyuan3D 2.0、TripoSR、InstantMesh |
| 少图新视角合成 | CAT3D、SV3D |
| 动态场景重建 | 4D Gaussian Splatting |
| 虚拟形象／着装人体 | Gaussian Avatar、HUGS |
| 研究／最先进方案 | 上周刚发布的方法 |

En juego o en el mercado electrónico entre entre entrevistas de producción 3D: Meshy 4 o Rodin Gen-1.5 输出可直接进入 Unity/Unreal 的 PBR 网格──

## 交付成果(Envío)

保存 `outputs/skill-3d-pipeline.md` habilidades de recepción en 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型)

## 练习(Ejercicios)

1. **简单。**Se divide en 4/1664 个高斯运行`code/main.py`, informe sobre los errores de mediación final de los objetivos en relación con los objetivos (MSE)
2. **中等。**扩展为彩色高斯(RGB), confirmar la reconstrucción de la configuración de colores de la meta.
3. **困难。**Used gsplat o Nerfstudio de 50 张照片采集重建真实物体,报告拟合时间及留出视角上的最终结构相似性(Structural Similarity,SSIM) ⋅

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(Nota de producción: 3D no tiene sustrato compartido todavía)

不像图像(潜空间扩散加 DiT) 和视频(时空 DiT), 2026 年 3D 没有单一主导运行时──生产决策树按表示分叉:

- **NeRF／三平面。**推理是射线步进 (Ray Marching)加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两阶段流水线──阶段 1(多视角 DiT) es el mismo servidor de difusión que el capítulo 07 课程;阶段 2(LRM Transformer) para ejecutar un solo proceso de difusión.
- **SDS／DreamFusion。**                                                                                                                                                                                                                                                              

Para la mayoría de los productos de 2026, el verdadero esquema es que se realice una ampliación de múltiples puntos de vista, se reconstruya en 3DGS, se proporciona 3DGS 实时查看── así se dividirá la carga en GPU 推理服务器(快) y离线优化器(慢)──

## 延伸阅读(Lea más)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)No hay nada que decir.
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)3DGS:
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)¿Qué es eso?
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328):Zero123。
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512):多视角扩散──
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400)¿Qué es eso?
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314)¿Qué es eso?
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion)¿Qué es eso?
