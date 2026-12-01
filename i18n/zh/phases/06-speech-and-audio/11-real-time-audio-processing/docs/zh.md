# 实时音频处理 (实时音频处理)

> 批量处理流水线处理文件,实时流水线必须在下一个20毫秒内到达前处理完工前 20毫秒――对话式AI、广播工作室和电话机器人都承受了这个延迟预算约束――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 6 · 04（自动语音识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题问题问题

你希望语音助手像真人一样及时回应――人类对话轮次转换延迟约230 ms(从静音到响应) 超过500 ms 显得机械,超过1500 ms 则像系统出故障――2026年完整**听见 → 理解 → 回应 → 说出**循环预算如下:

| 阶段 | 预算 |
|-------|--------|
| 麦克风 → 缓冲区 | 20 ms |
| 语音活动检测（VAD） | 10 ms |
| 自动语音识别（ASR，流式） | 150 ms |
| 大语言模型（LLM，首词元） | 100 ms |
| 文本转语音（TTS，首块） | 100 ms |
| 渲染 → 扬声器 | 20 ms |
| **总计** | **~400 ms** |

莫希·九台,2024年实现了200 ms 全双工,GPT-4o实时(2024) 约320 ms──2022年级联流水线交付延迟为2500 ms──10倍提升来自三项技术:

## 概念:概念

![包含环形缓冲区、语音活动门控和中断的流式音频流水线](../assets/real-time.svg)

**帧 / 块 / 窗口（Frame / Chunk / Window）。**实时音频以固定小块流动,常用20 ms;;16 kHz 下 320 采样点) ;;所有下游处理都必须按照这个节奏.

**环形缓冲区（Ring Buffer）。**固定大小的循环缓冲区,生产者线程写新,消费者线程读取,避免热点路径分配内存──大小约等于最大延迟乘样率;2秒、16kHz的环形缓冲区包含32,000个样本点──

**语音活动检测（Voice Activity Detection，VAD）。**无人说话时停止下游工作──Silero VAD 4.0(2024) 在CPU上处理每30ms 耗时 <1ms──`webrtcvad`是早期的替代方案.

**流式自动语音识别（Streaming ASR）。**音频到达时就输出部分转录――子-CTC-0.6B 的流式模式(NeMo,2024) 在 320 ms 延迟下实现 25% 词误率――声-流程(Macháček 等,2023) 通过分块让声 近似流式工作,延迟约 2 秒──

**中断（Interruption）。**用户在助手说话时开口,系统必须:(a) 检测插话,(b) 停止TTS,(c) 丢弃剩余的LLM输出――所有操作需要在100ms内完成,否则用户会觉得助手听不见――

**WebRTC Opus 传输（WebRTC Opus Transport）。**20 ms 、48 kHz 自适应码率 8128 kbps,是浏览器和移动端标准──LiveKit、Daily.co、Pion 是2026年构建语音应用技术──

**抖动缓冲区（Jitter Buffer）。**网络包会乱序或迟到,动缓冲区负责重排和平滑.过小会出现可听的间隙,过大则增加延迟,典型为6080 ms.

### 常见问题 (常见问题)

- **线程争用。**字符串的重型模型可能饿死音频线程──使用C 回调音频库──音机──PortAudio),让字符串 离开热点路径──
- **采样率转换延迟。**流水线内部重采采集增加520 ms──提前重采集,或使用零延迟重采集器(聚阶段、`soxr_hq`
- **TTS 预热。**即使Kokoro等快速TTS,首次请求也需要100200 ms预热――缓存模型,并在首个真实轮次前进行一次虚拟运行――
- **回声消除。**没有声学回声消除(声学回声取消,AEC),TTS 输见重入麦克风,让ASR 识别机器人自身的声音──WebRTC AEC3 是默认开源方案──

```figure
nyquist-aliasing
```

## 动手实现(建立它)

### 第1步:环形缓冲区(第一步:环保器)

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

容量决定最大缓冲延迟──16kHz 下的32,000个采样点等于2秒──

### 第2步:VAD门控(步骤2:VAD门)

```python
def simple_energy_vad(frame, threshold=0.01):
    return sum(x * x for x in frame) / len(frame) > threshold ** 2
```

生产环境转换为Silero VAD:

```python
import torch
vad, _ = torch.hub.load("snakers4/silero-vad", "silero_vad")
is_speech = vad(torch.tensor(frame), 16000).item() > 0.5
```

### 第3步:流式ASR(步骤3:流动ASR)

```python
# Parakeet-CTC-0.6B streaming via NeMo
from nemo.collections.asr.models import EncDecCTCModelBPE
asr = EncDecCTCModelBPE.from_pretrained("nvidia/parakeet-ctc-0.6b")
# chunk_ms=320 ms, look_ahead_ms=80 ms
for chunk in audio_stream():
    partial_text = asr.transcribe_streaming(chunk)
    print(partial_text, end="\r")
```

### 第4步:中断处理器(步骤4:中断处理器)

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

关键是异步输入输出和可取消的TTS流.

## 实际应用 (使用它)

2026 年技术:

| 层 | 选择 |
|-------|------|
| 传输 | LiveKit（WebRTC）或 Pion（Go） |
| VAD | Silero VAD 4.0 |
| 流式 ASR | Parakeet-CTC-0.6B 或 Whisper-Streaming |
| LLM 首词元 | Groq、Cerebras、vLLM-streaming |
| 流式 TTS | Kokoro 或 ElevenLabs Turbo v2.5 |
| 回声消除 | WebRTC AEC3 |
| 端到端原生 | OpenAI Realtime API 或 Moshi |

## 常见陷 (陷)

- **为保险而缓冲 500 ms。**缓冲区就是延迟下限,应缩小.
- **不固定线程调度。**频频调运行在线程优先级低于界面线程位置,负载下就会出现频频故障.
- **TTS 块过小。**低于200ms的块会使声码器伪影可听,320ms是较好的折扣中.
- **没有抖动缓冲区。**网络存在动,不平滑会产生爆音.
- **一次性错误处理。**频流水线必须能抵御崩,一次异常就可能结束会话.

## 交付成果(发送它)

保存为`outputs/skill-realtime-designer.md`◎设计各阶段有明确延迟预算的实时频流水线.

## 练习(练习)

1. **简单。**运行`code/main.py`模拟环形缓冲区和能量VAD,打印模拟 10 秒流的各阶段延迟
2. **中等。**用`sounddevice`构建直通循环,以20 ms 处理麦克风输入,每打印 VAD 状态.
3. **困难。**用`aiortc`构建全双工回声测试:浏览器 → WebRTC → Python → WebRTC → 浏览器──用 1 kHz 脉冲测量端到端延迟──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 环形缓冲区（Ring Buffer） | 循环队列 | 固定大小、无锁或单生产者单消费者锁保护的音频帧先进先出队列。 |
| 语音活动检测（VAD） | 静音门控 | 标记语音与非语音的模型或启发式算法。 |
| 流式 ASR（Streaming ASR） | 实时语音转文本 | 音频到达即输出部分文本，前瞻有界。 |
| 抖动缓冲区（Jitter Buffer） | 网络平滑器 | 对乱序包重排的队列，典型 60–80 ms。 |
| 声学回声消除（AEC） | 消除回声 | 消除扬声器到麦克风的反馈路径。 |
| 插话（Barge-In） | 用户打断 | 系统在 TTS 期间检测到用户语音，必须取消播放。 |
| 全双工（Full Duplex） | 双向同时进行 | 用户与机器人可同时说话，Moshi 是全双工。 |

## 延伸阅读(进一步阅读)

- [Macháček 等（2023）：Whisper-Streaming 论文](https://arxiv.org/abs/2307.14743)语:分块近似流式语
- [Kyutai（2024）：Moshi 论文](https://kyutai.org/Moshi.pdf)工作时间:全双工,200 ms 延迟
- [LiveKit Agents 框架（2024）](https://docs.livekit.io/agents/)产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品类: 产品
- [Silero VAD 仓库](https://github.com/snakers4/silero-vad)没有到1ms的VAD,Apache 2.0.
- [WebRTC AEC3 论文与实现](https://webrtc.googlesource.com/src/+/main/modules/audio_processing/aec3/)开源回声消除.
