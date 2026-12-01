# 语音智能体:皮皮卡与LiveKit

> 语音智能体在2026年已成为重要生产类别. 皮皮卡特 提供Python 式流水线(VAD → STT → LLM → TTS → 传输) ⇒LiveKit代理通过WebRTC将AI模型连接到用户. 高端技术的生产端到端延迟目标为450600毫秒.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 描述皮皮卡特的式流水线:DOWNSTREAM(源到汇) 和UPSTREAM(控制)
- 列出典型语音流水线阶段及皮皮卡特支持的传输方式──
- 解释LiveKit代理的两种语音智能体类型:
- 概述2026年生产延迟预期及其如何影响结构选择

## 问题问题问题

语音智能体不是给文本循环附加一个TTS──延迟预算苛刻(约600毫秒),音频默认以不完整段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等──你可以构建式流水线(Pipecat),也可以依赖平台(LiveKit)。

## 概念:概念

### 鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼鱼

- 字符串 式流水线框架
- `Frame`其他`FrameProcessor`链链
- 两个流动方向:
  - **DOWNSTREAM（下游）**源 → 汇,即音频输入、TTS 输出──
  - **UPSTREAM（上游）**                                                                                                                                                                                                                                                              
- `PipelineTask`通过事件`on_pipeline_started`,我知道.`on_pipeline_finished`,我知道.`on_idle_timeout`及用于标记,追踪,RTVI的观察员管理生命周期.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:每日、LiveKit、SmallWebRTC运输、FastAPI WebSocket、WhatsApp──

皮佩卡特流动 增加结构化对话 (?? 状态机) ‧皮佩卡特云 是托管运行时‧

### 果公司的公司

- 通过WebRTC将AI模型连接到用户.
- 关键概念:`Agent`,我知道.`AgentSession`,我知道.`entrypoint`,我知道.`AgentServer`,我知道.
- 两种语音智能体类:
  - **MultimodalAgent**通过OpenAI实时或同类服务直接处理音频.
  - **VoicePipelineAgent**提供文本层面的控制.
- 通过变压器 模型进行语义轮次检测
- 开始的集成.
- 通过SIP接入电话.
- 通过LiveKit 无需API 密钥即可使用50多个模型,通过插件也可使用200多个模型.

### 商业平台 (商业平台)

通过网络技术,我们可以选择一个平台. 通过网络技术技术,我们可以选择一个平台.

### 模式的失效点 (如果这个模式出现错误)

- **没有处理插话打断（No barge-in handling）。**,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,
- **忽略 STT 置信度（STT confidence ignored）。**应按信任定关或要求确认.
- **TTS 句中截断（TTS mid-sentence cutoff）。**流水线在话语中途消灭时,必须通知TTS或切断音频.
- **忽略延迟预算（Latency budget ignored）。**每个组件增加50200毫秒――交付前应计算整个链的总延迟――

### 2026年典型延迟 (典型的2026年延迟)

- 语音活动检测(VAD):2060毫秒
- 语音转文本(STT) 部分结果:100250毫秒
- 首词元:150400毫秒
- 文本转语音(TTS)首段音频:100200毫秒
- 传输往返时间(RTT):3080毫秒

端到端450~600毫秒属于高端水平;800~1200毫秒很常见;超过1500毫秒就会让人觉得系统出现问题.

```figure
voice-pipeline
```

## 动手实现(建立它)

`code/main.py`是一个式实验流水线,包含:

- `Frame`类型: 音频,转录,文字,tts_audio、控制)
- 带`process(frame)`的`Processor`接口.
- 由脚本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输──
- 为了展示插话打断的 UPSTREAM 取消.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪显示正常数据流,以及在语文中停止的TTS插话取消过程.

## 实际应用 (使用它)

- **Pipecat**需要完整的控制,自定义处理器,以Python为主和可插拔供应商.
- **LiveKit Agents**网络安全部署和电话接入
- **Vapi / Retell**没有WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**直接音频输入与输出

## 交付成果(发送它)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架,包含VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## 练习(练习)

1. 为了实验流水线加标观察者,统计每阶段每秒的数量.
2. 实现按定率关关的STT:低于值时请求可以再说吗?
3. 添加语义轮次检测:采用简单规则,如果转写以?结尾,就结束轮次.
4. 阅读Pipecat的传输文档.将标准库传输替换为SmalWebRTCTransport配置.
5. 对于相同的查询测量,OpenAI实时与STT+LLM+TTS等级联联──文本层面的控制带来了多少延迟成本?

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction)流水线,处理器,传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/)网络和语音基本构件
- [Vapi](https://vapi.ai/)托管语音平台
- [Retell AI](https://www.retellai.com/)经过延迟基准测试的托管语音平台
