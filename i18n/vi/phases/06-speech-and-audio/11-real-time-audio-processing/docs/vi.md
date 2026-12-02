# 实时音频处理(Tình xử lý âm thanh thời gian thực)

> 批处理流水线处理文件,实时流水线必须在下一个20毫秒到达前处理完成前处理前 20毫秒――对话式 AI、广播工作室和电话机器人每个人都承受这个延迟预算约束――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 6 · 04（自动语音识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(Vấn đề)

Bạn muốn trợ lý thoại như người thật及时回应──人类对话轮次转换延迟约230 ms(from静音到响应)──超过500 ms 显得机械,超过1500 ms 则像系统出故障──2026年完整**听见 → 理解 → 回应 → 说出**循环预算 như sau:

| 阶段 | 预算 |
|-------|--------|
| 麦克风 → 缓冲区 | 20 ms |
| 语音活动检测（VAD） | 10 ms |
| 自动语音识别（ASR，流式） | 150 ms |
| 大语言模型（LLM，首词元） | 100 ms |
| 文本转语音（TTS，首块） | 100 ms |
| 渲染 → 扬声器 | 20 ms |
| **总计** | **~400 ms** |

Moshi(Kyutai,2024) đạt được 200 ms 全双工,GPT-4o-realtime(2024) khoảng 320 ms──2022 năm của cấp联流水线交付延迟为 2500 ms──10倍提升来自三项技术:

## 概念(The Concept)

![包含环形缓冲区、语音活动门控和中断的流式音频流水线](../assets/real-time.svg)

**帧 / 块 / 窗口（Frame / Chunk / Window）。**实时音频以固定大小块流动,常用20 ms(16 kHz 下 320 采样点) ⋅ Tất cả các quy trình xử lý dưới đều phải theo kịp đó。

**环形缓冲区（Ring Buffer）。**固定大小的循环缓冲区,生产者线程写新,消费者线程读取,避免热点路径分配内存──大小约等于最大延迟乘采采采率;2秒、16 kHz的环形缓冲区包含32,000 采采采点──

**语音活动检测（Voice Activity Detection，VAD）。**无人说话时停止下游工作──Silero VAD 4.0(2024) trên CPU xử lý mỗi 30 ms 耗时 <1 ms──`webrtcvad`là một giải pháp thay thế sớm hơn.

**流式自动语音识别（Streaming ASR）。**音频到达时就输出部分转录──Parakeet-CTC-0.6B 的流式模式(NeMo,2024) 在 320 ms 延迟下实现 25% 词错率──语流程──Macháček 等,2023) 通过分块让 Whisper 近似流式工作,延迟约 2 秒──

**中断（Interruption）。**Người dùng trong trợ lý nói chuyện khi mở cửa, hệ thống phải: a) kiểm tra, b) dừng TTS, c) bỏ sót LLM 输出.

**WebRTC Opus 传输（WebRTC Opus Transport）。**20 ms 、48 kHz 自适应码率 8128 kbps, là trình duyệt và thiết bị di động tiêu chuẩn。LiveKit、Daily.co、Pion là công nghệ xây dựng ứng dụng tiếng 语 vào năm 2026 。

**抖动缓冲区（Jitter Buffer）。**网络包会乱序或迟到, 动缓冲区负责重排和平滑──过小会出现可听间隙, 过大则增加延迟,典型为6080 ms──

### 常见问题(Tình dụng thông thường)

- **线程争用。**Python 全局解释器锁(Global Interpreter Lock,GIL) 加重型模型可能饿死音频线程──使用 C 回调音频库(sounddevice、PortAudio),让 Python 离开热点路径──
- **采样率转换延迟。**流水线内部重采样增加520 ms──提前重采样,或使用零延迟重采样器(PolyPhase、`soxr_hq`(■)
- **TTS 预热。**Ngay cả Kokoro 等快速 TTS, lần đầu tiên yêu cầu cũng cần 100200 ms 预热──缓存模型, và lần đầu tiên thực sự lần đầu tiên thực hiện một lần ảo运行──
- **回声消除。**没有声学回声消除(Acoustic Echo Cancellation,AEC),TTS 输见重进麦克风,让ASR 识别机器人自身声音──WebRTC AEC3 是默认开源方案──

```figure
nyquist-aliasing
```

## 动手实现(Construit It)

### 第 1 步:环形缓冲区(Bước 1: vòng đệm)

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

容量 quyết định缓冲延迟最大──16 kHz 下的32,000 个采样点等于2秒──

### 第 2 步: VAD 门控(Bước 2: VAD gate)

```python
def simple_energy_vad(frame, threshold=0.01):
    return sum(x * x for x in frame) / len(frame) > threshold ** 2
```

生产环境换 thành Silero VAD:

```python
import torch
vad, _ = torch.hub.load("snakers4/silero-vad", "silero_vad")
is_speech = vad(torch.tensor(frame), 16000).item() > 0.5
```

### 第 3 步:流式 ASR(Step 3: streaming ASR)

```python
# Parakeet-CTC-0.6B streaming via NeMo
from nemo.collections.asr.models import EncDecCTCModelBPE
asr = EncDecCTCModelBPE.from_pretrained("nvidia/parakeet-ctc-0.6b")
# chunk_ms=320 ms, look_ahead_ms=80 ms
for chunk in audio_stream():
    partial_text = asr.transcribe_streaming(chunk)
    print(partial_text, end="\r")
```

### 第 4 步:中断处理器(Step 4: xử lý gián đoạn)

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

关键是异步输入输出和可取消的 TTS流――对音轨调用 WebRTC peerconnection.stop() là phương pháp tiêu chuẩn――

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 层 | 选择 |
|-------|------|
| 传输 | LiveKit（WebRTC）或 Pion（Go） |
| VAD | Silero VAD 4.0 |
| 流式 ASR | Parakeet-CTC-0.6B 或 Whisper-Streaming |
| LLM 首词元 | Groq、Cerebras、vLLM-streaming |
| 流式 TTS | Kokoro 或 ElevenLabs Turbo v2.5 |
| 回声消除 | WebRTC AEC3 |
| 端到端原生 | OpenAI Realtime API 或 Moshi |

## 常见陷(Thân thủng)

- **为保险而缓冲 500 ms。**缓冲区*就是*延迟下限,应缩小──
- **不固定线程调度。**音频调运行在线程优先级低于界面线程位置, tải xuống sẽ xảy ra音频故障──
- **TTS 块过小。**Các khối nhỏ hơn 200 ms sẽ làm cho bộ mã âm thanh giả hình nghe được, 320 ms là một phần tốt hơn.
- **没有抖动缓冲区。**Thực tế là mạng lưới có động lực, không bình thường sẽ phát sinh tiếng ồn.
- **一次性错误处理。**音频流水线必须能抵御崩,一次异常就可能结束会话──

## 交付成果(Ship It)

保存为 `outputs/skill-realtime-designer.md`❖ thiết kế từng giai đoạn có một sự chậm trễ rõ ràng trong ngân sách.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`,模拟环形缓冲区和能量 VAD,印模拟 10 秒流的各阶段延迟──
2. **中等。**用 `sounddevice`Xây dựng vòng quay đường thẳng, xử lý 20 ms, mỗi lần in VAD trạng thái.
3. **困难。**用 `aiortc`构建全双工回声测试:浏览器 → WebRTC → Python → WebRTC → 浏览器──用 1 kHz 脉冲测量端到端延迟──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 环形缓冲区（Ring Buffer） | 循环队列 | 固定大小、无锁或单生产者单消费者锁保护的音频帧先进先出队列。 |
| 语音活动检测（VAD） | 静音门控 | 标记语音与非语音的模型或启发式算法。 |
| 流式 ASR（Streaming ASR） | 实时语音转文本 | 音频到达即输出部分文本，前瞻有界。 |
| 抖动缓冲区（Jitter Buffer） | 网络平滑器 | 对乱序包重排的队列，典型 60–80 ms。 |
| 声学回声消除（AEC） | 消除回声 | 消除扬声器到麦克风的反馈路径。 |
| 插话（Barge-In） | 用户打断 | 系统在 TTS 期间检测到用户语音，必须取消播放。 |
| 全双工（Full Duplex） | 双向同时进行 | 用户与机器人可同时说话，Moshi 是全双工。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Macháček 等（2023）：Whisper-Streaming 论文](https://arxiv.org/abs/2307.14743):分块近似流式 ầmầm
- [Kyutai（2024）：Moshi 论文](https://kyutai.org/Moshi.pdf):全双工,200 ms 延迟──
- [LiveKit Agents 框架（2024）](https://docs.livekit.io/agents/):生产级音频智能体编排──
- [Silero VAD 仓库](https://github.com/snakers4/silero-vad)Không đến 1 ms của VAD, Apache 2.0
- [WebRTC AEC3 论文与实现](https://webrtc.googlesource.com/src/+/main/modules/audio_processing/aec3/): Open Source                                                                                                                                                                                                                                                              
