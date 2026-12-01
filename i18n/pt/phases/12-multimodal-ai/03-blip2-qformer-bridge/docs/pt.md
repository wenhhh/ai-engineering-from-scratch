# Desde CLIP até BLIP-2: Como modelo de ponte de Q-Former (do CLIP até BLIP-2  Q-Former como ponte de modalidade)

> CLIP  pode lidar com imagens e texto, mas não consegue gerar descrição, resposta a problemas ou diálogo. BLIP-2(Salesforce,2023) resolveu este problema com um pequeno treinamento de ponteiros: 32 个学习查询向量通过交叉注意力(Cross-attention) 关注结 ViT 特性,再直接接入结 LLM 输入流―188M 参数的桥接器将 ViT-g/14 结结与 11B  Flan-T5-XXL 等 LLM 相连──直到2026年, todos os VLMs baseados em Adapter  VLM, incluindo MiniGPT-4 InstructBLIP 和 LVA 配件, são seus sucessores.

**Type:** Build
**Languages:** Python, TypeScript（标准库，交叉注意力 + 可学习查询演示）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

-  Explique por que o programação visual é um problema de formação entre o programação e o programação LLM 
-  realçar um bloco de atenção de intercâmbio, deixando uma quantidade fixa de consulta que possa ser aprendida para se concentrar em características de imagem externa
- 理 BLIP-2 的两阶段预训练:先学习表示(ITC + ITM + ITG),再学习生成(结解码器下 LM 损失) ⋅
- Comparar o Q-Former com o LLaVA, o MLP  projector mais simples de uso, em que circunstâncias cada um deles tem vantagem.

## 问题(O problema)

Você tem um 结 ViT, cada imagem gera 256  1408 维图像块词元; também há um 结 7B LLM, requer 4096 维词元嵌入.

A questão do BLIP-2 é: será que um quadro de 256 palavras pode ser comprimido para muito menos palavras (por exemplo 32), enquanto se mantém informação suficiente, para que o LLM possa gerar uma descrição e responder a uma pergunta e fazer uma análise de imagem?

答案是 Q-Former──32 个可学习查询向量对 ViT 图像块词元进行交叉注意,生成为 LLM使用的32 词元视觉摘要──总数 188M 参数,就在接触 LLM 之前就用对比、匹配和生成目标训练──

## 概念(O conceito)

### 可学习查询 (questions aprendíveis)

A técnica central do Q-Former é: não deixar o texto do LLM se concentrar diretamente em blocos de imagens, mas introduzir um novo grupo de 32 tipos de pesquisas que podem ser aprendidas.`Q`, deixem-nas concentrar-se em blocos de imagens.

Depois de uma análise de dados, cada consulta possui um resumo de compressão da imagem, por exemplo, descreve os principais objetos, descreve o contexto, descreve o número de objetos estatísticos, etc.

### Arquitetura

Q-Former é um pequeno transformador de dois caminhos (~12 níveis, ~100M 参数):

1. 查询路径:32 个查询量先经过彼此的自注意,再对结 ViT 的图像块词元进行交叉注意,最后经过前网络(FFN)。
2. 文本路径:类 BERT 文本编码器与查询路径共享自注意力和FFN 权重──文本路径禁用交叉注意力──

 training 时两条路径都运行──查询和文本通过共享自注意交互,因此对于需要文本的任务(ITM、ITG), a consulta pode ser condicionada por texto──推理时向VLM 交接, apenas executar o caminho da consulta, gerando 32 视觉词元──

### 两阶段训练 (Two-stage training)

BLIP-2 分两个阶段预训练:

阶段 1:表示学习(不使用 LLM)
- 图文对比(Image-text contrastive,ITC): em池化查询词元与文本 CLS 词元之间应用 CLIP 式对比──
- 图文匹配(Image-text matching,ITM):
- 图像的文本生成 (图像基文生成,ITG): em condições de consulta, em textos, usar modelos de linguagem de origem para fazer o código de consulta para gerar o conteúdo do texto.

Apenas treinar Q-Former──ViT 结, não envolvendo LLM──

阶段 2:生成学习──接入结 LLM(OPT-2.7B 或 Flan-T5-XL等)  através de uma pequena linha de nível linear, 32 perguntas serão enviadas para a dimensão de inserção do LLM, colocadas em texto.

阶段 2 后,Q-Former + 投影构成完整视觉适配器──推理路径为:图像 → ViT → Q-Former → 线性投影 → 前置于文本 → 结 LLM 输出结果──

### 参数经济性 (economia de parâmetros)

BLIP-2  configurar para ViT-g/14(1.1B,结) + OPT-6.7B(6.7B,结) + Q-Former(188M, treinamento) = 总计 8B,仅训 188M。Q-Former Apenas ocupa cerca de 2,4% do parâmetro do sistema completo。 O custo de treinamento reflete isso: menor quantidade de A100 训练几天,而端到端训练需要几周。

質量方面,BLIP-2 在零样本视觉问答(VQA) 上达到或超过 Flamingo-80B,同时小 50倍──桥接器确实有效──

### InstructBLIP 与感知指令的 Q-Former(InstructBLIP e o Q-Former consciente de instruções)

InstructBLIP(2023) para Q-Former  aumentou o extra-input: instrução texto em si mesma。交叉注意力时,查询现在能访问图像块和指令──查询可以针对不同命令专门处理(数汽车描述情绪), em vez de aprender um único resumo fixo──它在留出任务上取得基准提升──

### MiniGPT-4 与仅训练投影器的方法(MiniGPT-4 e a abordagem apenas de projector)

MiniGPT-4 guarda Q-Former, mas 结其他所有部分, apenas treinamento 输出线性投影──成本低,代价却是质量:查询来自BLIP-2,而不是你自己的训练──它适合快速代,但不是最佳架构──

### Por que LLaVA 选择更简单的方案(Por que LLaVA foi mais simples)

LLaVA(2023,第 12.05 课) Usando o comum bi-layered multi-layered sensing machine(MLP) substituir Q-Former, vai projetar cada ViT 图像块词元 para LLM 空间。24x24 网格 per张图像产生 576 个词元,全部送入 LLM。压缩更差,却让 LLM 能关注原始图像块。

Até 2026, o domínio está dividido em dois caminhos:

### 门控交叉注意力:先驱 Flamingo ((Attenção cruzada: Flamingo, o ancestral)

Flamingo (第 12.04 课) Antes do BLIP-2, usou a mesma ideia de atenção de transferência, mas aplicou-se a cada camada do LLM, e não a um único dispositivo de ligação.

### Os descendentes de 2026)

- Q-Ex:BLIP-2、InstructBLIP、MiniGPT-4, bem como maioria é feita em termos de orçamento.
- Perceptor 重采样器(Perceptor resampler):Flamingo 的变体(第 12.04 课);Idefics 家族、Eagle、OmniMAE。
- MLP 投影器(MLP projector):LLaVA、LLaVA-NeXT、LLaVA-OneVision、Cambrian-1。
- Atenção: VILÁ, PaliGemma.

Quatro esquemas são válidos. A questão decisiva é:

```figure
modality-projection
```

## 实际应用(Use It)

`code/main.py`Usar padrão de construção Q-Former 式交叉注意力:

1. 模拟 256 个图像块词元(128 维)
2. 实例化 32 个可学习查询 (questionamento de aprendizado)
3. 执行缩放点积交叉注意力(Q de consulta, K/V de imagem bloco)
4. 通过线性层投影到 LLM 维度 ((512) ⋅
5. 输出 32 个可直接交给 LLM 的视觉词元──

Todos os cálculos matemáticos são baseados em Python puro (WEB em um ciclo em blocos de geometria) ⋅ Embora seja um exemplo de brinquedo, mas a forma é correta.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-modality-bridge-picker.md` fornecer um objetivo VLM 配置(Visual Codecorder WordswordNumber、LLM 上下文预算、部署约束、质量目标), ele dará recomendações entre Q-Former、MLP e Perceiver Heavy采样器, com um argumento breve e uma estimativa de parâmetros de cada tipo de ponte-equipamento。

## 练习(Exercícios)

1. Utilize PyTorch  implementar um bloco de atenção de transferência.

2. BLIP-2 阶段 1 中,Q-Former 同时运行 ITC、ITM、ITG 三种损失──Use pseudocode write out their respective forward-factor signature──Qual é o padrão de código de texto que é necessário para ser ativado?

3. Comparar 参数: Q-Former ((12 Layer,隐藏维度 768) ⋅ MLP 投影器 ⋅ 1408 → 4096,两层) ⋅ LLM 达到什么规模时,188M Q-Former 的成本能通过训练效率收回?

4. 阅读 BLIP-2 论文(arXiv:2301.12597) 节 3,2, compreender Q-Former 如何初始化──解释为什么从BERT-base初始化(而非随机初始化)能加快收──

5. Para um segmento com 1 FPS 采样为60 的10分钟视频,计算 Q-Former(每 32 词元) 和 MLP 投影机(每 576 词元) 的逐词元开销──在为提示词文文留出任何空间之前,每种桥接器最多能将多少放入128k 词元的LLM 上下文窗口?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Q-Former | “查询变换器（Querying transformer）” | 带 32 个可学习查询向量的小型变换器，通过交叉注意力关注冻结 ViT 特征 |
| 可学习查询（Learnable queries） | “视觉软提示词” | 固定的一组参数，作为交叉注意力的查询端；按模型学习，由所有输入共享 |
| 交叉注意力（Cross-attention） | “Q 来自这里，K/V 来自那里” | 查询、键和值来自不同来源的注意力；查询借此从 ViT 图像块中提取信息 |
| ITC | “图文对比（Image-text contrastive）” | 应用于 Q-Former 池化查询与文本 CLS 之间的 CLIP 式损失 |
| ITM | “图文匹配（Image-text matching）” | 对经难负样本挖掘的样本对进行二分类，迫使查询辨别细粒度不匹配 |
| ITG | “基于图像的文本生成（Image-grounded text generation）” | 以查询为条件生成文本的因果 LM 损失，迫使查询编码可解码为文本的内容 |
| 两阶段预训练（Two-stage pretraining） | “先表示，后生成” | 阶段 1 单独训练 Q-Former（ITC/ITM/ITG）；阶段 2 接入冻结 LLM，只训练投影 + Q-Former |
| 冻结骨干网络（Frozen backbone） | “不微调” | 视觉编码器和 LLM 权重固定，只训练桥接器 |
| 投影头（Projection head） | “线性映射到 LLM 维度” | 将 Q-Former 输出映射到 LLM 嵌入维度的最终线性层 |
| Perceiver 重采样器（Perceiver resampler） | “Flamingo 的版本” | 类似的可学习查询交叉注意力；Flamingo 对每张图像运行一次以生成固定潜在表示，然后在每个 LLM 层通过门控交叉注意力读取它们 |

## 延伸阅读(Ler mais)

- [Li 等人：BLIP-2（arXiv:2301.12597）](https://arxiv.org/abs/2301.12597)O que é o problema?
- [Li 等人：BLIP（arXiv:2201.12086）](https://arxiv.org/abs/2201.12086)A utilização da CPI/ITM/ITG 三目標的前身──
- [Li 等人：ALBEF（arXiv:2107.07651）](https://arxiv.org/abs/2107.07651)O primeiro é o primeiro, o primeiro é o primeiro.
- [Dai 等人：InstructBLIP（arXiv:2305.06500）](https://arxiv.org/abs/2305.06500)O Formal de Q.
- [Zhu 等人：MiniGPT-4（arXiv:2304.10592）](https://arxiv.org/abs/2304.10592)O método de um projector é apenas treinamento.
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795)A estrutura geral da atenção à procura é utilizada para o aprendizado.
