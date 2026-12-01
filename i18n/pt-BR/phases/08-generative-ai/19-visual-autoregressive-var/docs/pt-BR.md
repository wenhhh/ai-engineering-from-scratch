# 视觉自回归建模:下一尺度预测(Visual Autoregressive Modeling (VAR): Próxima Escala de Previsão)

> 扩散模型沿时间代采样 (代采样) 去噪步骤)  VAR 沿尺度代采样:预测 1x1 词元,再预测 2x2、4x4,直到最终分辨率,各尺度以前一尺为条件──2024年论文显示, VAR 符合GPT 式缩放定律在图像生成中,并在相同计算预算下胜过DiT──本课构建其核心机制──

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题(O problema)

Auto-regressivo, AR) gerar dominante lingua construção, porque sua expansão pode ser previsível: mais calcular, mais parâmetros, menor confusão, melhor saída.

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会成什么样──生成质量随规模升级的表现不如文本上的GPT,相同计算量下从未达到扩散质量──

视觉自归归(Visual Autoregressive,VAR) 通过改变生成对象解决顺序问题──它不逐个空间位置预测图像词元,而以增分辨率预测整张图像──第 1 步:预测 1x1 词元(整图摘要);第二 步:预测 2x2 词元网格(粗特征);第 3 步:预测 4x4 网格;第 K 步:预测最终 (H/8) 网格──

Cada medida se concentra em todas as medidas anteriores, e a sua própria medida se corre.

## 概念(O conceito)

### VQ-VAE 多尺度分词器(VQ-VAE Multi-Scale Tokenizer)

VAR 需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**❖ Para imagens $x$, produz a resolução gradualmente melhorando de palavras:

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

Cada um$z_k$Utilize the same code 本 ([[tip:Total: 4096 até 16384) ]]$f$- Não .

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

É isso.**残差向量量化（Residual Vector Quantization，Residual VQ）**- O que é isso?$k$捕获尺度 $1 \ldots k-1$遗漏的内容──解码器接收所有尺度嵌入之并产生图像──

Multi-dimensional VQ 分词器只训练一次 (类似 VQGAN),然后结――全部生成工作由上层自归模型完成――

### 下一尺度预测(Predeção de próxima escala)

O modelo de produção é o Transformer, ele vê todas as palavras de dimensões anteriores, prevê as palavras de dimensões inferiores.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引与尺度内空间位置──注意量顺序因果,在尺度内部则分块交互:尺度 $k$Localização$(i, j)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $1 \ldots k$Todas as palavras, incluindo a medida$k$Não há ordem em cada medida, nem causa em cada medida, portanto, todas as posições da medida são previsões.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $k$, dá-se a todos os valores, pré-conceito $z_k$◊ para separação VQ 编码使用交叉损失──结构与GPT相似,只是序列现在具有尺度结构──

### 生成 (Geração)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$个尺时,生成需要10次 Transformer 前向传播──每次并行产生整个尺度,没有尺度内逐词元自归归──256x256 图像需要10次传播,而DiT需要28至50次──

### 下一尺度为何优于下一词元 ((Por que a próxima escala vence a próxima token))

Três estruturas:
1. **由粗到细符合自然图像统计。**O conhecimento visual humano e o conjunto de dados de imagem têm regras relacionadas com a medida: baixa frequência estrutura estável previsível, alta frequência detalhe depende de baixa frequência conteúdo.
2. **尺度内并行生成。**Diferente do GPT, o termo é um termo que se resume ao GPT, VAR um passo produzindo uma determinada medida.
3. **没有生成顺序偏差。**尺度 k 词元能看到全部尺度 k-1;没有左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律 (Lei de Escalação)

Tian等证明 VAR em ImageNet FID segue uma curva de encolhimento de lei, similar à confusão de GPT. Emparentes ou quantidade de cálculo duplicadas, o erro é reduzido de forma confiável à metade. É o primeiro modelo de imagem de gerenciamento de imagem de comportamento de encolhimento como modelo de linguagem. Portanto, a escala de VAR pode ser apresentada com base na previsão de quantidade de cálculo, sem necessidade de adivinhações de experiência por estrutura.

### Relação com a Difusão)

VAR e expansão têm a mesma forma de compressão de dados: todos os geradores são divididos em sub-sequências de problemas mais fáceis.

- 扩散: passo a passo aumentar o ruído, aprender a retirar passo a passo.
- VAR: Aumentar gradualmente a resolução, aprender a prever a seguinte medida.

它们沿问题不同轴推进,都产生可计算条件分布――实证上 VAR 推理更快(传播次数更少、尺度内全并行),在类别条件上 ImageNet 上匹敌或胜过 DiT──文本条件 VAR(VARclip、HART) é uma direção de estudo ativa──

```figure
gx-var-next-scale
```

## 动手实现(Construir)

Em`code/main.py`- Não .
1. Em sintese, imagem, dados, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, dimensões, etc.**多尺度 VQ 分词器**- Não.
2.  formação **VAR 式 Transformer**, execução do termo:
3. 调用 Transformer 四次(四个尺度)并解码完成采样──
4. 验证尺度顺序训练使生成在尺度内部并行──

É a realização do brinquedo. O ponto é ver a estrutura de dimensão e a concentração de atenção em conceção e na dimensão.

## 交付成果(Enviá-lo)

本课产生 `outputs/skill-var-tokenizer-designer.md`, para designar multi-dimensão: quantidade de dimensões, proporção de dimensões, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, e tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, tamanho, e tamanho, tamanho, tamanho, tamanho, tamanho, e tamanho, tamanho, que você, que você, que você

## 练习(Exercícios)

1. **尺度数消融（Scale Count Ablation）。**Usando 4、6、8、10 medidas de treinamento VAR, medir a relação entre a qualidade de reconstrução e a quantidade de vezes de propagação de auto-regressão.

2. **码本大小（Codebook Size）。**訓練码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**Para um bom treinamento VAR 显式测量注意力模式──尺度 k 内, o modelo está preocupado com a posição transversal do nível, e não com a posição dentro do nível?

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**Em um mesmo trabalho de condição de classe da ImageNet, para combinar o orçamento de parâmetros (como 33M,130M、458M) treinamento VAR com DiT, desenhar FID com relações de quantidade de cálculo, VAR deve liderar DiT em cada escala, em pequena escala, resultados de trabalhos de revisão.

5. **文本条件（Text Conditioning）。**扩展 VAR,通过自适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化) como condição extra.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(Ler mais)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905):VAR 论文,权威参考
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748):DiT, dilatar em relação à linha de base
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841): VQGAN, VAR Multidimensional分词器扩展的分词器家族
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE, separação
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812):文本条件 VAR
