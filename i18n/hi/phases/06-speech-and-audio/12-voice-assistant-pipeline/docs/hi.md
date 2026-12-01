# 构建语音助手流水线:阶段 6 综合实践(एक आवाज सहायक पाइपलाइन का निर्माण करें  चरण 6 कैपस्टोन)

> 1.11 कक्षाओं को जोड़ने, निर्माण करने, सुनने, सोचने, जवाब देने के लिए सक्षम होने के लिए एक भाषा सहायक बनाना।

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## 问题(प्रश्न)

构建端到端助手:

1. 采集麦克风输入(16 किलोग्राम 单声道)
2. 检测用户语音起止──
3. 流式转录──
4.                                                                                                                                                                                                                                                               
5.                                                                                                                                                                                                                                                               
6. प्रयोक्ताओं को प्रसारण
7. उपयोगकर्ता में प्रतिक्रिया के बीच में बातचीत बंद हो जाती है।

延迟目标:在笔记本CPU上,用户说完后800 ms内产生首个TTS 音频字节──质量目标:不漏词、不静音上生成幻觉字幕、不泄漏隆声音、不让提示词注入成功──

## 概念(कन्सेप्ट)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 (सात घटक)

1. **音频采集（Audio Capture）。**麦克风 → 16 kHz 单声道 → 20 ms 块──पायथन आमतौर पर उपयोग `sounddevice`, उत्पादन पर्यावरणउत्原生 ऑडियो यूनिट/ALSA/WASAPI。
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD  मूल्य 0.5, सबसे लघु语音 250 ms,静音延续 500 ms,发出开始和结束信号──
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**विस्पर-स्ट्रीमिंग、पाराकीट-टीडीटी या डीपग्राम नोवा-3 (API), प्रदान भाग एवं अंतिम रूपांतरण
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**कोकोरो-82एम (अंग्रेजीः Kokoro-82M) या कार्टेशिया सोनिक (अंग्रेजीः Cartesia Sonic) व्यापार), 20 个 LLM 词元后启动 TTS──
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**टीटीएस 播放期间 VAD 触发,则停止播放、取消 LLM、重启 STT──

### 会遇到的三种失效模式 (आप तीन विफलता मोड में मिल जाएगा)

1. **首词被截断。**VAD  प्रारंभ थोड़ा देर, चूक उपयोगकर्ता ── प्रारंभिक  मूल्य 0.3 से सेट है, न कि 0.5 ──
2. **响应中断混乱。**उपयोगकर्ता के बाद LLM भी उत्पन्न होता है, सहायक उपयोगकर्ता के माध्यम से बातचीत करता है।
3. **静音幻觉。**Whisper 在静音预热上输出感谢观看──始终使用 VAD门控──

### 2026 साल उत्पादन संदर्भ (2026 उत्पादन संदर्भ स्टैक)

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

## 动手实现(यह निर्माण)

### 第 1 步:麦克风采集与分块,伪代码(चरण 1: चकमिंग के साथ माइक्रो कैप्चर (पस्यूडोकोड))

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

### 第 2 步:VAD 门控的轮次采集(चरण 2:VAD-gated turn capture)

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

### 第 3 步:流式 STT → LLM → TTS(चरण 3: स्ट्रीमिंग STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:LLM 循环中的工具调用(चरण 4: LLM लूप के अंदर उपकरण कॉल)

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

### 第 5 步:中断处理(चरण 5: विराम का संचालन)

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

## 实际应用(इसे उपयोग करें)

`code/main.py`提供可运行模拟,用模型连接全部七组件,无硬件也能看到流水线结构──真实实现用以下组件替换:

- 语音活动检测:`silero-vad`(`pip install silero-vad`)
- 语音识别:`deepgram-sdk`या `openai-whisper`
- 大语言模型:`openai`(`gpt-4o`) या `anthropic`
- 文本转语音:`kokoro`या `cartesia`
- 输入输出:`sounddevice`

## 常见陷(झपड़ा)

- **永久记录个人身份信息。**完整轮次音频 大多数司法辖区属于个人身份信息(个人识别信息,PII) ⋅保留 30 天,静态加密──
- **不支持插话。**उपयोगकर्ता टूट जाएगा, सहायक बोलना बंद करना होगा.
- **阻塞式 TTS。**साथ ही टीटीएस 阻塞事件 चक्र, अलग-अलग या स्वतंत्र मार्गों का उपयोग किया जाना चाहिए।
- **没有工具调用错误处理。**工具会失败,LLM 必须收到错误并重试一次,然后平稳降级――
- **幻觉过滤过强。** अतिशयता  सहायक को  वापसी  मैं मदद नहीं कर सकता  को संभालने के लिए,  अपर्याप्तता  इसे कुछ भी कहने के लिए                                                                                                                                                                                                                                          
- **没有唤醒词选项。**持续监听有隐私风险,加入唤醒词门控(Porcupine या openWakeWord)

## 交付成果(जहाज यह)

保存为 `outputs/skill-voice-assistant-architect.md` बजट, आकार, भाषा एवं नियमन के आधार पर पूर्ण तकनीकी  नियमन का उत्पादन किया गया

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py`, 模块模拟完整端到端轮次, मुद्रण प्रत्येक चरण में देरी
2. **中等。** वास्तविक के लिए STT  को बदलने के लिए 模型,处理预录制 `.wav`,测量词错误率和端到端延迟──
3. **困难。**加入工具调用:实现 `get_weather`(वैकल्पिक एपीआई) और `set_timer`让LLM 通过工具执行,验证用户说设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读( आगे पढ़ना)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): उत्पादन श्रेणी संदर्भ
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat): अनुकूल स्वयं निर्मित ढांचे
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime):托管语音原生路线──
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi): पूर्ण द्वि-क्रिया संदर्भ, देखें 15 课──
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/):唤醒词门控――
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用──
