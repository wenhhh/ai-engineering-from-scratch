# 关键点检测与姿态估计 (estimativa de posições e detecção de pontos-chave)

> 姿态 é um grupo de organizadores. 关键点检测器是热图归归器.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（检测），阶段 4 第 07 课（U-Net）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

-  Diferença entre a avaliação de postura de cima para baixo e de baixo para baixo, que indique a sua situação de aplicação
- Em cada ponto-chave um alto distribuído para o objetivo, retornar para K 个关键点热图, e ponderar o tempo de levantamento de um estágio
- 解释部件亲和场(Part Affinity Fields,PAFs), bem como como como como desde baixo para cima do fluxo de água como será o ponto de关联
- Utilize MediaPipe Pose ou MMPose  para realizar produção

## 问题(O problema)

关键点任务有很多名称: 人体姿态, 17 个身体关节;面部标志点, 68 或 478 个点;手部, 21 个点;动物姿态,机器人目标姿态,医学解剖标志点,它们结构相同:检测物体上的 K 个离散点,输出其 (x, y) 坐标――

姿态估算 (Pose Estimation) é uma estratégia de captura, aplicação de fitness, análise de comportamento, controle de movimentos, animação, realista aumentada (Augmented Reality, AR) baseada na manipulação de máquinas.

O problema da engenharia é a dimensão. A imagem única, a postura individual é uma questão de 20 milissegundos.

## 概念(O conceito)

### 自顶向下与自底上 (do cima para baixo versus baixo para cima)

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

- **自顶向下（Top-down）**A primeira análise é feita por um grupo de especialistas em pesquisa de dados, que, em seguida, é o primeiro estudo realizado por um grupo de especialistas em pesquisa de dados.
- **自底向上（Bottom-up）**O tempo é sempre determinado.

O método de ponta em baixo HRNet、ViTPose em ponta em taxa de precisão; o método de ponta em baixo OpenPose、HigherHRNet em ponta em volume de cenários de aglomeração―

### 热图回归 (regressão do mapa de calor)

Não voltar diretamente .`(x, y)`Mas para cada um deles .`H x W`热图(Heatmap), seu alto pico em seu centro.

```math
\text{target}[k, y, x] = \exp\left(-\frac{(x - \mathit{cx}_k)^2 + (y - \mathit{cy}_k)^2}{2 \sigma^2}\right)
```

推理时,每张热图最大值索引 (Argmax) é a posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição da posição

热图为何优于直接归归: estrutura espacial da rede, ou seja, o desenho de características do volume, com o espaço de saída natural para o conjunto.

### 亚像素定位(Sub-pixel localização)

Argmax  fornecer um conjunto inteiro  Para atingir a precisão de um quadrado, o valor máximo disponível para a localização e o ponto próximo para a linha de poluição adequada é utilizado como o código `dx = 0.25 * (heatmap[y, x+1] - heatmap[y, x-1])`Para um maior número de vizinhos`dy`Sim, sim.

### 部件亲和场(parte Campos de afinidade, PAFs)

É uma técnica de OpenPose  realizar um link de baixo para cima. É necessário que o ombro esteja ligado ao outro ponto, o ponto de candidato esteja ligado ao ponto de ligação PAF, o ponto de ligação seja o ponto mais alto.

```
对每个连接（肢体）：
  PAF 通道：2（单位向量 x, y）
  线积分：对采样点的 (PAF . line_direction) 求和
  积分越高 = 匹配越强
```

方法简洁, não precisa de cortar cada pessoa, é capaz de se expandir para qualquer tamanho de grupo de pessoas.

### COCO 关键点(COCO pontos-chave)

标准人体姿态数据集,每人 17 个关键点,以正确关键点百分比 (%) Procentual de Pontos-chave Correctos, PCK) com o objetivo Pontos-chave Objecto Similaridade, OKS) 标签──OKS 相当于关键点领域交并比比 (→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→

### 2D vs 3D)

- **二维姿态（2D pose）**O que é um exemplo de um sistema de comunicação social?
- **三维姿态（3D pose）**O mundo ou a imagem está em desenvolvimento.
  - Usar uma pequena máquina de percepção multicamada (Multilayer Perceptron, MLP) vai aumentar a pré-conhecimento para três dimensões, por exemplo, VideoPose3D.
  - De imagem direta retorno à 3 dimensões, por exemplo PyMAF、MHFormer。
  - Utilize多视角设备获取真值, por exemplo CMU Panoptic。

```figure
cv3-pose-heatmap
```

## 动手构建(Construir)

### 第 1 步:高斯热图目标(Passo 1: meta da mapa de calor gaussiana)

```python
import numpy as np
import torch

def gaussian_heatmap(size, cx, cy, sigma=2.0):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    return np.exp(-((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * sigma ** 2)).astype(np.float32)

hm = gaussian_heatmap(64, 32, 32, sigma=2.0)
print(f"peak: {hm.max():.3f} at ({hm.argmax() % 64}, {hm.argmax() // 64})")
```

Para obter o objetivo total, você deve colocar um mapa de cada ponto-chave ao longo do caminho.

### 第 2 步:微型关键点头(Passo 2: Cabeça de chave pequena)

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

输入为 `(N, 3, H, W)`, para a exportação`(N, K, H, W)`                                                                                                                                                                                                                                                              

### 第 3 步:推理,提取关键点坐标(Passo 3: Inferência  extrair coordenadas de pontos-chave)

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

推理时一行即可── para realizar a triação de imagem, pode ser inserido em posição de valor máximo em torno de valor──

### 第 4 步: sintetization关键点数据集(Passo 4: conjunto de dados de pontos-chave sintéticos)

很简单: em quadros em branco, aprender a pré-estimar.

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

É muito simples, pequeno, de um minuto para outro.

### 第 5 步: treinamento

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

- **MediaPipe Pose**O Google Produção Gestão estimador, fornecido WebGL e móvel, demora menos de 10 milissegundos.
- **MMPose**(OpenMMLab): compreensível estudo de código-fonte, fornecendo o melhor de todos os tipos de arquitetura e treinamento.
- **YOLOv8-pose**A primeira é a de uma população de pessoas que se encontra em situação de risco.
- **transformers HumanDPT / PoseAnything**O que é um novo método de linguagem visual, apoiando o movimento de expressão, quer um objeto quer um ponto de encontro.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-pose-stack-picker.md`De acordo com o seu perfil, escolha MediaPipe / YOLOv8-pose / HRNet / ViTPose.
- `outputs/skill-heatmap-to-coords.md`A técnica de elaboração de um modelo de postura de produção é a de um modelo de produção de um modelo de postura de um modelo de produção.

## 练习(Exercícios)

1. **（简单）**Em conjunto, quatro pontos de dados são treinados para o modelo de pontos-chave de tipo pequeno.
2. **（中等）**增加亚像素细化: dada a posição de valor máximo, utilizando os imagens vizinhos separadamente em x、y 拟合一维抛物线──报告对整数 argmax 的准确率增加──
3. **（困难）**Construir um conjunto de dados sintetizado de duas pessoas, cada imagem mostrando dois exemplos de desenhos de quatro pontos-chave.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [OpenPose（Cao 等，2017）](https://arxiv.org/abs/1812.08008)Usando o método de auto-substituição do PAF, ainda é a melhor explicação deste método.
- [HRNet（Sun 等，2019）](https://arxiv.org/abs/1902.09212)A estrutura de referência:
- [ViTPose（Xu 等，2022）](https://arxiv.org/abs/2204.12484)A norma ViT como postura dominante, alcançou os melhores níveis atuais em muitos níveis.
- [MediaPipe Pose](https://developers.google.com/mediapipe/solutions/vision/pose_landmarker): produção real-time postura estimativa, 2026 anos mais rápido já implantada tecnologia
