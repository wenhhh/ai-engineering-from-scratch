# 构建语音助手流水线:阶段 6 综合实践(Construir un tubo de ayuda de voz  La Capstone de la Fase 6)

> Se trata de un problema de ingeniería que ya tiene una solución madura, y no de investigación, pero el detalle de integración determina si se puede entregar.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## 问题(El problema)

构建端到端助手:

1. 采集麦克风输入(16 kHz 单声道)
2. 检测 usuario语音起止──
3. 流式转录──
4. Se puede utilizar para el uso de la lengua en el idioma.
5. La traducción de la lengua en inglés se puede realizar en el idioma de la lengua en inglés.
6. A los usuarios la reproducción de la voz.
7. El usuario se detiene en el medio de la respuesta.

延迟目标: en el CPU de la memoria, el usuario dice después de 800 ms en producir el primer TTS 音频字节──质量目标:不漏词、不静音在生成幻觉字幕、不泄漏克隆声音、不让提示词注入成功──

## 概念(El concepto)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 (Los siete componentes)

1. **音频采集（Audio Capture）。**麦克风 → 16 kHz 单声道 → 20 ms 块──Python normalmente utiliza `sounddevice`, producción ambiental en el mundo de la música
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD valor 0.5, más breve语音 250 ms,静音延续 500 ms,发发出开始和结束信号──
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**El programa de transmisión de noticias para el público en general, que se desarrolla en el mercado de Internet, se desarrolla en el mercado de Internet y en el mercado de Internet.
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**Kokoro-82M (最快开放方案) o Cartesia Sonic (商业), en 20 个 LLM 词元后启动 TTS──
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**TTS 播放期间 VAD 触发,则停止播放、取消 LLM、重启 STT──

### El tres modos de fracaso que se golpearán)

1. **首词被截断。**VAD  inicializó un poco más tarde, pierde el usuario ⋅ inicial ⋅ valor se establece en 0.3 en lugar de 0.5 ⋅
2. **响应中断混乱。**El usuario de la aplicación de la LLM se encuentra en el proceso de creación de un programa de aprendizaje de la LLM.
3. **静音幻觉。**Susurro en silencio 预热上输出 感谢观看──始终使用 VAD 门控──

### 2026 años de producción referentes (2026 production reference stacks)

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

## 动手实现(Construirlo)

### Paso 1: Captura de micrófono con fragmentos (pseudocódigo))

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

### Paso 2: Captura de la vuelta con puerta de VAD)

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

### 第 3 步:流式 STT → LLM → TTS(Pase 3: transmisión de STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:LLM 循环中的工具调用(Pase 4: llamada de herramienta dentro del ciclo de LLM)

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

### 第 5 步:中断处理(Pase 5: manejo de interrupciones)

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

## 实际应用(Use It)

`code/main.py`提供可运行模拟, con模型连接全部七组件,无硬件也能看到流水线结构──真实实现使用以下组件替换:

- 语音活动检测:`silero-vad`(El artículo`pip install silero-vad`(en inglés)
- 语音识别:`deepgram-sdk`O `openai-whisper`
- Grandes lenguajes:`openai`(El artículo`gpt-4o`) o `anthropic`
- 文本转语音:`kokoro`O `cartesia`
- 输入输出:`sounddevice`

## 常见陷(Pitras)

- **永久记录个人身份信息。**完整轮次音频 en la mayoría de las jurisdicciones pertenece a información de identificación personal, PII) ⋅ retener 30 天,静态加密。
- **不支持插话。**El usuario se interrumpe, el asistente debe dejar de hablar.
- **阻塞式 TTS。**Con el mismo TTS  ciclo de eventos de obstrucción, debe utilizarse un modo diferente o independiente.
- **没有工具调用错误处理。**工具会失败,LLM 必须收到错误并重试一次,然后平稳降级──
- **幻觉过滤过强。** exceso de tiempo hará que el ayudante repita diciendo que no puedo ayudarlo, insuficiente hace que todo lo diga.
- **没有唤醒词选项。**持续监听有隐私风险,加入唤醒词门控 (Porcupine o OpenWakeWord)

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-voice-assistant-architect.md` Producción de un conjunto completo de técnicas  normas en función del presupuesto, tamaño, lenguaje y la normativa.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, con 模块模拟完整端到端轮次, imprimir por etapa延迟──
2. **中等。**Para cambiar el STT a verdadero Whisper 模型, procesar pre-record `.wav`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , y , , , , , , , , , , , , y , , , , , , , , , , , , , y , , , , , y , , , , , y , , , , , , y , , , , , , y , , , , , y , , , y , , , , , , y , , , , , y , , , , y , , , y , , , y , , , y , , y , , , , y , , , y , , y , , , , y , y , , y , , y , y , , , y , y , , y , , y , , , y , y , , , y , y , y , , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y , y
3. **困难。**加入工具调用: ejecutar `get_weather`(API) y `set_timer`◊ hacer LLM 通过工具执行,验证用户说设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读(Lea más)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): producción de la clase de referencia.
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat): Adaptado a su propio marco de construcción.
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime):托管语音原生路线。
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi): 整双工参考, véase la sección 15 课。
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/):唤醒词门控──
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用──
