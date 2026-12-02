# 综合实践 03:实时语音助手, de ASR até LLM 再到 TTS(Capstone 03  Assistente de voz em tempo real)

> 交互自然的语音智能体应有低于800ms的端到端延迟,知道你何时说完,支持插话打断(Barge-in),还能调用工具而不阻塞──Retell、Vapi、LiveKit Agents 和 Pipecat em 2026 todos atingir este nível── eles adotam a mesma estrutura:流式自动语音识别(Automatic Speech Recognition,ASR)、轮检测器、流式大语言模型(LLM) 和流式文本转语音Text-to-Speech,TTS), através de WebRTC 连接, cada salto tem um orçamento rigoroso de atraso──construir um,测字错误率Word Error Rate,WER)、平均意见分分(Mean Score Opinion,MOS) 截断率,并丢包运行率──

**Type:** Capstone
**Languages:** Python (agent + pipeline), TypeScript (web client, scheduler scaffold)
**Prerequisites:** 阶段 6（语音与音频）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P6 · P7 · P11 · P13 · P14 · P17
**Time:** 30 小时

## 问题(Problema)

语音是 20252026年发展最快的AI用户体验类别,技术门每季都在下降──OpenAI Realtime API、Gemini 2.5 Live、Cartesia Sonic-2、ElevenLabs Flash v3、LiveKit Agents 1.0 和 Pipecat 0.0.70,都让低于800ms 的首次音频输出触手可及──标准不仅延迟,更是交互表现:不打断用户,不被意外断断,能从句中断断恢复,在对话中调用工具而不阻音频,并适应动移动网络──

串接三个 REST 调用不能做到──架构必须端到端流水线式流处理──动手实现后,失效模式会显现:为电话音频调校的VAD 被背景电视触发,轮次检测器等待永远不来标点,TTS 输出前缓冲 400ms──本综合实践要求在负载下一次修复,并发布延迟与质量报告──

## 概念(Concept)

A linha de água tem cinco fases:**音频输入（Audio In）**, proveniente do WebRTC do navegador ou da rede pública de telefonia pública (PSTN);**ASR**,Depgram Nova-3 ou mais rápido-murmurmura 流式输出部分转写;**轮次检测（Turn Detection）**,语音活动检测(Voice Activity Detection,VAD) 配合读取部分转写、寻找结束线索的小型轮次检测模型;**LLM**, determinação de rotas de execução de imediato de saída de palavras;**TTS**, em primeiro LLM 词元后约200ms内输出流式音频──

Há três questões que atravessam todo o caminho.**插话打断：**智能体说话时用户开始说话, TTS 取消, ASR 立即接管──**工具使用：**Para o discurso, a função de tempo, dia e outros elementos devem ser usados em um caminho próximo, sem obstruir a frequência de som; quando a demora excede 300ms, o corpo inteligente primeiro saiu confirmando a frase, como:**背压（Backpressure）：**丢包时暂存部分转写, VAD 提高语音门限,智能体避免在未确认消息上抢话──

验收标准是量化:在15 dB 信噪比 (SNR) 的 Hamming VAD基准上,WER 低于8%;100次实测通话的首次音频输出 p50 低于800ms;误截率低于3%;TTS MOS高于4.2;单台 g5.xlarge 支持50路并发;;

## Arquitetura

```
浏览器 / Twilio PSTN
        |
        v
   WebRTC / SIP 边缘接入
        |
        v
  LiveKit Agents 1.0（或 Pipecat 0.0.70）
        |
   +----+--------------+--------------+-----------------+
   |                   |              |                 |
   v                   v              v                 v
  ASR              VAD v5         轮次检测器        旁路通道
（Deepgram        （Silero）        （LiveKit）       工具
 Nova-3 /          语音门控         基于部分转写     （天气、
 Whisper-v3）      每 20ms          计算结束得分       日历）
   |                   |              |
   +--------+----------+--------------+
            v
        LLM（流式）
     GPT-4o-realtime / Gemini 2.5 Flash /
     级联 Claude Haiku 4.5
            |
            v
        流式 TTS
     Cartesia Sonic-2 / ElevenLabs Flash v3
            |
            v
     音频返回通话方
            |
            v
   OpenTelemetry 语音追踪 -> Langfuse
```

## 技术(Stack)

- 传输:LiveKit Agents 1.0(WebRTC)加 Twilio PSTN 网关;Pipecat 0.0.70 作为替代框架
- ASR:Deepgram Nova-3, flu式且首个部分转写低于300ms;或自托管快速语 Whisper-v3-turbo
- VAD:Silero VAD v5 + LiveKit 轮次检测器,后者是读取部分转写的小型变压器
- LLM: estreitamente integrado usando OpenAI GPT-4o em tempo real, também disponível Gemini 2.5 Flash Live, ou classe Claude Haiku 4.5,流式补全文并使用独立音频路径
- TTS:首字节延迟最低的Cartesia Sonic-2、ElevenLabs Flash v3, ou auto-administrado
- 工具:FastMCP 旁路通道,处理天气、日历、预订;工具超过300ms 时智能体预先输出填短语
- 可观测性:OpenTelemetry 语音跨度、支持音频回放的 Langfuse 语音追踪
- 部署:单台 g5.xlarge,24GB 显存,自托管 Whisper + Orpheus;

```figure
ce-voice-latency
```

## 动手实现(Construir)

1. **WebRTC 会话。**搭建LiveKit 房间和流式发送麦克风音频的网页客户端──服务端连接加入房间的智能体工作器──

2. **流式 ASR。**Para o PCM, o Deepgram Nova-3 é um sistema de transmissão de 20ms, que pode ser usado para transferir o Deepgram Nova-3, ou para o GPU.

3. **VAD 与轮次检测器。**Para o 流运行 Silero VAD v5──发生语音结束后事件,对最新部分转写触发LiveKit 轮次检测器──只有 VAD 判定静音 500ms 且结束得分 > 0.6,才确认轮次完成──

4. **LLM 流。**轮次完成后,将当前对话与最终转写送入 LLM 调用,流式输出词元──首个词元到达时交给TTS──

5. **TTS 流。**Cartesia Sonic-2 流式回归音频块──首块必须在首个LLM 词元后200ms内离开服务器──音频块发送到LiveKit 房间,客户端通过WebRTC 动缓冲区播放──

6. **插话打断。**TTS 播放时 VAD 检测到用户新语音,立即取消 TTS 流,丢弃剩余LLM 输出,重新启动 ASR──发布 `tts_canceled`Transcendência.

7. **工具旁路通道。**Quando o tempo de execução é de 300 ms, deixe o Mestrado em Matemática sair um pouco, e continue a sua tarefa como um envio de palavras.

8. **评估框架。**录制 100 次通话──计算对留出转写的 WER、误截断率(user says到句中时 TTS被取消)、首次音频输出 p50、TTS MOS(人工或 NISQA),以及动丢包测试,丢弃 3% 数据包──

9. **负载测试。**Usar a sintética de um telefone em uma única plataforma g5.xlarge  drive 50 路并发, medir a primeira saída de som durante o funcionamento contínuo p95──

## 实际应用(Use It)

```
caller: "what is the weather in tokyo tomorrow"
[asr  ] partial @280ms: "what is the"
[asr  ] partial @540ms: "what is the weather"
[turn ] completion score 0.82 at @820ms; commit
[llm  ] tool call emitted @880ms
[tool ] weather.tokyo tomorrow -> 68/52 partly cloudy @940ms
[llm  ] first token @990ms
[tts  ] first audio-out @1040ms: "Tokyo tomorrow will be partly cloudy..."
turn latency: 1040ms user-stop -> audio-out
```

## 交付成果(Enviá-lo)

交付物为 `outputs/skill-voice-agent.md` Em áreas como o apoio ao cliente, o desenvolvimento ou o autodefinição, a empresa construiu o LiveKit 智能体, que irá modificar os padrões de quantificação de ASR/VAD/LLM/TTS 流水线:

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 端到端延迟 | 100 次录制通话的首次音频输出 p50 低于 800ms |
| 20 | 话轮交替质量 | Hamming VAD 基准上的误截断率低于 3% |
| 20 | 工具使用正确性 | 对话中工具调用返回正确数据而不阻塞音频 |
| 20 | 丢包下的可靠性 | 注入 3% 丢包时的 WER 与话轮交替稳定性 |
| 15 | 评估框架完整性 | 公开配置下可复现的测量 |
| **100** | | |

## 练习(Exercícios)

1. Para a análise de um sistema de processamento de processamento de dados, a Deepgram Nova-3 é substituída por um sistema de processamento de dados de dados de g5.xlarge.

2. 添加打断仲裁策略: ferramenta调用期间用户插话,智能体应怎么做?

3. Fazer um teste de rotas resistentes, deixando o usuário parar durante muito tempo, ajustando o valor de VAD e completando o valor de pontuação, no mínimo, 900ms, e reduzindo o erro de corte.

4.  através de Twilio, o mesmo dispositivo inteligente será implantado na PSTN.

5. Por Japão, espanhol, etc. Não-inglês, idioma adição de atividades de fala. Comparar Silero VAD v5 com a linguagem especial de versão de micro-mudança.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 轮次检测（Turn Detection） | “话语结束” | 根据 VAD 静音和部分转写，判断用户是否说完的分类器 |
| 插话打断（Barge-in） | “中断处理” | VAD 检测到新用户语音时，取消播放中的 TTS |
| 首次音频输出（First-audio-out） | “延迟” | 从用户停止说话到首个音频包离开服务器的时间 |
| 语音活动检测（VAD） | “语音门控” | 将音频帧分类为语音或静音的模型；Silero VAD v5 是 2026 年默认选择 |
| 抖动缓冲区（Jitter Buffer） | “音频平滑” | 客户端短暂保存数据包以吸收网络波动的缓冲区 |
| 填充短语（Filler） | “确认词元” | 工具缓慢时，智能体为避免静默而说出的短语 |
| 平均意见分（MOS） | “平均主观评分” | 感知语音质量评分，NISQA 是自动代理指标 |

## 延伸阅读(Ler mais)

- [LiveKit Agents 1.0](https://github.com/livekit/agents): WebRTC 智能体参考框架
- [Pipecat](https://github.com/pipecat-ai/pipecat)O que é um sistema de inteligência inteligente?
- [OpenAI Realtime API](https://platform.openai.com/docs/guides/realtime):集成语音模型参考
- [Deepgram Nova-3 文档](https://developers.deepgram.com/docs):流式 ASR 参考
- [Silero VAD v5](https://github.com/snakers4/silero-vad):VAD 参考模型
- [Cartesia Sonic-2](https://docs.cartesia.ai):低延迟 TTS 参考
- [Retell AI 架构](https://docs.retellai.com): produção classe语音 arquitetura inteligente
- [Vapi.ai 生产技术栈](https://docs.vapi.ai): Outra espécie de referência de produção
