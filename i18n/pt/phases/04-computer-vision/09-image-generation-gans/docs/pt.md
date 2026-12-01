# 图像生成:生成对抗网络(Generação de imagens  GANs)

> O GAN é, segundo regras fixas, duas redes neurais de dados. Um desenho, um juiz, um dos outros avançam juntos até que a imagem possa enganar o juiz.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 3 第 06 课（优化器），阶段 3 第 07 课（正则化）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Explique o que é o equilíbrio entre gerador e divisor e por que o equilíbrio é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.$p_{\text{model}} = p_{\text{data}}$
- Utilize não até 60 行 PyTorch  implementar DCGAN, gerar estrutura conectada de 32x32  imagem sintética
- Utilize três técnicas padrão para estabilizar GAN  treino: não e perda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- 阅读训练曲线,区分正常收、模式崩、振荡和判辨器完全获胜

## 问题(O problema)

A rede de ensino de classes irá mapear imagens como etiquetas, gerando, por outro lado: a amostra parece ser de uma nova imagem distribuída da mesma forma. Não há nenhuma comparação por item disponível.

Função de perda padrão, por exemplo MSE 和交叉, não pode medir se essa amostra é de distribuição real── minimizar os erros de imagem é obter uma imagem mediana, mas não uma amostra real── trunfo em perda de aprendizagem: treinar a segunda rede para identificar falsas, com o seu julgamento impulsionar geradores──

As redes adversárias geracionais, GANs; Goodfellow etc., em 2014, estabeleceram esse quadro. Até 2018, o StyleGAN já era capaz de gerar e fotografar 1024×1024 rostos difíceis de distinguir.

## 概念(O conceito)

### 两个网络(As duas redes)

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

**生成器（Generator）**G 接收噪声向量 `z`Não sai imagens.**判别器（Discriminator）**D receber imagens, fazer uma única quantidade de imagens, expressar imagens por probabilidade real.

### O jogo

G espero D 判断错, D espero que eu próprio seja verdade.

```math
\min_G \max_D \; \mathbb{E}_x[\log D(x)] + \mathbb{E}_z[\log(1 - D(G(z)))]
```

De direita para esquerda:D maximizar para imagens reais`log D(real)`) e imagens falsas`log (1 - D(fake))`O que é preciso para a análise de imagens falsas?`D(G(z))`- É melhor.

Bom amigo, prova que este problema é um equilíbrio geral.`p_G = p_data`D em todas as posições de saída 0,5, gerando distribuição e distribuição real de Jensen-Shannon 散度为零.

### Não-saturação e perda

A forma acima está instável no valor numérico.`D(G(z))`Tão perto de zero, portanto.`log(1 - D(G(z)))`Para a gradiência de G desaparecerá.

```math
\begin{aligned}
L_D &= -\mathbb{E}_x[\log D(x)] - \mathbb{E}_z[\log(1 - D(G(z)))] \\
L_G &= -\mathbb{E}_z[\log D(G(z))] \qquad \text{(non-saturating)}
\end{aligned}
```

Agora, agora.`D(G(z))`接近零时,G的损失很大,梯度仍有信息──现代GAN都使用这种变体训练──

### DCGAN 架构规则(Regulamentações de arquitetura DCGAN)

Radford、Metz、Chintala(2015)将多年失败实验归纳为五条稳定 GAN 训练的规则:

1. As duas redes usam os dois componentes de um sistema de rotatividade.
2. Os geradores e os juízes usam a classificação de lote, mas excluem a camada G e D.
3. Mais profunda estrutura em que se move todo o nível de ligação.
4. G excepto o extrato de extrato de todas as partes do sistema;
5. D 所有层使用 LeakyReLU(negative_slope=0.2)。

现代基于卷积的GAN,如StyleGAN、BigGAN、GigaGAN, ainda é baseado nessas regras para iniciar, cada um substitui componentes.

### 失败模式及其特征(Modos de falha e suas assinaturas)

```mermaid
flowchart LR
    M1["模式崩溃<br/>G 只产生<br/>少数几种输出"] --> S1["D 损失低，<br/>G 损失振荡，<br/>样本多样性下降"]
    M2["梯度消失<br/>D 完全获胜"] --> S2["D 准确率约 100%，<br/>G 损失巨大且不变"]
    M3["振荡<br/>G 与 D 不断<br/>交替获胜"] --> S3["两个损失都剧烈波动，<br/>没有下降趋势"]

    style M1 fill:#fecaca,stroke:#dc2626
    style M2 fill:#fecaca,stroke:#dc2626
    style M3 fill:#fecaca,stroke:#dc2626
```

- **模式崩溃（Mode collapse）**G 找到一张能骗过 D 的图像,后只生成它──修复:加入小批次判别、谱归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归
- **判别器获胜（Discriminator wins）**O nível de aprendizagem é reduzido, ou seja, o nível de aprendizagem é reduzido.
- **振荡（Oscillation）**Recurso de aprendizagem: duas rotas de rede ganham, mas sempre não se aproximam do equilíbrio.

### 评估(Evaluation)

GAN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

- **样本检查（Sample inspection）**A cada rodada, veja 64 amostras, é o que tem de ser feito.
- **弗雷歇 Inception 距离（Fréchet Inception Distance，FID）**A diferença entre a realidade e a produção de amostras de Inception-v3
- **Inception 分数（Inception Score）**O FID é o principal recurso de segurança.
- **生成模型精确率/召回率（Precision/Recall for generative models）**A diferença entre a quantidade e a cobertura, é mais que ver o FID 信息更多.

Em pequenos experimentos de dados sintéticos, a amostra de exame é suficiente.

```figure
cv-gan-image
```

## 动手实现(Construir)

### 第 1 步: generator(Passo 1: Gerador)

GAN, DCGAN) gerador, recebendo 64 维噪声, produzindo 32x32 图像──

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

Quatro volumes de transformação, respectivamente.`kernel_size=4, stride=2, padding=1`, make espaço tamanho恰好翻倍──tanh 将输出激活限制在 [-1, 1]──

### 第 2 步:判别器(Passo 2: Discriminador)

O que é o resultado de um processo de produção?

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

Última volumes `4x4`Características`1x1`◊ Por imagem, produzir um sinal, apenas em cálculo de perda de tempo aplicado sigmoid

### 第 3 步: training steps(Passo 3: Passo de treinamento)

Cada lote de troca de troca: Primeiro, D, uma vez, G, uma vez.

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

D 步骤中的 `G(z).detach()`至关重要:更新 D 时不希望梯度流入 G. Forgéssemos que é um erro clássico.

### 第 4 步: completa formação sobre sintetizadores (Step 4: Completo ciclo de formação sobre formas sintéticas)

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

`Adam(lr=2e-4, betas=(0.5, 0.999))`É a configuração padrão de DCGAN  menor beta1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 第 5 步:采样(Passo 5: Amostração)

```python
@torch.no_grad()
def sample(G, n=16, z_dim=64, device="cpu"):
    G.eval()
    z = torch.randn(n, z_dim, device=device)
    imgs = G(z)
    imgs = (imgs + 1) / 2
    return imgs.clamp(0, 1)
```

采样前始终切换到评估模式―― é importante para o DCGAN, pois neste momento é utilizada a estatística de operações de lotes, e não a estatística de lotes atuais―

### 第 6 步:谱归一化(Passo 6: Normalização espectral)

Pode-se substituir diretamente o método de BN, garantir que a rede satisfaça as condições de 1 Lippschitz, resolver a maioria dos problemas e vencer o fracasso total.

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

- Não .`build_sn_discriminator()`替换 `Discriminator`后,往往不再需要TTUR;; 谱归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

## 实际应用(Use It)

的生成任务应使用预训权重,或改用扩散模型── dois padrões:

- `torch_fidelity`Para gerador calcular FID / IS, não é necessário auto-escrever avaliação código.
- `pytorch-gan-zoo`(anciana edição)`StudioGAN`提供经过测试的DCGAN、WGAN-GP、SN-GAN、StyleGAN 和 BigGAN 实现──

2026 anos, GAN  ainda é real time imagem gerada 延迟 <10 ms) 风格迁移, bem como o melhor seleção de imagem de controle preciso para a transformação de imagem Pix2Pix、CycleGAN) 

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-gan-training-triage.md`Leia: Descrição, escolha de modo de desmoronar, e fornece um único sugestão de modificação.
- `outputs/skill-dcgan-scaffold.md`- Não .`z_dim`、Objetivo `image_size`和 `num_channels` redigir o esquema de projecto DCGAN, contendo a habilidade de ciclos de treinamento e de armazenamento de amostras.

## 练习(Exercícios)

1. **（简单）**Em um conjunto de dados sintéticos circulares, como descrito acima, cada rodada termina com 16 amostras de redes de armazenamento.
2. **（中等）**A partir daí, a produção de um conjunto de aparelhos de detecção de dados foi reduzida.
3. **（困难）**实现条件 DCGAN:将类别标签同时输入 G 和 D,在 G 中将独热标签与噪音拼接,在 D 中拼接类别嵌入通道―― 练习在第七课的合成圆形与正方形数据集上,通过指定标签采样,证明类别条件有效――

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [生成对抗网络（Goodfellow 等，2014）](https://arxiv.org/abs/1406.2661)O artigo 1.o do Tratado de Maastricht
- [DCGAN（Radford、Metz、Chintala，2015）](https://arxiv.org/abs/1511.06434): fazer GAN pode treinar de arquitetura regras
- [GAN 谱归一化（Miyato 等，2018）](https://arxiv.org/abs/1802.05957)O mais útil é o treinamento de estabilidade individual.
- [StyleGAN3（Karras 等，2021）](https://arxiv.org/abs/2106.12423)O melhor nível de GAN, parece ser uma seleção de técnicas da década passada.
