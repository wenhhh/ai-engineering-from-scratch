# 语音活动检测与轮次切换:Silero、Cobra 与刷新技巧(تشخیص فعالیت صوتی و تبدیل  Silero, Cobra, و فلش ترفند)

> هر یک از سیستم های هوشمند زبان به دو قضاوت بستگی دارد: آیا کاربر در حال حاضر در صحبت است، و یا اینکه قبلاً صحبت کرده است.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 11（实时音频），阶段 6 · 12（语音助手）
**Time:** ~45 分钟

## 问题(مشکل)

语音智能体 در مورد هر 20 ms 块 سه قضاوت متفاوت انجام می دهد:

1. **本帧是语音吗？**语音活动检测(شرکت صدا تشخیص،VAD) ،逐二分类──
2. **用户开始了新语句吗？**起始检测 ((تشخیص شروع)
3. **用户说完了吗？**端点检测 ((End-Pointing) ،即轮次结束。

朴素能量值遇到任何噪音都会失败,包括交通,键盘和杂人声.

## مفهوم

![VAD 级联：能量 → Silero → 轮次检测器 → 刷新技巧](../assets/vad-turn-taking.svg)

### 三级 VAD 级联 ((کاسکاد سه طبقه VAD)

**第一级：能量门控（Energy Gate）。**成本最低──均方根(Root Mean Square,RMS) 值设为 -40 dBFS,掉明显静音,但任何超过值的噪音都触发──

**第二级：Silero VAD**(20202026,MIT) ・1000000参数، در 6000 多种语言上训练。单 CPU 线程处理每30 ms块约需要1 ms。在假正率(False Positive Rate,FPR) %5 时,真率(True Positive Rate,TPR)为 87.7%,是开源默认选择。

**第三级：语义轮次检测器（Semantic Turn Detector）。**استفاده از LiveKit 轮次检测模型 (۲۰۲۴۲۰۲۶) یا خود ساخت کوچک分类器,区分句中停顿与已经说完──它利用语言上下文 (语调和最近词语) ،而不仅看静音──

### 关键参数与默认值 (پاراست های کلیدی و پیش فرض آنها)

- **阈值（Threshold）。**Silero 输出概率,&gt; 0.5 为语音(默认),或设 &gt; 0.3( حساس)。值越低,首词截断越少,误报越多。
- **最短语音时长（Minimum Speech Duration）。**拒绝短于250 ms语音, معمولاً咳 یا شور صندلی
- **静音延续（Silence Hangover，端点检测）。**VAD بازگشت به 0 后 انتظار 500 800 ms, دوباره اعلام نوبت پایان.
- **预录缓冲（Pre-Roll Buffer）。**نگه داشتن VAD 触发前 300500 ms 音频,防止被截断──

### 刷新技巧,کيوتاى 2025(مسلسلات فلش (کيوتاى 2025))

流式语音转文本(Speech-to-Text,STT) مدل دارای پیش تاخیر:Kyutai STT-1B برای 500 ms,STT-2.6B برای 2.5 ثانیه.**向 STT 发送刷新信号**, اجباری فوری درآمدی. .STT  سرعت پردازش حدود 4 برابر در زمان واقعی است, بنابراین 500 ms 缓冲 حدود 125 ms تا توان پردازش کامل.

端到端看,125 ms VAD با تازه کردن STT 组合 می تواند به سطح گفت وگو تاخیر برساند.

### مقایسه سال 2026 VAD

| VAD | FPR 5% 时的 TPR | 延迟 | 许可 |
|-----|--------------|---------|---------|
| WebRTC VAD（Google，2013） | 50.0% | 30 ms | BSD |
| Silero VAD（2020–2026） | 87.7% | ~1 ms | MIT |
| Cobra VAD（Picovoice） | 98.9% | ~1 ms | 商业 |
| pyannote 分段 | 95% | ~10 ms | 类 MIT |

سیلرو یک انتخاب متفق است، کوبرا یک برنامه ارتقاء نرخ و میزان دقیق است.

```figure
sp-vad-cascade
```

## 动手实现(بنیادش کنید)

### 第 1 步: انرژی门控( مرحله 1: دروازه انرژی)

```python
def energy_vad(chunk, threshold_dbfs=-40.0):
    rms = (sum(x * x for x in chunk) / len(chunk)) ** 0.5
    dbfs = 20.0 * math.log10(max(rms, 1e-10))
    return dbfs > threshold_dbfs
```

### 第2 步:在python 中使用Silero VAD( مرحله 2: Silero VAD درpython)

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

### 第 3 步:轮次结束状态机( مرحله 3: ماشین حالت پایان نوبت)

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

### 第4 步:刷新技巧骨架( مرحله 4: اسکلت تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک تک

```python
def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()
    return stt_client.recv_transcript(timeout_ms=150)
```

STT(Kyutai、Deepgram、AssemblyAI) باید حمایت از بروزرسانی، که فقط موثر است.

## 实际应用(استفاده کنید)

| 情况 | VAD 选择 |
|-----------|-----------|
| 开放、快速、通用 | Silero VAD |
| 商业呼叫中心 | Cobra VAD |
| 端侧，手机 | Silero VAD ONNX |
| 研究 / 说话人分离 | pyannote 分段 |
| 零依赖回退 | WebRTC VAD（旧方案） |
| 要求轮次结束质量 | Silero 叠加 LiveKit turn-detector |

经验法则: مگر اینکه واقعاً别无选择، در غیر این صورت، صرفاً انرژی VAD را تحویل ندهید

## 常见陷(مصیبات)

- **固定阈值。**آرام محیط فعال، شور محیط غیرفعال.
- **静音延续过短。**智能体在句中打断, گفتگوی语音 بهترین دامنه 500800 ms است
- **静音延续过长。**显得迟缓,与目标用户做 A/B 测试──
- **没有预录缓冲。**%% %% %%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
- **忽略语义端点。**,让我想想......包含长停顿――用户不希望思考中途被断断――使用LiveKit 轮次检测器或类似模型――

## 交付成果(باده اش)

保存为 `outputs/skill-vad-tuner.md`◊ برای کار بار انتخاب VAD 模型、值、静音延续、预录缓冲和轮次检测策略。

## تمرینات

1. **简单。**运行 `code/main.py`,模拟语音、静音、语音、咳序列,测试三级 VAD。
2. **中等。**نصب کردن`silero-vad`, پردازش 5 دقیقه ضبط, تنظیم ارزش در عین حال کاهش قطع کلمات و خطا, گزارش دقت و نرخ تماس
3. **困难。**构建小型轮次检测器:Silero VAD 加三层多层感知机(MLP),输入最近10个词的嵌入式(使用句子变化器) ・在人标轮次结束数据集上训练,让F1比仅使用Silero高10%──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 语音活动检测（VAD） | 语音检测器 | 逐帧二分类：是不是语音？ |
| 轮次检测（Turn Detection） | 端点检测 | VAD 加静音延续加语义端点。 |
| 静音延续（Silence Hangover） | 说完后等待 | 宣告轮次结束前等待的 500–800 ms。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 300–500 ms 音频。 |
| 刷新技巧（Flush Trick） | Kyutai 技巧 | VAD → 刷新 STT，将延迟从 500 ms 降为 125 ms。 |
| 语义端点（Semantic Endpoint） | “他是想停下来吗？” | 查看词语而不只查看静音的机器学习分类器。 |
| FPR 5% 时的 TPR | 接收者操作特征曲线（ROC）上的点 | 标准 VAD 基准，Silero 为 87.7%，WebRTC 为 50%。 |

## 延伸阅读( ادامه مطلب)

- [Silero VAD 项目](https://github.com/snakers4/silero-vad): به خاطر "آذر"
- [Picovoice Cobra VAD 产品](https://picovoice.ai/products/voice/voice-activity-detection/): تجارت درست در پیشگام
- [Kyutai：Unmute 与刷新技巧](https://kyutai.org/stt): کمتر از 200 ms مهارت های مهندسی
- [LiveKit：轮次检测](https://docs.livekit.io/agents/logic/turns/): تولید中的语义端点检测。
- [WebRTC VAD 源码](https://webrtc.googlesource.com/src/): Old Edition: اهنگ
- [pyannote 分段项目](https://github.com/pyannote/pyannote-audio): گفتگوی:
