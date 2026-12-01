# 音频 Transformer:Whisper 架构(Audio Transformers  Arquitectura de susurros)

> 音频是频率随着时间变化的图像──                                                                                                                                                                                                                                                        

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题(El problema)

Whisper, OpenAI, Radford etc., 2022) antes, el más avanzado de reconocimiento automático de voz (Automatic Speech Recognition, ASR) significa wav2vec 2.0 y HuBERT:

Susurro 作出三项选择:

1. **用所有数据训练。**Desde Internet se recogen 680.000 idiomas de 97 idiomas.
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录、翻译、语音活动检测、语言识别和时间标注──
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(Hidden Markov Model,HMM)──

El resultado es que el Whisper big-v3 para todo tipo de voz, ruido y datos de etiquetas completamente inadecuados es muy estable.

## 概念(El concepto)

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第 1 步:重采样与加窗(Pase 1  muestra de nuevo + ventana)

音频采样率 16 kHz, corte o relleno hasta 30 segundos. 计算对数梅尔频谱图:80 个梅尔频带、10 ms 步幅, obtener aproximadamente 3.000  × 80 características.

### 第 2 步:卷积前端(Pase 2  tallo convolucional)

两个 volúmenes de núcleo de 3 ̊, con un nivel de 2 ̊, reducirá 3,000  a 1,500 ̊, reducirá la longitud del ciclo a la mitad, aumentará los parámetros no más.

### 第 3 步:编码器(Pase 3  codificador)

24 层(gran 版本) Transformer 编码器处理 1,500 个时间步, usando la posición de la cuerda 编码、自注意力和 GELU FFN, producir 1,500 × 1,280 隐藏状态──

### 第 4 步:解码器(Pase 4  decodificador)

24 层 Transformer 解码器自归输出词元──其字节对编码(Byte Pair Encoding, BPE) 词表是GPT-2 词表的超集,加入少量音频专用特殊词元──

### 第 5 步: tarea词元(Pase 5  fichas de tarea)

Para controlar el código, le dice a su modelo qué hacer:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

O bien:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型根据这个约定训练,通过前控制任务──相当于2026年指令微调,但应用于语音──

### 第 6 步:输出(Pase 6  salida)

Uso de la amplitud 5 de la gama de búsqueda y la probabilidad de número ── 没有`<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### Susurro  tamaño(tamaños de susurro)

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

El proyecto de desarrollo de Whisper-turbo se ha desarrollado en el año 2024.

### Susurrar 不做什么(Lo que susurrar no hace)

- No hace falta que se haga una diaria, es decir, quien está hablando.
- No se trata de un proceso de procesamiento, porque la ventana se fija durante 30 segundos.`faster-whisper`¿Qué es esto?`WhisperX`) a través de la actividad de la voz (VAD)
- No se puede obtener más de 30 segundos de duración en el texto. En la práctica, el resultado es bueno, ya que el transcribido del lenguaje humano requiere muy poco tiempo de distancia en el texto.

### 2026 年格局(2026 paisaje)

| 任务 | 模型 | 说明 |
|------|-------|-------|
| 英语 ASR | Whisper-turbo, Moonshine | Moonshine 在边缘设备快 4 倍 |
| 多语言 ASR | Whisper-large-v3 | 97 种语言 |
| 流式 ASR | faster-whisper + VAD | 可实现 150 ms 延迟目标 |
| 文本转语音（Text-to-Speech，TTS） | Piper, XTTS-v2, Kokoro | 编码器—解码器模式，形态类似 Whisper |
| 音频与语言 | AudioLM, SeamlessM4T | 同一 Transformer 中组合文本词元与音频词元 |

```figure
n5-mel-decode
```

## 动手实现(Construirlo)

参见 `code/main.py` Nosotros no entrenamos el susurro, sino la construcción de un formato de la línea de flujo de frecuencias y de las palabras de tareas.

### 第 1 步: sintetizado audio

Se produce en 1 segundo, 440 Hz, con una frecuencia de 16 kHz, con un total de 16.000 muestras.

### Paso 2: Espectograma de registro de correo (simplificado))

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ・・・ Aquí se utiliza la versión de energía simplificada, no depende `librosa`El proceso de presentación:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长 25 ms,移 10 ms,与Whisper加窗一致──教学上用逐能量代替梅尔频带──

### Paso 3: relleno hasta 30 segundos

Susurro 始终处理 30 秒分块,将频谱图填充或截断到3000 ──

### 第 4 步:构建提示词元(Pase 4: construir los tokens de la solicitud)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

Eso es todo el control de tareas.

## 实际应用(Use It)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

Más rápido y compatible versión de OpenAI:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言 ASR──
- Para el 杂、多样音频 realizar un registro estable.
- Estudios / ASR original, más rápido de la salida.

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下 Moonshine 优于 Whisper。
- 需要 <200 ms 的实时对话 AI:使用专用流式 ASR──
- Habla con alguien que te lo dice.

## 交付成果(Envío)

参见 `outputs/skill-asr-configurator.md`◊ Esta habilidad se utiliza para la nueva lenguaje de la aplicación de la selección de modelos ASR ∞

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar 16 kHz ∙ 1 segundo de señal en 10 ms  moverse por debajo de aproximadamente 100 ; 30 segundos por debajo de 3.000 ──
2. **中等。**¿ Qué ?`numpy.fft`Construir un conjunto completo de datos de frecuencia de la serie ∙                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `librosa.feature.melspectrogram(n_mels=80)`Un poco.
3. **困难。**实现流式推理:音频按10秒窗口、2秒重叠分块,逐块运行 微笑,再合并转录──在 5 分钟播客样本上测量对单次处理的词错率──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 梅尔频谱图（Mel spectrogram） | “音频图像” | 二维表示：一轴为频带，另一轴为时间帧，每格是对数缩放的能量。 |
| 对数梅尔（Log-mel） | “Whisper 看到的内容” | 对梅尔频谱取对数，近似人类对响度的感知。 |
| 帧（Frame） | “一个时间切片” | 25 ms 样本窗口，以 10 ms 步幅重叠。 |
| 任务词元（Task token） | “语音的提示前缀” | 解码器提示词中的 `<\|transcribe\|>` / `<\|translate\|>` 等特殊词元。 |
| 语音活动检测（VAD） | “找到语音” | 在 ASR 前移除静音的门控，大幅降低成本。 |
| 连接主义时序分类（CTC） | “无需对齐的时序分类” | 用于免对齐训练的经典 ASR 损失；Whisper 不使用它。 |
| Whisper-turbo | “小解码器、完整编码器” | large-v3 编码器与 4 层解码器，解码快 8 倍。 |
| Faster-whisper | “生产封装” | 基于 CTranslate2 重新实现，支持 int8 量化，比 OpenAI 参考实现快 4 倍。 |

## 延伸阅读(Lea más)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Susurrando 论文。
- [OpenAI Whisper 仓库](https://github.com/openai/whisper): referencia código y modelo`whisper/model.py`, aproximadamente 400 行 es posible de principio a fin entender Conv1D pre-terminal, codificador y codificador.
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py): 56 步的束搜索与任务词元逻辑在此,500 行,可完整阅读──
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477)En algunos casos, todavía se ofrecen las características más avanzadas.
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)La producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la producción de la cuya de la cuya de la cuya esquien.
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024                                                                                                                                                                                                                                                              
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper)El tiempo de la información se utiliza para el tratamiento de la información.
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py)El programa de trabajo de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la
