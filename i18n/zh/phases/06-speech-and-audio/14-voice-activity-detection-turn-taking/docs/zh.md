# 语音活动检测与轮次切换:Silero、Cobra 与刷新技巧(声活动检测和转变 Silero,Cobra和流技巧)

> 每个语音智能体都依赖于两个判断:用户现在是否在说话,以及是否已经说完.语音活动检测回答前者,轮次检测.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 11（实时音频），阶段 6 · 12（语音助手）
**Time:** ~45 分钟

## 问题问题问题

语音智能体对每一个20ms块做出三项不同的判断:

1. **本帧是语音吗？**语音活动检测(声活动检测,VAD),逐二分类──
2. **用户开始了新语句吗？**起始检测 开始检测
3. **用户说完了吗？**端点检测,即轮次结束.

简单的能量值遇到任何噪音都会失败,包括交通,键盘和杂人声.

## 概念:概念

![VAD 级联：能量 → Silero → 轮次检测器 → 刷新技巧](../assets/vad-turn-taking.svg)

### 三级VAD 级联(三层VAD台)

**第一级：能量门控（Energy Gate）。**成本最低――均方根(根中方方方,RMS) 值设为 -40 dBFS,掉明显静音,但任何超过值的噪音都会触发──

**第二级：Silero VAD**实际正率 (True Positive Rate) 为87.7%,是开源默认选择.

**第三级：语义轮次检测器（Semantic Turn Detector）。**使用LiveKit 轮次检测模型 (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型) (以下简称LiveKit 轮次检测模型)),不仅仅看静音,而已使用静音).

### 关键参数与默认值 (关键参数及其默认参数)

- **阈值（Threshold）。**字母输出概率,&gt; 0.5 为语音(默认),或设 &gt; 0.3(敏感) ――值越低,首词截断越少,误报越多――
- **最短语音时长（Minimum Speech Duration）。**拒绝短于250ms的语音,通常是咳或椅子噪音.
- **静音延续（Silence Hangover，端点检测）。**报道结束. 过短会打断用户,过长显得迟缓.
- **预录缓冲（Pre-Roll Buffer）。**保持VAD 触发前 300500 ms 频频,防止被截断──

### 刷新技巧,九台2025 ()

流式语音转文本(Speech-to-Text,STT) 模型有前延迟:Kyutai STT-1B 为 500 ms,STT-2.6B 为 2.5 秒.**向 STT 发送刷新信号**强制即时输出.STT 处理速度为实时的4倍,因此500 ms 缓冲约125 ms 就能完成处理.

端到端看,125 ms的VAD与刷新STT组合可达到对话级延迟.

### 2026 年 VAD 比较(2026 年 VAD 比较)

| VAD | FPR 5% 时的 TPR | 延迟 | 许可 |
|-----|--------------|---------|---------|
| WebRTC VAD（Google，2013） | 50.0% | 30 ms | BSD |
| Silero VAD（2020–2026） | 87.7% | ~1 ms | MIT |
| Cobra VAD（Picovoice） | 98.9% | ~1 ms | 商业 |
| pyannote 分段 | 95% | ~10 ms | 类 MIT |

果是合适的默认选择,Cobra是合规与准确率升级方案.

```figure
sp-vad-cascade
```

## 动手实现(建立它)

### 第1步:能量门控(第一步:能量门)

```python
def energy_vad(chunk, threshold_dbfs=-40.0):
    rms = (sum(x * x for x in chunk) / len(chunk)) ** 0.5
    dbfs = 20.0 * math.log10(max(rms, 1e-10))
    return dbfs > threshold_dbfs
```

### 第2步:在Python中使用Silero VAD(步骤2:Python中Silero VAD)

```python
from silero_vad import load_silero_vad, get_speech_timestamps

vad = load_silero_vad()
audio = torch.tensor(waveform_16k, dtype=torch.float32)
segments = get_speech_timestamps(
    audio, vad, sampling_rate=16000,
    threshold=0.5,
    min_speech_duration_ms=250,
    min_silence_duration_ms=500,
    speech_pad_ms=300,
)
for s in segments:
    print(f"{s['start']/16000:.2f}s - {s['end']/16000:.2f}s")
```

### 第3步:轮次结束状态机(步骤3:轮次状态机)

```python
class TurnDetector:
    def __init__(self, silence_hangover_ms=500, min_speech_ms=250):
        self.state = "idle"
        self.speech_ms = 0
        self.silence_ms = 0
        self.silence_hangover_ms = silence_hangover_ms
        self.min_speech_ms = min_speech_ms

    def update(self, is_speech, chunk_ms=20):
        if is_speech:
            self.speech_ms += chunk_ms
            self.silence_ms = 0
            if self.state == "idle" and self.speech_ms >= self.min_speech_ms:
                self.state = "speaking"
                return "START"
        else:
            self.silence_ms += chunk_ms
            if self.state == "speaking" and self.silence_ms >= self.silence_hangover_ms:
                self.state = "idle"
                self.speech_ms = 0
                return "END"
        return None
```

### 第4步:刷新技巧骨架(步骤4: 刺技骨架)

```python
def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()
    return stt_client.recv_transcript(timeout_ms=150)
```

声流不支持,因为它基于块,总是需要等待块完成.

## 实际应用 (使用它)

| 情况 | VAD 选择 |
|-----------|-----------|
| 开放、快速、通用 | Silero VAD |
| 商业呼叫中心 | Cobra VAD |
| 端侧，手机 | Silero VAD ONNX |
| 研究 / 说话人分离 | pyannote 分段 |
| 零依赖回退 | WebRTC VAD（旧方案） |
| 要求轮次结束质量 | Silero 叠加 LiveKit turn-detector |

经验法则:除非确实别无选择,否则不要交付纯能量 VAD。

## 常见陷 (陷)

- **固定阈值。**静态环境有效,噪音环境失效,端侧校准,或改用Silero.
- **静音延续过短。**智能体在句中打断,对话语音的最佳范围是500800 ms──
- **静音延续过长。**显得迟缓,与目标用户做A/B测试.
- **没有预录缓冲。**用户音频前 200300 ms 会丢失──始终保留滚动预录──
- **忽略语义端点。**,让我想想......包含长停顿――用户不想想在中途被断断――使用LiveKit轮检测器或类似模型――

## 交付成果(发送它)

保存为`outputs/skill-vad-tuner.md`△为工作负载选择VAD 模型、值、静音延续、预录缓冲和轮次检测策略──

## 练习(练习)

1. **简单。**运行`code/main.py`模拟语音、静音、语音、咳序列,测试三级VAD。
2. **中等。**装备`silero-vad`处理 5 分钟录音,调值同时减少首发词断与误触,报告精确率和召回率.
3. **困难。**构建小型轮次检测器:Silero VAD 加三层多层感知机 (MLP),输入最近10个词的嵌入式 (输入式) 通过使用句子变换器.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 语音活动检测（VAD） | 语音检测器 | 逐帧二分类：是不是语音？ |
| 轮次检测（Turn Detection） | 端点检测 | VAD 加静音延续加语义端点。 |
| 静音延续（Silence Hangover） | 说完后等待 | 宣告轮次结束前等待的 500–800 ms。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 300–500 ms 音频。 |
| 刷新技巧（Flush Trick） | Kyutai 技巧 | VAD → 刷新 STT，将延迟从 500 ms 降为 125 ms。 |
| 语义端点（Semantic Endpoint） | “他是想停下来吗？” | 查看词语而不只查看静音的机器学习分类器。 |
| FPR 5% 时的 TPR | 接收者操作特征曲线（ROC）上的点 | 标准 VAD 基准，Silero 为 87.7%，WebRTC 为 50%。 |

## 延伸阅读(进一步阅读)

- [Silero VAD 项目](https://github.com/snakers4/silero-vad)参考开放的VAD.
- [Picovoice Cobra VAD 产品](https://picovoice.ai/products/voice/voice-activity-detection/)商业准确率领先者
- [Kyutai：Unmute 与刷新技巧](https://kyutai.org/stt)工程技巧:低于200ms
- [LiveKit：轮次检测](https://docs.livekit.io/agents/logic/turns/)语义端点检测――
- [WebRTC VAD 源码](https://webrtc.googlesource.com/src/)旧版基线.
- [pyannote 分段项目](https://github.com/pyannote/pyannote-audio)话语人分离级分段.
