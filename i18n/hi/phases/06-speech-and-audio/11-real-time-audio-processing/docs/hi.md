# 实时音频处理(रियल टाइम ऑडियो प्रोसेसिंग)

> 批处理流水线处理文件, वास्तविक समय流水线 अगले 20 मिलीसेकंड में पहुंचना चाहिए पूर्व प्रसंस्करण पहले 20 मिलीसेकंड में पूरा होना चाहिए।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 6 · 04（自动语音识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(प्रश्न)

आप चाहते हैं कि आवाज सहायक वास्तविक व्यक्ति की तरह हो及时回应──人类对话轮次转换延迟约230 ms(静音到响应)──500 ms से अधिक 显得机械,1500 ms से अधिक 则像系统出故障──2026 साल पूर्ण**听见 → 理解 → 回应 → 说出**循环预算 निम्नानुसार हैः

| 阶段 | 预算 |
|-------|--------|
| 麦克风 → 缓冲区 | 20 ms |
| 语音活动检测（VAD） | 10 ms |
| 自动语音识别（ASR，流式） | 150 ms |
| 大语言模型（LLM，首词元） | 100 ms |
| 文本转语音（TTS，首块） | 100 ms |
| 渲染 → 扬声器 | 20 ms |
| **总计** | **~400 ms** |

मोशी(क्यूताई,2024) ने 200 ms को पूरा किया 全双工,GPT-4o-realtime(2024) लगभग 320 ms──2022 साल के स्तर के जल प्रवाह लाइन वितरण में देरी 2500 ms──10 गुना वृद्धि हुई तीन तकनीक सेः(1) 全链路流式,(2) उपयोग के कुछ परिणामों के विभक्तिगत जल प्रवाह लाइन,[3] 可断生成──

## 概念(कन्सेप्ट)

![包含环形缓冲区、语音活动门控和中断的流式音频流水线](../assets/real-time.svg)

**帧 / 块 / 窗口（Frame / Chunk / Window）。**实时音频固定大小块流动,常用20 ms(16 kHz 下 320 采样点)  सभी नीचे游处理都必须跟上这个节奏

**环形缓冲区（Ring Buffer）。**固定大小的循环缓冲区, उत्पादक线程写新,消费者线程读取,避免热点路径分配内存──大小约等于最大延迟乘采采采率;2秒、16kHz के 环形缓冲区包含32,000 采采采点──

**语音活动检测（Voice Activity Detection，VAD）。**无人说话时停止下游工作──Silero VAD 4.0(2024) CPU में अप अप संसाधित प्रति 30 ms 耗时 <1 ms──`webrtcvad`यह पहले की वैकल्पिक योजना है।

**流式自动语音识别（Streaming ASR）。**音频到达时就输出部分转录──Parakeet-CTC-0.6B 的流式模式(NeMo,2024) 320 ms 延迟下实现 25% 词错误率──语流程──Macháček等,2023) 通过分块让 Whisper 近似流式工作,延迟约2秒──

**中断（Interruption）。**उपयोगकर्ता में सहायक बोलते समय खुलना, सिस्टम अनिवार्य: (a) 检测插话, (b) 停止 TTS, (c) 丢弃剩余 LLM 输出―― सभी ऑपरेशन को 100 ms में पूरा करना होगा, अन्यथा उपयोगकर्ता को सहायक सुन नहीं मिलता――

**WebRTC Opus 传输（WebRTC Opus Transport）。**20 ms 、48 kHz 自适应码率 8128 kbps,是浏览器和移动端标准──LiveKit、Daily.co、Pion ── 2026 वर्ष में निर्माण की जाने वाली भाषा अनुप्रयोग तकनीक──

**抖动缓冲区（Jitter Buffer）。**网络包会乱序或迟到,动缓冲区负责重排和平滑──过小会出现可听间隙,过大则增加延迟,典型为6080 ms──

### 常见问题(सामान्य गॉच)

- **线程争用。**Python 全局解释器锁(Global Interpreter Lock,GIL)加重型模型可能饿死音频线程──使用C 回调音频库(ध्वनि डिवाइस、PortAudio),让 Python 离开热点路径──
- **采样率转换延迟。**流水线内部重采采采集 520 ms---提前重采采集, या零延迟重采采采器 का उपयोग करना`soxr_hq`)。
- **TTS 预热。**यहां तक कि कोकोरो 等快速 TTS, प्रथम अनुरोध भी 100200 ms 预热──缓存模型, और प्रथम वास्तविक दौर में एक बार आभासी संचालन
- **回声消除。**没有声学回声消除(Acoustic Echo Cancellation,AEC),TTS 输见重进麦克风,让ASR 识别机器人自身声音──WebRTC AEC3 是默认开源方案──

```figure
nyquist-aliasing
```

## 动手实现(यह निर्माण)

### 第 1 步:环形缓冲区(चरण 1: रिंग बफर)

```python
import collections

class RingBuffer:
    def __init__(self, capacity):
        self.buf = collections.deque(maxlen=capacity)
    def write(self, frame):
        self.buf.extend(frame)
    def read(self, n):
        return [self.buf.popleft() for _ in range(min(n, len(self.buf)))]
    def level(self):
        return len(self.buf)
```

容量决定最大缓冲延迟──16 kHz नीचे के 32,000 个采样点 बराबर 2 सेकंड──

### 第 2 步:VAD 门控(चरण 2:VAD गेट)

```python
def simple_energy_vad(frame, threshold=0.01):
    return sum(x * x for x in frame) / len(frame) > threshold ** 2
```

生产环境换成 सिलेरो VAD:

```python
import torch
vad, _ = torch.hub.load("snakers4/silero-vad", "silero_vad")
is_speech = vad(torch.tensor(frame), 16000).item() > 0.5
```

### 第 3 步:流式 ASR(चरण 3: स्ट्रीमिंग ASR)

```python
# Parakeet-CTC-0.6B streaming via NeMo
from nemo.collections.asr.models import EncDecCTCModelBPE
asr = EncDecCTCModelBPE.from_pretrained("nvidia/parakeet-ctc-0.6b")
# chunk_ms=320 ms, look_ahead_ms=80 ms
for chunk in audio_stream():
    partial_text = asr.transcribe_streaming(chunk)
    print(partial_text, end="\r")
```

### 第 4 步:中断处理器(चरण 4: विराम के handler)

```python
class Dialog:
    def __init__(self):
        self.tts_task = None

    def on_user_speech(self, frame):
        if self.tts_task and not self.tts_task.done():
            self.tts_task.cancel()   # barge-in
        # then feed to streaming ASR

    def on_final_user_utterance(self, text):
        self.tts_task = asyncio.create_task(self.reply(text))

    async def reply(self, text):
        async for tts_chunk in llm_then_tts(text):
            speaker.write(tts_chunk)
```

关键是异步输入输出和可取消的TTS流――对音轨调用WebRTC peerconnection.stop() यह मानक प्रथा है――

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 层 | 选择 |
|-------|------|
| 传输 | LiveKit（WebRTC）或 Pion（Go） |
| VAD | Silero VAD 4.0 |
| 流式 ASR | Parakeet-CTC-0.6B 或 Whisper-Streaming |
| LLM 首词元 | Groq、Cerebras、vLLM-streaming |
| 流式 TTS | Kokoro 或 ElevenLabs Turbo v2.5 |
| 回声消除 | WebRTC AEC3 |
| 端到端原生 | OpenAI Realtime API 或 Moshi |

## 常见陷(झपड़ा)

- **为保险而缓冲 500 ms。**缓冲区*就是*延迟下限,应缩小──
- **不固定线程调度。**音频调运行在线程优先级低于界面线程位置, लोड डाउन पर ध्वनि频故障 उद्भव होगा
- **TTS 块过小。**200 एमएस से कम के ब्लॉक से ध्वनि कॉर्डर का बनावट चित्रण सुलभ होगा, 320 एमएस बेहतर है।
- **没有抖动缓冲区。**वास्तविक नेटवर्क अस्तित्व में है, असमानता उत्पन्न होती है।
- **一次性错误处理。**音频流水线必须能抵御崩,一次异常就可能结束会话──

## 交付成果(जहाज यह)

保存为 `outputs/skill-realtime-designer.md` प्रत्येक चरण में डिजाइन के लिए एक स्पष्ट देरी बजट की वास्तविक समय

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`,模拟环形缓冲区和能量 VAD, मुद्रण模拟 10 秒流 के प्रत्येक चरण में देरी
2. **中等。**उपयोग `sounddevice` निर्माण प्रत्यक्ष चक्र, 20 ms  प्रसंस्करण मेक风输入, प्रति  मुद्रण VAD 状态
3. **困难。**उपयोग `aiortc`构建全双工回声测试:浏览器 → वेबआरटीसी → पायथन → वेबआरटीसी → 浏览器──用 1 kHz 脉冲测量端到端延迟──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 环形缓冲区（Ring Buffer） | 循环队列 | 固定大小、无锁或单生产者单消费者锁保护的音频帧先进先出队列。 |
| 语音活动检测（VAD） | 静音门控 | 标记语音与非语音的模型或启发式算法。 |
| 流式 ASR（Streaming ASR） | 实时语音转文本 | 音频到达即输出部分文本，前瞻有界。 |
| 抖动缓冲区（Jitter Buffer） | 网络平滑器 | 对乱序包重排的队列，典型 60–80 ms。 |
| 声学回声消除（AEC） | 消除回声 | 消除扬声器到麦克风的反馈路径。 |
| 插话（Barge-In） | 用户打断 | 系统在 TTS 期间检测到用户语音，必须取消播放。 |
| 全双工（Full Duplex） | 双向同时进行 | 用户与机器人可同时说话，Moshi 是全双工。 |

## 延伸阅读( आगे पढ़ना)

- [Macháček 等（2023）：Whisper-Streaming 论文](https://arxiv.org/abs/2307.14743):分块近似流式 चुप्पी
- [Kyutai（2024）：Moshi 论文](https://kyutai.org/Moshi.pdf):全双工,200 ms 延迟──
- [LiveKit Agents 框架（2024）](https://docs.livekit.io/agents/): उत्पादन级音频智能体编排──
- [Silero VAD 仓库](https://github.com/snakers4/silero-vad): 1 एमएस तक नहीं VAD,Apache 2.0
- [WebRTC AEC3 论文与实现](https://webrtc.googlesource.com/src/+/main/modules/audio_processing/aec3/): खुला स्रोत आवाज समाप्त करना
