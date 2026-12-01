# Janus-Pro:统一多模态模型的解编码器 (Encodificadores descouplados para modelos multimodal unificados)

> 统一多模态模型存在不可避免的矛盾――理解需要语义特征,即SigLIP或DINOv2 输出、富含概念级信息的向量──生成需要便于重建编码,即能组合回原出清晰像素的向量化(VQ)词元──单编码器无法兼顾这两个目标──Janus(DeepSeek,2024 年 10 月) 和 Janus-Pro(DeepSeek,2025 年 1 月) 认为解决办法是停止强:将两编码器解──两个编码器解──任务之间共享变换器──Transformer) 主体,但理解课程走走 SigLIP 路径,生成了 VQ 分类搜索器 路径──数量规模为7BVA 时,US- 在 Gen E DALL-E-Pro 超越 MMMU                                                                                                                                                          

**Type:** Build
**Languages:** Python, TypeScript（标准库，双编码器路由 + 共享主体信号）
**Prerequisites:** 阶段 12 · 13（Transfusion），阶段 12 · 14（Show-o）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Explicar por que compartilhar um único programador irá sacrificar a compreensão ou a produção de qualidade.
- 描述 Janus-Pro 的路由:理解任务的输入使用 SigLIP特征,生成任务的输入和输出都使用 VQ 词元。
-  Tracking fez com que Janus-Pro tenha conseguido um sucesso no Janus incapacidade de expansionar a escala de dados mistos.
- Comparar o conjunto de sistemas de computadores e de computadores.

## 问题(O problema)

统一模型让理解与生成共享变换器主体──此前的尝试(Chameleon、Show-o、Transfusion)均在两方向使用同一个视觉分词器──这种分词器是一种折中:

- 针对重建(生成)优化:VQ-VAE 能捕获细粒度像素细节,但产生的词元在语义上连贯性较弱──
- 针对语义(理解) Optimization:SigLIP 嵌入会将猫的图像聚集到猫词元附近,但无法实现良好重建──

O Show-o 和 Transfusion pagou um preço, uma das quais a qualidade de uma direção ficou claramente prejudicada.

## 概念(O conceito)

### 解视觉编码(Codificação visual descoplada)

A estrutura do Janus-Pro será dividida em dois programadores:

- Comprender caminho. 输入图像 → SigLIP-SO400m → 2 层多层感知机 (MLP) 变换器主体.
- 生成路径──输入图像(如果以现有图像为条件)→ VQ 分词器 → 词元 ID → 变换器主体──
- 输出生成──变换器预测的图像词元 → VQ 解码器 → 像素──

变换器主体共享──主体上游和下游的所有部分都针对各自任务──

输入通过提示词格式区分:`<understand>`标签路由到 SigLIP;`<generate>`路由到VQ── também pode ser determinado de acordo com a tarefa oculta.

### Por que funciona isto?

Compreender perda de recepção SigLIP características, CLIP 风格预训已经使这些特征适合表示语义相似性──由于输入特征更适合该任务,模型的感知基准表现优于Show-o / Transfusion──

O VQ 编码能够清晰地组合归原为像素,图像质量优于 Show-o──

Compartilhar os dois tipos de transferência de dados (siglip e vq), e aprender a processá-los.

### Número de dados: Janus vs Janus-Pro

Janus ([[original edição, arXiv 2410.13848) ]] introduziu o conhecimento, mas a escala é menor ]] 1.3B 参数,数据有限) ]] Janus-Pro ([[arXiv 2501.17811) ]] ampliou a escala:

- 参数 aumentou para 7B (original: 1,3B)
- 阶段 1 (对齐) 图文对对从72M 增加到90M
- 阶段 2 (统一训练) dos dados aumentaram de 26M para 72M.
- 阶段 3 新增 200k 条 imagens geração de instruções sample.

O resultado é: Janus-Pro-7B em MMMU                                                                                                                                                                                                                                                         

### JanusFlow:整流流变体(JanusFlow  a variante de fluxo rectificada)

JanusFlow(arXiv 2411.07975) irá substituir o VQ 生成路径为整流流(Retified flow) generating pathways(连续) ・・・ Esta divisão se transformou em um SigLIP + usado para entender o generado整流──质量上限进一步提高──架构仍然是解编码器加共享主体──

### 共享主体的职责 (O trabalho do corpo compartilhado)

变换器主体处理统一序列, mas face à duas espécies de entrada distribuição.

- 对于理解:接收 SigLIP特征 + 文本词元 → 自回归地输出文本。
- 对于生成:接收文本词元 +(可选的图像 VQ 词元)→ 自归地输出图像 VQ 词元。

Cada bloco do corpo não tem um modelo de propriedade. É o Qwen ou Llama, um transversal de texto comum, mais dois inseridos.

É interessante que isso significa que o Janus-Pro  tema pode ser iniciado a partir de um modelo de linguagem prep training LLM ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞

### Comparar com InternVL-U

O programa de formação de professores de ensino superior (Professional) é um programa de formação de professores de ensino superior (Professional) que inclui:

- O que é o "Professor" do Instituto de Ciências Biológicas?
- 解编码器路由(SigLIP 输入,VQ + 扩散头输出)
- 统一的理解 + 生成 + 编辑。

O InternVL-U incorporou a estrutura do Janus-Pro em um quadro maior.

### 局限(Limitações)

解编码器 aumentou a complexidade da estrutura.

Para produtos que não precisam de compreensão, a capacidade do Janus-Pro ultrapassa a demanda, deve-se escolher o modelo Stable Diffusion 3 / Flux 模型。

Para os produtos que ambos necessitam, o Janus-Pro é hoje uma referência para uma estrutura aberta.

```figure
l5-janus-decouple
```

## 动手使用(Use It)

`code/main.py`模拟 Janus-Pro 路由:

- 两个模拟编码器:类 SigLIP 编码器(生成 256 维语义向量) 和类 VQ 编码器(生成整数编码) ⋅
- Um guia de instruções para um código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código
- Um tema comum (substituto), independentemente de qual código de palavras, todos podem processá-los.
- A partir da fase 1 (de acordo com o processo de mudança) para a fase 3 (de acordo com o processo de mudança)

印 3 个示例的路由路径:图像问答、文生图(T2I) 图像编辑──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-decoupled-encoder-picker.md` Dado uma esperança de obter ao mesmo tempo uma qualidade de vida de todo o tipo de produto com capacidade de compreensão, ele vai escolher entre Janus-Pro、JanusFlow e InternVL-U, e apresentar recomendações de tamanho de dados específicos.

## 练习(Exercícios)

1. Janus-Pro-7B em GenEval 上 上超过 DALL-E 3―― explica por que um modelo aberto 7B pode ser em termos de geração rival de modelo exclusivo, mas não pode ser feito em termos de compreensão.

2. 实现路由函数:给定提示词文本,将其分类为 `understand`Ou `generate`Como é que se trata de um primeiro desenho?

3. JanusFlow vai substituir o caminho VQ para o fluxo total.

4. Para a construção de Janus-Pro, propõe-se a quarta tarefa, através do re-apresentamento de um desenhador para processar.

5. 阅读Janus-Pro 第 4.2 节关于数据规模扩展的内容―― Comparado com Janus, qual é a fase de dados que mais contribui para a melhoria da qualidade dos gráficos?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 解耦编码（Decoupled encoding） | “两个视觉编码器” | 每个方向使用独立的分词器或编码器：理解侧面向语义，生成侧面向重建 |
| 共享主体（Shared body） | “一个变换器” | 单个变换器处理任一编码器的输出；没有模态专属权重 |
| 用于理解的 SigLIP（SigLIP for understanding） | “语义特征” | CLIP 系列视觉塔，提供丰富的概念特征，但重建能力较弱 |
| 用于生成的 VQ（VQ for generation） | “重建编码” | 能清晰解码还原为像素的向量量化词元 |
| JanusFlow | “整流流变体” | 用连续流匹配生成头取代 VQ 的 Janus-Pro |
| 路由标签（Routing tag） | “任务标签” | 选择输入编码器的提示词标记（`<understand>` / `<generate>`） |

## 延伸阅读(Ler mais)

- [Wu 等人：Janus（arXiv:2410.13848）](https://arxiv.org/abs/2410.13848)
- [Chen 等人：Janus-Pro（arXiv:2501.17811）](https://arxiv.org/abs/2501.17811)
- [Ma 等人：JanusFlow（arXiv:2411.07975）](https://arxiv.org/abs/2411.07975)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Dong 等人：DreamLLM（arXiv:2309.11499）](https://arxiv.org/abs/2309.11499)
