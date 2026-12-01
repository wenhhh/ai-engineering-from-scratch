# 实时音频处理(Prozessage audio en temps réel)

> Les données de traitement de l'eau en série doivent être traitées en 20 millisecondes, et le traitement de l'eau doit être effectué en 20 millisecondes.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 6 · 04（自动语音识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(Le problème)

Vous souhaitez que l'assistant de voix soit comme un vrai humain.**听见 → 理解 → 回应 → 说出**Le budget de la circulation est le suivant:

| 阶段 | 预算 |
|-------|--------|
| 麦克风 → 缓冲区 | 20 ms |
| 语音活动检测（VAD） | 10 ms |
| 自动语音识别（ASR，流式） | 150 ms |
| 大语言模型（LLM，首词元） | 100 ms |
| 文本转语音（TTS，首块） | 100 ms |
| 渲染 → 扬声器 | 20 ms |
| **总计** | **~400 ms** |

Moshi(Kyutai,2024) a réalisé 200 ms 全双工, GPT-4o-réal-time(2024) environ 320 ms──2022 années de niveau de la livraison de flux de l'eau retardée à 2500 ms──10 fois augmenté de trois techniques:

## 概念(Le concept)

![包含环形缓冲区、语音活动门控和中断的流式音频流水线](../assets/real-time.svg)

**帧 / 块 / 窗口（Frame / Chunk / Window）。**实时音频以固定大小块流动,常用20 ms(16 kHz 下 320 采样点) ⋅ Tous les processus de traitement doivent suivre ce rythme。

**环形缓冲区（Ring Buffer）。**La zone de captage de cycles fixe de grande taille, de production de cycles de production, de consommation de cycles de lecture, d'éviter la distribution de chaleur par des cycles de stockage.

**语音活动检测（Voice Activity Detection，VAD）。**无人说话时停止下游工作──Silero VAD 4.0(2024) est utilisé par la CPU pour traiter les données par 30 ms 耗时 <1 ms──`webrtcvad`C'est une alternative plus ancienne.

**流式自动语音识别（Streaming ASR）。**音频到达时就输出部分转录──Parakeet-CTC-0.6B 的流式模式(NeMo,2024) à 320 ms 延迟下实现 25% 词错误率──Whisper-Streaming(Macháček等,2023) 通过分块让 Whisper 近似流式工作,延迟约2秒──

**中断（Interruption）。**Utilisateur dans l'assistant talk talk time open, système doit: a) 检测插话, b) 停止 TTS, c) 丢弃剩余LLM 输出―― Toutes les opérations doivent être effectuées en 100 ms, sinon l'utilisateur se sentira assistant

**WebRTC Opus 传输（WebRTC Opus Transport）。**20 ms 、48 kHz 自适应码率 8128 kbps, 浏览器和移动端标准──LiveKit、Daily.co、Pion  是 2026年构建语音应用的技术──

**抖动缓冲区（Jitter Buffer）。**网络包会乱序或迟到, 动缓冲区负责重排和平滑──过小会出现可听间隙, 过大则增加延迟,典型为6080 ms──

### 常见问题(Les problèmes communs)

- **线程争用。**Python 全局解释器锁(Global Interpreter Lock,GIL)加重型模型可能饿死音频线程──使用C 回调音频库(sounddevice、PortAudio),让Python 离开热点路径──
- **采样率转换延迟。**流水线内部重采样增加520 ms──提前重采样,或使用零延迟重采样器(PolyPhase、`soxr_hq`)。
- **TTS 预热。**Même si Kokoro 等快速 TTS, la première demande nécessite également 100200 ms 预热──缓存模型, et en première vraie tour, effectue une opération virtuelle──
- **回声消除。**没有声学回声消除(Acoustic Echo Cancellation,AEC),TTS 输见重进麦克风,让ASR 识别机器人自身声音──WebRTC AEC3 是默认开源方案──

```figure
nyquist-aliasing
```

## 动手实现(Cachez-le)

### 第 1 步: ring shape缓冲区(Étapes 1: tampon d'anneau)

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

La capacité décide du retard maximal de la réaction.

### 第 2 步:VAD 门控(Étapes 2: Porte de la VAD)

```python
def simple_energy_vad(frame, threshold=0.01):
    return sum(x * x for x in frame) / len(frame) > threshold ** 2
```

生产环境换成 Silero VAD:

```python
import torch
vad, _ = torch.hub.load("snakers4/silero-vad", "silero_vad")
is_speech = vad(torch.tensor(frame), 16000).item() > 0.5
```

### 第 3 步:流式 ASR(Étapes 3: diffusion de l'ASR)

```python
# Parakeet-CTC-0.6B streaming via NeMo
from nemo.collections.asr.models import EncDecCTCModelBPE
asr = EncDecCTCModelBPE.from_pretrained("nvidia/parakeet-ctc-0.6b")
# chunk_ms=320 ms, look_ahead_ms=80 ms
for chunk in audio_stream():
    partial_text = asr.transcribe_streaming(chunk)
    print(partial_text, end="\r")
```

### 第 4 步:中断处理器(Étapes 4: gestionnaire d'interruption)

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

关键是异步输入输出和可取消的TTS流――对音轨调用WebRTC peerconnection.stop() est la pratique standard。

## 实际应用(Utilisez-le)

2026:

| 层 | 选择 |
|-------|------|
| 传输 | LiveKit（WebRTC）或 Pion（Go） |
| VAD | Silero VAD 4.0 |
| 流式 ASR | Parakeet-CTC-0.6B 或 Whisper-Streaming |
| LLM 首词元 | Groq、Cerebras、vLLM-streaming |
| 流式 TTS | Kokoro 或 ElevenLabs Turbo v2.5 |
| 回声消除 | WebRTC AEC3 |
| 端到端原生 | OpenAI Realtime API 或 Moshi |

## - Je suis en train de vous dire.

- **为保险而缓冲 500 ms。**La limite de retard est réduite.
- **不固定线程调度。**La fréquence de transmission est supérieure à la position de la ligne de l'interface, la charge entraîne des défaillances de fréquence.
- **TTS 块过小。**Les blocs de 200 ms permettent à l'appareil de faire une image de faux-souvenir.
- **没有抖动缓冲区。**Le réel réseau existe, il y a des émeutes.
- **一次性错误处理。**Le flux d'eau doit résister à l'effondrement, une fois que l'on est rare, il peut y avoir une fin de conversation.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-realtime-designer.md`◊ Les étapes de conception ont une explicite retard budgétaire en temps réel.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
2. **中等。**- Je veux le faire .`sounddevice` Construire un cycle direct, à 20 ms  traitement de l'entrée de l'air, à l'état de l'impression VAD
3. **困难。**- Je veux le faire .`aiortc`构建全双工回声测试:浏览器 → WebRTC → Python → WebRTC → 浏览器──用 1 kHz 脉冲测量端到端延迟──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 环形缓冲区（Ring Buffer） | 循环队列 | 固定大小、无锁或单生产者单消费者锁保护的音频帧先进先出队列。 |
| 语音活动检测（VAD） | 静音门控 | 标记语音与非语音的模型或启发式算法。 |
| 流式 ASR（Streaming ASR） | 实时语音转文本 | 音频到达即输出部分文本，前瞻有界。 |
| 抖动缓冲区（Jitter Buffer） | 网络平滑器 | 对乱序包重排的队列，典型 60–80 ms。 |
| 声学回声消除（AEC） | 消除回声 | 消除扬声器到麦克风的反馈路径。 |
| 插话（Barge-In） | 用户打断 | 系统在 TTS 期间检测到用户语音，必须取消播放。 |
| 全双工（Full Duplex） | 双向同时进行 | 用户与机器人可同时说话，Moshi 是全双工。 |

## 延伸阅读(Profondir la lecture)

- [Macháček 等（2023）：Whisper-Streaming 论文](https://arxiv.org/abs/2307.14743):分块近似流式 Souspirer
- [Kyutai（2024）：Moshi 论文](https://kyutai.org/Moshi.pdf):Tous les travaux, 200 ms de retard
- [LiveKit Agents 框架（2024）](https://docs.livekit.io/agents/): production classe audio频 intelligents
- [Silero VAD 仓库](https://github.com/snakers4/silero-vad)Pas plus d'un ms de VAD, Apache 2.0...
- [WebRTC AEC3 论文与实现](https://webrtc.googlesource.com/src/+/main/modules/audio_processing/aec3/): ouverture de la voix éliminée
