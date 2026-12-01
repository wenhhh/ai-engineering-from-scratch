# 构建语音助手流水线:阶段 6 综合实践(Construir um Pipeline Assistente de Voz  A Fase 6 Capstone)

> Para o ano de 2026, este é um problema de engenharia com soluções maduras, e não de pesquisa, mas os detalhes de integração determinam se ele pode ser entregue.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## 问题(O problema)

构建端到端助手:

1. 采集麦克风输入(16 kHz 单声道)
2. 检测用户语音起止──
3. 流式转录──
4. Será transferido para ferramentas de ajuste ({{{{{{lang_{{lang_{{lang_{{lang_{{lang_{{lang_{{lang_{{lang_{{lang_{{lang_lang_}}}}}}}}}}}}}}).
5. O texto é transmitido ao texto em um sistema de conversão.
6. À usuário播放音频──
7. Usuário em resposta interrompe o diálogo.

延迟目标: em seu computador, o usuário diz que após 800 ms, ele produz o primeiro TTS 音频字节──质量目标:不漏词、不静音上生成幻觉字幕、不泄漏隆声音、不让提示词注入成功──

## 概念(O conceito)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 (Os sete componentes)

1. **音频采集（Audio Capture）。**麦克风 → 16 kHz 单声道 → 20 ms 块──Python normalmente utiliza `sounddevice`, produção ambiental us native AudioUnit/ALSA/WASAPI。
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD valor 0,5, máxima fala 250 ms,静音延续 500 ms,发发出开始和结束信号──
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**Whisper-streaming、Parakeet-TDT ou Deepgram Nova-3(API), fornece parte e a última transmissão
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**Kokoro-82M (最快开放方案) ou Cartesia Sonic (商业), em 20 个 LLM 词元后启动 TTS──
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**TTS 播放期间 VAD 触发,则停止播放、取消 LLM、重启 STT──

### O que é que você vai fazer?

1. **首词被截断。**VAD  inicializando mais tarde, ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── 
2. **响应中断混乱。**Utilizador de linguagem LLM ainda está em geração, assistente sobre o usuário falar.
3. **静音幻觉。**Fosse em silêncio, pre-calor, saída, agradecimento, observação, controle,

### 2026 年生产参考(2026 pilhas de referência de produção)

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

## 动手实现(Construir)

### 第 1 步:麦克风采集与分块,伪代码(Passo 1: captura de microfone com fragmentação (pseudo-código))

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

### 第 2 步:VAD 门控的轮次采集(Passo 2: Captura de viradas por VAD)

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

### 第 3 步:流式 STT → LLM → TTS(Passo 3: streaming STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:LLM 循环中的工具调用(Passo 4: chamada de ferramenta dentro do ciclo de LLM)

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

### 第 5 步:中断处理(Passo 5: tratamento de interrupção)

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

`code/main.py`提供可运行模拟, us模型连接全部七组件,无硬件也能看到流水线结构──真实实现使用以下组件替换:

- 语音活动检测:`silero-vad`(`pip install silero-vad`)
- 语音识别:`deepgram-sdk`Ou `openai-whisper`
- Grande língua modelo:`openai`(`gpt-4o`) ou `anthropic`
- 文本转语音:`kokoro`Ou `cartesia`
- 输入输出:`sounddevice`

## 常见陷(Pitfalls)

- **永久记录个人身份信息。**完整轮次音频 大多数司法辖区属于个人身份信息(Personalmente Identificable Information,PII) ⋅保留 30 天,静态加密──
- **不支持插话。**O usuário vai parar, o assistente tem que parar de falar.
- **阻塞式 TTS。**Simpele TTS  bloqueio de eventos ciclo, deve ser usado diferente ou linha independente.
- **没有工具调用错误处理。**O instrumento vai falhar, o LLM tem de receber o erro e tentar novamente, e depois baixar.
- **幻觉过滤过强。** 过度会让助手反复说我无法帮助处理,不足则让它说一切──在留出集上校准──
- **没有唤醒词选项。**Continuar a ouvir "Acontece que não há nada"

## 交付成果(Enviá-lo)

保存为 `outputs/skill-voice-assistant-architect.md` De acordo com o orçamento, a dimensão, a língua e a regulamentação, a produção é realizada com uma técnica completa.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, usando um módulo de simulação completa de um módulo de rotas, impressão de um módulo a outro.
2. **中等。**A partir de agora, o STT é substituído por Whisper real.`.wav`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
3. **困难。**加入工具调用: realizar `get_weather`(API) e `set_timer`◊ Deixar LLM 通过工具执行,验证用户说设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读(Ler mais)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): produção de notas de referência
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat)Adaptado ao quadro de construção automática.
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime)O que é que é isso?
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi): 整双工参考, cf. § 15 课.
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/)- Não, não.
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用──
