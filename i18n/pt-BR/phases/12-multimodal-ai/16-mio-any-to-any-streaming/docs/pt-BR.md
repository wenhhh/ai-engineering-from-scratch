# MIO e qualquer modelo multimodal de streaming (MIO e qualquer modelo multimodal de streaming)

> GPT-4o lançou uma maioria de modelos abertos que não podem ser reproduzidos: capaz de ouvir idiomas, ver vídeos e em prática abrir respostas para os seres inteligentes. Até o final de 2024, a resposta do ecossistema aberto é MIO ((Wang 等人,2024 9 月) ⋅ MIO irá treinar um transformador de causalidade em uma sequência de trocas de texto, imagens, idiomas e músicas, e apoiar um modelo de transformação de causalidade, gerando qualquer modelo. Qualquer modelo pode gerar qualquer modelo.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，四模态词元分配器 + 流式解码循环）
**Prerequisites:** 阶段 12 · 11（Chameleon），阶段 6（语音与音频）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- design a capacidade de um texto, imagem, voz e música palavras e não ocorrer conflitos de expressão comum
- Comparar SEED-Tokenizer (图像) e SpeechTokenizer (TalkTokenizer)
- Explicar a construção gradual de um curso de quatro fases de capacidade de transmissão de qualquer modelo.
- 列出三种开放的任意模态互转配方及其主要权衡:MIO、AnyGPT、Unified-IO 2──

## 问题(O problema)

宣称构建统一多模态模型很容易,要大规模实现却很难. Até 2024, a maioria dos modelos de transformação de modo arbitrário ainda adota fluid水线:视觉模型 → 文本表示 → 语音模型 → 音频── cada vez que o sistema é aberto, a cada vez que o sistema é aberto, o sistema é aberto.

工程挑战包括:

- Cada modelo deve ter um aparelho de expressão, sua compressão deve manter informações suficientes para apoiar a reconstrução, e a taxa de transformação capaz de processar a expressão deve ser gerada.
- Uma palavra-chave deve ser distribuída para o texto.
- 訓練資料必須覆蓋所有输入输出组合 (→ 文本→图像、图像→语音、语音→图像等),否则模型必須自行组合能力──
- 推理必须足够快地流式输出词元,以满足对话延迟要求(首音频字节时间 <500ms) ⋅

## 概念(O conceito)

### Quatro tokenizadores para quatro modalidades)

MIO さんの分词器:

- 文本:标准字节对编码(BPE),词表约 32000──
- 图像:SEED-Tokenizer(2023), um tipo de separador de imagens, com 8192 个码本条目, cada imagem gerando 32 个词元──
- 语音:SpeechTokenizer 残差 VQ(2023),将 16kHz 波形编码为 8 个分层码本;第一层表示粗粒度内容,后层补充律和说话人身份──MIO 保留内容层加上前三音色层,每层 1024 编码,共 4096 语音 ID──
- 音乐: similar similar残差 VQ(Meta 的 MusicGen / Encodec 系列),4-8 个码本──MIO 本身并未附带音乐分词器(sa quarta forma é vídeo, em forma de através de imagens分词器);

Cada um dos modelos produz um número total de palavras.

```
text:   0..31999
image:  32000..40191  （8192 个图像词元）
speech: 40192..44287  （4 个码本 x 1024 个语音词元）
music:  44288..52479  （8192 个音乐词元，玩具示例的扩展）
sep:    52480..52485  （<image>, <speech>, <music>, </...>）
```

总计:约52k 词表──输入嵌入和输出投影覆盖整个词表──

### 流式解码(Décodificação de transmissão)

语音生成使用残差 VQ──变换器预测基础层(第 0 层)语音词元;并行解码的残差量化器预测后续层── cada 零 层词元大约对应 16kHz 下的 50ms 音频──

流式处理模式:

1. Usuário em uso em uma rede de conversas em tempo real
2. MIO 在词元到达时处理它们 (MIO 在词元到达时处理它们)
3. 输出词元生成后立即流式传出;并行语音解码器以约50-150ms 延迟将其转换为音频采样──
4. 首音频字节时间:MIO 论文未报告具体延迟数值──下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──

Mini-Omni(arXiv:2408.16725)、GLM-4-Voice(arXiv:2412.02612) e Moshi(arXiv:2410.00037) é um modelo de linguagem em formato de linguagem em formato de formato complemento.

### 四阶段课程 (quatro etapas do currículo)

Programa de treinamento do MIO:

1. 阶段 1:对齐――使用大规模模态配对语料:文本图像、文本语音、文本音乐―― cada tipo de配对 utiliza seus próprios词元词表分段――训练共享词表――
2. 阶段 2:交错──使用多模态交错文档(带图像和视频的博客、带转录文本的播客等)  Treinamento 跨模态上下文能力──
3. 阶段 3:语音增强──增加音频数据, melhorar a qualidade do som, ao mesmo tempo não perder a capacidade de texto──
4. 阶段 4:监督微调(SFT) ――跨模态指令微调:视觉问答、图像描述、旁白、语音到语音对话。

缺少某阶段会削弱特定能力:跳过阶段 2,模型会失去跨模态上下文能力;跳过阶段 3,语音质量就差──

### 视觉思维链 (Cadeia de pensamento visual)

MIO introduziu a visual thinking chain:模型输出中间图像词元, como um passo de raciocínio.

1.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `<image>`词元, 染场景(来自输入图像或草图)
2. 输出分析草图的文本──
3. 输出最终答案──

O quadro central do texto é um quadro de um projecto.

### 任意模态互转的竞争方案(Concurrentes em qualquer-para-qualquer)

- QualquerGPT(arXiv:2402.12226): 4 种模态(文本、图像、语音、音乐), design相似──
- Unified-IO 2(arXiv:2312.17172): aumentar o visual movimentos
- NExT-GPT(arXiv:2309.05519):LLM + 模态专属扩散解码器──不是单模型方案──
- CoDi(arXiv:2305.11846):可组合扩散, através da partilha de potenciais expressões para realizar qualquer modo de transformação.

MIO é o mais próximo de qualquer forma de transformação de palavras puras.

### 延迟预算 (orçamento de atrasos)

Para os produtos de diálogo, é importante que cada componente seja atrasado:

- 麦风到音频词元: cerca de 50ms。
- 预填充(音频词元 + 历史):8B 模型上约100ms。
- 首个输出词元: cerca de 50ms。
- 并行残差 VQ + 语音解码器: cerca de 100-150ms。

总首音频字节时间:最低约300ms──GPT-4o 宣称约250ms──Moshi 宣称160ms──MIO 与 AnyGPT 均未公布实测数值,因此请将该预算视为估算,而不是基准测试结果──

### Por que qualquer modo de inter-transformação ainda é difícil (por que qualquer-para-algo fica difícil)

Até 2026, o modelo de intercâmbio de modo arbitrário aberto permanece em duas dimensões, atrás do modelo de fonte fechada:

- 语音质量──残差 VQ 分词器有损;相比 ElevenLabs 级别的声音,对话语音听起来像机器──
- 跨模态推理──让模型把你看到的东西唱出来,它的失败率仍然高于纯视觉任务──

Estes ainda são problemas de investigação abertos.

```figure
any-to-any-stream
```

## 动手使用(Use It)

`code/main.py`- Não .

- 定义四模态词表分配并印。
- 通过分词器路由器处理一组多模态输入(文本、图像、音频片段、音乐)
- 模拟文本转语响应的流式解码,并统计延迟──
- 根据编码器、预填充和码器延迟计算预期首音频字节时间──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-any-to-any-pipeline-auditor.md` fornecer um modelo de diálogo, um modelo de produção, um modelo de produção, um objetivo de atraso,

## 练习(Exercícios)

1. Seu produto aceita a entrada de voz e retorna a saída de voz. O objetivo do orçamento de atraso é o que?

2. SpeechTokenizer 残差 VQ 使用 8 个码本。说明为什么必须并行解码残差层(而不是串行),以及能节省多少延迟。

3. 词表包含 32k 文本 + 8k 图像 + 4k 语音──再加入 8k 音乐和约10个分隔符──当隐藏维度为4096 时,嵌矩阵的参数开销是多少?

4. 视觉思维链会输出中间图像── quais problemas serão beneficiados? quais problemas serão prejudicados por palavras extras?

5. 阅读 Moshi(arXiv:2410.00037)。 descrever sua 内心独白技术,并与MIO's视觉思维链比较──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任意模态互转（Any-to-any） | “多模态输入输出” | 单个模型能够沿任意方向接收并输出文本、图像、语音和音乐 |
| 残差向量量化（Residual-VQ） | “语音分词器栈” | 多码本词元化，每层添加信息；基础层表示内容，后续层表示韵律 |
| SEED-Tokenizer | “图像编码” | MIO 使用的离散图像分词器，具有 8192 个码本条目，每张图像 32 个词元 |
| 视觉思维链（Chain-of-visual-thought） | “视觉草稿纸” | 模型在最终回答前生成中间图像，作为推理步骤 |
| 首音频字节时间（Time-to-first-audio-byte） | “TTFAB” | 从用户语音到首个音频输出的延迟；对话体验要求 <500ms |
| 四阶段课程（Four-stage curriculum） | “训练配方” | 按顺序依次为对齐 -> 交错 -> 语音增强 -> SFT |

## 延伸阅读(Ler mais)

- [Wang 等人：MIO（arXiv:2409.17692）](https://arxiv.org/abs/2409.17692)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Lu 等人：Unified-IO 2（arXiv:2312.17172）](https://arxiv.org/abs/2312.17172)
- [Wu 等人：NExT-GPT（arXiv:2309.05519）](https://arxiv.org/abs/2309.05519)
- [Tang 等人：CoDi（arXiv:2305.11846）](https://arxiv.org/abs/2305.11846)
