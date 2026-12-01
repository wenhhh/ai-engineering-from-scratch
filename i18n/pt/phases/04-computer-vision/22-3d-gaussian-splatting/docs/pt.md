# Desde zero construção (三维高斯(3D Gaussian Splatting from Scratch)

> A cena é composta por milhões de pontos de três dimensões. Cada altura tem uma posição, direção, dimensão, opacidade, bem como cores que mudam conforme a direção observada.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## Objectivos de aprendizagem)

- Explicar por que os três níveis elevados em 2026 substituirão o NeRF, tornando-se um real esquema de produção padrão de três níveis de reconstrução
- Lista de seis categorias de parâmetros de cada altura: posição, rotação, quantidade de quadros, dimensão, opacidade, cor de esfera, características elegíveis, bem como quantidade de pontos de movimento.
- Desde o zero realizá-lo`alpha`合成二维高斯光器, reexplique como as três dimensões são projetadas no mesmo ciclo
- Utilização `nerfstudio`- Não.`gsplat`Ou `SuperSplat`De 20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`Ou OpenUSD 26,03 `UsdVolParticleField3DGaussianSplat`模式

## 问题(O problema)

O campo de radiação neuronal (Neural Radiance Field, NeRF) vai criar um cenário de percepção de várias camadas.

O 3D Gaussian Splating,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) mudou tudo isso. O cenário é de três dimensões, GPUs de luz 染超每秒100, treinamento só precisa de alguns minutos. Editar diretamente:平移部分高斯,就移动椅子── até 2026, o Grupo Cronos 批准已高斯 glTF 扩展,OpenUSD 26.03 提供高斯模式,Zillow & Apartments.com 染房产, a maioria dos novos três dimensões de reconstrução são os principais 3DGS Usado para o pensamento de variantes.

Compreender o quadro é muito simples, mas em matemática envolve um pouco de um ciclo, a maioria das apresentações começa com a luz, salta projeção e bola.

## 概念(O conceito)

### O que é que um gaussiano carrega?

Uma tridimensional é uma distribuição parametricada no espaço, com as seguintes características:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, define Goss's three dimensional shape, 球函数, Spherical Harmonics, SH) permite que a cor mude conforme a direção de observação, expressa a luz de alta luz, a luz de pequena luz, a luz de visão, sem necessidade de armazenamento por visão.

O cenário geralmente tem de 100 milhões a 500 milhões de pontos, cada armazenando cerca de 60 pontos de fuga, ou seja, 3 + 4 + 3 + 1 + 48 + 其他。 Cinco milhões de pontos de fuga, portanto, são de 240 MB, muito menores do que os resultados de uma estrutura de pontos, também comparados a um nível de massa de alta resolução em relação ao NeRF MLP 权重小一数级。

### Luz, e não luz, não raios)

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

五步都适合 GPU,无需逐像素查询 MLP──单张 RTX 3080 Ti 可按每秒 147 染 600.000 图元──

### 投影步骤(O passo de projeção)

O mundo está em posição`mu`、三维协方差为 `Sigma`O filme é um filme de ficção científica.`mu'`、二维协方差 `Sigma'`O que é que é?

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

O alcance de cobertura dos dois níveis é redondo, sendo o seu eixo`Sigma'`de características de um objeto em círculo recebe contribuições de peso`exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`- Não.

### Alpha 合成规则 (A regra de composição de alfa)

Para uma imagem, cobrir seu alto em base ao anterior ao posterior, ou usar o equivalente a fórmula de sentido contrário ao anterior ao posterior.

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

Isto é com**NeRF 体渲染的方程相同**, apenas funciona em conjunto de aparente raridade, e não em uma forma de luz. Esta coincidência explica por que a massa de cores pode corresponder com a NeRF, sendo que ambos são do mesmo campo de radiação.

### Por que é isso diferenciável)

Cada passo, incluindo a projeção, a distribuição de pedaços, a obtenção de valor, todos os valores de imagem, a perda de imagem, a transmissão de luz, a descida de cada imagem, a redução de cada imagem.`(mu, q, s, alpha, c_lm)`Cerca de 30.000 vezes, ele encontrou a posição, a dimensão e a cor adequadas.

### 致密化与剪枝 (Densificação e poda)

O conjunto fixo não pode cobrir cenários complexos.

- Quando alta escala, alta escala, alta escala, em posição atual**克隆（Clone）**Ela diz que a reconstrução aqui precisa de mais detalhes.
- Quando a grande escala é alta,**分裂（Split）**Para dois maiores altos, porque um alto é demasiado liso, não se adapta a essa área.
- **剪枝（Prune）**A falta de transparência é inferior ao valor de alta, não contribuem.

Cada um$N$A fase de execução é de aproximadamente 100 mil pessoas, crescendo até o fim do treino.

### 一段话理解球函数 (harmónicas esféricas em um parágrafo)

视角相关颜色是单位球面上的函数 `c(direction)`△ bola função é a base de 里叶基. △`L`- Todos os passos .`(L+1)^2`个基函数──新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积──0 阶等于一个系数,即常量颜色──3 阶等于16 系数,足以表达朗明暗、镜面高光和轻微反射──SD Gaussian Splatting 论文默认使用 3 阶──

### 2026 年生产技术(A pilha de produção de 2026)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### Quatro dimensões e variantes geracionais

- **四维高斯泼溅（4D Gaussian Splatting）**A tecnologia é usada para a produção de vídeo, como o helicóptero de Superman e A$AP Rocky em 2026.
- **生成式泼溅（Generative splats）**A partir do texto gerado de um modelo de alta qualidade, por exemplo, o mármore dos World Labs, pode gerar todo o cenário.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**NVIDIA NuRec Utilizado para auto-conduir como um verdadeiro transformador.

```figure
cv3-gaussian-splat
```

## 动手构建(Construir)

### 第 1 步:二维高斯(Passo 1: Um Gaussiano 2D)

Primeiro construção de dois dimensões, três dimensões de projeção, depois de registo.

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

`einsum`Para cada alto, por imagem, por cálculo de tipo secundário`diff^T Sigma^-1 diff`- Não.

### 第 2 步:二维光器(Passo 2: 2D rasterizador de espalteamento)

De antecedente a posterior execução de alfa 合成──二维中深度 não significa nada, portanto, para cada alta aprendizagem, uma quantidade é usada para classificação──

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

速度不快, real implementar usando CUDA 内核 baseado em pedaços de material, mas matemática é totalmente correta, e totalmente fácil.

### 第 3 步:可训练二维场景(Passo 3: Uma cena de espartilha 2D treinável)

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

`log_scale`- Não.`opacity_logit`- Não.`colour_logits`Todos os 3DGS são executados em modo padrão.

### 第 4 步:用二维高斯拟合目标图像(Étap 4: Aplicar Gaussians 2D para uma imagem de destino)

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

Depois de 200 passos, 64 altitudes se dividem em duas formas.

### 第 5 步: de 2维到三维(Passo 5: De 2D a 3D)

O sistema de desenvolvimento de um sistema de desenvolvimento de sistemas de gestão de dados é um sistema de gestão de dados.

1. Cada rotação de Goss é representada por quatro números, e não por um único ângulo.
2. 协方差为 `R S S^T R^T`, entre os `R`Por quatro números construídos,`S = diag(exp(log_scale))`- Não.
3. 投影  Projecção`(mu, Sigma) -> (mu', Sigma')`Utilize相机外参与 `mu`处透视投影的雅可比矩阵 (Jacobíano)
4. O color change for ball 展开, em observação direção está buscando valor.
5. 按真相机空间 z profundidade de classificação, em vez de usar um padrão de aprendizagem.

Certos produtos são realizados, incluindo:`gsplat`- Não.`inria/gaussian-splatting`- Não.`nerfstudio`, todos usando CUDA baseado em pedaços de material interno na GPU para completar este processo.

### 第 6 步:球求值(Passo 6: Avaliação de harmonias esféricas)

Até 3 阶段 SH 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基 基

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

- Não, não.`sh_coeffs`O armazém de cores de todas as direções é colocado em três dimensões.

## 实际使用(Use It)

实际 3DGS 工作使用 `gsplat`(Meta) ou `nerfstudio`- Não .

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`É um treinador de 3DGS do estúdio de nervos.

2026 ano de importância:

- `.ply`O que é que é o maior dos documentos?
- `.splat`:PlayCanvas / SuperSplat 量化格式──
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- OpenUSD `UsdVolParticleField3DGaussianSplat`:USD 原生, para NVIDIA Omniverse e Vision Pro 流水线。

 para os quadros ou cenários de movimento,`4DGS`Com`Deformable-3DGS` através do mesmo mecanismo de expansão do valor médio e da opacidade que mudam ao longo do tempo

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-3dgs-capture-planner.md`Atividades de recolha de imagens, incluindo número de fotos, caminhos de imagem e fotos.
- `outputs/skill-3dgs-export-router.md`De acordo com o seu motor, escolha o formato de vídeo.`.ply`- Não .`.splat`/ glTF / USD)

## 练习(Exercícios)

1. **（简单）**Para outro conjunto de imagens de execução de treinamento em 2 dimensões acima.`num_splats`设为 `[16, 64, 256]`,分別绘制均方差 (MSE) com a curva de mudança do número de passos, encontrar pontos de redução de lucros.
2. **（中等）**扩展二维光器, através de duas fases 波使每个高斯的RGB 颜色依赖标量观察角度──在一对目标图像上训练,验证模型能重建两者──
3. **（困难）**克隆 `nerfstudio`, usando o treinamento de 20 fotos de cenas de captação arbitrária`splatfacto`Por exemplo, o livro, o vegetal, a face, a sala, etc.`KHR_gaussian_splatting`, em Three.js `GaussianSplats3D`、SuperSplat ou Babylon.js V9 查看器打开──報告訓練時間、高斯数量和染率──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): original论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): produção classe CUDA 光器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html)Recurso de formação
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 ano transplantable
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)- Não .`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)Indústria:
