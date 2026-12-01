# 子的生成

> 3D是最能借力二维数据的模式. 2023年突破是3D高斯. 2024至2026年的生成进展,

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## 问题问题问题

制作内容困难:

- **表示（Representation）。**网格 (Mesh) 点云 (Point Cloud) 体素网格 (Voxel Grid) 有符号距离场 (Signed Distance Field,SDF) 神经辐射场 (Neural Radiance Field,NeRF)  3D 高斯──各有权衡──
- **数据稀缺。**图像网有14M图像――最大干净3D 数据集(Objaverse-XL,2023) 大约有10M物体,大多质量低――
- **内存。**现场可用 NeRF 每射线需要1M采样.
- **监督（Supervision）。**两维图像有像素,3D通常只有少量的二维视角,需要将它们升级到三维.

2026年技术把两个问题分开:先使用扩散模型生成*二维多视角图像*,再向这些图像拟合 *3D表示*,通常采用高斯(高斯斯斯普拉丁) ──

## 概念:概念

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### 表示:3D 高斯(Kerbl 等,2023)

将场景表示约1M个3D高斯组成点云──每个有59个参数:位置(3) 协方差(6,或四元数 4 +缩放 3)、不透明度(1) 球颜色(3 阶为 48,0 阶为 3)──

染 = 投影 + 亚尔法 合成──速度快(4090 上 1080p 约100fps),可微──用梯度下降(渐进下降) 适合真相,消费级 GPU 上 5 至 30 分钟可适合一个场景──

2023至2024年两项后续创新:
- **生成式高斯泼溅（Generative Gaussian Splats）。**图像预测高斯云
- **4D 高斯泼溅（4D Gaussian Splatting）。**为了高斯加入逐渐偏移,表示动态场景.

### 多视角扩散 (多视角扩散)

微调预训图像扩散模型,从文本提示词或单图生成同一物体多个一致视角──代表有零123 ((Liu等,2023)、MVDream(Shi等,2023)、SV3D(稳定,2024)、CAT3D(Google,2024)──通常输出物体周围的4至16个视角,再通过高斯或NeRF 升级到三维──

### 文本到3D流水线 (文本到3D管道)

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

通过"网络模型"的直接文本,带适合游戏引擎的PBR材料.

### 背景 (NeRF)

微型多层感知机 (MLP) 接收 `(x, y, z, view direction)`输出`(color, density)`△沿线积分染──新视角合成质量优于网格方法,但染速度慢100至1000倍──大多数实时使用已被高取代,研究中仍占主导地位──

```figure
v4-3d-multiview
```

## 动手实现(建立它)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像 (平滑渐变) 表示为二维高斯之和. 用梯度下降优化位置,颜色和协方差以匹配目标. 你将看到两个核心操作:前向染 (前向染) 和阿尔法合成 (alpha 合成) 和梯度下降拟合.

### 第1步:二维高斯(步骤1: 2D高斯)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### 第2步:对求和染(第二步:通过积分点进行染)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

真实3D高斯按深度排序高斯,再按顺序进行阿尔法合成.

### 第3步:梯度下降拟合(步骤3:按梯度下降适应)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## 常见陷 (陷)

- **视角不一致。**独立生成四个视角,若物体结构相互冲突,3D 拟合就模糊――修复:共享注意力的多视角扩散――
- **背面幻觉（Back-side Hallucination）。**单图转换3D 必须模拟未见面,质量波动很大.
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合――原始3D-GS论文中的密度和剪枝启动是必不可少的――
- **拓扑问题（Topology Issues）。**交付前运行重网格化器,如Blender的体素重网格化.
- **训练数据许可证。**商业使用限制因模型而异.

## 实际应用 (使用它)

| 任务 | 2026 年选择 |
|------|-----------|
| 从照片重建场景 | 高斯泼溅（3DGS、Gsplat、Scaniverse） |
| 游戏用文本到 3D 物体 | Meshy 4 或 Rodin Gen-1.5（PBR 输出） |
| 图像到 3D | Hunyuan3D 2.0、TripoSR、InstantMesh |
| 少图新视角合成 | CAT3D、SV3D |
| 动态场景重建 | 4D Gaussian Splatting |
| 虚拟形象／着装人体 | Gaussian Avatar、HUGS |
| 研究／最先进方案 | 上周刚发布的方法 |

在游戏或电商流水线中交付生产3D:Meshy 4或Rodin Gen-1.5 输出可直接进入Unity/Unreal的PBR网格──

## 交付成果(发送它)

保存`outputs/skill-3d-pipeline.md`△技能接收 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型) 、基模型、代、预算拓后处理、所需材料通道──

## 练习(练习)

1. **简单。**分别使用4/1664个高斯运行`code/main.py`报告目标的最终平均差距 (MSE) 
2. **中等。**扩展为彩色高斯(RGB),确认重建匹配目标颜色模式──
3. **困难。**用gsplat或Nerfstudio 从 50张照片采集重建真实物体,报告拟合时间及留出视角的最终结构相似性(结构相似性,SSIM) 👇

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(制作注:3D尚未共享基板)

不像图像(潜空间扩散加 DiT) 和视频(时空 DiT),2026年 3D 没有单一主导运行时──生产决策树按表示分叉:

- **NeRF／三平面。**推理是射线步进 (Ray Marching) 加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批量处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两阶段流水线――阶段 1 ((多视角 DiT) 是与第07 课程相同的扩散服务器;阶段 2 ((LRM变压器) 对视角执行单次前向传播――整体延迟形态为扩散加单次传播,根据此为各阶段选择服务原语――
- **SDS／DreamFusion。**资产优化而不是推理――建设作业,不是请求处理器――

对于大多数2026年产品,正确方案是按要求运行多视角扩散,异步重建为3DGS,提供3DGS 实时查看──这样将负载清晰分为GPU推理服务器 (快) 和离线优化器 (慢) ──

## 延伸阅读(进一步阅读)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)没有什么.
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)现在,我们要做什么?
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)其他地方
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328)零123──
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512)视角扩散
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400)们都在着.
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314),我很高兴.
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion)们都在着.
