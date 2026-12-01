# 构建语音助手流水线:阶段 6 综合实践(Construire un pipeline d'assistant vocal  La phase 6 Capstone)

> Le projet de loi de 2026 est un problème d'ingénierie mature, et non pas de recherche, mais les détails intégrés décident s'il peut être livré.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、05、06、07、11；阶段 11 · 09（函数调用）；阶段 14 · 01（智能体循环）
**Time:** ~120 分钟

## 问题(Le problème)

构建端到端助手:

1. 采集麦克风输入(16 kHz 单声道)
2. 检测用户语音起止──
3. - Je suis en train de faire un tour.
4. Il sera transféré à des outils de calcul ({{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:{{MediaWiki:}}}}}})
5. Pour ce qui est de la traduction, le texte est un langage de référence.
6. À l'utilisateur
7. L'utilisateur est en train de s'arrêter.

延迟目标: dans le CPU de notebook, l'utilisateur dit après 800 ms en produisant le premier TTS 音频字节──质量目标:不漏词、不静音上生成幻觉字幕、不泄漏克隆声音、不让提示词注入成功──

## 概念(Le concept)

![语音助手流水线：麦克风 → VAD → STT → LLM 与工具 → TTS → 扬声器](../assets/voice-assistant.svg)

### 七个组件 Les sept composants)

1. **音频采集（Audio Capture）。**麦克风 → 16 kHz 单声道 → 20 ms 块──Python habituellement utilisé `sounddevice`, production environnement avec le produit original AudioUnit/ALSA/WASAPI
2. **语音活动检测（Voice Activity Detection，VAD；第 11 课）。**Silero VAD  valeur 0,5, le plus court de 250 ms, le plus court de 500 ms, émission  début  et termin  signal
3. **流式语音转文本（Speech-to-Text，STT；第 4–5 课）。**Résumé du projet: "Référence de l'Agence pour la protection de la santé et de l'environnement"
4. **带工具调用的大语言模型（Large Language Model，LLM）。**GPT-4o / Claude 3.5 / Gemini 2.5 Flash──以 JSON 模式定义工具,流式输出词元──
5. **流式文本转语音（Text-to-Speech，TTS；第 7 课）。**Kokoro-82M (TTS) ou Cartesia Sonic (TTS) est lancé en 20 ans.
6. **播放（Playback）。**扬声器输出,低带宽网络采用 Opus 编码──
7. **中断处理器（Interruption Handler）。**TTS 播放期间 VAD 触发,则停止播放、取消 LLM、重启 STT──

### Les trois modes d'échec que vous allez atteindre)

1. **首词被截断。**VAD boot plus tard, 漏掉用户的── initiale 值 est fixé à 0,3 et non à 0,5.
2. **响应中断混乱。**Les utilisateurs de la licence sont également en train de créer des liens entre la licence et la licence.
3. **静音幻觉。**Sourire dans le silence préchauffé 输出 感谢观看 ──始终使用 VAD 门控──

### 2026 années de production reference (2026 stacks de référence de production)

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

## 动手实现(Cachez-le)

### 第 1 步:麦克风采集与分块,伪代码(Étapes 1: capture de microphone avec le déchiquetage (pseudocode))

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

### 第 2 步:VAD 门控的轮次采集(Étapes 2: Capture de tournée à travers le VAD)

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

### 第 3 步:流式 STT → LLM → TTS(Étapes 3: diffusion de STT → LLM → TTS)

```python
async def turn(audio_bytes):
    transcript = await stt.transcribe(audio_bytes)
    async for token in llm.stream(transcript):
        async for audio in tts.stream(token):
            await speaker.play(audio)
```

### 第 4 步:instrument dans le cycle de la LM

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

### 第 5 步:中断处理(Étape 5: traitement de l'interruption)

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

## 实际应用(Utilisez-le)

`code/main.py`提供可运行模拟, utiliser模型连接全部七组件,无硬件也能看到流水线结构──真实实现使用以下组件替换:

- 语音活动检测:`silero-vad`(le secteur de l'énergie)`pip install silero-vad`)
- 语音识别:`deepgram-sdk`Ou `openai-whisper`
- Grand langage modèle:`openai`(le secteur de l'énergie)`gpt-4o`) ou `anthropic`
- 文本转语音:`kokoro`Ou `cartesia`
- 输入输出:`sounddevice`

## - Je suis en train de vous dire.

- **永久记录个人身份信息。**完整轮次音频 Dans la plupart des juridictions, les informations personnelles sont des informations personnelles.
- **不支持插话。**L'utilisateur va se casser, l'assistant doit arrêter de parler.
- **阻塞式 TTS。**Dans le même temps, le TTS  cycle de blocage, devrait utiliser des voies différentes ou indépendantes.
- **没有工具调用错误处理。**L'outil va échouer, il faut recevoir une erreur et réessayer une fois, puis la rétrogradation est normale.
- **幻觉过滤过强。** surcharge fera dire à l'assistant répétition  je ne peux pas aider à traiter  insuffisance fait dire à tout le monde 
- **没有唤醒词选项。**持续监听有隐私风险,加入唤醒词门控(Porcupine ou openWakeWord)

## 交付成果(Envoyez-le)

保存为 `outputs/skill-voice-assistant-architect.md` La production de la technique complète est basée sur le budget, la taille, la langue et la réglementation.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, avec un modèle de modèle complet à l'échelle, imprimer à chaque étape
2. **中等。**Pour remplacer le STT par le vrai Whisper 模型, traitement pré-enregistrement `.wav`, mesure des mots taux d'erreur et fin à fin retard.
3. **困难。**加入工具调用: réaliser `get_weather`(API) et `set_timer`◊ faire LLM 通过工具执行,验证用户说设一个 5 分钟计时器时触发正确函数,语音答复确认结果──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 轮次（Turn） | 用户与助手的一次往返 | 一段由 VAD 划界的用户语音，加一次 LLM-TTS 响应。 |
| 插话（Barge-In） | 中断 | 用户在助手说话时开口，助手停止。 |
| 唤醒词（Wake Word） | “嘿，助手” | 短关键词检测器，如 Porcupine、Snowboy、openWakeWord。 |
| 端点检测（End-Pointing） | 轮次结束 | 用 VAD 和最短静音时长判断用户已说完。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 200–400 ms 音频，防止首词截断。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出 JSON，运行时分发，结果反馈回循环。 |

## 延伸阅读(Profondir la lecture)

- [LiveKit：语音智能体快速入门](https://docs.livekit.io/agents/): production de classe de référence
- [Pipecat：语音智能体示例](https://github.com/pipecat-ai/pipecat): Adapt à un cadre de construction autonome
- [OpenAI Realtime API 文档](https://platform.openai.com/docs/guides/realtime)Je suis en train de faire une petite histoire.
- [Kyutai Moshi 项目](https://github.com/kyutai-labs/moshi): Toute la production de référence, voir le chapitre 15
- [Porcupine 唤醒词检测](https://picovoice.ai/products/porcupine/)Il est en train de se réveiller.
- [Anthropic：工具使用指南](https://docs.anthropic.com/en/docs/build-with-claude/tool-use):LLM 函数调用──
