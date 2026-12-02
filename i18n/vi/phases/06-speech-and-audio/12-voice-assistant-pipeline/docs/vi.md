# 构建语音助手流水线:阶段 6 综合实践(Construct a Voice Assistant Pipeline  Các giai đoạn 6 Capstone)

> Để xây dựng năng lực nghe, năng lực suy luận, năng lực trả lời, trợ lý tiếng nói. Năm 2026, đây là một vấn đề kỹ thuật có giải pháp trưởng thành, chứ không phải là vấn đề nghiên cứu, nhưng chi tiết tập hợp quyết định liệu nó có thể được giao tiếp hay không.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## 问题(Vấn đề)

构建端到端助手:

1. 采集麦克风输入(16 kHz 单声道)
2. 检测用户语音起止──
3. Chuyển chuyển:
4. sẽ chuyển thành chuyển tải cho các công cụ có thể điều chỉnh (计时器,天气,日历)
5. 将模型文本流式传给文本转语音系统.
6. 向用户播放音频──
7. Người dùng đang phản ứng trong quá trình ngắt lời.

延迟目标: trên máy tính để bàn CPU, người dùng nói sau 800 ms trong tạo ra đầu tiên TTS 音频字节──质量目标:不漏词、不静音上生成幻觉字幕、不泄漏隆声音、不让提示词注入成功──

## 概念(The Concept)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 (tất cả bảy thành phần)

1. **音频采集（Audio Capture）。**麦克风 → 16 kHz 单声道 → 20 ms 块──Python thường dùng `sounddevice`, sản xuất môi trường sử dụng nguyên sinh AudioUnit/ALSA/WASAPI。
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD  giá trị 0,5, shortest语音 250 ms,静音延续 500 ms,发出开始和结束信号──
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**Whisper-streaming、Parakeet-TDT hoặc Deepgram Nova-3(API), cung cấp phần và chuyển tiếp cuối cùng
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**Kokoro-82M (最快开放方案) hoặc Cartesia Sonic (商业), trong 20 个 LLM 词元后启动 TTS。
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**TTS 播放期间 VAD 触发,则停止播放、取消 LLM、重启 STT。

### 会遇到的三种失效模式 (Các 3 chế độ thất bại bạn sẽ gặp)

1. **首词被截断。**VAD  khởi động một chút muộn, lỗ người dùng ──   khởi động được đặt là 0.3 thay vì 0.5──
2. **响应中断混乱。**Người dùng đã đăng nhập vào các chương trình LLM sau đó đã tạo ra, trợ lý ghi qua các bài viết của người dùng.
3. **静音幻觉。**Whisper 在静音预热上输出感谢观看──始终使用 VAD 门控──

### 2026 年生产参考(2026 hàng tiêu chuẩn sản xuất)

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

## 动手实现(Construit It)

### 第 1 步:麦克风采集与分块,伪代码(Bước 1: chụp micro bằng cách làm phân mảnh (phép mã))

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

### 第 2 步:VAD 门控的轮次采集(Bước 2: VAD-gated turn capture)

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

### 第 3 步:流式 STT → LLM → TTS(Stage 3: streaming STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:Làm việc trong vòng lặp LLM 工具调用(Step 4: gọi công cụ bên trong vòng lặp LLM)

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

### 第 5 步:中断处理(Bước 5: xử lý gián đoạn)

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

## 实际应用( Sử dụng nó)

`code/main.py`提供可运行模拟, dùng模型连接全部七组件,无硬件也能看到流水线结构──真实实现使用以下组件替换:

- 语音活动检测:`silero-vad`(`pip install silero-vad`(văn)
- 语音识别:`deepgram-sdk`Hoặc`openai-whisper`
- Đại ngôn ngữ模型:`openai`(`gpt-4o`) hoặc `anthropic`
- 文本转语音:`kokoro`Hoặc`cartesia`
- 输入输出:`sounddevice`

## 常见陷(Thân thủng)

- **永久记录个人身份信息。**完整轮次音频在大多数司法辖区属于个人身份信息(个人识别信息,PII) ⋅保留 30 天,静态加密。
- **不支持插话。**Người dùng sẽ ngắt lời, người trợ lý phải ngừng nói chuyện.
- **阻塞式 TTS。**Đồng thời TTS  vòng lặp sự cố cản, nên sử dụng các bước khác hoặc đường tự do.
- **没有工具调用错误处理。**工具会失败,LLM 必须收到错误并重试一次,然后平稳降级――
- **幻觉过滤过强。**过过度会让助手反复说我无法帮助处理,不足则让它说一切──在留出集上校准──
- **没有唤醒词选项。**持续监听有隐私风险,加入唤醒词门控(Porcupine hoặc openWakeWord)

## 交付成果(Ship It)

保存为 `outputs/skill-voice-assistant-architect.md`❖ Theo ngân sách, quy mô, ngôn ngữ và quy định quy định, sản xuất được một quy định kỹ thuật hoàn chỉnh.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, dùng 模块模拟完整端到端轮次, in từng giai đoạn延迟──
2. **中等。**将 STT  thay đổi thành thực Whisper 模型, xử lý pre-recording `.wav`,测量词错误率和端到端延迟──
3. **困难。**加入工具调用:实现 `get_weather`(bản ứng API tùy chọn) và `set_timer`❖ Hãy để LLM  thông qua công cụ thực hiện, xác nhận người dùng nói 设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读(Vì tiếp tục đọc)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): sản xuất cấp tham khảo
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat):适合自行建的框架──
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime):托管语音原生路线──
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi): toàn bộ công việc tham khảo, xem第 15 课。
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/):唤醒词门控――
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用──
