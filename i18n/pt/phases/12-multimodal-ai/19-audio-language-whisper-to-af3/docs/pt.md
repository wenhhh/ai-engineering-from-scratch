# 音频语言模型: from Whisper to Audio Flamingo 3 的演进(Modelos de Áudio-Languagem: o Whisper to Audio Flamingo 3 Arc)

> Whisper(Radford 等人,2022 12 月) resolveu a identificação de idiomas: 680k 小时弱监督多语种语音、 um simples codificador-descodificador transformador, bem como um para fazer isso depois de cada vez automático de identificação de idiomas(ASR) publicar deve citar seu básico.

**Type:** Build
**Languages:** Python（标准库，对数梅尔频谱图 + 音频 Q-former 骨架）, TypeScript
**Prerequisites:** 阶段 6（语音与音频），阶段 12 · 03（Q-Former）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- Desde a forma de onda calculada para a frequência de frequência:加窗、快速里叶变换(FFT)、波器组、对数变换──
- Compare os tipos de código de código: Whisper 编码器、BEATs、AF-Whisper 混合编码器──说明各自何时占优──
- 构建音频 Q-former:N 个可学习查询对频谱图图像块执行交叉注意力──
- 解释级联式(先 Whisper 后 LLM)与端到端音频大语言模型(LLM) treinamento:

## 问题(O problema)

O Whisper resolveu o reconhecimento do som. O OCR já é uma capacidade geral. Mas essa capacidade geral não pode ser utilizada para a gravação. Se o modelo não consegue entender o tempo, a conversa, a música, a estrutura e o ambiente, só a gravação pode suportar a função do produto.

Há três rotas claras:

1. 级联:Whisper 转录,LLM 对转录文本推理──适用于纯语音场景──不适用于音乐、环境音频、多说话人重叠和情绪── não é aplicável à música、 ambiente音频、多说话人重叠和情绪── não é aplicável a música、 ambiente

2. 端到端音频 LLM:音频编码器将音频词元直接输入 LLM,跳过转录──保留声学信息(情绪、说话人、环境)──需要新的训练数据──

3. 混合:音频编码器 + 既能转录又能推理的文本解码器──Qwen-Audio 和 Audio Flamingo 选择这条路线──

## 概念(O conceito)

### Para Número de Mel Frequência (图:输入特征)

Cada um dos editores de rádio começa com uma característica:

1. Gravidade: 16 kHz
2. Usando 25ms  windo 、10ms   移执行短时里叶变化──
3. 取 FFT 结果的幅值──
4. 应用梅尔波器组 (normalmente em 0-8000 Hz para 80 波器 de distribuição de números), mapeado até a frequência de percepção.
5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $(\log(1 + x))$处理动态范围──

Resultado: formação por (T, 80) de um grupo de duas dimensões, T por tempo  número── para  taxa de 100 Hz de 30 segundos, formação por (3000, 80)──

### Whisper 编码器(O codificador do Whisper)

Whisper 编码器 é um transversal de 12 níveis ViT, que irá ser usado para processar o tempo em uma sequência de tempo.

Para ASR, o Whisper 解码器 é um câmbio de atenção de câmbio, para que o codificador saia para a condição de gerar um texto.

对于音频语言模型(ALM,即音频 LLM),需要将编码器输出作为另一个LLM的输入──模式为:结  sussurro 编码器,训练 Q-former,LLM 结或微调──

### BEATs 与音频专用编码器(BEATs e codificadores de áudio específicos)

O sussurro é treinado em dados baseados em voz, por isso é mais fraco para música e ambiente.

BEATs(Chen 等人,2022) é um aparelho de auto-supervisão de mudança de som em AudioSet.

AF-Whisper(Audio Flamingo 3 编码器): desde Whisper-large-v3 编码器起步, em语音、声音和音乐继续联合训练, de modo que um único编码器就能同时承载语言信号和声学信号──Sistema mais antigo como SALMONN 则通过拼音Whisper和BEATs特征获得相同覆盖范围──

### 音频 Q-former(Audio Q-former)

Com a visão do BLIP-2 Q-former 模式相同── um número fixo de perguntas que podem ser aprendidas (normalmente 32 ou 64) para um editador de áudio emitir  executar um intercâmbio de atenção── as perguntas mudam para um LLM.

訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齐阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練對齊阶段: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 解 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練: 訓練:                                         

### 演进: SALMONN、Qwen-Audio、AF3(O arco  SALMONN, Qwen-Audio, AF3)

SALMONN(Tang 等人,2023):Susper + BEATs + Q-former + LLaMA。首个具備较强推理能力的开放音频 LLM。MMAU 基准综合分数约为0.55。

Qwen-Audio(Chu 等人,2023): Arquitetura similar, em mais rico de dados, treinamento, para várias rotas de diálogo调优──MMAU 约为0.60──

LTU,即听、思考、理解(Listen, Think, Understand, Gong 等人,2023): use apparently guess data,侧重音频片段上的思维链──规模更小,但更专注──

Audio Flamingo 3(Goel 等人,2025 年 7 月): 当前开放模型最佳水平──7B LLM 骨干网络──Qwen2.5-7B)、基于Whisper-large-v3 构建的AF-Whisper 音频编码器、接入 LLM 的小型适配器层,在1M+ 音频-文本指令对上训练──MMAU为0.72,在部分子任务上匹敌专有前沿模型──

AF3 também introduziu a linha de pensamento de frequência: o modelo pode ser escolhido em resposta final antes de sair de um pensamento.

### 级联与端到端(Cascado vs end-to-end)

级联流水线:

1. Whisper 将音频转录为文本.
2. Mestrado em Literatura.

                                                                                                                                                                                                                                                              
-  Esta canção é que é emoção?  Emoção existe no som, e não no texto.
- Quem está falando, Alice ou Bob?
- A explosão aconteceu em segundos?
-  É verdade ou é produção de som? Profundidade de falsificação de teste requer características sonoras

端到端保留声学信号──Qwen-Audio 和 AF3 原生处理音乐、环境和情绪──

### 2026 年生产配方 (receita de produção de 2026)

对于新音频理解产品:

- Se o objetivo é a transcrição, não envolve música e emoção, uso de nível de ligação.
- Se se trata de música, emoção, fala ou complexidade de áudio, use AF3 / Qwen-Audio 系列──

级联更便宜,更简单,更简单,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更强,更简,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,更简单,

### MMAU:音频推理基准(MMAU  o critério de referência de raciocínio de áudio)

MMAU(massiva multimodal audio compreensão) é a base de avaliação de áudio para 2024-2025.

- 10.000 音频-文本问答对,覆盖语音、音乐和环境声音──
- 覆盖分类、时间推理、因果推理和开放式问答──
- 测试级联流水线系统性遗漏的内容──

开放模型最佳水平(AF3) é de 0,72;专有前沿模型约为 0,78(Gemini 2.5 Pro、Claude Opus 4.7)。差距小于 VideoMME 的开放与闭源差距,说明音频 LLM 正在成熟──

```figure
audio-text-ctc
```

## 动手使用(Use It)

`code/main.py`- Não .

- Usar padrões para realizar o número de ondas de onda.
- 音频 Q-former 骨架:给定编码器输出,计算 Q、K、V、注意力,并输出 N 个词元。
- Em tarefas simplificadas, comparação entre os níveis de ligação e os de terminação.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-audio-llm-pipeline-picker.md`◊ dado um determinado volume de trabalho ([[transcord]] ]] , [[marca musical]] ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] , ]] ,

## 练习(Exercícios)

1. 計算 30 秒片段在 16kHz、25ms 窗口、10ms 移、80 个梅尔频带下对数梅尔频谱图维度──改为48kHz 后如何变化?

2. Por que o Whisper em música apresenta-se menos? BEATs  Capturou quais características de Whisper  Não Capturou?

3. 音频 Q-former Usar 64 consultas e 32 consultas Comparado: tarefa complexa até que ponto, 64 talentos vale? 32 em que tarefas economizar cálculos?

4. 阅读AF3 第4节关于按需思考的内容――propose três tarefas de rádio que podem mais beneficiar a linha de pensamento――

5. Utilize AF3 de saída para realizar menor fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala fala

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 对数梅尔频谱图（Log-Mel spectrogram） | “梅尔特征” | 经过梅尔滤波器组后，包含对数幅值的二维（时间、频率）数组 |
| 音频 Q-former（Audio Q-former） | “音频 Perceiver” | 将音频编码器输出转换为送入 LLM 的定长查询的交叉注意力瓶颈 |
| 级联（Cascaded） | “先 ASR 后 LLM” | Whisper 转录、文本 LLM 推理的流水线；丢失声学信息 |
| 端到端（End-to-end） | “音频 LLM” | 音频特征通过 Q-former 直接进入 LLM；保留声学信号 |
| BEATs | “AudioSet 音频编码器” | 在 AudioSet 上训练的自监督学习（SSL）变换器；擅长音乐和环境声音 |
| MMAU | “音频推理基准” | 覆盖语音、音乐、环境的 10k 问答对；2024 年评估标准 |
| 按需思考（On-demand thinking） | “音频思维链（CoT）” | 模型可选择在最终答案前输出推理词元，将准确率提高 3-5 分 |

## 延伸阅读(Ler mais)

- [Radford 等人：Whisper（arXiv:2212.04356）](https://arxiv.org/abs/2212.04356)
- [Chu 等人：Qwen-Audio（arXiv:2311.07919）](https://arxiv.org/abs/2311.07919)
- [Goel 等人：Audio Flamingo 3（arXiv:2507.08128）](https://arxiv.org/abs/2507.08128)
- [Tang 等人：SALMONN（arXiv:2310.13289）](https://arxiv.org/abs/2310.13289)
- [Gong 等人：LTU（arXiv:2305.10790）](https://arxiv.org/abs/2305.10790)
