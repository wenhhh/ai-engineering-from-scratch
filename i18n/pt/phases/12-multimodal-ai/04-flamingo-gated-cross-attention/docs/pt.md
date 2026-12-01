# Flamingo e Gated Cross-Attention para VLMs de pouca tiragem)

> O Flamingo do DeepMind (em 2022) foi pioneiro em duas coisas: provar que um único modelo pode processar qualquer tipo de imagem, vídeo e texto em sequência; provar que o VLM pode aprender em substituição, fornecendo três grupos de imagens, descrições e exemplos de imagens, sem necessidade de qualquer passo de escala, para criar novas imagens.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，门控交叉注意力 + Perceiver 重采样器演示）
**Prerequisites:** 阶段 12 · 03（BLIP-2 Q-Former）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 解释门控交叉注意力如何通过 tanh(gate) = 0, durante o início,
- 理 Perceptor 重采样器: através de交叉注意力将 N 个图像块转换为固定 K 个潜在查询──
- Descrição do Flamingo  como respeitar a posição do quadro                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                
- 复现少样本多模态提示词结构:3 个图像描述示例, em seguida, é esperar para a consulta de imagem

## 问题(O problema)

BLIP-2 vai enviar 32 palavras visuais para a entrada de LLM. Isso se aplica a cada frase de um texto. Mas se quiser fazer *plural* imagens com texto para o texto, por exemplo, descreve-o; é uma imagem A, descreva-a; agora é uma imagem C, descreve-a.

A resposta de Flamingo é que não mudou completamente o LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

Flamingo  respondeu a segunda questão é: como lidar com a quantidade de imagens variáveis em cada frase ≠ 0、1 ou多张)? usar Perceptor Heavy采采采器: um pequeno módulo de atenção de cruzamento, recebendo um número arbitrário de blocos de imagens, e cada imagem gerar um número fixo de potenciais de imagem ⋅ o volume cresce com o número de imagens, mas cada palavra de texto só lê uma representação de imagem, portanto, não importa quantas imagens a palavra de cruzamento contém, as formas que as palavras de texto individuais veem na atenção de cruzamento são as mesmas ⋅

## 概念(O conceito)

### O LLM congelado)

Flamingo Desde结的Chinchilla 70B LLM 起步──全部 70B 权重保持不动,既有文本自注意力和前网络(FFN) Normal funcionamento──

### Perceptor 重采样器(Re-ampliador do perceptor)

Para cada imagem em seu texto, ViT 生成 $N$个图像块词元──Perceptor 重采样器具有固定 $K$个可学习潜在向量(Flamingo  $K=64$)■ Cada bloco de pesquisa contém dois passos:

1. 交叉注意力:$K$个潜在向量关注 $N$个图像块词元(Q de potencial, K/V de图像块) ⋅
2.  potenciais volumes internos de auto-atenção + FFN。

Depois de 6 blocos de pesada extração, qualquer que seja o número de blocos de imagem produzidos, a saída é total.$K=64$个 1024 维视觉词元──224x224 图像(196 图像块) e 480x480 图像(900 图像块)均输出 64 重采样词元──

Para vídeos, pesquisa em tempo aplicativo: por bloco de imagem gerar 64 potenciais volumes, tempo de localização de codificação para fazer o modelo de diferença.$t=0$Com$t=N$完整视频变成 $T \cdot 64$个视觉词元──

### 门控交叉注意力 ((Atensão cruzada por porta)

Em LLM, cada ano.$M$层(Flamingo 使用 $M=4$) inserir um novo bloco de atenção:

```
x_after_llm_block = llm_block(x_before)
cross = cross_attn(x_after, resampler_output)
gated = tanh(alpha) * cross + x_after
x_before_next_block = gated
```

- `alpha`É inicialmente um valor de aprendizagem de zero.
- `tanh(0) = 0`, portanto, o tempo inicial de controle da contribuição é de zero.
- - Não .`alpha`偏离零,交叉注意力贡献平滑增大──
- O texto do LLM diz que, mesmo que a porta esteja totalmente aberta, não será coberta, apenas adicionará informações visuais.

É o Flamingo mais importante de uma seleção de design: condições visuais para adicionar, receber controle de entrada e, no início, para zero.

### Usare交错输入的掩码交叉注意力 (Attenção cruzada mascarada para entradas entrelaçadas)

Em palavras de sugestão como esta, cada texto palavra pode apenas ver a sequência de imagens que estão em seu antecedente.`t`É um livro de ficção.`i_t`É um dos mais importantes.`i_t`É a posição`t`之前最近的图像), de todas as outras imagens, são ocultadas.

### 上下文内少样本学习(Em contexto de aprendizagem de poucos tiros)

Flamingo 提示词如下:

```
<image1> 一张猫的照片。 <image2> 一张狗的照片。 <image3> 一张
```

O modelo vê o modelo completo, depois de sair, o resultado é o resultado da exposição.

### 训练数据(Datos de formação)

Flamingo utiliza três grupos de treinamento:

1. MultiModal MassiveWeb(M3W):43M 个包含交错图文的网页,重建阅读顺序──
2. Imagem-Texto pares: ALIGN(1.8B em) + LTIP(312M em), total de cerca de 2.1B em。
3. Video-Texto pares ((VTP):27M 个短视频片段──

OBÉLICAS(2023) é um modelo de aprendizagem de idiomas, idiomas, idiomas e idiomas.

### OpenFlamingo e Otter

OpenFlamingo(2023) é aberto e está disponível.

Otter(2023) baseado em OpenFlamingo, em多模态指令数据集 MIMIC-IT 上进行指令微调(Instruction tuning), demonstrou que o controle de passagem de atenção também é aplicável a instruções seguidas。

### Os descendentes)

- Idefics / Idefics2 / Idefics3: Hugging Face's门控交叉注意力谱系,逐步简化(Idefics2 去掉重采样器,改用带自适应池化的直接图像块词元) ⋅
- Desde Flamingo até Chameleon: até 2024, muitas equipes se mudaram para a fusão inicial (Fusion Early, 12.11 课); no ambiente de produção da rede de requisitos, a atenção para o fluxo de fluxo de Flamingo está ainda em uso.
- Gemini's Soup-Input: conceito herdou a flexibilidade do formato Flamingo, mas o mecanismo específico pertence a um sistema de informação especializado.

### Comparar com BLIP-2

| | BLIP-2 | Flamingo |
|---|---|---|
| 视觉桥接器 | 输入处使用一次 Q-Former | 每隔 M 层使用门控交叉注意力 |
| 视觉词元 | 每图 32 个 | 每图、每个交叉注意力层 64 个 |
| 冻结 LLM | 是 | 是 |
| 上下文内少样本能力 | 弱 | 强，是论文核心 |
| 交错输入 | 无原生支持 | 支持，是设计目标 |
| 训练数据 | 130M 对 | 约 2.1B 对 + 27M 视频片段 + 43M 交错网页 |
| 参数量 | 训练 188M | 训练约 10B（交叉注意力层） |
| 计算量 | 8 个 A100 上数天 | 数千 TPUv4 上数周 |

预算有限的单图 VQA 选择 BLIP-2──交错输入、少样本或多图像推理选择 Flamingo/Idefics2──

```figure
cross-attention-fusion
```

## 实际应用(Use It)

`code/main.py`演示:

1. Usando 8 个可学习潜在向量处理 36 个模拟图像块词元的感知器 重采样器(pure Python 交叉注意力) ⋅
2. 门控交叉注意力步骤:`alpha = 0`→ 输出等输入 (LLM 不变); então `alpha = 2.0`→ 混入视觉贡献──
3. 交错掩码构建器,为(图像 1)(文本 1)(图像 2)(文本 2)序列生成二维注意力掩码。

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-gated-bridge-diagnostic.md` Providenciar a configuração de VLM (ou não) para usar o pesquisa de volume, frequência de atenção de transferência, programa de controle de volume, que identifica os elementos do esquema de fluxo flamingo e explica a estratégia de conclusão.

## 练习(Exercícios)

1. 计算 Flamingo-9B 的视觉参数:9B LLM + 1.4B 门控交叉注意力层 + 64M 重采样器── treinamento Parâmetros que ocupam a proporção de total参数 é?

2. Utilize PyTorch  realçar o controle de residuos `y = tanh(alpha) * cross + x` através de exposições experimentais`alpha=0`时,初始化阶段严格满足 `y==x`- Não.

3. 阅读OpenFlamingo 第 3.2 节(arXiv:2308.01390), entender cada frase de sugestão quando o número de imagens é diferente, como lidar com um lote de imagens em abundância.

4. Por que o Flamingo se concentra apenas nas imagens de colocação anterior, e não em todas as imagens de colocação anterior?

5. 上下文内少样本:为一个新弗拉明戈 变体构建提示词,包含4 个图像 → Exemplos de principais objetos de cores ⋅ descrição do número de exemplos que varia de 0 para 8 ⋅ tempo de previsão de taxa de variação de precisión ⋅

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Perceiver 重采样器（Perceiver resampler） | “固定潜在向量交叉注意力” | 从可变数量输入图像块生成固定 K 个词元的模块 |
| 门控交叉注意力（Gated cross-attention） | “Tanh 门控桥接器” | 残差层 `y = tanh(alpha)*cross + x`，alpha 可学习，初始化为 0 |
| 交错输入（Interleaved input） | “混合序列” | 图像和文本按阅读顺序自由混合的提示词格式 |
| 冻结 LLM（Frozen LLM） | “没有 LLM 梯度” | 文本 LLM 的权重不更新，只训练重采样器 + 交叉注意力层 |
| 少样本（Few-shot） | “上下文内示例” | 在提示词中给出少量（图像、答案）对，模型无需微调就能泛化 |
| OBELICS | “交错网页语料” | 包含 141M 个网页的开放数据集，图像和文本按阅读顺序排列 |
| Chinchilla | “70B 冻结基座” | Flamingo 冻结的文本 LLM，来自 DeepMind 的 Chinchilla 论文 |
| 门控调度（Gate schedule） | “alpha 如何变化” | 训练过程中交叉注意力门打开的速率 |
| 交叉注意力频率（Cross-attn frequency） | “每隔 M 层” | 门控交叉注意力块的插入频率，Flamingo 使用 $M=4$ |
| OpenFlamingo | “开放复现” | MosaicML/LAION 的 3-9B 开放检查点，与 Flamingo 架构相同 |

## 延伸阅读(Ler mais)

- [Alayrac 等人：Flamingo（arXiv:2204.14198）](https://arxiv.org/abs/2204.14198)O que é que é o que é?
- [Awadalla 等人：OpenFlamingo（arXiv:2308.01390）](https://arxiv.org/abs/2308.01390)- Não, não.
- [Laurençon 等人：OBELICS（arXiv:2306.16527）](https://arxiv.org/abs/2306.16527)O que é que é isso?
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795):通用 Perceiver 架构。
- [Li 等人：Otter（arXiv:2305.03726）](https://arxiv.org/abs/2305.03726)O Flamingo é um dos principais grupos de futebol do mundo.
- [Laurençon 等人：Idefics2（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)A tradução é:
