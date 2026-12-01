# 构建语音助手流水线:阶段 6 综合实践(بناء خط أنابيب مساعد الصوت  المرحلة 6 Capstone)

> وبالإضافة إلى ذلك، فإنّه من المفترض أن يكون هناك مشكلة في مجال التصوير، وليس في مجال الدراسة، ولكنّ التّحقيقات المشتركة هي التي تحدد ما إذا كان بإمكانها أن تُسلمها.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## مشكلة (المشكلة)

构建端到端助手:

1. 采集麦克风输入(16 كيلوهرتز 单声道)
2. 检测用户语音起止──
3. 流式转录──
4. سوف يحول النسخة إلى أدوات قابلة للتغيير
5. أن تكون النموذجية من النص النصي
6. إلى المستخدم播放音频。
7. المستخدم في ردود الفعل توقف

延迟目标: في لوحات الكمبيوتر، ينتج المستخدم بعد 800 ميس في إنتاج أول TTS 音频字节──质量目标:不漏词、不静音 على إنتاج幻觉字幕、不泄漏克隆声音、不让提示词注入成功──

## مفهوم (المفهوم)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 ((الجهاز السبع)

1. **音频采集（Audio Capture）。**麦克风 → 16 كيلوهرتز 单声道 → 20 ms 块──Python 通常用 `sounddevice`, توليد البيئة مع الأصل AudioUnit/ALSA/WASAPI
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD                                                                                                                                                                                                                                                             
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**التهريب الهزئ ‧باراكيت-تي دي تي أو ديبجرام نوفا-3 ‬API،提供部分与最终转录‬
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**كوكورو-82M (أو كارتيسيا سونيك) ، في 20 个 LLM 词元后启动 TTS
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**في وقت تشغيل TTS VAD 触发,则停止播放、取消 LLM、重启 STT。

### أسلوب الفشل الثلاثة التي ستضربها

1. **首词被截断。**VAD started a little later،漏掉用户的──初始值设为0.3而不是0.5.──
2. **响应中断混乱。**المستخدم إدخال بعد LLM لا يزال في إنتاج، المساعد غاي over user talk.
3. **静音幻觉。**فـســـــســــــــــــســـــــــــــــــســـــــــــســــــــســـــــــســــــــســــــــــســـــــــــســــــــــــســـــــــــســـــــــــســـــــــــســـــــــــســـــــــــســـــــــســـــــــــســـــــــســــــــســـــــــــســــــــســــــــــســـــــــــــســــــــــــســــــــــــــــســــــــــــســـــــــــــســــــــــــــــــــســـــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــــ

### 2026 年生产参考(2026 مخزونات الإستعلامات الإنتاجية)

| 技术栈 | 延迟 | 许可 | 说明 |
|-------|---------|---------|-------|
| LiveKit + Deepgram + GPT-4o + Cartesia | 350–500 ms | 商业 API | 2026 年行业默认 |
| Pipecat + Whisper-streaming + GPT-4o + Kokoro | 500–800 ms | 大部分开放 | 适合自行搭建 |
| Moshi（全双工） | 200–300 ms | CC-BY 4.0 | 单模型，不同架构，见第 15 课 |
| Vapi / Retell（托管） | 300–500 ms | 商业 | 上线最快，定制受限 |
| Whisper.cpp + llama.cpp + Kokoro-ONNX | 离线 | 开放 | 隐私 / 边缘端 |

```figure
v4-voice-latency
```

## 动手实现(بنيها)

### 第 1 步:麦克风采集与分块,伪代码(خطوة 1: استيلاء الميكروفون مع التجزئة (مخطط مزيف))

```python
import sounddevice as sd

def mic_stream(chunk_ms=20, sr=16000):
    q = queue.Queue()
    def cb(indata, frames, time, status):
        q.put(indata.copy().flatten())
    with sd.InputStream(channels=1, samplerate=sr, blocksize=int(sr * chunk_ms/1000), callback=cb):
        while True:
            yield q.get()
```

### 第2 步:VAD 门控的轮次采集(الخطوة 2: ضبط التحولات المضمنة لـ VAD)

```python
def capture_turn(stream, vad, pre_roll_ms=300, silence_ms=500):
    buf, pre, triggered = [], collections.deque(maxlen=pre_roll_ms // 20), False
    silent = 0
    for chunk in stream:
        pre.append(chunk)
        if vad(chunk):
            if not triggered:
                buf = list(pre)
                triggered = True
            buf.append(chunk)
            silent = 0
        elif triggered:
            silent += 20
            buf.append(chunk)
            if silent >= silence_ms:
                return b"".join(buf)
```

### 第 3 步:流式 STT → LLM → TTS(الخطوة 3: التدفق STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:LLM 循环中的工具调用(خطوة 4: الدعوة إلى الأداة داخل حلقة LLM)

```python
tools = [
    {"name": "get_weather", "parameters": {"location": "string"}},
    {"name": "set_timer", "parameters": {"seconds": "int"}},
]

async for chunk in llm.stream(user_text, tools=tools):
    if chunk.type == "tool_call":
        result = dispatch(chunk.name, chunk.args)
        continue_streaming(result)
    if chunk.type == "text":
        await tts.stream(chunk.text)
```

### 第5 步:中断处理(خطوة 5: التعامل مع التقطيع)

```python
tts_task = asyncio.create_task(tts_loop())
while True:
    chunk = await mic.get()
    if vad(chunk):
        tts_task.cancel()
        await speaker.stop()
        await new_turn()
        break
```

## 实际应用(استعمل ذلك)

`code/main.py`提供可运行模拟,用模型连接全部七组件,无硬件也能看到流水线结构──真实实现用以下组件替换:

- 语音活动检测:`silero-vad`(`pip install silero-vad`)
- 语音识别:`deepgram-sdk`أو`openai-whisper`
-                                                                                                                                                                                                                                                               `openai`(`gpt-4o`) أو `anthropic`
- 文本转语音:`kokoro`أو`cartesia`
- 输入输出:`sounddevice`

## عادةً ما تكون في حيل

- **永久记录个人身份信息。**完整轮次音频 في غالبية مناطق القانون تتعلق معلومات شخصية
- **不支持插话。**المستخدم سوف يقطع، المساعد يجب أن يتوقف عن الحديث.
- **阻塞式 TTS。**مع التمرين التمرينية الحلقة الحادثات المثبطة، يجب استخدام التمرينات أو الحلقات المستقلة.
- **没有工具调用错误处理。**الوسائل سوف تفشل , يجب أن تتلقى خطأ وتجرب مرة أخرى ثم تنخفض بشكل سليم
- **幻觉过滤过强。** المبالغة سوف تجعل المساعد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد رد
- **没有唤醒词选项。**持续监听有隐私风险,加入唤醒词门控(Porcupine أو openWakeWord)

## 交付成果(شحن ذلك)

保存为 `outputs/skill-voice-assistant-architect.md` بناء على الميزانية، الحجم، اللغة والقانون، يتم إنتاج كامل التقنيات واللوائح.

## 练习(تمارين)

1. **简单。**运行 `code/main.py`, باستخدام 模块模拟完整端到端轮次, طباعة في كل مرحلة تأخر
2. **中等。** استبدال STT إلى حقيقة 模型,处理预录制 `.wav`, قياس كلمة خطأ معدل و نهاية إلى نهاية تأخير
3. **困难。**加入工具调用:实现 `get_weather`(أي إيه بي) و `set_timer` جعل الـ LLM 通過工具执行,验证用户说设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读(تعالي القراءة)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): إنتاج درجة المعلومات
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat): تناسب الإطار الذي تم بناؤه بنفسه
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime):托管语音原生路线。
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi):كل العمل المرجح، انظر 15 课.
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/):唤醒词门控――
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用。
