# InternVL3:原生多模态预训练(InternVL3: Pré-treinamento Multimodal Nativo)

> Antes do InternVL3, cada VLM aberto seguiu o mesmo esquema de três etapas: tirar um LLM de texto treinado em milhões de textos, conectar um codificador de vídeo, re-minimizar a parte de ligação. Essa prática é eficaz, mas gerará uma dívida de alinhamento: o LLM de texto já vai usar todo o orçamento de treinamento em texto puro, não entendeu o visual.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，训练语料混合器）
**Prerequisites:** 阶段 12 · 05、阶段 12 · 07（方案）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 解释事后 VLM 训练为何积累对齐债务,引用三种可测症状: catastrophe性遗忘、回答漂移、视觉文本不一致──
- 描述 InternVL3 原生预训语料混合,以及文本: 交错: 描述比例的重要性──
- Comparar a posição visual de Qwen2-VL com a M-RoPE.
- Exposição: R.A.M.E.S.

## 问题(O problema)

O processo de formação de VLM é um programa de formação em LVA, BLIP-2, Qwen-VL, Idefics, que recebem um LLM já treinado, Llama, Vicuna, Qwen, Mistral, re-apresentar a sua formação.

1. 结 LLM + 结视觉编码器 + 可训练投影机,在描述对上训练对齐嵌入的中文版
2. 解 LLM,在指令数据(LLaVA-Instruct、ShareGPT4V) 上训练──
3. A tarefa escolhida é determinada.

Três sintomas de dívida em geral:

- 灾难性遗忘 (Catastrophic forgetting) 事后 VLM 遗忘纯文体技能──GSM8K 分数下降 5-10 个百分点,Hellaswag 分数下降,纯文本智能体退化──
- 回答漂移(Answer drift) ―― O mesmo problema visual alterar um pouco a linguagem, já obtido uma resposta diferente―
- 视觉文本不一致 (Visual-text inconsistency)  VLM 能正确描述图像,随后回答问题却与自己的描述矛盾──视觉词元不像文本那样参与 LLM 内部一致性检查──

Os sintomas são bem documentados. MM1.5 § 4 foi quantificado, LLaVA-OneVision 消融 também sugere.

## 概念(O conceito)

### 原生多模态预训练(pré-treinamento multimodal nativo)

InternVL3 Desde o zero, o material de treinamento desde o primeiro passo é o modo original.

- 40% 纯文本数据(FineWeb、Proof-Pile-2 etc)
- 35% 交错图文数据(OBELICS、MMC4 风格)
- 20% 配对图像描述数据
- 5% 视频文本数据

视觉词元、文本词元和跨模态交互 从第一梯度步骤起就参与同损失──没有对齐预训练,没有投影机结阶段,也没有需要恢复的灾难性遗忘──

O modelo base adota um treino de fase única, depois realiza instruções de modificação, mas o modelo base já vai ver o visual como um primeiro input e não pode entender.

### V2PE:可变视觉位置编码(V2PE (codificação de posição visual variável))

Qwen2-VL de M-RoPE utiliza fixação de eixos. Introdução V2PE: posição codificada em termos de tipo de texto, imagem, vídeo) mudança, e tem um acréscimo de aprendizagem.

- 文本词元使用一维位置 (文本索引)
- 图像块使用二维位置(行、列) 』
- 视频使用三维位置(时间、行、列)

Os três participantes compartilham o mesmo número base de frequência de RoPE, mas a distribuição de dimensões ocultas de cada segmento é um parâmetro apropriado, e não uma divisão fixa.

O V2PE é um vídeo com base em dados de vídeo, com um volume de vídeo igual ao M-RoPE.

### 视觉分辨率路由器(Routeiro de resolução visual, ViR)

Esta é uma implementação de otimização. Não todas as imagens precisam de codificação em resolução completa.

路由分三档:低分辨率(256 词元) 中等(576) 、高分辨率(2048+) ・・・ 60% do volume de produção utilizou pesquisas de baixo ou médio nível já é suficiente。

### 视觉语言解部署(Desployment Dissociated Vision-Language, DVD)

服务大型VLM 时,视觉编码器每张图像运行一次,LLM 则为每输出词元自归运行.

Para o modelo de 8B + 400M, a capacidade de transmissão de um único ponto de DVD é aproximadamente duas vezes maior do que a de uma mesma instalação.

### 单阶段与多阶段质量(Qualidade de fase única versus qualidade de várias fases)

InternVL3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

Para a hipoteca de dívida pode ser medida: por unidade de aumento de nível de visão, InternVL3-8B                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

### InternVL3.5 e InternVL-U

InternVL3.5(2025 年 8 月) ampliar este esquema.

InternVL-U(2026) 加入统一生成:在同一骨干网络之上通过MMDiT 输出头生成图像──U代表理解 + 生成(U代表理解 + 生成) ,追求Transfusion 式统一模型(第 12.13 课)──同一原生预训骨干网络支持理解头与生成头──

### Origins de pré-treinamento (em inglês)

O treinamento de vida não é gratuito:

- 計算── 零訓練新VLM的成本與訓練文本 LLM 相似,需要数百万GPU 小時── 事後适配重复使用既有LLM 权重,节省大部分成本──
- Número de dados:: 141.000 文档, MMC4 571.000 文本则已达到15T 词元.
- 基础 LLM 复用──原生预训练放弃后直接替换新 LLM的选项──事后方式只需重新训练适配器,就能将 Llama-3.1 换成 Llama-4──

O InternVL3 julgou que a dívida em conjunto é mais cara do que a perda de repetição.

```figure
l5-native-pretrain
```

## 实际应用(Use It)

`code/main.py`É um treinamento de linguagem e mistura de linguagem.

- 接收目标语料比例 ((文本%、交错%、描述%、视频%), calcular o número de etapas pré-espectadas de cada tipo de modelo.
- Para um lote de consultas, a distribuição: 50% 低细节、30% 中等、20% 高细节), report average词元数──
- DvD 吞吐量估算 DvD 吞吐量估算 DvD 吞吐量估算
- Equação de resultados e resultados de um estudo de resultados de uma avaliação de resultados.

## 交付成果(Enviá-lo)

本课交付 `outputs/skill-native-vs-posthoc-auditor.md` dar um plano de treinamento VLM, que deve ser avaliado para selecionar o modo de vida ou de vida, marcar o risco de dívida, e recomendar a proporção de material.

## 练习(Exercícios)

1. Estimação de diferença de quantidade de cálculo entre InternVL3-8B (prato-vida) e LLaVA-OneVision-7B (eventual adaptação)

2. InternVL3  relatório 40% 文本 / 35% 交错 / 20% 描述 / 5% 视频──若目标任务以视频为主,提出新比例,并论证为何基础模型仍需要大量文本和描述数据──

3. 阅读MM1.5 第4节关于遗忘的内容――说出后训退化最大具体基准,退化幅度是多少?

4. A ViR irá encoder 60% do tráfego de rotação a baixa resolução. Quais são as consultas que serão encadas erroneamente, ou seja, que necessitam de alta resolução para enviar a baixa resolução?

5. O DVD vai dividir a visão com o LLM em diferentes GPUs.

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 原生多模态预训练（Native multimodal pretraining） | “一起从零训练” | 文本 + 图像 + 视频词元从第 1 步起参与损失，而非事后添加 |
| 对齐债务（Alignment debt） | “事后代价” | 向冻结 LLM 添加视觉导致的、可测量的文本技能与回答一致性退化 |
| V2PE | “可变视觉位置编码” | 按模态学习位置编码分配，是 InternVL3 对 M-RoPE 的后继方案 |
| ViR | “分辨率路由器” | 编码前逐查询选择最低所需分辨率的小分类器，节省推理词元 |
| DvD | “解耦部署” | 视觉编码器在一个 GPU，LLM 在另一个，通过流交接；大型 VLM 吞吐量翻倍 |
| InternVL-U | “统一理解 + 生成” | 2026 年后续模型，为原生预训练骨干网络增加图像生成头 |
| 交错语料（Interleaved corpus） | “OBELICS / MMC4” | 按自然阅读顺序包含文本和图像的文档，是原生预训练原料 |

## 延伸阅读(Ler mais)

- [Chen 等人：InternVL 1（arXiv:2312.14238）](https://arxiv.org/abs/2312.14238)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
- [InternVL3.5（arXiv:2508.18265）](https://arxiv.org/abs/2508.18265)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Zhang 等人：MM1.5（arXiv:2409.20566）](https://arxiv.org/abs/2409.20566)
