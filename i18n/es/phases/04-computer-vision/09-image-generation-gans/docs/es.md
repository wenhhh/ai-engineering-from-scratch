# 图像生成:生成对抗网络(Generación de imágenes  GANs)

> GAN es una red de dos neuronas de la cual se establece una regla fija. Una dibuja, una evaluación, y la segunda progresión conjunta, hasta que la imagen pueda engañar al juez.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explique el equilibrio entre generador y mediador y por qué el equilibrio entre el$p_{\text{model}} = p_{\text{data}}$
- Utiliza no hasta 60 行 PyTorch  ejecutar DCGAN, generar estructura conectada de 32x32  imágenes sintéticas
- Utiliza tres técnicas estándar para estabilizar GAN  entrenamiento: no y pérdida 谱归归归化和双时间尺度更新规则
- 阅读训练曲线,区分正常收、模式崩、振荡和判辨器完全获胜

## 问题(El problema)

La red de clases clasifica las imágenes como etiquetas, generando así las imágenes que se ven de la misma distribución.

La función de pérdida estándar, por ejemplo MSE y交叉, no puede medir si este modelo proviene de una distribución real── minimizar los errores de imagen es obtener una imagen mediana de la imagen, en lugar de un modelo real── truncar en el aprendizaje de pérdida: entrenar la segunda red para identificar falsas, con su juicio impulsar el generador──

Las redes generacionales adversarias, las GANs, Goodfellow, etc., (2014) establecieron este marco. Hasta 2018, StyleGAN ha podido generar con fotos difíciles de distinguir 1024×1024 personas. Más tarde, el modelo de difusión lideró en calidad y capacidad de control, pero permitió la difusión de diversas técnicas disponibles, como la selección de la unificación ▌potencial espacio y pérdida de características, las primeras fueron comprendidas en GAN.

## 概念(El concepto)

### 两个网络(Las dos redes)

```mermaid
flowchart LR
    Z["z ~ N(0, I)<br/>噪声"] --> G["生成器<br/>转置卷积"]
    G --> FAKE["生成图像"]
    REAL["真实图像"] --> D["判别器<br/>卷积分类器"]
    FAKE --> D
    D --> OUT["P(real)"]

    style G fill:#dbeafe,stroke:#2563eb
    style D fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

**生成器（Generator）**G 接收噪声向量 `z`Y no se ha producido imagen.**判别器（Discriminator）**D recepción de imágenes, salida de un solo indicador, indicación de imágenes por verdadera probabilidad.

### El juego

G espero D 判断错, D espero que yo mismo tenga razón.

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

Desde derecha a izquierda:D maximizamiento a imagen real`log D(real)`) y imágenes falsas`log (1 - D(fake))`La precisión de los juicios.`D(G(z))`越高越好。

Bienvenido, prueba que este pequeño problema tiene un equilibrio general.`p_G = p_data`,D en todas las posiciones de salida 0,5, generar distribución y distribución real de Jensen-Shannon 散度为零.

### Falta de capacidad de producción y pérdida de energía

La forma anterior está inestable en el valor numérico.`D(G(z))`Todos están cerca de zero, por lo tanto.`log(1 - D(G(z)))`El método de reparación es la pérdida de la G en reversa.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

Ahora, ahora.`D(G(z))`接近零时,G的损失很大,梯度仍有信息──现代GAN都使用这个变体训练──

### 架构规则 (reglas de arquitectura de DCGAN)

Radford、Metz、Chintala(2015)将多年失败实验归纳为五条稳定 GAN 训练的规则:

1. Las dos redes utilizan un volumen de secuencias alternativas.
2. Los sistemas de producción y de evaluación utilizan la clasificación de los grupos, pero excluyen la capa G y la capa D de entrada.
3. Más profundo de la estructura de la construcción.
4. G excepto la salida de la capa exterior utilizan ReLU;
5. D 所有层使用 LeakyReLU(negativo_slope=0.2)。

现代 Based on卷积 GAN, como StyleGAN、BigGAN、GigaGAN, todavía se basa en estas reglas para iniciar, cada uno sustituye su componente.

### 失败模式及其特征(Modos de falla y sus firmas)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**:G 找到一张能骗过D的图像,后只生成它──修复:加入小批次判别、谱归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归
- **判别器获胜（Discriminator wins）**:D 过快变得太强,G 的梯度消失──修复:缩小D、降低D 学习率,或对真标使用标签平滑──
- **振荡（Oscillation）**Dos red de rotas ganan, pero siempre no se acercan al equilibrio.

### 评估(Evaluación)

GAN  没有 real objetivo, ¿cómo saber si es efectivo?

- **样本检查（Sample inspection）**Cada ronda termina y se ven 64 muestras, eso es lo que hay que hacer.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**La diferencia entre la realidad y la generación de muestras de ensayo de la Inception-v3
- **Inception 分数（Inception Score）**Más vieja, más vulnerable, prioridad para usar FID.
- **生成模型精确率/召回率（Precision/Recall for generative models）**: Se comparen las medidas de calidad y cobertura, sólo se puede ver más información de la FID.

En el experimento de datos de pequeñas formas, el ejemplar de control es suficiente.

```figure
cv-gan-image
```

## 动手实现(Construirlo)

### 第 1 步: generador

GAN, DCGAN) generador, recepción 64 维噪声, producir 32x32 图像──

```python
import torch
import torch.nn as nn

class Generator(nn.Module):
    def __init__(self, z_dim=64, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.ConvTranspose2d(z_dim, feat * 4, kernel_size=4, stride=1, padding=0, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 4, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat * 2, feat, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat),
            nn.ReLU(inplace=True),
            nn.ConvTranspose2d(feat, img_channels, kernel_size=4, stride=2, padding=1, bias=False),
            nn.Tanh(),
        )

    def forward(self, z):
        return self.net(z.view(z.size(0), -1, 1, 1))
```

Cuatro volúmenes de cambio, cada uno de ellos.`kernel_size=4, stride=2, padding=1`, hacer que el espacio tamaño de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de la máquina de hacer de hacer de hacer de la máquina de hacer de hacer de [-1, 1]

### Se trata de un sistema de control de la información.

Espejo de la máquina de producción: LeakyReLU 带步幅卷积,最后输出标量逻辑值──

```python
class Discriminator(nn.Module):
    def __init__(self, img_channels=3, feat=64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Conv2d(img_channels, feat, kernel_size=4, stride=2, padding=1),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat, feat * 2, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 2),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 2, feat * 4, kernel_size=4, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(feat * 4),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(feat * 4, 1, kernel_size=4, stride=1, padding=0),
        )

    def forward(self, x):
        return self.net(x).view(-1)
```

Última vez Volúgio `4x4`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `1x1`◊ Por cada imagen se produce una imagen, sólo en el cálculo de pérdida de la aplicación sigmoid。

### Sección 3: Formación (Step 3)

Cada lote cambia de nuevo: primero actualiza D una vez, otra vez actualiza G una vez.

```python
import torch.nn.functional as F

def train_step(G, D, real, z, opt_g, opt_d, device):
    real = real.to(device)
    bs = real.size(0)

    # D step
    opt_d.zero_grad()
    d_real = D(real)
    d_fake = D(G(z).detach())
    loss_d = (F.binary_cross_entropy_with_logits(d_real, torch.ones_like(d_real))
              + F.binary_cross_entropy_with_logits(d_fake, torch.zeros_like(d_fake)))
    loss_d.backward()
    opt_d.step()

    # G step
    opt_g.zero_grad()
    d_fake = D(G(z))
    loss_g = F.binary_cross_entropy_with_logits(d_fake, torch.ones_like(d_fake))
    loss_g.backward()
    opt_g.step()

    return loss_d.item(), loss_g.item()
```

D 步骤中的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `G(z).detach()`至关重要: actualizar D 时不希望梯度流入 G. Olvídalo es un error clásico.

### Paso 4: ciclo de entrenamiento completo sobre la forma sintética

```python
from torch.utils.data import DataLoader, TensorDataset
import numpy as np

def synthetic_images(num=2000, size=32, seed=0):
    rng = np.random.default_rng(seed)
    imgs = np.zeros((num, 3, size, size), dtype=np.float32) - 1.0
    for i in range(num):
        r = rng.uniform(6, 12)
        cx, cy = rng.uniform(r, size - r, size=2)
        yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
        mask = (xx - cx) ** 2 + (yy - cy) ** 2 < r ** 2
        color = rng.uniform(-0.5, 1.0, size=3)
        for c in range(3):
            imgs[i, c][mask] = color[c]
    return torch.from_numpy(imgs)

device = "cuda" if torch.cuda.is_available() else "cpu"
data = synthetic_images()
loader = DataLoader(TensorDataset(data), batch_size=64, shuffle=True)

G = Generator(z_dim=64, img_channels=3, feat=32).to(device)
D = Discriminator(img_channels=3, feat=32).to(device)
opt_g = torch.optim.Adam(G.parameters(), lr=2e-4, betas=(0.5, 0.999))
opt_d = torch.optim.Adam(D.parameters(), lr=2e-4, betas=(0.5, 0.999))

for epoch in range(10):
    for (batch,) in loader:
        z = torch.randn(batch.size(0), 64, device=device)
        ld, lg = train_step(G, D, batch, z, opt_g, opt_d, device)
    print(f"epoch {epoch}  D {ld:.3f}  G {lg:.3f}")
```

`Adam(lr=2e-4, betas=(0.5, 0.999))`Es la configuración por defecto de DCGAN.

### Se trata de un proceso de selección de muestras.

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式―― para DCGAN es importante, ya que ahora se utiliza la estadística de la operación de la matriz, y no la actual estadística de la matriz―

### 第 6 步:谱归一化(Pase 6: Normalización espectral)

Puede sustituirse directamente el método de BN, asegurando que la red cumpla con las condiciones de 1 Lippschitz, resolver la mayoría de los problemas y ganar el fracaso demasiado completo.

```python
from torch.nn.utils import spectral_norm

def build_sn_discriminator(img_channels=3, feat=64):
    return nn.Sequential(
        spectral_norm(nn.Conv2d(img_channels, feat, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat, feat * 2, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 2, feat * 4, 4, 2, 1)),
        nn.LeakyReLU(0.2, inplace=True),
        spectral_norm(nn.Conv2d(feat * 4, 1, 4, 1, 0)),
    )
```

¿ Qué ?`build_sn_discriminator()` sustitución `Discriminator`后,往往不再需要TTUR. 谱归归归归化是最容易应用的单项鲁棒性改进.

## 实际应用(Use It)

的生成任务应使用预训权重,或改用扩散模型── dos bases de criterios:

- `torch_fidelity`Por el generador calcular FID / IS, no es necesario escribir código de evaluación.
- `pytorch-gan-zoo`(anciana versión)`StudioGAN`提供经过测试的 DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

En 2026 años, GAN  sigue siendo la mejor opción para la generación de imágenes en tiempo real ([[:]]:]]:]]:]]:]]:]]:]]:]]:]]:]]::]]::::]]::]]::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-gan-training-triage.md`: leer el entrenamiento curva describe, seleccionar el modelo de desplome, ganar o reventar etc.
- `outputs/skill-dcgan-scaffold.md`Según:`z_dim`、 objetivo `image_size`Y `num_channels` redactar DCGAN  proyecto estructura, que contiene la formación de ciclos y las habilidades de almacenamiento de muestras 

## 练习(Ejercicios)

1. **（简单）**En el ensayo de datos de forma sintética, DCGAN, cada ronda termina con 16 muestras de red. ¿De qué ronda comienza la generación de círculos con una forma circular?
2. **（中等）**¿Cuál es el más rápido de los tres tipos de semillas? ¿Cuál es el menor de las tres semillas?
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道―― en la 7 课时的合成圆形与正方形数据集上训练,通过指定标签采样,证明类别条件有效――

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 生成器（Generator，G） | “绘图网络” | 将噪声映射为图像，训练目标是骗过判别器 |
| 判别器（Discriminator，D） | “评判者” | 二分类器，训练目标是区分真实与生成图像 |
| 极小极大（Minimax） | “博弈” | 对对抗损失关于 G 取最小、关于 D 取最大，均衡为 $p_G = p_{\text{data}}$ |
| 非饱和损失（Non-saturating loss） | “数值合理的版本” | G 损失为 $-\log(D(G(z)))$，而非 $\log(1 - D(G(z)))$，避免训练早期梯度消失 |
| 模式崩溃（Mode collapse） | “生成器只造一种东西” | G 仅产生数据分布的一小部分，使用谱归一化、小批次判别或更大批次修复 |
| 双时间尺度更新规则（TTUR） | “两种学习率” | D 学得比 G 快，通常为 2–4 倍，从而稳定训练 |
| 谱归一化（Spectral norm） | “1-Lipschitz 层” | 为每层 Lipschitz 常数设上界的权重归一化，防止 D 变得任意陡峭 |
| 弗雷歇 Inception 距离（FID） | “Fréchet Inception 距离” | 真实与生成样本集的 Inception-v3 特征分布距离，是标准评估指标 |

## 延伸阅读(Lea más)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661)El artículo de apertura en este ámbito
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): hacer que GAN pueda entrenar las normas de la estructura
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957): las técnicas de entrenamiento de estabilidad de un solo elemento más útiles
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423): mejor nivel GAN, lee como la última década de varias técnicas
