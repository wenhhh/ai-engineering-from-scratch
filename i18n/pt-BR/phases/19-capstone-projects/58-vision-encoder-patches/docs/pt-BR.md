# 视觉编码器图像块(Vision Encoder Patches)

> 读取像素的视觉模型需要一个像素分词器(Tokenizer) ――图像块嵌入 (图像块嵌入) 帕奇嵌入 (Patch Embedding) 就是这个分词器:将图像切成方块网格,展平每个方块,通过一层线性投影,再加入二维位置信号,让变压器 知道每个方块在原图中的位置──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Para inserir imagens em blocos de imagem de duração fixa.
- 实现基于 `Conv2d`de imagem de blocos de projeção, fazendo com que seja em conformidade com o cálculo matemático de mudanças de linha.
- 构建确定性的二维正弦位置嵌入(2D Sinusoidal Position Embedding),让词元顺序编码空间位置──
- Em sintético                                                                                                                                                                                                                                                             `Conv2d`Com o desempenho das operações de equilíbrio.

## 问题(O problema)

Transformador  receptor                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

图像块嵌入通过一次线性投影解决这个问题──将224x224 图像块切成16x16 图像块,将得到14x14 网格,共 196 图像块──每个图像块从 图像块从 图像块切成16 图像块,将得到14x14 网格,共 196 图像块──每个图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块从 图像块 图像从 图像块 图像从 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图像 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 图 `(3, 16, 16) = 768`个像素值展平为一个向量,再由线性层映射到模型隐藏维度.`hidden`(normalmente para 768) de palavras, mais uma CLS 词元── essa escala de sequência é adequada para posterior rede de tratamento──

## 概念(O conceito)

```mermaid
flowchart LR
  Image[224x224x3 图像] --> Cut[切成 16x16 图像块]
  Cut --> Grid[14x14 图像块网格]
  Grid --> Flatten[展平每个图像块]
  Flatten --> Proj[线性投影]
  Proj --> Tokens[196 个 hidden 维词元]
  Tokens --> Pos[添加二维正弦位置]
  Pos --> Out[最终词元序列]
```

### Por que usar blocos de imagem em vez de pixels?

Atenção cálculo de custos e de comprimento de sequência em proporção quadrada à sua comprimento.`196 * 196 = 38,416`个注意力分数;150,528 个词元的序列需要 `150,528 * 150,528 = 22.6 billion` Um bloco de imagem reduzirá a quantidade de atenção em cerca de 590.000 vezes, enquanto uma região 16x16 já contém o suficiente para suportar a missão de visão de nível superior.

### Por que uma projeção linear é suficiente)

Cada bloco de imagem é considerado como um movimento independente.`768 * 768 = 589,824`个参数), training também rápido.                                                                                                                                                                                                                                                           

### 卷积技巧                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `Conv2d`Trilho)

Não está cheio.`Conv2d(in_channels=3, out_channels=hidden, kernel_size=patch_size, stride=patch_size)`Com o primeiro desenvolvimento de re-linearidade, a mudança produz o mesmo resultado numérico, pois cada posição de saída irá fazer um ponto de imagem com um 波器. Este volume é um bloco de imagem projetado. A maioria das bibliotecas de código de produção adota essa forma de escrita, porque é mais rápida na GPU, também menos uma vez em forma de re-arrangamento.

### 位置嵌入(Embutidos de posição)

投影输出词元不携带顺序信息──二维正弦嵌入为每个词元提供固定信号,编码其 `(row, col)`位置── embutida dimensão metade usa sin/cos 编码行位置, outra metade编码列位置──编码是确定性的, portanto pode ser re-treinado sobre a resolução de câmbio sem necessidade, também pode facilmente inserir o valor no modelo de treinamento nunca antes visto.

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 图像块投影（`Conv2d`） | `(hidden, 3, patch, patch)` | `3 * P * P * hidden + hidden` |
| 位置嵌入（固定） | `(num_patches, hidden)` | 0（计算得到，不学习） |
| CLS 词元（可学习） | `(1, hidden)` | `hidden` |

Em 224 resolução, a projeção de ViT-Base/16 contém 590.592 parâmetros, CLS 词元 contém 768 parâmetros, posição do núcleo está embutida sem parâmetros.

### Utilize equivalência como verificação de sanidade)

图像块步骤 há duas formas de escrever:`Conv2d`投影,以及显然的先发开再线性变化――, sob o mesmo peso, ambos devem produzir a mesma saída――, caso contrário, o cálculo matemático desenvolvido tem erros, a subseqüência do programador também não tem uma base confiável――, esta classe de teste irá verificar essa equivalência――.

```figure
ch-patch-tokenizer
```

## 动手构建(Construir)

`code/main.py`实现:

- `PatchEmbed`- Não .`Conv2d`以 executar imagem de blocos de projeção `nn.Module`- Não.
- `sinusoidal_2d(grid_h, grid_w, dim)`: Construir uma função sem estado de uma tabela de posições em duas dimensões.
- `VisionFrontEnd`O primeiro é o primeiro, que é o primeiro, que é o segundo.
- `synthesize_image(seed)`辅助函数: através `numpy.random`具── 具── 具── 构建确定性的 224x224x3 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── 具── ── 具── ── ── ── 
- Uma demonstração: Deixar uma imagem de um objeto passar por um extremo, imprimir a forma de saída, CLS 词元范数和位置嵌入的一行.

运行:

```bash
python3 code/main.py
```

输出:224x224 具被分词为形状 `(1, 197, 768)`O primeiro termo é CLS, o segundo é 196 e o segundo é um bloco de imagem.

## Use It)

O mesmo bloco de imagem anterior aparece em vários modelos de linguagem visual moderna: CLIP ViT-L/14、SigLIP、DINOv2、Qwen-VL 系列和InternVL 系统,都从 `Conv2d`图像块投影加位置信号开始──各系列的差异位于下游(CLS与无 CLS 池化、寄存器词元 Register Tokens、14和16的不同图像块尺寸,以及通过位置插值实现的动态分辨率)──

## 测试(Tests)

`code/test_main.py`覆盖:

- Número de blocos de imagem`(image_size / patch_size) ** 2`
- 输出形状符合 `(batch, num_patches + 1, hidden)`
- Em pequenos objetos,`Conv2d`Projeção é como um manual de avanço e de mudança linear
- Plural de posição de cordas obtida com determinação
- CLS 词元跨批次度广播, e não ocorre vazamento

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. Vai mudar a posição de um lado para outro.`nn.Parameter`,并比较微型合成分类任务的首轮损失;; 固定分辨率下,可学习位置胜出; 训练后改变分辨率时,正弦位置胜出;;

2. - Não .`Conv2d`替换为显式 的 `nn.Unfold`- Não .`nn.Linear`, afirmação e saída em flows de diferença em concordância.

3. Adicionar suporte para imagens de blocos de tamanho não-rectangular, por exemplo, para inserção de largura 32x16), e verificar a posição do gráfico para processar a rede não-rectangular.

4. Em lote de 1⁄8⁄64  análise de desempenho do bloco de imagem passo-a-passo.

5. Em um conjunto de dados de forma sintética de quatro tipos, que contêm círculos, quadrados, triângulos e estrelas, o terminal anterior será treinado como um extractor de características de conclusão.

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 图像块（Patch） | 图像中的方形子区域，通常为 14x14 或 16x16 |
| 图像块嵌入（Patch Embedding） | 将一个展平图像块线性投影到隐藏维度 |
| 序列长度（Sequence Length） | 图像块分词后的词元数量，通常还包含 CLS |
| 正弦位置（Sinusoidal Position） | 编码二维网格坐标的固定 sin/cos 信号 |
| CLS 词元（CLS Token） | 前置于序列的可学习向量，用作池化头 |

## 延伸阅读(Ler mais)

- 一张图像相当于16x16个词(Uma imagem vale 16x16 palavras,ViT,2021), entenda o quadro inicial de blocos de imagens embutidos.
-  atenção é tudo o que você precisa(Attenção é tudo o que você precisa, 2017)
- DINOv2 论文,了解寄存器词元,可将其作为第6项练习添加──
