# 视频语言模型:时间词元与定位(Modelos de Vídeo-Languagem: Tokens Temporais e Grounding)

> 视频不是一叠照片──5 秒段包含因果顺序、动作动词和事件时刻,图像模型无法表达这些内容──Video-LLaMA(Zhang 等人,2023年6月) lançou o primeiro modelo de vídeo aberto com capacidade de ouvir videolâmpago.

**Type:** Build
**Languages:** Python（标准库，帧采样器 + 时间定位评估器）, TypeScript
**Prerequisites:** 阶段 12 · 08（LLaVA-OneVision）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 解释为什么时间位置编码可以独立于视觉编码器影响视频视觉语言模型 (VLM) 性能──
- A partir do ponto de vista do número de palavras por segundo e da taxa de precisão de localização, a comparação é média, a taxa de movimento e a taxa de eventos são impulsionados por uma análise.
- 描述每片段 Q-former(Video-LLaMA) 逐池化(Video-LLaVA) 和逐词元时间对齐 M-RoPE(Qwen2.5-VL) 的设计──
- 列出四个视频基准:VideoMME、TempCompass、EgoSchema、Video-MMMU──

## 问题(O problema)

30 FPS de 1 minuto de vídeo tem 1800 ──按每 196 视觉词元计算(224 分辨率的 ViT-B), com 352k 词元, superior a qualquer LLM de 2024 ──

Há três estratégias de redução:

1. Para a redução da produção, basear-se no conteúdo escolhido em 1 a 8 FPS).
2. Para cada bloco de imagem, a colheita é feita de forma forte (x3) ou de forma binária (x4)).
3. 通過 Q-former 压缩,将16 片段作为输入,输出64 个词元──

Cada tipo de peso é diferente.

时间位置编码是另一个维度:模型如何知道第5 在第6 之前?选项包括简单一维时间旋转位置编码(RoPE,Video-LLaMA) 、学习式时间嵌入(Video-LLaVA) 和时间对齐 M-RoPE(Qwen2.5-VL,完整三维) 👇

## 概念(O conceito)

### Video-LLaMA: 每片段 Q-former + 音频分支(Video-LLaMA: Q-former por clipe + ramo de áudio)

Video-LLaMA(2023) é o primeiro vídeo aberto LLM.

- E2 FPS 采样 16 片段(即 8 秒)
- 逐 ViT 特征 -> 在全部 16 上执行交叉注意力的视频 Q-former -> 32 个可学习查询 -> LLM。
- Não foi feito nenhum trabalho de forma a que a pessoa possa ser identificada.

优势:视听联合推理──弱点:片段长度固定,不支持任意时间定位──

### VideoChat e Video-LLaVA

VideoChat manteve a ideia de Video-LLaMA, mas eliminou o audio频并简化架构──Video-LLaVA(Lin 等人,2023)

两者都无法处理长视频, são 8-16 系统──

### Qwen2.5-VL e M-RoPE alinhados com o tempo)

Qwen2.5-VL guardou o M-RoPE do Qwen2-VL(多模态旋转位置嵌入,Multimodal Rotary Position Embedding),并将其时间轴与绝对时间对齐.

Diferença fundamental entre o tempo simples e o tempo embutidos:

- Utilize absolutamente tempo, não índice. O modelo que vê é em 4,2 segundos, não em 15 segundos.
- 按词元旋转,而非按片段──每个视觉词元根据自己的时间独立旋转──
- 兼容动态率──若这里按2 FPS、那里按4 FPS 采样,时间对齐 M-RoPE 原生支持这种不均间隔──

Time对齐 M-RoPE 支持猫在几秒跳起?                                                                                                                                                                                                                                                      

### 采样策略(estratégias de amostragem de quadro)

均采样:                                                                                                                                                                                                                                                            

动态率(Dynamic FPS): De acordo com a intensidade do movimento auto-adaptada de formação。光流或差选择高运动片段, realizar uma formação mais intensiva。Qwen2.5-VL este tipo de uso de formação。

事件驱动:运行轻量检测器,在动作发生处增加采样──VideoAgent 使用该方式──

关键 + 上下文: 在镜头边界及其相邻若干采样――用于电影类内容――

### 逐池化(Poulining por quadro)

Em 1 FPS  576 个词元计算,5 分钟片段 个词段  172.800 个词元── isso vai superar Qwen2.5-VL-72B  128k 上下文, portanto, é necessário primeiro reduzir 率 ou fazer um acúmulo para cada 词元──

3x3 双线性池化将每缩至64个词元 -> 5 分钟共 19,200个词元── é o ponto de correspondência da maioria das tarefas.

Para o espaço detalhes não são importantes, o corpo inteligente pode usar mais forte de acumulação.

### O que é o "video" (quatro vídeos)

- VideoMME: compreensão integral do vídeo, cobertura短、中、长视频。
- TempCompass: 细粒度时间推理, 之前 / 后问题──
- EgoSchema:长时域第一人称视频──
- Video-MMMU:多模态、多学科视频问题──

完整的视频 VLM 评估应覆盖四者──它们强调不同维度:TempCompass 专注顺序,EgoSchema 专注 3+ 分钟推理,VideoMME 跨越多种时长──

### 定位输出格式(Formados de saída de fundo)

时间定位的输出格式:

- Liberdade de texto: 猫大大約4秒跳起──易解析,但不精确──
-  Structured JSON:`{"event": "jump", "start": 4.1, "end": 4.3}`◊ Qwen2.5VL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- Baseado em palavras: especial `<time>4.1</time>`O modelo de vídeo parte do método de codificação do tempo em M-RoPE, em formato de texto ou JSON.

基于词元的格式对下游使用最准确──Qwen2.5-VL  JSON 输出格式可以直接解析──

### 2026 年最佳实践(2026 melhores práticas)

对于2026年的视频 VLM:

- 编码器:SigLIP 2 或原生分辨率 ViT, e LLM 中配合时间对齐 M-RoPE(Qwen2.5-VL) ⋅
- 采样:动态率(根据运动选择 1-4), definir o máximo 数上限──
- 逐池化:3x3 双线性──
- 输出:包含时间和事件字段的结构化 JSON。
- 基准:通用任务用 VideoMME + TempCompass;长时域用 EgoSchema。

```figure
video-temporal-patches
```

## 动手使用(Use It)

`code/main.py`包含:

-                                                                                                                                                                                                                                                               
-  simplificação de tempo de localização avaliador: dado a ocorrer no tempo T de  real marcas  eventos e modelos de saída, em capacidade diferença de avaliação de precisão taxas 
- Comparado com Video-LLaMA(16 ,Q-ex) 、Video-LLaVA(8 ,MLP) 、Qwen2.5-VL(动态率 + 时间对齐 M-RoPE) ⋅

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-video-vlm-frame-planner.md` dado um determinado vídeo tarefa ((monitoring]], movimentos de identificação, tempo de localização, resumo), ele vai escolher um tipo de amostragem, um fator de produção, um formato de saída e um nível de precisibilidade de previsão.

## 练习(Exercícios)

1. Para 3 minutos, a seleção é média ou está em movimento.

2.  Tempo em linha M-RoPE  especificamente aumentou quais simples tempos emplacamento de câmbio não pode fornecer capacidade?

3. 编写 VLM 可以学习输出时间定位 JSON 模式──包含错误情况──

4. 阅读 Video-LLaVA 第 3 节 Projeção pre对齐── Por que é melhor que separar treinamento de um editor de imagem e um editor de vídeo?

5. De acordo com o VideoMME  Ranking, até 2026, qual é a diferença entre o modelo mais forte aberto e o modelo mais forte compatível?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 时间定位（Temporal grounding） | “带时间定位的答案” | VLM 输出事件发生的具体时间戳范围 |
| 时间对齐 M-RoPE（Time-aligned M-RoPE） | “TMRoPE” | 时间轴跟随绝对时间戳的三维旋转位置编码；Qwen2.5-VL 将其用于视频，Qwen2.5-Omni 将其音视频形式命名为 TMRoPE |
| 动态帧率（Dynamic FPS） | “运动感知采样” | 高运动片段采更多帧，静态片段采更少帧 |
| 帧池化（Frame pooling） | “逐帧空间压缩” | 在进入 LLM 前，通过双线性插值减少每帧图像块 |
| 视频 Q-former（Video Q-former） | “片段压缩器” | 将 N 帧映射为 K 个可学习查询的交叉注意力瓶颈 |
| VideoMME | “视频基准” | 全面的短、中、长视频基准，包含 2500+ 个样本 |

## 延伸阅读(Ler mais)

- [Zhang 等人：Video-LLaMA（arXiv:2306.02858）](https://arxiv.org/abs/2306.02858)
- [Li 等人：VideoChat（arXiv:2305.06355）](https://arxiv.org/abs/2305.06355)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Qwen 团队：Qwen2.5-VL（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Lin 等人：VILA-1.5（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
