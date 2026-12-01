# 语音智能体:Pipecat y LiveKit(Agencias de voz: Pipecat y LiveKit)

> 语音智能体 en 2026 años se ha convertido en una importante clase de producción. Pipecat 提供 Python 式流水线(VAD → STT → LLM → TTS → 传输)  LiveKit Agents 通过 WebRTC将 AI 模型连接到用户──高端技术的生产端到端延迟目标为450600 毫秒──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述 Pipecat 的式流水线:DOWNSTREAM(源到汇) y UPSTREAM(控制)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- 解释LiveKit Agents' dos clases de lenguaje inteligente, así como su propia aplicación.
- 概述 Producción tardía de 2026 años y su impacto en la selección de la estructura

## 问题(El problema)

语音智能体 no es un ciclo de texto que se une a un TTS. 延迟预算苛刻 (aproximadamente 600 milímetros), 音频默认以不完整片段流动, 轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等.

## 概念(El concepto)

### Pipecat (pipecat-ai)

- Python 式流水线框架──
- `Frame`¿ Qué es esto ?`FrameProcessor`链。
- ∆ Dos direcciones de movimiento:
  - **DOWNSTREAM（下游）**:源 → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**:反与控制, incluido取消、指标和插话打断 (Barge-in)
- `PipelineTask`通过事件(`on_pipeline_started`¿Qué es esto?`on_pipeline_finished`¿Qué es esto?`on_idle_timeout`) y para la utilización de los ciclos de vida de los observadores de RTVI en la gestión de los indicadores, rastreadores y seguidores.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:Diariamente,LiveKit,SmallWebRTCTransport,FastAPI,WebSocket,WhatsApp,

Pipecat Flujos 增加结构化对话(状态机) ――Pipecat Cloud 是托管运行时――

### Agentes de LiveKit (vivo/agentes)

- A través de WebRTC se conectará AI 模型 a los usuarios
- 关键概念:`Agent`¿Qué es esto?`AgentSession`¿Qué es esto?`entrypoint`¿Qué es esto?`AgentServer`¿Qué es eso?
- 两种语音 inteligentes:
  - **MultimodalAgent**Por medio de OpenAI en tiempo real o similar servicio de tratamiento directo de la voz.
  - **VoicePipelineAgent**El programa de estudios de la Universidad de Madrid, en el que se desarrollaban estudios de la Universidad de Madrid, se desarrolló en el año 2000.
- 通过 Transformer 模型进行语义轮次检测(Detección de giro semántico)。
- Origin生集成 MCP──
- 通过SIP 接入电话──
-                                                                                                                                                                                                                                                               

### 商业平台(Plataformas comerciales)

Vapi(optimización posterior de alta tecnología de 450600 毫秒) y Retell(180 veces de prueba de conversación de extremo a extremo tardío de aproximadamente 600 毫秒) construido sobre estos componentes.

### 模式的失效点 ((donde este patrón va mal)

- **没有处理插话打断（No barge-in handling）。**Usuario se rompe, el cuerpo inteligente continúa diciendo.
- **忽略 STT 置信度（STT confidence ignored）。**Se debe confirmar o confirmar en base a la confianza.
- **TTS 句中截断（TTS mid-sentence cutoff）。**Cuando el flujo de agua en el medio del discurso se elimina, debe notificar TTS o cortar el audio.
- **忽略延迟预算（Latency budget ignored）。**Cada componente aumenta 50200 毫秒── entrega pre应计算整条链的总延迟──

### 2026 年典型延迟 (tipo de latencias de 2026)

- 语音活动检测(VAD):2060 毫秒
- 语音转文本(STT) porción resultado: 100250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS) 首段音频:100200 毫秒
- 传输往返时间(RTT) 3080 毫秒

端到端 450 600 毫秒 pertenece al nivel de alto nivel; 800 1200 毫秒 es muy común; más de 1500 毫秒 hace que la gente sienta que el sistema se ha puesto en problemas.

```figure
voice-pipeline
```

## 动手实现(Construirlo)

`code/main.py`Es una línea de experimentación, que incluye:

- `Frame`类型(audio、transcripción、texto、tts_audio、control)
- 带 `process(frame)`de la `Processor`¿Qué pasa?
- Por el gui本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输──
- Usado para mostrar la interrupción de la corriente de corriente.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 tracking show normal de datos flujo, así como en el proceso de eliminación de la información en el medio del discurso de la interrupción de TTS.

## 实际应用(Use It)

- **Pipecat**El sistema de procesamiento de datos de Python es un sistema de procesamiento de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuyo de datos de datos de datos de datos de cuyo de cuyo de cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cuyo cu
- **LiveKit Agents**El programa de trabajo de la Comisión de Derechos Humanos (CIRD) se desarrolla en el marco de la aplicación de la Ley de Derechos Humanos (LRA).
- **Vapi / Retell**: no hay equipo WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**El número de personas que participan en el programa de trabajo de la empresa es de aproximadamente un millón de personas.

## 交付成果(Envío)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架,包含 VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## 练习(Ejercicios)

1. Para experimentar el flujo de agua, ¿dónde se acumula el retraso en cada etapa?
2. 实现按信度把关的STT: bajo 值时请求 ¿Puedo repetirlo otra vez?
3. 添语义轮次检测: adoptar simples reglas, si se transcribe en 结尾,就结束轮次。
4. 阅读 Pipecat's传输文档――将标准库传输替换为SmallWebRTCTransport 配置──
5. ¿Cuánto retraso de costes trae el control de la misma medición de consultas en tiempo real de OpenAI con STT+LLM+TTS 级联──nivel de texto?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction)式流水线、处理器、传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/): WebRTC y el componente básico del lenguaje
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/): pasado por la tarde
