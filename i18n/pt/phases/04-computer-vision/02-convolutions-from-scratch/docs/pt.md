# 从零实现卷积(Conversions do zero)

> O roll积 é um pequeno e completo conjunto de linhas de movimento em cada posição, compartilhando o mesmo grupo de peso.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

-  Utilize apenas NumPy desde zero para implementar dois volumes, incluindo versões embutidas e volumetrizadas `im2col` edição
-  calcular qualquer dimensão de entrada 卷积核大小 填充和步幅组合下输出空间尺寸,并解释公式 `(H - K + 2P) / S + 1`De acordo com
- Hand工设计卷积核 ([[边缘]],模糊、化、Sobel), explicar por que cada um deles produz um modo de atividade correspondente
- A composição de volumes em traços de extractor, que descreve a relação entre a profundidade e a dimensão do sentido

## 问题(O problema)

Para 224x224 de imagens RGB usar uma camada completa de ligação, cada neurônio precisa de 224 * 224 * 3 = 150,528 de peso de entrada. Apenas uma contém 1.000 unidades de camada oculta, já há 1.5 bilhões de parâmetros, neste momento ainda não aprendi nenhum conteúdo útil. Pior ainda, esta camada não sabe que os cães no canto superior esquerdo e no canto inferior direito pertencem ao mesmo modelo.

O modelo de imagem requer duas características:**平移等变性（Translation equivariance）**, ou seja, a entrada em linha de frente quando a saída em linha de frente; e**参数共享（Parameter sharing）**, isto é, o mesmo testeiro funciona em todas as posições.

O volume não foi inventado para aprendizagem profunda. O JPEG compressão, a alta empréstima de imagens em Photoshop, a análise de margens em visão industrial, bem como todas as emissões de áudio já entregues, dependem do mesmo tipo de operação.

## 概念(O conceito)

### Um núcleo, deslizando)

O volume é um núcleo de carga de um pequeno peso, que é chamado de núcleo de carga.

```mermaid
flowchart LR
    subgraph IN["输入 (H x W)"]
        direction LR
        I1["5 x 5 图像"]
    end
    subgraph K["卷积核 (3 x 3)"]
        K1["学习得到的<br/>权重"]
    end
    subgraph OUT["输出 (H-2 x W-2)"]
        O1["3 x 3 特征图"]
    end
    I1 --> |"滑动卷积核<br/>在每个位置<br/>计算点积"| O1
    K1 --> O1

    style IN fill:#dbeafe,stroke:#2563eb
    style K fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Abaixo estão exemplos concretos de 5x5 输入上使用 3x3 卷积核 (não preenchido, passo em 1):

```
输入 X (5 x 5)：               卷积核 W (3 x 3)：

  1  2  0  1  2                   1  0 -1
  0  1  3  1  0                   2  0 -2
  2  1  0  2  1                   1  0 -1
  1  0  2  1  3
  2  1  1  0  1

卷积核遍历每个有效的 3 x 3 窗口。输出 Y 为 3 x 3：

 Y[0,0] = sum( W * X[0:3, 0:3] )
 Y[0,1] = sum( W * X[0:3, 1:4] )
 Y[0,2] = sum( W * X[0:3, 2:5] )
 Y[1,0] = sum( W * X[1:4, 0:3] )
 ... 依此类推
```

Esta fórmula**共享权重、局部性和滑动窗口**É o que é o pensamento central. O resto é o gerenciamento de índices e dimensões.

### 输出尺寸公式 (formula de tamanho de saída)

给定输入空间尺寸 `H`、卷积核大小 `K`Preencher`P`E a velocidade`S`- Não .

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

Lembre-se desta fórmula. Quando você desenha cada tipo de arquitetura, você calcula várias vezes.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

同尺寸填充同填充同填充是指选择$P$,使 $S = 1$时  $H_{\text{out}} = H$对奇数 $K$- Não .$P = (K - 1) / 2$ É por isso que o núcleo de 3x3 é dominado: é o menor número de volumes de núcleo que ainda tem uma posição central

### 填充(Padding)

 Sem preenchimento, cada volume reduzirá a sua característica de imagem                                                                                                                                                                                                                                                      

```
在 5 x 5 输入周围补零（P = 1）：

  0  0  0  0  0  0  0
  0  1  2  0  1  2  0
  0  0  1  3  1  0  0
  0  2  1  0  2  1  0       现在卷积核可以以像素
  0  1  0  2  1  3  0       (0, 0) 为中心，仍然有三行
  0  2  1  1  0  1  0       三列数值可供相乘。
  0  0  0  0  0  0  0
```

实践中会遇到这些模式:`zero`(mais frequentemente)`reflect`(Respostas de margem, em gerar modelos evitando margens duras)`replicate`(Replicar em "Jardim")`circular`(Around, para questões de ambiente)

### 步幅(Passo)

步幅是滑动的步长──默认值为 `stride=1`- Não.`stride=2`A redução da dimensão espacial à metade é uma forma clássica de utilização de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de

```
5 x 5 输入、3 x 3 卷积核，步幅为 1：

  起点： (0,0) (0,1) (0,2)        -> 输出行 0
          (1,0) (1,1) (1,2)        -> 输出行 1
          (2,0) (2,1) (2,2)        -> 输出行 2

  输出：3 x 3

相同输入，步幅为 2：

  起点： (0,0) (0,2)              -> 输出行 0
          (2,0) (2,2)              -> 输出行 1

  输出：2 x 2
```

### 多输入通道 (múltiples canais de entrada)

Real imagem tem três passagens. Em cada espaço, para cada três passagens, todos os elementos são multiplicados e reajustados.

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

规划模型时, você precisa calcular a última linha.`64 * 3 * 3 * 3 + 64 = 1,792`O custo é muito baixo.

### Im2col 技巧(O truque im2col)

嵌套循环易读,但运行缓慢──GPU 适合大型矩阵乘法──技巧是: vai ser introduzido cada sensor de um espaço em uma coluna de grande矩阵, vai ser planejado em uma linha, todo o volume vai ser transformado em uma única矩阵乘法──

```mermaid
flowchart LR
    X["输入<br/>(C_in, H, W)"] --> IM2COL["im2col<br/>（提取图像块）"]
    IM2COL --> COLS["列矩阵<br/>(C_in * K * K, H_out * W_out)"]
    W["权重<br/>(C_out, C_in, K, K)"] --> FLAT["展平<br/>(C_out, C_in * K * K)"]
    FLAT --> MM["矩阵乘法"]
    COLS --> MM
    MM --> OUT["输出<br/>(C_out, H_out * W_out)<br/>重塑为 (C_out, H_out, W_out)"]

    style X fill:#dbeafe,stroke:#2563eb
    style W fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

O desenvolvimento de um ambiente de produção é uma variante desse conceito, mais adicionado ao desenvolvimento de um bloco de técnicas, como o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de grandes volumes, o desenvolvimento de um processo de produção de volumes, o desenvolvimento de um processo de produção de volumes, o desenvolvimento de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, o desenvolvimento de volumes e de volumes, e o desenvolvimento de volumes e de volumes.

### 感受野(campo de recepção)

Uma 3x3 卷积观察 9 输入像素──堆叠两个 3x3 卷积, segundo nível de neurônios就能观察 5x5 输入像素──三 3x3 卷积得到 7x7 感受野──一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet和ConvNeXt 中奏效的根本原因是, 两3x3卷积和一个5x5卷积观察相同输入区域,但使用更少参数,而且中间多多一个非线性变化──

```figure
convolution-kernel
```

## 动手实现(Construir)

### 第 1 步:填充数组(Passo 1: Pad uma matriz)

A partir do mínimo operação básica começar: escrever uma função em H x W num grupo em torno de preencher zero.

```python
import numpy as np

def pad2d(x, p):
    if p == 0:
        return x
    h, w = x.shape[-2:]
    out = np.zeros(x.shape[:-2] + (h + 2 * p, w + 2 * p), dtype=x.dtype)
    out[..., p:p + h, p:p + w] = x
    return out

x = np.arange(9).reshape(3, 3)
print(x)
print()
print(pad2d(x, 1))
```

Utilize os últimos exercícios .`x.shape[:-2]`, a mesma função não precisa ser modificada`(H, W)`- Não.`(C, H, W)`Ou `(N, C, H, W)`- Não.

### 第 2 步: usando um ciclo de嵌套实现二维卷积(Passo 2: 2D convolução com loops aninhados)

É um referencial de realização, embora lento, mas o significado é claro.`torch.nn.functional.conv2d`É o que se faz.

```python
def conv2d_naive(x, w, b=None, stride=1, padding=0):
    c_in, h, w_in = x.shape
    c_out, c_in_w, kh, kw = w.shape
    assert c_in == c_in_w

    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w_in + 2 * padding - kw) // stride + 1

    out = np.zeros((c_out, h_out, w_out), dtype=np.float32)
    for oc in range(c_out):
        for i in range(h_out):
            for j in range(w_out):
                hs = i * stride
                ws = j * stride
                patch = x_pad[:, hs:hs + kh, ws:ws + kw]
                out[oc, i, j] = np.sum(patch * w[oc])
        if b is not None:
            out[oc] += b[oc]
    return out
```

O ciclo de quatro camadas emlaid: saída de passagens, passagens, linhas, bem como a busca e busca de forma inédita de C_in、kh、kw.

### 第 3 步:用手工设计的卷积核验证(Passo 3: Verifique com um kernel desenhado à mão)

Construir um núcleo sólido vertical, aplicá-lo a imagens de sintetização de estágios, observá-lo em uma posição vertical.

```python
def synthetic_step_image():
    img = np.zeros((1, 16, 16), dtype=np.float32)
    img[:, :, 8:] = 1.0
    return img

sobel_x = np.array([
    [[-1, 0, 1],
     [-2, 0, 2],
     [-1, 0, 1]]
], dtype=np.float32)[None]

x = synthetic_step_image()
y = conv2d_naive(x, sobel_x, padding=1)
print(y[0].round(1))
```

预期第7 列出现较大的正值(亮度从左向右增加),其他位置均为零──

### 第 4 步:im2col(Passo 4:im2col)

Transformará cada volume de entrada em uma coluna de matrizes.`C_in=3, K=3`时, cada linha tem 27 valores numéricos.

```python
def im2col(x, kh, kw, stride=1, padding=0):
    c_in, h, w = x.shape
    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w + 2 * padding - kw) // stride + 1

    cols = np.zeros((c_in * kh * kw, h_out * w_out), dtype=x.dtype)
    col = 0
    for i in range(h_out):
        for j in range(w_out):
            hs = i * stride
            ws = j * stride
            patch = x_pad[:, hs:hs + kh, ws:ws + kw]
            cols[:, col] = patch.reshape(-1)
            col += 1
    return cols, h_out, w_out
```

Ainda há um ciclo Python, mas o principal cálculo agora será realizado por uma rotatificação de matrizes multiplicadas.

### 第 5 步: através de im2col 和矩阵乘法加速卷积(Passo 5: Conv rápida via im2col + matmul)

Usar uma vez o método de quadros.

```python
def conv2d_im2col(x, w, b=None, stride=1, padding=0):
    c_out, c_in, kh, kw = w.shape
    cols, h_out, w_out = im2col(x, kh, kw, stride, padding)
    w_flat = w.reshape(c_out, -1)
    out = w_flat @ cols
    if b is not None:
        out += b[:, None]
    return out.reshape(c_out, h_out, w_out)
```

Verificação de exactidão:

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`应在 `1e-5`左右── diferença é derivada de um processo de aumento de pontos, não de um erro de processo──

### 第 6 步:一组手工设计的卷积核(Étapes 6: Um banco de núcleos desenhados à mão)

Estes cinco pulsos mostram o que um único volume de camadas pode exibir antes do treino.

```python
KERNELS = {
    "identity": np.array([[0, 0, 0], [0, 1, 0], [0, 0, 0]], dtype=np.float32),
    "blur_3x3": np.ones((3, 3), dtype=np.float32) / 9.0,
    "sharpen": np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32),
    "sobel_x": np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float32),
    "sobel_y": np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float32),
}

def apply_kernel(img2d, kernel):
    x = img2d[None].astype(np.float32)
    w = kernel[None, None]
    return conv2d_im2col(x, w, padding=1)[0]
```

Aplicado em imagens de graça arbitrário,模糊波器 faz a imagem suave,化波器增强边缘,Sobel-x produz forte resposta à边缘垂直,Sobel-y produz forte resposta à边缘水平── estes são os modelos de aprendizado final de AlexNet e VGG, pois qualquer tarefa posterior, um bom modelo de imagem precisa de uma margem e um verificador de manchas──

## 实际应用(Use It)

PyTorch `nn.Conv2d`Para a mesma operação, embaixamos o sistema automático de controle de dados (Autograd) ∞ CUDA 内核和 cuDNN 优化──形状语义完全一致──

```python
import torch
import torch.nn as nn

conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
print(conv)
print(f"weight shape: {tuple(conv.weight.shape)}   # (C_out, C_in, K, K)")
print(f"bias shape:   {tuple(conv.bias.shape)}")
print(f"param count:  {sum(p.numel() for p in conv.parameters())}")

x = torch.randn(8, 3, 224, 224)
y = conv(x)
print(f"\ninput  shape: {tuple(x.shape)}")
print(f"output shape: {tuple(y.shape)}")
```

- Não .`padding=1`改为 `padding=0`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`stride=1`改为 `stride=2`, saída para 112x112;; usado ainda é o acima recordado de fórmula;;

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-cnn-architect.md`: dado a entrada de tamanho, orçamento e objetivos de percepção, design por nível K/S/P  configuração correta `Conv2d`堆叠的提示词──
- `outputs/skill-conv-shape-calculator.md`: nível através da rede de especificações, retornar a forma de saída de cada módulo, sensação e habilidades de parâmetros.

## 练习(Exercícios)

1. **（简单）**给定 128x128 灰度输入和 `[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠, manualmente calculado de cada nível de dimensão e sensação de espaço de saída `nn.Sequential`- Não.
2. **（中等）**扩展 `conv2d_naive`和 `conv2d_im2col`, fazer aceitar `groups`参数――prova `groups=C_in=C_out`能实现逐通道卷积,且参数为 `C * K * K`, e não `C * C * K * K`- Não.
3. **（困难）**Escrito`conv2d_im2col`De forma a que a produção de energia seja mais rápida e mais eficaz, a produção de energia deve ser mais rápida e mais eficaz.`x`和 `w`O nível de carga é igual ao peso de carga.`torch.autograd.grad`Para comparar a experiência, o principal método é:`col2im`, tem de ser um acidente de navegação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 卷积（Convolution） | “滑动滤波器” | 在每个空间位置使用共享权重的可学习点积；数学上是互相关，但通常称为卷积 |
| 卷积核 / 滤波器（Kernel / filter） | “特征检测器” | 形状为 (C_in, K, K) 的小型权重张量，与输入窗口的点积产生一个输出像素 |
| 步幅（Stride） | “每次跳多远” | 连续两次放置卷积核之间的步长；步幅 2 将每个空间维度减半 |
| 填充（Padding） | “边缘补零” | 在输入周围补充数值，使卷积核能够以边界像素为中心；`same` 填充使输出尺寸等于输入尺寸 |
| 感受野（Receptive field） | “神经元能看到多少” | 给定输出激活所依赖的原始输入区域，随深度和步幅增加而扩大 |
| im2col | “通用矩阵乘法（GEMM）技巧” | 将每个感受野窗口重排成列，使卷积变成一次大型矩阵乘法，是快速卷积内核的核心 |
| 逐通道卷积（Depthwise conv） | “每通道一个卷积核” | 满足 `groups == C_in` 的卷积，每个输出通道只由对应输入通道计算，是 MobileNet 和 ConvNeXt 的基础 |
| 平移等变性（Translation equivariance） | “输入平移，输出也平移” | 输入平移 k 个像素时，输出也平移 k 个像素的性质；共享权重天然带来这一性质 |

## 延伸阅读(Ler mais)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)O que é um exemplo de um "título" é um "título" que é um "título" ou "título" que é um "título" ou "título" que é um "título" ou "título" que é um "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título" ou "título ou "título" ou "título ou "título ou "título" ou "t "título" ou "t "t "título" ou "t "t "título" ou "t "t "t "t "título" ou "t "t " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/): Classic讲义, contendo inicial im2col  explicação
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb)O manual de classificação digital do manual de desenvolvimento
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/)O que é um "preparador" de um sistema de informação?
