# 语音智能体:Pipecat 与LiveKit(Ses Ajanları:Pipecat veLiveKit)

> 语音智能体 2026 yılında önemli bir üretim sınıfı haline geldi. Pipecat Python 式流水线提供(VAD → STT → LLM → TTS → 传输) ⇒LiveKit Ajanları WebRTC üzerinden AI 模型  kullanıcılara bağlayacaktır.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 描述 Pipecat'ın 式流水线:DOWNSTREAM(源到汇)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- 解释LiveKit Ajanlarının iki çeşit语音智能体类 (MultimodalAgent、VoicePipelineAgent), ve kendi uygulama durumları
- 概述 2026 yılının üretim gecikmesi beklentisi ve yapı seçimini nasıl etkiler

## 问题(Problem)

语音智能体不是给文本循环附加一个TTS──延迟预算苛刻(约600 毫秒),音频默认以不完整片段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等──你可以构建式流水线(Pipecat),也可以依赖平台(LiveKit)。

## 概念(Konsep)

### Pipecat (pipecat)

- Python 式流水线框架──
- `Frame`→ `FrameProcessor`Çekilen.
- İki yönlü hareket:
  - **DOWNSTREAM（下游）**:源 → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**Bu, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir diğer deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir de bir deyişle, bir deyişle, bir deyişle, bir de, bir deyişle, bir de, bir de, bir deyişle, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, bir de, de, bir de, de, bir de, bir de, bir de, de, bir de
- `PipelineTask`通過事件(`on_pipeline_started`- Evet.`on_pipeline_finished`- Evet.`on_idle_timeout`) ve RTVI'nin gözlemci yönetim yaşam döngüsü için kullanılır.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:Daily、LiveKit、SmallWebRTCTransport、FastAPI WebSocket、WhatsApp。

Pipecat Akışları 增加结构化对话(状态机) ・・・Pipecat Cloud 是托管运行时──

### LiveKit Ajanları

- WebRTC üzerinden AI 模型 kullanıcıya bağlanacak.
- 关键概念:`Agent`- Evet.`AgentSession`- Evet.`entrypoint`- Evet.`AgentServer`- Evet.
- 两种语音 Zekiyetli bedenler:
  - **MultimodalAgent**: OpenAI Gerçek Zaman veya aynı sınıf hizmetleri doğrudan işleme ses sesleri üzerinden
  - **VoicePipelineAgent**:STT → LLM → TTS 级联,提供文本层面的控制──
- Transformer 模型进行语义轮次检测(Semantik dönüş algısı)
- MCP'ye üye olmuştum.
- SIP ile telefonla bağlantı kurmak.
- LiveKit Inference üzerinden  API anahtarı gerekmez  50+ model kullanılabilir, eklenti üzerinden 200+ model kullanılabilir 

### 商业平台(Ticaret platformları)

Vapi( optimize sonrası yüksek uç teknolojisi yaklaşık 450600 毫秒) ve Retell(180 test konuşmalarının sonu sonu sonu gecikmesi yaklaşık 600 毫秒) bu bileşenlerin üzerine inşa edilmişlerdir.

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **没有处理插话打断（No barge-in handling）。**Pipecat'ın UPSTREAM'ı kaldırması gerekiyor, LiveKit'in yanıtlama mekanizması gerekiyor.
- **忽略 STT 置信度（STT confidence ignored）。**Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuylacak,
- **TTS 句中截断（TTS mid-sentence cutoff）。**流水线在话语中途取消时, TTS'yi veya keskin ses ses ses sesini bildirmek gerekir.
- **忽略延迟预算（Latency budget ignored）。**Her bileşen 50 200 毫秒 artar.

### 2026 yıl tipik延迟 (Tipik 2026 gecikmeler)

- 语音活动检测(VAD):2060 毫秒
- 语音转文本(STT) %s Result: 100 250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS)首段音频:100200 毫秒
- 传输往返时间(RTT) 30 80 毫秒

Son 450 600 毫秒 yüksek son seviyesine aittir; 800  1200 毫秒 çok yaygın; 1500 毫秒'dan fazla sistemin sorun yaşadığını hissettirir.

```figure
voice-pipeline
```

## 动手实现(Build It)

`code/main.py`Bu bir deney, içerir:

- `Frame`类型(audio、transcript、text、tts_audio、control)
- 带 `process(frame)``Processor`- Evet.
- By脚本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输。
- Bu, bir süreliğine bir süreliğine değişen bir durumdur.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪显示正常数据流,以及在话语中途停止的插话取消过程.

## 实际应用(Use It)

- **Pipecat**: tam kontrol gerektirir, kendi kendini tanımlayan işlemci, Python'un başlıca ve çözülebilir tedarikçisi.
- **LiveKit Agents**WebRTC'nin başkanlık ve telefon bağlantısı.
- **Vapi / Retell**: hiç WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**:direkt音频输入与输出 (MultimodalAgent)

## 交付成果(Gemiş Yap)

`outputs/skill-voice-pipeline.md`Pipecat 式语音流水线骨架, VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## 练习(Eğitimler)

1. Deneyim akışları için, her aşamada saniyede  sayısı  sayısı  nerede?
2. 实现按置信度把关的STT: 值以下时请求                                                                                                                                                                                                                                                      
3. 添语义轮次检测: basit bir kural kullanın, eğer 转写以结尾,就结束轮次。
4. 阅读 Pipecat'ın传输文档――将标准库传输替换为 SmallWebRTCTransport 配置──
5. Aynı sorgu ölçümüne OpenAI Gerçek Zamanı ile STT+LLM+TTS 级联── metin seviyesindeki kontrol ne kadar gecikme maliyeti getirir?

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction)Çekimci: 式流水线、处理器、传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/)WebRTC ve语音 temel bileşenleri
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/): geç geç geçit基准测试的托管语音平台
