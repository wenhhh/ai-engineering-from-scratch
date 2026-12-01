# 任意分辨率视觉:分块打包与 NaFlex(Qualquer resolução Visão: Patch-n'-Pack e NaFlex)

> A resposta de VLM foi reduzir tudo para uma forma quadrada fixa, o que perdeu o entendimento OCR, o arquivo e a alta resolução do cenário de análise de sinais necessários. NaViT, Google, em 2023, mostra que pode ser feito através de blocos em relação a esquemas de ângulo, mascagem de blocos-diagonal), vai transformar os blocos de resolução em blocos de blocos de câmbio em um único lote. Qwen2-VL M-RoPE, em 2024) elimina completamente a posição absoluta do painel.

**Type:** Build
**Languages:** Python, TypeScript（标准库，图像块打包器 + 块对角掩码）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 12 · 05（LLaVA）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Envolver um conjunto de blocos de imagem de resolução variável em uma sequência e construir blocos para ocultar a atenção dos ângulos.
- De acordo com a missão, entre AnyRes 分块 (LLaVA-NeXT) 、NaFlex (SigLIP 2) e M-RoPE (Qwen2-VL)
- Não reduzir imagens, calcular OCR, gráficos e imagens fotográficas
- Exercícios de redução de forma quadrada em três tipos de falhas:

## 问题(O problema)

Se a imagem for de 224x224, cada vez que você obtém 196 blocos de imagem, sem necessidade de preencher, o problema já é resolvido.

现实不配合──文档是版(8.5x11英寸,约 2:3);图表截图是横版(16:9);收据又高又窄(1:3);医学影像为2048x2048或更大;移动设备截图是1170x2532(0.46:1)。

Três escolhas anteriores a 2024 e por que falharam:

1. 缩放为固定正方形(224x224或336x336)。挤压会扭曲文字和人脸,下采样会破坏图表标签与OCR 内容──直到LLaVA-1.5, este é ainda uma prática padrão──
2. Corte para o tamanho fixo. A maior parte das imagens é abandonada, e escolher a posição de corte é um problema visual.
3. 按最长边填充──修复失真,但版图片有50%+的词汇浪费在填充,而且所有填充词汇都产生第二次注意开销──

A resposta para 2024-2025 é: fazer com que os transformadores de imagem recebam blocos de imagem com resolução original, reinvestigar como transformar os blocos em uma série, evitando o desperdício de cálculos.

## 概念(O conceito)

### NaViT 与分块打包(NaViT e patch-n'-pack)

NaViT ((Dehghani  et al., 2023) provou que este esquema é eficaz em larga escala.

1. Para cada imagem de lote, para selecionar um bloco de imagem de tamanho grande (por exemplo 14) calcula o bloco de imagem de origem.
2. Exibição de cada imagem em sua sequência de variações.
3. A partir de agora, todos os blocos de imagens serão combinados em uma longa sequência de lote.
4. Construir blocos em função de angulares, para que os blocos de imagens de imagem A possam concentrar-se apenas na imagem A 内部。
5. 携带每个图像块的位置信息(二维 RoPE 或分数位置嵌入) 』

包含 336x336(576 词元)、224x224(256 词元) и 448x336(768 词元) 三张图像的批次,变成一个1600 词元序列,配有1600x1600块对角掩码──无需填充,没有浪费的计算,变换器可以处理任意宽高比──

NaViT também introduziu treinamento em proporção de blocos de imagem de desembaraço: em toda a batida, o 50% de blocos de imagem de desembaraço é feito de forma aleatória, ao mesmo tempo em que se realiza a normalização e a aceleração do treinamento.

### Qualquer Res ((LLaVA-NEXT)

AnyRes de LLaVA-NeXT é uma alternativa prática.

1. Do predefinido conjunto, escolha o que mais corresponde à estrutura de imagem, por exemplo (1x1)  1x2)  2x1)  1x3)  3x1)  2x2) etc.
2. Vou cortar a imagem completa em uma rede, cada bloco se tornar um bloco 336x336
3. 另外生成缩略图:将整张图像缩缩为 336x336,作为全局上下文词元──
4. Us结的 336 编码器编码每块,拼接各块词元与缩略图词元──

 Para a adoção de 2x2 网格加缩略图的 672x672 图像:4 * 576 + 576 = 2880 个视觉词元──开销大但有效,LLM 同时看局部细节与全局上下文──

编码器结并支持单一分辨率时,AnyRes é o primeiro caminho de escolha. 图像大图会导致词数暴:1344x1344 图像采用4x4 网格时,产生9216 + 576 ≈ 9800 词元,在任何文本到来之前就超过8k LLM 上下文。

### M-RoPE ((Qwen2-VL)

Qwen2-VL  introduzir vários modelos de rotação posição embutida (Multimodal Rotary Position Embedding) ⋅ não precisa de NaViT de divisão de posição ou AnyRes de divisão de blocos de enraizamento, cada bloco de imagem transporta três dimensões de posição ⋅ tempo ⋅ altitude ⋅ largura ⋅ consulta / chave de rotação processar qualquer H、 W 和 tempo de longitude ⋅

M-RoPE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

Diferente de qualquer outro, a M-RoPE é produzida em resolução de vida original.$O(H \times W / P^2)$个词元,没有乘法式分块开销――与 NaViT 不同, it still requires per forwardward propagation only processing single张图像――跨分辨率批处理仍需要叠加分块打包――

### NaFlex(SigLIP 2)

NaFlex é o modelo original do ponto de verificação SigLIP 2. Unas unidades de modelo no momento da análise suportam várias séries de longo prazo.

语义任务 (分类、检索) usar 256 词元, OCR ou diagramma

### 打包掩码 (A máscara de embalagem)

O bloco em relação ao ângulo é o lugar mais fácil de realizar.`N_total`、 abrangendo imagens `i=0..B-1`、 respectivas longitudes`n_i`O que é que é o que é?`(N_total, N_total)`O que é que é?`M`Em dois índices de inserção no mesmo bloco de imagem, é possível construir uma lista de tamanho acumulado:

```
offsets = [0, n_0, n_0+n_1, ..., N_total]
M[i, j] = 1 iff there exists b where offsets[b] <= i < offsets[b+1] and offsets[b] <= j < offsets[b+1]
```

PyTorch 中用 `torch.block_diag`Ou claramente reunir uma linha é possível realizar.`cu_seqlens`) saltou completamente o cache, usando diretamente a concentração de longitude acumulada de volume em sequência para calcular a atenção interna;

### 词元预算(Budgets de toques)

按任务选择策略:

- OCR / 文档:1024-4096 词元──使用 1024 词元的 SigLIP 2 NaFlex,或 AnyRes 3x3 + 缩略图──
- 图表和 UI: 在原生 384-448 分辨率下使用 729-1024 词元──采用最大像素上限的Qwen2.5-VL 动态分辨率──
- Naturfoto:256-576 词元足够, 下游 LLM 已能看到足够信息──在内容密度高的地方付出词元成本──
- 视频:空间池化后每 64-128 词元,2-8 FPS──第 12.17 课讨论此项──

2026 Anos de produção: segundo a tarefa selecionar o máximo de imagem acima do limite, em não exceder o limite acima do tempo em conformidade com o código original, fazer um pacote de lote, e saltar sobre o preenchimento.`min_pixels`和 `max_pixels`É o meio de regulação.

```figure
mm-patch-n-pack
```

## 实际应用(Use It)

`code/main.py`Para ter um número inteiro de imagens em conjunto, os diferentes tipos de imagens são realizados em blocos.

- 接收图像尺寸 (H, W) 列表──
- 計算圖像块大小为 14 时每张图像的序列长度──
- A partir de agora, o seu volume será de aproximadamente 20 kg.`sum(n_i)`De uma única sequência.
- 构建块对角注意力掩码 (construção de blocos em ángulo)
- Comparar o preparo com o quadrado de encolhimento, qualquer outro custo de blocos.
- Para mistura de lote de receitas, gráficos, cintas, fotos,

Os números que conseguimos explicam por que cada VLM aberto em 2026 usa um bloco de embalagens.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-resolution-budget-planner.md` fornecer uma combinação de grandes e grandes volumes de trabalho (OCR, gráficos, fotos, vídeos) e orçamento de palavras, ele escolhe estratégias adequadas (NaFlex, AnyRes, M-RoPE ou quadrado fixo), e produz as suas respectivas solicitações de configuração.

## 练习(Exercícios)

1. 收据尺寸为600x1500(1:2.5)──图像块大小为14 时,原生分辨率产生多少词元?正方形缩小到336 后是多少?

2. Para quatro imagens, a estrutura de blocos em relação a esquadros de ângulos, a sua sequência tem 256,576、729、1024, respectivamente.`256^2 + 576^2 + 729^2 + 1024^2`- Não.

3. Para 1792x896 图像、图像块 14,比较:(a) quadrado reduzido para 336 再编码;(b) Qualquer Res 2x1 + 缩略图;(c) M-RoPE.

4. 实现按比例丢弃图像块:给定打包序列,均随机丢弃 50% 词元,并相应更新块对角掩码――测量掩码稀疏度变化――

5. 阅读 Qwen2-VL 论文(arXiv:2409.12191) 节──用两句话描述 `min_pixels`和 `max_pixels`Controlar o que e por que o limite acima e baixo são importantes.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 分块打包（Patch-n'-pack） | “NaViT 式打包” | 将不同图像的变长图像块序列拼接到一个批次维度 |
| 块对角掩码（Block-diagonal mask） | “打包掩码” | 将每张图像的图像块限制为只关注自身，而不关注打包序列中的相邻图像 |
| AnyRes | “LLaVA-NeXT 分块” | 将高分辨率图像切成固定大小的网格块，加上全局缩略图；用固定编码器编码每块 |
| NaFlex | “SigLIP 2 原生灵活模式” | 单个 SigLIP 2 检查点，无需重新训练就能在推理时服务 256/729/1024 词元预算 |
| M-RoPE | “多模态 RoPE” | 三维旋转位置编码（时间、行、列），无需位置表即可处理任意 H、W、T |
| cu_seqlens | “FlashAttention 打包” | FlashAttention 变长路径用于替代稠密块对角掩码的累积长度张量 |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 的逐请求调节参数，约束极小或极大输入的词元数量 |
| 视觉词元预算（Visual token budget） | “每张图像有多少词元” | 每图输出图像块词元的粗略数量，决定 LLM 提示词预算和注意力成本 |

## 延伸阅读(Ler mais)

- [Dehghani 等人：《分块打包（Patch n' Pack）：NaViT》（arXiv:2307.06304）](https://arxiv.org/abs/2307.06304)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Laurençon 等人：《构建视觉语言模型时，什么最重要？（What matters when building vision-language models?）》（Idefics2，arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Qwen2.5-VL Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
