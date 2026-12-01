# 语音智能体:Pipecat et LiveKit(Agent de voix: Pipecat et LiveKit)

> 语音智能体 en 2026 est devenu une classe de production importante. Pipecat fournit Python 式流水线(VAD → STT → LLM → TTS → 传输)  LiveKit Agents via WebRTC connecteront l'IA 模型 à l'utilisateur.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 描述 Pipecat 的式流水线:DOWNSTREAM(源到汇) 和 UPSTREAM(控制)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- Expliquer les deux types de LiveKit Agents, ainsi que leur application.
- 概述 de la production retardée anticipée de 2026 et de son impact sur la sélection de l'architecture

## 问题(Le problème)

语音智能体不是给文本循环附加一个TTS──延迟预算苛刻(约600 毫秒),音频默认以不完整片段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等──你可以构建式流水线(Pipecat),也可以依赖平台(LiveKit)。

## 概念(Le concept)

### Pipecat (pipecat-ai)

- Python 式流水线框架──
- `Frame`- Je suis là.`FrameProcessor`链。
- ∆ Deux directions de circulation:
  - **DOWNSTREAM（下游）**: source → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**:反与控制, incluant取消、指标和插话打断 (barge-in)
- `PipelineTask`通过事件(`on_pipeline_started`- Je suis là.`on_pipeline_finished`- Je suis là.`on_idle_timeout`) et pour le cycle de vie des observateurs de l'IRTVI.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:Daily、LiveKit、SmallWebRTCTransport、FastAPI WebSocket、WhatsApp。

Pipecat Flow 增加结构化对话 (→ états de travail)

### Les agents de LiveKit

-  via WebRTC  AI 模型 connectés à l'utilisateur
- 关键概念:`Agent`- Je suis là.`AgentSession`- Je suis là.`entrypoint`- Je suis là.`AgentServer`Il y a une autre.
- 两种语音 intelligentes:
  - **MultimodalAgent**: par le biais d'OpenAI en temps réel ou par le biais de services de traitement direct de la voix.
  - **VoicePipelineAgent**:STT → LLM → TTS 级联, fournir un contrôle de niveau de texte
- 通过 Transformer 模型进行语义轮次检测(Détection sémantique du tour)。
- Origines de l'équipe de MCP
- 通过SIP 接入电话──
- À travers LiveKit Inference  sans API  clé  vous pouvez utiliser 50 modèles, à travers le plug-in  vous pouvez également utiliser 200 modèles 

### 商业平台(Platformes commerciales)

Vapi(optimisation post high-end technique environ 450600 毫秒) et Retell(180 fois test de la téléphonie de bout en bout retard d'environ 600 毫秒) construit sur ces composants

### 模式的失效点(Là où ce modèle va mal)

- **没有处理插话打断（No barge-in handling）。**Les utilisateurs ont été interrompus, mais les intelligents ont continué à dire:
- **忽略 STT 置信度（STT confidence ignored）。**La rédaction de la lettre de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la rédaction de la loi sur la loi sur la rédaction de la loi sur la loi sur la loi sur la loi sur la rédaction de la loi sur la loi sur la loi sur la loi sur la rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédaction des rédactions.
- **TTS 句中截断（TTS mid-sentence cutoff）。**Lorsque le flux d'eau est en train de disparaître, il faut l'informer du TTS ou de la station de téléphonie.
- **忽略延迟预算（Latency budget ignored）。**Chaque composant augmente de 50 à 200 millimètres de seconde.

### 2026 年典型延迟(Typical 2026 latences)

- 语音活动检测(VAD) 2060 毫秒
- 语音转文本(STT) partie résultat: 100250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS) 首段音频:100200 毫秒
- 传输往返时间(RTT) 3080 毫秒

Le système est en train de se détériorer.

```figure
voice-pipeline
```

## 动手实现(Cachez-le)

`code/main.py`Il s'agit d'une expérience de flux de l'eau, comprenant:

- `Frame`类型(audio、transcription、text、tts_audio、control)
- 带 `process(frame)``Processor`Je suis là.
- Il est également utilisé dans les systèmes de traitement de données de l'information.
- Pour montrer comment le flux de l'UPSTREAM est interrompu.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

trace démontrer le flux de données normal, ainsi que le processus d'interruption de TTS en cours de mise en route.

## 实际应用(Utilisez-le)

- **Pipecat**Il faut un contrôle complet, un processeur auto-défini, un fournisseur de services et de services de Python.
- **LiveKit Agents**Le programme de répartition et de téléphonie WebRTC
- **Vapi / Retell**: aucun WebRTC 团队时使用托管语音智能体。
- **OpenAI Realtime / Gemini Live**: direct audio频输入与输出 (Agent multimodal)

## 交付成果(Envoyez-le)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架, comprenant VAD + STT + LLM + TTS + 传输, ainsi que l'ajout de traitement de l'arrêt.

## 练习(Les exercices)

1. Pour l'expérimentation de flux de l'eau, où est le nombre de retards accumulés dans chaque étape de la phase ?
2. 实现按信度把关的STT: en dessous de la valeur de la demande  peut-on le répéter ?
3. 添语义轮次检测: en utilisant une simple règle, si la transcription est terminée, la séquence est terminée.
4. 阅读 Pipecat's传输文档――将标准库传输替换为SmallWebRTCTransport 配置──
5. Combien de retards coûtent les contrôles au niveau du texte pour la même mesure de requête OpenAI en temps réel et STT+LLM+TTS ?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction): 式流水线、处理器、传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/): WebRTC et les éléments de base du langage
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/): traversé retard基准测试的托管语音平台
