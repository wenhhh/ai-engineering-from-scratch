# 语音智能体:Pipecat 与 LiveKit(Agentes de voz: Pipecat e LiveKit)

> 语音智能体 em 2026 ano se tornou uma importante classe de produção. Pipecat 提供 Python 式流水线(VAD → STT → LLM → TTS → 传输)  LiveKit Agents 通过 WebRTC 将 AI 模型连接到用户──高端技术的生产端到端延迟目标为450600 毫秒──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 描述 Pipecat 的式流水线:DOWNSTREAM(源到汇) 和 UPSTREAM(控制)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- 解释 LiveKit Agents'两种语音智能体类, bem como suas respectivas aplicações.
- 概述 2026                                                                                                                                                                                                                                                             

## 问题(O problema)

语音智能体 não é um ciclo de texto adicionado a um TTS──延迟预算苛刻(约600 毫秒),音频默认以不完整片段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等── você pode construir式流水线(Pipecat), também pode confiar na plataforma(LiveKit)。

## 概念(O conceito)

### Pipecat (pipecat-ai)

- Python 式流水线框架──
- `Frame`→ `FrameProcessor`链。
- ∆ Dois direcções de circulação:
  - **DOWNSTREAM（下游）**:源 → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**• • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •
- `PipelineTask`通過事件(`on_pipeline_started`- Não.`on_pipeline_finished`- Não.`on_idle_timeout`) e para uso de indicadores, rastreamento, ciclo de vida de gestão de observadores do RTVI.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:Diário、LiveKit、SmallWebRTCTransport、FastAPI WebSocket、WhatsApp。

Pipecat Fluxes 增加结构化对话(状态机) ――Pipecat Cloud 是托管运行时――

### Agentes de LiveKit (Agentes de LiveKit)

-  através do WebRTC  AI 模型  conectado ao usuário
- 关键概念:`Agent`- Não.`AgentSession`- Não.`entrypoint`- Não.`AgentServer`- Não.
- 两种语音 inteligência
  - **MultimodalAgent**Por meio de OpenAI Realtime ou similar serviços de tratamento direto de áudio.
  - **VoicePipelineAgent**:STT → LLM → TTS 级联, fornecer um controle de nível de texto
- 通過Transformer 模型进行语义轮次检测(Detecção de virada semântica)。
- Origem: MCP
- 通過SIP 接入电话──
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### 商业平台(Plattforms comerciais)

Vapi(optimização de alta tecnologia de alta velocidade  cerca de 450600 毫秒) e Retell(180 vezes teste de conversa de final a final atrasado de cerca de 600 毫秒) construído sobre esses componentes.

### 模式的失效点 ((onde este padrão vai mal)

- **没有处理插话打断（No barge-in handling）。**O usuário rompe, o inteligente continua a dizer.
- **忽略 STT 置信度（STT confidence ignored）。**O que é necessário para que o processo de transcrição seja concluído com a sua própria confiança, é que o processo de transcrição seja concluído com a sua própria confiança.
- **TTS 句中截断（TTS mid-sentence cutoff）。**Quando o fluxo de água está no meio do discurso, deve notificar o TTS ou cortar o som.
- **忽略延迟预算（Latency budget ignored）。**Cada componente aumenta 50200 毫秒── entrega pre应计算整条链的总延迟──

### 2026 年典型延迟 (Típicas latências de 2026)

- 语音活动检测(VAD) 2060 毫秒
- 语音转文本(STT) porção resultado: 100250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS) 首段音频:100200 毫秒
- 传输往返时间(RTT) 3080 毫秒

O sistema de sistemas de controlo de dados é um sistema de controlo de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de

```figure
voice-pipeline
```

## 动手实现(Construir)

`code/main.py`É uma experiência fluida por água, contendo:

- `Frame`类型(áudio、transcrição、texto、tts_áudio、controle)
- - Não .`process(frame)`de `Processor`- Não.
- By脚本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输──
- Usado para mostrar o que é o UPSTREAM 取消──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 traça demonstração do fluxo de dados normal, bem como o processo de eliminação de dados no meio do discurso.

## 实际应用(Use It)

- **Pipecat**O sistema de processamento é um sistema de processamento de dados com base em Python.
- **LiveKit Agents**A rede de telecomunicações e telecomunicações da WebRTC
- **Vapi / Retell**Não há WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**O que é um agente multimodal?

## 交付成果(Enviá-lo)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架,包含 VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## 练习(Exercícios)

1. Para experimentar o fluxo de água adicionar observador de indicadores, estatisticas de cada fase por segundo.
2. 实现按置信度把关的STT: inferior ao 值时请求                                                                                                                                                                                                                                                     
3. 添语义轮次检测: adoptar simples regras, se transcriver em 结尾,就结束轮次──
4. 阅读 Pipecat's传输文档――将标准库传输替换为SmallWebRTCTransport 配置──
5. Para a mesma pesquisa OpenAI em tempo real e STT+LLM+TTS 级联──controle de nível de texto, quanto atraso custo trazer?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 帧（Frame） | “事件” | 流水线中带类型的数据单元，包括音频、转写、文本和控制 |
| 处理器（Processor） | “流水线阶段” | 具有 process(frame) 的处理程序 |
| DOWNSTREAM | “正向流” | 从源到汇：音频输入，语音输出 |
| UPSTREAM | “反馈流” | 控制：取消、指标、插话打断 |
| VAD | “语音活动检测（Voice activity detection）” | 检测用户何时在说话 |
| 语义轮次检测（Semantic turn detection） | “智能判断轮次结束” | 由模型决定用户是否已说完 |
| MultimodalAgent | “直接音频智能体” | 音频输入、音频输出，中间没有文本 |
| VoicePipelineAgent | “级联智能体” | STT + LLM + TTS，提供文本层面的控制 |

## 延伸阅读(Ler mais)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction)Transmissão de dados
- [LiveKit Agents 文档](https://docs.livekit.io/agents/)WebRTC e componentes básicos do idioma
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/)O que é o "Total"
