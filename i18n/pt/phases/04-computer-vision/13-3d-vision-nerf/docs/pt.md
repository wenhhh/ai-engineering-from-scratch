# 三维视觉:点云与神经辐射场(3D Vision  Point Clouds & NeRFs)

> O núcleo é o resultado primário do sensor; o campo de radiação neuronal é o campo de volume obtido pela aprendizagem.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- 区分显式三维表示 (点云、网格、体素) e隐式三维表示 (有符号距离场、神经辐射场), compreender seus respectivos cenários de aplicação
- Compreender as técnicas de função de referência do PointNet, explicar como ele faz com que a rede neuronal para o conjunto de pontos sem ordem tenha um intercâmbio inalterável
- Seguir o processo de direção do campo de radiação neuronal: radiação de luz, transmissão de cor, codificação de localização, densidade e saída de cores de várias camadas de sensores
- Utilização `nerfstudio`Ou `instant-ngp`, de pouca quantidade de imagens de postura para realizar a reconstrução em três dimensões baseada no modelo de treinamento prévio

## 问题(O problema)

相机产生二维图像──激光雷达(Light Detection and Ranging,LIDAR)产生一组无序三维点──运动恢复结构(Strutura de Moção)流水线产生稀疏三维关键点云──神经辐射场(Neural Radiance Field,NeRF) de menor quantidade带位姿图像重建完整三维场景──这些都属于视觉,但都不需要卷积神经网络(Convolutional Neural Network,CNN) 所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所所

O três dimensões de visão é importante, porque quase todas as tarefas de alta valor do aparelho funcionam em três dimensões: capturar, evitar, navegar, aumentar a realidade, e apenas entender a imagem em duas dimensões é difícil para os engenheiros de visão entrar no campo de crescimento mais rápido, incluindo a realidade virtual, VR, contato, máquinas, tecnologia de auto-condução, bem como NeRF em imóveis ou edifícios.

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则是让神经网络学习场景后得到的表示──

## 概念(O conceito)

### 点云(nuvens de pontos)

É o que é .$\mathbb{R}^3$- Não .$N$个点构成的无序集合, cada ponto também pode incluir características, tais como color,强度,法向量──

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系―― duas características trazem dificuldade à rede neuronal:

- **置换不变性（Permutation invariance）**O resultado não pode depender da ordem.
- **可变点数 N（Variable N）**O mesmo modelo deve lidar com diferentes pontos de tamanho.

PointNet ((Qi 等,2017) resolveu dois com um único método: uma função de maior acumulação (pp) de um grande volume fixo sem relação a um conjunto de grandes dimensões (pp).

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

É o núcleo completo da PointNet. Variantes mais profundas, como a PointNet++、Point Transformer, aumentaram a captação de camadas e a aglomeração local, mas as técnicas de função em homólogo permanecem inalteradas.

### PointNet 架构(A arquitetura PointNet)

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

 Compartilhar MLP significa o mesmo MLP  independente de processamento de cada ponto para melhorar a eficiência, disponível em 1x1 卷积实现沿点维度

### O que é o "Radio-Radiativo" (Neural Radiance Fields, NeRFs)

NeRF(Mildenhall etc,2020) propôs能否从 N 张照片重建三维场景,并用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为 `(density, colour)`染新视角就是 a execução do ciclo de lançamento de luz na rede.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数相比染像素与训练照片中的真实值像素──反向传播穿过染步骤,更新 MLP──没有三维真值,也没有显式几何;场景存储在 MLP 权重中──

### NeRF 中的位置编码(Codificação de posição em NeRF)

直接输入 `(x, y, z)`O MLP comum não pode indicar detalhes de alta frequência, porque o MLP em freqüência em baixa frequência.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

Última utilização $L=10$个频率级别――这与变压器处理位置的技巧相同,也将再次出现在扩散模型的时间条件中 (第十课)――缺少它,NeRF 处理位置的技巧与此相同,也将再次出现在扩散模型的时间条件中 ((第十课)――缺少它,NeRF 处理位置的技巧与此相同,也将再次出现在扩散模型的时间条件中 ((第十课) ─缺少它,NeRF 的结果就会模糊──

### 体染(Renderamento volumétrico)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`É a taxa de transmissão, indica que há muita luz até o ponto.$i$- Não.`(1 - exp(-sigma_i * delta_i))`É isso .$i$Não é transparente.`c_i`É a cor. O final é a luz.

### O que substituiu os NeRFs)

純 NeRF 訓練緩慢,需要数小時; 染染也慢,每张图像需要数秒──后续演进如下:

- **Instant-NGP**(2022): Usando Hash-grid Encoding) substituir MLP de posição de entrada,
- **Mip-NeRF 360**O processo de gestão da situação é o seguinte:
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): com milhões de três dimensões substituindo o campo de massa, em poucos minutos de treinamento, em tempo real, é o actual programa de produção padrão.

Em 2026 quase todos os produtos de NeRF são realmente utilizados, mas o quadro de compreensão ainda é NeRF.

### Número de dados e referências)

- **ShapeNet**O modelo de CAD é um modelo de design de computador auxiliado.
- **ScanNet**Para fazer uma análise real de casa.
- **KITTI**Para utilização em condução automática,
- **NeRF Synthetic**- Não .**Blended MVS**: para uso em conjuntos de dados de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de imagens de
- **Mip-NeRF 360**Número de dados:

```figure
nerf-rays
```

## 动手构建(Construir)

### 第 1 步:PointNet 分类器(Passo 1: Classificador de PointNet)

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

Cerca de 1,6M de parâmetros, cada ponto de tratamento 1.024 pontos.

### 第 2 步:位置编码(Passo 2: codificação de posição)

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

- Não .`2^l * pi`A frequência de circulação aumenta gradualmente.

### 第 3 步: Micro tipo de NeRF MLP(Passo 3: Mini NeRF MLP)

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

Comparado com o NeRF original, contém duas MLP de 8 profundidades, o modelo é pequeno, mas é suficiente para mostrar a estrutura.

### 第 4 步:沿光线进行体染(Étap 4: Renderização volumétrica ao longo de um raio)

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

Uma linha de luz ∼ 64 pontos de amostra, juntamente com um RGB 像素 e um valor de profundidade ∼

## 实际使用(Use It)

实际工作可使用:

- `nerfstudio`(Tancik 等): 当前 NeRF / Instant-NGP / 高斯 的参考库,提供命令行与网页查看器──
- `pytorch3d`(Meta):可微染、点云工具和网格操作──
- `open3d`O processo de produção e de produção de produtos de base

Em seu início, a NeRF foi substituída por NeRF, uma vez que a sua velocidade de propagação foi de 100 vezes maior, enquanto a qualidade de reconstrução foi equivalente.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-3d-task-router.md`Baseado em: Assunto: O que é o seu nome?
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`A capacidade de executar a integração, a centralização e o ponto de

## 练习(Exercícios)

1. **（简单）**展示 PointNet's substitução invariability:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现 a função de gerar luz mínima, dada a posição de participação em uma determinada máquina, para cada imagem de H x W 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图
3. **（困难）**Utilizando o conjunto de dados de colorado quadrado de visualização de colorado, o TinyNeRF, os dados gerados por um rastreador de luz de cor ou simples. Relatório 1⁄10⁄100 de rotas de perda de colorado.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): com divisão de sexo inalterável
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为 神经网络问题论文 (em inglês)
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989): 哈希网格,1000 倍加速
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): substituir a estrutura do NeRF no ambiente de produção
