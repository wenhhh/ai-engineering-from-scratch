# 单目深度与几何估计 (estimativa de profundidade monocular e geometria)

> A profundidade do gráfico é uma imagem de um único canal, cada imagem representa a distância da câmera. No passado, não há visão de um corpo ou radar de laser.

**Type:** Build + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 17 课（自监督视觉）、阶段 4 第 07 课（U-Net）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 区分相对深度与度度深度,指出各生产模型 ((MiDaS、Marigold、Deepth Anything V3、ZoeDepth) resolver qual é o tipo de
- Utilize baseado em DINOv2 骨干网络的深度任何V3,无需标定即可预测任意单张图像的深度
- Explicar por que imagens simples podem suportar estimativas de profundidade de um único ponto, incluindo a trajetória visual, a gradiência de textura e a experiência aprendida, bem como o conteúdo irrecuperavel, incluindo a dimensão absoluta e a geometria obstruída
- Através de profundidade de imagem e agulhas, o teste de dois dimensões será aumentado para três pontos.

## 问题(O problema)

A profundidade é um eixo de falta de visão de computador em duas dimensões. Dado RGB, você sabe o que ocorre na posição da imagem, mas não sabe o quanto longe.

Estimativa de profundidade monocular (MONOCULAR DEEPTHES ESTEMATION), ou seja, de simples RGB 预测深度, passado output模糊且不可靠── até 2026, os grandes pré-entrenamento codificadores mudaram este ponto: Depth Anything V3 结的 DINOv2 骨干网络,生成能泛化到室内、室外、医疗和卫星领域的深度图──Marigold irá reconstruir a profundidade para condição de expansão do problema, ZooDepth 则回归真实度距离──

A profundidade é também um ponto de encontro entre o teste em duas dimensões e o entendimento em três dimensões: a imagem da caixa de teste multiplicada pela profundidade, é possível elevar os objetos em duas dimensões para três dimensões.

## 核心概念 (O conceito)

### relativa à profundidade (relativa à profundidade métrica)

- **相对深度（Relative Depth）**: Há ordem mas não há unidades reais `z`△ A é mais próximo do que B, mas a proporção de distância não é determinada.
- **度量深度（Metric Depth）**Em: em em representação da distância absoluta da câmara, requer que o modelo aprenda a relação estatística entre a linha de imagem e a distância real.

MiDaS、Depth Anything V3 和 Marigold 生成相对深度──ZoeDepth、UniDepth 和 Metric3D 生成度量深度──Módulo de medida para a máquina de fazer fotos, em relação ao modelo é não──

### 编码器解码器模式(O padrão de codificador-decodificador)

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

Profundidade Qualquer coisa V3 结编码器,仅训练密集预测 Transformer(Dense Prediction Transformer,DPT)风格解码器──编码器提供丰富特征,解码器将插值回图像分辨率并归归深度──

### Por que uma única imagem também pode produzir profundidade?

As imagens em duas dimensões contêm muitas pistas relacionadas à profundidade:

- **透视（Perspective）**A linha de quadros em três dimensões se reúne em duas dimensões.
- **纹理梯度（Texture Gradient）**A forma de um corpo é muito mais pequena.
- **遮挡顺序（Occlusion Order）**O que é que é o que é?
- **大小恒常性（Size Constancy）**O número de pessoas que se encontram em situação de risco é de aproximadamente 0,5% do total.
- **大气透视（Atmospheric Perspective）**O objeto fora do ambiente parecia ser mais azul.

A ViT, que treinou em bilhões de imagens, internalizou estes encaminhos.

### 单目深度无法做到什么 (o que a profundidade monocular não pode fazer)

- Recuperação em caso de objecto conhecido em ausência de entrada ou de cenário**绝对度量尺度（Absolute Metric Scale）**                                                                                                                                                                                                                                                                                                                                                          
-  recuperação**被遮挡几何（Occluded Geometry）**Não vejo a cadeira atrás, não posso dizer.
- 处理**完全无纹理或反光表面（Untextured / Reflective Surfaces）**Por exemplo, o espelho, o vidro, a superfície de parede, a saída da rede parece razoável mas é errada.

### 2026 年的 Depth Anything V3 ((Profissão de Depth Anything V3 em 2026)

- Utilize ordinário DINOv2 ViT-L/14 作为结编码器──
- Utilize DPT 解码器──
- Não é necessário um controlo de profundidade claro, além da coerência de luz, em diferentes fontes.
- De**任意数量的视觉输入预测空间一致的几何，无论是否已知相机位姿**- Não.
- Na única visão de profundidade, qualquer ponto de vista, visão, colocação e imagem, a avaliação da posição alcança o nível mais avançado.

Este é um modelo que pode ser conectado diretamente quando a profundidade é necessária em 2026.

### Marigold: usou a ampliação estimando a profundidade

Marigold(Ke 等,CVPR 2024) vai profundidade estimativa reconstruir em condições de vida gráfico expansão, condições é RGB, objetivo é profundidade gráfico.

### 内参与针孔相机(Intrinsics e a câmera de pinhole)

A profundidade`d`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(u, v)`提升为相机坐标系中的三维点 `(X, Y, Z)`- Não .

```math
\begin{aligned}
f_x, f_y, c_x, c_y &= \text{camera intrinsics} \\
X &= (u - c_x) \cdot d / f_x \\
Y &= (v - c_y) \cdot d / f_y \\
Z &= d
\end{aligned}
```

Interior é um formato de arquivo de imagem intercambiável (Exchangeable Image File Format, EXIF) (元数据、标定图案或单目内参估计器,例如 Perspective Fields、UniDepth。没有内参时,也可假设 6070° 视场角, Field of View,FOV)并将主点设在图像中心来染点云──.

### 评估(Evaluation)

两个标准指标:

- **绝对相对误差（Absolute Relative Error，AbsRel）**- Não .`mean(|d_pred - d_gt| / d_gt)`, quanto mais baixo quanto melhor, o modelo de produção geralmente é de 0,050,1.
- **delta < 1.25（阈值准确率（Threshold Accuracy））**:满足 `max(d_pred/d_gt, d_gt/d_pred) < 1.25`A taxa de imagem, cada vez maior, é superior a 0,9

 para a profundidade relativa (Depth Anything V3  MiDaS), avaliar a adopção de estas duas indicadoras de medida e de variação de variação.

```figure
depth-sweep
```

## 动手构建(Construir)

### 第 1 步: profundidade 标标 (Etap 1: Metricas de profundidade)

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

评估前始终屏蔽无效深度像素, incluindo o valor zero、非数(NaN) 和和值──

### 第 2 步:尺度与偏移对齐 (Pase 2: alinhamento de escala e mudança)

Para o modelo de profundidade relativa, o indicador de cálculo anterior antecerá a previsão e o valor real.`a * pred + b = target` realizar o mínimo de duas vezes:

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

评估 MiDaS / Depth Anything 时,先运行 `align_scale_shift`, re运行 `abs_rel_error`- Não.

### 第 3 步:将深度提升为点云(Passo 3: Levante a profundidade para uma nuvem de ponto)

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

Uma função é capaz de servir a várias aplicações de três dimensões.`.ply`, usando MeshLab ou CloudCompare 打开──

### 第 4 步:用合成深度场景做冒烟测试(Passo 4: Teste de fumaça com uma cena de profundidade sintética)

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

### 步骤 5:Profissão de profundidade V2 用法(referência)

```python
import numpy as np
from transformers import pipeline
from PIL import Image

pipe = pipeline(task="depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf")

image = Image.open("street.jpg").convert("RGB")
out = pipe(image)
depth_np = np.array(out["depth"])
```

Só preciso de três.`out["depth"]`É um PIL 灰度图像, precisa ser transformado em NumPy 数组后再进行数学运算.`depth_anything_3`包:`DepthAnything3.from_pretrained("depth-anything/DA3MONO-LARGE")`Carga em relação a um modelo de profundidade de um único olho,`model.inference(images).depth`返回形状为 `[N, H, W]`De profundidade de número.

## 实际应用(Use It)

- **Depth Anything V3**(Meta AI / ByteDance,20242026): relativa à profundidade de acordo com o esquema, produção de velocidade mais rápida de ViT-grandes 骨干网络模型──
- **Marigold**(ETH,2024): visual质量最高,推理较慢──
- **UniDepth**(ETH,2024): simultaneamente estimativa de profundidade de medida e de câmara de imagem
- **ZoeDepth**(Intel,2023): Modelo de profundidade de medida, mais antigo mas ainda confiável.
- **MiDaS v3.1**É um bom comparador.

典型集成模式:

1. 接收 RGB ──
2. Modelo de profundidade gerar profundidade de imagem.
3. 检测器生成边界框──
4. 通过深度将边界框中心升升至三维;若有点云则合并──
5. O que é o que se passa com o sistema de controle de dados?

Para uso em tempo real, a profundidade quantificada do Int8 Qualquer coisa V2 pequena em nível de consumo de GPU acima 518x518 resolução abaixo pode atingir cerca de 30 por segundo ──

## 交付产物(Enviá-lo)

本课产出:

- `outputs/prompt-depth-model-picker.md`De acordo com a demora, a medida ou o tipo de situação em que se encontra a situação, escolha a profundidade qualquer coisa V3、Marigold、UniDepth ou MiDaS。
- `outputs/skill-depth-to-pointcloud.md`A partir da profundidade de um ponto de construção, a habilidade de processar correctamente os intros e os extros.`.ply`- Não.

## 练习(Exercícios)

1. **（简单）**Em qualquer 10 张桌面照片运行 Depth Anything V2──将深度保存为灰度 PNG 并检查, encontrar uma profundidade de previsão que pareça erróneo objeto, explicar por que só o guião não funciona──
2. **（中等）**给定 RGB 与 Depth Anything V2 的深度,提升为点云并使用 `open3d`染── comparar dois cenários de interior e exterior, registro qual é mais credível──
3. **（困难）**Totá-las cinco em relação a imagens de mudanças de posição de objetos conhecidos, por exemplo, um recipiente em direção a uma máquina de câmera perto de 30 cm.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Depth Anything V3 论文页面](https://depth-anything.github.io/): usar DINOv2 编码器's SOTA 单目深度
- [Marigold（Ke 等，CVPR 2024）](https://marigoldmonodepth.github.io/)Estimação de profundidade baseada na expansão
- [UniDepth（Piccinelli 等，2024）](https://arxiv.org/abs/2403.18913): profundidade de medida do interior
- [MiDaS v3.1（Intel ISL）](https://github.com/isl-org/MiDaS)O que é o "Classical" ?
- [DINOv3 博客文章（Meta）](https://ai.meta.com/blog/dinov3-self-supervised-vision-model/)A: Aumento da precisão de profundidade
