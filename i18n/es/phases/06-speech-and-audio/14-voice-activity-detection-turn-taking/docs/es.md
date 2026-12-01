# 语音活动检测与轮次切换:Silero、Cobra 与刷新技巧(Detección de actividad de voz y toma de vueltas  Silero, Cobra y el truco de la roca)

> Cada cuerpo inteligente de voz depende de dos juicios: si el usuario está hablando, y si ya ha dicho.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 11（实时音频），阶段 6 · 12（语音助手）
**Time:** ~45 分钟

## 问题(El problema)

语音智能体 toma tres juicios diferentes por cada 20 ms 块:

1. **本帧是语音吗？**语音活动检测(Detección de actividad de voz, VAD),逐二分类──
2. **用户开始了新语句吗？**起始检测 (Detección de inicio)
3. **用户说完了吗？**端点检测(End-Poing), es decir, el final de la ronda.

朴素能量值遇到任何噪音都会失败, incluidos el tráfico, la tecla y la voz de la gente.

## 概念(El concepto)

![VAD 级联：能量 → Silero → 轮次检测器 → 刷新技巧](../assets/vad-turn-taking.svg)

### 三级 VAD 级联(La cascada de tres niveles de VAD)

**第一级：能量门控（Energy Gate）。**成本最低──均方根(Root Mean Square,RMS) 值设为 -40 dBFS,掉明显静音,但任何超过值的噪音都触发──

**第二级：Silero VAD**(20202026, MIT) ・100.000 parámetros, en 6000 多种语言上训练。 un solo CPU 线程处理每30 ms 块约需要1 ms。在假正率(False Positive Rate,FPR) 5% 时,真实率(True Positive Rate,TPR)为 87.7%,是开源默认选择──

**第三级：语义轮次检测器（Semantic Turn Detector）。**Utiliza LiveKit 轮次检测模型 (en inglés) (en inglés) o autoconstruir pequeños clasificadores,区分句中停顿与已经说完── utilizó lenguaje sobre la siguiente frase (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés)), no sólo en inglés (en inglés).

### 关键参数与默认值 (parámetros clave y sus valores predeterminados)

- **阈值（Threshold）。**Silero 输出概率,&gt; 0.5 为语音(默认),或设 &gt; 0.3(敏感)。值越低,首词截断越少,误报越多。
- **最短语音时长（Minimum Speech Duration）。** rechazar el lenguaje de menos de 250 ms, generalmente es la tos o el ruido de la silla。
- **静音延续（Silence Hangover，端点检测）。**VAD regresa a 0 后 esperar 500 800 ms, reanunciar la ronda de final.
- **预录缓冲（Pre-Roll Buffer）。**Mantenga el VAD 触发前 300500 ms 音频, evitar que sea cortado

### 刷新技巧, Kyūtai 2025(El truco de la roca (Kyutai 2025))

流式语音转文本(Speech-to-Text,STT) Modelo tiene pre延迟:Kyutai STT-1B para 500 ms,STT-2.6B para 2.5 segundos.**向 STT 发送刷新信号**, forzada de salida inmediata;. STT  velocidad de procesamiento de aproximadamente 4 veces en el tiempo real, por lo que 500 ms 缓冲 de aproximadamente 125 ms 才能处理完毕──

端到端看,125 ms de VAD con un nuevo STT 组合 puede alcanzar el nivel de diálogo de retraso.

### 2026 años de VAD (comparación de VAD)

| VAD | FPR 5% 时的 TPR | 延迟 | 许可 |
|-----|--------------|---------|---------|
| WebRTC VAD（Google，2013） | 50.0% | 30 ms | BSD |
| Silero VAD（2020–2026） | 87.7% | ~1 ms | MIT |
| Cobra VAD（Picovoice） | 98.9% | ~1 ms | 商业 |
| pyannote 分段 | 95% | ~10 ms | 类 MIT |

Silero es un programa de elevación de la producción de energía pura VAD, que no debe entrar en el entorno de producción de 2026

```figure
sp-vad-cascade
```

## 动手实现(Construirlo)

### 第 1 步: energía门控(Pase 1: la puerta de energía)

```python
def energy_vad(chunk, threshold_dbfs=-40.0):
    rms = (sum(x * x for x in chunk) / len(chunk)) ** 0.5
    dbfs = 20.0 * math.log10(max(rms, 1e-10))
    return dbfs > threshold_dbfs
```

### Paso 2: Silero VAD en Python)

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

### Paso 3: máquina de estado de turno final)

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

### Paso 4: el esqueleto del truco de la roza)

```python
def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()
    return stt_client.recv_transcript(timeout_ms=150)
```

STT(Kyutai、Deepgram、AssemblyAI) debe apoyar la actualización, esto es válido.

## 实际应用(Use It)

| 情况 | VAD 选择 |
|-----------|-----------|
| 开放、快速、通用 | Silero VAD |
| 商业呼叫中心 | Cobra VAD |
| 端侧，手机 | Silero VAD ONNX |
| 研究 / 说话人分离 | pyannote 分段 |
| 零依赖回退 | WebRTC VAD（旧方案） |
| 要求轮次结束质量 | Silero 叠加 LiveKit turn-detector |

經驗法则: a menos que realmente no haya otra opción, no entregues energía pura VAD¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 常见陷(Pitras)

- **固定阈值。**Tranquil ambiente eficaz, ruido ambiente inefficiente, o uso de Silero.
- **静音延续过短。**智能体在句中打断, el mejor rango de conversación es de 500 800 ms。
- **静音延续过长。**显得迟缓,与目标用户做 A/B 测试──
- **没有预录缓冲。**Usuario de audio de la página:
- **忽略语义端点。**,让我想想......包含长停顿──用户不希望思考中途被断断──使用LiveKit 轮次检测器或类似模型──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-vad-tuner.md`◊ para la carga de trabajo seleccionar VAD 模型、值、静音延续、预录缓冲和轮次检测策略──

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`,模拟语音、静音、语音、咳序列,测试三级 VAD──
2. **中等。**Instalación`silero-vad`, procesar 5 minutos de grabación, ajustar el valor para reducir al mismo tiempo la interrupción y la incidencia de error, la tasa de precisión y la tasa de reclamo de informes.
3. **困难。**构建小型轮次检测器:Silero VAD 加三层多层感知机(MLP),输入最近10个词的嵌入式(使用句子变换器) ・在人标轮次结束数据集上训练,让F1比仅使用Silero高10%──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 语音活动检测（VAD） | 语音检测器 | 逐帧二分类：是不是语音？ |
| 轮次检测（Turn Detection） | 端点检测 | VAD 加静音延续加语义端点。 |
| 静音延续（Silence Hangover） | 说完后等待 | 宣告轮次结束前等待的 500–800 ms。 |
| 预录缓冲（Pre-Roll） | 语音前缓冲 | 保留 VAD 触发前 300–500 ms 音频。 |
| 刷新技巧（Flush Trick） | Kyutai 技巧 | VAD → 刷新 STT，将延迟从 500 ms 降为 125 ms。 |
| 语义端点（Semantic Endpoint） | “他是想停下来吗？” | 查看词语而不只查看静音的机器学习分类器。 |
| FPR 5% 时的 TPR | 接收者操作特征曲线（ROC）上的点 | 标准 VAD 基准，Silero 为 87.7%，WebRTC 为 50%。 |

## 延伸阅读(Lea más)

- [Silero VAD 项目](https://github.com/snakers4/silero-vad)Para referirse a la VAD:
- [Picovoice Cobra VAD 产品](https://picovoice.ai/products/voice/voice-activity-detection/)El sector de la industria se encuentra en el centro de la industria.
- [Kyutai：Unmute 与刷新技巧](https://kyutai.org/stt): Bajo 200 ms de ingeniería.
- [LiveKit：轮次检测](https://docs.livekit.io/agents/logic/turns/): producción en el lenguaje de la lengua.
- [WebRTC VAD 源码](https://webrtc.googlesource.com/src/):Vieja versión de la línea de base:
- [pyannote 分段项目](https://github.com/pyannote/pyannote-audio):说话人分离级分段──
