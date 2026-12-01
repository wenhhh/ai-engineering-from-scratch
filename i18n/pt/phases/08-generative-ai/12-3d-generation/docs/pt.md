# 3D 生成(Geração 3D)

> 3D é o modelo de dados em 2D mais capaz de emprestar. A descoberta de 2023 é a 3D.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## 问题(O problema)

3D 内容制作困难:

- **表示（Representation）。**网格(Mesh)、点云(Point Cloud)、体素网格(Voxel Grid)、有符号距离场(Signed Distance Field,SDF)、神经辐射场(Neural Radiance Field,NeRF)、3D 高斯──各有权衡──
- **数据稀缺。**ImageNet tem 14M de imagens.
- **内存。**5123 corpo de rede tem 128M corpo de rede; cenário disponível NeRF cada raio requer 1M de
- **监督（Supervision）。**Imagens em 2D têm imagens em 3D, geralmente apenas uma pequena quantidade de visões em 2D, necessitando de as elevar para 3D.

2026 把两个问题分开:先用扩散模型生成*二维多视角图像*,再向这些图像拟合 *3D表示*,通常采用高斯(Gaussian Splatting) 

## 概念(O conceito)

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### Expressão: 3D 高斯(Kerbl 等,2023)

A cena será representada por cerca de 1M de pontos 3D. Cada um terá 59 parâmetros: posição (pp3) 协方差 (pp6) ou quatro números (pp4) + 缩放 (pp3) 无透明 (pp1) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色 (pp3) 球颜色) 球颜色 (pp3) 球颜色) 球颜色 (pp3) 球色) 球色 (pp3) 球色) 球色 (pp3) 球色)

染 = 投影 + alpha 合成──速度快(4090 上 1080p 约 100 fps),可微──用梯度下降(Gradiente Descent) Adaptado para foto real,消费级 GPU 上 5 至 30 分钟可拟合一个场景──

Dois novos projetos para 2023 a 2024:
- **生成式高斯泼溅（Generative Gaussian Splats）。**LGM、LRM、InstantMesh etc. Modelo diretamente de uma ou poucas imagens
- **4D 高斯泼溅（4D Gaussian Splatting）。**Para ele, a participação em cada movimento, é um cenário de movimento.

### 多视角扩散 (difusão de várias visões)

微调预训图像扩散模型, de textbook提示词或单图生成同一物体多个一致视角──代表有 Zero123 ((Liu等,2023)、MVDream(Shi等,2023)、SV3D(Stability,2024)、CAT3D(Google,2024)── normalmente produz 4 a 16 个视角 em torno do objeto, repassando高斯或NeRF 升级到三维──

### 文本到 3D 流水线(Text-to-3D pipelines)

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

2025-2026 Direção: diretamente texto para modelo de rede, com material PBR de motor de jogo adaptado.

### NeRF 背景(NeRF (para contexto))

神经辐射场(Mildenhall 等,2020)`(x, y, z, view direction)`, exportação`(color, density)` A qualidade de composição de novos pontos de vista é superior ao método de rede, mas a composição é lenta de 100 a 1000 vezes.

```figure
v4-3d-multiview
```

## 动手实现(Construir)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像(平滑渐变) significa para二维高斯之和── utilizando gradiente descendente para melhorar a posição, cor e relação de cores para o objetivo de correspondência── você verá duas operações principais:

### 第 1 步:二维高斯(Passo 1: 2D Gaussian splat)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### 第 2 步:对求和染(Passo 2: renderização por soma de espaços)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

Real 3D Goiás em profundidade, re-goiás em ordem para fazer alfa síntese.

### 第 3 步:梯度下降拟合(Passo 3: adaptação por descida de gradiente)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## 常见陷(Pitfalls)

- **视角不一致。**独立生成四视角,若物体结构相互冲突,3D 拟合就模糊──修复:多视角扩散共享注意的多视角扩散──
- **背面幻觉（Back-side Hallucination）。**O 3D é um formato de imagem que não é possível ver.
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合── 原始 3D-GS 论文中的增密与剪枝启动式必不可──
- **拓扑问题（Topology Issues）。**A partir de hid式场 (SDF) 提取的网格常有孔洞或自交──交付前运行重网格化器, como a de Blender 素素重网格化──
- **训练数据许可证。**Objaverse's licença mix mix, restrições de uso comercial em modelos diferentes.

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

Em jogo ou em linha de negócios entre as plataformas de produção 3D: Meshy 4 ou Rodin Gen-1.5 输出可直接进入 Unity/Unreal 的 PBR 网格──

## 交付成果(Enviá-lo)

保存 `outputs/skill-3d-pipeline.md` 技能接收 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型)、基模型、代、预算拓后处理、所需材质通道──

## 练习(Exercícios)

1. **简单。**Separar com 4 16 64 个高斯运行`code/main.py`, relatar os erros de média final em relação ao objectivo (MSE)
2. **中等。**扩展为彩色高斯(RGB), confirmar reconstruir o modelo de cores de objetividade.
3. **困难。**Used gsplat ou Nerfstudio From 50 张照片采集重建真实物体,报告拟合时间及留出视角上的最终结构相似性(Structural Similarity,SSIM) ⋅

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(Nota de produção: 3D ainda não tem substrato compartilhado)

Não há um único modelo de produção, mas há um modelo de produção de uma série de modelos.

- **NeRF／三平面。**推理是射线步进 (Ray Marching)加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批量处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两段流水线──阶段 1(多视角 DiT) é o mesmo servidor de expansão que o número 07 课程;阶段 2(LRM Transformer) é o único servidor de expansão que é utilizado para executar o vídeo.
- **SDS／DreamFusion。**                                                                                                                                                                                                                                                              

Para a maioria dos produtos de 2026, o verdadeiro esquema é que, sob pedido, o 3DGS seja reedificado em 3DGS, fornecendo 3DGS em tempo real.

## 延伸阅读(Ler mais)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)Não é o que se passa.
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)3DGS:
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)- Não, não.
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328)Zero123...
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512)O que é que se passa?
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400)- Não, não.
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314)- Não, não.
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion)- Não, não.
