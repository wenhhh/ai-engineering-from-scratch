# 视觉变换器与图像块词元原语(Vision Transformers e o Patch-Token Primitive)

> Antes de realizar qualquer processamento multimodo, todos devem primeiro transformar imagens em transformadores de dados. O programa de trabalho da ViT de 2020 foi: 16x16 blocos de imagens de dados, projeção linear e localização embutida.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，图像块分词器 + 几何计算器）
**Prerequisites:** 阶段 7（变换器，Transformers）、阶段 4（计算机视觉，Computer Vision）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 将 HxWx3 图像转换为具有正确位置编码(Positional encoding) 的图像块词元序列──
- De acordo com o tamanho do bloco de imagem dado, resolução, dimensão e profundidade ocultas, calcula a duração da sequência de ViT, parametros e quantidade de operações de pontos de fuga (FLOPs)
- Dizer que a ViT de 2020 a 2026 é uma produção de três níveis: auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-supervisão, auto-visão, auto-supervisão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão, auto-visão.
- 针对下游任务,在 CLS 池化 (CLS pooling) ∼平均值池化 (Middle pooling) ∼寄存器词元之间做出选择──

## 问题(O problema)

O transformador processar é uma sequência de velocidades. O texto em si é uma sequência de três cores. A imagem é uma rede de imagens em dois níveis, não uma sequência. Se colocarmos cada imagem em um plano, uma imagem RGB de 224x224 se transformará em 150.528 palavras.

Antes de 2020, o método foi usado em uma rede de redes de dados de rede de dados de rede de dados de rede de dados de rede de dados de rede de dados de rede de dados de rede de dados de dados de rede de dados de dados de rede de dados de dados de rede de dados de dados de rede de dados de dados de dados de rede de dados de dados de dados de dados de rede de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

Dosovitskiy 等人(2020) propôs uma questão direta: saltando CNN 会怎么样? dividir imagens em blocos de imagens de tamanho fixo (((por exemplo 16x16 像素), projetar cada bloco linear em um veículo, adicionado a inserção de posição, re-enviar o sequência para um transformador comum;;

Até 2026, o ViT original já se tornou uma base reconhecida. Cada um dos modelos de linguagem de visão de VLM é uma versão posterior do mesmo. A questão já não é se deve usar blocos de imagem, mas sim se deve usar blocos de imagem de tamanho grande.

## 概念(O conceito)

### 将图像块作为词元(Pastes como tokens)

给定形为 `(H, W, 3)`De imagens`x`和图像块大小 `P`, cortar imagens formadas por blocos de imagens inter-superpuestos`(H/P) x (W/P)`Cada bloco é um.`P x P x 3`de imagem quadrada.`3 P^2`Para um novo modelo`(3 P^2, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_E`, Mapear cada bloco para a dimensão oculta do modelo .`D`- Não.

对于ViT-B/16的典型配置:
- Resolução 224, imagem bloco grande 16 → 网格 14x14 → 196 个图像块词元──
- Cada bloco contém`16 x 16 x 3 = 768`个像素值, projeção até `D = 768`- Não.
- Adicionalmente um que se pode aprender.`[CLS]`词元 → 序列长度为 197。

图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为 图像块投影在数学上等于卷积核大小为`P`、 步幅为`P`、output passagem numeral para `D`O código de produção é realmente assim realizado:`nn.Conv2d(3, D, kernel_size=P, stride=P)`线性投影便于理解概念,卷积核形式则便于高效实现

### 位置嵌入(Embutidos posicionais)

图像块没有内在顺序,变换器把它们看作无序集合──早期 ViT 加入可学习的一维位置嵌入──每位置一个768维向量,共 197 个) ⋅ Esta prática é eficaz, mas o modelo é ligado à resolução de treinamento:

现代视觉骨干网络(Backbone) Adoptando o código de posição de rotação em 2D-RoPE, Qwen2-VL de M-RoPE、SigLIP 2 de acordo com o padrão) ou o padrão de posição em 2D-RoPE (de acordo com o bloco de imagem de um bloco de imagens)

### CLS 词元、池化输出与寄存器词元(CLS token, saída em conjunto e tokens de registro)

Como obter imagens em classe?

1. `[CLS]`词元──在图像块序列前添加可学习向量──经过全部变换器块后,CLS 词元的隐藏状态就是图像表示──这种方法继承了BERT,由原始ViT和CLIP使用──
2. 均值池化──对图像块词元的输出隐藏状态取平均值──SigLIP、DINOv2以及大多数现代VLM使用这种方法──
3. 寄存器词元──Darcet 等人(2023) observado, não há nenhuma manifesta汇聚词元(Sink token) de ViT em treinamento irá produzir um alto número de 伪影图像块, hijacking de atenção própria──加入 416 个可学习的寄存器词元可以吸收这个部分负载,改善密集预测(Dens prediction) 的质量(分割、深度)──DINOv2 和 SigLIP 2 均提供寄存器──

Esta escolha afetará a tarefa de entrada. Para o VLM de LLM, o VLM deve saltar completamente sobre a picalização, deixando cada bloco de imagem ser o input de LLM.

### Pre-training: supervisado, contrastivo, mascarado, auto-destilado)

A ViT de 2020 em JFT-300M 上通过监督分类进行预训练, foi rapidamente substituída pelo seguinte método:

- CLIP(2021): em 400M para o estudo de comparação sobre o texto (cf. § 12.02 课──)
- MAE(2021,He 等人): oculta 75% dos blocos de imagem, reconstrui imagem.
- DINO(2021)/ DINOv2(2023): uso de estruturas de professores para realizar autodistillação), não precisa de etiqueta ou descrição.
- SigLIP / SigLIP 2(2023、2025): adoção sigmoide 损失的 CLIP,并通过 NaFlex 支持原生宽高比──它是2026年开放 VLM(Qwen、Idefics2、LLaVA-OneVision)

预训练的选择决定骨干网络擅长什么:CLIP/SigLIP 适合文本进行语义匹配,DINOv2 适合密集视觉特征,MAE 适合作为下游微调(Fine-tuning) 起点──

### 缩放定律 (Leies de Escalação)

ViT 缩放研究(Zhai 等人,2022) prova, que a qualidade do ViT depende da escala do modelo, da escala de dados e da quantidade de cálculo seguindo as regras previsíveis.
- Modelo maior + dados mais → melhor qualidade.
- O bloco de imagem de tamanho é um meio de regulação para medir a duração e a segurança da sequência. O bloco de imagem de tamanho 14 é mais propenso à identificação de caracteres opticos (OCR) e tarefas densas, mas a velocidade é mais lenta.
- A resolução é outro dos principais meios de regulação. A partir de 224 提升到384 再到512 , quase sempre ajuda, o preço é de um segundo aumento do volume de operações.

ViT-g/14(1B 参数,图像块 14,分辨率 224 → 256 个词元) e SigLIP SO400m/14(400M 参数,图像块 14) são os dois principais codificadores do VLM em 2026 em aberto.

### ViT 参数量(Conte de parâmetros para um ViT)

完整计算见 `code/main.py`❖ Para a resolução de 224 de ViT-B/16:

```
patch_embed = 3 * 16 * 16 * 768 + 768  =  591k
cls + pos    = 768 + 197 * 768          =  152k
block        = 4 * 768^2 (QKVO) + 2 * 4 * 768^2 (MLP) + 2 * 2*768 (LN)
             = 12 * 768^2 + 3k          =  7.1M
12 blocks    = 85M
final LN    = 1.5k
total       ≈ 86M
```

Antes de começar, primeiro usamos este método para calcular cada VT.

### 2026                                                                                                                                                                                                                                                              

A maioria dos editores de VLM 配备, é operando em resolução original (NaFlex) SigLIP 2 SO400m/14
- 400M 参数。
- 图像块大小 14,默认分辨率 384 → Cada imagem 729 个图像块词元──
- 图像级任务采用平均值池化;视觉问答(VQA)时,全部729 图像块流入 LLM──
- 4 个寄存器词元,在交给 LLM 前丢弃──
-  Adopção de 2D-RoPE com imagem de escala de envelhecimento, para apoiar o tamanho original.

Cada decisão da configuração pode ser traçada a um artigo disponível para leitura.

```figure
image-patch-tokens
```

## 实际应用(Use It)

`code/main.py`É um bloco de imagem, que é um módulo de cálculo de geometria.

- Forma e comprimento da cadeia de blocos de retos.
- 合成的8x8 像素玩具图像的词元序列(逐步走过展平 + 投影路径) ⋅
- 按图像块嵌入,位置嵌入,变换器块和输出头分分的参数──
- 目標分辨率下每次前向传播的浮点运算量──
- ViT-B/16 @ 224、ViT-L/14 @ 336、DINOv2 ViT-g/14 @ 224、SigLIP SO400m/14 @ 384 的对比表──

运行它,将参数与公布的数据对照――调整图片块大小和分辨率,体会词元数量带来的开销――

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-patch-geometry-reader.md` Providenciar a configuração de ViT ([[Bloco de imagem]] de grandeza, resolução, dimensão e profundidade), que gerará quantidade de palavras, parâmetros e estimativas de evidência, e explicar de acordo com  Usar esta habilidade, para evitar encontrar quantidade de palavras abundante, para que o LLM seja preenchido com acidentes 

## 练习(Exercícios)

1.  calcular Qwen2.5 VL em nativo 1280x720 输入、图像块大小为 14 时的图像块词元序列长度── Comparado com a expressão de apenas CLS?

2. Uma 1080p (1920x1080) Quantas palavras são produzidas em blocos de imagem de tamanho de 14 ? Uma secção de 30 FPS  5 minutos de vídeo total produzir quantas palavras são produzidas?

3. Usar Python puro para implementar o valor médio de imagem de blocos de palavras.`forward`返回结果一致──

4. 阅读视觉变换器需要寄存器(Vision Transformers Need Registers) (arXiv:2309.16588) 第 3 节──用两句说明寄存器吸收了什么伪影,以及为什么这会影响下游密集预测──

5. 修改 `code/main.py`以支持分块打包(Patch-n'-pack): dada lista de imagens de diferentes resoluções, gerar uma sequência de depois de um pacotamento e bloquear o ângulo de atenção escondido.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 图像块（Patch） | “16x16 像素的正方形” | 输入图像中固定大小、互不重叠的区域，转换为一个词元 |
| 图像块嵌入（Patch embedding） | “线性投影” | 将展平后的图像块像素映射到 D 维向量的共享可学习矩阵（或 stride=P 的 Conv2d） |
| CLS 词元（CLS token） | “分类词元” | 前置的可学习向量，其最终隐藏状态表示整张图像；2026 年已非必选 |
| 寄存器词元（Register token） | “汇聚词元” | 额外的可学习词元，吸收 ViT 在预训练中产生的高范数注意力伪影 |
| 位置嵌入（Position embedding） | “位置信息” | 通过逐位置向量或旋转让模型感知序列顺序；2D-RoPE 是现代默认方案 |
| 网格（Grid） | “图像块网格” | 给定分辨率和图像块大小时，图像块构成的 (H/P) x (W/P) 二维数组 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 的特性：单个模型无需重新训练，就能服务多种宽高比和分辨率 |
| 骨干网络（Backbone） | “视觉塔” | 预训练图像编码器，其图像块词元输出会送入 VLM 中的 LLM |
| 池化（Pooling） | “图像级摘要” | 将图像块词元转换为一个向量的策略：CLS、均值、注意力池化或基于寄存器的方式 |
| 图像块 14 与 16（Patch 14 vs 16） | “更细与更粗的网格” | 图像块 14 为每张图像生成更多词元，OCR 保真度更好但更慢；图像块 16 是经典默认值 |

## 延伸阅读(Ler mais)

- [Dosovitskiy 等人：《一张图像值 16x16 个词（An Image is Worth 16x16 Words）》（arXiv:2010.11929）](https://arxiv.org/abs/2010.11929)原始 ViT──
- [He 等人：《掩码自编码器是可扩展的视觉学习器（Masked Autoencoders Are Scalable Vision Learners）》（arXiv:2111.06377）](https://arxiv.org/abs/2111.06377)MAE、自监督预训──
- [Oquab 等人：DINOv2（arXiv:2304.07193）](https://arxiv.org/abs/2304.07193) Massas                                                                                                                                                                                                                                                             
- [Darcet 等人：《视觉变换器需要寄存器（Vision Transformers Need Registers）》（arXiv:2309.16588）](https://arxiv.org/abs/2309.16588)寄存器词元和伪影分析──
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)2026 年默认视觉塔──
- [Zhai 等人：《扩展视觉变换器（Scaling Vision Transformers）》（arXiv:2106.04560）](https://arxiv.org/abs/2106.04560)experiência缩放定律──
