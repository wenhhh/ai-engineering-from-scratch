# 文本转语音: desde Tacotron hasta F5 junto con Kokoro(Text-to-Speech (TTS)  De Tacotron hasta F5 y Kokoro)

> Automatic语音识别将语音转换为文本,文本转语音则反向将文本转换为语音──2026 年的技术分三部分:文本 → 词元、词元 → 梅特征、梅特征 → 波形── cada parte tiene un modelo estándar de ordenador de ordenador de la computadora de ordenador─

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 09（序列到序列），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(El problema)

Usted tiene una cadena: por favor, recuerde que a las 6 de la tarde se le da agua a la planta. Usted necesita un segmento de 3 segundos de audio, escucha la naturaleza,律,停顿、重音) Correcto,plants的元音发音准确,并且为了实时语音助手,能在CPU上高于300 ms内生成──你还需要切换声音、处理语码混合输入(记得我在晚上6点, daijoubu?,即英语提醒中杂日语确认),并避免把人名念错──

现代文本转语音(Texto a la Habla, TTS)流水线如下:

1. **文本前端（Text Frontend）。**归一化文本(日期、数字、邮箱),转为音素或子词词元,预测律特征──
2. **声学模型（Acoustic Model）。**文本 → 梅尔频谱图──incluye Tacotron 2(2017)、FastSpeech 2(2020)、VITS(2021)、F5-TTS(2024)、Kokoro(2024)。
3. **声码器（Vocoder）。**梅特征 → 波形──incluye WaveNet(2016)、WaveRNN、HiFi-GAN(2020)、BigVGAN(2022), así como más tarde en 2024

En 2026, el modelo de distribución y de adaptación de la corriente hace que las fronteras entre el modelo sonoro y el codor sonoro se vuelvan confusas, pero el modelo de reflexión de tres partes sigue siendo adecuado para la prueba.

## 概念(El concepto)

![Tacotron、FastSpeech、VITS 与 F5/Kokoro 的并列比较](../assets/tts.svg)

**Tacotron 2（2017）。**序列到序列(Sequencia a secuencia,Seq2seq):字符嵌入 → 双向长短期记忆网络(BiLSTM)编码器 → 位置敏感注意力 → 自归 LSTM 解码器输出梅尔──自归导致速度慢,长文本上不稳定,仍常被引用为基线──

**FastSpeech 2（2020）。**No se vuelve a la realidad. Por ejemplo, el tiempo que se produce en el tiempo, el tiempo que se produce en el tiempo, el tiempo que se produce en el tiempo, el tiempo que se produce en el tiempo, el tiempo que se produce en el tiempo.

**VITS（2021）。**通过变分推断,端到端联合训练编码器、基于流的时长建模和 HiFi-GAN 声码器──单模型、高质量,是20222024年主导的开源 TTS──变体包括YourTTS(多说话人零样本) y XTTS v2(2024,Coqui)──

**F5-TTS（2024）。**基于流匹配(Flow Matching) de la difusión Transformer──律自然, en sólo 5 segundos referencia音频即可零样本声音克隆,位居 2026 年开源 TTS 排行榜前列,参数 3.35 亿──

**Kokoro（2024）。**El modelo pequeño (en inglés: 小型模型 (en inglés: 小型模型) es el modelo más avanzado de los TTS.

**OpenAI TTS-1-HD、ElevenLabs v2.5、Google Chirp-3。**商业最先进方案──ElevenLabs v2.5 的情绪标签([susurrido],低声说;[risas],笑着说) 和角色声音在 2026年有声书制作中占主导──

### 声码器演进(Vocoder evolución)

| 年代 | 声码器 | 延迟 | 质量 |
|-----|---------|---------|---------|
| 2016 | WaveNet | 仅离线 | 发布时最先进 |
| 2018 | WaveRNN | 约实时 | 良好 |
| 2020 | HiFi-GAN | 100× 实时 | 接近人声 |
| 2022 | BigVGAN | 50× 实时 | 可泛化到不同说话人与语言 |
| 2024 | SNAC、DAC（神经编解码器） | 与自回归模型集成 | 离散词元、比特效率高 |

Para 2026, la mayoría de los modelos de TTS han terminado de ser generados en el texto, y el modelo de frecuencias se ha convertido en un modelo interno.

### 评估(Evaluación)

- **平均意见分（Mean Opinion Score，MOS）。**La cantidad de 1  5                                                                                                                                                                                                                                                            
- **比较平均意见分（Comparative MOS，CMOS）。**En comparación con las preferencias de A y B, los puntos de referencia individuales pueden obtener un espacio de confianza más estrecho.
- **UTMOS、DNSMOS。**无参考 神经网络 MOS 预测器, para su uso en la clasificación.
- **通过 ASR 计算字符错误率（Character Error Rate，CER）。**Se puede utilizar el código de código de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca.
- **说话人嵌入余弦相似度（Speaker Embedding Cosine Similarity，SECS）。**衡量声音克隆质量──

2026 años LibriTTS prueba-limpieza datos:

| 模型 | UTMOS | CER（通过 Whisper） | 大小 |
|-------|-------|-------------------|------|
| 真实录音 | 4.08 | 1.2% | — |
| F5-TTS | 3.95 | 2.1% | 3.35 亿 |
| XTTS v2 | 3.81 | 3.5% | 4.7 亿 |
| VITS | 3.62 | 3.1% | 2500 万 |
| Kokoro v0.19 | 3.87 | 1.8% | 8200 万 |
| Parler-TTS Large | 3.76 | 2.8% | 23 亿 |

```figure
sp-tts-stack
```

## 动手实现(Construirlo)

### 第 1 步:将输入转换为音素(Pase 1: fonemiza la entrada)

```python
from phonemizer import phonemize
ph = phonemize("Hello world", language="en-us", backend="espeak")
# 'həloʊ wɜːld'
```

音素是通用桥梁──质量低于VITS 水平的模型,应避免直接输入原文──

### Paso 2: ejecutar Kokoro (2026 CPU por defecto))

```python
from kokoro import KPipeline
tts = KPipeline(lang_code="a")  # "a" = American English
audio, sr = tts("Please remind me to water the plants at 6 pm.", voice="af_bella")
# audio: float32 tensor, sr=24000
```

Se puede hacer en línea, en un solo archivo, 82 millones de parámetros.

### Paso 3: ejecutar F5-TTS con clonación de voz)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="my_voice_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please remind me to water the plants.",
)
```

传入 5 秒参考片段及其转录文本, F5 会克隆律与音色──

### 第 4 步: desde零构建 HiFi-GAN 声码器(Pase 4: Vocoder HiFi-GAN desde cero)

 Completa realización demasiado grande, no se puede poner en el guión de la enseñanza, pero la estructura es la siguiente:

```python
class HiFiGAN(nn.Module):
    def __init__(self, mel_channels=80, upsample_rates=[8, 8, 2, 2]):
        super().__init__()
        # 4 upsample blocks, total 256x to go from mel-rate to audio-rate
        ...
    def forward(self, mel):
        return self.blocks(mel)  # -> waveform
```

                                                                                                                                                                                                                                                              `hifi-gan`仓库或nvidia-NeMo 的预训练检查点即可──

### Paso 5: el oleoducto completo (pseudocódigo))

```python
text = "Please remind me at 6 pm."
phones = phonemize(text)
mel = acoustic_model(phones, speaker=alice)      # [T, 80]
wav = vocoder(mel)                                # [T * 256]
soundfile.write("out.wav", wav, 24000)
```

## 实际应用(Use It)

Tecnología de 2026:

| 情况 | 选择 |
|-----------|------|
| 实时英语语音助手 | Kokoro（CPU）或 XTTS v2（GPU） |
| 根据 5 秒参考音频克隆声音 | F5-TTS |
| 商业角色声音 | ElevenLabs v2.5 |
| 有声书旁白 | ElevenLabs v2.5 或微调 XTTS v2 |
| 低资源语言 | 在 5–20 小时目标语言数据上训练 VITS |
| 表现力 / 情绪标签 | ElevenLabs v2.5 或微调 StyleTTS 2 |

截至2026年,开源领先选择是:**质量选 F5-TTS，效率选 Kokoro** excepto que estudiemos la historia, de lo contrario no habrá que volver a elegir Tacotron

## 常见陷(Pitras)

- **没有文本归一化器。**¿Doc. Smith 中的 Dr. 读作 Doctor(博士)还是 Drive(道路)?2026读作二十二十六 还是两零两六?在音素转换之前归归一化。
- **词表外专有名词（Out-of-Vocabulary，OOV）。**¿Ghumare 会被读成高yu-mair?为未知词元提供字素到音素模型作为回归──
- **削波（Clipping）。**声码器输出很少削波, pero la reducción de los niveles de composición puede hacer que la producción exceda ±1.0──始终执行 `np.clip(wav, -1, 1)`¿Qué es eso?
- **采样率不匹配。**Kokoro 输出 24 kHz, down游要求 16 kHz, tiene que ser re-采样, de lo contrario se producirá una confusión.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-tts-designer.md`◊ para un determinado sonido、延迟与语言目标设计 TTS 流水线──

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` It se basa en el vocabulario de enseñanza, la estimación de cada unidad de tiempo, y la impresión de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la forma de la de la forma de la de la forma de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de la de
2. **中等。**Installa Kokoro, con sonido `af_bella`Con`am_adam`合成同句,比较音频时长与主观质量──
3. **困难。**Registra su propio 5 segundos de referencia, con F5-TTS 克隆, informe referencia de audio y de producción entre SECS 克隆

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 音素（Phoneme） | 声音单位 | 抽象语音类别；英语 ARPABet 有 39 个。 |
| 时长预测器（Duration Predictor） | 每个音素持续多久 | 非自回归模型的输出，即每个音素对应的整数帧数。 |
| 声码器（Vocoder） | 梅尔特征 → 波形 | 将梅尔频谱图映射为原始采样点的神经网络。 |
| HiFi-GAN | 标准声码器 | 基于生成对抗网络，2020–2024 年占主导。 |
| 平均意见分（MOS） | 主观质量 | 人工评分者给出的 1–5 分平均意见分。 |
| 说话人嵌入余弦相似度（SECS） | 声音克隆指标 | 目标与输出说话人嵌入的余弦相似度。 |
| F5-TTS | 2024 年开源最先进方案 | 流匹配扩散，支持零样本克隆。 |
| Kokoro | CPU 英语领先方案 | 8200 万参数模型，Apache 2.0。 |

## 延伸阅读(Lea más)

- [Shen 等（2017）：Tacotron 2 论文](https://arxiv.org/abs/1712.05884):序列到序列基线──
- [Kim、Kong、Son（2021）：VITS 论文](https://arxiv.org/abs/2106.06103)Basado en el modelo de extremo a extremo del flujo.
- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885)El proyecto de ley de la Unión Europea se ha desarrollado en el marco de la política de desarrollo de la Unión Europea.
- [Kong、Kim、Bae（2020）：HiFi-GAN 论文](https://arxiv.org/abs/2010.05646):2026 año todavía en el despliegue de los codadores de voz.
- [Hugging Face 上的 Kokoro-82M 模型](https://huggingface.co/hexgrad/Kokoro-82M):2024 年适合 CPU 的英语 TTS──
