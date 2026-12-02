# 视觉 Transformer 编码器(Vision Transformer Encoder)

>                                                                                                                                                                                                                                                               

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（方向 B 基础）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 实现包含多头自注意力(Multi-head Self-attention) 和前子层的前置层归归化 转变器块──
- 堆叠 12 个具有 12 个注意头的块, construir ViT-Base 编码器──
- A partir daí, o bloco de imagem do 58o curso será conectado ao codificador e executado uma vez para a frente.
- 验证 CLS 词元会聚聚每个图像块的信息──

## 问题(O problema)

Os blocos de imagem embutidos geram uma sequência composta por 197 palavras, cada palavra é uma sem compreensão do outro bloco de imagem. Para uma imagem de gato, cada bloco de imagem precisa saber quais blocos de imagem contêm o seu cabelo, quais contêm o seu contexto, quais contêm os seus olhos. O transformador é um mecanismo de construção de ligações gradual através da atenção. Sem ele, o primeiro bloco de imagem é apenas um conceito inteligente, mas não tem capacidade de compreensão.

O programa padrão é de 12 blocos de profundidade, 12 blocos de largura, usando a fase anterior de integração, GELU  activa e 4 vezes anterior  expansão. Este programa é constituído pela CLIP ViT-L, SigLIP, DINOv2, Qwen-VL, InterVL, bem como outros blocos de código aberto de peso de 2026 para 2025-2026 e é bastante estável, leia estes artigos, a menos que eles explicem claramente as diferenças, se não for possível supor que essa estrutura seja utilizada.

## 概念(O conceito)

```mermaid
flowchart TB
  Input[词元序列 B x 197 x 768] --> B1[块 1]
  B1 --> B2[块 2]
  B2 --> Dots[...]
  Dots --> B12[块 12]
  B12 --> LN[最终层归一化]
  LN --> Out[上下文化词元 B x 197 x 768]
```

```mermaid
flowchart LR
  Token[词元 x] --> N1[层归一化]
  N1 --> Attn[多头自注意力]
  Attn --> R1[+ 残差]
  R1 --> N2[层归一化]
  N2 --> MLP[FFN: 线性 -> GELU -> 线性]
  MLP --> R2[+ 残差]
  R2 --> Out[词元 x']
```

### 前置与后置层归一化 (pre-LN vs post-LN)

O LayerNorm é uma versão usada para o modelo de linguagem moderna de visão, pois não precisa de uma taxa de aprendizagem de forma a conseguir um treinamento estável. A diferença é apenas uma linha de código na transmissão anterior, mas em redes de 12 níveis e mais profundas, a diferença de desempenho é grande.

### 多头自注意力 ((Multi-head auto-atenção)

Cada líder vai projetar um conjunto de três grupos .`(query, key, value)`, dimensão `head_dim = hidden / num_heads`- Não.`hidden = 768`且 `heads = 12`- Cada um tem um.`dim = 64`∼12 头并行计算注意,再将输出拼接回 768 维,并经过输出投影──多头的意义是, um cabeçalho pode aprender a cuidar dos olhos do gato, outro aprender a cuidar do contexto, sem interferir entre si──

### Por que usar 4 倍前扩展 ((Por que a expansão de 4x de alimentação para a frente)

前网络(FFN) executar `hidden -> 4 * hidden -> hidden`O sistema de transformação de dados é um sistema de transmissão de dados, que é utilizado em vários níveis de dados, mas que, desde 2017, é usado para transformar dados e dados.

| 组件 | ViT-Base 规模下的参数量 |
|-----------|------------------------------|
| 每块的 qkv 投影 | `3 * 768 * 768 = 1.77M` |
| 每块的输出投影 | `768 * 768 = 590K` |
| 每块的 FFN（4 倍扩展） | `2 * 768 * 4 * 768 = 4.72M` |
| 每块的层归一化 | `4 * 768 = 3K` |
| 每块合计 | 约 710 万 |
| 12 个块 | 约 8500 万 |
| 加上前端 | 总计约 8600 万 |

A ViT-Base é uma codificadora com 86 milhões de parâmetros. De acordo com os padrões de 2026, a sua dimensão é menor: SigLIP-So400M é de 4 bilhões de dólares, a ViT de Qwen-VL é de 6,75 bilhões de dólares, mas, além da largura e profundidade, a estrutura é completamente a mesma.

### Não é necessário o "mascarro causal" ou não?

视觉 Transformer 只有编码器,并且是双向的:对任意词元对,词元 `i`Todos podem se preocupar`j`△ não usar masquerodo. △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                   

### CLS 词元学到了什么(O que o token CLS aprende)

CLS 词元 inicialmente é um parâmetro apropriado, não tem o conteúdo de blocos de imagem, e passa por cada bloco de atenção acumulada informação. Até a camada final, CLS 行 se torna um resumo de massa de imagem inteira.

```figure
ch-cls-funnel
```

## 动手构建(Construir)

`code/main.py`实现:

- `MultiHeadSelfAttention`:incluem `qkv`O que é um produto de qualidade?
- `FeedForward`A utilização de 4 vezes a ampliação do GELU MLP
- `Block`Por meio de um grupo de ligações, a atenção é colocada no primeiro bloco.
- `ViT`A composição de 12 blocos e a execução de um nível de regeneração.
- `VisionEncoder`:将第 58 课的`VisionFrontEnd`接入 `ViT`堆, proporcionar retorno sobre a ordem cultural e recolher CLS para quantidade `forward()`- Não.
- Uma demonstração: será sintetizado 224x224 具图像送入完整编码器, imprimir entrada forma 、 saída forma 、参数, bem como cada camada CLS 范数──

运行:

```bash
python3 code/main.py
```

输出: 具被编码为 `(1, 197, 768)`张量── Com a camada gradual de superposição, CLS 范数向上变化, em seguida, no nível final de reintegração está estabilizado── o total de elementos do relatório é de cerca de 86 milhões──

## Use It)

Além da largura e profundidade, o codificador aqui definido é o mesmo que os blocos de todos os modelos de linguagem de VLM de 2025-2026:

- **宽度与深度。**ViT-Large `hidden=1024, depth=24, heads=16`• SigLIP So400M `hidden=1152, depth=27, heads=16`O mesmo bloco.
- **池化头。**CLS 池化(本课) 平均池化(SigLIP) ou atenção池化(后续 VLM) ⋅
- **位置处理。**固定正弦位置 (第 58 课) 、可学习一维位置、ALiBi 或二维旋转位置嵌入(2D RoPE) 、块的数学计算不变──
- **寄存器词元（Register Tokens）。**DINOv2  4                                                                                                                                                                                                                                                            

Este bloco é a base. A próxima secção 6063 será construída sobre ele.

## 测试(Tests)

`code/test_main.py`覆盖:

- O bloco único mantém a forma, e esta natureza não é alterada com a entrada de grandes quantidades
- Atenção por número de eixos e por um
- O residual já está conectado (a entrada é ainda através do CLS).
- 4 camadas de acumulação de pré-transmissão produzir forma correta
- 梯度能够从 CLS 输出流向图像块投影

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. 添加寄存器词元(CLS 后前置 4 个可学习向量)并重新运行──通过最后层软max 分布的,比较注意力图的平滑程度──

2. O que é um tipo de aprendizagem sem necessidade de tempo de aprendizagem?

3. O resultado será dissimulado para`attn_mask`参数, para que o mesmo bloco possa ser usado novamente como bloco de codificação.`(seq, seq)`, é a primeira linha.

4. - Não .`torch.profiler`Em lote de 1⁄8⁄64 时, análise de uma vez para frente em direção à disseminação.

5. Para substituir um Q-k-v  projeção de um Q-k-v  projeção em um LoRA de baixa posição, 结其余部分,验证梯度只流向预期位置──

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 前置层归一化（Pre-LN） | 在每个子层之前而非之后执行 LayerNorm |
| 自注意力（Self-attention） | 每个词元关注同一序列中的所有其他词元 |
| 多头（Multi-head） | 隐藏维度分配给 `H` 个独立注意力头 |
| 前馈扩展（FFN Expansion） | 前馈层先扩展到 `4 * hidden`，再收缩 |
| CLS 池化（CLS Pooling） | 使用首个词元的最终隐藏状态作为图像摘要 |

## 延伸阅读(Ler mais)

- 一张图像相当于16x16 个词(Uma imagem vale 16x16 palavras,ViT,2021), compreender编码器方案──
- DINOv2(2023), entender寄存器词元和自监督预训练目标──
- SigLIP ((2023), compreender a variação média de umidade, bem como o sigmoide para a perda relativa do uso do número 62   课时
