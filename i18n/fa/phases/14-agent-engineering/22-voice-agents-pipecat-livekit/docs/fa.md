# 语音智能体:پیپکت 与LiveKit(آژان صدا:پیپکت وLiveKit)

> 语音智能体 در سال 2026 به یک دسته تولید مهم تبدیل شده است. Pipecat 提供 Python 式流水线(VAD → STT → LLM → TTS → 传输) ✿ LiveKit Agents 通过 WebRTC خواهد ساخت AI 模型 متصل به کاربر.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## 学习目标 (هدف های یادگیری)

- 描述 Pipecat 式流水线:DOWNSTREAM 源到汇) و UPSTREAM 控制)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- توضیح دو نوع زبان های هوشمند LiveKit Agents (متعددمرجی ایجنتی٬صوت پیپلاین ایجنتی) و شرایط کاربرد آنها
- 概述 انتظار تاخیر تولید 2026 سال و چگونگی تأثیر آن بر انتخاب ساختاری

## 问题(مشکل)

语音智能体不是给文本循环附加一个TTS──延迟预算苛刻(约600毫秒),音频默认以不完整片段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等──你可以构建式流水线(Pipecat),也可以依赖平台(LiveKit)。

## مفهوم

### پیپکت ((پیپکت آی/پیپکت)

- پیتون 式流水线框架──
- `Frame`→ `FrameProcessor`链。
- دو راه حرکت:
  - **DOWNSTREAM（下游）**:源 → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**:反与控制,包括取消、指标和插话打断(بارج-این)
- `PipelineTask`通过事件(`on_pipeline_started``on_pipeline_finished``on_idle_timeout`) و برای استفاده از شاخص، ردیابی، چرخه حیات نظارت کننده RTVI

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式: روزانه、LiveKit、SmallWebRTCTransport、FastAPI WebSocket、WhatsApp¬

جریان های پیپکت 增加结构化对话(状态机) ――پپکت Cloud 是托管运行时――

### ماموران LiveKit ((موقع زنده/موقع زنده)

- 通过 WebRTC AI 模型 به کاربر متصل خواهد شد.
- 关键概念:`Agent``AgentSession``entrypoint``AgentServer`
- 两种语音 ذہین体类:
  - **MultimodalAgent**: از طریق OpenAI Realtime یا هم نوع خدمات مستقیم پردازش صوتی
  - **VoicePipelineAgent**:STT → LLM → TTS 级联,提供文本层面的控制──
- 通过 Transformer 模型进行语义轮次检测(تشخیص نوبت معنوی)。
- . اصل زندگی در مجتمع
- از طریق SIP تماس با تلفن
- 通过 LiveKit Inference  بدون نیاز به کلید API 即可使用50多模型,通过插件还可使用200多模型──

### 商业平台(پلتفرم های تجاری)

Vapi( بهینه سازی پس از تکنولوژی بلند پایان (تقریباً 450600 میلی ثانیه) و Retell(180 بار آزمایش تماس در پایان تا پایان تاخیر در حدود 600 میلی ثانیه) بر روی این اجزای ساخته شده است.

### 模式的失效点 ((که این الگوی اشتباه می شود)

- **没有处理插话打断（No barge-in handling）。**کاربران قطع، هوشمندی ادامه می دهد:
- **忽略 STT 置信度（STT confidence ignored）。**به عنوان یک محتوای کاملا درست به LLM منتقل کنید.
- **TTS 句中截断（TTS mid-sentence cutoff）。**وقتی که جریان آب در میان صحبت ها از بین می رود باید به TTS اطلاع بده یا از پخش پخش قطع شود.
- **忽略延迟预算（Latency budget ignored）。**هر بخش 50200 میلی ثانیه افزایش می یابد.

### 2026 سال典型延迟 (معمولاً تاخیر 2026)

- 语音活动检测(VAD):2060 毫秒
- 语音转文本(STT) بخشی نتیجه:100250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS)首段音频:100200毫秒
- 传输往返时间 ((RTT) 3080 میلی ثانیه

端到端450600 میلی ثانیه در سطح بالا قرار دارد؛ 8001200 میلی ثانیه بسیار رایج است؛ بیش از 1500 میلی ثانیه باعث می شود که سیستم دچار مشکل شود.

```figure
voice-pipeline
```

## 动手实现(بنیادش کنید)

`code/main.py`یک تجربی است که شامل:

- `Frame`类型(آدیو٬ترانسکریپت٬متن٬تتس_آدیو٬کنترول)
- 带 `process(frame)``Processor`接口♪
- توسط脚本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输。
- برای نمایش این موضوع از طریق UPSTREAM حذف کنید

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 پیگیری نشان دادن جریان اطلاعات عادی و همچنین فرآیند حذف تاتوس در میان صحبت ها

## 实际应用(استفاده کنید)

- **Pipecat**: نیاز به کنترل کامل٬ پردازشگر خود تعریف٬ به عنوان یک ارائه دهنده Python و قابل اتصال
- **LiveKit Agents**: به عنوان WebRTC به عنوان یک سازمان و تلفن متصل
- **Vapi / Retell**:没有 WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**: مستقیم音频输入与输出

## 交付成果(باده اش)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架,包含 VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## تمرینات

1. برای آزمایش جریان آب، تعداد در هر مرحله در هر ثانیه در کجا جمع می شود؟
2. 实现按置信度把关的STT: کمتر از 值时请求 آیا می توان دوباره گفت؟
3. 添加语义轮次检测: با استفاده از قوانین ساده، اگر转写以结尾،就结束轮次.
4. 阅读 Pipecat's传输文档――将标准库传输替换为 SmallWebRTCTransport 配置──
5. برای اندازه گیری یک سوال OpenAI Realtime با STT+LLM+TTS 级联── کنترل سطح متن چقدر هزینه تاخیر را به همراه دارد؟

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction):式流水线、处理器、传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/): WebRTC و语音 اساسی
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/):经过延迟基准测试的托管语音平台
